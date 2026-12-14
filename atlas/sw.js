const CACHE = 'atlas-relief-v7';
const SHELL = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function store(req, res) {
  if (res && res.ok) {
    caches.open(CACHE).then(c => c.put(req, res.clone())).catch(() => {});
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const sameOrigin = new URL(req.url).origin === self.location.origin;

  if (sameOrigin) {
    // Coque de l'app : cache d'abord
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => store(req, res))));
  } else {
    // Données et tuiles externes : réseau d'abord, cache en secours
    e.respondWith(
      fetch(req).then(res => store(req, res)).catch(() => caches.match(req))
    );
  }
});
