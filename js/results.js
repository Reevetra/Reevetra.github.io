'use strict';
/* MetaTrader "Results" block (computed from closed positions; terminal-only values are read from the statement)
   + performance breakdown (symbol / weekday / hour / side). */
const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + .3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x)); };
const tms = s => { const m = /^(\d{4})\.(\d\d)\.(\d\d) (\d\d):(\d\d)(?::(\d\d))?/.exec(s || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) : NaN; };
const fmtDur = ms => { let s = Math.max(0, Math.round(ms / 1000)); const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s %= 60; return `${d ? d + 'd ' : ''}${h}:${p2(m)}:${p2(s)}`; };
const nkey = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
const sgn = n => (n > 0 ? '+' : '') + money(n);

function mtResults(list, base) {
  const T = [...list].sort((a, b) => { const x = a.close || a.open, y = b.close || b.open; return x < y ? -1 : x > y ? 1 : 0; }), n = T.length;
  if (!n) return null;
  const W = T.filter(t => t.net > 0), L = T.filter(t => t.net <= 0), S = a => +a.reduce((x, t) => x + t.net, 0).toFixed(2);
  const gp = S(W), gl = S(L), net = +(gp + gl).toFixed(2), mean = net / n;
  let bal = base || 0, peak = bal, minBal = bal, ddMax = 0, ddMaxPct = 0, ddRel = 0, ddRelAmt = 0;
  const curve = [], rets = [];
  T.forEach(t => {
    if (base > 0) rets.push(t.net / bal);
    bal += t.net; curve.push(bal); if (bal > peak) peak = bal; minBal = Math.min(minBal, bal);
    const dd = peak - bal; if (dd > ddMax) { ddMax = dd; ddMaxPct = peak > 0 ? dd / peak * 100 : 0; }
    if (peak > 0 && dd / peak * 100 > ddRel) { ddRel = dd / peak * 100; ddRelAmt = dd; }
  });
  /* consecutive runs */
  const runs = []; T.forEach(t => { const w = t.net > 0, r = runs[runs.length - 1]; if (r && r.w === w) { r.n++; r.sum += t.net; } else runs.push({ w, n: 1, sum: t.net }); });
  const wr = runs.filter(r => r.w), lr = runs.filter(r => !r.w), pick = (a, f) => a.reduce((m, r) => (!m || f(r, m) ? r : m), null);
  const mWinN = pick(wr, (r, m) => r.n > m.n || (r.n === m.n && r.sum > m.sum)), mLossN = pick(lr, (r, m) => r.n > m.n || (r.n === m.n && r.sum < m.sum));
  const mWinS = pick(wr, (r, m) => r.sum > m.sum), mLossS = pick(lr, (r, m) => r.sum < m.sum);
  const avgRun = a => a.length ? Math.round(a.reduce((x, r) => x + r.n, 0) / a.length) : 0;
  /* statistics */
  const sd = a => { const m = a.reduce((x, v) => x + v, 0) / (a.length || 1); return Math.sqrt(a.reduce((x, v) => x + (v - m) ** 2, 0) / (a.length || 1)); };
  const series = base > 0 ? rets : T.map(t => t.net), sm = series.reduce((x, v) => x + v, 0) / n, ssd = sd(series), sharpe = ssd ? sm / ssd : 0;
  const P = 2 * W.length * L.length, zN = n * (runs.length - .5) - P, zD = n > 2 ? Math.sqrt(P * (P - n) / (n - 1)) : 0;
  const z = W.length && L.length && zD > 0 && isFinite(zD) ? zN / zD : null;
  let ahpr = null, ghpr = null; if (rets.length) { ahpr = 1 + rets.reduce((x, v) => x + v, 0) / rets.length; ghpr = Math.exp(rets.reduce((x, v) => x + Math.log(Math.max(1e-9, 1 + v)), 0) / rets.length); }
  let lrC = null, lrE = null;
  if (n > 2) { const xs = curve.map((_, i) => i + 1), mx = (n + 1) / 2, my = curve.reduce((a, b) => a + b, 0) / n; let sxx = 0, syy = 0, sxy = 0; xs.forEach((x, i) => { sxx += (x - mx) ** 2; syy += (curve[i] - my) ** 2; sxy += (x - mx) * (curve[i] - my); });
    if (sxx && syy) { lrC = sxy / Math.sqrt(sxx * syy); const b = sxy / sxx, a = my - b * mx; lrE = Math.sqrt(xs.reduce((s, x, i) => s + (curve[i] - a - b * x) ** 2, 0) / (n - 2)); } }
  const holds = T.map(t => tms(t.close) - tms(t.open)).filter(v => isFinite(v) && v >= 0);
  const sh = T.filter(t => t.side === 'SELL'), lg = T.filter(t => t.side === 'BUY'), won = a => a.length ? `${a.length} (${(a.filter(t => t.net > 0).length / a.length * 100).toFixed(2)}%)` : '0';
  /* direction, day and symbol breakdowns (feed the two extra cards) */
  const sumN = a => +a.reduce((x, t) => x + t.net, 0).toFixed(2), pfOf = a => { const g = a.filter(t => t.net > 0), l = a.filter(t => t.net <= 0), lo = Math.abs(sumN(l)); return a.length && lo ? sumN(g) / lo : null; };
  const grp = f => { const m = new Map(); T.forEach(t => { const k = f(t), r = m.get(k) || { k, net: 0, n: 0 }; r.net += t.net; r.n++; m.set(k, r); }); return [...m.values()].map(r => ({ ...r, net: +r.net.toFixed(2) })); };
  const byDay = grp(t => (t.close || t.open).slice(0, 10)), bySym = grp(t => t.symbol), top = (a, d) => a.reduce((m, r) => (!m || (d > 0 ? r.net > m.net : r.net < m.net) ? r : m), null);
  const dirX = { lgNet: sumN(lg), shNet: sumN(sh), lgAvg: lg.length ? sumN(lg) / lg.length : null, shAvg: sh.length ? sumN(sh) / sh.length : null, lgPF: pfOf(lg), shPF: pfOf(sh),
    bestDay: top(byDay, 1), worstDay: top(byDay, -1), days: byDay.length, perDay: byDay.length ? n / byDay.length : null, bestSym: top(bySym, 1), worstSym: top(bySym, -1) };
  return { ...dirX, n, W, L, gp, gl, net, mean, pf: gl ? gp / Math.abs(gl) : null, rf: ddMax ? net / ddMax : null, sharpe, z, zc: z == null ? null : erf(Math.abs(z) / Math.SQRT2) * 100, ahpr, ghpr, lrC, lrE,
    absDD: base > 0 ? Math.max(0, base - minBal) : null, ddMax, ddMaxPct: base > 0 ? ddMaxPct : null, ddRel: base > 0 ? ddRel : null, ddRelAmt, mWinN, mLossN, mWinS, mLossS, avgW: avgRun(wr), avgL: avgRun(lr),
    best: Math.max(...T.map(t => t.net)), worst: Math.min(...T.map(t => t.net)), avgWin: W.length ? gp / W.length : 0, avgLoss: L.length ? gl / L.length : 0,
    sellTxt: won(sh), buyTxt: won(lg), hMin: holds.length ? Math.min(...holds) : null, hMax: holds.length ? Math.max(...holds) : null, hAvg: holds.length ? holds.reduce((a, b) => a + b, 0) / holds.length : null, base };
}

