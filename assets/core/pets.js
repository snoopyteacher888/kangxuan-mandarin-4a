/* 養恐龍（老師要求：讓學生透過養寵物增加學習動機）
   每一課有 3 顆恐龍蛋。做完這一課的關卡會得到這一課的食物（四種，老師定的規則）：
   - 葉子：比較簡單的關卡給，成長 +1
   - 莓果：比較難的關卡給，成長 +3（最快）
     第一次完成：拿到幾顆星就給幾份；重玩拿到更多星星補差額；沒進步每天每關給 1 片鼓勵葉子
   - 肉排：每一關第一次全部第一次就答對（100%）給 1 份，成長 +2
   - 營養劑：有拿到食物時隨機掉落，答對率越高越容易掉；餵給還沒孵的蛋，孵出來就是閃亮的特殊恐龍（成長 +1）
   成長 4 點蛋孵化、10 點長大。食物和恐龍存在這台裝置。 */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else { root.H3A = root.H3A || {}; root.H3A.pets = m; }
})(this, function () {
  var HATCH = 4, GROWN = 10, PER_LESSON = 3;
  var GROW = { leaf: 1, meat: 2, berry: 3, potion: 1 };
  var KINDS = ['leaf', 'meat', 'berry', 'potion'];
  /* 比較簡單的關卡給葉子，其他（較難的）給莓果 */
  var EASY = ['read', 'listen', 'hanzi', 'vocab', 'charword', 'similar', 'review', 'feedback'];
  var POTION_RATE = 0.4; /* 答對率 100% 時掉營養劑的機率 */

  function foodFor(activity) { return EASY.indexOf(activity) >= 0 ? 'leaf' : 'berry'; }
  function lessonState(all, lessonId) {
    var s = all[lessonId] || {};
    if (!s.fed || s.fed.length !== PER_LESSON) s.fed = [0, 0, 0];
    if (!s.special || s.special.length !== PER_LESSON) s.special = [false, false, false];
    s.inv = s.inv || {}; KINDS.forEach(function (k) { s.inv[k] = s.inv[k] || 0; });
    /* 舊版只有一種「糧食」：換成葉子 */
    if (s.food) { s.inv.leaf += s.food; }
    delete s.food;
    s.best = s.best || {}; s.daily = s.daily || {}; s.perfect = s.perfect || {};
    return s;
  }
  function total(inv) { return KINDS.reduce(function (n, k) { return n + (inv[k] || 0); }, 0); }
  /* 做完一關：回傳這次得到的食物 { leaf, berry, meat, potion }（不改原本的物件）
     rate：第一次就答對的比例（沒有題目的關卡傳 0）；rand：測試時可以換掉 Math.random */
  function award(all, lessonId, activity, stars, today, rate, rand) {
    all = JSON.parse(JSON.stringify(all || {}));
    rand = rand || Math.random; rate = rate || 0;
    var s = lessonState(all, lessonId), got = {};
    stars = Math.max(0, Math.min(3, stars || 0));
    var before = s.best[activity] || 0, day = today + '|' + activity;
    if (stars > before) { got[foodFor(activity)] = stars - before; s.best[activity] = stars; }
    else if (stars > 0 && !s.daily[day]) got.leaf = 1;
    if (rate >= 1 && !s.perfect[activity]) { got.meat = 1; s.perfect[activity] = 1; }
    if (total(got)) {
      s.daily[day] = 1;
      if (rate > 0 && rand() < POTION_RATE * rate) got.potion = 1;
    }
    Object.keys(s.daily).forEach(function (k) { if (k.split('|')[0] !== today) delete s.daily[k]; });
    Object.keys(got).forEach(function (k) { s.inv[k] += got[k]; });
    all[lessonId] = s;
    return { all: all, got: got, count: total(got) };
  }
  /* 能不能把這種食物餵給這一隻 */
  function canFeed(s, idx, kind) {
    if (!s.inv[kind] || s.fed[idx] >= GROWN) return false;
    if (kind === 'potion') return stage(s.fed[idx]) === 'egg' && !s.special[idx];
    return true;
  }
  function feed(all, lessonId, idx, kind) {
    all = JSON.parse(JSON.stringify(all || {}));
    var s = lessonState(all, lessonId);
    kind = kind || 'leaf';
    if (!canFeed(s, idx, kind)) return { all: all, ok: false };
    var before = stage(s.fed[idx]);
    s.inv[kind] -= 1;
    if (kind === 'potion') s.special[idx] = true;
    s.fed[idx] = Math.min(GROWN, s.fed[idx] + GROW[kind]);
    all[lessonId] = s;
    return { all: all, ok: true, kind: kind, changed: stage(s.fed[idx]) !== before, stage: stage(s.fed[idx]), special: s.special[idx] };
  }
  function stage(fed) { return fed >= GROWN ? 'adult' : fed >= HATCH ? 'baby' : 'egg'; }
  function grownCount(all) {
    var n = 0;
    Object.keys(all || {}).forEach(function (id) { (all[id].fed || []).forEach(function (f) { if (f >= GROWN) n++; }); });
    return n;
  }
  return { award: award, feed: feed, canFeed: canFeed, stage: stage, lessonState: lessonState, grownCount: grownCount, foodFor: foodFor, total: total,
    HATCH: HATCH, GROWN: GROWN, PER_LESSON: PER_LESSON, GROW: GROW, KINDS: KINDS };
});
