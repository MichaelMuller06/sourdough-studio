/* Year in Bread: a tap-through recap of the loaves logged in one year, with a shareable summary card.
   Opens from the Log tab. A banner offers it from December 1 to January 15 once there are loaves that year. */
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const FLOURS=[['whole wheat',/whole\s*wheat|wholemeal|\bww\b/i],['rye',/rye/i],['spelt',/spelt/i],['einkorn',/einkorn/i],['semolina',/semolina|durum/i],['all-purpose',/all[- ]?purpose|\bap\b/i]];
const loafYears=()=>[...new Set(L.filter(e=>!e.ex&&/^\d{4}-/.test(e.date||'')).map(e=>+e.date.slice(0,4)))].sort((a,b)=>b-a);
function yibYear(){const d=new Date(),y=d.getFullYear(),ys=loafYears();if(d.getMonth()===0&&d.getDate()<=15&&ys.includes(y-1))return y-1;return ys.includes(y)?y:(ys[0]||y)}
function yearData(y){
  const R=L.filter(e=>!e.ex&&String(e.date||'').startsWith(y+'-')),d={y,n:R.length};if(!R.length)return d;
  d.mo=Array(12).fill(0);R.forEach(e=>d.mo[+e.date.slice(5,7)-1]++);d.topM=d.mo.indexOf(Math.max(...d.mo));
  const rated=R.filter(e=>+e.rating>0);d.avg=avgK(rated,'rating');d.fives=R.filter(e=>+e.rating===5).length;
  d.best=rated.slice().sort((a,b)=>b.rating-a.rating||String(b.date).localeCompare(String(a.date)))[0];
  d.hyd=avgK(R,'hyd');d.wet=R.filter(e=>has(e.hyd)).sort((a,b)=>b.hyd-a.hyd)[0];
  d.long=R.filter(e=>has(e.bulk)||has(e.proof)).map(e=>({e,h:(+e.bulk||0)+(+e.proof||0)})).sort((a,b)=>b.h-a.h)[0];
  d.ears=R.filter(e=>e.ear).length;
  d.flour=FLOURS.map(([n,re])=>[n,R.filter(e=>re.test(e.flours||'')).length]).filter(f=>f[1]).sort((a,b)=>b[1]-a[1])[0]||null;
  const byDate=rated.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  if(byDate.length>=6){const k=Math.min(5,Math.floor(byDate.length/2));d.grow=[avgK(byDate.slice(0,k),'rating'),avgK(byDate.slice(-k),'rating'),k]}
  d.feeds=F.filter(f=>new Date(f.t).getFullYear()===y).length;
  return d}
function busiest(d){const mx=d.mo[d.topM],ms=MONTHS.filter((_,i)=>d.mo[i]===mx);
  if(ms.length===1)return`Your busiest month was ${ms[0]}, with ${mx}.`;if(ms.length>3)return`You baked ${mx} a month at your busiest.`;
  return`${ms.slice(0,-1).join(', ')} and ${ms[ms.length-1]} tied for busiest, with ${mx} each.`}
