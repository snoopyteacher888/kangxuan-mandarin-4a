/**
 * 國語三上學習樂園：老師後台（Google Apps Script）
 *
 * 設定方式見 docs/teacher-guide.md：
 * 1. 在 Google 試算表選「擴充功能 → Apps Script」，把這整個檔案貼上。
 * 2. 「專案設定 → 指令碼屬性」新增 TEACHER_PASSWORD（老師後台密碼）。
 * 3. 「部署 → 新增部署作業 → 網頁應用程式」，執行身分選「我」，存取權選「所有人」。
 */

var COLUMNS = ['id', 'ts', 'student', 'place', 'lesson', 'activity', 'firstTryRate', 'score', 'stars', 'durationSec', 'items'];
var SPEECH_COLUMNS = ['id', 'ts', 'student', 'place', 'lesson', 'activity', 'qid', 'prompt', 'said', 'status', 'teacherNote', 'gradedAt'];
var MAX_FAILS = 5;
var LOCK_MS = 15 * 60 * 1000;
var TOKEN_SECONDS = 2 * 60 * 60;

/* ---------- 純邏輯（可以在 Node 測試） ---------- */

function validateRecord(r) {
  if (!r || typeof r !== 'object') return 'record missing';
  if (typeof r.id !== 'string' || !r.id || r.id.length > 64) return 'bad id';
  if (typeof r.student !== 'string' || !r.student || r.student.length > 20) return 'bad student';
  if (typeof r.activity !== 'string' || !/^[a-z]{2,12}$/.test(r.activity)) return 'bad activity';
  if (typeof r.lesson !== 'string' || !/^L\d{2}$/.test(r.lesson)) return 'bad lesson';
  if (r.place !== 'home' && r.place !== 'school') return 'bad place';
  if (!Array.isArray(r.items) || r.items.length > 50) return 'bad items';
  if (JSON.stringify(r).length > 20000) return 'too large';
  return null;
}

/* 恐龍（老師要求：全班模式看得到每個學生在家養的恐龍）：一個學生、一個學期一列，存整份恐龍資料 */
var PETS_COLUMNS = ['student', 'season', 'data', 'ts'];
var PETS_MAX = 60000;
function validatePets(b, rosterIds) {
  if (!b || typeof b !== 'object') return 'missing';
  if (typeof b.student !== 'string' || !/^[A-Za-z0-9_-]{1,20}$/.test(b.student)) return 'bad student';
  if (b.student !== 'class' && rosterIds.indexOf(b.student) < 0) return 'not in roster';
  if (b.season !== 1 && b.season !== 2) return 'bad season';
  if (typeof b.ts !== 'number' || !(b.ts > 0)) return 'bad ts';
  if (typeof b.data !== 'string' || b.data.length > PETS_MAX) return 'bad data';
  try { var o = JSON.parse(b.data); if (!o || typeof o !== 'object' || Array.isArray(o)) return 'bad data'; } catch (e) { return 'bad data'; }
  return null;
}
/* rows：[[student, season, data, ts], …]；回傳 { index（-1 = 新增）, row, stale（後台的比較新，不蓋掉） } */
function upsertPets(rows, b) {
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === b.student && Number(rows[i][1]) === b.season) {
      if (Number(rows[i][3]) > b.ts) return { index: i, stale: true };
      return { index: i, row: [b.student, b.season, b.data, b.ts] };
    }
  }
  return { index: -1, row: [b.student, b.season, b.data, b.ts] };
}
function petsList(rows, season, student) {
  return rows.filter(function (r) { return r[0] && Number(r[1]) === season && (!student || String(r[0]) === student); })
    .map(function (r) { return { student: String(r[0]), data: String(r[2]), ts: Number(r[3]) }; });
}

function lockState(p, now) { return { locked: !!(p.lockedUntil && now < p.lockedUntil) }; }

