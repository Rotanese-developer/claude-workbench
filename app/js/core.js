// The rules, with no screen code and no internet code, so they are easy to test.
//
// Everything you do is kept as small labelled items: { "t:slides": { v: true, t: 1767170000000 } }
//   v = the value, t = when it changed (milliseconds).
// When two copies meet (this phone and GitHub), the newer item wins, one item at a time.
//
// Labels:   f:NAME  an answer in the project finder      t:ID  ability tried
//           n:ID    a note                               d:ID  Lab project finished
//           active  the one Lab project in progress      maker the prompt you are building

export const empty = () => ({ v: 1, items: {} });

const isItem = (x) => !!x && typeof x === 'object' && 'v' in x && Number.isFinite(x.t);

/** Turns saved text back into data. Returns null when it is damaged, so nobody overwrites it by accident. */
export function parse(text) {
  let d;
  try {
    d = JSON.parse(text);
  } catch {
    return null;
  }
  if (!d || d.v !== 1 || !d.items || typeof d.items !== 'object' || Array.isArray(d.items)) return null;
  const items = {};
  for (const [k, x] of Object.entries(d.items)) if (isItem(x) && k !== '__proto__') items[k] = { v: x.v, t: x.t };
  return { v: 1, items };
}

/** Always the same text for the same data, so "did anything change?" is a simple comparison. */
export function toText(state) {
  const items = {};
  for (const k of Object.keys(state.items).sort()) items[k] = { v: state.items[k].v, t: state.items[k].t };
  return JSON.stringify({ v: 1, items }, null, 1) + '\n';
}

export const get = (state, key, fallback = null) => state.items[key]?.v ?? fallback;

/** Saves one item. The time always moves forward, even if the phone's clock was changed. */
export function put(state, key, value, now = Date.now()) {
  state.items[key] = { v: value, t: Math.max(now, (state.items[key]?.t || 0) + 1) };
}

/** The newer item wins. A tie is settled the same way on every device. */
export function merge(a, b) {
  const out = empty();
  for (const k of new Set([...Object.keys(a.items), ...Object.keys(b.items)])) {
    const x = a.items[k],
      y = b.items[k];
    out.items[k] = !y ? x : !x ? y : x.t !== y.t ? (x.t > y.t ? x : y) : JSON.stringify(x.v) >= JSON.stringify(y.v) ? x : y;
  }
  return out;
}

/** Notes, newest first. */
export const notes = (state) =>
  Object.entries(state.items)
    .filter(([k, x]) => k.startsWith('n:') && typeof x.v === 'string' && x.v.trim())
    .map(([k, x]) => ({ id: k.slice(2), text: x.v, t: x.t }))
    .sort((a, b) => b.t - a.t);

const LEFT_BLANK = '(left blank, please make a reasonable guess and tell me what it is)';
/** Puts your answers into the {{blanks}} of a prompt. */
export const fill = (template, answers) => template.replace(/\{\{(\w+)\}\}/g, (_, k) => String(answers[k] || '').trim() || LEFT_BLANK);

/** Builds a prompt from the prompt maker's choices. */
export function makePrompt(m, shapes, moves) {
  const t = (x) => String(x || '').trim();
  return [
    t(m.goal),
    t(m.ctx) && 'What you should know: ' + t(m.ctx),
    t(m.mat) && 'I’m giving you: ' + t(m.mat),
    shapes[m.sh] && (m.sh === shapes.length - 1 ? 'Work with me one question at a time.' : 'Give it to me as ' + shapes[m.sh] + '.'),
    m.mv?.length &&
      'How to work:\n' +
        m.mv
          .filter((i) => moves[i])
          .map((i) => '- ' + moves[i][1])
          .join('\n'),
  ]
    .filter(Boolean)
    .join('\n\n');
}
