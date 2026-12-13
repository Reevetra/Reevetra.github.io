'use strict';
/* Positions table: filters, sorting, paging, strategy column and day / week / month groups. */
const KGRP = 'mt-journal-table-group', NUMK = ['volume', 'entry', 'gross', 'commission', 'swap', 'id'];
let tblGroup = 'none'; const tblOpen = new Set(); let lastSel = null;   // groups start closed; tblOpen holds the ones opened by hand
try { const g = localStorage.getItem(KGRP); if (['none', 'day', 'week', 'month'].includes(g)) tblGroup = g; } catch (e) { }

/* tags the person put on positions in their journals */
const tradeTags = t => { const j = journals[t.id]; return j && j.touched && Array.isArray(j.sections) ? j.sections.filter(s => s.type === 'chips').flatMap(s => s.value || []).map(String) : []; };
function fillTagFilter() {
  const sel = $('tagFilter'), cur = sel.value, names = [...new Set(trades.flatMap(tradeTags))].sort((a, b) => a.localeCompare(b)), groups = window.tgList?.() || [];
  const sig = JSON.stringify([names, groups]); if (sel.dataset.sig === sig) return;
  sel.dataset.sig = sig;
  const op = n => `<option class="sg-user" value="t:${esc(n)}">${esc(n)}</option>`, used = new Set(groups.flatMap(g => g.tags));
  const rest = names.filter(n => !used.has(n));
  sel.innerHTML = '<option value="">Tag · All</option>' + groups.map(g => `<optgroup class="sg-user" label="${esc(g.name)}"><option class="sg-user" value="g:${esc(g.id)}">${tx('Whole group', 'کل گروه')}: ${esc(g.name)}</option>${g.tags.map(op).join('')}</optgroup>`).join('') + rest.map(op).join('');
  sel.value = cur; if (sel.selectedIndex < 0) sel.value = '';
}
/* value is "t:<tag>" or "g:<group id>" */
function tagMatch(t, v) {
  const have = tradeTags(t);
  if (v.startsWith('t:')) return have.includes(v.slice(2));
  const g = (window.tgList?.() || []).find(x => x.id === v.slice(2));
  return !g || g.tags.some(x => have.includes(x));
}
$('tagFilter').addEventListener('pointerdown', fillTagFilter); $('tagFilter').addEventListener('focus', fillTagFilter);

function filters() {
  const v = id => $(id).value, q = v('search').toLowerCase(), rf = v('resultFilter'), jf = v('journalFilter');
  const day = t => t.open.slice(0, 10).replaceAll('.', '-');
  return trades.filter(t => {
    if (v('tagFilter') && !tagMatch(t, v('tagFilter'))) return false;
    if (v('symbolFilter') && t.symbol !== v('symbolFilter')) return false;
    if (v('sideFilter') && t.side !== v('sideFilter')) return false;
    if (rf === 'win' && !(t.net > 0)) return false;
    if (rf === 'loss' && !(t.net <= 0)) return false;
    if (rf === 'costly' && !(t.gross > 0 && rn(t) <= 0)) return false;   // gross profit that commission and swap turned into a loss
    if (rf === 'be' && Math.abs(t.net) >= 0.005) return false;
    if (jf && (jf === 'yes') !== jdone(t.id)) return false;
    if (v('fromDate') && day(t) < v('fromDate')) return false;
    if (v('toDate') && day(t) > v('toDate')) return false;
    if (q && !`${t.position} ${t.symbol} ${t.side}`.toLowerCase().includes(q)) return false;
    return true;
  });
}
function sortVal(t, k) {
  if (k === 'net') return rn(t);                                  // the net column always sorts by real net
  if (k === 'strategy') { const s = stratOf(t); return s ? s.name.toLowerCase() : '\uffff'; }
  return NUMK.includes(k) ? +t[k] : t[k];
}
function sortRows(a) { return a.sort((p, q) => { const x = sortVal(p, sort.key), y = sortVal(q, sort.key); return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; }); }

