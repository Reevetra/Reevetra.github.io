'use strict';
/* Screenshot store.
   Journals keep only references ("img:<hash>.<ext>"). The bytes live in IndexedDB on this device (a cache) and in the GitHub repo (the master copy).
   A picture is downloaded the first time it is shown and never again; images already in the cache are used straight away.
   Legacy base64 pictures (older versions) are converted to references once, at start-up and on import. */
const IMG_CAP_MB = 300;                     // cache limit; only pictures that also exist on GitHub are ever evicted
const IMG_REF = /^img:([\w-]+\.(?:webp|png|jpg))$/;
const IMG_PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="110"><rect width="160" height="110" fill="#888" fill-opacity=".12"/><circle cx="80" cy="55" r="13" fill="none" stroke="#999" stroke-width="3" stroke-dasharray="52 30"><animateTransform attributeName="transform" type="rotate" from="0 80 55" to="360 80 55" dur="1s" repeatCount="indefinite"/></circle></svg>');
const IMG_BAD = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="110"><rect width="160" height="110" fill="#888" fill-opacity=".12"/><text x="80" y="60" font-family="sans-serif" font-size="12" fill="#999" text-anchor="middle">Image unavailable</text></svg>');
const IMG_URL = new Map(), IMG_MEM = new Map(), IMG_BUSY = new Map(), IMG_FAIL = new Map(), IMG_INL = new Map();
let ghImgIndex = new Map(), _imgDb = null, _imgList = null, _imgWarned = false, _trimT = null, _act = 0;
const _q = [], _touched = new Map();
const imgName = v => { const m = String(v || '').match(IMG_REF); return m ? m[1] : ''; };

