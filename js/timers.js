/* Timers tab: stretch-and-folds, bulk clock, quick timers, alarms, baking mode. */
/* ---------- timers ---------- */
let T=Object.assign({sets:4,interval:30,done:0,end:null,left:null,rung:false,bulk:null,temp:76,list:[]},store.get('ss.timers',{}));
if(T.unit==='°C'&&T.temp!=null){T.temp=Math.round(T.temp*9/5+32)}T.unit='°F';
const saveT=()=>store.set('ss.timers',T);
const QP=[['Autolyse',45],['Bench rest',30],['Final proof',60],['Bake, lid on',20],['Bake, lid off',25],['Cool before slicing',60]];
$('#qt-pre').innerHTML=QP.map((q,i)=>`<button class="btn ghost sm" data-q="${i}">${q[0]} · ${q[1]}m</button>`).join('');
let actx=null,alarms=[],beepT=0;
function unlockAudio(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume()}catch(e){}}
addEventListener('pointerdown',unlockAudio);
function tone(f,d,v=.15){if(!actx)return;try{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(v,actx.currentTime);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+d);o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+d)}catch(e){}}
function ringLoop(){clearTimeout(beepT);if(!alarms.length)return;tone(880,.18);setTimeout(()=>tone(1175,.25),200);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}beepT=setTimeout(ringLoop,1400)}
function alarm(key,title,sub){if(alarms.some(a=>a.key===key))return;alarms.push({key,title,sub});showAlarm();ringLoop();
  try{if(window.Notification&&Notification.permission==='granted')new Notification(title,{body:sub,icon:'icon-192.png'})}catch(e){}}
function showAlarm(){const a=alarms[0];$('#alarm').hidden=!a;if(a){$('#al-t').textContent=a.title;$('#al-s').textContent=a.sub}}
$('#al-x').onclick=()=>{const a=alarms.shift();if(a&&a.key.startsWith('t:')){T.list=T.list.filter(t=>'t:'+t.id!==a.key);saveT();renderTimers()}showAlarm();if(!alarms.length)clearTimeout(beepT)};
function clearAlarm(key){alarms=alarms.filter(a=>a.key!==key);showAlarm()}
const bulkHours=()=>{let t=num($('#b-temp').value);if(t==null)return null;t=(t-32)*5/9;const X=[20,22,24,26,28],Y=[8,6.5,5,4,3.5];if(t<=20)return 8;if(t>=28)return 3.5;for(let i=0;i<4;i++)if(t<=X[i+1])return Y[i]+(Y[i+1]-Y[i])*(t-X[i])/2;return 5};
function renderTimers(){
  const now=Date.now(),iv=T.interval*MIN;
  const remain=T.end!=null?T.end-now:T.left!=null?T.left:iv;
  const ringing=T.end!=null&&remain<=0,all=T.done>=T.sets;
  $('#o-sets').textContent=T.sets;$('#o-int').textContent=T.interval+' min';
  $('#d-time').textContent=all?'Done':ringing?'Fold!':mmss(remain);
  $('#d-top').textContent=all?'All '+T.sets+' sets':'Next: set '+(T.done+1);
  $('#d-sub').textContent=all?'let it bulk':ringing?'time to fold':T.end!=null?'counting down':T.left!=null?'paused':'ready';
  $('#dial').style.setProperty('--p',all?1:Math.min(1,Math.max(0,1-remain/iv)));
  $('#dial').classList.toggle('ring',ringing);
  $('#folds').innerHTML=Array.from({length:T.sets},(_,i)=>`<button class="fold${i<T.done?' on':''}" data-f="${i}" aria-label="Set ${i+1}${i<T.done?' done':''}">${i+1}</button>`).join('');
  $('#sf-go').textContent=T.end!=null&&!ringing?'Pause':T.left!=null?'Resume':'Start';
  $('#sf-go').disabled=all||ringing;
  if(T.bulk){$('#bulk-el').textContent=hm(now-T.bulk)+' in bulk';$('#bulk-since').textContent='Started at '+fmtT(T.bulk);$('#bulk-btn').textContent='Reset bulk clock'}
  else{$('#bulk-el').textContent='Not started';$('#bulk-since').textContent='Starts with your first fold timer, or tap the button.';$('#bulk-btn').textContent='Start bulk clock'}
  const bh=bulkHours();$('#bulk-est').innerHTML=bh?`About <b>${r1(bh)} h</b> at this temperature with ~20% starter. Watch the dough, not the clock: look for 50 to 75% rise, a domed top and bubbles on the sides.`:'';
  $('#qt-list').innerHTML=T.list.length?T.list.map(t=>{const r=t.end!=null?t.end-now:t.left,done=r<=0;return`<div class="tim${done?' done':''}"><div><div style="font-weight:800">${esc(t.name)}</div><b>${done?'Done!':mmss(r)}</b></div><div class="row" style="justify-content:flex-end"><button class="btn ghost sm" data-tp="${t.id}">${done?'Clear':t.end!=null?'Pause':'Resume'}</button>${!done&&t.end!=null?`<button class="btn ghost sm" data-tc="${t.id}">Calendar</button>`:''}<button class="btn ghost sm" data-tx="${t.id}" aria-label="Remove">✕</button></div><div class="bar"><i style="width:${Math.min(100,Math.max(0,(1-r/t.dur)*100))}%"></i></div></div>`}).join(''):'<div class="empty">No timers running. Tap a preset to start one.</div>';
}
function nextUp(){const now=Date.now();let best=null;
  if(T.end!=null&&T.done<T.sets)best={n:'Fold '+(T.done+1),t:T.end,kind:'sf'};
  T.list.forEach(t=>{if(t.end!=null&&(!best||t.end<best.t))best={n:t.name,t:t.end,kind:'t',id:t.id}});
  if(!best&&P.active){const s=planSteps().find(s=>s.t>now&&!P.done[s.k]);if(s)best={n:s.n,t:s.t,kind:'plan',d:s.d,k:s.k}}
  return best}
