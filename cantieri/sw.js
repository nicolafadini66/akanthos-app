/* Akanthos – Cantieri: l'app resta disponibile anche senza rete; con la rete prende sempre l'ultima versione */
const VER='cantieri-4b';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VER).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const c=x.clone();caches.open(VER).then(k=>k.put(r.mode==='navigate'?'./index.html':r,c))}return x})
   .catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('./index.html'))))});
