'use strict';
function setTheme(t){document.documentElement.dataset.theme=t;localStorage.setItem(THEME,t);const b=$('themeBtn'),l=t==='dark'?'Switch to the light theme':'Switch to the dark theme';b.innerHTML=icon(t==='dark'?'sun':'moon',18);b.title=l;b.setAttribute('aria-label',l)}
$('themeBtn').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
document.querySelector('.hd-lang').onclick=e=>{const l=e.target.closest('[data-lang]');if(l)setLang(l.dataset.lang)};
$('delJournalBtn').onclick=()=>deleteJournal();
$('newJournalBtn').onclick=()=>newJournal();
const menuOpen=o=>{$('mainMenu').classList.toggle('hidden',!o);$('menuBack').classList.toggle('hidden',!o);$('menuBtn').setAttribute('aria-expanded',o);document.body.classList.toggle('menu-open',o)};
$('menuBtn').onclick=e=>{e.stopPropagation();$('syncMenu').classList.add('hidden');menuOpen($('mainMenu').classList.contains('hidden'))};
$('mainMenu').onclick=e=>{const x=e.target.closest('[data-export]');if(x){menuOpen(false);({json:exportJournal,html:exportHtmlView,weekly:exportWeekly,csv:exportCsv})[x.dataset.export]();return}if(e.target.closest('button,a'))menuOpen(false)};
$('menuBack').onclick=()=>menuOpen(false);
document.addEventListener('click',e=>{if(!e.target.closest('#menuDD'))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)});
$('filterToggle').onclick=()=>$('filtersNav').classList.toggle('open');
$('startReview').onclick=()=>{document.querySelectorAll('.files').forEach(x=>x.innerHTML='');uploadOpen=false;renderAll();window.scrollTo({top:0,behavior:'smooth'})};
function renderAll(){applyScope();const cur=$('symbolFilter').value;$('symbolFilter').innerHTML='<option value="">Symbol · All</option>'+[...new Set(trades.map(t=>t.symbol))].map(s=>`<option>${esc(s)}</option>`).join('');$('symbolFilter').value=cur&&trades.some(t=>t.symbol===cur)?cur:'';renderIdentity();renderViewBar();if(!trades.length)['kpis','strip','sidecol','resultsPanel','insightsPanel','calendarPanel'].forEach(i=>$(i).innerHTML='');renderStats();renderResults();renderInsights();renderCalendar();renderStrategies();renderTable();renderLoaded();syncView();renderSync()}
const SEO_TITLE=document.title;
function updateTitles(){const has=allTrades.length>0;$('subTitle').textContent=has?'MetaTrader journal':'No statement loaded';document.title=has?`${meta.title} · Reevetra`:SEO_TITLE}
function syncView(){const has=allTrades.length>0,up=!has||uploadOpen;$('uploadView').classList.toggle('hidden',!up);['idSection','viewBar','filtersNav','kpis','strip','dashboardView'].forEach(i=>$(i).classList.toggle('hidden',up));if(up)$('journalView').classList.add('hidden');$('backDash').classList.toggle('hidden',!has);$('startReview').disabled=!has;$('mergeRow').classList.toggle('hidden',!has);const jn=allTrades.filter(t=>jdone(t.id)).length;$('upStatus').innerHTML=has?`${icon('check',16)}<span><b>${allTrades.length} positions</b> loaded${accounts.length>1?` in ${accounts.length} statements`:''}${jn?` · ${jn} with a journal`:''}</span>`:'<span class="muted">Upload a statement to continue</span>';updateTitles();const k=Object.values(journals).filter(j=>j.touched).length;$('jStored').textContent=k?`${k} journal entries saved on this device. Drop an export to merge more.`:'Exported journal file (.json) from this app'}
function chip(list,f){const el=document.createElement('div');el.className='file-chip';el.innerHTML=`<div class="fc-main"><b>${esc(f.name)}</b><span class="sub">${(f.size/1024).toFixed(1)} KB</span></div><span class="sub st">Reading…</span><button class="tag-delete fc-x" type="button" aria-label="Dismiss">${icon('x',12)}</button><div class="bar fc"><span></span></div>`;list.prepend(el);const bar=el.querySelector('.bar span'),st=el.querySelector('.st');requestAnimationFrame(()=>requestAnimationFrame(()=>bar.style.transform='scaleX(.85)'));const kill=()=>{el.classList.add('out');setTimeout(()=>el.remove(),300)};el.querySelector('.fc-x').onclick=kill;
return{done(m){bar.style.transform='scaleX(1)';el.classList.add('ok');st.textContent=m;setTimeout(kill,5000)},fail(m){bar.style.transform='scaleX(1)';el.classList.add('err');st.textContent=m}}}
async function handleFiles(files,list){for(const f of files){const c=chip(list,f);try{await new Promise(r=>setTimeout(r,450));const m=/\.json$/i.test(f.name)?await importJournalFile(f):await importStatement(f);c.done(m);notify(m)}catch(e){c.fail(e.message);notify(e.message==='Import cancelled'?e.message:'Import failed: '+e.message)}}}
[['dzStatement','fileInput','stFiles'],['dzJournal','jFileInput','jFiles']].forEach(([z,i,l])=>{const zn=$(z);zn.addEventListener('dragover',e=>{e.preventDefault();zn.classList.add('dragover')});zn.addEventListener('dragleave',()=>zn.classList.remove('dragover'));zn.addEventListener('drop',e=>{e.preventDefault();zn.classList.remove('dragover');handleFiles(e.dataTransfer.files,$(l))});$(i).onchange=e=>{handleFiles(e.target.files,$(l));e.target.value=''}});
['dragover','drop'].forEach(t=>window.addEventListener(t,e=>{if(!e.target.closest?.('.dropzone,[data-dropzone]'))e.preventDefault()}));
window.addEventListener('beforeunload',e=>{if(ghOn()&&gh.dirty&&(allTrades.length||Object.values(journals).some(j=>j.touched))){e.preventDefault();e.returnValue=''}});
$('importBtn').onclick=()=>{document.querySelectorAll('.files').forEach(x=>x.innerHTML='');uploadOpen=true;syncView();window.scrollTo({top:0,behavior:'smooth'})};$('backDash').onclick=()=>{uploadOpen=false;syncView()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('lightbox').classList.contains('hidden')){$('lightbox').classList.add('hidden');return}if(e.altKey&&e.key==='ArrowLeft'&&selected)step(-1);if(e.altKey&&e.key==='ArrowRight'&&selected)step(1);if(e.key==='Escape'&&selected&&!$('journalView').classList.contains('hidden')&&!e.target.closest?.('input,select,textarea,[contenteditable]')){showTradesView()}});
function checkBackup(){const KS='mt-journal-first-use',KZ='mt-journal-backup-snooze',has=Object.values(journals).some(j=>j.touched);if(!has)return;if(!localStorage.getItem(KS))localStorage.setItem(KS,String(Date.now()));const ref=+localStorage.getItem(KEXP)||+localStorage.getItem(KS),days=Math.floor((Date.now()-ref)/864e5);if(days<14||Date.now()<+(localStorage.getItem(KZ)||0))return;$('backupText').textContent=localStorage.getItem(KEXP)?`It has been ${days} days since your last backup.`:`You have not exported your journal yet (${days} days of notes).`;$('backupBar').classList.remove('hidden')}
$('backupNow').onclick=()=>exportJournal();$('backupLater').onclick=()=>{localStorage.setItem('mt-journal-backup-snooze',String(Date.now()+3*864e5));$('backupBar').classList.add('hidden')};
setTheme(localStorage.getItem(THEME)||'dark');hydrateIcons();
tmark('app-start');load();tagSyncOnce();renderAll();tmark('local-data-rendered');checkBackup();try{navigator.storage?.persist?.()}catch(e){}imgMigrate().catch(()=>{}).then(cloudInit);
/* Sticky sidebar: when taller than the viewport it follows the scroll direction (down -> its bottom shows, up -> its top shows). */
(function () {
  const s = $('sidecol'); if (!s) return;
  let top = 12, last = scrollY, queued = false;
  const apply = () => {
    queued = false;
    const min = Math.min(12, innerHeight - s.offsetHeight - 12), y = scrollY, d = y - last; last = y;
    top = min >= 12 ? 12 : Math.max(min, Math.min(12, top - d));
    s.style.setProperty('--stick-top', top + 'px');
  };
  const req = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  if (window.ResizeObserver) new ResizeObserver(req).observe(s); apply();
})();
/* Sticky header that eases into a compact bar once you scroll (desktop and phone). Its height and bottom margin are tweened
   together (their sum stays constant), so the page below never jumps while the header shrinks or grows. */
