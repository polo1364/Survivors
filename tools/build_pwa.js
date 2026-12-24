// 把 build:web 的成品包成可安裝的 PWA，放進 docs/；GitHub Pages 從 main 的 docs/ 發布。
// 遊戲檔放在 docs/b-<指紋>/，每次重做會換掉上一版的資料夾；docs/ 裡的其他文件不動。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..'), web = path.join(root, 'dist/web'), out = path.join(root, 'docs');
const packs = fs.readdirSync(web).filter(f => /^index\.part\d+\.pck$/.test(f));
if (!packs.length) throw new Error('先執行 npm run build:web');
const files = ['index.js', 'index.wasm', ...packs, 'index.png', 'index.audio.worklet.js', 'index.audio.position.worklet.js', 'battle.js', 'legacy_bridge.js', 'favicon.ico'];
const read = f => f === 'app.js' ? fs.readFileSync(path.join(__dirname, 'pwa/app.js')) : fs.readFileSync(path.join(web, f));
files.push('app.js');
let html = fs.readFileSync(path.join(web, 'index.html'), 'utf8');
const hash = crypto.createHash('sha256').update(html);
for (const f of files) hash.update(f).update(read(f));
const build = 'b-' + hash.digest('hex').slice(0, 12);
const swap = (from, to) => { if (html.split(from).length !== 2) throw new Error('index.html 格式變了：' + from); html = html.replace(from, () => to); };
swap('<meta charset="utf-8">', `<meta charset="utf-8"><base href="${build}/">`);
// 鋪滿整個手機螢幕，包含瀏海兩側；貼邊按鈕由遊戲裡的 SafeArea 往內收。
swap('content="width=device-width, user-scalable=no, initial-scale=1.0"', 'content="width=device-width, user-scalable=no, initial-scale=1.0, viewport-fit=cover"');
swap('</head>', '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><style>#canvas{position:fixed;left:0;top:0}</style><link rel="manifest" href="../manifest.webmanifest"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="theme-color" content="#10140d"><script src="app.js"></script></head>');
swap("setStatusMode('hidden');\n\t\t}, displayFailureNotice)", `setStatusMode('hidden');\n\t\t\twindow.pwaReady(${JSON.stringify(files)});\n\t\t}, displayFailureNotice)`);
for (const old of fs.readdirSync(out)) if (/^b-[0-9a-f]{12}$/.test(old)) fs.rmSync(path.join(out, old), { recursive: true });
fs.mkdirSync(path.join(out, build), { recursive: true });
for (const f of files) fs.writeFileSync(path.join(out, build, f), read(f));
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
fs.copyFileSync(path.join(__dirname, 'pwa/sw.js'), path.join(out, 'sw.js'));
fs.copyFileSync(path.join(web, 'OFL.txt'), path.join(out, 'OFL.txt'));
fs.copyFileSync(path.join(root, 'manifest.webmanifest'), path.join(out, 'manifest.webmanifest'));
fs.cpSync(path.join(root, 'icons'), path.join(out, 'icons'), { recursive: true });
console.log(out, build);
