const prefix='english-quest-', cacheName=prefix+'v2'
const files=['./','index.html','style.css','app.js','evaluate.js','speech.js','data.js','store.js','icons.svg','assets/mia.png','assets/180.png','assets/192.png','assets/512.png','manifest.webmanifest']
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))))
self.onactivate=e=>e.waitUntil((async()=>{
  for (const k of await caches.keys()) if(k.startsWith(prefix)&&k!==cacheName) await caches.delete(k)
  await clients.claim()
})())
self.onfetch=e=>{
  const u=new URL(e.request.url)
  if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
  e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
}
