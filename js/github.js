'use strict';
/* GitHub sync (replaces cloud.js + remote.js).
   Your data lives in a PRIVATE repo in YOUR GitHub account (trade-journal-data):
     journals/<id>/data.json      journal + statements (screenshots are only "img:<hash>.<ext>" references)
     journals/<id>/img/<hash>.*   screenshots (content-addressed, never change)
     journals/<id>/meta.json      small file used by the restore list
   Login: GitHub OAuth. The Cloudflare Worker only swaps the one-time code for a token; all data goes browser <-> api.github.com.
   Local-first: the browser copy is always saved, GitHub is the second copy. Conflicts are detected with the sha of data.json. */
const GH_WORKER = 'https://rev.reevetra.workers.dev';
const GH_CLIENT_ID = 'Ov23lirlyIdwc8WQ4V0O';   // public Client ID of the OAuth App (not secret). If empty, the Worker (/health) supplies it
const GH_REPO = 'trade-journal-data';
const KG = 'mt-journal-github-v1', KGSTATE = 'mt-journal-gh-state';
const GH_EXT = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' };
const GH_MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' };
let gh = { token: '', login: '', repo: '', branch: 'main', auto: false, sha: '', last: 0, dirty: false };
try { Object.assign(gh, JSON.parse(localStorage.getItem(KG) || '{}')); } catch (e) { }
if (!gh.manualDefault) { gh.auto = false; gh.manualDefault = 1; try { localStorage.setItem(KG, JSON.stringify(gh)); } catch (e) { } }   // saving to GitHub is manual by default (one-time switch for existing installs)
let ghGen = 0;   // counts changes, so an edit made while a save is running is not marked as saved
let gstate = 'idle', gerr = '', gtimer = null, gbusy = false;
const ghOn = () => !!gh.token;
const saveGh = () => { try { localStorage.setItem(KG, JSON.stringify(gh)); } catch (e) { } };
const ghAgo = ts => { const s = Math.max(0, (Date.now() - ts) / 1000); return s < 45 ? 'just now' : s < 3600 ? Math.round(s / 60) + 'm ago' : s < 86400 ? Math.round(s / 3600) + 'h ago' : Math.round(s / 86400) + 'd ago'; };
const ghSleep = ms => new Promise(r => setTimeout(r, ms));
const ghMsg = e => e.name === 'AbortError' ? 'The request timed out' : (e.message === 'Failed to fetch' ? 'Cannot reach GitHub (check your connection)' : e.message);
const rp = p => `/repos/${gh.repo}${p}`;

/* ----- GitHub API helpers ----- */
async function ghApi(method, path, body, opt = {}) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), opt.timeout || 60000);
  try {
    const r = await fetch('https://api.github.com' + path, {
      method, signal: ctl.signal, body: body ? JSON.stringify(body) : undefined,
      headers: { Authorization: 'Bearer ' + gh.token, Accept: opt.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(opt.ifNoneMatch ? { 'If-None-Match': opt.ifNoneMatch } : {}) }
    });
    if (opt.raw && r.ok) return { status: r.status, ok: true, res: r };
    if (r.status === 304) return { status: 304, ok: false, json: null, etag: r.headers.get('ETag') || '' };   // "nothing changed" answer to a conditional request (fast, and not counted against the API limit)
    let j = null; try { j = await r.json(); } catch (e) { }
    return { status: r.status, ok: r.ok, json: j, etag: r.headers.get('ETag') || '' };
  } finally { clearTimeout(to); }
}
function ghFail(r) {
  if (r.status === 401) { gh.token = ''; saveGh(); throw Error('The GitHub session expired. Connect again'); }
  throw Error((r.json && r.json.message) || 'GitHub answered ' + r.status);
}
async function ghPool(items, n, fn) { const q = [...items]; await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) await fn(q.shift()); })); }
let ghRepoOkAt = 0;   // the repository was checked a moment ago: do not ask GitHub again for every step of one start-up
async function ghEnsureRepo() {
  if (gh.repo && Date.now() - ghRepoOkAt < 30000) return;
  if (gh.repo) { const r = await ghApi('GET', '/repos/' + gh.repo); if (r.ok) { gh.branch = r.json.default_branch || gh.branch; ghRepoOkAt = Date.now(); return; } if (r.status === 401) ghFail(r); gh.repo = ''; gh.sha = ''; }
  const full = gh.login + '/' + GH_REPO;
  let r = await ghApi('GET', '/repos/' + full);
  if (r.status === 404) {
    r = await ghApi('POST', '/user/repos', { name: GH_REPO, private: true, auto_init: true, description: 'Reevetra data (reevetra.github.io)' });
    if (!r.ok) ghFail(r);
  } else if (!r.ok) ghFail(r);
  if (!r.json.private) throw Error(`The repository ${full} exists but is public. Make it private (or delete it) and try again`);
  gh.repo = r.json.full_name; gh.branch = r.json.default_branch || 'main'; ghRepoOkAt = Date.now(); saveGh();
}
/* ---------- big journals: data.json may hold {"format":"gzip-base64","data":"..."} (read always, written above GH_GZ_AT characters) ---------- */
const GH_GZ_AT = 8 * 1024 * 1024;
async function ghGzWrap(text) {
  if (typeof CompressionStream === 'undefined') return text;
  try {
    const buf = new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return JSON.stringify({ format: 'gzip-base64', v: 1, data: btoa(bin) });
  } catch (e) { return text; }
}
async function ghGzRead(obj) {
  if (!obj || obj.format !== 'gzip-base64') return obj;
  if (typeof DecompressionStream === 'undefined') throw Error('This browser cannot open a compressed journal. Use an up-to-date Chrome, Edge, Firefox or Safari');
  const bin = atob(obj.data || ''), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return JSON.parse(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
async function ghHead() {
  for (let i = 0; i < 6; i++) {
    const r = await ghApi('GET', rp('/git/ref/heads/' + gh.branch));
    if (r.ok) return r.json.object.sha;
    if (r.status === 404 || r.status === 409) { await ghSleep(800); continue; }
    ghFail(r);
  }
  throw Error('The repository is not ready yet. Try again in a moment');
}
async function ghDir(path) {
  const r = await ghApi('GET', rp(`/contents/${path}?ref=${encodeURIComponent(gh.branch)}`));
  if (r.status === 404) return null;
  if (!r.ok) ghFail(r);
  const list = Array.isArray(r.json) ? r.json : []; list.tag = r.etag || '';   // list.tag: the folder's ETag, used to ask "did anything change?" cheaply next time
  return list;
}
/* Quick check: has the journal folder on GitHub changed since this device last matched it? One small request, answered 304 when nothing changed. */
async function ghQuickUnchanged() {
  if (!ghOn() || !gh.repo || !gh.sha || !gh.etag || gh.etagSha !== gh.sha || !meta.id) return false;
  try {
    const r = await ghApi('GET', rp(`/contents/journals/${meta.id}?ref=${encodeURIComponent(gh.branch)}`), null, { ifNoneMatch: gh.etag, timeout: 20000 });
    return r.status === 304;
  } catch (e) { return false; }
}
async function ghBlob(sha) { const r = await ghApi('GET', rp('/git/blobs/' + sha), null, { raw: true }); if (!r.ok) ghFail(r); return r.res; }
const ghB64 = blob => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1]); f.onerror = () => rej(f.error); f.readAsDataURL(blob); });
const ghDataUrl = blob => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result)); f.onerror = () => rej(f.error); f.readAsDataURL(blob); });
const ghHash = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf)).slice(0, 10)].map(b => b.toString(16).padStart(2, '0')).join('');
const ghSections = p => [...Object.values(p.journals || {}).flatMap(j => (j && j.sections) || []), ...(p.template || [])].filter(s => s && s.type === 'images' && Array.isArray(s.value));
const GH_REF = /^img:([\w-]+\.(?:webp|png|jpg))$/;

