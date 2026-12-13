'use strict';
/* Date grouping shared by the positions table and the performance breakdown.
   Weeks are ISO weeks (Monday to Sunday). Positions are grouped by open time by default; the person can switch to close time. */
const KDB = 'mt-journal-date-basis';
let dateBasis = 'open';
try { dateBasis = localStorage.getItem(KDB) === 'close' ? 'close' : 'open'; } catch (e) { }
const isFa = () => document.documentElement.lang === 'fa';
const tx = (en, fa) => (isFa() ? fa : en);

function setDateBasis(v) {
  dateBasis = v === 'close' ? 'close' : 'open';
  try { localStorage.setItem(KDB, dateBasis); } catch (e) { }
}
/* "YYYY-MM-DD" of a position, by open or close time */
const pIso = t => String((dateBasis === 'close' ? (t.close || t.open) : t.open) || '').slice(0, 10).replace(/\./g, '-');
const pAt = s => new Date(s + 'T00:00:00Z');
const pAdd = (s, n) => { const d = pAt(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const pMon = s => pAdd(s, -((pAt(s).getUTCDay() + 6) % 7));
const pFmt = (s, o) => pAt(s).toLocaleDateString(isFa() ? 'fa-IR-u-ca-gregory' : 'en-US', { timeZone: 'UTC', ...o });
/* Persian order is day then month; formatted apart so the parts don't get reshuffled right-to-left */
const pDay = s => pFmt(s, { day: 'numeric' }) + ' ' + pFmt(s, { month: 'long' });
function isoWeek(s) {
  const thu = pAt(pAdd(pMon(s), 3)), y = thu.getUTCFullYear();
  return { y, w: Math.floor((thu - Date.UTC(y, 0, 1)) / 864e5 / 7) + 1 };
}
/* group descriptor of one position: k = key, ord = sortable start date, label and range for display */
function periodOf(t, mode) {
  const s = pIso(t);
  if (mode === 'day') return { k: s, ord: s, label: pFmt(s, { weekday: 'short', month: 'short', day: 'numeric' }), range: pFmt(s, { year: 'numeric' }) };
  if (mode === 'month') { const k = s.slice(0, 7); return { k, ord: k + '-01', label: pFmt(k + '-01', { month: 'long', year: 'numeric' }), range: '' }; }
  const m = pMon(s), e = pAdd(m, 6), w = isoWeek(s);
  return { k: w.y + '-W' + String(w.w).padStart(2, '0'), ord: m, label: tx('Week ', 'هفته ') + w.w, range: isFa() ? pDay(m) + ' تا ' + pDay(e) + ' ' + pFmt(e, { year: 'numeric' }) : pFmt(m, { month: 'short', day: 'numeric' }) + ' – ' + pFmt(e, { month: 'short', day: 'numeric', year: 'numeric' }) };
}
/* positions in groups, in the order of ord (dir = 1 oldest first, -1 newest first) */
function groupPeriods(list, mode, dir = -1) {
  const m = new Map();
  list.forEach(t => { const p = periodOf(t, mode); let g = m.get(p.k); if (!g) { g = { p, rows: [] }; m.set(p.k, g); } g.rows.push(t); });
  return [...m.values()].sort((a, b) => (a.p.ord < b.p.ord ? -1 : a.p.ord > b.p.ord ? 1 : 0) * dir);
}
/* sums with real values (gross and costs never depend on the chosen basis) */
function sumsOf(list) {
  let gross = 0, costs = 0, net = 0, pl = 0, w = 0;
  list.forEach(t => { gross += t.gross; costs += (t.commission || 0) + (t.swap || 0); net += rn(t); pl += t.net; if (t.net > 0) w++; });
  const f = v => +v.toFixed(2);
  return { n: list.length, w, gross: f(gross), costs: f(costs), net: f(net), pl: f(pl) };
}
