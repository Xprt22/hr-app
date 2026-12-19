// بيحفظ شاشة الفتح واللوجو بس — النظام نفسه دايماً بيتجاب من جوجل (عشان أي تحديث يظهر على طول)
// + إشعارات الموبايل (إصدار 201): الإشعار بيظهر بصوت الموبايل واهتزاز، والرقم بيتحط على أيقونة الأبلكيشن
const C = 'hr-shell-v26', FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'logo.png', 'icon-maskable.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (u.origin !== location.origin) return;
  // الشبكة الأول، ولو مفيش نت يرجع للمحفوظ
  // الصفحة نفسها من غير كاش المتصفح (GitHub بيخزنها 10 دقايق) — عشان أي تحديث يظهر على طول
  const nav = e.request.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname);
  e.respondWith(fetch(e.request, nav ? { cache: 'no-store' } : undefined).then((r) => { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
const badge = (n) => { try { if (!self.navigator.setAppBadge) return Promise.resolve(); return n > 0 ? self.navigator.setAppBadge(n) : self.navigator.clearAppBadge(); } catch (e) { return Promise.resolve(); } };
self.addEventListener('push', (e) => {
  let d = {}; try { const j = e.data ? e.data.json() : {}; d = j.data || (j.notification ? Object.assign({}, j.notification, j.data) : j) || {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const n = +d.n || 0;
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'رسالة جديدة', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'hr', renotify: true, silent: false, requireInteraction: false, vibrate: [250, 120, 250], data: { id: d.tag || '' }, lang: 'ar', dir: 'rtl' }),
    badge(n)
  ]));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const id = (e.notification.data && e.notification.data.id) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.indexOf(self.registration.scope) === 0);
    if (c) { c.postMessage({ t: 'open', id: id }); return c.focus(); }
    return self.clients.openWindow('./?open=' + encodeURIComponent(id));
  }));
});
