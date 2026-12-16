/* 朗讀課文（老師要求）：一課分成自然段，一段一段念。
   - 每段都有 🔊，看不懂的字先聽；點句子也會念那一句
   - 按 🎤 念，網站用語音辨識比對讀音（core/readcheck.js），念對的字變綠色
   - 念對一段得到迷你果實，湊滿就是一顆黃金果實，整課念完共 3 顆
   - 不能用語音辨識的裝置、全班上課：大人聽完按「念對了」 */
(function (root) {
  var H3A = root.H3A; var h = H3A.ui.h; var R = H3A.readcheck;

  function Recognition() { return root.SpeechRecognition || root.webkitSpeechRecognition || null; }
  /* 只有「不准用麥克風、不支援」才改成請大人聽；其他（麥克風還在忙、網路）都可以再按一次重念 */
  var NO_MIC = ['not-allowed', 'service-not-allowed', 'language-not-supported'];
  /* iPhone／iPad：只有 Safari 能錄音辨識；要打開「聽寫」、允許麥克風（老師回報 iPhone 不能錄音） */
  var nav = root.navigator || {}, UA = nav.userAgent || '';
  var IOS = /iP(hone|ad|od)/.test(UA) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  var IOS_OTHER = IOS && /CriOS|FxiOS|EdgiOS|Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(UA);
  function whyNoMic(err) {
    if (!Recognition()) return IOS ? (IOS_OTHER ? '這個 App 裡不能錄音。請按右上角「⋯」或分享，選「用 Safari 開啟」，在 Safari 就能念給網站聽。' : '這台 iPhone／iPad 不能錄音辨識，請更新 iOS 或用 Safari 開啟。') : '這個瀏覽器不能聽你念，請改用 Chrome 或 Safari。';
    if (IOS && err === 'service-not-allowed') return 'iPhone／iPad 要先打開「聽寫」：設定 → 一般 → 鍵盤 → 打開「啟用聽寫」，再重新整理這一頁。';
    if (IOS && err === 'not-allowed') return '麥克風被拒絕了：設定 → Safari → 麥克風 → 選「允許」（或「詢問」），再重新整理這一頁。';
    if (err === 'not-allowed') return '麥克風被拒絕了：請按網址列旁邊的鎖頭，把麥克風改成「允許」，再重新整理這一頁。';
    return '這台裝置不能聽你念（麥克風沒有開或不支援）。';
  }

  /* 讀音表點進來才下載 */
  var tableP = null;
  function loadTable() {
    if (R.ready()) return Promise.resolve(true);
    if (root.H3A_PINYIN) { R.setTable(root.H3A_PINYIN); return Promise.resolve(true); }
    if (tableP) return tableP;
    var me = document.querySelector('script[src*="assets/pages/readaloud.js"]');
    var v = (me && /[?&]v=(\w+)/.exec(me.getAttribute('src')) || [])[1];
    tableP = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = 'data/pinyin.js' + (v ? '?v=' + v : '');
      s.onload = function () { if (root.H3A_PINYIN) R.setTable(root.H3A_PINYIN); resolve(R.ready()); };
      s.onerror = function () { tableP = null; resolve(false); };
      document.head.appendChild(s);
    });
    return tableP;
  }

  /* 一個字一個框（有注音時先整句標好破音字讀音，讀音選擇子跟著前一個字） */
  function charsOf(text, zy) {
    var t = String(text).replace(/\n/g, ''), out = [];
    if (zy) t = H3A.zhuyin.mark(t);
    Array.from(t).forEach(function (c) {
      var cp = c.codePointAt(0);
      if (cp >= 0xE0100 && cp <= 0xE01EF && out.length) out[out.length - 1] += c; else out.push(c);
    });
    return out;
  }

  /* 上方的果實列：3 顆黃金果實，旁邊是迷你果實（每 per 顆換 1 顆黃金果實，per 依這課段數決定） */
  function fruitBar(per) {
    var box = h('div', { class: 'ra-fruits', 'aria-live': 'polite' });
    var big = h('span', { class: 'ra-big' }), minis = h('span', { class: 'ra-minis' });
    var slots = [0, 1, 2].map(function () {
      var top = H3A.petsUi.foodIcon('gold'); top.classList.add('ra-top');
      var el = h('span', { class: 'ra-fruit' }, H3A.petsUi.foodIcon('gold', true), top);
      big.appendChild(el); return el;
    });
    var dots = [];
    for (var i = 0; i < per; i++) { var d = h('span', { class: 'ra-mini' }, H3A.petsUi.foodIcon('gold')); dots.push(d); minis.appendChild(d); }
    var label = h('span', { class: 'ra-flabel' });
    box.appendChild(h('span', { class: 'ra-group' }, big, h('span', { class: 'ra-glabel' }, '黃金果實')));
    box.appendChild(h('span', { class: 'ra-eq', 'aria-hidden': 'true' }, '←'));
    box.appendChild(h('span', { class: 'ra-group' }, minis, label));
    /* st = { fruits, mini } */
    box.set = function (st) {
      slots.forEach(function (el, i) {
        var f = i < st.fruits ? 1 : i === st.fruits ? st.mini / per : 0;
        el.style.setProperty('--f', f);
        el.classList.toggle('full', f >= 1);
      });
      var full = st.fruits >= 3;
      dots.forEach(function (d, i) { d.classList.toggle('on', full || i < st.mini); });
      label.textContent = full ? '全部念完了！' : '迷你果實 ' + st.mini + ' / ' + per + '（' + per + ' 顆換 1 顆黃金果實）';
    };
    return box;
  }

  H3A.pages.readaloud = function run(main, ctx) {
    var student = ctx.student || 'guest', lessonId = ctx.lessonId;
    var units = R.units(ctx.lesson), n = units.length;
    var zy = document.documentElement.classList.contains('zhuyin');
    var startedAt = Date.now(), rates = {}, passedNow = {}, finished = false;
    var active = null; /* 正在念的那一段 */
    var canHear = !!Recognition() && ctx.place !== 'school';
    var per = H3A.pets.miniPer(n), bar = fruitBar(per);
    var all = H3A.petsUi.load(student), st = H3A.pets.readState(all, lessonId, n);
    bar.set(st);

    H3A.ui.clear(main);
    var intro = '這課有 ' + n + ' 段，一段一段念。不會念的字，先按 🔊 聽一聽，再按 🎤 自己念。每念對一段得到 1 顆迷你果實，' +
      per + ' 顆迷你果實可以換 1 顆黃金果實，整課念完一共拿到 3 顆黃金果實！';
    main.appendChild(h('div', { class: 'ra-intro' }, h('p', {}, intro), H3A.ui.speaker(intro.replace(/[🔊🎤]/g, ''), null)));
    main.appendChild(bar);
    var note = h('p', { class: 'notice ra-note', hidden: true });
    main.appendChild(note);
    if (!Recognition() && ctx.place !== 'school') { note.hidden = false; note.textContent = whyNoMic() + '現在可以先請大人聽你念，念對了按「念對了」。'; }

    function say(text, s) { return H3A.tts.speak(text, s); }
    function playUnit(u, card) {
      stopAll();
      var k = 0, my = ++playToken;
      (function next() {
        if (my !== playToken) return;
        card.querySelectorAll('.ra-sent').forEach(function (el, i) { el.classList.toggle('reading', i === k); });
        if (k >= u.length) return;
        var x = u[k++];
        say(x.text.replace(/\n/g, '，'), x.say).then(function (ok) { if (ok) next(); else card.querySelectorAll('.ra-sent').forEach(function (el) { el.classList.remove('reading'); }); });
      })();
    }
    var playToken = 0;
    function stopAll() {
      playToken++; H3A.tts.stop();
      main.querySelectorAll('.ra-sent.reading').forEach(function (el) { el.classList.remove('reading'); });
      if (active) active.cancel();
    }

    var list = h('div', { class: 'ra-list' });
    units.forEach(function (u, idx) { list.appendChild(unitCard(u, idx)); });
    main.appendChild(list);
    var doneBtn = h('button', { type: 'button', class: 'btn-next', disabled: st.done.length < n ? 'disabled' : null, onclick: finish }, '整課念完了 ✔');
    main.appendChild(h('div', { class: 'next-bar' }, doneBtn));

    function finish() {
      if (finished) return; finished = true; stopAll();
      var ks = Object.keys(rates), avg = ks.length ? ks.reduce(function (a, k) { return a + rates[k]; }, 0) / ks.length : 1;
      H3A.ui.finishActivity(main, ctx, 'readaloud', { items: [], firstTryRate: avg, stars: 3, score: Math.round(avg * 100),
        durationSec: Math.round((Date.now() - startedAt) / 1000) }, function () { run(main, ctx); }, false);
    }

    function unitCard(u, idx) {
      var cells = [], exp = [];
      var para = h('div', { class: 'ra-text' + (ctx.lesson.poem ? ' poem' : ''), 'data-zy': '1' });
      u.forEach(function (x) {
        var sent = h('span', { class: 'ra-sent' + (x.title ? ' ra-title' : ''), title: '點一下聽這一句', onclick: function () { if (!active) { stopAll(); say(x.text.replace(/\n/g, '，'), x.say); } } });
        var lines = String(x.text).split('\n');
        lines.forEach(function (line, li) {
          charsOf(line, zy).forEach(function (c) { var el = h('span', { class: 'ra-c' }, c); cells.push(el); exp.push(c); sent.appendChild(el); });
          if (li < lines.length - 1) { sent.appendChild(h('br')); exp.push('\n'); cells.push(null); }
        });
        para.appendChild(sent);
        if (x.title && !ctx.lesson.poem) para.appendChild(h('br'));
      });
      var done = st.done.indexOf(idx) >= 0;
      var status = h('p', { class: 'ra-status', role: 'status' });
      var mic = h('button', { type: 'button', class: 'mic-btn ra-mic', onclick: toggle },
        h('span', { class: 'mic-icon', 'aria-hidden': 'true' }, '🎤'), h('span', { class: 'mic-label' }, '我來念'));
      var adult = h('button', { type: 'button', class: 'btn-secondary ra-adult', hidden: canHear ? true : null, onclick: function () { pass(null); } },
        ctx.place === 'school' ? '👂 老師聽過了，念對了' : '👂 請大人聽你念，念對了按這裡');
      if (!canHear) mic.hidden = true;
      var card = h('section', { class: 'ra-unit' + (done ? ' done' : ''), 'data-unit': String(idx) },
        h('div', { class: 'ra-head' }, h('span', { class: 'ra-no' }, '第 ' + (idx + 1) + ' 段'), h('span', { class: 'ra-badge', 'aria-hidden': 'true' }, '✓'),
          h('button', { type: 'button', class: 'speaker ra-play', 'aria-label': '聽這一段', onclick: function () { playUnit(u, card); } }, '🔊')),
        para, h('div', { class: 'ra-tools' }, mic, adult), status);

      function paint(r, live) {
        cells.forEach(function (el, i) {
          if (!el) return;
          el.classList.toggle('ok', r.hit[i] === true);
          el.classList.toggle('miss', !live && r.hit[i] === false);
        });
      }
      function clearPaint() { cells.forEach(function (el) { if (el) el.classList.remove('ok', 'miss'); }); }

      /* 念一段：連續辨識，學生停下來想也不會中斷；按「念完了」才比對 */
      function toggle() {
        if (active && active.idx === idx) { active.stop(); return; }
        stopAll();
        loadTable().then(function (ok) {
          if (!ok) { status.textContent = '網路不穩，讀音表下載不了，請再試一次。'; return; }
          listen();
        });
      }
      function setMic(on) {
        mic.classList.toggle('listening', on);
        mic.querySelector('.mic-label').textContent = on ? '念完了，按這裡' : card.classList.contains('retry') ? '再念一次' : '我來念';
        mic.querySelector('.mic-icon').textContent = on || !card.classList.contains('retry') ? '🎤' : '🔁';
        card.classList.toggle('listening', on);
      }
      function listen() {
        var Rec = Recognition(), acc = '', cur = '', rec = null, stopped = false, cancelled = false, fails = 0, first = true, gotAny = false;
        clearPaint(); card.classList.remove('retry');
        status.textContent = '請大聲念這一段，念完按「念完了」。';
        setMic(true);
        var me = active = {
          idx: idx,
          stop: function () { stopped = true; if (rec) { try { rec.stop(); } catch (e) { end(); } } else end(); },
          cancel: function () { cancelled = true; stopped = true; if (rec) { try { rec.abort(); } catch (e) {} } end(); }
        };
        function heard() { return acc + cur; }
        function start() {
          rec = new Rec();
          rec.lang = 'zh-TW'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
          rec.onresult = function (e) {
            var fin = '', tmp = '';
            for (var i = 0; i < e.results.length; i++) {
              var t = e.results[i][0] && e.results[i][0].transcript || '';
              if (e.results[i].isFinal) fin += t; else tmp += t;
            }
            cur = fin + tmp; fails = 0; gotAny = true;
            paint(R.check(exp, heard()), true);
          };
          rec.onerror = function (e) {
            if (NO_MIC.indexOf(e.error) < 0) return;
            /* 只有學生按下 🎤 那一次就被拒絕，才算這台不能錄音；自動接著聽被擋（iPhone 會這樣）就直接結束、判斷念到的部分 */
            if (first && !gotAny) { cancelled = true; stopped = true; noMic(e.error); } else stopped = true;
          };
          rec.onend = function () {
            acc += cur; cur = ''; rec = null; first = false;
            /* 辨識服務停頓太久會自己結束：還沒按「念完了」就接著聽（等一下再開，麥克風才放得開） */
            if (!stopped && fails++ < 4) { setTimeout(function () { if (stopped) { end(); return; } try { start(); } catch (e) { end(); } }, 250); return; }
            end();
          };
          rec.start();
        }
        var ended = false;
        function end() {
          if (ended) return; ended = true;
          if (active === me) active = null;
          setMic(false);
          if (cancelled) { if (!card.classList.contains('done')) status.textContent = ''; clearPaint(); return; }
          judge(heard());
        }
        try { start(); } catch (e) {
          /* 上一次的麥克風還沒關好：等一下自動再試一次，還是不行就請學生再按一次 */
          setTimeout(function () {
            try { start(); } catch (e2) { cancelled = true; end(); status.textContent = '麥克風還沒準備好，請再按一次 🎤。'; }
          }, 400);
        }
      }
      function judge(text) {
        var r = R.check(exp, text);
        paint(r, false);
        if (!String(text).trim()) { card.classList.add('retry'); setMic(false); status.textContent = '我沒聽到聲音，請靠近一點，再按「再念一次」。'; H3A.tts.speak('我沒聽到聲音，請再念一次'); return; }
        if (r.pass) { pass(r); return; }
        var miss = r.total - r.right;
        card.classList.add('retry'); setMic(false);
        status.textContent = '念對 ' + r.right + ' / ' + r.total + ' 個字。橘色的 ' + miss + ' 個字再練習一下：點句子聽一聽，再按「🔁 再念一次」！';
        H3A.tts.speak('橘色的字再練習一下，點句子聽一聽，再念一次');
      }
      function pass(r) {
        if (r) rates[idx] = r.rate;
        passedNow[idx] = true;
        var was = card.classList.contains('done');
        card.classList.add('done', 'just'); card.classList.remove('retry'); setMic(false);
        setTimeout(function () { card.classList.remove('just'); }, 1200);
        var got = H3A.petsUi.readReward(student, lessonId, idx, n);
        bar.set(got);
        /* 念對了：不出現文字、不念出來，只有音效和大煙火（老師要求） */
        status.textContent = '';
        fireworks(got.got.gold ? 5 : 3);
        pop(card, got.got.gold ? 'gold' : (was ? null : 'mini'));
        H3A.sfx.correct();
        doneBtn.disabled = got.done < n;
        var allNow = Object.keys(passedNow).length >= n;
        /* 第一次整課念完、或這次把每一段都念過了：自動到完成畫面 */
        if (got.done >= n && (allNow || (!was && got.got.gold))) setTimeout(finish, 2600);
        else {
          var next = list.querySelector('.ra-unit:not(.done)');
          if (next && !was) setTimeout(function () { next.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 1600);
        }
      }
      function noMic(err) {
        canHear = false;
        main.querySelectorAll('.ra-mic').forEach(function (b) { b.hidden = true; });
        main.querySelectorAll('.ra-adult').forEach(function (b) { b.hidden = false; });
        note.hidden = false; note.textContent = whyNoMic(err) + '現在可以先請大人聽你念，念對了按「念對了」。'; setTimeout(function () { status.textContent = whyNoMic(err); }, 0);
      }
      return card;
    }
    /* 大大的煙火：畫面上幾個地方接連炸開 */
    function fireworks(n) {
      if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var colors = ['#ffd34d', '#ff6b8a', '#7fd0ff', '#9be07f', '#c9a6ff', '#ff9f43'];
      var sky = h('div', { class: 'ra-sky', 'aria-hidden': 'true' });
      for (var b = 0; b < n; b++) {
        var burst = h('div', { class: 'ra-burst', style: 'left:' + (15 + Math.random() * 70) + '%;top:' + (18 + Math.random() * 45) + '%;--t:' + (b * 0.28) + 's' });
        var c = colors[b % colors.length], c2 = colors[(b + 2) % colors.length];
        for (var i = 0; i < 24; i++) burst.appendChild(h('i', { style: '--a:' + (i * 15) + 'deg;--d:' + (160 + (i % 3) * 60) + 'px;background:' + (i % 2 ? c : c2) }));
        sky.appendChild(burst);
      }
      document.body.appendChild(sky);
      setTimeout(function () { sky.remove(); }, 2200 + n * 280);
    }
    /* 迷你果實／黃金果實從這一段飛到上面的果實列 */
    function pop(card, kind) {
      if (!kind) return;
      var ico = H3A.petsUi.foodIcon('gold'); ico.classList.add('ra-pop', kind);
      card.appendChild(ico);
      setTimeout(function () { ico.remove(); }, 1400);
    }
  };
})(this);
