/* Shared helpers: storage, formatting, toasts, stats and calendar (.ics) export. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rng=seed=>{let s=Math.abs(Math.floor(seed))%2147483647||1;return()=>(s=s*16807%2147483647)/2147483647};
const hash=str=>{let h=7;for(const c of String(str))h=(h*31+c.charCodeAt(0))%2147483647;return h};
const r1=n=>Math.round(n*10)/10;
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:null};
const pad=n=>String(n).padStart(2,'0');
const HR=3600000,MIN=60000;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const fmtDate=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):''};
const fmtT=ms=>new Date(ms).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const fmtDay=ms=>new Date(ms).toLocaleDateString(undefined,{weekday:'short'});
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+':'+pad(m)+':'+pad(s%60):pad(m)+':'+pad(s%60)};
const hm=ms=>{const m=Math.max(0,Math.floor(ms/MIN));return Math.floor(m/60)+'h '+pad(m%60)+'m'};
const loafSvg=on=>`<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M2 19C2 9 8 4 16 4s14 5 14 15c0 2-3 3-14 3S2 21 2 19z" fill="${on?'#d9903f':'none'}" stroke="${on?'#8a4a20':'currentColor'}" stroke-width="2" opacity="${on?1:.35}"/>${on?'<path d="M10 8c4 2 7 6 8 11" stroke="#fbe7c4" stroke-width="2" fill="none" stroke-linecap="round"/>':''}</svg>`;
let toastFn=null,toastTimer=0;
function toast(msg,undo){$('#toast-t').textContent=msg;$('#toast-b').hidden=!undo;toastFn=undo||null;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,6000)}
$('#toast-b').onclick=()=>{toastFn&&toastFn();$('#toast').hidden=true};
const S=Object.assign({folds:0,plans:0},store.get('ss.stats',{}));const saveS=()=>store.set('ss.stats',S);

/* calendar alerts (.ics) */
function ics(evs){const f=ms=>{const d=new Date(ms);return d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+'T'+pad(d.getUTCHours())+pad(d.getUTCMinutes())+'00Z'};const e=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sourdough Studio//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
  evs.forEach((v,i)=>L.push('BEGIN:VEVENT','UID:'+v.start+'-'+i+'-'+hash(v.title)+'@sourdough-studio','DTSTAMP:'+f(Date.now()),'DTSTART:'+f(v.start),'DTEND:'+f(v.start+(v.mins||10)*MIN),'SUMMARY:'+e(v.title),'DESCRIPTION:'+e(v.desc||''),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e(v.title),'TRIGGER:PT0S','END:VALARM','END:VEVENT'));
  L.push('END:VCALENDAR');return L.join('\r\n')}
function saveIcs(name,evs){evs=evs.filter(v=>v.start>Date.now());if(!evs.length){toast('Nothing coming up to add');return}
  try{const u=URL.createObjectURL(new Blob([ics(evs)],{type:'text/calendar'}));const a=document.createElement('a');a.href=u;a.download=name+'.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);toast('Open it and tap "Add All" to get lock-screen alerts')}catch(e){toast('Calendar alerts aren’t available in this browser')}}
