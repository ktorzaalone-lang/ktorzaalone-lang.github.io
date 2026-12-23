// Foot Carrière : fonctionne hors connexion après la première ouverture
const CACHE='alonek27-v19-11-1';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET'||req.url.includes('version.json'))return;
  // le jeu : réseau d'abord (pour les mises à jour), cache si hors ligne
  if(req.mode==='navigate'||req.url.endsWith('index.html')){e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put('./index.html',c));return r}).catch(()=>caches.match('./index.html')));return}
  // code JS et 3D (three.js, ville.js, .glb) : réseau d'abord, cache seulement hors ligne
  // (un module servi depuis un vieux cache ou en réponse opaque fait planter l'import sur iPhone)
  if(/\.(m?js|glb)(\?|$)/.test(req.url)){e.respondWith(fetch(req).then(r=>{if(r.ok&&r.type==='basic'){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r}).catch(()=>caches.match(req)));return}
  // le reste (icônes, polices) : cache d'abord, jamais de réponse opaque
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok&&r.type!=='opaque'){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r}).catch(()=>hit)));
});
