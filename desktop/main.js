// 桌面版（Electron）：把網頁版原封不動包成 Windows 執行檔，給 itch.io 下載用。
// 開發時：npm start；打包：npm run build:win（見 tools/build_desktop.js）。
// 遊戲檔案用自訂的 app:// 網址提供，而不是 file://：這樣 fetch 讀音效、localStorage 存檔都跟網頁版一樣能用，
// 存檔放在 %APPDATA%\RPG Survivors 底下，換版本也不會掉。
'use strict';
const { app, BrowserWindow, Menu, protocol, net, shell, screen, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '..');
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);
app.setName('RPG Survivors');

const transfer = process.argv.includes('--legacy-backup');
if (!app.requestSingleInstanceLock()) app.exit(1);

// ── 畫面設定（全螢幕／視窗與視窗解析度）：存在 %APPDATA%\RPG Survivors\display.json，遊戲的設定頁透過 preload.js 讀寫 ──
const RES = [[1280, 720], [1366, 768], [1600, 900], [1920, 1080], [2560, 1440], [3840, 2160]];
const dispFile = () => path.join(app.getPath('userData'), 'display.json');
let disp = { mode: 'full', w: 1280, h: 720 };
function loadDisp() {
  try {
    const d = JSON.parse(fs.readFileSync(dispFile(), 'utf8'));
    if (d.mode === 'full' || d.mode === 'win') disp.mode = d.mode;
    if (RES.some(([w, h]) => w === d.w && h === d.h)) { disp.w = d.w; disp.h = d.h; }
  } catch (e) { /* 沒有設定檔就用預設：全螢幕 */ }
}
function saveDisp() { try { fs.writeFileSync(dispFile(), JSON.stringify(disp)); } catch (e) { /* 存不了就只在這次有效 */ } }
// 放得進目前螢幕（扣掉工作列）的解析度；螢幕比最小的還小時至少留最小那個
function resList() {
  const area = (win ? screen.getDisplayMatching(win.getBounds()) : screen.getPrimaryDisplay()).workAreaSize;
  const ok = RES.filter(([w, h]) => w <= area.width && h <= area.height - 30);
  return ok.length ? ok : [RES[0]];
}
function fitRes() {
  const list = resList();
  if (!list.some(([w, h]) => w === disp.w && h === disp.h)) [disp.w, disp.h] = list[list.length - 1];
}
function applyWindowed() {
  if (win.isMaximized()) win.unmaximize();
  fitRes();
  win.setContentSize(disp.w, disp.h);
  win.center();
}
function applyDisp() {
  if (disp.mode === 'full') { win.setFullScreen(true); return; }
  if (win.isFullScreen()) { win.once('leave-full-screen', () => setTimeout(applyWindowed, 50)); win.setFullScreen(false); }
  else applyWindowed();
}
ipcMain.on('display-get', e => { e.returnValue = { mode: disp.mode, w: disp.w, h: disp.h, list: resList() }; });
ipcMain.handle('display-set', (e, d) => {
  if (!d || (d.mode !== 'full' && d.mode !== 'win')) return false;
  disp.mode = d.mode;
  if (RES.some(([w, h]) => w === d.w && h === d.h)) { disp.w = d.w; disp.h = d.h; }
  saveDisp();
  applyDisp();
  return true;
});

let win = null;
function createWindow() {
  loadDisp();
  fitRes();
  win = new BrowserWindow({
    width: disp.w, height: disp.h, useContentSize: true, minWidth: 960, minHeight: 540, center: true,
    fullscreen: disp.mode === 'full',
    backgroundColor: '#10140d',
    title: 'RPG Survivors',
    icon: path.join(ROOT, 'icons', 'icon-512.png'),
    show: false,
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), autoplayPolicy: 'no-user-gesture-required', spellcheck: false, contextIsolation: true, sandbox: true },
  });
  win.once('ready-to-show', () => win.show());
  // 外部連結用系統瀏覽器開
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  // F11 全螢幕、F5 重新載入；Ctrl+Shift+I 開發者工具（回報問題時用）
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { disp.mode = win.isFullScreen() ? 'win' : 'full'; saveDisp(); applyDisp(); e.preventDefault(); }
    else if (input.key === 'F5') { win.webContents.reload(); e.preventDefault(); }
    else if (input.key === 'I' && input.control && input.shift) { win.webContents.toggleDevTools(); e.preventDefault(); }
  });
  win.loadURL('app://game/index.html');
  if (process.env.RPGS_SMOKE) smoke();
}