function headerChip(){const now=Date.now(),b=nextUp(),c=$('#hchip');c.hidden=!b;if(!b)return;const r=b.t-now;
  c.textContent=r<=0?b.n+' now!':r<HR?b.n+' in '+mmss(r):b.n+' at '+fmtT(b.t);c.href=b.kind==='plan'?'#plan':'#timers'}
let tickN=0;
function tick(){
  const now=Date.now();tickN++;
  if(T.end!=null&&T.end<=now&&!T.rung&&T.done<T.sets){T.rung=true;saveT();alarm('sf','Fold time!','Do set '+(T.done+1)+' of '+T.sets+', then tap Fold done.')}
  T.list.forEach(t=>{if(t.end!=null&&t.end<=now&&!t.rung){t.rung=true;saveT();alarm('t:'+t.id,t.name+' is done',t.dur/MIN+' minute timer finished.')}});
  if(P.active){let ch=false;planSteps().forEach(s=>{if(s.t<=now&&!P.rung[s.k]){P.rung[s.k]=true;ch=true;if(now-s.t<15*MIN&&!P.done[s.k])alarm('p:'+s.k,s.n,s.k==='out'?'Then log this loaf from the Plan tab.':s.d)}});if(ch){saveP();if(!$('#v-plan').hidden)renderPlan()}}
  headerChip();if(!$('#v-timers').hidden)renderTimers();
  if(tickN%20===0&&!$('#v-plan').hidden){renderStarter();renderPlan()}
  if(!$('#bm').hidden)renderBM();
}
$('#v-timers').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const now=Date.now();
  if(b.dataset.st){const k=b.dataset.st,d=+b.dataset.d;T[k]=k==='sets'?Math.min(8,Math.max(1,T[k]+d)):Math.min(120,Math.max(5,T[k]+d));if(k==='sets')T.done=Math.min(T.done,T.sets)}
  else if(b.id==='sf-go'){if(T.end!=null){T.left=Math.max(0,T.end-now);T.end=null}else{if(!T.bulk)T.bulk=now;T.end=now+(T.left??T.interval*MIN);T.left=null;T.rung=false}}
  else if(b.id==='sf-fold'){foldDone();return}
  else if(b.id==='sf-reset'){T.done=0;T.end=null;T.left=null;T.rung=false;clearAlarm('sf')}
  else if(b.id==='sf-ics'){if(T.end==null||T.done>=T.sets){toast('Start the fold timer first');return}saveIcs('stretch-and-folds',Array.from({length:T.sets-T.done},(_,i)=>({start:T.end+i*T.interval*MIN,title:'Stretch and fold, set '+(T.done+1+i),desc:'Wet your hands and do a set.'})));return}
  else if(b.dataset.f!=null){const i=+b.dataset.f;T.done=i<T.done?i:i+1}
  else if(b.id==='bulk-btn'){T.bulk=T.bulk?null:now}
  else if(b.id==='bm-open'){openBM();return}
  else if(b.dataset.q!=null){const q=QP[b.dataset.q];T.list.push({id:now,name:q[0],dur:q[1]*MIN,end:now+q[1]*MIN,left:null,rung:false})}
  else if(b.dataset.tp){const t=T.list.find(x=>x.id==b.dataset.tp);if(t){const r=t.end!=null?t.end-now:t.left;if(r<=0){T.list=T.list.filter(x=>x!==t);clearAlarm('t:'+t.id)}else if(t.end!=null){t.left=r;t.end=null}else{t.end=now+t.left;t.left=null}}}
  else if(b.dataset.tc){const t=T.list.find(x=>x.id==b.dataset.tc);if(t&&t.end)saveIcs('timer',[{start:t.end,title:t.name+' is done',desc:'Sourdough Studio timer'}]);return}
  else if(b.dataset.tx){T.list=T.list.filter(x=>x.id!=b.dataset.tx);clearAlarm('t:'+b.dataset.tx)}
  else return;
  saveT();renderTimers();headerChip();
});
function foldDone(){const now=Date.now();if(!T.bulk)T.bulk=now;T.done=Math.min(T.sets,T.done+1);clearAlarm('sf');if(P.session){P.session.folds=T.done;if(T.done>=T.sets)P.done.folds=now;saveP()}T.rung=false;T.left=null;T.end=T.done<T.sets?now+T.interval*MIN:null;
  if(T.done>=T.sets){S.folds++;saveS();checkBadges();toast('All folds done. Let it bulk.')}saveT();renderTimers();headerChip();if(!$('#bm').hidden)renderBM()}
