const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const R = require('../../assets/core/readcheck.js');
const body = /H3A_PINYIN = "([^"]*)"/.exec(fs.readFileSync(path.join(__dirname, '../../data/pinyin.js'), 'utf8'))[1];
R.setTable(body);
const dir = path.join(__dirname, '../../data');
const lessons = fs.readdirSync(dir).filter(f => /^lesson\d+\.text\.js$/.test(f)).map(f => {
  const w = {}; new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(w);
  return Object.values(w.H3A_TEXT)[0];
});
const chars = s => Array.from(s.replace(/\n/g, ''));
const HAN = /[㐀-鿿]/;

test('讀音表涵蓋每一課課文的每一個字', () => {
  const miss = new Set();
  lessons.forEach(l => R.units(l).flat().map(x => x.text).join('').split('').forEach(c => { if (HAN.test(c) && !R.readings(c)) miss.add(c); }));
  assert.deepEqual([...miss], []);
});
test('每一課都分成至少 3 段，念完 3 顆果實', () => {
  lessons.forEach(l => assert.ok(R.units(l).length >= 3, l.id));
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(k => R.fruits(k, 5)), [0, 0, 1, 1, 2, 3]);
  assert.deepEqual([0, 1, 2, 3, 4].map(k => R.fruits(k, 4)), [0, 0, 1, 1, 3]);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(k => R.fruits(k, 7)), [0, 0, 1, 1, 1, 2, 3]);
  assert.deepEqual([3, 6, 9].map(k => R.fruits(k, 9)), [1, 2, 3]);
  assert.deepEqual([0, 1, 2, 3].map(k => R.fruits(k, 3)), [0, 1, 2, 3]);
});
test('照著課文念（語音辨識沒有標點）全對', () => {
  lessons.forEach(l => R.units(l).forEach(u => {
    const t = u.map(x => x.text).join(''); const r = R.check(chars(t), t.replace(/[^㐀-鿿\d]/g, ''));
    assert.equal(r.rate, 1, l.id + ' ' + t);
  }));
});
test('語音辨識聽成同音字也算對（每個字都換成同音的另一個字）', () => {
  const bySyl = {};
  body.split('|').forEach(g => { const [s, cs] = g.split(':'); bySyl[s] = cs; });
  lessons.forEach(l => R.units(l).forEach(u => {
    const t = u.map(x => x.text).join('');
    const heard = Array.from(t).map(c => { if (!HAN.test(c)) return ''; const s = Object.keys(bySyl).find(k => bySyl[k].includes(c)); return [...bySyl[s]].find(x => x !== c) || c; }).join('');
    assert.equal(R.check(chars(t), heard).rate, 1, l.id);
  }));
});
test('念別段、亂念不會過關', () => {
  lessons.forEach(l => { const us = R.units(l).map(u => u.map(x => x.text).join('')); for (let i = 1; i < us.length; i++) {
    const r = R.check(chars(us[i]), us[i - 1]);
    assert.ok(!r.pass, l.id + ' 段' + i + ' rate ' + r.rate.toFixed(2));
  } });
  assert.equal(R.check(chars('時間是什麼'), '').rate, 0);
});
test('漏念、念錯的字標出來；多念不扣分；ㄓㄗ、ㄣㄥ不分也算對', () => {
  let r = R.check(chars('等待的人說，時間是蝸牛'), '等待的人說時間是牛');
  assert.deepEqual(r.hit.map(x => x === null ? '_' : x ? 1 : 0).join(''), '11111_11101');
  assert.equal(R.check(chars('時間是蝸牛'), '嗯嗯時間是蝸牛啊').rate, 1);
  assert.equal(R.check(chars('時間是蝸牛'), '絲間四蝸牛').rate, 1);
  assert.equal(R.check(chars('風很冷'), '分很冷').rate, 1);
});
test('阿拉伯數字換成國字', () => {
  assert.deepEqual(['3', '10', '12', '20', '105', '2026', '1000'].map(R.numHan), ['三', '十', '十二', '二十', '一百零五', '二千零二十六', '一千']);
  assert.equal(R.check(chars('三隻小豬'), '3隻小豬').rate, 1);
  assert.equal(R.check(chars('一百零五顆'), '105顆').rate, 1);
  assert.equal(R.check(chars('兩千零二十六年'), '2026年').rate, 1);
});
