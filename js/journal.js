'use strict';
function openJournal(id){selected=id;let t=trades.find(x=>x.id===id);if(!t)return;let j=journal(id);$('journalEmpty').classList.add('hidden');$('journalContent').classList.remove('hidden');$('jSymbol').textContent=t.symbol;$('jSide').textContent=t.side;$('jSide').className='badge '+t.side.toLowerCase();$('jPosition').textContent='#'+t.position;const ja=accOf(t);$('jAcct').innerHTML=ja&&accounts.length>1?acctChip(t):'';const rnet=rn(t);$('jProfit').textContent=money(rnet);$('jProfit').className='profit '+(rnet>=0?'positive':'negative');$('jResult').textContent=rnet>0?'WIN':'LOSS';$('jResult').className='badge '+(rnet>0?'win':'loss');window.sgJournal&&sgJournal(t);$('facts').innerHTML=[['Open time',t.open],['Close time',t.close],['Volume',t.volume.toFixed(2)],['Entry price',t.entry.toFixed(t.dp||5)],['Stop loss',t.sl||'—'],['Take profit',t.tp||'—'],['Exit price',t.exit.toFixed(t.dp||5)],['Commission',money(t.commission)],['Swap',money(t.swap)],['Gross P/L',money(t.gross)]].map(([a,b])=>`<div class="fact"><span class="metric-label">${a}</span><b>${esc(b)}</b></div>`).join('');renderSections();renderTable()}
function getSection(id){return journal(selected).sections.find(s=>s.id===id)}
let editorRange=null;
function rememberEditorRange(){const sel=window.getSelection();if(!sel||!sel.rangeCount)return;const node=sel.anchorNode;const ed=node&&(node.nodeType===1?node:node.parentElement)?.closest?.('.editor-body');if(ed){editorRange=sel.getRangeAt(0).cloneRange()}}
document.addEventListener('selectionchange',rememberEditorRange);
function restoreEditorRange(body){const r=editorRange;body.focus({preventScroll:true});const sel=window.getSelection();if(!sel||!r||!body.contains(r.commonAncestorContainer))return false;sel.removeAllRanges();sel.addRange(r);return true}
function autoDirLines(body){[...body.children].forEach(c=>{if(/^(DIV|P|H[1-6]|BLOCKQUOTE|UL|OL)$/.test(c.tagName)&&!c.hasAttribute('dir'))c.setAttribute('dir','auto')})}
function fireInput(body){rememberEditorRange();body.dispatchEvent(new Event('input',{bubbles:true}))}
const secHtml=s=>`<div class="section" data-section="${esc(s.id)}"><div class="section-head"><span class="section-title">${esc(s.title)}</span><div class="tools"><button class="mini" data-act="up" title="Move up" aria-label="Move up">${icon('arrow-up',14)}</button><button class="mini" data-act="down" title="Move down" aria-label="Move down">${icon('arrow-down',14)}</button><button class="mini" data-act="rename" title="Rename" aria-label="Rename">${icon('pencil',14)}</button><button class="mini" data-act="delete" title="Delete" aria-label="Delete">${icon('trash',14)}</button></div></div>${sectionBody(s)}</div>`;
const addBox=document.getElementById('addFieldBox');
/* Masonry: a CSS grid of 8px rows; every card spans as many rows as its height needs (re-measured when it grows). */
const MROW=8,MGAP=12;
const mroItem=new ResizeObserver(es=>es.forEach(e=>spanCard(e.target)));
function spanCard(n){n.style.gridRowEnd='span '+Math.max(1,Math.ceil((n.getBoundingClientRect().height+MGAP)/MROW))}
function renderSections(){const L=journal(selected).sections,el=$('sections');
mroItem.disconnect();el.classList.add('masonry');el.innerHTML=L.map(secHtml).join('');el.appendChild(addBox);
[...el.children].forEach(n=>mroItem.observe(n))}
function sectionBody(s){if(s.type==='text'){const d=s.dir||'auto',sel=v=>d===v?' selected':'';return `<div class="editor" data-editor="${esc(s.id)}">${editorToolbar(d)}<div class="editor-body" contenteditable="true" dir="${d}" data-note="${esc(s.id)}" data-placeholder="Write your analysis, observations and lessons..." data-placeholder-fa="تحلیل، مشاهدات و درس‌هایی که از این معامله گرفتید را اینجا بنویسید…">${cleanHtml(s.value)}</div><div class="editor-foot"><span class="tiny muted" data-wc></span></div></div>`}
if(s.type==='rating')return `<div class="row">${[1,2,3,4,5].map(n=>`<button class="star ${n<=s.value?'active':''}" data-rating="${n}" data-id="${esc(s.id)}" aria-label="${n} stars">${icon('star',22)}</button>`).join('')}<span class="sub">${s.value||0}/5</span></div>`;if(s.type==='chips')return `<div class="chips">${(s.presets||[]).map(p=>`<span class="tag-item"><button class="chip ${(s.value||[]).includes(p)?'active':''}" data-chip="${esc(p)}" data-id="${esc(s.id)}">${esc(p)}</button><button class="tag-delete" data-delete-tag="${esc(p)}" data-id="${esc(s.id)}" title="Remove tag" aria-label="Remove tag">${icon('x',12)}</button></span>`).join('')}<button class="chip" data-custom="${esc(s.id)}">${icon('plus',13)}Add tag</button></div>`;if(s.type==='images')return `<div class="photos" data-dropzone="1">${(s.value||[]).map((src,n)=>`<figure class="photo-wrap"><img class="thumb" src="${esc(imgSrc(src))}" data-ref="${esc(imgName(src))}" data-photo="${n}" data-id="${esc(s.id)}" alt="Trade screenshot ${n+1}"><span class="ph-n">${n+1}</span><div class="ph-ov"><button class="ph-b" data-view="${n}" data-id="${esc(s.id)}" title="View" aria-label="View">${icon('expand',14)}</button><button class="ph-b del" data-remove="${n}" data-id="${esc(s.id)}" title="Delete" aria-label="Delete">${icon('trash',14)}</button></div></figure>`).join('')}<label class="add-tile">${icon('plus',20)}<span>Add image</span><input hidden type="file" accept="image/*" multiple class="image-input" data-id="${esc(s.id)}"></label></div><div class="sub" style="margin-top:7px">Paste with Ctrl+V or drop images here · max 500 KB each (auto-compressed).</div>`;return fieldBody(s)}
function showJournalView(){ $('journalView').classList.remove('hidden'); requestAnimationFrame(()=> $('journalPanel').scrollIntoView({behavior:'smooth',block:'start'})); }
function showTradesView(){ renderStats(); $('journalView').classList.add('hidden'); requestAnimationFrame(()=> $('tradeHistoryPanel')?.scrollIntoView({behavior:'smooth',block:'start'})); }
$('tradeRows').addEventListener('click',e=>{let tr=e.target.closest('tr[data-id]');if(tr){openJournal(tr.dataset.id);showJournalView();}});
$('sections').addEventListener('input',e=>{if(e.target.matches('[data-note]')){let body=e.target,s=getSection(body.dataset.note);if(s){if(body.innerHTML==='<br>')body.innerHTML='';if((s.dir||'auto')==='auto')autoDirLines(body);s.value=body.innerHTML;save()}}});
$('sections').addEventListener('change',e=>{let editor=e.target.closest('[data-editor]');if(!editor)return;let body=editor.querySelector('[data-note]'),s=getSection(body.dataset.note);if(e.target.matches('[data-editor-dir]')){let v=e.target.value;if(s)s.dir=v;body.dir=v;if(v==='auto')autoDirLines(body);else body.querySelectorAll('[dir]').forEach(c=>c.removeAttribute('dir'));body.dispatchEvent(new Event('input',{bubbles:true}));return}if(e.target.matches('[data-editor-size]')){let v=e.target.value;e.target.value='';if(v)applyEditorStyle(body,'size',v);return}if(e.target.matches('[data-editor-color]'))applyEditorStyle(body,'color',e.target.value)});
$('sections').addEventListener('mousedown',e=>{if(!e.target.closest('.editor-toolbar'))return;rememberEditorRange();if(e.target.closest('button[data-format]'))e.preventDefault()});
$('sections').addEventListener('click',e=>{let format=e.target.closest('[data-format]');if(format){applyFormat(format);return}
const th=e.target.closest('img.thumb');if(th){openLight(th.dataset.id,+th.dataset.photo);return}let b=e.target.closest('button');if(!b)return;let sc=b.closest('[data-section]'),s=b.dataset.id?getSection(b.dataset.id):(sc?getSection(sc.dataset.section):null),arr=selected?journal(selected).sections:[];if(b.dataset.act&&s){let i=arr.indexOf(s);if(b.dataset.act==='delete'){deleteSection(s);return}if(b.dataset.act==='up'&&i>0)[arr[i-1],arr[i]]=[arr[i],arr[i-1]];if(b.dataset.act==='down'&&i<arr.length-1)[arr[i+1],arr[i]]=[arr[i],arr[i+1]];if(b.dataset.act==='rename'){let v=prompt('Rename section',s.title);if(v&&v.trim())s.title=v.trim()}renderSections();save();return}if(b.dataset.rating&&s){s.value=+b.dataset.rating;renderSections();save();return}if(b.dataset.chip&&s){s.value=s.value||[];s.value=s.value.includes(b.dataset.chip)?s.value.filter(x=>x!==b.dataset.chip):[...s.value,b.dataset.chip];renderSections();save();return}if(b.dataset.deleteTag&&s){tagDelete(s,b.dataset.deleteTag);return}if(b.dataset.custom&&s){let v=prompt('New tag');if(v&&v.trim()){v=v.trim();tagAdd(s,v);s.value=s.value||[];if(!s.value.includes(v))s.value.push(v);renderSections();save()}return}if(b.dataset.view!==undefined){openLight(b.dataset.id,+b.dataset.view);return}if(b.dataset.remove!==undefined&&s){removePhoto(s.id,+b.dataset.remove);return}if(b.dataset.photo!==undefined){let sec=getSection(b.dataset.id);$('lightImage').src=sec.value[+b.dataset.photo];$('lightbox').classList.remove('hidden')}});
$('sections').addEventListener('change',e=>{if(e.target.matches('.image-input'))addImages(e.target.files,e.target.dataset.id)});
$('sections').addEventListener('dragover',e=>{if(e.target.closest('[data-dropzone]')){e.preventDefault();e.target.closest('[data-dropzone]').classList.add('dragover')}});
$('sections').addEventListener('dragleave',e=>{let z=e.target.closest('[data-dropzone]');if(z)z.classList.remove('dragover')});
$('sections').addEventListener('drop',e=>{let z=e.target.closest('[data-dropzone]');if(z){e.preventDefault();z.classList.remove('dragover');let id=z.closest('[data-section]').dataset.section;addImages(e.dataTransfer.files,id)}});
$('closeJournal').onclick=()=>{selected=null;$('journalContent').classList.add('hidden');$('journalEmpty').classList.remove('hidden');showTradesView();renderTable()};
/* ---------- tag list shared by all positions ----------
   A tags section that exists in the template (same id in every journal) keeps ONE tag list:
   a new tag is added to the template and to every journal, a removed tag can be removed from all of them. */