/* reported values: only meaningful when the view is exactly one statement from one account */
function reportedPairs() {
  const list = scope === 'all' ? accounts : accounts.filter(a => a.key === scope);
  if (list.length !== 1 || list[0].sources.length !== 1) return [];
  return list[0].sources[0].results || [];
}
function resultGroups(m, rep) {
  const find = keys => { for (const [l, v] of rep) { const k = nkey(l); if (keys.some(x => k.startsWith(x))) return v; } return null; };
  const c = (label, v, o = {}) => ({ label, v, keys: [nkey(label), ...(o.keys || [])], cls: o.cls || '' });
  const r = (label, keys, tip) => ({ label, keys, rep: true, tip });            // value comes from the statement
  const pn = v => v == null ? null : (v >= 0 ? 'positive' : 'negative');
  const f2 = v => v == null || !isFinite(v) ? null : v.toFixed(2);
  const dd = (v, p, rel) => v == null ? null : rel ? `${p.toFixed(2)}% (${money(m.ddRelAmt)})` : `${money(v)}${p != null ? ` (${p.toFixed(2)}%)` : ''}`;
  const run = (x, a) => x ? (a === 'n' ? `${x.n} (${money(x.sum)})` : `${money(x.sum)} (${x.n})`) : '0';
  return [
    { title: 'Profit & efficiency', ic: 'dollar-sign', items: [
      c(plBasis === 'gross' ? 'Total Gross Result' : 'Total Net Profit', money(m.net), { cls: pn(m.net), keys: ['totalnetprofit'] }), c('Gross Profit', money(m.gp), { cls: 'positive' }), c('Gross Loss', money(m.gl), { cls: 'negative' }),
      c('Profit Factor', f2(m.pf) ?? '—'), c('Expected Payoff', money(m.mean), { cls: pn(m.mean) }), c('Recovery Factor', f2(m.rf) ?? '—'),
      c('Sharpe Ratio', f2(m.sharpe)), c('Z-Score', m.z == null ? '—' : `${m.z.toFixed(2)} (${m.zc.toFixed(2)}%)`),
      c('AHPR', m.ahpr == null ? '—' : `${m.ahpr.toFixed(4)} (${((m.ahpr - 1) * 100).toFixed(2)}%)`), c('GHPR', m.ghpr == null ? '—' : `${m.ghpr.toFixed(4)} (${((m.ghpr - 1) * 100).toFixed(2)}%)`),
      c('LR Correlation', m.lrC == null ? '—' : m.lrC.toFixed(2)), c('LR Standard Error', m.lrE == null ? '—' : money(m.lrE))] },
    { title: 'Drawdown', ic: 'trending-down', items: [
      c('Balance Drawdown Absolute', dd(m.absDD, null) ?? '—', { keys: ['absolutedrawdown'] }), c('Balance Drawdown Maximal', dd(m.ddMax, m.ddMaxPct), { keys: ['maximaldrawdown'] }), c('Balance Drawdown Relative', m.ddRel == null ? `${money(m.ddMax)}` : dd(0, m.ddRel, true), { keys: ['relativedrawdown'] }),
      r('Equity Drawdown Absolute', ['equitydrawdownabsolute'], 'Needs equity history: shown when the statement includes it'), r('Equity Drawdown Maximal', ['equitydrawdownmaximal']), r('Equity Drawdown Relative', ['equitydrawdownrelative']), r('Margin Level', ['marginlevel'])] },
    { title: 'Trades', ic: 'layers', items: [
      c('Total Trades', String(m.n)), c('Short Trades (won %)', m.sellTxt, { keys: ['shortpositions', 'shorttrades'] }), c('Long Trades (won %)', m.buyTxt, { keys: ['longpositions', 'longtrades'] }),
      c('Profit Trades (% of total)', `${m.W.length} (${(m.W.length / m.n * 100).toFixed(2)}%)`, { keys: ['profittrades'] }), c('Loss Trades (% of total)', `${m.L.length} (${(m.L.length / m.n * 100).toFixed(2)}%)`, { keys: ['losstrades'] }),
      c('Largest profit trade', money(m.best), { cls: 'positive', keys: ['largestprofit'] }), c('Largest loss trade', money(m.worst), { cls: 'negative', keys: ['largestloss'] }),
      c('Average profit trade', money(m.avgWin), { cls: 'positive', keys: ['averageprofit'] }), c('Average loss trade', money(m.avgLoss), { cls: 'negative', keys: ['averageloss'] }), r('Total Deals', ['totaldeals'])] },
    { title: 'Consecutive trades', ic: 'activity', items: [
      c('Maximum consecutive wins ($)', run(m.mWinN, 'n'), { keys: ['maximumconsecutivewins'] }), c('Maximum consecutive losses ($)', run(m.mLossN, 'n'), { keys: ['maximumconsecutivelosses'] }),
      c('Maximal consecutive profit (count)', run(m.mWinS, 's'), { keys: ['maximalconsecutiveprofit'] }), c('Maximal consecutive loss (count)', run(m.mLossS, 's'), { keys: ['maximalconsecutiveloss'] }),
      c('Average consecutive wins', String(m.avgW)), c('Average consecutive losses', String(m.avgL))] },
    { title: 'Holding time & correlation', ic: 'refresh', items: [
      c('Minimal position holding time', m.hMin == null ? '—' : fmtDur(m.hMin)), c('Maximal position holding time', m.hMax == null ? '—' : fmtDur(m.hMax)), c('Average position holding time', m.hAvg == null ? '—' : fmtDur(m.hAvg)),
      r('Correlation (Profit, MFE)', ['correlationprofitmfe'], 'Needs tick data: shown when the statement includes it'), r('Correlation (Profit, MAE)', ['correlationprofitmae']), r('Correlation (MFE, MAE)', ['correlationmfemae'])] },
    { title: 'Long vs Short', ic: 'trending-up', items: [
      c('Long net profit', money(m.lgNet), { cls: pn(m.lgNet) }), c('Short net profit', money(m.shNet), { cls: pn(m.shNet) }),
      c('Long average trade', m.lgAvg == null ? '—' : money(m.lgAvg), { cls: pn(m.lgAvg) }), c('Short average trade', m.shAvg == null ? '—' : money(m.shAvg), { cls: pn(m.shAvg) }),
      c('Long profit factor', f2(m.lgPF) ?? '—'), c('Short profit factor', f2(m.shPF) ?? '—')] },
    { title: 'Days & symbols', ic: 'check-circle', items: [
      c('Best day', m.bestDay ? `${money(m.bestDay.net)} · ${m.bestDay.k.slice(5)}` : '—', { cls: m.bestDay ? pn(m.bestDay.net) : '' }), c('Worst day', m.worstDay ? `${money(m.worstDay.net)} · ${m.worstDay.k.slice(5)}` : '—', { cls: m.worstDay ? pn(m.worstDay.net) : '' }),
      c('Trading days', String(m.days)), c('Average trades per day', m.perDay == null ? '—' : m.perDay.toFixed(1)),
      c('Best symbol', m.bestSym ? `${m.bestSym.k} · ${money(m.bestSym.net)}` : '—', { cls: m.bestSym ? pn(m.bestSym.net) : '' }), c('Worst symbol', m.worstSym ? `${m.worstSym.k} · ${money(m.worstSym.net)}` : '—', { cls: m.worstSym ? pn(m.worstSym.net) : '' })] }
  ].map(g => ({ ...g, items: g.items.map(it => it.rep ? { ...it, v: find(it.keys), cls: '' } : it) }));
}
const KRES = 'mt-journal-results-open';
function renderResults() {
  const el = $('resultsPanel'); if (!el) return;
  const m = mtResults(trades, initial); if (!m) { el.innerHTML = ''; return; }
  const rep = reportedPairs(), groups = resultGroups(m, rep), covered = groups.flatMap(g => g.items.flatMap(i => i.keys));
  const extra = rep.filter(([l]) => { const k = nkey(l); return k && !covered.some(x => k.startsWith(x)); });
  const open = localStorage.getItem(KRES) !== '0', term = '<span class="rep" title="Reported by MetaTrader in the statement">◆</span>';
  const row = it => `<div class="res-row"><dt${it.tip ? ` title="${esc(it.tip)}"` : ''}>${esc(it.label)}${it.rep && it.v ? term : ''}</dt><dd class="${it.v == null ? 'na' : it.cls || ''}">${it.v == null ? '—' : esc(it.v)}</dd></div>`;
  const card = (t, ic, items) => `<div class="res-card"><h4>${icon(ic, 14)}${esc(t)}</h4><dl>${items.join('')}</dl></div>`;
  const label = scope === 'all' ? (accounts.length > 1 ? `all ${accounts.length} statements` : 'all positions') : (activeAccount() ? accLabel(activeAccount()) : 'all positions');
  el.innerHTML = `<div class="panel-head"><div><h3 class="ph">${icon('bar-chart', 15)}Results · MetaTrader</h3><div class="sub">${m.n} closed positions · ${esc(label)} · ${plBasis === 'gross' ? 'before commission &amp; swap' : 'net of commission &amp; swap'}${rep.length ? ` · ${term} read from the statement` : ''}</div></div><div class="actions"><button class="btn" id="resToggle" aria-expanded="${open}">${icon(open ? 'chevron-down' : 'chevron-right', 14)}<span>${open ? 'Hide' : 'Show'}</span></button></div></div>`
    + (open ? `<div class="res-grid">${groups.map(g => card(g.title, g.ic, g.items.map(row))).join('')}${extra.length ? card('Also in the MetaTrader report', 'file-text', extra.map(([l, v]) => `<div class="res-row"><dt>${esc(l)}${term}</dt><dd>${esc(v)}</dd></div>`)) : ''}</div>` : '');
  $('resToggle').onclick = () => { localStorage.setItem(KRES, open ? '0' : '1'); renderResults(); };
}
/* ---------- performance breakdown ---------- */
let insightTab = 'symbol';
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function groupBy(list, keyFn, order) {
  const m = new Map(); list.forEach(t => { const k = keyFn(t); const r = m.get(k) || { k, n: 0, w: 0, net: 0 }; r.n++; r.net += t.net; if (t.net > 0) r.w++; m.set(k, r); });
  return [...m.values()].sort(order);
}
const SESSIONS = ['Asia', 'London', 'London + New York', 'New York'];
const HOLDS = ['Under 5 min', '5–30 min', '30 min – 2 h', '2–8 h', '8–24 h', 'Over 1 day', 'Unknown'];
const KTZ = 'mt-journal-server-utc';
const serverUtc = () => { const v = localStorage.getItem(KTZ); return v === null ? 2 : +v; };
/* approximate windows in UTC, daylight saving is not applied */
function sessionOf(t) { const h = (+t.open.slice(11, 13) - serverUtc() + 24) % 24; return SESSIONS[h >= 7 && h < 12 ? 1 : h >= 12 && h < 16 ? 2 : h >= 16 && h < 21 ? 3 : 0]; }
function holdOf(t) { const m = (tms(t.close) - tms(t.open)) / 60000; if (!(m >= 0)) return HOLDS[6]; return HOLDS[m < 5 ? 0 : m < 30 ? 1 : m < 120 ? 2 : m < 480 ? 3 : m < 1440 ? 4 : 5]; }
function periodBody(mode) {
  const G = groupPeriods(trades, mode, -1), rows = G.map(g => { const st = computeStats(g.rows, 0), sm = sumsOf(g.rows); return { g, st, sm, n: g.rows.length, net: sm.pl }; });
  const mx = Math.max(1, ...rows.map(r => Math.abs(r.net))), tot = rows.reduce((a, r) => a + r.net, 0), pos = rows.filter(r => r.net > 0).length;
  const best = rows.reduce((m, r) => (!m || r.net > m.net ? r : m), null), worst = rows.reduce((m, r) => (!m || r.net < m.net ? r : m), null);
  const k = (a, b, c = '') => `<div class="pk"><span>${a}</span><b class="${c}" dir="ltr">${b}</b></div>`, cl = v => (v >= 0 ? 'positive' : 'negative');
  const lbl = r => `${r.g.p.label}${r.g.p.range ? ' · ' + r.g.p.range : ''}`;
  const sum = `<div class="per-sum">${k(tx('Periods', 'دوره‌ها'), rows.length)}${k(tx('Profitable periods', 'دوره‌های سودده'), `${pos} (${rows.length ? Math.round(pos / rows.length * 100) : 0}%)`)}${k(tx('Best period', 'بهترین دوره'), best ? sgn(+best.net.toFixed(2)) : '—', best ? cl(best.net) : '')}${k(tx('Worst period', 'بدترین دوره'), worst ? sgn(+worst.net.toFixed(2)) : '—', worst ? cl(worst.net) : '')}${k(tx('Average per period', 'میانگین هر دوره'), rows.length ? sgn(+(tot / rows.length).toFixed(2)) : '—', cl(tot))}${k(tx('Positions per period', 'پوزیشن در هر دوره'), rows.length ? (trades.length / rows.length).toFixed(1) : '—')}</div>`;
  const asc = [...rows].reverse().slice(-26);
  const chart = `<div class="pc" dir="ltr">${asc.map(r => `<span class="pc-c" title="${esc(lbl(r) + ' · ' + sgn(+r.net.toFixed(2)))}"><i class="${r.net >= 0 ? 'p' : 'n'}" style="--h:${(Math.abs(r.net) / mx).toFixed(3)}"></i></span>`).join('')}</div><div class="pc-ax" dir="ltr"><span>${esc(asc[0] ? asc[0].g.p.label : '')}</span><span>${esc(asc.length > 1 ? asc[asc.length - 1].g.p.label : '')}</span></div>`;
  const list = rows.map(r => `<div class="ins-row per"><span class="ins-k"><b>${esc(r.g.p.label)}</b>${r.g.p.range ? `<small>${esc(r.g.p.range)}</small>` : ''}</span><span class="ins-bar"><i class="${r.net >= 0 ? 'p' : 'n'}" style="width:${Math.abs(r.net) / mx * 100}%"></i></span><span class="ins-n">${tx(`${r.n} trade${r.n > 1 ? 's' : ''} · ${Math.round(r.sm.w / r.n * 100)}% win · PF ${r.st.gl ? r.st.pf.toFixed(2) : r.st.gp > 0 ? '∞' : '—'}`, `${r.n} معامله · ${Math.round(r.sm.w / r.n * 100)}٪ برد · PF ${r.st.gl ? r.st.pf.toFixed(2) : r.st.gp > 0 ? '∞' : '—'}`)}<small dir="ltr">${tx('Gross', 'ناخالص')} ${money(r.sm.gross)} · ${tx('Costs', 'هزینه')} ${money(r.sm.costs)}</small></span><b class="${cl(r.net)}">${sgn(+r.net.toFixed(2))}</b></div>`).join('');
  return `${sum}<div class="per-chart">${chart}</div><div class="ins-list">${list}</div>`;
}
function renderInsights() {
  window.renderDiary?.();
  const el = $('insightsPanel'); if (!el) return; if (!trades.length) { el.innerHTML = ''; return; }
  const defs = {
    symbol: { l: 'Symbol', f: t => t.symbol, o: (a, b) => b.net - a.net },
    strategy: { l: 'Strategy', f: t => { const s = stratOf(t); return s ? s.id : ''; }, o: (a, b) => b.net - a.net, label: k => { const s = k ? sgById(k) : null; return s ? `<i class="sg-dot" style="--c:${esc(s.color)}"></i><span class="sg-user">${esc(s.name)}</span>` : `<span>${esc(sgNone())}</span>`; } },
    weekday: { l: 'Weekday', f: t => { const d = t.open.slice(0, 10).split('.').map(Number); return DAYS[new Date(d[0], d[1] - 1, d[2]).getDay()]; }, o: (a, b) => (DAYS.indexOf(a.k) + 6) % 7 - (DAYS.indexOf(b.k) + 6) % 7 },
    hour: { l: 'Hour (server time)', f: t => t.open.slice(11, 13) + ':00', o: (a, b) => a.k < b.k ? -1 : 1 },
    session: { l: 'Session', f: t => sessionOf(t), o: (a, b) => SESSIONS.indexOf(a.k) - SESSIONS.indexOf(b.k) },
    hold: { l: 'Holding time', f: t => holdOf(t), o: (a, b) => HOLDS.indexOf(a.k) - HOLDS.indexOf(b.k) },
    side: { l: 'Direction', f: t => t.side === 'BUY' ? 'Buy' : 'Sell', o: (a, b) => b.net - a.net },
    taggroup: { l: 'Tag group', tab: 'Tag group', f: t => t._g, o: (a, b) => b.net - a.net, label: k => { const g = (window.tgList?.() || []).find(x => x.id === k); return g ? `<i class="sg-dot" style="--c:${esc(g.color)}"></i><span class="sg-user">${esc(g.name)}</span>` : `<span>${tx('No group', 'بدون گروه')}</span>`; } },
    week: { l: 'Week', period: 'week' },
    month: { l: 'Month', period: 'month' }
  };
  if (!defs[insightTab]) insightTab = 'symbol';
  const d = defs[insightTab], per = !!d.period, gl = plBasis === 'gross';
  const sub = per ? tx(`Result of every ${d.period} · by ${dateBasis} time · ${gl ? 'gross' : 'net'}`, `نتیجه‌ی هر ${d.period === 'week' ? 'هفته' : 'ماه'} · بر اساس زمان ${dateBasis === 'close' ? 'خروج' : 'ورود'} · ${gl ? 'ناخالص' : 'خالص'}`) : tx(`Where your money is made and lost · by open time${gl ? ' · gross' : ''}`, `سود و زیانت از کجا می‌آید · بر اساس زمان ورود${gl ? ' · ناخالص' : ''}`);
  let body;
  if (per) body = periodBody(d.period);
  else {
    /* a position counts once in every group it has a tag from */
    const src = insightTab !== 'taggroup' ? trades : trades.flatMap(t => { const have = tradeTags(t), ids = (window.tgList?.() || []).filter(g => g.tags.some(x => have.includes(x))).map(g => g.id); return (ids.length ? ids : ['']).map(id => ({ ...t, _g: id })); });
    const rows = groupBy(src, d.f, d.o), mx = Math.max(1, ...rows.map(r => Math.abs(r.net)));
    body = `<div class="ins-list">${rows.map(r => `<div class="ins-row"><span class="ins-k">${d.label ? d.label(r.k) : esc(r.k)}</span><span class="ins-bar"><i class="${r.net >= 0 ? 'p' : 'n'}" style="width:${Math.abs(r.net) / mx * 100}%"></i></span><span class="ins-n">${r.n} trade${r.n > 1 ? 's' : ''} · ${Math.round(r.w / r.n * 100)}% win</span><b class="${r.net >= 0 ? 'positive' : 'negative'}">${sgn(+r.net.toFixed(2))}</b></div>`).join('')}</div>`;
  }
  el.innerHTML = `<div class="panel-head"><div><h3 class="ph">${icon('pie-chart', 15)}Performance breakdown</h3><div class="sub">${sub}</div></div><div class="seg-tabs" role="tablist">${Object.entries(defs).map(([k, x]) => `<button role="tab" class="${k === insightTab ? 'on' : ''}" data-tab="${k}" aria-selected="${k === insightTab}">${x.tab || x.l.split(' ')[0]}</button>`).join('')}</div></div>`
    + (per ? `<div class="ins-opts"><span>${tx('Date used', 'تاریخ مبنا')}</span><div class="seg-tabs" id="insDb"><button type="button" data-db="open" class="${dateBasis === 'open' ? 'on' : ''}">${tx('Open time', 'زمان ورود')}</button><button type="button" data-db="close" class="${dateBasis === 'close' ? 'on' : ''}">${tx('Close time', 'زمان خروج')}</button></div></div>` : '')
    + body;
  if (insightTab === 'session') {
    el.insertAdjacentHTML('beforeend', `<label class="dy-tz"><span>Broker server time (UTC offset)</span><select class="filter" id="tzSel">${[-5, -4, 0, 1, 2, 3, 4].map(v => `<option value="${v}"${v === serverUtc() ? ' selected' : ''}>UTC${v < 0 ? v : '+' + v}</option>`).join('')}</select></label>`);
    $('tzSel').onchange = e => { localStorage.setItem(KTZ, e.target.value); renderInsights(); };
  }
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { insightTab = b.dataset.tab; renderInsights(); });
  $('insDb')?.addEventListener('click', e => { const b = e.target.closest('[data-db]'); if (!b) return; setDateBasis(b.dataset.db); renderInsights(); renderTable(); });
}
