'use strict';
/* Identity: journal file title, statement tabs, account card, account editing, loaded-statement list, generic form dialog. */
const AV_COLORS = ['#7b6cf0', '#2bb3a3', '#e9607c', '#d99a2b', '#4f83ff', '#3fb37f'];
const initialsOf = s => { const w = String(s || '?').replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + ((w[1] || w[0] || '')[1] || '')).toUpperCase(); };
const colorOf = s => { let h = 0; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return AV_COLORS[h % AV_COLORS.length]; };
const maskNum = n => String(n || '').replace(/\d(?=\d{3})/g, '•');
function acctStats(a) {
  const ts = allTrades.filter(t => t.acc === a.key), net = +ts.reduce((x, t) => x + t.net, 0).toFixed(2);
  const ok = a.sources.length && a.sources.every(s => s.initial > 0), ini = ok ? a.sources.reduce((x, s) => x + s.initial, 0) : null;
  return { n: ts.length, net, ini, bal: ini == null ? null : +(ini + net).toFixed(2), from: (ts[0]?.open || '').slice(0, 10), to: lastClose(ts).slice(0, 10), j: ts.filter(t => jdone(t.id)).length };
}
const dFmt = s => String(s || '').replace(/\./g, '-');
const avatar = (a, big) => { const t = accBroker(a) || accLabel(a); return `<span class="av${big ? ' lg' : ''}" style="--c:${colorOf(t)}">${esc(initialsOf(t))}</span>`; };
const kindBadges = a => { const s = a.sources[0] || {}; return (s.kind ? `<span class="badge ${s.kind === 'real' ? 'win' : 'neutral'}">${esc(s.kind.toUpperCase())}</span>` : '') + (s.mode ? `<span class="badge neutral">${esc(s.mode.toUpperCase())}</span>` : ''); };
const fact = (l, v) => v ? `<div class="ac-fact"><span class="metric-label">${esc(l)}</span><b title="${esc(v)}">${esc(v)}</b></div>` : '';

function renderIdentity() {
  const el = $('idSection'); if (!el) return;
  el.classList.toggle('hidden', !accounts.length || uploadOpen); if (!accounts.length) return;
  const cur = activeAccount(), tot = allTrades.length, jn = allTrades.filter(t => jdone(t.id)).length;
  const tabs = accounts.length > 1 && scope !== 'all' ? `<div class="acct-tabs" role="tablist"><button role="tab" class="tab ${scope === 'all' ? 'on' : ''}" data-scope="all"><span class="av sm all">${icon('layers', 13)}</span>All statements<em>${accounts.length}</em></button>${accounts.map(a => `<button role="tab" class="tab ${scope === a.key ? 'on' : ''}" data-scope="${esc(a.key)}">${avatar(a).replace('class="av"', 'class="av sm"')}<span class="tt">${esc(accLabel(a))}</span><em>${acctStats(a).n}</em></button>`).join('')}</div>` : '';
  let card;
  if (cur) {
    const st = acctStats(cur), s = cur.sources[0] || {}, multi = cur.sources.length > 1;
    const title = cur.label || accBroker(cur) || 'Statement', sub = [cur.label ? accBroker(cur) : '', multi ? '' : s.server].filter(Boolean).join(' · ');
    card = `<div class="acct-card">${avatar(cur, true)}<div class="ac-main"><div class="ac-title">${esc(title)}${kindBadges(cur)}</div><div class="ac-sub">${esc(sub || 'Edit to add the broker name')}</div></div>
<div class="ac-actions"><button class="btn" data-ac="edit">${icon('pencil', 14)}<span>Edit</span></button><button class="btn" data-ac="add">${icon('plus', 14)}<span>Add statement</span></button><button class="btn danger" data-ac="remove" title="Remove this statement from the journal">${icon('trash', 14)}<span>Remove statement</span></button></div><div class="ac-facts">${fact(multi ? 'Accounts' : 'Account no.', accNumber(cur))}${multi ? '' : fact('Account owner', s.name)}${multi ? '' : fact('Currency', s.currency)}${multi ? '' : fact('Leverage', s.leverage)}${fact('Period', st.from ? `${dFmt(st.from)} → ${dFmt(st.to)}` : '')}${fact('Positions', `${st.n} · ${st.j} journaled`)}${st.bal != null ? fact('Balance', money(st.bal)) : ''}${fact('Statement file', multi ? `${cur.sources.length} statements` : s.fileName)}</div></div>`;
  } else {
    const rows = accounts.map(a => { const st = acctStats(a); return `<button class="ac-mini" data-scope="${esc(a.key)}">${avatar(a).replace('class="av"', 'class="av sm"')}<span class="am-t"><b>${esc(accLabel(a))}</b><small>${esc([accNumber(a) ? '#' + accNumber(a) : '', st.from ? `${dFmt(st.from)} → ${dFmt(st.to)}` : ''].filter(Boolean).join(' · '))}</small></span><span class="am-n">${st.n}<small>positions</small></span><b class="${st.net >= 0 ? 'positive' : 'negative'}">${money(st.net)}</b></button>`; }).join('');
    card = accounts.length > 1 ? `<div class="acct-card all"><span class="av lg all">${icon('layers', 22)}</span><div class="ac-main"><div class="ac-title">All statements</div><div class="ac-sub">Combined view of all statements</div></div><div class="ac-actions"><button class="btn" data-ac="add">${icon('plus', 14)}<span>Add statement</span></button></div><div class="ac-list">${rows}</div></div>` : '';
  }
  el.innerHTML = `<div class="jfile"><span class="jf-ic">${icon('file-text', 18)}</span><div class="jf-main"><span class="metric-label">JOURNAL FILE</span><input id="jTitle" class="title-input" value="${esc(meta.title)}" maxlength="80" aria-label="Journal title" spellcheck="false" dir="auto"></div><span class="jf-meta">${accounts.length} statement${accounts.length > 1 ? 's' : ''} · ${tot} positions · ${jn} journaled</span></div>${tabs}${card}`;
}
$('idSection').addEventListener('click', e => {
  const sc = e.target.closest('[data-scope]'); if (sc) { setScope(sc.dataset.scope); renderAll(); return; }
  const ac = e.target.closest('[data-ac]'); if (!ac) return;
  if (ac.dataset.ac === 'add') $('importBtn').click();
  if (ac.dataset.ac === 'edit') editAccount(activeAccount());
  if (ac.dataset.ac === 'remove') { const a = activeAccount(); if (a) removeAccount(a.key); }
});
$('idSection').addEventListener('change', e => {
  if (!e.target.matches('#jTitle')) return;
  meta.title = e.target.value.trim() || 'My trade journal'; e.target.value = meta.title; meta.titleAt = Date.now(); saveMeta(); document.title = `${meta.title} · Reevetra`; updateTitles(); cloudDirty();
});
$('idSection').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#jTitle')) e.target.blur(); });

