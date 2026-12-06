// 多語系：把翻譯併進 tools/i18n/en.json、ja.json，再產生遊戲載入用的 lang/en.js、lang/ja.js。
// 用法：npm run i18n:build
//   1. tools/i18n/work/*.out*.json（翻譯批次的結果，格式 { 中文: { en, ja } }）會併進 en.json、ja.json
//   2. tools/i18n/overrides.json（手動指定，格式 { en: { 中文: 譯文 }, ja: {...} }）最後蓋上去
//   3. 只留 source.json 裡還有的條目（加上 overrides），寫成 lang/*.js
'use strict';
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, 'i18n');
const W = path.join(DIR, 'work');
const ROOT = path.resolve(__dirname, '..');
const read = (p, d) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : d);

const source = read(path.join(DIR, 'source.json'), []);
const keys = new Set(source.map(e => e.k));
const overrides = read(path.join(DIR, 'overrides.json'), { en: {}, ja: {} });
const sorted = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));

for (const lang of ['en', 'ja']) {
  const p = path.join(DIR, lang + '.json');
  const t = read(p, {});
  if (fs.existsSync(W)) {
    for (const f of fs.readdirSync(W).filter(f => /\.out.*\.json$/.test(f)).sort()) {
      const o = read(path.join(W, f), {});
      for (const k in o) if (o[k] && typeof o[k][lang] === 'string') t[k] = o[k][lang];
    }
  }
  fs.writeFileSync(p, JSON.stringify(sorted(t), null, 1) + '\n');
  const out = {};
  let miss = 0;
  for (const k of keys) { if (k in t) out[k] = t[k]; else miss++; }
  Object.assign(out, overrides[lang] || {});
  fs.mkdirSync(path.join(ROOT, 'lang'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'lang', lang + '.js'),
    `// 由 tools/i18n_build.js 產生，不要手改；要改翻譯請改 tools/i18n/${lang}.json 或 overrides.json\nI18N.install(${JSON.stringify(out)});\n`);
  console.log(lang, '條目', Object.keys(out).length, '缺', miss, '舊的沒用到', Object.keys(t).filter(k => !keys.has(k)).length);
}
