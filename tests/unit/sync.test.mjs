import test from 'node:test';
import assert from 'node:assert/strict';
import { github, syncOnce, checkRepo } from '../../app/js/sync.js';
import { empty, put, get, toText, parse } from '../../app/js/core.js';
import { FakeGitHub } from '../fake-github.mjs';

const phone = () => { const p = { s: empty(), m: {}, personalText: null }; p.box = { state: () => p.s, setState: (s) => { p.s = s; }, personal: (t) => { try { JSON.parse(t); } catch { return false; } p.personalText = t; }, marks: () => p.m, setMarks: (m) => { p.m = m; } }; return p; };
const client = (gh, token = 'good') => github({ owner: 'me', repo: 'data', token }, gh.fetch);
const kind = (k) => (e) => e.kind === k;

test('an empty repository gets its first file', async () => { const gh = new FakeGitHub(), p = phone(); put(p.s, 'n:a', 'hi 🌴', 1); await syncOnce(client(gh), p.box); assert.equal(gh.files['workbench.json'], toText(p.s)); });
test('nothing changed means one question and no writing', async () => { const gh = new FakeGitHub(), p = phone(); put(p.s, 'a', 1, 1); await syncOnce(client(gh), p.box); gh.calls = []; await syncOnce(client(gh), p.box); assert.deepEqual(gh.calls, ['GET /contents/']); });
test('two phones end up the same and keep both changes', async () => {
  const gh = new FakeGitHub(), a = phone(), b = phone();
  put(a.s, 'n:a', 'from a', 1); put(b.s, 'n:b', 'from b', 2);
  await syncOnce(client(gh), a.box); await syncOnce(client(gh), b.box); await syncOnce(client(gh), a.box);
  assert.deepEqual(a.s, b.s); assert.equal(get(a.s, 'n:b'), 'from b');
});
test('a save that collides with another one keeps both', async () => {
  const gh = new FakeGitHub(), p = phone(); put(p.s, 'n:a', '1', 1); await syncOnce(client(gh), p.box);
  put(p.s, 'n:a', '2', 5);
  gh.beforeWrite = () => { gh.beforeWrite = null; const o = parse(gh.files['workbench.json']); put(o, 'n:other', 'x', 3); gh.files['workbench.json'] = toText(o); };
  await syncOnce(client(gh), p.box);
  assert.equal(gh.state()['n:a'].v, '2'); assert.equal(gh.state()['n:other'].v, 'x'); assert.equal(get(p.s, 'n:other'), 'x');
});
test('something typed while a save is on its way is sent next time', async () => {
  const gh = new FakeGitHub(), p = phone(); put(p.s, 'n:a', 'first', 1);
  gh.beforeWrite = () => { gh.beforeWrite = null; put(p.s, 'n:a', 'second', 2); };
  await syncOnce(client(gh), p.box); assert.equal(gh.state()['n:a'].v, 'first');
  await syncOnce(client(gh), p.box); assert.equal(gh.state()['n:a'].v, 'second');
});
test('a damaged file on GitHub is never overwritten', async () => { const gh = new FakeGitHub({ 'workbench.json': '{oops' }), p = phone(); put(p.s, 'a', 1, 1); await assert.rejects(syncOnce(client(gh), p.box), kind('damaged')); assert.equal(gh.files['workbench.json'], '{oops'); });
test('personal.json is read once, and again only when it changes', async () => {
  const gh = new FakeGitHub({ 'personal.json': '{"a":1}' }), p = phone(); await syncOnce(client(gh), p.box); assert.equal(p.personalText, '{"a":1}');
  p.personalText = null; await syncOnce(client(gh), p.box); assert.equal(p.personalText, null);
  gh.files['personal.json'] = '{"a":2}'; await syncOnce(client(gh), p.box); assert.equal(p.personalText, '{"a":2}');
  assert.ok(!gh.calls.includes('PUT /contents/personal.json'));
});
test('each problem is named, and none of them loses data', async () => {
  for (const [answer, k] of [[[401, {}], 'auth'], [[403, { message: 'Resource not accessible' }], 'auth'], [[403, { message: 'API rate limit exceeded' }], 'slow'], [[429, {}], 'slow'], [[500, {}], 'busy'], [[418, {}], 'http']]) {
    const gh = new FakeGitHub({ 'workbench.json': toText(empty()) }), p = phone(); put(p.s, 'a', 1, 1); gh.fail = [answer];
    await assert.rejects(syncOnce(client(gh), p.box), kind(k)); assert.equal(get(p.s, 'a'), 1);
  }
  const off = github({ owner: 'me', repo: 'd', token: 'x' }, async () => { throw new TypeError('offline'); });
  await assert.rejects(syncOnce(off, phone().box), kind('network'));
});
test('a repository the key can no longer see is reported, not treated as empty', async () => { const gh = new FakeGitHub(), p = phone(); gh.fail = [[404, {}], [404, {}]]; await assert.rejects(syncOnce(client(gh), p.box), kind('notfound')); assert.equal(gh.files['workbench.json'], undefined); });
test('a public or read-only repository is refused', async () => {
  await assert.rejects(checkRepo(client(new FakeGitHub({}, { isPrivate: false }))), kind('public'));
  await assert.rejects(checkRepo(client(new FakeGitHub({}, { push: false }))), kind('auth'));
  await checkRepo(client(new FakeGitHub()));
});
test('a mistake in personal.json is reported, and notes are still saved', async () => {
  const gh = new FakeGitHub({ 'personal.json': '{"a":1,}' }), p = phone(); put(p.s, 'n:a', 'x', 1);
  assert.deepEqual(await syncOnce(client(gh), p.box), { personalBroken: true }); assert.equal(gh.state()['n:a'].v, 'x');
  gh.files['personal.json'] = '{"a":1}'; assert.deepEqual(await syncOnce(client(gh), p.box), { personalBroken: false });
});
test('a repository that became public later gets nothing new', async () => {
  const gh = new FakeGitHub(), p = phone(); put(p.s, 'n:a', '1', 1); await syncOnce(client(gh), p.box);
  gh.isPrivate = false; put(p.s, 'n:a', 'secret', 2); await assert.rejects(syncOnce(client(gh), p.box), kind('public')); assert.equal(gh.state()['n:a'].v, '1');
});
