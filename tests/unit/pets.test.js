const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../assets/core/pets.js');
const never = () => 0.99, always = () => 0;
const v2 = (o) => Object.assign({ v: 2 }, o);

test('簡單關卡給葉子、較難的給莓果、錯題複習給黃金果實，第一次完成星星數就是份數', () => {
  let r = P.award({}, 'L01', 'hanzi', 3, '2026-12-15', 0.5, never);
  assert.deepEqual(r.got, { leaf: 3 });
  r = P.award(r.all, 'L01', 'sentence', 2, '2026-12-15', 0.5, never);
  assert.deepEqual(r.got, { berry: 2 });
  r = P.award(r.all, 'L01', 'review', 1, '2026-12-15', 0.5, never);
  assert.deepEqual(r.got, { gold: 1 });
  assert.equal(r.all.L01.inv.leaf, 3); assert.equal(r.all.L01.inv.berry, 2); assert.equal(r.all.L01.inv.gold, 1);
});
test('重玩進步補差額；沒進步也給同一種食物，每天每關最多 3 份', () => {
  let r = P.award({}, 'L01', 'quiz', 1, 'd1', 0.3, never);
  r = P.award(r.all, 'L01', 'quiz', 3, 'd1', 0.9, never); assert.deepEqual(r.got, { berry: 2 });
  for (let i = 0; i < 3; i++) { r = P.award(r.all, 'L01', 'quiz', 3, 'd1', 0.9, never); assert.deepEqual(r.got, { berry: 1 }); }
  r = P.award(r.all, 'L01', 'quiz', 3, 'd1', 0.9, never); assert.deepEqual(r.got, {});
  r = P.award(r.all, 'L01', 'quiz', 2, 'd2', 0.6, never); assert.deepEqual(r.got, { berry: 1 });
  r = P.award(r.all, 'L01', 'hanzi', 3, 'd2', 0.6, never); r = P.award(r.all, 'L01', 'hanzi', 3, 'd2', 0.6, never);
  assert.deepEqual(r.got, { leaf: 1 });
});
test('訂正老師退回的句子：黃金果實，同一題每天一次', () => {
  let r = P.redo({}, 'L02', 'q1', 'd1'); assert.deepEqual(r.got, { gold: 1 });
  r = P.redo(r.all, 'L02', 'q1', 'd1'); assert.deepEqual(r.got, {});
  r = P.redo(r.all, 'L02', 'q2', 'd1'); assert.deepEqual(r.got, { gold: 1 });
  r = P.redo(r.all, 'L02', 'q1', 'd2'); assert.deepEqual(r.got, { gold: 1 });
  assert.equal(r.all.L02.inv.gold, 3);
});
test('肉排：100% 才給，同一關每天可以再拿 1 份', () => {
  let r = P.award({}, 'L01', 'quiz', 3, 'd1', 1, never); assert.deepEqual(r.got, { berry: 3, meat: 1 });
  r = P.award(r.all, 'L01', 'quiz', 3, 'd1', 1, never); assert.deepEqual(r.got, { berry: 1 });
  r = P.award(r.all, 'L01', 'quiz', 3, 'd1', 0.9, never); assert.deepEqual(r.got, { berry: 1 });
  r = P.award(r.all, 'L01', 'quiz', 3, 'd2', 0.9, never); assert.deepEqual(r.got, { berry: 1 });
  r = P.award(r.all, 'L01', 'quiz', 3, 'd2', 1, never); assert.deepEqual(r.got, { berry: 1, meat: 1 });
});
test('營養劑隨機掉落，沒題目的關卡不掉', () => {
  assert.equal(P.award({}, 'L01', 'quiz', 3, 'd', 1, always).got.potion, 1);
  assert.equal(P.award({}, 'L01', 'read', 3, 'd', 0, always).got.potion, undefined);
});
test('0 顆星不給食物', () => { assert.equal(P.award({}, 'L01', 'quiz', 0, 'd', 0, always).count, 0); });
test('階段：10 孵化、20 幼年、30 少年、40 成熟', () => {
  assert.deepEqual([0, 9, 10, 19, 20, 29, 30, 39, 40].map(P.stage),
    ['egg', 'egg', 'baby', 'baby', 'child', 'child', 'teen', 'teen', 'adult']);
  assert.deepEqual([0, 10, 25, 39, 40].map(P.nextAt), [10, 20, 30, 40, 40]);
});
test('成長：葉子 1、肉排 2、莓果 3、黃金果實 5，每到一個階段 changed', () => {
  let all = { L02: v2({ inv: { leaf: 5, meat: 1, berry: 3, gold: 9 }, fed: [0, 0, 0] }) }, r;
  r = P.feed(all, 'L02', 0, 'berry'); assert.equal(r.all.L02.fed[0], 3); assert.equal(r.stage, 'egg'); all = r.all;
  r = P.feed(all, 'L02', 0, 'gold'); assert.equal(r.all.L02.fed[0], 8); assert.equal(r.changed, false); all = r.all;
  r = P.feed(all, 'L02', 0, 'meat'); assert.equal(r.changed, true); assert.equal(r.from, 'egg'); assert.equal(r.stage, 'baby'); all = r.all;
  r = P.feed(all, 'L02', 0, 'gold'); assert.equal(r.stage, 'baby'); all = r.all;
  r = P.feed(all, 'L02', 0, 'gold'); assert.equal(r.stage, 'child'); assert.equal(r.changed, true); all = r.all;
  for (let i = 0; i < 3; i++) all = P.feed(all, 'L02', 0, 'gold').all;
  assert.equal(all.L02.fed[0], 35); assert.equal(P.stage(35), 'teen');
  r = P.feed(all, 'L02', 0, 'gold'); assert.equal(r.stage, 'adult'); assert.equal(r.all.L02.fed[0], 40); all = r.all;
  assert.equal(P.feed(all, 'L02', 0, 'leaf').ok, false);
  assert.equal(P.feed(all, 'L02', 1, 'meat').ok, false); /* 沒有肉排了 */
  assert.equal(P.grownCount(all), 1);
});
test('營養劑只能餵還沒孵的蛋，孵出來是特殊恐龍', () => {
  let all = { L03: v2({ inv: { potion: 2, berry: 2 }, fed: [0, 15, 0] }) };
  assert.equal(P.feed(all, 'L03', 1, 'potion').ok, false);
  const r = P.feed(all, 'L03', 0, 'potion'); assert.equal(r.special, true); assert.equal(r.all.L03.fed[0], 1);
  assert.equal(P.feed(r.all, 'L03', 0, 'potion').ok, false); /* 已經是特殊的 */
});
test('舊版進度 ×4（孵出來的還是孵出來、長大的還是長大）；更舊的「糧食」換成葉子', () => {
  const s = P.lessonState({ L01: { food: 4, fed: [2, 5, 10] } }, 'L01');
  assert.equal(s.inv.leaf, 4); assert.equal(s.food, undefined);
  assert.deepEqual(s.fed, [8, 20, 40]);
  assert.deepEqual(P.lessonState({ L01: s }, 'L01').fed, [8, 20, 40]); /* 只換一次 */
  assert.equal(P.grownCount({ L01: { fed: [10, 4, 0] } }), 1);
});
test('朗讀課文：念對一段給迷你果實，湊滿給黃金果實，全部念完 3 顆；整課重念一遍每天再 1 顆', () => {
  assert.deepEqual([3, 4, 5, 7, 9, 10, 13].map(P.miniPer), [1, 2, 2, 3, 3, 4, 5]);
  let r = P.readUnit({}, 'L01', 0, 5, 'd1'); assert.deepEqual(r.got, {}); assert.equal(r.done, 1); assert.equal(r.mini, 1); assert.equal(r.per, 2);
  r = P.readUnit(r.all, 'L01', 0, 5, 'd1'); assert.equal(r.done, 1);
  r = P.readUnit(r.all, 'L01', 3, 5, 'd1'); assert.deepEqual(r.got, { gold: 1 }); assert.equal(r.mini, 0); assert.equal(r.fruits, 1);
  r = P.readUnit(r.all, 'L01', 1, 5, 'd1'); assert.deepEqual(r.got, {});
  r = P.readUnit(r.all, 'L01', 2, 5, 'd1'); assert.deepEqual(r.got, { gold: 1 });
  r = P.readUnit(r.all, 'L01', 4, 5, 'd1'); assert.deepEqual(r.got, { gold: 1 }); assert.equal(r.all.L01.inv.gold, 3);
  for (let i = 0; i < 4; i++) { r = P.readUnit(r.all, 'L01', i, 5, 'd2'); assert.deepEqual(r.got, {}); }
  r = P.readUnit(r.all, 'L01', 4, 5, 'd2'); assert.deepEqual(r.got, { gold: 1 });
  r = P.readUnit(r.all, 'L01', 4, 5, 'd2'); assert.deepEqual(r.got, {});
  assert.deepEqual(P.readState(r.all, 'L01', 5).done.length, 5);
  assert.deepEqual(P.award(r.all, 'L01', 'readaloud', 3, 'd2', 1, () => 0).got, {});
});
