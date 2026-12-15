const test = require('node:test');
const assert = require('node:assert/strict');
const WS = require('../../assets/core/worksheet.js');
const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const load = n => { global.window = global; return require(`../../data/lesson${n}.words.js`); };

for (const n of ids) {
  test(`worksheet L${n}: every available section has items with q and a`, () => {
    const w = load(n);
    const keys = WS.available(w).map(s => s.key);
    assert.ok(keys.length >= 3);
    const secs = WS.build(w, keys, 1);
    assert.deepEqual(secs.map(s => s.key), keys);
    for (const s of secs) {
      assert.ok(s.items.length > 0, s.key);
      for (const it of s.items) {
        assert.equal(typeof it.q, 'string'); assert.ok(it.q.length > 0, s.key);
        assert.equal(typeof it.a, 'string'); assert.ok(it.a.length > 0, s.key);
      }
    }
    const zy = secs.find(s => s.key === 'zhuyin');
    assert.ok(zy.items.length <= 10);
    const half = Math.ceil(zy.items.length / 2);
    zy.items.forEach((it, i) => {
      assert.equal(it.kind, i < half ? 'char' : 'zy');
      assert.ok(!/＿/.test(it.q) && /（　+）/.test(it.q), it.q);
      const h = w.hanzi.find(x => (it.kind === 'char' ? x.zhuyin === it.parts[1] && x.char === it.a : x.char === it.parts[1] && x.zhuyin === it.a));
      assert.ok(h, it.q);
      /* 句子裡不能另外出現答案的國字 */
      assert.ok(!(it.parts[0] + it.parts[2]).includes(h.char), it.q);
      assert.equal(it.parts.join('').replace(h.zhuyin, h.char), h.sentence);
    });
    const sim = secs.find(s => s.key === 'similar');
    if (sim) for (const it of sim.items) assert.ok(it.q.includes(it.a) && /（.+／.+）/.test(it.q) && !/＿/.test(it.q), it.q);
    const fix = secs.find(s => s.key === 'fix');
    if (fix) for (const it of fix.items) { const [wr, ch] = it.a.split(' → '); assert.ok(it.q.startsWith('（　　）') && it.q.includes(wr)); assert.notEqual(wr, ch); }
    const voc = secs.find(s => s.key === 'vocab');
    if (voc) for (const it of voc.items) assert.ok(voc.bank.includes(it.a) && !it.q.includes(it.a) && it.q.includes('（　　　　）') && !/＿/.test(it.q));
  });
}
test('worksheet: same seed same sheet, other seed differs', () => {
  const w = load('05'); const k = WS.available(w).map(s => s.key);
  assert.deepEqual(WS.build(w, k, 3), WS.build(w, k, 3));
  assert.notDeepEqual(WS.build(w, k, 3), WS.build(w, k, 4));
});
test('worksheet: only chosen sections', () => {
  const w = load('05'); assert.deepEqual(WS.build(w, ['fix'], 1).map(s => s.key), ['fix']);
  assert.deepEqual(WS.build(w, [], 1), []);
});
test('worksheet: rhetoric is multiple choice with the answer among the options', () => {
  const w = load('03'); const sec = WS.build(w, ['rhetoric'], 2)[0];
  for (const it of sec.items) { assert.ok(it.q.startsWith('（　）')); assert.ok(it.opts.includes(it.a)); assert.ok(it.opts.length >= 2); }
});
test('worksheet: makeword asks zhuyin and one word (grades 2-3)', () => {
  const w = load('01'); const sec = WS.build(w, ['makeword'], 1)[0];
  assert.ok(sec.items.length > 0 && sec.items.length <= 8);
  for (const it of sec.items) {
    const c = it.head, h = w.hanzi.find(x => x.char === c);
    assert.equal(it.q, c + '：（　　　）　（　　　　）');
    assert.equal(it.a, c + '：' + h.zhuyin + '；' + h.words[0]);
  }
});
test('worksheet: makeword asks radical and one word (grade 4)', () => {
  const w = load('01'); const sec = WS.build(w, ['makeword'], 1, null, { makeword: 'radical' })[0];
  assert.equal(sec.title, '部首與造詞');
  for (const it of sec.items) {
    const h = w.hanzi.find(x => x.char === it.head);
    assert.equal(it.q, it.head + '：（　　）　（　　　　）');
    assert.equal(it.a, it.head + '：' + h.radical + '；' + h.words[0]);
  }
});
test('worksheet: reading only with an unlocked lesson; options shuffled, answer kept', () => {
  const w = load('03');
  assert.ok(!WS.available(w).some(s => s.key === 'reading'));
  const lesson = { quiz: [1, 2, 3].map(i => ({ prompt: '問題' + i, options: [{ text: '對' + i }, { text: '錯A' }, { text: '錯B' }, { text: '錯C' }], answer: 0 })) };
  assert.ok(WS.available(w, lesson).some(s => s.key === 'reading'));
  const sec = WS.build(w, ['reading'], 5, lesson)[0];
  assert.equal(sec.items.length, 3);
  for (const it of sec.items) { assert.match(it.a, /^[①②③④]對\d$/); assert.ok(it.opts.includes(it.a)); }
});

/* 分組學習單：中組五選一、低組三選一＋圖片＋題數較少；高組不變 */
test('worksheet levels: mid 5 choices, low 3 choices with images, high unchanged', () => {
  const n = ids[0], w = load(n), keys = WS.available(w).map(s => s.key);
  const hi = WS.build(w, keys, 3, null, { level: 'high', lessonId: 'L' + n });
  const mid = WS.build(w, keys, 3, null, { level: 'mid', lessonId: 'L' + n });
  const low = WS.build(w, keys, 3, null, { level: 'low', lessonId: 'L' + n });
  const v = s => s.find(x => x.key === 'vocab');
  assert.ok(v(hi).bank && v(hi).items.every(it => !it.choices && !it.img && !it.marks));
  assert.ok(!v(mid).bank && v(mid).items.every(it => it.choices.length === 5 && it.choices.some(c => c.slice(1) === it.a)));
  assert.ok(!v(low).bank && v(low).items.every(it => it.choices.length === 3 && it.choices.some(c => c.slice(1) === it.a)));
  assert.ok(v(low).items.length < v(hi).items.length);
  assert.ok(v(low).items.some(it => /^images\/L\d\d\//.test(it.img)));
  const fix = low.find(x => x.key === 'fix');
  if (fix) for (const it of fix.items) if (it.choices) assert.ok(!it.choices.some(c => c.slice(1) === it.a.split(' → ')[0]), 'wrong char not offered');
  const rh = mid.find(x => x.key === 'rhetoric');
  if (rh) assert.ok(rh.items.some(it => it.marks && it.marks.length));
});
test('worksheet: zymake (注音造詞) only with radical makeword', () => {
  const w = load('01');
  assert.ok(!WS.available(w).some(s => s.key === 'zymake'));
  assert.ok(WS.available(w, null, { makeword: 'radical' }).some(s => s.key === 'zymake'));
  const sec = WS.build(w, ['zymake'], 1, null, { makeword: 'radical' })[0];
  assert.equal(sec.title, '注音與造詞');
  assert.ok(sec.items.length > 0);
  for (const it of sec.items) {
    const h = w.hanzi.find(x => x.char === it.head);
    assert.equal(it.q, it.head + '：（　　　）　（　　　　）');
    assert.equal(it.a, it.head + '：' + h.zhuyin + '；' + h.words[0]);
  }
});
