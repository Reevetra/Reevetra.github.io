'use strict';
/* Statistics, dashboard cards, hoverable balance curve, tag performance. */
/* Sharpe like MetaTrader: per-trade returns on the running balance (falls back to money when the start balance is unknown) */
function sharpeOf(rets, mean, sd) {
  if (rets.length > 1) { const m = rets.reduce((x, v) => x + v, 0) / rets.length, s = Math.sqrt(rets.reduce((x, v) => x + (v - m) ** 2, 0) / rets.length); return s ? m / s : 0; }
  return sd ? mean / sd : 0;
}
function computeStats(list, base = initial) {
  const T = [...list].sort((a, b) => (a.open < b.open ? -1 : 1)), n = T.length;
  const W = T.filter(t => t.net > 0), L = T.filter(t => t.net <= 0);
  const S = a => +a.reduce((x, t) => x + t.net, 0).toFixed(2);
  const net = S(T), gp = S(W), gl = S(L);
  let eq = base || 0, peak = eq, dd = 0, ddp = 0, cw = 0, cl = 0, sw = 0, sl = 0, bw = { n: 0, v: 0 }, bl = { n: 0, v: 0 };
  const cv = [eq], rets = [];
  T.forEach(t => {
    if (base > 0 && eq > 0) rets.push(t.net / eq);
    eq += t.net; cv.push(eq);
    if (eq > peak) peak = eq;
    dd = Math.max(dd, peak - eq);
    if (base && peak > 0) ddp = Math.max(ddp, (peak - eq) / peak * 100);
    if (t.net > 0) { cw++; sw += t.net; cl = 0; sl = 0; if (cw > bw.n || (cw === bw.n && sw > bw.v)) bw = { n: cw, v: sw }; }
    else { cl++; sl += t.net; cw = 0; sw = 0; if (cl > bl.n || (cl === bl.n && sl < bl.v)) bl = { n: cl, v: sl }; }
  });
  const mean = n ? net / n : 0, sd = n ? Math.sqrt(T.reduce((x, t) => x + (t.net - mean) ** 2, 0) / n) : 0;
  return { T, n, W, L, net, gp, gl, pf: gl ? gp / Math.abs(gl) : 0, wr: n ? W.length / n * 100 : 0, dd, ddp, cv, mean, sd,
    rf: dd ? net / dd : 0, sh: sharpeOf(rets, mean, sd), bw, bl, buys: T.filter(t => t.side === 'BUY').length,
    best: n ? Math.max(...T.map(t => t.net)) : 0, worst: n ? Math.min(...T.map(t => t.net)) : 0 };
}
function curvePath(cv, w, h, p) {
  const mn = Math.min(...cv), mx = Math.max(...cv);
  return cv.map((v, i) => `${i ? 'L' : 'M'}${(i / (cv.length - 1 || 1) * w).toFixed(1)} ${(p + (mx - v) / (mx - mn || 1) * (h - 2 * p)).toFixed(1)}`).join(' ');
}
let curveState = null;
function tagStats(list = trades) {
  const m = {};
  list.forEach(t => {
    const j = journals[t.id]; if (!j || !j.touched) return;
    j.sections.filter(s => s.type === 'chips').forEach(s => (s.value || []).forEach(tag => {
      const r = m[tag] || (m[tag] = { n: 0, w: 0, net: 0 }); r.n++; r.net += t.net; if (t.net > 0) r.w++;
    }));
  });
  return Object.entries(m).sort((a, b) => b[1].n - a[1].n).slice(0, 6);
}
function renderStats() {
  const st = computeStats(trades); if (!st.n) return;
  const { n, W, L, net, gp, gl, pf, wr, dd, ddp, cv, mean, rf, sh, bw, bl, buys } = st;
  const col = net >= 0 ? '#5ed39a' : '#e9607c', cc = net >= 0 ? 'positive' : 'negative';
  const lab = (ic, t) => `<div class="metric-label"><i class="mi">${icon(ic, 14)}</i>${t}</div>`;
  $('kpis').innerHTML = `<div class="metric">${lab('dollar-sign', plBasis === 'gross' ? 'GROSS PROFIT · BEFORE COSTS' : 'NET PROFIT · AFTER COSTS')}<div class="metric-value ${cc}">${money(net)}</div><svg class="spark" viewBox="0 0 180 30" preserveAspectRatio="none"><path d="${curvePath(cv, 180, 30, 3)}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="metric-foot">${initial ? `Initial ${money(initial)} → Balance ${money(initial + net)}` : `${n} closed positions`}</div></div>
<div class="metric">${lab('bar-chart', 'PROFIT FACTOR')}<div class="metric-value">${pf.toFixed(2)}</div><div class="metric-foot">Winning P/L ÷ losing P/L</div><div class="bar" style="margin-top:11px"><span style="width:${Math.min(100, pf / 2 * 100)}%;background:#ffbe00"></span></div></div>
<div class="metric metric-flex"><div>${lab('target', 'WIN RATE')}<div class="metric-value">${wr.toFixed(2)}%</div><div class="metric-foot">${W.length} wins · ${L.length} losses</div></div><div class="ring" style="background:conic-gradient(var(--teal) ${wr}%,var(--border) ${wr}% 100%)"><b>${Math.round(wr)}%</b></div></div>
<div class="metric metric-flex"><div>${lab('trending-down', 'MAX DRAWDOWN')}<div class="metric-value negative">${initial ? ddp.toFixed(2) + '%' : money(-dd)}</div><div class="metric-foot">${money(dd)} maximal DD</div></div><div class="ring" style="background:conic-gradient(var(--pink) ${ddp}%,var(--border) ${ddp}% 100%)"><b>${initial ? ddp.toFixed(1) + '%' : '$'}</b></div></div>`;
  const ws = Math.abs(gp) / ((Math.abs(gp) + Math.abs(gl)) || 1) * 100;
  const gx = v => `<div class="gauge"><i class="${v >= 0 ? 'pos' : 'neg'}" style="${v >= 0 ? 'left:50%' : 'right:50%'};width:${Math.min(2, Math.abs(v)) / 2 * 50}%"></i><u></u></div>`;
  const th = (ic, t) => `<div class="tile-h"><i class="ti">${icon(ic, 14)}</i>${t}</div>`;
  $('strip').innerHTML = `<div class="tile wide">${th('split', 'Profit split')}<div class="split"><div><span>Winning P/L</span><div class="tv positive">${money(gp)}</div></div><div class="r"><span>Losing P/L</span><div class="tv negative">${money(gl)}</div></div></div><div class="sbar"><i style="width:${ws}%"></i></div></div>
<div class="tile">${th('target', 'Expected payoff')}<div class="tv ${mean >= 0 ? 'positive' : 'negative'}">${money(mean)}</div><div class="ts">average per position</div></div>
<div class="tile">${th('refresh', 'Recovery factor')}<div class="tv">${rf.toFixed(2)}</div>${gx(rf)}</div>
<div class="tile">${th('activity', 'Sharpe ratio')}<div class="tv">${sh.toFixed(2)}</div>${gx(sh)}</div>
<div class="tile">${th('layers', 'Total positions')}<div class="tv">${n}</div><div class="seg">${buys ? `<i class="b" style="flex:${buys}"></i>` : ''}${n - buys ? `<i class="s" style="flex:${n - buys}"></i>` : ''}</div><div class="legend"><span><i class="b"></i>${buys} Buy</span><span><i class="s"></i>${n - buys} Sell</span></div></div>`;
  const row = (a, b, c) => `<div class="row" style="justify-content:space-between;margin:8px 0"><span class="tiny muted">${a}</span><b class="${c || ''}">${b}</b></div>`;
  const bx = (a, b, c) => `<div class="stat-box"><span class="metric-label">${a}</span><b class="${c || ''}">${b}</b></div>`;
  const hd = (ic, t) => `<h3 class="ph">${icon(ic, 15)}${t}</h3>`;
  const tags = tagStats();
  curveState = st;
  $('sidecol').innerHTML = `<section class="panel analytics">${hd('line-chart', 'Balance &amp; Performance')}<div class="stat-grid">${bx(initial ? 'BALANCE' : 'START + P/L', money((initial || 0) + net))}${bx(plBasis === 'gross' ? 'GROSS P/L' : 'NET P/L', money(net), cc)}${bx('AVG WIN', money(W.length ? gp / W.length : 0), 'positive')}${bx('AVG LOSS', money(L.length ? gl / L.length : 0), 'negative')}</div>
<div class="chart-wrap" id="curveWrap"><svg class="chart" viewBox="0 0 300 120" preserveAspectRatio="none"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${curvePath(cv, 300, 120, 8)} L300 120 L0 120 Z" fill="url(#cg)"/><path d="${curvePath(cv, 300, 120, 8)}" fill="none" stroke="${col}" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg><div class="cv-line hidden"></div><div class="cv-dot hidden" style="background:${col}"></div><div class="cv-tip hidden"></div></div>
<div class="footer-note">Hover the curve to see the balance at that point. Built from closed positions, ${plBasis === 'gross' ? 'before' : 'net of'} commission and swap.${stratView !== 'all' ? ' Start balance is hidden while a strategy is selected.' : ''}</div></section>
<section class="panel analytics">${hd('pie-chart', 'Outcome breakdown')}<div class="row" style="justify-content:space-between"><span class="tiny muted">Profitable positions</span><b class="positive">${W.length} · ${wr.toFixed(2)}%</b></div><div class="bar" style="margin:7px 0 12px"><span style="width:${wr}%;background:var(--green)"></span></div><div class="row" style="justify-content:space-between"><span class="tiny muted">Losing positions</span><b class="negative">${L.length} · ${(100 - wr).toFixed(2)}%</b></div><div class="bar" style="margin-top:7px"><span style="width:${100 - wr}%;background:var(--pink)"></span></div></section>
<section class="panel analytics">${hd('bar-chart', 'Trade extremes')}${row('Largest profit', money(st.best), 'positive')}${row('Largest loss', money(st.worst), 'negative')}${row('Max consecutive wins', `${bw.n} trades · ${money(bw.v)}`)}${row('Max consecutive losses', `${bl.n} trades · ${money(bl.v)}`)}</section>`
    + (tags.length ? `<section class="panel analytics">${hd('tag', 'Tag performance')}${tags.map(([t, r]) => `<div class="tagrow"><div class="row" style="justify-content:space-between"><span>${esc(t)}</span><b class="${r.net >= 0 ? 'positive' : 'negative'}">${money(r.net)}</b></div><div class="tiny muted">${r.n} trades · ${Math.round(r.w / r.n * 100)}% win rate</div></div>`).join('')}</section>` : '');
  bindCurveHover();
}
function bindCurveHover() {
  const w = $('curveWrap'); if (!w || !curveState) return;
  const { cv, T } = curveState, mn = Math.min(...cv), mx = Math.max(...cv);
  const line = w.querySelector('.cv-line'), dot = w.querySelector('.cv-dot'), tip = w.querySelector('.cv-tip');
  const hide = () => [line, dot, tip].forEach(x => x.classList.add('hidden'));
  w.addEventListener('pointerleave', hide);
  w.addEventListener('pointermove', e => {
    const r = w.getBoundingClientRect(), i = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (cv.length - 1));
    const x = i / (cv.length - 1 || 1) * r.width, y = (8 + (mx - cv[i]) / (mx - mn || 1) * 104) / 120 * r.height;
    [line, dot, tip].forEach(el => el.classList.remove('hidden'));
    line.style.left = dot.style.left = x + 'px'; dot.style.top = y + 'px';
    const t = i ? T[i - 1] : null;
    tip.innerHTML = `<b>${money(cv[i])}</b><span>${initial ? 'Balance' : plBasis === 'gross' ? 'Gross P/L' : 'Net P/L'}</span>` + (t ? `<span>#${i} · ${esc(t.open.slice(0, 10))} · <i class="${t.net >= 0 ? 'positive' : 'negative'}">${money(t.net)}</i></span>` : '<span>Start</span>');
    const tw = tip.offsetWidth, th = tip.offsetHeight, gap = 14;
    let left = x + gap; if (left + tw > r.width) left = x - gap - tw;
    tip.style.left = Math.max(0, Math.min(r.width - tw, left)) + 'px';
    tip.style.top = (y < r.height / 2 ? y + gap : y - gap - th) + 'px';
  });
}
