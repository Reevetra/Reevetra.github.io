'use strict';
/* Rich-text editor: toolbar, formatting commands, active states, word count. */
Object.assign(ICONS, {
  bold: '<path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/>',
  italic: '<line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/>',
  underline: '<path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3"/><line x1="4" y1="21" x2="20" y2="21"/>',
  strike: '<line x1="4" y1="12" x2="20" y2="12"/><path d="M16.5 6.5C15.5 5 13.8 4 12 4 9.5 4 8 5.5 8 7.2c0 1.6 1.1 2.4 4 3"/><path d="M8 17c.9 1.8 2.5 3 4.3 3 2.6 0 4.2-1.5 4.2-3.3 0-1-.4-1.8-1.2-2.4"/>',
  list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  'list-ordered': '<line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  'align-left': '<line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/>',
  'align-center': '<line x1="18" y1="10" x2="6" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="18" y1="18" x2="6" y2="18"/>',
  'align-right': '<line x1="21" y1="10" x2="7" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="7" y2="18"/>',
  undo: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  redo: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
  eraser: '<path d="M20 20H7L3 16a1 1 0 0 1 0-1.4L14 3.6a2 2 0 0 1 2.8 0l4.6 4.6a2 2 0 0 1 0 2.8L11 20.4"/><line x1="9" y1="11.5" x2="15" y2="17.5"/>',
  highlighter: '<path d="M9 11l-6 6v3h9l3-3"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>'
});
const ED_SIZES = [11, 12, 13, 14, 16, 18, 20, 24, 28, 32];
function editorToolbar(d) {
  const o = v => d === v ? ' selected' : '';
  const b = (c, ic, t) => `<button class="mini ed" type="button" data-format="${c}" title="${t}" aria-label="${t}">${icon(ic, 15)}</button>`;
  const sep = '<span class="tb-sep"></span>';
  return `<div class="editor-toolbar" role="toolbar" aria-label="Text formatting">
<select class="editor-control" data-editor-dir aria-label="Text direction"><option value="auto"${o('auto')}>Auto direction</option><option value="ltr"${o('ltr')}>Left to right</option><option value="rtl"${o('rtl')}>Right to left</option></select>
<select class="editor-control" data-editor-block aria-label="Paragraph style"><option value="">Style</option><option value="p">Paragraph</option><option value="h3">Heading</option><option value="h4">Subheading</option><option value="blockquote">Quote</option></select>
<select class="editor-control" data-editor-size aria-label="Text size"><option value="">Size</option>${ED_SIZES.map(n => `<option value="${n}px">${n}</option>`).join('')}</select>${sep}
${b('bold', 'bold', 'Bold (Ctrl+B)')}${b('italic', 'italic', 'Italic (Ctrl+I)')}${b('underline', 'underline', 'Underline (Ctrl+U)')}${b('strikeThrough', 'strike', 'Strikethrough')}${sep}
<label class="editor-color" title="Text color"><span>A</span><input type="color" data-editor-color value="#a89bff" aria-label="Text color"></label>
<label class="editor-color" title="Highlight"><span>${icon('highlighter', 14)}</span><input type="color" data-editor-hilite value="#ffe27a" aria-label="Highlight color"></label>${sep}
${b('insertUnorderedList', 'list', 'Bullet list')}${b('insertOrderedList', 'list-ordered', 'Numbered list')}<span class="tb-align" dir="ltr">${b('justifyLeft', 'align-left', 'Align left')}${b('justifyCenter', 'align-center', 'Align center')}${b('justifyRight', 'align-right', 'Align right')}</span>${sep}
${b('createLink', 'link', 'Link (Ctrl+K)')}${b('undo', 'undo', 'Undo')}${b('redo', 'redo', 'Redo')}${b('removeFormat', 'eraser', 'Clear formatting')}</div>`;
}
const edBody = el => el.closest('[data-editor]')?.querySelector('[data-note]');
function applyEditorStyle(body, kind, val) {
  if (!restoreEditorRange(body)) { notify('Click inside the note and select some text first'); return; }
  const sel = window.getSelection();
  if (!sel.rangeCount || sel.isCollapsed || !body.contains(sel.getRangeAt(0).commonAncestorContainer)) { notify('Select some text first'); return; }
  if (kind === 'size') {
    document.execCommand('styleWithCSS', false, false); document.execCommand('fontSize', false, '7');
    const made = [];
    body.querySelectorAll('font[size="7"]').forEach(f => { const sp = document.createElement('span'); sp.style.fontSize = val; while (f.firstChild) sp.appendChild(f.firstChild); f.replaceWith(sp); made.push(sp); });
    if (made.length) { const r = document.createRange(); r.setStartBefore(made[0]); r.setEndAfter(made[made.length - 1]); sel.removeAllRanges(); sel.addRange(r); }
  } else { document.execCommand('styleWithCSS', false, true); document.execCommand(kind === 'hilite' ? 'hiliteColor' : 'foreColor', false, val); }
  fireInput(body);
}
function applyFormat(btn) {
  const body = edBody(btn); if (!body) return; const cmd = btn.dataset.format;
  if (cmd === 'undo' || cmd === 'redo') { body.focus(); document.execCommand(cmd); fireInput(body); return; }
  if (!restoreEditorRange(body)) { notify('Click inside the note first'); return; }
  const sel = window.getSelection();
  if (cmd === 'createLink') {
    if (sel.isCollapsed) { notify('Select the text you want to link first'); return; }
    const cur = (sel.anchorNode?.nodeType === 1 ? sel.anchorNode : sel.anchorNode?.parentElement)?.closest('a');
    const url = prompt('Link address (leave empty to remove the link)', cur ? cur.getAttribute('href') : 'https://');
    if (url === null) return;
    if (!url.trim() || url.trim() === 'https://') document.execCommand('unlink');
    else if (/^(https?:|mailto:)/i.test(url.trim())) document.execCommand('createLink', false, url.trim());
    else { notify('Use an address starting with http(s)://'); return; }
  } else if (cmd === 'removeFormat') {
    if (!sel.rangeCount || sel.isCollapsed) { notify('Select some text first'); return; }
    document.execCommand('styleWithCSS', false, false); document.execCommand('removeFormat'); document.execCommand('unlink');
    const rg = sel.getRangeAt(0); body.querySelectorAll('span[style]').forEach(sp => { if (rg.intersectsNode(sp)) { while (sp.firstChild) sp.parentNode.insertBefore(sp.firstChild, sp); sp.remove(); } });
  } else { document.execCommand('styleWithCSS', false, false); document.execCommand(cmd); }
  fireInput(body); refreshToolbar(body);
}
function refreshToolbar(body) {
  const ed = body.closest('[data-editor]'); if (!ed) return;
  ['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList', 'justifyLeft', 'justifyCenter', 'justifyRight'].forEach(c => {
    const b = ed.querySelector(`[data-format="${c}"]`); if (!b) return; let on = false; try { on = document.queryCommandState(c); } catch (_) { }
    b.classList.toggle('on', on);
  });
}
document.addEventListener('selectionchange', () => {
  const n = window.getSelection().anchorNode, body = (n?.nodeType === 1 ? n : n?.parentElement)?.closest?.('.editor-body'); if (body) refreshToolbar(body);
});
$('sections').addEventListener('change', e => {
  const t = e.target, body = edBody(t); if (!body) return;
  if (t.matches('[data-editor-hilite]')) applyEditorStyle(body, 'hilite', t.value);
  else if (t.matches('[data-editor-block]')) { const v = t.value; t.value = ''; if (v && restoreEditorRange(body)) { document.execCommand('formatBlock', false, '<' + v + '>'); fireInput(body); } }
});
$('sections').addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && e.target.closest?.('.editor-body')) { e.preventDefault(); const btn = edBody(e.target).closest('[data-editor]').querySelector('[data-format="createLink"]'); rememberEditorRange(); btn.click(); }
});
function updateWordCounts() {
  document.querySelectorAll('[data-editor]').forEach(ed => {
    const t = (ed.querySelector('[data-note]').innerText || '').trim(), w = t ? t.split(/\s+/).length : 0, c = ed.querySelector('[data-wc]');
    if (c) c.textContent = `${w} word${w === 1 ? '' : 's'} · ${t.length} characters`;
  });
}
$('sections').addEventListener('input', e => { if (e.target.matches?.('.editor-body')) updateWordCounts(); });
new MutationObserver(updateWordCounts).observe($('sections'), { childList: true });