function monthBars(d){const W=300,H=90,bw=16,gap=(W-12*bw)/11,mx=Math.max(...d.mo);
  return `<svg class="ys-bars" viewBox="0 0 ${W} ${H+18}" role="img" aria-label="Loaves per month">${d.mo.map((v,i)=>{const h=v?Math.max(6,v/mx*H):2,x=i*(bw+gap);
    return `<g><title>${MONTHS[i]}: ${v}</title><path d="M${x} ${H}v-${h-4}q0-4 4-4h${bw-8}q4 0 4 4v${h-4}z" fill="currentColor" opacity="${v===mx?1:.35}"/><text x="${x+bw/2}" y="${H+15}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".8">${MONTHS[i][0]}</text></g>`}).join('')}</svg>`}
function yibSlides(d){const s=[],ys=loafYears(),nm=esc(starterName||'your starter');
  s.push(`<p class="ys-k">Santiago's</p><b class="ys-big">${d.y}</b><p class="ys-t">in bread</p>${ys.length>1?`<div class="row ys-years">${ys.map(y=>`<button class="btn sm${y===d.y?'':' ghost'}" data-y="${y}">${y}</button>`).join('')}</div>`:''}<p class="ys-tap">Tap to start</p>`);
  if(!d.n){s.push(`<p class="ys-t">No loaves logged in ${d.y} yet</p><p class="ys-s">Your year in bread fills in as you log loaves. Check back in December.</p>`);return s}
  s.push(`<p class="ys-k">This year you baked</p><b class="ys-big">${d.n}</b><p class="ys-t">${d.n===1?'loaf':'loaves'}</p>${d.n>1?`<p class="ys-s">${busiest(d)}</p>${monthBars(d)}`:''}`);
  if(d.best)s.push(`<p class="ys-k">Loaf of the year</p><div class="ys-crumb">${crumbSvg(d.best)}</div><b class="ys-mid">${esc(d.best.name)}</b><span class="loaves" aria-label="${d.best.rating} of 5">${[1,2,3,4,5].map(i=>loafSvg(i<=d.best.rating)).join('')}</span><p class="ys-s">${esc(fmtDate(d.best.date))}${d.fives>1?` · one of ${d.fives} perfect fives`:''}</p>`);
  if(d.avg!=null)s.push(`<p class="ys-k">Average rating</p><b class="ys-big">${r1(d.avg)}</b><p class="ys-t">out of 5</p>${d.grow?`<p class="ys-s">Your first ${d.grow[2]} rated loaves averaged ${r1(d.grow[0])}. Your last ${d.grow[2]}: ${r1(d.grow[1])}.${d.grow[1]>d.grow[0]?' Better with every bake.':''}</p>`:''}`);
  if(d.hyd!=null)s.push(`<p class="ys-k">Average hydration</p><b class="ys-big">${Math.round(d.hyd)}%</b>${d.wet&&+d.wet.hyd>d.hyd+1?`<p class="ys-s">Wettest dough: <b>${esc(d.wet.name)}</b> at ${r1(+d.wet.hyd)}%.</p>`:''}<p class="ys-s">${d.flour?`Favorite flour after bread flour: <b>${d.flour[0]}</b>, in ${d.flour[1]} ${d.flour[1]===1?'loaf':'loaves'}.`:'Bread flour, start to finish.'}</p>`);
  if(d.long&&d.long.h>0)s.push(`<p class="ys-k">Longest bake</p><b class="ys-big">${r1(d.long.h)} h</b><p class="ys-t">of fermentation</p><p class="ys-s">for <b>${esc(d.long.e.name)}</b>${has(d.long.e.bulk)&&has(d.long.e.proof)?`: ${esc(d.long.e.bulk)} h bulk and ${esc(d.long.e.proof)} h cold proof`:''}.</p>`);
  const b1=+store.get('ss.best',0)||0,b2=+store.get('ss.best2',0)||0;
  const tiles=[[d.ears,d.ears===1?'ear':'ears'],[d.feeds,'feedings for '+nm],[b1,'Feed the Starter best'],[b2,'Score the Loaf best']].filter(t=>t[0]>0);
  if(tiles.length)s.push(`<p class="ys-k">The little things</p><div class="ys-grid">${tiles.map(t=>`<div><b>${t[0]}</b><span>${t[1]}</span></div>`).join('')}</div>`);
  s.push(`<p class="ys-k">That's a wrap</p><b class="ys-mid">Here's to more bread in ${d.y+1}</b><p class="ys-s">${d.n} ${d.n===1?'loaf':'loaves'}${d.avg!=null?`, averaging ${r1(d.avg)} out of 5`:''}.</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-yshare>Share my year</button></div>`);
  return s}
let YB={d:null,s:[],i:0};
function yibOpen(y){YB.d=yearData(y||yibYear());YB.s=yibSlides(YB.d);YB.i=0;$('#yib').hidden=false;document.body.style.overflow='hidden';yibShow();$('#yib-x').focus()}
function yibClose(){$('#yib').hidden=true;document.body.style.overflow=''}
function yibShow(){const n=YB.s.length;YB.i=Math.max(0,Math.min(n-1,YB.i));
  $('#yib-bars').innerHTML=YB.s.map((_,i)=>`<i class="${i<=YB.i?'on':''}"></i>`).join('');
  const el=$('#yib-slide');el.className='ys c'+(YB.i%4);el.innerHTML=YB.s[YB.i];el.setAttribute('aria-label',`Slide ${YB.i+1} of ${n}`)}
$('#yib-slide').onclick=e=>{const b=e.target.closest('button');
  if(b){if(b.dataset.y){yibOpen(+b.dataset.y)}else if(b.hasAttribute('data-yshare'))yibCard(YB.d);return}
  const r=e.currentTarget.getBoundingClientRect();YB.i+=e.clientX-r.left<r.width/3?-1:1;yibShow()};
$('#yib-x').onclick=yibClose;
addEventListener('keydown',e=>{if($('#yib').hidden)return;if(e.key==='Escape')yibClose();if(e.key==='ArrowRight'){YB.i++;yibShow()}if(e.key==='ArrowLeft'){YB.i--;yibShow()}});
$('#yib-open').onclick=()=>yibOpen();$('#yib-nudge-go').onclick=()=>yibOpen();
function yibNudge(){const d=new Date(),y=yibYear(),on=(d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=15))&&L.some(e=>!e.ex&&String(e.date||'').startsWith(y+'-'));
  $('#yib-nudge').hidden=!on;if(on)$('#yib-nudge-t').textContent=`Your ${y} in bread is ready.`}
