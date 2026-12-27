const test = require('node:test');
const assert = require('node:assert/strict');
const { mark, strip, RULES } = require('../../assets/core/zhuyin.js');
const V = n => String.fromCodePoint(0xE01E0 + n);

test('部分 picks the 2nd reading of 分', () => { assert.equal(mark('鉛筆最重要的部分'), '鉛筆最重要的部分' + V(1)); });
test('分 elsewhere keeps default', () => { assert.equal(mark('五分鐘'), '五分鐘'); });
test('意思 uses neutral tone (3rd reading)', () => { assert.equal(mark('意思'), '意思' + V(2)); });
test('both characters of 處處', () => { assert.equal(mark('處處'), '處' + V(1) + '處' + V(1)); });
test('媽媽 only the second', () => { assert.equal(mark('媽媽用刀子'), '媽媽' + V(1) + '用刀子' + V(1)); });
test('因為 and 以為 differ', () => { assert.equal(mark('因為以為'), '因為' + V(1) + '以為'); });
test('idempotent', () => { const once = mark('部分和木頭'); assert.equal(mark(once), once); });
test('strip removes selectors', () => { assert.equal(strip(mark('木頭的意思')), '木頭的意思'); });
test('cloze blank before 分', () => { assert.equal(mark('好幾個＿分。'), '好幾個' + V(1) + '＿分' + V(1) + '。'); });
test('every rule names characters inside its phrase', () => {
  for (const [phrase, picks] of RULES) for (const i of Object.keys(picks)) assert.ok(+i < [...phrase].length, phrase);
});
test('batch B polyphones', () => {
  assert.equal(mark('長出翅膀'), '長' + V(1) + '出翅膀');
  assert.equal(mark('早點睡覺'), '早點睡覺' + V(1));
  assert.equal(mark('睡午覺'), '睡午覺' + V(1));
  assert.equal(mark('好奇'), '好' + V(1) + '奇');
  assert.equal(mark('好處'), '好處' + V(1));
  assert.equal(mark('幾個空格'), '幾個' + V(1) + '空' + V(1) + '格');
  assert.equal(mark('聽到音樂'), '聽到音樂' + V(1));
  assert.equal(mark('老師教的'), '老師教' + V(1) + '的');
  assert.equal(mark('用得對'), '用得' + V(1) + '對');
  assert.equal(mark('吹得斷裂'), '吹得' + V(1) + '斷裂');
  assert.equal(mark('笑得甜甜的'), '笑得' + V(1) + '甜甜的');
});
test('吵得 理得 use neutral 得', () => {
  assert.equal(mark('吵得像'), '吵得' + V(1) + '像');
  assert.equal(mark('整理得乾乾淨淨'), '整理得' + V(1) + '乾乾淨淨');
});
test('rhetoric level readings', () => {
  assert.equal(mark('短得像小手指'), '短得' + V(1) + '像小手指');
  assert.equal(mark('小明跑得快快的'), '小明跑得' + V(1) + '快快的');
  assert.equal(mark('睡得很好'), '睡得' + V(1) + '很好');
  assert.equal(mark('小草長在公園'), '小草長' + V(1) + '在公園');
  assert.equal(mark('嘩啦嘩啦'), '嘩' + V(1) + '啦嘩' + V(1) + '啦');
});
test('一 before a 4th-tone character is marked 2nd tone (ㄧˊ)', () => {
  assert.equal(mark('一樣'), '一' + V(1) + '樣');
  assert.equal(mark('一道道'), '一' + V(1) + '道道');
  assert.equal(mark('十一樣'), '十一樣');
});
test('reduplicated family words: second character light tone', () => {
  ['弟弟', '妹妹', '姊姊', '哥哥', '奶奶', '爺爺', '寶寶', '娃娃', '謝謝', '叔叔', '姑姑', '舅舅', '嬸嬸'].forEach(w => assert.equal(mark(w), w + V(1), w));
});
test('一 before 1st/2nd/3rd tone is marked 4th tone (ㄧˋ)', () => {
  assert.equal(mark('一天'), '一' + V(2) + '天');
  assert.equal(mark('一直'), '一' + V(2) + '直');
  assert.equal(mark('一起'), '一' + V(2) + '起');
  assert.equal(mark('第一天'), '第一天');
  assert.equal(mark('統一'), '統一');
});
test('一個: 個 is light tone, 一 is 2nd tone', () => {
  assert.equal(mark('一個'), '一' + V(1) + '個' + V(1));
  assert.equal(mark('第一個'), '第一個' + V(1));
});
test('和 as "and" shows ㄏㄢˋ, but not inside 和平、柔和', () => {
  assert.equal(mark('紅色和黃色'), '紅色和' + V(1) + '黃色');
  assert.equal(mark('和平'), '和平');
  assert.equal(mark('很柔和'), '很柔和');
  /* 「和好朋友、和好多人」的和是「跟」，不是「和好」 */
  for (const t of ['和好朋友玩', '和好友', '和好多人', '和好幾個同學']) assert.equal(mark(t).codePointAt(1), 0xE01E1, t);
  for (const t of ['又和好了', '和好如初']) assert.equal(mark(t).indexOf('和' + String.fromCodePoint(0xE01E1)), -1, t);
});
test('樣子 and 說得 use light tone', () => {
  assert.equal(mark('樣子'), '樣子' + V(1));
  assert.equal(mark('說得更清楚'), '說得' + V(1) + '更清楚');
});
test('得 is light tone by default, even when the next character is in another text node', () => {
  assert.equal(mark('西瓜圓得'), '西瓜圓得' + V(1));
  assert.equal(mark('記得要說'), '記得' + V(1) + '要說');
  assert.equal(mark('比賽得了第一名'), '比賽得了第一名');
  assert.equal(mark('得到'), '得到');
  assert.equal(mark('值得'), '值得' + V(1)); // 教育部：值得 ㄓˊ ˙ㄉㄜ
  assert.equal(mark('獲得'), '獲得');
});
test('彷彿 reads ㄈㄤˇ ㄈㄨˊ', () => { assert.equal(mark('彷彿'), '彷' + V(1) + '彿'); });
test('隨機應變的應念ㄧㄥˋ，到處、重複、背包、發人深省也標對', () => {
  assert.equal(mark('隨機應變'), '隨機應' + V(1) + '變');
  assert.equal(mark('應該'), '應該');
  assert.equal(mark('到處去'), '到處' + V(1) + '去');
  assert.equal(mark('重複'), '重' + V(1) + '複');
  assert.equal(mark('背著小背包'), '背' + V(1) + '著小背' + V(1) + '包');
  assert.equal(mark('發人深省'), '發人深省' + V(1));
});
test('另眼相看的相念ㄒㄧㄤ', () => { assert.equal(mark('另眼相看'), '另眼相' + V(1) + '看'); });

