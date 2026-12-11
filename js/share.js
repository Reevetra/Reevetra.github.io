'use strict';
/* Read-only, self-contained HTML view of the statement + journal (easy to share, not editable). */
const VIEW_CSS = `*{box-sizing:border-box}body{margin:0;font:14px/1.55 "Vazirmatn","Segoe UI",system-ui,sans-serif;background:var(--bg);color:var(--tx)}
:root{--bg:#060b26;--pn:#0d1433;--p2:#131b42;--bd:#1f2956;--tx:#e9ecff;--mu:#8890b8;--ac:#7b6cf0;--gr:#5ed39a;--rd:#e9607c}
[data-t=light]{--bg:#eef0fa;--pn:#fff;--p2:#f4f5fc;--bd:#d9ddf0;--tx:#1b2140;--mu:#646b8f;--ac:#5b45d6;--gr:#0e9f78;--rd:#d83e65}
.w{max-width:1180px;margin:0 auto;padding:0 16px 40px}header{background:linear-gradient(135deg,#5846d8,#33308c);color:#fff;border-radius:0 0 24px 24px;padding:22px 24px;margin-bottom:18px}
header h1{margin:0;font-size:20px;letter-spacing:1px}header p{margin:4px 0 0;opacity:.85;font-size:12px}.tag{display:inline-block;margin-top:10px;padding:2px 10px;border:1px solid #ffffff66;border-radius:6px;font-size:11px}
.top{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start}button.th{background:#ffffff26;border:1px solid #ffffff55;color:#fff;border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit;font-size:12px}
.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px}.c{background:var(--pn);border:1px solid var(--bd);border-radius:10px;padding:12px 14px}.c small{display:block;font-size:10px;letter-spacing:.5px;color:var(--mu);text-transform:uppercase}.c b{font-size:20px}
.pos{color:var(--gr)}.neg{color:var(--rd)}svg.cv{width:100%;height:110px;display:block}
.bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:16px 0 10px}.bar label{color:var(--mu);font-size:12px;display:flex;gap:6px;align-items:center}.bar input[type=search]{background:var(--pn);border:1px solid var(--bd);color:var(--tx);border-radius:8px;padding:7px 10px;font:inherit;min-width:200px}
.tw{overflow:auto;background:var(--pn);border:1px solid var(--bd);border-radius:10px}table{border-collapse:collapse;width:100%;min-width:760px}th,td{padding:9px 12px;text-align:left;white-space:nowrap;border-bottom:1px solid var(--bd)}th{font-size:10px;letter-spacing:.5px;color:var(--mu);text-transform:uppercase}
tr.r{cursor:pointer}tr.r:hover{background:var(--p2)}.bd{padding:1px 8px;border-radius:5px;font-size:11px;border:1px solid}.buy{color:#b3a8ff;border-color:#7b6cf08c}.sell{color:#f08aa0;border-color:#e9607c80}
.jr td{white-space:normal;background:var(--p2);padding:14px 16px}.jr.h{display:none}.sec{margin:0 0 14px}.sec h4{margin:0 0 6px;font-size:11px;letter-spacing:.5px;color:var(--mu);text-transform:uppercase}
.ch{unicode-bidi:plaintext;display:inline-block;margin:0 6px 6px 0;padding:3px 10px;border:1px solid var(--ac);border-radius:7px;font-size:12px}.ck{display:block;font-size:13px}.ck.d{opacity:.95}.ck i{color:var(--gr);font-style:normal;margin-right:6px}.ck.o{color:var(--mu)}
.st{color:#ffbe00;letter-spacing:2px}.sc{height:6px;background:var(--bd);border-radius:3px;max-width:240px}.sc i{display:block;height:100%;background:var(--ac);border-radius:3px}
.im{display:flex;gap:8px;flex-wrap:wrap}.im img{height:96px;border-radius:8px;border:1px solid var(--bd);cursor:zoom-in}.txt{overflow-wrap:anywhere}.txt h3{font-size:16px;margin:.6em 0 .3em}.txt h4{font-size:14px;margin:.6em 0 .3em}.txt blockquote{margin:.6em 0;padding:.2em .9em;border-inline-start:3px solid var(--ac);color:var(--mu)}.txt ul,.txt ol{margin:.4em 0;padding-inline-start:1.6em}.txt [dir=rtl]{text-align:right}.txt [dir=ltr]{text-align:left}a{color:var(--ac)}
#z{position:fixed;inset:0;background:#000d;display:none;place-items:center;cursor:zoom-out;padding:20px}#z img{max-width:96vw;max-height:94vh;border-radius:8px}#z.o{display:grid}
.mark{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--gr)}.mark.e{background:var(--bd)}footer{margin-top:26px;text-align:center;color:var(--mu);font-size:11px}`;
const VIEW_JS = `(()=>{const q=s=>document.querySelector(s),Q=s=>[...document.querySelectorAll(s)];
q('#th').onclick=()=>{const d=document.documentElement;d.dataset.t=d.dataset.t==='light'?'dark':'light'};
Q('tr.r').forEach(r=>r.onclick=()=>{const n=r.nextElementSibling;if(n&&n.classList.contains('jr'))n.classList.toggle('h')});
const f=()=>{const t=q('#q').value.toLowerCase(),o=q('#jo').checked;Q('tr.r').forEach(r=>{const show=(!o||r.dataset.j==='1')&&(!t||r.dataset.s.includes(t));r.style.display=show?'':'none';const n=r.nextElementSibling;if(n&&n.classList.contains('jr')&&!show)n.classList.add('h')})};
if(q('#q')){q('#q').oninput=f;q('#jo').onchange=f}
document.addEventListener('click',e=>{if(!q('#z'))return;if(e.target.matches('.im img')){q('#z img').src=e.target.src;q('#z').classList.add('o')}else if(e.target.closest('#z'))q('#z').classList.remove('o')});
})();`;
function fixDir(html, dir) {
  if (dir && dir !== 'auto') return html;
  const t = document.createElement('template'); t.innerHTML = html;
  t.content.querySelectorAll('div,p,li,blockquote,h1,h2,h3,h4').forEach(el => { if (!el.hasAttribute('dir')) el.setAttribute('dir', 'auto'); });
  return t.innerHTML;
}
function viewSection(s) {
  if (!secFilled(s)) return '';
  const v = s.value; let b = '';
  switch (s.type) {
    case 'text': b = `<div class="txt" dir="${esc(s.dir || 'auto')}">${fixDir(cleanHtml(v), s.dir)}</div>`; break;
    case 'chips': b = v.map(x => `<span class="ch" dir="auto">${esc(x)}</span>`).join(''); break;
    case 'checklist': b = v.map(x => `<span class="ck ${x.d ? 'd' : 'o'}" dir="auto"><i>${x.d ? '✓' : '○'}</i>${esc(x.t)}</span>`).join(''); break;
    case 'rating': b = `<span class="st">${'★'.repeat(v)}${'☆'.repeat(5 - v)}</span>`; break;
    case 'scale': b = `<div class="sc"><i style="width:${v * 10}%"></i></div><small>${v} / 10</small>`; break;
    case 'toggle': b = v === 1 ? '<b class="pos">Yes</b>' : '<b class="neg">No</b>'; break;
    case 'link': { const u = safeUrl(v); b = u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>` : esc(v); break; }
    case 'images': b = `<div class="im">${v.map((x, i) => `<img src="${esc(IMG_INL.get(x) || imgSrc(x))}" alt="Screenshot ${i + 1}">`).join('')}</div>`; break;
    default: b = `<div class="txt" dir="auto">${esc(v)}</div>`;
  }
  return `<div class="sec"><h4>${esc(s.title)}</h4>${b}</div>`;
}
async function fontCss() {
  if (!/^https?:/.test(location.protocol)) return '';
  try {
    const files = [['Vazirmatn', '300', 'Vazirmatn-Light'], ['Vazirmatn', '400', 'Vazirmatn-Regular'], ['Vazirmatn', '600', 'Vazirmatn-SemiBold'], ['Vazirmatn', '700', 'Vazirmatn-Bold']];
    let css = '';
    for (const [fam, w, f] of files) {
      const buf = new Uint8Array(await (await fetch(`assets/fonts/${f}.woff2`)).arrayBuffer());
      let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
      css += `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${btoa(s)}) format("woff2");font-display:swap}`;
    }
    return css;
  } catch (e) { return ''; }
}
async function exportHtmlView() {
  if (!trades.length) { notify('Upload a statement first'); return; }
  await imgInlineRefs(trades.filter(t => jdone(t.id)).map(t => journals[t.id]));
  const st = computeStats(trades), rows = [...trades].sort((a, b) => (a.open < b.open ? 1 : -1)), nj = trades.filter(t => jdone(t.id)).length;
  const k = (l, v, c = '') => `<div class="c"><small>${l}</small><b class="${c}">${v}</b></div>`;
  const body = rows.map(t => {
    const j = journals[t.id], has = jdone(t.id), secs = has ? j.sections.map(viewSection).join('') : '';
    return `<tr class="r" data-j="${secs ? 1 : 0}" data-s="${esc((t.position + ' ' + t.symbol + ' ' + t.side).toLowerCase())}"><td>${esc(t.open)}</td><td>${esc(t.position)}</td><td><b>${esc(t.symbol)}</b></td><td><span class="bd ${t.side.toLowerCase()}">${t.side}</span></td><td>${t.volume.toFixed(2)}</td><td>${t.entry.toFixed(t.dp || 5)}</td><td>${t.exit.toFixed(t.dp || 5)}</td><td class="${t.net >= 0 ? 'pos' : 'neg'}"><b>${money(t.net)}</b></td><td><span class="mark ${secs ? '' : 'e'}" title="${secs ? 'Has journal — click the row' : 'No journal'}"></span></td></tr>${secs ? `<tr class="jr h"><td colspan="9">${secs}</td></tr>` : ''}`;
  }).join('');
  const day = new Date().toISOString().slice(0, 10), col = st.net >= 0 ? '#5ed39a' : '#e9607c';
  const html = `<!doctype html><html lang="en" data-t="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(meta.title)} · ${esc(day)}</title><style>${await fontCss()}${VIEW_CSS}</style></head><body><div class="w"><header><div class="top"><div><h1>${esc(meta.title)}</h1><p>${esc(viewAcctLine())} · ${trades.length} positions · ${nj} journaled · generated ${esc(day)}</p><span class="tag">Read-only view</span></div><button class="th" id="th">Light / dark</button></div></header>
<div class="k">${k('Net profit', money(st.net), st.net >= 0 ? 'pos' : 'neg')}${k('Profit factor', st.pf.toFixed(2))}${k('Win rate', st.wr.toFixed(1) + '%')}${k('Max drawdown', initial ? st.ddp.toFixed(2) + '%' : money(-st.dd), 'neg')}${k('Positions', st.n)}</div>
<div class="c"><small>Balance curve</small><svg class="cv" viewBox="0 0 300 100" preserveAspectRatio="none"><path d="${curvePath(st.cv, 300, 100, 6)}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>
<div class="bar"><input type="search" id="q" placeholder="Search position or symbol"><label><input type="checkbox" id="jo"> Journaled only</label><span style="color:var(--mu);font-size:12px">Click a row with a green dot to read its journal.</span></div>
<div class="tw"><table><thead><tr><th>Open time</th><th>Position</th><th>Symbol</th><th>Type</th><th>Volume</th><th>Open</th><th>Close</th><th>Net P/L</th><th>Journal</th></tr></thead><tbody>${body}</tbody></table></div><footer>Exported from Reevetra · reevetra.github.io</footer></div><div id="z"><img alt=""></div><script>${VIEW_JS}<\/script></body></html>`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = `${slug(meta.title)}-view-${day}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  notify('HTML view exported · read-only and ready to share');
}