$('#qt-form').onsubmit=e=>{e.preventDefault();const m=num($('#qt-min').value);if(!m||m<=0)return;const now=Date.now();T.list.push({id:now,name:$('#qt-name').value.trim()||m+' min timer',dur:m*MIN,end:now+m*MIN,left:null,rung:false});$('#qt-name').value='';saveT();renderTimers()};
$('#b-temp').value=T.temp??'';
$('#b-temp').oninput=()=>{T.temp=num($('#b-temp').value);saveT();renderTimers()};
let lock=null;
async function wake(on,quiet){try{if(on){lock=await navigator.wakeLock.request('screen');$('#wake').textContent='Screen stays on';lock.addEventListener('release',()=>{if(!document.hidden){lock=null;$('#wake').textContent='Keep screen on'}})}else{await lock?.release();lock=null;$('#wake').textContent='Keep screen on'}}catch(e){if(!quiet)toast('This browser can’t keep the screen on')}}
$('#wake').onclick=()=>wake(!lock);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(lock||!$('#bm').hidden))wake(true,true);if(document.hidden){game.pause();lame.pause()}});
if(window.Notification&&Notification.permission==='default'){$('#notif').hidden=false;$('#notif').onclick=async()=>{try{await Notification.requestPermission()}catch(e){}$('#notif').hidden=true}}
/* baking mode */
function renderBM(){const b=nextUp(),now=Date.now(),a=$('#bm-act');
  if(readyToLog()&&(!b||b.kind==='plan')){$('#bm-label').textContent='Bread\u2019s out!';$('#bm-time').textContent=fmtT(P.done.out||P.ready);$('#bm-sub').textContent='Let it cool, then log it while it\u2019s fresh.';a.textContent='Log this loaf';a.dataset.a='log';return}
  if(!b){$('#bm-label').textContent='Nothing running';$('#bm-time').textContent='--:--';$('#bm-sub').textContent='Start a fold timer, a quick timer or a plan.';a.textContent='Start folds';a.dataset.a='start';return}
  const r=b.t-now;$('#bm-label').textContent=b.n;$('#bm-time').textContent=r<=0?'Now!':r>=HR*10?fmtT(b.t):mmss(r);
  $('#bm-sub').textContent=b.kind==='sf'?'Set '+(T.done+1)+' of '+T.sets:b.kind==='plan'?b.d:'Quick timer';
  if(b.kind==='sf'){a.textContent='Fold done';a.dataset.a='fold'}else if(b.kind==='t'){a.textContent=r<=0?'Clear timer':'Pause';a.dataset.a='t';a.dataset.id=b.id}else{a.textContent=b.k==='mix'&&!P.session?'Mixing now':'Mark done';a.dataset.a='pdone';a.dataset.k=b.k}}
function openBM(){$('#bm').hidden=false;renderBM();wake(true,true)}
$('#bm-x').onclick=()=>{$('#bm').hidden=true;if(lock)wake(false)};
$('#bm-act').onclick=e=>{const d=e.currentTarget.dataset;
  if(d.a==='fold')foldDone();
  else if(d.a==='start'){if(T.done>=T.sets)T.done=0;if(!T.bulk)T.bulk=Date.now();T.end=Date.now()+T.interval*MIN;T.left=null;T.rung=false;saveT();renderBM()}
  else if(d.a==='t'){const t=T.list.find(x=>x.id==d.id);if(t){if(t.end-Date.now()<=0){T.list=T.list.filter(x=>x!==t);clearAlarm('t:'+t.id)}else{t.left=t.end-Date.now();t.end=null}saveT();renderBM()}}
  else if(d.a==='pdone'){const k=d.k;if(k==='mix'&&!P.session){bakeNow();return}P.done[k]=Date.now();P.rung[k]=true;clearAlarm('p:'+k);saveP();renderPlan();renderBM()}
  else if(d.a==='log'){$('#bm').hidden=true;if(lock)wake(false);openForm(sessionLog())}
  else{$('#bm').hidden=true;location.hash='plan'}};
