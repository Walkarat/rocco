// Garde tout le jeu dans l'iPad : il marche sans internet.
const V='rocco-7c18e569',FILES=["./", "art.js", "audio.js", "chemin.js", "data.js", "engine.js", "fonts/andika-latin-700-normal.woff2", "fonts/fredoka-latin-500-normal.woff2", "fonts/fredoka-latin-700-normal.woff2", "games.js", "grands.js", "icon-180.png", "icon-512.png", "icons.js", "ios.js", "main.js", "manifest.webmanifest", "parents.js", "path.js", "race.js", "raceart.js", "studio.js", "style.css"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