function yibCard(d){const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const c=cv.getContext('2d');
  c.fillStyle='#6b3414';c.fillRect(0,0,1080,1350);const R=rng(5);c.fillStyle='rgba(255,240,215,.08)';for(let i=0;i<400;i++){c.beginPath();c.arc(R()*1080,R()*1350,1+R()*2.5,0,7);c.fill()}
  c.textAlign='center';c.fillStyle='#fbe7c4';c.font='700 44px Nunito,sans-serif';c.fillText("Santiago's",540,150);
  c.fillStyle='#f2b552';c.font='800 210px "Baloo 2",sans-serif';c.fillText(String(d.y),540,330);
  c.fillStyle='#fbe7c4';c.font='800 72px "Baloo 2",sans-serif';c.fillText('in bread',540,410);
  const st=[['Loaves baked',String(d.n)],['Average rating',d.avg!=null?r1(d.avg)+' / 5':'–'],['Loaf of the year',d.best?d.best.name:'–'],['Average hydration',d.hyd!=null?Math.round(d.hyd)+'%':'–'],['Favorite flour',d.flour?d.flour[0]:'bread'],['Ears',String(d.ears||0)]];
  st.forEach((s,i)=>{const x=i%2?560:80,y=480+Math.floor(i/2)*250;c.fillStyle='#fbe7c4';c.beginPath();c.roundRect(x,y,440,220,36);c.fill();
    c.textAlign='left';c.fillStyle='#76604f';c.font='700 32px Nunito,sans-serif';c.fillText(s[0],x+36,y+64);
    c.fillStyle='#3a2412';let f=88;c.font=`800 ${f}px "Baloo 2",sans-serif`;while(c.measureText(s[1]).width>370&&f>40){f-=4;c.font=`800 ${f}px "Baloo 2",sans-serif`}
    let t=s[1];while(c.measureText(t).width>370&&t.length>4)t=t.slice(0,-2)+'…';c.fillText(t,x+36,y+170)});
  c.textAlign='center';c.fillStyle='#fff3e0';c.font='800 34px "Baloo 2",sans-serif';c.fillText('Sourdough Studio',540,1300);
  showShare(cv,`My ${d.y} in bread`,'Share your year')}
