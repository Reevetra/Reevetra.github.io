'use strict';
/* Tag groups: named, colored sets of journal tags (e.g. Setups, Mistakes). A tag belongs to one group.
   Stored in the journal entry `taggroups`, so backup and GitHub sync carry it (like goals and strategies). */
(function () {
  const KEY = 'taggroups', COLORS = ['#7b6cf0', '#2bb3a3', '#e9607c', '#d99a2b', '#4f83ff', '#3fb37f'];
  Object.assign(FA, { 'Tag groups': 'گروه‌های تگ', 'Tag group': 'گروه تگ' });
  const list = () => (Array.isArray(journals[KEY]?.tagGroups) ? journals[KEY].tagGroups : []);
  window.tgList = list;
  const allTags = () => [...new Set([
    ...template.filter(s => s.type === 'chips').flatMap(s => s.customPresets || []),
    ...trades.flatMap(tradeTags), ...list().flatMap(g => g.tags)
  ].map(String))].sort((a, b) => a.localeCompare(b));
  const commit = groups => {
    const j = journals[KEY] ||= { sections: [] };
    j.tagGroups = groups; j.touched = 1; j.updated = Date.now();
    save(false); cloudDirty(); renderTable(); renderInsights();
  };

  function open() {
    const box = document.createElement('div'); box.className = 'dlg';
    const groups = list().map(g => ({ ...g, tags: [...g.tags] })), tags = allTags();
    const draw = () => {
      box.innerHTML = `<div class="dlg-card tg-card" role="dialog" aria-modal="true"><h3>${tx('Tag groups', 'گروه‌های تگ')}</h3>
<p class="sub">${tags.length ? tx('Tap a tag to put it in a group.', 'روی هر تگ بزن تا داخل گروه قرار بگیرد.') : tx('No tags yet. Add tags in a position’s journal first.', 'هنوز تگی نیست. اول در ژورنال یک پوزیشن تگ اضافه کن.')}</p>
${groups.map((g, i) => `<div class="tg-g" style="--c:${esc(g.color)}"><div class="tg-h"><i class="sg-dot"></i><input class="field" data-name="${i}" value="${esc(g.name)}" maxlength="40" placeholder="${tx('Group name', 'نام گروه')}"><button type="button" class="btn" data-del="${i}">${tx('Delete', 'حذف')}</button></div>
<div class="tg-tags">${tags.map((t, k) => `<button type="button" class="tg-t sg-user${g.tags.includes(t) ? ' on' : ''}" data-g="${i}" data-t="${k}" aria-pressed="${g.tags.includes(t)}">${esc(t)}</button>`).join('')}</div></div>`).join('')}
<div class="tg-f"><button type="button" class="btn" data-add>${tx('+ New group', '+ گروه جدید')}</button><span class="tt-sp"></span><button type="button" class="btn" data-cancel>${tx('Cancel', 'انصراف')}</button><button type="button" class="btn primary" data-ok>${tx('Save', 'ذخیره')}</button></div></div>`;
    };
    const close = () => { box.remove(); document.removeEventListener('keydown', esck); };
    const esck = e => { if (e.key === 'Escape') close(); };
    box.addEventListener('input', e => { const i = e.target.dataset.name; if (i !== undefined) groups[i].name = e.target.value; });
    box.addEventListener('click', e => {
      if (e.target === box) return close();
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cancel')) return close();
      if (b.hasAttribute('data-ok')) { commit(groups.map(g => ({ ...g, name: g.name.trim() || tx('Group', 'گروه') }))); return close(); }
      if (b.hasAttribute('data-add')) groups.push({ id: 'g' + Date.now().toString(36), name: '', color: COLORS[groups.length % COLORS.length], tags: [] });
      else if (b.dataset.del !== undefined) groups.splice(+b.dataset.del, 1);
      else if (b.dataset.t !== undefined) {
        const t = tags[+b.dataset.t], g = groups[+b.dataset.g], had = g.tags.includes(t);
        groups.forEach(x => { x.tags = x.tags.filter(y => y !== t); });
        if (!had) g.tags.push(t);
      } else return;
      const y = box.firstElementChild.scrollTop; draw(); box.firstElementChild.scrollTop = y;
    });
    document.addEventListener('keydown', esck);
    draw(); document.body.append(box);
  }
  $('tagGroupsBtn').onclick = open;
})();