/* base64 screenshots -> files + "img:" references (works on a copy; local data is untouched) */
async function ghPack(payload) {
  const data = JSON.parse(JSON.stringify(payload)), files = new Map(), used = new Set(); let dropped = 0;
  for (const s of ghSections(data)) {
    const out = [];
    for (const v of s.value) {
      if (typeof v === 'string' && GH_REF.test(v)) { used.add(v.slice(4)); out.push(v); continue; }
      if (typeof v === 'string' && v.startsWith('data:image/')) {
        try {
          const b = await (await fetch(v)).blob(), ext = GH_EXT[b.type]; if (!ext) { dropped++; continue; }
          const name = `${await ghHash(await b.arrayBuffer())}.${ext}`; files.set(name, b); used.add(name); out.push('img:' + name);
        } catch (e) { dropped++; }
        continue;
      }
      dropped++;
    }
    s.value = out;
  }
  return { data, files, used, dropped };
}

/* Remove a whole journal folder from the repo (only when the person deletes the journal: an empty journal is kept, so another statement can be added later) */
async function ghDeleteJournal(id) {
  const base = 'journals/' + id, top = await ghDir(base);
  if (!top || !top.length) return false;
  const paths = [];
  for (const f of top) {
    if (f.type === 'dir') { for (const x of ((await ghDir(base + '/' + f.name)) || [])) paths.push(`${base}/${f.name}/${x.name}`); }
    else paths.push(`${base}/${f.name}`);
  }
  if (!paths.length) return false;
  const tree = paths.map(path => ({ path, mode: '100644', type: 'blob', sha: null }));
  for (let attempt = 0; attempt < 3; attempt++) {
    const head = await ghHead(), c = await ghApi('GET', rp('/git/commits/' + head)); if (!c.ok) ghFail(c);
    const t = await ghApi('POST', rp('/git/trees'), { base_tree: c.json.tree.sha, tree }); if (!t.ok) ghFail(t);
    const cm = await ghApi('POST', rp('/git/commits'), { message: `Delete journal ${id}`, tree: t.json.sha, parents: [head] }); if (!cm.ok) ghFail(cm);
    const u = await ghApi('PATCH', rp('/git/refs/heads/' + gh.branch), { sha: cm.json.sha });
    if (u.ok) return true; if (u.status !== 422) ghFail(u);
  }
  throw Error('The repository kept changing while saving. Try again');
}
/* ----- a journal deleted on GitHub (from another device) disappears here too ----- */
async function ghWipeLocal(o = {}) {   // o: { title, own, quiet } - used by "New journal" too

  const pics = new Set(Object.values(journals).flatMap(j => j.sections || []).filter(s => s.type === 'images' && Array.isArray(s.value)).flatMap(s => s.value).filter(v => typeof v === 'string' && v.startsWith('img:')).map(v => v.slice(4)));
  clearTimeout(gtimer);
  accounts = []; allTrades = []; journals = {}; selected = null; scope = 'all'; uploadOpen = false;
  meta = { title: o.title || 'My trade journal', id: 'j-' + uid(), created: Date.now(), titleAt: o.title ? Date.now() : 0, del: { accounts: {}, notes: {} } };
  if (o.own) meta.own = true;   // started on purpose: never merged into a journal that already exists on GitHub
  try { localStorage.setItem(KS4, JSON.stringify({ accounts, trades: allTrades })); localStorage.setItem(KJ, '{}'); localStorage.setItem(KSC, 'all'); } catch (e) { }
  saveMeta();
  if (ghOn()) { gh.sha = ''; gh.dirty = !!o.own; gh.last = Date.now(); saveGh(); gstate = 'ok'; }
  for (const n of pics) { try { await imgDrop(n); IMG_URL.delete(n); IMG_FAIL.delete(n); } catch (e) { } }
  $('backupBar')?.classList.add('hidden'); $('journalView')?.classList.add('hidden'); $('journalContent')?.classList.add('hidden'); $('journalEmpty')?.classList.remove('hidden');
  applyScope(); renderAll(); window.scrollTo({ top: 0 });
  if (o.quiet) return;
  notify('Journal deleted on another device');
  try { await ghSettle(); } catch (e) { }   // if GitHub still has a journal, continue with it instead of starting a second one
}
async function ghRemoteGone() {
  if (gh.dirty && (allTrades.length || Object.values(journals).some(j => j.touched))) {   // unsaved work: ask before throwing it away
    const c = await askChoice({ title: 'This journal was deleted on another device', text: 'It no longer exists on GitHub, and this device has changes that were never saved. Delete it here too, or keep it and upload it again?', actions: [{ label: 'Keep and upload again', value: 'keep', focus: true }, { label: 'Delete here too', value: 'ok', cls: 'danger' }] });
    if (c !== 'ok') { gh.sha = ''; saveGh(); renderSync(); return 'kept'; }
  }
  await ghWipeLocal(); return 'wiped';
}
/* Delete button of the restore dialog: the current journal goes through deleteJournal() (device + GitHub); another journal is only removed from GitHub */
async function ghDeleteFromRestore(id, j, more) {
  if (id === meta.id) { await deleteJournal(); return; }
  const c = await askChoice({ title: `Delete journal “${j ? j.title : id}”?`, text: 'This journal is erased from GitHub with its statements, notes and screenshots. This device is not touched. This cannot be undone.', actions: [{ label: 'Cancel', value: 'cancel', focus: true }, { label: 'Delete journal', value: 'ok', cls: 'danger' }] });
  if (c !== 'ok') { cloudRestoreUI(); return; }
  if (gbusy) { notify('Saving to GitHub is in progress. Try again in a moment'); return; }
  try { await ghEnsureRepo(); await ghDeleteJournal(id); notify('Journal deleted from GitHub'); } catch (e) { notify('Delete failed: ' + ghMsg(e)); return; }
  if (more) cloudRestoreUI();
}
/* One journal per account: a device that is connected never invents its own journal next to the one on GitHub.
   - GitHub has this device's journal -> nothing to do
   - GitHub has exactly one other journal -> this device joins it (its own data, if any, is merged into it)
   - GitHub has several -> the person picks one */
