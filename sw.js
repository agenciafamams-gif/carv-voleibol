const CACHE='carv-shell-v1.9.0';
const STATIC=['./','./index.html','./app.js','./manifest.webmanifest','./assets/logo.png','./assets/icon-192.png','./assets/icon-512.png','./apple-touch-icon.png'];
const urls=STATIC.map(p=>new URL(p,self.location.href).href);
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await Promise.allSettled(urls.map(async url=>{
    const r=await fetch(url,{cache:'reload'});if(r.ok)await c.put(url,r);
  }));
  await self.skipWaiting();
})());});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith('carv-shell-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=urls.find(url=>new URL(url).pathname===u.pathname);
  if(!key)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const r=await fetch(e.request,{cache:'no-cache'});
      if(r.ok)await c.put(key,r.clone());
      return r;
    }catch{
      return (await c.match(key))||Response.error();
    }
  })());
});
