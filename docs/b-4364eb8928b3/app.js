// 遊戲啟動後，把這一版整套檔案存好讓離線也能玩，再換掉離線用的首頁並刪掉上一版。
window.pwaReady = async files => {
  if (!('serviceWorker' in navigator) || !window.caches) return;
  try {
    const base = document.baseURI, root = new URL('../', base).href;
    const page = new Response(new Blob([await (await fetch(root + 'index.html', { cache: 'no-cache' })).text()], { type: 'text/html' }));
    if (!(await page.clone().text()).includes(`<base href="${new URL(base).pathname.slice(new URL(root).pathname.length)}">`)) return;   // 剛好又更新了，下次開啟再存
    const c = await caches.open('rpgs-game');
    for (const f of files) if (!await c.match(base + f)) await c.add(base + f);
    await c.put(root + 'index.html', page);
    for (const r of await c.keys()) if (r.url !== root + 'index.html' && !r.url.startsWith(base)) await c.delete(r);
  } catch (e) { console.warn('離線資料沒有存完，下次開啟再試', e); }
};
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register(new URL('../sw.js', document.baseURI)).catch(e => console.warn('service worker 註冊失敗', e));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { /* 瀏覽器不給就算了 */ });
}
// 瀏海、圓角、底部橫條佔掉的寬度：左、上、右、下，除以畫面寬度。遊戲用它把貼邊的按鈕往內收。
window.safeInsets = () => {
  let probe = document.getElementById('safe-probe');
  if (!probe) {
    probe = document.createElement('div');
    probe.id = 'safe-probe';
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:' + ['top', 'right', 'bottom', 'left'].map(s => `env(safe-area-inset-${s},0px)`).join(' ');
    document.body.append(probe);
  }
  const c = getComputedStyle(probe);
  return ['Left', 'Top', 'Right', 'Bottom'].map(s => (parseFloat(c['padding' + s]) || 0) / innerWidth).join();
};
