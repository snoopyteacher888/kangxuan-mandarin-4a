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
/* 老師在試聽頁選的聲音：指定語音名稱 */
const V = (name, lang = 'zh-TW') => ({ name, lang });
function withVoices(voices) {
  const said = [];
  const synth = { getVoices: () => voices, cancel() {}, speak(u) { said.push(u); setImmediate(u.onend); } };
  return { said, tts: L.make(synth, function (t) { this.text = t; }) };
}
test('a chosen voice name is used', async () => {
  const f = withVoices([V('Microsoft Hanhan'), V('Microsoft Yunxia', 'zh-CN')]);
  await f.tts.speak('哈', null, { voice: 'Microsoft Yunxia', pitch: 1.2, rate: 1 });
  assert.equal(f.said[0].voice.name, 'Microsoft Yunxia');
  assert.equal(f.said[0].lang, 'zh-CN');
  assert.equal(f.said[0].pitch, 1.2);
});
test('a chosen voice that this device does not have falls back to the usual one', async () => {
  const f = withVoices([V('Microsoft Hanhan')]);
  await f.tts.speak('哈', null, { voice: 'Microsoft Yunxia', pitch: 1.6 });
  assert.equal(f.said[0].voice.name, 'Microsoft Hanhan');
});
