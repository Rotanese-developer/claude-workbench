// Uses the app in a phone-sized browser. Needs Playwright.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { serve } from '../serve.mjs';
import { FakeGitHub } from '../fake-github.mjs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const browser = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), { server, url } = await serve();
after(async () => { await browser.close(); server.close(); server.closeAllConnections(); });

async function phone({ gh, width = 390, height = 844, sw = false, storage } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, serviceWorkers: sw ? 'allow' : 'block', permissions: ['clipboard-read', 'clipboard-write'], ...(storage ? { storageState: storage } : {}) });
  if (gh) await gh.attach(context);
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.goto(url);
  return { context, page, errors, clip: () => page.evaluate(() => navigator.clipboard.readText()), done: () => context.close() };
}
const connect = async (page, key = 'good') => { await page.tap('#save'); await page.fill('#g-owner', 'me'); await page.fill('#g-key', key); await page.tap('#g-go'); };
const until = async (fn, what) => { for (let i = 0; i < 100; i++) { if (await fn()) return; await new Promise((r) => setTimeout(r, 60)); } throw new Error('Waited too long for: ' + what); };

test('every screen opens, fits the phone and has big enough buttons', async () => {
  for (const [width, height] of [[390, 844], [390, 660], [360, 640], [844, 390]]) {
    const { page, errors, done } = await phone({ width, height });
    for (const v of ['home', 'lab', 'abilities', 'ideas', 'prompts']) {
      await page.tap('#t-' + v);
      for (const sub of { lab: ['projects', 'artifacts', 'mcp'].map((x) => `[data-labtab=${x}]`), ideas: ['starters', 'finder'].map((x) => `[data-ideatab=${x}]`) }[v] || [null]) {
        if (sub) await page.tap(sub);
        if (v === 'lab') { if (sub.includes('projects')) await page.tap('[data-place=all]'); await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; })); }
        const r = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('button,.btn,summary,input[type=text]')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).map((b) => b.textContent.slice(0, 30)), cut: [...document.querySelectorAll('button')].filter((b) => b.offsetParent && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent) }));
        assert.deepEqual(r, { over: 0, small: [], cut: [] }, `${v} ${sub} at ${width}`);
      }
    }
    assert.deepEqual(errors, []); await done();
  }
});
test('every Copy button copies exactly the text it shows', async () => {
  const { page, clip, errors, done } = await phone();
  for (const [tab, sub] of [['abilities'], ['lab', '[data-place=all]'], ['lab', '[data-labtab=artifacts]'], ['lab', '[data-labtab=mcp]'], ['ideas', '[data-ideatab=starters]'], ['ideas', '[data-ideatab=finder]'], ['prompts']]) {
    await page.tap('#t-' + tab); if (sub === '[data-place=all]') await page.tap('[data-labtab=projects]'); if (sub) await page.tap(sub);
    const n = await page.evaluate(() => { document.querySelectorAll('details').forEach((d) => { d.open = true; }); return [...document.querySelectorAll('[data-copy],[data-idea]')].filter((b) => b.offsetParent).length; });
    assert.ok(n > 0, tab + sub);
    for (let i = 0; i < n; i++) {
      const shown = await page.evaluate((i) => { const b = [...document.querySelectorAll('[data-copy],[data-idea]')].filter((x) => x.offsetParent)[i]; const t = (b.dataset.copy ? document.getElementById(b.dataset.copy) : b.parentElement.querySelector('.pre')).textContent; b.click(); return t; }, i);
      await until(async () => (await clip()) === shown, 'copy ' + i); assert.ok(shown.length > 40 && !shown.includes('{{') && !shown.includes('undefined'));
    }
  }
  assert.deepEqual(errors, []); await done();
});
test('ticks, notes, the active project and a finished one survive closing the app', async () => {
  const { page, errors, done } = await phone();
  await page.tap('[data-start=paper]'); await page.fill('#note-paper', 'Grid paper <b>helps</b> 🌴'); await page.tap('#t-home');
  assert.match(await page.innerText('#v-home'), /Your one project[\s\S]*Draw a game[\s\S]*Grid paper <b>helps<\/b> 🌴/);
  await page.tap('#t-abilities'); await page.check('[data-tried=doc]'); await page.fill('#note-doc', 'Asked good questions');
  await page.goto(url + '#home'); await page.reload();
  assert.match(await page.innerText('#v-home'), /Write 1\/5[\s\S]*Asked good questions/);
  await page.tap('[data-lab=paper]'); await page.tap('[data-done=paper]'); await page.tap('#t-home');
  assert.match(await page.innerText('#v-home'), /1 of 13 finished/);
  await page.tap('#t-lab'); await page.tap('[data-place=done]'); await page.evaluate(() => { document.querySelector('.lab').open = true; }); await page.tap('[data-undone=paper]'); await page.tap('#t-home');
  assert.match(await page.innerText('#v-home'), /0 of 13 finished/);
  assert.deepEqual(errors, []); await done();
});
test('search, tool filters and the empty result', async () => {
  const { page, done } = await phone();
  await page.tap('[data-tool=connect]'); assert.equal(await page.locator('#abil .card').count(), 5);
  await page.tap('[data-fam=all]'); assert.equal(await page.locator('#abil .card').count(), 28);
  await page.fill('#q', 'EMAIL'); assert.ok(await page.locator('#abil .card').count() >= 1);
  await page.fill('#q', 'zzz<img>'); assert.ok(await page.isVisible('#none')); await done();
});
test('finder answers reach the prompts, and reset can be undone', async () => {
  const { page, done } = await phone();
  await page.tap('#t-ideas'); await page.tap('[data-ideatab=finder]'); await page.fill('#f-budget', 'Twenty dollars');
  assert.match(await page.textContent('#step-1'), /Budget: Twenty dollars/);
  await page.tap('[data-reset]'); assert.match(await page.inputValue('#f-budget'), /close to free/);
  await page.tap('[data-reset]'); assert.equal(await page.inputValue('#f-budget'), 'Twenty dollars');
  await page.fill('#f-budget', ''); assert.match(await page.textContent('#step-1'), /Budget: \(left blank/); await done();
});
test('prompt maker: examples, choices, clearing', async () => {
  const { page, done } = await phone();
  await page.tap('#t-prompts'); await page.tap('[data-preset="2"]'); await page.tap('[data-move="2"]'); await page.tap('[data-shape="1"]');
  const t = await page.textContent('#made'); assert.match(t, /argue against it/); assert.ok(!/step-by-step list/.test(t));
  await page.tap('[data-clear]'); assert.match(await page.textContent('#made'), /Start with/); await done();
});
test('connecting GitHub: backs up, brings your own answers and ideas, and catches up after no internet', async () => {
  const gh = new FakeGitHub({ 'personal.json': JSON.stringify({ v: 1, fields: { budget: 'My real budget' }, ideas: [['mine', 'My private idea', 'k', 'f', 'm', 'l', 't']], prompts: { doc: 'My own doc prompt' }, master: 'Whole prompt {{budget}}' }) });
  const { page, context, errors, done } = await phone({ gh });
  await page.tap('#t-abilities'); await page.check('[data-tried=slides]');
  await connect(page); await until(() => page.isVisible('[data-savenow]'), 'connected'); assert.equal(gh.state()['t:slides'].v, true);
  await page.tap('[data-close]'); await page.tap('#t-ideas'); assert.match(await page.innerText('#v-ideas'), /My private idea/);
  await page.tap('[data-ideatab=finder]'); assert.equal(await page.inputValue('#f-budget'), 'My real budget'); await page.tap('[data-mode=full]'); assert.equal(await page.textContent('#full'), 'Whole prompt My real budget');
  await page.tap('#t-abilities'); assert.equal(await page.textContent('#ap-doc'), 'My own doc prompt');
  await context.setOffline(true); await page.check('[data-tried=doc]'); await page.fill('#note-doc', 'written offline');
  await until(async () => (await page.innerText('#save')) === 'Waiting', 'waiting'); assert.equal(gh.state()['t:doc'], undefined);
  await context.setOffline(false); await until(() => gh.state()['n:doc']?.v === 'written offline', 'catching up');
  assert.ok(!gh.files['workbench.json'].includes('good')); assert.deepEqual(errors, []); await done();
});
test('a wrong key, a public repository and a removed key are explained', async () => {
  const bad = new FakeGitHub(); let p = await phone({ gh: bad }); await connect(p.page, 'nope'); await until(async () => /did not accept the key/.test(await p.page.innerText('#g-say')), 'wrong key'); await p.done();
  const pub = new FakeGitHub({}, { isPrivate: false }); p = await phone({ gh: pub }); await connect(p.page); await until(async () => /is public/.test(await p.page.innerText('#g-say')), 'public'); assert.equal(pub.files['workbench.json'], undefined); await p.done();
  const gh = new FakeGitHub(); p = await phone({ gh }); await connect(p.page); await until(() => p.page.isVisible('[data-savenow]'), 'connected'); gh.token = 'changed';
  await p.page.tap('[data-savenow]'); await until(async () => (await p.page.innerText('#save')) === 'Needs you', 'needs you'); assert.match(await p.page.innerText('#sheet-status'), /expired/); await p.done();
});
test('a backup copy comes back on a new phone, and nonsense is refused', async () => {
  const a = await phone(); await a.page.tap('#t-abilities'); await a.page.check('[data-tried=quiz]'); await a.page.tap('#save'); await a.page.tap('[data-export]'); await until(async () => (await a.clip()).includes('t:quiz'), 'copy'); const text = await a.clip(); await a.done();
  const b = await phone(); await b.page.tap('#save'); await b.page.fill('#back', 'hello'); await b.page.tap('[data-import]'); assert.match(await b.page.innerText('#toast'), /doesn’t look like/);
  await b.page.fill('#back', text); await b.page.tap('[data-import]'); await b.page.tap('#t-home'); assert.match(await b.page.innerText('#v-home'), /Learn 1\/5/); await b.done();
});
test('damaged saved data does not break the app, and is kept', async () => {
  const { page, errors, done } = await phone(); await page.evaluate(() => localStorage.setItem('workbench:state', '{broken')); await page.reload();
  assert.match(await page.innerText('#v-home'), /couldn’t be read/); assert.equal(await page.evaluate(() => localStorage.getItem('workbench:damaged')), '{broken'); await page.tap('#t-lab'); assert.deepEqual(errors, []); await done();
});
test('storage that refuses to save is reported', async () => {
  const { page, errors, done } = await phone(); await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await page.tap('#t-abilities'); await page.check('[data-tried=doc]'); assert.equal(await page.innerText('#save'), 'Needs you'); assert.deepEqual(errors, []); await done();
});
test('opens with no internet after the first visit', async () => {
  const { page, context, errors, done } = await phone({ sw: true }); await page.evaluate(() => navigator.serviceWorker.ready); await until(() => page.evaluate(async () => (await caches.keys()).some((k) => k.startsWith('workbench-'))), 'offline copy');
  await context.setOffline(true); await page.reload(); await page.tap('#t-lab'); assert.match(await page.innerText('#v-lab'), /The Lab/); assert.deepEqual(errors, []); await done();
});
test('fast double taps and jumping between screens do no harm', async () => {
  const { page, errors, done } = await phone(); for (let i = 0; i < 3; i++) for (const v of ['lab', 'home', 'ideas', 'prompts', 'abilities']) await page.evaluate((v) => { const t = document.querySelector('#t-' + v); t.click(); t.click(); }, v);
  await page.tap('#t-abilities'); await page.dblclick('[data-tried=doc]'); assert.equal(await page.isChecked('[data-tried=doc]'), false); await page.check('[data-tried=doc]'); await page.fill('#note-doc', 'x'.repeat(4000)); assert.deepEqual(errors, []); await done();
});

const seen = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!top && e.contains(top); }, sel);
test('undoing a reset keeps old edits and newer typing, even after leaving the screen', async () => {
  const { page, done } = await phone(); const finder = async () => { await page.tap('#t-ideas'); };
  await finder(); await page.tap('[data-ideatab=finder]'); await page.fill('#f-budget', 'Twenty dollars'); await page.tap('[data-reset]'); await page.fill('#f-skills', 'New skill');
  await page.tap('#t-home'); await finder(); assert.match(await page.innerText('[data-reset]'), /Undo/); await page.tap('[data-reset]');
  assert.equal(await page.inputValue('#f-budget'), 'Twenty dollars'); assert.equal(await page.inputValue('#f-skills'), 'New skill'); await done();
});
test('messages can be seen on top of the backup screen', async () => {
  const { page, done } = await phone(); await page.tap('#save'); await page.tap('[data-import]'); assert.ok(await seen(page, '#toast')); await page.tap('[data-export]'); await until(async () => /Apple Notes/.test(await page.innerText('#toast')), 'copied'); assert.ok(await seen(page, '#toast'));
  assert.ok(!(await page.innerText('#toast')).includes('Open Claude')); await page.tap('[data-close]'); await page.tap('#t-lab'); await page.tap('[data-place=all]'); await page.evaluate(() => { document.querySelector('.lab').open = true; }); await page.tap('.lab [data-copy]'); await until(() => seen(page, '#toast'), 'message on the page'); await done();
});
test('when copying is refused, the text is shown and selected', async () => {
  const { page, done } = await phone(); await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); document.execCommand = () => false; });
  await page.tap('#t-abilities'); await page.tap('[data-copy=ap-doc]'); await until(async () => (await page.evaluate(() => getSelection().toString())).startsWith('Make me a doc'), 'selected prompt');
  await page.tap('#save'); await page.tap('[data-export]'); await until(() => page.isVisible('#mycopy'), 'shown data'); assert.match(await page.evaluate(() => getSelection().toString()), /"items"/); await done();
});
test('an expired key can be replaced', async () => {
  const gh = new FakeGitHub(), { page, done } = await phone({ gh }); await connect(page); await until(() => page.isVisible('[data-savenow]'), 'connected'); gh.token = 'fresh'; await page.tap('[data-savenow]'); await until(async () => /expired/.test(await page.innerText('#sheet-status')), 'expired');
  await page.tap('[data-newkey]'); await page.fill('#g-key', 'fresh'); await page.tap('#g-go'); await until(async () => (await page.innerText('#save')) === 'Backed up', 'working again', ); await done();
});
test('a newer note from another device is not overwritten by old text on screen', async () => {
  const gh = new FakeGitHub(), { page, done } = await phone({ gh }); await page.tap('#t-abilities'); await page.check('[data-tried=doc]'); await page.fill('#note-doc', 'old'); await connect(page); await until(() => page.isVisible('[data-savenow]'), 'connected'); await page.tap('[data-close]');
  await page.focus('#note-doc'); const f = JSON.parse(gh.files['workbench.json']); f.items['n:doc'] = { v: 'newer from laptop', t: Date.now() + 5000 }; gh.files['workbench.json'] = JSON.stringify(f);
  await page.evaluate(() => dispatchEvent(new Event('online'))); await until(async () => (await page.inputValue('#note-doc')) === 'newer from laptop', 'the newer text'); await page.focus('#note-doc'); await page.keyboard.press('End'); await page.keyboard.type('!');
  await until(() => gh.state()['n:doc'].v === 'newer from laptop!', 'both kept'); await done();
});
test('replacing a prompt or a project can be undone', async () => {
  const { page, done } = await phone(); await page.tap('#t-prompts'); await page.fill('#m-goal', 'My own goal'); await page.tap('[data-preset="1"]'); await page.tap('[data-undo]'); assert.equal(await page.inputValue('#m-goal'), 'My own goal');
  await page.tap('[data-clear]'); await page.tap('[data-undo]'); assert.equal(await page.inputValue('#m-goal'), 'My own goal');
  await page.tap('#t-home'); await page.tap('[data-start=paper]'); await page.evaluate(() => { document.querySelector('#lab-share').open = true; }); await page.tap('[data-start=share]'); await page.tap('[data-undo]'); await page.tap('#t-home'); assert.match(await page.innerText('.card.now'), /Draw a game/); await done();
});
test('search looks everywhere, understands plurals and finds Lab projects', async () => {
  const { page, done } = await phone(); await page.tap('[data-tool=learn]'); assert.equal(await page.locator('#abil .card').count(), 5); await page.tap('#t-home'); await page.tap('#t-abilities'); assert.equal(await page.locator('#abil .card').count(), 28);
  await page.tap('[data-fam=learn]'); await page.fill('#q', 'email'); assert.ok(await page.locator('#abil .card').count() > 0); await page.fill('#q', 'make slides'); assert.ok(await page.locator('#ab-slides').count()); await page.fill('#q', 'minecraft'); await page.tap('#alsolab [data-lab=minecraft]'); assert.ok(await page.isVisible('#lab-minecraft[open]')); await done();
});
test('a note on Home opens its card, and disconnecting during a save stays disconnected', async () => {
  const gh = new FakeGitHub(), { page, done } = await phone({ gh }); await page.tap('#t-abilities'); await page.check('[data-tried=voice]'); await page.fill('#note-voice', 'good'); await page.tap('#t-home'); await page.tap('[data-opennote=voice]'); assert.ok(await page.isVisible('#ab-voice'));
  await connect(page); await until(() => page.isVisible('[data-savenow]'), 'connected'); await page.evaluate(() => { document.querySelector('[data-savenow]').click(); document.querySelector('[data-off]').click(); }); await page.waitForTimeout(500); assert.equal(await page.innerText('#save'), 'Saved here'); await done();
});
test('a new version waits for your tap, stays visible, and then opens', async () => {
  const { page, errors, done } = await phone({ sw: true }); await page.evaluate(() => navigator.serviceWorker.ready); await page.reload();
  const { default: fs } = await import('node:fs'); const f = new URL('../../app/sw.js', import.meta.url), old = fs.readFileSync(f, 'utf8');
  try { fs.writeFileSync(f, old.replace(/VERSION = '\w+'/, "VERSION = 'test123'")); await page.evaluate(async () => (await navigator.serviceWorker.ready).update()); await until(() => page.isVisible('#news'), 'the notice'); await page.tap('#t-lab'); await page.tap('[data-place=all]'); assert.ok(await seen(page, '#news')); await page.tap('[data-update]'); await until(() => page.evaluate(async () => (await caches.keys()).join() === 'workbench-test123').catch(() => false), 'the new version'); await until(() => page.isHidden('#news').catch(() => false), 'the notice to go'); assert.deepEqual(errors, []); } finally { fs.writeFileSync(f, old); }
  await done();
});
