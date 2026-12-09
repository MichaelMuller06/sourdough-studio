/* Log tab: crumb log, charts, backup and restore, shareable loaf cards. */
/* ---------- crumb log ---------- */
const EX=[
 {id:'ex1',ex:true,name:'Country loaf #12',date:'2026-11-29',flours:'80% bread, 20% whole wheat',hyd:75,inoc:20,dtemp:76,bulk:5.5,proof:14,temp:'500°F lid on 20 min, 450°F lid off 25 min',rating:4,ear:true,notes:'Great oven spring and the ear finally opened. Crumb a little tight near the base, so try 30 more minutes of bulk.'},
 {id:'ex2',ex:true,name:'High-hydration experiment',date:'2026-11-22',flours:'90% bread, 10% rye',hyd:82,inoc:18,dtemp:74,bulk:6,proof:16,temp:'500°F lid on 20 min, 460°F lid off 22 min',rating:3,notes:'Big glossy holes but it spread on the peel. Shape tighter and use more rice flour in the banneton.'},
 {id:'ex3',ex:true,name:'Jalapeño cheddar',date:'2026-11-15',flours:'85% bread, 15% whole wheat',hyd:72,inoc:20,dtemp:78,bulk:5,proof:12,temp:'475°F lid on 20 min, 450°F lid off 25 min',rating:5,notes:'Laminated in the add-ins on the second fold. Cheese pockets everywhere. Making this again.'}];
let L=store.get('ss.log',null);if(!Array.isArray(L))L=EX.slice();
const saveL=()=>store.set('ss.log',L);
let rating=0,editId=null;
function holes(e){const R=rng(hash(e.id)),k=(Math.min(95,Math.max(55,+e.hyd||70))-55)/40,out=[];
  for(let i=0;i<10+Math.round(k*16);i++){const x=30+R()*100,y=35+R()*45,rx=1.5+R()*(2+k*7),ry=1.2+R()*(1.5+k*4),dx=(x-80)/55,dy=(y-80)/50;if(dx*dx+dy*dy<=.75)out.push([x,y,rx,ry])}return out}
