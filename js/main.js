/* Welcome note, tab routing and start-up. Loaded last. */
/* ---------- welcome ---------- */
function openWelcome(){try{$('#welcome').showModal()}catch(e){$('#welcome').setAttribute('open','')}}
$('#welcome-x').onclick=()=>{$('#welcome').close();store.set('ss.welcomed',1)};
$('#welcome').addEventListener('close',()=>store.set('ss.welcomed',1));
$('#gift').onclick=openWelcome;

/* ---------- routing + boot ---------- */
const TABS=['plan','calc','timers','log','recipes','game'];
function show(t){if(!TABS.includes(t))t=store.get('ss.tab','plan');if(!TABS.includes(t))t='plan';store.set('ss.tab',t);
  $$('.view').forEach(v=>v.hidden=v.id!=='v-'+t);$$('.tabs a').forEach(a=>a.setAttribute('aria-current',a.dataset.t===t?'page':'false'));
  if(t!=='game'){game.pause();lame.pause()}
  if(t==='calc')drawDough();if(t==='timers')renderTimers();if(t==='plan'){renderStarter();renderPlan()}if(t==='log')drawCharts();if(t==='game')showGame(gSel)}
addEventListener('hashchange',()=>show(location.hash.slice(1)));
renderPresets();fillCalc();renderCalc();renderStarter();fillPlan();renderPlan();renderLog();renderTimers();checkBadges(true);headerChip();
show(location.hash.slice(1));
setInterval(tick,500);tick();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{game.draw();lame.draw()});
if(!store.get('ss.welcomed',0))setTimeout(openWelcome,300);
if('serviceWorker' in navigator&&window.top===window&&/^https?:$/.test(location.protocol)){navigator.serviceWorker.register('sw.js').catch(()=>{})}
