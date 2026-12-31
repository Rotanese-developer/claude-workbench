// Draws the screens and handles taps. Start reading at the bottom: "start".
import * as C from './content.js';
import { get, notes, fill, makePrompt, toText } from './core.js';
import { S, P, set, onChange, restore, storageFailed, wasDamaged, cfg, setCfg, box } from './store.js';
import { github, syncOnce, checkRepo, NEEDS_YOU } from './sync.js';

/** True inside a Claude artifact: no GitHub saving there, because pages in Claude cannot reach GitHub. */
const IN_CLAUDE = !!globalThis.WORKBENCH_IN_CLAUDE;
const DATA_REPO = 'claude-workbench-data';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const grow = (t) => {
  t.style.height = 'auto';
  t.style.height = t.scrollHeight + 4 + 'px';
};
const growAll = (root = document) => $$('textarea', root).forEach((t) => t.offsetParent && grow(t));
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const when = (t) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const link = ([name, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a></li>`;

/* ---------- small shared pieces ---------- */

let toastTimer,
  toastUndo = null;
/** A short message. It moves into the backup sheet when that is open, or it would be hidden behind it. */
function toast(text, { claude = false, undo = null } = {}) {
  const el = $('#toast'),
    sheetEl = $('#sheet');
  toastUndo = undo;
  const button = undo
    ? '<button class="btn" data-undo>Undo</button>'
    : claude && !IN_CLAUDE
      ? '<a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a>'
      : '';
  el.innerHTML = `<span>${esc(text)}</span>${button}`;
  (sheetEl.open ? sheetEl : document.body).append(el);
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => {
      el.hidden = true;
    },
    button ? 9000 : 4000,
  );
}

/** Copies during your tap. Returns false when the browser refuses. */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* try the older way */
  }
  const t = document.createElement('textarea');
  t.value = text;
  t.readOnly = true;
  t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  ($('#sheet').open ? $('#sheet') : document.body).append(t);
  t.select();
  t.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    /* the caller shows the text instead */
  }
  t.remove();
  return ok;
}
function selectAll(el) {
  const range = document.createRange(),
    sel = getSelection();
  range.selectNodeContents(el);
  sel.removeAllRanges();
  sel.addRange(range);
}
async function copyPrompt(text, el, where = 'a new chat') {
  if (await copyText(text)) return toast(`Copied. Paste it in ${where}.`, { claude: true });
  selectAll(el);
  toast('Your phone didn’t allow copying. The text is selected: press and hold it, then tap Copy.');
}

/** A prompt with its Copy button. The button finds the text by its id. */
const promptBox = (id, text, label = 'Copy prompt', cls = '') =>
  `<div class="pre ${cls}" id="${id}" ${cls ? 'tabindex="0"' : ''}>${esc(text)}</div><button class="go" data-copy="${id}">${label}</button>`;
const promptFor = (id, general) => P().prompts[id] || general;

const noteBox = (id, ask) =>
  `<div><label for="note-${id}">${ask}</label><textarea id="note-${id}" data-note="${id}" rows="2" maxlength="4000" placeholder="One line is enough">${esc(get(S(), 'n:' + id, ''))}</textarea></div>`;

const tried = (id) => get(S(), 't:' + id, false) === true;
const finished = (id) => get(S(), 'd:' + id, false) === true;
const allIdeas = () => [...P().ideas, ...C.IDEAS];
const titleOf = (id) => C.ABILITIES.find((a) => a[1] === id)?.[2] || C.LAB.find((l) => l.id === id)?.name || 'Note';

/* ---------- home ---------- */

function tool([id, name, shape, inner]) {
  const mine = C.ABILITIES.filter((a) => a[0] === id),
    n = mine.filter((a) => tried(a[1])).length;
  const part = n / mine.length,
    h = part === 1 ? 130 : 8 + 114 * part;
  return `<button data-tool="${id}" aria-label="${name}, ${n} of ${mine.length} tried"><svg viewBox="0 0 100 130" aria-hidden="true"><clipPath id="clip-${id}"><rect class="lvl" x="0" width="100" y="${130 - (n ? h : 0)}" height="${n ? h : 0}"/></clipPath><g fill="#0d2a57">${shape}</g><g fill="#4b9bff" clip-path="url(#clip-${id})">${shape}</g><g fill="none" stroke="#dce9ff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${shape}<g stroke-width="3">${inner}</g></g></svg><span>${name} ${n}/${mine.length}</span></button>`;
}

function drawHome() {
  const active = C.LAB.find((l) => l.id === get(S(), 'active')),
    next = C.LAB.find((l) => !finished(l.id));
  const ability = C.ABILITIES.find((a) => !tried(a[1])),
    list = notes(S()),
    done = C.LAB.filter((l) => finished(l.id)).length;
  $('#v-home').innerHTML = `
    <div class="board"><div class="in"><h1>What Claude can do</h1><p class="small mute" style="margin:4px 0 12px">Each tool fills with blue as you try things.</p><div class="tools">${C.TOOLS.map(tool).join('')}</div></div></div>
    ${wasDamaged ? '<p class="stop block">Some saved data on this phone couldn’t be read. A copy was kept. If you connected GitHub, your data comes back from there.</p>' : ''}
    ${navigator.standalone === false && !IN_CLAUDE ? `<div class="card now block"><h3>Put this on your Home Screen first</h3><p>Tap Share, then <b>Add to Home Screen</b>, then Add. From then on, open it from its icon.</p><p class="mute small">Do this before you write notes. Safari and the icon keep separate data.</p></div>` : ''}
    <div class="block"><h3>Your one project</h3>${
      active
        ? `<div class="card now"><h3>${active.name}</h3><p>${active.pay}</p><p class="finish">Done when: ${active.done}</p><div class="row"><button class="go" data-lab="${active.id}">Keep going</button><button class="quiet" data-drop>Put it down</button></div></div>`
        : next
          ? `<div class="card"><p>Pick one and finish it before you start another. This is a good ${done ? 'next' : 'first'} one:</p><h3>${next.name}</h3><p>${next.pay}</p><p class="meta">${next.time} · ${next.cost}</p><div class="row"><button class="go" data-start="${next.id}">Start this one</button><button class="quiet" data-go="lab">See the others</button></div></div>`
          : '<div class="card"><p>You finished every project in the Lab. Ask Claude for a new batch.</p></div>'
    }
      <p class="mute small" style="margin-top:10px">${done} of ${C.LAB.length} finished</p></div>
    ${ability ? `<div class="block"><h3>Try this next</h3>${abilityCard(ability)}</div>` : ''}
    <div class="block"><h3>What I learned</h3>${
      list.length
        ? `<div class="list">${list.map((n) => `<div><b>${esc(titleOf(n.id))}</b> <span class="mute small">${when(n.t)}</span><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(n.text)}</p><button class="quiet" data-opennote="${esc(n.id)}">Open it</button></div>`).join('')}</div>`
        : '<p class="mute">Your notes will show up here. Write one after you try something.</p>'
    }</div>`;
}

/* ---------- abilities ---------- */

let family = 'all';
function abilityCard(a) {
  const on = tried(a[1]);
  return `<article class="card" id="ab-${a[1]}"><h3>${a[2]}</h3><p>${a[3]} <span class="mute">${a[4]}</span></p>${promptBox('ap-' + a[1], promptFor(a[1], a[5]))}
    <label class="tick"><input type="checkbox" data-tried="${a[1]}" ${on ? 'checked' : ''}>I tried it</label><div data-notefor="${a[1]}" ${on ? '' : 'hidden'}>${noteBox(a[1], 'What worked, and what didn’t?')}</div></article>`;
}
function drawAbilities() {
  $('#v-abilities').innerHTML = `<h2>${C.ABILITIES.length} things to try</h2><p class="lead" id="count"></p>
    <div class="row chips" id="fams" role="group" aria-label="Tool"></div>
    <label for="q" class="mute small" style="margin-top:14px">Search</label><input type="search" id="q" placeholder="quiz, email, spreadsheet" autocapitalize="off" style="margin-bottom:16px">
    <div class="stack" id="abil"></div><div id="alsolab"></div><p id="none" hidden>Nothing matches that. Try another word, like “photo” or “website”.</p>
    <div class="block"><h3>Needs a computer</h3><div class="list"><div><b>Work in a folder.</b> <span class="mute">In the desktop app, Claude can read, sort and edit the files in a folder you choose.</span></div><div><b>Use your browser.</b> <span class="mute">Claude in Chrome can click through websites and fill in forms while you watch.</span></div></div></div>
    <div class="block"><h3>What Claude can’t do well</h3><div class="list"><div><b>Photos and paintings.</b> <span class="mute">It draws diagrams, charts and simple shapes, not photo-style pictures.</span></div><div><b>Being right every time.</b> <span class="mute">For deadlines, fees, money or health, open the source and check it yourself.</span></div><div><b>Endless chats.</b> <span class="mute">Long chats use up your limit faster. Start a new one for each new topic.</span></div></div></div>`;
  $('#q').addEventListener('input', () => {
    family = 'all';
    listAbilities();
  }); // a search looks everywhere
  listAbilities();
}
const countText = () => {
  const n = C.ABILITIES.filter((a) => tried(a[1])).length;
  return `${n} of ${C.ABILITIES.length} tried. Copy a prompt, try it in a new chat, then tick it and write one line.`;
};
/** True when every word you typed is somewhere in the text. "slides" also finds "slide". */
const found = (text, words) => words.every((w) => text.includes(w));
function listAbilities() {
  const words = $('#q')
    .value.toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));
  const list = C.ABILITIES.filter((a) => (family === 'all' || a[0] === family) && found(a.slice(2).join(' ').toLowerCase(), words));
  const labs = words.length ? C.LAB.filter((l) => found(`${l.name} ${l.pay} ${l.prompt} ${l.need.join(' ')}`.toLowerCase(), words)) : [];
  $('#fams').innerHTML = [['all', 'All'], ...C.TOOLS]
    .map((t) => `<button data-fam="${t[0]}" aria-pressed="${family === t[0]}">${t[1]}</button>`)
    .join('');
  $('#abil').innerHTML = [...list.filter((a) => !tried(a[1])), ...list.filter((a) => tried(a[1]))].map(abilityCard).join('');
  $('#alsolab').innerHTML = labs.length
    ? `<div class="block"><h3>Also in the Lab</h3><div class="stack">${labs.map((l) => `<button data-lab="${l.id}">${l.name}</button>`).join('')}</div></div>`
    : '';
  $('#none').hidden = list.length + labs.length > 0;
  $('#count').textContent = countText();
  growAll($('#abil'));
}