function crumbSvg(e){return `<svg viewBox="0 0 160 100" aria-hidden="true"><ellipse cx="80" cy="92" rx="72" ry="6" fill="rgba(90,45,10,.18)"/><path d="M10 86C10 44 40 16 80 16s70 28 70 70z" fill="#8a4a20"/><path d="M18 84C18 50 44 24 80 24s62 26 62 60z" fill="#f6e6c6"/>${holes(e).map(h=>`<ellipse cx="${h[0]}" cy="${h[1]}" rx="${h[2]}" ry="${h[3]}" fill="#c9a36a" opacity=".8"/>`).join('')}</svg>`}
const has=v=>v!=null&&v!=='';
function renderLog(){
  const q=$('#l-q').value.trim().toLowerCase(),so=$('#l-sort').value;
  let v=L.filter(e=>!q||[e.name,e.flours,e.notes,e.temp].join(' ').toLowerCase().includes(q));
  v.sort(so==='rate'?(a,b)=>(b.rating||0)-(a.rating||0):so==='hyd'?(a,b)=>(+b.hyd||0)-(+a.hyd||0):(a,b)=>String(b.date).localeCompare(String(a.date)));
  $('#l-cards').innerHTML=v.length?v.map(e=>`<article class="card"><div class="slice">${e.ex?'<span class="tag">Example</span>':''}${e.ear?'<span class="tag ear">Got an ear</span>':''}${crumbSvg(e)}</div><div class="body">
   <div class="row" style="justify-content:space-between"><h3>${esc(e.name)}</h3><span class="loaves" aria-label="${+e.rating||0} of 5">${[1,2,3,4,5].map(i=>loafSvg(i<=e.rating)).join('')}</span></div>
   <span class="small">${esc(fmtDate(e.date))}${e.flours?' · '+esc(e.flours):''}</span>
   <dl><div><dt>Hydration</dt><dd>${has(e.hyd)?esc(e.hyd)+'%':'–'}</dd></div><div><dt>Starter</dt><dd>${has(e.inoc)?esc(e.inoc)+'%':'–'}</dd></div><div><dt>Bulk</dt><dd>${has(e.bulk)?esc(e.bulk)+' h':'–'}${has(e.dtemp)?' <span class="small">at '+esc(e.dtemp)+'°F</span>':''}</dd></div><div><dt>Cold proof</dt><dd>${has(e.proof)?esc(e.proof)+' h':'–'}</dd></div></dl>
   ${e.temp?`<p class="small">${esc(e.temp)}</p>`:''}${e.notes?`<p>${esc(e.notes)}</p>`:''}
   <div class="row" style="margin-top:auto"><button class="btn ghost sm" data-ed="${esc(e.id)}">Edit</button><button class="btn ghost sm" data-sh="${esc(e.id)}">Share</button><button class="btn ghost sm" data-del="${esc(e.id)}">Delete</button>${+e.rating>0&&+e.rating<=3?`<button class="btn ghost sm" data-fix="${esc(e.id)}">What went wrong?</button>`:''}</div></div></article>`).join(''):`<div class="empty" style="grid-column:1/-1">${L.length?'No loaves match that search.':'No loaves yet. Tap "New bake" after your next bake.'}</div>`;
  const rated=L.filter(e=>e.rating),avg=rated.length?rated.reduce((s,e)=>s+ +e.rating,0)/rated.length:0,top=rated.slice().sort((a,b)=>b.rating-a.rating||String(b.date).localeCompare(String(a.date)))[0];
  const good=L.filter(e=>e.rating>=4&&+e.hyd),gh=good.length?good.reduce((s,e)=>s+ +e.hyd,0)/good.length:null;
  $('#l-stats').innerHTML=[['Loaves logged',L.length],['Average rating',avg?r1(avg)+' / 5':'–'],['Best loaf',top?esc(top.name):'–'],['Sweet-spot hydration',gh?Math.round(gh)+'%':'–']].map(s=>`<div class="stat"><small>${s[0]}</small><strong style="${String(s[1]).length>14?'font-size:17px;white-space:normal':''}">${s[1]}</strong></div>`).join('');
  $('#l-exnote').hidden=!L.some(e=>e.ex);
  drawCharts();nudge();if(typeof renderFix==='function'){renderFix();yibNudge()}
}
/* charts */
function nice(lo,hi,n){if(lo===hi){lo-=1;hi+=1}const raw=(hi-lo)/n,mag=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].map(s=>s*mag).find(s=>s>=raw);return{lo:Math.floor(lo/step)*step,hi:Math.ceil(hi/step)*step,step}}
function scatter(svg,pts,xl,yl,yfix,fmt){const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;svg._pts=[];
  if(pts.length<2){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="var(--muted)" font-size="14">Log a couple more loaves to see this</text>`;return}
  const m={l:38,r:12,t:28,b:40},nx=nice(Math.min(...pts.map(p=>p.x)),Math.max(...pts.map(p=>p.x)),W<520?3:5),ny=yfix||nice(Math.min(...pts.map(p=>p.y)),Math.max(...pts.map(p=>p.y)),4);
  const X=v=>m.l+(v-nx.lo)/(nx.hi-nx.lo)*(W-m.l-m.r),Y=v=>H-m.b-(v-ny.lo)/(ny.hi-ny.lo)*(H-m.t-m.b);
  let g='';const y0=Math.ceil(ny.lo/ny.step-1e-9)*ny.step;
  for(let v=y0;v<=ny.hi+1e-9;v+=ny.step)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end" font-size="13" fill="var(--muted)">${r1(v)}</text>`;
  for(let v=nx.lo;v<=nx.hi+1e-9;v+=nx.step)g+=`<text x="${X(v)}" y="${H-m.b+18}" text-anchor="middle" font-size="13" fill="var(--muted)">${r1(v)}</text>`;
  g+=`<text x="${(m.l+W-m.r)/2}" y="${H-4}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--muted)">${xl}</text><text x="4" y="14" font-size="13" font-weight="700" fill="var(--muted)">${yl}</text>`;
  const dots=pts.map(p=>{const cx=X(p.x),cy=Y(p.y);svg._pts.push({cx,cy,t:p.label+': '+fmt(p)});return`<circle cx="${cx}" cy="${cy}" r="6" fill="var(--mark)" stroke="var(--card)" stroke-width="2"/>`}).join('');
  svg.innerHTML=g+dots}
function drawCharts(){
  const p1=L.filter(e=>has(e.hyd)&&e.rating>0).map(e=>({x:+e.hyd,y:+e.rating,label:e.name})),p2=L.filter(e=>has(e.dtemp)&&has(e.bulk)).map(e=>({x:+e.dtemp,y:+e.bulk,label:e.name}));
  scatter($('#ch1'),p1,'Hydration (%)','Rating (out of 5)',{lo:.5,hi:5.5,step:1},p=>p.x+'%, rated '+p.y);
  scatter($('#ch2'),p2,'Dough temperature (°F)','Bulk ferment (hours)',null,p=>p.x+'°F, '+p.y+' h bulk');
  const best=p1.slice().sort((a,b)=>b.y-a.y||b.x-a.x)[0];$('#ch1-t').textContent=p1.length>=2?`Your top-rated loaf was ${best.x}% hydration.`:'Each dot is a loaf.';
}
$$('#ch1,#ch2').forEach(svg=>{const tip=svg.parentElement.querySelector('.ctip');
  svg.addEventListener('pointermove',e=>{const r=svg.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,bd=24;(svg._pts||[]).forEach(p=>{const d=Math.hypot(p.cx-x,p.cy-y);if(d<bd){bd=d;b=p}});tip.hidden=!b;if(b){tip.textContent=b.t;tip.style.left=Math.min(r.width-60,Math.max(60,b.cx))+'px';tip.style.top=b.cy+'px'}});
  svg.addEventListener('pointerleave',()=>tip.hidden=true)});
const chartRO=new ResizeObserver(()=>{if(!$('#v-log').hidden)drawCharts()});chartRO.observe($('#ch1'));
function setRating(r){rating=r;$('#f-rate').innerHTML=[1,2,3,4,5].map(i=>`<button type="button" data-r="${i}" aria-label="${i} of 5" aria-pressed="${i<=r}">${loafSvg(i<=r)}</button>`).join('')}
$('#f-rate').onclick=e=>{const b=e.target.closest('[data-r]');if(b)setRating(+b.dataset.r===rating?0:+b.dataset.r)};
const FF=['name','date','flours','hyd','inoc','dtemp','bulk','proof','temp','notes'];
let logFromSession=false;
function openForm(e){editId=e&&e.id||null;logFromSession=!!(e&&e.fromSession);$('#f-title').textContent=editId?'Edit loaf':'New bake';FF.forEach(k=>$('#f-'+k).value=e&&e[k]!=null?e[k]:'');if(!$('#f-date').value)$('#f-date').value=today();$('#f-ear').checked=!!(e&&e.ear);setRating(e&&e.rating||0);try{$('#dlg').showModal()}catch(x){$('#dlg').setAttribute('open','')}}
$('#l-new').onclick=()=>openForm(readyToLog()?sessionLog():{dtemp:T.temp??''});
$('#f-cancel').onclick=()=>$('#dlg').close();
$('#l-form').onsubmit=ev=>{ev.preventDefault();const o={};FF.forEach(k=>o[k]=$('#f-'+k).value.trim());['hyd','inoc','dtemp','bulk','proof'].forEach(k=>o[k]=o[k]===''?'':num(o[k]));o.rating=rating;o.ear=$('#f-ear').checked;o.name=o.name||'Untitled loaf';
  if(editId){const i=L.findIndex(x=>x.id===editId);if(i>=0)L[i]=Object.assign({},L[i],o,{ex:false})}else L.unshift(Object.assign({id:'b'+Date.now(),saved:Date.now()},o));
  saveL();$('#dlg').close();const real=L.filter(e=>!e.ex).length;if(!editId&&real%10===0){store.set('ss.nudgeSnooze',0);store.set('ss.lastBackup',0)}if(logFromSession&&!editId)endSession();logFromSession=false;renderLog();checkBadges();toast(editId?'Loaf updated':'Loaf saved to the log')};
$('#l-cards').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ed)openForm(L.find(x=>x.id===b.dataset.ed));
  if(b.dataset.sh)shareCard(L.find(x=>x.id===b.dataset.sh));
  if(b.dataset.fix)fixLoaf(L.find(x=>x.id===b.dataset.fix));
  if(b.dataset.del){const i=L.findIndex(x=>x.id===b.dataset.del);if(i<0)return;const [gone]=L.splice(i,1);saveL();renderLog();toast('Deleted '+gone.name,()=>{L.splice(i,0,gone);saveL();renderLog()})}};
