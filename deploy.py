"""배포용 폴더를 만든다: 앱 본체에 홈 화면 추가, 오프라인 실행, 공유 미리보기를 붙인다.
사용법: python3 deploy.py index.html web <결과 폴더> <배포 주소>   예) https://example.com/fortune/"""
import hashlib, json, pathlib, shutil, sys

app, web, out, url = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3]), sys.argv[4].rstrip('/') + '/'
html = app.read_text('utf-8')
head = f'''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="오늘의 운세">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{url}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
'''
mark = '<meta name="theme-color"'
assert html.count(mark) == 1 and html.count('</body>') == 1
html = html.replace(mark, head + mark)
html = html.replace('</body>', "<script>if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>\n</body>")
out.mkdir(parents=True, exist_ok=True)
(out / 'index.html').write_text(html, 'utf-8')
for f in web.glob('*.png'):
    shutil.copy(f, out)
icon = lambda n, s, p: {'src': n, 'sizes': f'{s}x{s}', 'type': 'image/png', 'purpose': p}
(out / 'manifest.webmanifest').write_text(json.dumps({
    'name': '오늘의 운세 뽑기', 'short_name': '오늘의 운세', 'description': '하루에 한 장, 레트로 게임기에서 뽑는 다정한 운세 카드', 'lang': 'ko',
    'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'orientation': 'portrait', 'background_color': '#F6E2D3', 'theme_color': '#F6E2D3',
    'icons': [icon('icon-192.png', 192, 'any'), icon('icon-512.png', 512, 'any'), icon('icon-maskable-512.png', 512, 'maskable')]}, ensure_ascii=False, indent=2), 'utf-8')
ver = hashlib.sha256(html.encode()).hexdigest()[:10]
(out / 'sw.js').write_text("""// 인터넷이 되면 늘 새 버전을 받고, 안 되면 저장해 둔 앱을 연다
const PREFIX = 'fortune-gacha-', CACHE = PREFIX + '%s';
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
""" % ver, 'utf-8')
print(out, sorted(p.name for p in out.iterdir()))
