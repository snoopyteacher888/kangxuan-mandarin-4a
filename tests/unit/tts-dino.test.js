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
/* 老師要求：恐龍改成男生的聲音 */
const V = (name, lang = 'zh-TW') => ({ name, lang });
function withVoices(voices) {
  const said = [];
  const synth = { getVoices: () => voices, cancel() {}, speak(u) { said.push(u); setImmediate(u.onend); } };
  return { said, tts: L.make(synth, function (t) { this.text = t; }) };
}
const BOY = { male: true, pitch: 1.1, lowPitch: 0.7, rate: 0.95 };
test('male: picks a Taiwanese male voice over the female default', async () => {
  const f = withVoices([V('Microsoft Hanhan'), V('Microsoft Kangkang', 'zh-CN'), V('Microsoft Zhiwei')]);
  await f.tts.speak('哈', null, BOY);
  assert.equal(f.said[0].voice.name, 'Microsoft Zhiwei');
  assert.equal(f.said[0].pitch, 1.1);
});
test('male: no male voice on this device, so the voice is pitched down', async () => {
  const f = withVoices([V('Google 國語（臺灣）'), V('Female voice'), V('Daniel male', 'en-GB')]);
  await f.tts.speak('哈', null, BOY);
  assert.equal(f.said[0].voice.name, 'Google 國語（臺灣）');
  assert.equal(f.said[0].pitch, 0.7);
});
test('male: lesson reading keeps the usual voice', async () => {
  const f = withVoices([V('Microsoft Hanhan'), V('Microsoft Zhiwei')]);
  await f.tts.speak('第一課');
  assert.equal(f.said[0].voice.name, 'Microsoft Hanhan');
});
