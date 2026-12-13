'use strict';
const $=id=>document.getElementById(id),STORE='mt-statement-journal-182579-v2',THEME='mt-journal-theme';
const money=n=>(n<0?'-$':'$')+Math.abs(n).toFixed(2),num=n=>Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function cleanHtml(h){const t=document.createElement('template');t.innerHTML=String(h||'');t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,img,svg,form,input,button').forEach(n=>n.remove());t.content.querySelectorAll('*').forEach(el=>{[...el.attributes].forEach(a=>{const n=a.name.toLowerCase(),ok=n==='style'||n==='dir'||(el.tagName==='A'&&n==='href'&&/^(https?:|mailto:)/i.test(a.value.trim()));if(!ok)el.removeAttribute(a.name);else if(n==='style'&&/url\(|expression|@import/i.test(a.value))el.removeAttribute('style')});if(el.tagName==='A'){el.setAttribute('target','_blank');el.setAttribute('rel','noopener noreferrer')}});return t.innerHTML}
function notify(s,act){const t=$('toast');t.textContent=s;if(act){const b=document.createElement('button');b.textContent=act.label;b.onclick=()=>{act.fn();t.classList.add('hidden')};t.appendChild(b)}t.classList.remove('hidden');clearTimeout(notify.t);notify.t=setTimeout(()=>t.classList.add('hidden'),act?6000:2600)}

/* Start-up timing: type rvTiming() in the browser console (F12) to see how long each step took. */
const RV_T = [];
function tmark(name) { try { RV_T.push([name, Math.round(performance.now())]); if (localStorage.getItem('mt-journal-debug') === '1') console.log('[Reevetra]', name, Math.round(performance.now()) + 'ms'); } catch (e) { } }
window.rvTiming = () => { const n = (performance.getEntriesByType('navigation') || [])[0] || {}; console.table([['html-received', n.responseEnd], ['dom-content-loaded', n.domContentLoadedEventEnd], ['page-load', n.loadEventEnd]].map(([step, t]) => ({ step, ms: Math.round(t || 0) })).concat(RV_T.map(([step, ms]) => ({ step, ms })))); };
tmark('utils-loaded');
