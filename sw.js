// Offline copy of the quiz. status.json (the off switch) is never cached.
const C='bq-v1';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png','fonts/alegreya-800.woff2','fonts/alegreyasans-500.woff2','fonts/alegreyasans-700.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/status.json'))return;
  const net=fetch(req).then(r=>{
    if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}
    else if(r.status===404&&req.mode==='navigate'){caches.delete(C);self.registration.unregister()}
    return r;
  });
  const slow=new Promise((_,no)=>setTimeout(no,3000));
  e.respondWith(Promise.race([net,slow]).catch(async()=>(await caches.match(req,{ignoreSearch:true}))||(req.mode==="navigate"&&await caches.match("index.html"))||net));
});
