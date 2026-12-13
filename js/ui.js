'use strict';
/* Styled tooltips for every [title]. The native title is parked while shown and restored after,
   so translation keeps working. Collapsed sidebar items unfold their label from the item itself. */
(function () {
  const tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'tooltip');
  let el = null, text = '';
  function hide() {
    if (!el) return;
    if (!el.hasAttribute('title')) el.setAttribute('title', text);
    el.classList.remove('tipped'); el = null; tip.className = ''; tip.remove();
  }
  function show(t) {
    if (t === el) return; hide();
    if (!t || !t.title) return;
    const side = t.closest('.sb');
    if (t.closest('.sb-tabs') || (side && !document.body.classList.contains('sb-min'))) return;
    el = t; text = t.title; t.removeAttribute('title');
    if (!t.textContent.trim() && !t.hasAttribute('aria-label')) t.setAttribute('aria-label', text);
    tip.textContent = text; (t.closest('dialog[open]') || document.body).append(tip);
    const r = t.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl';
    tip.className = side ? (t.classList.contains('on') ? 'side on-page' : 'side') : '';
    const icon = side && t.querySelector('svg'); if (icon) tip.prepend(icon.cloneNode(true));
    tip.style.height = side ? r.height + 'px' : '';
    tip.style.setProperty('--w0', r.width + 'px');
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const x = side ? (rtl ? r.right - w : r.left) : Math.max(8, Math.min(innerWidth - w - 8, r.left + (r.width - w) / 2));
    const y = side ? r.top : (r.top - h - 8 > 8 ? r.top - h - 8 : r.bottom + 8);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    tip.classList.add('on'); if (side) t.classList.add('tipped');
  }
  document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const t = e.target.closest('[title]'); if (t) show(t); else if (el && !el.contains(e.target)) hide(); });
  document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) show(e.target.closest('[title]')); });
  ['pointerdown', 'focusout', 'keydown'].forEach(n => document.addEventListener(n, hide, true));
  addEventListener('scroll', hide, { passive: true, capture: true });
})();

/* fading edge on sideways-scrolling tab rows, only on the side that still has hidden items */
(function () {
  const Q = '.seg-tabs, .vb-chips, .table-wrap', seen = new WeakSet();
  function mark(el) {
    const max = el.scrollWidth - el.clientWidth;
    if (!seen.has(el) && el.clientWidth) {   // first sight (also after a re-render): bring the active item into view
      seen.add(el); const on = el.querySelector('.on');
      if (on && max > 2 && !el.matches('.table-wrap')) { const a = on.getBoundingClientRect(), b = el.getBoundingClientRect(); el.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; }
    }
    const x = Math.abs(el.scrollLeft);
    el.classList.toggle('more-next', max > 2 && x < max - 2); el.classList.toggle('more-prev', max > 2 && x > 2);
  }
  let queued = false;
  const all = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; document.querySelectorAll(Q).forEach(mark); }); };
  document.addEventListener('scroll', e => { if (e.target.matches?.(Q)) mark(e.target); }, true);
  addEventListener('resize', all);
  new MutationObserver(all).observe(document.body, { childList: true, subtree: true });
  all();
})();

/* filter bar: mark the filters that are set, count them (phone), show Clear only when needed, light the matching quick range */
(function () {
  const nav = document.getElementById('filtersNav'); if (!nav) return;
  const g = id => document.getElementById(id);
  const sel = ['symbolFilter', 'sideFilter', 'resultFilter', 'journalFilter', 'tagFilter', 'fromDate', 'toDate'];
  const local = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function sync() {
    let n = 0;
    sel.forEach(id => { const e = g(id); if (!e) return; const on = !!e.value; if (on && !id.endsWith('Date')) n++; e.classList.toggle('is-set', on); });
    const f = g('fromDate').value, t = g('toDate').value, q = g('search').value.trim();
    if (f || t) n++; if (q) n++;
    nav.querySelector('.frange')?.classList.toggle('is-set', !!(f || t));
    nav.querySelector('.search-box')?.classList.toggle('is-set', !!q);
    g('clearFilters').classList.toggle('hidden', !n);
    const tg = g('filterToggle'); let b = tg.querySelector('.fcount');
    if (n) { if (!b) { b = document.createElement('b'); b.className = 'fcount'; tg.insertBefore(b, tg.lastElementChild); } if (b.textContent !== String(n)) b.textContent = n; } else b?.remove();
    const r = nav.querySelector('.qr'); if (!r) return;
    const now = new Date(), today = local(now), wk = new Date(now), mo = new Date(now); wk.setDate(now.getDate() - (now.getDay() + 6) % 7); mo.setDate(1);
    const hit = !f && !t ? ['all'] : t === today ? [f === today && 'day', f === local(wk) && 'week', f === local(mo) && 'month'].filter(Boolean) : [];
    const pick = hit.includes(r.dataset.last) ? r.dataset.last : hit[0];
    r.querySelectorAll('[data-qr]').forEach(x => x.classList.toggle('on', x.dataset.qr === pick));
  }
  ['input', 'change', 'click'].forEach(ev => document.addEventListener(ev, e => { const b = e.target.closest?.('.qr [data-qr]'); if (b) b.parentNode.dataset.last = b.dataset.qr; setTimeout(sync, 0); }, true));
  new MutationObserver(sync).observe(nav, { childList: true, subtree: true });
  sync();
})();
