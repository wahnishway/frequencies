const V = 'freq-v15';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const nav = req.mode === 'navigate';
  // Network first so updates arrive; cache fallback so it always opens offline.
  // Never pass options to fetch() with a navigate request (that throws on iPhone and Chrome); build a plain request instead.
  const net = nav ? new Request(new URL(req.url).pathname, { cache: 'no-cache', credentials: 'same-origin' }) : req;
  e.respondWith(
    fetch(net).then(r => {
      if (r && r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(nav ? 'index.html' : req, copy)); }
      return r;
    }).catch(() =>
      caches.match(nav ? 'index.html' : req, { ignoreSearch: true })
        .then(r => r || caches.match('index.html'))
        .then(r => r || caches.match('./'))
        .then(r => r || new Response('<!doctype html><meta name=viewport content="width=device-width"><body style="background:#0e0b08;color:#eee;font:16px -apple-system;padding:40px">Frequencies is offline and has no saved copy yet. Connect to the internet once and reopen.</body>', { headers: { 'Content-Type': 'text/html' } })))
  );
});
