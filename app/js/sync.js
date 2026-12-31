// Saves your data to your own private GitHub repository.
//
// The phone is always saved first, so nothing here can lose a change. This file then keeps two
// files in step:
//   workbench.json   what you do in the app. The app reads and writes it.
//   personal.json    your own answers, ideas and prompts. The app only reads it.

import { parse, merge, toText } from './core.js';

export const STATE_FILE = 'workbench.json';
export const PERSONAL_FILE = 'personal.json';

export class SyncError extends Error {
  constructor(message, kind) {
    super(message);
    this.kind = kind;
  }
}
/** These need you to change something, so trying again by itself would not help. */
export const NEEDS_YOU = ['auth', 'notfound', 'public', 'damaged'];

const toBase64 = (text) => {
  let s = '';
  for (const b of new TextEncoder().encode(text)) s += String.fromCharCode(b);
  return btoa(s);
};
const fromBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

/** A very small GitHub client. cfg is { owner, repo, token }. */
export function github(cfg, fetchImpl = (...a) => fetch(...a)) {
  const base = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`;
  async function req(method, path, body) {
    let res,
      data = null;
    const stop = new AbortController(),
      timer = setTimeout(() => stop.abort(), 30000);
    try {
      res = await fetchImpl(base + path, {
        method,
        cache: 'no-store',
        signal: stop.signal,
        headers: {
          authorization: `Bearer ${cfg.token}`,
          accept: 'application/vnd.github+json',
          ...(body ? { 'content-type': 'application/json' } : {}),
        },
        body: body && JSON.stringify(body),
      });
      const text = await res.text();
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        if (res.ok) throw new Error('unreadable');
      }
    } catch {
      throw new SyncError('Could not reach GitHub. Your changes are safe on this phone and will go up later.', 'network');
    } finally {
      clearTimeout(timer);
    }
    if (res.ok) return data;
    const msg = data?.message || '';
    if (res.status === 401)
      throw new SyncError('GitHub did not accept the key. It may have expired. Make a new one and paste it here.', 'auth');
    if (res.status === 429 || (res.status === 403 && /rate limit/i.test(msg)))
      throw new SyncError('GitHub asked the app to slow down. It will try again by itself.', 'slow');
    if (res.status === 403)
      throw new SyncError('The key is not allowed to write here. It needs “Contents: Read and write” for this repository.', 'auth');
    if (res.status === 404)
      throw new SyncError('Repository not found. Check the names, and that the key includes this repository.', 'notfound');
    if (res.status === 409 || res.status === 422) throw new SyncError('Another save happened at the same moment. Trying again.', 'race');
    if (res.status >= 500)
      throw new SyncError('GitHub is having a problem. Your changes are safe on this phone and will go up later.', 'busy');
    throw new SyncError(`GitHub answered with an error (${res.status}). Your changes are safe on this phone.`, 'http');
  }
  return {
    info: () => req('GET', ''),
    /** File names and fingerprints. An empty repository answers 404, which just means "no files yet". */
    list: () =>
      req('GET', '/contents/').then(
        (l) => new Map(l.map((f) => [f.name, f.sha])),
        (e) => {
          if (e.kind === 'notfound') return new Map();
          throw e;
        },
      ),
    read: (name) => req('GET', '/contents/' + name).then((f) => ({ sha: f.sha, text: fromBase64(f.content) })),
    write: (name, text, sha) =>
      req('PUT', '/contents/' + name, { message: 'Workbench: save', content: toBase64(text), ...(sha ? { sha } : {}) }).then(
        (r) => r.content.sha,
      ),
  };
}

/**
 * One full pass. `box` is how this file reaches the phone's storage:
 *   box.state() / box.setState(s)          your data
 *   box.personal(text)                     hands over a new personal.json; false when it can't be read
 *   box.marks() / box.setMarks(m)          fingerprints seen last time, so unchanged files are skipped
 * Returns { personalBroken }: true when personal.json has a mistake in it. Your notes are still saved.
 */
export async function syncOnce(gh, box) {
  for (let tries = 0; ; tries++) {
    const files = await gh.list();
    const marks = { ...box.marks() };

    const p = files.get(PERSONAL_FILE);
    let personalBroken = false;
    if (p && marks.personal !== p) {
      const f = await gh.read(PERSONAL_FILE);
      if (box.personal(f.text) === false) personalBroken = true;
      else marks.personal = f.sha;
    }

    let sha = files.get(STATE_FILE),
      remote = null;
    if (sha && (marks.state !== sha || marks.sent !== toText(box.state()))) {
      const f = await gh.read(STATE_FILE);
      sha = f.sha;
      remote = parse(f.text);
      if (!remote)
        throw new SyncError(
          'The saved file on GitHub is damaged, so the app left it alone. Your data is safe on this phone. Ask Claude to repair workbench.json.',
          'damaged',
        );
      box.setState(merge(box.state(), remote)); // read the phone again here: you may have typed while waiting
    }
    const text = toText(box.state());
    if (!sha || (remote && toText(remote) !== text)) {
      // Asked before every save: the repository may have been made public, or the key may have lost it.
      await checkRepo(gh);
      try {
        sha = await gh.write(STATE_FILE, text, sha);
      } catch (e) {
        if (e.kind === 'race' && tries < 3) {
          await new Promise((r) => setTimeout(r, 200 * (tries + 1)));
          continue;
        }
        throw e;
      }
    }
    box.setMarks({ ...marks, state: sha, sent: text });
    return { personalBroken };
  }
}

/** Checks a repository before the app uses it. A public one is refused. */
export async function checkRepo(gh) {
  const info = await gh.info();
  if (!info.private)
    throw new SyncError(
      'That repository is public, so anyone could read your notes. Nothing new was sent. Make it private in its GitHub settings.',
      'public',
    );
  if (info.permissions && info.permissions.push === false)
    throw new SyncError('The key can read but not write. Give it “Contents: Read and write”.', 'auth');
  return info;
}
