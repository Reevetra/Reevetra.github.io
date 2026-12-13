'use strict';
/* Monthly P/L calendar: one cell per day (by close date), weekly totals, click a day to filter the table. */
let calMonth = null;
const p2 = n => String(n).padStart(2, '0');
function dayMap() {
  const m = {};
  trades.forEach(t => { const d = (t.close || t.open).slice(0, 10), r = m[d] || (m[d] = { net: 0, n: 0, w: 0 }); r.net += t.net; r.n++; if (t.net > 0) r.w++; });
  return m;
}
function renderCalendar() {
  const el = $('calendarPanel'); if (!el || !trades.length) return;
  const dm = dayMap(), months = [...new Set(Object.keys(dm).map(d => d.slice(0, 7)))].sort();
  if (!calMonth || calMonth < months[0] || calMonth > months[months.length - 1]) calMonth = months[months.length - 1];
  const [y, mo] = calMonth.split('.').map(Number), lead = (new Date(y, mo - 1, 1).getDay() + 6) % 7, days = new Date(y, mo, 0).getDate();
  const keys = Object.keys(dm).filter(k => k.startsWith(calMonth)), mx = Math.max(1, ...keys.map(k => Math.abs(dm[k].net)));
  const total = +keys.reduce((a, k) => a + dm[k].net, 0).toFixed(2), gd = keys.filter(k => dm[k].net > 0).length, rd = keys.filter(k => dm[k].net <= 0).length;
  const fmt = n => (n > 0 ? '+' : '') + money(n);
  const short = n => { const a = Math.abs(n), s = a >= 1e6 ? (a / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'k' : a >= 1e3 ? (a / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(Math.round(a)); return (n > 0 ? '+' : n < 0 ? '-' : '') + '$' + s; };
  let cells = '', wk = 0, wn = 0;
  const flush = () => { cells += `<div class="cal-wk ${wn ? (wk >= 0 ? 'positive' : 'negative') : ''}">${wn ? fmt(+wk.toFixed(2)) : ''}</div>`; wk = 0; wn = 0; };
  for (let i = 0; i < lead; i++) cells += '<div class="cal-d empty"></div>';
  for (let d = 1; d <= days; d++) {
    const k = `${calMonth}.${p2(d)}`, r = dm[k], col = (d + lead - 1) % 7;
    if (r) { wk += r.net; wn++; }
    const a = r ? (.1 + Math.abs(r.net) / mx * .22).toFixed(2) : 0;
    cells += `<div class="cal-d ${r ? 'has ' + (r.net > 0 ? 'up' : 'down') : ''} ${col > 4 ? 'we' : ''}" ${r ? `data-day="${k}" tabindex="0" role="button" aria-label="${k}: ${fmt(r.net)}, ${r.n} trades"` : ''} ${r ? `style="--a:${a}"` : ''}><span class="dn">${d}</span>${r ? `<b class="${r.net > 0 ? 'positive' : 'negative'}" title="${fmt(+r.net.toFixed(2))}"><i class="cf">${fmt(+r.net.toFixed(2))}</i><i class="cc">${short(r.net)}</i></b><small>${r.n} trade${r.n > 1 ? 's' : ''}</small>` : ''}</div>`;
    if (col === 6 || d === days) { if (d === days) for (let c = col + 1; c < 7; c++) cells += '<div class="cal-d empty"></div>'; flush(); }
  }
  const name = new Date(y, mo - 1, 1).toLocaleString('en', { month: 'long', year: 'numeric' });
  el.innerHTML = `<div class="panel-head"><div><h3 class="ph">${icon('layers', 15)}Monthly calendar</h3><div class="sub">Daily ${plBasis === 'gross' ? 'gross' : 'net'} P/L by close date · click a day to filter the table</div></div>
<div class="cal-nav"><button class="btn" id="calPrev" aria-label="Previous month" ${calMonth <= months[0] ? 'disabled' : ''}>${icon('chevron-left', 15)}</button><b class="cal-title">${name}</b><button class="btn" id="calNext" aria-label="Next month" ${calMonth >= months[months.length - 1] ? 'disabled' : ''}>${icon('chevron-right', 15)}</button></div></div>
<div class="cal-sum"><span>Month <b class="${total >= 0 ? 'positive' : 'negative'}">${fmt(total)}</b></span><span>Green days <b class="positive">${gd}</b></span><span>Red days <b class="negative">${rd}</b></span><span>Trading days <b>${keys.length}</b></span></div>
<div class="cal-grid">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Week'].map(x => `<div class="cal-h${x === 'Week' ? ' cal-hwk' : ''}">${x}</div>`).join('')}${cells}</div>`;
}
$('calendarPanel').addEventListener('click', e => {
  const nav = e.target.closest('#calPrev,#calNext');
  if (nav) { const [y, m] = calMonth.split('.').map(Number), d = new Date(y, m - 1 + (nav.id === 'calNext' ? 1 : -1), 1); calMonth = `${d.getFullYear()}.${p2(d.getMonth() + 1)}`; renderCalendar(); return; }
  const c = e.target.closest('[data-day]'); if (!c) return;
  const iso = c.dataset.day.replace(/\./g, '-'); $('fromDate').value = iso; $('toDate').value = iso;
  $('fromDate').dispatchEvent(new Event('input', { bubbles: true })); $('toDate').dispatchEvent(new Event('input', { bubbles: true }));
  $('tradeHistoryPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
$('calendarPanel').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-day]')) { e.preventDefault(); e.target.click(); } });
