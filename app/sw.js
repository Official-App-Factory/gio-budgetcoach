// Gio The Budgetcoach - service worker: laat de app offline werken en houdt hem automatisch up-to-date.
// Alleen de bestanden van de app zelf worden bewaard; bankgegevens komen hier nooit langs.
const CACHE = 'gio-the-budgetcoach-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;           // AI, Ko-fi enz.: gewoon via internet
  e.respondWith(fetch(r).then(res => {                                       // eerst de nieuwste versie proberen
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r.mode === 'navigate' ? './index.html' : r, copy)); }
    return res;
  }).catch(() => caches.match(r.mode === 'navigate' ? './index.html' : r).then(x => x || caches.match('./index.html'))));  // offline: bewaarde versie
});
