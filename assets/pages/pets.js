(function (root) {
  var H3A = root.H3A; var h = H3A.ui.h; var P = H3A.pets;
  var book = root.DinoBook, info = book.info;
  function art(id, slot, fed) {
    var d = info(id, slot);
    return fed < P.HATCH ? book.egg(d, fed, false) : book.flat(d, false, fed);
  }
  function fsvg(x) { return '<svg class="food-ico" viewBox="0 0 40 40" aria-hidden="true">' + x + '</svg>'; }
  var FOODS = {
    gold: fsvg('<circle cx="20" cy="23" r="13" fill="#ffc531" stroke="#9a6a00" stroke-width="2.2"/><path d="M20 10c0-3 1-5 4-6" stroke="#6b4a12" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M22 7c4-3 9-1 10 2-4 2-8 1-10-2z" fill="#7cc576" stroke="#3d7a37" stroke-width="1.6"/><path d="M20 16l2.1 4.4 4.8.6-3.5 3.3.9 4.7-4.3-2.3-4.3 2.3.9-4.7-3.5-3.3 4.8-.6z" fill="#fff6c2"/><ellipse cx="13" cy="18" rx="2.5" ry="4" transform="rotate(30 13 18)" fill="#fff" opacity=".65"/>'),
    leaf: fsvg('<path d="M7 33 C7 16 17 7 33 7 C33 24 24 33 7 33Z" fill="#7cc576" stroke="#3d7a37" stroke-width="2.2"/><path d="M9 31 L25 15" stroke="#3d7a37" stroke-width="2" stroke-linecap="round"/>'),
    meat: fsvg('<path d="M13 27 L7 33" stroke="#7a3a22" stroke-width="7" stroke-linecap="round"/><path d="M13 27 L7 33" stroke="#fff6e6" stroke-width="3.5" stroke-linecap="round"/><circle cx="6" cy="31" r="3" fill="#fff6e6" stroke="#7a3a22" stroke-width="1.8"/><circle cx="9" cy="35" r="3" fill="#fff6e6" stroke="#7a3a22" stroke-width="1.8"/><ellipse cx="23" cy="17" rx="12" ry="10" transform="rotate(-40 23 17)" fill="#d9724a" stroke="#7a3a22" stroke-width="2.2"/><path d="M19 11c3-3 8-3 10 0" stroke="#f6b896" stroke-width="2.5" fill="none" stroke-linecap="round"/>'),
    potion: fsvg('<rect x="16" y="4" width="8" height="6" rx="2" fill="#c9a36b" stroke="#5a4632" stroke-width="2"/><path d="M15 10h10v5l6 8c2 4 0 11-6 11H15c-6 0-8-7-6-11l6-8z" fill="#e6f4ff" stroke="#5a4632" stroke-width="2" stroke-linejoin="round"/><path d="M10 25c4-2 7 2 10 0s7-2 10 0c0 5-2 8-5 8H15c-3 0-5-3-5-8z" fill="#7fd0ff"/><path d="M20 30c-3-2-5-4-5-6 0-2 3-3 5-1 2-2 5-1 5 1 0 2-2 4-5 6z" fill="#ff6b8a"/>'),
    berry: fsvg('<circle cx="14" cy="24" r="8" fill="#e85d75" stroke="#7a2636" stroke-width="2"/><circle cx="26" cy="24" r="8" fill="#e85d75" stroke="#7a2636" stroke-width="2"/><circle cx="20" cy="16" r="7" fill="#ef7389" stroke="#7a2636" stroke-width="2"/><path d="M20 9c0-3 2-5 5-5" stroke="#3d7a37" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M21 6c3-2 7-1 8 2-3 1-6 1-8-2z" fill="#7cc576" stroke="#3d7a37" stroke-width="1.6"/><circle cx="11" cy="21" r="1.6" fill="#fff" opacity=".7"/>')
  };
  var FOOD_NAME = { leaf: '葉子', meat: '肉排', potion: '特殊精華', berry: '莓果', gold: '黃金果實' };
  var FOOD_TIP = { leaf: '成長 +1', meat: '成長 +2', berry: '成長 +3', gold: '稀有！成長 +5', potion: '餵蛋會孵出星耀恐龍' };
  var STAGE_NAME = { egg: '蛋', baby: '寶寶', child: '幼年', teen: '少年', adult: '成熟' };
  function sz(st) { return st === 'child' ? ' sz-child' : st === 'teen' ? ' sz-teen' : ''; }
  /* 簡單的關卡給葉子、較難的給莓果、錯題複習給黃金果實（規則在 core/pets.js） */
  function foodKind(activity) { return P.foodFor(activity); }
  function foodIcon(kind, off) { var s = h('span', { class: 'food' + (off ? ' off' : '') }); s.innerHTML = FOODS[kind] || FOODS.leaf; return s; }
  /* 關卡卡片、結果頁：拿到幾份就亮幾個，其他是灰色 */
  function foodRow(n, activity, cls) {
    var k = foodKind(activity);
    return h('span', { class: (cls || 'lc-stars') + ' food-row', 'aria-label': '拿到 ' + n + ' 份' + FOOD_NAME[k] },
      [0, 1, 2].map(function (i) { var f = foodIcon(k, i >= n); if (i < n) f.classList.add('on'); return f; }));
  }

  /* 有 Gemini 畫的圖就用圖，沒有就用程式畫的 */
  function lessonThumbs(student, lessonId) {
    pull(student, function () { if (H3A.router && (location.hash === '' || location.hash === '#/' || location.hash === '#')) H3A.router.render(); });
    var s = P.lessonState(load(student), lessonId), row = h('span', { class: 'home-dinos', 'aria-hidden': 'true' });
    for (var i = 0; i < P.PER_LESSON; i++) {
      var grown = P.stage(s.fed[i]) === 'adult', d = info(lessonId, i), box = h('span', { class: 'home-dino ' + (grown ? 'adult' : 'sil') + (s.special[i] && grown ? ' special' : '') });
      book.mount(box, d, P.GROWN, s.special[i] && grown);
      row.appendChild(box);
    }
    return row;
  }
  function key(student) { return (book.season === 2 ? 'pets.term2.' : 'pets.') + (student || 'guest'); }
  function load(student) { return H3A.store.get(key(student), {}); }
  function save(student, all) { H3A.store.set(key(student), all); H3A.store.set(key(student) + '.ts', Date.now()); push(student); }

  /* ===== 恐龍存到後台（老師要求：全班模式看得到每個學生在家養的恐龍、全班一起養的恐龍每台電腦都一樣） ===== */
  function online() { return !!(root.H3A_CONFIG && root.H3A_CONFIG.backendUrl && H3A.api); }
  function season() { return book.season === 2 ? 2 : 1; }
  function syncable(student) { return online() && student && student !== 'guest'; }
  var pushTimer = {}, pulled = {};
  function body(student) {
    return { student: student, season: season(), ts: H3A.store.get(key(student) + '.ts', 0) || Date.now(), data: JSON.stringify(load(student)) };
  }
  function push(student, now) {
    if (!syncable(student)) return;
    clearTimeout(pushTimer[student]);
    pushTimer[student] = setTimeout(function () {
      pushTimer[student] = null;
      H3A.api.call('petsSave', body(student)).then(function (res) {
        if (res && res.ok) { H3A.store.set(key(student) + '.sent', body(student).ts); syncNote(student, 'ok'); }
        else syncNote(student, 'fail', res && (res.detail || res.error));
      }, function () { syncNote(student, 'fail', 'offline'); });
    }, now ? 0 : 1500);
  }
  /* 我的恐龍頁上方：有沒有存到雲端（全班模式才看得到別台裝置養的恐龍） */
  function syncNote(student, st, why) {
    var el = document.querySelector('.pet-sync[data-student="' + student + '"]'); if (!el) return;
    el.className = 'pet-sync ' + st;
    el.textContent = st === 'ok' ? '☁️ 恐龍已經存到雲端，在學校也看得到！' : st === 'wait' ? '☁️ 正在存到雲端…' :
      '⚠️ 恐龍還沒存到雲端（' + (why === 'offline' ? '沒有網路' : why === 'not in roster' ? '名冊裡沒有這個學生' : String(why || '後台沒有回應')) + '），等一下會再試。';
  }
  /* 換頁或關掉前，還沒送出的趕快送 */
  if (root.addEventListener) root.addEventListener('pagehide', function () {
    Object.keys(pushTimer).forEach(function (st) {
      if (!pushTimer[st]) return;
      clearTimeout(pushTimer[st]); pushTimer[st] = null;
      try { root.navigator.sendBeacon(root.H3A_CONFIG.backendUrl, JSON.stringify(Object.assign(body(st), { action: 'petsSave' }))); } catch (e) {}
    });
  });
  /* 打開網站時（每個身分一次）：後台的比較新（在別台裝置玩過）就用後台的；這台的比較新、還沒送出就送 */
  function pull(student, onChange) {
    if (!syncable(student) || pulled[student]) return;
    pulled[student] = true;
    H3A.api.call('petsGet', { season: season(), student: student }).then(function (res) {
      var r = res && res.pets && res.pets[0], localTs = H3A.store.get(key(student) + '.ts', 0);
      if (r && r.ts > localTs) {
        try { H3A.store.set(key(student), JSON.parse(r.data)); H3A.store.set(key(student) + '.ts', r.ts); H3A.store.set(key(student) + '.sent', r.ts); } catch (e) { return; }
        if (onChange) onChange();
      } else if (!r && !localTs && Object.keys(load(student)).length) {
        /* 更新前就養的恐龍（沒有時間戳記）：打開網站就送上後台，不用等下次拿到食物 */
        H3A.store.set(key(student) + '.ts', Date.now()); push(student, true);
      } else if (localTs && (!r || localTs > r.ts) && H3A.store.get(key(student) + '.sent', 0) !== localTs) push(student, true);
    }, function () { pulled[student] = false; });
  }
  /* 每次打開都重新跟後台拿（老師回報：學生在別台裝置養的恐龍，全班模式看不到最新的） */
  var everyone = null;
  function fetchAll() {
    everyone = H3A.api.call('petsGet', { season: season() }).then(function (res) {
      var map = {};
      (res && res.pets || []).forEach(function (r) { try { map[r.student] = JSON.parse(r.data); } catch (e) {} });
      return map;
    }, function (e) { everyone = null; throw e; });
    return everyone;
  }

  /* 做完一關時呼叫（result.js）：回傳得到的食物 { leaf, berry, gold, meat, potion } */
  function reward(student, lessonId, activity, stars, rate) {
    var r = P.award(load(student), lessonId, activity, stars, H3A.review.todayStr(new Date()), rate);
    save(student, r.all);
    return r.got;
  }
  /* 訂正老師退回的句子（flow.js 重說完）：黃金果實 */
  /* 朗讀課文念對一段（readaloud.js）：回傳 { got, done, part } */
  function readReward(student, lessonId, idx, n) {
    var r = P.readUnit(load(student), lessonId, idx, n, H3A.review.todayStr(new Date()));
    save(student, r.all);
    return r;
  }
  function redoReward(student, lessonId, qid) {
    var r = P.redo(load(student), lessonId, String(qid), H3A.review.todayStr(new Date()));
    save(student, r.all);
    return r.got;
  }
  /* 團隊競賽結束（team.js）：食物給全班的恐龍（這一課） */
  function teamReward(lessonId, got) {
    var all = load('class'), s = P.lessonState(all, lessonId);
    Object.keys(got || {}).forEach(function (k) { if (s.inv[k] !== undefined) s.inv[k] += got[k]; });
    all[lessonId] = s;
    save('class', all);
    return got;
  }
  /* 結果頁：「得到 葉子×2、肉排×1」 */
  function gotLine(got) {
    var out = [];
    P.KINDS.forEach(function (k) { if (got[k]) out.push(h('span', { class: 'got-one' }, foodIcon(k), ' ' + FOOD_NAME[k] + ' ×' + got[k])); });
    return out;
  }

  function lessonNo(id) { return parseInt(id.slice(1), 10); }

  /* ===== 動畫（老師要求：吃東西、蛋破掉孵出來、長大） ===== */
  var busy = false;
  function calm() { try { return root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  /* 食物從選好的食物飛到恐龍嘴邊 */
  function flyFood(fromEl, toEl, kind, done) {
    if (!fromEl || !toEl || calm()) { done(); return; }
    var a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    var f = foodIcon(kind); f.classList.add('food-fly');
    f.style.left = a.left + 'px'; f.style.top = a.top + 'px'; f.style.width = a.width + 'px'; f.style.height = a.height + 'px';
    document.body.appendChild(f);
    var dx = b.left + b.width * 0.62 - a.left - a.width / 2, dy = b.top + b.height * 0.35 - a.top - a.height / 2;
    f.getBoundingClientRect();
    f.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.4) rotate(20deg)';
    setTimeout(function () { f.remove(); done(); }, 600);
  }
  function sparks(n, cls) {
    var b = h('div', { class: 'stage-burst ' + (cls || '') });
    var colors = ['#ffd34d', '#ff8fb1', '#7fd0ff', '#9be07f', '#c9a6ff'];
    for (var i = 0; i < n; i++) b.appendChild(h('span', { class: 'spark', style: '--a:' + Math.round(i * 360 / n) + 'deg;--d:' + (90 + (i % 3) * 30) + 'px;background:' + colors[i % colors.length] }));
    return b;
  }
  function picBox(cls, d, fed, special) {
    var box = h('div', { class: cls });
    book.mount(box, d, fed, special);
    return box;
  }
  /* 全螢幕的小舞台：timeline = [[毫秒, 加上的 class], …]，最後出現文字和「太棒了」 */
  function stage(parts, timeline, msg, onClose) {
    var text = h('p', { class: 'stage-text', role: 'status' }, msg);
    var ok = h('button', { type: 'button', class: 'btn-primary stage-ok' }, '太棒了！');
    var box = h('div', { class: 'stage-box' }, parts);
    var ov = h('div', { class: 'pet-stage', role: 'dialog', 'aria-modal': 'true', 'aria-label': msg }, box, text, ok);
    var timers = [], closed = false;
    function close() {
      if (closed) return; closed = true;
      timers.forEach(clearTimeout); ov.remove(); document.removeEventListener('keydown', esc); if (onClose) onClose();
    }
    function esc(e) { if (e.key === 'Escape') close(); }
    ok.onclick = close; ov.onclick = function (e) { if (e.target === ov) close(); };
    document.addEventListener('keydown', esc);
    document.body.appendChild(ov);
    var quick = calm();
    timeline.forEach(function (t) { timers.push(setTimeout(function () { ov.classList.add(t[1]); if (t[2]) t[2](); }, quick ? 0 : t[0])); });
    var end = quick ? 0 : timeline[timeline.length - 1][0];
    timers.push(setTimeout(function () { ov.classList.add('show-text'); ok.focus(); H3A.sfx.correct(); }, end));
  }
  /* 孵化：蛋搖晃 → 裂痕 → 閃光、蛋殼上半飛走 → 小恐龍跳出來 */
  function hatchShow(lessonId, slot, special, msg, onClose) {
    var d = info(lessonId, slot);
    var cracks = h('div', { class: 'stage-cracks' });
    cracks.innerHTML = '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M30 52 l7 -6 l6 7 l7 -7 l7 7 l7 -7 l7 7 l7 -7 l7 7 l6 -6"/><path d="M60 46 l-3 -9 l5 -6 l-2 -8"/></svg>';
    stage([
      picBox('stage-egg', d, 8, special), cracks,
      picBox('stage-shell top', d, 8, special), picBox('stage-shell bot', d, 8, special),
      picBox('stage-pet' + (special ? ' special' : ''), d, P.HATCH, special),
      h('div', { class: 'stage-flash' }), sparks(14)
    ], [[0, 'p1'], [1600, 'p2'], [2400, 'p3'], [3300, 'p4']], msg, onClose);
  }
  /* 長大一個階段：舊的樣子發光 → 閃光變成新的樣子（比較大）→ 彩帶 */
  var STAGE_FED = { baby: 10, child: 20, teen: 30, adult: 40 };
  function growShow(lessonId, slot, special, from, to, msg, onClose) {
    var d = info(lessonId, slot);
    stage([
      picBox('stage-old' + sz(from), d, STAGE_FED[from], special),
      picBox('stage-pet' + sz(to) + (special ? ' special' : ''), d, STAGE_FED[to], special),
      h('div', { class: 'stage-flash' }), sparks(18, 'confetti')
    ], [[0, 'g1'], [1500, 'p3'], [2400, 'p4']], msg, onClose);
  }
  function card(student, lessonId, slot, onFed, kind) {
    var all = load(student), s = P.lessonState(all, lessonId), fed = s.fed[slot], d = info(lessonId, slot), st = P.stage(fed), sp = s.special[slot];
    var pic = h('div', { class: 'pet-pic ' + st + sz(st) + (sp ? ' special' : '') });
    book.mount(pic, d, fed, sp);
    var name = st === 'egg' ? (sp ? '閃閃發光的蛋' : '神秘恐龍蛋') : (sp ? '星耀' : '') + d.name + (st === 'adult' ? '' : '（' + STAGE_NAME[st] + '）');
    var left = P.nextAt(fed) - fed;
    var hint = st === 'egg' ? '再長 ' + left + ' 點就會孵出來' : st === 'baby' ? '再長 ' + left + ' 點就會離開蛋殼' :
      st === 'child' ? '再長 ' + left + ' 點變成少年' : st === 'teen' ? '再長 ' + left + ' 點就成熟了' : '成熟了！';
    var bar = h('div', { class: 'pet-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(P.GROWN), 'aria-valuenow': String(fed) },
      h('span', { style: 'width:' + (fed * 100 / P.GROWN) + '%' }));
    var btn = st === 'adult' ? h('span', { class: 'pet-done' }, pic.querySelector('canvas') ? '點成龍聽吼聲、看噴火' : '⭐ 成熟了') :
      h('button', { type: 'button', class: 'btn-primary pet-feed', disabled: P.canFeed(s, slot, kind) ? null : 'disabled', onclick: function (ev) {
        if (busy) return; busy = true;
        var sec = ev.currentTarget.closest('.pet-lesson'), from = sec && sec.querySelector('.food-chip.on .food');
        flyFood(from || ev.currentTarget.querySelector('.food'), pic, kind, function () {
          busy = false;
          var r = P.feed(load(student), lessonId, slot, kind);
          if (!r.ok) return;
          save(student, r.all);
          onFed(slot, r);
        });
      } }, foodIcon(kind), ' 餵' + FOOD_NAME[kind]);
    return h('div', { class: 'pet-card', 'data-slot': String(slot) }, pic,
      h('div', { class: 'pet-name' }, name), bar, h('div', { class: 'pet-hint' }, fed + ' / ' + P.GROWN + '　' + hint), btn);
  }
  function section(student, meta, focus) {
    var box = h('section', { class: 'pet-lesson' + (focus ? ' focus' : ''), id: 'pets-' + meta.id });
    var kind = null;
    function draw(slot, r) {
      H3A.ui.clear(box);
      var s = P.lessonState(load(student), meta.id);
      /* 選要餵哪一種食物：預設第一種還有的 */
      if (!kind || !s.inv[kind]) kind = P.KINDS.filter(function (k) { return s.inv[k]; })[0] || 'leaf';
      box.appendChild(h('h3', {}, '第 ' + lessonNo(meta.id) + ' 課 ' + meta.title));
      box.appendChild(h('div', { class: 'food-chips', role: 'radiogroup', 'aria-label': '選要餵的食物' }, P.KINDS.map(function (k) {
        return h('button', { type: 'button', class: 'food-chip' + (k === kind ? ' on' : '') + (s.inv[k] ? '' : ' none'), role: 'radio', 'aria-checked': k === kind ? 'true' : 'false',
          'data-kind': k, disabled: s.inv[k] ? null : 'disabled', onclick: function () { kind = k; draw(); } },
          foodIcon(k), h('span', { class: 'chip-name' }, FOOD_NAME[k] + ' ' + s.inv[k]), h('span', { class: 'chip-tip' }, FOOD_TIP[k]));
      })));
      if (!P.total(s.inv) && s.fed.every(function (f) { return f === 0; })) box.appendChild(h('p', { class: 'pet-tip' }, '做完這一課的關卡，就能拿到食物來孵蛋喔！'));
      var row = h('div', { class: 'pet-row' });
      for (var i = 0; i < P.PER_LESSON; i++) row.appendChild(card(student, meta.id, i, draw, kind));
      box.appendChild(row);
      if (r) {
        var c = row.querySelector('[data-slot="' + slot + '"]');
        var d = info(meta.id, slot), nm = (r.special ? '星耀' : '') + d.name;
        var msg = r.kind === 'potion' && !r.changed ? '喝了特殊精華，蛋閃閃發光！孵出來會是星耀恐龍！' : !r.changed ? (r.stage === 'egg' ? '蛋動了一下！' : r.kind === 'gold' ? '黃金果實！超級好吃！' : '好好吃！') :
          r.stage === 'baby' ? '蛋孵出來了！是' + nm + '寶寶！' : r.stage === 'child' ? nm + '離開蛋殼，會自己走路了！' :
          r.stage === 'teen' ? nm + '又長大了，變成少年恐龍！' : nm + '成熟了，你好棒！';
        if (r.changed) {
          /* 孵化、每長大一個階段：全螢幕動畫，看完卡片再跳一下 */
          var after = function () { c.classList.add('grow'); };
          if (r.stage === 'baby') hatchShow(meta.id, slot, r.special, msg, after);
          else growShow(meta.id, slot, r.special, r.from, r.stage, msg, after);
          box.insertBefore(h('p', { class: 'pet-say big' }, msg), row);
        } else {
          /* 吃東西：咬兩口、冒愛心、跳出「+幾點」、掉一點碎屑 */
          c.classList.add(r.kind === 'potion' ? 'glow' : 'munch');
          c.appendChild(h('span', { class: 'pet-heart', 'aria-hidden': 'true' }, '❤'));
          c.appendChild(h('span', { class: 'pet-plus', 'aria-hidden': 'true' }, '+' + P.GROW[r.kind]));
          if (r.kind !== 'potion') c.appendChild(h('span', { class: 'pet-crumbs', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')));
          box.insertBefore(h('p', { class: 'pet-say', role: 'status' }, msg), row);
          H3A.sfx.correct();
        }
      }
    }
    draw();
    return box;
  }
  /* ===== 課程頁：這一課孵出來的恐龍在畫面角落走來走去、探頭（老師要求），點一下會跳起來說話 ===== */
  var SAY = ['我好餓，快去做關卡拿食物給我！', '我愛學習樂園！', '加油！我在旁邊陪你。', '你好厲害喔！',
    '再做一關，我想吃莓果！', '我想快快長大！', '讀書好好玩！', '你是我最好的朋友！',
    '答錯沒關係，再試一次就會了！', '吼～我是勇敢的恐龍！', '錯題複習可以拿到黃金果實喔！',
    '哇！你好厲害喔！再做一關好不好？我還想吃一顆莓果！', '看你答對，我好開心喔！',
    '過關了，要記得來餵我喔！', '累了就休息一下，我在這裡等你。'];
  var SAY_BABY = ['我還小，要多吃一點！', '蛋殼好舒服喔！'];
  /* 恐龍說話（老師試聽後挑的輕柔女聲）：每一句一個音檔 assets/dino-say/01.mp3…，順序就是 SAY 接 SAY_BABY。
     改台詞或加台詞要一起重做音檔，並更新 SAY_VER（不然裝置會放到舊的音檔）；音檔放不出來才用電腦語音。
     聲音來源和授權：assets/dino-say/NOTICE.txt */
  var SAY_VER = '2';
  var talk;
  function dinoSay(k, text) {
    var done = false;
    function fallback(e) {
      /* 連點兩下時，上一段被打斷是 AbortError：不用補念 */
      if (done || (e && e.name === 'AbortError')) return;
      done = true;
      H3A.tts.speak(text);
    }
    H3A.tts.stop();
    if (!talk) talk = new root.Audio();
    talk.pause();
    talk.onerror = fallback;
    talk.src = 'assets/dino-say/' + (k < 9 ? '0' : '') + (k + 1) + '.mp3?v=' + SAY_VER;
    var playing = talk.play();
    if (playing) playing.catch(fallback);
  }
  /* 對話框停留多久：長的句子要等念完才收起來 */
  function sayMs(text) { return Math.max(4400, text.length * 240); }
  var lastSay = -1;
  /* 孵出來的恐龍一直都在畫面上，整個畫面上下左右慢慢走（老師要求：不要只在同一邊、出現的頻率要高）。
     lessonId 給了：只有這一課的；沒給（首頁）：每一課孵出來的都算，最多 8 隻 */
  var MAX_ROAM = 8;
  function roam(student, lessonId) {
    var all = load(student), list = [];
    var ids = lessonId ? [lessonId] : Object.keys(all).filter(function (k) { return all[k] && all[k].fed; });
    ids.forEach(function (id) {
      var s = P.lessonState(all, id);
      for (var i = 0; i < P.PER_LESSON; i++) if (P.stage(s.fed[i]) !== 'egg') list.push({ id: id, slot: i, fed: s.fed[i], st: P.stage(s.fed[i]), sp: s.special[i] });
    });
    if (!list.length) return null;
    if (list.length > MAX_ROAM) list = list.sort(function (a, b) { return b.fed - a.fed; }).slice(0, MAX_ROAM);
    var wrap = h('div', { class: 'dino-roam' }), walkers = [];
    var calmMode = calm();
    list.forEach(function (x, n) {
      var d = info(x.id, x.slot), nm = (x.sp ? '星耀' : '') + d.name;
      var pic = h('span', { class: 'roam-pic' + (x.sp ? ' special' : '') });
      book.mount(pic, d, x.fed, x.sp);
      var bubble = h('span', { class: 'roam-say', role: 'status' });
      var w = { x: 0, y: 0, timer: null, talkTimer: null, talking: false };
      var btn = h('button', { type: 'button', class: 'roam-dino st-' + x.st, 'aria-label': nm + '，點我說話', onclick: function () {
        var list2 = SAY.concat(x.st === 'baby' ? SAY_BABY : []), k;
        do { k = Math.floor(Math.random() * list2.length); } while (k === lastSay && list2.length > 1);
        lastSay = k;
        bubble.textContent = list2[k];
        /* 停下來說話：停在現在的位置，說完再繼續走 */
        var r = btn.getBoundingClientRect(); w.x = r.left; w.y = r.top; w.talking = true;
        btn.style.transition = 'none'; btn.style.left = w.x + 'px'; btn.style.top = w.y + 'px';
        /* 點牠：停下來做動作（彈跳、旋轉、跳舞輪流），同時說話；舊裝置做不到就原地跳一下 */
        btn.classList.remove('walking', 'jump'); void btn.offsetWidth; btn.classList.add('talk');
        w.taps = w.taps || 0;
        if (book.act && book.act(pic, ['jump', 'spin', 'dance'][w.taps % 3])) w.taps++; else btn.classList.add('jump');
        btn.classList.toggle('say-left', w.x > innerWidth / 2);
        clearTimeout(w.timer); clearTimeout(w.talkTimer);
        w.talkTimer = setTimeout(function () { btn.classList.remove('talk'); w.talking = false; next(400); }, sayMs(list2[k]));
        dinoSay(k, list2[k]);
      } }, h('span', { class: 'roam-body' }, pic), bubble);
      w.btn = btn;
      function size() { var r = btn.getBoundingClientRect(); return [r.width || 96, r.height || 80]; }
      /* 畫面切成 4 塊，每隻恐龍一開始在不同的一塊，之後隨便走到畫面上任何地方 */
      function spot(q) {
        var sz = size(), W = Math.max(0, innerWidth - sz[0] - 8), H = Math.max(0, innerHeight - sz[1] - 8), top = 70;
        if (q === undefined) return [4 + Math.random() * W, top + Math.random() * Math.max(0, H - top)];
        var qx = q % 2, qy = Math.floor(q / 2) % 2;
        return [4 + (qx + Math.random()) * W / 2, top + (qy + Math.random()) * Math.max(0, H - top) / 2];
      }
      function next(wait) {
        clearTimeout(w.timer);
        w.timer = setTimeout(function () {
          if (!document.body.contains(wrap)) return;            /* 換頁了：不再走 */
          if (w.talking || document.hidden) { next(1500); return; }
          var to = spot(), dx = to[0] - w.x, dy = to[1] - w.y, dist = Math.hypot(dx, dy), dur = Math.max(2.5, dist / 55);
          btn.classList.toggle('face-left', dx < 0);
          btn.classList.add('walking');
          btn.style.transition = 'left ' + dur + 's linear, top ' + dur + 's linear';
          btn.style.left = to[0] + 'px'; btn.style.top = to[1] + 'px';
          w.x = to[0]; w.y = to[1];
          w.timer = setTimeout(function () { btn.classList.remove('walking'); next(800 + Math.random() * 3500); }, dur * 1000);
        }, wait);
      }
      w.start = function () {
        var p0 = spot(n % 4); w.x = p0[0]; w.y = p0[1];
        btn.style.left = w.x + 'px'; btn.style.top = w.y + 'px';
        btn.classList.toggle('face-left', Math.random() < .5);
        if (!calmMode) next(300 + n * 700);
      };
      walkers.push(w);
      wrap.appendChild(btn);
    });
    /* 放進畫面之後才量得到大小：等一下再開始走 */
    var tries = 0;
    (function begin() {
      if (document.body.contains(wrap)) { walkers.forEach(function (w) { w.start(); }); return; }
      if (tries++ < 40) setTimeout(begin, 50);
    })();
    return wrap;
  }

  /* ===== 全班模式：點同學的頭像，看他在家養的恐龍（只能看、不能餵） ===== */
  function hatched(all) {
    var n = 0;
    Object.keys(all || {}).forEach(function (id) { P.lessonState(all, id).fed.forEach(function (f) { if (f >= P.HATCH) n++; }); });
    return n;
  }
  function viewCard(all, lessonId, slot) {
    var s = P.lessonState(all, lessonId), fed = s.fed[slot], d = info(lessonId, slot), st = P.stage(fed), sp = s.special[slot];
    var pic = h('div', { class: 'pet-pic ' + st + sz(st) + (sp ? ' special' : '') });
    book.mount(pic, d, fed, sp);
    var name = st === 'egg' ? (sp ? '閃閃發光的蛋' : '恐龍蛋') : (sp ? '星耀' : '') + d.name + (st === 'adult' ? '' : '（' + STAGE_NAME[st] + '）');
    return h('div', { class: 'pet-card view' }, pic, h('div', { class: 'pet-name' }, name),
      h('div', { class: 'pet-bar' }, h('span', { style: 'width:' + (fed * 100 / P.GROWN) + '%' })),
      h('div', { class: 'pet-hint' }, st === 'adult' ? pic.querySelector('canvas') ? '點成龍聽吼聲、看噴火' : '⭐ 成熟了' : fed + ' / ' + P.GROWN));
  }
  function friendView(who, all, lessons, onClose) {
    var me = H3A.session.studentInfo(who) || { emoji: '🙂', name: who };
    var close = h('button', { type: 'button', class: 'btn-primary friend-close', onclick: function () { ov.remove(); document.removeEventListener('keydown', esc); onClose(); } }, '← 回全班的恐龍');
    var head = h('div', { class: 'friend-head' }, close,
      h('h2', {}, me.emoji + ' ' + me.name + ' 養的恐龍'),
      h('p', { class: 'pet-count' }, '孵出 ' + hatched(all) + ' 隻　🏅 養大 ' + P.grownCount(all) + ' 隻'));
    var body = h('div', { class: 'friend-body' });
    var any = false;
    lessons.forEach(function (m) {
      var s = P.lessonState(all, m.id);
      if (s.fed.every(function (f) { return f === 0; })) return;
      any = true;
      var row = h('div', { class: 'pet-row' });
      for (var i = 0; i < P.PER_LESSON; i++) row.appendChild(viewCard(all, m.id, i));
      body.appendChild(h('section', { class: 'pet-lesson' }, h('h3', {}, '第 ' + lessonNo(m.id) + ' 課 ' + m.title), row));
    });
    if (!any) body.appendChild(h('p', { class: 'pet-tip' }, me.name + ' 還沒有開始養恐龍，回家做關卡就能拿到食物喔！'));
    var ov = h('div', { class: 'friend-view', role: 'dialog', 'aria-modal': 'true', 'aria-label': me.name + ' 養的恐龍' }, head, body);
    function esc(e) { if (e.key === 'Escape') close.click(); }
    document.addEventListener('keydown', esc);
    document.body.appendChild(ov);
    close.focus();
    H3A.tts.speak(me.name + '養的恐龍');
  }
  function friendsBar(lessons) {
    var roster = H3A.session.roster();
    var status = h('p', { class: 'pet-tip', role: 'status' }, online() ? '讀取同學的恐龍…' : '要連上後台才看得到同學的恐龍。');
    var grid = h('div', { class: 'friend-grid' });
    var again = h('button', { type: 'button', class: 'btn-secondary friend-reload', onclick: function () { load2(); } }, '🔄 重新整理');
    var box = h('section', { class: 'friends' }, h('h3', {}, H3A.ui.sayable(h('span', {}, '👀 看看同學在家養的恐龍'), '看看同學在家養的恐龍，點同學的頭像')), status, grid, again);
    if (!online()) { again.hidden = true; return box; }
    load2();
    return box;
    function load2() {
    H3A.ui.clear(grid); status.textContent = '讀取同學的恐龍…';
    fetchAll().then(function (map) {
      status.textContent = '點同學的頭像，看看他養的恐龍！';
      roster.forEach(function (r) {
        var all = map[r.id] || {};
        grid.appendChild(h('button', { type: 'button', class: 'friend-card', 'data-student': r.id, onclick: function () { friendView(r.id, all, lessons, function () {}); } },
          h('span', { class: 'picker-emoji' }, r.emoji), h('span', { class: 'friend-name' }, r.name),
          h('span', { class: 'friend-n' }, '孵出 ' + hatched(all) + ' 隻　🏅 養大 ' + P.grownCount(all) + ' 隻')));
      });
    }, function () { status.textContent = '連不上後台，等一下再按「重新整理」。'; });
    }
  }

  function page(main, ctx) {
    var student = ctx.settings.mode === 'class' ? 'class' : (ctx.settings.student || 'guest');
    pull(student, function () { H3A.router.render(); });
    var lessons = (root.H3A_LESSONS || []).filter(function (l) { return l.open; });
    var total = lessons.length * P.PER_LESSON, grown = P.grownCount(load(student));
    main.appendChild(h('div', { class: 'pet-top' },
      h('p', {}, '做完關卡可以拿到那一課的食物，答對越多拿越多：簡單的關卡給葉子（+1），難的關卡給莓果（+3），錯題複習、朗讀課文、訂正老師退回的句子給稀有的黃金果實（+5），一關全部第一次就答對給肉排（+2，每天都能拿），還有機會掉特殊精華，餵蛋會孵出星耀恐龍！重複練習也能再拿到食物喔。'),
      h('p', {}, '點一下恐龍聽叫聲，左右拖曳可以旋轉看全身。長到 10 點蛋會孵出來，之後每 10 點長大一次：寶寶 → 幼年 → 少年，長到 ' + P.GROWN + ' 點就是成熟的恐龍。'),
      h('p', { class: 'pet-count' }, '🏅 已經養大 ' + grown + ' / ' + total + ' 隻恐龍'),
      syncable(student) && student !== 'class' ? h('p', { class: 'pet-sync', 'data-student': student }) : null));
    if (syncable(student) && student !== 'class') {
      var sent = H3A.store.get(key(student) + '.sent', 0), ts = H3A.store.get(key(student) + '.ts', 0);
      setTimeout(function () { if (sent && sent === ts) syncNote(student, 'ok'); else if (Object.keys(load(student)).length) { syncNote(student, 'wait'); push(student, true); } else syncNote(student, 'ok'); }, 0);
    }
    if (ctx.settings.mode === 'class' && H3A.session.roster().length) main.appendChild(friendsBar(lessons));
    var focus = ctx.params && ctx.params.l;
    lessons.forEach(function (m) { main.appendChild(section(student, m, m.id === focus)); });
    if (focus) { var el = document.getElementById('pets-' + focus); if (el && el.scrollIntoView) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 0); }
  }
  /* 一打開網站就跟後台對一次（不管在哪一頁） */
  setTimeout(function () {
    try { var st = H3A.session.settings(); pull(st.mode === 'class' ? 'class' : st.student, function () { if (H3A.router) H3A.router.render(); }); } catch (e) {}
  }, 0);
  H3A.pages.pets = page;
  H3A.petsUi = { sync: pull, teamReward: teamReward, reward: reward, redoReward: redoReward, readReward: readReward, roam: roam, art: art, info: info, foodIcon: foodIcon, foodKind: foodKind, foodRow: foodRow, lessonThumbs: lessonThumbs, gotLine: gotLine, load: load, save: save };
})(this);
