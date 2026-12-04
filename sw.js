// RPG Survivors 的 service worker（2026-12-04）：讓遊戲可以安裝成 App、離線也能開。
// 兩個快取：
//   rpgs-shell：網頁本體（index.html、*.js、manifest、圖示）。先問網路拿最新的，連不上才用快取。
//   rpgs-img  ：圖片（img/）與音效（assets/sfx/）。有快取就直接用，沒有才下載並存起來。
//               圖片換了內容時，由網頁比對 img/manifest.json 的指紋，把舊的那幾張從快取刪掉（見 index.html 最下面）。
const SHELL = 'rpgs-shell', MEDIA = 'rpgs-img';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(SHELL).then(c => c.addAll(CORE)).catch(() => { /* 離線安裝不到沒關係，之後用到再存 */ }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rpgs-') && k !== SHELL && k !== MEDIA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const isMedia = p => p.includes('/img/') || p.includes('/assets/sfx/');

// 圖片與音效：快取優先。網址後面的 ?retry=… 不算進快取的鍵。
async function media(req, url) {
  const c = await caches.open(MEDIA), key = url.origin + url.pathname;
  const hit = await c.match(key);
  if (hit) return hit;
  const res = await fetch(url.href, { cache: 'no-cache' });   // 快取裡沒有才會走到這裡；跟伺服器確認過再拿，才不會撿到瀏覽器自己留的舊圖
  if (res.ok && res.status === 200) c.put(key, res.clone()).catch(() => { /* 空間滿了就不存 */ });
  return res;
}
// 分段請求（音效）：快取裡有整個檔案就自己切一段回去；沒有就照常走網路，同時在背後把整個檔案抓下來存好，下次（或離線時）就有了。
async function ranged(ev, req, url) {
  const c = await caches.open(MEDIA), key = url.origin + url.pathname, hit = await c.match(key);
  if (!hit) { ev.waitUntil(media(req, url).catch(() => { /* 抓不到就下次再說 */ })); return fetch(req); }
  const buf = await hit.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m) return new Response(buf, { status: 200, headers: hit.headers });
  const s = Math.min(+m[1], buf.byteLength - 1), e = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(s, e + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${s}-${e}/${buf.byteLength}`, 'Content-Length': String(e - s + 1), 'Accept-Ranges': 'bytes' } });
}
// 網頁本體：網路優先；存的時候把同一個檔案的舊版本（?v= 不同）換掉。離線時不管 ?v= 是多少都拿得到。
async function shell(req, url) {
  const c = await caches.open(SHELL), key = url.origin + url.pathname;
  try {
    const res = await fetch(req);
    if (res.ok && res.status === 200) c.put(key, res.clone()).catch(() => { /* 存不了就算了 */ });
    return res;
  } catch (e) {
    const hit = await c.match(key) || (req.mode === 'navigate' ? await c.match(new URL('index.html', self.registration.scope).href) : null);
    if (hit) return hit;
    throw e;
  }
}
self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.headers.has('range')) { if (isMedia(url.pathname)) ev.respondWith(ranged(ev, req, url)); return; }   // <audio> 要音效時是分段請求
  if (url.pathname.endsWith('/img/manifest.json')) return;   // 指紋表一定要拿最新的
  ev.respondWith(isMedia(url.pathname) ? media(req, url) : shell(req, url));
});
