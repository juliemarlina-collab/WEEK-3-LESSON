/**
 * Job Match Arena: Google Sheet database (Apps Script web app).
 *
 * SETUP (3 minutes)
 * 1. Open your Google Sheet > Extensions > Apps Script. Delete the sample code and paste this file.
 * 2. Change CLASS_CODE and LECTURER_PIN below.
 * 3. Run setup() once (choose setup in the dropdown, press Run, allow access). It creates the tabs.
 * 4. Deploy > New deployment > type: Web app. Execute as: Me. Who has access: Anyone. Copy the Web App URL.
 * 5. Put the URL and the class code in config.js (students) and in the app's Lecturer panel > Database.
 * After you edit this script later, use Deploy > Manage deployments > Edit > New version.
 */
const CLASS_CODE = 'DUE50132';     // students send this with every save
const LECTURER_PIN = '2468';       // only the lecturer can read the board and write scores

const TABS = {
  Groups: ['Key', 'Updated', 'Group', 'Section', 'Members', 'Arena XP', 'Rank', 'Matching /5', 'Evidence /5', 'Terminology /5', 'Auto /15', 'Rounds done', 'Initial vote', 'Final decision', 'Exit terms', 'Practise term', 'Exit sentence'],
  Matches: ['Key', 'Updated', 'Group', 'Candidate', 'Name', 'Job chosen', 'Locked correct', 'Wrong attempts', 'Strong pairs', 'Evidence from job ad', 'Evidence from portfolio', 'Terms used'],
  Verdicts: ['Key', 'Updated', 'Group', 'Trap found', 'HR twist opened', 'Initial vote', 'Final decision', 'Contradiction', 'Defence', '30-day plan', 'Submitted'],
  Judge: ['Key', 'Updated', 'Group', 'Presenting group', 'Matching', 'Evidence', 'Terminology', 'Presentation', 'Total /20', 'Question'],
  Scores: ['Key', 'Updated', 'Group', 'Section', 'Matching', 'Evidence', 'Terminology', 'Presentation', 'Total /20']
};

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(TABS).forEach(function (name) {
    const sh = sheet_(ss, name);
    sh.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]).setFontWeight('bold').setBackground('#142a57').setFontColor('#ffffff');
    sh.setFrozenRows(1); sh.hideColumns(1);
  });
  const first = ss.getSheetByName('Sheet1');
  if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
}

function doGet(e) {
  const p = e.parameter || {};
  try {
    if (p.action === 'ping') return json_({ ok: true, sheet: SpreadsheetApp.getActiveSpreadsheet().getName() });
    if (p.action === 'board') {
      if (p.pin !== LECTURER_PIN) return json_({ ok: false, error: 'Wrong lecturer PIN.' });
      return json_({ ok: true, rows: board_() });
    }
    return json_({ ok: false, error: 'Unknown action.' });
  } catch (err) { return json_({ ok: false, error: String(err) }); }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    const b = JSON.parse(e.postData.contents);
    if (b.action === 'submit') {
      if (b.code !== CLASS_CODE) return json_({ ok: false, error: 'Wrong class code.' });
      submit_(b.data); return json_({ ok: true });
    }
    if (b.action === 'scores') {
      if (b.pin !== LECTURER_PIN) return json_({ ok: false, error: 'Wrong lecturer PIN.' });
      scores_(b.items || []); return json_({ ok: true });
    }
    return json_({ ok: false, error: 'Unknown action.' });
  } catch (err) { return json_({ ok: false, error: String(err) }); }
  finally { try { lock.releaseLock(); } catch (x) { } }
}

function submit_(d) {
  if (!d || !d.group) throw new Error('Missing group name.');
  const key = keyOf_(d.group, d.section), now = new Date();
  upsert_('Groups', key, [key, now, d.group, d.section, d.members, d.xp, d.rank, d.match, d.evidence, d.term, round_(d.match + d.evidence + d.term), d.stages, d.fin.vote, d.fin.hire, d.exit.used, d.exit.practise, d.exit.sentence]);
  (d.cands || []).forEach(function (c) {
    upsert_('Matches', key + '#' + c.c, [key + '#' + c.c, now, d.group, c.c, c.name, c.job, c.ok ? 'Yes' : 'No', c.wrong, c.pairs, c.ad, c.port, c.terms]);
  });
  if (d.fin) upsert_('Verdicts', key, [key, now, d.group, d.fin.spot ? 'Yes' : 'No', d.fin.twist ? 'Yes' : 'No', d.fin.vote, d.fin.hire, d.fin.contra, d.fin.defence, d.fin.plan, d.fin.submitted ? 'Yes' : 'No']);
  (d.judge || []).forEach(function (j, i) {
    const r = j.r || [0, 0, 0, 0], k = key + '#j' + i;
    upsert_('Judge', k, [k, now, d.group, j.group, r[0], r[1], r[2], r[3], r[0] + r[1] + r[2] + r[3], j.q]);
  });
}

function scores_(items) {
  const now = new Date();
  items.forEach(function (it) {
    const key = keyOf_(it.group, it.section), m = it.m || [0, 0, 0, 0];
    upsert_('Scores', key, [key, now, it.group, it.section, m[0], m[1], m[2], m[3], round_(m[0] + m[1] + m[2] + m[3])]);
  });
}

function board_() {
  const g = rows_('Groups'), s = rows_('Scores'), sc = {};
  s.forEach(function (r) { sc[r[0]] = r; });
  return g.map(function (r) {
    const x = sc[r[0]];
    return { group: r[2], section: r[3], xp: r[5], rank: r[6], match: r[7], evidence: r[8], term: r[9], auto: r[10], stages: r[11],
      presentation: x ? x[7] : 0, scored: !!x, total: x ? x[8] : null, updated: r[1] };
  });
}

/* ---------- helpers ---------- */
function sheet_(ss, name) { return ss.getSheetByName(name) || ss.insertSheet(name); }
function keyOf_(g, s) { return (String(g).trim() + '|' + String(s || '').trim()).toLowerCase(); }
function round_(n) { return Math.round(n * 10) / 10; }
function rows_(name) {
  const sh = sheet_(SpreadsheetApp.getActiveSpreadsheet(), name), n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, TABS[name].length).getValues();
}
function upsert_(name, key, row) {
  const sh = sheet_(SpreadsheetApp.getActiveSpreadsheet(), name), n = sh.getLastRow();
  if (n < 1) sh.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]);
  if (n >= 2) {
    const keys = sh.getRange(2, 1, n - 1, 1).getValues();
    for (let i = 0; i < keys.length; i++) {
      if (keys[i][0] === key) { sh.getRange(i + 2, 1, 1, row.length).setValues([row]); return; }
    }
  }
  sh.appendRow(row);
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
