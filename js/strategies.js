'use strict';
/* Strategies: create and manage them, give every position one, compare their results.
   Everything lives in one journal entry (journals.strategies = { sections: [], strat: { list, map } }) so backup,
   merge and GitHub sync carry it like the goals entry.
     list[]  { id, name, color, desc, checklist, status: 'active' | 'archived', rules: { symbols[], side, session, tags[] }, created, updated }
     map     { [positionId]: strategyId } */
(function () {
  const KEY = 'strategies', KV = 'mt-journal-sg-view', KO = 'mt-journal-sg-open', KS = 'mt-journal-sg-sort', KA = 'mt-journal-sg-arch';
  const COLORS = ['#7b6cf0', '#2bb3a3', '#e9607c', '#d99a2b', '#4f83ff', '#3fb37f', '#c05cf0', '#f08a4b', '#2cb5d8', '#8d9bb5'];
  const PRESETS = [['Breakout', 'بریک‌اوت'], ['Trend following', 'روندیابی'], ['Reversal', 'برگشتی'], ['Pullback', 'پولبک'], ['Range', 'رنج'], ['Scalping', 'اسکالپ'], ['News', 'اخبار'], ['Liquidity sweep', 'جمع‌آوری نقدینگی']];
  const SESS = [['Asia', 'آسیا'], ['London', 'لندن'], ['London + New York', 'لندن + نیویورک'], ['New York', 'نیویورک']];
  const ls = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } };
  const lset = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  let open = false, view = ls(KV, 'cards') === 'table' ? 'table' : 'cards', sortKey = ls(KS, 'net'), showArch = ls(KA, '0') === '1';
  const drawer = new Set();
  let tsort = { k: 'net', d: -1 };

  /* ---------- data ---------- */
  const data = () => { const j = journals[KEY]; return j && j.strat && Array.isArray(j.strat.list) ? j.strat : { list: [], map: {} }; };
  const list = () => data().list;
  const byId = id => list().find(s => s.id === id) || null;
  const uidS = () => 's' + Math.random().toString(36).slice(2, 7) + Date.now().toString(36).slice(-3);
  function write(fn) {
    const j = journals[KEY] ||= { sections: [] };
    if (!j.strat || !Array.isArray(j.strat.list)) j.strat = { list: [], map: {} };
    j.strat.map ||= {};
    fn(j.strat);
    j.touched = 1; j.updated = Date.now();
    save(false); cloudDirty();
  }
  window.sgList = list;
  window.sgById = byId;
  window.stratOf = t => { const d = data(), id = d.map && d.map[t.id]; return id ? d.list.find(s => s.id === id) || null : null; };
  window.sgOk = id => id === 'none' || !!byId(id);
  window.sgNone = () => tx('Unassigned', 'بدون استراتژی');
  window.sgName = t => { const s = stratOf(t); return s ? s.name : sgNone(); };
  window.sgOpen = () => { open = true; lset(KO, '1'); renderStrategies(); };
  const refresh = () => renderAll();

  /* ---------- rules ---------- */
  const tagsOf = t => { const j = journals[t.id]; return j && j.touched && Array.isArray(j.sections) ? j.sections.filter(s => s.type === 'chips').flatMap(s => s.value || []).map(x => String(x).toLowerCase()) : []; };
  const rulesOf = s => ({ symbols: [], side: 'any', session: 'any', tags: [], ...(s.rules || {}) });
  const hasRules = s => { const r = rulesOf(s); return !!(r.symbols.length || r.side !== 'any' || r.session !== 'any' || r.tags.length); };
  function match(s, t) {
    const r = rulesOf(s); if (!hasRules(s)) return false;
    if (r.symbols.length && !r.symbols.includes(String(t.symbol).toUpperCase())) return false;
    if (r.side !== 'any' && t.side !== r.side) return false;
    if (r.session !== 'any' && sessionOf(t) !== r.session) return false;
    if (r.tags.length) { const have = tagsOf(t); if (!r.tags.some(x => have.includes(x.toLowerCase()))) return false; }
    return true;
  }
  const splitList = v => String(v || '').split(/[,،;\n]/).map(x => x.trim()).filter(Boolean);

  /* ---------- numbers ---------- */
  const sum = (a, f) => a.reduce((x, t) => x + f(t), 0);
  const cash = n => `<b dir="ltr" class="${n < 0 ? 'negative' : n > 0 ? 'positive' : ''}">${n > 0 ? '+' : ''}${money(+n.toFixed(2))}</b>`;
  const hold = ms => { const m = Math.round(ms / 60000); if (m < 60) return m + (isFa() ? ' دقیقه' : 'm'); const h = Math.floor(m / 60); if (h < 48) return h + (isFa() ? ' ساعت ' : 'h ') + (m % 60) + (isFa() ? ' دقیقه' : 'm'); return Math.floor(h / 24) + (isFa() ? ' روز ' : 'd ') + (h % 24) + (isFa() ? ' ساعت' : 'h'); };
  function metrics(ts) {
    const st = computeStats(asBasis(ts), 0), avgW = st.W.length ? st.gp / st.W.length : 0, avgL = st.L.length ? st.gl / st.L.length : 0;
    const holds = ts.map(t => tms(t.close) - tms(t.open)).filter(v => v >= 0);
    const gross = +sum(ts, t => t.gross).toFixed(2), net = +sum(ts, rn).toFixed(2);
    return { ...st, gross, realNet: net, costs: +(net - gross).toFixed(2), avgW, avgL, payoff: avgL ? avgW / Math.abs(avgL) : 0,
      hold: holds.length ? holds.reduce((a, v) => a + v, 0) / holds.length : null,
      last: ts.length ? ts.reduce((m, t) => ((t.close || t.open) > m ? (t.close || t.open) : m), '').slice(0, 10).replace(/\./g, '-') : '',
      jn: ts.filter(t => jdone(t.id)).length };
  }
  const pf = m => (m.gl ? m.pf.toFixed(2) : m.gp > 0 ? '∞' : '—');
  function verdict(m) {
    if (!m.n) return ['none', tx('No positions', 'بدون پوزیشن')];
    if (m.n < 10) return ['small', tx('Small sample', 'نمونه‌ی کم')];
    return m.net > 0 && m.pf >= 1 ? ['good', tx('Profitable', 'سودده')] : ['bad', tx('Losing', 'زیان‌ده')];
  }

  /* ---------- small builders ---------- */
  const dot = c => `<i class="sg-dot" style="--c:${esc(c)}"></i>`;
  const pill = (t, cls = '') => {
    const s = stratOf(t);
    return `<button type="button" class="sg-pill ${s ? '' : 'none'} ${cls}" data-sg-pick="${esc(t.id)}" aria-haspopup="menu" title="${esc(tx('Choose a strategy', 'انتخاب استراتژی'))}"${s ? ` style="--c:${esc(s.color)}"` : ''}>${dot(s ? s.color : '#8890b8')}<span class="${s ? 'sg-user' : ''}">${s ? esc(s.name) : tx('Assign', 'انتساب')}</span>${icon('chevron-down', 11)}</button>`;
  };
  window.sgAssign = (id, sid) => assign([id], sid, true);
  window.sgPill = pill;
  window.sgJournal = t => { const el = $('jStrat'); if (el) el.innerHTML = pill(t, 'lg'); };

  /* ---------- assign ---------- */
  function assign(ids, sid, quiet) {
    const d = data(), prev = {}; ids.forEach(id => { prev[id] = d.map[id] || null; });
    const changed = ids.filter(id => (prev[id] || null) !== (sid || null)); if (!changed.length) return;
    write(st => { changed.forEach(id => { if (sid) st.map[id] = sid; else delete st.map[id]; }); });
    refresh();
    if (quiet) return;
    const s = sid && byId(sid);
    notify(s ? tx(`${changed.length} position${changed.length > 1 ? 's' : ''} assigned to “${s.name}”`, `${changed.length} پوزیشن به «${s.name}» منتسب شد`) : tx(`Strategy removed from ${changed.length} position${changed.length > 1 ? 's' : ''}`, `استراتژی از ${changed.length} پوزیشن برداشته شد`),
      { label: tx('Undo', 'برگشت'), fn: () => { write(st => { changed.forEach(id => { if (prev[id]) st.map[id] = prev[id]; else delete st.map[id]; }); }); refresh(); } });
  }
  async function bulkAssign(ids, sid) {
    const d = data(), clash = ids.filter(id => d.map[id] && d.map[id] !== sid);
    if (sid && clash.length) {
      const v = await askChoice({ title: tx('Replace the strategy on some positions?', 'استراتژی بعضی پوزیشن‌ها جایگزین شود؟'),
        text: tx(`${clash.length} of these ${ids.length} positions already belong to another strategy.`, `${clash.length} پوزیشن از این ${ids.length} پوزیشن قبلاً استراتژی دیگری دارند.`),
        actions: [{ label: tx('Cancel', 'لغو'), value: 'cancel', focus: true }, { label: tx('Only unassigned', 'فقط بدون استراتژی‌ها'), value: 'free' }, { label: tx('Replace all', 'همه جایگزین شود'), value: 'all' }] });
      if (v === 'cancel' || !v) return;
      if (v === 'free') ids = ids.filter(id => !d.map[id]);
    }
    assign(ids, sid);
  }

  /* ---------- picker popover ---------- */
  let pop = null, popOff = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } if (popOff) { popOff(); popOff = null; } }
  function openPick(anchor, ids, cur) {
    if (pop && pop._a === anchor) return closePop();
    closePop();
    const L2 = list().filter(s => s.status !== 'archived' || s.id === cur), counts = {};
    Object.values(data().map).forEach(id => { counts[id] = (counts[id] || 0) + 1; });
    const multi = ids.length > 1;
    pop = document.createElement('div'); pop.className = 'sg-pop'; pop._a = anchor; pop.setAttribute('role', 'menu');
    const item = (sid, color, label, n, user) => `<button type="button" role="menuitem" class="sg-pi${cur === sid ? ' on' : ''}" data-sid="${esc(sid)}">${dot(color)}<span class="${user ? 'sg-user' : ''}">${esc(label)}</span>${n != null ? `<em>${n}</em>` : ''}${cur === sid ? icon('check', 13) : ''}</button>`;
    pop.innerHTML = `<div class="sg-ph">${multi ? tx(`Assign ${ids.length} positions`, `انتساب ${ids.length} پوزیشن`) : tx('Strategy', 'استراتژی')}</div>`
      + (L2.length > 7 ? `<input class="field sg-ps" type="search" placeholder="${esc(tx('Search strategies', 'جستجوی استراتژی'))}" autocomplete="off">` : '')
      + `<div class="sg-pl">${L2.map(s => item(s.id, s.color, s.name, counts[s.id] || 0, true)).join('') || `<div class="sg-pe">${tx('No strategies yet', 'هنوز استراتژی‌ای نیست')}</div>`}</div>`
      + `<div class="sg-pf">${cur || multi ? `<button type="button" role="menuitem" class="sg-pi" data-sid="">${icon('x', 13)}<span>${tx('No strategy', 'بدون استراتژی')}</span></button>` : ''}<button type="button" role="menuitem" class="sg-pi add" data-new="1">${icon('plus', 13)}<span>${tx('New strategy…', 'استراتژی جدید…')}</span></button></div>`;
    document.body.append(pop);
    const place = () => {
      const r = anchor.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, rtl = document.documentElement.dir === 'rtl';
      let x = rtl ? r.right - w : r.left; x = Math.max(8, Math.min(innerWidth - w - 8, x));
      let y = r.bottom + 6; if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 6);
      pop.style.left = x + 'px'; pop.style.top = y + 'px';
    };
    place();
    const q = pop.querySelector('.sg-ps');
    if (q) { q.focus(); q.oninput = () => { const v = q.value.toLowerCase(); pop.querySelectorAll('.sg-pl .sg-pi').forEach(b => { b.hidden = !!v && !b.textContent.toLowerCase().includes(v); }); }; }
    const go = sid => (ids.length > 1 ? bulkAssign(ids, sid) : assign(ids, sid));
    pop.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      closePop();
      if (b.dataset.new) { const s = await editStrategy(null); if (s) go(s.id); return; }
      go(b.dataset.sid || null);
    };
    const away = e => { if (pop && !pop.contains(e.target) && !anchor.contains(e.target)) closePop(); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); closePop(); anchor.focus?.(); } };
    const y0 = scrollY, mv = e => { if (pop && !pop.contains(e.target) && Math.abs(scrollY - y0) > 4) closePop(); };
    setTimeout(() => { document.addEventListener('pointerdown', away, true); }, 0);
    document.addEventListener('keydown', key, true); addEventListener('scroll', mv, true); addEventListener('resize', closePop);
    popOff = () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', key, true); removeEventListener('scroll', mv, true); removeEventListener('resize', closePop); };
  }
  function onPick(e) {
    const b = e.target.closest('[data-sg-pick]'); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    const id = b.dataset.sgPick, t = allTrades.find(x => x.id === id), s = t && stratOf(t);
    openPick(b, [id], s ? s.id : '');
  }
  $('tradeRows').addEventListener('click', onPick, true);
  $('jStrat')?.addEventListener('click', onPick);

  /* ---------- editor dialog ---------- */
  function edit(s) {
    return new Promise(resolve => {
      const isNew = !s, used = new Set(list().map(x => x.color));
      const cur = s || { name: '', color: COLORS.find(c => !used.has(c)) || COLORS[list().length % COLORS.length], desc: '', checklist: '', status: 'active', rules: {} };
      const r = rulesOf(cur), syms = [...allTrades.reduce((m, t) => m.set(t.symbol, (m.get(t.symbol) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
      const box = document.createElement('div'); box.className = 'dlg sg-dlg';
      const custom = !COLORS.includes(cur.color);
      box.innerHTML = `<form class="dlg-card form sg-form" novalidate>
<h3>${icon('layers', 18)}${isNew ? tx('New strategy', 'استراتژی جدید') : tx('Edit strategy', 'ویرایش استراتژی')}</h3>
<p class="muted">${tx('A strategy is the plan behind a trade. Give each position one and the app shows which plans make money.', 'استراتژی یعنی برنامه‌ای که پشت معامله است. به هر پوزیشن یک استراتژی بده تا ببینی کدام برنامه‌ها سود می‌سازند.')}</p>
<div class="fgrid">
<label class="fld wide"><span>${tx('Name', 'نام')}</span><input class="field" name="name" maxlength="40" value="${esc(cur.name)}" placeholder="${esc(tx('e.g. London breakout', 'مثلاً بریک‌اوت لندن'))}" autocomplete="off" dir="auto"><small class="sg-err" hidden></small></label>
<div class="fld wide"><span>${tx('Color', 'رنگ')}</span><div class="sg-sws">${COLORS.map(c => `<label class="sg-sw"><input type="radio" name="color" value="${c}"${cur.color === c ? ' checked' : ''}><i style="--c:${c}"></i></label>`).join('')}<label class="sg-sw cust" title="${esc(tx('Custom color', 'رنگ دلخواه'))}"><input type="radio" name="color" value="${esc(custom ? cur.color : '#7b6cf0')}"${custom ? ' checked' : ''}><i style="--c:${esc(custom ? cur.color : '#7b6cf0')}"></i><input type="color" value="${/^#[0-9a-f]{6}$/i.test(cur.color) ? cur.color : '#7b6cf0'}" aria-label="${esc(tx('Custom color', 'رنگ دلخواه'))}"></label></div></div>
<label class="fld wide"><span>${tx('Description', 'توضیح')}</span><textarea class="field textarea" name="desc" rows="2" maxlength="300" dir="auto" placeholder="${esc(tx('When do you use it and what edge does it have?', 'کی ازش استفاده می‌کنی و مزیتش چیه؟'))}">${esc(cur.desc)}</textarea></label>
<label class="fld wide"><span>${tx('Entry checklist', 'چک‌لیست ورود')}</span><textarea class="field textarea" name="checklist" rows="3" maxlength="800" dir="auto" placeholder="${esc(tx('One rule per line, e.g. Higher timeframe agrees', 'هر قانون در یک خط، مثلاً هم‌جهت با تایم‌فریم بالاتر'))}">${esc(cur.checklist)}</textarea></label>
<label class="fld"><span>${tx('Status', 'وضعیت')}</span><select class="field" name="status"><option value="active"${cur.status !== 'archived' ? ' selected' : ''}>${tx('Active', 'فعال')}</option><option value="archived"${cur.status === 'archived' ? ' selected' : ''}>${tx('Archived', 'بایگانی‌شده')}</option></select></label>
<div class="fld sg-hint"><span>${tx('Auto-assign rules', 'قوانین انتساب خودکار')}</span><small>${tx('Optional. Fill any of these and “Auto-assign” can sort positions into this strategy for you.', 'اختیاری. هر کدام را پر کنی، «انتساب خودکار» می‌تواند پوزیشن‌ها را خودش در این استراتژی بگذارد.')}</small></div>
<label class="fld"><span>${tx('Symbols', 'نمادها')}</span><input class="field" name="symbols" value="${esc(r.symbols.join(', '))}" placeholder="EURUSD, XAUUSD" dir="ltr" autocomplete="off" spellcheck="false">${syms.length ? `<span class="sg-qc">${syms.map(x => `<button type="button" class="sg-q" data-sym="${esc(x)}">${esc(x)}</button>`).join('')}</span>` : ''}</label>
<label class="fld"><span>${tx('Tags in the journal', 'تگ‌های ژورنال')}</span><input class="field" name="tags" value="${esc(r.tags.join(', '))}" placeholder="${esc(tx('FVG, Breakout', 'FVG, Breakout'))}" autocomplete="off" dir="auto"><small>${tx('Matches any tag you put on a position.', 'با هر تگی که روی پوزیشن گذاشته‌ای جور می‌شود.')}</small></label>
<label class="fld"><span>${tx('Direction', 'جهت')}</span><select class="field" name="side"><option value="any"${r.side === 'any' ? ' selected' : ''}>${tx('Any', 'هر دو')}</option><option value="BUY"${r.side === 'BUY' ? ' selected' : ''}>${tx('Buy only', 'فقط خرید')}</option><option value="SELL"${r.side === 'SELL' ? ' selected' : ''}>${tx('Sell only', 'فقط فروش')}</option></select></label>
<label class="fld"><span>${tx('Session', 'سشن')}</span><select class="field" name="session"><option value="any"${r.session === 'any' ? ' selected' : ''}>${tx('Any', 'هر سشن')}</option>${SESS.map(([e, f]) => `<option value="${e}"${r.session === e ? ' selected' : ''}>${tx(e, f)}</option>`).join('')}</select></label>
</div>
<div class="dlg-actions sg-acts">${isNew ? '' : `<button type="button" class="btn danger" data-del>${tx('Delete', 'حذف')}</button><span class="sg-sp"></span>`}<button type="button" class="btn" data-x>${tx('Cancel', 'لغو')}</button><button class="btn primary" type="submit">${tx('Save strategy', 'ذخیره‌ی استراتژی')}</button></div></form>`;
      document.body.appendChild(box);
      const f = box.querySelector('form'), err = box.querySelector('.sg-err'), cc = box.querySelector('.cust input[type=color]'), cr = box.querySelector('.cust input[type=radio]');
      const done = v => { box.remove(); document.removeEventListener('keydown', key, true); resolve(v); };
      const key = e => { if (e.key === 'Escape') { e.stopPropagation(); done(null); } };
      document.addEventListener('keydown', key, true);
      box.addEventListener('mousedown', e => { if (e.target === box) done(null); });
      box.querySelector('[data-x]').onclick = () => done(null);
      cc.oninput = () => { cr.value = cc.value; cr.checked = true; cr.nextElementSibling.style.setProperty('--c', cc.value); };
      box.querySelector('[data-sym]')?.closest('.sg-qc').addEventListener('click', e => { const b = e.target.closest('[data-sym]'); if (!b) return; const i = f.elements.symbols, a = splitList(i.value).map(x => x.toUpperCase()); if (!a.includes(b.dataset.sym)) a.push(b.dataset.sym); i.value = a.join(', '); });
      const del = box.querySelector('[data-del]');
      if (del) del.onclick = async () => {
        const n = Object.values(data().map).filter(id => id === s.id).length;
        box.style.display = 'none';
        const v = await askChoice({ title: tx(`Delete “${s.name}”?`, `«${s.name}» حذف شود؟`), text: tx(`${n} position${n === 1 ? '' : 's'} will become unassigned. Trades and journal notes are not deleted. You can archive the strategy instead to keep its history.`, `${n} پوزیشن بدون استراتژی می‌شود. معاملات و یادداشت‌های ژورنال حذف نمی‌شوند. اگر می‌خواهی سابقه‌اش بماند، به‌جای حذف بایگانی کن.`), actions: [{ label: tx('Cancel', 'لغو'), value: 'cancel', focus: true }, { label: tx('Delete strategy', 'حذف استراتژی'), value: 'ok', cls: 'danger' }] });
        if (v === 'ok') done({ del: true }); else box.style.display = '';
      };
      f.onsubmit = e => {
        e.preventDefault();
        const v = Object.fromEntries(new FormData(f).entries()), name = v.name.trim();
        const fail = m => { err.textContent = m; err.hidden = false; f.elements.name.focus(); };
        if (!name) return fail(tx('Give the strategy a name.', 'یک نام برای استراتژی بنویس.'));
        if (list().some(x => x.id !== (s && s.id) && x.name.toLowerCase() === name.toLowerCase())) return fail(tx('Another strategy already has this name.', 'استراتژی دیگری با همین نام هست.'));
        done({ name, color: v.color || cur.color, desc: v.desc.trim(), checklist: v.checklist.trim(), status: v.status, rules: { symbols: splitList(v.symbols).map(x => x.toUpperCase()), tags: splitList(v.tags), side: v.side, session: v.session } });
      };
      f.elements.name.focus();
    });
  }
  /* create or update; returns the strategy (or null when cancelled or deleted) */
  async function editStrategy(s) {
    const v = await edit(s); if (!v) return null;
    if (v.del) { write(st => { st.list = st.list.filter(x => x.id !== s.id); Object.keys(st.map).forEach(k => { if (st.map[k] === s.id) delete st.map[k]; }); }); if (stratView === s.id) setView({ strat: 'all' }); else refresh(); notify(tx('Strategy deleted', 'استراتژی حذف شد')); return null; }
    let out = s;
    write(st => {
      if (s) { const o = st.list.find(x => x.id === s.id); if (o) { Object.assign(o, v, { updated: Date.now() }); out = o; } }
      else { out = { id: uidS(), ...v, created: Date.now(), updated: Date.now() }; st.list.push(out); }
    });
    refresh(); notify(s ? tx('Strategy saved', 'استراتژی ذخیره شد') : tx(`Strategy “${out.name}” created`, `استراتژی «${out.name}» ساخته شد`));
    return out;
  }
  window.sgNew = () => editStrategy(null);
  window.sgEdit = id => { const s = byId(id); return s ? editStrategy(s) : null; };

  /* ---------- auto-assign by rules ---------- */
  async function autoAssign() {
    const act = list().filter(s => s.status !== 'archived' && hasRules(s));
    if (!act.length) { await askChoice({ title: tx('No rules to apply yet', 'هنوز قانونی برای اعمال نیست'), text: tx('Open a strategy, fill in “Auto-assign rules” (symbols, direction, session or tags) and come back.', 'یک استراتژی را باز کن، بخش «قوانین انتساب خودکار» (نماد، جهت، سشن یا تگ) را پر کن و برگرد.'), actions: [{ label: tx('OK', 'باشه'), value: 'ok', focus: true }] }); return; }
    const plan = all => { const out = {}; allTrades.forEach(t => { if (!all && stratOf(t)) return; const s = act.find(x => match(x, t)); if (s && (data().map[t.id] || null) !== s.id) out[t.id] = s.id; }); return out; };
    const a = plan(false), b = plan(true), na = Object.keys(a).length, nb = Object.keys(b).length;
    if (!nb) { notify(tx('No position matches your rules, or they are already assigned', 'هیچ پوزیشنی با قوانین جور نیست یا قبلاً منتسب شده')); return; }
    const acts = [{ label: tx('Cancel', 'لغو'), value: 'cancel', focus: true }];
    if (na) acts.push({ label: tx(`Unassigned only (${na})`, `فقط بدون استراتژی‌ها (${na})`), value: 'free' });
    if (nb > na) acts.push({ label: tx(`All matching (${nb})`, `همه‌ی هم‌خوان‌ها (${nb})`), value: 'all' });
    const v = await askChoice({ title: tx('Apply auto-assign rules', 'اعمال قوانین انتساب خودکار'), text: tx(`${act.length} strateg${act.length === 1 ? 'y has' : 'ies have'} rules. The first strategy whose rules match a position gets it. Positions that already have a strategy are only changed if you choose “All matching”.`, `${act.length} استراتژی قانون دارد. هر پوزیشن به اولین استراتژی‌ای که قوانینش با آن جور باشد می‌رسد. پوزیشن‌هایی که از قبل استراتژی دارند فقط با گزینه‌ی «همه‌ی هم‌خوان‌ها» تغییر می‌کنند.`), actions: acts });
    if (v !== 'free' && v !== 'all') return;
    const m = v === 'free' ? a : b, d = data(), prev = {}; Object.keys(m).forEach(id => { prev[id] = d.map[id] || null; });
    write(st => { Object.assign(st.map, m); });
    refresh();
    notify(tx(`${Object.keys(m).length} positions assigned by your rules`, `${Object.keys(m).length} پوزیشن طبق قوانین منتسب شد`), { label: tx('Undo', 'برگشت'), fn: () => { write(st => { Object.keys(prev).forEach(id => { if (prev[id]) st.map[id] = prev[id]; else delete st.map[id]; }); }); refresh(); } });
  }
  window.sgBulk = anchor => { if (!visible.length) return notify(tx('No positions to assign', 'پوزیشنی برای انتساب نیست')); openPick(anchor, visible.map(t => t.id), ''); };

  /* ---------- panel ---------- */
  const spark = (cv, c) => cv.length > 2 ? `<svg class="sg-spark" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true"><path d="${curvePath(cv, 120, 34, 3)}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>` : '<span class="sg-spark"></span>';
  const row = (k, v, tip) => `<div${tip ? ` title="${esc(tip)}"` : ''}><span>${k}</span>${v}</div>`;
  const plainNum = (v, d = 2) => `<b dir="ltr">${isFinite(v) ? v.toFixed(d) : '—'}</b>`;

  function buckets() {
    const d = data(), ids = new Set(d.list.map(s => s.id)), by = new Map(d.list.map(s => [s.id, []])), none = [];
    tradesAcct.forEach(t => { const id = d.map[t.id]; if (id && ids.has(id)) by.get(id).push(t); else none.push(t); });
    return { by, none };
  }
  function card(s, m, ctx) {
    const [vk, vl] = verdict(m), r = rulesOf(s), focus = stratView === s.id, bw = ctx.maxAbs ? Math.abs(m.net) / ctx.maxAbs * 100 : 0;
    const rules = hasRules(s) ? `<div class="sg-rules" title="${esc(tx('Auto-assign rules', 'قوانین انتساب خودکار'))}">${[...r.symbols.map(x => `<span>${esc(x)}</span>`), r.side !== 'any' ? `<span>${r.side === 'BUY' ? tx('Buy', 'خرید') : tx('Sell', 'فروش')}</span>` : '', r.session !== 'any' ? `<span>${tx(r.session, (SESS.find(x => x[0] === r.session) || [])[1])}</span>` : '', ...r.tags.map(x => `<span>#${esc(x)}</span>`)].join('')}</div>` : '';
    const months = groupPeriods(m.T, 'month', -1).slice(0, 6), mx = Math.max(1, ...months.map(g => Math.abs(sumsOf(g.rows).pl)));
    const syms = [...m.T.reduce((a, t) => a.set(t.symbol, (a.get(t.symbol) || 0) + t.net), new Map())].sort((a, b) => b[1] - a[1]).slice(0, 3);
    const open = drawer.has(s.id);
    return `<article class="sg-card${s.status === 'archived' ? ' arch' : ''}${focus ? ' focus' : ''}" data-id="${esc(s.id)}" style="--c:${esc(s.color)}">
<header class="sg-ch"><span class="sg-badge-dot">${dot(s.color)}</span><div class="sg-ct"><h4 class="sg-user" dir="auto">${esc(s.name)}</h4>${s.desc ? `<p class="sg-user" dir="auto">${esc(s.desc)}</p>` : `<p class="muted">${tx('No description yet', 'هنوز توضیحی نیست')}</p>`}</div><span class="sg-v ${s.status === 'archived' ? 'arch' : vk}">${s.status === 'archived' ? tx('Archived', 'بایگانی‌شده') : vl}</span></header>
<div class="sg-big"><div><span class="sg-l">${plBasis === 'gross' ? tx('Gross P/L', 'سود و زیان ناخالص') : tx('Net P/L', 'سود و زیان خالص')}</span>${cash(m.net)}</div>${spark(m.cv, m.net >= 0 ? '#5ed39a' : '#e9607c')}</div>
<div class="sg-wr"><div class="bar"><span style="width:${m.wr}%"></span></div><span>${tx('Win rate', 'نرخ برد')} <b dir="ltr">${m.n ? m.wr.toFixed(1) + '%' : '—'}</b> · ${tx(`${m.W.length} wins`, `${m.W.length} برد`)} · ${tx(`${m.L.length} losses`, `${m.L.length} باخت`)}</span></div>
<div class="sg-grid">
${row(tx('Positions', 'پوزیشن‌ها'), `<b>${m.n}</b>`)}${row(tx('Profit factor', 'ضریب سود'), `<b dir="ltr">${pf(m)}</b>`, tx('Winning P/L ÷ losing P/L', 'مجموع سودها ÷ مجموع زیان‌ها'))}
${row(tx('Expectancy', 'امید ریاضی'), cash(m.mean), tx('Average result per position', 'میانگین نتیجه‌ی هر پوزیشن'))}${row(tx('Payoff ratio', 'نسبت سود به زیان'), m.payoff ? plainNum(m.payoff) : '<b>—</b>', tx('Average win ÷ average loss', 'میانگین سود ÷ میانگین زیان'))}
${row(tx('Average win', 'میانگین سود'), cash(m.avgW))}${row(tx('Average loss', 'میانگین زیان'), cash(m.avgL))}
${row(tx('Best position', 'بهترین پوزیشن'), cash(m.n ? m.best : 0))}${row(tx('Worst position', 'بدترین پوزیشن'), cash(m.n ? m.worst : 0))}
${row(tx('Max drawdown', 'بیشینه افت'), `<b dir="ltr" class="${m.dd ? 'negative' : ''}">${m.dd ? money(-m.dd) : '—'}</b>`)}${row(tx('Costs', 'هزینه‌ها'), cash(m.costs), tx('Commission and swap', 'کمیسیون و سواپ'))}
${row(tx('Longest win streak', 'بیشترین برد پیاپی'), `<b>${m.bw.n}</b>`)}${row(tx('Longest loss streak', 'بیشترین باخت پیاپی'), `<b>${m.bl.n}</b>`)}
${row(tx('Average hold', 'میانگین مدت نگهداری'), `<b>${m.hold == null ? '—' : hold(m.hold)}</b>`)}${row(tx('Journaled', 'ژورنال‌شده'), `<b>${m.n ? Math.round(m.jn / m.n * 100) + '%' : '—'}</b>`)}
</div>
<div class="sg-share"><span>${tx('Share of positions', 'سهم از پوزیشن‌ها')} <b dir="ltr">${ctx.total ? Math.round(m.n / ctx.total * 100) : 0}%</b></span><div class="ins-bar"><i class="${m.net >= 0 ? 'p' : 'n'}" style="width:${bw}%"></i></div><span>${tx('Contribution', 'سهم در سود و زیان')}</span></div>
${rules}
<div class="sg-more${open ? ' on' : ''}"${open ? '' : ' hidden'}>
${s.checklist ? `<div class="sg-ck"><h5>${tx('Entry checklist', 'چک‌لیست ورود')}</h5><ul>${s.checklist.split('\n').filter(x => x.trim()).map(x => `<li class="sg-user" dir="auto">${esc(x.trim())}</li>`).join('')}</ul></div>` : ''}
<div class="sg-2"><div><h5>${tx('By month', 'به تفکیک ماه')}</h5>${months.length ? months.map(g => { const p = sumsOf(g.rows).pl; return `<div class="sg-mr"><span>${esc(g.p.label)}</span><span class="ins-bar"><i class="${p >= 0 ? 'p' : 'n'}" style="width:${Math.abs(p) / mx * 100}%"></i></span>${cash(p)}</div>`; }).join('') : `<span class="muted">—</span>`}</div>
<div><h5>${tx('Top symbols', 'نمادهای برتر')}</h5>${syms.length ? syms.map(([k, v]) => `<div class="sg-mr"><span dir="ltr">${esc(k)}</span><span></span>${cash(+v.toFixed(2))}</div>`).join('') : `<span class="muted">—</span>`}<h5 class="sg-h5">${tx('Last position', 'آخرین پوزیشن')}</h5><b dir="ltr">${m.last || '—'}</b></div></div>
<div class="sg-ma"><button type="button" class="btn" data-sg="archive">${s.status === 'archived' ? tx('Restore', 'بازگردانی') : tx('Archive', 'بایگانی')}</button><button type="button" class="btn" data-sg="dup">${tx('Duplicate', 'کپی')}</button><button type="button" class="btn danger" data-sg="del">${icon('trash', 13)}<span>${tx('Delete', 'حذف')}</span></button></div></div>
<footer class="sg-cf"><button type="button" class="btn${focus ? ' primary' : ''}" data-sg="focus" aria-pressed="${focus}">${focus ? tx('Showing only this', 'فقط این نمایش داده می‌شود') : tx('Show only this', 'فقط این را نشان بده')}</button><button type="button" class="btn" data-sg="edit">${icon('pencil', 13)}<span>${tx('Edit', 'ویرایش')}</span></button><button type="button" class="btn" data-sg="more" aria-expanded="${open}">${open ? tx('Less', 'کمتر') : tx('Details', 'جزئیات')}</button></footer></article>`;
  }
  function noneCard(ts, ctx) {
    const m = metrics(ts), focus = stratView === 'none';
    return `<article class="sg-card none${focus ? ' focus' : ''}" style="--c:#8890b8"><header class="sg-ch"><span class="sg-badge-dot">${dot('#8890b8')}</span><div class="sg-ct"><h4>${tx('Unassigned', 'بدون استراتژی')}</h4><p class="muted">${tx('Positions that do not belong to any strategy yet', 'پوزیشن‌هایی که هنوز استراتژی ندارند')}</p></div><span class="sg-v ${ts.length ? 'small' : 'good'}">${ts.length ? tx('To review', 'نیاز به بررسی') : tx('All sorted', 'همه مرتب است')}</span></header>
<div class="sg-big"><div><span class="sg-l">${plBasis === 'gross' ? tx('Gross P/L', 'سود و زیان ناخالص') : tx('Net P/L', 'سود و زیان خالص')}</span>${cash(m.net)}</div>${spark(m.cv, '#8890b8')}</div>
<div class="sg-grid">${row(tx('Positions', 'پوزیشن‌ها'), `<b>${m.n}</b>`)}${row(tx('Win rate', 'نرخ برد'), `<b dir="ltr">${m.n ? m.wr.toFixed(1) + '%' : '—'}</b>`)}${row(tx('Profit factor', 'ضریب سود'), `<b dir="ltr">${pf(m)}</b>`)}${row(tx('Expectancy', 'امید ریاضی'), cash(m.mean))}</div>
<footer class="sg-cf"><button type="button" class="btn${focus ? ' primary' : ''}" data-sg="focus-none" aria-pressed="${focus}">${focus ? tx('Showing only these', 'فقط این‌ها نمایش داده می‌شوند') : tx('Show only these', 'فقط این‌ها را نشان بده')}</button></footer></article>`;
  }
  const tcell = (m, k) => ({ n: m.n, wr: m.wr, gross: m.gross, costs: m.costs, net: m.realNet, pf: m.gl ? m.pf : m.gp > 0 ? 1e9 : 0, exp: m.mean, aw: m.avgW, al: m.avgL, po: m.payoff, dd: m.dd, last: m.last })[k];
  function table(rows, ctx) {
    const cols = [['name', tx('Strategy', 'استراتژی')], ['n', tx('Positions', 'پوزیشن‌ها')], ['wr', tx('Win rate', 'نرخ برد')], ['gross', tx('Gross P/L', 'ناخالص')], ['costs', tx('Costs', 'هزینه‌ها')], ['net', tx('Net P/L', 'خالص')], ['pf', tx('Profit factor', 'ضریب سود')], ['exp', tx('Expectancy', 'امید ریاضی')], ['aw', tx('Avg win', 'میانگین سود')], ['al', tx('Avg loss', 'میانگین زیان')], ['po', tx('Payoff', 'نسبت سود به زیان')], ['dd', tx('Max DD', 'بیشینه افت')], ['last', tx('Last position', 'آخرین پوزیشن')]];
    const val = (r, k) => k === 'name' ? r.name.toLowerCase() : tcell(r.m, k);
    rows = [...rows].sort((a, b) => { const x = val(a, tsort.k), y = val(b, tsort.k); return (x > y ? 1 : x < y ? -1 : 0) * tsort.d; });
    const tot = metrics(tradesAcct), tr = (r, tot2) => { const m = r.m; return `<tr class="${r.s && r.s.status === 'archived' ? 'arch' : ''}">${`<td class="sg-tn">${r.s ? `<span class="sg-nm" style="--c:${esc(r.s.color)}">${dot(r.s.color)}<span class="sg-user">${esc(r.name)}</span></span>` : `<span class="sg-nm">${dot(tot2 ? 'var(--teal)' : '#8890b8')}<span>${esc(r.name)}</span></span>`}</td>`}<td>${m.n}</td><td dir="ltr">${m.n ? m.wr.toFixed(1) + '%' : '—'}</td><td>${cash(m.gross)}</td><td>${cash(m.costs)}</td><td>${cash(m.realNet)}</td><td dir="ltr">${pf(m)}</td><td>${cash(m.mean)}</td><td>${cash(m.avgW)}</td><td>${cash(m.avgL)}</td><td dir="ltr">${m.payoff ? m.payoff.toFixed(2) : '—'}</td><td dir="ltr">${m.dd ? money(-m.dd) : '—'}</td><td dir="ltr">${m.last || '—'}</td></tr>`; };
    return `<div class="table-wrap sg-tw"><table class="trade-table sg-table"><thead><tr>${cols.map(([k, l]) => `<th data-sgs="${k}" class="${tsort.k === k ? 'sorted' : ''}">${l}${tsort.k === k ? `<i class="sort-i">${tsort.d > 0 ? '▲' : '▼'}</i>` : ''}</th>`).join('')}</tr></thead><tbody>${rows.map(r => tr(r)).join('')}</tbody><tfoot>${tr({ name: tx('All positions', 'همه‌ی پوزیشن‌ها'), m: tot }, true)}</tfoot></table></div><div class="footer-note">${plBasis === 'gross' ? tx('Ratios, win rate and averages use gross P/L (view basis). Gross, costs and net columns always show real values.', 'ضریب‌ها، نرخ برد و میانگین‌ها بر پایه‌ی سود و زیان ناخالص (مبنای نمایش) هستند. ستون‌های ناخالص، هزینه و خالص همیشه مقدار واقعی را نشان می‌دهند.') : tx('Gross, costs and net columns show real values. Ratios and averages use net P/L (view basis).', 'ستون‌های ناخالص، هزینه و خالص مقدار واقعی را نشان می‌دهند. ضریب‌ها و میانگین‌ها بر پایه‌ی سود و زیان خالص (مبنای نمایش) هستند.')}</div>`;
  }
  const tile = (ic, k, v, sub, cls = '') => `<div class="sg-k ${cls}"><i>${icon(ic, 16)}</i><div><span>${k}</span>${v}<small>${sub}</small></div></div>`;

  window.renderStrategies = function renderStrategies() {
    const el = $('strategyPanel'); if (!el) return;
    if (!allTrades.length) { el.innerHTML = ''; return; }
    const L2 = list(), act = L2.filter(s => s.status !== 'archived'), arch = L2.length - act.length, { by, none } = buckets();
    const head = `<div class="dy-head"><span class="dy-ic">${icon('layers', 20)}</span><div class="dy-ti"><h3>${tx('Strategies', 'استراتژی‌ها')}</h3><small><span>${L2.length ? tx(`${act.length} active`, `${act.length} فعال`) + (arch ? ' · ' + tx(`${arch} archived`, `${arch} بایگانی‌شده`) : '') : tx('Group your positions by the plan behind them', 'پوزیشن‌هایت را بر اساس برنامه‌ی پشتشان دسته‌بندی کن')}</span>${none.length && L2.length ? `<b class="negative">${tx(`${none.length} unassigned`, `${none.length} بدون استراتژی`)}</b>` : ''}</small></div><button type="button" class="btn dy-toggle" data-sg="toggle" aria-expanded="${open}">${open ? tx('Close', 'بستن') : tx('Open', 'باز کردن')}</button></div>`;
    if (!open) { el.innerHTML = head; return; }
    if (!L2.length) {
      el.innerHTML = head + `<div class="dy-body"><div class="sg-empty"><span class="sg-eic">${icon('layers', 28)}</span><h4>${tx('Create your first strategy', 'اولین استراتژی‌ات را بساز')}</h4><p>${tx('Tag each position with the plan it came from. You will see win rate, profit factor and net result per strategy, and can filter the whole dashboard by one.', 'هر پوزیشن را با برنامه‌ای که از آن آمده برچسب بزن. نرخ برد، ضریب سود و نتیجه‌ی هر استراتژی را می‌بینی و می‌توانی کل داشبورد را روی یکی فیلتر کنی.')}</p><div class="sg-presets">${PRESETS.map(([e, f]) => `<button type="button" class="btn" data-preset="${esc(e)}">${icon('plus', 12)}<span>${esc(tx(e, f))}</span></button>`).join('')}</div><div class="sg-eacts"><button type="button" class="btn primary" data-sg="new">${icon('plus', 14)}<span>${tx('New strategy', 'استراتژی جدید')}</span></button></div></div></div>`;
      return;
    }
    const shown = L2.filter(s => showArch || s.status !== 'archived'), items = shown.map(s => ({ s, name: s.name, m: metrics(by.get(s.id) || []) }));
    const ranked = items.filter(x => x.m.n && x.s.status !== 'archived'), best = [...ranked].sort((a, b) => b.m.net - a.m.net)[0], worst = [...ranked].sort((a, b) => a.m.net - b.m.net)[0];
    const total = tradesAcct.length, assigned = total - none.length, cov = total ? Math.round(assigned / total * 100) : 0, nm = metrics(none);
    const kp = `<div class="sg-kpis">${tile('layers', tx('Strategies', 'استراتژی‌ها'), `<b>${act.length}</b>`, arch ? tx(`${arch} archived`, `${arch} بایگانی‌شده`) : tx('all active', 'همه فعال'))}
<div class="sg-k"><i class="sg-ring" style="--p:${cov}"><b dir="ltr">${cov}%</b></i><div><span>${tx('Coverage', 'پوشش')}</span><b>${assigned}<em> / ${total}</em></b><small>${tx('positions with a strategy', 'پوزیشن دارای استراتژی')}</small></div></div>
${tile('trending-up', tx('Top performer', 'بهترین استراتژی'), best ? `<b class="sg-user">${esc(best.name)}</b>` : '<b>—</b>', best ? cash(best.m.net) : tx('no results yet', 'هنوز نتیجه‌ای نیست'), 'good')}
${tile('trending-down', tx('Needs attention', 'نیازمند توجه'), worst && worst.m.net < 0 ? `<b class="sg-user">${esc(worst.name)}</b>` : '<b>—</b>', worst && worst.m.net < 0 ? cash(worst.m.net) : tx('nothing losing', 'هیچ‌کدام زیان‌ده نیست'), 'bad')}
${tile('alert', tx('Unassigned', 'بدون استراتژی'), `<b>${none.length}</b>`, none.length ? cash(nm.net) : tx('all positions sorted', 'همه‌ی پوزیشن‌ها مرتب‌اند'))}</div>`;
    const sorters = [['net', tx('Result', 'نتیجه')], ['wr', tx('Win rate', 'نرخ برد')], ['pf', tx('Profit factor', 'ضریب سود')], ['n', tx('Positions', 'پوزیشن‌ها')], ['name', tx('Name', 'نام')]];
    const tools = `<div class="sg-tools"><div class="seg-tabs" role="tablist"><button type="button" role="tab" class="${view === 'cards' ? 'on' : ''}" data-sg-view="cards" aria-selected="${view === 'cards'}">${tx('Cards', 'کارت‌ها')}</button><button type="button" role="tab" class="${view === 'table' ? 'on' : ''}" data-sg-view="table" aria-selected="${view === 'table'}">${tx('Compare', 'مقایسه')}</button></div>
${view === 'cards' ? `<label class="sg-sort"><span>${tx('Sort by', 'مرتب‌سازی')}</span><select class="filter" data-sg-sort>${sorters.map(([k, l]) => `<option value="${k}"${sortKey === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
${arch ? `<label class="opt sg-arch"><input type="checkbox" data-sg-arch${showArch ? ' checked' : ''}><span>${tx('Show archived', 'نمایش بایگانی‌شده‌ها')}</span></label>` : ''}<span class="sg-sp"></span>
<button type="button" class="btn" data-sg="auto" title="${esc(tx('Sort positions into strategies using each strategy’s rules', 'پوزیشن‌ها را با قوانین هر استراتژی دسته‌بندی کن'))}">${icon('refresh', 14)}<span>${tx('Auto-assign', 'انتساب خودکار')}</span></button><button type="button" class="btn primary" data-sg="new">${icon('plus', 14)}<span>${tx('New strategy', 'استراتژی جدید')}</span></button></div>`;
    let body;
    if (view === 'table') body = table([...items, { s: null, name: tx('Unassigned', 'بدون استراتژی'), m: nm }], {});
    else {
      const key = (x, k) => k === 'name' ? x.name.toLowerCase() : k === 'pf' ? (x.m.gl ? x.m.pf : x.m.gp > 0 ? 1e9 : 0) : k === 'wr' ? x.m.wr : k === 'n' ? x.m.n : x.m.net;
      const sorted = [...items].sort((a, b) => sortKey === 'name' ? (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1) : key(b, sortKey) - key(a, sortKey));
      const ctx = { total, maxAbs: Math.max(0, ...items.map(x => Math.abs(x.m.net))) };
      body = `<div class="sg-cards">${sorted.map(x => card(x.s, x.m, ctx)).join('')}${none.length ? noneCard(none, ctx) : ''}</div>`;
    }
    el.innerHTML = head + `<div class="dy-body">${kp}${tools}${body}</div>`;
  };

  /* ---------- events ---------- */
  const el = $('strategyPanel');
  el.addEventListener('click', async e => {
    const th = e.target.closest('[data-sgs]'); if (th) { const k = th.dataset.sgs; tsort = { k, d: tsort.k === k ? -tsort.d : (k === 'name' || k === 'last' ? 1 : -1) }; return renderStrategies(); }
    const vw = e.target.closest('[data-sg-view]'); if (vw) { view = vw.dataset.sgView; lset(KV, view); return renderStrategies(); }
    const pr = e.target.closest('[data-preset]'); if (pr) { const name = pr.textContent.trim(); write(st => { st.list.push({ id: uidS(), name, color: COLORS[st.list.length % COLORS.length], desc: '', checklist: '', status: 'active', rules: { symbols: [], side: 'any', session: 'any', tags: [] }, created: Date.now(), updated: Date.now() }); }); refresh(); return notify(tx(`Strategy “${name}” created`, `استراتژی «${name}» ساخته شد`)); }
    const b = e.target.closest('[data-sg]'); if (!b) return;
    const a = b.dataset.sg, card = b.closest('.sg-card'), id = card && card.dataset.id, s = id && byId(id);
    if (a === 'toggle') { open = !open; lset(KO, open ? '1' : '0'); return renderStrategies(); }
    if (a === 'new') return void editStrategy(null);
    if (a === 'auto') return void autoAssign();
    if (a === 'focus-none') return setView({ strat: stratView === 'none' ? 'all' : 'none' });
    if (!s) return;
    if (a === 'focus') return setView({ strat: stratView === s.id ? 'all' : s.id });
    if (a === 'edit') return void editStrategy(s);
    if (a === 'more') { drawer.has(s.id) ? drawer.delete(s.id) : drawer.add(s.id); return renderStrategies(); }
    if (a === 'archive') { write(st => { const o = st.list.find(x => x.id === s.id); o.status = o.status === 'archived' ? 'active' : 'archived'; o.updated = Date.now(); }); if (stratView === s.id && s.status !== 'archived') { /* keep the view */ } return refresh(); }
    if (a === 'dup') { let n = s.name + ' ' + tx('copy', 'کپی'), i = 2; while (list().some(x => x.name === n)) n = s.name + ' ' + tx('copy', 'کپی') + ' ' + i++; write(st => { st.list.push({ ...JSON.parse(JSON.stringify(s)), id: uidS(), name: n, status: 'active', created: Date.now(), updated: Date.now() }); }); refresh(); return notify(tx('Strategy duplicated (positions stay with the original)', 'استراتژی کپی شد (پوزیشن‌ها پیش نسخه‌ی اصلی می‌مانند)')); }
    if (a === 'del') {
      const n = Object.values(data().map).filter(x => x === s.id).length;
      const v = await askChoice({ title: tx(`Delete “${s.name}”?`, `«${s.name}» حذف شود؟`), text: tx(`${n} position${n === 1 ? '' : 's'} will become unassigned. Trades and journal notes are not deleted. You can archive the strategy instead to keep its history.`, `${n} پوزیشن بدون استراتژی می‌شود. معاملات و یادداشت‌های ژورنال حذف نمی‌شوند. اگر می‌خواهی سابقه‌اش بماند، به‌جای حذف بایگانی کن.`), actions: [{ label: tx('Cancel', 'لغو'), value: 'cancel', focus: true }, { label: tx('Archive instead', 'به‌جایش بایگانی شود'), value: 'arch' }, { label: tx('Delete strategy', 'حذف استراتژی'), value: 'ok', cls: 'danger' }] });
      if (v === 'arch') { write(st => { st.list.find(x => x.id === s.id).status = 'archived'; }); return refresh(); }
      if (v !== 'ok') return;
      write(st => { st.list = st.list.filter(x => x.id !== s.id); Object.keys(st.map).forEach(k => { if (st.map[k] === s.id) delete st.map[k]; }); });
      if (stratView === s.id) return setView({ strat: 'all' });
      refresh(); notify(tx('Strategy deleted', 'استراتژی حذف شد'));
    }
  });
  el.addEventListener('change', e => {
    if (e.target.matches('[data-sg-sort]')) { sortKey = e.target.value; lset(KS, sortKey); renderStrategies(); }
    else if (e.target.matches('[data-sg-arch]')) { showArch = e.target.checked; lset(KA, showArch ? '1' : '0'); renderStrategies(); }
  });
  $('bulkAssign')?.addEventListener('click', e => sgBulk(e.currentTarget));
  new MutationObserver(() => renderStrategies()).observe(document.documentElement, { attributeFilter: ['lang'] });
})();