/* ---------- the Lab ---------- */

let labTab = 'projects',
  place = 'next';
const openLabs = new Set();
function labCard(l) {
  const now = get(S(), 'active') === l.id,
    done = finished(l.id);
  return `<details class="lab ${now ? 'now' : ''}" id="lab-${l.id}" data-id="${l.id}" ${openLabs.has(l.id) ? 'open' : ''}><summary>${done ? '<span class="tag done">Finished</span>' : now ? '<span class="tag">Your one project</span>' : ''}<h3>${l.name}</h3><span>${l.pay}</span><span class="meta">${l.time} · ${l.cost} · ${l.place === 'phone' ? 'phone' : l.place === 'buy' ? 'may cost money' : 'laptop'}</span></summary>
    <div class="body">${l.warn ? `<p class="stop"><b>Read first.</b> ${l.warn}</p>` : ''}
      <h4>Your first steps</h4><ol>${l.first.map((x) => `<li>${x}</li>`).join('')}</ol>
      ${promptBox('lp-' + l.id, promptFor(l.id, l.prompt))}
      <h4>What to have ready</h4><ul>${l.need.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h4>If something goes wrong</h4><dl>${l.traps.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <p class="finish"><b>Done when:</b> ${l.done}</p>
      <details class="more"><summary>How it works, and links</summary><p style="margin-bottom:10px">${l.how}</p>${l.links.length ? `<ul>${l.links.map(link).join('')}</ul>` : ''}</details>
      ${noteBox(l.id, 'What surprised me?')}
      <div class="row">${done ? `<button data-undone="${l.id}">Not finished after all</button>` : `${now ? '' : `<button data-start="${l.id}">Make this my one project</button>`}<button class="${now ? 'go' : ''}" data-done="${l.id}">I finished it</button>`}</div></div></details>`;
}
const howIt = (x) =>
  `<p class="lead">${x.lead}</p><ol class="flow">${x.steps.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`;
