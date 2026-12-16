/* Job Match Arena: app logic. State is saved on this device only (localStorage). */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = 'jma-v1', LS_L = 'jma-lecturer-v1';
const CIDS = ['A', 'B', 'C', 'D', 'E'];
const T_BY = Object.fromEntries(TERMS.map(t => [t.id, t]));

function fresh() {
  return {
    v: 1, stage: 'start', sprintBest: 0, hunt: { best: 0, solved: 0, src: 0 },
    group: { name: '', members: '', section: '' },
    cloze: {}, match: {}, duel: {}, pitchCand: 'A',
    judge: [], jd: { group: '', r: [0, 0, 0, 0], q: '' },
    fin: { spot: [], spotOk: false, vote: '', asked: { sarah: [], amir: [], aisyah: [] }, twist: false, weights: {}, rate: {}, hire: '', contra: '', defence: '', plan: '', submitted: false },
    exit: { used: [], practise: '', sentence: '' },
    ui: { cand: 'A', pa: null, pc: null }
  };
}
let S = (() => { try { const j = JSON.parse(localStorage.getItem(LS)); if (j && j.v === 1) { const o = Object.assign(fresh(), j); if (!['start', 'hunt', 'match', 'final', 'report'].includes(o.stage)) o.stage = 'start'; return o; } } catch (e) { } return fresh(); })();
const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } if (typeof syncSoon === 'function') syncSoon(); };
const M = id => (S.match[id] = S.match[id] || { job: '', pairs: [], terms: [], wrong: 0, locked: false, correct: false, msg: '' });

/* ---------- helpers ---------- */
function seeded(n) { let x = n * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
function shuffle(a, rnd = Math.random) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function toast(msg, ms = 2800) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, ms); }
function getPath(o, p) { return p.split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
function setPath(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; }
const members = () => S.group.members.split(/[,\n;]/).map(s => s.trim()).filter(Boolean);
function roleMap(stageId) {
  const si = Math.max(0, STAGES.findIndex(s => s.id === stageId)); const ms = members();
  return ROLES.map((r, ri) => ({ ...r, who: ms.filter((_, i) => ((i + si) % 4) === ri) }));
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('Copied. Paste it into Telegram, Padlet or Google Form.'); }
  catch (e) {
    $('#layer').innerHTML = `<div class="modal"><div class="sheet"><div class="head"><h3>Select all, then copy</h3><button class="btn sm" data-act="closeLayer">Close</button></div><textarea id="copybox" rows="14" readonly>${esc(t)}</textarea></div></div>`;
    const b = $('#copybox'); b.focus(); b.select();
  }
}

/* ---------- evidence + scoring ---------- */
function evalPairs(cid) {
  const m = M(cid), links = LINKS[cid], right = m.job === CANDS[cid].job;
  return m.pairs.map(([a, c]) => {
    if (a === 'trap' || c === 'trap') return { a, c, ok: false, why: 'Photo, colour and layout are not evidence. Use qualifications, experience, skills, attributes and requirements.' };
    if (!right) return { a, c, ok: false, why: 'This ad is not the best fit for the candidate.' };
    const ok = links.some(l => l[0] === a && l[1] === c);
    return { a, c, ok, why: ok ? 'Strong: the ad asks for it and the portfolio proves it.' : 'Not a direct link. Does the portfolio line really answer this ad line?' };
  });
}
const validCount = cid => evalPairs(cid).filter(p => p.ok).length;
const validTerms = cid => { const m = M(cid); return (m.locked && m.correct) ? m.terms.filter(t => JOBS[CANDS[cid].job].terms.includes(t)) : []; };
function scores() {
  let match = 0, ev = 0; const set = new Set();
  CIDS.forEach(id => { const m = M(id); if (m.locked && m.correct) { match += Math.max(.25, 1 - .25 * m.wrong); ev += Math.min(validCount(id), 3) / 3; validTerms(id).forEach(t => set.add(t)); } });
  return { match, ev, term: Math.min(5, set.size) };
}
const f1 = n => (Math.round(n * 10) / 10).toString();
const clozeDone = () => CLOZE.filter((c, i) => S.cloze[i] && S.cloze[i].ok).length;
const duelDone = () => DUELS.filter((d, i) => S.duel[i] && S.duel[i].ok).length;
function xpParts() {
  let mt = 0; CIDS.forEach(id => { const m = M(id); if (m.locked && m.correct) { mt += m.wrong === 0 ? 60 : m.wrong === 1 ? 40 : 20; mt += Math.min(validCount(id), 3) * 10 + Math.min(validTerms(id).length, 3) * 5; } });
  const f = S.fin;
  return { hunt: S.hunt.best, match: mt, spot: f.spotOk ? 20 : 0, vote: f.vote ? 10 : 0, twist: f.twist ? 100 : 0, verdict: f.submitted ? 100 : 0, exit: S.exit.used.length >= 3 ? 30 : 0 };
}
const xpTotal = () => Object.values(xpParts()).reduce((a, b) => a + b, 0);
const RANKS = [[0, 'Trainee Recruiter'], [150, 'Junior Recruiter'], [400, 'Senior HR Specialist'], [700, 'Chief Talent Partner']];
function rankOf(x) { let r = RANKS[0][1]; RANKS.forEach(([n, t]) => { if (x >= n) r = t; }); return r; }
function stageDone(id) {
  switch (id) {
    case 'start': return !!S.group.name.trim();
    case 'hunt': return S.hunt.solved >= HUNT_IDS.length;
    case 'match': return CIDS.every(c => M(c).locked && M(c).correct);
    case 'final': return S.fin.submitted;
    case 'report': return S.exit.used.length >= 3;
  } return false;
}
function updateHeader() {
  const x = xpTotal(), rk = rankOf(x), prev = updateHeader.px || 0, pr = updateHeader.pr;
  tween(prev, x, 700, v => $('#xp-n').textContent = Math.round(v)); updateHeader.px = x;
  $('#xp-rank').textContent = rk; if (pr && pr !== rk && x > prev) { burst($('.xp')); toast('Rank up: ' + rk + '!'); } updateHeader.pr = rk;
  $('#xp-bar').style.width = Math.min(100, Math.round(x / 9)) + '%';
  $$('.tab').forEach(t => t.classList.toggle('done', stageDone(t.dataset.id)));
}

/* ---------- timer ---------- */
const T = { left: 0, run: false, h: null, ac: null };
const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.max(0, s) % 60).padStart(2, '0');
function tDraw() { $$('.tdisp').forEach(e => e.textContent = mmss(T.left)); const g = $('#fab-go'); if (g) g.textContent = T.run ? 'Pause' : 'Start'; $$('.tgo').forEach(b => b.textContent = T.run ? 'Pause' : 'Start'); }
function tSet(min) { clearInterval(T.h); T.run = false; T.left = Math.round(min * 60); $('#fab').classList.remove('end'); tDraw(); }
function beep() { try { const ac = T.ac || new (window.AudioContext || window.webkitAudioContext)(); [0, .3, .6].forEach(d => { const o = ac.createOscillator(), g = ac.createGain(); o.connect(g); g.connect(ac.destination); o.frequency.value = 880; g.gain.value = .2; o.start(ac.currentTime + d); o.stop(ac.currentTime + d + .18); }); } catch (e) { } }
function tToggle() {
  try { T.ac = T.ac || new (window.AudioContext || window.webkitAudioContext)(); if (T.ac.state === 'suspended') T.ac.resume(); } catch (e) { }
  if (T.run) { clearInterval(T.h); T.run = false; tDraw(); return; }
  if (T.left <= 0) return;
  $('#fab').classList.remove('end'); T.run = true;
  T.h = setInterval(() => { T.left--; if (T.left <= 0) { T.left = 0; clearInterval(T.h); T.run = false; $('#fab').classList.add('end'); beep(); toast('Time is up!'); } tDraw(); }, 1000);
  tDraw();
}
function tStart(min) { tSet(min); tToggle(); }

/* ---------- navigation ---------- */
function drawTabs() {
  $('#tabs').innerHTML = STAGES.map((s, i) => `<button class="tab" data-act="go" data-id="${s.id}" ${S.stage === s.id ? 'aria-current="page"' : ''}><span class="n">${i + 1}</span>${esc(s.label)}</button>`).join('');
}
function go(id, scroll = true) {
  S.stage = id; save(); drawTabs();
  try { history.replaceState(null, '', '#' + id); } catch (e) { }
  if (!T.run) tSet(STAGES.find(s => s.id === id).min);
  render(); if (scroll) window.scrollTo({ top: 0 });
}
function banner(id, kicker, title, text, pills = []) {
  const st = STAGES.find(s => s.id === id); const rm = roleMap(id).filter(r => r.who.length);
  return `<section class="banner"><div class="kicker">${esc(kicker)}</div><h2>${esc(title)}</h2><p>${text}</p>
  <div class="row">${pills.map(p => `<span class="pill">${esc(p)}</span>`).join('')}<button class="btn sm ghost" style="color:inherit;border-color:rgba(255,255,255,.5)" data-act="tStart" data-v="${st.min}">Start ${st.min} min timer</button></div>
  ${rm.length ? `<div class="row small" style="opacity:.9">${rm.map(r => `<span><b>${esc(r.r)}:</b> ${esc(r.who.join(', '))}</span>`).join('<span aria-hidden="true">•</span>')}</div>` : ''}</section>`;
}

