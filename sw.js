/* Change CACHE_VERSION whenever deploying a new app shell. */
const CACHE_VERSION = '3.2.0';
const PREFIX = 'handcopy-bible:' + self.registration.scope + ':';
const CACHE = PREFIX + CACHE_VERSION;
const ROOT = self.registration.scope;
const INDEX = new URL('index.html', ROOT).href;
const ASSETS = ['index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'].map(path => new URL(path,ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(url,{cache:'reload'})));
  })());
  // Wait until the user accepts an update, or closes every old tab.
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if(event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin) return;
  if(event.request.mode==='navigate' && (url.pathname===new URL(ROOT).pathname||url.pathname===new URL(INDEX).pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      return await cache.match(INDEX) || fetch(event.request);
    })());
  } else if(ASSETS.includes(url.href)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      return await cache.match(event.request)||fetch(event.request);
    })());
  }
});
