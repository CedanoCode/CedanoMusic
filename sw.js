const CACHE = 'cedano-music-v23';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'songs.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // El audio va directo a la red: interceptarlo rompe la reproducción y el avance.
  if (/\.(mp3|m4a|wav|ogg)$/i.test(url.pathname)) return;
  if (url.origin !== location.origin) return;

  // Interfaz: primero la copia guardada (abre sin internet al instante)
  // y en segundo plano se baja la versión nueva para la próxima vez.
  if (e.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match('index.html', { ignoreSearch: true })
        || await cache.match('./', { ignoreSearch: true });
      const network = fetch('index.html', { cache: 'no-cache' }).then(res => {
        if (res.ok) cache.put('index.html', res.clone());
        return res;
      }).catch(() => null);
      if (cached) {
        e.waitUntil(network);
        return cached;
      }
      const fresh = await network;
      return fresh || new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    })());
    return;
  }

  // Resto de archivos de la app: caché primero, red de respaldo.
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }))
  );
});