const rows = (list) => `<div class="list">${list.map(([a, b]) => `<div><b>${a}</b><p class="mute">${b}</p></div>`).join('')}</div>`;

const LAB_TABS = {
  projects() {
    const left = C.LAB.filter((l) => !finished(l.id)),
      active = get(S(), 'active');
    const first = [...left.filter((l) => l.id === active), ...left.filter((l) => l.id !== active)];
    const list =
      place === 'next'
        ? first.slice(0, 3)
        : place === 'done'
          ? C.LAB.filter((l) => finished(l.id))
          : place === 'all'
            ? C.LAB
            : C.LAB.filter((l) => l.place === place);
    return `<p class="lead">${C.LAB.length} real projects. Finish one before you start another. The next three show first.</p>
      <div class="row chips" role="group" aria-label="Which projects" style="margin-bottom:16px">${[['next', 'Next 3'], ...C.PLACES, ['done', 'Finished'], ['all', 'All']].map(([k, n]) => `<button data-place="${k}" aria-pressed="${place === k}">${n}</button>`).join('')}</div>
      <div class="stack">${list.map(labCard).join('') || `<p class="mute">${place === 'done' ? 'Nothing finished yet. The first one takes about 20 minutes.' : 'You finished them all.'}</p>`}</div>`;
  },
  artifacts() {
    return `${howIt(C.ARTIFACTS)}<div class="block"><h3>Good to know</h3>${rows(C.ARTIFACTS.facts)}</div>
      <div class="block"><h3>Six worth making</h3><div class="stack">${C.ARTIFACTS.ideas.map(([n, what, p], i) => `<article class="card"><h3>${n}</h3><p>${what}</p>${promptBox('af-' + i, p)}</article>`).join('')}</div></div>`;
  },
  mcp() {
    return `${howIt(C.MCP)}<div class="block"><h3>The words you’ll hear</h3>${rows(C.MCP.facts)}</div>
      <div class="block"><h3>Before you install one</h3>${rows(C.MCP.safety)}</div>
      <div class="block"><h3>Servers you could build</h3><p class="lead">Start with the Lab project “Build your first MCP server”. Then change it into one of these.</p><div class="list">${C.MCP.build.map(([n, lv, d]) => `<div><span class="lvlname">${lv}</span><b>${n}</b><p class="mute">${d}</p></div>`).join('')}</div><p style="margin:16px 0 10px">When your first server works, send this:</p><div class="stack">${promptBox('next-server', C.MCP.buildPrompt)}<button data-goto="server">Open the first project</button></div></div>
      <div class="block"><h3>GitHub projects worth opening</h3><div class="list">${C.MCP.repos.map(([n, u, d]) => `<div><a href="${esc(u)}" target="_blank" rel="noopener"><b>${n}</b></a><p class="mute">${d}</p></div>`).join('')}</div><p style="margin:16px 0 10px">Ask Claude for a tour of any of them:</p><div class="stack">${promptBox('repo-tour', C.MCP.repoPrompt)}</div></div>`;
  },
};
function drawLab() {
  $('#v-lab').innerHTML =
    `<h2>The Lab</h2><p class="mute small" style="margin:6px 0 14px">Facts checked ${C.CHECKED}. Prices and menus change.</p>
    <div class="seg" role="group" aria-label="Lab section">${[
      ['projects', 'Projects'],
      ['artifacts', 'Artifacts'],
      ['mcp', 'MCP'],
    ]
      .map(([k, n]) => `<button data-labtab="${k}" aria-pressed="${labTab === k}">${n}</button>`)
      .join('')}</div>${LAB_TABS[labTab]()}`;
  growAll($('#v-lab'));
}
function openLab(id) {
  labTab = 'projects';
  openLabs.add(id);
  const l = C.LAB.find((x) => x.id === id);
  if (get(S(), 'active') !== id) place = finished(id) ? 'done' : l.place;
  else place = 'next';
  go('lab');
  drawLab();
  $('#lab-' + id)?.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
}