async function ghSettle(list0) {
  let list = list0; if (!list) { try { list = await ghListJournals(); } catch (e) { return; } }
  if (!list.length || list.some(j => j.id === meta.id)) return;
  if (meta.own && !gh.sha) return;   // a journal the person started on purpose
  if (gh.sha && (await ghRemoteGone()) === 'wiped') return;   // it was on GitHub before and is gone: deleted on another device
  if (list.some(j => j.id === meta.id)) return;
  const has = !!(allTrades.length || Object.values(journals).some(j => j.touched));
  if (list.length === 1) { await cloudPull({ silent: true, id: list[0].id, adopt: true, keepDirty: has }); return; }
  await ghFirstConnect(list);
}
/* ----- sign in ----- */
async function ghStartLogin() {
  if (!/^https?:$/.test(location.protocol)) { notify('GitHub sign-in needs the site to be opened from its https address, not from a file'); return; }
  let cid = GH_CLIENT_ID;
  if (!cid) { try { cid = (await (await fetch(GH_WORKER + '/health')).json()).client_id || ''; } catch (e) { } }
  if (!cid) { notify('The sign-in Worker is not reachable or not configured yet (see server-setup/SETUP.md)'); return; }
  const st = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  try { sessionStorage.setItem(KGSTATE, st); } catch (e) { notify('Your browser blocks session storage; sign-in cannot continue'); return; }
  location.href = 'https://github.com/login/oauth/authorize?' + new URLSearchParams({ client_id: cid, redirect_uri: location.origin + '/', scope: 'repo', state: st });
}
async function ghHandleCallback() {
  const q = new URLSearchParams(location.search), code = q.get('code'), st = q.get('state');
  if (!st || !(code || q.get('error'))) return false;
  const want = sessionStorage.getItem(KGSTATE); sessionStorage.removeItem(KGSTATE);
  history.replaceState(null, '', location.pathname + location.hash);
  if (q.get('error')) { notify('GitHub sign-in was cancelled'); return false; }
  if (!want || want !== st) { notify('Sign-in did not match this browser session. Try again'); return false; }
  try {
    const r = await fetch(GH_WORKER + '/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) throw Error(j.error || 'Sign-in failed');
    gh = { ...gh, token: j.access_token, repo: '', sha: '', last: 0 };
    const u = await ghApi('GET', '/user'); if (!u.ok) ghFail(u);
    gh.login = u.json.login; gh.dirty = !!(allTrades.length || Object.values(journals).some(j => j.touched)); saveGh(); gstate = 'idle';
    notify('Connected to GitHub as ' + gh.login); return true;
  } catch (e) { gh.token = ''; saveGh(); notify('GitHub sign-in failed: ' + ghMsg(e)); return false; }
}

/* ----- header pill + menu ----- */
function syncInfo() {
  if (!ghOn()) return (allTrades.length || Object.values(journals).some(j => j.touched))
    ? { cls: 'local', ic: 'check', txt: 'Saved locally', line: 'Not connected. Your data lives only in this browser.' }
    : { cls: 'local', ic: 'cloud', txt: 'Local only', line: 'Nothing to save yet. Upload a statement to start. Data stays in this browser unless you connect GitHub.' };
  if (gbusy) return { cls: 'busy', ic: 'refresh', txt: 'Syncing…', line: 'Talking to GitHub…' };
  if (gstate === 'error') return { cls: 'err', ic: 'cloud-off', txt: 'Sync failed', line: gerr || 'Could not reach GitHub.' };
  if (gh.dirty) return { cls: 'dirty', ic: 'cloud-up', txt: 'Not yet on GitHub', line: gh.auto ? 'Changes will be saved to GitHub in a few seconds.' : 'You have changes that are only on this device. Press Save or Ctrl+S to send them to GitHub.' };
  return { cls: 'ok', ic: 'cloud', txt: gh.last ? 'Synced ' + ghAgo(gh.last) : 'GitHub ready', line: gh.last ? `Everything is on GitHub · ${ghAgo(gh.last)}` : 'Connected. Nothing uploaded yet.' };
}
function renderSync() {
  const b = $('syncBtn'); if (!b) return; const i = syncInfo();
  b.className = 'btn sync ' + i.cls; b.title = i.line;
  b.innerHTML = `${icon(i.ic, 16)}<span class="lbl">${esc(i.txt)}</span><i class="i-chev">${icon('chevron-down', 14)}</i>`;
  const sv = $('saveBtn'); if (sv) { sv.classList.toggle('dirty', ghOn() && !!gh.dirty); sv.title = ghOn() ? (gh.dirty ? 'Save to GitHub (Ctrl+S) · unsaved changes' : 'Everything is on GitHub (Ctrl+S)') : 'Saved on this device (Ctrl+S)'; }
  if (!$('syncMenu').classList.contains('hidden')) renderSyncMenu();
}
function renderSyncMenu() {
  const i = syncInfo(), k = Object.values(journals).filter(j => j.touched).length, m = $('syncMenu');
  m.innerHTML = `<div class="sync-head"><div class="sync-row"><span class="sdot ok"></span><div><b>This device</b><small>${k || allTrades.length ? `Saved in your browser · ${k} journal entries · ${allTrades.length} positions` : 'Nothing saved yet'}</small></div></div>
<div class="sync-row"><span class="sdot ${i.cls}"></span><div><b>GitHub${ghOn() ? ' · ' + esc(gh.login) : ''}</b><small>${esc(i.line)}</small></div></div></div>
<button type="button" role="menuitem" data-sync="push">${icon('cloud-up', 18)}<span><b>${ghOn() ? 'Save to GitHub now' : 'Connect GitHub…'}</b><small>${ghOn() ? 'Journal, statements and screenshots' : 'Back up to a private repo in your account'}</small></span></button>
<button type="button" role="menuitem" data-sync="pull">${icon('cloud-down', 18)}<span><b>Restore from GitHub</b><small>Merge into, or replace, this device</small></span></button>
<button type="button" role="menuitem" data-sync="settings">${icon('settings', 18)}<span><b>GitHub account…</b><small>${ghOn() ? esc(gh.repo || gh.login + '/' + GH_REPO) : 'How your data is stored'}</small></span></button>
${ghOn() ? `<button type="button" role="menuitem" data-sync="clearimg">${icon('trash', 18)}<span><b>Clear image cache</b><small id="imgCacheInfo">Screenshots on this device</small></span></button>` : ''}
<label class="sync-auto"><input type="checkbox" id="autoCloud" ${gh.auto ? 'checked' : ''} ${ghOn() ? '' : 'disabled'}><span>Auto-save to GitHub after changes</span></label>`;
  imgCacheInfo();
}
$('syncBtn').onclick = e => { e.stopPropagation(); if (typeof menuOpen === 'function') menuOpen(false); const m = $('syncMenu'); renderSyncMenu(); const open = m.classList.toggle('hidden') === false; $('syncBtn').setAttribute('aria-expanded', open); };
$('syncMenu').addEventListener('click', e => {
  const b = e.target.closest('[data-sync]'); if (!b) return; $('syncMenu').classList.add('hidden');
  ({ push: () => cloudPush({}), pull: cloudRestoreUI, settings: openGhSettings, clearimg: imgClearCache })[b.dataset.sync]();
});
$('syncMenu').addEventListener('change', e => { if (e.target.id === 'autoCloud') { gh.auto = e.target.checked; saveGh(); if (gh.auto && gh.dirty) cloudDirty(); } });
document.addEventListener('click', e => { if (!e.target.closest('#syncDD')) $('syncMenu').classList.add('hidden'); });
setInterval(() => { if (ghOn() && gh.last && !gbusy) renderSync(); }, 60000);

/* ----- manual save: Save button and Ctrl+S ----- */
function doSave() {
  const has = allTrades.length || Object.values(journals).some(j => j.touched);
  if (!ghOn()) { if (!has) { notify('Nothing to save yet'); return; } notify('Saved on this device. Connect GitHub from the sync menu to keep an online copy'); return; }
  if (gbusy) { notify('Already saving…'); return; }
  if (!gh.dirty && gh.last) { notify('Everything is already on GitHub'); return; }
  cloudPush({});
}
$('saveBtn').onclick = doSave;
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); doSave(); } });

