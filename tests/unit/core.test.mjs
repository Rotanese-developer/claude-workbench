import test from 'node:test';
import assert from 'node:assert/strict';
import { empty, parse, toText, get, put, merge, notes, fill, makePrompt } from '../../app/js/core.js';

const of = (o) => { const s = empty(); for (const [k, [v, t]] of Object.entries(o)) s.items[k] = { v, t }; return s; };

test('saving and reading back gives the same data, emoji included', () => {
  const s = empty(); put(s, 'n:x', 'Håfa adai 🌴 "quotes" <b>', 5); put(s, 't:y', true, 6);
  assert.deepEqual(parse(toText(s)), s);
});
test('damaged or strange text is refused, not guessed at', () => {
  for (const bad of ['', '{', 'null', '[]', '5', '{"v":2,"items":{}}', '{"v":1}', '{"v":1,"items":[]}', '{"v":1,"items":null}']) assert.equal(parse(bad), null, bad);
});
test('broken single items are dropped and the good ones stay', () => {
  assert.deepEqual(parse('{"v":1,"items":{"a":{"v":1,"t":2},"b":7,"c":{"v":1},"d":null,"e":{"v":1,"t":"9"}}}').items, { a: { v: 1, t: 2 } });
});
test('the newer item wins, one item at a time, in either order', () => {
  const a = of({ x: ['old', 1], y: ['new', 9], only: [1, 1] }), b = of({ x: ['new', 2], y: ['old', 3] });
  assert.deepEqual(merge(a, b), merge(b, a));
  assert.equal(get(merge(a, b), 'x'), 'new'); assert.equal(get(merge(a, b), 'y'), 'new'); assert.equal(get(merge(a, b), 'only'), 1);
});
test('a tie gives the same answer on both devices', () => { const a = of({ x: ['p', 5] }), b = of({ x: ['q', 5] }); assert.deepEqual(merge(a, b), merge(b, a)); });
test('a change still counts as newer when the phone clock went backwards', () => { const s = of({ x: ['a', 1000] }); put(s, 'x', 'b', 10); assert.equal(s.items.x.t, 1001); });
test('same data always gives the same text', () => assert.equal(toText(of({ a: [1, 1], b: [2, 2] })), toText(of({ b: [2, 2], a: [1, 1] }))));
test('false and empty text are real answers, not missing ones', () => { const s = of({ a: [false, 1], b: ['', 1], c: [null, 1] }); assert.equal(get(s, 'a', 'd'), false); assert.equal(get(s, 'b', 'd'), ''); assert.equal(get(s, 'c', 'd'), 'd'); });
test('notes come newest first and skip empty ones', () => assert.deepEqual(notes(of({ 'n:a': ['one', 1], 'n:b': ['  ', 9], 'n:c': ['two', 5], 't:a': [true, 8] })).map((n) => n.id), ['c', 'a']));
test('blanks are filled, and an empty answer says so', () => { assert.equal(fill('A {{x}} B {{y}}', { x: ' 1 ', y: ' ' }), 'A 1 B (left blank, please make a reasonable guess and tell me what it is)'); });
test('an answer containing {{ }} or $& is kept as typed', () => assert.equal(fill('{{x}}', { x: '$& {{y}}' }), '$& {{y}}'));
test('the prompt maker skips empty parts', () => {
  const sh = ['a table', 'one question at a time'], mv = [['n', 'Do it.']];
  assert.equal(makePrompt({ goal: ' Go ', ctx: '', mat: '', sh: -1, mv: [] }, sh, mv), 'Go');
  assert.equal(makePrompt({ goal: 'Go', ctx: 'c', mat: 'm', sh: 0, mv: [0, 99] }, sh, mv), 'Go\n\nWhat you should know: c\n\nI’m giving you: m\n\nGive it to me as a table.\n\nHow to work:\n- Do it.');
  assert.match(makePrompt({ goal: 'Go', sh: 1 }, sh, mv), /one question at a time\.$/);
  assert.equal(makePrompt({}, sh, mv), '');
});
