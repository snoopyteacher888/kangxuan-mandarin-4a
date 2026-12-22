/* 團隊競賽（老師要求）：只用老師電腦投影，紅藍兩隊輪流答 10 題。
   題目以全班常錯的題為主（後台 classStats），隊伍自己派人上台；答錯換一位再試，答對拿一半分。
   結束後全班恐龍得到食物，贏的隊伍多一個黃金果實。比賽結果不送到後台、不算個人星星和錯題複習。 */
(function (root) {
  var H3A = root.H3A; var h = H3A.ui.h; var T = H3A.team;
  var NAME = { red: '紅隊', blue: '藍隊' }, DOT = { red: '🔴', blue: '🔵' };

  function fmt(n) { return String(Math.round(n * 10) / 10); }

  /* ---------- 題目 ---------- */
  function ids(w) {
    var out = [];
    function add(list, pre) { (list || []).forEach(function (x) { if (x && x.id) out.push((pre || '') + x.id); }); }
    add(w.hanzi); add(w.vocab); add(w.similar); add(w.similar, 'sw-'); add(w.charwords); add(w.listen); add(w.wh);
    if (w.phrase) { add(w.phrase.pick); add(w.phrase.choose); }
    (w.pattern || []).forEach(function (pt) { add(pt.match); add(pt.conj); });
    if (w.rhetoric) { add(w.rhetoric.quiz); (w.rhetoric.cards || []).forEach(function (c) { add(c.yesno); add(c.pick); }); }
    return out;
  }
  /* 選擇題：只要一般的「點一個選項」題（拖拉、排字、改錯字、聽力只聽不看的不出） */
  function choiceQ(w, id, rnd) {
    var q = H3A.wordq.findWordQuestion(w, id, rnd);
    return q && !q.type && !q.drag && !q.hideText && !q.equation && !q.headChar && q.options && q.options.length > 1 ? q : null;
  }
  /* 說說看：題目文字和 phrase.js、pattern.js 一樣 */
  function speakItems(w) {
    var Q = H3A.wordq, out = [];
    if (w.phrase) {
      (w.phrase.say || []).forEach(function (x) { out.push({ id: x.id, make: function () { return Q.speakQuestion(x, { kind: 'phrase', accept: x.accept }, x.ask ? '看圖說說看：' + x.ask + '？' : '看圖說說看：這是什麼樣的' + x.noun + '？'); } }); });
      (w.phrase.make || []).forEach(function (x) { out.push({ id: x.id, make: function () { return Q.speakQuestion(x, { kind: 'word', word: x.word, min: 6 }, '用「' + x.word + '」說一句話'); } }); });
    }
    (w.pattern || []).forEach(function (pt) {
      (pt.half || []).forEach(function (x) { out.push({ id: x.id, make: function () { return Q.speakQuestion(x, { kind: 'pattern', key: pt.key, front: x.front }, '說說看：把句子說完'); } }); });
      (pt.whole || []).forEach(function (x) { out.push({ id: x.id, make: function () { return Q.speakQuestion(x, { kind: 'pattern', key: pt.key }, '用「' + pt.title + '」說一句話'); } }); });
    });
    return out;
  }
  function buildQuestions(ctx, stats) {
    var w = ctx.words || {}, rnd = H3A.quizgen.rng(Date.now() & 0xffffffff), built = {}, cands = [];
    ids(w).forEach(function (id) {
      if (built[id]) return;
      var q = choiceQ(w, id, rnd);
      if (q) { built[id] = q; cands.push({ id: id, kind: 'choice' }); }
    });
    speakItems(w).forEach(function (s) { if (!built[s.id]) { built[s.id] = s; cands.push({ id: s.id, kind: 'speak' }); } });
    return T.pickQuestions(cands, stats || {}, rnd).map(function (p) {
      var q = p.kind === 'speak' ? built[p.id].make() : built[p.id];
      return { q: q, kind: p.kind, hard: p.hard };
    });
  }

  /* ---------- 分隊 ---------- */
  /* 分隊（老師要求）：先選「隨機分組」或「指定分組」。
     隨機：點有來的學生名字，再按「開始分組」，選到的人隨機分成紅藍兩隊（人數不一樣多也可以）。
     指定：先按「紅隊」再點名字就是紅隊；按「藍隊」再點名字就是藍隊。再點一次同一隊的名字就取消。 */
  function setup(main, ctx, start) {
    var roster = H3A.session.roster();
    var wrap = h('div', { class: 'team-setup' });
    wrap.appendChild(h('div', { class: 'prompt' }, H3A.ui.sayable(h('h2', {}, '🏆 團隊競賽'), '團隊競賽')));
    var body = h('div', { class: 'team-setup-body' });
    wrap.appendChild(body);
    main.appendChild(wrap);
    if (!roster.length) { body.appendChild(h('p', { class: 'notice' }, '還沒有學生名冊，請老師先到老師後台設定名冊。')); return; }
    chooseMode();

    function chooseMode() {
      H3A.ui.clear(body);
      body.appendChild(h('p', { class: 'team-tip' }, '怎麼分組？'));
      body.appendChild(h('div', { class: 'team-modes' },
        h('button', { type: 'button', class: 'team-mode team-mode-random', onclick: function () { pickTeams('random'); } },
          h('span', { class: 'team-mode-icon' }, '🎲'), h('b', {}, '隨機分組'), h('span', {}, '點今天有來的同學，電腦幫忙分兩隊')),
        h('button', { type: 'button', class: 'team-mode team-mode-pick', onclick: function () { pickTeams('pick'); } },
          h('span', { class: 'team-mode-icon' }, '✋'), h('b', {}, '指定分組'), h('span', {}, '老師按紅隊或藍隊，再點同學的名字'))));
    }

    function pickTeams(mode) {
      H3A.ui.clear(body);
      var split = {}, chosen = {}, brush = 'red';
      var tip = h('p', { class: 'team-tip' });
      var grid = h('div', { class: 'team-grid' });
      var counts = h('p', { class: 'team-counts' });
      var go = h('button', { type: 'button', class: 'btn-primary team-start', onclick: function () {
        if (go.disabled) return;
        H3A.store.set('teamSplit', split);
        start(split);
      } }, '▶ 開始比賽');
      var brushes = mode === 'pick' ? h('div', { class: 'team-brushes' },
        ['red', 'blue'].map(function (t) {
          return h('button', { type: 'button', class: 'team-brush ' + t, 'data-team': t, onclick: function () { brush = t; paint(); } }, DOT[t] + ' ' + NAME[t]);
        })) : null;
      var shuffle = mode === 'random' ? h('button', { type: 'button', class: 'btn-secondary team-random', onclick: function () {
        var list = roster.map(function (r) { return r.id; }).filter(function (id) { return chosen[id]; }), rnd = Math.random;
        for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
        split = {}; list.forEach(function (id, k) { split[id] = k % 2 ? 'blue' : 'red'; });
        paint();
      } }, '🎲 開始分組') : null;
      function paint() {
        if (brushes) Array.prototype.forEach.call(brushes.children, function (b) { b.classList.toggle('on', b.dataset.team === brush); });
        Array.prototype.forEach.call(grid.children, function (b) {
          b.dataset.team = split[b.dataset.student] || '';
          b.classList.toggle('chosen', !!chosen[b.dataset.student]);
        });
        var n = { red: 0, blue: 0 };
        Object.keys(split).forEach(function (k) { if (n[split[k]] !== undefined) n[split[k]]++; });
        var c = Object.keys(chosen).length;
        tip.textContent = mode === 'pick' ? '現在點名字會分到：' + DOT[brush] + ' ' + NAME[brush] + '（再點一次就取消）'
          : '點今天有來的同學（選了 ' + c + ' 人），再按「開始分組」';
        counts.textContent = '🔴 紅隊 ' + n.red + ' 人　🔵 藍隊 ' + n.blue + ' 人';
        if (shuffle) shuffle.disabled = c < 2;
        go.disabled = !(n.red && n.blue);
      }
      roster.forEach(function (r) {
        grid.appendChild(h('button', { type: 'button', class: 'team-pick', 'data-student': r.id, onclick: function () {
          if (mode === 'pick') {
            if (split[r.id] === brush) delete split[r.id]; else split[r.id] = brush;
          } else {
            if (chosen[r.id]) delete chosen[r.id]; else chosen[r.id] = true;
            split = {};   /* 改了名單就要重新分組 */
          }
          paint();
        } }, h('span', { class: 'picker-emoji' }, r.emoji), h('span', {}, r.name)));
      });
      body.appendChild(h('div', { class: 'team-setup-top' },
        h('button', { type: 'button', class: 'btn-secondary small-btn team-back', onclick: chooseMode }, '← 換分組方式'),
        h('b', { class: 'team-mode-name' }, mode === 'pick' ? '✋ 指定分組' : '🎲 隨機分組'), brushes));
      body.appendChild(tip);
      body.appendChild(grid);
      body.appendChild(h('div', { class: 'team-setup-actions' }, counts, shuffle, go));
      paint();
    }
  }

  /* ---------- 拔河的恐龍、贏了天上掉食物 ---------- */
  /* 圖片：images/team/red-pull.png 這種（Codex 畫，見 docs/codex-team.md）；還沒畫好先用表情符號 */
  function puller(team, pose) {
    var box = h('span', { class: 'tug-puller ' + team + ' pose-' + pose });
    var img = h('img', { class: 'tug-pic', alt: '', src: 'images/team/' + team + '-' + pose + '.png' });
    img.addEventListener('error', function () { img.remove(); box.appendChild(h('span', { class: 'tug-emoji', 'aria-hidden': 'true' }, team === 'red' ? '🦖' : '🦕')); });
    box.appendChild(img);
    return box;
  }
  /* 贏的那一隊那一半畫面，天上掉下果實、精華、糧食（平手就整個畫面都掉） */
  function rain(win, got) {
    var layer = h('div', { class: 'food-rain' + (win ? ' ' + win : ''), 'aria-hidden': 'true' });
    var kinds = ['berry', 'gold', 'leaf', 'meat', 'potion'];
    for (var i = 0; i < 28; i++) {
      var k = i < 6 && got.gold ? 'gold' : kinds[i % kinds.length];
      var piece = H3A.petsUi ? H3A.petsUi.foodIcon(k) : h('span', {}, '🍓');
      piece.classList.add('rain-piece');
      piece.style.left = (4 + Math.random() * 88) + '%';
      piece.style.animationDelay = (Math.random() * 2.6).toFixed(2) + 's';
      piece.style.animationDuration = (2.4 + Math.random() * 1.6).toFixed(2) + 's';
      piece.style.setProperty('--spin', (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 360) + 'deg');
      piece.style.setProperty('--size', (40 + Math.random() * 32).toFixed(0) + 'px');
      layer.appendChild(piece);
    }
    return layer;
  }

  /* ---------- 一題（團隊競賽和跨年級競賽共用） ---------- */
  /* o：{ team:'red'|'blue', name, lessonId, last, onScore(points), onNext() }。換掉 stage 就停止倒數 */
  function turn(stage, item, o) {
    var q = item.q, team = o.team, attempt = 1, locked = false, timer = null, left = 0, paused = false;
    function stopTimer() { clearInterval(timer); timer = null; }
    H3A.ui.clear(stage); stage.classList.remove('paused');
    var timerEl = h('b', { class: 'team-timer' }), pauseBtn = h('button', { type: 'button', class: 'btn-secondary team-pause', onclick: togglePause }, '⏸ 暫停');
    stage.appendChild(h('div', { class: 'team-turn', 'data-team': team },
      h('span', { class: 'team-turn-name' }, '輪到：' + DOT[team] + ' ' + o.name),
      item.hard ? h('span', { class: 'team-hard' }, '⭐ 難題（' + T.points(true, 1) + ' 分）') : null,
      h('span', { class: 'team-clock' }, '⏱ ', timerEl, ' 秒'), pauseBtn));
    var msg = h('div', { class: 'team-msg', role: 'status' });
    var body = h('div', { class: 'team-q', 'data-qid': q.id, 'data-kind': item.kind });
    stage.appendChild(body); stage.appendChild(msg);
    H3A.tts.speak(o.name + '。' + (q.say || q.prompt));

    function startTimer() {
      stopTimer(); paused = false; pauseBtn.textContent = '⏸ 暫停';
      left = T.TIME[item.kind]; timerEl.textContent = left;
      timer = setInterval(function () {
        /* 換頁了（老師按返回）：停止倒數，不要在別的頁面出聲 */
        if (!document.body.contains(body)) { stopTimer(); return; }
        if (paused) return;
        left--; timerEl.textContent = Math.max(0, left);
        if (left <= 0) { stopTimer(); wrong(true); }
      }, 1000);
    }
    function togglePause() {
      if (!timer) return;
      paused = !paused;
      pauseBtn.textContent = paused ? '▶ 繼續' : '⏸ 暫停';
      stage.classList.toggle('paused', paused);
    }
    function right() {
      if (locked) return; locked = true; stopTimer();
      var p = T.points(item.hard, attempt);
      o.onScore(p);
      H3A.sfx.correct();
      H3A.ui.clear(msg); msg.className = 'team-msg ok';
      var t = '答對了！' + o.name + ' 加 ' + fmt(p) + ' 分';
      msg.appendChild(h('p', {}, '🎉 ' + t));
      H3A.tts.speak(t);
      nextBtn();
    }
    function wrong(timeUp) {
      if (locked) return; locked = true; stopTimer();
      H3A.sfx.wrong();
      H3A.ui.clear(msg); msg.className = 'team-msg bad';
      if (attempt === 1) {
        var t = (timeUp ? '時間到！' : '再想想！') + '換一位同學再試一次';
        msg.appendChild(h('p', {}, '🔁 ' + t));
        msg.appendChild(h('button', { type: 'button', class: 'btn-primary team-retry', onclick: function () {
          attempt = 2; locked = false; H3A.ui.clear(msg); msg.className = 'team-msg';
          Array.prototype.forEach.call(body.querySelectorAll('.team-opt'), function (b) { b.disabled = b.classList.contains('no'); });
          startTimer();
        } }, '🙋 換人再試（答對拿一半分）'));
        H3A.tts.speak(t);
        return;
      }
      var ans = answerText();
      msg.appendChild(h('p', { class: 'team-answer' }, '💡 正確答案：' + ans, H3A.ui.speaker(ans, null)));
      H3A.tts.speak('正確答案是：' + ans);
      Array.prototype.forEach.call(body.querySelectorAll('.team-opt'), function (b, i) { b.disabled = true; if (i === q.answer) b.classList.add('yes'); });
      nextBtn();
    }
    function answerText() {
      if (item.kind === 'speak') return q.model;
      var o = q.options[q.answer];
      return (o && (o.say || o.text)) || '';
    }
    function nextBtn() {
      msg.appendChild(h('button', { type: 'button', class: 'btn-primary team-next', onclick: function () { o.onNext(); } }, o.last ? '看結果 ▶' : '下一題 ▶'));
    }

    if (item.kind === 'speak') {
      body.appendChild(h('div', { class: 'prompt' + (q.img ? ' with-img' : '') },
        q.img ? h('div', { class: 'prompt-img' }, H3A.ui.picture(o.lessonId, q.img, '')) : null,
        h('h2', {}, q.prompt), H3A.ui.speaker(q.prompt, null)));
      if (q.front) body.appendChild(h('p', { class: 'team-front' }, q.front + '……', H3A.ui.speaker(q.front, null)));
      var model = h('p', { class: 'team-model', hidden: true }, '參考說法：' + q.model);
      body.appendChild(h('div', { class: 'team-judge' },
        h('button', { type: 'button', class: 'btn-primary team-ok', onclick: function () { if (!paused) right(); } }, '✅ 答對'),
        h('button', { type: 'button', class: 'btn-secondary team-no', onclick: function () { if (!paused) wrong(false); } }, '❌ 再想想'),
        h('button', { type: 'button', class: 'btn-secondary small-btn', onclick: function () { model.hidden = !model.hidden; } }, '👀 參考說法')), model);
    } else {
      body.appendChild(h('div', { class: 'prompt' + (q.img ? ' with-img' : '') },
        q.img ? h('div', { class: 'prompt-img' }, H3A.ui.picture(o.lessonId, q.img, '')) : null,
        h('h2', {}, H3A.ui.blanks ? H3A.ui.blanks(q.prompt) : q.prompt), H3A.ui.speaker(q.prompt, q.say)));
      var opts = h('div', { class: 'team-opts' + (q.list ? ' list' : '') });
      q.options.forEach(function (o, i) {
        opts.appendChild(h('button', { type: 'button', class: 'team-opt', 'data-i': i, 'data-ok': i === q.answer ? '1' : null, onclick: function (e) {
          if (locked || paused) return;
          if (i === q.answer) { e.currentTarget.classList.add('yes'); right(); }
          else { e.currentTarget.classList.add('no'); wrong(false); }
        } }, o.text));
      });
      body.appendChild(opts);
    }
    startTimer();
  }

  /* ---------- 比賽 ---------- */
  function play(main, ctx, split, list) {
    var score = { red: 0, blue: 0 }, idx = 0;
    /* 上面是拔河：兩隊的恐龍拉一條繩子，分數多的那一隊把繩子拉過去（老師要求） */
    var pullers = { red: puller('red', 'pull'), blue: puller('blue', 'pull') };
    var knot = h('span', { class: 'tug-knot', 'aria-hidden': 'true' }, '🚩');
    var board = h('div', { class: 'team-board tug' },
      h('div', { class: 'tug-end red' }, pullers.red, h('span', { class: 'team-score red' }, '紅隊 ', h('b', { class: 'score-red' }, '0'), ' 分')),
      h('div', { class: 'tug-mid' }, h('span', { class: 'team-count' }),
        h('div', { class: 'tug-rope' }, h('span', { class: 'tug-line', 'aria-hidden': 'true' }), knot, h('span', { class: 'tug-center', 'aria-hidden': 'true' }))),
      h('div', { class: 'tug-end blue' }, h('span', { class: 'team-score blue' }, '藍隊 ', h('b', { class: 'score-blue' }, '0'), ' 分'), pullers.blue));
    /* 下面左右兩個畫面：紅隊、藍隊。輪到的那一隊亮，另一隊淡淡的 */
    var sides = {}, bodies = {};
    ['red', 'blue'].forEach(function (t) {
      bodies[t] = h('div', { class: 'team-side-body' });
      sides[t] = h('section', { class: 'team-side ' + t, 'data-team': t }, h('h3', { class: 'team-side-head' }, DOT[t] + ' ' + NAME[t]), bodies[t]);
    });
    var stage = h('div', { class: 'team-stage' });
    var sideRow = h('div', { class: 'team-sides' }, sides.red, sides.blue);
    main.appendChild(board); main.appendChild(sideRow);
    function paintScore(team) {
      board.querySelector('.score-red').textContent = fmt(score.red);
      board.querySelector('.score-blue').textContent = fmt(score.blue);
      /* 繩子：藍隊多幾分就往右、紅隊多就往左（最多拉到快到底） */
      var pos = Math.max(-1, Math.min(1, (score.blue - score.red) / 6));
      board.style.setProperty('--pos', pos);
      if (team) {
        var el = board.querySelector('.team-score.' + team); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
        var pl = pullers[team]; pl.classList.remove('tugging'); void pl.offsetWidth; pl.classList.add('tugging');
        board.classList.remove('jerk-red', 'jerk-blue'); void board.offsetWidth; board.classList.add('jerk-' + team);
      }
    }
    function show() {
      if (idx >= list.length) { finish(); return; }
      var item = list[idx], team = T.teamOf(idx);
      board.querySelector('.team-count').textContent = '第 ' + (idx + 1) + '／' + list.length + ' 題';
      main.classList.remove('turn-red', 'turn-blue'); main.classList.add('turn-' + team);
      var other = team === 'red' ? 'blue' : 'red';
      sides[team].classList.add('active'); sides[team].classList.remove('idle');
      sides[other].classList.add('idle'); sides[other].classList.remove('active');
      H3A.ui.clear(bodies[other]);
      bodies[other].appendChild(h('div', { class: 'team-wait' }, h('p', {}, '⏳ 下一題換' + NAME[other] + '！'), h('p', { class: 'team-wait-tip' }, '先安靜想一想，等一下派誰上台？')));
      H3A.ui.clear(bodies[team]); bodies[team].appendChild(stage);
      H3A.ui.clear(stage);
      turn(stage, item, { team: team, name: NAME[team], lessonId: ctx.lessonId, last: idx + 1 >= list.length,
        onScore: function (p) { score[team] += p; paintScore(team); }, onNext: function () { idx++; show(); } });
    }
    function finish() {
      main.classList.remove('turn-red', 'turn-blue');
      sideRow.remove();
      main.appendChild(stage);
      H3A.ui.clear(stage);
      var win = score.red > score.blue ? 'red' : score.blue > score.red ? 'blue' : null;
      ['red', 'blue'].forEach(function (t) { if (!win || win === t) { var w = puller(t, 'win'); pullers[t].replaceWith(w); pullers[t] = w; } });
      board.classList.add('done', win ? 'won-' + win : 'won-tie');
      var say = win ? DOT[win] + ' ' + NAME[win] + '贏了！' : '平手！兩隊都很棒！';
      var got = {};
      ['red', 'blue'].forEach(function (t) {
        var f = T.teamFood(score[t], !win || win === t);
        Object.keys(f).forEach(function (k) { got[k] = (got[k] || 0) + f[k]; });
      });
      if (H3A.petsUi && H3A.petsUi.teamReward) H3A.petsUi.teamReward(ctx.lessonId, got);
      stage.appendChild(h('div', { class: 'result team-end' },
        h('h2', { class: 'team-winner' }, '🏆 ' + say, H3A.ui.speaker(say.replace(/[🔴🔵]/g, ''), null)),
        h('p', { class: 'team-final' }, '🔴 紅隊 ' + fmt(score.red) + ' 分　：　藍隊 ' + fmt(score.blue) + ' 分 🔵'),
        H3A.petsUi ? h('div', { class: 'pet-food' }, h('span', {}, '全班的恐龍得到：'), H3A.petsUi.gotLine(got),
          h('button', { type: 'button', class: 'btn-secondary pet-go', onclick: function () { ctx.go('#/pets/' + ctx.lessonId); } }, '🦕 去餵恐龍')) : null,
        h('div', { class: 'result-actions' },
          h('button', { type: 'button', class: 'btn-primary team-again', onclick: function () { ctx.rerender(); } }, '🔁 再比一場'),
          h('button', { type: 'button', class: 'btn-secondary', onclick: function () { ctx.go('#/' + ctx.lessonId); } }, '回到課程'))));
      H3A.sfx.correct();
      H3A.tts.speak(say.replace(/[🔴🔵]/g, '') + '全班的恐龍都得到食物了！');
      main.appendChild(rain(win, got));
    }
    show();
  }

  /* ---------- 跨年級競賽的一邊（老師要求：三、四年級混合比賽；總控頁在學習樂園 versus/） ---------- */
  var vsListener = null;
  function lessonName(l) {
    var label = H3A.terms ? H3A.terms.lessonLabel(l.id) : '第 ' + parseInt(l.id.slice(1), 10) + ' 課';
    return label + ' ' + l.title;
  }
  function openLessons() { return (root.H3A_LESSONS || []).filter(function (l) { return l.open; }); }
  /* 好幾課的題目混在一起挑：題號前面加課次，免得不同課撞號 */
  function buildMixed(lessons, count) {
    var rnd = H3A.quizgen.rng(Date.now() & 0xffffffff), built = {}, cands = [], stats = {};
    return Promise.all(lessons.map(function (id) {
      var st = H3A.api.call('classStats', { lesson: id }).then(function (res) { return res && res.stats || {}; }, function () { return {}; });
      var wait = new Promise(function (r) { setTimeout(function () { r({}); }, 6000); });
      return Promise.all([H3A.data.words(id), Promise.race([st, wait])]).then(function (got) {
        var w = got[0] || {};
        ids(w).forEach(function (qid) {
          var key = id + '|' + qid, q = !built[key] && choiceQ(w, qid, rnd);
          if (q) { built[key] = { q: q, lesson: id }; cands.push({ id: key, kind: 'choice' }); }
        });
        speakItems(w).forEach(function (x) {
          var key = id + '|' + x.id;
          if (!built[key]) { built[key] = { speak: x, lesson: id }; cands.push({ id: key, kind: 'speak' }); }
        });
        Object.keys(got[1]).forEach(function (qid) { stats[id + '|' + qid] = got[1][qid]; });
      });
    })).then(function () {
      return T.pickQuestions(cands, stats, rnd, count, 1).map(function (p) {
        var b = built[p.id];
        return { q: b.speak ? b.speak.make() : b.q, kind: p.kind, hard: p.hard, lesson: b.lesson };
      });
    });
  }
  H3A.pages.vs = function (main) {
    var list = [], lessons = [], parent = root.parent, origin = root.location.origin;
    var stage = h('div', { class: 'team-stage vs-stage' });
    main.classList.add('team-page', 'vs-page');
    main.appendChild(stage);
    function send(msg) { parent.postMessage(msg, origin); }
    function note(text) { H3A.ui.clear(stage); stage.appendChild(h('div', { class: 'team-wait' }, h('p', {}, text))); }
    function hello() { send({ vs: 'hello', lessons: openLessons().map(function (l) { return { id: l.id, name: lessonName(l) }; }) }); }
    /* 這台電腦上的全班恐龍先跟後台同步，比完給食物才不會蓋掉別的裝置養的 */
    if (H3A.petsUi && H3A.petsUi.sync) H3A.petsUi.sync('class');
    var on = {
      'hello?': hello,
      build: function (m) {
        var open = openLessons().map(function (l) { return l.id; });
        lessons = (m.lessons || []).filter(function (id) { return open.indexOf(id) >= 0; });
        note('準備題目中…');
        buildMixed(lessons, m.count || 5).then(function (got) {
          list = got; note('準備好了！');
          send({ vs: 'ready', count: list.length, hard: list.filter(function (x) { return x.hard; }).length });
        });
      },
      ask: function (m) {
        var item = list[m.i];
        if (!item) { send({ vs: 'turnDone' }); return; }
        /* 兩個年級的 2 分題一樣多才公平：超過上限的難題只算 1 分 */
        if (item.hard && typeof m.hardMax === 'number' && list.slice(0, m.i + 1).filter(function (x) { return x.hard; }).length > m.hardMax)
          item = { q: item.q, kind: item.kind, hard: false, lesson: item.lesson };
        turn(stage, item, { team: m.team, name: m.name, lessonId: item.lesson, last: !!m.last,
          onScore: function (p) { send({ vs: 'score', points: p }); },
          onNext: function () { note('⏳ 換另一隊！'); send({ vs: 'turnDone' }); } });
      },
      wait: function (m) { note(m.text); },
      end: function (m) {
        var got = T.teamFood(m.score, !!m.win), last = openLessons().map(function (l) { return l.id; })
          .filter(function (id) { return lessons.indexOf(id) >= 0; }).pop();
        if (H3A.petsUi && last) H3A.petsUi.teamReward(last, got);
        H3A.ui.clear(stage);
        stage.appendChild(h('div', { class: 'result team-end' },
          h('h2', {}, m.win ? '🎉 太棒了！' : '👏 很努力！'),
          H3A.petsUi ? h('div', { class: 'pet-food' }, h('span', {}, '全班的恐龍得到：'), H3A.petsUi.gotLine(got)) : null));
        /* 贏的那一邊（這個畫面），天上掉食物 */
        if (m.win) main.appendChild(rain(null, got));
        send({ vs: 'rewarded', got: got });
      }
    };
    if (vsListener) root.removeEventListener('message', vsListener);
    vsListener = function (e) {
      if (e.origin !== origin || e.source !== parent || !e.data || !on[e.data.vs]) return;
      on[e.data.vs](e.data);
    };
    root.addEventListener('message', vsListener);
    note('等老師開始比賽…');
    hello();
  };

  H3A.pages.team = function (main, ctx) {
    main.classList.add('team-page');
    setup(main, ctx, function (split) {
      H3A.ui.clear(main);
      main.appendChild(h('p', { class: 'notice' }, '準備題目中…'));
      /* 後台連不上也照常比賽：全部從這一課隨機出題 */
      var got = H3A.api.call('classStats', { lesson: ctx.lessonId }).then(function (res) { return res && res.stats || {}; }, function () { return {}; });
      var wait = new Promise(function (r) { setTimeout(function () { r({}); }, 6000); });
      Promise.race([got, wait]).then(function (stats) {
        H3A.ui.clear(main);
        var list = buildQuestions(ctx, stats);
        if (list.length < 2) { main.appendChild(h('p', { class: 'notice' }, '這一課的題目還不夠，沒辦法比賽。')); return; }
        play(main, ctx, split, list);
      });
    });
  };
})(this);
