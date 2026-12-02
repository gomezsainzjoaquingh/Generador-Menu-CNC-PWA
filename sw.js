// Solo recursos públicos de la interfaz. Nunca almacenar menús, tokens ni respuestas API.
const CACHE = "cnc-menu-pwa-v1";
const STATIC = ["./","./index.html","./styles.css","./app.js","./session.js","./pdf.js","./manifest.webmanifest","./assets/icon.svg","./assets/icon-180.png","./assets/icon-192.png","./assets/icon-512.png","./assets/menu_template_pdf.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(STATIC)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(url.pathname.includes("/wp-json/"))return;
  if(!STATIC.some(item=>new URL(item,self.registration.scope).pathname===url.pathname))return;
  event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}return response;}).catch(()=>caches.match(request)));
});