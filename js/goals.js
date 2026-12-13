'use strict';
/* Goals, risk limits and discipline report. Limits are stored in the journal entry "goals",
   so backup and GitHub sync carry them. */
(function () {
  const tr = { 'Goals & discipline': 'اهداف و انضباط', 'Goals': 'اهداف', 'Open': 'باز کردن', 'Max daily loss': 'سقف ضرر روزانه', 'Max trades per day': 'حداکثر معامله در روز', 'Monthly profit target': 'هدف سود ماهانه', 'Target progress': 'پیشرفت هدف', 'Days over a limit': 'روزهای خارج از حد', 'No day went over your limits.': 'هیچ روزی از حدهای تو رد نشده.', 'Set a limit to start tracking.': 'برای شروع پیگیری یک حد تعیین کن.', 'Discipline report': 'گزارش انضباط', 'Followed my rules': 'طبق قوانین بود', 'Broke my rules': 'قوانین رو شکستم', 'Not marked': 'علامت نخورده', 'Days': 'روزها', 'Trades': 'معاملات', 'Win rate': 'نرخ برد', 'Net result': 'نتیجه‌ی خالص', 'Average per day': 'میانگین هر روز', 'Mark days in the daily diary to compare them.': 'برای مقایسه، روزها رو توی دفترچه‌ی روزانه علامت بزن.' };
  for (const k in tr) FA[k] ??= tr[k];
  const el = $('goalsPanel');
  let open = false, pick = '';
  Object.entries({ 'Max weekly loss': 'سقف ضرر هفتگی', 'Max loss per trade': 'سقف ضرر هر معامله', 'Max losses in a row': 'حداکثر باخت پشت سر هم', 'Daily limits': 'حدهای روزانه', 'Monthly target': 'هدف ماهانه', 'Discipline score': 'امتیاز انضباط', 'Clean-day streak': 'روزهای پاک پشت سر هم', 'Weekly loss used': 'مصرف سقف هفتگی', 'Previous month': 'ماه قبل', 'Next month': 'ماه بعد', 'Daily loss': 'ضرر روزانه', 'Trade count': 'تعداد معامله', 'Single trade': 'یک معامله', 'Loss streak': 'باخت پیاپی' }).forEach(([k, v]) => FA[k] ??= v);
  const limits = () => journals.goals?.goals || {};
  const sum = l => l.reduce((s, t) => s + t.net, 0);
  function days() {
    const m = new Map();
    tradesAcct.forEach(t => { const d = t.open.slice(0, 10).replace(/\./g, '-'); m.has(d) ? m.get(d).push(t) : m.set(d, [t]); });
    return m;
  }
  function why(l) {
    const g = limits(), r = []; let run = 0, worst = 0;
    [...l].sort((a, b) => a.open.localeCompare(b.open)).forEach(t => { run = t.net < 0 ? run + 1 : 0; worst = Math.max(worst, run); });
    if (g.loss > 0 && sum(l) <= -g.loss) r.push('Daily loss');
    if (g.count > 0 && l.length > g.count) r.push('Trade count');
    if (g.trade > 0 && l.some(t => t.net <= -g.trade)) r.push('Single trade');
    if (g.streak > 0 && worst > g.streak) r.push('Loss streak');
    return r;
  }
  const over = l => why(l).length > 0;
  window.dayBreach = d => over(days().get(d) || []);
  const cash = n => `<b dir="ltr" class="${n < 0 ? 'negative' : 'positive'}">${money(n)}</b>`;

  function report(map) {
    const card = (mood, label) => {
      const ds = [...map].filter(([d]) => (journals['day:' + d]?.day?.mood || '') === mood), l = ds.flatMap(x => x[1]);
      const row = (k, v) => `<div><span>${k}</span>${v}</div>`;
      return `<div class="gl-card ${mood}"><h4>${label}</h4>${row('Days', `<b>${ds.length}</b>`)}${row('Trades', `<b>${l.length}</b>`)}${row('Win rate', `<b>${l.length ? Math.round(l.filter(t => t.net > 0).length / l.length * 100) + '%' : '—'}</b>`)}${row('Net result', cash(sum(l)))}${row('Average per day', ds.length ? cash(sum(l) / ds.length) : '<b>—</b>')}</div>`;
    };
    const marked = [...map.keys()].some(d => journals['day:' + d]?.day?.mood);
    return `<h4 class="gl-h">Discipline report</h4>${marked ? '' : '<div class="muted tiny">Mark days in the daily diary to compare them.</div>'}<div class="gl-cards">${card('good', 'Followed my rules')}${card('bad', 'Broke my rules')}${card('', 'Not marked')}</div>`;
  }

  const ring = (pct, big, label, color) => `<div class="gl-ring"><i style="--p:${Math.max(0, Math.min(100, pct))};--c:${color}"><b dir="ltr">${big}</b></i><span>${label}</span></div>`;
  window.renderGoals = function () {
    if (el.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
    if (!tradesAcct.length) { el.innerHTML = ''; return; }
    const map = days(), g = limits(), keys = [...map.keys()].sort(), months = [...new Set(keys.map(d => d.slice(0, 7)))];
    if (!months.includes(pick)) pick = months[months.length - 1];
    const mk = keys.filter(d => d.startsWith(pick)), mine = new Map(mk.map(d => [d, map.get(d)]));
    const net = sum(mk.flatMap(d => map.get(d))), bad = mk.filter(d => over(map.get(d))).reverse();
    let streak = 0; for (let i = keys.length - 1; i >= 0 && !over(map.get(keys[i])); i--) streak++;
    const moods = mk.map(d => journals['day:' + d]?.day?.mood).filter(Boolean), good = moods.filter(m => m === 'good').length;
    const score = moods.length ? Math.round(good / moods.length * 100) : null;
    const last = new Date(keys[keys.length - 1] + 'T00:00:00Z'), from = new Date(last - ((last.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
    const week = -Math.min(0, sum(keys.filter(d => d >= from).flatMap(d => map.get(d))));
    const [y, m] = pick.split('-').map(Number), lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
    const cells = '<i></i>'.repeat(lead) + Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => {
      const d = `${pick}-${String(i + 1).padStart(2, '0')}`, l = map.get(d);
      return `<i class="${l ? (over(l) ? 'over' : sum(l) < 0 ? 'loss' : 'win') : ''}"${l ? ` title="${d} · ${money(sum(l))}"` : ''}>${i + 1}</i>`;
    }).join('');
    const input = (k, label) => `<label class="dy-l"><span>${label}</span><input type="number" min="0" step="any" class="field" data-goal="${k}" value="${+g[k] > 0 ? +g[k] : ''}" placeholder="—" dir="ltr"></label>`;
    el.innerHTML = `<div class="dy-head"><span class="dy-ic">${icon('file-text', 20)}</span><div class="dy-ti"><h3>Goals & discipline</h3><small><span>Days over a limit</span><b class="${bad.length ? 'negative' : ''}">${bad.length}</b></small></div><button type="button" class="btn dy-toggle" aria-expanded="${open}">${open ? 'Close' : 'Open'}</button></div>` + (!open ? '' : `<div class="dy-body">
<div class="gl-month"><button type="button" class="btn" data-m="-1">Previous month</button><b dir="ltr">${pick}</b><button type="button" class="btn" data-m="1">Next month</button></div>
<div class="gl-rings">${ring(g.target > 0 ? net / g.target * 100 : 0, g.target > 0 ? Math.round(net / g.target * 100) + '%' : '—', 'Monthly target', '#7b6cf0')}${ring(score ?? 0, score === null ? '—' : score + '%', 'Discipline score', '#2fb47e')}${ring(g.week > 0 ? week / g.week * 100 : 0, g.week > 0 ? Math.round(week / g.week * 100) + '%' : '—', 'Weekly loss used', '#e9607c')}${ring(streak / keys.length * 100, streak, 'Clean-day streak', '#f0b44c')}</div>
<div class="gl-two"><div class="gl-box"><h4 class="gl-h">Daily limits</h4><div class="gl-inputs">${input('loss', 'Max daily loss')}${input('count', 'Max trades per day')}${input('trade', 'Max loss per trade')}${input('streak', 'Max losses in a row')}${input('week', 'Max weekly loss')}${input('target', 'Monthly profit target')}</div></div>
<div class="gl-box"><div class="gl-cal" dir="ltr">${cells}</div></div></div>
<h4 class="gl-h">Days over a limit</h4>${bad.length ? `<div class="gl-chips">${bad.map(d => `<span class="gl-chip"><span dir="ltr">${d}</span>${why(map.get(d)).map(r => `<em>${r}</em>`).join('')}${cash(sum(map.get(d)))}</span>`).join('')}</div>` : `<div class="muted tiny">${Object.values(g).some(v => v > 0) ? 'No day went over your limits.' : 'Set a limit to start tracking.'}</div>`}
${report(mine)}</div>`);
  };
  window.openGoals = () => { open = true; renderGoals(); };
  el.addEventListener('click', e => {
    const step = e.target.closest('[data-m]');
    if (step) { const ms = [...new Set([...days().keys()].sort().map(d => d.slice(0, 7)))]; pick = ms[ms.indexOf(pick) + +step.dataset.m] || pick; }
    else if (e.target.closest('.dy-toggle')) open = !open; else return;
    renderGoals();
  });
  el.addEventListener('change', e => {
    const k = e.target.dataset.goal; if (!k) return;
    const j = journals.goals ||= { sections: [] };
    j.goals = { ...j.goals, [k]: Math.max(0, +e.target.value || 0) }; j.touched = 1; j.updated = Date.now();
    save(false); cloudDirty(); e.target.blur(); renderGoals(); renderDiary();
  });
  new MutationObserver(() => renderGoals()).observe(document.documentElement, { attributeFilter: ['lang'] });
})();
