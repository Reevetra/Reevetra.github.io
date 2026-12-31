'use strict';
/* Collapsible sidebar (desktop) + bottom tab bar and sheet (phone). */
(function () {
  const KEY = 'mt-journal-side', d = document, b = d.body;
  const tr = { 'Dashboard': 'داشبورد', 'Positions': 'پوزیشن‌ها', 'Performance': 'تحلیل عملکرد', 'Insights': 'آمار و گزارش‌ها', 'Calendar': 'تقویم', 'Trade journal': 'ژورنال معاملات', 'New statement': 'استیتمنت جدید', 'Help': 'راهنما', 'Support': 'پشتیبانی', 'Sync & account': 'همگام‌سازی و حساب', 'Collapse': 'جمع کردن', 'Expand': 'باز کردن', 'More': 'بیشتر', 'Home': 'خانه', 'Main navigation': 'منوی اصلی', 'Select a position': 'یک پوزیشن انتخاب کنید' };
  for (const k in tr) FA[k] ??= tr[k];
  const P = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    pie: '<path d="M21 15.5A9 9 0 1 1 8.5 3"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 11h18"/>',
    book: '<path d="M4 19V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0 0 4h14"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    note: '<path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    chat: '<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1z"/>',
    cloud: '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 20 11a3.5 3.5 0 0 1-1 7z"/>',
    fold: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M16 9l-3 3 3 3"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
    strat: '<path d="M6 3v12M18 9v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 9c0 4-6 3-6 6"/>',
    gem: '<path d="M12 2l10 10-10 10L2 12zM12 8l4 4-4 4-4-4z"/>'
  };
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const item = (go, ic, label, cls = '') => `<button type="button" class="sb-it ${cls}" data-go="${go}" title="${label}">${svg(ic)}<span>${label}</span></button>`;
  const link = (href, ic, label) => `<a class="sb-it" href="${href}" target="_blank" rel="noopener" title="${label}">${svg(ic)}<span>${label}</span></a>`;

  const side = d.createElement('aside');
  side.className = 'sb'; side.id = 'sidebar';
  side.innerHTML = `<div class="sb-brand"><i>${svg('gem')}</i><strong>REEVETRA</strong></div>
<nav class="sb-nav" aria-label="Main navigation"><i class="sb-pill" aria-hidden="true"></i>
${item('dash', 'home', 'Dashboard')}${item('tradeHistoryPanel', 'list', 'Positions')}${item('strategyPanel', 'strat', 'Strategies')}${item('resultsPanel', 'pie', 'Performance')}${item('insightsPanel', 'trend', 'Insights')}${item('calendarPanel', 'cal', 'Calendar')}${item('journal', 'book', 'Trade journal')}${item('diaryPanel', 'note', 'Daily diary')}${item('goalsPanel', 'target', 'Goals')}${item('library', 'book', 'Journal library')}${item('import', 'plus', 'New statement')}</nav>
<div class="sb-foot">${link('features.html', 'help', 'Help')}${link('https://github.com/Reevetra/Reevetra.github.io/issues', 'chat', 'Support')}${item('sync', 'cloud', 'Sync & account')}${item('fold', 'fold', 'Collapse', 'sb-fold')}</div>`;

  const tabs = d.createElement('nav');
  tabs.className = 'sb-tabs'; tabs.setAttribute('aria-label', 'Main navigation');
  tabs.innerHTML = item('dash', 'home', 'Home') + item('tradeHistoryPanel', 'list', 'Positions') + item('import', 'plus', 'New statement', 'sb-fab') + item('calendarPanel', 'cal', 'Calendar') + item('more', 'more', 'More');
  const back = d.createElement('div'); back.className = 'sb-back';
  b.append(side, back, tabs);

  const fold = v => { b.classList.toggle('sb-min', v); const btn = side.querySelector('.sb-fold'), label = v ? 'Expand' : 'Collapse';
    btn.setAttribute('aria-expanded', !v); btn.title = label; btn.querySelector('span').textContent = label; };
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  fold(saved ? saved === '1' : innerWidth < 1280);
  const sheet = v => b.classList.toggle('sb-open', v);

  let current = 'dash';
  function mark(id) {
    current = id;
    d.querySelectorAll('.sb-it[data-go]').forEach(x => { const on = x.dataset.go === id; x.classList.toggle('on', on); on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); });
    const on = side.querySelector('.sb-nav .on'), pill = side.querySelector('.sb-pill');
    pill.style.opacity = on ? 1 : 0;
    if (on) pill.style.transform = `translateY(${on.offsetTop}px)`;
  }
  const behavior = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  const top = () => d.querySelector('header.top').offsetHeight + 12;

  function go(id) {
    if (id === 'import') { $('importBtn').click(); return mark(id); }
    if (id === 'library') return openLibrary();
    if (!allTrades.length) return notify('No statement loaded');
    if (uploadOpen) $('backDash').click();
    if (id === 'journal') {
      if (selected && trades.some(t => t.id === selected)) { openJournal(selected); showJournalView(); return mark(id); }
      notify('Select a position'); id = 'tradeHistoryPanel';
    }
    $('journalView').classList.add('hidden');
    if (id === 'strategyPanel') sgOpen();
    if (id === 'diaryPanel') openDiary();
    if (id === 'goalsPanel') openGoals();
    const y = id === 'dash' ? 0 : $(id).getBoundingClientRect().top + scrollY - top();
    scrollTo({ top: y, behavior: behavior() }); mark(id);
  }

  d.addEventListener('click', e => {
    const x = e.target.closest('.sb-it[data-go]');
    if (!x) return;
    e.stopPropagation();
    const id = x.dataset.go;
    if (id === 'fold') { const v = !b.classList.contains('sb-min'); fold(v); try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (err) {} return; }
    if (id === 'more') return sheet(!b.classList.contains('sb-open'));
    sheet(false);
    if (id === 'sync') { scrollTo({ top: 0 }); return $('syncBtn').click(); }
    go(id);
  });
  back.onclick = () => sheet(false);
  d.addEventListener('keydown', e => { if (e.key === 'Escape') sheet(false); });

  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (!allTrades.length || uploadOpen || !$('journalView').classList.contains('hidden')) return;
      let id = 'dash';
      for (const k of ['tradeHistoryPanel', 'strategyPanel', 'resultsPanel', 'insightsPanel', 'calendarPanel', 'diaryPanel', 'goalsPanel']) { const r = $(k).getBoundingClientRect(); if (r.height && r.top < innerHeight * .4) id = k; }
      if (id !== current) mark(id);
    });
  }, { passive: true });
  mark(allTrades.length ? 'dash' : 'import');
})();
