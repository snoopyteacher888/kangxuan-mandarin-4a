/* 團隊競賽：全班模式才有；分隊、紅藍輪流、常錯題是難題、答錯換人拿一半分、暫停、結束給全班恐龍食物 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { start } = require('./server.js');
const PORT = 8196, BASE = `http://localhost:${PORT}/`;
let srv, browser;
test.before(async () => { srv = await start(PORT); browser = await chromium.launch(); });
test.after(async () => { await browser.close(); srv.close(); });

async function page() {
  const p = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
  await p.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ lang: 'zh-TW', name: 'M' }], cancel() {}, speak(u) { setTimeout(() => u.onend && u.onend(), 5); } } });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, writable: true, value: function (t) { this.text = t; } });
  });
  return p;
}
async function mode(p, settings, hash) {
  await p.goto(BASE + '#/'); await p.waitForTimeout(300);
  await p.evaluate(s => { H3A.session.saveSettings(s); }, settings);
  await p.goto(BASE + hash); await p.reload();
  await p.waitForSelector('.lc-card, .picker-card');
  if (await p.$('.picker-card[data-student="class"]')) await p.click('.picker-card[data-student="class"]');
}

test('team card only in class mode', async () => {
  const p = await page();
  await mode(p, { mode: 'student', student: 'bear', zhuyin: false }, '#/L01?s=bear');
  await p.waitForSelector('.lc-card');
  assert.equal(await p.$('[data-activity="team"]'), null);
  await mode(p, { mode: 'class', zhuyin: false }, '#/L01');
  await p.waitForSelector('[data-activity="team"]');
  assert.deepEqual(p.errors, []);
});

test('two teams play: hard question, half points on retry, pause, dino food at the end', async () => {
  const p = await page();
  await mode(p, { mode: 'class', zhuyin: false }, '#/L01');
  await p.waitForSelector('.lc-card');
  /* 全班 3 位學生都答錯同一題 → 這題一定會出，而且是難題 */
  const hardId = await p.evaluate(() => H3A.data.words('L01').then(w => w.vocab[0].id));
  const submits = () => srv.posts.filter(x => x.action === 'submit').length;
  ['bear', 'cat', 'dog'].forEach((s, i) => srv.posts.push({ action: 'submit', record: { id: 'x' + i, student: s, lesson: 'L01', items: [{ q: hardId, result: 'hint1' }] } }));
  const before = submits();
  const inv0 = await p.evaluate(() => { const s = H3A.pets.lessonState(H3A.petsUi.load('class'), 'L01'); return Object.values(s.inv).reduce((a, b) => a + b, 0); });

  await p.click('[data-activity="team"]');
  await p.waitForSelector('.team-setup');
  await p.click('.team-mode-pick');
  assert.ok(await p.$eval('.team-start', b => b.disabled));
  await p.click('.team-brush[data-team="red"]'); await p.click('.team-pick[data-student="bear"]');
  await p.click('.team-brush[data-team="blue"]'); await p.click('.team-pick[data-student="cat"]');
  assert.equal(await p.$eval('.team-pick[data-student="bear"]', b => b.dataset.team), 'red');
  assert.equal(await p.$eval('.team-pick[data-student="cat"]', b => b.dataset.team), 'blue');
  assert.ok(!(await p.$eval('.team-start', b => b.disabled)));
  await p.click('.team-start');
  await p.waitForSelector('.team-q');

  const seen = [];
  for (let i = 0; ; i++) {
    if (await p.$('.team-end')) break;
    await p.waitForSelector('.team-q');
    const qid = await p.$eval('.team-q', e => e.dataset.qid), kind = await p.$eval('.team-q', e => e.dataset.kind);
    seen.push({ qid, hard: !!(await p.$('.team-hard')) });
    assert.equal(await p.$eval('.team-turn', e => e.dataset.team), i % 2 ? 'blue' : 'red');
    /* 左右兩個畫面：輪到的亮、另一隊淡 */
    const on = i % 2 ? 'blue' : 'red', off = i % 2 ? 'red' : 'blue';
    assert.ok(await p.$(`.team-side.${on}.active .team-q`)); assert.ok(await p.$(`.team-side.${off}.idle .team-wait`));
    const right = () => kind === 'speak' ? p.click('.team-ok') : p.click('.team-opt[data-ok="1"]');
    const wrongAns = () => kind === 'speak' ? p.click('.team-no') : p.click('.team-opt:not([data-ok])');
    if (i === 1) {
      const hard = seen[1].hard;
      await wrongAns();
      await p.click('.team-retry');
      await right();
      assert.equal(await p.textContent('.score-blue'), hard ? '1' : '0.5');
    } else if (i === 2) {
      await p.click('.team-pause');
      const t0 = await p.textContent('.team-timer');
      await p.waitForTimeout(1500);
      assert.equal(await p.textContent('.team-timer'), t0);
      await p.click('.team-pause');
      await right();
    } else {
      await right();
      if (i === 0) assert.equal(await p.textContent('.score-red'), seen[0].hard ? '2' : '1');
    }
    await p.click('.team-next');
  }
  assert.equal(seen.length, 10);
  assert.equal(new Set(seen.map(x => x.qid)).size, 10);
  assert.ok(seen.find(x => x.qid === hardId).hard, '全班常錯的題是難題');
  await p.waitForSelector('.team-winner');
  assert.ok((await p.$$('.food-rain .rain-piece')).length > 10, 'food rain');
  assert.ok(await p.$('.team-board.done'));
  const inv1 = await p.evaluate(() => { const s = H3A.pets.lessonState(H3A.petsUi.load('class'), 'L01'); return Object.values(s.inv).reduce((a, b) => a + b, 0); });
  assert.ok(inv1 > inv0, '全班恐龍得到食物');
  assert.equal(submits(), before, '比賽不送成績');
  assert.deepEqual(p.errors, []);
});

