/* 團隊競賽：出題挑選、計分、獎勵 */
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../assets/core/team.js');
const seq = () => { let i = 0; return () => ((i++ * 0.37) % 1); };
const cands = [...Array(20)].map((_, i) => ({ id: 'c' + i, kind: 'choice' })).concat([{ id: 's1', kind: 'speak' }, { id: 's2', kind: 'speak' }, { id: 's3', kind: 'speak' }]);

test('hard-first: common wrong questions are picked and marked hard', () => {
  const stats = { c5: { n: 10, wrong: 8, students: 5 }, c6: { n: 10, wrong: 5, students: 4 }, c7: { n: 2, wrong: 2, students: 2 }, c8: { n: 10, wrong: 1, students: 5 } };
  const qs = T.pickQuestions(cands, stats, seq());
  assert.equal(qs.length, 10);
  assert.ok(qs.find(q => q.id === 'c5').hard);
  assert.ok(qs.find(q => q.id === 'c6').hard);
  assert.ok(!qs.some(q => q.id === 'c7' && q.hard));
  assert.equal(new Set(qs.map(q => q.id)).size, 10);
  assert.ok(qs.filter(q => q.kind === 'speak').length <= 2);
  qs.filter(q => q.kind === 'speak').forEach(q => assert.ok(q.hard));
});
test('no stats: still 10 random questions', () => { assert.equal(T.pickQuestions(cands, {}, seq()).length, 10); });
test('no speak data: all choice, still 10', () => {
  const qs = T.pickQuestions(cands.filter(c => c.kind === 'choice'), {}, seq());
  assert.equal(qs.length, 10); assert.ok(qs.every(q => q.kind === 'choice'));
});
test('few candidates: returns what exists', () => { assert.equal(T.pickQuestions(cands.slice(0, 4), {}, seq()).length, 4); });
test('points', () => { assert.equal(T.points(false, 1), 1); assert.equal(T.points(true, 1), 2); assert.equal(T.points(false, 2), 0.5); assert.equal(T.points(true, 2), 1); });
test('turns alternate red first', () => { assert.deepEqual([0, 1, 2].map(T.teamOf), ['red', 'blue', 'red']); });
test('team food: everyone gets food, winner gets a gold', () => {
  assert.deepEqual(T.teamFood(4, true), { berry: 2, gold: 1 });
  assert.deepEqual(T.teamFood(4, false), { berry: 2 });
  assert.deepEqual(T.teamFood(0, false), { leaf: 1 });
});
test('跨年級：一邊 5 題，說說看最多 1 題', () => {
  const stats = { s1: { n: 5, wrong: 5, students: 5 }, s2: { n: 5, wrong: 5, students: 5 } };
  const qs = T.pickQuestions(cands, stats, seq(), 5, 1);
  assert.equal(qs.length, 5);
  assert.ok(qs.filter(q => q.kind === 'speak').length <= 1);
});
