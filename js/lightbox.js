'use strict';
$('lightClose').onclick=()=>$('lightbox').classList.add('hidden');$('lightbox').onclick=e=>{if(e.target===$('lightbox'))$('lightbox').classList.add('hidden')};
let lbS=null,lbI=0;
function lbRender(){const s=getSection(lbS);if(!s||!s.value.length){$('lightbox').classList.add('hidden');return}const n=s.value.length;lbI=(lbI+n)%n;{const v=s.value[lbI];$('lightImage').dataset.ref=imgName(v);$('lightImage').src=imgSrc(v)}$('lbCount').textContent=`Screenshot ${lbI+1} of ${n}`;$('lbStrip').innerHTML=s.value.map((x,i)=>`<img src="${esc(imgSrc(x))}" data-ref="${esc(imgName(x))}" data-lb="${i}" class="${i===lbI?'on':''}" alt="Screenshot ${i+1}">`).join('');['lbPrev','lbNext','lbStrip'].forEach(i=>$(i).classList.toggle('hidden',n<2));$('lbStrip').querySelector('.on')?.scrollIntoView({block:'nearest',inline:'center'})}
function openLight(sid,i){lbS=sid;lbI=i||0;$('lightbox').classList.remove('hidden');lbRender()}
function removePhoto(sid,i){const s=getSection(sid);if(!s||s.value[i]===undefined)return;const src=s.value.splice(i,1)[0];renderSections();save();notify('Screenshot deleted',{label:'Undo',fn:()=>{s.value.splice(i,0,src);renderSections();save();if(!$('lightbox').classList.contains('hidden'))lbRender()}})}
$('lbPrev').onclick=()=>{lbI--;lbRender()};$('lbNext').onclick=()=>{lbI++;lbRender()};
$('lbStrip').onclick=e=>{const t=e.target.closest('[data-lb]');if(t){lbI=+t.dataset.lb;lbRender()}};
$('lbDelete').onclick=()=>{removePhoto(lbS,lbI);lbRender()};
$('lbDownload').onclick=async()=>{const s=getSection(lbS),v=s&&s.value[lbI];if(!v)return;const m=imgName(v);let href=v,ext=(/^data:image\/(\w+)/.exec(v)||[0,'png'])[1];if(m){const b=await imgBlob(m);if(!b){notify('This screenshot is not available right now');return}href=URL.createObjectURL(b);ext=m.split('.').pop()}const a=document.createElement('a');a.href=href;a.download=`screenshot-${selected}-${lbI+1}.${ext}`;a.click();if(m)setTimeout(()=>URL.revokeObjectURL(href),1500)};
document.addEventListener('keydown',e=>{if($('lightbox').classList.contains('hidden'))return;if(e.key==='ArrowLeft'){lbI--;lbRender()}else if(e.key==='ArrowRight'){lbI++;lbRender()}else if(e.key==='Delete'){$('lbDelete').click()}});
