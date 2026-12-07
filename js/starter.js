/* Plan tab, lower half: starter feeding tracker and the drawn jar. */
/* ---------- starter ---------- */
let F=store.get('ss.feeds',[]);if(!Array.isArray(F))F=[];
const saveF=()=>store.set('ss.feeds',F);
const SF=Object.assign({b:1,keep:20,flour:'Bread flour'},store.get('ss.sfeed',{}));
let starterName=store.get('ss.starter','Clint Yeastwood');
function expPeak(b){const got=F.filter(f=>f.b===b&&f.peak&&f.peak>f.t).slice(0,5).map(f=>(f.peak-f.t)/HR);if(got.length)return got.reduce((a,c)=>a+c,0)/got.length;return {1:5,2:6.5,3:8,5:10}[b]||4+b}
function sState(){const f=F[0];if(!f)return{ph:'none',lvl:.35};const now=Date.now(),e=now-f.t,p=(f.peak&&f.peak>f.t?f.peak-f.t:expPeak(f.b)*HR);
  if(f.peak&&now-f.peak<p*.35)return{ph:'peak',lvl:.92,e,p,f};
  if(e<p*.85)return{ph:'rise',lvl:.35+.57*Math.pow(e/p,.9),e,p,f};
  if(e<p*1.2)return{ph:'peak',lvl:.92,e,p,f};
  return{ph:'past',lvl:Math.max(.55,.92-(e-p*1.2)/p*.4),e,p,f}}
function drawJar(){const s=$('#s-jar');const W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;const st=sState();
  const jw=Math.min(W*.42,190),jh=Math.min(H-60,270),x=W/2-jw/2,base=H-28,y=base-jh,lv=base-8-(jh-24)*st.lvl,band=base-8-(jh-24)*.35;
  const R=rng(17);let bub='';const nb=6+Math.round(st.lvl*18);for(let i=0;i<nb;i++){const bx=x+12+R()*(jw-24),by=lv+10+R()*(base-lv-18);bub+=`<circle cx="${bx}" cy="${by}" r="${1.5+R()*(2+st.lvl*5)}" fill="#fff8ea" stroke="#d7bb85" stroke-width="1"/>`}
  const dome=st.ph==='past'?6:-14;
  let grain='';for(let i=0;i<4;i++)grain+=`<path d="M0 ${base+6+i*7} Q ${W/2} ${base+2+i*7} ${W} ${base+6+i*7}" stroke="#9c6a3a" stroke-width="1" fill="none" opacity=".35"/>`;
  s.innerHTML=`<rect x="0" y="${base-2}" width="${W}" height="${H-base+2}" fill="#b07a42"/>${grain}
  <ellipse cx="${W/2+8}" cy="${base+2}" rx="${jw*.62}" ry="8" fill="#5b2e10" opacity=".35"/>
  <clipPath id="jc"><rect x="${x+4}" y="${y+4}" width="${jw-8}" height="${jh-8}" rx="16"/></clipPath>
  <g clip-path="url(#jc)"><path d="M${x} ${lv+8} Q ${W/2} ${lv+dome} ${x+jw} ${lv+8} L ${x+jw} ${base} L ${x} ${base} Z" fill="#f1dfb8"/>${bub}
  ${st.ph==='past'?`<path d="M${x} ${lv-30} L ${x+jw} ${lv-30} L ${x+jw} ${lv+4} L ${x} ${lv+4} Z" fill="#f1dfb8" opacity=".25"/>`:''}</g>
  <rect x="${x}" y="${y}" width="${jw}" height="${jh}" rx="20" fill="rgba(205,230,245,.28)" stroke="rgba(90,120,140,.85)" stroke-width="3"/>
  <rect x="${x+12}" y="${y+16}" width="8" height="${jh-40}" rx="4" fill="#fff" opacity=".5"/>
  <rect x="${x-3}" y="${band-4}" width="${jw+6}" height="8" rx="4" fill="#d2412a"/>
  <rect x="${x-8}" y="${y-14}" width="${jw+16}" height="20" rx="8" fill="#8a4a20"/>
  <rect x="${W/2-jw*.32}" y="${y+jh*.18}" width="${jw*.64}" height="30" rx="6" fill="#fffdf8" stroke="#8a4a20" stroke-width="1.5"/>
  <text x="${W/2}" y="${y+jh*.18+20}" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="15" fill="#6b3414">${esc(starterName.length>14?starterName.slice(0,13)+'…':starterName)}</text>`}
