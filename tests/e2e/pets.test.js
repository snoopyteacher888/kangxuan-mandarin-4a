/* 恐龍存到後台：學生在家養的恐龍，全班模式點頭像看得到（老師要求） */
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { start } = require('./server.js');
const PORT = 8191, BASE = `http://localhost:${PORT}/`;
let srv, browser;
test.before(async () => { srv = await start(PORT); browser = await chromium.launch(); });
test.after(async () => { await browser.close(); srv.close(); });

test('student dinos sync; class mode shows a classmate\'s dinos', async () => {
  /* 學生在家：餵恐龍（直接放資料再存一次），會送到後台 */
  const a = await (await browser.newContext()).newPage();
  const errs = []; a.on('pageerror', e => errs.push(e.message));
  await a.goto(BASE + '#/'); await a.waitForTimeout(300);
  await a.evaluate(() => { H3A.session.saveSettings({ mode: 'student', student: 'bear', zhuyin: false }); });
  await a.goto(BASE + '#/L01?s=bear'); await a.reload(); await a.waitForSelector('.lc-card');
  await a.evaluate(() => { H3A.petsUi.reward('bear', 'L01', 'vocab', 3, 1); const r = H3A.pets.feed(H3A.petsUi.load('bear'), 'L01', 0, 'leaf'); H3A.petsUi.save('bear', r.all); });
  await a.waitForTimeout(2200);
  /* 另一台裝置（學校）：全班模式看到小熊的恐龍 */
  const b = await (await browser.newContext()).newPage();
  b.on('pageerror', e => errs.push(e.message));
  await b.goto(BASE + '#/'); await b.waitForTimeout(300);
  await b.evaluate(() => { H3A.session.saveSettings({ mode: 'class', zhuyin: false }); });
  await b.goto(BASE + '#/pets'); await b.reload();
  if (await b.$('.picker-card[data-student="class"]').catch(() => null)) await b.click('.picker-card[data-student="class"]');
  await b.waitForSelector('.friend-card[data-student="bear"]');
  assert.deepEqual(await b.$$eval('.friend-card', x => x.map(c => c.dataset.student)), ['bear', 'cat']);
  await b.click('.friend-card[data-student="bear"]');
  await b.waitForSelector('.friend-view .pet-card');
  assert.match(await b.textContent('.friend-view h2'), /小熊 養的恐龍/);
  assert.equal(await b.$$eval('.friend-view .pet-lesson', x => x.length), 1);
  await b.click('.friend-close');
  assert.equal(await b.$('.friend-view'), null);
  /* 小熊換一台新裝置：自動拿回後台的恐龍 */
  const c = await (await browser.newContext()).newPage();
  await c.goto(BASE + '#/'); await c.waitForTimeout(300);
  await c.evaluate(() => { H3A.session.saveSettings({ mode: 'student', student: 'bear', zhuyin: false }); });
  await c.goto(BASE + '#/pets'); await c.reload();
  await c.waitForFunction(() => JSON.stringify(H3A.petsUi.load('bear')).length > 2);
  assert.deepEqual(errs, []);
});
