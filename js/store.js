'use strict';
let allTrades=[],accounts=[],scope='all',trades=[];const LEGACY=["19002249", "19539247", "19567052", "20247913", "21141755", "21341421", "21569291", "21575336", "21748921", "21929779", "21947290", "21964251", "22153706", "22418560", "22427179", "22617865", "22929670", "22939384", "23572441", "24536674", "25202193", "25369882", "25381707", "25786134", "25892621", "25905942", "26505097", "26889196", "26942557", "27369865", "27394778", "27451642"];
let journals={},selected=null,page=0,pageSize=10,sort={key:'open',dir:1},visible=[];
const KTPL='mt-journal-template-v1';
const DEFAULT_TEMPLATE=[{id:'review',title:'Trade analysis',type:'text',value:''},
{id:'setup',title:'Setup & context',type:'chips',value:[],presets:['Liquidity sweep','FVG','Reversal','Breakout','Trend continuation','Session high/low'],customPresets:[]},
{id:'mistakes',title:'Mistakes & execution',type:'chips',value:[],presets:['FOMO','Early entry','Late entry','Moved stop','No confirmation','Risk violation'],customPresets:[]},
{id:'rating',title:'Trade quality rating',type:'rating',value:0},
{id:'screens',title:'Screenshots',type:'images',value:[]}];
let template=JSON.parse(JSON.stringify(DEFAULT_TEMPLATE));
const defaults=()=>JSON.parse(JSON.stringify(template));
function saveTemplate(){try{localStorage.setItem(KTPL,JSON.stringify(template))}catch(e){}}
let initial=null,fileName='',uploadOpen=false;
const KT='mt-journal-trades-v3',KJ='mt-journal-data-v3',KS4='mt-journal-statements-v4',KSC='mt-journal-scope',KMETA='mt-journal-meta-v1';
/* ---------- journal meta (title, cloud id) ---------- */
let meta={title:'My trade journal',id:'',created:0,titleAt:0,del:{accounts:{},notes:{}}};
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
function saveMeta(){try{localStorage.setItem(KMETA,JSON.stringify(meta))}catch(e){}}
function slug(s){return String(s||'journal').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,40)||'journal'}
/* ---------- accounts / statements ----------
   account { key, label, broker, sources:[{number,name,broker,server,currency,leverage,kind,mode,initial,initialFrom,fileName,uploaded,results,period}], added }
   one source per MetaTrader account number; several sources only when the person chose to merge different accounts. */
const srcNums=a=>a.sources.map(s=>s.number).filter(Boolean);
const accBroker=a=>a.broker||(a.sources.find(s=>s.broker)||{}).broker||'';
const accNumber=a=>srcNums(a).join(' + ');
const accLabel=a=>a.label||[accBroker(a),accNumber(a)].filter(Boolean).join(' · ')||'Statement';
function accOf(t){return accounts.find(a=>a.key===t.acc)}
function activeAccount(){return scope==='all'?null:accounts.find(a=>a.key===scope)||null}
/* View state: account scope (scope) > strategy view (stratView) > P/L basis (plBasis).
   tradesAcct = account scope only, real values (goals, diary, strategy panel)
   tradesNet  = account scope + strategy view, real values (exports, journal)
   trades     = tradesNet shown in the chosen basis: with 'gross' every t.net holds the gross P/L and t._net keeps the real net. */
