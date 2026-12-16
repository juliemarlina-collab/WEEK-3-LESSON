/* sync.js: saves each group's work to a Google Sheet through an Apps Script web app. */
const DB = { status: 'off', last: null, h: null, board: null, poll: null };
const lsGet = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
const CFGX = window.JMA_CONFIG || {};
const dbUrl = () => lsGet('jma-db-url') || CFGX.url || '';
const dbCode = () => lsGet('jma-db-code') || CFGX.code || '';
const dbPin = () => lsGet('jma-db-pin');

async function dbPost(body) {
  const r = await fetch(dbUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  return r.json();
}
async function dbGet(params) {
  const r = await fetch(dbUrl() + '?' + new URLSearchParams(params).toString());
  return r.json();
}
function setDbStatus(s) {
  DB.status = s; const el = document.getElementById('db-pill'); if (!el) return;
  if (!dbUrl()) { el.hidden = true; return; }
  el.hidden = false;
  const t = { pending: 'Sheet: changes waiting', syncing: 'Sheet: saving…', saved: 'Sheet: saved ' + (DB.last ? DB.last.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''), offline: 'Sheet: offline, will retry', off: 'Sheet: ready' }[s] || '';
  el.textContent = t; el.className = 'pill dbp ' + (s === 'saved' ? 'ok' : s === 'offline' ? 'warn' : '');
}
function snapshot() {
  const sc = scores(), x = xpTotal();
  return {
    group: S.group.name.trim(), section: S.group.section.trim(), members: S.group.members.trim(),
    xp: x, rank: rankOf(x), match: +f1(sc.match), evidence: +f1(sc.ev), term: sc.term,
    stages: STAGES.filter(s => stageDone(s.id)).map(s => s.label).join(', '),
    cands: CIDS.map(c => {
      const m = M(c), C = CANDS[c], J = m.job ? JOBS[m.job] : null, ev = (m.locked && m.correct) ? evalPairs(c).filter(e => e.ok) : [];
      return { c, name: C.name, job: J ? J.short + ': ' + J.role : '', ok: !!(m.locked && m.correct), wrong: m.wrong, pairs: ev.length, ad: J ? ev.map(e => J.lines[e.a][1]).join('; ') : '', port: ev.map(e => C.lines[e.c][1]).join('; '), terms: validTerms(c).map(t => T_BY[t].term).join(', ') };
    }),
    fin: { vote: S.fin.vote, hire: S.fin.hire, contra: S.fin.contra, defence: S.fin.defence, plan: S.fin.plan, submitted: S.fin.submitted, spot: S.fin.spotOk, twist: S.fin.twist },
    exit: { used: S.exit.used.map(t => T_BY[t].term).join(', '), practise: S.exit.practise ? T_BY[S.exit.practise].term : '', sentence: S.exit.sentence },
    judge: S.judge
  };
}
function syncSoon() {
  if (!dbUrl() || !S.group.name.trim()) { setDbStatus('off'); return; }
  clearTimeout(DB.h); setDbStatus('pending'); DB.h = setTimeout(() => syncNow(false), 4000);
}
async function syncNow(manual) {
  if (!dbUrl()) { if (manual) toast('No class sheet is connected yet. Ask your lecturer.'); return; }
  if (!S.group.name.trim()) { if (manual) toast('Enter your group name on the Start tab first.'); return; }
  setDbStatus('syncing');
  try {
    const res = await dbPost({ action: 'submit', code: dbCode(), data: snapshot() });
    if (!res.ok) throw new Error(res.error || 'rejected');
    DB.last = new Date(); setDbStatus('saved'); if (manual) toast('Saved to the class sheet.');
  } catch (e) {
    setDbStatus('offline'); clearTimeout(DB.h); DB.h = setTimeout(() => syncNow(false), 30000);
    if (manual) toast('Could not reach the class sheet. Your work is safe on this device.');
  }
}

/* ----- lecturer side ----- */
async function dbTest() {
  if (!dbUrl()) { toast('Paste the Web App URL first.'); return; }
  try { const r = await dbGet({ action: 'ping' }); toast(r.ok ? 'Connected to: ' + r.sheet : 'Reached the script but it said: ' + (r.error || 'no')); }
  catch (e) { toast('Could not connect. Check the URL and that access is set to Anyone.'); }
}
async function dbLoadBoard() {
  if (!dbUrl()) { toast('Connect the class sheet first (Database tab).'); return null; }
  try { const r = await dbGet({ action: 'board', pin: dbPin() }); if (!r.ok) { toast(r.error || 'Wrong lecturer PIN.'); return null; } DB.board = r.rows; return r.rows; }
  catch (e) { toast('Could not reach the sheet.'); return null; }
}
async function dbSaveScores(items) {
  try { const r = await dbPost({ action: 'scores', pin: dbPin(), items }); toast(r.ok ? 'Scores saved to the sheet.' : (r.error || 'Not saved.')); }
  catch (e) { toast('Could not reach the sheet.'); }
}
function demoBoard() {
  const n = ['Apex Talent', 'Bright Hire', 'Nova Staffing', 'Prime Careers', 'Pixel People', 'Meridian HR'];
  return n.map((g, i) => ({ group: g, section: 'DEMO', xp: 300 + Math.round(Math.random() * 650), auto: +(7 + Math.random() * 8).toFixed(1), presentation: +(Math.round(Math.random() * 10) / 2).toFixed(1), stages: '' }));
}
document.addEventListener('DOMContentLoaded', () => setDbStatus('off'));
