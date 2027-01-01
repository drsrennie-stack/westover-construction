/* Keeps a copy of the app's own files so it opens even when the internet is slow. Customer information is never stored here. */
const V = 'westover-jobs-1', FILES = ['./', 'scene.webp', 'logo.webp', 'redhat-display.woff2', 'redhat-text.woff2', 'icon-192.png', 'manifest.webmanifest'];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('westover-jobs-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
