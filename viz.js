/* viz.js: animated visualisations. Everything animates from the previous value so changes feel continuous. */
const REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const PREV = {};
let ANIM = null; /* candidate id whose match line should draw in on the next render */

function tween(from, to, ms, fn, done) {
  if (REDUCE || from === to) { fn(to); if (done) done(); return; }
  const t0 = performance.now();
  (function step(t) { const p = Math.min(1, (t - t0) / ms); const e = 1 - Math.pow(1 - p, 3); fn(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); else if (done) done(); })(t0);
}

function postRender(root = document) {
  root.querySelectorAll('[data-anim]').forEach(el => {
    const type = el.dataset.anim, k = el.dataset.k || (type + Math.random());
    if (type === 'radar') {
      const vals = el.dataset.vals.split(',').map(Number), prev = PREV[k] || vals.map(() => 0); PREV[k] = vals;
      const cx = +el.dataset.cx, cy = +el.dataset.cy, R = +el.dataset.r;
      tween(0, 1, 650, p => el.setAttribute('points', vals.map((v, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / vals.length, r = R * (prev[i] + (v - prev[i]) * p); return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }).join(' ')));
      return;
    }
    const v = +el.dataset.v, from = PREV[k] === undefined ? 0 : PREV[k]; PREV[k] = v;
    if (type === 'w') {
      el.style.transition = 'none'; el.style.width = from + '%'; el.getBoundingClientRect();
      el.style.transition = REDUCE ? 'none' : 'width .8s cubic-bezier(.2,.8,.2,1)'; el.style.width = v + '%';
    } else if (type === 'ring') {
      const c = +el.dataset.c; el.style.strokeDasharray = c; el.style.transition = 'none'; el.style.strokeDashoffset = c * (1 - from); el.getBoundingClientRect();
      el.style.transition = REDUCE ? 'none' : 'stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)'; el.style.strokeDashoffset = c * (1 - v);
    } else if (type === 'num') {
      const dec = +(el.dataset.d || 0), suf = el.dataset.suf || '';
      tween(from, v, 800, x => el.textContent = x.toFixed(dec) + suf);
    }
  });
}

