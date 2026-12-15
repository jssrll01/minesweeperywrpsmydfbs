const VERSION = 'v1';
const STATIC = 'mines-static-' + VERSION;
const RUNTIME = 'mines-runtime-' + VERSION;
const CORE = ['./', './index.html', './manifest.webmanifest', './favicon.svg'];

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(STATIC);
    await Promise.all(CORE.map(async function (u) {
      try { await cache.add(new Request(u, { cache: 'reload' })); } catch (e) {}
    }));
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.filter(function (k) {
      return k.indexOf('mines-') === 0 && k !== STATIC && k !== RUNTIME;
    }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function cacheable(res) {
  return res && res.status === 200 && (res.type === 'basic' || res.type === 'cors');
}
async function put(name, req, res) {
  try { const c = await caches.open(name); await c.put(req, res); } catch (e) {}
}
async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (cacheable(res)) put(STATIC, req, res.clone());
    return res;
  } catch (e) {
    const hit = (await caches.match(req)) || (await caches.match('./index.html')) || (await caches.match('./'));
    return hit || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}
async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (cacheable(res)) put(STATIC, req, res.clone());
    return res;
  } catch (e) {
    return new Response('', { status: 504 });
  }
}
async function swr(req) {
  const cache = await caches.open(RUNTIME);
  const hit = await cache.match(req);
  const net = fetch(req).then(function (res) {
    if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(function () {});
    return res;
  }).catch(function () { return null; });
  if (hit) return hit;
  const res = await net;
  return res || new Response('', { status: 504 });
}

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!same && !font) return;
  if (req.mode === 'navigate') { event.respondWith(networkFirst(req)); return; }
  if (font) { event.respondWith(swr(req)); return; }
  event.respondWith(cacheFirst(req));
});