/* ----- sync engine ----- */
function cloudDirty() {
  if (!ghOn()) { renderSync(); return; }
  ghGen++; gh.dirty = true; saveGh(); renderSync();
  if (gh.auto) { clearTimeout(gtimer); gtimer = setTimeout(() => cloudPush({ silent: true }), 5000); }
}
async function cloudPush({ silent = false, force = false, _n = 0 } = {}) {
  if (!ghOn()) { openGhSettings(); return false; }
  if (gbusy) return false;
  gbusy = true; gerr = ''; clearTimeout(gtimer); renderSync();
  const gen = ghGen;
  try {
    await ghEnsureRepo();
    if (!gh.sha && !force && !meta.own) {   // never synced: if GitHub already has other journals, join one instead of creating a second
      const list = await ghListJournals();
      if (list.length && !list.some(j => j.id === meta.id)) {
        if (_n >= 3) throw Error('Could not choose the journal on GitHub. Try again');
        gbusy = false; renderSync(); await ghSettle(list);
        return await cloudPush({ silent, force, _n: _n + 1 });
      }
    }
    const base = 'journals/' + meta.id, dir = await ghDir(base);
    const remoteSha = ((dir || []).find(f => f.name === 'data.json') || {}).sha || '';
    if (!force && remoteSha && remoteSha !== gh.sha) {   // another device saved first: merge its changes into this device, then save again
      if (_n >= 3) throw Error('GitHub keeps changing while merging. Try again in a moment');
      gbusy = false; renderSync();
      if (!(await cloudPull({ silent: true, keepDirty: true }))) throw Error('Could not merge the changes found on GitHub');
      return await cloudPush({ silent, force, _n: _n + 1 });
    }
    const { data, files, used, dropped } = await ghPack(buildPayload());
    let lost = 0;
    let text = JSON.stringify(data); if (text.length > GH_GZ_AT) text = await ghGzWrap(text);   // big journals are stored gzip-compressed inside data.json
    if (text.length > 20 * 1024 * 1024) throw Error('The journal is larger than 20 MB. Remove some screenshots');
    const existing = new Map(((await ghDir(base + '/img')) || []).map(f => [f.name, f.sha]));
    const fresh = [...used].filter(n => !existing.has(n)), orphans = [...existing.keys()].filter(n => !used.has(n));
    const blobSha = async (content, encoding) => { const r = await ghApi('POST', rp('/git/blobs'), { content, encoding }); if (!r.ok) ghFail(r); return r.json.sha; };
    const dataSha = await blobSha(text, 'utf-8');
    if (dataSha !== remoteSha || fresh.length || orphans.length) {
      const imgSha = new Map(); await ghPool(fresh, 4, async n => { const b = files.get(n) || await imgBlob(n); if (b) imgSha.set(n, await blobSha(await ghB64(b), 'base64')); else lost++; }); imgSha.forEach((sha, n) => ghImgIndex.set(n, sha));
      const metaSha = await blobSha(JSON.stringify({ id: meta.id, title: meta.title, updated: Date.now(), positions: allTrades.length, entries: Object.keys(data.journals || {}).length }), 'utf-8');
      const entry = (path, sha) => ({ path, mode: '100644', type: 'blob', sha });
      const tree = [entry(base + '/data.json', dataSha), entry(base + '/meta.json', metaSha), ...fresh.filter(n => imgSha.has(n)).map(n => entry(`${base}/img/${n}`, imgSha.get(n))), ...orphans.map(n => entry(`${base}/img/${n}`, null))];
      let done = false;
      for (let attempt = 0; attempt < 3 && !done; attempt++) {
        const head = await ghHead(), c = await ghApi('GET', rp('/git/commits/' + head)); if (!c.ok) ghFail(c);
        const t = await ghApi('POST', rp('/git/trees'), { base_tree: c.json.tree.sha, tree }); if (!t.ok) ghFail(t);
        const cm = await ghApi('POST', rp('/git/commits'), { message: `Update ${meta.title || 'journal'} · ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`, tree: t.json.sha, parents: [head] }); if (!cm.ok) ghFail(cm);
        const u = await ghApi('PATCH', rp('/git/refs/heads/' + gh.branch), { sha: cm.json.sha });
        if (u.ok) done = true; else if (u.status !== 422) ghFail(u); else if (attempt < 2) await ghSleep(500 + Math.random() * 1000);   // another device moved the branch: wait a random moment so two devices do not collide again
      }
      if (!done) throw Error('The repository kept changing while saving. Try again');
    }
    gh.sha = dataSha; gh.last = Date.now(); gh.dirty = ghGen !== gen; saveGh(); gstate = 'ok';
    if (!silent) notify('Saved to GitHub' + (dropped ? ` · ${dropped} unreadable image(s) skipped` : '') + (lost ? ` · ${lost} screenshot(s) could not be uploaded (not on this device)` : ''));
    return true;
  } catch (e) { gstate = 'error'; gerr = ghMsg(e); if (!silent) notify('GitHub save failed: ' + gerr); return false; }
  finally { gbusy = false; renderSync(); if (gh.dirty && gh.auto && ghGen !== gen) { clearTimeout(gtimer); gtimer = setTimeout(() => cloudPush({ silent: true }), 3000); } }
}
async function cloudPull({ silent = false, replace = false, id = meta.id, keepDirty = false, mirror = false, adopt = false } = {}) {
  if (!ghOn()) { openGhSettings(); return false; }
  if (gbusy) return false; gbusy = true; renderSync(); tmark('cloud-pull-start');
  const keep = { a: accounts, t: allTrades, j: journals, m: { ...meta } };
  try {
    await ghEnsureRepo();
    const base = 'journals/' + id, dir = await ghDir(base), tag = dir ? dir.tag : '', f = (dir || []).find(x => x.name === 'data.json');
    if (!f) {
      if (id === meta.id && gh.sha && !replace) { gbusy = false; return await ghRemoteGone(); }   // it was on GitHub before and now it is gone: deleted on another device
      if (!silent) notify('Nothing saved on GitHub yet for this journal'); return false;
    }
    if (adopt) { meta.id = id; gh.sha = ''; }   // this device joins the GitHub journal: same id from now on
    if (!replace && id === meta.id && f.sha === gh.sha) { gstate = 'ok'; gh.last = Date.now(); gh.etag = tag; gh.etagSha = gh.sha; saveGh(); if (!silent) notify('Already up to date'); return true; }
    let mirrored = false; if (mirror && !replace && id === meta.id && !gh.dirty) { replace = true; mirrored = true; }   // nothing unsaved here: GitHub wins, this device just becomes a copy of it
    const [rawTxt, imgDir] = await Promise.all([ghBlob(f.sha).then(r => r.text()), ghDir(base + '/img')]);   // the journal file and the image list are fetched at the same time
    const data = await ghGzRead(JSON.parse(rawTxt));
    const imgs = new Map((imgDir || []).map(x => [x.name, x.sha]));
    for (const [n, sha] of imgs) ghImgIndex.set(n, sha); sanitizePayload(data);
    const wasDirty = gh.dirty;
    if (replace) { accounts = []; allTrades = []; journals = {}; selected = null; meta = { ...meta, id, title: 'My trade journal', titleAt: 0, del: { accounts: {}, notes: {} } }; }
    let msg; try { msg = ingestPayload(data, { sync: replace || id === meta.id }); } catch (e) { accounts = keep.a; allTrades = keep.t; journals = keep.j; meta = keep.m; applyScope(); throw e; }
    saveMeta(); gh.last = Date.now(); clearTimeout(gtimer); gstate = 'ok';
    if (id === meta.id) { gh.sha = f.sha; gh.etag = tag; gh.etagSha = f.sha; }
    gh.dirty = replace ? false : (wasDirty || keepDirty || id !== meta.id);
    saveGh();
    if (gh.dirty && gh.auto && !keepDirty) gtimer = setTimeout(() => cloudPush({ silent: true }), 3000);
    if (selected && !allTrades.some(t => t.id === selected)) { selected = null; $('journalContent')?.classList.add('hidden'); $('journalEmpty')?.classList.remove('hidden'); $('journalView')?.classList.add('hidden'); }
    uploadOpen = false; renderAll(); if (selected && typeof renderSections === 'function' && !$('journalView').classList.contains('hidden')) renderSections();
    if (mirrored) notify('Updated from GitHub (another device)');
    else if (!silent || replace) notify((replace ? 'Restored from GitHub · ' : 'GitHub changes merged · ') + msg);
    else if (!keepDirty) notify('Updated from GitHub (another device)');
    return true;
  } catch (e) { if (adopt && meta.id === id && keep.m.id !== id) { meta = keep.m; saveMeta(); } gstate = 'error'; gerr = ghMsg(e); if (!silent) notify('Restore failed: ' + gerr); return false; }
  finally { gbusy = false; renderSync(); tmark('cloud-pull-end'); }
}
async function ghListJournals() {
  const list = [];
  await ghEnsureRepo();
  const dirs = ((await ghDir('journals')) || []).filter(d => d.type === 'dir');
  await ghPool(dirs, 4, async d => {
    let m = {}; try { const r = await ghApi('GET', rp(`/contents/journals/${d.name}/meta.json?ref=${encodeURIComponent(gh.branch)}`), null, { raw: true }); if (r.ok) m = await r.res.json(); } catch (e) { }
    list.push({ id: d.name, title: m.title || 'Untitled', updated: m.updated || 0, positions: m.positions || 0, entries: m.entries || 0 });
  });
  return list.sort((a, b) => b.updated - a.updated);
}
/* First sign-in on a device that does not know the journal yet: show what is on GitHub and let the person pick it */
async function ghFirstConnect(list0) {
  let list = list0; if (!list) { try { list = await ghListJournals(); } catch (e) { return; } }
  if (!list.length || list.some(j => j.id === meta.id)) return;
  const has = !!(allTrades.length || Object.values(journals).some(j => j.touched));
  const pick = await new Promise(resolve => {
    const box = document.createElement('div'); box.className = 'dlg';
    box.innerHTML = `<div class="dlg-card form gh-first"><h3>${icon('cloud-down', 18)} Welcome back${gh.login ? ', ' + esc(gh.login) : ''}</h3>
<p class="muted">${has ? 'This device already has its own data. Pick the journal to continue with: Merge adds this device\'s data to it, Replace makes this device match GitHub.' : 'Your journal is on GitHub. Pick it to load all your statements, notes and screenshots on this device.'}</p>
<div class="gh-first-list">${list.map(j => `<div class="gh-first-item"><div class="gf-t"><b>${esc(j.title)}</b><small>${j.positions} positions · ${j.entries} journal entries${j.updated ? ' · saved ' + ghAgo(j.updated) : ''}</small></div><div class="gf-b">${has ? `<button type="button" class="btn" data-pick="merge:${esc(j.id)}">Merge</button><button type="button" class="btn danger" data-pick="replace:${esc(j.id)}">Replace</button>` : `<button type="button" class="btn primary" data-pick="replace:${esc(j.id)}">Load</button>`}</div></div>`).join('')}</div></div>`;
    document.body.appendChild(box);
    const done = v => { box.remove(); resolve(v); };
    box.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) done(b.dataset.pick); });
  });
  if (!pick) return;
  const [mode, id] = pick.split(':');
  if (mode === 'replace' && has) { const c = await askChoice({ title: 'Replace this device?', text: 'Everything on this device is replaced by the GitHub copy. Export a backup first if you are unsure.', actions: [{ label: 'Cancel', value: 'cancel' }, { label: 'Replace', value: 'ok', cls: 'danger' }] }); if (c !== 'ok') return; }
  await cloudPull({ replace: mode === 'replace', id, adopt: true, keepDirty: has });
}
async function cloudRestoreUI() {
  if (!ghOn()) { openGhSettings(); return; }
  let list = [];
  try { list = await ghListJournals(); } catch (e) { notify('Could not list journals on GitHub: ' + ghMsg(e)); return; }
  if (!list.length) { notify('Nothing on GitHub yet. Save first'); return; }
  const pr = askForm({ title: 'Restore from GitHub', text: 'Merge keeps what is on this device and adds the GitHub copy. Replace makes this device match GitHub exactly.', ok: 'Restore', fields: [
    { id: 'id', label: 'Journal', type: 'select', value: list.find(j => j.id === meta.id)?.id || list[0].id, wide: true, options: list.map(j => [j.id, `${j.title} · ${j.positions} positions${j.updated ? ' · ' + new Date(j.updated).toLocaleDateString() : ''}`]) },
    { id: 'mode', label: 'How', type: 'select', value: 'merge', wide: true, options: [['merge', 'Merge into this device'], ['replace', 'Replace this device']] }] });
  const dlg = [...document.querySelectorAll('.dlg')].pop(), sel = dlg && dlg.querySelector('select[name=id]'), acts = dlg && dlg.querySelector('.dlg-actions');
  if (acts && sel) {   // delete the journal picked in the list
    const del = document.createElement('button'); del.type = 'button'; del.className = 'btn danger'; del.innerHTML = `${icon('trash', 14)}<span>Delete journal</span>`; acts.prepend(del);
    del.onclick = () => { const id = sel.value, j = list.find(x => x.id === id); dlg.querySelector('[data-x]').click(); ghDeleteFromRestore(id, j, list.length > 1); };
  }
  const v = await pr;
  if (!v) return;
  if (v.mode === 'replace') { const c = await askChoice({ title: 'Replace this device?', text: 'Everything on this device is replaced by the GitHub copy. Export a backup first if you are unsure.', actions: [{ label: 'Cancel', value: 'cancel' }, { label: 'Replace', value: 'ok', cls: 'danger' }] }); if (c !== 'ok') return; }
  cloudPull({ replace: v.mode === 'replace', id: v.id });
}

