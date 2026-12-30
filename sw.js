// Offline support: use the network when there is one, fall back to the last good copy.
const C = 'sublevel-nine', FILES = ['./', 'css/style.css', 'js/ui.js', 'js/engine.js', 'js/data.js', 'js/sprites.js', 'js/audio.js', 'js/fx.js', 'js/extras.js', 'js/games.js', 'js/allies.js', 'js/arcade.js', 'js/title.js', 'js/farewells.js', 'js/casino.js', 'img/scare.jpg', 'manifest.webmanifest', 'icons/icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
