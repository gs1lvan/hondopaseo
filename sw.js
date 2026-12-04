const CACHE='hondopaseo-v32';
const ASSETS=["appearance.js?v=skins-final-5", "appearance.css?v=route-position-6", "appearance.js", "appearance.css", "assets/fonts/fonts.css", "assets/fonts/essential.woff", "assets/fonts/heritage.woff", "assets/fonts/reading.woff", "assets/fonts/font-00.woff", "assets/fonts/font-01.woff", "assets/fonts/font-02.woff", "assets/fonts/font-03.woff", "assets/fonts/font-04.woff", "assets/fonts/font-05.woff", "assets/fonts/font-06.woff", "assets/fonts/font-07.woff", "assets/fonts/font-08.woff", "assets/fonts/font-09.woff", "assets/fonts/font-10.woff", "data.json?v=fixed-routes-2", "photos.json?v=fixed-routes-2", "ricote.json?v=fixed-routes-2", "ricote-photos.json?v=fixed-routes-2", "Ricote_paradas.kml", "route-progress.js?v=skins-7", "menu.js?v=skins-2", "styles.css?v=route-position-13", "swipe.js?v=route-dissolve-11", "app.js?v=route-position-15", "rutas.css?v=hp-home-10", "assets/icon.svg?v=hp-menu-1", "menu.js", "./", "index.html", "styles.css", "app.js", "data.json", "photos.json", "manifest.webmanifest", "assets/icon.svg", "assets/leaflet.js", "assets/leaflet.css", "Cartagena_patrimonio_puerto_navidad.kml", "assets/cartagena-01-puerto.webp", "assets/cartagena-02-arqva.webp", "assets/cartagena-03-anfiteatro.webp", "assets/cartagena-04-merced.webp", "assets/cartagena-05-duque.webp", "assets/cartagena-06-peral.webp", "assets/cartagena-07-sanfrancisco.webp", "assets/cartagena-08-santaflorentina.webp", "assets/cartagena-09-carmen.webp", "assets/cartagena-10-jabonerias.webp", "assets/cartagena-11-puertas.webp", "assets/cartagena-12-sansebastian.webp", "assets/cartagena-13-mayor.webp", "assets/cartagena-14-ayuntamiento.webp", "assets/cartagena-15-cavite.webp", "rutas.css", "ricote.html", "ricote.js", "ricote.json", "ricote-photos.json", "assets/ricote-blanca.webp", "assets/ricote-ricote.webp", "assets/ricote-abaran.webp", "assets/ricote-ojos.webp", "assets/ricote-ulea.webp", "assets/ricote-villanueva.webp", "assets/ricote-cieza.webp", "assets/ricote-archena.webp"];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(asset=>new Request(asset,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('cartagena-guide-')||k.startsWith('hondopaseo-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    const url=new URL(req.url);url.search='';url.hash='';
    if(url.pathname.endsWith('/'))url.pathname+='index.html';
    event.respondWith(fetch(req,{cache:'no-cache'}).then(async response=>{
      if(response.ok){const cache=await caches.open(CACHE);await cache.put(url.href,response.clone());}
      return response;
    }).catch(()=>caches.match(url.href)));
    return;
  }
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req)));
});