function registerFail(p, now) {
  var fails = (p.fails || 0) + 1;
  if (fails >= MAX_FAILS) return { fails: 0, lockedUntil: now + LOCK_MS };
  return { fails: fails, lockedUntil: p.lockedUntil || 0 };
}

function toRow(r) {
  return COLUMNS.map(function (c) {
    if (c === 'items') return JSON.stringify(r.items);
    return r[c] === null || r[c] === undefined ? '' : r[c];
  });
}

function fromRow(row) {
  var r = {};
  COLUMNS.forEach(function (c, i) { r[c] = row[i]; });
  r.items = r.items ? JSON.parse(r.items) : [];
  ['firstTryRate', 'stars', 'durationSec'].forEach(function (k) { r[k] = Number(r[k]); });
  r.score = r.score === '' || r.score === null ? null : Number(r.score);
  if (r.ts instanceof Date) r.ts = r.ts.toISOString();
  return r;
}

/* sheet 介面：{ ids(): string[], append(row) } */
function submitRecord(sheet, r) {
  if (sheet.ids().indexOf(r.id) >= 0) return { ok: true, dup: true };
  sheet.append(toRow(r));
  return { ok: true };
}

function filterRecords(rows, f) {
  return rows.filter(function (r) {
    if (f.student && r.student !== f.student) return false;
    if (f.activity && r.activity !== f.activity) return false;
    if (f.since && String(r.ts) < f.since) return false;
    return true;
  });
}

function validateRoster(list) {
  if (!Array.isArray(list) || list.length > 40) return 'bad roster';
  var seen = {};
  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    if (!s || typeof s.id !== 'string' || !/^[a-z0-9-]{1,20}$/.test(s.id)) return 'bad id';
    if (seen[s.id]) return 'duplicate id';
    seen[s.id] = true;
    if (typeof s.name !== 'string' || !s.name || s.name.length > 10) return 'bad name';
    if (typeof s.emoji !== 'string' || !s.emoji || s.emoji.length > 16) return 'bad emoji';
  }
  return null;
}

/* ---------- Apps Script 端 ---------- */

/* ---------- 說說看（學生說的句子、老師批改） ---------- */

function validateSpeech(r) {
  if (!r || typeof r !== 'object') return 'record missing';
  if (typeof r.id !== 'string' || !r.id || r.id.length > 64) return 'bad id';
  if (typeof r.student !== 'string' || !r.student || r.student.length > 20) return 'bad student';
  if (typeof r.activity !== 'string' || !/^[a-z]{2,12}$/.test(r.activity)) return 'bad activity';
  if (typeof r.lesson !== 'string' || !/^L\d{2}$/.test(r.lesson)) return 'bad lesson';
  if (r.place !== 'home' && r.place !== 'school') return 'bad place';
  if (typeof r.qid !== 'string' || !r.qid || r.qid.length > 20) return 'bad qid';
  if (typeof r.prompt !== 'string' || r.prompt.length > 200) return 'bad prompt';
  if (typeof r.said !== 'string' || !r.said || r.said.length > 200) return 'bad said';
  if (r.status !== 'auto' && r.status !== 'pending') return 'bad status';
  return null;
}

/* 開頭是 = + - @ 的文字，試算表會當成公式執行；前面加 ' 讓它只是文字 */
function speechToRow(r) {
  return SPEECH_COLUMNS.map(function (c) {
    var v = r[c] === null || r[c] === undefined ? '' : r[c];
    return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
  });
}

function speechFromRow(row) {
  var r = {};
  SPEECH_COLUMNS.forEach(function (c, i) {
    var v = row[i];
    r[c] = v instanceof Date ? v.toISOString() : (v === null || v === undefined ? '' : String(v));
  });
  return r;
}

function filterSpeech(rows, f) {
  return rows.filter(function (r) {
    if (f.student && r.student !== f.student) return false;
    if (f.status && r.status !== f.status) return false;
    return true;
  });
}

