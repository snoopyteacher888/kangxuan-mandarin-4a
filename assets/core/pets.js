/* 養恐龍（老師要求：讓學生透過養寵物增加學習動機）
   每一課有 3 隻專屬恐龍，一開始是恐龍蛋。做完這一課的關卡會得到「這一課的」恐龍糧食：
   - 第一次完成：得到的星星數就是糧食數（1～3 份），答對越多給越多
   - 重玩拿到更多星星：補差額
   - 沒進步：每天每關最多給 1 份鼓勵糧食（不能靠一直按同一關刷糧食）
   學生自己按「餵牠」：吃到 4 份蛋會孵化成小恐龍，吃到 10 份長成大恐龍。
   糧食和恐龍存在這台裝置（跟星星一樣）。 */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else { root.H3A = root.H3A || {}; root.H3A.pets = m; }
})(this, function () {
  var HATCH = 4, GROWN = 10, PER_LESSON = 3;

  function blank() { return { food: 0, fed: [0, 0, 0], best: {}, daily: {} }; }
  function lessonState(all, lessonId) {
    var s = all[lessonId] || blank();
    if (!s.fed || s.fed.length !== PER_LESSON) s.fed = [0, 0, 0];
    s.best = s.best || {}; s.daily = s.daily || {}; s.food = s.food || 0;
    return s;
  }
  /* 做完一關：回傳這次得到幾份糧食，並更新狀態（不改原本的物件） */
  function award(all, lessonId, activity, stars, today) {
    all = JSON.parse(JSON.stringify(all || {}));
    var s = lessonState(all, lessonId);
    stars = Math.max(0, Math.min(3, stars || 0));
    var before = s.best[activity] || 0, got = 0;
    if (stars > before) { got = stars - before; s.best[activity] = stars; }
    else if (stars > 0) {
      var key = today + '|' + activity;
      if (!s.daily[key]) { got = 1; }
    }
    if (got) s.daily[today + '|' + activity] = 1;
    /* 只留最近的每日紀錄，避免越存越多 */
    Object.keys(s.daily).forEach(function (k) { if (k.slice(0, 10) !== today) delete s.daily[k]; });
    s.food += got;
    all[lessonId] = s;
    return { all: all, got: got };
  }
  /* 餵一隻：有糧食、還沒長大才餵得了 */
  function feed(all, lessonId, idx) {
    all = JSON.parse(JSON.stringify(all || {}));
    var s = lessonState(all, lessonId);
    if (s.food <= 0 || s.fed[idx] >= GROWN) return { all: all, ok: false };
    var before = stage(s.fed[idx]);
    s.food -= 1; s.fed[idx] += 1;
    all[lessonId] = s;
    return { all: all, ok: true, changed: stage(s.fed[idx]) !== before, stage: stage(s.fed[idx]) };
  }
  function stage(fed) { return fed >= GROWN ? 'adult' : fed >= HATCH ? 'baby' : 'egg'; }
  /* 收集了幾隻（長大的才算） */
  function grownCount(all) {
    var n = 0;
    Object.keys(all || {}).forEach(function (id) { (all[id].fed || []).forEach(function (f) { if (f >= GROWN) n++; }); });
    return n;
  }
  return { award: award, feed: feed, stage: stage, lessonState: lessonState, grownCount: grownCount, HATCH: HATCH, GROWN: GROWN, PER_LESSON: PER_LESSON };
});