/* ---------- ideas: starter projects and the project finder ---------- */

let ideaTab = 'starters',
  finderMode = 'steps';
const answers = () => Object.fromEntries(C.FIELDS.map(([k, , general]) => [k, get(S(), 'f:' + k) ?? P().fields[k] ?? general]));
const HOW = {
  steps: [
    'Copy step 1 and paste it in a new chat.',
    'Answer honestly. Small annoyances count.',
    'Stay in that same chat for steps 2, 3 and 4.',
  ],
  full: [
    'Open a new chat and paste it. A long paste may turn into an attachment. If it does, type “Follow the attached prompt”.',
    'Turn on Research, so Claude checks what already exists. It can take several minutes.',
    'Stop after the first part and say which ideas you like.',
  ],
};
const ideaCard = (x) =>
  `<article class="card" id="idea-${x[0]}"><div><h3>${esc(x[1])}</h3><p class="meta">${esc(x[2])}</p></div><p>“${esc(x[3])}”</p><dl><div><dt>What you’d make</dt><dd>${esc(x[4])}</dd></div><div><dt>What you’d learn</dt><dd>${esc(x[5])}</dd></div><div><dt>Test it first, no code</dt><dd>${esc(x[6])}</dd></div></dl><details class="more"><summary>See the prompt</summary><div class="pre">${esc(C.ideaPrompt(x))}</div></details><button class="go" data-idea="${x[0]}">Copy prompt</button></article>`;
function drawIdeas() {
  const el = $('#v-ideas');
  const tabs = `<div class="seg" role="group" aria-label="Ideas section" style="margin-top:14px"><button data-ideatab="starters" aria-pressed="${ideaTab === 'starters'}">Starter projects</button><button data-ideatab="finder" aria-pressed="${ideaTab === 'finder'}">Find my own</button></div>`;
  if (ideaTab === 'starters') {
    el.innerHTML = `<h2>${allIdeas().length} projects to start from</h2>${tabs}<p class="lead">If the frustration on a card isn’t true for you, skip it. Each prompt makes Claude check for good versions that already exist.</p><div class="row" style="margin-bottom:16px"><button data-pick>Pick one for me</button></div><div class="stack">${allIdeas().map(ideaCard).join('')}</div>`;
    return;
  }
  const master = P().master,
    full = finderMode === 'full' && master;
  el.innerHTML = `<h2>Find a project that fits you</h2>${tabs}<p class="lead">Your answers go straight into the prompts. Blue notes mark guesses, so fix those first.</p>
    ${master ? `<div class="seg" role="group" aria-label="Version"><button data-mode="steps" aria-pressed="${!full}">Four short steps</button><button data-mode="full" aria-pressed="${!!full}">Your full prompt</button></div>` : ''}
    <ol style="margin-bottom:20px">${HOW[full ? 'full' : 'steps'].map((x) => `<li>${x}</li>`).join('')}</ol>
    <div class="stack">${full ? `<div class="card">${promptBox('full', '', 'Copy full prompt', 'tall')}</div>` : C.STEPS.map(([n, d], i) => `<div class="card"><div><h3>${i + 1}. ${n}</h3><p class="mute">${d}</p></div>${promptBox('step-' + i, '', 'Copy step ' + (i + 1), i < 2 ? 'tall' : '')}</div>`).join('')}</div>
    <div class="block"><h3>Your answers</h3>${C.FIELDS.map(([k, label, , hint]) => `<div class="f"><label for="f-${k}">${label}</label><textarea id="f-${k}" data-field="${k}" rows="2" maxlength="4000"></textarea>${hint ? `<small class="hint">${hint}</small>` : ''}</div>`).join('')}
    <div class="f"><button data-reset>${resetLabel()}</button></div></div>`;
  fillAnswers();
}
function paintPrompts() {
  const a = answers();
  C.STEPS.forEach((s, i) => {
    const el = $('#step-' + i);
    if (el) el.textContent = fill(s[2], a);
  });
  const f = $('#full');
  if (f) f.textContent = fill(P().master, a);
}
function fillAnswers() {
  const a = answers();
  $$('[data-field]').forEach((t) => {
    t.value = a[t.dataset.field];
  });
  paintPrompts();
  growAll($('#v-ideas'));
}
/** The edits you had before “Go back to the original answers”, kept so you can undo it. */
let undo = null;
function resetLabel() {
  return undo ? 'Undo, bring back my edits' : 'Go back to the original answers';
}