function applyGrade(r, g, nowIso) {
  if (!g || (g.grade !== 'ok' && g.grade !== 'redo')) return null;
  var note = typeof g.note === 'string' ? g.note : '';
  if (note.length > 100) return null;
  var out = {}; for (var k in r) out[k] = r[k];
  out.status = g.grade; out.teacherNote = note; out.gradedAt = nowIso;
  return out;
}

/* 學生查自己的批改：只回傳這位學生、老師已批改的，不含學生代號和名字 */
function feedbackFor(rows, student) {
  return rows.filter(function (r) { return r.student === student && (r.status === 'ok' || r.status === 'redo'); })
    .map(function (r) { return { id: r.id, qid: r.qid, lesson: r.lesson, activity: r.activity, prompt: r.prompt, said: r.said,
      status: r.status, teacherNote: r.teacherNote, gradedAt: r.gradedAt }; });
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function sheetNamed(name, header) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}

/* 團隊競賽（老師要求）：這一課每一題全班的答錯情形。只回傳題號和數字，不含學生名字 */
function classStats(rows, lesson) {
  var out = {}, who = {};
  rows.forEach(function (r) {
    if (!r || r.lesson !== lesson) return;
    (r.items || []).forEach(function (it) {
      if (!it || !it.q || it.status) return;
      var q = String(it.q), s = out[q] || (out[q] = { n: 0, wrong: 0, students: 0 });
      s.n++; if (it.result !== 'first') s.wrong++;
      var w = who[q] || (who[q] = {});
      if (!w[r.student]) { w[r.student] = 1; s.students++; }
    });
  });
  return out;
}

function recordsSheet() { return sheetNamed('records', COLUMNS); }
function speechSheet() { return sheetNamed('speech', SPEECH_COLUMNS); }
function readSpeech() { return speechSheet().getDataRange().getValues().slice(1).filter(function (r) { return r[0]; }).map(speechFromRow); }
function rosterSheet() { return sheetNamed('roster', ['id', 'emoji', 'name']); }

function petsSheet() { return sheetNamed('pets', PETS_COLUMNS); }
function petsRows() { return petsSheet().getDataRange().getValues().slice(1); }

function readRoster() {
  var v = rosterSheet().getDataRange().getValues().slice(1);
  return v.filter(function (r) { return r[0]; }).map(function (r) { return { id: String(r[0]), emoji: String(r[1]), name: String(r[2]) }; });
}

function props() { return PropertiesService.getScriptProperties(); }

function checkToken(token) {
  if (!token) return false;
  var cache = CacheService.getScriptCache();
  if (!cache.get('tok_' + token)) return false;
  cache.put('tok_' + token, '1', TOKEN_SECONDS);
  return true;
}

