const CACHE = 'panduan-ibadah-v4';
const CORE = ['./', './index.html', './manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(CORE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var sameOrigin = url.origin === location.origin;

  // Navigasi: cuba rangkaian, gagal -> index.html dari cache (offline)
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (r) {
        var cp = r.clone();
        caches.open(CACHE).then(function (c) { c.put('./index.html', cp); });
        return r;
      }).catch(function () { return caches.match('./index.html'); })
    );
    return;
  }

  // Audio: cache fail penuh (guna pathname sbg kunci, abaikan header Range)
  // supaya offline berfungsi walaupun browser hantar Range request.
  // Padan mana-mana .mp3 (folder audio/ atau mathurat-audio/).
  if (sameOrigin && /\.mp3$/i.test(url.pathname)) {
    e.respondWith(
      caches.match(url.pathname).then(function (cached) {
        if (cached) return cached;
        return fetch(url.pathname).then(function (r) {
          if (r && r.status === 200) {
            var cp = r.clone();
            caches.open(CACHE).then(function (c) { c.put(url.pathname, cp); });
          }
          return r;
        }).catch(function () { return caches.match(url.pathname); });
      })
    );
    return;
  }

  var fontHost = url.hostname.indexOf('googleapis.com') !== -1 || url.hostname.indexOf('gstatic.com') !== -1;

  // Cache-first; simpan ke cache untuk aset sendiri + font Google (offline)
  e.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (r) {
        if (r && r.status === 200 && (sameOrigin || fontHost)) {
          var cp = r.clone();
          caches.open(CACHE).then(function (c) { c.put(req, cp); });
        }
        return r;
      }).catch(function () { return new Response('', { status: 504, statusText: 'Offline' }); });
    })
  );
});
