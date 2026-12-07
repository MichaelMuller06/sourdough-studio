/* Badges and the jar styles they unlock. */
/* ---------- badges ---------- */
const BADGES=[
 ['first','First loaf','Logged your first bake',c=>c.R.length>=1],
 ['ten','Ten loaves','Logged 10 bakes',c=>c.R.length>=10],
 ['quarter','Bread machine','Logged 25 bakes',c=>c.R.length>=25],
 ['wet','Wet and wild','Baked at 80% hydration or more',c=>c.R.some(e=>+e.hyd>=80)],
 ['rye','Rye survivor','Baked with rye',c=>c.R.some(e=>/rye/i.test(e.flours||''))],
 ['ear','Got an ear','Ticked "Got an ear" on a loaf',c=>c.R.some(e=>e.ear)],
 ['five','Bakery window','Rated a loaf 5 out of 5',c=>c.R.some(e=>+e.rating===5)],
 ['keeper','Starter keeper','Logged 7 feedings',c=>F.length>=7],
 ['peak','Peak watcher','Recorded a starter peak',c=>F.some(f=>f.peak)],
 ['folds','Fold master','Finished every set of folds',c=>S.folds>=1],
 ['planner','Planner','Started a bake-day plan',c=>S.plans>=1],
 ['feeder','Starter whisperer','Scored 100 in Feed the Starter',c=>(+store.get('ss.best',0)||0)>=100],
 ['lame','Steady hand','Scored 400 in Score the Loaf',c=>(+store.get('ss.best2',0)||0)>=400]];
const JARS=[['Classic jar',0],['Mason jar',3],['Holiday gingham',6],['Golden clamp jar',9]];
let BG=store.get('ss.badges',{});if(!BG||typeof BG!=='object')BG={};
function checkBadges(quiet){const c={R:L.filter(e=>!e.ex)},got=[];BADGES.forEach(b=>{if(!BG[b[0]]&&b[3](c)){BG[b[0]]=Date.now();got.push(b[1])}});
  if(got.length){store.set('ss.badges',BG);if(!quiet)toast('Badge unlocked: '+got.join(', '))}renderBadges()}
const medal=on=>`<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M14 2h6l4 12h-6zM30 2h-6l-4 12h6z" fill="${on?'#d2412a':'#bba691'}"/><circle cx="22" cy="27" r="14" fill="${on?'#f2b552':'#d9cbb8'}" stroke="${on?'#a8561f':'#a8998a'}" stroke-width="2.5"/><path d="M15 31c0-6 3-10 7-10s7 4 7 10c0 1-2 1.5-7 1.5S15 32 15 31z" fill="${on?'#d9903f':'#bba691'}"/>${on?'':'<rect x="18" y="24" width="8" height="7" rx="1.5" fill="#8a7a6a"/><path d="M19.5 24v-2a2.5 2.5 0 0 1 5 0v2" stroke="#8a7a6a" stroke-width="1.8" fill="none"/>'}</svg>`;
function renderBadges(){const n=Object.keys(BG).length;
  $('#badges').innerHTML=BADGES.map(b=>`<div class="badge${BG[b[0]]?'':' locked'}">${medal(!!BG[b[0]])}<div><b>${b[1]}</b><span>${b[2]}</span></div></div>`).join('');
  const nxt=JARS.find(j=>j[1]>n);$('#b-sum').textContent=`${n} of ${BADGES.length} earned.`+(nxt?` ${nxt[1]-n} more unlock the ${nxt[0].toLowerCase()} in Feed the Starter.`:' Every jar is unlocked.');
  const cur=+store.get('ss.jar',0)||0;$('#g-jar').innerHTML=JARS.map((j,i)=>`<option value="${i}" ${j[1]>n?'disabled':''} ${i===cur?'selected':''}>${j[0]}${j[1]>n?' · '+j[1]+' badges':''}</option>`).join('')}
$('#g-jar').onchange=e=>{store.set('ss.jar',+e.target.value);game.draw()};
