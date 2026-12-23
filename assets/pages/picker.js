/* 選擇學生（動物頭像）；ctx.allowClass：多一張「全班」 */
(function (root) {
  var H3A = root.H3A; var h = H3A.ui.h;
  H3A.pages.picker = function (main, ctx) {
    var roster = H3A.session.roster();
    main.appendChild(H3A.ui.sayable(h('h2', {}, '你是誰？請點你的頭像'), '你是誰？請點你的頭像'));
    var grid = h('div', { class: 'picker-grid' });
    roster.forEach(function (r) {
      grid.appendChild(h('button', { type: 'button', class: 'picker-card', 'data-student': r.id, onclick: function () { ctx.onPick(r.id); } },
        h('span', { class: 'picker-emoji' }, r.emoji), h('span', {}, r.name)));
    });
    if (!roster.length) main.appendChild(h('p', { class: 'notice' }, '還沒有學生名冊，請老師到後台新增。現在先用「全班」。'));
    if (!roster.length) grid.appendChild(h('button', { type: 'button', class: 'picker-card', 'data-student': 'class', onclick: function () {
      H3A.session.saveSettings({ mode: 'class' }); ctx.onPick(null);
    } }, h('span', { class: 'picker-emoji' }, '👨‍👩‍👧‍👦'), h('span', {}, '全班')));
    /* 全班不用密碼（老師要求：只留老師後台要密碼） */
    if (ctx.allowClass && roster.length) grid.insertBefore(h('button', { type: 'button', class: 'picker-card', 'data-student': 'class', onclick: function () { ctx.onPick('class'); } },
      h('span', { class: 'picker-emoji' }, '👨‍👩‍👧‍👦'), h('span', {}, '全班')), grid.firstChild);
    /* 訪客：不用密碼，紀錄一樣送到後台，學生欄寫「訪客」（給專業老師測試、分享說明用） */
    grid.appendChild(h('button', { type: 'button', class: 'picker-card guest', 'data-student': 'guest', onclick: function () {
      H3A.session.saveSettings({ mode: 'student' }); ctx.onPick('guest');
    } }, h('span', { class: 'picker-emoji' }, '👤'), h('span', {}, '訪客')));
    main.appendChild(grid);
  };
})(this);