/* ---------- views ---------- */
function render() {
  const keep = $$('.pane').map(p => p.scrollTop);
  const v = $('#view');
  const fn = { start: vStart, hunt: vHunt, match: vMatch, final: vFinal, report: vReport }[S.stage];
  v.innerHTML = fn();
  $$('.pane').forEach((p, i) => { if (keep[i]) p.scrollTop = keep[i]; });
  if (S.stage === 'hunt') drawHunt();
  updateHeader(); tDraw(); postRender(v);
}

function caseFiles(label) {
  const items = [...Object.values(JOBS).map(j => ['Job ad', j.short + ': ' + j.role, j.img, j.color]), ...CIDS.map(c => ['Profile', c + '. ' + CANDS[c].name, CANDS[c].img, CANDS[c].color])];
  return `<div class="gallery">${items.map(([k, t, img, col]) => `<button class="gal" style="border-top:4px solid ${col}" data-act="poster" data-v="${esc(img)}" data-t="${esc(k + ' • ' + t)}"><img src="${img}" alt="${esc(k + ': ' + t)}" loading="lazy"><span><small class="muted">${k}</small><br>${esc(t)}</span></button>`).join('')}</div>`;
}
function vStart() {
  const rows = STAGES.slice(1, 4).map(s => `<tr><th>${esc(s.label.split(':')[0])}</th>${roleMap(s.id).map(r => `<td>${esc(r.who.join(', ')) || '<span class="muted">—</span>'}</td>`).join('')}</tr>`).join('');
  return `
  <section class="banner">
    <div class="kicker">DUE50132 Communicative English 3 • Job ads terminology</div>
    <h2>Case Files: decode the job market</h2>
    <p>Five job ads. Five candidate profiles. Your team hunts the language, then matches every candidate to the right job and proves it. Posters are your evidence, so open the Case Files whenever you need them.</p>
    <div class="row"><span class="pill">2 activities + bonus</span><span class="pill">Teams of 4 to 5</span><span class="pill">Combo, timer, power cards</span></div>
  </section>
  <section class="card"><h3>Your journey</h3><div style="padding:6px 8px 40px">${journey()}</div></section>
  <section class="card"><h3>Case Files (tap a poster to read it full size)</h3><p class="muted" style="margin:4px 0 12px">Everything you need is on these posters. You can reopen them any time with the Case Files button at the bottom left.</p>${caseFiles()}</section>
  <section class="card"><h3>The two activities</h3>
    <div class="steps" style="margin-top:12px">
      <div class="step"><b>Activity 1: Word Hunt</b><span>10 words, 10 definitions. Read a clue, pick the word, then tap the poster where you found it. Chain correct answers for a <mark>combo</mark>. Use power cards wisely.</span></div>
      <div class="step"><b>Activity 2: Match and Prove</b><span>Match each candidate to a job ad. Pin one line from the ad and one from the profile as evidence. First-try matches earn the most.</span></div>
      <div class="step"><b>Bonus: SD Dream World</b><span>An accounts job, three finalists and a contradiction in the ad. Spot it and decide.</span></div>
    </div>
    <p class="note" style="margin-top:12px"><b>Rule:</b> never match by photo or design colour. Use qualifications, experience, skills, attributes and requirements.</p>
  </section>
  <div class="grid2">
    <section class="card" style="display:grid;gap:12px;align-content:start"><h3>Your team</h3>
      <div class="field"><label for="g-name">Team name</label><input id="g-name" type="text" data-bind="group.name" value="${esc(S.group.name)}" placeholder="e.g. Audit Squad 3"></div>
      <div class="field"><label for="g-mem">Members (separate with commas)</label><textarea id="g-mem" rows="3" data-bind="group.members" data-rerole="1" placeholder="Aina, Daniel, Siti, Farisya">${esc(S.group.members)}</textarea></div>
      <div class="field"><label for="g-sec">Class, section and date</label><input id="g-sec" type="text" data-bind="group.section" value="${esc(S.group.section)}" placeholder="e.g. DPM5A • Week 3"></div>
    </section>
    <section class="card" style="display:grid;gap:10px;align-content:start"><h3>Roles rotate every round</h3>
      <p class="muted small">Everyone gets a turn at every job.</p>
      <div class="tablewrap"><table><thead><tr><th>Round</th>${ROLES.map(r => `<th>${esc(r.r)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
      <div class="small muted">${ROLES.map(r => `<b>${esc(r.r)}:</b> ${esc(r.d)}`).join(' • ')}</div>
    </section>
  </div>
  <div class="row"><button class="btn" data-act="go" data-id="hunt">Start Activity 1</button></div>`;
}

/* ---- Activity 1: Word Hunt ---- */
function huntSources(id) {
  const out = [];
  Object.values(JOBS).forEach(j => { if (j.terms.includes(id) || (HUNT_RX[id] && j.lines.some(l => HUNT_RX[id].test(l[1])))) out.push('job-' + j.id); });
  CIDS.forEach(c => { if (HUNT_RX[id] && CANDS[c].lines.some(l => HUNT_RX[id].test(l[1]))) out.push('cand-' + c); });
  return out;
}
const HU = { on: false, end: false, ids: [], order: [], i: 0, time: 240, combo: 0, maxCombo: 0, score: 0, ok: 0, awaiting: null, hidden: [], cards: { peek: 1, fifty: 1, freeze: 1 }, bad: null, h: null, flash: '' };
const mult = c => c >= 6 ? 3 : c >= 3 ? 2 : 1;
function huStart() {
  clearInterval(HU.h);
  Object.assign(HU, { on: true, end: false, ids: [...HUNT_IDS], order: shuffle(HUNT_IDS), i: 0, time: 240, combo: 0, maxCombo: 0, score: 0, ok: 0, awaiting: null, hidden: [], cards: { peek: 1, fifty: 1, freeze: 1 }, bad: null, flash: '' });
  HU.h = setInterval(() => { HU.time--; const e = $('#hu-time'); if (e) e.textContent = mmss(HU.time); const b = $('#hu-bar'); if (b) b.style.width = (HU.time / 240 * 100) + '%'; if (HU.time <= 0) huEnd(); }, 1000);
  drawHunt();
}
function huEnd() {
  clearInterval(HU.h); HU.on = false; HU.end = true;
  const bonus = HU.ok === HUNT_IDS.length ? Math.min(60, Math.max(0, HU.time)) : 0; HU.score += bonus; HU.bonus = bonus;
  if (HU.score > S.hunt.best) S.hunt.best = HU.score; if (HU.ok > S.hunt.solved) S.hunt.solved = HU.ok;
  save(); drawHunt(); updateHeader(); burst($('.hu-card') || $('#hu-area'));
}
function huAnswer(id) {
  if (!HU.on || HU.awaiting) return;
  const cur = HU.order[HU.i];
  if (id === cur) {
    HU.combo++; HU.maxCombo = Math.max(HU.maxCombo, HU.combo); const g = 10 * mult(HU.combo); HU.score += g; HU.ok++; HU.awaiting = cur; HU.flash = '+' + g + (mult(HU.combo) > 1 ? ' (combo ×' + mult(HU.combo) + ')' : '');
  } else { HU.combo = 0; HU.bad = id; HU.hidden.push(id); setTimeout(() => { HU.bad = null; drawHunt(); }, 450); HU.flash = 'Combo broken. Check the posters!'; }
  drawHunt();
}
function huSource(key) {
  const cur = HU.awaiting; if (!cur) return;
  const ok = huntSources(cur).includes(key);
  if (ok) { HU.score += 5; HU.flash = '+5 evidence spotted'; } else HU.flash = 'Not in that poster. Moving on.';
  next(); function next() { HU.awaiting = null; HU.hidden = []; HU.i++; if (HU.i >= HUNT_IDS.length) { huEnd(); return; } drawHunt(); }
}
function huCard(k) {
  if (!HU.on || !HU.cards[k] || HU.awaiting) return;
  const cur = HU.order[HU.i];
  if (k === 'peek') { const src = huntSources(cur)[0]; const img = src.startsWith('job-') ? JOBS[src.slice(4)].img : CANDS[src.slice(5)].img; HU.cards.peek--; openPoster(img, 'Peek: one place this word appears'); return; }
  if (k === 'fifty') { const wrong = shuffle(HUNT_IDS.filter(x => x !== cur && !HU.hidden.includes(x))); HU.hidden.push(...wrong.slice(0, 4)); HU.cards.fifty--; }
  if (k === 'freeze') { HU.time += 20; HU.cards.freeze--; HU.flash = '+20 seconds'; }
  drawHunt();
}
function drawHunt() {
  const a = $('#hu-area'); if (!a) return;
  if (!HU.on && !HU.end) { a.innerHTML = `<div class="note info"><b>How to play:</b> 4 minutes. A clue shows a meaning. Tap the matching word, then tap the poster where you found it. Correct answers in a row build a combo (×2 from 3, ×3 from 6). A wrong tap resets it. Tip: read the Case Files first.</div><div class="row"><button class="btn" data-act="huStart">Start Word Hunt</button><span class="pill">Best: ${S.hunt.best} XP</span><span class="pill">Words found: ${S.hunt.solved} / 10</span></div>`; return; }
  if (HU.end) { const all = HU.ok === HUNT_IDS.length; a.innerHTML = `<div class="hu-card" style="display:grid;gap:12px;text-align:center"><h3>${all ? 'Board cleared!' : 'Time up!'}</h3><div class="donuts" style="justify-items:center">${donut('hu-ok', HU.ok, 10, 'Words found', 'var(--ok)')}${donut('hu-cb', HU.maxCombo, 10, 'Best combo', 'var(--accent)')}${donut('hu-sc', Math.min(HU.score, 350), 350, 'Score (XP)', '#c2488a')}</div><p class="muted">${HU.score} XP this round${HU.bonus ? ' including a ' + HU.bonus + ' XP time bonus' : ''}. Best: ${S.hunt.best} XP.</p><div class="row" style="justify-content:center"><button class="btn" data-act="huStart">Play again (new order)</button><button class="btn ghost" data-act="go" data-id="match">Next: Activity 2</button></div></div>`; return; }
  const cur = HU.order[HU.i], t = T_BY[cur];
  const tray = HU.ids.map(id => { const done = HU.order.slice(0, HU.i + (HU.awaiting ? 1 : 0)).includes(id); const hid = HU.hidden.includes(id) && !done; return `<button class="chip hu-w ${done ? 'good' : ''} ${HU.bad === id ? 'nope shake' : ''}" data-act="huPick" data-id="${id}" ${done || hid ? 'disabled' : ''} style="${hid ? 'opacity:.25' : ''}">${esc(T_BY[id].term)}</button>`; }).join('');
  const posters = [...Object.values(JOBS).map(j => ['job-' + j.id, 'Ad', j.short, j.img]), ...CIDS.map(c => ['cand-' + c, 'Profile', c + '. ' + CANDS[c].name.split(' ')[0], CANDS[c].img])];
  const srcPicker = HU.awaiting ? `<div class="note ok"><b>Correct: ${esc(T_BY[HU.awaiting].term)}!</b> ${esc(HU.flash)}. Now: <b>which poster is it from?</b> (+5 XP)</div><div class="gallery">${posters.map(([k, kind, label, img]) => `<button class="gal" data-act="huSrc" data-id="${k}"><img src="${img}" alt="" loading="lazy"><span><small class="muted">${kind}</small><br>${esc(label)}</span></button>`).join('')}</div><div class="row"><button class="btn ghost sm" data-act="huSrc" data-id="skip">Skip this bonus</button></div>` : '';
  a.innerHTML = `<div class="row" style="justify-content:space-between"><span class="timer-big tn"><span id="hu-time">${mmss(HU.time)}</span></span><span class="pill">Word ${HU.i + 1} / 10</span><span class="pill ${HU.combo >= 3 ? 'ok' : ''}">Combo ×${mult(HU.combo)} (${HU.combo})</span><span class="pill">${HU.score} XP</span></div>
  <div class="hbar"><div class="ht"><i id="hu-bar" style="width:${HU.time / 240 * 100}%;background:var(--accent)"></i></div></div>
  <div class="note" style="font-size:1.15rem"><b>Clue:</b> ${esc(t.def)}.<br><span class="muted small">Find it in the job ads or the candidate profiles.</span></div>
  ${HU.awaiting ? '' : `<div class="row"><button class="btn ghost sm" data-act="huCard" data-id="peek" ${HU.cards.peek ? '' : 'disabled'}>Peek poster (${HU.cards.peek})</button><button class="btn ghost sm" data-act="huCard" data-id="fifty" ${HU.cards.fifty ? '' : 'disabled'}>Remove 4 wrong (${HU.cards.fifty})</button><button class="btn ghost sm" data-act="huCard" data-id="freeze" ${HU.cards.freeze ? '' : 'disabled'}>+20 seconds (${HU.cards.freeze})</button><span class="muted small">${esc(HU.flash || '')}</span></div><div class="chips">${tray}</div>`}
  ${srcPicker}`;
}
function vHunt() {
  const bank = HUNT_IDS.map(id => { const t = T_BY[id]; return `<div class="term"><b>${esc(t.term)}</b><span>${esc(t.def)}</span><span class="ex">“${esc(t.ex)}”</span></div>`; }).join('');
  return banner('hunt', 'Activity 1', 'Word Hunt', 'Ten words from the job ads and candidate profiles. Match each word to its definition, then prove where you found it.', ['10 words', 'Combo bonus', `${S.hunt.solved} / 10 found`]) + `
  <section class="card" style="display:grid;gap:12px"><h3>Play</h3><div id="hu-area" style="display:grid;gap:12px"></div></section>
  <section class="card" style="display:grid;gap:12px"><h3>Case Files</h3><p class="muted small">Read the posters before you start (or use the Case Files button any time). Tap to enlarge.</p>${caseFiles()}</section>
  <section class="card" style="display:grid;gap:12px"><h3>Word list (check after the game)</h3><div class="bank">${bank}</div></section>
  <div class="row"><button class="btn ghost" data-act="go" data-id="start">Back</button><button class="btn" data-act="go" data-id="match">Next: Activity 2</button></div>`;
}

/* ---- match ---- */
function lineList(arr, side, pending, usedIdx, trapText) {
  let out = '', last = '';
  arr.forEach(([sec, text], i) => {
    if (sec !== last) { out += `<div class="sec">${esc(sec)}</div>`; last = sec; }
    out += `<button class="ln ${pending === i ? 'sel' : ''} ${usedIdx.has(i) ? 'used' : ''}" data-act="${side === 'a' ? 'pickA' : 'pickC'}" data-i="${i}">${esc(text)}</button>`;
  });
  out += `<div class="sec">Not evidence?</div><button class="ln trap ${pending === 'trap' ? 'sel' : ''}" data-act="${side === 'a' ? 'pickA' : 'pickC'}" data-i="trap">${esc(trapText)}</button>`;
  return out;
}
function vMatch() {
  const sc = scores(); const done = CIDS.filter(c => M(c).locked && M(c).correct).length;
  const board = CIDS.map(c => { const m = M(c), C = CANDS[c]; const ok = m.locked && m.correct;
    return `<button class="cc ${ok ? 'locked' : ''}" data-act="cand" data-id="${c}" aria-pressed="${S.ui.cand === c}"><img class="thumb" src="${C.img}" alt=""><span><b>${c}. ${esc(C.name)}</b><small>${ok ? '✓ ' + esc(JOBS[m.job].short) : (m.job ? 'Working: ' + esc(JOBS[m.job].short) : 'Not matched yet')}</small></span></button>`; }).join('');
  const cid = S.ui.cand, C = CANDS[cid], m = M(cid), J = m.job ? JOBS[m.job] : null, ok = m.locked && m.correct;
  const taken = new Set(CIDS.filter(c => c !== cid).map(c => M(c).job).filter(Boolean));
  const jobs = Object.values(JOBS).map(j => `<button class="jb" style="border-left-color:${j.color}" data-act="job" data-id="${j.id}" aria-pressed="${m.job === j.id}" ${(ok || taken.has(j.id)) && m.job !== j.id ? 'disabled' : ''}><b>${esc(j.short)}</b><small>${esc(j.role)}</small></button>`).join('');
  let bench = '';
  if (J) {
    const ev = m.locked ? evalPairs(cid) : null;
    const usedA = new Set(m.pairs.map(p => p[0])), usedC = new Set(m.pairs.map(p => p[1]));
    const pairs = m.pairs.length ? m.pairs.map((p, i) => { const e = ev && ev[i]; const at = p[0] === 'trap' ? TRAP_AD : J.lines[p[0]][1], ct = p[1] === 'trap' ? TRAP_CAND : C.lines[p[1]][1];
      return `<div class="pair ${e ? (e.ok ? 'ok' : 'bad') : ''}"><span><b class="small muted">Job ad</b><br>${esc(at)}</span><span class="arr">→</span><span><b class="small muted">Portfolio</b><br>${esc(ct)}</span><button class="x" data-act="unpair" data-i="${i}" aria-label="Remove this pair">✕</button>${e ? `<span class="why ${e.ok ? '' : 'muted'}">${e.ok ? '✓ ' : '✕ '}${esc(e.why)}</span>` : ''}</div>`; }).join('') : '<p class="muted">No pairs yet. Tap a job-ad line, then the portfolio line that proves it.</p>';
    const vc = ev ? ev.filter(e => e.ok).length : 0;
    const termChips = TERMS.map(t => { const on = m.terms.includes(t.id); const good = ok && on && J.terms.includes(t.id); const nope = ok && on && !J.terms.includes(t.id); return `<button class="chip ${good ? 'good' : ''} ${nope ? 'nope' : ''}" data-act="term" data-id="${t.id}" aria-pressed="${on}" title="${esc(t.def)}">${esc(t.term)}</button>`; }).join('');
    const first = ev ? ev.find(e => e.ok) : null;
    bench = `
    <div class="cols">
      <div class="pane"><h4 style="color:${J.color}">Job ad: ${esc(J.co)}<br><span class="muted small">${esc(J.role)} • ${esc(J.loc)}</span></h4>${lineList(J.lines, 'a', S.ui.pa, usedA, TRAP_AD)}</div>
      <div class="pane"><h4 style="color:${C.color}">Portfolio: ${esc(C.name)}<br><span class="muted small">${esc(C.tag)}</span></h4>${lineList(C.lines, 'c', S.ui.pc, usedC, TRAP_CAND)}</div>
    </div>
    <div><h4>Pinned evidence pairs (${m.pairs.length})</h4><p class="muted small" style="margin:2px 0 8px">Tap one line on each side to pin a pair. Aim for 3 strong pairs.</p><div class="pairs">${pairs}</div></div>
    <div><h4>Terms you can see in this job ad</h4><p class="muted small" style="margin:2px 0 8px">Pick up to 3 terms from the ad that support your match.</p><div class="chips">${termChips}</div></div>
    ${ok ? `<div class="note ok"><b>Locked.</b> Strong pairs: ${vc} / 3. Terms that appear in this ad: ${validTerms(cid).length}. ${vc < 3 ? 'Pin more strong pairs, then press Re-check.' : 'Full evidence marks for this candidate.'}</div><div class="sentence">We match Candidate ${cid} with the ${esc(J.short)} ad because ${first ? 'the job ad requires “' + esc(J.lines[first.a][1]) + '”, and the candidate has “' + esc(C.lines[first.c][1]) + '”.' : '…'}</div>` : (m.msg ? `<div class="note bad">${esc(m.msg)}</div>` : '')}
    <div class="row"><button class="btn ${ok ? '' : 'ok'}" data-act="lock">${ok ? 'Re-check evidence' : 'Lock this match'}</button><button class="btn ghost" data-act="poster" data-v="${J.img}" data-t="${esc(J.short + ': ' + J.role)}">View job ad poster</button></div>`;
  } else {
    bench = `<div class="note info">${m.msg ? esc(m.msg) + '<br>' : ''}Choose the job ad you think fits ${esc(C.name)}. You only get full marks for first-try matches, so read before you tap.</div>`;
  }
  return banner('match', 'Activity 2', 'Match and Prove', 'Open the Case Files, then pick the best job ad for each candidate. Then prove it: pin one line from the job ad together with the portfolio line that answers it.', [`${done} / 5 locked`, 'Evidence from BOTH sides']) + `
  <section class="card" style="display:grid;gap:12px"><h3>Match map</h3><p class="muted small">Tap a candidate. Lines draw in when you lock a match; thicker lines mean stronger evidence.</p>${matchWeb()}<h3>Candidates</h3><div class="board">${board}</div>
    <div class="score"><div class="sc"><small>Correct matching</small><b>${f1(sc.match)} / 5</b></div><div class="sc"><small>Clear evidence</small><b>${f1(sc.ev)} / 5</b></div><div class="sc"><small>Terminology use</small><b>${sc.term} / 5</b></div><div class="sc"><small>Presentation and teamwork</small><b>Lecturer</b></div></div></section>
  <section class="card" style="display:grid;gap:14px"><div class="row" style="justify-content:space-between;align-items:flex-start"><div class="row" style="flex-wrap:nowrap"><img class="thumb" src="${C.img}" alt=""><div><h3>Candidate ${cid}: ${esc(C.name)}</h3><span class="muted">${esc(C.tag)}</span></div></div><div class="row">${ring('ev-' + cid, Math.min(ok ? validCount(cid) : m.pairs.length, 3) / 3, 'Evidence strength', ok ? 'var(--ok)' : 'var(--accent)', 72, Math.min(ok ? validCount(cid) : m.pairs.length, 3) + '/3')}<span class="muted small">${ok ? 'Strong pairs' : 'Pinned pairs'}</span><button class="btn ghost sm" data-act="poster" data-v="${C.img}" data-t="Candidate ${cid}: ${esc(C.name)}">View portfolio poster</button></div></div>
    <div><h4>Step 1. Choose the job ad</h4><div class="jobs" style="margin-top:8px">${jobs}</div></div>${bench}</section>
  <div class="row"><button class="btn ghost" data-act="go" data-id="hunt">Back</button><button class="btn" data-act="go" data-id="final">Next: Bonus, SD Dream World</button></div>`;
}

/* ---- final ---- */
function totalsMatrix() {
  const f = S.fin; const out = { sarah: 0, amir: 0, aisyah: 0 };
  MATRIX.forEach(r => { const w = f.weights[r.id] === 2 ? 2 : 1; Object.keys(out).forEach(k => { const v = f.rate[r.id + '|' + k]; if (v !== undefined) out[k] += w * v; }); });
  return out;
}
function mxMax() { return MATRIX.reduce((n, r) => n + (S.fin.weights[r.id] === 2 ? 4 : 2), 0); }
function vFinal() {
  const f = S.fin; const A = SD_AD;
  const adLine = (t, i) => { const sel = f.spot.includes(i); const cls = f.spotOk && SD_AD.trap.includes(i) ? 'trapok' : (sel ? 'sel' : ''); return `<button class="adl ${cls}" data-act="spot" data-i="${i}">${esc(t)}</button>`; };
  const fin = Object.values(FINALISTS).map(c => {
    const asked = f.asked[c.id];
    const qs = HOT_Q.map((h, i) => `<button class="chip" data-act="ask" data-id="${c.id}" data-i="${i}" aria-pressed="${asked.includes(i)}" ${(!asked.includes(i) && asked.length >= 2) ? 'disabled' : ''}>${esc(h.q)}</button>`).join('');
    const ans = asked.map(i => `<div class="qa"><b>${esc(HOT_Q[i].q)}</b><i>“${esc(HOT_Q[i].a[c.id])}”</i></div>`).join('');
    return `<div class="fin" style="--c:${c.color}"><div class="row" style="justify-content:space-between"><h3>${esc(c.name)}</h3><span class="pill">${c.age}</span></div><ul>${c.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
      <div><b class="small">Hot seat (${asked.length} / 2 questions)</b><div class="chips" style="margin-top:6px">${qs}</div></div>${ans}
      ${f.twist ? `<div class="twist"><b class="small">🔓 Confidential HR check (simulated)</b><div class="st"><b>Verified strength:</b> ${esc(c.strength)}</div><div class="fl"><b>Red flag:</b> ${esc(c.flag)}</div></div>` : ''}</div>`;
  }).join('');
  const tot = totalsMatrix(); const best = Object.entries(tot).sort((a, b) => b[1] - a[1])[0];
  const names = { sarah: 'Sarah Lim', amir: 'Amir Hakim', aisyah: 'Aisyah Rahman' };
  const mx = MATRIX.map(r => `<tr><td>${esc(r.c)}</td><td class="c"><button class="wbtn" data-act="weight" data-id="${r.id}" aria-pressed="${f.weights[r.id] === 2}">${f.weights[r.id] === 2 ? 'Essential ×2' : 'Advantage ×1'}</button></td>${Object.keys(names).map(k => { const v = f.rate[r.id + '|' + k]; return `<td class="c"><button class="cell" data-act="rate" data-id="${r.id}" data-k="${k}" ${v !== undefined ? `data-v="${v}"` : ''} aria-label="${esc(r.c)} for ${names[k]}">${v === 2 ? '✓' : v === 1 ? '~' : v === 0 ? '✗' : '·'}</button></td>`; }).join('')}</tr>`).join('');
  const hireOpts = ['', 'sarah', 'amir', 'aisyah', 'readvertise'].map(v => `<option value="${v}" ${f.hire === v ? 'selected' : ''}>${v === '' ? '-- Select final decision --' : v === 'readvertise' ? 'Re-advertise the vacancy' : names[v]}</option>`).join('');
  const mism = f.hire && f.hire !== 'readvertise' && best[1] > 0 && best[0] !== f.hire;
  return banner('final', 'Bonus', 'The SD Dream World Challenge', 'One vacancy, three finalists, and a job ad that does not agree with itself. Read closely, interview wisely, then make the call and defend it.', ['1 vacancy', 'Hot seat: 2 questions per finalist', 'Confidential twist']) + `
  <section class="card" style="display:grid;gap:12px"><h3>Step 1. Read the job ad and spot the trap</h3><p class="muted">Two requirements in this ad pull in opposite directions. Tap the two lines that conflict, then press Check.</p>
    <div class="ad"><header><span class="small" style="opacity:.85">Educational sample job advertisement</span><h3>${esc(A.role)}</h3><span>${esc(A.co)} • ${esc(A.loc)} • Full-time</span></header>
      <div class="body"><div><b>Key responsibilities</b><ul style="margin:6px 0 0;padding-left:18px">${A.resp.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
      <div><b>Requirements</b><div style="margin-top:6px">${A.req.map(adLine).join('')}</div></div>
      <div><b>Remuneration and details</b><ul style="margin:6px 0 0;padding-left:18px">${A.pay.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div></div></div>
    <div class="row"><button class="btn" data-act="spotCheck">Check my two lines</button>${f.spotOk ? '<span class="pill ok">Trap found +20 XP</span>' : ''}</div>
    ${f.spotOk ? '<div class="note ok"><b>Right.</b> “Fresh graduates are strongly encouraged” says no experience is needed, but “Minimum 1 year working experience in accounts is required” says it is. In real life you would ask the hiring manager. In this simulation your panel must decide which line matters more, and explain why.</div>' : ''}</section>
  <section class="card" style="display:grid;gap:12px"><h3>Step 2. Meet the three finalists</h3>
    <img src="assets/sd-finalists.webp" alt="Candidate comparison board for the Account Assistant vacancy" style="width:100%;border-radius:12px" loading="lazy">
    <div class="note info small">Initial vote first. Based only on the public resumes, who is your panel's number one pick?</div>
    <div class="chips">${Object.keys(names).map(k => `<button class="chip" data-act="vote" data-id="${k}" aria-pressed="${f.vote === k}" ${f.twist ? 'disabled' : ''}>${names[k]}</button>`).join('')}</div>
    <div class="grid3">${fin}</div>
    <div class="row"><button class="btn" data-act="twist" ${f.twist ? 'disabled' : ''}>${f.twist ? 'HR check unlocked' : '🔓 Unlock the confidential HR check (+100 XP)'}</button>${!f.vote && !f.twist ? '<span class="muted small">Cast your initial vote first.</span>' : ''}</div></section>
  ${f.twist ? `<section class="card" style="display:grid;gap:12px"><h3>Step 3. Decision matrix</h3><p class="muted">Tap a weight to mark each criterion Essential (×2) or Advantage (×1). Tap a cell to rate: ✓ meets (2), ~ partly (1), ✗ does not (0).</p>
    <div class="tablewrap"><table class="mx"><thead><tr><th>Criterion</th><th>Weight</th>${Object.values(names).map(n => `<th class="c">${esc(n)}</th>`).join('')}</tr></thead><tbody>${mx}<tr class="win"><td colspan="2">Weighted total</td>${Object.keys(names).map(k => `<td class="c tn">${tot[k]}</td>`).join('')}</tr></tbody></table></div>
    <div class="grid2" style="align-items:center"><div>${radar(Object.keys(names).map(k => ({ id: k, color: FINALISTS[k].color, vals: MATRIX.map(r => (f.rate[r.id + '|' + k] || 0) / 2) })))}<div class="row small" style="justify-content:center">${Object.keys(names).map(k => `<span><i class="sw" style="background:${FINALISTS[k].color}"></i>${names[k]}</span>`).join('')}</div></div><div style="display:grid;gap:10px"><h4>Weighted totals</h4>${Object.keys(names).map(k => bar('fb-' + k, mxMax() ? tot[k] / mxMax() * 100 : 0, FINALISTS[k].color, names[k], tot[k] + ' / ' + mxMax())).join('')}</div></div>
    ${best[1] > 0 ? `<div class="note info small">Your matrix currently leads with <b>${names[best[0]]}</b>. A matrix helps your thinking, but you must still explain your choice.</div>` : ''}</section>
  <section class="card" style="display:grid;gap:12px"><h3>Step 4. Hiring committee verdict</h3>
    <div class="field"><label for="f-hire">1. Final decision</label><select id="f-hire" data-bind="fin.hire">${hireOpts}</select></div>
    ${mism ? '<div class="note">Your matrix leader and your final choice are different. Say why in your defence.</div>' : ''}
    <div class="field"><label for="f-contra">2. Resolve the job-ad contradiction</label><textarea id="f-contra" data-bind="fin.contra" placeholder="The ad says… but it also says… Our panel decided that… because…">${esc(f.contra)}</textarea></div>
    <div class="field"><label for="f-def">3. Defend your choice using evidence from the job ad AND the portfolio / HR check</label><textarea id="f-def" data-bind="fin.defence" placeholder="The job ad requires… The candidate has… The verified strength is… The risk is… but…">${esc(f.defence)}</textarea></div>
    <div class="field"><label for="f-plan">4. Fix the red flag: 30-day onboarding plan</label><textarea id="f-plan" data-bind="fin.plan" placeholder="Week 1… Week 2… Our supervisor will… We will check progress by…">${esc(f.plan)}</textarea></div>
    <div class="row"><button class="btn ok" data-act="submitFinal">Submit final verdict (+100 XP)</button>${f.submitted ? '<span class="pill ok">Submitted</span>' : ''}</div>
    ${f.submitted ? '<div class="note ok"><b>Verdict locked.</b> There is no single correct hire. Your lecturer will look for: evidence from both sides, a clear way through the contradiction, and a realistic plan for the red flag. Be ready to defend it aloud.</div>' : ''}</section>` : ''}
  <div class="row"><button class="btn ghost" data-act="go" data-id="match">Back</button><button class="btn" data-act="go" data-id="report">Next: Report and Exit Ticket</button></div>`;
}

/* ---- report ---- */
function tableRows() {
  return CIDS.map(c => { const m = M(c), C = CANDS[c], J = m.job ? JOBS[m.job] : null; const ev = (m.locked && m.correct) ? evalPairs(c).filter(e => e.ok).slice(0, 3) : [];
    return { c, name: C.name, job: J ? `${J.short}: ${J.role}` : '—', ad: ev.map(e => J.lines[e.a][1]).join('; ') || '—', port: ev.map(e => C.lines[e.c][1]).join('; ') || '—', terms: (m.locked && m.correct) ? m.terms.filter(t => JOBS[C.job].terms.includes(t)).map(t => T_BY[t].term).join(', ') || '—' : '—' }; });
}
function tableText() {
  const g = S.group; const sc = scores();
  return `JOB MATCH CHALLENGE (DUE50132)\nGroup: ${g.name || '-'} | ${g.section || '-'}\nMembers: ${g.members || '-'}\n\n` + tableRows().map(r => `Candidate ${r.c} (${r.name}) -> ${r.job}\n  Evidence from job ad: ${r.ad}\n  Evidence from portfolio: ${r.port}\n  Terminology used: ${r.terms}`).join('\n\n') + `\n\nAuto-score: Matching ${f1(sc.match)}/5, Evidence ${f1(sc.ev)}/5, Terminology ${sc.term}/5`;
}
function reportText() {
  const f = S.fin, names = { sarah: 'Sarah Lim', amir: 'Amir Hakim', aisyah: 'Aisyah Rahman', readvertise: 'Re-advertise the vacancy' };
  return tableText() + `\n\nSD DREAM WORLD (Account Assistant)\nInitial vote: ${names[f.vote] || '-'}\nFinal decision: ${names[f.hire] || '-'}\nContradiction: ${f.contra || '-'}\nDefence: ${f.defence || '-'}\n30-day plan: ${f.plan || '-'}\n\nEXIT TICKET\nTerms used: ${S.exit.used.map(t => T_BY[t].term).join(', ') || '-'}\nTerm to practise: ${S.exit.practise ? T_BY[S.exit.practise].term : '-'}\nMy sentence: ${S.exit.sentence || '-'}` + (S.judge.length ? '\n\nJUDGE CARDS\n' + S.judge.map(j => `${j.group}: ${j.r.join('/')} = ${j.r.reduce((a, b) => a + b, 0)}/20. Q: ${j.q}`).join('\n') : '');
}
function vReport() {
  const sc = scores(); const rows = tableRows(); const auto = sc.match + sc.ev + sc.term;
  const trs = rows.map(r => `<tr><td><b>${r.c}</b> ${esc(r.name)}</td><td>${esc(r.job)}</td><td>${esc(r.ad)}</td><td>${esc(r.port)}</td><td>${esc(r.terms)}</td></tr>`).join('');
  const used = new Set(S.exit.used);
  const chips = TERMS.map(t => `<button class="chip" data-act="exitTerm" data-id="${t.id}" aria-pressed="${used.has(t.id)}">${esc(t.term)}</button>`).join('');
  const prac = TERMS.map(t => `<option value="${t.id}" ${S.exit.practise === t.id ? 'selected' : ''}>${esc(t.term)}</option>`).join('');
  const x = xpParts();
  return banner('report', 'Final', 'Report and Exit Ticket', 'Copy your group table to Telegram, Padlet or Google Form, then finish with your exit ticket.', [`Auto-score ${f1(auto)} / 15`, `${xpTotal()} Arena XP`]) + `
  <section class="card" style="display:grid;gap:12px"><h3>Your journey</h3><div style="padding:6px 8px 40px">${journey()}</div><div class="donuts">${donut('dn-m', +f1(sc.match), 5, 'Correct matching', 'var(--accent)', 1)}${donut('dn-e', +f1(sc.ev), 5, 'Clear evidence', 'var(--ok)', 1)}${donut('dn-t', sc.term, 5, 'Terminology use', '#c2488a')}</div></section>
  <section class="card" style="display:grid;gap:12px"><h3>Group output table</h3><p class="muted">Built from the evidence you pinned. Short evidence is better than long paragraphs.</p>
    <div class="tablewrap"><table><thead><tr><th>Candidate</th><th>Suitable job ad</th><th>Evidence from job ad</th><th>Evidence from portfolio</th><th>Terminology used</th></tr></thead><tbody>${trs}</tbody></table></div>
    <div class="score"><div class="sc"><small>Correct matching</small><b>${f1(sc.match)} / 5</b></div><div class="sc"><small>Clear evidence</small><b>${f1(sc.ev)} / 5</b></div><div class="sc"><small>Terminology use</small><b>${sc.term} / 5</b></div><div class="sc"><small>Presentation and teamwork</small><b>Lecturer</b></div></div>
    <div class="row"><button class="btn ok" data-act="sync">Save to class sheet</button><button class="btn" data-act="copy" data-v="table">Copy group table</button><button class="btn ghost" data-act="copy" data-v="full">Copy full report</button></div>
    <p class="muted small">Tip: you can also take a screenshot of this page as proof of completion.</p></section>
  <section class="card" style="display:grid;gap:12px"><h3>Exit ticket</h3><p class="muted">Pick 3 job-ad terms you used today, then 1 term you still want to practise.</p>
    <div class="row"><button class="btn sm ghost" data-act="exitAuto">Suggest from my work</button><span class="pill">${S.exit.used.length} / 3 chosen</span></div><div class="chips">${chips}</div>
    <div class="field"><label for="x-prac">Term I still want to practise</label><select id="x-prac" data-bind="exit.practise"><option value="">-- Choose one --</option>${prac}</select></div>
    <div class="field"><label for="x-sen">Write one sentence using that term</label><input id="x-sen" type="text" data-bind="exit.sentence" value="${esc(S.exit.sentence)}" placeholder="e.g. The company offers a 3-month probation period."></div></section>
  <section class="card flat" style="display:grid;gap:8px"><h3>Arena XP breakdown</h3>${[['Word Hunt', x.hunt, 350], ['Matches', x.match, 525], ['Spot the trap', x.spot, 20], ['Initial vote', x.vote, 10], ['HR twist', x.twist, 100], ['Final verdict', x.verdict, 100], ['Exit ticket', x.exit, 30]].map(([l, v, mx], i) => bar('xb' + i, v / mx * 100, 'var(--accent)', l, v + ' / ' + mx)).join('')}
    <div class="row"><button class="btn sm ghost" data-act="reset">Clear this device and start over</button></div></section>
  <div class="row"><button class="btn ghost" data-act="go" data-id="final">Back</button></div>`;
}

/* ---------- overlays: posters + lecturer ---------- */
function openPoster(src, title) {
  $('#layer').innerHTML = `<div class="modal" data-act="closeLayerBg"><div class="sheet"><div class="head"><h3>${esc(title)}</h3><button class="btn sm" data-act="closeLayer">Close</button></div><img class="poster" src="${esc(src)}" alt="${esc(title)}"></div></div>`;
}
const LT = { tab: 'time', co: 0, reveal: false, order: shuffle(CLOZE.map((_, i) => i)) };
function loadL() { try { const j = JSON.parse(localStorage.getItem(LS_L)); if (Array.isArray(j)) return j; } catch (e) { } return []; }
let LG = loadL(); const saveL = () => { try { localStorage.setItem(LS_L, JSON.stringify(LG)); } catch (e) { } };
function openLecturer() { LT.open = true; drawLecturer(); }
function drawLecturer() {
  const tabs = [['time', 'Timer and call-out'], ['key', 'Answer key'], ['score', 'Scoring'], ['board', 'Live board'], ['db', 'Database'], ['plan', 'Plan']];
  let body = '';
  if (LT.tab === 'time') {
    const i = LT.order[LT.co % LT.order.length], c = CLOZE[i]; const opts = shuffle([c.a, ...c.d], seeded(i + 3));
    body = `<div style="display:grid;gap:12px"><div class="card flat" style="display:grid;gap:10px;text-align:center"><div class="timer-big tdisp" style="font-size:clamp(3rem,10vw,6rem)">${mmss(T.left)}</div>
      <div class="row" style="justify-content:center"><button class="btn tgo" data-act="tToggle">${T.run ? 'Pause' : 'Start'}</button><button class="btn ghost" data-act="tReset">Reset</button>${[2, 5, 10, 15, 20, 25].map(m => `<button class="btn ghost sm" data-act="tStart" data-v="${m}">${m} min</button>`).join('')}</div></div>
      <div class="card flat" style="display:grid;gap:12px"><div class="row" style="justify-content:space-between"><h3>Call-out cards</h3><span class="muted small">Groups hold up A, B, C or D on mini whiteboards or fingers. Reveal, then ask one group to justify.</span></div>
      <div class="callout">${esc(c.s).replace('___', '<mark>_______</mark>')}</div>
      <div class="grid2" style="gap:10px">${opts.map((id, k) => `<div class="card" style="padding:14px;font-size:1.3rem;font-weight:700;${LT.reveal && id === c.a ? 'border-color:var(--ok);background:var(--ok-bg)' : ''}"><span class="muted">${String.fromCharCode(65 + k)}.</span> ${esc(T_BY[id].term)}</div>`).join('')}</div>
      ${LT.reveal ? `<div class="note ok"><b>${esc(T_BY[c.a].term)}</b>: ${esc(T_BY[c.a].def)}. <i>${esc(c.src)}</i></div>` : ''}
      <div class="row"><button class="btn" data-act="coReveal">${LT.reveal ? 'Hide answer' : 'Reveal answer'}</button><button class="btn ghost" data-act="coNext">Next card</button></div></div></div>`;
  } else if (LT.tab === 'key') {
    body = `<div style="display:grid;gap:10px">${CIDS.map(c => { const C = CANDS[c], J = JOBS[C.job]; const top = LINKS[c].slice(0, 5).map(([a, p]) => `<li>${esc(J.lines[a][1])} <b>↔</b> ${esc(C.lines[p][1])}</li>`).join(''); return `<div class="card flat"><div class="row"><img class="thumb" src="${C.img}" alt=""><div><h3>${c}. ${esc(C.name)} → ${esc(J.short)}: ${esc(J.role)}</h3><span class="muted small">Terms in this ad: ${J.terms.map(t => T_BY[t].term).join(', ')}</span></div></div><ul style="margin:8px 0 0;padding-left:18px;display:grid;gap:3px;font-size:.92rem">${top}</ul></div>`; }).join('')}
      <div class="card flat"><h3>Likely mix-ups</h3><ul style="margin:6px 0 0;padding-left:18px;font-size:.94rem;display:grid;gap:4px"><li><b>B vs E:</b> both know Canva. Alya (fresh Diploma in Marketing, campaign records) fits NovaSpark. Farisya (CapCut, TikTok, 5-month social media internship) fits PixelBloom.</li><li><b>C vs D:</b> both hold a business diploma. Daniel has cold calls, KPI, own car, willing to travel. Siti has filing, minutes, Microsoft Office.</li><li><b>A:</b> the only SPM candidate. BrightMart asks for SPM or Certificate and welcomes school leavers.</li></ul></div>
      <div class="card flat"><h3>SD Dream World: discussion notes (no single right answer)</h3><ul style="margin:6px 0 0;padding-left:18px;font-size:.94rem;display:grid;gap:4px"><li><b>The trap:</b> “Fresh graduates strongly encouraged” vs “Minimum 1 year working experience in accounts required”. Good panels name it, then choose which line they treat as essential.</li><li><b>Sarah:</b> fits fresh-graduate intent, immediate start, fluent Mandarin, basic Autocount. Risk: last-minute panic, no month-end experience. Fix: buddy with the Senior Accountant, posting checklist, supervised month-end.</li><li><b>Amir:</b> meets the 1-year rule with SQL Accounting. Risk: lateness, skipped second checks, 1-month notice vs “within 2 weeks”. Fix: two-person check, deadline calendar, negotiate start date.</li><li><b>Aisyah:</b> strong reliability, but her year is logistics, not accounts, and no Autocount. Hardest to defend against the essential line. Fix would need formal accounting training.</li><li><b>Mark for:</b> evidence from both sides, honest use of the contradiction, and a realistic 30-day plan.</li></ul></div></div>`;
  } else if (LT.tab === 'score') {
    const rows = [...LG].sort((a, b) => b.m.reduce((x, y) => x + y, 0) - a.m.reduce((x, y) => x + y, 0)).map(g => { const i = LG.indexOf(g); return `<div class="card flat" style="display:grid;gap:8px"><div class="row" style="justify-content:space-between"><b>${esc(g.n)}</b><span><b class="tn">${g.m.reduce((x, y) => x + y, 0)} / 20</b> <button class="btn sm ghost" data-act="lgDel" data-i="${i}" aria-label="Remove group">✕</button></span></div>${['Correct matching', 'Clear evidence', 'Terminology use', 'Presentation and teamwork'].map((c, k) => `<div class="rng"><label for="lg${i}-${k}">${c}</label><div class="row" style="flex-wrap:nowrap"><input id="lg${i}-${k}" type="range" min="0" max="5" step="0.5" value="${g.m[k]}" data-act="lgRange" data-i="${i}" data-k="${k}"><b class="tn" id="lgv${i}-${k}">${g.m[k]}</b></div></div>`).join('')}</div>`; }).join('');
    body = `<div style="display:grid;gap:12px"><div class="row"><input id="lg-new" type="text" placeholder="New group name" style="flex:1;min-width:180px"><button class="btn" data-act="lgAdd">Add group</button><button class="btn ghost" data-act="lgLoad">Load groups from sheet</button><button class="btn ghost" data-act="lgSave">Save scores to sheet</button><button class="btn ghost" data-act="lgCopy">Copy leaderboard</button></div>
      <p class="muted small">Loading from the sheet pre-fills the three auto-scored marks; you add Presentation and teamwork. Rubric: 5 + 5 + 5 + 5 = 20 marks.</p>${rows || '<p class="muted">No groups yet.</p>'}</div>`;
  } else if (LT.tab === 'board') {
    const src = LT.demo ? DB.demo : (DB.board || []);
    const rows = src.map(r => ({ ...r, t: r.scored ? +r.total : +r.auto })).sort((a, b) => b.t - a.t || b.xp - a.xp);
    body = `<div style="display:grid;gap:12px"><div class="row"><button class="btn" data-act="boardLoad">Refresh from sheet</button><button class="btn ghost" data-act="boardDemo">${LT.demo ? 'Stop demo' : 'Preview with demo groups'}</button><span class="pill">${LT.demo ? 'Demo data' : (DB.poll ? 'Auto-refresh every 8 s' : 'Not refreshing')}</span></div>
      ${rows.length ? rows.map((r, i) => `<div class="card flat" style="display:grid;gap:8px"><div class="row" style="justify-content:space-between"><b style="font-size:1.2rem">#${i + 1} ${esc(r.group)}</b><span class="muted small">${esc(r.section || '')}</span></div>${bar('bd-' + r.group + '-m', r.t / 20 * 100, 'var(--accent)', r.scored ? 'Marks (scored)' : 'Marks (auto so far)', f1(r.t) + ' / 20')}${bar('bd-' + r.group + '-x', Math.min(100, r.xp / 9), 'var(--ok)', 'Arena XP', r.xp)}</div>`).join('') : '<div class="note info">No groups yet. Groups appear here once they enter a group name and the sheet is connected.</div>'}</div>`;
  } else if (LT.tab === 'db') {
    body = `<div style="display:grid;gap:12px"><div class="note info">Students' tablets save to your Google Sheet through an Apps Script web app. Set the URL once in <b>config.js</b> (for every student device). The fields below apply to this device only and are for you.</div>
      <div class="field"><label for="db-url">Web App URL</label><input id="db-url" type="text" value="${esc(lsGet('jma-db-url') || (window.JMA_CONFIG || {}).url || '')}" placeholder="https://script.google.com/macros/s/…/exec"></div>
      <div class="grid2"><div class="field"><label for="db-code">Class code</label><input id="db-code" type="text" value="${esc(dbCode())}" placeholder="same as CLASS_CODE in Code.gs"></div><div class="field"><label for="db-pin">Lecturer PIN</label><input id="db-pin" type="text" value="${esc(dbPin())}" placeholder="same as LECTURER_PIN in Code.gs"></div></div>
      <div class="row"><button class="btn" data-act="dbSave">Save on this device</button><button class="btn ghost" data-act="dbTest">Test connection</button></div>
      <div class="card flat"><h3>What gets recorded</h3><ul style="margin:6px 0 0;padding-left:18px;display:grid;gap:4px;font-size:.94rem"><li><b>Groups:</b> one row per group with XP, auto-marks, rounds done, final decision.</li><li><b>Matches:</b> one row per candidate with the job chosen, wrong attempts, strong pairs, evidence and terms.</li><li><b>Verdicts:</b> SD Dream World vote, decision, contradiction, defence and 30-day plan.</li><li><b>Judge:</b> peer judge cards. <b>Scores:</b> your final rubric marks.</li></ul></div></div>`;
  } else {
    body = `<div style="display:grid;gap:12px"><div class="card flat"><h3>Face-to-face moves that make it active</h3><ul style="margin:8px 0 0;padding-left:18px;display:grid;gap:6px"><li><b>Gallery walk:</b> print the 5 job ads on one wall and the 5 profiles on another. Teams walk, underline key words, then play Word Hunt.</li><li><b>Team race:</b> all teams press Start together in Word Hunt. Compare combos on the Live board.</li><li><b>Stand-up call-out:</b> use the call-out cards. Teams show A to D. Wrong teams sit, right teams defend.</li><li><b>Swap and challenge:</b> after locking a match, send one member to another team to challenge their evidence.</li><li><b>Hot-seat role-play:</b> in the Bonus, three volunteers read the finalist answers aloud while the panel interviews them.</li></ul></div>
      <div class="card flat"><h3>Suggested timing (about 100 minutes)</h3><div class="timeline">${[['5', 'Briefing and team set-up'], ['15', 'Activity 1: Word Hunt'], ['35', 'Activity 2: Match and Prove, then 2-minute defence per group'], ['25', 'Bonus: SD Dream World'], ['5', 'Report and exit ticket']].map(([a, b]) => `<div class="tl"><b>${a} min</b><span>${b}</span></div>`).join('')}</div></div>
      <div class="card flat"><h3>Rubric (20 marks)</h3><p>Correct matching 5 • Clear evidence 5 • Terminology use 5 • Presentation and teamwork 5. The app auto-scores the first three from each group's own device to help you check; you decide the final marks.</p></div></div>`;
  }
  if (!LT.open) return;
  $('#layer').innerHTML = `<div class="modal"><div class="sheet"><div class="head"><h3>Lecturer panel</h3><button class="btn sm" data-act="closeLayer">Close</button></div><div class="ltabs">${tabs.map(([id, l]) => `<button class="chip" aria-pressed="${LT.tab === id}" data-act="ltab" data-id="${id}">${l}</button>`).join('')}</div>${body}</div></div>`;
  postRender($('#layer'));
}
function stopPoll() { clearInterval(DB.poll); DB.poll = null; }
function startPoll() { stopPoll(); if (!dbUrl() || LT.demo) return; DB.poll = setInterval(async () => { if (!LT.open || LT.tab !== 'board') { stopPoll(); return; } if (await dbLoadBoard()) drawLecturer(); }, 8000); }

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act, d = el.dataset;
  const cid = S.ui.cand;
  switch (a) {
    case 'go': go(d.id); break;
    case 'tToggle': tToggle(); break;
    case 'tPlus': T.left += 60; tDraw(); break;
    case 'tReset': tSet(STAGES.find(s => s.id === S.stage).min); break;
    case 'tStart': tStart(+d.v); break;
    case 'lecturer': openLecturer(); break;
    case 'closeLayer': $('#layer').innerHTML = ''; LT.open = false; stopPoll(); break;
    case 'closeLayerBg': if (e.target === el) { $('#layer').innerHTML = ''; } break;
    case 'poster': openPoster(d.v, d.t); break;
    case 'huStart': huStart(); break;
    case 'huPick': huAnswer(d.id); break;
    case 'huSrc': huSource(d.id); break;
    case 'huCard': huCard(d.id); break;
    case 'files': $('#layer').innerHTML = `<div class="modal" data-act="closeLayerBg"><div class="sheet"><div class="head"><h3>Case Files</h3><button class="btn sm" data-act="closeLayer">Close</button></div>${caseFiles()}</div></div>`; break;
    case 'cloze': { const i = +d.i; const q = S.cloze[i] = S.cloze[i] || { t: [], ok: false }; if (q.ok) break; q.t.push(d.id); if (d.id === CLOZE[i].a) q.ok = true; save(); render(); break; }
    case 'cand': S.ui.cand = d.id; S.ui.pa = S.ui.pc = null; save(); render(); break;
    case 'job': { const m = M(cid); if (m.locked) break; m.job = m.job === d.id ? '' : d.id; m.pairs = []; m.terms = []; m.msg = ''; S.ui.pa = S.ui.pc = null; save(); render(); break; }
    case 'pickA': case 'pickC': {
      const m = M(cid); if (m.locked && m.correct) { toast('This match is locked. Use Re-check to improve your evidence.'); }
      const v = d.i === 'trap' ? 'trap' : +d.i; const key = a === 'pickA' ? 'pa' : 'pc';
      S.ui[key] = S.ui[key] === v ? null : v;
      if (S.ui.pa !== null && S.ui.pc !== null) {
        if (!m.pairs.some(p => p[0] === S.ui.pa && p[1] === S.ui.pc)) m.pairs.push([S.ui.pa, S.ui.pc]); else toast('You already pinned that pair.');
        S.ui.pa = S.ui.pc = null;
      }
      save(); render(); break; }
    case 'unpair': { const m = M(cid); m.pairs.splice(+d.i, 1); save(); render(); break; }
    case 'term': { const m = M(cid); const i = m.terms.indexOf(d.id); if (i >= 0) m.terms.splice(i, 1); else if (m.terms.length < 3) m.terms.push(d.id); else toast('Choose up to 3 terms.'); save(); render(); break; }
    case 'lock': {
      const m = M(cid), C = CANDS[cid];
      if (!m.job) { toast('Choose a job ad first.'); break; }
      if (m.pairs.length < 2) { toast('Pin at least 2 evidence pairs first.'); break; }
      if (m.terms.length < 1) { toast('Choose at least 1 term from the ad.'); break; }
      if (m.job !== C.job) { m.wrong++; m.job = ''; m.pairs = []; m.terms = []; m.msg = 'Not quite. ' + C.hint; toast('That ad is not the best match. Try again.'); }
      else { const first = !m.locked; m.locked = true; m.correct = true; m.msg = ''; if (first) ANIM = cid; toast(first ? 'Match locked. Well done!' : 'Evidence re-checked.'); if (first) setTimeout(() => burst($('[data-act=lock]')), 60); }
      save(); render(); break; }
    case 'duel': { const i = +d.i, k = +d.k; const q = S.duel[i] = S.duel[i] || { t: [], ok: false }; if (q.ok) break; q.t.push(k); if (k === DUELS[i].a) q.ok = true; save(); render(); break; }
    case 'pitchC': S.pitchCand = d.id; save(); render(); break;
    case 'jstar': { S.jd.r[+d.k] = +d.n; save(); render(); break; }
    case 'jsave': { if (!S.jd.r.every(n => n > 0)) { toast('Give a mark from 1 to 5 for all four criteria.'); break; } S.judge.push({ group: S.jd.group, r: [...S.jd.r], q: S.jd.q }); S.jd = { group: '', r: [0, 0, 0, 0], q: '' }; save(); render(); toast('Judge card saved.'); break; }
    case 'jdel': S.judge.splice(+d.i, 1); save(); render(); break;
    case 'spot': { const f = S.fin; if (f.spotOk) break; const i = +d.i; const x = f.spot.indexOf(i); if (x >= 0) f.spot.splice(x, 1); else if (f.spot.length < 2) f.spot.push(i); else toast('Choose only two lines.'); save(); render(); break; }
    case 'spotCheck': { const f = S.fin; if (f.spot.length !== 2) { toast('Tap exactly two lines first.'); break; } if ([...f.spot].sort().join() === SD_AD.trap.join()) { f.spotOk = true; toast('Trap found!'); } else { toast('Not those two. Look for a requirement about experience and one about fresh graduates.'); f.spot = []; } save(); render(); break; }
    case 'vote': S.fin.vote = d.id; save(); render(); break;
    case 'ask': { const arr = S.fin.asked[d.id]; const i = +d.i; if (arr.includes(i)) break; if (arr.length >= 2) { toast('Only 2 questions per finalist. Choose wisely.'); break; } arr.push(i); save(); render(); break; }
    case 'twist': { if (!S.fin.vote) { toast('Cast your initial vote first.'); break; } S.fin.twist = true; save(); render(); toast('Confidential HR check unlocked.'); break; }
    case 'weight': { const w = S.fin.weights; w[d.id] = w[d.id] === 2 ? 1 : 2; save(); render(); break; }
    case 'rate': { const k = d.id + '|' + d.k, r = S.fin.rate, v = r[k]; if (v === undefined) r[k] = 2; else if (v === 2) r[k] = 1; else if (v === 1) r[k] = 0; else delete r[k]; save(); render(); break; }
    case 'submitFinal': { const f = S.fin; if (!f.hire) { toast('Choose your final decision.'); break; } if (f.contra.trim().length < 15 || f.defence.trim().length < 20 || f.plan.trim().length < 15) { toast('Complete all four parts. Write at least a full sentence for each.'); break; } f.submitted = true; save(); render(); toast('Final verdict submitted. +100 XP'); burst(); break; }
    case 'exitTerm': { const u = S.exit.used, i = u.indexOf(d.id); if (i >= 0) u.splice(i, 1); else if (u.length < 3) u.push(d.id); else toast('Choose only 3 terms.'); save(); render(); break; }
    case 'exitAuto': { const set = new Set(); CIDS.forEach(c => { validTerms(c).forEach(t => set.add(t)); if (set.size < 3) M(c).terms.forEach(t => set.add(t)); }); S.exit.used = [...set].slice(0, 3); if (S.exit.used.length < 3) toast('Lock some matches first to get suggestions.'); save(); render(); break; }
    case 'sync': syncNow(true); break;
    case 'copy': { if (d.v === 'table') copyText(tableText()); else if (d.v === 'full') copyText(reportText()); else { const c = $('.sentence[style*="pre-line"]'); copyText(c ? c.textContent : ''); } break; }
    case 'reset': $('#layer').innerHTML = `<div class="modal"><div class="sheet" style="max-width:480px"><h3>Clear everything on this device?</h3><p>Your matches, answers and scores will be removed. This cannot be undone.</p><div class="row"><button class="btn ghost" data-act="closeLayer">Keep my work</button><button class="btn" style="background:var(--bad);border-color:var(--bad)" data-act="resetYes">Clear and restart</button></div></div></div>`; break;
    case 'resetYes': S = fresh(); save(); $('#layer').innerHTML = ''; go('start'); break;
    /* lecturer */
    case 'ltab': LT.tab = d.id; stopPoll(); drawLecturer(); if (d.id === 'board') { if (!LT.demo && dbUrl()) dbLoadBoard().then(r => { if (r) { drawLecturer(); startPoll(); } }); } break;
    case 'boardLoad': dbLoadBoard().then(r => { if (r) { LT.demo = false; drawLecturer(); startPoll(); } }); break;
    case 'boardDemo': LT.demo = !LT.demo; if (LT.demo) { DB.demo = demoBoard(); stopPoll(); } else startPoll(); drawLecturer(); break;
    case 'dbSave': lsSet('jma-db-url', $('#db-url').value.trim()); lsSet('jma-db-code', $('#db-code').value.trim()); lsSet('jma-db-pin', $('#db-pin').value.trim()); toast('Saved on this device.'); setDbStatus('off'); break;
    case 'dbTest': lsSet('jma-db-url', $('#db-url').value.trim()); lsSet('jma-db-code', $('#db-code').value.trim()); lsSet('jma-db-pin', $('#db-pin').value.trim()); dbTest(); break;
    case 'lgLoad': dbLoadBoard().then(rows => { if (!rows) return; rows.forEach(r => { const f = LG.find(g => g.n === r.group); const m = [Math.round(r.match * 2) / 2, Math.round(r.evidence * 2) / 2, r.term, r.scored ? r.presentation : 0]; if (f) { f.m = f.m[3] ? [m[0], m[1], m[2], f.m[3]] : m; f.sec = r.section; } else LG.push({ n: r.group, sec: r.section, m }); }); saveL(); drawLecturer(); toast('Loaded ' + rows.length + ' groups.'); }); break;
    case 'lgSave': dbSaveScores(LG.map(g => ({ group: g.n, section: g.sec || '', m: g.m }))); break;
    case 'coReveal': LT.reveal = !LT.reveal; drawLecturer(); break;
    case 'coNext': LT.co++; LT.reveal = false; drawLecturer(); break;
    case 'lgAdd': { const n = $('#lg-new').value.trim(); if (!n) { toast('Type a group name.'); break; } LG.push({ n, m: [0, 0, 0, 0] }); saveL(); drawLecturer(); break; }
    case 'lgDel': LG.splice(+d.i, 1); saveL(); drawLecturer(); break;
    case 'lgCopy': copyText('LEADERBOARD (out of 20)\n' + [...LG].sort((a, b) => b.m.reduce((x, y) => x + y, 0) - a.m.reduce((x, y) => x + y, 0)).map((g, i) => `${i + 1}. ${g.n}: ${g.m.reduce((x, y) => x + y, 0)} (${g.m.join('/')})`).join('\n')); break;
  }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset && el.dataset.act === 'lgRange') { const i = +el.dataset.i, k = +el.dataset.k; LG[i].m[k] = +el.value; saveL(); const v = $('#lgv' + i + '-' + k); if (v) v.textContent = el.value; return; }
  if (el.dataset && el.dataset.bind) { setPath(S, el.dataset.bind, el.value); save(); updateHeader(); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset && el.dataset.bind) { setPath(S, el.dataset.bind, el.value); save(); if (el.tagName === 'SELECT' || el.dataset.rerole) render(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#layer').innerHTML) $('#layer').innerHTML = ''; });
/* lecturer slider changes redraw the sorted list only after release */
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.act === 'lgRange') drawLecturer(); });

/* ---------- boot ---------- */
(function boot() {
  const h = (location.hash || '').replace('#', '');
  if (STAGES.some(s => s.id === h)) S.stage = h;
  drawTabs(); tSet(STAGES.find(s => s.id === S.stage).min); render();
})();