(function () {
  const el = document.querySelector('header.top'); if (!el) return;
  const DUR = 440; let compact = false, queued = false, timer = 0, base = 0, fullH = 0, lastW = innerWidth;
  const measure = on => {   // natural height of the header in the given state, measured on an invisible clone
    const c = el.cloneNode(true);
    c.className = 'top measure' + (on ? ' compact' : ''); c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;height:auto;width:' + el.offsetWidth + 'px;margin:0';
    el.parentNode.appendChild(c); const h = c.offsetHeight; c.remove(); return h;
  };
  const gap = () => {   // real space between the expanded header and the next visible block (margins of siblings collapse into each other)
    let n = el.nextElementSibling; while (n && (!n.getClientRects().length || !['static', 'relative', 'sticky'].includes(getComputedStyle(n).position))) n = n.nextElementSibling;
    const par = el.parentNode, pc = getComputedStyle(par), top = par.getBoundingClientRect().top + scrollY + (parseFloat(pc.borderTopWidth) || 0) + (parseFloat(pc.paddingTop) || 0) + (parseFloat(getComputedStyle(el).marginTop) || 0);
    return n ? Math.max(0, n.getBoundingClientRect().top + scrollY - top - fullH) : (parseFloat(getComputedStyle(el).marginBottom) || 0);
  };
  const set = on => {
    if (on === compact) return; compact = on; clearTimeout(timer);
    const from = el.getBoundingClientRect().height; fullH = measure(false); const to = on ? measure(true) : fullH;
    if (on && !el.style.marginBottom) base = gap();
    el.classList.add('anim');
    el.style.height = from + 'px'; el.style.marginBottom = (base + fullH - from) + 'px'; void el.offsetHeight;   // pin where it is now
    el.classList.toggle('compact', on);
    el.style.height = to + 'px'; el.style.marginBottom = (base + fullH - to) + 'px';                               // animate to the target
    timer = setTimeout(() => { el.style.height = ''; if (!on) el.style.marginBottom = ''; el.classList.remove('anim'); }, DUR);
  };
  const check = () => {
    queued = false;
    if (document.body.classList.contains('menu-open') || !$('syncMenu').classList.contains('hidden')) return;
    const y = scrollY; if (y > 70) set(true); else if (y < 24) set(false);
  };
  const req = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  const reset = () => {   // width changed (rotation, window resize): start again from the expanded state
    clearTimeout(timer); el.classList.remove('compact', 'anim'); el.style.height = ''; el.style.marginBottom = ''; compact = false;
    fullH = el.offsetHeight; base = gap(); req();
  };
  const lg = el.querySelector('.hd-lang'); let swapping = false;   // narrow compact bar shows one language button: tapping it switches to the other one
  if (lg) lg.addEventListener('click', e => {
    if (swapping || !el.classList.contains('compact') || innerWidth > 430) return;
    const other = lg.querySelector('button:not(.on)'); if (!other) return;
    e.stopPropagation(); e.preventDefault(); swapping = true; other.click(); swapping = false;
  }, true);
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; reset(); } });
  reset();
})();