function tradeRow(t, multi) {
  const g = plBasis === 'gross', n = rn(t);
  return `<tr data-id="${esc(t.id)}" class="${selected === t.id ? 'selected' : ''}">${multi ? `<td>${acctChip(t)}</td>` : ''}<td>${esc(t.open)}</td><td class="muted">${t.position}</td><td style="color:#a89bff;font-weight:700">${t.symbol}</td><td><span class="badge ${t.side.toLowerCase()}">${t.side}</span></td><td>${t.volume.toFixed(2)}</td><td>${t.entry.toFixed(t.dp || 5)}</td><td>${t.sl || '—'}</td><td>${t.tp || '—'}</td><td>${esc(t.close)}</td><td>${t.exit.toFixed(t.dp || 5)}</td><td class="negative">${money(t.commission)}</td><td>${money(t.swap)}</td><td class="${t.gross >= 0 ? 'positive' : 'negative'}">${g ? `<b>${money(t.gross)}</b>` : money(t.gross)}</td><td class="${n >= 0 ? 'positive' : 'negative'}">${g ? money(n) : `<b>${money(n)}</b>`}</td><td>${sgPill(t)}</td><td><span class="dot ${jdone(t.id) ? '' : 'empty'}" title="${jdone(t.id) ? 'Journal started' : 'No journal yet'}"></span></td></tr>`;
}
function groupRow(g, cols, mx) {
  const key = tblGroup + ':' + g.p.k, closed = !tblOpen.has(key), s = sumsOf(g.rows), wr = s.n ? Math.round(s.w / s.n * 100) : 0;
  return `<tr class="grp-row${closed ? ' closed' : ''}" data-grp="${esc(key)}"><td colspan="${cols}"><div class="grp-h"><button type="button" class="grp-t" aria-expanded="${!closed}">${icon('chevron-down', 14)}<b>${esc(g.p.label)}</b>${g.p.range ? `<small dir="auto">${esc(g.p.range)}</small>` : ''}</button>
<span class="grp-c">${tx(`${s.n} position${s.n === 1 ? '' : 's'}`, `${s.n} پوزیشن`)}</span><span class="grp-c">${tx('Win rate', 'نرخ برد')} <b dir="ltr">${wr}%</b></span>
<span class="grp-m"><span>${tx('Gross', 'ناخالص')}</span><b dir="ltr" class="${s.gross >= 0 ? 'positive' : 'negative'}">${money(s.gross)}</b></span><span class="grp-m"><span>${tx('Costs', 'هزینه‌ها')}</span><b dir="ltr" class="${s.costs >= 0 ? '' : 'negative'}">${money(s.costs)}</b></span><span class="grp-m net"><span>${tx('Net', 'خالص')}</span><b dir="ltr" class="${s.net >= 0 ? 'positive' : 'negative'}">${money(s.net)}</b></span>
<i class="grp-bar"><u class="${s.pl >= 0 ? 'p' : 'n'}" style="width:${mx ? Math.abs(s.pl) / mx * 100 : 0}%"></u></i></div></td></tr>`;
}
function tableSummary(list) {
  const s = sumsOf(list), wr = s.n ? s.w / s.n * 100 : 0, avg = s.n ? s.pl / s.n : 0, c = v => v >= 0 ? 'positive' : 'negative';
  const i = (k, v) => `<div class="ts-i"><span>${k}</span>${v}</div>`;
  $('tblSum').innerHTML = i(tx('Positions', 'پوزیشن‌ها'), `<b>${s.n}</b>`) + i(tx('Win rate', 'نرخ برد'), `<b dir="ltr">${s.n ? wr.toFixed(1) + '%' : '—'}</b>`) + i(tx('Gross P/L', 'سود و زیان ناخالص'), `<b dir="ltr" class="${c(s.gross)}">${money(s.gross)}</b>`) + i(tx('Costs', 'هزینه‌ها'), `<b dir="ltr" class="${s.costs < 0 ? 'negative' : ''}">${money(s.costs)}</b>`) + i(tx('Net P/L', 'سود و زیان خالص'), `<b dir="ltr" class="${c(s.net)}">${money(s.net)}</b>`) + i(plBasis === 'gross' ? tx('Average (gross)', 'میانگین (ناخالص)') : tx('Average (net)', 'میانگین (خالص)'), `<b dir="ltr" class="${c(avg)}">${money(avg)}</b>`);
}
function renderTable() {
  const multi = scope === 'all' && accounts.length > 1, cols = (multi ? 1 : 0) + 16, grouped = tblGroup !== 'none';
  fillTagFilter();
  let list = filters(), html = '', info;
  const limit = pageSize === 0 ? Math.max(list.length, 1) : pageSize;
  if (grouped) {
    const groups = groupPeriods(list, tblGroup, sort.key === 'open' ? sort.dir : -1);
    groups.forEach(g => sortRows(g.rows));
    if (selected && selected !== lastSel) { const sg = groups.find(g => g.rows.some(t => t.id === selected)); if (sg) tblOpen.add(tblGroup + ':' + sg.p.k); }   // a newly selected position (Next, calendar...) opens its group
    lastSel = selected;
    visible = groups.flatMap(g => g.rows);
    const mx = Math.max(0, ...groups.map(g => Math.abs(sumsOf(g.rows).pl)));
    html = groups.map(g => groupRow(g, cols, mx) + (!tblOpen.has(tblGroup + ':' + g.p.k) ? '' : g.rows.map(t => tradeRow(t, multi)).join(''))).join('');
    info = tx(`${groups.length} group${groups.length === 1 ? '' : 's'} · ${visible.length} positions`, `${groups.length} گروه · ${visible.length} پوزیشن`);
    page = 0;
  } else {
    visible = sortRows(list);
    const pages = Math.max(1, Math.ceil(visible.length / limit));
    page = Math.max(0, Math.min(page, pages - 1));
    html = visible.slice(page * limit, (page + 1) * limit).map(t => tradeRow(t, multi)).join('');
    const start = visible.length ? page * limit + 1 : 0, end = Math.min((page + 1) * limit, visible.length);
    info = `${start}–${end} of ${visible.length} positions`;
    $('pageNo').textContent = `${page + 1} / ${pages}`;
  }
  $('thAcct').classList.toggle('hidden', !multi);
  $('tradeRows').innerHTML = html;
  $('emptyState').classList.toggle('hidden', visible.length !== 0);
  $('tableCount').textContent = `${visible.length} matching positions · ${trades.length} total`;
  $('pageInfo').textContent = info;
  if ($('pageSizeSelect')) $('pageSizeSelect').value = pageSize === 0 ? 'all' : String(pageSize);
  /* group toolbar state */
  $('tradeHistoryPanel').classList.toggle('is-grouped', grouped);
  document.querySelectorAll('#grpSeg [data-grp]').forEach(b => b.classList.toggle('on', b.dataset.grp === tblGroup));
  document.querySelectorAll('#dbSeg [data-db]').forEach(b => b.classList.toggle('on', b.dataset.db === dateBasis));
  document.querySelectorAll('#tblTools .grp-only').forEach(x => x.classList.toggle('hidden', !grouped));
  document.querySelectorAll('.trade-table th[data-sort]').forEach(th => th.classList.toggle('sorted', th.dataset.sort === sort.key));
  tableSummary(visible);
  const w = document.querySelector('#tradeHistoryPanel .table-wrap'); if (w) w.style.setProperty('--tw', w.clientWidth + 'px');
}
['symbolFilter', 'sideFilter', 'resultFilter', 'journalFilter', 'tagFilter', 'fromDate', 'toDate', 'search'].forEach(id => $(id).addEventListener('input', () => { page = 0; renderTable(); }));
$('clearFilters').onclick = $('emptyClear').onclick = () => { ['symbolFilter', 'sideFilter', 'resultFilter', 'journalFilter', 'tagFilter', 'fromDate', 'toDate', 'search'].forEach(id => $(id).value = ''); page = 0; renderTable(); };
$('pageSizeSelect').addEventListener('change', e => { const v = e.currentTarget.value; pageSize = v === 'all' ? 0 : Math.max(1, parseInt(v, 10) || 10); page = 0; renderTable(); });
$('prevPage').onclick = () => { page--; renderTable(); }; $('nextPage').onclick = () => { page++; renderTable(); };
document.querySelectorAll('.trade-table th[data-sort]').forEach(th => th.addEventListener('click', () => { const k = th.dataset.sort; if (sort.key === k) sort.dir *= -1; else sort = { key: k, dir: 1 }; renderTable(); }));

