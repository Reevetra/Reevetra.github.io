'use strict';
/* Journal library: titled, reusable notes. Stored as journal entries "lib:<id>" (normal sections),
   so backup, merge, deletion markers and GitHub sync apply to them too. */
(function () {
  const T = { 'Strategy': 'استراتژی', 'No strategy': 'بدون استراتژی', 'filled fields': 'فیلد پرشده', 'This trade already has journal data': 'این معامله از قبل ژورنال دارد', 'Add keeps what is there and fills the gaps. Replace overwrites the fields this entry has filled.': '«اضافه» داده‌های فعلی را نگه می‌دارد و جاهای خالی را پر می‌کند. «جایگزینی» فیلدهایی را که در این ژورنال پر شده‌اند بازنویسی می‌کند.', 'Journal library': 'بانک ژورنال', 'New journal entry': 'افزودن ژورنال ذخیره', 'Search title, text or tag…': 'جستجو در عنوان، متن یا برچسب…', 'Start from:': 'شروع با:', 'Blank': 'خالی', 'Pre-trade checklist': 'چک‌لیست قبل از ورود', 'Trade review form': 'مرور معامله', 'Psychology': 'روان‌شناسی معامله', 'Nothing saved yet. Write your first entry and reuse it on any trade.': 'هنوز چیزی ذخیره نشده. اولین ژورنالت را بنویس و روی هر معامله‌ای استفاده‌اش کن.', 'No entry matches your search.': 'موردی پیدا نشد.', 'Title': 'عنوان', 'Tags, separated by commas': 'برچسب‌ها، با ویرگول جدا کن', 'Back to library': 'بازگشت به بانک', 'Save and close': 'ذخیره و بستن', 'Insert into trade': 'درج در معامله', 'Save to library': 'ذخیره در بانک', 'Insert from library': 'درج از بانک ژورنال', 'Pin': 'سنجاق کردن', 'Unpin': 'برداشتن سنجاق', 'Duplicate': 'تکثیر', 'Delete': 'حذف', 'Delete this entry?': 'این ژورنال حذف شود؟', 'It will be removed from the library. Trades that already use it keep their text.': 'از بانک حذف می‌شود؛ متنی که در معامله‌ها درج شده باقی می‌ماند.', 'Cancel': 'انصراف', 'Add': 'اضافه', 'Replace': 'جایگزینی', 'Saved to library': 'در بانک ذخیره شد', 'Journal saved': 'ژورنال ذخیره شد', 'Inserted into trade': 'در معامله درج شد', 'This trade has no journal data yet': 'این معامله هنوز ژورنالی ندارد', 'Untitled': 'بدون عنوان', 'Close': 'بستن', 'Bold': 'پررنگ', 'List': 'فهرست', 'Heading': 'تیتر', 'Write your journal here…': 'ژورنالت را اینجا بنویس…' };
  for (const k in T) FA[k] ??= T[k];
  const fa = () => document.documentElement.lang === 'fa', t = s => fa() ? (FA[s] || s) : s;
  const li = a => '<ul>' + a.map(x => `<li dir="auto">${x}</li>`).join('') + '</ul>';
  const STARTERS = [['Blank', '', ''],
    ['Pre-trade checklist', li(['Trend on the higher timeframe', 'Entry trigger', 'Stop and target', 'Risk per trade', 'News ahead']), li(['روند تایم‌فریم بالاتر', 'تریگر ورود', 'حد ضرر و حد سود', 'میزان ریسک', 'خبر پیش رو'])],
    ['Trade review form', li(['Why I entered:', 'What went well:', 'What went wrong:', 'Lesson:']), li(['دلیل ورود:', 'چه چیزی خوب بود:', 'چه چیزی اشتباه بود:', 'درس معامله:'])],
    ['Psychology', li(['Feeling before entry:', 'Feeling during the trade:', 'Did I follow my plan?']), li(['احساس قبل از ورود:', 'احساس حین معامله:', 'طبق پلن عمل کردم؟'])]];
  const root = document.createElement('div');
  root.id = 'library'; root.className = 'lib hidden'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
  document.body.appendChild(root);
  let cur = null, pick = false, q = '';
  const plain = h => { const d = new DOMParser().parseFromString(String(h || '').replace(/<\/(div|p|li|h\d)>|<br>/g, '$& '), 'text/html'); return d.body.textContent.trim(); };
  const all = () => Object.entries(journals).filter(([k, j]) => k.startsWith('lib:') && j.touched).sort(([, a], [, b]) => (b.lib.pin || 0) - (a.lib.pin || 0) || b.updated - a.updated);
  const commit = k => { const j = journals[k]; j.touched = 1; j.updated = Date.now(); save(false); cloudDirty(); };
  const copy = x => JSON.parse(JSON.stringify(x));
  const filled = f => { const v = f.value; if (f.type === 'text') return !!plain(v) || /<img/i.test(v || ''); if (f.type === 'checklist') return (v || []).some(c => c.d); if (Array.isArray(v)) return v.length > 0; return v !== undefined && v !== null && v !== '' && !(f.type === 'rating' && !v); };
  const words = j => j.sections.filter(filled).map(f => f.type === 'text' ? plain(f.value) : f.type === 'chips' ? f.value.join(' · ') : f.type === 'short' ? f.value : '').filter(Boolean).join(' — ');
  function create(title, sections, tags = [], strat = '') {
    const k = 'lib:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    journals[k] = { sections, lib: { title, tags, strat, pin: 0 } };
    commit(k); return k;
  }
  function fresh(html) {
    const a = copy(defaults()); let n = a.find(f => f.type === 'text');
    if (!n) a.unshift(n = { id: 'review', title: 'Trade analysis', type: 'text', value: '' });
    n.value = html; return a;
  }
  /* the real journal fields are moved into the library while an entry is edited, so every field type works there */
  const fields = $('sections'), marker = document.createComment('sections');
  fields.before(marker);
  let prev = null;
  function release() {
    if (!root.contains(fields)) return;
    marker.after(fields); selected = prev;
    if (selected && allTrades.some(x => x.id === selected)) renderSections();
  }
  const btn = (act, ic, label, cls = '') => `<button type="button" class="btn ${cls}" data-lib="${act}">${icon(ic, 14)}<span>${label}</span></button>`;
  const head = extra => `<header class="lib-head"><h3>${t('Journal library')}</h3>${extra}<button type="button" class="mini" data-lib="close" aria-label="${t('Close')}">${icon('x', 16)}</button></header>`;
  function cards() {
    const s = q.toLowerCase(), l = all().filter(([, j]) => [j.lib.title, words(j), ...j.lib.tags].join(' ').toLowerCase().includes(s));
    if (!l.length) return `<p class="lib-empty">${t(q ? 'No entry matches your search.' : 'Nothing saved yet. Write your first entry and reuse it on any trade.')}</p>`;
    return l.map(([k, j]) => `<article class="lib-card ${j.lib.pin ? 'pin' : ''}"><button type="button" class="lib-open" data-lib="open" data-k="${esc(k)}"><b dir="auto">${esc(j.lib.title || t('Untitled'))}</b><p dir="auto">${esc(words(j).slice(0, 160))}</p><span><i>${j.sections.filter(filled).length} ${t('filled fields')}</i>${j.lib.tags.map(x => `<em dir="auto">${esc(x)}</em>`).join('')}<time>${new Date(j.updated).toLocaleDateString(fa() ? 'fa-IR' : 'en-GB')}</time></span></button><div class="lib-tools">${pick ? btn('use', 'plus', 'Insert into trade', 'primary') : ''}<button type="button" class="mini" data-lib="pin" data-k="${esc(k)}">${t(j.lib.pin ? 'Unpin' : 'Pin')}</button><button type="button" class="mini" data-lib="copy" data-k="${esc(k)}">${t('Duplicate')}</button><button type="button" class="mini" data-lib="del" data-k="${esc(k)}" aria-label="${t('Delete')}">${icon('trash', 13)}</button></div></article>`).join('');
  }
  function list() {
    release(); cur = null;
    root.innerHTML = `<div class="lib-box">${head('')}<div class="lib-bar"><input class="field" id="libSearch" placeholder="${t('Search title, text or tag…')}" value="${esc(q)}"></div><div class="lib-new"><b>${icon('plus', 14)} ${t('New journal entry')}</b><span>${t('Start from:')}</span>${STARTERS.map((s, i) => `<button type="button" class="chip" data-lib="new" data-i="${i}">${t(s[0])}</button>`).join('')}</div><div class="lib-grid" id="libGrid">${cards()}</div></div>`;
  }
  function write(k) {
    release(); cur = k; const j = journals[k];
    for (const f of defaults()) if (!j.sections.some(x => x.id === f.id)) j.sections.push(copy(f));
    const strategies = window.sgList?.() || [];
    root.innerHTML = `<div class="lib-box">${head('<span class="save-state" id="libState" aria-live="polite"></span>')}<input class="lib-title" id="libTitle" dir="auto" maxlength="120" placeholder="${t('Title')}" value="${esc(j.lib.title)}"><div class="lib-meta"><input class="field" id="libTags" dir="auto" placeholder="${t('Tags, separated by commas')}" value="${esc(j.lib.tags.join(fa() ? '، ' : ', '))}">${strategies.length ? `<select class="field" id="libStrat" aria-label="${t('Strategy')}"><option value="">${t('No strategy')}</option>${strategies.map(x => `<option value="${esc(x.id)}" ${x.id === j.lib.strat ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}</div><div class="lib-fields journal"></div><footer class="lib-foot">${btn('back', 'arrow-left', 'Back to library')}<i></i>${pick ? btn('use', 'plus', 'Insert into trade') : ''}${btn('done', 'check', 'Save and close', 'primary')}</footer></div>`;
    prev = selected; selected = k;
    root.querySelector('.lib-fields').appendChild(fields); renderSections();
    if (!j.lib.title) $('libTitle').focus();
  }
  function store() {
    if (!cur || !journals[cur]) return;
    const j = journals[cur];
    j.lib.title = $('libTitle').value.trim();
    j.lib.tags = $('libTags').value.split(/[,،]/).map(x => x.trim()).filter(Boolean);
    if ($('libStrat')) j.lib.strat = $('libStrat').value;
    commit(cur); $('libState').textContent = '● ' + t('Journal saved');
  }
  const close = () => { release(); root.classList.add('hidden'); document.body.classList.remove('lib-on'); cur = null; };
  window.openLibrary = (forTrade = false) => { pick = forTrade && !!selected; q = ''; list(); root.classList.remove('hidden'); document.body.classList.add('lib-on'); };
  async function insert(k) {
    release();
    const src = journals[k], j = journal(selected);
    const match = f => j.sections.find(x => x.id === f.id && x.type === f.type) || j.sections.find(x => x.title === f.title && x.type === f.type);
    let mode = 'add';
    if (src.sections.some(f => { const x = match(f); return x && filled(f) && filled(x); })) mode = await askChoice({ title: t('This trade already has journal data'), text: t('Add keeps what is there and fills the gaps. Replace overwrites the fields this entry has filled.'), actions: [{ label: t('Cancel'), value: 'cancel' }, { label: t('Replace'), value: 'set', cls: 'danger' }, { label: t('Add'), value: 'add' }] });
    if (mode !== 'add' && mode !== 'set') return;
    const union = (a, b) => [...new Set([...(a || []), ...(b || [])])];
    for (const f of src.sections) {
      const x = match(f);
      if (!x) { j.sections.push(copy(f)); continue; }
      if (f.type === 'chips') { x.presets = union(x.presets, f.presets); x.customPresets = union(x.customPresets, f.customPresets); }
      if (f.type === 'checklist') for (const c of f.value || []) { x.value ||= []; const o = x.value.find(y => y.t === c.t); if (!o) x.value.push(copy(c)); else if (c.d) o.d = c.d; }
      if (!filled(f) || f.type === 'checklist') continue;
      if (mode === 'set' || !filled(x)) x.value = copy(f.value);
      else if (f.type === 'text') x.value += '<div><br></div>' + cleanHtml(f.value);
      else if (f.type === 'chips' || f.type === 'images') x.value = union(x.value, f.value);
    }
    if (src.lib.strat && window.sgOk?.(src.lib.strat)) window.sgAssign?.(selected, src.lib.strat);
    renderSections(); save(); renderTable(); close(); notify(t('Inserted into trade'));
  }
  root.addEventListener('input', e => {
    if (e.target.id === 'libSearch') { q = e.target.value; $('libGrid').innerHTML = cards(); }
    else if (['libTitle', 'libTags', 'libStrat'].includes(e.target.id)) store();
  });
  root.addEventListener('click', async e => {
    if (e.target === root) return close();
    const b = e.target.closest('[data-lib]'); if (!b) return;
    const a = b.dataset.lib, k = b.dataset.k || b.closest('article')?.querySelector('[data-k]').dataset.k || cur;
    if (a === 'close') close();
    else if (a === 'back') list();
    else if (a === 'open') write(k);
    else if (a === 'new') { const s = STARTERS[+b.dataset.i]; write(create(s[0] === 'Blank' ? '' : t(s[0]), fresh(s[fa() ? 2 : 1]))); }
    else if (a === 'done') { store(); notify(t('Journal saved')); list(); close(); }
    else if (a === 'use') insert(k);
    else if (a === 'pin') { journals[k].lib.pin = journals[k].lib.pin ? 0 : 1; commit(k); list(); }
    else if (a === 'copy') { const j = journals[k]; create(j.lib.title + ' (2)', copy(j.sections), [...j.lib.tags], j.lib.strat); list(); }
    else if (a === 'del') {
      const c2 = await askChoice({ title: t('Delete this entry?'), text: t('It will be removed from the library. Trades that already use it keep their text.'), actions: [{ label: t('Cancel'), value: 'cancel' }, { label: t('Delete'), value: 'yes', cls: 'danger' }] });
      if (c2 !== 'yes') return;
      meta.del.notes[k] = Date.now(); saveMeta(); delete journals[k]; save(false); cloudDirty(); list();
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !root.classList.contains('hidden') && $('dlg').classList.contains('hidden') && $('lightbox').classList.contains('hidden')) close(); });

  /* buttons in the trade journal, next to "Clear journal" */
  const clear = $('clearJournal'), bar = document.createElement('div');
  bar.className = 'lib-actions';
  bar.innerHTML = btn('load', 'file-text', 'Insert from library') + btn('keep', 'plus', 'Save to library');
  clear.before(bar); bar.appendChild(clear);
  bar.insertAdjacentHTML('beforeend', btn('finish', 'check', 'Save and close', 'primary'));
  bar.addEventListener('click', e => {
    const a = e.target.closest('[data-lib]')?.dataset.lib;
    if (!a || !selected) return;
    if (a === 'load') openLibrary(true);
    if (a === 'keep') {
      const j = journal(selected);
      if (!j.sections.some(filled)) return notify(t('This trade has no journal data yet'));
      const tr = allTrades.find(x => x.id === selected), st = window.stratOf?.(tr), sid = st?.id || (typeof st === 'string' && st !== 'none' ? st : '');
      const k = create(tr ? `${tr.symbol} ${tr.side} #${tr.position}` : '', copy(j.sections), [], sid);
      openLibrary(); write(k); notify(t('Saved to library'));
    }
    if (a === 'finish') { save(jdone(selected)); $('closeJournal').click(); notify(t('Journal saved')); }
  });
})();