/* ---------- weekly report: last trading week, print-friendly ---------- */
const dkey = d => `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
async function exportWeekly() {
  if (!trades.length) { notify('Upload a statement first'); return; }
  const last = trades.reduce((m, t) => ((t.close || t.open) > m ? (t.close || t.open) : m), '').slice(0, 10).split('.').map(Number);
  const ref = new Date(last[0], last[1] - 1, last[2]), mon = new Date(ref); mon.setDate(ref.getDate() - ((ref.getDay() + 6) % 7));
  const dayKeys = [...Array(7)].map((_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return dkey(d); });
  const wk = trades.filter(t => dayKeys.includes((t.close || t.open).slice(0, 10)));
  const st = computeStats(wk, null), from = dayKeys[0].replace(/\./g, '-'), to = dayKeys[6].replace(/\./g, '-');
  const per = dayKeys.map(k => { const l = wk.filter(t => (t.close || t.open).slice(0, 10) === k); return { k, n: l.length, net: +l.reduce((a, t) => a + t.net, 0).toFixed(2) }; });
  const mx = Math.max(1, ...per.map(d => Math.abs(d.net))), names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const kp = (l, v, c = '') => `<div class="c"><small>${l}</small><b class="${c}">${v}</b></div>`;
  const dayRows = per.map((d, i) => `<tr><td>${names[i]} <span style="color:var(--mu)">${esc(d.k.slice(5).replace('.', '-'))}</span></td><td>${d.n}</td><td class="${d.net >= 0 ? 'pos' : 'neg'}"><b>${d.n ? money(d.net) : '—'}</b></td><td style="width:45%"><div class="sc" style="max-width:none;height:8px"><i style="width:${d.n ? Math.abs(d.net) / mx * 100 : 0}%;background:${d.net >= 0 ? 'var(--gr)' : 'var(--rd)'}"></i></div></td></tr>`).join('');
  const sorted = [...wk].sort((a, b) => b.net - a.net), pick = l => l.map(t => `<tr><td>${esc(t.close.slice(0, 10))}</td><td><b>${esc(t.symbol)}</b> <span class="bd ${t.side.toLowerCase()}">${t.side}</span></td><td>#${esc(t.position)}</td><td class="${t.net >= 0 ? 'pos' : 'neg'}"><b>${money(t.net)}</b></td></tr>`).join('');
  const tg = tagStats(wk).map(([t, r]) => `<span class="ch" dir="auto">${esc(t)} · ${r.n} · <b class="${r.net >= 0 ? 'pos' : 'neg'}">${money(r.net)}</b></span>`).join('') || '<span style="color:var(--mu)">No tags used this week.</span>';
  await imgInlineRefs(wk.filter(t => jdone(t.id)).map(t => journals[t.id]));
  const jr = wk.filter(t => jdone(t.id)).map(t => `<div class="c" style="margin-bottom:12px"><div style="margin-bottom:8px"><b>${esc(t.symbol)}</b> <span class="bd ${t.side.toLowerCase()}">${t.side}</span> · #${esc(t.position)} · ${esc(t.open)} · <b class="${t.net >= 0 ? 'pos' : 'neg'}">${money(t.net)}</b></div>${journals[t.id].sections.map(viewSection).join('')}</div>`).join('');
  const html = `<!doctype html><html lang="en" data-t="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Weekly report ${from} → ${to}</title><style>${await fontCss()}${VIEW_CSS}@media print{:root,[data-t=dark]{--bg:#fff;--pn:#fff;--p2:#f5f5fa;--bd:#d8dbe8;--tx:#111;--mu:#555}header{background:#4b3fc4!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}button.th,.noprint{display:none}.c,.jr td{break-inside:avoid}}</style></head><body><div class="w"><header><div class="top"><div><h1>WEEKLY REPORT</h1><p>${from} → ${to} · ${wk.length} positions · ${esc(viewAcctLine())}</p><span class="tag">${esc(meta.title)}</span></div><button class="th" id="th">Light / dark</button></div></header>
${wk.length ? `<div class="k">${kp('Net P/L', money(st.net), st.net >= 0 ? 'pos' : 'neg')}${kp('Win rate', st.wr.toFixed(1) + '%')}${kp('Profit factor', st.pf.toFixed(2))}${kp('Max drawdown', money(-st.dd), 'neg')}${kp('Positions', st.n)}${kp('Journaled', wk.filter(t => jdone(t.id)).length + ' / ' + wk.length)}</div>
<div class="c" style="margin-bottom:14px"><small>Daily P/L</small><table style="min-width:0"><tbody>${dayRows}</tbody></table></div>
<div class="k" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))"><div class="c"><small>Best trades</small><table style="min-width:0"><tbody>${pick(sorted.slice(0, 3))}</tbody></table></div><div class="c"><small>Worst trades</small><table style="min-width:0"><tbody>${pick(sorted.slice(-3).reverse())}</tbody></table></div></div>
<div class="c" style="margin-bottom:14px"><small>Tags used (trades · net)</small><div style="margin-top:8px">${tg}</div></div>
<h3 style="margin:22px 0 10px">Journal notes</h3>${jr || '<div class="c" style="color:var(--mu)">No journal entries for this week yet.</div>'}
<div class="bar noprint"><button class="th" style="background:var(--ac)" onclick="window.print()">Print / Save as PDF</button></div>` : '<div class="c">No positions closed in the latest week.</div>'}
<div id="z"><img alt=""></div><footer>Generated ${new Date().toISOString().slice(0, 10)} · reevetra.github.io</footer></div><script>${VIEW_JS}<\/script></body></html>`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = `${slug(meta.title)}-weekly-${from}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  notify('Weekly report exported · open it and use Print to save as PDF');
}
