/* 我的恐龍（老師要求：養寵物增加學習動機）
   恐龍圖都是程式畫的 SVG：6 種恐龍 × 6 種顏色＝36 隻，每課 3 隻不重複。 */
(function (root) {
  var H3A = root.H3A; var h = H3A.ui.h; var P = H3A.pets;
  var SPECIES = ['長頸龍', '暴龍', '三角龍', '劍龍', '翼龍', '甲龍'];
  /* 圖檔（Gemini 畫，放在 images/pets/）：蛋和裂開的蛋每種顏色一張，小恐龍、大恐龍每隻一張；還沒放上來就用程式畫的 */
  var SP_KEY = ['brachio', 'trex', 'tri', 'stego', 'ptero', 'ankylo'];
  var PAL_KEY = ['strawberry', 'mint', 'lemon', 'blueberry', 'grape', 'orange'];
  var PALETTES = [
    { name: '草莓', body: '#f48fb1', belly: '#fde2ec', spot: '#d81b60' },
    { name: '薄荷', body: '#66cdaa', belly: '#dcf5ec', spot: '#1e8a66' },
    { name: '檸檬', body: '#ffd54f', belly: '#fff6d5', spot: '#f29d00' },
    { name: '藍莓', body: '#64b5f6', belly: '#e1f0fd', spot: '#1e5fae' },
    { name: '葡萄', body: '#b39ddb', belly: '#efe9f8', spot: '#6a3fb5' },
    { name: '橘子', body: '#ffab6b', belly: '#ffeadb', spot: '#e0601c' }
  ];
  var LINE = '#4a3b33';
  function info(lessonId, slot) {
    var n = parseInt(String(lessonId).slice(1), 10) || 1;
    var i = ((n - 1) * 3 + slot) % 36;
    var sp = i % 6, pal = PALETTES[Math.floor(i / 6)];
    return { species: sp, pal: pal, name: pal.name + SPECIES[sp], file: PAL_KEY[Math.floor(i / 6)] + '-' + SP_KEY[sp], palKey: PAL_KEY[Math.floor(i / 6)] };
  }
  function eye(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="4.2" fill="#fff" stroke="' + LINE + '" stroke-width="1.5"/>' +
      '<circle cx="' + (x + 1) + '" cy="' + (y + .5) + '" r="2.3" fill="' + LINE + '"/><circle cx="' + (x + 1.8) + '" cy="' + (y - .6) + '" r=".8" fill="#fff"/>';
  }
  function cheek(x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="3.2" ry="2" fill="#ff8a9a" opacity=".55"/>'; }
  function smile(x, y) { return '<path d="M' + (x - 3) + ' ' + y + ' q3 3 6 0" fill="none" stroke="' + LINE + '" stroke-width="1.6" stroke-linecap="round"/>'; }
  function legs(xs, top, bot, w, c) {
    return xs.map(function (x) { return '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + (bot - top) + '" rx="' + (w / 2.2) + '" fill="' + c.body + '" stroke="' + LINE + '" stroke-width="2"/>'; }).join('');
  }
  var S = 'stroke="' + LINE + '" stroke-width="2" stroke-linejoin="round"';
  function dino(sp, c) {
    var b = 'fill="' + c.body + '" ' + S, sf = 'fill="' + c.spot + '" ' + S;
    switch (sp) {
      case 0: /* 長頸龍 */
        return '<path d="M32 62 Q12 66 4 80 Q20 74 36 72Z" ' + b + '/>' + legs([38, 50, 68, 80], 66, 92, 10, c) +
          '<path d="M74 52 Q86 40 88 18 L100 18 Q98 44 86 66Z" ' + b + '/>' +
          '<ellipse cx="60" cy="62" rx="30" ry="19" ' + b + '/><ellipse cx="62" cy="68" rx="20" ry="9" fill="' + c.belly + '"/>' +
          '<circle cx="50" cy="54" r="4" fill="' + c.spot + '" opacity=".7"/><circle cx="64" cy="50" r="3" fill="' + c.spot + '" opacity=".7"/>' +
          '<ellipse cx="96" cy="16" rx="13" ry="9" ' + b + '/>' + eye(99, 13) + cheek(104, 19) + smile(100, 20);
      case 1: /* 暴龍 */
        return '<path d="M38 62 Q14 70 4 86 Q24 80 44 76Z" ' + b + '/>' + legs([44, 60], 68, 92, 12, c) +
          '<ellipse cx="56" cy="60" rx="22" ry="20" ' + b + '/><ellipse cx="60" cy="66" rx="13" ry="11" fill="' + c.belly + '"/>' +
          '<path d="M74 60 q8 2 8 8" fill="none" stroke="' + LINE + '" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M64 46 Q60 22 80 16 L104 16 Q112 18 112 28 Q112 40 100 42 L76 46Z" ' + b + '/>' +
          '<path d="M86 38 l3 4 l3 -4 l3 4 l3 -4" fill="#fff" stroke="' + LINE + '" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<path d="M66 32 l6 -6 l4 4" fill="' + c.spot + '" opacity=".6"/>' + eye(88, 25) + cheek(96, 32) + smile(104, 30);
      case 2: /* 三角龍 */
        return '<path d="M30 62 Q12 66 6 78 Q20 74 34 72Z" ' + b + '/>' + legs([36, 48, 66, 78], 66, 92, 10, c) +
          '<ellipse cx="56" cy="62" rx="30" ry="19" ' + b + '/><ellipse cx="58" cy="68" rx="20" ry="9" fill="' + c.belly + '"/>' +
          '<circle cx="84" cy="52" r="18" ' + sf + '/>' +
          '<path d="M86 42 L80 22 L92 40Z" fill="#fff8e6" ' + S + '/><path d="M98 44 L98 24 L104 44Z" fill="#fff8e6" ' + S + '/>' +
          '<ellipse cx="94" cy="62" rx="16" ry="13" ' + b + '/><path d="M106 60 L116 56 L108 66Z" fill="#fff8e6" ' + S + '/>' +
          eye(94, 57) + cheek(100, 65) + smile(102, 67);
      case 3: /* 劍龍 */
        return '<path d="M38 48 L44 30 L52 44Z M52 42 L60 22 L68 42Z M66 44 L76 28 L80 48Z" ' + sf + '/>' +
          '<path d="M30 62 Q14 62 4 70 Q16 76 32 72Z" ' + b + '/><path d="M8 66 l-4 -8 M12 64 l-2 -9" stroke="' + LINE + '" stroke-width="2.5" stroke-linecap="round"/>' +
          legs([36, 48, 66, 78], 66, 92, 10, c) +
          '<ellipse cx="58" cy="60" rx="30" ry="18" ' + b + '/><ellipse cx="60" cy="67" rx="20" ry="8" fill="' + c.belly + '"/>' +
          '<ellipse cx="96" cy="68" rx="14" ry="10" ' + b + '/>' + eye(98, 65) + cheek(104, 71) + smile(104, 73);
      case 4: /* 翼龍 */
        return '<path d="M52 44 L6 34 Q10 52 24 58 Q38 56 52 60Z" ' + sf + '/><path d="M68 44 L114 34 Q110 52 96 58 Q82 56 68 60Z" ' + sf + '/>' +
          legs([52, 62], 70, 90, 7, c) +
          '<ellipse cx="60" cy="58" rx="14" ry="18" ' + b + '/><ellipse cx="60" cy="63" rx="8" ry="11" fill="' + c.belly + '"/>' +
          '<path d="M48 26 L30 12 L52 18Z" ' + sf + '/>' +
          '<circle cx="58" cy="28" r="13" ' + b + '/><path d="M68 26 L96 30 L68 36Z" fill="#ffcc66" ' + S + '/>' +
          eye(60, 24) + cheek(55, 32);
      default: /* 甲龍 */
        return '<path d="M26 68 Q14 66 10 66" fill="none" stroke="' + LINE + '" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M26 68 Q14 66 10 66" fill="none" stroke="' + c.body + '" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="8" cy="66" r="7" ' + sf + '/>' + legs([34, 46, 68, 80], 72, 92, 10, c) +
          '<ellipse cx="58" cy="68" rx="34" ry="16" ' + b + '/><ellipse cx="58" cy="74" rx="24" ry="7" fill="' + c.belly + '"/>' +
          '<path d="M30 62 l4 -8 l4 8 M42 56 l4 -8 l4 8 M54 54 l4 -8 l4 8 M66 54 l4 -8 l4 8 M78 58 l4 -8 l4 8" ' + sf + '/>' +
          '<ellipse cx="96" cy="70" rx="13" ry="10" ' + b + '/>' + eye(98, 67) + cheek(104, 73) + smile(103, 75);
    }
  }
  function egg(c, fed, sp) {
    var s = '<ellipse cx="60" cy="88" rx="26" ry="4" fill="#000" opacity=".08"/>' +
      '<path d="M60 12 C82 12 92 46 92 62 C92 80 78 90 60 90 C42 90 28 80 28 62 C28 46 38 12 60 12Z" fill="' + c.belly + '" ' + S + '/>' +
      '<circle cx="48" cy="40" r="6" fill="' + c.body + '"/><circle cx="72" cy="52" r="8" fill="' + c.body + '"/>' +
      '<circle cx="52" cy="70" r="5" fill="' + c.body + '"/><circle cx="76" cy="76" r="4" fill="' + c.spot + '" opacity=".6"/>' +
      '<circle cx="64" cy="28" r="3.5" fill="' + c.spot + '" opacity=".6"/>';
    if (fed >= 2) s += '<path d="M34 54 l8 4 l-4 6 l10 2" fill="none" stroke="' + LINE + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    if (fed >= 3) s += '<path d="M86 46 l-8 6 l5 5 l-9 6" fill="none" stroke="' + LINE + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M54 14 l4 8 l6 -4" fill="none" stroke="' + LINE + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  }
  /* 回傳 SVG 字串：蛋、寶寶（坐在蛋殼裡）、幼年／少年／成熟（同一張大恐龍，外框用 sz-child、sz-teen 縮小） */
  function art(lessonId, slot, fed) {
    var d = info(lessonId, slot), st = P.stage(fed), inner;
    if (st === 'egg') inner = egg(d.pal, fed >= 7 ? 3 : fed >= 4 ? 2 : 0, d.species);
    else if (st === 'baby') inner = '<g transform="translate(18 14) scale(.7)">' + dino(d.species, d.pal) + '</g>' +
      '<path d="M30 74 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l4 6 C92 86 80 94 60 94 C40 94 28 86 30 74Z" fill="' + d.pal.belly + '" ' + S + '/>';
    else inner = '<ellipse cx="60" cy="93" rx="44" ry="4" fill="#000" opacity=".08"/>' + dino(d.species, d.pal);
    return '<svg class="pet-svg" viewBox="0 0 120 100" aria-hidden="true">' + inner + '</svg>';
  }
  /* 四種恐龍食物（老師要求四種都保留）：每個關卡固定一種，取代原本的星星 */
  function fsvg(x) { return '<svg class="food-ico" viewBox="0 0 40 40" aria-hidden="true">' + x + '</svg>'; }
  var FOODS = {
    gold: fsvg('<circle cx="20" cy="23" r="13" fill="#ffc531" stroke="#9a6a00" stroke-width="2.2"/><path d="M20 10c0-3 1-5 4-6" stroke="#6b4a12" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M22 7c4-3 9-1 10 2-4 2-8 1-10-2z" fill="#7cc576" stroke="#3d7a37" stroke-width="1.6"/><path d="M20 16l2.1 4.4 4.8.6-3.5 3.3.9 4.7-4.3-2.3-4.3 2.3.9-4.7-3.5-3.3 4.8-.6z" fill="#fff6c2"/><ellipse cx="13" cy="18" rx="2.5" ry="4" transform="rotate(30 13 18)" fill="#fff" opacity=".65"/>'),
    leaf: fsvg('<path d="M7 33 C7 16 17 7 33 7 C33 24 24 33 7 33Z" fill="#7cc576" stroke="#3d7a37" stroke-width="2.2"/><path d="M9 31 L25 15" stroke="#3d7a37" stroke-width="2" stroke-linecap="round"/>'),
    meat: fsvg('<path d="M13 27 L7 33" stroke="#7a3a22" stroke-width="7" stroke-linecap="round"/><path d="M13 27 L7 33" stroke="#fff6e6" stroke-width="3.5" stroke-linecap="round"/><circle cx="6" cy="31" r="3" fill="#fff6e6" stroke="#7a3a22" stroke-width="1.8"/><circle cx="9" cy="35" r="3" fill="#fff6e6" stroke="#7a3a22" stroke-width="1.8"/><ellipse cx="23" cy="17" rx="12" ry="10" transform="rotate(-40 23 17)" fill="#d9724a" stroke="#7a3a22" stroke-width="2.2"/><path d="M19 11c3-3 8-3 10 0" stroke="#f6b896" stroke-width="2.5" fill="none" stroke-linecap="round"/>'),
    potion: fsvg('<rect x="16" y="4" width="8" height="6" rx="2" fill="#c9a36b" stroke="#5a4632" stroke-width="2"/><path d="M15 10h10v5l6 8c2 4 0 11-6 11H15c-6 0-8-7-6-11l6-8z" fill="#e6f4ff" stroke="#5a4632" stroke-width="2" stroke-linejoin="round"/><path d="M10 25c4-2 7 2 10 0s7-2 10 0c0 5-2 8-5 8H15c-3 0-5-3-5-8z" fill="#7fd0ff"/><path d="M20 30c-3-2-5-4-5-6 0-2 3-3 5-1 2-2 5-1 5 1 0 2-2 4-5 6z" fill="#ff6b8a"/>'),
    berry: fsvg('<circle cx="14" cy="24" r="8" fill="#e85d75" stroke="#7a2636" stroke-width="2"/><circle cx="26" cy="24" r="8" fill="#e85d75" stroke="#7a2636" stroke-width="2"/><circle cx="20" cy="16" r="7" fill="#ef7389" stroke="#7a2636" stroke-width="2"/><path d="M20 9c0-3 2-5 5-5" stroke="#3d7a37" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M21 6c3-2 7-1 8 2-3 1-6 1-8-2z" fill="#7cc576" stroke="#3d7a37" stroke-width="1.6"/><circle cx="11" cy="21" r="1.6" fill="#fff" opacity=".7"/>')
  };
  var FOOD_NAME = { leaf: '葉子', meat: '肉排', potion: '營養劑', berry: '莓果', gold: '黃金果實' };
  var FOOD_TIP = { leaf: '成長 +1', meat: '成長 +2', berry: '成長 +3', gold: '稀有！成長 +5', potion: '餵蛋會孵出閃亮恐龍' };
  var STAGE_NAME = { egg: '蛋', baby: '寶寶', child: '幼年', teen: '少年', adult: '成熟' };
  /* 圖檔：寶寶用 -baby，幼年／少年／成熟都用 -adult（外框縮小） */
  function stFile(st) { return st === 'baby' ? 'baby' : 'adult'; }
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
  function petImg(box, file, fallback) {
    var img = h('img', { class: 'pet-svg pet-img', src: 'images/pets/' + file + '.png', alt: '', draggable: 'false' });
    img.onerror = function () { box.innerHTML = fallback(); };
    box.appendChild(img);
  }
  /* 首頁每一課的格子：3 隻恐龍，養到 40 點成熟前都是剪影（老師要求），成熟了變成彩色 */
  function lessonThumbs(student, lessonId) {
    var s = P.lessonState(load(student), lessonId), row = h('span', { class: 'home-dinos', 'aria-hidden': 'true' });
    for (var i = 0; i < P.PER_LESSON; i++) {
      var grown = P.stage(s.fed[i]) === 'adult', d = info(lessonId, i), box = h('span', { class: 'home-dino ' + (grown ? 'adult' : 'sil') + (s.special[i] && grown ? ' special' : '') });
      (function (slot) {
        petImg(box, d.file + '-adult', function () { return art(lessonId, slot, P.GROWN); });
      })(i);
      row.appendChild(box);
    }
    return row;
  }
  function key(student) { return 'pets.' + (student || 'guest'); }
  function load(student) { return H3A.store.get(key(student), {}); }
  function save(student, all) { H3A.store.set(key(student), all); }

  /* 做完一關時呼叫（result.js）：回傳得到的食物 { leaf, berry, gold, meat, potion } */
  function reward(student, lessonId, activity, stars, rate) {
    var r = P.award(load(student), lessonId, activity, stars, H3A.review.todayStr(new Date()), rate);
    save(student, r.all);
    return r.got;
  }
  /* 訂正老師退回的句子（flow.js 重說完）：黃金果實 */
  function redoReward(student, lessonId, qid) {
    var r = P.redo(load(student), lessonId, String(qid), H3A.review.todayStr(new Date()));
    save(student, r.all);
    return r.got;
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
  function picBox(cls, file, fallback) { var d = h('div', { class: cls }); petImg(d, file, fallback); return d; }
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
    timers.push(setTimeout(function () { ov.classList.add('show-text'); ok.focus(); H3A.sfx.correct(); H3A.tts.speak(msg); }, end));
  }
  /* 孵化：蛋搖晃 → 裂痕 → 閃光、蛋殼上半飛走 → 小恐龍跳出來 */
  function hatchShow(lessonId, slot, special, msg, onClose) {
    var d = info(lessonId, slot), eggFile = 'egg-' + d.palKey + '-crack';
    var eggArt = function () { return art(lessonId, slot, 8); };
    var cracks = h('div', { class: 'stage-cracks' });
    cracks.innerHTML = '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M30 52 l7 -6 l6 7 l7 -7 l7 7 l7 -7 l7 7 l7 -7 l7 7 l6 -6"/><path d="M60 46 l-3 -9 l5 -6 l-2 -8"/></svg>';
    stage([
      picBox('stage-egg', eggFile, eggArt), cracks,
      picBox('stage-shell top', eggFile, eggArt), picBox('stage-shell bot', eggFile, eggArt),
      picBox('stage-pet' + (special ? ' special' : ''), d.file + '-baby', function () { return art(lessonId, slot, P.HATCH); }),
      h('div', { class: 'stage-flash' }), sparks(14)
    ], [[0, 'p1'], [1600, 'p2'], [2400, 'p3'], [3300, 'p4']], msg, onClose);
  }
  /* 長大一個階段：舊的樣子發光 → 閃光變成新的樣子（比較大）→ 彩帶 */
  var STAGE_FED = { baby: 10, child: 20, teen: 30, adult: 40 };
  function growShow(lessonId, slot, special, from, to, msg, onClose) {
    var d = info(lessonId, slot);
    stage([
      picBox('stage-old' + sz(from), d.file + '-' + stFile(from), function () { return art(lessonId, slot, STAGE_FED[from]); }),
      picBox('stage-pet' + sz(to) + (special ? ' special' : ''), d.file + '-' + stFile(to), function () { return art(lessonId, slot, STAGE_FED[to]); }),
      h('div', { class: 'stage-flash' }), sparks(18, 'confetti')
    ], [[0, 'g1'], [1500, 'p3'], [2400, 'p4']], msg, onClose);
  }
  function card(student, lessonId, slot, onFed, kind) {
    var all = load(student), s = P.lessonState(all, lessonId), fed = s.fed[slot], d = info(lessonId, slot), st = P.stage(fed), sp = s.special[slot];
    var pic = h('div', { class: 'pet-pic ' + st + sz(st) + (sp ? ' special' : '') });
    var file = st === 'egg' ? 'egg-' + d.palKey + (fed >= 5 ? '-crack' : '') : d.file + '-' + stFile(st);
    petImg(pic, file, function () { return art(lessonId, slot, fed); });
    var name = st === 'egg' ? (sp ? '閃閃發光的蛋' : '神秘恐龍蛋') : (sp ? '閃亮' : '') + d.name + (st === 'adult' ? '' : '（' + STAGE_NAME[st] + '）');
    var left = P.nextAt(fed) - fed;
    var hint = st === 'egg' ? '再長 ' + left + ' 點就會孵出來' : st === 'baby' ? '再長 ' + left + ' 點就會離開蛋殼' :
      st === 'child' ? '再長 ' + left + ' 點變成少年' : st === 'teen' ? '再長 ' + left + ' 點就成熟了' : '成熟了！';
    var bar = h('div', { class: 'pet-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(P.GROWN), 'aria-valuenow': String(fed) },
      h('span', { style: 'width:' + (fed * 100 / P.GROWN) + '%' }));
    var btn = st === 'adult' ? h('span', { class: 'pet-done' }, '⭐ 成熟了') :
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
        var d = info(meta.id, slot), nm = (r.special ? '閃亮' : '') + d.name;
        var msg = r.kind === 'potion' ? '喝了營養劑，蛋閃閃發光！孵出來會是閃亮恐龍！' : !r.changed ? (r.stage === 'egg' ? '蛋動了一下！' : r.kind === 'gold' ? '黃金果實！超級好吃！' : '好好吃！') :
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
          H3A.tts.speak(msg);
        }
      }
    }
    draw();
    return box;
  }
  /* ===== 課程頁：這一課孵出來的恐龍在畫面角落走來走去、探頭（老師要求），點一下會跳起來說話 ===== */
  var SAY = ['我好餓，快去做關卡拿食物給我！', '我愛學習樂園！', '加油！我在旁邊陪你。', '你好厲害喔！',
    '再做一關，我想吃莓果！', '我想快快長大！', '讀書好好玩！', '你是我最好的朋友！',
    '答錯沒關係，再試一次就會了！', '寫字要慢慢寫，才會漂亮喔！', '吼～我是勇敢的恐龍！', '謝謝你照顧我！'];
  var SAY_BABY = ['我還小，要多吃一點！', '蛋殼好舒服喔！'];
  var SPOTS = ['walk-bl', 'peek-r', 'walk-br'];
  var lastSay = -1;
  function roam(student, lessonId) {
    var s = P.lessonState(load(student), lessonId), wrap = h('div', { class: 'dino-roam' }), n = 0;
    for (var i = 0; i < P.PER_LESSON; i++) {
      var st = P.stage(s.fed[i]);
      if (st === 'egg') continue; /* 還是蛋的不出來 */
      (function (slot, st, sp) {
        var d = info(lessonId, slot), nm = (sp ? '閃亮' : '') + d.name;
        var pic = h('span', { class: 'roam-pic' + (sp ? ' special' : '') });
        petImg(pic, d.file + '-' + stFile(st), function () { return art(lessonId, slot, s.fed[slot]); });
        var bubble = h('span', { class: 'roam-say', role: 'status' });
        var timer = null;
        var btn = h('button', { type: 'button', class: 'roam-dino ' + SPOTS[n % SPOTS.length] + ' st-' + st, 'aria-label': nm + '，點我說話',
          style: '--delay:' + (n * 2.3) + 's', onclick: function () {
            var list = SAY.concat(st === 'baby' ? SAY_BABY : []), k;
            do { k = Math.floor(Math.random() * list.length); } while (k === lastSay && list.length > 1);
            lastSay = k;
            bubble.textContent = list[k];
            btn.classList.remove('jump'); void btn.offsetWidth; btn.classList.add('jump', 'talk');
            clearTimeout(timer); timer = setTimeout(function () { btn.classList.remove('talk'); }, 3200);
            H3A.tts.speak(list[k]);
          } }, h('span', { class: 'roam-body' }, pic), bubble);
        wrap.appendChild(btn); n++;
      })(i, st, s.special[i]);
    }
    return n ? wrap : null;
  }

  function page(main, ctx) {
    var student = ctx.settings.mode === 'class' ? 'class' : (ctx.settings.student || 'guest');
    var lessons = (root.H3A_LESSONS || []).filter(function (l) { return l.open; });
    var total = lessons.length * P.PER_LESSON, grown = P.grownCount(load(student));
    main.appendChild(h('div', { class: 'pet-top' },
      h('p', {}, '做完關卡可以拿到那一課的食物，答對越多拿越多：簡單的關卡給葉子（+1），難的關卡給莓果（+3），錯題複習、訂正老師退回的句子給稀有的黃金果實（+5），全部答對給肉排（+2），還有機會掉營養劑，餵蛋會孵出閃亮恐龍！重複練習也能再拿到食物喔。'),
      h('p', {}, '長到 10 點蛋會孵出來，之後每 10 點長大一次：寶寶 → 幼年 → 少年，長到 ' + P.GROWN + ' 點就是成熟的恐龍。'),
      h('p', { class: 'pet-count' }, '🏅 已經養大 ' + grown + ' / ' + total + ' 隻恐龍')));
    var focus = ctx.params && ctx.params.l;
    lessons.forEach(function (m) { main.appendChild(section(student, m, m.id === focus)); });
    if (focus) { var el = document.getElementById('pets-' + focus); if (el && el.scrollIntoView) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 0); }
  }
  H3A.pages.pets = page;
  H3A.petsUi = { reward: reward, redoReward: redoReward, roam: roam, art: art, info: info, foodIcon: foodIcon, foodKind: foodKind, foodRow: foodRow, lessonThumbs: lessonThumbs, gotLine: gotLine, load: load };
})(this);
