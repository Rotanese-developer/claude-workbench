// The phone's own storage. Every change is saved here first, before any internet is involved.
import { empty, parse, toText, put, merge } from './core.js';

const NAME = 'workbench:'; // other apps on the same web address use other names
const memory = new Map(); // used only when the browser refuses storage
let refused = false;

function read(key) {
  try {
    const v = localStorage.getItem(NAME + key);
    return v ?? memory.get(key) ?? null;
  } catch {
    refused = true;
    return memory.get(key) ?? null;
  }
}
function write(key, value) {
  try {
    if (value === null) {
      localStorage.removeItem(NAME + key);
      memory.delete(key);
    } else localStorage.setItem(NAME + key, value);
    refused = false;
  } catch {
    refused = true;
    value === null ? memory.delete(key) : memory.set(key, value);
  }
}
const readJson = (key) => {
  try {
    return JSON.parse(read(key));
  } catch {
    return null;
  }
};

/** True when the last save did not reach the phone's storage. */
export const storageFailed = () => refused;

const raw = read('state');
let state = raw ? parse(raw) : empty();
/** Set when the saved data could not be read. The damaged text is kept, never thrown away. */
export const wasDamaged = !state;
if (!state) {
  write('damaged', raw);
  state = empty();
}

const watchers = new Set();
export const onChange = (fn) => watchers.add(fn);
const changed = (why) => {
  for (const fn of watchers) fn(why);
};

export const S = () => state;
export function set(key, value) {
  put(state, key, value);
  write('state', toText(state));
  changed('you');
}

// Another window of the same app saved something: take it in.
addEventListener('storage', (e) => {
  if (e.key !== NAME + 'state' || !e.newValue) return;
  const other = parse(e.newValue);
  if (other) {
    state = merge(state, other);
    changed('sync');
  }
});

export function restore(text) {
  const other = parse(text);
  if (!other) return false;
  state = merge(state, other);
  write('state', toText(state));
  changed('sync');
  return true;
}

/** personal.json: your own answers, ideas and prompts. Checked, because a typing mistake there must not break the app. */
export function cleanPersonal(d) {
  const texts = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => typeof v === 'string'));
  return {
    fields: texts(d?.fields),
    prompts: texts(d?.prompts),
    master: typeof d?.master === 'string' ? d.master : '',
    ideas: (Array.isArray(d?.ideas) ? d.ideas : []).filter(
      (x) => Array.isArray(x) && x.length === 7 && x.every((t) => typeof t === 'string'),
    ),
  };
}
let personal = cleanPersonal(globalThis.WORKBENCH_PERSONAL || readJson('personal'));
export const P = () => personal;

export const cfg = () => readJson('github');
export const setCfg = (c) => {
  write('github', c ? JSON.stringify(c) : null);
  write('marks', null);
};

/** What sync.js needs to reach this storage. */
export const box = {
  state: () => state,
  setState: (s) => {
    const before = toText(state);
    state = s;
    const now = toText(s);
    if (now !== before) {
      write('state', now);
      changed('sync');
    }
  },
  personal: (text) => {
    let d;
    try {
      d = JSON.parse(text);
    } catch {
      return false;
    }
    write('personal', JSON.stringify(d));
    personal = cleanPersonal(d);
    changed('sync');
    return true;
  },
  marks: () => readJson('marks') || {},
  setMarks: (m) => write('marks', JSON.stringify(m)),
};
