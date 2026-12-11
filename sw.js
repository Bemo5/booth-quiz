// Offline copy of the quiz: every file is saved on the first open, then the app
// always starts from the saved copy (instant, works with Wi-Fi off) and refreshes
// it in the background when online. status.json (the off switch) is never cached.
const C='bq-v2';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png',
  'fonts/alegreya-800.woff2','fonts/alegreyasans-500.woff2','fonts/alegreyasans-700.woff2',
  'fonts/amiri-700-ar.woff2','fonts/cairo-ar.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/status.json'))return;
  const fresh=fetch(req).then(async r=>{
    if(r.ok){const c=await caches.open(C);await c.put(req,r.clone())}
    else if(r.status===404&&req.mode==='navigate'){await caches.delete(C);await self.registration.unregister()}
    return r;
  });
  e.respondWith((async()=>{
    const hit=(await caches.match(req,{ignoreSearch:true}))||(req.mode==='navigate'&&await caches.match('index.html'));
    if(hit){e.waitUntil(fresh.catch(()=>{}));return hit}
    return fresh;
  })());
});
