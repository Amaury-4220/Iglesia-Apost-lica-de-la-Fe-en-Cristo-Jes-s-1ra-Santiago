// public/sw.js
// Service worker mínimo: necesario en varios navegadores para que
// aparezca la opción de "Instalar app". No hace caché agresivo todavía;
// solo deja la app lista para funcionar como PWA instalable.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Por ahora simplemente deja pasar las peticiones normales.
  event.respondWith(fetch(event.request));
});
