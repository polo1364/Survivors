// 安裝成 App 與離線快取（2026-12-04）。service worker 本體在 sw.js。
(() => {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;   // 直接點開 index.html（file://）時沒有這些功能，遊戲照常能玩
  if (new URLSearchParams(location.search).has('bot')) return;   // 平衡測試用的分頁不需要

  navigator.serviceWorker.register('sw.js').catch(e => console.warn('service worker 註冊失敗', e));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { /* 瀏覽器不給就算了 */ });

  // 程式檔：第一次開啟時 service worker 還沒接手，這些檔沒進快取，斷網再開會只剩空殼。接手之後各抓一次讓它存起來。
  (async () => {
    while (!navigator.serviceWorker.controller) await new Promise(r => setTimeout(r, 2000));
    for (const s of document.scripts) if (s.src) await fetch(s.src).catch(() => null);
  })();

  // 圖片換了內容：比對這次與上次的指紋表，把變動的那幾張從快取刪掉，下次用到就會重新下載。
  // （這一次開啟時已經顯示出來的舊圖不會立刻換，重新整理後才是新的。）
  (async () => {
    try {
      const res = await fetch('img/manifest.json', { cache: 'no-store' });
      if (!res.ok) return;
      const now = await res.json();
      let old = {}; try { old = JSON.parse(localStorage.getItem('rpgs_imgman') || '{}'); } catch (e) { /* 壞掉就當成沒有 */ }
      const changed = Object.keys(old).filter(f => now[f] !== old[f]);
      if (changed.length) { const c = await caches.open('rpgs-img'), base = new URL('img/', location.href).href; await Promise.all(changed.map(f => c.delete(base + f))); }
      localStorage.setItem('rpgs_imgman', JSON.stringify(now));
      PWA.files = Object.keys(now);
      if (standalone) PWA.start();   // 裝成 App 的才自動補齊；用瀏覽器玩的，用到哪張存哪張，或到設定頁自己按下載
    } catch (e) { /* 離線：沿用快取 */ }
  })();

  // 整包圖片約 50 MB。只有裝成 App 才自動下載；其他情況由設定頁的「下載離線資料」開始（town.js 的 menuBackup）。
  const standalone = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone === true;
  const PWA = window.PWA = { files: null, on: false, done: false, left: 0, start() { if (!this.files) return false; if (!this.on) { this.on = true; offline(this.files).then(() => { this.done = true; }); } return true; } };

  // 把還沒存過的圖在背後慢慢補齊（一次 3 張），之後離線也能完整遊玩。等遊戲自己的背景佇列（game.js 的 LOAD.q）清空才開始，不搶頻寬。
  // 使用者開了「節省數據」就不主動補，用到哪張存哪張。
  async function offline(files) {
    const idle = () => typeof LOAD === 'undefined' || (!LOAD.boot && !LOAD.gate && !LOAD.q.length && !LOAD.bg);
    while (!idle() || !navigator.serviceWorker.controller) await new Promise(r => setTimeout(r, 2000));
    const c = await caches.open('rpgs-img'), base = new URL('img/', location.href).href;
    const have = new Set((await c.keys()).map(q => q.url));
    const todo = files.filter(f => !have.has(base + f));
    PWA.left = todo.length;
    const work = async () => { while (todo.length) { const f = todo.pop(); PWA.left = todo.length; while (!idle()) await new Promise(r => setTimeout(r, 1000)); await fetch(base + f).catch(() => null); } };
    await Promise.all([work(), work(), work()]);
  }

  // 「安裝成 App」按鈕：瀏覽器說可以安裝時才出現在標題選單。
  const btn = document.getElementById('installbtn');
  let ask = null;
  addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); ask = ev; btn.classList.remove('hidden'); });
  addEventListener('appinstalled', () => { ask = null; btn.classList.add('hidden'); });
  btn.onclick = async () => {
    if (!ask) return;
    if (window.SFX) SFX.play('click');
    ask.prompt(); await ask.userChoice.catch(() => null);
    ask = null; btn.classList.add('hidden');
  };
})();
