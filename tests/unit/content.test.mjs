import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../app/js/content.js';

test('every id is used once', () => { const ids = [...C.ABILITIES.map((a) => a[1]), ...C.LAB.map((l) => l.id)]; assert.equal(new Set(ids).size, ids.length); const i = C.IDEAS.map((x) => x[0]); assert.equal(new Set(i).size, i.length); });
test('every ability belongs to a tool and is complete', () => { for (const a of C.ABILITIES) { assert.equal(a.length, 6, a[1]); assert.ok(C.TOOLS.some((t) => t[0] === a[0]), a[1]); assert.ok(a.every(Boolean), a[1]); } });
test('every Lab project has steps, a prompt, a finish line and fixes for trouble', () => {
  for (const l of C.LAB) { for (const k of ['name', 'pay', 'time', 'cost', 'prompt', 'done', 'how']) assert.ok(l[k], l.id + ' ' + k); assert.ok(l.first.length >= 3 && l.first.length <= 4, l.id); assert.ok(l.need.length && l.traps.length >= 2, l.id); assert.ok(C.PLACES.some((p) => p[0] === l.place), l.id); }
});
test('links are safe and complete', () => { for (const [, u] of [...C.LAB.flatMap((l) => l.links), ...C.MCP.repos]) assert.match(u, /^https:\/\/[\w.-]+\//); });
test('every blank in the finder steps has a question', () => { const known = C.FIELDS.map((f) => f[0]); for (const s of C.STEPS) for (const [, k] of s[2].matchAll(/\{\{(\w+)\}\}/g)) assert.ok(known.includes(k), k); });
test('presets point at real choices', () => { for (const p of C.PRESETS) { assert.ok(C.SHAPES[p[5]]); assert.ok(p[6].every((i) => C.MOVES[i])); } });
