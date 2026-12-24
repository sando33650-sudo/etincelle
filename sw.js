/* Étincelle, hors connexion. Chaque version a sa propre réserve de fichiers : jamais de mélange entre deux versions. */
const CACHE = 'etincelle-f3bbf2cd6e';
const FILES = ["./", "./fonts/figtree-500.woff2", "./fonts/figtree-700.woff2", "./fonts/figtree-800.woff2", "./fonts/lilita-one-400.woff2", "./icons/apple-touch-icon.png", "./icons/favicon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./js/app.js", "./js/art.js", "./js/audio.js", "./js/combat.js", "./js/data.js", "./js/pwa.js", "./js/view.js", "./js/weapon.js", "./manifest.webmanifest", "./pwa.css", "./vendor/three.min.js"];
// cache: 'reload' : la nouvelle version vient toujours du réseau, pas du cache du navigateur
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))))));
// D'autres jeux partagent la même adresse de base : on n'efface que les anciennes réserves d'Étincelle
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('etincelle-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'maj') self.skipWaiting() });
self.addEventListener('fetch', e => { const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; e.respondWith(caches.open(CACHE).then(c => r.mode === 'navigate' ? c.match('./') : c.match(r, { ignoreSearch: true })).then(hit => hit || fetch(r))) });