/* ---------- prompt maker ---------- */

const fromPreset = (i) => {
  const p = C.PRESETS[i];
  return { p: i, goal: p[2], ctx: p[3], mat: p[4], sh: p[5], mv: [...p[6]] };
};
const maker = () => {
  const m = get(S(), 'maker');
  return m && Array.isArray(m.mv) ? { ...m, mv: [...m.mv] } : fromPreset(0);
};
function drawPrompts() {
  const m = maker();
  const group = (name, list, attr, on) =>
    `<div class="f" role="group" aria-label="${name}"><p style="font-weight:600;margin-bottom:8px">${name}</p><div class="row chips">${list.map((x, i) => `<button data-${attr}="${i}" aria-pressed="${on(i)}">${esc(x)}</button>`).join('')}</div></div>`;
  $('#v-prompts').innerHTML =
    `<h2>Make your own prompt</h2><p class="lead">It’s like ordering food for a friend. “Get lunch” is a gamble. “Chicken plate, no onions, by noon” gets you lunch.</p>
    <div class="row chips" role="group" aria-label="Examples to start from" style="margin-bottom:16px">${C.PRESETS.map((p, i) => `<button data-preset="${i}" aria-pressed="${m.p === i}">${p[0]}</button>`).join('')}</div>
    ${[
      ['goal', 'What do you want?'],
      ['ctx', 'What should Claude know first?'],
      ['mat', 'What are you giving it? (files, photos, links)'],
    ]
      .map(
        ([k, l]) =>
          `<div class="f"><label for="m-${k}">${l}</label><textarea id="m-${k}" data-make="${k}" rows="1" maxlength="4000">${esc(m[k])}</textarea></div>`,
      )
      .join('')}
    ${group(
      'What should come back?',
      C.SHAPES.map((s) => s[0].toUpperCase() + s.slice(1)),
      'shape',
      (i) => m.sh === i,
    )}
    ${group(
      'Power moves',
      C.MOVES.map((x) => x[0]),
      'move',
      (i) => m.mv.includes(i),
    )}
    <p class="mute small" id="why" aria-live="polite">Tap one to add it and see why it works.</p>
    <div class="block"><p class="mute small">What most people type</p><div class="weak">${esc(C.PRESETS[m.p]?.[1] || 'help me with this')}</div><p class="mute small" style="margin-bottom:6px">Your version</p><div class="stack">${promptBox('made', '')}<button data-clear>Clear it</button></div></div>`;
  paintMade();
  growAll($('#v-prompts'));
}
const paintMade = () => {
  $('#made').textContent = makePrompt(maker(), C.SHAPES, C.MOVES) || 'Start with what you want.';
};
const saveMaker = (m) => set('maker', m);
/** Swaps in another prompt. If you had changed the old one, you can get it back. */
function replaceMaker(next) {
  const old = maker(),
    yours = old.p < 0 ? !!(old.goal || old.ctx || old.mat) : JSON.stringify(old) !== JSON.stringify(fromPreset(old.p));
  saveMaker(next);
  drawPrompts();
  if (yours)
    toast('Your prompt was replaced.', {
      undo: () => {
        saveMaker(old);
        go('prompts');
      },
    });
}

/* ---------- saving to GitHub ---------- */

const status = { s: 'off', text: '' };
function say(s, text) {
  Object.assign(status, { s, text });
  if (storageFailed())
    Object.assign(status, { s: 'error', text: 'This browser isn’t letting the app save. Make a backup copy before you close it.' });
  const words = { off: 'Saved here', ok: 'Backed up', busy: 'Saving…', wait: 'Waiting', error: 'Needs you' };
  const b = $('#save');
  b.dataset.s = status.s;
  $('span', b).textContent = words[status.s];
  const line = $('#sheet-status');
  if (line) line.textContent = status.text;
}
let running = null,
  again = false,
  timer,
  fails = 0;
