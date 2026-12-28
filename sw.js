// Opens the app from the phone's memory and refreshes it in the background.
const CACHE='expenses-v1',FB='https://www.gstatic.com/firebasejs/13.4.0/';
const OWN=['./','config.js','manifest.webmanifest','sphere-180.png'],LIBS=['app','auth','firestore'].map(n=>FB+'firebase-'+n+'.js');
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(OWN.map(u=>new Request(u,{cache:'no-cache'})));
  await Promise.all(LIBS.map(u=>c.add(u).catch(()=>{})));
  self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  // Other apps live on this address too: only this app's old caches are removed.
  for(const k of await caches.keys())if(k.startsWith('expenses-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url),scope=new URL(self.registration.scope);
  if(r.method!=='GET')return;
  // Firebase files carry their version in the address and never change.
  if(r.url.startsWith('https://www.gstatic.com/firebasejs/'))return e.respondWith((async()=>{
    const c=await caches.open(CACHE),hit=await c.match(r.url);if(hit)return hit;
    const res=await fetch(r);if(res.ok&&res.type!=='opaque')e.waitUntil(c.put(r.url,res.clone()));return res;
  })());
  if(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
  const page=r.mode==='navigate'&&!u.pathname.startsWith(scope.pathname+'demo')||u.pathname===scope.pathname||u.pathname===scope.pathname+'index.html',key=page?scope.href:u.origin+u.pathname;
  const load=async()=>{
    const c=await caches.open(CACHE),old=await c.match(key),res=await fetch(key,{cache:'no-cache'});
    if(!res.ok)return res;
    const before=page&&old?await old.text():null,copy=res.clone();
    await c.put(key,copy);
    if(before!==null&&before!==await res.clone().text())for(const w of await self.clients.matchAll({type:'window'}))if(w.url.startsWith(scope.href))w.postMessage('new-version');
    return res;
  };
  if(r.cache==='reload'||r.cache==='no-store')return e.respondWith(load());
  const fresh=load();e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(hit=>hit||fresh));
});
