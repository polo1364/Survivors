// 檢查一批翻譯：node tools/i18n_check.js A1
// 讀 tools/i18n/work/<批次>.json（要翻的）與 <批次>.out*.json（翻好的），列出漏翻、多出來的、佔位符對不上的。
'use strict';
const fs = require('fs');
const path = require('path');
const W = path.join(__dirname, 'i18n', 'work');
const batch = process.argv[2];
if (!batch) { console.error('用法：node tools/i18n_check.js <批次，例如 A1>'); process.exit(2); }
const todo = JSON.parse(fs.readFileSync(path.join(W, batch + '.json'), 'utf8'));
const out = {};
for (const f of fs.readdirSync(W).filter(f => f.startsWith(batch + '.out') && f.endsWith('.json'))) {
  try { Object.assign(out, JSON.parse(fs.readFileSync(path.join(W, f), 'utf8'))); }
  catch (e) { console.log('JSON 解析失敗', f, e.message); process.exitCode = 1; }
}
const ph = s => (s.match(/\{\d+\}/g) || []).sort().join(',');
let miss = 0, bad = 0;
for (const { k } of todo) {
  const v = out[k];
  if (!v || typeof v.en !== 'string' || typeof v.ja !== 'string' || !v.en.trim() && k.trim() || !v.ja.trim() && k.trim()) { miss++; if (miss <= 30) console.log('漏翻：', k); continue; }
  for (const lang of ['en', 'ja']) {
    if (ph(v[lang]) !== ph(k)) { bad++; if (bad <= 30) console.log(`佔位符不符(${lang})：`, k, '→', v[lang]); }
    if (lang === 'en' && /[぀-ヿ㐀-鿿]/.test(v.en)) { bad++; if (bad <= 30) console.log('英文裡有中日文字：', k, '→', v.en); }
  }
}
const keys = new Set(todo.map(e => e.k));
const extra = Object.keys(out).filter(k => !keys.has(k));
console.log(`${batch}：共 ${todo.length}，漏翻 ${miss}，有問題 ${bad}，多出來的 key ${extra.length}`);
if (extra.length) console.log('多出來的（多半是 key 抄錯）：', extra.slice(0, 20));
if (miss || bad || extra.length) process.exitCode = 1;
