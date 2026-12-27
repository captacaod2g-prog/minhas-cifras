const C='cifras-v4',F=['./','index.html','style.css','app.js','nuvem.js','manifest.webmanifest','icon-192.png','icon-512.png','fontes/archivo-latin-wght-normal.woff2','fontes/roboto-mono-latin-400-normal.woff2','fontes/roboto-mono-latin-700-normal.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('cifras-')&&n!==C).map(n=>caches.delete(n))))));
// Busca a versão nova primeiro; sem internet, usa a cópia guardada.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
