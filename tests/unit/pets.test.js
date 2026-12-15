const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../assets/core/pets.js');
const never = () => 0.99, always = () => 0;

test('簡單關卡給葉子、較難的給莓果，第一次完成星星數就是份數', () => {
  let r = P.award({}, 'L01', 'hanzi', 3, '2026-12-15', 0.5, never);
  assert.deepEqual(r.got, { leaf: 3 });
  r = P.award(r.all, 'L01', 'sentence', 2, '2026-12-15', 0.5, never);
  assert.deepEqual(r.got, { berry: 2 });
  assert.equal(r.all.L01.inv.leaf, 3); assert.equal(r.all.L01.inv.berry, 2);
});
test('重玩進步補差額，沒進步每天每關 1 片鼓勵葉子', () => {
  let r = P.award({}, 'L01', 'quiz', 1, 'd1', 0.3, never);
  r = P.award(r.all, 'L01', 'quiz', 3, 'd1', 0.9, never); assert.deepEqual(r.got, { berry: 2 });
  r = P.award(r.all, 'L01', 'quiz', 3, 'd1', 0.9, never); assert.deepEqual(r.got, {});
  r = P.award(r.all, 'L01', 'quiz', 2, 'd2', 0.6, never); assert.deepEqual(r.got, { leaf: 1 });
});
test('肉排：每關第一次 100% 才給', () => {
  let r = P.award({}, 'L01', 'quiz', 3, 'd1', 1, never); assert.deepEqual(r.got, { berry: 3, meat: 1 });
  r = P.award(r.all, 'L01', 'quiz', 3, 'd2', 1, never); assert.deepEqual(r.got, { leaf: 1 });
});
test('營養劑隨機掉落，沒題目的關卡不掉', () => {
  assert.equal(P.award({}, 'L01', 'quiz', 3, 'd', 1, always).got.potion, 1);
  assert.equal(P.award({}, 'L01', 'read', 3, 'd', 0, always).got.potion, undefined);
});
test('0 顆星不給食物', () => { assert.equal(P.award({}, 'L01', 'quiz', 0, 'd', 0, always).count, 0); });
test('成長：葉子 1、肉排 2、莓果 3；4 孵化、10 長大', () => {
  let all = { L02: { inv: { leaf: 5, meat: 1, berry: 3, potion: 0 }, fed: [0, 0, 0] } }, r;
  r = P.feed(all, 'L02', 0, 'berry'); assert.equal(r.all.L02.fed[0], 3); assert.equal(r.stage, 'egg'); all = r.all;
  r = P.feed(all, 'L02', 0, 'leaf'); assert.equal(r.changed, true); assert.equal(r.stage, 'baby'); all = r.all;
  r = P.feed(all, 'L02', 0, 'meat'); assert.equal(r.all.L02.fed[0], 6); all = r.all;
  all = P.feed(all, 'L02', 0, 'berry').all; all = P.feed(all, 'L02', 0, 'berry').all;
  assert.equal(all.L02.fed[0], 10); assert.equal(P.feed(all, 'L02', 0, 'leaf').ok, false);
  assert.equal(P.feed(all, 'L02', 1, 'meat').ok, false); /* 沒有肉排了 */
  assert.equal(P.grownCount(all), 1);
});
test('營養劑只能餵還沒孵的蛋，孵出來是特殊恐龍', () => {
  let all = { L03: { inv: { potion: 2, berry: 2 }, fed: [0, 5, 0] } };
  assert.equal(P.feed(all, 'L03', 1, 'potion').ok, false);
  const r = P.feed(all, 'L03', 0, 'potion'); assert.equal(r.special, true); assert.equal(r.all.L03.fed[0], 1);
  assert.equal(P.feed(r.all, 'L03', 0, 'potion').ok, false); /* 已經是特殊的 */
});
test('舊版的「糧食」換成葉子', () => {
  const s = P.lessonState({ L01: { food: 4, fed: [2, 0, 0] } }, 'L01');
  assert.equal(s.inv.leaf, 4); assert.equal(s.food, undefined);
});
