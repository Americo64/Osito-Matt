/* Service Worker · Osito Matt (PWA completa con soporte offline real) */
const CACHE_NAME = 'osito-matt-v13';
const CORE_ASSETS = [
  './index.html',
  './manifest.json',
  './audio/index.json',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './screenshot-wide.png',
  './screenshot-narrow.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Guarda cada recurso por separado para evitar que un fallo puntual deje el caché vacío
    await Promise.allSettled(
      CORE_ASSETS.map(async asset => {
        try {
          const req = new Request(asset, { cache: 'reload' });
          const res = await fetch(req);
          if (res && res.ok) {
            await cache.put(asset, res);
          }
        } catch (_) {
          // Si un recurso secundario falla temporalmente, conserva los demás
        }
      })
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Navegación HTML: intenta red primero para recibir mejoras y cae al caché sin conexión
  // (ignoreSearch permite que los accesos directos ?modulo=... abran offline)
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const netRes = await fetch(req);
        if (netRes && netRes.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put('./index.html', netRes.clone()).catch(() => {});
        }
        return netRes;
      } catch (_) {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match('./index.html', { ignoreSearch: true }))
          || (await cache.match(req, { ignoreSearch: true }));
      }
    })());
    return;
  }

  // Manifest e índice de audios locales: red primero para detectar voces nuevas
  if (url.origin === self.location.origin) {
    if (
      url.pathname.endsWith('manifest.json')
      || url.pathname.endsWith('manifest.webmanifest')
      || url.pathname.endsWith('/audio/index.json')
    ) {
      event.respondWith(
        fetch(req)
          .then(res => {
            if (res && res.ok) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then(c => c.put(req, clone)).catch(() => {});
            }
            return res;
          })
          .catch(() => caches.match(req, { ignoreSearch: true }))
      );
      return;
    }

    // Íconos y capturas: caché primero para carga instantánea y modo avión
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then(cached => {
        if (cached) return cached;
        return fetch(req).then(res => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, clone)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
      })
    );
    return;
  }

  // CDN externos (Tailwind, Lucide, Google Fonts): caché seguro si hay red (incluye opaque)
  event.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
