'use strict';
/* View bar: the two choices that change every number on the dashboard.
   P/L basis  = net (after commission and swap) or gross (before them).
   Strategy   = all positions, one strategy, or positions without a strategy.
   Persian texts of the static HTML added in this version live here as well. */
(function () {
  const tr = {
    'View': 'نمایش', 'P/L basis': 'مبنای سود و زیان', 'Net': 'خالص', 'Gross': 'ناخالص', 'after costs': 'پس از هزینه‌ها', 'before costs': 'پیش از هزینه‌ها',
    'Group by': 'گروه‌بندی بر اساس', 'None': 'بدون گروه', 'Day': 'روز', 'Week': 'هفته', 'Month': 'ماه', 'Date': 'تاریخ', 'Open time': 'زمان ورود', 'Close time': 'زمان خروج',
    'Expand all': 'باز کردن همه', 'Collapse all': 'بستن همه', 'Assign strategy': 'انتساب استراتژی', 'STRATEGY': 'استراتژی',
    'Gross win · net loss': 'ناخالص سود · خالص زیان', 'Break-even': 'سر به سر', 'Strategies': 'استراتژی‌ها', 'Strategy': 'استراتژی', 'Positions · Trade History': 'پوزیشن‌ها · تاریخچه‌ی معاملات'
  };
  for (const k in tr) FA[k] ??= tr[k];
  const lset = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const el = $('viewBar');

  window.setView = function (o) {
    if (o.basis) { plBasis = o.basis === 'gross' ? 'gross' : 'net'; lset(KBASIS, plBasis); }
    if (o.strat !== undefined) { stratView = o.strat || 'all'; lset(KSV, stratView); }
    page = 0; applyScope();
    if (selected && !trades.some(t => t.id === selected)) { selected = null; $('journalContent')?.classList.add('hidden'); $('journalEmpty')?.classList.remove('hidden'); $('journalView')?.classList.add('hidden'); }
    renderAll();
  };

  window.renderViewBar = function () {
    if (!el) return;
    el.classList.toggle('hidden', !allTrades.length || uploadOpen);
    if (!allTrades.length) { el.innerHTML = ''; return; }
    const L2 = window.sgList ? sgList() : [], counts = {}, none = tradesAcct.filter(t => { const s = stratOf(t); if (s) counts[s.id] = (counts[s.id] || 0) + 1; return !s; }).length;
    const chips = L2.filter(s => s.status !== 'archived' || counts[s.id] || stratView === s.id);
    const chip = (id, label, n, color, user, extra = '') => `<button type="button" class="vb-chip${stratView === id ? ' on' : ''}${extra}" data-strat="${esc(id)}" aria-pressed="${stratView === id}"${color ? ` style="--c:${esc(color)}"` : ''}>${color ? `<i class="sg-dot" style="--c:${esc(color)}"></i>` : ''}<span class="${user ? 'sg-user' : ''}">${esc(label)}</span><em>${n}</em></button>`;
    const dirty = plBasis !== 'net' || stratView !== 'all', s0 = stratView !== 'all' && stratView !== 'none' ? sgById(stratView) : null;
    const state = stratView === 'all' ? '' : stratView === 'none' ? tx('Strategy: unassigned', 'استراتژی: بدون استراتژی') : tx('Strategy: ', 'استراتژی: ') + (s0 ? s0.name : '');
    el.innerHTML = `<div class="vb-g"><span class="vb-l">${icon('sliders', 14)}${tx('P/L basis', 'مبنای سود و زیان')}</span>
<div class="seg-tabs vb-seg" role="tablist" aria-label="${esc(tx('P/L basis', 'مبنای سود و زیان'))}"><button type="button" role="tab" data-basis="net" class="${plBasis === 'net' ? 'on' : ''}" aria-selected="${plBasis === 'net'}" title="${esc(tx('Profit after commission and swap', 'سود پس از کسر کمیسیون و سواپ'))}"><b>${tx('Net', 'خالص')}</b><small>${tx('after costs', 'پس از هزینه‌ها')}</small></button><button type="button" role="tab" data-basis="gross" class="${plBasis === 'gross' ? 'on' : ''}" aria-selected="${plBasis === 'gross'}" title="${esc(tx('Profit before commission and swap', 'سود پیش از کسر کمیسیون و سواپ'))}"><b>${tx('Gross', 'ناخالص')}</b><small>${tx('before costs', 'پیش از هزینه‌ها')}</small></button></div></div>
<div class="vb-g vb-st${chips.length > 3 ? ' many' : ''}"><span class="vb-l">${icon('layers', 14)}${tx('Strategy', 'استراتژی')}</span><div class="vb-chips" role="group" aria-label="${esc(tx('Strategy', 'استراتژی'))}">${chip('all', tx('All', 'همه'), tradesAcct.length)}${chips.map(s => chip(s.id, s.name, counts[s.id] || 0, s.color, true, s.status === 'archived' ? ' arch' : '')).join('')}${L2.length && none ? chip('none', tx('Unassigned', 'بدون استراتژی'), none, '#8890b8', false) : ''}<button type="button" class="vb-chip vb-add" data-vb="manage" title="${esc(L2.length ? tx('Manage strategies', 'مدیریت استراتژی‌ها') : tx('Create your first strategy', 'اولین استراتژی را بساز'))}">${icon(L2.length ? 'settings' : 'plus', 13)}<span>${L2.length ? tx('Manage', 'مدیریت') : tx('New strategy', 'استراتژی جدید')}</span></button></div></div>
<div class="vb-r"><span class="vb-n"><b>${trades.length}</b> ${tx('of', 'از')} <b>${tradesAcct.length}</b> ${tx('positions', 'پوزیشن')}</span>${dirty ? `<button type="button" class="btn vb-reset" data-vb="reset">${icon('x', 13)}<span>${tx('Reset view', 'بازنشانی نمایش')}</span></button>` : ''}</div>
${plBasis === 'gross' || state ? `<div class="vb-note">${plBasis === 'gross' ? `<span class="vb-tag warn">${icon('alert', 13)}${tx('Gross view: commission and swap are not deducted. Exports, goals and the diary still use net results.', 'نمای ناخالص: کمیسیون و سواپ کسر نشده است. خروجی‌ها، اهداف و دفترچه‌ی روزانه همچنان نتیجه‌ی خالص را به کار می‌برند.')}</span>` : ''}${state ? `<span class="vb-tag">${icon('layers', 13)}<span class="${s0 ? 'sg-user' : ''}">${esc(state)}</span></span>${stratView !== 'all' ? `<span class="vb-tag">${tx('Balance and drawdown % are hidden while a strategy is selected', 'تا وقتی استراتژی انتخاب شده، بالانس و درصد افت نمایش داده نمی‌شود')}</span>` : ''}` : ''}</div>` : ''}`;
  };

  el?.addEventListener('click', e => {
    const b = e.target.closest('[data-basis]'); if (b) return setView({ basis: b.dataset.basis });
    const c = e.target.closest('[data-strat]'); if (c) return setView({ strat: c.dataset.strat === stratView ? 'all' : c.dataset.strat });
    const v = e.target.closest('[data-vb]'); if (!v) return;
    if (v.dataset.vb === 'reset') return setView({ basis: 'net', strat: 'all' });
    if (v.dataset.vb === 'manage') { sgOpen(); const p = $('strategyPanel'); if (!sgList().length) sgNew(); else scrollTo({ top: p.getBoundingClientRect().top + scrollY - document.querySelector('header.top').offsetHeight - 12, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  });
  new MutationObserver(() => renderViewBar()).observe(document.documentElement, { attributeFilter: ['lang'] });
})();
