// Shows phone notifications when Taurus is added to the home screen of an iPhone, or opened in a browser.
// It keeps no copies of pages, so the site is always the newest one.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let n = {}; try { n = e.data.json(); } catch { /* shown with the usual words */ }
  e.waitUntil(self.registration.showNotification(n.title || 'Taurus Trading World', { body: n.body || '', icon: 'icon-192.png', data: { page: /^[a-z-]{1,30}$/.test(n.page) ? n.page : '' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const page = e.notification.data?.page || '';
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find((c) => c.url.startsWith(self.registration.scope));
    if (!open) return self.clients.openWindow(self.registration.scope + (page ? `#${page}` : ''));
    await open.focus(); open.postMessage({ page });
  })());
});