const later = (ms) => {
  clearTimeout(timer);
  timer = setTimeout(sync, ms);
};
async function sync() {
  if (IN_CLAUDE || !cfg()) return say('off', 'Everything is saved on this phone only.');
  if (running) {
    again = true;
    return running;
  }
  if (!navigator.onLine) return say('wait', 'No internet. Your changes are saved here and go up when you’re back online.');
  say('busy', 'Saving to your private repository…');
  running = (async () => {
    try {
      const { personalBroken } = await syncOnce(github(cfg()), box);
      fails = 0;
      if (!cfg()) return; // you disconnected while it was saving
      if (personalBroken)
        say(
          'error',
          'Your notes are backed up. But personal.json on GitHub has a typing mistake, so your own answers and ideas didn’t load. Ask Claude to fix that file.',
        );
      else say('ok', 'Backed up to your private repository.');
    } catch (e) {
      if (!cfg()) return;
      const known = !!e.kind;
      say(
        !known || NEEDS_YOU.includes(e.kind) ? 'error' : 'wait',
        known ? e.message : 'Something went wrong while saving to GitHub. Your changes are safe on this phone.',
      );
      if (!known) console.error(e);
      if (!NEEDS_YOU.includes(e.kind)) later([5000, 20000, 60000, 300000][Math.min(fails++, 3)]);
    }
  })();
  try {
    await running;
  } finally {
    running = null;
    if (again) {
      again = false;
      later(400);
    }
  }
}

/* ---------- the backup sheet ---------- */

