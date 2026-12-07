/* Plan tab, upper half: bake-day planner, "Bake now" and the bake session.
   A plan is worked backwards from P.ready (bread out of the oven).
   While a plan runs, P.done records when each step really happened (by step key),
   and P.session holds the formula snapshot, so the crumb log can fill itself in. */
const nextSat=()=>{const d=new Date();d.setHours(10,0,0,0);d.setDate(d.getDate()+((6-d.getDay()+7)%7||7));return d.getTime()};
let P=Object.assign({ready:nextSat(),peak:null,auto:45,bulk:5,cold:14,active:false,rung:{},done:{},session:null,logged:false},store.get('ss.plan',{}));
if(Array.isArray(P.rung))P.rung={};               // older versions stored this as an array
if(!P.done||typeof P.done!=='object')P.done={};
if(!P.active&&P.ready<Date.now())P.ready=nextSat();
const saveP=()=>store.set('ss.plan',P);
const toLocalInput=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
const fromLocalInput=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime():null};
const BAKE_DESC='500°F lid on 20 min, 450°F lid off 25 min';

/* Time from mixing to bread out of the oven, for the current settings */
const mixToOut=()=>P.bulk*HR+30*MIN+(P.cold>0?P.cold*HR:90*MIN)+45*MIN;

function planSteps(){
  const peak=P.peak||expPeak(SF.b),end=P.ready,bake=end-45*MIN,pre=bake-60*MIN,cold=P.cold>0;
  const shape=cold?bake-P.cold*HR:bake-90*MIN,preshape=shape-30*MIN,mix=preshape-P.bulk*HR,auto=mix-P.auto*MIN,feed=mix-peak*HR;
  const st=[
   {k:'feed',t:feed,n:'Feed '+starterName,d:`Build your levain (1:${SF.b}:${SF.b}). It should peak in about ${r1(peak)} h.`,act:1},
   P.auto>0&&{k:'auto',t:auto,n:'Autolyse',d:'Mix just the flour and water. Cover and let it rest.',act:1},
   {k:'mix',t:mix,n:'Mix in starter and salt',d:'Pinch and fold until it comes together. Bulk ferment starts now.',act:1},
   {k:'folds',t:mix+T.interval*MIN,n:`Stretch and folds (${T.sets} sets)`,d:`One set every ${T.interval} min, ending around ${fmtT(mix+T.sets*T.interval*MIN)}. Then leave it alone.`,act:1},
   {k:'pre',t:preshape,n:'Pre-shape',d:'Tip it out and round it gently. Bench rest 30 min.',act:1},
   {k:'shape',t:shape,n:cold?'Shape and into the fridge':'Shape',d:cold?`Into the banneton and the fridge for about ${P.cold} h.`:'Into the banneton for a 90 min counter proof.',act:1},
   {k:'heat',t:pre,n:'Preheat to 500°F',d:'Dutch oven in, lid on, for a full hour.',act:1},
   {k:'bake',t:bake,n:'Score and bake',d:'Lid on 20 min at 500°F, then lid off 25 min at 450°F.',act:1},
   {k:'out',t:end,n:'Out of the oven',d:'Cool on a rack. Listen for the crackle.',act:1},
   {k:'slice',t:end+60*MIN,n:'Slice!',d:'At least an hour of cooling sets the crumb.',act:0}].filter(Boolean);
  return st.map(s=>Object.assign(s,{night:s.act&&(new Date(s.t).getHours()>=23||new Date(s.t).getHours()<6)}));
}
const stepTime=k=>{const s=planSteps().find(x=>x.k===k);return s?s.t:null};
const markRung=()=>{const now=Date.now();P.rung={};planSteps().forEach(s=>{if(s.t<=now)P.rung[s.k]=true})};
/* The bread is out and the loaf hasn't been logged yet */
const readyToLog=()=>!!(P.active&&P.session&&!P.logged&&(P.done.out||Date.now()>=P.ready));