const tagTpl=s=>template.find(x=>x.id===s.id&&x.type==='chips');
const tagSec=(j,id)=>(j.sections||[]).find(x=>x.id===id&&x.type==='chips');
function tagAdd(s,v){
  const put=x=>{x.presets=x.presets||[];x.customPresets=x.customPresets||[];if(x.presets.includes(v))return false;x.presets.push(v);x.customPresets.push(v);return true};
  put(s);const t=tagTpl(s);if(!t)return;
  put(t);saveTemplate();const now=Date.now();
  for(const k in journals){const o=tagSec(journals[k],s.id);if(o&&o!==s&&put(o))journals[k].updated=now}
}
async function tagDelete(s,tag){
  const t=tagTpl(s);let c='one';
  if(t){c=await askChoice({title:`Remove tag \u201c${tag}\u201d?`,text:'Remove it from this position only, or from every position: the tag list, all trades that used it and new journals.',actions:[{label:'Cancel',value:'cancel'},{label:'Only this position',value:'one'},{label:'All positions',value:'all',cls:'danger'}]});if(c!=='one'&&c!=='all')return}
  const strip=x=>{let had=false;['presets','customPresets','value'].forEach(f=>{if(Array.isArray(x[f])&&x[f].includes(tag)){had=true;x[f]=x[f].filter(y=>y!==tag)}});return had};
  strip(s);
  if(c==='all'){strip(t);saveTemplate();const now=Date.now();for(const k in journals){const o=tagSec(journals[k],s.id);if(o&&o!==s&&strip(o))journals[k].updated=now}}
  renderSections();save();notify(c==='all'?'Tag removed from all positions':'Tag removed');
}
/* one-time: tags created on single positions before the shared list existed are copied into the template, so new positions offer them too */
function tagSyncOnce(){
  const K='mt-journal-tagsync-v1';try{if(localStorage.getItem(K))return;localStorage.setItem(K,'1')}catch(e){return}
  let ch=false;
  template.filter(t=>t.type==='chips').forEach(t=>{t.presets=t.presets||[];t.customPresets=t.customPresets||[];
    for(const k in journals){const o=tagSec(journals[k],t.id);if(o)(o.customPresets||[]).forEach(v=>{if(!t.presets.includes(v)){t.presets.push(v);t.customPresets.push(v);ch=true}})}});
  if(ch)saveTemplate();
}
function step(d){let i=visible.findIndex(t=>t.id===selected);if(i<0)return;if(visible[i+d])openJournal(visible[i+d].id)}
$('prevTrade').onclick=()=>step(-1);$('nextTrade').onclick=()=>step(1);
$('journalPrev').onclick=()=>step(-1);$('journalNext').onclick=()=>step(1);
$('backToTrades').onclick=()=>{showTradesView();renderTable();};
$('sections').addEventListener('paste',e=>{if(!e.target.closest?.('.editor-body'))return;e.preventDefault();const cd=e.clipboardData;if([...(cd?.items||[])].some(x=>x.type.startsWith('image/')))return;document.execCommand('insertText',false,cd?.getData('text/plain')||'')});
document.addEventListener('paste',e=>{if(!selected)return;let f=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'))?.getAsFile();if(!f)return;let s=journal(selected).sections.find(x=>x.type==='images');if(!s){s={id:'screens-'+Date.now(),title:'Screenshots',type:'images',value:[]};journal(selected).sections.push(s)}addImages([f],s.id)});
$('clearJournal').onclick=()=>{if(confirm('Clear journal for this position?')){meta.del.notes[selected]=Date.now();saveMeta();delete journals[selected];journal(selected);renderSections();renderTable();save(false);cloudDirty()}};
