// PAS À PAS — service worker : hors connexion + notifications de rappel
const CACHE = 'pasapas-v3';
const CORE = ['./', 'index.html', 'css/app.css', 'config.js', 'js/app.js', 'js/data.js', 'js/store.js', 'js/ui.js', 'js/figure.js',
  'js/session.js', 'js/sync.js', 'js/ble.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/badge.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pasapas') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || /supabase/.test(u.host)) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok && (u.origin === location.origin || u.host.includes('fonts'))) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

// Rappels envoyés par le serveur
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch { d = { title: 'Pas à pas', body: e.data?.text() || '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Pas à pas', {
    body: d.body || '', tag: d.tag || 'pasapas', renotify: true,
    icon: 'icons/icon-192.png', badge: 'icons/badge.png', data: { url: d.url || './' }, vibrate: [80, 60, 80],
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    const w = ws.find((x) => x.url.startsWith(self.registration.scope));
    return w ? w.focus() : clients.openWindow(url);
  }));
});
