const CACHE='hunt-v24';
const FILES=['https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js','https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css','https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js','./','index.html','explore.html','delivery.html',
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
'https://cdn.jsdelivr.net/npm/pmtiles@3.2.1/dist/pmtiles.js',
'https://cdn.jsdelivr.net/npm/protomaps-leaflet@4.0.1/dist/protomaps-leaflet.js'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  // Cache each asset independently so one failed CDN request cannot abort
  // installation of the whole service worker.
  await Promise.allSettled(FILES.map(url=>c.add(url)));
  await c.add('kathmandu.pmtiles').catch(()=>{});
})()));
self.addEventListener('install',()=>self.skipWaiting());
// game pages: newest from the internet first, saved copy when offline. Large files: saved copy first.
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url), page=e.request.mode==='navigate';
  const keep=res=>{ if(res.status===200 && (page || /\.(pmtiles|mp3)$/.test(url.pathname))){ const copy=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); } return res; };
  const saved=()=>caches.match(e.request,{ignoreSearch:page});
  e.respondWith(page ? fetch(e.request).then(keep).catch(saved) : saved().then(hit=>hit||fetch(e.request).then(keep)));
});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n))))));
