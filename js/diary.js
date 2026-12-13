'use strict';
/* Daily diary + playbook. Stored as extra journal entries ("day:YYYY-MM-DD", "playbook") whose note is a
   normal 'text' section, so the app editor, sanitizer, backup, merge and GitHub sync all apply. */
(function () {
  const tr = { 'Daily diary': 'دفترچه‌ی روزانه', 'Open diary': 'باز کردن دفترچه', 'Close': 'بستن', 'Followed my rules': 'طبق قوانین بود', 'Broke my rules': 'قوانین رو شکستم', 'Previous week': 'هفته‌ی قبل', 'Next week': 'هفته‌ی بعد', 'Day note': 'یادداشت روز', 'Playbook': 'پلی‌بوک', 'Session': 'سشن', 'Holding time': 'مدت نگهداری', 'Asia': 'آسیا', 'London': 'لندن', 'London + New York': 'لندن + نیویورک', 'New York': 'نیویورک', 'Under 5 min': 'کمتر از ۵ دقیقه', '5–30 min': '۵ تا ۳۰ دقیقه', '30 min – 2 h': '۳۰ دقیقه تا ۲ ساعت', '2–8 h': '۲ تا ۸ ساعت', '8–24 h': '۸ تا ۲۴ ساعت', 'Over 1 day': 'بیش از یک روز', 'Unknown': 'نامشخص', 'Broker server time (UTC offset)': 'ساعت سرور بروکر (اختلاف با UTC)' };
  for (const k in tr) FA[k] ??= tr[k];
  const el = $('diaryPanel');
  let day = '', open = false, tab = 'day';
  const iso = d => d.toISOString().slice(0, 10), at = s => new Date(s + 'T00:00:00Z');
  const add = (s, n) => { const d = at(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const fmt = (s, o) => at(s).toLocaleDateString(document.documentElement.lang === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-US', { timeZone: 'UTC', ...o });
  const key = () => tab === 'book' ? 'playbook' : 'day:' + day;
  const on = d => tradesAcct.filter(t => t.open.slice(0, 10).replace(/\./g, '-') === d);
  const sum = l => l.reduce((s, t) => s + t.net, 0);
  const mood = d => journals['day:' + d]?.day?.mood || '';
  function section(k) {
    const j = journals[k], s = j?.sections?.[0];
    return s || { value: esc(j?.day?.note || '').replace(/\n/g, '<br>'), dir: 'auto' };
  }
  function write(k, note, m) {
    const j = journals[k] ||= { sections: [] };
    if (note) j.sections = [{ id: k, title: 'Note', type: 'text', ...note }];
    if (m !== undefined) j.day = { ...j.day, mood: m };
    j.touched = 1; j.updated = Date.now(); save(false); cloudDirty();
  }
  function strip() {
    const start = add(day, -((at(day).getUTCDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => {
      const d = add(start, i), l = on(d), n = sum(l);
      return `<button type="button" class="dy-day ${l.length ? (n < 0 ? 'loss' : 'win') : ''} ${mood(d)}${window.dayBreach?.(d) ? ' over' : ''}" data-day="${d}" aria-pressed="${d === day}"><small>${fmt(d, { weekday: 'short' })}</small><b>${fmt(d, { day: 'numeric' })}</b><span dir="ltr">${l.length ? money(n) : '·'}</span></button>`;
    }).join('');
  }
  window.renderDiary = function () {
    window.renderGoals?.();
    if (el.contains(document.activeElement) && document.activeElement.isContentEditable) return;
    if (!tradesAcct.length) { el.innerHTML = ''; return; }
    day ||= tradesAcct.reduce((m, t) => t.open > m ? t.open : m, '').slice(0, 10).replace(/\./g, '-');
    const l = on(day), n = sum(l), s = section(key()), d = s.dir || 'auto';
    const head = `<div class="dy-head"><span class="dy-ic">${icon('file-text', 20)}</span><div class="dy-ti"><h3>Daily diary</h3><small>${fmt(day, { weekday: 'long', month: 'long', day: 'numeric' })}<b class="${n < 0 ? 'negative' : 'positive'}" dir="ltr">${l.length ? money(n) : ''}</b></small></div><button type="button" class="btn dy-toggle" aria-expanded="${open}">${open ? 'Close' : 'Open diary'}</button></div>`;
    const moodBtn = (m, t) => `<button type="button" class="dy-mood ${m}" data-mood="${m}" aria-pressed="${mood(day) === m}"><i></i><span>${t}</span></button>`;
    el.innerHTML = head + (!open ? '' : `<div class="dy-body">
<div class="dy-week"><button type="button" class="mini dy-arrow" data-step="-7" title="Previous week">${icon('chevron-left', 16)}</button><div class="dy-days">${strip()}</div><button type="button" class="mini dy-arrow" data-step="7" title="Next week">${icon('chevron-right', 16)}</button></div>
<div class="dy-bar"><div class="seg-tabs"><button type="button" class="${tab === 'day' ? 'on' : ''}" data-dtab="day">Day note</button><button type="button" class="${tab === 'book' ? 'on' : ''}" data-dtab="book">Playbook</button></div><div class="dy-moods">${moodBtn('good', 'Followed my rules')}${moodBtn('bad', 'Broke my rules')}</div></div>
<div class="editor" data-editor="dy">${editorToolbar(d)}<div class="editor-body" contenteditable="true" dir="${d}" data-note="dy" data-placeholder="${tab === 'book' ? 'Your trading rules and plan' : 'What went well? What will you change tomorrow?'}" data-placeholder-fa="${tab === 'book' ? 'قوانین و برنامه‌ی معاملاتی تو' : 'چی خوب پیش رفت؟ فردا چی رو تغییر می‌دی؟'}">${cleanHtml(s.value)}</div><div class="editor-foot"><span class="tiny muted" data-wc></span></div></div></div>`);
    if (open) updateWordCounts();
  };
  window.openDiary = () => { open = true; renderDiary(); };
  const body = () => el.querySelector('[data-note]');
  const redraw = () => { document.activeElement?.blur(); renderDiary(); };
  el.addEventListener('mousedown', e => { if (!e.target.closest('.editor-toolbar')) return; rememberEditorRange(); if (e.target.closest('button[data-format]')) e.preventDefault(); });
  el.addEventListener('click', e => {
    const f = e.target.closest('[data-format]'); if (f) return applyFormat(f);
    const x = e.target.closest('button'); if (!x) return;
    if (x.matches('.dy-toggle')) open = !open;
    else if (x.dataset.day) day = x.dataset.day;
    else if (x.dataset.step) day = add(day, +x.dataset.step);
    else if (x.dataset.dtab) tab = x.dataset.dtab;
    else if (x.dataset.mood) write('day:' + day, null, mood(day) === x.dataset.mood ? '' : x.dataset.mood);
    else return;
    redraw();
  });
  el.addEventListener('input', e => {
    const b = e.target; if (!b.matches('.editor-body')) return;
    if (b.innerHTML === '<br>') b.innerHTML = '';
    const dir = el.querySelector('[data-editor-dir]').value; if (dir === 'auto') autoDirLines(b);
    write(key(), { value: b.innerHTML, dir }); updateWordCounts();
  });
  el.addEventListener('change', e => {
    const t = e.target, b = body();
    if (t.matches('[data-editor-dir]')) { b.dir = t.value; if (t.value !== 'auto') b.querySelectorAll('[dir]').forEach(c => c.removeAttribute('dir')); fireInput(b); }
    else if (t.matches('[data-editor-size]')) { if (t.value) applyEditorStyle(b, 'size', t.value); t.value = ''; }
    else if (t.matches('[data-editor-color]')) applyEditorStyle(b, 'color', t.value);
    else if (t.matches('[data-editor-hilite]')) applyEditorStyle(b, 'hilite', t.value);
    else if (t.matches('[data-editor-block]') && t.value && restoreEditorRange(b)) { document.execCommand('formatBlock', false, '<' + t.value + '>'); t.value = ''; fireInput(b); }
  });
  el.addEventListener('paste', e => { if (!e.target.closest('.editor-body')) return; e.preventDefault(); e.stopPropagation(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
  new MutationObserver(redraw).observe(document.documentElement, { attributeFilter: ['lang'] });
})();