/* ----- IndexedDB (falls back to memory when the browser blocks it) ----- */
function imgDb() {
  return _imgDb || (_imgDb = new Promise((res, rej) => {
    if (!window.indexedDB) return rej(Error('IndexedDB unavailable'));
    const r = indexedDB.open('mt-journal-img', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('blobs'); r.result.createObjectStore('meta'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(Error('blocked'));
  }));
}
const idbDone = t => new Promise((res, rej) => { t.oncomplete = () => res(); t.onerror = t.onabort = () => rej(t.error); });
async function imgGetLocal(name) {
  if (IMG_MEM.has(name)) return IMG_MEM.get(name);
  try {
    const t = (await imgDb()).transaction('blobs', 'readonly'), r = t.objectStore('blobs').get(name);
    await idbDone(t); if (r.result) imgTouch(name); return r.result || null;
  } catch (e) { return null; }
}
async function imgPutLocal(name, blob) {
  try {
    const t = (await imgDb()).transaction(['blobs', 'meta'], 'readwrite');
    t.objectStore('blobs').put(blob, name); t.objectStore('meta').put({ size: blob.size, at: Date.now() }, name);
    await idbDone(t); IMG_MEM.delete(name);
  } catch (e) {
    IMG_MEM.set(name, blob);
    if (!_imgWarned) { _imgWarned = true; notify('This browser cannot keep screenshots on this device (storage blocked or full). Save to GitHub or export soon so they are not lost.'); }
  }
}
async function imgTouch(name) {   // remember when a picture was last used (for eviction), at most once an hour
  const n = Date.now(); if (n - (_touched.get(name) || 0) < 36e5) return; _touched.set(name, n);
  try { const t = (await imgDb()).transaction('meta', 'readwrite'), s = t.objectStore('meta'), g = s.get(name); g.onsuccess = () => { if (g.result) { g.result.at = n; s.put(g.result, name); } }; await idbDone(t); } catch (e) { }
}
async function imgMetaAll() {
  try {
    const t = (await imgDb()).transaction('meta', 'readonly'), rq = t.objectStore('meta').openCursor(), all = [];
    rq.onsuccess = () => { const c = rq.result; if (c) { all.push({ name: c.key, ...c.value }); c.continue(); } };
    await idbDone(t); return all;
  } catch (e) { return []; }
}
async function imgDrop(name) {
  const t = (await imgDb()).transaction(['blobs', 'meta'], 'readwrite'); t.objectStore('blobs').delete(name); t.objectStore('meta').delete(name); await idbDone(t);
}

/* ----- getting a picture: local cache first, GitHub only when this device does not have it ----- */
const imgSlot = () => new Promise(r => _act < 4 ? (_act++, r()) : _q.push(r));
const imgFree = () => { const n = _q.shift(); n ? n() : _act--; };
async function imgRemoteSha(name) {
  if (ghImgIndex.has(name)) return ghImgIndex.get(name);
  if (!_imgList) _imgList = (async () => {
    try { await ghEnsureRepo(); for (const x of (await ghDir('journals/' + meta.id + '/img')) || []) ghImgIndex.set(x.name, x.sha); } catch (e) { }
    finally { setTimeout(() => { _imgList = null; }, 15000); }
  })();
  await _imgList; return ghImgIndex.get(name) || '';
}
async function imgBlob(name) {
  let b = await imgGetLocal(name); if (b) return b;
  if (!ghOn()) return null;
  await imgSlot();
  try {
    const sha = await imgRemoteSha(name); if (!sha) return null;
    const res = await ghBlob(sha); b = new Blob([await res.arrayBuffer()], { type: GH_MIME[name.split('.').pop()] });
    await imgPutLocal(name, b); imgTrimSoon(); return b;
  } catch (e) { return null; } finally { imgFree(); }
}
/* what to put in <img src>: a ready URL, or a placeholder that is swapped in place (no re-render) when the picture arrives */
function imgSrc(v) {
  v = String(v || ''); const name = imgName(v);
  if (!name) return /^(data:image\/|blob:)/.test(v) ? v : '';
  if (IMG_URL.has(name)) return IMG_URL.get(name);
  imgEnsure(name); return (IMG_FAIL.get(name) || 0) > Date.now() - 1e4 ? IMG_BAD : IMG_PH;
}
function imgEnsure(name) {
  if (IMG_URL.has(name) || IMG_BUSY.has(name) || (IMG_FAIL.get(name) || 0) > Date.now() - 1e4) return;
  IMG_BUSY.set(name, imgBlob(name).then(b => {
    if (b) { IMG_URL.set(name, URL.createObjectURL(b)); IMG_FAIL.delete(name); } else IMG_FAIL.set(name, Date.now());
    IMG_BUSY.delete(name);
    const u = IMG_URL.get(name) || IMG_BAD;
    document.querySelectorAll('img[data-ref="' + name + '"]').forEach(el => { el.src = u; });
  }));
}

/* ----- adding pictures ----- */
function imgEncode(canvas, q) { const w = canvas.toDataURL('image/webp', q); return w.startsWith('data:image/webp') ? w : canvas.toDataURL('image/jpeg', q); }
async function imgAdd(blob) {
  const ext = GH_EXT[blob.type]; if (!ext) return '';
  const name = `${await ghHash(await blob.arrayBuffer())}.${ext}`;
  if (!IMG_URL.has(name)) IMG_URL.set(name, URL.createObjectURL(blob));
  await imgPutLocal(name, blob); return 'img:' + name;
}
async function imgFromData(v) { try { return await imgAdd(await (await fetch(v)).blob()); } catch (e) { return ''; } }
const imgSecs = p => [...Object.values(p.journals || {}).flatMap(j => (j && j.sections) || []), ...(p.template || [])].filter(s => s && s.type === 'images' && Array.isArray(s.value));
async function imgPackPayload(p) {   // legacy data URLs -> references, in place; returns how many were converted
  let n = 0;
  for (const s of imgSecs(p)) for (let i = 0; i < s.value.length; i++) {
    const v = s.value[i]; if (typeof v !== 'string' || !v.startsWith('data:image/')) continue;
    const r = await imgFromData(v); if (r) { s.value[i] = r; n++; }
  }
  return n;
}
async function imgMigrate() { const n = await imgPackPayload({ journals, template }); if (n) { saveTemplate(); save(false); } return n; }

/* ----- going the other way: references -> data URLs (file export, shareable HTML) ----- */
async function imgInlinePayload(data) {   // call on a copy; returns how many pictures were not available
  let miss = 0;
  for (const s of imgSecs(data)) {
    const out = [];
    for (const v of s.value) { const m = imgName(v); if (!m) { out.push(v); continue; } const b = await imgBlob(m); if (b) out.push(await ghDataUrl(b)); else miss++; }
    s.value = out;
  }
  return miss;
}
async function imgInlineRefs(list) {
  IMG_INL.clear();
  for (const j of list) for (const s of (j && j.sections) || []) if (s.type === 'images') for (const v of s.value || []) {
    const m = imgName(v); if (m && !IMG_INL.has(v)) { const b = await imgBlob(m); if (b) IMG_INL.set(v, await ghDataUrl(b)); }
  }
}

/* ----- cache size ----- */
const imgTrimSoon = () => { clearTimeout(_trimT); _trimT = setTimeout(imgTrim, 4000); };
async function imgTrim() {
  if (!ghOn()) return;
  const all = await imgMetaAll(), cap = IMG_CAP_MB * 1048576; let total = all.reduce((x, m) => x + m.size, 0); if (total <= cap) return;
  await imgRemoteSha('-'); // makes sure the list of pictures on GitHub is loaded
  for (const m of all.sort((a, b) => a.at - b.at)) { if (total <= cap * .8) break; if (!ghImgIndex.has(m.name) || IMG_URL.has(m.name)) continue; try { await imgDrop(m.name); total -= m.size; } catch (e) { } }
}
async function imgClearCache() {
  if (!ghOn()) return;
  await imgRemoteSha('-'); let n = 0;
  for (const m of await imgMetaAll()) if (ghImgIndex.has(m.name)) { try { await imgDrop(m.name); IMG_URL.delete(m.name); IMG_FAIL.delete(m.name); n++; } catch (e) { } }
  notify(n ? `${n} screenshot(s) removed from this device. They come back from GitHub when needed` : 'Nothing to clear (pictures not yet on GitHub are kept)');
  if (selected && typeof renderSections === 'function' && !$('journalView').classList.contains('hidden')) renderSections();
}
async function imgCacheInfo() {
  if (!document.getElementById('imgCacheInfo')) return;
  const all = await imgMetaAll(), t = all.reduce((x, m) => x + m.size, 0), el = document.getElementById('imgCacheInfo');
  if (el) el.textContent = `${all.length} screenshots · ${(t / 1048576).toFixed(1)} MB on this device`;
}
