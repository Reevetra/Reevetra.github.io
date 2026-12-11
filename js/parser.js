'use strict';
async function readText(f){const b=new Uint8Array(await f.arrayBuffer());let e='utf-8';if(b[0]===255&&b[1]===254)e='utf-16le';else if(b[0]===254&&b[1]===255)e='utf-16be';else if(b.length>3&&b[1]===0&&b[3]===0)e='utf-16le';return new TextDecoder(e).decode(b)}
const NUM=s=>{const v=parseFloat(String(s??'').replace(/[\s\u00a0,]/g,''));return isFinite(v)?v:0};
function normDate(s){const m=/^(\d{4})[.\-\/](\d\d)[.\-\/](\d\d)[ T](\d\d:\d\d(:\d\d)?)/.exec(String(s||'').trim());return m?`${m[1]}.${m[2]}.${m[3]} ${m[4]}`:''}
function rowsFromHtml(t){return [...new DOMParser().parseFromString(t,'text/html').querySelectorAll('tr')].map(tr=>[...tr.children].filter(c=>/^(TD|TH)$/.test(c.tagName)&&!c.classList.contains('hidden')&&!c.hidden).map(c=>c.textContent.replace(/\s+/g,' ').trim()))}
function rowsFromCsv(t){const d=(t.match(/;/g)||[]).length>(t.match(/,/g)||[]).length?';':t.includes('\t')?'\t':',';return t.split(/\r?\n/).map(l=>l.split(d).map(c=>c.replace(/^"|"$/g,'').trim()))}

