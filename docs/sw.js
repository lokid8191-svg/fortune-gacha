// 인터넷이 되면 늘 새 버전을 받고, 안 되면 저장해 둔 앱을 연다
const PREFIX = 'fortune-gacha-', CACHE = PREFIX + '30cffb64ff';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// 같은 주소를 쓰는 다른 앱의 저장분은 건드리지 않는다
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).catch(async () => {
    const c = await caches.open(CACHE);
    return (await c.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' ? c.match('./') : Response.error());
  }));
});
