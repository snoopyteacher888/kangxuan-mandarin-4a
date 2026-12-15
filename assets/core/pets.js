/* 養恐龍（老師要求：讓學生透過養寵物增加學習動機）
   每一課有 3 顆恐龍蛋。做完這一課的關卡會得到這一課的食物（老師定的規則）：
   - 葉子：比較簡單的關卡給，成長 +1
   - 莓果：比較難的關卡給，成長 +3
   - 黃金果實（稀有）：錯題複習、訂正老師退回的句子給，成長 +5
     每一關只給自己那一種食物。第一次完成：拿到幾顆星就給幾份；重玩拿到更多星星補差額；
     沒進步也有鼓勵：重複練習每天每關最多再給 3 份
   - 朗讀課文：每念對一段得到 1 顆迷你果實；每課段數不一樣，每 ⌈段數÷3⌉ 顆迷你果實換 1 顆黃金果實，
     最後一顆在整課念完時給，一課全部念完共 3 顆；
     念完以後再從頭念一遍，每天再給 1 顆
   - 肉排：一關全部第一次就答對（100%）給 1 份，同一關每天都可以再拿 1 份（老師要求），成長 +2
   - 營養劑：有拿到食物時隨機掉落，答對率越高越容易掉；餵給還沒孵的蛋，孵出來就是閃亮的特殊恐龍（成長 +1）
   成長 10 點蛋孵化（寶寶），20 點幼年、30 點少年、40 點成熟。食物和恐龍存在這台裝置。 */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else { root.H3A = root.H3A || {}; root.H3A.pets = m; }
})(this, function () {
  var HATCH = 10, STEP = 10, GROWN = 40, PER_LESSON = 3, VERSION = 2;
  var STAGES = ['egg', 'baby', 'child', 'teen', 'adult'];
  var GROW = { leaf: 1, meat: 2, berry: 3, gold: 5, potion: 1 };
  var KINDS = ['leaf', 'berry', 'gold', 'meat', 'potion'];
  /* 比較簡單的關卡給葉子，錯題複習給黃金果實，其他（較難的）給莓果 */
  var EASY = ['read', 'listen', 'hanzi', 'vocab', 'charword', 'similar'];
  var RARE = ['review', 'redo', 'readaloud'];
  var REPEAT_MAX = 3;     /* 重複練習：每天每關最多再給幾份 */
  var POTION_RATE = 0.4;  /* 答對率 100% 時掉營養劑的機率 */

  function foodFor(activity) { return RARE.indexOf(activity) >= 0 ? 'gold' : EASY.indexOf(activity) >= 0 ? 'leaf' : 'berry'; }
  function lessonState(all, lessonId) {
    var s = all[lessonId] || {};
    if (!s.fed || s.fed.length !== PER_LESSON) s.fed = [0, 0, 0];
    /* 舊版 4 點孵化、10 點長大：進度 ×4，原本孵出來的還是孵出來、長大的還是長大 */
    if (s.v !== VERSION) { s.fed = s.fed.map(function (f) { return Math.min(GROWN, f * 4); }); s.v = VERSION; }
    if (!s.special || s.special.length !== PER_LESSON) s.special = [false, false, false];
    s.inv = s.inv || {}; KINDS.forEach(function (k) { s.inv[k] = s.inv[k] || 0; });
    /* 更舊的版本只有一種「糧食」：換成葉子 */
    if (s.food) { s.inv.leaf += s.food; }
    delete s.food;
    s.best = s.best || {}; s.daily = s.daily || {}; s.perfect = s.perfect || {}; s.redo = s.redo || {};
    return s;
  }
  function total(inv) { return KINDS.reduce(function (n, k) { return n + (inv[k] || 0); }, 0); }
  function prune(s, today) {
    Object.keys(s.daily).forEach(function (k) { if (k.split('|')[0] !== today) delete s.daily[k]; });
    Object.keys(s.redo).forEach(function (k) { if (s.redo[k] !== today) delete s.redo[k]; });
  }
  function done(all, lessonId, s, got) {
    Object.keys(got).forEach(function (k) { s.inv[k] += got[k]; });
    all[lessonId] = s;
    return { all: all, got: got, count: total(got) };
  }
  /* 做完一關：回傳這次得到的食物 { leaf, berry, gold, meat, potion }（不改原本的物件）
     rate：第一次就答對的比例（沒有題目的關卡傳 0）；rand：測試時可以換掉 Math.random */
  function award(all, lessonId, activity, stars, today, rate, rand) {
    all = JSON.parse(JSON.stringify(all || {}));
    rand = rand || Math.random; rate = rate || 0;
    var s = lessonState(all, lessonId), got = {}, kind = foodFor(activity);
    stars = Math.max(0, Math.min(3, stars || 0));
    /* 朗讀課文的果實是一段一段給的（readUnit），做完不另外給 */
    if (activity === 'readaloud') { prune(s, today); return done(all, lessonId, s, got); }
    var before = s.best[activity] || 0, day = today + '|' + activity, reps = +s.daily[day] || 0;
    if (stars > before) { got[kind] = stars - before; s.best[activity] = stars; }
    else if (stars > 0 && reps < REPEAT_MAX) { got[kind] = 1; s.daily[day] = reps + 1; }
    if (rate >= 1 && s.perfect[activity] !== today) { got.meat = 1; s.perfect[activity] = today; }
    if (total(got) && rate > 0 && rand() < POTION_RATE * rate) got.potion = 1;
    prune(s, today);
    return done(all, lessonId, s, got);
  }
  /* 訂正老師退回的句子（重說一次）：給 1 顆黃金果實，同一題每天一次 */
  function redo(all, lessonId, qid, today) {
    all = JSON.parse(JSON.stringify(all || {}));
    var s = lessonState(all, lessonId), got = {};
    prune(s, today);
    if (s.redo[qid] !== today) { got.gold = 1; s.redo[qid] = today; }
    return done(all, lessonId, s, got);
  }
  /* 朗讀課文：幾顆迷你果實換 1 顆黃金果實（段數 ÷ 3 無條件進位），念了 k 段換到幾顆 */
  function miniPer(n) { return Math.max(1, Math.ceil(n / 3)); }
  function readFruits(k, n) { return k >= n ? 3 : Math.min(2, Math.floor(k / miniPer(n))); }
  /* 朗讀課文念對一段：idx 第幾段、n 共幾段。回傳 { all, got, done（念對幾段）, fruits（換到幾顆）, mini（湊下一顆的迷你果實）, per, again } */
  function readUnit(all, lessonId, idx, n, today) {
    all = JSON.parse(JSON.stringify(all || {}));
    var s = lessonState(all, lessonId), got = {};
    var r = s.read && s.read.n === n ? s.read : { n: n, done: [] };
    if (r.done.indexOf(idx) < 0) {
      var before = readFruits(r.done.length, n);
      r.done.push(idx);
      var after = readFruits(r.done.length, n);
      if (after > before) got.gold = after - before;
    } else {
      /* 已經念過的段落：同一天把整課重念一遍，再給 1 顆 */
      if (!r.rep || r.rep.day !== today) r.rep = { day: today, seen: [], given: false };
      if (r.rep.seen.indexOf(idx) < 0) r.rep.seen.push(idx);
      if (!r.rep.given && r.rep.seen.length >= n) { r.rep.given = true; got.gold = 1; }
    }
    s.read = r;
    var res = done(all, lessonId, s, got);
    res.done = r.done.length; res.fruits = readFruits(res.done, n); res.per = miniPer(n);
    res.mini = res.done >= n ? 0 : res.done - res.fruits * res.per; res.again = r.rep && r.rep.day === today ? r.rep.seen.length : 0;
    return res;
  }
  function readState(all, lessonId, n) {
    var s = (all || {})[lessonId] || {}, r = s.read && s.read.n === n ? s.read : { done: [] };
    var k = r.done.length, f = readFruits(k, n);
    return { done: r.done.slice(), fruits: f, per: miniPer(n), mini: k >= n ? 0 : k - f * miniPer(n) };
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
    var now = stage(s.fed[idx]);
    return { all: all, ok: true, kind: kind, changed: now !== before, from: before, stage: now, special: s.special[idx] };
  }
  /* egg（0–9）、baby（10–19，坐在蛋殼裡）、child（20–29）、teen（30–39）、adult（40） */
  function stage(fed) { return fed >= GROWN ? 'adult' : fed < HATCH ? 'egg' : STAGES[Math.min(3, 1 + Math.floor((fed - HATCH) / STEP))]; }
  /* 下一個階段要到幾點 */
  function nextAt(fed) { return fed >= GROWN ? GROWN : fed < HATCH ? HATCH : Math.min(GROWN, HATCH + (Math.floor((fed - HATCH) / STEP) + 1) * STEP); }
  function grownCount(all) {
    var n = 0;
    Object.keys(all || {}).forEach(function (id) {
      lessonState({ x: JSON.parse(JSON.stringify(all[id])) }, 'x').fed.forEach(function (f) { if (f >= GROWN) n++; });
    });
    return n;
  }
  return { award: award, redo: redo, readUnit: readUnit, readState: readState, miniPer: miniPer, readFruits: readFruits, feed: feed, canFeed: canFeed, stage: stage, nextAt: nextAt, lessonState: lessonState, grownCount: grownCount, foodFor: foodFor, total: total,
    HATCH: HATCH, STEP: STEP, GROWN: GROWN, PER_LESSON: PER_LESSON, GROW: GROW, KINDS: KINDS, STAGES: STAGES };
});