test('leaving mid-game stops the countdown (no sounds on other pages)', async () => {
  const p = await page();
  await mode(p, { mode: 'class', zhuyin: false }, '#/L01/team');
  await p.waitForSelector('.team-setup');
  await p.click('.team-mode-pick');
  await p.click('.team-brush[data-team="red"]'); await p.click('.team-pick[data-student="bear"]');
  await p.click('.team-brush[data-team="blue"]'); await p.click('.team-pick[data-student="cat"]');
  await p.click('.team-start'); await p.waitForSelector('.team-q');
  await p.evaluate(() => { window.__wrong = 0; const w = H3A.sfx.wrong; H3A.sfx.wrong = function () { window.__wrong++; return w(); }; location.hash = '#/L01'; });
  await p.waitForSelector('.lc-card');
  await p.waitForTimeout(41000);
  assert.equal(await p.evaluate(() => window.__wrong), 0);
  assert.deepEqual(p.errors, []);
});

test('random split: only the chosen students are split into two teams', async () => {
  const p = await page();
  await mode(p, { mode: 'class', zhuyin: false }, '#/L01/team');
  await p.waitForSelector('.team-setup');
  await p.click('.team-mode-random');
  assert.ok(await p.$eval('.team-random', b => b.disabled), '還沒選人不能分組');
  await p.click('.team-pick[data-student="bear"]');
  assert.ok(await p.$eval('.team-random', b => b.disabled), '只選一人不能分組');
  await p.click('.team-pick[data-student="cat"]');
  assert.match(await p.textContent('.team-tip'), /選了 2 人/);
  assert.ok(await p.$eval('.team-start', b => b.disabled));
  await p.click('.team-random');
  const teams = await p.$$eval('.team-pick', x => x.map(b => b.dataset.team).sort());
  assert.deepEqual(teams, ['blue', 'red']);
  assert.ok(!(await p.$eval('.team-start', b => b.disabled)));
  /* 取消一個人：要重新分組 */
  await p.click('.team-pick[data-student="cat"]');
  assert.ok(await p.$eval('.team-start', b => b.disabled));
  assert.equal(await p.$('text=請假'), null);
  /* 換成指定分組：同一隊再點一次就取消 */
  await p.click('.team-back'); await p.click('.team-mode-pick');
  await p.click('.team-pick[data-student="bear"]');
  assert.equal(await p.$eval('.team-pick[data-student="bear"]', b => b.dataset.team), 'red');
  await p.click('.team-pick[data-student="bear"]');
  assert.equal(await p.$eval('.team-pick[data-student="bear"]', b => b.dataset.team), '');
  assert.deepEqual(p.errors, []);
});