function doPost(e) {
  var body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json({ error: 'BAD_JSON' }); }
  var action = body.action;

  if (action === 'submit') {
    var bad = validateRecord(body.record);
    if (bad) return json({ error: 'BAD_RECORD', detail: bad });
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var sh = recordsSheet();
      var adapter = {
        ids: function () {
          var n = sh.getLastRow() - 1;
          return n > 0 ? sh.getRange(2, 1, n, 1).getValues().map(function (r) { return String(r[0]); }) : [];
        },
        append: function (row) { sh.appendRow(row); }
      };
      return json(submitRecord(adapter, body.record));
    } finally { lock.releaseLock(); }
  }

  if (action === 'speech') {
    var badS = validateSpeech(body.speech);
    if (badS) return json({ error: 'BAD_RECORD', detail: badS });
    var lockS = LockService.getScriptLock();
    lockS.waitLock(10000);
    try {
      var ss = speechSheet();
      var sAdapter = {
        ids: function () {
          var n = ss.getLastRow() - 1;
          return n > 0 ? ss.getRange(2, 1, n, 1).getValues().map(function (r) { return String(r[0]); }) : [];
        },
        append: function (row) { ss.appendRow(row); }
      };
      if (sAdapter.ids().indexOf(body.speech.id) >= 0) return json({ ok: true, dup: true });
      /* 全班上課時老師當場修改的句子放在 teacherNote（只留紀錄，不用再批改） */
      body.speech.teacherNote = body.speech.reviewed === true ? String(body.speech.teacherNote || '').slice(0, 200) : '';
      sAdapter.append(speechToRow(body.speech));
      return json({ ok: true });
    } finally { lockS.releaseLock(); }
  }

  if (action === 'feedback') {
    if (typeof body.student !== 'string' || !body.student) return json({ error: 'BAD_STUDENT' });
    return json({ feedback: feedbackFor(readSpeech(), body.student) });
  }

  if (action === 'speechList' || action === 'grade') {
    if (!checkToken(body.token)) return json({ error: 'AUTH' });
    if (action === 'speechList') {
      var sl = filterSpeech(readSpeech(), body.filter || {});
      sl.sort(function (a, b) { return String(b.ts).localeCompare(String(a.ts)); });
      return json({ speech: sl.slice(0, 500), roster: readRoster() });
    }
    var gl = LockService.getScriptLock();
    gl.waitLock(10000);
    try {
      var gs = speechSheet();
      var vals = gs.getDataRange().getValues();
      for (var i = 1; i < vals.length; i++) {
        if (String(vals[i][0]) !== body.id) continue;
        var graded = applyGrade(speechFromRow(vals[i]), body, new Date().toISOString());
        if (!graded) return json({ error: 'BAD_GRADE' });
        gs.getRange(i + 1, 1, 1, SPEECH_COLUMNS.length).setValues([speechToRow(graded)]);
        return json({ ok: true, speech: graded });
      }
      return json({ error: 'NOT_FOUND' });
    } finally { gl.releaseLock(); }
  }

  if (action === 'classStats') {
    var lessonC = String(body.lesson || '');
    if (!/^L\d\d$/.test(lessonC)) return json({ error: 'BAD_LESSON' });
    var cache = CacheService.getScriptCache(), hit = cache.get('cs_' + lessonC);
    if (hit) return json({ stats: JSON.parse(hit) });
    var stats = classStats(recordsSheet().getDataRange().getValues().slice(1).filter(function (r) { return r[0]; }).map(fromRow), lessonC);
    try { cache.put('cs_' + lessonC, JSON.stringify(stats), 300); } catch (e) {}
    return json({ stats: stats });
  }

  if (action === 'roster') return json({ roster: readRoster() });

  if (action === 'petsSave') {
    var badP = validatePets(body, readRoster().map(function (r) { return r.id; }));
    if (badP) return json({ error: 'BAD_RECORD', detail: badP });
    var pl = LockService.getScriptLock();
    pl.waitLock(10000);
    try {
      var up = upsertPets(petsRows(), body);
      if (up.stale) return json({ ok: true, stale: true });
      if (up.index < 0) petsSheet().appendRow(up.row);
      else petsSheet().getRange(up.index + 2, 1, 1, PETS_COLUMNS.length).setValues([up.row]);
      return json({ ok: true });
    } finally { pl.releaseLock(); }
  }
  if (action === 'petsGet') return json({ pets: petsList(petsRows(), Number(body.season) === 2 ? 2 : 1, body.student ? String(body.student) : '') });

  if (action === 'login') {
    var p = props();
    var state = { fails: Number(p.getProperty('FAILS') || 0), lockedUntil: Number(p.getProperty('LOCKED_UNTIL') || 0) };
    var now = Date.now();
    if (lockState(state, now).locked) return json({ error: 'LOCKED', until: state.lockedUntil });
    var pw = p.getProperty('TEACHER_PASSWORD');
    if (!pw) return json({ error: 'NO_PASSWORD_SET' });
    if (body.password !== pw) {
      var next = registerFail(state, now);
      p.setProperty('FAILS', String(next.fails)); p.setProperty('LOCKED_UNTIL', String(next.lockedUntil));
      return json({ error: lockState(next, now).locked ? 'LOCKED' : 'BAD_PASSWORD' });
    }
    p.setProperty('FAILS', '0');
    var token = Utilities.getUuid();
    CacheService.getScriptCache().put('tok_' + token, '1', TOKEN_SECONDS);
    return json({ token: token });
  }

  if (action === 'records' || action === 'saveRoster') {
    if (!checkToken(body.token)) return json({ error: 'AUTH' });
    if (action === 'records') {
      var rows = recordsSheet().getDataRange().getValues().slice(1).filter(function (r) { return r[0]; }).map(fromRow);
      var list = filterRecords(rows, body.filter || {});
      list.sort(function (a, b) { return String(b.ts).localeCompare(String(a.ts)); });
      return json({ records: list.slice(0, 1000), roster: readRoster() });
    }
    var badR = validateRoster(body.roster);
    if (badR) return json({ error: 'BAD_ROSTER', detail: badR });
    var rs = rosterSheet();
    if (rs.getLastRow() > 1) rs.getRange(2, 1, rs.getLastRow() - 1, 3).clearContent();
    if (body.roster.length) rs.getRange(2, 1, body.roster.length, 3).setValues(body.roster.map(function (s) { return [s.id, s.emoji, s.name]; }));
    return json({ ok: true, roster: readRoster() });
  }

  /* 讀 Google 雲端的原稿（老師要求：在加密工具貼雲端連結就能讀）：要先登入老師後台；只讀 .json 和 .zip */
  if (action === 'driveFiles') {
    if (!checkToken(body.token)) return json({ error: 'AUTH' });
    try { return json(driveFiles(String(body.url || ''))); }
    catch (err) { return json({ error: 'DRIVE', detail: String((err && err.message) || err) }); }
  }

  return json({ error: 'UNKNOWN_ACTION' });
}