test('全面檢查後補的讀音：輕聲、破音字、「不」「相」', () => {
  assert.equal(mark('我不要'), '我不' + V(1) + '要');
  assert.equal(mark('不好'), '不好');
  assert.equal(mark('睡不著'), '睡不著' + V(3));
  assert.equal(mark('帽子'), '帽子' + V(1));
  assert.equal(mark('跌倒'), '跌倒' + V(1));
  assert.equal(mark('互相幫忙'), '互相' + V(1) + '幫忙');
  assert.equal(mark('照相'), '照相');
  assert.equal(mark('看一看'), '看一看');
  assert.equal(mark('一層一層'), '一' + V(2) + '層一' + V(2) + '層');
});

/* 依字型讀音表（第幾個讀音，0 起算）檢查整句：[句子, '字' + 讀音序號 …] */
function readings(text) {
  const out = []; for (const ch of mark(text)) {
    const cp = ch.codePointAt(0);
    if (cp >= 0xE01E0 && cp <= 0xE01EF) out[out.length - 1].n = cp - 0xE01E0; else out.push({ ch, n: 0 });
  }
  return out;
}
/* want：'彈1 琴0'＝句子裡（依序）這些字要是這個讀音 */
function check(text, want) {
  const got = readings(text); let from = 0;
  for (const w of want.split(' ')) {
    const ch = w[0], n = +w.slice(1); const i = got.findIndex((x, k) => k >= from && x.ch === ch);
    assert.ok(i >= 0, text + ' 找不到 ' + ch); assert.equal(got[i].n, n, `${text} 的「${ch}」要是第 ${n} 個讀音，實際是 ${got[i].n}`); from = i + 1;
  }
}
const table = (name, rows) => test(name, () => rows.forEach(r => check(r[0], r[1])));
table('彈：彈琴彈簧念ㄊㄢˊ，子彈彈珠念ㄉㄢˋ', [['彈琴', '彈1'], ['彈簧', '彈1'], ['越彈越好', '彈1'], ['會彈起來', '彈1'], ['彈', '彈1'], ['子彈', '彈0'], ['彈珠', '彈0'], ['孩子彈琴', '彈1']]);
table('了：了解、受不了、開得了門念ㄌㄧㄠˇ', [['了解', '了1'], ['受不了', '了1'], ['了不起', '了1'], ['亂得不得了', '得1 得0 了1'], ['才開得了門', '得1 了1'], ['別想瞞得了我', '得1 了1'], ['為了解決問題', '了0'], ['他得了冠軍', '得0 了0'], ['姐姐唱歌得了第一名', '得0 了0'], ['花開了', '了0']]);
table('得：可能補語念輕聲，得到、心得念ㄉㄜˊ，必須念ㄉㄟˇ', [['大家都看得到', '得1'], ['到處都買得到', '得1'], ['丟得到處都是', '得1 處1'], ['得到好的東西', '得0'], ['讀書心得', '得0'], ['凱瑟琳得知消息', '得0'], ['旗開得勝', '得0'], ['不得已', '得0'], ['現在我得去睡覺了', '得2'], ['嚇得手忙腳亂', '得1'], ['捨不得', '得1']]);
table('著：著急著火睡著著名', [['很著急', '著2'], ['急著想玩水', '著0'], ['大家都著涼了', '著2'], ['著火了', '著3'], ['大家圍著火爐', '著0'], ['壁爐燒著火', '著0'], ['弟弟睡著了', '著3'], ['睡不著覺', '著3 覺1'], ['著名的地方', '著1'], ['看著名字', '著0'], ['替別人著想', '著4'], ['拉著重重的東西', '著0'], ['讓人著迷', '著3'], ['他穿著雨衣', '著0'], ['牽著手', '著0']]);
table('長：生長念ㄓㄤˇ，長度念ㄔㄤˊ', [['很多樹長在一起', '長1'], ['石頭上長了青苔', '長1'], ['好像長了翅膀', '長1'], ['羽毛還沒長齊', '長1'], ['褲子太長了', '長0'], ['時間變長了', '長0'], ['長長的脖子', '長0 長0'], ['學長', '長1'], ['縣長', '長1']]);
table('教：教人念ㄐㄧㄠ，教室、宗教念ㄐㄧㄠˋ', [['爺爺教我打陀螺', '教1'], ['教大家做菜', '教1'], ['姐姐教弟弟', '教1'], ['教會了我很多', '教1'], ['教一教', '教1 教1'], ['教室', '教0'], ['教學', '教0'], ['佛教大師', '教0'], ['請教老師', '教0']]);
table('數、種、背、重、中、樂、轉、倒', [['數一數', '數1 數1'], ['用什麼數星星', '數1'], ['一邊說一邊數數', '數1 數0'], ['數數看有幾個', '數1 數1'], ['數學', '數0'], ['分數到了', '數0'], ['爺爺種花', '種1'], ['這種花很香', '種0'], ['農人種稻', '種1'], ['各種植物', '種0'], ['天天背書包', '背1'], ['把書背給老師聽', '背0'], ['重做一次', '重1'], ['箱子好重，看起來', '重0'], ['射中紅心', '中1'], ['生命中的難關', '中0'], ['樂隊和樂曲', '樂1 樂1'], ['遊樂器材', '樂0'], ['快樂音樂', '樂0 樂1'], ['轉圈圈', '轉1'], ['向左轉彎', '轉0'], ['大樹被風吹倒了', '倒1'], ['倒水', '倒0']]);
table('常見詞的破音字和輕聲', [['好像為我的進步拍手', '為1'], ['成為好朋友', '為0'], ['答應', '答1 應1'], ['應該', '應0'], ['應用心學習', '應0'], ['高高興興', '興1 興1'], ['興趣', '興1'], ['累積', '累1'], ['擁抱', '擁0'], ['紅蘿蔔', '蔔1'], ['勒緊', '勒1'], ['站崗', '崗1'], ['鬱悶', '悶1'], ['悶熱', '悶0'], ['親切', '切1'], ['切蛋糕', '切0'], ['天空出現彩虹', '空0'], ['沒空', '空1'], ['空氣', '空0'], ['歸還', '還1'], ['還沒回來', '還0'], ['目的地', '的2'], ['題目的意思', '的0'], ['一會兒', '一2 會2 兒1'], ['這個', '個1'], ['個人', '個0'], ['舌頭', '頭1'], ['寶蓋頭', '頭0'], ['嘴巴', '巴1'], ['稻子', '子1'], ['原子', '子0'], ['最上面那一行', '行1'], ['一言一行', '行0'], ['一行人走過', '行0'], ['棋子', '子0'], ['當成', '當1'], ['當太陽下山', '當0'], ['郵差', '差1'], ['差不多', '差0']]);
table('跨詞不能誤判', [['手機長按', '長0'], ['科學長期研究', '長0'], ['醫院長廊', '長0'], ['開心得跳起來', '得1'], ['心安理得', '得0'], ['搖頭，還原地慢慢走', '還0'], ['引發了無限的想像', '了0'], ['寶蓋頭', '頭0'], ['把種子種下去', '種0 種1'], ['怎麼種菜', '種1'], ['教給弟弟', '教1'], ['長什麼樣子', '長1'], ['樹上長著一顆果子', '長1'], ['屈指可數', '數1']]);
table('可以為…做事、繞圈、倒下', [['就可以為梨花遮雨', '為1'], ['本來以為會下雨', '為0'], ['陀螺轉個不停', '轉1'], ['積木倒了', '倒1'], ['它不會倒', '倒1']]);
table('倒塌、睡覺的覺、轉圈', [['積木堆了又倒，倒了又堆', '倒1 倒1'], ['容易「滑」倒', '倒1'], ['覺是睡覺的覺', '覺0 覺1 覺1'], ['他轉起圈來', '轉1']]);