async function editAccount(a) {
  if (!a) return; const single = a.sources.length === 1, s = a.sources[0] || {};
  const v = await askForm({ title: 'Account details', text: 'Shown in the account box and in exported views. MetaTrader fills most of this automatically; fix anything it missed.', ok: 'Save', fields: [
    { id: 'label', label: 'Account title', value: a.label, placeholder: 'e.g. Main live account', wide: true },
    { id: 'broker', label: 'Broker', value: accBroker(a), placeholder: 'e.g. Exness' },
    ...(single ? [{ id: 'number', label: 'Account number', value: s.number }, { id: 'server', label: 'Server', value: s.server }, { id: 'currency', label: 'Currency', value: s.currency, placeholder: 'USD' }, { id: 'leverage', label: 'Leverage', value: s.leverage, placeholder: '1:500' },
      { id: 'kind', label: 'Type', type: 'select', value: s.kind || '', options: [['', 'Not set'], ['real', 'Real'], ['demo', 'Demo'], ['contest', 'Contest']] }] : [])] });
  if (!v) return;
  a.label = v.label.trim(); a.broker = v.broker.trim();
  if (single) ['number', 'server', 'currency', 'leverage', 'kind'].forEach(k => { s[k] = (v[k] || '').trim(); });
  a.updated = Date.now(); saveTrades(); renderAll();
}
async function removeAccount(key) {
  const a = accounts.find(x => x.key === key); if (!a) return;
  const last = accounts.length === 1;
  const c = last
    ? await askChoice({ title: `Remove “${accLabel(a)}”?`, text: 'This is the only statement in this journal. If you remove it, the journal stays: its title, notes and screenshots are kept and you can upload another statement into it later. Notes written on its positions stay saved, but you will not see them until a statement with the same tickets is uploaded. If this journal is not about this statement at all, delete the whole journal instead.', actions: [{ label: 'Cancel', value: 'cancel', focus: true }, { label: 'Remove statement only', value: 'ok' }, { label: 'Delete whole journal', value: 'journal', cls: 'danger' }] })
    : await askChoice({ title: `Remove “${accLabel(a)}”?`, text: 'Its positions leave this journal, on every device connected to GitHub too. Your journal notes stay saved and come back if you upload a statement with the same tickets.', actions: [{ label: 'Cancel', value: 'cancel' }, { label: 'Remove statement', value: 'ok', cls: 'danger' }] });
  if (c === 'journal') { deleteJournal(); return; }
  if (c !== 'ok') return;
  meta.del.accounts[key] = { ts: Date.now(), nums: srcNums(a) }; saveMeta();
  allTrades = allTrades.filter(t => t.acc !== key); accounts = accounts.filter(x => x.key !== key);
  if (scope === key) setScope('all'); selected = null; applyScope(); saveTrades(); renderAll();
  if (typeof ghOn === 'function' && ghOn() && !gh.auto) notify('Statement removed. Press Save to remove it from GitHub and your other devices too');
}
/* Delete the whole journal: statements, notes, screenshots. This device and, when connected, the GitHub copy. Starts a fresh empty journal. */
async function deleteJournal() {
  const hasData = allTrades.length || Object.values(journals).some(j => j.touched), online = typeof ghOn === 'function' && ghOn();
  for (;;) {
    const c = await askChoice({ title: `Delete journal “${meta.title}”?`,
      text: online ? 'All statements, notes and screenshots of this journal are erased from this device and from GitHub. This cannot be undone. Export a backup first if you might need it.' : 'All statements, notes and screenshots of this journal are erased from this device. This cannot be undone. Export a backup first if you might need it.',
      actions: [{ label: 'Cancel', value: 'cancel', focus: true }, ...(hasData ? [{ label: 'Export backup first', value: 'export' }] : []), { label: 'Delete journal', value: 'ok', cls: 'danger' }] });
    if (c === 'export') { await exportJournal(); continue; }
    if (c !== 'ok') return;
    break;
  }
  if (online) {
    if (gbusy) { notify('Saving to GitHub is in progress. Try again in a moment'); return; }
    try { await ghEnsureRepo(); await ghDeleteJournal(meta.id); } catch (e) { notify('Delete failed: ' + ghMsg(e)); return; }   // nothing is touched locally when GitHub refuses
  }
  const pics = new Set(Object.values(journals).flatMap(j => j.sections || []).filter(s => s.type === 'images' && Array.isArray(s.value)).flatMap(s => s.value).filter(v => typeof v === 'string' && v.startsWith('img:')).map(v => v.slice(4)));
  clearTimeout(gtimer);
  accounts = []; allTrades = []; journals = {}; selected = null; scope = 'all'; uploadOpen = false;
  meta = { title: 'My trade journal', id: 'j-' + uid(), created: Date.now(), titleAt: 0, del: { accounts: {}, notes: {} } };
  try { localStorage.setItem(KS4, JSON.stringify({ accounts, trades: allTrades })); localStorage.setItem(KJ, '{}'); localStorage.setItem(KSC, 'all'); } catch (e) { }
  saveMeta();
  if (online) { gh.sha = ''; gh.dirty = false; gh.last = Date.now(); saveGh(); gstate = 'ok'; }
  for (const n of pics) { try { await imgDrop(n); IMG_URL.delete(n); IMG_FAIL.delete(n); } catch (e) { } }
  $('backupBar')?.classList.add('hidden'); $('journalView')?.classList.add('hidden'); $('journalContent')?.classList.add('hidden'); $('journalEmpty')?.classList.remove('hidden');
  applyScope(); renderAll(); window.scrollTo({ top: 0 });
  notify(online ? 'Journal deleted from this device and GitHub' : 'Journal deleted');
}
/* Start a separate, empty journal. The current one is not deleted: with GitHub it stays there and can be opened again from Restore from GitHub. */
async function newJournal() {
  const has = allTrades.length || Object.values(journals).some(j => j.touched), online = typeof ghOn === 'function' && ghOn();
  if (online && gbusy) { notify('Saving to GitHub is in progress. Try again in a moment'); return; }
  if (has) {
    for (;;) {
      const dirty = online && gh.dirty;
      const c = await askChoice({ title: 'Start a new journal?',
        text: online ? (dirty ? 'You have changes that are not on GitHub yet. Save them first, or they are lost from this device. The current journal stays on GitHub and can be opened again from Restore from GitHub.' : 'The current journal stays on GitHub. You can open it again any time from Restore from GitHub.') : 'The current journal is only on this device and will be removed from it. Export a backup first if you might need it.',
        actions: [{ label: 'Cancel', value: 'cancel', focus: true }, ...(dirty ? [{ label: 'Save, then start new', value: 'save' }] : []), ...(!online ? [{ label: 'Export backup first', value: 'export' }] : []), { label: dirty ? 'Start without saving' : 'Start new journal', value: 'ok', cls: online && !dirty ? '' : 'danger' }] });
      if (c === 'export') { await exportJournal(); continue; }
      if (c === 'save') { if (!(await cloudPush({}))) return; break; }
      if (c !== 'ok') return;
      break;
    }
  }
  const v = await askForm({ title: 'New journal', fields: [{ id: 'title', label: 'Journal name', value: 'My trade journal', wide: true }], ok: 'Create' });
  if (!v) return;
  await ghWipeLocal({ title: (v.title || '').trim() || 'My trade journal', own: true, quiet: true });
  notify('New journal started. Upload a statement to begin');
}
/* list of loaded statements inside the upload view (or, with no statement left, the journal that is kept) */
function renderLoaded() {
  const el = $('loadedList'); if (!el) return;
  const kept = Object.values(journals).filter(j => j.touched).length, keep = !accounts.length && (kept || Object.keys(meta.del.accounts).length || meta.title !== 'My trade journal');
  el.classList.toggle('hidden', !accounts.length && !keep); if (!accounts.length && !keep) { el.innerHTML = ''; return; }
  if (!accounts.length) {   // a journal without statements stays: add another statement to it, or delete it
    el.innerHTML = `<div class="ld-h"><b>Your journal</b><span class="sub">It has no statements right now. Upload one to continue this journal, or delete it if you want to start over.</span></div><div class="ld-row"><span class="av sm" style="--c:${colorOf(meta.title)}">${esc(initialsOf(meta.title))}</span><div class="ld-t"><b dir="auto">${esc(meta.title)}</b><small>${kept ? kept + ' journal entries saved' : 'No journal entries yet'}</small></div><button class="btn danger" data-deljournal type="button">${icon('trash', 14)}<span>Delete journal</span></button></div>`;
    return;
  }
  el.innerHTML = `<div class="ld-h"><b>Loaded statements</b><span class="sub">Statements with a different account number are kept apart unless you choose to merge them.</span></div>` + accounts.map(a => { const st = acctStats(a); return `<div class="ld-row">${avatar(a).replace('class="av"', 'class="av sm"')}<div class="ld-t"><b>${esc(accLabel(a))}</b><small>${esc([accNumber(a) ? '#' + accNumber(a) : 'no account number', st.from ? `${dFmt(st.from)} → ${dFmt(st.to)}` : '', a.sources.map(s => s.currency).filter(Boolean)[0] || ''].filter(Boolean).join(' · '))}</small></div><span class="ld-n">${st.n} positions</span><button class="btn" data-edit="${esc(a.key)}" aria-label="Edit">${icon('pencil', 14)}</button><button class="btn danger" data-remove="${esc(a.key)}" aria-label="Remove">${icon('trash', 14)}</button></div>`; }).join('');
}
$('loadedList').addEventListener('click', e => {
  const r = e.target.closest('[data-remove]'), d = e.target.closest('[data-edit]');
  if (e.target.closest('[data-deljournal]')) deleteJournal(); else if (r) removeAccount(r.dataset.remove); else if (d) editAccount(accounts.find(a => a.key === d.dataset.edit));
});
/* line used in exported views (account number masked) */
function viewAcctLine() {
  const list = scope === 'all' ? accounts : accounts.filter(a => a.key === scope);
  if (list.length !== 1) return `${list.length} statements`;
  const a = list[0], s = a.sources[0] || {};
  return [a.label, accBroker(a), accNumber(a) ? 'account ' + maskNum(accNumber(a)) : '', s.currency, s.leverage].filter(Boolean).join(' · ') || fileName || 'Statement';
}
/* ---------- generic form dialog ---------- */
function askForm({ title, text, fields, ok = 'Save' }) {
  return new Promise(res => {
    const box = document.createElement('div'); box.className = 'dlg';
    const inp = f => f.type === 'select' ? `<select class="field" name="${f.id}">${f.options.map(([v, l]) => `<option value="${esc(v)}"${v === f.value ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>` : `<input class="field" name="${f.id}" type="${f.type || 'text'}" value="${esc(f.value ?? '')}" placeholder="${esc(f.placeholder || '')}" autocomplete="off" spellcheck="false">`;
    box.innerHTML = `<form class="dlg-card form"><h3>${esc(title)}</h3>${text ? `<p class="muted">${esc(text)}</p>` : ''}<div class="fgrid">${fields.map(f => `<label class="fld${f.wide ? ' wide' : ''}"><span>${esc(f.label)}</span>${inp(f)}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</label>`).join('')}</div><div class="dlg-actions"><button type="button" class="btn" data-x>Cancel</button><button class="btn primary" type="submit">${esc(ok)}</button></div></form>`;
    document.body.appendChild(box);
    const done = v => { box.remove(); document.removeEventListener('keydown', key, true); res(v); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); done(null); } };
    document.addEventListener('keydown', key, true);
    box.addEventListener('mousedown', e => { if (e.target === box) done(null); });
    box.querySelector('[data-x]').onclick = () => done(null);
    box.querySelector('form').onsubmit = e => { e.preventDefault(); done(Object.fromEntries(new FormData(e.target).entries())); };
    box.querySelector('input,select')?.focus();
  });
}
