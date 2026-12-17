// 打包 itch.io 網頁版（在瀏覽器裡直接玩）：npm run classic:build:web
// itch.io 的網頁遊戲 zip 最多 1000 個檔案，但 img/ 有三千多張圖，所以：
// 1. 圖片依檔名分組，合併成 dist/original-electron/web/pk/*.bin 幾十個資料包，另寫一份 pk/index.json（每張圖在哪個包、第幾個位元組、多長）
// 2. 網頁版多一個 service worker（sw_itch.js），攔下遊戲對 img/xxx 的請求，從資料包切出那張圖回傳。
//    遊戲程式完全不用改，用到哪包才下載哪包，下載過的存在瀏覽器快取。
// 3. index.html 是一個很小的啟動頁：先裝好 service worker，再轉到 game.html（原本的 index.html）。
//    瀏覽器不給裝（無痕視窗、封鎖第三方 Cookie 等）時，顯示說明與「在新分頁開啟」按鈕。
// 4. 壓成 dist/original-electron/RPG-Survivors-web.zip，上傳到 itch.io 時勾「This file will be played in the browser」。
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist', 'original-electron');
const WEB = path.join(DIST, 'web');
const ZIP = path.join(DIST, 'RPG-Survivors-web.zip');
const PACK_MAX = 2 * 1048576;   // 每包大約 2 MB：太大會讓第一次用到某隻怪時等比較久，太小檔案數會變多
const MAX_FILES = 1000;         // itch.io 網頁版上限
const isBak = f => /\.bak(\.|$)/.test(f);
const MIME = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', json: 'application/json' };

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (isBak(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

fs.rmSync(WEB, { recursive: true, force: true });
fs.mkdirSync(WEB, { recursive: true });
if (!fs.existsSync(path.join(ROOT, 'lang', 'en.js'))) throw new Error('lang/en.js 不存在，先跑 npm run i18n:build');

// ── 程式與其他小檔：照搬（不要網頁 App 用的 sw.js / pwa.js，網頁版有自己的 service worker）──
for (const f of fs.readdirSync(ROOT)) {
  if (isBak(f)) continue;
  if (f.endsWith('.js') && f !== 'sw.js' && f !== 'pwa.js') fs.copyFileSync(path.join(ROOT, f), path.join(WEB, f));
}
for (const d of ['lang', 'icons']) copyDir(path.join(ROOT, d), path.join(WEB, d));
copyDir(path.join(ROOT, 'assets', 'sfx'), path.join(WEB, 'assets', 'sfx'));

// ── game.html：原本的 index.html，拿掉 App 安裝用的 manifest 與 pwa.js ──
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const before = html.length;
html = html.replace(/<link rel="manifest"[^>]*>\s*/, '').replace(/<script src="pwa\.js[^"]*"><\/script>\s*/, '');
if (html.length === before || /pwa\.js|rel="manifest"/.test(html)) throw new Error('index.html 的 manifest / pwa.js 沒有拿乾淨，檢查一下格式是否改過');
fs.writeFileSync(path.join(WEB, 'game.html'), html);

// ── 圖片資料包 ──
// 同一個角色／怪物的各個動作（_move、_attack…）放同一包，排在一起的大多是同一系列，一起用到的機率高
const IMG = path.join(ROOT, 'img');
const files = fs.readdirSync(IMG).filter(f => !isBak(f) && f !== 'manifest.json' && fs.statSync(path.join(IMG, f)).isFile()).sort();
const groupKey = f => f.replace(/_(attack|death|hurt|idle|move)\.[a-z]+$/, '').replace(/\.[a-z]+$/, '');
const groups = [];
for (const f of files) {
  const k = groupKey(f), last = groups[groups.length - 1];
  if (last && last.key === k) last.files.push(f); else groups.push({ key: k, files: [f] });
}
fs.mkdirSync(path.join(WEB, 'pk'));
const index = { packs: [], files: {} };
let cur = null;
const flush = () => {
  if (!cur || !cur.bufs.length) return;
  const name = `${index.packs.length}.bin`;
  fs.writeFileSync(path.join(WEB, 'pk', name), Buffer.concat(cur.bufs));
  index.packs.push(name);
  cur = null;
};
for (const g of groups) {
  const bufs = g.files.map(f => fs.readFileSync(path.join(IMG, f)));
  const size = bufs.reduce((s, b) => s + b.length, 0);
  if (cur && cur.size + size > PACK_MAX) flush();
  if (!cur) cur = { bufs: [], size: 0 };
  g.files.forEach((f, i) => {
    const ext = f.split('.').pop().toLowerCase();
    if (!MIME[ext]) throw new Error('不認得的圖片格式：' + f);
    index.files[f] = [index.packs.length, cur.size, bufs[i].length, MIME[ext]];
    cur.bufs.push(bufs[i]);
    cur.size += bufs[i].length;
  });
}
flush();
const indexJson = JSON.stringify(index);
fs.writeFileSync(path.join(WEB, 'pk', 'index.json'), indexJson);
const BUILD = crypto.createHash('sha1').update(indexJson).update(html).digest('hex').slice(0, 10);

// ── service worker ──
fs.writeFileSync(path.join(WEB, 'sw_itch.js'), `// itch.io 網頁版用：把 img/xxx 的請求改從 pk/ 資料包切出來（由 tools/build_web.js 產生，不要手改）
'use strict';
const BUILD = '${BUILD}';
const CACHE = 'rpgs-web-' + BUILD;          // itch.io 所有網頁遊戲共用同一個網域，快取名稱要夠獨特
const BASE = new URL('./', self.location).href;
const IMG = BASE + 'img/';
let indexP = null;
const packs = new Map();

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('rpgs-web-') && k !== CACHE) await caches.delete(k);   // 舊版本的資料包
  await self.clients.claim();
})()));

function getIndex() {
  if (!indexP) {
    indexP = fetch(BASE + 'pk/index.json').then(r => { if (!r.ok) throw new Error('index ' + r.status); return r.json(); });
    indexP.catch(() => { indexP = null; });
  }
  return indexP;
}
function getPack(name) {
  let p = packs.get(name);
  if (!p) {
    p = (async () => {
      const url = BASE + 'pk/' + name;
      const c = await caches.open(CACHE).catch(() => null);
      let r = c && await c.match(url);
      if (!r) {
        r = await fetch(url);
        if (!r.ok) throw new Error('pack ' + r.status);
        if (c) await c.put(url, r.clone()).catch(() => {});
      }
      return r.arrayBuffer();
    })();
    p.catch(() => packs.delete(name));   // 失敗的下次重新下載（遊戲那邊會自己重試）
    packs.set(name, p);
  }
  return p;
}

self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (!url.startsWith(IMG)) return;
  e.respondWith((async () => {
    const idx = await getIndex();
    const ent = idx.files[decodeURIComponent(url.slice(IMG.length))];
    if (!ent) return new Response('', { status: 404 });
    const buf = await getPack(idx.packs[ent[0]]);
    return new Response(buf.slice(ent[1], ent[1] + ent[2]), { headers: { 'Content-Type': ent[3], 'Cache-Control': 'no-store' } });
  })().catch(() => Response.error()));
});
`);

// ── 啟動頁 ──
fs.writeFileSync(path.join(WEB, 'index.html'), `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>RPG Survivors</title>
<style>
html,body{margin:0;height:100%;background:#10140d;color:#f7edd1;font:16px/1.6 "Segoe UI","Yu Gothic UI","Microsoft JhengHei",system-ui,sans-serif}
body{display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;box-sizing:border-box}
#box{max-width:560px}
h1{margin:0 0 8px;font-size:28px;color:#ffdb38}
p{margin:8px 0;color:#e3d4ad}
button{margin-top:14px;padding:10px 22px;font:inherit;font-weight:700;color:#211a17;background:#f59a2b;border:0;border-radius:8px;cursor:pointer}
</style>
</head>
<body>
<div id="box"><h1>RPG Survivors</h1><p id="msg">Loading…</p></div>
<script>
(function () {
  // 語言跟遊戲同一個設定（rpgs_lang），沒有就看瀏覽器語言
  var lang = 'en';
  try { lang = localStorage.getItem('rpgs_lang') || ''; } catch (e) { lang = ''; }
  if (!lang) { var n = (navigator.language || '').toLowerCase(); lang = n.indexOf('zh') === 0 ? 'zh' : n.indexOf('ja') === 0 ? 'ja' : 'en'; }
  var ALL = {
    en: ['Loading…', 'Your browser blocked the storage this game needs to load its images. This usually happens in private windows or when third-party cookies are blocked.', 'Open in a new tab', 'Or try Chrome / Edge / Firefox in a normal window, or play the Windows download.'],
    ja: ['読み込み中…', 'ブラウザがゲームのデータ保存をブロックしたため、画像を読み込めません。プライベートウィンドウや、サードパーティ Cookie をブロックしている場合によく起こります。', '新しいタブで開く', '通常のウィンドウの Chrome / Edge / Firefox で試すか、Windows 版をダウンロードしてください。'],
    zh: ['載入中…', '瀏覽器封鎖了遊戲需要的儲存空間，圖片載入不了。通常是在無痕視窗，或封鎖了第三方 Cookie 時發生。', '在新分頁開啟', '也可以改用一般視窗的 Chrome / Edge / Firefox，或下載 Windows 版。'],
  };
  var T = ALL[lang] || ALL.en;
  var msg = document.getElementById('msg');
  msg.textContent = T[0];
  var done = false;
  function go() { if (done) return; done = true; location.replace('game.html' + location.search + location.hash); }
  function fail() {
    if (done) return; done = true;
    var box = document.getElementById('box');
    msg.textContent = T[1];
    if (window.top !== window) {
      var b = document.createElement('button'); b.textContent = T[2];
      b.onclick = function () { window.open(location.href, '_blank'); };
      box.appendChild(b);
    }
    var p = document.createElement('p'); p.textContent = T[3]; box.appendChild(p);
  }
  try {
    if (!('serviceWorker' in navigator)) return fail();
    navigator.serviceWorker.register('sw_itch.js', { scope: './' }).then(function () {
      return navigator.serviceWorker.ready;
    }).then(go, fail);
    setTimeout(fail, 20000);
  } catch (e) { fail(); }
})();
</script>
</body>
</html>
`);

// ── 檢查與壓縮 ──
const all = walk(WEB);
const total = all.reduce((s, f) => s + fs.statSync(f).size, 0);
const mb = n => (n / 1048576).toFixed(1) + ' MB';
console.log(`圖片 ${files.length} 張 → ${index.packs.length} 個資料包`);
console.log(`網頁版共 ${all.length} 個檔案，${mb(total)}（itch.io 上限 ${MAX_FILES} 個）`);
if (all.length >= MAX_FILES) throw new Error('檔案數超過 itch.io 網頁版上限');
fs.rmSync(ZIP, { force: true });
execFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-a', '-c', '-f', ZIP, '-C', WEB, '.'], { stdio: 'inherit' });
console.log('上傳用 zip：', ZIP, mb(fs.statSync(ZIP).size));
