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
  /* 回傳 SVG 字串：蛋、小恐龍（坐在蛋殼裡）、大恐龍 */
  function art(lessonId, slot, fed) {
    var d = info(lessonId, slot), st = P.stage(fed), inner;
    if (st === 'egg') inner = egg(d.pal, fed, d.species);
    else if (st === 'baby') inner = '<g transform="translate(18 14) scale(.7)">' + dino(d.species, d.pal) + '</g>' +
      '<path d="M30 74 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l4 6 C92 86 80 94 60 94 C40 94 28 86 30 74Z" fill="' + d.pal.belly + '" ' + S + '/>';
    else inner = '<ellipse cx="60" cy="93" rx="44" ry="4" fill="#000" opacity=".08"/>' + dino(d.species, d.pal);
    return '<svg class="pet-svg" viewBox="0 0 120 100" aria-hidden="true">' + inner + '</svg>';
  }
  var FOOD = '<svg class="food-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 C4 10 10 4 20 4 C20 14 14 20 4 20Z" fill="#7cc576" stroke="#3d7a37" stroke-width="1.6"/><path d="M5 19 L15 9" stroke="#3d7a37" stroke-width="1.4" stroke-linecap="round"/></svg>';
  function foodIcon() { var s = h('span', { class: 'food' }); s.innerHTML = FOOD; return s; }

  function key(student) { return 'pets.' + (student || 'guest'); }
  function load(student) { return H3A.store.get(key(student), {}); }
  function save(student, all) { H3A.store.set(key(student), all); }

  /* 做完一關時呼叫（result.js）：回傳得到幾份糧食 */
  function reward(student, lessonId, activity, stars) {
    var r = P.award(load(student), lessonId, activity, stars, H3A.review.todayStr(new Date()));
    save(student, r.all);
    return r.got;
  }

  function lessonNo(id) { return parseInt(id.slice(1), 10); }
  function card(student, lessonId, slot, onFed) {
    var all = load(student), s = P.lessonState(all, lessonId), fed = s.fed[slot], d = info(lessonId, slot), st = P.stage(fed);
    var pic = h('div', { class: 'pet-pic ' + st });
    var file = st === 'egg' ? 'egg-' + d.palKey + (fed >= 2 ? '-crack' : '') : d.file + '-' + st;
    var img = h('img', { class: 'pet-svg pet-img', src: 'images/pets/' + file + '.png', alt: '', draggable: 'false' });
    img.onerror = function () { pic.innerHTML = art(lessonId, slot, fed); };
    pic.appendChild(img);
    var name = st === 'egg' ? '神秘恐龍蛋' : d.name;
    var hint = st === 'egg' ? '再吃 ' + (P.HATCH - fed) + ' 份就會孵出來' : st === 'baby' ? '再吃 ' + (P.GROWN - fed) + ' 份就長大了' : '長大了！';
    var bar = h('div', { class: 'pet-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(P.GROWN), 'aria-valuenow': String(fed) },
      h('span', { style: 'width:' + (fed * 100 / P.GROWN) + '%' }));
    var btn = st === 'adult' ? h('span', { class: 'pet-done' }, '⭐ 養大了') :
      h('button', { type: 'button', class: 'btn-primary pet-feed', disabled: s.food <= 0 ? 'disabled' : null, onclick: function () {
        var r = P.feed(load(student), lessonId, slot);
        if (!r.ok) return;
        save(student, r.all);
        onFed(slot, r);
      } }, foodIcon(), ' 餵牠');
    return h('div', { class: 'pet-card', 'data-slot': String(slot) }, pic,
      h('div', { class: 'pet-name' }, name), bar, h('div', { class: 'pet-hint' }, fed + ' / ' + P.GROWN + '　' + hint), btn);
  }
  function section(student, meta, focus) {
    var box = h('section', { class: 'pet-lesson' + (focus ? ' focus' : ''), id: 'pets-' + meta.id });
    function draw(slot, r) {
      H3A.ui.clear(box);
      var s = P.lessonState(load(student), meta.id);
      box.appendChild(h('h3', {}, '第 ' + lessonNo(meta.id) + ' 課 ' + meta.title,
        h('span', { class: 'food-count' + (s.food ? '' : ' none') }, foodIcon(), ' 糧食 ' + s.food + ' 份')));
      if (!s.food && s.fed.every(function (f) { return f === 0; })) box.appendChild(h('p', { class: 'pet-tip' }, '做完這一課的關卡，就能拿到糧食來孵蛋喔！'));
      var row = h('div', { class: 'pet-row' });
      for (var i = 0; i < P.PER_LESSON; i++) row.appendChild(card(student, meta.id, i, draw));
      box.appendChild(row);
      if (r) {
        var c = row.querySelector('[data-slot="' + slot + '"]');
        c.classList.add(r.changed ? 'grow' : 'munch');
        c.appendChild(h('span', { class: 'pet-heart', 'aria-hidden': 'true' }, '❤'));
        var d = info(meta.id, slot), msg = !r.changed ? (r.stage === 'egg' ? '蛋動了一下！' : '好好吃！') :
          r.stage === 'baby' ? '蛋孵出來了！是' + d.name + '！' : d.name + '長大了，你好棒！';
        var say = h('p', { class: 'pet-say' + (r.changed ? ' big' : ''), role: 'status' }, msg);
        box.insertBefore(say, row);
        if (r.changed) H3A.sfx.correct();
        H3A.tts.speak(msg);
      }
    }
    draw();
    return box;
  }
  function page(main, ctx) {
    var student = ctx.settings.mode === 'class' ? 'class' : (ctx.settings.student || 'guest');
    var lessons = (root.H3A_LESSONS || []).filter(function (l) { return l.open; });
    var total = lessons.length * P.PER_LESSON, grown = P.grownCount(load(student));
    main.appendChild(h('div', { class: 'pet-top' },
      h('p', {}, '做完關卡可以拿到那一課的糧食，答對越多拿越多。餵 ' + P.HATCH + ' 份蛋會孵出來，餵 ' + P.GROWN + ' 份恐龍就長大了！'),
      h('p', { class: 'pet-count' }, '🏅 已經養大 ' + grown + ' / ' + total + ' 隻恐龍')));
    var focus = ctx.params && ctx.params.l;
    lessons.forEach(function (m) { main.appendChild(section(student, m, m.id === focus)); });
    if (focus) { var el = document.getElementById('pets-' + focus); if (el && el.scrollIntoView) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 0); }
  }
  H3A.pages.pets = page;
  H3A.petsUi = { reward: reward, art: art, info: info, foodIcon: foodIcon, load: load };
})(this);