function renderStarter(){
  const st=sState(),b=SF.b;
  $('#s-state').textContent={none:'Hungry?',rise:'Rising',peak:'At peak!',past:'Past peak'}[st.ph];
  $('#s-sub').textContent=st.ph==='none'?'Log a feeding to start tracking.':st.ph==='rise'?`Fed ${hm(st.e)} ago. Peak in about ${hm(st.p-st.e)}, around ${fmtT(st.f.t+st.p)}.`:st.ph==='peak'?'Domed, bubbly and ready. Use it for a levain now.':`Fed ${hm(st.e)} ago. It’s falling and getting hungry, so feed it.`;
  $('#s-ratio').innerHTML=[1,2,3,5].map(x=>`<button data-sb="${x}" aria-pressed="${x===b}">1:${x}:${x}</button>`).join('');
  $('#s-amt').textContent=`Keep ${SF.keep} g, add ${Math.round(SF.keep*b)} g flour and ${Math.round(SF.keep*b)} g water. Expect a peak in about ${r1(expPeak(b))} h.`;
  const pk=F.filter(f=>f.peak&&f.peak>f.t);
  $('#s-stats').innerHTML=[['Feedings',F.length],['Avg to peak at 1:'+b+':'+b,F.some(f=>f.b===b&&f.peak)?r1(expPeak(b))+' h':'–'],['Last fed',F[0]?fmtDay(F[0].t)+' '+fmtT(F[0].t):'–']].map(s=>`<div class="stat"><small>${s[0]}</small><strong style="font-size:19px">${s[1]}</strong></div>`).join('');
  $('#s-list').innerHTML=F.length?F.slice(0,8).map(f=>`<tr><td>${fmtDay(f.t)} ${fmtT(f.t)}<div class="small">${esc(f.flour)}</div></td><td>1:${f.b}:${f.b}</td><td class="n">${f.peak&&f.peak>f.t?hm(f.peak-f.t):'–'}</td><td class="n"><button class="xp" data-fx="${f.id}" aria-label="Delete feeding">×</button></td></tr>`).join(''):'<tr><td colspan="4" class="small">No feedings yet.</td></tr>';
  drawJar();
}
$('#s-name').value=starterName;$('#s-name').oninput=e=>{starterName=e.target.value.trim()||'Starter';store.set('ss.starter',starterName);drawJar();renderPlan();game.draw()};
$('#s-ratio').onclick=e=>{const b=e.target.closest('[data-sb]');if(!b)return;SF.b=+b.dataset.sb;store.set('ss.sfeed',SF);renderStarter()};
$('#s-keep').oninput=e=>{const v=num(e.target.value);if(v&&v>0){SF.keep=v;store.set('ss.sfeed',SF);$('#s-amt').textContent=`Keep ${v} g, add ${Math.round(v*SF.b)} g flour and ${Math.round(v*SF.b)} g water. Expect a peak in about ${r1(expPeak(SF.b))} h.`}};
$('#s-flour').onchange=e=>{SF.flour=e.target.value;store.set('ss.sfeed',SF)};
$('#s-fed').onclick=()=>{F.unshift({id:'f'+Date.now(),t:Date.now(),b:SF.b,keep:SF.keep,flour:SF.flour,peak:null});saveF();renderStarter();checkBadges();toast(starterName+' is fed',()=>{F.shift();saveF();renderStarter()})};
$('#s-peaked').onclick=()=>{const f=F[0];if(!f){toast('Log a feeding first');return}const old=f.peak;f.peak=Date.now();saveF();renderStarter();renderCalc();checkBadges();toast('Peaked after '+hm(f.peak-f.t),()=>{f.peak=old;saveF();renderStarter()})};
$('#s-ics').onclick=()=>{const st=sState();if(st.ph!=='rise'){toast(st.ph==='none'?'Log a feeding first':'It’s already past its rise');return}saveIcs('starter-peak',[{start:st.f.t+st.p,title:starterName+' should be peaking',desc:'Check for a domed, bubbly top. Time to build your levain or feed again.'}])};
$('#s-list').onclick=e=>{const b=e.target.closest('[data-fx]');if(!b)return;const i=F.findIndex(f=>f.id===b.dataset.fx);if(i<0)return;const[g]=F.splice(i,1);saveF();renderStarter();toast('Feeding deleted',()=>{F.splice(i,0,g);saveF();renderStarter()})};
$('#s-keep').value=SF.keep;$('#s-flour').value=SF.flour;
const jarRO=new ResizeObserver(()=>drawJar());jarRO.observe($('#s-jar'));