$('#l-q').oninput=renderLog;$('#l-sort').onchange=renderLog;
$('#l-clear').onclick=()=>{const old=L.slice();L=L.filter(e=>!e.ex);saveL();renderLog();toast('Examples cleared',()=>{L=old;saveL();renderLog()})};
$('#c-log').onclick=()=>{if(P.session){openForm(sessionLog());return}const n=calcN(),f=n.main||1,parts=[['bread',C.bread],['whole wheat',C.ww],['rye',C.rye]].filter(p=>p[1]>0).map(p=>Math.round(p[1]/f*100)+'% '+p[0]);openForm({name:'',date:today(),flours:parts.join(', '),hyd:r1(n.hyd),inoc:r1(n.inoc),dtemp:T.temp??'',bulk:P.active?P.bulk:'',proof:P.active?P.cold:''})};
/* backup */
const KEYS=['ss.log','ss.feeds','ss.presets','ss.calc','ss.calcx','ss.sfeed','ss.plan','ss.badges','ss.stats','ss.best','ss.plays','ss.best2','ss.plays2','ss.starter','ss.jar'];
function backupText(){const o={app:'sourdough-studio',v:2,at:Date.now()};KEYS.forEach(k=>o[k]=store.get(k,null));return JSON.stringify(o)}
async function copyBackup(){const txt=backupText();try{await navigator.clipboard.writeText(txt);store.set('ss.lastBackup',Date.now());toast('Backup copied. Paste it in your notes app.');nudge()}catch(e){$('#bk-text').value=txt;$('#bk-text').closest('details').open=true;$('#bk-text').select();store.set('ss.lastBackup',Date.now());toast('Select the text below and copy it')}}
$('#bk-copy').onclick=copyBackup;$('#bk-nudge-copy').onclick=copyBackup;
$('#bk-nudge-x').onclick=()=>{store.set('ss.nudgeSnooze',Date.now());nudge()};
function nudge(){const real=L.filter(e=>!e.ex).length,last=store.get('ss.lastBackup',0),snz=store.get('ss.nudgeSnooze',0),now=Date.now();
  const show=real>=3&&now-last>21*24*HR&&now-snz>14*24*HR;$('#bk-nudge').hidden=!show;if(show)$('#bk-nudge-t').textContent=`You’ve logged ${real} loaves. Copy a backup so they’re safe if this phone ever gets reset.`}