function sheet(html) {
  const d = $('#sheet');
  $('#sheet-in').innerHTML = html;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
const close = '<button data-close>Close</button>';
function drawBackup(changeKey = false) {
  const c = cfg();
  const owner = c?.owner || (location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : '');
  const make = `https://github.com/settings/personal-access-tokens/new?name=Claude%20workbench&description=${encodeURIComponent('Lets the workbench app save to my private repository')}&contents=write${owner ? '&target_name=' + encodeURIComponent(owner) : ''}`;
  const git = IN_CLAUDE
    ? '<p>In this version, your ticks and notes stay in this app on this device. Make a copy now and then.</p>'
    : c && !changeKey
      ? `<p class="mute small">${esc(c.owner)}/${esc(c.repo)}, private</p><div class="row"><button class="go" data-savenow>Save now</button><button data-newkey>Use a new key</button><button data-off>Disconnect</button></div>`
      : `<p>Connect your private GitHub repository. Your notes get backed up there, and your own answers and ideas load from it.</p>
        <ol><li><a href="${esc(make)}" target="_blank" rel="noopener">Make a key on GitHub</a>. Under Repository access, choose <b>Only select repositories</b> and pick only <b>${DATA_REPO}</b>. Under Permissions, Contents should say <b>Read and write</b>.</li><li>Copy the key and paste it below.</li></ol>
        <form id="git"><label for="g-owner">GitHub username</label><input type="text" id="g-owner" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(owner)}">
        <label for="g-repo" style="margin-top:12px">Private repository</label><input type="text" id="g-repo" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(c?.repo || DATA_REPO)}">
        <label for="g-key" style="margin-top:12px">Key</label><input type="password" id="g-key" autocomplete="off" placeholder="github_pat_…">
        <p class="small" id="g-say" role="status" style="margin:10px 0"></p><button class="go" id="g-go">Connect</button></form>
        <p class="mute small">The key stays on this phone and is never part of a backup copy. Give it only that one repository, so it can’t open anything else.</p>`;
  sheet(`<div class="row" style="justify-content:space-between"><h2 id="sheet-h">Saving and backup</h2>${close}</div><p id="sheet-status" role="status"></p>${git}
    <h3>Backup copy</h3><p class="mute">Copy your data and paste it into Apple Notes. To bring it back, paste it here.</p><button data-export>Copy my data</button><div id="mycopy" class="pre tall" tabindex="0" hidden></div>
    <label for="back">Bring a copy back</label><textarea id="back" rows="2" placeholder="Paste the copied data"></textarea><button data-import>Add it to this app</button>`);
  say(status.s, status.text);
}
async function connect(e) {
  e.preventDefault();
  const c = { owner: $('#g-owner').value.trim(), repo: $('#g-repo').value.trim(), token: $('#g-key').value.trim() },
    out = $('#g-say'),
    b = $('#g-go');
  if (!c.owner || !c.repo || !c.token) {
    out.textContent = 'Fill in all three boxes.';
    return;
  }
  b.disabled = true;
  out.textContent = 'Checking…';
  try {
    await checkRepo(github(c));
    while (running) await running;
    setCfg(c);
    await sync();
    if ($('#sheet').open) drawBackup();
    toast(status.s === 'ok' ? 'Connected and backed up.' : status.text);
  } catch (err) {
    out.textContent = err.kind ? err.message : 'Something went wrong. Check the three boxes and try again.';
    b.disabled = false;
  }
}

/* ---------- moving between screens ---------- */

const VIEWS = { home: drawHome, lab: drawLab, abilities: drawAbilities, ideas: drawIdeas, prompts: drawPrompts };
let view = 'home';
function go(name) {
  view = VIEWS[name] ? name : 'home';
  for (const v of Object.keys(VIEWS)) {
    const el = $('#v-' + v);
    el.hidden = v !== view;
    if (el.hidden) el.innerHTML = ''; // the same card can appear on two screens, so only the open screen exists
    $('#t-' + v).setAttribute('aria-selected', v === view);
  }
  VIEWS[view]();
  growAll($('#v-' + view));
  scrollTo(0, 0);
  try {
    if (location.hash.slice(1) !== view) history.replaceState(null, '', '#' + view);
  } catch {
    /* the address is only a convenience */
  }
}

/* ---------- taps and typing ---------- */

const TAPS = {
  v: (id) => {
    if (id === 'abilities') family = 'all';
    go(id);
  },
  go: (id) => go(id),
  tool: (id) => {
    family = id;
    go('abilities');
  },
  fam: (id) => {
    family = id;
    listAbilities();
    $(`[data-fam="${id}"]`).focus({ preventScroll: true });
  },
  copy: (id) => {
    const el = $('#' + id);
    copyPrompt(el.textContent, el, /^step-[1-3]$/.test(id) ? 'the same chat' : 'a new chat');
  },
  idea: (id, b) => {
    $('details', b.parentElement).open = true;
    copyPrompt(C.ideaPrompt(allIdeas().find((x) => x[0] === id)), $('.pre', b.parentElement));
  },
  lab: openLab,
  goto: openLab,
  start: (id) => {
    const old = get(S(), 'active');
    set('active', id);
    openLab(id);
    if (old && old !== id)
      toast(`You put down “${titleOf(old)}”.`, {
        undo: () => {
          set('active', old);
          openLab(old);
        },
      });
    else toast('This is your one project now.');
  },
  opennote: (id) => {
    if (C.LAB.some((l) => l.id === id)) return openLab(id);
    family = 'all';
    go('abilities');
    $('#ab-' + CSS.escape(id))?.scrollIntoView({ block: 'start' });
  },
  undo: () => {
    const f = toastUndo;
    toastUndo = null;
    $('#toast').hidden = true;
    f?.();
  },
  drop: () => {
    set('active', null);
    drawHome();
  },
  done: (id) => {
    set('d:' + id, true);
    if (get(S(), 'active') === id) set('active', null);
    openLabs.delete(id);
    drawLab();
    scrollTo(0, 0);
    toast('Finished. Nice work.');
  },
  undone: (id) => {
    set('d:' + id, false);
    openLab(id);
  },
  labtab: (id) => {
    labTab = id;
    drawLab();
    $(`[data-labtab="${id}"]`).focus({ preventScroll: true });
  },
  place: (id) => {
    place = id;
    drawLab();
    $(`[data-place="${id}"]`).focus({ preventScroll: true });
  },
  ideatab: (id) => {
    ideaTab = id;
    drawIdeas();
    $(`[data-ideatab="${id}"]`).focus({ preventScroll: true });
  },
  mode: (id) => {
    finderMode = id;
    drawIdeas();
    $(`[data-mode="${id}"]`).focus({ preventScroll: true });
  },
  pick: () => {
    const all = $$('#v-ideas .card'),
      old = all.findIndex((c) => c.classList.contains('now'));
    let n;
    do n = Math.floor(Math.random() * all.length);
    while (n === old && all.length > 1);
    all.forEach((c, i) => c.classList.toggle('now', i === n));
    all[n].scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
  },
  reset: (_, b) => {
    if (undo) {
      for (const [k, v] of Object.entries(undo)) set('f:' + k, v);
      undo = null;
    } else {
      undo = {};
      for (const [k] of C.FIELDS) {
        const v = get(S(), 'f:' + k);
        if (v !== null) {
          undo[k] = v;
          set('f:' + k, null);
        }
      }
    }
    b.textContent = resetLabel();
    fillAnswers();
  },
  preset: (i) => replaceMaker(fromPreset(+i)),
  clear: () => {
    replaceMaker({ p: -1, goal: '', ctx: '', mat: '', sh: -1, mv: [] });
    $('#m-goal').focus();
  },
  shape: (i) => {
    const m = maker();
    m.sh = m.sh === +i ? -1 : +i;
    saveMaker(m);
    $$('[data-shape]').forEach((b, j) => b.setAttribute('aria-pressed', m.sh === j));
    paintMade();
  },
  move: (i, b) => {
    const m = maker(),
      n = +i;
    m.mv = m.mv.includes(n) ? m.mv.filter((x) => x !== n) : [...m.mv, n];
    saveMaker(m);
    b.setAttribute('aria-pressed', m.mv.includes(n));
    $('#why').textContent = `${C.MOVES[n][0]}: ${C.MOVES[n][2]}`;
    paintMade();
  },
  close: () => $('#sheet').close(),
  savenow: sync,
  off: () => {
    setCfg(null);
    sync();
    drawBackup();
    toast('Disconnected. Your data is still on this phone and on GitHub.');
  },
  newkey: () => drawBackup(true),
  export: async () => {
    const text = toText(S());
    if (await copyText(text)) return toast('Copied. Paste it into Apple Notes.');
    const el = $('#mycopy');
    el.textContent = text;
    el.hidden = false;
    selectAll(el);
    el.scrollIntoView({ block: 'center' });
    toast('Your phone didn’t allow copying. Press and hold the selected text, then tap Copy.');
  },
  import: () => {
    const t = $('#back').value.trim();
    if (!t) return toast('Paste your copied data first.');
    if (!restore(t)) return toast('That doesn’t look like workbench data. Nothing was changed.');
    $('#sheet').close();
    toast('Added. Newer changes on this phone were kept.');
  },
  update: () => {
    waiting?.postMessage('update');
  },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'save') return drawBackup();
  for (const [k, v] of Object.entries(b.dataset)) if (TAPS[k]) return TAPS[k](v, b);
});
const TYPING = {
  field: (k, v) => {
    if (undo) delete undo[k];
    set('f:' + k, v);
    paintPrompts();
  },
  note: (k, v) => set('n:' + k, v),
  make: (k, v) => {
    const m = maker();
    m[k] = v;
    saveMaker(m);
    paintMade();
  },
};
document.addEventListener('input', (e) => {
  if (e.target.tagName === 'TEXTAREA') grow(e.target);
  for (const [k, v] of Object.entries(e.target.dataset)) TYPING[k]?.(v, e.target.value);
});
document.addEventListener('change', (e) => {
  const id = e.target.dataset.tried;
  if (!id) return;
  set('t:' + id, e.target.checked);
  const n = e.target.closest('.card').querySelector(`[data-notefor="${id}"]`);
  n.hidden = !e.target.checked;
  growAll(n);
  if ($('#count')) $('#count').textContent = countText();
  const t = C.TOOLS.find((x) => x[0] === C.ABILITIES.find((a) => a[1] === id)[0]),
    old = $(`[data-tool="${t[0]}"]`);
  if (old) old.outerHTML = tool(t);
});
document.addEventListener(
  'toggle',
  (e) => {
    const id = e.target.dataset?.id;
    if (id) {
      e.target.open ? openLabs.add(id) : openLabs.delete(id);
      if (e.target.open) growAll(e.target);
    }
  },
  true,
);
document.addEventListener('submit', (e) => {
  if (e.target.id === 'git') connect(e);
  else e.preventDefault();
});
$('#sheet').addEventListener('click', (e) => {
  if (e.target.id === 'sheet') e.target.close();
});
$('#tabs').addEventListener('keydown', (e) => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  const names = Object.keys(VIEWS);
  go(names[(names.indexOf(view) + d + names.length) % names.length]);
  $('#t-' + view).focus();
});

