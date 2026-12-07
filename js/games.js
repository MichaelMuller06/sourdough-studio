/* Games tab: Feed the Starter and Score the Loaf. */
/* ---------- games ---------- */
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
function fit(cv,ctx,LW,LH){const box=cv.parentElement;const avail=Math.max(260,innerHeight-(innerWidth<=760?190:200));const w=Math.min(box.clientWidth-16,avail*LW/LH,440);if(w<=0)return false;const dpr=Math.min(3,devicePixelRatio||1);cv.style.width=w+'px';cv.style.height=w*LH/LW+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(w*LH/LW*dpr);ctx.setTransform(cv.width/LW,0,0,cv.height/LH,0,0);return true}
function gcard(ctx,LW,y,h,title,lines){ctx.fillStyle='rgba(255,250,240,.95)';ctx.strokeStyle='#8a4a20';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(36,y,LW-72,h,20);ctx.fill();ctx.stroke();ctx.fillStyle='#6b3414';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 28px "Baloo 2",sans-serif';ctx.fillText(title,LW/2,y+38);ctx.font='700 15px Nunito,sans-serif';lines.forEach((l,i)=>ctx.fillText(l,LW/2,y+74+i*23))}
const game=(()=>{
  const cv=$('#cv'),ctx=cv.getContext('2d'),LW=360,LH=540,JY=LH-58;
  const KINDS=[{k:'flour',p:.36,pts:1},{k:'water',p:.3,pts:1},{k:'wheat',p:.08,pts:5},{k:'fly',p:.14,bad:1},{k:'mold',p:.12,bad:1}];
  let st='ready',score=0,lives=3,level=0,items=[],pops=[],jx=180,keys={},spawn=0,last=0,raf=0,flash=0,newBest=false,best=+store.get('ss.best',0)||0,plays=+store.get('ss.plays',0)||0;
  const R=Math.random;
  const stats=()=>{$('#g-best').textContent=best;$('#g-plays').textContent=plays};
  function pick(){let r=R();for(const k of KINDS){if((r-=k.p)<0)return k}return KINDS[0]}
  function resize(){if(fit(cv,ctx,LW,LH))draw()}
  function sprite(it){const{x,y}=it;ctx.save();ctx.translate(x,y);ctx.rotate(it.rot||0);
    if(it.k==='flour'){ctx.fillStyle='rgba(80,40,10,.18)';ctx.beginPath();ctx.ellipse(3,18,14,4,0,0,7);ctx.fill();ctx.fillStyle='#f6eedd';ctx.strokeStyle='#b98f55';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,16);ctx.lineTo(-11,-10);ctx.quadraticCurveTo(0,-15,11,-10);ctx.lineTo(14,16);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#e09a2d';ctx.fillRect(-10,0,20,7);ctx.fillStyle='#b98f55';ctx.fillRect(-6,-16,12,4)}
    else if(it.k==='water'){ctx.fillStyle='#3d97d6';ctx.beginPath();ctx.moveTo(0,-17);ctx.bezierCurveTo(8,-5,13,2,13,7);ctx.arc(0,7,13,0,Math.PI);ctx.bezierCurveTo(-13,2,-8,-5,0,-17);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.ellipse(-5,5,3,6,.4,0,7);ctx.fill()}
    else if(it.k==='wheat'){ctx.strokeStyle='#c98a1a';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,20);ctx.lineTo(0,-16);ctx.stroke();ctx.fillStyle='#f0b232';for(let i=0;i<4;i++){for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(s*5,-12+i*7,4,7,s*.5,0,7);ctx.fill()}}ctx.beginPath();ctx.ellipse(0,-19,3.5,6,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(-6,-14,2,0,7);ctx.fill()}
    else if(it.k==='fly'){ctx.fillStyle='rgba(200,220,240,.7)';ctx.beginPath();ctx.ellipse(-7,-8,8,5,-.6+Math.sin(it.y/3)*.3,0,7);ctx.ellipse(7,-8,8,5,.6-Math.sin(it.y/3)*.3,0,7);ctx.fill();ctx.fillStyle='#3a2a20';ctx.beginPath();ctx.ellipse(0,2,7,10,0,0,7);ctx.fill();ctx.fillStyle='#d2412a';ctx.beginPath();ctx.arc(-4,-7,3,0,7);ctx.arc(4,-7,3,0,7);ctx.fill()}
    else{ctx.fillStyle='#4f8f3a';for(const[a,b,r]of[[-6,2,9],[6,0,10],[0,-7,9],[2,7,8]]){ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fill()}ctx.fillStyle='#9bd07a';for(const[a,b]of[[-7,-1],[5,-4],[1,6],[-2,-9]]){ctx.beginPath();ctx.arc(a,b,2.4,0,7);ctx.fill()}}
    ctx.restore()}
  function jar(){const w=78,h=92,x=jx-w/2,y=JY-h+40,fill=Math.min(1,level/20),style=+store.get('ss.jar',0)||0;
    ctx.fillStyle='rgba(80,40,10,.25)';ctx.beginPath();ctx.ellipse(jx+6,JY+42,w*.6,7,0,0,7);ctx.fill();
    const lh=(h-18)*(.2+fill*.8);ctx.fillStyle='#f1dfb8';ctx.beginPath();ctx.roundRect(x+5,y+h-lh-4,w-10,lh,8);ctx.fill();
    ctx.fillStyle='#fff8ea';for(let i=0;i<7;i++){const bx=x+12+((i*37)%(w-24)),by=y+h-10-((i*23)%Math.max(8,lh-10));ctx.beginPath();ctx.arc(bx,by,2+(i%3),0,7);ctx.fill()}
    ctx.strokeStyle='#d2412a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+4,y+30);ctx.lineTo(x+w-4,y+30);ctx.stroke();
    ctx.fillStyle='rgba(200,230,245,.35)';ctx.strokeStyle='rgba(90,120,140,.8)';ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(x+8,y+10,5,h-26);
    if(style===1){ctx.fillStyle='#b8bcc2';ctx.strokeStyle='#7d838b';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x-3,y-6,w+6,12,4);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(90,95,100,.5)';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x,y-3+i*3);ctx.lineTo(x+w,y-3+i*3);ctx.stroke()}}
    if(style===2){for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#fff':'#c62f24';ctx.beginPath();ctx.moveTo(x-6+i*(w+12)/10,y-6);ctx.lineTo(x-6+(i+1)*(w+12)/10,y-6);ctx.lineTo(x-6+(i+.5)*(w+12)/10,y+10);ctx.closePath();ctx.fill()}ctx.fillStyle='#c62f24';ctx.fillRect(x-6,y-9,w+12,6)}
    if(style===3){ctx.strokeStyle='#d4a017';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x-2,y-4,w+4,8,4);ctx.stroke();ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x+12,y+4);ctx.lineTo(x+20,y+26);ctx.moveTo(x+w-12,y+4);ctx.lineTo(x+w-20,y+26);ctx.stroke()}
    ctx.fillStyle='#fffdf8';ctx.strokeStyle='#8a4a20';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x+10,y+h-36,w-20,20,4);ctx.fill();ctx.stroke();
    ctx.fillStyle='#6b3414';ctx.font='800 10px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';let nm=starterName;while(ctx.measureText(nm).width>w-24&&nm.length>3)nm=nm.slice(0,-2)+'…';ctx.fillText(nm,jx,y+h-26)}
  function scene(){const g=ctx.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#fbe9c9');g.addColorStop(1,'#f3d6a6');ctx.fillStyle=g;ctx.fillRect(0,0,LW,LH);
    ctx.strokeStyle='rgba(180,130,70,.18)';ctx.lineWidth=1.5;for(let y=0;y<JY;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(LW,y);ctx.stroke();for(let x=(y/30%2)*30;x<LW;x+=60){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+30);ctx.stroke()}}
    ctx.fillStyle='#a8743d';ctx.fillRect(0,JY+40,LW,LH-JY-40);ctx.fillStyle='#c8925a';ctx.fillRect(0,JY+40,LW,8)}
  function hud(){ctx.fillStyle='#6b3414';ctx.font='800 26px "Baloo 2",sans-serif';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(score,14,10);ctx.font='700 13px Nunito,sans-serif';ctx.textAlign='right';ctx.fillText('Best '+best,LW-14,14);
    for(let i=0;i<3;i++){ctx.globalAlpha=i<lives?1:.25;ctx.fillStyle='#d9903f';ctx.beginPath();ctx.ellipse(LW-24-i*26,44,10,7,0,Math.PI,0);ctx.lineTo(LW-14-i*26,46);ctx.lineTo(LW-34-i*26,46);ctx.fill()}ctx.globalAlpha=1}
  function draw(){scene();
    if(st==='ready'&&!items.length)[[70,110,'flour',.2],[290,90,'wheat',-.3],[120,370,'water',0],[250,350,'fly',0],[60,420,'mold',0],[300,430,'water',0]].forEach(a=>sprite({x:a[0],y:a[1],k:a[2],rot:a[3]}));
    items.forEach(sprite);jar();
    pops.forEach(p=>{ctx.globalAlpha=Math.max(0,p.l);ctx.fillStyle=p.c;ctx.font='800 18px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.fillText(p.t,p.x,p.y);ctx.globalAlpha=1});
    if(flash>0){ctx.fillStyle=`rgba(210,65,42,${flash*.35})`;ctx.fillRect(0,0,LW,LH)}
    hud();
    if(st==='ready')gcard(ctx,LW,150,170,'Feed '+(starterName.length>14?'the starter':starterName),['Catch flour, water and wheat.','Dodge flies and mold.','Tap to start']);
    if(st==='paused')gcard(ctx,LW,150,170,'Paused',['Your starter is resting.','','Tap to resume']);
    if(st==='over')gcard(ctx,LW,150,170,newBest?'New high score!':'Game over',['Score '+score+'  ·  Best '+best,newBest?'Your starter is thriving.':'Your starter got hungry.','Tap to play again'])}
  function start(){if(st==='paused'){st='play';last=performance.now();raf=requestAnimationFrame(loop);return}st='play';score=0;lives=3;level=0;items=[];pops=[];spawn=0;newBest=false;plays++;store.set('ss.plays',plays);stats();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
  function loop(t){if(st!=='play')return;const dt=Math.min(.05,(t-last)/1000);last=t;
    if(keys.ArrowLeft)jx-=330*dt;if(keys.ArrowRight)jx+=330*dt;jx=Math.max(40,Math.min(LW-40,jx));
    spawn-=dt;if(spawn<=0){const k=pick();items.push({...k,x:24+R()*(LW-48),y:-24,vy:120+score*1.5+R()*50,rot:0,vr:(R()-.5)*2});spawn=Math.max(.32,.95-score/180)}
    for(const it of items){it.y+=it.vy*dt;it.rot+=it.vr*dt;if(it.k==='fly')it.x+=Math.sin(it.y/25)*60*dt;
      if(!it.gone&&it.y>JY-58&&it.y<JY+10&&Math.abs(it.x-jx)<48){it.gone=1;
        if(it.bad){lives--;flash=1;tone(180,.3,.2);pops.push({x:it.x,y:it.y-20,t:it.k==='fly'?'Bugs!':'Mold!',c:'#d2412a',l:1});if(lives<=0){over();return}}
        else{score+=it.pts;level+=it.pts;tone(it.pts>1?990:660,.09,.1);pops.push({x:it.x,y:it.y-20,t:'+'+it.pts,c:'#6b3414',l:1});if(level>=20){level=0;score+=10;tone(1320,.25,.12);pops.push({x:jx,y:JY-90,t:'Bubbly! +10',c:'#e09a2d',l:1.4})}}}}
    items=items.filter(i=>!i.gone&&i.y<LH+30);pops.forEach(p=>{p.y-=40*dt;p.l-=dt*1.2});pops=pops.filter(p=>p.l>0);flash=Math.max(0,flash-dt*2.5);
    draw();raf=requestAnimationFrame(loop)}
  function over(){st='over';if(score>best){best=score;newBest=true;store.set('ss.best',best)}stats();draw();checkBadges()}
  function pause(){if(st==='play'){st='paused';cancelAnimationFrame(raf);draw()}}
  const toX=e=>{const r=cv.getBoundingClientRect();return(e.clientX-r.left)/r.width*LW};
  cv.addEventListener('pointerdown',e=>{unlockAudio();jx=Math.max(40,Math.min(LW-40,toX(e)));if(st!=='play')start();try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  cv.addEventListener('pointermove',e=>{if(st==='play')jx=Math.max(40,Math.min(LW-40,toX(e)))});
  addEventListener('keydown',e=>{if($('#v-game').hidden||$('#g-feed').hidden||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys[e.key]=1;e.preventDefault()}if(e.key===' '){e.preventDefault();st==='play'?pause():start()}});
  addEventListener('keyup',e=>keys[e.key]=0);
  stats();
  return{resize,pause,draw};
})();
const lame=(()=>{
  const cv=$('#cv2'),ctx=cv.getContext('2d'),LW=360,LH=540,CX=180,CY=250,RAD=128,SC=108,BTN={x:105,y:468,w:150,h:50};
  const curve=(f,n=24)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const PATS=[
   {n:'The ear',s:[curve(t=>[-.28+.22*Math.sin(Math.PI*t),-.78+1.56*t])]},
   {n:'The cross',s:[[[-.62,-.62],[.62,.62]],[[.62,-.62],[-.62,.62]]]},
   {n:'Tic-tac-toe',s:[[[-.3,-.75],[-.3,.75]],[[.3,-.75],[.3,.75]],[[-.75,-.3],[.75,-.3]],[[-.75,.3],[.75,.3]]]},
   {n:'Wheat stalk',s:[[[0,-.8],[0,.8]],...[-.5,-.2,.1,.4].flatMap(y=>[[[0,y],[-.32,y-.24]],[[0,y],[.32,y-.24]]])]},
   {n:'The leaf',s:[curve(t=>[-.42*Math.sin(Math.PI*t),-.78+1.56*t]),curve(t=>[.42*Math.sin(Math.PI*t),-.78+1.56*t]),[[0,-.6],[0,.6]]]},
   {n:'The square',s:[[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5]]]},
   {n:'Sunburst',s:Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return[[Math.cos(a)*.25,Math.sin(a)*.25],[Math.cos(a)*.75,Math.sin(a)*.75]]})},
   {n:'Double ear',s:[curve(t=>[-.38+.15*Math.sin(Math.PI*t),-.72+1.44*t]),curve(t=>[.22+.15*Math.sin(Math.PI*t),-.72+1.44*t])]}];
  const Rs=rng(42),specks=[];for(let i=0;i<150;i++){const a=Rs()*Math.PI*2,r=Math.sqrt(Rs())*RAD*.95;specks.push([Math.cos(a)*r,Math.sin(a)*r,.8+Rs()*2.2])}
  let st='ready',prev='',round=0,total=0,order=[],strokes=[],cur=null,guide=[],tLeft=0,tMax=10,bake=0,rs=0,raf=0,last=0,best=+store.get('ss.best2',0)||0,plays=+store.get('ss.plays2',0)||0,newBest=false;
  const stats=()=>{$('#g2-best').textContent=best;$('#g2-plays').textContent=plays};
  const sample=sts=>{const out=[];sts.forEach(s=>{const p=s.map(([u,v])=>[CX+u*SC,CY+v*SC]);for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/5));for(let j=0;j<n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}out.push(p[p.length-1])});return out};
  const demo=sample(PATS[0].s);
  function resize(){if(fit(cv,ctx,LW,LH))draw()}
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  function loaf(b){const g=ctx.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#b98a52');g.addColorStop(1,'#8f6232');ctx.fillStyle=g;ctx.fillRect(0,0,LW,LH);
    ctx.strokeStyle='rgba(70,40,15,.25)';ctx.lineWidth=1.2;for(let y=20;y<LH;y+=26){ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(120,y+6,240,y-6,LW,y+2);ctx.stroke()}
    ctx.fillStyle='#f4ead6';ctx.beginPath();ctx.roundRect(28,104,LW-56,300,10);ctx.fill();
    const r=RAD*(1+.05*b);ctx.fillStyle='rgba(60,30,10,.3)';ctx.beginPath();ctx.ellipse(CX+8,CY+12,r,r*.96,0,0,7);ctx.fill();
    const c0=mix([240,220,180],[178,98,36],b),c1=mix([222,192,140],[128,62,20],b),rg=ctx.createRadialGradient(CX-r*.35,CY-r*.4,r*.1,CX,CY,r);rg.addColorStop(0,`rgb(${mix(c0,[255,250,240],.35)})`);rg.addColorStop(.6,`rgb(${c0})`);rg.addColorStop(1,`rgb(${c1})`);
    ctx.fillStyle=rg;ctx.beginPath();ctx.arc(CX,CY,r,0,7);ctx.fill();return r}
  function cuts(list,b,r){ctx.save();ctx.beginPath();ctx.arc(CX,CY,r-2,0,7);ctx.clip();ctx.lineCap='round';ctx.lineJoin='round';
    const pass=(w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;list.forEach(s=>{if(s.length<2)return;ctx.beginPath();ctx.moveTo(s[0][0],s[0][1]);s.forEach(p=>ctx.lineTo(p[0],p[1]));ctx.stroke()})};
    if(b<=0)pass(2.5,'#5b3416');else{pass(4+12*b,`rgb(${mix([120,70,30],[95,45,15],b)})`);pass(2+9*b,`rgb(${mix([230,200,150],[245,222,176],b)})`);pass(1+2*b,'rgba(255,250,235,.7)')}ctx.restore()}
  function dust(b){ctx.fillStyle=`rgba(255,253,248,${.85-.15*b})`;specks.forEach(s=>{ctx.beginPath();ctx.arc(CX+s[0],CY+s[1],s[2],0,7);ctx.fill()})}
  function draw(){
    if(st==='ready'){const r=loaf(1);dust(1);cuts([demo],1,r);gcard(ctx,LW,404,126,'Score the Loaf',['Trace the dotted pattern. 5 loaves.','Tap to start']);return}
    const b=st==='cut'?0:bake;const r=loaf(b);dust(b);
    if(st==='cut'||(st==='paused'&&prev==='cut')){ctx.save();ctx.setLineDash([2,8]);ctx.lineCap='round';ctx.strokeStyle='rgba(110,60,25,.75)';ctx.lineWidth=3;order[round].s.forEach(s=>{ctx.beginPath();s.forEach(([u,v],i)=>{const x=CX+u*SC,y=CY+v*SC;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()});ctx.restore()}
    cuts(strokes,b,r);
    ctx.fillStyle='#fff3e0';ctx.textBaseline='top';ctx.textAlign='left';ctx.font='800 15px Nunito,sans-serif';ctx.fillText('Loaf '+(Math.min(round,4)+1)+' of 5',16,14);ctx.textAlign='right';ctx.fillText('Total '+total+'  ·  Best '+best,LW-16,14);
    ctx.textAlign='center';ctx.font='800 28px "Baloo 2",sans-serif';ctx.fillText(order[round]?order[round].n:'',LW/2,40);
    if(st==='cut'){ctx.fillStyle='rgba(255,243,224,.3)';ctx.beginPath();ctx.roundRect(40,80,LW-80,10,5);ctx.fill();ctx.fillStyle=tLeft<3?'#ff7b5f':'#f2b552';ctx.beginPath();ctx.roundRect(40,80,(LW-80)*Math.max(0,tLeft/tMax),10,5);ctx.fill();
      ctx.fillStyle='#e09a2d';ctx.beginPath();ctx.roundRect(BTN.x,BTN.y,BTN.w,BTN.h,25);ctx.fill();ctx.fillStyle='#2b1a10';ctx.font='800 20px "Baloo 2",sans-serif';ctx.textBaseline='middle';ctx.fillText('Bake it',LW/2,BTN.y+BTN.h/2+1)}
    if(st==='result')gcard(ctx,LW,410,120,rs+' points',[label(rs),round<4?'Tap for the next loaf':'Tap to see your total']);
    if(st==='over')gcard(ctx,LW,404,130,newBest?'New best: '+total:'Total: '+total,['Out of 500  ·  Best '+best,'Tap to play again']);
    if(st==='paused')gcard(ctx,LW,410,120,'Paused',['Tap to resume'])}
  const label=s=>s>=90?'Bakery window worthy':s>=75?'Beautiful bloom':s>=55?'Rustic charm':s>=30?'Abstract art':'Did you sneeze?';
  function start(){order=PATS.slice().sort(()=>Math.random()-.5).slice(0,5);round=0;total=0;newBest=false;plays++;store.set('ss.plays2',plays);stats();nextRound()}
  function nextRound(){const p=order[round];guide=sample(p.s);strokes=[];cur=null;tMax=8+p.s.length*1.2;tLeft=tMax;st='cut';last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
  function finish(){const D=[];strokes.forEach(s=>s.forEach(p=>D.push(p)));const tol=14,md=(p,A)=>{let m=1e9;for(const q of A){const d=(p[0]-q[0])**2+(p[1]-q[1])**2;if(d<m)m=d}return Math.sqrt(m)};
    const cov=guide.length&&D.length?guide.filter(g=>md(g,D)<tol).length/guide.length:0,prec=D.length?D.filter(d=>md(d,guide)<tol*1.3).length/D.length:0;
    rs=Math.round(100*cov*(.35+.65*prec));total+=rs;tone(rs>=75?990:660,.15,.1);st='bake';bake=0;cur=null}
  function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;
    if(st==='cut'){tLeft-=dt;if(tLeft<=0)finish()}
    else if(st==='bake'){bake=Math.min(1,bake+dt/1.3);if(bake>=1)st='result'}
    else{draw();return}
    draw();raf=requestAnimationFrame(loop)}
  function over(){st='over';if(total>best){best=total;newBest=true;store.set('ss.best2',best)}stats();draw();checkBadges()}
  function pause(){if(st==='cut'||st==='bake'){prev=st;st='paused';cancelAnimationFrame(raf);draw()}}
  const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*LW,(e.clientY-r.top)/r.height*LH]};
  cv.addEventListener('pointerdown',e=>{unlockAudio();const[x,y]=pt(e);try{cv.setPointerCapture(e.pointerId)}catch(z){}
    if(st==='ready'||st==='over'){start();return}
    if(st==='paused'){st=prev;last=performance.now();raf=requestAnimationFrame(loop);return}
    if(st==='result'){round++;if(round<5)nextRound();else over();return}
    if(st==='cut'){if(x>=BTN.x&&x<=BTN.x+BTN.w&&y>=BTN.y&&y<=BTN.y+BTN.h){finish();return}cur=[[x,y]];strokes.push(cur)}});
  cv.addEventListener('pointermove',e=>{if(st!=='cut'||!cur)return;const[x,y]=pt(e),l=cur[cur.length-1],d=Math.hypot(x-l[0],y-l[1]);if(d<2)return;const n=Math.ceil(d/4);for(let i=1;i<=n;i++)cur.push([l[0]+(x-l[0])*i/n,l[1]+(y-l[1])*i/n])});
  const up=()=>{cur=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  stats();
  return{resize,pause,draw};
})();
let gSel=store.get('ss.game','feed');
function showGame(g){gSel=g==='lame'?'lame':'feed';store.set('ss.game',gSel);$('#g-feed').hidden=gSel!=='feed';$('#g-lame').hidden=gSel!=='lame';$$('#g-switch button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===gSel));if(gSel==='feed'){lame.pause();game.resize()}else{game.pause();lame.resize()}}
$('#g-switch').onclick=e=>{const b=e.target.closest('[data-g]');if(b)showGame(b.dataset.g)};
const gameRO=new ResizeObserver(()=>{if($('#v-game').hidden)return;gSel==='feed'?game.resize():lame.resize()});gameRO.observe($('#v-game'));
