/* Log tab: "Fix a problem loaf" troubleshooting guide, compared against the loaves in the log.
   Each problem has a keyword pattern (kw) used to find loaves whose notes describe it. Add causes or problems freely. */
const FIX=[
 {k:'dense',t:'Dense, tight crumb',kw:/dense|tight|heavy|brick/i,causes:[
  ['Underproofed','Bulk ended too early, often because the dough was cool. Let it go until the dough has risen 50–75%, looks domed and bubbly at the edges, and jiggles when you shake the bowl.'],
  ['Sluggish starter','Mix when the starter is at or just past its peak: doubled, domed and smelling yeasty, not like nail polish.'],
  ['Cool dough','Below about 74°F bulk slows down a lot. Use the water temperature tool on the Dough tab to land at 76–78°F.'],
  ['Too little water for the flour','Whole wheat and rye drink more water. Add 3–5% more when you use more of them.']]},
 {k:'flat',t:'Flat, spreads out',kw:/flat|spread|pancake|slack/i,causes:[
  ['Overproofed','Bulk ran too long or too warm and the gluten gave out. End bulk earlier, closer to a 50% rise in a warm kitchen.'],
  ['Not enough tension','Shape tighter: drag the loaf toward you on a bare patch of counter until the skin feels taut.'],
  ['Too wet for the flour','Drop hydration by 3–5% and work back up as handling gets easier.'],
  ['Weak gluten','Add a set or two of stretch and folds, or a 30–60 minute autolyse.'],
  ['Warm dough at bake time','Bake straight from the fridge. Cold dough holds its shape and scores more cleanly.']]},
 {k:'gummy',t:'Gummy or wet inside',kw:/gumm|wet inside|doughy|\braw\b/i,causes:[
  ['Cut too soon','The crumb keeps setting as it cools. Wait at least 1–2 hours before slicing.'],
  ['Underbaked','Bake until the middle reads 205–210°F, or give it 5–10 more minutes with the lid off.'],
  ['Underproofed','Damp, dense patches often mean bulk stopped early. See "Dense, tight crumb".'],
  ['Wet add-ins or lots of whole grain','These hold moisture. Bake a little longer at a slightly lower temperature.']]},
 {k:'tunnel',t:'Big holes under the crust',kw:/tunnel|flying crust|big hole|cave/i,causes:[
  ['Underproofed','One big tunnel under the top with tight crumb below is the classic sign. Give bulk more time.'],
  ['Air trapped while shaping','Pop large bubbles on the surface before shaping and seal the seam well.'],
  ['Too much flour while shaping','Flour between the layers stops them sticking together. Shape on a barely floured counter.']]},
 {k:'pale',t:'Pale crust',kw:/pale|blond/i,causes:[
  ['Oven not hot enough','Preheat the oven with the Dutch oven inside for 45–60 minutes.'],
  ['Too little time with the lid off','Bake lid off until the crust is deep brown, often 20–30 minutes.'],
  ['Overproofed','Long fermentation uses up the sugars that brown the crust. Shorten bulk or the cold proof.'],
  ['All white flour','10–20% whole wheat browns more easily.']]},
 {k:'bottom',t:'Burnt bottom',kw:/burn|scorch/i,causes:[
  ['Too much heat from below','Slide a baking sheet onto the rack under the Dutch oven once the lid comes off.'],
  ['Rack too low','Move the rack up one level.'],
  ['Too long at high heat','Turn the oven down to 450°F when the lid comes off.']]},
 {k:'ear',t:'No ear or oven spring',kw:/no ear|no spring|didn.?t open|did not open|no bloom/i,causes:[
  ['Score angle and depth','Hold the blade at a shallow 30–45° angle and cut about ¼–½ inch deep in one confident stroke. Score the Loaf on the Games tab is good practice.'],
  ['Not enough tension','A tight skin is what makes the score burst open. Shape more firmly.'],
  ['Overproofed','Dough that has used up its strength has no spring left. Shorten bulk.'],
  ['Not enough steam','Keep the lid on for the first 20 minutes.'],
  ['Warm dough','Score and bake straight from the fridge.']]},
 {k:'sour',t:'Too sour',kw:/too sour|very sour|too tangy|acidic/i,causes:[
  ['Long cold proof','Shorten the time in the fridge.'],
  ['Starter used past its peak','Mix with the starter right at its peak.'],
  ['Low feeding ratio','Feed at 1:5:5 the day before for a milder starter.'],
  ['Cool bulk','A warmer bulk (76–80°F) favors the yeast over the sour bacteria.']]},
 {k:'mild',t:'Not sour enough',kw:/not sour|bland|mild/i,causes:[
  ['Short cold proof','A longer cold proof (16–48 hours) builds tang.'],
  ['Very white starter','Feed the starter some rye or whole wheat.'],
  ['Warm bulk','A slightly cooler bulk (72–74°F) gives more sour flavor.']]},
 {k:'sticky',t:'Sticky, hard to handle',kw:/sticky|soupy|unmanageable/i,causes:[
  ['Too wet for the flour','Hold back 5% of the water and add it after the first set of folds.'],
  ['Gluten not built yet','Do more folds early in bulk. The dough tightens with each set.'],
  ['Overfermented','Dough that turns soupy late in bulk has gone too long. Check it earlier next time.'],
  ['Floury hands','Use wet hands for folds and a bench scraper for shaping instead of extra flour.']]}];