/* ---------- new versions ---------- */

let waiting = null;
function offer(worker) {
  waiting = worker;
  $('#news').innerHTML = '<div class="in"><span>A new version is ready.</span><button class="btn" data-update>Update</button></div>';
  $('#news').hidden = false; // stays until you tap it
}
async function offline() {
  if (IN_CLAUDE || !('serviceWorker' in navigator)) return;
  try {
    let had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (had) location.reload();
      had = true;
    });
    const reg = await navigator.serviceWorker.register('sw.js');
    if (reg.waiting && had) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  } catch (e) {
    console.warn('The app works, but not offline yet.', e);
  }
}

/** Puts newer text from another device into the boxes on screen, so old text can't be saved over it. */
function refreshBoxes() {
  const a = answers(),
    m = maker();
  const put = (el, text) => {
    if (el.value !== text) {
      el.value = text;
      grow(el);
    }
  };
  $$('[data-note]').forEach((el) => put(el, get(S(), 'n:' + el.dataset.note, '')));
  $$('[data-field]').forEach((el) => put(el, a[el.dataset.field]));
  $$('[data-make]').forEach((el) => put(el, m[el.dataset.make]));
  paintPrompts();
  if ($('#made')) paintMade();
}

/* ---------- start ---------- */

onChange((why) => {
  if (why === 'you') {
    say(cfg() && !IN_CLAUDE ? 'busy' : 'off', cfg() ? 'Saving soon…' : 'Everything is saved on this phone only.');
    if (cfg()) later(2500);
    return;
  }
  const typing = document.activeElement?.matches?.('textarea,input') && !$('#sheet').open;
  if (typing) refreshBoxes();
  else VIEWS[view](); // never pull a screen away while you type
});
addEventListener('hashchange', () => go(location.hash.slice(1)));
addEventListener('resize', () => growAll());
addEventListener('online', () => later(500));
addEventListener('offline', () => sync());
document.addEventListener('visibilitychange', () => {
  fails = 0;
  if (cfg()) sync();
});
go(location.hash.slice(1));
document.fonts?.ready.then(() => growAll());
sync();
offline();
if (!IN_CLAUDE) navigator.storage?.persist?.().catch(() => {});