function burst(el) {
  if (REDUCE) return;
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
  const box = document.createElement('div'); box.className = 'burst'; box.style.left = (r.left + r.width / 2) + 'px'; box.style.top = (r.top + r.height / 2) + 'px';
  const cols = ['#ffd23f', '#ef476f', '#06d6a0', '#118ab2', '#9b5de5'];
  for (let i = 0; i < 26; i++) { const s = document.createElement('i'); const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 130; s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', (Math.sin(a) * d - 30) + 'px'); s.style.setProperty('--c', cols[i % cols.length]); box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 1500);
}

/* ---------- Match web: candidates on the left, job ads on the right ---------- */
function matchWeb() {
  const W = 760, H = 330, lx = 168, rx = 596, y = i => 38 + i * 64;
  const jobs = Object.values(JOBS), jy = Object.fromEntries(jobs.map((j, i) => [j.id, y(i)]));
  let lines = '', nodes = '';
  CIDS.forEach((c, i) => {
    const m = M(c), C = CANDS[c], ok = m.locked && m.correct;
    if (m.job) {
      const y1 = y(i), y2 = jy[m.job], col = JOBS[m.job].color, d = `M ${lx + 24} ${y1} C 380 ${y1}, 380 ${y2}, ${rx - 24} ${y2}`;
      const vc = ok ? Math.min(validCount(c), 3) : Math.min(m.pairs.length, 3);
      if (ok) {
        lines += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${3 + vc * 1.6}" stroke-linecap="round" opacity=".9" pathLength="1" class="${ANIM === c ? 'draw' : ''}" ${ANIM === c ? '' : 'stroke-dasharray="1"'}/>`;
        if (!REDUCE) lines += `<circle r="5" fill="#fff" stroke="${col}" stroke-width="2"><animateMotion dur="${2.4 + i * .3}s" repeatCount="indefinite" path="${d}"/></circle>`;
        lines += `<g transform="translate(380 ${(y1 + y2) / 2})"><circle r="13" fill="${col}"/><text text-anchor="middle" y="5" style="fill:#fff;font:700 12px var(--body)">${vc}/3</text></g>`;
      } else lines += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="7 7" opacity=".6"/>`;
    }
    const sel = S.ui.cand === c;
    nodes += `<g data-act="cand" data-id="${c}" role="button" tabindex="0" aria-label="Candidate ${c} ${esc(C.name)}" style="cursor:pointer">${sel ? `<circle cx="${lx}" cy="${y(i)}" r="30" fill="none" stroke="var(--accent)" stroke-width="3" class="pulse"/>` : ''}<circle cx="${lx}" cy="${y(i)}" r="22" fill="${C.color}"/><text x="${lx}" y="${y(i) + 6}" text-anchor="middle" style="fill:#fff;font:800 17px var(--display)">${c}</text><text x="${lx - 34}" y="${y(i) + 5}" text-anchor="end">${esc(C.name.split(' ')[0])}</text></g>`;
  });
  jobs.forEach((j, i) => {
    const used = CIDS.some(c => M(c).job === j.id);
    nodes += `<g><rect x="${rx - 24}" y="${y(i) - 22}" width="190" height="44" rx="12" fill="${j.color}" opacity="${used ? 1 : .35}"/><text x="${rx - 12}" y="${y(i) - 3}" style="fill:#fff;font:700 14px var(--display)">${esc(j.short)}</text><text x="${rx - 12}" y="${y(i) + 14}" style="fill:#fff;font:400 11px var(--body);opacity:.92">${esc(j.role)}</text></g>`;
  });
  ANIM = null;
  return `<svg class="web" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of candidates matched to job ads">${lines}${nodes}</svg>`;
}

/* ---------- ring gauge ---------- */
function ring(k, val, label, color, size = 84, sub = '') {
  const r = 34, c = +(2 * Math.PI * r).toFixed(1);
  return `<div class="ringbox" style="width:${size}px"><svg viewBox="0 0 84 84" width="${size}" height="${size}" role="img" aria-label="${esc(label)}"><circle cx="42" cy="42" r="${r}" fill="none" stroke="var(--line)" stroke-width="9"/><circle cx="42" cy="42" r="${r}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" transform="rotate(-90 42 42)" data-anim="ring" data-k="${k}" data-v="${Math.max(0, Math.min(1, val))}" data-c="${c}"/><text x="42" y="47" text-anchor="middle" style="fill:var(--ink);font:700 15px var(--display)">${esc(sub)}</text></svg></div>`;
}
function donut(k, val, max, label, color, dec = 0) {
  return `<div class="donut">${ring(k, max ? val / max : 0, label, color, 96, '')}<div class="dn"><b class="tn"><span data-anim="num" data-k="${k}-n" data-v="${val}" data-d="${dec}">0</span> / ${max}</b><small>${esc(label)}</small></div></div>`;
}

/* ---------- radar for the SD Dream World decision matrix ---------- */
function radar(series) {
  const labels = ['Qualification', 'Experience', 'Software', 'Mandarin', 'Start date', 'Accuracy', 'Pressure'];
  const cx = 190, cy = 150, R = 100, n = labels.length;
  const pt = (i, f) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + R * f * Math.cos(a), cy + R * f * Math.sin(a)]; };
  let g = '';
  [1 / 3, 2 / 3, 1].forEach(f => g += `<polygon points="${labels.map((_, i) => pt(i, f).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--line)"/>`);
  labels.forEach((l, i) => { const [x, y] = pt(i, 1), [tx, ty] = pt(i, 1.2); g += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)"/><text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="${Math.abs(tx - cx) < 8 ? 'middle' : tx > cx ? 'start' : 'end'}" style="fill:var(--muted);font:600 11px var(--body)">${l}</text>`; });
  const polys = series.map(s => `<polygon data-anim="radar" data-k="rad-${s.id}" data-vals="${s.vals.join(',')}" data-cx="${cx}" data-cy="${cy}" data-r="${R}" fill="${s.color}" fill-opacity=".18" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" points="${labels.map(() => cx + ',' + cy).join(' ')}"/>`).join('');
  return `<svg viewBox="0 0 380 300" class="radar" role="img" aria-label="Radar chart comparing the three finalists on seven criteria">${g}${polys}</svg>`;
}

/* ---------- journey track ---------- */
function journey() {
  const done = STAGES.map(s => stageDone(s.id)), n = STAGES.length, cnt = done.filter(Boolean).length;
  const pct = Math.min(100, Math.round(cnt / (n - 1) * 100));
  return `<div class="jr" aria-label="Your progress"><div class="jr-track"><i class="jr-fill" data-anim="w" data-k="jr-fill" data-v="${pct}"></i></div>${STAGES.map((s, i) => `<button class="jr-n ${done[i] ? 'on' : ''} ${S.stage === s.id ? 'cur' : ''}" style="left:${i / (n - 1) * 100}%" data-act="go" data-id="${s.id}"><span>${done[i] ? '✓' : i + 1}</span><small>${esc(s.label)}</small></button>`).join('')}</div>`;
}

/* ---------- animated bars (Live board and XP breakdown) ---------- */
function bar(k, pct, color, label, right) {
  return `<div class="hbar"><div class="hl"><span>${esc(label)}</span><b class="tn">${esc(right)}</b></div><div class="ht"><i data-anim="w" data-k="${esc(k)}" data-v="${Math.max(0, Math.min(100, pct))}" style="background:${color}"></i></div></div>`;
}
