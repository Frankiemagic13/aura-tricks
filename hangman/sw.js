/* Offline copy of Hangman. Network first, so a new version shows at once; the saved copy is used with no internet.
   Only on your phone, when Settings > Offline is on. */
const N='hangman';
const FILES=['./','words.js','../kill.js','../aurakit/aurakit.js','../vol.js?v=3','../relay.js','../hui.js'];
const EXT=/^https:\/\/(magicsplitter\.fr|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(N);await c.addAll(FILES);
  for(const u of ['https://magicsplitter.fr/aura_peeksmith/aura-peeksmith.js','https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap'])
    try{await c.put(u,await fetch(u,{mode:'no-cors'}))}catch(x){}
  self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,own=r.url.startsWith(self.location.origin);
  if(r.method!=='GET'||!(own||EXT.test(r.url)))return;
  e.respondWith((async()=>{const c=await caches.open(N),key=r.mode==='navigate'?'./':r;
    try{const n=await fetch(r);if(n.ok||n.type==='opaque')c.put(key,n.clone());return n}
    catch(x){const h=await c.match(key);if(h)return h;throw x}})())});
