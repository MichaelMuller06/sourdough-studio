/* Dough tab: hydration calculator, presets, water temperature, levain build, cup conversions. */
/* ---------- calculator ---------- */
const CF=['bread','ww','rye','water','starter','sh','salt'];
const PRESETS=[['First loaf',{bread:450,ww:50,rye:0,water:325,starter:100,sh:100,salt:10}],['Country loaf',{bread:400,ww:100,rye:0,water:350,starter:100,sh:100,salt:10}],['Open crumb',{bread:450,ww:50,rye:0,water:400,starter:100,sh:100,salt:11}],['Rye blend',{bread:300,ww:100,rye:100,water:360,starter:100,sh:100,salt:11}]];
let MY=store.get('ss.presets',[]);if(!Array.isArray(MY))MY=[];
let C=Object.assign({},PRESETS[1][1],store.get('ss.calc',{}));
const calcN=()=>{const sf=C.starter/(1+C.sh/100),sw=C.starter-sf,main=C.bread+C.ww+C.rye,flour=main+sf,water=C.water+sw;return{sf,sw,main,flour,water,hyd:flour?water/flour*100:0,inoc:main?C.starter/main*100:0,salt:flour?C.salt/flour*100:0,whole:flour?(C.ww+C.rye)/flour*100:0,dough:main+C.water+C.starter+C.salt}};
const word=h=>h<65?'Stiff and easy to handle, bagel country.':h<72?'Friendly to shape, with a soft, even crumb.':h<78?'A classic country loaf: open crumb, still easy to shape.':h<85?'Wet and lively. Wet your hands and go gentle on the folds.':'Ciabatta territory. It will barely hold a shape.';
function renderPresets(){$('#presets').innerHTML=PRESETS.map((p,i)=>`<button class="btn ghost sm" data-p="${i}">${p[0]}</button>`).join('')+MY.map((p,i)=>`<span style="display:inline-flex;align-items:center"><button class="btn sm dark" data-mp="${i}">${esc(p.n)}</button><button class="xp" data-mpx="${i}" aria-label="Delete preset ${esc(p.n)}">×</button></span>`).join('')}
function fillCalc(){CF.forEach(k=>$('#c-'+k).value=r1(C[k]))}
function readCalc(){CF.forEach(k=>{const v=num($('#c-'+k).value);C[k]=v!=null&&v>=0?v:0});store.set('ss.calc',C)}
const W0=Object.assign({ddt:78,room:70,flour:70,lev:76,mix:2,b:2},store.get('ss.calcx',{}));
const CUP={bread:120,ww:113,rye:106,water:236.6,starter:227};
function cups(g,per){const c=g/per;if(c<.25){const t=Math.round(c*16*2)/2;return t+' tbsp'}const q=Math.round(c*4),w=Math.floor(q/4),fr=['','¼','½','¾'][q%4];return (w?w+(fr?' '+fr:''):fr)+' cup'+(c>1.1?'s':'')}
function tsp(g,per){const t=Math.round(g/per*4)/4,w=Math.floor(t),fr={0:'',.25:'¼',.5:'½',.75:'¾'}[t-w];return (w?w+(fr?' '+fr:''):fr||'0')+' tsp'}
function renderCalc(){
  const n=calcN();
  $('#hyd-big').textContent=Math.round(n.hyd)+'%';$('#hyd-word').textContent=word(n.hyd);
  const st=[['Total flour',Math.round(n.flour)+' g'],['Total water',Math.round(n.water)+' g'],['Starter',r1(n.inoc)+'%'],['Salt',r1(n.salt)+'%'],['Whole grain',Math.round(n.whole)+'%'],['Dough weight',Math.round(n.dough)+' g']];
  $('#c-stats').innerHTML=st.map(s=>`<div class="stat"><small>${s[0]}</small><strong>${s[1]}</strong></div>`).join('');
  const m=n.main||1,rows=[['Bread flour',C.bread],['Whole wheat',C.ww],['Rye',C.rye],['Water',C.water],['Starter',C.starter],['Salt',C.salt]];
  $('#c-table').innerHTML=rows.map(r=>`<tr><td>${r[0]}</td><td class="n">${r1(r[1])} g</td><td class="n">${r1(r[1]/m*100)}%</td></tr>`).join('')+`<tr><td><b>Dough</b></td><td class="n"><b>${Math.round(n.dough)} g</b></td><td class="n">${r1(n.dough/m*100)}%</td></tr>`;
  const t=+$('#c-target').value,need=Math.max(0,t/100*n.flour-n.sw);
  $('#t-out').textContent=t+'%';$('#t-water').textContent=Math.round(need)+' g';
  // water temp
  const wt=Math.round(W0.ddt*4-W0.room-W0.flour-W0.lev-W0.mix);
  $('#w-out').textContent=wt+'°F';
  $('#w-note').textContent=wt>105?'water. That’s hot enough to stress the yeast, so warm up the room or starter instead.':wt<40?'water. Use ice water and chill the flour.':'water, from 4 × target minus room, flour, starter and mixing heat';
  // levain
  const b=W0.b,need2=C.starter*1.1,seed=need2/(1+b+b*C.sh/100);
  $('#lv-lede').textContent=`Makes the ${Math.round(C.starter)} g of starter this formula needs, plus 10% for the jar.`;
  $('#lv-ratio').innerHTML=[1,2,3,5].map(x=>`<button data-lb="${x}" aria-pressed="${x===b}">1:${x}:${x}</button>`).join('');
  $('#lv-out').innerHTML=[['Ripe starter',seed],['Flour',seed*b],['Water',seed*b*C.sh/100]].map(s=>`<div class="stat"><small>${s[0]}</small><strong>${Math.round(s[1])} g</strong></div>`).join('');
  $('#lv-note').textContent=`Ready in about ${r1(expPeak(b))} h at room temperature${F.some(f=>f.b===b&&f.peak)?', based on your feedings':''}. Use it at peak.`;
  // cups
  const cr=[['Bread flour',C.bread,'bread'],['Whole wheat',C.ww,'ww'],['Rye',C.rye,'rye'],['Water',C.water,'water'],['Starter',C.starter,'starter']].filter(r=>r[1]>0);
  $('#cups').innerHTML=cr.map(r=>`<tr><td>${r[0]}</td><td class="n">${Math.round(r[1])} g</td><td class="n">${cups(r[1],CUP[r[2]])}</td></tr>`).join('')+(C.salt>0?`<tr><td>Salt (table)</td><td class="n">${r1(C.salt)} g</td><td class="n">${tsp(C.salt,6)}</td></tr><tr><td>Salt (Diamond kosher)</td><td class="n">${r1(C.salt)} g</td><td class="n">${tsp(C.salt,3)}</td></tr>`:'');
  drawDough(n.hyd);renderRecipes();
}
function drawDough(h){
  const s=$('#dough');const W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;
  if(h==null)h=calcN().hyd;
  const k=(Math.min(95,Math.max(55,h))-55)/40,base=H-42,cx=W/2;
  const w=Math.min(W*.46,320)*(.5+k*.5),ht=Math.min(H*.72,190)*(1-k*.58);
  const R=rng(11);let dust='',bub='',grain='';
  for(let i=0;i<70;i++)dust+=`<circle cx="${R()*W}" cy="${base+R()*(H-base)}" r="${.6+R()*1.6}" fill="#fffaf0" opacity="${.4+R()*.5}"/>`;
  for(let i=0;i<6;i++)grain+=`<path d="M0 ${base+8+i*7} Q ${W/2} ${base+4+i*7+R()*6} ${W} ${base+8+i*7}" stroke="#9c6a3a" stroke-width="1" fill="none" opacity=".35"/>`;
  const nb=2+Math.round(k*12),R2=rng(5);
  for(let i=0;i<nb;i++){const a=(R2()-.5)*1.6*w,y=base-ht*(.2+R2()*.6)*(1-Math.abs(a)/w*.6);bub+=`<circle cx="${cx+a}" cy="${y}" r="${2+R2()*(3+k*6)}" fill="#fff6e3" stroke="#d4b07a" stroke-width="1.2" opacity=".9"/>`}
  const p=(sx,sy)=>`M${cx-w*sx} ${base}C${cx-w*sx} ${base-ht*sy*.9} ${cx-w*sx*.45} ${base-ht*sy} ${cx} ${base-ht*sy}C${cx+w*sx*.45} ${base-ht*sy} ${cx+w*sx} ${base-ht*sy*.9} ${cx+w*sx} ${base}Z`;
  s.innerHTML=`<defs><linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbeed2"/><stop offset="1" stop-color="#e2c48f"/></linearGradient><linearGradient id="wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8925a"/><stop offset="1" stop-color="#a8743d"/></linearGradient></defs>
  <rect x="0" y="${base-4}" width="${W}" height="${H-base+4}" fill="url(#wd)"/>${grain}
  <ellipse cx="${cx+8}" cy="${base+2}" rx="${w*1.02}" ry="${8+k*4}" fill="#6b3a12" opacity=".35"/>
  <path d="${p(1,1)}" fill="url(#dg)" stroke="#c9a46a" stroke-width="1.5"/>
  <path d="${p(.42,.78)}" fill="#fffaf0" opacity=".4" transform="translate(${-w*.3} 0)"/>
  ${bub}${dust}`;
}
$('#v-calc').addEventListener('input',e=>{const id=e.target.id||'';if(id==='c-target'){renderCalc();return}if(id.startsWith('c-')){readCalc();renderCalc();return}
  if(id.startsWith('w-')){const k=id.slice(2),v=num(e.target.value);if(v!=null){W0[k]=v;store.set('ss.calcx',W0);renderCalc()}}});