/* ----- dialog: connect / account ----- */
function openGhSettings() {
  const box = document.createElement('div'), on = ghOn(); box.className = 'dlg';
  box.innerHTML = on
    ? `<form class="dlg-card form cloud-form"><h3>${icon('cloud', 18)} GitHub account</h3>
<p class="muted">Signed in as <b>${esc(gh.login)}</b>. Your journal is stored in the private repository <a href="https://github.com/${esc(gh.repo || gh.login + '/' + GH_REPO)}" target="_blank" rel="noopener noreferrer">${esc(gh.repo || gh.login + '/' + GH_REPO)}</a>.</p>
<label class="opt wide"><input type="checkbox" name="auto" ${gh.auto ? 'checked' : ''}><span>Auto-save to GitHub a few seconds after every change</span></label>
<p class="muted"><small>Disconnecting only forgets the sign-in on this browser. To fully revoke access, remove "Reevetra" at github.com/settings/applications. The repository and your data stay in your account.</small></p>
<div class="dlg-actions"><button type="button" class="btn danger" data-b="off">Disconnect</button><button type="button" class="btn" data-b="x">Close</button><button class="btn primary" type="submit">Save</button></div></form>`
    : `<form class="dlg-card form cloud-form"><h3>${icon('cloud', 18)} Back up to GitHub</h3>
<p class="muted">Sign in with GitHub and the journal is saved to a <b>private</b> repository named <code>${GH_REPO}</code> in your own account. You can open it from any device, and it never goes through anyone else's server: the browser talks to GitHub directly.</p>
<p class="muted"><small>GitHub only offers one permission level for private repositories ("repo"), so the token technically covers your repositories. This app only reads and writes <code>${GH_REPO}</code>. The token stays in this browser.</small></p>
<div class="dlg-actions"><button type="button" class="btn" data-b="x">Not now</button><button class="btn primary" type="submit">Continue with GitHub</button></div></form>`;
  document.body.appendChild(box);
  const f = box.querySelector('form'), close = () => { box.remove(); document.removeEventListener('keydown', key, true); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }; document.addEventListener('keydown', key, true);
  box.addEventListener('mousedown', e => { if (e.target === box) close(); });
  box.querySelector('[data-b=x]').onclick = close;
  box.querySelector('[data-b=off]')?.addEventListener('click', async () => {
    const c = await askChoice({ title: 'Disconnect GitHub?', text: 'Your data stays on this device and in your repository. This browser just stops syncing.', actions: [{ label: 'Cancel', value: 'cancel' }, { label: 'Disconnect', value: 'ok', cls: 'danger' }] });
    if (c !== 'ok') return; gh = { token: '', login: '', repo: '', branch: 'main', auto: false, manualDefault: 1, sha: '', last: 0, dirty: false }; saveGh(); gstate = 'idle'; clearTimeout(gtimer); renderSync(); close(); notify('GitHub disconnected');
  });
  f.onsubmit = e => {
    e.preventDefault();
    if (!on) { close(); ghStartLogin(); return; }
    gh.auto = !!new FormData(f).get('auto'); saveGh(); close(); renderSync(); if (gh.auto && gh.dirty) cloudDirty();
  };
}

