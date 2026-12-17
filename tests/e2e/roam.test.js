/* 孵出來的恐龍一直在畫面上，整個畫面上下左右走；首頁也看得到（老師要求） */
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { start } = require('./server.js');
const PORT = 8193, BASE = `http://localhost:${PORT}/`;
let srv, browser;
test.before(async () => { srv = await start(PORT); browser = await chromium.launch(); });
test.after(async () => { await browser.close(); srv.close(); });

test('hatched dinos roam the whole screen on lesson and home pages', async () => {
  const p = await (await browser.newContext({ viewport: { width: 1000, height: 700 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '#/'); await p.waitForTimeout(300);
  await p.evaluate(() => {
    H3A.session.saveSettings({ mode: 'student', student: 'bear', zhuyin: false });
    var all = H3A.petsUi.load('bear'), s = H3A.pets.lessonState(all, 'L01'); s.fed = [40, 12, 0]; all.L01 = s;
    var t = H3A.pets.lessonState(all, 'L02'); t.fed = [20, 0, 0]; all.L02 = t;
    H3A.petsUi.save('bear', all);
  });
  await p.goto(BASE + '#/L01'); await p.reload(); await p.waitForSelector('.lc-card');
  await p.waitForSelector('.roam-dino');
  assert.equal(await p.$$eval('.roam-dino', x => x.length), 2, '這一課孵出來 2 隻，蛋不出來');
  const pos = () => p.$$eval('.roam-dino', x => x.map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }));
  const p0 = await pos();
  await p.waitForTimeout(4500);
  const p1 = await pos();
  assert.notDeepEqual(p0, p1, '恐龍有在走');
  for (const [x, y] of p0.concat(p1)) { assert.ok(x >= -2 && x < 1000 && y >= 0 && y < 700, '在畫面裡 ' + x + ',' + y); }
  /* 點一下：停下來說話 */
  await p.click('.roam-dino', { force: true });
  assert.ok((await p.textContent('.roam-dino.talk .roam-say')).length > 0);
  /* 首頁：每一課孵出來的都在 */
  await p.goto(BASE + '#/'); await p.waitForSelector('.roam-dino');
  assert.equal(await p.$$eval('.roam-dino', x => x.length), 3);
  assert.deepEqual(errs, []);
});