function fillPlan(){$('#p-ready').value=toLocalInput(P.ready);$('#p-peak').value=r1(P.peak||expPeak(SF.b));$('#p-auto').value=P.auto;$('#p-bulk').value=P.bulk;$('#p-cold').value=P.cold}
function renderPlan(){
  const steps=planSteps(),now=Date.now();let cur=-1;steps.forEach((s,i)=>{if(s.t<=now)cur=i});
  $('#p-list').innerHTML=steps.map((s,i)=>{
    const done=P.done[s.k],btn=P.active&&s.act?(done?`<span class="done">Done ${fmtT(done)}</span>`:`<button class="btn ghost sm" data-pd="${s.k}">${s.k==='mix'&&!P.session?'Mixing now':'Done'}</button>`):'';
    return `<div class="srow${P.active&&i<cur?' past':''}${P.active&&i===cur?' now':''}"><div class="tm"><span>${fmtDay(s.t)}</span><b>${fmtT(s.t)}</b></div><div><div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:start"><h3>${esc(s.n)}</h3>${btn}</div><p>${esc(s.d)}</p>${s.night&&!P.active?'<span class="night">Middle of the night. Try moving the time or changing the cold proof.</span>':''}</div></div>`}).join('');
  $('#p-status').textContent=P.active?(cur>=steps.length-1?'Plan finished':'Plan running'):'';
  $('#p-go').textContent=P.active?'Stop plan':'Start this plan';
  $('#p-now-box').hidden=!!P.session;$('#p-now-m-box').hidden=!!P.session;
  $('#p-logbar').hidden=!readyToLog();
  if(steps[0].t<now&&!P.active)$('#p-hint').textContent='The first step is already in the past. Pick a later time, or tap Bake now if you’re mixing today.';
  else $('#p-hint').textContent='Set cold proof to 0 for a same-day bake with a 90-minute counter proof.';
}
$('#v-plan').addEventListener('change',e=>{const id=e.target.id;if(!id||!id.startsWith('p-'))return;
  if(id==='p-ready'){const t=fromLocalInput(e.target.value);if(t)P.ready=t}
  else{const v=num(e.target.value);if(v==null||v<0)return;if(id==='p-peak')P.peak=v||null;if(id==='p-auto')P.auto=v;if(id==='p-bulk')P.bulk=Math.max(1,v);if(id==='p-cold')P.cold=v;
    if(P.session&&id!=='p-peak'&&id!=='p-auto')P.ready=P.session.mix+mixToOut()}  // keep a running bake anchored to when he mixed
  if(P.active)markRung();saveP();renderPlan()});
$('#p-go').onclick=()=>{if(P.active){P.active=false;P.session=null;P.done={}}else{P.active=true;P.done={};P.session=null;P.logged=false;markRung();S.plans++;saveS();checkBadges();toast('Plan started. Alarms ring while the app is open.')}saveP();renderPlan();headerChip()};
$('#p-ics').onclick=()=>saveIcs('bake-day',planSteps().map(s=>({start:s.t,title:s.n,desc:s.d})));

/* "Bake now": he is mixing right now. Shift the plan so mixing is now, start the bulk clock
   and fold timers, remember the formula for the log, and open baking mode. */
function bakeNow(){
  const now=Date.now(),n=calcN(),f=n.main||1;
  const flours=[['bread',C.bread],['whole wheat',C.ww],['rye',C.rye]].filter(p=>p[1]>0).map(p=>Math.round(p[1]/f*100)+'% '+p[0]).join(', ');
  if(!P.active){S.plans++;saveS()}
  P.ready=now+mixToOut();P.active=true;P.logged=false;
  P.done=Object.assign({},P.done,{mix:now});
  P.session={mix:now,hyd:r1(n.hyd),inoc:r1(n.inoc),flours,folds:0};
  markRung();saveP();
  T.done=0;T.bulk=now;T.end=now+T.interval*MIN;T.left=null;T.rung=false;clearAlarm('sf');saveT();
  fillPlan();renderPlan();renderTimers();headerChip();checkBadges();openBM();
  toast('Bulk clock and fold timers started');
}
$('#p-now').onclick=bakeNow;$('#p-now-m').onclick=bakeNow;
$('#p-list').addEventListener('click',e=>{const b=e.target.closest('[data-pd]');if(!b)return;const k=b.dataset.pd;
  if(k==='mix'&&!P.session){bakeNow();return}
  P.done[k]=Date.now();P.rung[k]=true;clearAlarm('p:'+k);saveP();renderPlan();
  if(k==='out')toast('Bread’s out! Log it when you’ve had a look at the crumb.')});
$('#p-log').onclick=()=>openForm(sessionLog());

/* What the log form should start with for this bake. Uses real times where he tapped Done. */
function sessionLog(){
  const s=P.session;if(!s)return null;
  const at=k=>P.done[k]||stepTime(k),bulkH=r1(((at('pre')||Date.now())-s.mix)/HR);
  const coldH=P.cold>0?r1(((at('bake')||Date.now())-(at('shape')||Date.now()))/HR):0;
  const d=new Date(P.done.out||P.ready);
  return {name:'',date:d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),flours:s.flours,hyd:s.hyd,inoc:s.inoc,dtemp:T.temp??'',bulk:bulkH,proof:coldH,temp:BAKE_DESC,
    notes:`${s.folds||T.done} sets of stretch and folds.`,fromSession:true};
}
/* Called by the log form after a session loaf is saved */
function endSession(){P.logged=true;P.active=false;P.session=null;P.done={};saveP();renderPlan();headerChip()}
