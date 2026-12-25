/* مصاريفي — service worker: بيخلي التطبيق يفتح من غير نت، وبيجيب آخر نسخة أول ما يكون في نت */
const CACHE = 'masareef-v3';
const ASSETS = ['./','./index.html','./lines.js','./core.js','./views.js','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* الشبكة الأول، والكاش بديل لما مفيش نت */
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try{
      const fresh = await fetch(req);
      if(fresh && fresh.ok){
        const c = await caches.open(CACHE);
        c.put(req, fresh.clone()).catch(()=>{});
      }
      return fresh;
    }catch(err){
      const hit = await caches.match(req);
      if(hit) return hit;
      if(req.mode === 'navigate') return (await caches.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
