// Offline support: use the network when there is one, fall back to the last good copy.
const C = 'sublevel-nine', FILES = ['./', 'css/style.css', 'js/ui.js', 'js/engine.js', 'js/world.js', 'js/data.js', 'js/sprites.js', 'js/audio.js', 'js/fx.js', 'js/extras.js', 'js/games.js', 'js/allies.js', 'js/arcade.js', 'js/title.js', 'js/farewells.js', 'js/casino.js', 'js/closeups.js', 'js/trees.js', 'js/sky.js', 'js/scenery.js', 'js/home.js', 'js/growth.js', 'js/speak.js', 'js/locals.js', 'fonts/pixelify.woff2', 'fonts/atkinson-400.woff2', 'fonts/atkinson-700.woff2', 'fonts/cinzel.woff2', 'img/scare.jpg', 'img/close/rat.jpg', 'img/close/eye.jpg', 'img/close/soul.jpg', 'img/close/star.jpg', 'img/close/doll.jpg', 'img/close/bat.jpg', 'img/close/toad.jpg', 'img/close/bones.jpg', 'img/close/imp.jpg', 'img/close/brick.jpg', 'img/close/spoon.jpg', 'img/close/pretzel.jpg', 'img/close/plunger.jpg', 'img/close/cheese.jpg', 'img/close/rock.jpg', 'img/close/sock.jpg', 'manifest.webmanifest', 'icons/icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
