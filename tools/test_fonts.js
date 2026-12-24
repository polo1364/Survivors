// Every translated character must exist in the bundled fonts: the web build has no system fonts to fall back on.
const fs = require('node:fs');
const path = require('node:path');
const game = path.join(__dirname, '../game');
function characters(file) {
  const b = fs.readFileSync(file), found = new Set();
  let cmap = 0;
  for (let i = 0; i < b.readUInt16BE(4); i++) if (b.toString('latin1', 12 + i * 16, 16 + i * 16) === 'cmap') cmap = b.readUInt32BE(20 + i * 16);
  for (let i = 0; i < b.readUInt16BE(cmap + 2); i++) {
    const at = cmap + b.readUInt32BE(cmap + 8 + i * 8), format = b.readUInt16BE(at);
    if (format === 12) {
      for (let g = 0; g < b.readUInt32BE(at + 12); g++) {
        const p = at + 16 + g * 12;
        for (let c = b.readUInt32BE(p); c <= b.readUInt32BE(p + 4); c++) found.add(c);
      }
    } else if (format === 4) {
      const n = b.readUInt16BE(at + 6);
      for (let s = 0; s < n; s += 2) {
        const end = b.readUInt16BE(at + 14 + s), start = b.readUInt16BE(at + 16 + n + s);
        const delta = b.readUInt16BE(at + 16 + n * 2 + s), slot = at + 16 + n * 3 + s, offset = b.readUInt16BE(slot);
        for (let c = start; c <= end && c < 0xffff; c++) {
          let glyph = offset ? b.readUInt16BE(slot + offset + (c - start) * 2) : c;
          if (glyph || !offset) glyph = (glyph + delta) & 0xffff;
          if (glyph) found.add(c);
        }
      }
    }
  }
  return found;
}
function strings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (value && typeof value === 'object') for (const v of Object.values(value)) strings(v, out);
  return out;
}
const have = new Set();
for (const f of fs.readdirSync(path.join(game, 'assets/fonts'))) if (/\.(ttf|otf)$/.test(f)) for (const c of characters(path.join(game, 'assets/fonts', f))) have.add(c);
let failed = false;
const report = (name, list) => {
  const missing = new Map();
  let lines = 0;
  for (const s of list) {
    const bad = [...s].filter(ch => ch > ' ' && !have.has(ch.codePointAt(0)));
    if (bad.length) lines++;
    for (const ch of bad) missing.set(ch, (missing.get(ch) || 0) + 1);
  }
  console.log(name, '缺', missing.size, '字，影響', lines, '句', [...missing.keys()].join(''));
  if (missing.size) failed = true;
};
for (const lang of ['ja', 'en']) report(lang, strings(JSON.parse(fs.readFileSync(path.join(game, 'locales', lang + '.json'), 'utf8'))));
const zh = [];
for (const dir of ['scripts', 'autoload']) for (const f of fs.readdirSync(path.join(game, dir))) if (f.endsWith('.gd')) zh.push(...[...fs.readFileSync(path.join(game, dir, f), 'utf8').matchAll(/"([^"\n]*)"/g)].map(m => m[1]));
report('zh', [...zh, ...Object.keys(JSON.parse(fs.readFileSync(path.join(game, 'locales/ja.json'), 'utf8')))]);
process.exitCode = failed ? 1 : 0;
