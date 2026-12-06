// 多語系：把遊戲裡所有中文字串抽出來，存成 tools/i18n/source.json，給翻譯用。
// 用法：npm run i18n:extract
// 抽法要跟 i18n.js 執行時切字串的方式一樣：HTML 標籤切開、模板字串的 ${...} 變成 {0}、{1}。
// 抽完會列出還沒翻譯的條目數（對照 tools/i18n/en.json、ja.json）。
'use strict';
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const walk = require('acorn-walk');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(__dirname, 'i18n');
const CJK = /[㐀-鿿豈-﫿]/;
const SKIP = new Set(['sw.js', 'i18n.js', 'pdpose.js', 'sprbox.js']);

// 跟 i18n.js 的 units() 一樣：依 HTML 標籤與換行切成「文字單位」，標籤內的 title/placeholder 屬性也算
function units(s) {
  const out = [];
  s.replace(/\s(?:title|placeholder|aria-label|alt)="([^"]*)"/g, (_, v) => { out.push(v); return _; });
  for (const part of s.split(/<[^>]*>|\n/)) out.push(part);
  return out.map(u => u.trim()).filter(u => CJK.test(u));
}
// 每個單位裡的 {n} 依出現順序重新編號
function renumber(u) {
  let i = 0;
  const map = {};
  return u.replace(/\{(\d+)\}/g, (_, n) => `{${n in map ? map[n] : (map[n] = i++)}}`);
}

const entries = new Map();   // key -> { k, ctx: Set }
function add(text, ctx) {
  for (let u of units(text)) {
    u = renumber(u);
    if (!entries.has(u)) entries.set(u, { k: u, ctx: new Set() });
    const e = entries.get(u);
    if (e.ctx.size < 3 && ctx) e.ctx.add(ctx);
  }
}

function ctxOf(ancestors, file) {
  const parts = [file];
  for (let i = ancestors.length - 2; i >= 0 && i >= ancestors.length - 6; i--) {
    const a = ancestors[i];
    if (a.type === 'Property' && a.key) { parts.push((a.key.name || a.key.value) + ':'); }
    else if (a.type === 'VariableDeclarator' && a.id && a.id.name) { parts.push(a.id.name + '='); break; }
    else if (a.type === 'CallExpression') {
      const c = a.callee;
      parts.push((c.property ? c.property.name : c.name || '?') + '()');
      break;
    } else if (a.type === 'ObjectExpression') {
      const idp = a.properties.find(p => p.key && (p.key.name === 'id' || p.key.value === 'id') && p.value && p.value.type === 'Literal');
      if (idp) { parts.push('id=' + idp.value.value); break; }
    }
  }
  return parts.join(' ');
}

const jsFiles = fs.readdirSync(ROOT).filter(f => f.endsWith('.js') && !SKIP.has(f));
for (const f of jsFiles) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true }); }
  catch (e) { console.error('解析失敗', f, e.message); process.exitCode = 1; continue; }
  walk.ancestor(ast, {
    Literal(node, _, anc) {
      if (typeof node.value === 'string' && CJK.test(node.value)) add(node.value, ctxOf(anc, f));
    },
    TemplateLiteral(node, _, anc) {
      if (anc.length >= 2 && anc[anc.length - 2].type === 'TaggedTemplateExpression') return;
      const s = node.quasis.map((q, i) => (q.value.cooked ?? q.value.raw) + (i < node.expressions.length ? `{${i}}` : '')).join('');
      if (CJK.test(s)) add(s, ctxOf(anc, f));
    },
  });
}

// index.html：去掉 <style>、<script>、註解後，抓文字與屬性
{
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '');
  add(html, 'index.html');
  const title = /<title>([^<]*)<\/title>/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'));
  if (title) add(title[1], 'index.html title');
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const list = [...entries.values()].map(e => ({ k: e.k, ctx: [...e.ctx] }));
list.sort((a, b) => a.ctx[0] < b.ctx[0] ? -1 : a.ctx[0] > b.ctx[0] ? 1 : 0);
fs.writeFileSync(path.join(OUT_DIR, 'source.json'), JSON.stringify(list, null, 1));
console.log('條目數', list.length, '字數', list.reduce((n, e) => n + e.k.length, 0));
for (const lang of ['en', 'ja']) {
  const p = path.join(OUT_DIR, lang + '.json');
  const have = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
  const miss = list.filter(e => !(e.k in have)).length;
  console.log(lang, '已翻', list.length - miss, '未翻', miss);
}
