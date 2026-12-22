/* 跨年級競賽的一邊（#/vs）：回報課次、混合好幾課出題、答題回報分數、結束給全班恐龍食物 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { start } = require('./server.js');
const PORT = 8198, BASE = `http://localhost:${PORT}/`;
let srv, browser;
test.before(async () => { srv = await start(PORT); browser = await chromium.launch(); });
test.after(async () => { await browser.close(); srv.close(); });

test('versus side: build from two lessons, answer, report score, reward class dinos', async () => {
  const p = await (await browser.newContext()).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ lang: 'zh-TW', name: 'M' }], cancel() {}, speak(u) { setTimeout(() => u.onend && u.onend(), 5); } } });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, writable: true, value: function (t) { this.text = t; } });
    window.__got = [];
    window.addEventListener('message', e => { if (e.data && e.data.vs) window.__got.push(e.data); });
  });
  await p.goto(BASE + '#/vs');
  /* 不用選身分，也沒有上方列 */
  await p.waitForFunction(() => window.__got.some(m => m.vs === 'hello'));
  assert.equal(await p.$('.picker-card'), null);
  assert.equal(await p.$('.topbar'), null);
  const hello = await p.evaluate(() => window.__got.find(m => m.vs === 'hello'));
  assert.ok(hello.lessons.length >= 2 && hello.lessons[0].id === 'L01' && /第 1 課/.test(hello.lessons[0].name));
  const post = m => p.evaluate(x => window.postMessage(x, location.origin), m);
  const got = type => p.waitForFunction(t => window.__got.filter(m => m.vs === t).length, type);
  await post({ vs: 'build', lessons: ['L01', 'L02'], count: 5 });
  await got('ready');
  assert.equal(await p.evaluate(() => window.__got.find(m => m.vs === 'ready').count), 5);
  const lessons = new Set();
  for (let i = 0; i < 5; i++) {
    /* 兩邊 2 分題要一樣多：總控給上限 0，這一邊就全部 1 分 */
    await post({ vs: 'ask', i, team: 'blue', name: '四年級', hardMax: 0 });
    await p.waitForSelector('.vs-stage .team-q');
    assert.equal(await p.$('.vs-stage .team-next'), null);
    const kind = await p.$eval('.team-q', e => e.dataset.kind);
    await p.click(kind === 'speak' ? '.team-ok' : '.team-opt[data-ok="1"]');
    await p.click('.team-next');
    await p.waitForFunction(n => window.__got.filter(m => m.vs === 'turnDone').length === n, i + 1);
  }
  const scores = await p.evaluate(() => window.__got.filter(m => m.vs === 'score').map(m => m.points));
  assert.equal(scores.length, 5);
  assert.deepEqual(scores, [1, 1, 1, 1, 1]);
  /* ready 回報這一邊有幾題難題（L01、L02 有說說看，所以至少能挑到 0 或 1 題以上） */
  assert.equal(typeof await p.evaluate(() => window.__got.find(m => m.vs === 'ready').hard), 'number');
  const inv = () => p.evaluate(() => Object.values(H3A.petsUi.load('class')).reduce((a, s) => a + Object.values(s.inv || {}).reduce((x, y) => x + y, 0), 0));
  const before = await inv();
  await post({ vs: 'end', score: 6, win: true });
  await got('rewarded');
  assert.ok(await inv() > before);
  assert.equal(await p.evaluate(() => window.__got.find(m => m.vs === 'rewarded').got.gold), 1);
  /* 比賽不送成績 */
  assert.equal(srv.posts.filter(x => x.action === 'submit').length, 0);
  assert.deepEqual(errs, []);
});

test('versus side ignores messages from another origin and unopened lessons', async () => {
  const p = await (await browser.newContext()).newPage();
  await p.addInitScript(() => { window.__got = []; window.addEventListener('message', e => { if (e.data && e.data.vs) window.__got.push(e.data); }); });
  await p.goto(BASE + '#/vs');
  await p.waitForFunction(() => window.__got.some(m => m.vs === 'hello'));
  await p.evaluate(() => window.dispatchEvent(new MessageEvent('message', { data: { vs: 'build', lessons: ['L01'], count: 5 }, origin: 'https://evil.example', source: window })));
  await p.waitForTimeout(1500);
  assert.equal(await p.evaluate(() => window.__got.filter(m => m.vs === 'ready').length), 0);
  await p.evaluate(() => window.postMessage({ vs: 'build', lessons: ['L99'], count: 5 }, location.origin));
  await p.waitForFunction(() => window.__got.some(m => m.vs === 'ready'));
  assert.equal(await p.evaluate(() => window.__got.find(m => m.vs === 'ready').count), 0);
});
