/* Offline support. Bump CACHE when you change any file so phones pick up the update. */
const CACHE='sourdough-v4';
const SHELL=['./', './index.html', './manifest.webmanifest', './css/app.css', './js/badges.js', './js/core.js', './js/dough.js', './js/fixit.js', './js/games.js', './js/log.js', './js/main.js', './js/plan.js', './js/recipes.js', './js/season.js', './js/starter.js', './js/timers.js', './js/yearbread.js', './fonts/baloo2-latin.woff2', './fonts/nunito-latin.woff2', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // Network first so updates show up, cache as offline fallback
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();if(r.ok)caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))));
});
