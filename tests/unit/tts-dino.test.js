/* 恐龍說話的聲音（老師要求：電腦語音調可愛一點）：可以指定音調和速度，不指定就跟原本一樣 */
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../../assets/tts.js');
function fake() {
  const said = [];
  const synth = { getVoices: () => [{ lang: 'zh-TW', name: 'M' }], cancel() {}, speak(u) { said.push(u); setImmediate(u.onend); } };
  return { said, tts: L.make(synth, function (t) { this.text = t; }) };
}
test('dino lines use the given pitch and rate', async () => {
  const f = fake();
  await f.tts.speak('我愛學習樂園！', null, { pitch: 1.7, rate: 1 });
  assert.equal(f.said[0].pitch, 1.7);
  assert.equal(f.said[0].rate, 1);
});
test('everything else sounds as before', async () => {
  const f = fake();
  await f.tts.speak('第一課');
  assert.equal(f.said[0].pitch, undefined);
  assert.equal(f.said[0].rate, 0.9);
});