let tradesNet=[],tradesAcct=[],plBasis='net',stratView='all';
const KBASIS='mt-journal-basis',KSV='mt-journal-strategy-view';
try{plBasis=localStorage.getItem(KBASIS)==='gross'?'gross':'net';stratView=localStorage.getItem(KSV)||'all'}catch(e){}
const rn=t=>t._net!==undefined?t._net:t.net;
const asBasis=list=>plBasis==='gross'?list.map(t=>({...t,net:t.gross,_net:t.net})):list;
function applyScope(){
  if(scope!=='all'&&!accounts.some(a=>a.key===scope))scope='all';
  const list=scope==='all'?accounts:accounts.filter(a=>a.key===scope);
  tradesAcct=scope==='all'?allTrades:allTrades.filter(t=>t.acc===scope);
  if(stratView!=='all'&&typeof sgOk==='function'&&!sgOk(stratView))stratView='all';
  tradesNet=stratView==='all'||typeof stratOf!=='function'?tradesAcct:tradesAcct.filter(t=>{const s=stratOf(t);return stratView==='none'?!s:!!s&&s.id===stratView});
  trades=asBasis(tradesNet);
  const src=list.flatMap(a=>a.sources),ok=src.length&&src.every(s=>s.initial>0)&&stratView==='all'&&plBasis==='net';
  initial=ok?+src.reduce((x,s)=>x+s.initial,0).toFixed(2):null;
  fileName=list.length===1?(list[0].sources.map(s=>s.fileName).filter(Boolean).slice(-1)[0]||''):`${list.length} statements`;
}
function setScope(k){scope=k;try{localStorage.setItem(KSC,k)}catch(e){}if(selected&&!trades.some(t=>t.id===selected)){selected=null;$('journalContent')?.classList.add('hidden');$('journalEmpty')?.classList.remove('hidden');$('journalView')?.classList.add('hidden')}page=0;applyScope()}
/* ---------- journals ---------- */
function jdone(id){return !!(journals[id]&&journals[id].touched)}
function save(touch=true){try{if(touch&&selected&&journals[selected]){const j=journals[selected],t=allTrades.find(x=>x.id===selected);j.touched=1;j.updated=Date.now();if(t)j.meta={symbol:t.symbol,side:t.side,open:t.open}}const out={};for(const k in journals)if(journals[k].touched)out[k]=journals[k];localStorage.setItem(KJ,JSON.stringify(out));$('journalSave').textContent='● Saved';if(touch)cloudDirty();else renderSync()}catch(e){$('journalSave').textContent='● Storage full';notify('Browser storage is full. Export your journal or move it to the cloud.')}}
function saveTrades(){try{localStorage.setItem(KS4,JSON.stringify({accounts,trades:allTrades}))}catch(e){notify('Browser storage is full. Export your journal.')}cloudDirty()}
function load(){
  try{const tp=JSON.parse(localStorage.getItem(KTPL)||'null');if(Array.isArray(tp))template=tp}catch(e){}
  try{const m=JSON.parse(localStorage.getItem(KMETA)||'null');if(m&&typeof m==='object')meta={...meta,...m}}catch(e){}
  meta.del={accounts:{},notes:{},...(meta.del||{})};
  if(!meta.id){meta.id='j-'+uid();meta.created=Date.now();saveMeta()}
  try{const cur=localStorage.getItem(KJ);journals=JSON.parse(cur||'{}')||{};if(!cur){const d=JSON.parse(localStorage.getItem(STORE)||'{}'),o=d.journals||{};for(const k in o){const tk=LEGACY[+k-1];if(tk&&o[k]&&hasContent(o[k])){journals[tk]=o[k];o[k].touched=1}}}}catch(e){journals={}}
  try{const d=JSON.parse(localStorage.getItem(KS4)||'null');if(d&&Array.isArray(d.trades)){allTrades=d.trades;accounts=d.accounts||[]}
    else{const o=JSON.parse(localStorage.getItem(KT)||'null');if(o&&o.trades&&o.trades.length){/* migrate v3: one statement without account info */
      const a={key:'a-'+uid(),label:'',broker:'',sources:[{number:'',name:'',broker:'',server:'',currency:'',leverage:'',kind:'',mode:'',initial:o.initial>0?o.initial:null,initialFrom:o.trades[0]?.open||'',fileName:o.fileName||'',uploaded:Date.now(),results:[],period:''}],added:Date.now()};
      allTrades=o.trades.map(t=>({...t,acc:a.key,src:''}));accounts=[a];saveTrades()}}}catch(e){}
  accounts.forEach(a=>{if(!Array.isArray(a.sources))a.sources=[]});
  allTrades.forEach(t=>{if(!accounts.some(a=>a.key===t.acc)&&accounts[0])t.acc=accounts[0].key});
  try{scope=localStorage.getItem(KSC)||'all'}catch(e){}
  applyScope()}
function journal(id){if(!journals[id])journals[id]={sections:defaults()};return journals[id]}
