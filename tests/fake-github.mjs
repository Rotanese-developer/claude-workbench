// A stand-in for GitHub that keeps a tiny repository in memory, so tests never touch the real one.
import crypto from 'node:crypto';
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex');
export class FakeGitHub {
  constructor(files = {}, { isPrivate = true, token = 'good', push = true } = {}) { Object.assign(this, { files: { ...files }, isPrivate, token, push, calls: [], fail: [] }); }
  answer(method, url, headers, body) {
    const p = new URL(url).pathname.replace(/^\/repos\/[^/]+\/[^/]+/, '');
    this.calls.push(method + ' ' + p);
    if (this.fail.length) { const f = this.fail.shift(); if (f) return f; }
    if (headers.authorization !== 'Bearer ' + this.token) return [401, { message: 'Bad credentials' }];
    if (p === '') return [200, { private: this.isPrivate, permissions: { push: this.push } }];
    if (p === '/contents/') return Object.keys(this.files).length ? [200, Object.entries(this.files).map(([name, t]) => ({ name, sha: sha(t) }))] : [404, { message: 'This repository is empty.' }];
    const name = p.replace('/contents/', ''), now = this.files[name];
    if (method === 'GET') return now === undefined ? [404, { message: 'Not Found' }] : [200, { sha: sha(now), content: Buffer.from(now).toString('base64').replace(/(.{60})/g, '$1\n') }];
    const j = JSON.parse(body);
    this.beforeWrite?.();
    if (this.files[name] !== undefined && j.sha !== sha(this.files[name])) return [409, { message: 'does not match' }];
    this.files[name] = Buffer.from(j.content, 'base64').toString();
    return [200, { content: { sha: sha(this.files[name]) } }];
  }
  fetch = async (url, o) => { const [status, body] = this.answer(o.method, url, o.headers, o.body); return new Response(JSON.stringify(body), { status }); };
  async attach(context) {
    await context.route('https://api.github.com/**', async (route) => {
      const r = route.request(), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      if (r.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      const [status, body] = this.answer(r.method(), r.url(), r.headers(), r.postData());
      return route.fulfill({ status, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    });
  }
  state() { return JSON.parse(this.files['workbench.json']).items; }
}
