/* 每一個句型的「說說看」提示都要寫得出要用哪些詞（五、六年級曾經顯示 undefined） */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Q = require('../../assets/core/wordq.js');
const DATA = path.join(__dirname, '../../data');

test('每個句型的提示都完整', () => {
  for (const f of fs.readdirSync(DATA).filter(f => f.endsWith('.words.js'))) {
    for (const pt of require(path.join(DATA, f)).pattern || []) {
      const hint = Q.speakQuestion(pt.whole && pt.whole[0] || { id: 'x', q: '', model: 'x', examples: ['x'] }, { kind: 'pattern', key: pt.key }, pt.title).hints.h1.text;
      assert.match(hint, /「.+」/, f + ' ' + pt.title + ' → ' + hint);
      assert.doesNotMatch(hint, /undefined|null/, f + ' ' + pt.title);
    }
  }
});