$('#bk-load').onclick=()=>{try{const a=JSON.parse($('#bk-text').value);
  if(Array.isArray(a)){if(a.some(x=>!x||typeof x!=='object'||!x.id))throw 0;const old=L;L=a;saveL();renderLog();toast('Restored '+a.length+' loaves',()=>{L=old;saveL();renderLog()})}
  else if(a&&a.app==='sourdough-studio'){KEYS.forEach(k=>{if(a[k]!=null)store.set(k,a[k])});toast('Restored. Reloading…');setTimeout(()=>location.reload(),800)}
  else throw 0;$('#bk-text').value=''}catch(e){toast('That doesn’t look like a Sourdough Studio backup')}};
/* share card */
let shareFile=null;
function wrapText(ctx,t,x,y,w,lh,max){const words=String(t).split(/\s+/);let line='',n=0;for(let i=0;i<words.length;i++){const test=line?line+' '+words[i]:words[i];if(ctx.measureText(test).width>w&&line){if(n===max-1){ctx.fillText(line.replace(/.{0,2}$/,'…'),x,y+n*lh);return}ctx.fillText(line,x,y+n*lh);n++;line=words[i]}else line=test}if(line)ctx.fillText(line,x,y+n*lh)}
function shareCard(e){if(!e)return;const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const c=cv.getContext('2d');
  c.fillStyle='#6b3414';c.fillRect(0,0,1080,1350);const R=rng(3);c.fillStyle='rgba(255,240,215,.08)';for(let i=0;i<400;i++){c.beginPath();c.arc(R()*1080,R()*1350,1+R()*2.5,0,7);c.fill()}
  c.fillStyle='#fbe7c4';c.beginPath();c.roundRect(60,60,960,1230,48);c.fill();
  c.save();c.translate(540-400,150);c.scale(5,5);c.fillStyle='rgba(90,45,10,.18)';c.beginPath();c.ellipse(80,92,72,6,0,0,7);c.fill();
  c.fillStyle='#8a4a20';c.fill(new Path2D('M10 86C10 44 40 16 80 16s70 28 70 70z'));c.fillStyle='#f6e6c6';c.fill(new Path2D('M18 84C18 50 44 24 80 24s62 26 62 60z'));
  c.fillStyle='rgba(201,163,106,.85)';holes(e).forEach(h=>{c.beginPath();c.ellipse(h[0],h[1],h[2],h[3],0,0,7);c.fill()});c.restore();
  c.fillStyle='#3a2412';c.textAlign='center';c.font='800 76px "Baloo 2",sans-serif';wrapText(c,e.name,540,720,880,80,2);
  c.font='600 34px Nunito,sans-serif';c.fillStyle='#76604f';c.fillText([fmtDate(e.date),e.flours].filter(Boolean).join(' · ').slice(0,60),540,850);
  for(let i=1;i<=5;i++){const x=540+(i-3)*96,y=920,on=i<=e.rating;c.save();c.translate(x-40,y-30);c.scale(2.5,2.5);c.fillStyle=on?'#d9903f':'rgba(138,74,32,.18)';c.fill(new Path2D('M2 19C2 9 8 4 16 4s14 5 14 15c0 2-3 3-14 3S2 21 2 19z'));if(on){c.strokeStyle='#fbe7c4';c.lineWidth=2;c.lineCap='round';c.stroke(new Path2D('M10 8c4 2 7 6 8 11'))}c.restore()}
  const st=[['Hydration',has(e.hyd)?e.hyd+'%':'–'],['Starter',has(e.inoc)?e.inoc+'%':'–'],['Bulk',has(e.bulk)?e.bulk+' h':'–'],['Cold proof',has(e.proof)?e.proof+' h':'–']];
  st.forEach((s,i)=>{const x=150+i*260;c.fillStyle='#76604f';c.font='700 28px Nunito,sans-serif';c.fillText(s[0],x,1030);c.fillStyle='#3a2412';c.font='800 52px "Baloo 2",sans-serif';c.fillText(String(s[1]),x,1090)});
  if(e.notes){c.fillStyle='#3a2412';c.font='600 32px Nunito,sans-serif';wrapText(c,'“'+e.notes+'”',540,1160,860,42,2)}
  c.fillStyle='#fff3e0';c.font='800 34px "Baloo 2",sans-serif';c.fillText("Baked by Santiago · Sourdough Studio",540,1330);
  showShare(cv,'My loaf','Share this loaf')}
let shareTitle='My loaf';
function showShare(cv,title,head){cv.toBlob(b=>{if(!b)return;shareTitle=title;$('#share-h').textContent=head;shareFile=new File([b],'sourdough.png',{type:'image/png'});const u=URL.createObjectURL(b);$('#share-img').src=u;$('#share-go').hidden=!(navigator.canShare&&navigator.canShare({files:[shareFile]}));try{$('#share-dlg').showModal()}catch(x){$('#share-dlg').setAttribute('open','')}},'image/png')}
$('#share-go').onclick=async()=>{try{await navigator.share({files:[shareFile],title:shareTitle})}catch(e){}};