/* ----- life cycle ----- */
async function cloudInit() {
  ['mt-journal-cloud-v1', 'mt-journal-remote-v1', 'mt-journal-remote-sent-v1'].forEach(k => { try { localStorage.removeItem(k); } catch (e) { } });   // leftovers of the Cloudflare version
  renderSync(); tmark('cloud-init-start');
  await ghHandleCallback(); renderSync();
  if (!ghOn()) return;
  if (!gh.sha) await ghSettle();   // not synced yet on this device: join the journal that is on GitHub
  if (await ghQuickUnchanged()) { gstate = 'ok'; gh.last = Date.now(); saveGh(); renderSync(); tmark('cloud-unchanged'); }   // nothing new on GitHub: one tiny request and we are done
  else await cloudPull({ silent: true, keepDirty: gh.dirty, mirror: true });   // GitHub changed: this device is made to match it (unsaved changes on this device are kept and merged instead)
  if (gh.auto && gh.dirty) cloudPush({ silent: true });
  tmark('cloud-init-end');
}
/* live sync between devices: look for changes made elsewhere, merge them, and save our own */
const ghTyping = () => { const e = document.activeElement; return !!(e && e !== document.body && (e.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) && !e.closest('#syncDD, .dlg')); };
async function ghPoll() {
  if (!ghOn() || gbusy || document.hidden || !gh.repo || ghTyping()) return;
  try {
    if (await ghQuickUnchanged()) { if (gh.auto && gh.dirty && !gtimer && !gbusy) cloudPush({ silent: true }); return; }
    const dir = await ghDir('journals/' + meta.id), f = (dir || []).find(x => x.name === 'data.json');
    if (f && f.sha === gh.sha && dir.tag && gh.etag !== dir.tag) { gh.etag = dir.tag; gh.etagSha = gh.sha; saveGh(); }   // remember this folder state so the next check can be the quick one
    if (!f && gh.sha) { if (ghTyping() || gbusy) return; await cloudPull({ silent: true, keepDirty: gh.dirty }); return; }   // journal gone from GitHub
    if (f && f.sha !== gh.sha) { if (ghTyping() || gbusy) return; await cloudPull({ silent: true, keepDirty: gh.dirty }); if (gh.auto && gh.dirty) await cloudPush({ silent: true }); }
    else if (gh.auto && gh.dirty && !gtimer && !gbusy) cloudPush({ silent: true });
  } catch (e) { }
}
setInterval(ghPoll, 20000);
window.addEventListener('online', () => { if (ghOn() && gh.auto && gh.dirty) cloudPush({ silent: true }); });
window.addEventListener('focus', ghPoll);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ghPoll(); });
document.addEventListener('focusout', () => setTimeout(ghPoll, 2500));