let fxSel=null;
const avgK=(a,k)=>{const v=a.filter(e=>has(e[k])).map(e=>+e[k]);return v.length?v.reduce((s,x)=>s+x,0)/v.length:null};
function fxCompare(p){const R=L.filter(e=>!e.ex),best=R.filter(e=>+e.rating>=4),hit=R.filter(e=>p.kw.test((e.notes||'')+' '+(e.name||'')));
  if(R.length<2)return`<p class="small" style="margin:0">Once you've logged a few of your own loaves, this compares the ones you described this way with your best ones.</p>`;
  const other=hit.length?hit:R.filter(e=>+e.rating>0&&+e.rating<=2),oname=hit.length?'This problem':'Rated 1–2';
  let h=hit.length?`<p style="margin:0 0 10px">Loaves where your notes mention this: ${hit.slice(0,4).map(e=>`<b>${esc(e.name)}</b> <span class="small">${esc(fmtDate(e.date))}</span>`).join(', ')}${hit.length>4?' and '+(hit.length-4)+' more':''}.</p>`:`<p class="small" style="margin:0 0 10px">None of your notes describe this yet, so here are your lowest-rated loaves next to your best.</p>`;
  if(!best.length||!other.length)return h+`<p class="small" style="margin:0">Rate a few more loaves to see how they compare with your best.</p>`;
  const rows=[['Hydration','hyd','%'],['Starter','inoc','%'],['Dough temp','dtemp','°F'],['Bulk','bulk',' h'],['Cold proof','proof',' h']],f=(v,u)=>v==null?'–':r1(v)+u;
  h+=`<div class="scroll"><table><thead><tr><th></th><th class="n">Your best (${best.length})</th><th class="n">${oname} (${other.length})</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td class="n">${f(avgK(best,r[1]),r[2])}</td><td class="n">${f(avgK(other,r[1]),r[2])}</td></tr>`).join('')}</tbody></table></div>`;
  const d=k=>{const a=avgK(best,k),b=avgK(other,k);return a==null||b==null?0:b-a},say=[];
  if(['dense','tunnel','gummy'].includes(p.k)&&d('bulk')<=-.25)say.push(`These had ${r1(-d('bulk'))} h less bulk than your best loaves.`);
  if(['dense','tunnel'].includes(p.k)&&d('dtemp')<=-1.5)say.push(`The dough was ${r1(-d('dtemp'))}°F cooler.`);
  if(['flat','ear','sticky'].includes(p.k)&&d('hyd')>=1.5)say.push(`These were ${r1(d('hyd'))} points wetter than your best loaves.`);
  if(['flat','ear','pale'].includes(p.k)&&d('bulk')>=.25)say.push(`Bulk ran ${r1(d('bulk'))} h longer than on your best loaves.`);
  if(p.k==='sour'&&d('proof')>=2)say.push(`The cold proof was ${r1(d('proof'))} h longer.`);
  if(p.k==='mild'&&d('proof')<=-2)say.push(`The cold proof was ${r1(-d('proof'))} h shorter.`);
  return h+(say.length?`<p style="margin:10px 0 0;font-weight:700">${say.join(' ')}</p>`:'')}
function renderFix(){
  $('#fx-chips').innerHTML=FIX.map(p=>`<button data-fx="${p.k}" aria-pressed="${p.k===fxSel}">${p.t}</button>`).join('');
  const p=FIX.find(x=>x.k===fxSel);$('#fx-out').hidden=!p;if(!p)return;
  $('#fx-causes').innerHTML=`<h3>${p.t}</h3><p class="small" style="margin:2px 0 10px">Most likely first.</p><ol class="fx">${p.causes.map(c=>`<li><b>${c[0]}</b><span>${c[1]}</span></li>`).join('')}</ol>`;
  $('#fx-mine').innerHTML=`<h3>In your log</h3>`+fxCompare(p)}
$('#fx-chips').onclick=e=>{const b=e.target.closest('[data-fx]');if(!b)return;fxSel=b.dataset.fx===fxSel?null:b.dataset.fx;renderFix()};
function fixLoaf(e){const p=FIX.find(x=>x.kw.test((e.notes||'')+' '+(e.name||'')));fxSel=p?p.k:null;renderFix();$('#fx').scrollIntoView({behavior:'smooth',block:'start'});if(!p)toast('Pick what went wrong')}
