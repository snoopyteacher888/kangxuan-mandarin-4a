/* 團隊競賽（老師要求）：紅藍兩隊輪流答題。這裡只有出題挑選、計分、獎勵，畫面在 pages/team.js */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else { root.H3A = root.H3A || {}; root.H3A.team = m; }
})(this, function () {
  var HARD_RATE = 0.4, MIN_STUDENTS = 3, HARD_SLOTS = 7, MAX_SPEAK = 2, COUNT = 10;
  var TIME = { choice: 20, speak: 40 };

  function shuffle(list, rnd) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* 全班答錯率；做過的人太少（不到 3 位）就不算 */
  function rateOf(stats, id) {
    var s = stats && stats[id];
    return s && s.students >= MIN_STUDENTS && s.n > 0 ? s.wrong / s.n : null;
  }
  /* cands：[{ id, kind:'choice'|'speak' }]。全班常錯的先挑（最多 7 題），其餘隨機補滿；說說看最多 2 題 */
  function pickQuestions(cands, stats, rnd, n, maxSpeak) {
    n = n || COUNT; rnd = rnd || Math.random; maxSpeak = maxSpeak === undefined ? MAX_SPEAK : maxSpeak;
    var out = [], used = {}, speak = 0;
    function take(c) {
      if (out.length >= n || used[c.id]) return;
      if (c.kind === 'speak' && speak >= maxSpeak) return;
      if (c.kind === 'speak') speak++;
      used[c.id] = true;
      var r = rateOf(stats, c.id);
      out.push({ id: c.id, kind: c.kind, hard: c.kind === 'speak' || (r !== null && r >= HARD_RATE) });
    }
    var rated = cands.filter(function (c) { var r = rateOf(stats, c.id); return r !== null && r > 0; })
      .sort(function (a, b) { return rateOf(stats, b.id) - rateOf(stats, a.id); });
    for (var i = 0; i < rated.length && out.length < Math.min(HARD_SLOTS, n); i++) take(rated[i]);
    shuffle(cands, rnd).forEach(take);
    return shuffle(out, rnd);
  }
  /* 答對 1 分、難題 2 分；換人第二次才答對拿一半 */
  function points(hard, attempt) { var p = hard ? 2 : 1; return attempt > 1 ? p / 2 : p; }
  function teamOf(i) { return i % 2 === 0 ? 'red' : 'blue'; }
  /* 全班恐龍的食物：每 2 分一個莓果（至少一片葉子），贏的隊伍多一個黃金果實 */
  function teamFood(score, winner) {
    var got = {}, berry = Math.floor(score / 2);
    if (berry) got.berry = berry; else got.leaf = 1;
    if (winner) got.gold = 1;
    return got;
  }
  return { pickQuestions: pickQuestions, points: points, teamOf: teamOf, teamFood: teamFood, rateOf: rateOf,
    HARD_RATE: HARD_RATE, MIN_STUDENTS: MIN_STUDENTS, HARD_SLOTS: HARD_SLOTS, MAX_SPEAK: MAX_SPEAK, COUNT: COUNT, TIME: TIME };
});
