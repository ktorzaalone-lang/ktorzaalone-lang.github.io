// Foot Carrière : fonctionne hors connexion après la première ouverture
const CACHE='alonek27-v25-1';
// modèles 3D et images : gardés d'une mise à jour à l'autre. ⚠️ changer ce nom UNIQUEMENT si un fichier de 3d/ ou media/ a été modifié
const ASSETS='nl-3d-1';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(async ks=>{const A=await caches.open(ASSETS);for(const k of ks)if(/^alonek27-/.test(k)&&k!==CACHE){try{const c=await caches.open(k);for(const q of await c.keys())if(/\/3d\/.*\.glb$/.test(q.url)&&!(await A.match(q))){const r=await c.match(q);if(r)await A.put(q,r)}}catch(e){}await caches.delete(k)}}).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET'||req.url.includes('version.json'))return;
  // le jeu : réseau d'abord (pour les mises à jour), cache si hors ligne
  if(req.mode==='navigate'||req.url.endsWith('index.html')){e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put('./index.html',c));return r}).catch(()=>caches.match('./index.html')));return}
  if(req.headers.has('range')||/\.mp4(\?|$)/.test(req.url))return;// vidéos : le navigateur s'en occupe
  // modèles 3D, plans des villes, images du jeu : le téléphone d'abord (instantané), réseau seulement la première fois
  const p=new URL(req.url);if(p.origin===location.origin&&/\/(3d|media)\//.test(p.pathname)&&/\.(glb|json|jpg|png|webp)$/.test(p.pathname)){e.respondWith(caches.open(ASSETS).then(c=>c.match(req).then(h=>h||fetch(req).then(r=>{if(r.status===200&&r.type==='basic')c.put(req,r.clone()).catch(()=>{});return r}))));return}
  // code JS (three.js, ville.js) : réseau d'abord, cache seulement hors ligne
  // (un module servi depuis un vieux cache ou en réponse opaque fait planter l'import sur iPhone)
  if(/\.(m?js|glb)(\?|$)/.test(req.url)){e.respondWith(fetch(req).then(r=>{if(r.ok&&r.type==='basic'){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r}).catch(()=>caches.match(req)));return}
  // le reste (icônes, polices) : cache d'abord, jamais de réponse opaque
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok&&r.type!=='opaque'){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r}).catch(()=>hit)));
});
