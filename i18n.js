'use strict';
// 多語系：中文／English／日本語。放在所有遊戲腳本之前（index.html 裡 sfx.js 的前一行）。
// 遊戲程式內部一律用中文，存檔也是；這支只在「顯示到畫面」那一刻換成選定的語言：
//   innerHTML／textContent／title 等 DOM 寫入、canvas 的 fillText／measureText、alert／confirm。
// 翻譯表在 lang/en.js、lang/ja.js，由 tools/i18n_build.js 從 tools/i18n/en.json、ja.json 產生。
// 找字的順序：整句對照 → 模板（{0} 是程式填進去的數字或名字）→ 依標點切開再找 → 由左往右挑最長的已知詞。
// 開發時可在主控台看 I18N.misses：畫面上出現過、但找不到翻譯的字串。
(() => {
  const LANGS = [['zh', '中文'], ['en', 'English'], ['ja', '日本語']];
  const KEY = 'rpgs_lang';
  let lang = null;
  try { lang = localStorage.getItem(KEY); } catch (e) { /* 不能用 localStorage 就照系統語言 */ }
  if (!LANGS.some(l => l[0] === lang)) {
    const n = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
    lang = n.startsWith('zh') ? 'zh' : n.startsWith('ja') ? 'ja' : 'en';
  }
  const I18N = window.I18N = {
    lang, LANGS, misses: new Set(),
    t: s => s,                       // 純文字
    html: s => s,                    // 一段 HTML
    set(l) {
      try { localStorage.setItem(KEY, l); } catch (e) { /* 存不了就只換這一次 */ }
      if (l !== lang) location.reload();
    },
    // 開場畫面上的語言按鈕
    picker() {
      const box = document.getElementById('langsel');
      if (!box || box.childElementCount) return;
      for (const [id, name] of LANGS) {
        const b = document.createElement('button');
        b.className = 'btn alt small' + (id === lang ? ' on' : '');
        b.dataset.lang = id;
        b.textContent = name;
        b.onclick = () => I18N.set(id);
        box.appendChild(b);
      }
    },
  };
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => I18N.picker());
  else I18N.picker();
  if (lang === 'zh') return;

  I18N.install = install;
  const me = document.currentScript;
  const ver = me && me.src.includes('v=') ? '?v=' + me.src.split('v=')[1] : '';
  document.write(`<script src="lang/${lang}.js${ver}"><\/script>`);

  function install(dict) {
    const EN = lang === 'en';
    const CJK = /[㐀-鿿豈-﫿]/;
    const NEED = /[　-〿㐀-鿿豈-﫿＀-￯]/;   // 中日文字或全形標點
    const exact = new Map();
    const byFirst = new Map();     // 第一個字 → 以它開頭的已知詞（長的在前）
    const tpls = [];
    const outs = new Set();        // 翻譯結果：再送進來一次時原樣放行
    const outFirst = new Map();    // 日文：翻譯結果裡含漢字的詞，貪婪比對時不要被當成中文再翻
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const index = (map, k) => { const c = k[0]; if (!map.has(c)) map.set(c, []); map.get(c).push(k); };

    // 這幾個一律顯示原文（語言按鈕上的名字）
    for (const [, name] of LANGS) dict[name] = name;
    for (const k in dict) {
      const v = dict[k];
      if (typeof v !== 'string') continue;
      outs.add(v);
      if (!EN && CJK.test(v)) index(outFirst, v);
      if (/\{\d+\}/.test(k)) {
        // 兩個 {n} 緊貼（{0}{1}）時分不出界線：譯文裡也緊貼就當成一個，不然這條模板不用
        let kk = k, vv = v, bad = false;
        for (let m; (m = /\{(\d+)\}\{(\d+)\}/.exec(kk));) {
          const pair = m[0];
          if (!vv.includes(pair)) { bad = true; break; }
          kk = kk.replace(pair, `{${m[1]}}`);
          vv = vv.replace(pair, `{${m[1]}}`);
        }
        if (bad) continue;
        const ren = {};
        let n = 0;
        kk = kk.replace(/\{(\d+)\}/g, (_, i) => `{${i in ren ? ren[i] : (ren[i] = n++)}}`);
        vv = vv.replace(/\{(\d+)\}/g, (_, i) => (i in ren ? `{${ren[i]}}` : ''));
        const parts = kk.split(/\{(\d+)\}/);
        let re = '^', lits = [];
        for (let i = 0; i < parts.length; i++) {
          if (i % 2) re += '([\\s\\S]*?)';   // 可以是空的：常常是後面接一段 HTML，切開後這格就沒字了
          else { re += esc(parts[i]); if (parts[i].trim()) lits.push(parts[i].trim()); }
        }
        const stat = lits.join('');
        const cjkN = (stat.match(/[㐀-鿿豈-﫿]/g) || []).length;
        if (!cjkN) continue;
        lits.sort((a, b) => b.length - a.length);
        tpls.push({ re: new RegExp(re + '$'), inner: new RegExp(re.slice(1)), v: vv, anchor: lits[0], len: stat.length, cjkN });
      } else {
        exact.set(k, v);
        if (CJK.test(k[0])) index(byFirst, k);
      }
    }
    tpls.sort((a, b) => b.len - a.len);
    for (const m of [byFirst, outFirst]) for (const a of m.values()) a.sort((x, y) => y.length - x.length);

    const SPLITS = [
      /([。；！？]+\s*)/,
      /(\s*[：，、:,]\s*)/,
      /(\s*[（）()「」『』【】《》[\]｜|／/→～~…]\s*|\s+)/,
    ];
    const trimmed = (s, f) => {
      const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
      return m[2] ? m[1] + f(m[2]) + m[3] : s;
    };
    function unit(s, d) {
      if (!CJK.test(s) || outs.has(s)) return s;
      const hit = exact.get(s);
      if (hit !== undefined) return hit;
      const t = tpl(s, d);
      if (t !== null) return t;
      // 整句對不上時，找句子裡面有沒有包著一條模板（例如「選一張卡片（之後還有 3 次升級）」的後半）
      if (d < 5) {
        for (const t of tpls) {
          if (t.cjkN < 3 || !s.includes(t.anchor)) continue;
          const m = t.inner.exec(s);
          if (!m || !m[0] || m[0] === s) continue;
          const mid = t.v.replace(/\{(\d+)\}/g, (_, i) => { const c = m[+i + 1]; return c === undefined ? '' : trimmed(c, x => unit(x, d + 1)); });
          const pre = s.slice(0, m.index), post = s.slice(m.index + m[0].length);
          const j = (a, b) => (EN && a && b ? joinEn(a, b) : a + b);
          return j(j(trimmed(pre, x => unit(x, d + 1)), mid), trimmed(post, x => unit(x, d + 1)));
        }
      }
      if (d < 5) {
        for (const re of SPLITS) {
          const parts = s.split(re);
          if (parts.length > 1) return parts.map((p, i) => i % 2 ? p : trimmed(p, x => unit(x, d + 1))).join('');
        }
      }
      return greedy(s);
    }
    function tpl(s, d) {
      for (const t of tpls) {
        if (!s.includes(t.anchor)) continue;
        const m = t.re.exec(s);
        if (!m) continue;
        // 模板的固定字太少（例如只有一個「秒」）時，填進去的部分不能還有中文，不然寧可切開再翻
        if (t.cjkN < 2 && m.slice(1).some(c => CJK.test(c))) continue;
        return t.v.replace(/\{(\d+)\}/g, (_, i) => {
          const c = m[+i + 1];
          return c === undefined ? '' : trimmed(c, x => unit(x, d + 1));
        });
      }
      return null;
    }
    const joinEn = (a, b) => (/[A-Za-z0-9%)\]"']$/.test(a) && /^[A-Za-z0-9(["']/.test(b) ? a + ' ' + b : a + b);
    function greedy(s) {
      let out = '', i = 0, missed = false;
      while (i < s.length) {
        const c = s[i];
        if (!CJK.test(c)) { out += c; i++; continue; }
        let k = null, own = null;
        for (const x of byFirst.get(c) || []) if (s.startsWith(x, i)) { k = x; break; }
        if (!EN) for (const x of outFirst.get(c) || []) if (s.startsWith(x, i)) { own = x; break; }
        if (own && (!k || own.length >= k.length)) { out += own; i += own.length; continue; }
        if (k) { const v = exact.get(k); out = EN ? joinEn(out, v) : out + v; i += k.length; continue; }
        out += c; i++; missed = true;
      }
      if (missed && I18N.misses.size < 5000) I18N.misses.add(s);
      return out;
    }
    const P_EN = [
      [/\s*：\s*/g, ': '], [/\s*[，、]\s*/g, ', '], [/\s*；\s*/g, '; '], [/。\s*/g, '. '],
      [/！\s*/g, '! '], [/？\s*/g, '? '], [/\s*（\s*/g, ' ('], [/\s*）/g, ') '],
      [/[「『《“]/g, '"'], [/[」』》”]/g, '"'], [/【/g, '['], [/】/g, ']'], [/～/g, '~'],
      [/　/g, '  '], [/\s*／\s*/g, ' / '], [/＋/g, '+'], [/．/g, '.'], [/・/g, ' · '], [/％/g, '%'],
      [/ +([,.:;!?)\]])/g, '$1'], [/([([]) +/g, '$1'], [/ {3,}/g, '  '],
    ];
    const P_JA = [[/，/g, '、']];
    const punct = s => {
      for (const [re, to] of EN ? P_EN : P_JA) s = s.replace(re, to);
      return EN ? s.trim() : s;
    };

    const cache = new Map();
    const done = new Set();
    function tr(s) {
      if (typeof s !== 'string' || !NEED.test(s) || done.has(s)) return s;
      let r = cache.get(s);
      if (r !== undefined) return r;
      r = s.split('\n').map(line => trimmed(line, x => punct(unit(x, 0)))).join('\n');
      if (cache.size > 40000) { cache.clear(); done.clear(); }
      cache.set(s, r);
      done.add(r);
      return r;
    }
    const ATTR = /(\s(?:title|placeholder|aria-label|alt)=")([^"]*)(")/g;
    const INLINE = /^<\/?(b|i|u|em|strong|small|span|kbd|a|img)\b/i;
    const hcache = new Map();
    function html(s) {
      if (typeof s !== 'string' || !NEED.test(s)) return s;
      let r = hcache.get(s);
      if (r !== undefined) return r;
      // 英文：中文的 <b>粗體</b> 前後不留空白，翻成英文要補上，不然字會黏在一起
      let last = '', inline = true;
      r = s.replace(/(<[^>]*>)|([^<]+)/g, (m, tag, text) => {
        if (tag) {
          if (!INLINE.test(tag)) inline = false;
          return NEED.test(tag) ? tag.replace(ATTR, (_, a, v, b) => a + tr(v) + b) : tag;
        }
        let t = tr(text);
        if (EN && inline && /[A-Za-z0-9%.,:;!?)"]$/.test(last) && /^[A-Za-z0-9("]/.test(t)) t = ' ' + t;
        last = t; inline = true;
        return t;
      });
      if (hcache.size > 20000) hcache.clear();
      hcache.set(s, r);
      return r;
    }
    I18N.t = tr;
    I18N.html = html;

    // ── 接上 DOM ──
    const hook = (proto, prop, f) => {
      const d = Object.getOwnPropertyDescriptor(proto, prop);
      if (!d || !d.set) return;
      Object.defineProperty(proto, prop, Object.assign({}, d, { set(v) { d.set.call(this, typeof v === 'string' ? f(v, this) : v); } }));
    };
    const RAW = new Set(['STYLE', 'SCRIPT', 'TEXTAREA']);
    hook(Element.prototype, 'innerHTML', (v, el) => (RAW.has(el.nodeName) ? v : html(v)));
    hook(Element.prototype, 'outerHTML', html);
    hook(Node.prototype, 'textContent', (v, el) => (RAW.has(el.nodeName) ? v : tr(v)));
    hook(Node.prototype, 'nodeValue', tr);
    hook(CharacterData.prototype, 'data', tr);
    hook(HTMLElement.prototype, 'innerText', tr);
    hook(HTMLElement.prototype, 'title', tr);
    hook(HTMLInputElement.prototype, 'placeholder', tr);
    hook(Document.prototype, 'title', tr);
    const iah = Element.prototype.insertAdjacentHTML;
    Element.prototype.insertAdjacentHTML = function (p, h) { return iah.call(this, p, html(h)); };
    const iat = Element.prototype.insertAdjacentText;
    Element.prototype.insertAdjacentText = function (p, t) { return iat.call(this, p, tr(t)); };
    const ctn = Document.prototype.createTextNode;
    Document.prototype.createTextNode = function (t) { return ctn.call(this, tr(t)); };
    const sa = Element.prototype.setAttribute;
    const TATTR = new Set(['title', 'placeholder', 'aria-label', 'alt']);
    Element.prototype.setAttribute = function (n, v) { return sa.call(this, n, TATTR.has(n) ? tr(String(v)) : v); };
    for (const f of ['alert', 'confirm', 'prompt']) {
      const o = window[f];
      if (o) window[f] = function (m, ...a) { return o.call(this, tr(String(m == null ? '' : m)), ...a); };
    }
    // ── 接上 canvas ──
    const C2D = CanvasRenderingContext2D.prototype;
    for (const f of ['fillText', 'strokeText', 'measureText']) {
      const o = C2D[f];
      C2D[f] = function (t, ...a) { return o.call(this, typeof t === 'string' ? tr(t) : t, ...a); };
    }
    if (!EN) hook(C2D, 'font', v => v.replace(/"Microsoft JhengHei"/g, '"Yu Gothic UI","Meiryo","Microsoft JhengHei"'));

    // 字型與幾個寫死在 CSS 的字
    const css = document.createElement('style');
    css.textContent = EN
      ? '#stats::after{content:"N"!important} .kbk{margin-left:.3em}'
      : 'body,button,input,select,textarea{font-family:"Yu Gothic UI","Meiryo","Microsoft JhengHei","PingFang TC",sans-serif}';
    document.head.appendChild(css);

    // 已經在頁面上的靜態文字（index.html 寫死的）
    const walk = root => {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const list = [];
      for (let n = w.nextNode(); n; n = w.nextNode()) if (!RAW.has(n.parentNode.nodeName) && NEED.test(n.data)) list.push(n);
      for (const n of list) n.data = n.data;   // 經過上面的 hook 就會翻
      for (const el of root.querySelectorAll('[title],[placeholder],[aria-label],[alt]')) {
        for (const a of TATTR) if (el.hasAttribute(a)) el.setAttribute(a, el.getAttribute(a));
      }
    };
    document.title = document.title;
    if (document.body) walk(document.body);
    document.addEventListener('DOMContentLoaded', () => walk(document.body));
  }
})();
