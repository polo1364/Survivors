// 桌面版才有的功能，給遊戲頁面用（網頁版沒有 window.DESKTOP）：
//   DESKTOP.display()        → { mode: 'full' | 'win', w, h, list: [[寬, 高], ...] }（list 是這個螢幕放得下的解析度）
//   DESKTOP.setDisplay(設定) → 切換全螢幕／視窗、改視窗解析度，並記住下次開啟時沿用
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('DESKTOP', {
  display: () => ipcRenderer.sendSync('display-get'),
  setDisplay: d => ipcRenderer.invoke('display-set', d),
});
