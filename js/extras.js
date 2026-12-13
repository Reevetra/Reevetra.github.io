'use strict';
/* Extra Persian strings, quick date ranges, and drawing on screenshots. */
(function () {
  const T = {
    'Reload': 'بارگذاری دوباره', 'Continue anyway': 'ادامه در هر صورت', 'Preparing your journal…': 'در حال آماده‌سازی ژورنال…', 'Slow connection, still loading…': 'اینترنت کند است، هنوز در حال بارگذاری…', 'Some files could not be loaded. Check your connection and try again.': 'بعضی فایل‌ها بارگذاری نشدند. اتصال را بررسی و دوباره تلاش کن.',
    'Save (Ctrl+S)': 'ذخیره (Ctrl+S)', 'Signed in as': 'وارد شده با', 'Account': 'حساب', 'Synced': 'همگام شد', 'Untitled': 'بدون عنوان', 'Analysis': 'تحلیل', 'Rating': 'امتیاز', 'Ticket': 'تیکت', 'Open price': 'قیمت ورود', 'Close price': 'قیمت خروج', 'My trade journal': 'ژورنال معاملاتی من', 'private': 'خصوصی', 'repository named': 'ریپازیتوری به نام', 'This device': 'این دستگاه', 'save': 'ذخیره',
    'Disconnecting only forgets the sign-in on this browser. To fully revoke access, remove "Reevetra" at github.com/settings/applications. The repository and your data stay in your account.': 'قطع اتصال فقط ورود روی همین مرورگر را پاک می‌کند. برای لغو کامل دسترسی، «Reevetra» را در github.com/settings/applications حذف کن. ریپازیتوری و داده‌هایت در حسابت می‌مانند.',
    'Sign in with GitHub and the journal is saved to a': 'با گیت‌هاب وارد شو تا ژورنال در یک ریپازیتوری',
    'in your own account. You can open it from any device, and it never goes through anyone else\'s server: the browser talks to GitHub directly.': 'در حساب خودت ذخیره شود. از هر دستگاهی باز می‌شود و از سرور هیچ‌کس رد نمی‌شود: مرورگر مستقیم با گیت‌هاب ارتباط دارد.',
    'repository in your own account. You can open it from any device, and it never goes through anyone else\'s server: the browser talks to GitHub directly.': 'ریپازیتوری در حساب خودت ذخیره شود. از هر دستگاهی باز می‌شود و مرورگر مستقیم با گیت‌هاب ارتباط دارد.',
    'GitHub only offers one permission level for private repositories ("repo"), so the token technically covers your repositories. This app only reads and writes': 'گیت‌هاب برای ریپازیتوری‌های خصوصی فقط یک سطح دسترسی («repo») دارد، پس توکن از نظر فنی همه‌ی ریپوها را پوشش می‌دهد. این برنامه فقط این ریپو را می‌خواند و می‌نویسد:',
    '. The token stays in this browser.': '. توکن در همین مرورگر می‌ماند.', '. Your journal is stored in the private repository': '. ژورنال تو در این ریپازیتوری خصوصی ذخیره می‌شود:',
    'Auto-save to GitHub a few seconds after every change': 'چند ثانیه بعد از هر تغییر خودکار در گیت‌هاب ذخیره شود', 'Auto-save to GitHub after changes': 'ذخیره‌ی خودکار در گیت‌هاب بعد از تغییرات', 'Autosaved locally': 'روی این دستگاه خودکار ذخیره شد', 'Continue with GitHub': 'ادامه با گیت‌هاب', 'Disconnect': 'قطع اتصال', 'Delete journal': 'حذف ژورنال', 'GitHub account…': 'حساب گیت‌هاب…', 'Restore from GitHub': 'بازیابی از گیت‌هاب', 'Merge': 'ادغام', 'Merge into, or replace, this device': 'ادغام با این دستگاه یا جایگزینی آن', 'Screenshots on this device': 'اسکرین‌شات‌های این دستگاه',
    'Already saving…': 'در حال ذخیره…', 'Already up to date': 'همه‌چیز به‌روز است', 'Everything is already on GitHub': 'همه‌چیز در گیت‌هاب ذخیره شده', 'GitHub disconnected': 'اتصال گیت‌هاب قطع شد', 'GitHub sign-in was cancelled': 'ورود گیت‌هاب لغو شد', 'GitHub sign-in needs the site to be opened from its https address, not from a file': 'برای ورود با گیت‌هاب سایت باید از آدرس https باز شود، نه از فایل', 'Journal deleted from GitHub': 'ژورنال از گیت‌هاب حذف شد', 'Journal deleted on another device': 'ژورنال در دستگاه دیگری حذف شده', 'Nothing on GitHub yet. Save first': 'هنوز چیزی در گیت‌هاب نیست. اول ذخیره کن', 'Nothing saved on GitHub yet for this journal': 'برای این ژورنال هنوز چیزی در گیت‌هاب ذخیره نشده', 'Nothing saved yet': 'هنوز چیزی ذخیره نشده', 'Nothing to save yet': 'هنوز چیزی برای ذخیره نیست', 'Saved on this device. Connect GitHub from the sync menu to keep an online copy': 'روی این دستگاه ذخیره شد. برای نسخه‌ی آنلاین از منوی همگام‌سازی به گیت‌هاب وصل شو', 'Saved to GitHub': 'در گیت‌هاب ذخیره شد', 'Saving to GitHub is in progress. Try again in a moment': 'ذخیره در گیت‌هاب در حال انجام است. کمی بعد دوباره تلاش کن', 'Sign-in did not match this browser session. Try again': 'ورود با این نشست مرورگر نمی‌خواند. دوباره تلاش کن', 'Updated from GitHub (another device)': 'از گیت‌هاب به‌روز شد (دستگاه دیگر)', 'Your browser blocks session storage; sign-in cannot continue': 'مرورگر حافظه‌ی نشست را مسدود کرده و ورود ادامه پیدا نمی‌کند', 'Could not choose the journal on GitHub. Try again': 'انتخاب ژورنال در گیت‌هاب ناموفق بود. دوباره تلاش کن',
    'Today': 'امروز', 'This week': 'این هفته', 'This month': 'این ماه', 'All time': 'همه', 'Draw on image': 'رسم روی تصویر', 'Arrow': 'فلش', 'Box': 'کادر', 'Pen': 'قلم', 'Text': 'متن', 'Undo': 'برگشت', 'Save copy': 'ذخیره‌ی کپی', 'Cancel': 'لغو'
  };
  for (const k in T) FA[k] ??= T[k];
  [['GitHub save failed', 'ذخیره در گیت‌هاب ناموفق بود'], ['GitHub sign-in failed', 'ورود گیت‌هاب ناموفق بود'], ['Restore failed', 'بازیابی ناموفق بود'], ['Delete failed', 'حذف ناموفق بود'], ['Could not list journals on GitHub', 'دریافت فهرست ژورنال‌ها ناموفق بود'], ['Connected to GitHub as', 'به گیت‌هاب وصل شد:'], ['GitHub changes merged ·', 'تغییرات گیت‌هاب ادغام شد ·'], ['Restored from GitHub ·', 'از گیت‌هاب بازیابی شد ·']]
    .forEach(([en, fa]) => FA_RE.push([new RegExp('^' + en + ':? (.*)$'), m => fa + ' ' + m[1]]));

  /* quick date ranges */
  const local = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const bar = document.createElement('div'); bar.className = 'qr seg-tabs';
  bar.innerHTML = [['day', 'Today'], ['week', 'This week'], ['month', 'This month'], ['all', 'All time']].map(([k, l]) => `<button type="button" data-qr="${k}">${l}</button>`).join('');
  $('toDate').closest('.frange').after(bar);
  bar.onclick = e => {
    const k = e.target.closest('[data-qr]')?.dataset.qr; if (!k) return;
    const now = new Date(), from = new Date(now);
    if (k === 'week') from.setDate(now.getDate() - (now.getDay() + 6) % 7);
    if (k === 'month') from.setDate(1);
    [['fromDate', from], ['toDate', now]].forEach(([id, d]) => { const i = $(id); i.value = k === 'all' ? '' : local(d); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  };

  /* drawing on a screenshot: saves an annotated copy, the original stays */
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn'; btn.textContent = 'Draw on image';
  $('lightbox').querySelector('.lb-actions').prepend(btn);
  btn.onclick = () => {
    const img = $('lightImage'), sid = lbS; if (!img.naturalWidth) return;
    const box = document.createElement('div'); box.className = 'an';
    box.innerHTML = `<div class="an-bar">${[['arrow', 'Arrow'], ['box', 'Box'], ['pen', 'Pen'], ['text', 'Text']].map(([k, l], i) => `<button type="button" class="btn${i ? '' : ' on'}" data-tool="${k}">${l}</button>`).join('')}<input type="color" value="#ff4d6d"><button type="button" class="btn" data-a="undo">Undo</button><button type="button" class="btn" data-a="save">Save copy</button><button type="button" class="btn" data-a="close">Cancel</button></div><canvas></canvas>`;
    $('lightbox').append(box);
    const c = box.querySelector('canvas'), x = c.getContext('2d'), shapes = [];
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    let tool = 'arrow', cur = null;
    const lw = Math.max(3, c.width / 400);
    function paint() {
      x.drawImage(img, 0, 0, c.width, c.height);
      [...shapes, cur].filter(Boolean).forEach(s => {
        x.strokeStyle = x.fillStyle = s.color; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round';
        const [a, b] = [s.p[0], s.p[s.p.length - 1]];
        if (s.tool === 'text') { x.font = `700 ${lw * 7}px sans-serif`; x.fillText(s.text, a[0], a[1]); return; }
        x.beginPath();
        if (s.tool === 'box') x.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        else if (s.tool === 'pen') s.p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q));
        else { const g = Math.atan2(b[1] - a[1], b[0] - a[0]), h = lw * 5; x.moveTo(...a); x.lineTo(...b); for (const o of [-.5, .5]) { x.moveTo(...b); x.lineTo(b[0] - h * Math.cos(g + o), b[1] - h * Math.sin(g + o)); } }
        x.stroke();
      });
    }
    const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
    c.onpointerdown = e => {
      const color = box.querySelector('input').value, p = pos(e);
      if (tool === 'text') { const text = prompt('Text'); if (text) shapes.push({ tool, color, text, p: [p] }); return paint(); }
      c.setPointerCapture(e.pointerId); cur = { tool, color, p: [p] };
    };
    c.onpointermove = e => { if (cur) { cur.p.push(pos(e)); paint(); } };
    c.onpointerup = () => { if (cur && cur.p.length > 1) shapes.push(cur); cur = null; paint(); };
    const keys = e => { e.stopPropagation(); if (e.key === 'Escape') close(); };
    const close = () => { box.remove(); document.removeEventListener('keydown', keys, true); };
    document.addEventListener('keydown', keys, true);
    box.onclick = e => {
      e.stopPropagation();
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tool) { tool = b.dataset.tool; box.querySelectorAll('[data-tool]').forEach(t => t.classList.toggle('on', t === b)); }
      else if (b.dataset.a === 'undo') { shapes.pop(); paint(); }
      else if (b.dataset.a === 'save') c.toBlob(blob => { addImages([new File([blob], 'annotated.png', { type: 'image/png' })], sid); close(); $('lightbox').classList.add('hidden'); });
      else close();
    };
    paint();
  };
})();

/* Some scripts add their Persian strings after i18n.js has already translated the page: translate once more now that all are loaded. */
Object.assign(FA, { 'Tag': 'تگ', 'Tag · All': 'تگ · همه', 'Journal title': 'عنوان ژورنال', 'View settings': 'تنظیمات نما', 'Reported by MetaTrader in the statement': 'گزارش‌شده توسط متاتریدر در استیتمنت', 'Holding': 'مدت نگهداری', 'START + P/L': 'شروع + سود و زیان' });
if (LANG === 'fa') setLang('fa', true);
