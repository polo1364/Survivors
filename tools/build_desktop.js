// 打包 Windows 桌面版（給 itch.io 上傳）：npm run classic:build:win
// 1. 只把遊戲執行時用得到的檔案複製到 dist/original-electron/stage（不含 assets/ 的 PNG 原圖、art_source、備份檔、工具）
// 2. 用 @electron/packager 包成 dist/original-electron/RPG Survivors-win32-x64/
// 3. 壓成 dist/original-electron/RPG-Survivors-windows-x64.zip，這個 zip 直接上傳到 itch.io
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist', process.argv.includes('--transfer-only')?'save-import':'original-electron');
const STAGE = path.join(DIST, 'stage');
const NAME = 'RPG Survivors';
const ZIP = path.join(DIST, 'RPG-Survivors-windows-x64.zip');
const isBak = f => /\.bak(\.|$)/.test(f);

function copyDir(src, dst, filter = () => true) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (isBak(e.name) || !filter(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d, filter); else fs.copyFileSync(s, d);
  }
}

(async () => {
  const { packager } = await import('@electron/packager');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

  fs.rmSync(STAGE, { recursive: true, force: true });
  fs.mkdirSync(STAGE, { recursive: true });
  if (!process.argv.includes('--transfer-only')) for (const f of fs.readdirSync(ROOT)) {
    if (isBak(f)) continue;
    if (f === 'index.html' || f === 'manifest.webmanifest' || (f.endsWith('.js') && f !== 'sw.js')) fs.copyFileSync(path.join(ROOT, f), path.join(STAGE, f));
  }
  const transferOnly=process.argv.includes('--transfer-only');
  for (const d of transferOnly?['desktop']:['img', 'lang', 'icons', 'desktop']) copyDir(path.join(ROOT, d), path.join(STAGE, d));
  if (!transferOnly) copyDir(path.join(ROOT, 'assets', 'sfx'), path.join(STAGE, 'assets', 'sfx'));
  fs.writeFileSync(path.join(STAGE, 'package.json'), JSON.stringify({
    name: pkg.name, productName: NAME, version: pkg.version, description: NAME, main: 'desktop/main.js',
  }, null, 2));
  if (!transferOnly && !fs.existsSync(path.join(STAGE, 'lang', 'en.js'))) throw new Error('lang/en.js 不存在，先跑 npm run i18n:build');

  fs.copyFileSync(path.join(__dirname, 'legacy_bridge.js'), path.join(STAGE,'desktop','legacy_bridge.js'));
  fs.writeFileSync(path.join(STAGE,'desktop','transfer.html'), '<!doctype html><meta charset="utf-8"><script src="legacy_bridge.js"></script>');
  const out = await packager({
    dir: STAGE, out: DIST, name: NAME, executableName: NAME, platform: 'win32', arch: 'x64',
    icon: path.join(ROOT, 'desktop', 'icon.ico'), asar: true, overwrite: true, prune: false,
    appVersion: pkg.version, appCopyright: '© RPG Survivors',
    win32metadata: { CompanyName: NAME, FileDescription: NAME, ProductName: NAME, InternalName: NAME },
  });
  const appDir = out[0];
  // itch.io 的桌面 App 靠這個檔知道要執行哪個 exe
  fs.writeFileSync(path.join(appDir, '.itch.toml'), `[[actions]]\nname = "play"\npath = "${NAME}.exe"\n`);
  fs.rmSync(ZIP, { force: true });
  // 用 Windows 內建的 tar（bsdtar，會做 zip）；Git Bash 的 GNU tar 不會
  execFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-a', '-c', '-f', ZIP, '-C', appDir, '.'], { stdio: 'inherit' });
  const mb = n => (n / 1048576).toFixed(1) + ' MB';
  console.log('資料夾：', appDir);
  console.log('上傳用 zip：', ZIP, mb(fs.statSync(ZIP).size));
})().catch(e => { console.error(e); process.exit(1); });
