// 嵌進網頁版 index.js 的分段下載。CDN 或網路中斷時，瀏覽器可能把不完整的檔案
// 當成下載成功，所以每段都要核對大小，不足就只重抓那一段。
module.exports = function loadPack(parts, total, state, status) {
  const TRIES = 4, STALL = 30000, LANES = 3;
  const queue = parts.slice();
  // Godot 外層還會再重試；已經確定失敗就直接回報，不讓玩家多等。
  if (state.error) return Promise.reject(state.error);
  const pack = new Uint8Array(total);
  async function attempt(part, again) {
    const abort = new AbortController();
    let got = 0, timer;
    const alive = () => { clearTimeout(timer); timer = setTimeout(() => abort.abort(), STALL); };
    try {
      alive();
      // 重抓時略過快取，避免又讀到同一份不完整的檔案。
      const response = await fetch(part.name, { signal: abort.signal, cache: again ? 'reload' : 'default' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const reader = response.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        alive();
        if (got + value.length > part.size) throw new Error('too long');
        pack.set(value, part.at + got);
        got += value.length;
        status.loaded += value.length;
      }
      if (got !== part.size) throw new Error(got + ' of ' + part.size + ' bytes');
    } catch (error) {
      status.loaded -= got;
      abort.abort();
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  async function lane() {
    for (let part; (part = queue.shift());) {
      for (let n = 1; ; n++) {
        try { await attempt(part, n > 1); break; } catch (error) {
          console.warn('Retrying ' + part.name + ': ' + error.message);
          if (n >= TRIES) {
            queue.length = 0;
            state.error = new Error('下載中斷，請檢查網路後重新整理頁面。\nDownload interrupted. Check your connection and reload the page.\nダウンロードが中断されました。ページを再読み込みしてください。');
            throw state.error;
          }
          await new Promise((resolve) => setTimeout(resolve, n * 1000));
        }
      }
    }
  }
  return Promise.all(Array.from({ length: LANES }, lane)).then(() => {
    status.done = true;
    return pack.buffer;
  });
};
