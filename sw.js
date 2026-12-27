/* קודם מהרשת, כדי לקבל עדכונים; בלי אינטרנט או ברשת איטית – מהעותק השמור */
const NAME='pid-app-v1',FILES=['./','app.enc','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('pid-app-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
  const key=e.request.mode==='navigate'?self.registration.scope:u.origin+u.pathname;
  const net=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(NAME)).put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await(await caches.open(NAME)).match(key);if(!old)return net;
    const r=await Promise.race([net.catch(()=>null),new Promise(f=>setTimeout(f,4000,null))]);
    return r&&r.ok?r:old})())});