// 自動檢查用：RPGS_SMOKE=1 啟動時，載入後印出畫面狀態與錯誤就結束（tools/build_desktop.js 打包完會跑一次）
function smoke() {
  const errs = [];
  win.webContents.on('console-message', e => { if (e.level === 'error' || e.level === 'warning') errs.push(e.message); });
  win.webContents.on('did-fail-load', (e, code, desc, url) => errs.push(`載入失敗 ${code} ${desc} ${url}`));
  win.webContents.once('did-finish-load', () => setTimeout(async () => {
    if (process.env.RPGS_LANG) {
      await win.webContents.executeJavaScript(`localStorage.setItem('rpgs_lang', ${JSON.stringify(process.env.RPGS_LANG)})`);
      process.env.RPGS_LANG = '';
      win.webContents.reload();
      win.webContents.once('did-finish-load', () => setTimeout(report, 4000));
      return;
    }
    report();
  }, 4000));
  async function report() {
    const r = await win.webContents.executeJavaScript(`(async () => ({
      lang: window.I18N && I18N.lang,
      title: document.getElementById('title').innerText.replace(/\\s+/g, ' ').slice(0, 200),
      sfx: (await fetch('assets/sfx/' + 'bash.mp3')).ok,
      img: (await fetch('img/manifest.json')).ok,
      store: (localStorage.setItem('rpgs_smoke', '1'), localStorage.getItem('rpgs_smoke')),
      misses: window.I18N ? [...I18N.misses].slice(0, 20) : [],
    }))()`);
    console.log('SMOKE ' + JSON.stringify({ ...r, errors: errs.slice(0, 20) }));
    if (process.env.RPGS_SMOKE === 'disp') {   // 再試一次切換視窗／全螢幕（會改到 display.json，測完還原成原本的設定）
      const before = { ...disp }, wait = ms => new Promise(res => setTimeout(res, ms));
      const state = async () => ({ full: win.isFullScreen(), size: win.getContentSize(), menu: await win.webContents.executeJavaScript(
        `(openMenu('opts'), [...document.querySelectorAll('.mn-opt')].slice(0, 2).map(e => e.innerText.replace(/\\s+/g, ' ')).concat('選中：' + [...document.querySelectorAll('.mn-seg button.on')].slice(0, 2).map(b => b.textContent).join(' / ')))`) });
      const set = d => win.webContents.executeJavaScript(`DESKTOP.setDisplay(${JSON.stringify(d)})`);
      await set({ mode: 'win', w: 1280, h: 720 }); await wait(1500); console.log('DISP win1280 ' + JSON.stringify(await state()));
      await set({ mode: 'win', w: 1600, h: 900 }); await wait(1500); console.log('DISP win1600 ' + JSON.stringify(await state()));
      if (process.env.RPGS_SHOT) require('fs').writeFileSync(process.env.RPGS_SHOT, (await win.webContents.capturePage()).toPNG());
      await set({ mode: 'full', w: 1600, h: 900 }); await wait(1500); console.log('DISP full ' + JSON.stringify(await state()));
      disp = before; saveDisp();
    }
    app.quit();
  }
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('app', req => {
    const u = new URL(req.url);
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT + path.sep)) return new Response('forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  if (transfer) {
    // Use the original app origin and partition without starting a run.
    win = new BrowserWindow({show:false,webPreferences:{sandbox:true,contextIsolation:true}});
    win.loadURL('app://game/desktop/transfer.html').then(async () => {
      const raw = await win.webContents.executeJavaScript('window.legacyBackup()');
      if (!Object.keys(JSON.parse(raw).saves).length) return app.exit(2);
      fs.writeFileSync(path.join(app.getPath('userData'),'rpgs-transfer.json'),raw);
      app.exit(0);
    }).catch(() => app.exit(1));
  } else createWindow();
});
app.on('window-all-closed', () => app.quit());
