// Red primero para los archivos propios (siempre la última versión); la copia guardada se usa sin conexión.
const CACHE="jan-sona-v14";
const CORE=["./","index.html","css/styles.css","img/sitelen.png","js/data.js","js/app.js","js/vocab.js","js/aprender.js","js/registro-sw.js","js/traductor.js","js/avisos.js","js/push.js","js/supabase.js","manifest.json","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/favicon-48.png","icons/icon.svg","icons/maskable-512.png"];
const EXTRA=["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js","https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap"];
self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})));
  await Promise.allSettled(EXTRA.map(u=>c.add(new Request(u,{mode:"cors"}))));
  await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith("jan-sona-")&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
// Notificación enviada por el servidor (llega con la app cerrada). La misma etiqueta agrupa cada conversación.
self.addEventListener("push",e=>{
  let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||"Jan Sona",{body:d.body||"Tenés una novedad",icon:"icons/icon-192.png",badge:"icons/favicon-48.png",tag:d.tag||"jan-sona",renotify:!!d.loud,data:{kind:d.kind,from:d.from}}));
});
// Al tocar un aviso del sistema, vuelve a la app y abre la sección correspondiente.
self.addEventListener("notificationclick",e=>{
  e.notification.close();const go=e.notification.data||{};
  e.waitUntil((async()=>{
    const [w]=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(w){await w.focus();w.postMessage({aviso:go})}else await self.clients.openWindow(go.from?"./#aviso="+encodeURIComponent(go.kind+":"+go.from):"./");
  })());
});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  const own=u.origin===location.origin;
  // Nunca se guardan las respuestas de Supabase ni de otros servicios.
  if(!own&&!["cdn.jsdelivr.net","fonts.googleapis.com","fonts.gstatic.com"].includes(u.hostname))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),key=r.mode==="navigate"?"index.html":r;
    if(!own){const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==="opaque")await c.put(r,res.clone());return res}
    try{
      const res=await fetch(r.url,{cache:"no-cache",credentials:"same-origin",signal:AbortSignal.timeout?.(8000)});
      if(res.ok&&!res.redirected&&(r.mode!=="navigate"||u.pathname==="/"||u.pathname.endsWith("index.html")))await c.put(key,res.clone());
      return res;
    }catch(err){const hit=await c.match(key,{ignoreSearch:true});if(hit)return hit;throw err}
  })());
});