$('#w-mix').onchange=e=>{W0.mix=+e.target.value;store.set('ss.calcx',W0);renderCalc()};
$('#lv-ratio').onclick=e=>{const b=e.target.closest('[data-lb]');if(!b)return;W0.b=+b.dataset.lb;store.set('ss.calcx',W0);renderCalc()};
$('#presets').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.p!=null)C=Object.assign({},PRESETS[b.dataset.p][1]);
  else if(b.dataset.mp!=null)C=Object.assign({},MY[b.dataset.mp].v);
  else if(b.dataset.mpx!=null){const i=+b.dataset.mpx,[gone]=MY.splice(i,1);store.set('ss.presets',MY);renderPresets();toast('Deleted '+gone.n,()=>{MY.splice(i,0,gone);store.set('ss.presets',MY);renderPresets()});return}
  else return;
  store.set('ss.calc',C);fillCalc();renderCalc()};
$('#pr-add').onclick=()=>{$('#pr-form').hidden=false;$('#pr-name').focus()};
$('#pr-form').onsubmit=e=>{e.preventDefault();const n=$('#pr-name').value.trim();if(!n)return;MY.push({n,v:Object.assign({},C)});store.set('ss.presets',MY);$('#pr-name').value='';$('#pr-form').hidden=true;renderPresets();toast('Saved "'+n+'"')};
$$('[data-scale]').forEach(b=>b.onclick=()=>{const f=+b.dataset.scale;['bread','ww','rye','water','starter','salt'].forEach(k=>C[k]=r1(C[k]*f));store.set('ss.calc',C);fillCalc();renderCalc()});
$('#t-use').onclick=()=>{const n=calcN();C.water=Math.round(Math.max(0,+$('#c-target').value/100*n.flour-n.sw));store.set('ss.calc',C);fillCalc();renderCalc();toast('Water set to '+C.water+' g')};
['ddt','room','flour','lev'].forEach(k=>$('#w-'+k).value=W0[k]);$('#w-mix').value=String(W0.mix===24?24:2);
const calcRO=new ResizeObserver(()=>drawDough());calcRO.observe($('#dough'));
