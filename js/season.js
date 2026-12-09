/* Seasonal look: drifting snow, petals, fireflies or leaves in the header, a seasonal baking tip under the title,
   and a Santa hat on the logo over Christmas. Dates are northern hemisphere.
   Preview any season by adding ?season=christmas (or winter, spring, summer, fall) to the address. */
const SEASONS={
  christmas:{n:22,tip:'Merry Christmas, Santi!'},
  winter:{n:16,tip:'Cold kitchen, slow bulk. Warmer water helps.'},
  spring:{n:12,tip:'Spring baking. Bulk speeds up as it warms.'},
  summer:{n:12,tip:'Warm kitchen, fast bulk. Check the dough early.'},
  fall:{n:12,tip:'Fall baking. Time for pumpkin and cinnamon loaves.'}};
function seasonFor(d){const md=(d.getMonth()+1)*100+d.getDate();
  if(md>=1201||md<=106)return'christmas';if(md<320)return'winter';if(md<621)return'spring';if(md<922)return'summer';return'fall'}
const SEASON=(()=>{const q=new URLSearchParams(location.search).get('season');return SEASONS[q]?q:seasonFor(new Date())})();
(function(){
  const s=SEASONS[SEASON],R=rng(hash(SEASON)+7),hdr=$('header');
  document.documentElement.dataset.season=SEASON;
  const sky=document.createElement('div');sky.className='sky';sky.setAttribute('aria-hidden','true');
  for(let i=0;i<s.n;i++){const p=document.createElement('i'),z=.6+R()*.8;
    p.style.cssText=`left:${(R()*100).toFixed(1)}%;--z:${z.toFixed(2)};--dx:${Math.round((R()-.5)*60)}px;--r:${Math.round((R()-.5)*540)}deg;animation-duration:${(7+R()*7).toFixed(1)}s;animation-delay:-${(R()*14).toFixed(1)}s`;
    sky.appendChild(p)}
  hdr.prepend(sky);
  const tip=document.createElement('p');tip.className='stip';tip.textContent=s.tip;
  const h1=$('.top h1'),box=document.createElement('div');box.className='ttl';h1.replaceWith(box);box.append(h1,tip);
  if(SEASON==='christmas')$('.top>svg').insertAdjacentHTML('beforeend','<g transform="rotate(-14 32 12)"><path d="M17 15C21 2 36-3 50 4l-3 9z" fill="#c62f24"/><path d="M50 4c5 3 6 8 5 12" stroke="#c62f24" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="55" cy="17" r="4" fill="#fff"/><rect x="14" y="12" width="36" height="7" rx="3.5" fill="#fff"/></g>');
})();
