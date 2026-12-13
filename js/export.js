'use strict';
const KEXP = 'mt-journal-last-export';
/* one payload for file export, cloud sync and restore (v5; older v3/v4 files are still readable) */
function buildPayload() {
  const out = {}; for (const k in journals) if (journals[k].touched) out[k] = journals[k];
  return { app: 'trade-journal', version: 5, appVersion: typeof APP_VERSION !== 'undefined' ? APP_VERSION : '', exported: new Date().toISOString(), title: meta.title, titleAt: meta.titleAt || 0, deleted: meta.del, accounts, trades: allTrades, journals: out, template };
}
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); }
async function exportJournal() {
  const data = JSON.parse(JSON.stringify(buildPayload())), n = Object.keys(data.journals).length;
  if (!n && !allTrades.length) { notify('Nothing to export yet. Upload a statement or write a journal entry first'); return; }
  const miss = await imgInlinePayload(data);
  download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `${slug(meta.title)}-${new Date().toISOString().slice(0, 10)}.json`);
  try { localStorage.setItem(KEXP, String(Date.now())); } catch (e) { }
  $('backupBar')?.classList.add('hidden'); notify(`${n} journal entries + ${allTrades.length} positions exported` + (miss ? ` · ${miss} screenshot(s) were not available on this device` : ''));
}
function exportCsv() {
  if (!tradesNet.length) { notify('Upload a statement first'); return; }
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`, plain = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const head = ['Account', 'Ticket', 'Open time', 'Symbol', 'Type', 'Volume', 'Open price', 'S/L', 'T/P', 'Close time', 'Close price', 'Commission', 'Swap', 'Gross P/L', 'Net P/L', 'Journaled', 'Strategy', 'Tags', 'Rating', 'Analysis'];
  const rows = tradesNet.map(t => {
    const j = jdone(t.id) ? journals[t.id] : null, secs = j ? j.sections : [], a = accOf(t);
    const tags = secs.filter(s => s.type === 'chips').flatMap(s => s.value || []).join('; '), rt = secs.find(s => s.type === 'rating')?.value || '', tx = plain(secs.find(s => s.type === 'text')?.value);
    return [a ? accLabel(a) : '', t.position, t.open, t.symbol, t.side, t.volume, t.entry, t.sl, t.tp, t.close, t.exit, t.commission, t.swap, t.gross, t.net, j ? 'yes' : 'no', sgName(t), tags, rt, tx].map(q).join(',');
  });
  download(new Blob(['\ufeff' + [head.map(q).join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' }), `${slug(meta.title)}-positions-${new Date().toISOString().slice(0, 10)}.csv`);
  notify(`${tradesNet.length} positions exported as CSV`);
}