function parseDoc(t,isCsv){
  if(isCsv)return{rows:rowsFromCsv(t),broker:''};
  const d=new DOMParser().parseFromString(t,'text/html');
  const rows=[...d.querySelectorAll('tr')].map(tr=>[...tr.children].filter(c=>/^(TD|TH)$/.test(c.tagName)&&!c.classList.contains('hidden')&&!c.hidden).map(c=>c.textContent.replace(/\s+/g,' ').trim()));
  const b=[...d.querySelectorAll('body b,body strong')].slice(0,8).map(x=>x.textContent.replace(/\s+/g,' ').trim()).find(x=>x.length>2&&x.length<80&&!x.includes(':')&&!/statement|report|history|^\d/i.test(x));
  return{rows,broker:b||''};
}
/* label/value pairs: "Label:" + next cell, or "Label: value" inside one cell (MT4 header) */
const PAIR_RE=/^([A-Za-z][A-Za-z \/().%$,'&-]{1,60}?):\s*(.*)$/;
function pairsOf(c,strict){const out=[];for(let i=0;i<c.length;i++){const x=(c[i]||'').trim();if(!x)continue;
  if(x.endsWith(':')){const lab=x.slice(0,-1).trim();let j=i+1;while(j<c.length&&!(c[j]||'').trim())j++;const v=(c[j]||'').trim();if(lab&&lab.length<64&&v&&!v.endsWith(':')){out.push([lab,v]);i=j}}
  else if(!strict){const m=PAIR_RE.exec(x);if(m&&m[2])out.push([m[1].trim(),m[2].trim()])}}return out}
function extractMeta(rows,h,docBroker){
  const H={},res=[],seen=new Set();
  rows.forEach((c,i)=>{if(i<h)pairsOf(c,false).forEach(([k,v])=>{const key=k.toLowerCase();if(!(key in H))H[key]=v});
    else if(i>h)pairsOf(c,true).forEach(([k,v])=>{const id=k+'|'+v;if(!seen.has(id)){seen.add(id);res.push([k,v])}})});
  const info={number:'',name:H.name||'',broker:H.company||H.broker||docBroker||'',server:H.server||'',currency:H.currency||'',leverage:H.leverage||'',kind:'',mode:''};
  const acc=H.account||'',m=/^(\d{3,})\s*(?:\(([^)]*)\))?/.exec(acc);
  if(m){info.number=m[1];if(m[2])m[2].split(',').map(x=>x.trim()).filter(Boolean).forEach(p=>{const l=p.toLowerCase();if(/^[A-Z]{3}$/.test(p))info.currency=info.currency||p;else if(/^(real|demo|contest)$/.test(l))info.kind=l;else if(/^(hedge|netting|exchange)$/.test(l))info.mode=l;else info.server=info.server||p})}
  else info.number=(acc.match(/\d{3,}/)||[''])[0];
  const m4=/^1\s*:\s*\d+$/.test(info.leverage)?info.leverage:info.leverage;info.leverage=m4;
  return{info,results:res,stmtDate:H.date||''}}

function extract(rows,docBroker=''){const nm=s=>s.toLowerCase().replace(/[^a-z\/]/g,'');let h=-1;for(let i=0;i<rows.length;i++){const n=rows[i].map(nm);if((n.includes('symbol')||n.includes('item'))&&(n.includes('position')||n.includes('ticket'))&&n.includes('type')&&(n.includes('volume')||n.includes('size')||n.includes('lots'))){h=i;break}}
if(h<0)throw Error('No positions table found (MT5 "Positions" or MT4 closed trades)');
const col={};let tm=0,pr=0;rows[h].map(nm).forEach((n,i)=>{if(n==='time')col[tm++?'ct':'ot']=i;else if(n==='opentime')col.ot=i;else if(n==='closetime')col.ct=i;else if(n==='price')col[pr++?'xp':'ep']=i;else if(n==='openprice')col.ep=i;else if(n==='closeprice')col.xp=i;else if(n==='position'||n==='ticket')col.id=i;else if(n==='symbol'||n==='item')col.sy=i;else if(n==='type')col.ty=i;else if(n==='volume'||n==='size'||n==='lots')col.vo=i;else if(n==='s/l'||n==='sl')col.sl=i;else if(n==='t/p'||n==='tp')col.tp=i;else if(n==='commission')col.cm=i;else if(n==='swap')col.sw=i;else if(n==='profit')col.pf=i;else if(n==='taxes'||n==='fee')col.tx=i});
if(['ot','id','sy','ty','vo','ep','ct','xp','pf'].some(k=>col[k]===undefined))throw Error('Unrecognized columns in the positions table');
const get=(c,k)=>col[k]===undefined?'':c[col[k]]||'',seen=new Set(),out=[];
for(let i=h+1;i<rows.length;i++){const c=rows[i];if(c.length===1)break;if(c.length<3)continue;const ty=get(c,'ty').toLowerCase(),od=normDate(get(c,'ot'));if((ty!=='buy'&&ty!=='sell')||!od)continue;const id=String(get(c,'id')).trim();if(!id||seen.has(id))continue;seen.add(id);const g=NUM(get(c,'pf')),cm=NUM(get(c,'cm'))+NUM(get(c,'tx')),sw=NUM(get(c,'sw')),sy=get(c,'sy'),f=k=>NUM(get(c,k))>0?get(c,k):'';
out.push({id,position:id,open:od,symbol:sy===sy.toLowerCase()?sy.toUpperCase():sy,side:ty.toUpperCase(),volume:NUM(get(c,'vo')),entry:NUM(get(c,'ep')),dp:(get(c,'ep').split('.')[1]||'').length||5,sl:f('sl'),tp:f('tp'),close:normDate(get(c,'ct'))||get(c,'ct'),exit:NUM(get(c,'xp')),commission:cm,swap:sw,gross:g,net:+(cm+sw+g).toFixed(2)})}
if(!out.length)throw Error('No closed positions found in this file');out.sort((a,b)=>a.open<b.open?-1:1);
let ini=null;for(const c of rows){if(c.some(x=>x.toLowerCase()==='balance')){const v=NUM(c[c.length-1]);if(v>0){ini=v;break}}}return{trades:out,initial:ini,...extractMeta(rows,h,docBroker)}}
const SAME_KEYS=['symbol','side','volume','open','entry'];
const sameTrade=(a,b)=>SAME_KEYS.every(k=>String(a[k])===String(b[k]));
const lastClose=a=>a.reduce((m,t)=>(t.close||'')>m?(t.close||''):m,'');
function conflictsWith(key,list){const by=new Map(allTrades.filter(t=>t.acc===key).map(t=>[t.position,t]));return list.some(t=>{const o=by.get(t.position);return o&&!sameTrade(o,t)})}
function overlapWith(key,list){const s=new Set(allTrades.filter(t=>t.acc===key).map(t=>t.position));return list.filter(t=>s.has(t.position)).length}
function checkJournalMatch(list,jm){const by=new Map(list.map(t=>[t.id,t]));for(const k in jm){const j=jm[k],t=by.get(k);if(!t||!j||!j.meta||!j.touched)continue;if(j.meta.symbol!==t.symbol||j.meta.side!==t.side||j.meta.open!==t.open)throw Error(`The files don't match: the journal for ticket ${k} was written for ${j.meta.symbol} ${j.meta.side} (${j.meta.open}) but the statement has ${t.symbol} ${t.side} (${t.open})`)}}
const INFO_KEYS=['number','name','broker','server','currency','leverage','kind','mode'];
const describeInfo=i=>i.number?`account ${i.number}${i.broker?` (${i.broker})`:''}`:(i.broker?`an account at ${i.broker}`:'an unidentified account');
/* which loaded statement does this one belong to? */
function findAccountFor(info,list){
  if(info.number){const a=accounts.find(x=>srcNums(x).includes(info.number));if(a)return{acc:a,why:'number',conflict:conflictsWith(a.key,list)}}
  for(const a of accounts){if((!srcNums(a).length||!info.number)&&overlapWith(a.key,list)&&!conflictsWith(a.key,list))return{acc:a,why:'tickets',conflict:false}}
  return null}
function addToAccount(a,r,{replace=false,forceSource=false}={}){
  const info=r.info,from=r.trades[0].open,to=lastClose(r.trades);let s=null;
  if(info.number)s=a.sources.find(x=>x.number===info.number)||(forceSource?null:a.sources.find(x=>!x.number))||null;
  else s=a.sources.length===1?a.sources[0]:(a.sources.find(x=>!x.number)||null);
  if(!s){s={number:'',name:'',broker:'',server:'',currency:'',leverage:'',kind:'',mode:'',initial:null,initialFrom:'',fileName:'',uploaded:0,results:[],period:''};a.sources.push(s)}
  INFO_KEYS.forEach(k=>{if(info[k])s[k]=info[k]});
  if(replace){const drop=new Set(allTrades.filter(t=>t.acc===a.key&&(a.sources.length===1||t.src===s.number)).map(t=>t.id));allTrades=allTrades.filter(t=>!drop.has(t.id))}
  const mine=new Map(allTrades.filter(t=>t.acc===a.key).map(t=>[t.position,t])),used=new Set(allTrades.map(t=>t.id));let added=0,shared=0;
  for(const t of r.trades){const o=mine.get(t.position);
    if(o&&sameTrade(o,t)){shared++;Object.assign(o,t,{id:o.id,acc:a.key,src:o.src||s.number});continue}
    const jm=journals[t.position],clash=jm&&jm.touched&&jm.meta&&(jm.meta.symbol!==t.symbol||jm.meta.side!==t.side||jm.meta.open!==t.open);
    let id=t.position;if(o||used.has(id)||clash)id=`${s.number||a.key}:${t.position}`;
    allTrades.push({...t,id,acc:a.key,src:s.number});used.add(id);added++}
  allTrades.sort((x,y)=>x.open<y.open?-1:1);
  if(r.initial>0&&(replace||!(s.initial>0)||from<=(s.initialFrom||'9999'))){s.initial=r.initial;s.initialFrom=from}
  s.fileName=r.fileName;s.uploaded=Date.now();s.period=`${from.slice(0,10)} – ${to.slice(0,10)}`;
  if(r.results.length&&(replace||!s.resultsTo||to>=s.resultsTo)){s.results=r.results;s.resultsTo=to;s.stmtDate=r.stmtDate}
  return{added,shared,newer:to>(s.resultsTo||'')}}
async function importStatement(f){
  const txt=await readText(f),doc=parseDoc(txt,/\.csv$/i.test(f.name)),r=extract(doc.rows,doc.broker);r.fileName=f.name;
  const mergeOn=$('mergeOpt').checked,m=findAccountFor(r.info,r.trades);let a=null,forced=false,why='';
  if(m&&!m.conflict){a=m.acc;why=m.why}
  else if(accounts.length){
    const tgt=activeAccount()||(m&&m.acc)||accounts[accounts.length-1],clash=m&&m.conflict;
    const c=await askChoice({title:clash?'Same account number, different positions':'Different account detected',
      text:clash?`Account ${r.info.number} is already loaded, but its tickets describe different trades in this file (another broker server?). Keep this file as a separate statement?`
        :`This statement is for ${describeInfo(r.info)} with ${r.trades.length} positions, but it does not match the loaded statement “${accLabel(tgt)}”. Merge the positions into that statement, or keep it as a separate statement?`,
      actions:[{label:'Cancel',value:'cancel'},...(clash?[]:[{label:`Merge into “${accLabel(tgt).slice(0,28)}”`,value:'merge'}]),{label:'Keep as separate statement',value:'separate',cls:'primary'}]});
    if(c==='cancel')throw Error('Import cancelled');
    if(c==='merge'){a=tgt;forced=true}}
  const created=!a;
  if(!a){a={key:'a-'+uid(),label:'',broker:'',sources:[],added:Date.now()};accounts.push(a)}
  const res=addToAccount(a,r,{replace:!created&&!forced&&!mergeOn,forceSource:forced});
  setScope(a.key);selected=null;saveTrades();
  const hit=a?allTrades.filter(x=>x.acc===a.key&&jdone(x.id)).length:0;
  $('journalContent').classList.add('hidden');$('journalEmpty').classList.remove('hidden');page=0;uploadOpen=true;renderAll();
  return `${r.trades.length} positions read · `+(created?'added as a new statement':forced?`merged into “${accLabel(a)}”`:(!mergeOn?'statement replaced':`${res.added} new${res.shared?` · ${res.shared} already known`:''}`)+(why==='tickets'&&r.info.number?' · account number added':''))+(hit?` · ${hit} journal entries matched`:'');
}
/* ---------- journal / cloud payload ---------- */
function normJournals(d){const src=d.journals||{},inc={};for(const k in src){const j=src[k];if(!j||!Array.isArray(j.sections))continue;const tk=d.version?k:((d.trades||[]).find(t=>String(t.id)===k)?.position||LEGACY[+k-1]);if(!tk||(!d.version&&!hasContent(j)))continue;inc[tk]={...j,touched:1}}return inc}
/* ---- deletions travel with the data, so removing something on one device removes it everywhere ---- */
const accStamp=a=>Math.max(a.added||0,...(a.sources||[]).map(s=>s.uploaded||0));
function tombFor(a){const nums=(a.sources||[]).map(s=>s.number).filter(Boolean);let best=null;for(const k in meta.del.accounts){const t=meta.del.accounts[k];if((k===a.key||(t.nums||[]).some(n=>nums.includes(n)))&&accStamp(a)<=t.ts&&(!best||t.ts>best.ts))best=t}return best}
function mergeTombs(rd){
  if(!rd||typeof rd!=='object')return;const m=meta.del;
  for(const k in rd.accounts||{}){const r=rd.accounts[k];if(!r||!(r.ts>0))continue;const l=m.accounts[k];if(!l||r.ts>l.ts)m.accounts[k]={ts:+r.ts,nums:(r.nums||[]).map(String).slice(0,20)}}
  for(const k in rd.notes||{}){const ts=+rd.notes[k];if(ts>0&&ts>(m.notes[k]||0))m.notes[k]=ts}
  const prune=o=>{const ks=Object.keys(o);if(ks.length>300){ks.sort((a,b)=>(o[b].ts||o[b])-(o[a].ts||o[a])).slice(300).forEach(k=>delete o[k])}};prune(m.accounts);prune(m.notes);saveMeta()}
function ingestPayload(d,opt={}){
  const sync=!!opt.sync;mergeTombs(d.deleted);
  const inc=normJournals(d);let stA=[],stT=[];
  if(Array.isArray(d.accounts)&&Array.isArray(d.trades)){stA=d.accounts;stT=d.trades}
  else if(d.statement&&Array.isArray(d.statement.trades)&&d.statement.trades.length){const k='a-'+uid();
    stA=[{key:k,label:'',broker:'',sources:[{number:'',name:'',broker:'',server:'',currency:'',leverage:'',kind:'',mode:'',initial:d.statement.initial>0?d.statement.initial:null,initialFrom:d.statement.trades[0]?.open||'',fileName:d.statement.fileName||'Imported journal',uploaded:Date.now(),results:[],period:''}],added:Date.now()}];
    stT=d.statement.trades.map(t=>({...t,acc:k,src:''}))}
  if(!sync&&!Object.keys(inc).length&&!stT.length)throw Error('No journal entries or statement found in this file');
  if(sync){const deadIn=new Set(stA.filter(A=>tombFor(A)).map(A=>A.key));stA=stA.filter(A=>!deadIn.has(A.key));stT=stT.filter(t=>!deadIn.has(t.acc))}
  else stA.forEach(A=>{for(const k in meta.del.accounts){const t=meta.del.accounts[k];if((k===A.key||(t.nums||[]).some(n=>srcNums(A).includes(n)))&&t.ts>=accStamp(A))delete meta.del.accounts[k]}});
  const snap={a:structuredClone(accounts),t:structuredClone(allTrades),j:structuredClone(journals)};let added=0,n=0;
  try{
    if(sync){
      const dead=accounts.filter(a=>tombFor(a)).map(a=>a.key);
      if(dead.length){accounts=accounts.filter(a=>!dead.includes(a.key));allTrades=allTrades.filter(t=>!dead.includes(t.acc))}
      for(const tk in meta.del.notes){const ts=meta.del.notes[tk];if(journals[tk]&&journals[tk].touched&&(journals[tk].updated||0)<ts)delete journals[tk];if(inc[tk]&&(inc[tk].updated||0)<=ts)delete inc[tk]}
    }
    const km={};
    for(const A of stA){const ts=stT.filter(t=>t.acc===A.key);
      let g=accounts.find(x=>x.key===A.key)||accounts.find(x=>srcNums(A).some(num=>srcNums(x).includes(num)))||accounts.find(x=>!srcNums(A).length&&!srcNums(x).length&&overlapWith(x.key,ts)&&!conflictsWith(x.key,ts));
      if(!g){g={key:accounts.some(x=>x.key===A.key)?'a-'+uid():A.key,label:A.label||'',broker:A.broker||'',sources:[],added:A.added||Date.now()};accounts.push(g)}
      km[A.key]=g.key;const newer=sync&&(A.updated||0)>(g.updated||0);
      if(newer){g.label=A.label||'';g.broker=A.broker||'';g.updated=A.updated}else{if(!g.label&&A.label)g.label=A.label;if(!g.broker&&A.broker)g.broker=A.broker}
      for(const s of A.sources||[]){const e=g.sources.find(x=>x.number?x.number===s.number:!s.number);
        if(!e)g.sources.push({...s});
        else{if((s.resultsTo||'')>(e.resultsTo||'')){e.results=s.results||[];e.resultsTo=s.resultsTo;e.stmtDate=s.stmtDate}
          if(s.initial>0&&(!(e.initial>0)||(s.initialFrom||'9999')<(e.initialFrom||'9999'))){e.initial=s.initial;e.initialFrom=s.initialFrom}
          INFO_KEYS.forEach(k=>{if(newer?(k in s):(!e[k]&&s[k]))e[k]=s[k]||''});e.fileName=e.fileName||s.fileName}}}
    const by=new Map(allTrades.map(t=>[t.id,t]));
    for(const t of stT){const tk=km[t.acc]||accounts[0]?.key,o=by.get(t.id);
      if(o){if(!sameTrade(o,t))throw Error(`The files don't match: ticket ${t.position} is ${o.symbol} ${o.side} ${o.volume} in one and ${t.symbol} ${t.side} ${t.volume} in the other (different account?)`);Object.assign(o,t,{acc:o.acc});continue}
      const nt={...t,acc:tk};allTrades.push(nt);by.set(nt.id,nt);added++}
    allTrades.sort((x,y)=>x.open<y.open?-1:1);
    checkJournalMatch(allTrades,inc);checkJournalMatch(allTrades,journals);
    for(const tk in inc){const ex=journals[tk];if(!ex||!ex.touched||(inc[tk].updated||0)>=(ex.updated||0)){journals[tk]=inc[tk];n++}}
    if(Array.isArray(d.template)){for(const s of d.template)if(s&&s.id&&!template.some(x=>x.id===s.id))template.push(s);saveTemplate()}
    if(d.title&&(!meta.title||meta.title==='My trade journal'||(sync&&(d.titleAt||0)>(meta.titleAt||0)))){meta.title=String(d.title).slice(0,80);meta.titleAt=d.titleAt||meta.titleAt||0;saveMeta()}
  }catch(e){accounts=snap.a;allTrades=snap.t;journals=snap.j;throw e}
  applyScope();saveTrades();save(false);
  return `${n} journal entries loaded`+(stT.length?` · ${added} positions added`:'')+(trades.length?` · ${trades.filter(x=>jdone(x.id)).length} journaled in view`:'');
}
async function importJournalFile(f){
  const d=JSON.parse(await readText(f));await imgPackPayload(d);const msg=ingestPayload(d);uploadOpen=true;if(allTrades.length)renderAll();else syncView();return msg}
