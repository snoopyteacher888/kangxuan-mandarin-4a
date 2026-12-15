/* 朗讀課文（老師要求）：學生念一段課文，網站自己判斷有沒有念對。
   語音辨識常把字聽成同音字（的／得、在／再、他／她），所以不比字、比讀音：
   每個字查讀音表（data/pinyin.js，不看聲調，破音字所有讀音都算），
   再把 ㄓㄔㄕ／ㄗㄘㄙ、ㄣ／ㄥ 當成一樣（小朋友常常分不清，語音辨識也會聽成另一個）。
   比對用最長共同子序列：念錯、漏念的字不算，多念的不扣分。 */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else { root.H3A = root.H3A || {}; root.H3A.readcheck = m; }
})(this, function () {
  var PASS = 0.8;
  var table = null;
  var HAN = /[㐀-鿿豈-﫿]/;
  function fold(s) { return s.replace(/^([zcs])h/, '$1').replace(/ng$/, 'n'); }
  /* body：「a:阿啊|ai:愛哀…」 */
  function setTable(body) {
    table = {};
    String(body || '').split('|').forEach(function (g) {
      var i = g.indexOf(':'); if (i < 0) return;
      var syl = fold(g.slice(0, i)), cs = g.slice(i + 1);
      for (var k = 0; k < cs.length; k++) {
        var c = cs.charAt(k), list = table[c] || (table[c] = []);
        if (list.indexOf(syl) < 0) list.push(syl);
      }
    });
  }
  function readings(c) { return (table && table[c]) || null; }
  function ready() { return !!table; }
  /* 語音辨識常把數字寫成阿拉伯數字：換回國字（念出來的樣子） */
  var D = '零一二三四五六七八九';
  function numHan(n) {
    n = String(n).replace(/^0+(?=\d)/, '');
    if (n.length > 4) return n.split('').map(function (d) { return D.charAt(+d); }).join('');
    var v = +n; if (v === 0) return '零';
    var u = ['千', '百', '十', ''], out = '', zero = false, s = ('0000' + v).slice(-4);
    for (var i = 0; i < 4; i++) {
      var d = +s.charAt(i);
      if (!d) { if (out) zero = true; continue; }
      if (zero) { out += '零'; zero = false; }
      out += (d === 1 && i === 2 && !out ? '' : D.charAt(d)) + u[i];
    }
    return out;
  }
  function heardChars(heard) {
    return String(heard || '').replace(/\d+/g, numHan).split('').filter(function (c) { return HAN.test(c); });
  }
  /* 「二」常念成「兩」（兩千、兩個） */
  var ALIKE = { '二': '兩', '兩': '二' };
  function same(a, b) {
    if (a === b || ALIKE[a] === b) return true;
    var x = readings(a), y = readings(b);
    if (!x || !y) return false;
    for (var i = 0; i < x.length; i++) if (y.indexOf(x[i]) >= 0) return true;
    return false;
  }
  /* expected：課文字串陣列（一個元素一個字，可以夾標點，標點不算）
     回傳 { hit: [每個字 true/false/null(標點)], right, total, rate, last }，last 是念到的最後一個字 */
  function check(expected, heard) {
    var exp = [], at = [];
    expected.forEach(function (c, i) { if (HAN.test(c.charAt(0))) { exp.push(c.charAt(0)); at.push(i); } });
    var hc = heardChars(heard), n = exp.length, m = hc.length;
    /* 最長共同子序列 */
    var dp = [], i, j;
    for (i = 0; i <= n; i++) { dp.push(new Uint16Array(m + 1)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--)
      dp[i][j] = same(exp[i], hc[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    var hit = expected.map(function (c) { return HAN.test(c.charAt(0)) ? false : null; }), last = -1;
    i = 0; j = 0;
    while (i < n && j < m) {
      if (same(exp[i], hc[j]) && dp[i][j] === dp[i + 1][j + 1] + 1) { hit[at[i]] = true; last = at[i]; i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
      else j++;
    }
    var right = dp[0][0];
    return { hit: hit, right: right, total: n, rate: n ? right / n : 0, last: last, pass: n > 0 && right / n >= PASS };
  }
  /* 一課分成要念的段落（每段是 [{ text, say }]）：自然段，課名、標題併進那一段；
     不到 3 段就把最長的段落從句子中間切開 */
  function units(lesson) {
    var out = [];
    (lesson.paragraphs || []).forEach(function (p) {
      var ss = (p.sentences || []).map(function (s) { return { text: s.text, say: s.say }; });
      if (p.heading) ss.unshift({ text: p.heading });
      if (ss.length) out.push(ss);
    });
    if (lesson.title && out.length) out[0].unshift({ text: lesson.title, title: true });
    for (var guard = 0; out.length < 3 && guard < 5; guard++) {
      var big = -1, len = 0;
      out.forEach(function (u, k) { var l = u.map(function (x) { return x.text; }).join('').length; if (u.length > 1 && l > len) { len = l; big = k; } });
      if (big < 0) break;
      var u = out[big], half = Math.ceil(u.length / 2);
      out.splice(big, 1, u.slice(0, half), u.slice(half));
    }
    return out;
  }
  /* 念完幾段拿到幾顆果實：每 ⌈n÷3⌉ 段（迷你果實）換 1 顆，整課念完一定是 3 顆（規則同 core/pets.js） */
  function fruits(done, n) { var per = Math.max(1, Math.ceil(n / 3)); return !n ? 0 : done >= n ? 3 : Math.min(2, Math.floor(done / per)); }
  return { setTable: setTable, ready: ready, readings: readings, check: check, units: units, fruits: fruits, numHan: numHan, PASS: PASS };
});