/* 從雲端連結取出檔案或資料夾的 ID */
function driveId(url) {
  url = String(url || '').trim();
  var m = /\/folders\/([\w-]{10,})/.exec(url);
  if (m) return { id: m[1], folder: true };
  m = /\/d\/([\w-]{10,})/.exec(url) || /[?&]id=([\w-]{10,})/.exec(url) || /^([\w-]{20,})$/.exec(url);
  return m ? { id: m[1], folder: false } : null;
}
function driveFiles(url) {
  var x = driveId(url);
  if (!x) throw new Error('BAD_URL');
  var files = [], skipped = [], total = 0, LIMIT = 40 * 1024 * 1024;
  function add(f) {
    var name = f.getName();
    if (!/\.(json|zip)$/i.test(name)) { skipped.push(name); return; }
    if (total + f.getSize() > LIMIT) { skipped.push(name); return; }
    total += f.getSize();
    files.push({ name: name, b64: Utilities.base64Encode(f.getBlob().getBytes()) });
  }
  function addFolder(id) { var it = DriveApp.getFolderById(id).getFiles(); while (it.hasNext()) add(it.next()); }
  if (x.folder) addFolder(x.id);
  else { try { add(DriveApp.getFileById(x.id)); } catch (e) { addFolder(x.id); } }
  return { files: files, skipped: skipped };
}

if (typeof module !== 'undefined') {
  module.exports = { validateRecord: validateRecord, lockState: lockState, registerFail: registerFail, toRow: toRow,
    fromRow: fromRow, submitRecord: submitRecord, filterRecords: filterRecords, validateRoster: validateRoster,
    SPEECH_COLUMNS: SPEECH_COLUMNS, validateSpeech: validateSpeech, speechToRow: speechToRow, speechFromRow: speechFromRow, filterSpeech: filterSpeech,
    applyGrade: applyGrade, feedbackFor: feedbackFor, driveId: driveId,
    validatePets: validatePets, upsertPets: upsertPets, petsList: petsList, classStats: classStats };
}
