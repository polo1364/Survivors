// RPG Survivors 新版 PWA 的 service worker。
// 遊戲檔放在以內容指紋命名的資料夾，內容不會變：有快取就直接用。
// 首頁先問網路拿最新的，連不上才用快取；快取裡的首頁由 app.js 在整套檔案存好之後才更新。
const CACHE = 'rpgs-game';
const HOME = new URL('index.html', self.registration.scope).href;
const BUILD = new RegExp('^' + new URL(self.registration.scope).pathname + 'b-[0-9a-f]+/');

self.addEventListener('install', () => self.skipWaiting());
// 舊版遊戲的程式與圖片快取（rpgs-shell、rpgs-img）用不到了。存檔在 localStorage，不受影響。
self.addEventListener('activate', ev => ev.waitUntil(
  Promise.all(['rpgs-shell', 'rpgs-img'].map(k => caches.delete(k))).then(() => self.clients.claim())));

async function file(req) {
  const c = await caches.open(CACHE), hit = await c.match(req.url);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.status === 200) c.put(req.url, res.clone()).catch(() => { /* 空間滿了就不存 */ });
  return res;
}
async function home(req) {
  try {
    return await fetch(req.url, { cache: 'no-cache' });
  } catch (e) {
    const hit = await (await caches.open(CACHE)).match(HOME);
    if (hit) return hit;
    throw e;
  }
}
self.addEventListener('fetch', ev => {
  const req = ev.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate') ev.respondWith(home(req));
  else if (BUILD.test(url.pathname) && !req.headers.has('range')) ev.respondWith(file(req));
});
