const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../assets/core/pets.js');

test('第一次完成：星星數就是糧食', () => {
  const r = P.award({}, 'L01', 'quiz', 3, '2026-12-15');
  assert.equal(r.got, 3); assert.equal(r.all.L01.food, 3);
});
test('重玩進步只補差額，沒進步每天每關只給 1 份', () => {
  let r = P.award({}, 'L01', 'quiz', 1, '2026-12-15');
  r = P.award(r.all, 'L01', 'quiz', 3, '2026-12-15'); assert.equal(r.got, 2);
  r = P.award(r.all, 'L01', 'quiz', 3, '2026-12-15'); assert.equal(r.got, 0);
  r = P.award(r.all, 'L01', 'quiz', 2, '2026-12-16'); assert.equal(r.got, 1);
  r = P.award(r.all, 'L01', 'quiz', 2, '2026-12-16'); assert.equal(r.got, 0);
  r = P.award(r.all, 'L01', 'map', 2, '2026-12-16'); assert.equal(r.got, 2);
  assert.equal(r.all.L01.food, 6);
});
test('0 顆星不給糧食', () => { assert.equal(P.award({}, 'L01', 'quiz', 0, 'd').got, 0); });
test('餵 4 份孵化、10 份長大，沒糧食不能餵', () => {
  let all = { L02: { food: 11, fed: [0, 0, 0] } }, r;
  for (let i = 0; i < 3; i++) all = P.feed(all, 'L02', 0).all;
  r = P.feed(all, 'L02', 0); assert.equal(r.changed, true); assert.equal(r.stage, 'baby'); all = r.all;
  for (let i = 0; i < 5; i++) all = P.feed(all, 'L02', 0).all;
  r = P.feed(all, 'L02', 0); assert.equal(r.stage, 'adult'); all = r.all;
  assert.equal(P.feed(all, 'L02', 0).ok, false);
  assert.equal(all.L02.food, 1); assert.equal(P.grownCount(all), 1);
  all = P.feed(all, 'L02', 1).all; assert.equal(P.feed(all, 'L02', 1).ok, false);
});
