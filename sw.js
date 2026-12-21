// Keeps the player and posters available if the restaurant Wi-Fi drops.
var CACHE = 'posters-v1';

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(['./', 'player.js', 'posters.json']);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.hostname === 'api.github.com') return;

  if (req.destination === 'image') {
    // Images: cache first.
    e.respondWith(caches.match(req.url).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res.ok || res.type === 'opaque') {
          var copy = res.clone();
          e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(req.url, copy); }));
        }
        return res;
      });
    }));
  } else if (url.origin === location.origin) {
    // Pages and data: network first, saved copy when offline.
    var key = url.origin + url.pathname;
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) {
        var copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(key, copy); }));
      }
      return res;
    }).catch(function () { return caches.match(key); }));
  }
});
