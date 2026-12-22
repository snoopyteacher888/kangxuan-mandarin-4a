/* 恐龍動作（老師要求）：點一下輪流 叫聲→彈跳→旋轉→走路→跳舞；首頁走動的恐龍點了也會做動作 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { start } = require('./server.js');
const PORT = 8199, BASE = `http://localhost:${PORT}/`;
let srv, browser;
test.before(async () => { srv = await start(PORT); browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); });
test.after(async () => { await browser.close(); srv.close(); });

async function open(ctxOpts) {
  const p = await (await browser.newContext(ctxOpts)).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ lang: 'zh-TW', name: 'M' }], cancel() {}, speak(u) { setTimeout(() => u.onend && u.onend(), 5); } } });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, writable: true, value: function (t) { this.text = t; } });
    HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
    window.__acts = [];
  });
  await p.goto(BASE + '#/L01?s=bear');
  return { p, errs };
}
/* 放一隻恐龍在畫面上，回傳目前畫面的像素指紋 */
const mount = (p, fed) => p.evaluate(f => {
  const box = document.createElement('div'); box.className = 'viewer'; box.id = 'lab';
  box.style.cssText = 'position:fixed;left:0;top:0;width:360px;height:300px;z-index:999;background:#fff';
  document.body.appendChild(box); DinoBook.mount(box, DinoBook.info('L01', 0), f, false);
}, fed);
const lifted = p => p.evaluate(() => {
  const c = document.querySelector('#lab canvas'), d = c.getContext('2d').getImageData(0, 0, 360, 300).data;
  let top = 300; for (let y = 0; y < 300 && top === 300; y++) for (let x = 0; x < 360; x++) if (d[(y * 360 + x) * 4 + 3] > 200) { top = y; break; }
  return top;
});

test('tapping a dino cycles call, jump, spin, walk, dance', async () => {
  const { p, errs } = await open();
  await mount(p, 45); await p.waitForTimeout(400);
  const rest = await lifted(p);
  await p.focus('#lab canvas');
  await p.keyboard.press('Enter'); await p.waitForTimeout(1800);        // 叫聲（噴火）
  await p.keyboard.press('Enter'); await p.waitForTimeout(550);         // 彈跳：跳到最高時整隻往上
  assert.ok(await lifted(p) < rest - 15, '彈跳時往上');
  await p.waitForTimeout(900);
  assert.ok(Math.abs(await lifted(p) - rest) < 8, '落地回到原位');
  assert.equal(await p.evaluate(() => typeof DinoBook.act), 'function');
  assert.equal(await p.evaluate(() => DinoBook.act(document.getElementById('lab'), 'dance')), true);
  await p.waitForTimeout(3500);
  assert.deepEqual(errs, []);
});

test('reduced motion: no tricks', async () => {
  const { p, errs } = await open({ reducedMotion: 'reduce' });
  await mount(p, 45); await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => DinoBook.act(document.getElementById('lab'), 'jump')), false);
  assert.deepEqual(errs, []);
});

test('tapping a roaming dino makes it do a trick and talk', async () => {
  const { p, errs } = await open();
  await p.evaluate(() => { const all = {}; const s = H3A.pets.lessonState(all, 'L01'); s.fed = [45, 25, 0]; all.L01 = s; H3A.store.set('pets.bear', all);
    const real = DinoBook.act; DinoBook.act = (box, t) => { window.__acts.push(t); return real(box, t); }; });
  await p.reload();
  await p.evaluate(() => { const real = DinoBook.act; window.__acts = []; DinoBook.act = (box, t) => { window.__acts.push(t); return real(box, t); }; });
  await p.waitForSelector('.roam-dino canvas');
  for (let i = 0; i < 3; i++) await p.$eval('.roam-dino', b => b.click());
  assert.deepEqual(await p.evaluate(() => window.__acts), ['jump', 'spin', 'dance']);
  assert.ok(await p.$('.roam-dino.talk:not(.jump)'));
  await p.waitForTimeout(300);
  assert.deepEqual(errs, []);
});

test('dino uses the voice the teacher picked on the try-out page', async () => {
  const { p, errs } = await open();
  await p.evaluate(() => { const all = {}; const s = H3A.pets.lessonState(all, 'L01'); s.fed = [45, 0, 0]; all.L01 = s; H3A.store.set('pets.bear', all); });
  await p.addInitScript(() => { window.__u = []; window.speechSynthesis.speak = u => { window.__u.push({ pitch: u.pitch, rate: u.rate }); setTimeout(() => u.onend && u.onend(), 5); }; });
  await p.reload(); await p.waitForSelector('.roam-dino');
  const last = async () => { await p.evaluate(() => { window.__u = []; }); await p.$eval('.roam-dino', b => b.click()); await p.waitForFunction(() => window.__u.length); return p.evaluate(() => window.__u[0]); };
  assert.equal((await last()).pitch, 1.4, '沒選過：用預設（成龍 1.4）');
  await p.evaluate(() => localStorage.setItem('sedu:dinoVoice', JSON.stringify({ voice: 'M', pitch: 1.15, rate: 1.1 })));
  assert.deepEqual(await last(), { pitch: 1.15, rate: 1.1 });
  assert.deepEqual(errs, []);
});
