// Hanoukia : fonctionne sans Internet une fois ouverte une première fois.
// Changer VERSION à chaque nouvelle mise en ligne pour que les appareils se mettent à jour.
var VERSION = 'hanoukia-v2';
var FICHIERS = ['./hanoukia.html', './manifest.webmanifest', './icone-180.png', './icone-192.png', './icone-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (noms) {
    return Promise.all(noms.filter(function (n) { return n !== VERSION; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

// réseau d'abord (pour recevoir les mises à jour), sinon la copie gardée
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        var copie = r.clone();
        caches.open(VERSION).then(function (c) { c.put(e.request, copie); });
      }
      return r;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true });
    })
  );
});
