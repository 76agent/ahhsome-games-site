/* Idle Plunder service worker: lets the installed game open offline.
   The game page is always fetched fresh when online (network first), so updates show up right away;
   the saved copy is only used when there is no connection. Sounds, icons and fonts are cached as they load. */
const CACHE='idleplunder-v1';
const CORE=['/idleplunder/','/idleplunder/manifest.webmanifest','/idleplunder/icons/icon-192.png','/idleplunder/icons/icon-512.png','/idleplunder/icons/apple-touch-icon.png'];
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];
const LIB='cdn.jsdelivr.net';

self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('idleplunder-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});

async function networkFirst(req,key){
  const c=await caches.open(CACHE);
  try{const r=await fetch(req);if(r&&r.status===200)c.put(key||req,r.clone()).catch(()=>{});return r}
  catch(err){const hit=await c.match(key||req,{ignoreSearch:true});if(hit)return hit;throw err}
}
async function cacheFirst(req){
  const c=await caches.open(CACHE);const hit=await c.match(req);if(hit)return hit;
  const r=await fetch(req);if(r&&(r.status===200||r.type==='opaque'))c.put(req,r.clone()).catch(()=>{});return r;
}

self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin===location.origin){
    if(!u.pathname.startsWith('/idleplunder/'))return;
    if(req.mode==='navigate'){
      // the main game page: one cached copy no matter the query string (?app=1 etc.)
      const key=u.pathname==='/idleplunder/'||u.pathname==='/idleplunder/index.html'?'/idleplunder/':undefined;
      e.respondWith(networkFirst(req,key));return;
    }
    if(/\/idleplunder\/(sfx|icons)\//.test(u.pathname)){e.respondWith(cacheFirst(req));return}
    if(u.pathname==='/idleplunder/manifest.webmanifest'){e.respondWith(networkFirst(req));return}
    return;
  }
  if(FONT_HOSTS.includes(u.hostname)||(u.hostname===LIB&&/@\d/.test(u.pathname))){e.respondWith(cacheFirst(req));return}
});
