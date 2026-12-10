/* ورد المصلى service worker. Bump VERSION on every deploy (guide §15). */
const VERSION='wm-v3';
const CORE=['./','index.html','manifest.webmanifest','icons/icon-192.png?v=1','icons/icon-512.png?v=1','poster2.jpg','whatsapp_ivory.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||/\.(mp4|mp3)$/.test(u.pathname))return; // media streams with range requests: let the network handle them
  if(r.mode==='navigate'){ // network first, so customers always see the latest prices
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
  e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c))}return res}).catch(()=>m);return m||f}));
});
