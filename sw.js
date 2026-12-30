const id='mail1998-9625a9ad58b6',files=["art0.js", "art1.js", "art2.js", "art3.js", "art4.js", "art5.js", "art6.js", "art7.js", "art8.js", "story.js", "engine.js", "control.js", "game.js", "index.html", "manifest.webmanifest", "ic32.png", "ic180.png", "ic192.png", "ic512.png", "style.css", "install.js"];
self.addEventListener('install',e=>e.waitUntil((async()=>{let cache=await caches.open(id);await cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(let x of await caches.keys())if(x.startsWith('mail1998-')&&x!==id)await caches.delete(x);await clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 let path=new URL(e.request.url).pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
 if(files.includes(path))e.respondWith(caches.open(id).then(async c=>await c.match(path)||fetch(e.request)))
});