/* day / week / month groups */
$('grpSeg').onclick = e => { const b = e.target.closest('[data-grp]'); if (!b) return; tblGroup = b.dataset.grp; try { localStorage.setItem(KGRP, tblGroup); } catch (x) { } tblOpen.clear(); page = 0; renderTable(); };
$('dbSeg').onclick = e => { const b = e.target.closest('[data-db]'); if (!b) return; setDateBasis(b.dataset.db); tblOpen.clear(); renderTable(); renderInsights(); };
$('grpOpenAll').onclick = () => { groupPeriods(filters(), tblGroup).forEach(g => tblOpen.add(tblGroup + ':' + g.p.k)); renderTable(); };
$('grpCloseAll').onclick = () => { tblOpen.clear(); renderTable(); };
$('tradeRows').addEventListener('click', e => {
  const h = e.target.closest('tr.grp-row'); if (!h) return;
  const k = h.dataset.grp; tblOpen.has(k) ? tblOpen.delete(k) : tblOpen.add(k); renderTable();
});
addEventListener('resize', () => { const w = document.querySelector('#tradeHistoryPanel .table-wrap'); if (w) w.style.setProperty('--tw', w.clientWidth + 'px'); });

function acctChip(t) { const a = accOf(t); if (!a) return ''; return `<span class="acct-chip" style="--c:${colorOf(accBroker(a) || accLabel(a))}" title="${esc(accLabel(a))}">${esc(accLabel(a).slice(0, 16))}</span>`; }
