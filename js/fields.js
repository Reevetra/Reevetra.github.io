'use strict';
/* Journal field types, "Add field" box, delete-section dialog, image compression. */
const FIELD_TYPES = [
  { v: 'text', l: 'Rich notes', ic: 'type' }, { v: 'chips', l: 'Tags', ic: 'tag' }, { v: 'checklist', l: 'Checklist', ic: 'check-square' },
  { v: 'rating', l: 'Star rating', ic: 'star' }, { v: 'scale', l: 'Scale 1–10 (confidence, emotion)', ic: 'sliders' }, { v: 'toggle', l: 'Yes / No (followed the plan?)', ic: 'toggle-left' },
  { v: 'number', l: 'Number (R-multiple, risk %)', ic: 'hash' }, { v: 'short', l: 'Short text', ic: 'type' }, { v: 'link', l: 'Link (chart URL)', ic: 'link' }, { v: 'images', l: 'Screenshots', ic: 'image' }
];
const CHECK_DEFAULTS = ['Followed my plan', 'Risk within limit', 'Waited for confirmation', 'No revenge trade'];
function newSection(type, title, id) {
  const s = { id: id || 'custom-' + Date.now(), title, type, value: '' };
  if (type === 'rating' || type === 'scale') s.value = 0;
  if (type === 'chips') { s.value = []; s.presets = ['Good execution', 'FOMO', 'Discipline', 'Confirmation', 'Liquidity']; s.customPresets = []; }
  if (type === 'images') s.value = [];
  if (type === 'checklist') s.value = CHECK_DEFAULTS.map(t => ({ t, d: false }));
  if (type === 'toggle') s.value = null;
  return s;
}
function secFilled(s) {
  const v = s.value;
  switch (s.type) {
    case 'text': return String(v || '').replace(/<[^>]*>|&nbsp;/g, '').trim() !== '';
    case 'chips': case 'images': return (v || []).length > 0;
    case 'checklist': return (v || []).some(x => x.d);
    case 'toggle': return v === 0 || v === 1;
    case 'rating': case 'scale': return +v > 0;
    default: return String(v ?? '').trim() !== '';
  }
}
const safeUrl = u => /^https?:\/\//i.test(String(u).trim()) ? String(u).trim() : '';
function fieldBody(s) {
  const id = esc(s.id);
  if (s.type === 'checklist') return `<div class="checks">${(s.value || []).map((x, i) => `<label class="chk ${x.d ? 'done' : ''}"><input type="checkbox" data-chk="${i}" data-id="${id}" ${x.d ? 'checked' : ''}><span class="box">${icon('check', 12)}</span><span class="t">${esc(x.t)}</span><button class="tag-delete" data-chk-del="${i}" data-id="${id}" title="Remove item" aria-label="Remove item">${icon('x', 12)}</button></label>`).join('')}<input class="field" data-chk-new data-id="${id}" dir="auto" placeholder="Add an item and press Enter"></div>`;
  if (s.type === 'scale') return `<div class="scale"><input type="range" min="1" max="10" step="1" value="${s.value || 5}" data-scale data-id="${id}" class="${s.value ? '' : 'unset'}"><output>${s.value ? s.value + ' / 10' : 'Not set'}</output></div>`;
  if (s.type === 'toggle') return `<div class="seg-btn"><button data-toggle="1" data-id="${id}" class="${s.value === 1 ? 'on yes' : ''}">${icon('check', 14)}Yes</button><button data-toggle="0" data-id="${id}" class="${s.value === 0 ? 'on no' : ''}">${icon('x', 14)}No</button></div>`;
  if (s.type === 'number') return `<input class="field narrow" type="number" step="any" data-num data-id="${id}" value="${esc(s.value)}" placeholder="0.00">`;
  if (s.type === 'short') return `<input class="field" data-short data-id="${id}" dir="auto" value="${esc(s.value)}" placeholder="Type here…">`;
  if (s.type === 'link') { const u = safeUrl(s.value); return `<div class="row"><input class="field" style="flex:1;min-width:0" type="url" data-link data-id="${id}" value="${esc(s.value)}" placeholder="https://www.tradingview.com/x/…">${u ? `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${icon('external', 14)}Open</a>` : ''}</div>`; }
  return '';
}
/* ---------- events for the new field types ---------- */
const secOf = el => { const sc = el.closest('[data-section]'); return sc ? getSection(sc.dataset.section) : null; };
$('sections').addEventListener('input', e => {
  const t = e.target, s = secOf(t); if (!s) return;
  if (t.matches('[data-scale]')) { s.value = +t.value; t.classList.remove('unset'); t.nextElementSibling.textContent = s.value + ' / 10'; save(); }
  else if (t.matches('[data-num],[data-short],[data-link]')) { s.value = t.value; save(); }
});
$('sections').addEventListener('change', e => {
  const t = e.target, s = secOf(t); if (!s) return;
  if (t.matches('[data-chk]')) { s.value[+t.dataset.chk].d = t.checked; t.closest('.chk').classList.toggle('done', t.checked); save(); }
  else if (t.matches('[data-link]')) { renderSections(); }
});
$('sections').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('[data-chk-new]')) {
    const s = secOf(e.target), v = e.target.value.trim(); if (!s || !v) return;
    s.value.push({ t: v, d: false }); renderSections(); save();
    document.querySelector(`[data-section="${s.id}"] [data-chk-new]`)?.focus();
  }
});
$('sections').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const s = secOf(b); if (!s) return;
  if (b.dataset.toggle !== undefined) { const v = +b.dataset.toggle; s.value = s.value === v ? null : v; renderSections(); save(); }
  else if (b.dataset.chkDel !== undefined) { s.value.splice(+b.dataset.chkDel, 1); renderSections(); save(); }
});
/* ---------- dialog ---------- */
function askChoice({ title, text, actions }) {
  return new Promise(res => {
    $('dlgTitle').textContent = title; $('dlgText').textContent = text;
    $('dlgActions').innerHTML = actions.map((a, i) => `<button class="btn ${a.cls || ''}" data-i="${i}">${esc(a.label)}</button>`).join('');
    const box = $('dlg'); box.classList.remove('hidden');
    const done = v => { box.classList.add('hidden'); box.onclick = null; document.removeEventListener('keydown', key, true); res(v); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); done('cancel'); } };
    document.addEventListener('keydown', key, true);
    box.onclick = e => { const b = e.target.closest('[data-i]'); if (b) done(actions[+b.dataset.i].value); else if (e.target === box) done('cancel'); };
    const fi = actions.findIndex(a => a.focus);   // a dialog can name the safe button that gets the focus (default: the danger / last one)
    $('dlgActions').querySelector(fi >= 0 ? `[data-i="${fi}"]` : '.danger, .btn:last-child')?.focus?.();
  });
}
async function deleteSection(s) {
  const c = await askChoice({ title: `Delete “${s.title}”?`, text: 'Remove this section from this position only, or from every position in your journal (including future ones).',
    actions: [{ label: 'Cancel', value: 'cancel' }, { label: 'Only this position', value: 'one' }, { label: 'All positions', value: 'all', cls: 'danger' }] });
  if (c === 'one') { const a = journal(selected).sections; a.splice(a.indexOf(s), 1); }
  else if (c === 'all') {
    template = template.filter(x => x.id !== s.id); saveTemplate();
    for (const k in journals) journals[k].sections = journals[k].sections.filter(x => x.id !== s.id);
    journal(selected);
  } else return;
  renderSections(); save(); notify(c === 'all' ? 'Section removed from all positions' : 'Section removed');
}
/* ---------- add field ---------- */
$('fieldType').innerHTML = FIELD_TYPES.map(t => `<option value="${t.v}">${t.l}</option>`).join('');
$('addField').onclick = () => {
  if (!selected) return;
  const title = $('fieldName').value.trim(), type = $('fieldType').value, all = $('fieldAll').checked;
  if (!title) { $('fieldName').focus(); notify('Enter a field name first'); return; }
  if (all) {
    const id = 'g-' + Date.now(); template.push(newSection(type, title, id)); saveTemplate();
    for (const k in journals) journals[k].sections.push(newSection(type, title, id));
    journal(selected);
  } else journal(selected).sections.push(newSection(type, title));
  $('fieldName').value = ''; renderSections(); save(); notify(all ? 'Field added to all positions' : 'Journal field added');
};
$('fieldName').addEventListener('keydown', e => { if (e.key === 'Enter') $('addField').click(); });
/* ---------- screenshots: hard limit of 500 KB each (auto-compressed when possible) ---------- */
const MAX_IMG_KB = 500;
const dataKB = u => Math.round((u.length - u.indexOf(',') - 1) * .75 / 1024);
async function fitImage(file) {
  const url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); });
  if (dataKB(url) <= MAX_IMG_KB && GH_EXT[file.type]) return { url, kb: dataKB(url), from: null };
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  for (const max of [1800, 1500, 1280, 1024, 800, 640]) for (const q of [.9, .8, .7, .6, .5]) {
    const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    const out = imgEncode(c, q); if (dataKB(out) <= MAX_IMG_KB) return { url: out, kb: dataKB(out), from: dataKB(url) };
  }
  return null;
}
function addImages(files, id) {
  const s = getSection(id); if (!s) return;
  [...files].forEach(async f => {
    if (!f.type.startsWith('image/')) { notify(`“${f.name}” is not an image`); return; }
    let r = null; try { r = await fitImage(f); } catch (e) { }
    if (!r) { notify(`“${f.name}” can't be reduced below ${MAX_IMG_KB} KB. Try a smaller crop`); return; }
    const ref = await imgFromData(r.url); if (!ref) { notify(`“${f.name}” could not be stored`); return; }
    s.value.push(ref); renderSections(); save();
    notify(r.from ? `Screenshot added · compressed ${r.from} → ${r.kb} KB` : `Screenshot added · ${r.kb} KB`);
  });
}
function hasContent(j) { return (j.sections || []).some(secFilled); }
