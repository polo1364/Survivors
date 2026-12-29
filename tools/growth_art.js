// 進化天賦的特效：圖在 game/assets/fields/growth_職業.png（畫布上的第 9 張圖集，只載入目前職業的），這裡只管畫面，不影響傷害。
// 每一種 6 格動畫：[第幾組, 腳底在格子裡的高度, 地面圓圈的中心高度]；ONE 是單張的飛行物 [第幾格, 寬, 高]。
const GROW_ART = { mage: { sheet: { impact: [0, .8, .65], bloom: [1, .8, .5], pillar: [2, .97], firering: [3, .78, .63], sun: [4, .9, .48], burning: [5, .77], encase: [6, .925], icenova: [7, .78, .55], seal: [8, .86, .466], blizzard: [9, .76, .5],
  icefall: [10, .84], icehit: [11, .82, .48], thunder: [12, .925], zapburst: [13, .83, .475], prison: [14, .755, .53], ball: [15, .84, .5], shocked: [16, .84, .47], zaphit: [17, .78, .475] },
  one: { lance: [0, 218, 86], shard: [1, 218, 60], crystal: [2, 130, 218], meteor: [3, 107, 218], iceblock: [4, 123, 218], fireshot: [5, 218, 121] },
  max: { icenova: 300, seal: 260, impact: 240, bloom: 170, thunder: 240, zapburst: 210 },   // 再大就會擋住怪
  draw: drawMageArt } };
const growArtNow = () => GROW_ART[heroClass()];
// 畫一格。i 是第幾格；o.stand 用腳底對齊，否則用中心。
function growCell(name, i, x, y, size, o = {}) {
  const [row, foot, mid = .5] = growArtNow().sheet[name], a = o.alpha ?? 1; if (a <= 0) return; i = (i % 6 + 6) % 6;   // 座標是負的時候也要落在 0～5
  (o.floor ? floor : ctx.output).push(['cell', turned(x, y, o.rot || 0, o.flip ? -1 : 1, o.flipY ? -1 : 1), Math.min(1, a), 8, [-size / 2, -size * (o.stand ? foot : mid), size, size], [(row % 2 * 6 + i) * 224, (row >> 1) * 224, 224, 224], -1]);
}
function growOne(name, x, y, size, o = {}) {
  const [i, w, h] = growArtNow().one[name], k = size / Math.max(w, h);
  (o.floor ? floor : ctx.output).push(['cell', turned(x, y, o.rot || 0, 1, o.flipY ? -1 : 1), o.alpha ?? 1, 8, [-w * k / 2, -h * k * (o.stand ? 1 : .5), w * k, h * k], [i * 224 + (224 - w) / 2, 2016 + (224 - h) / 2, w, h], -1]);
}
// 放一個播完就消失的特效。同時最多 70 個，畫面才不會亂；o.gap：同一種這麼久才出現一次。
function art(name, x, y, size, dur, o = {}) {
  const T = treeState(), list = T.art || (T.art = []), seen = T.artAt || (T.artAt = {});
  if (list.length >= 70 || o.gap && G.t - (seen[name] ?? -99) < o.gap) return;
  seen[name] = G.t; const a = { name, x, y, size, dur, t: 0, ...o }; a.size = Math.min(a.size, growArtNow().max[name] || 230); list.push(a);
}
function tickArt(dt) { const T = treeState(); if (T.art) { for (const a of T.art) a.t += dt; T.art = T.art.filter(a => a.t < a.dur); } }
function drawGrowArt() {
  const T = G.tn, P = G.P, now = G.t;
  growArtNow().draw(T, P, now);
  for (const s of T.shots) if (s.kind.startsWith('g_') && growArtNow().sheet[s.kind.slice(2)]) growCell(s.kind.slice(2), Math.floor((now + s.t) * 12) % 6, s.x, s.y - 14, s.size, { rot: s.ang, flipY: Math.cos(s.ang) < 0 });   // 會動的飛行物
  else if (s.kind.startsWith('g_')) growOne(s.kind.slice(2), s.x, s.y - 14, s.size, { rot: s.spin ? now * 16 : s.ang, flipY: Math.cos(s.ang) < 0 && !!growArtNow().upright?.includes(s.kind.slice(2)) });
  for (const o of T.orbits) if (o.kind.startsWith('g_')) for (let i = 0; i < o.n; i++) { const a = o.t * 3.6 + i * TAU / o.n; growOne(o.kind.slice(2), P.x + Math.cos(a) * o.r, P.y - 14 + Math.sin(a) * o.r * 0.86, o.size || 52, { rot: o.still || o.kind === 'g_crystal' ? 0 : o.t * 16 }); }
  for (const a of T.art || []) {
    const k = a.t / a.dur, x = a.x + (a.on ? a.on.x : 0), y = a.y + (a.on ? a.on.y : 0);
    if (growArtNow().one[a.name]) { growOne(a.name, x, y - (1 - k) * 190 + 10, a.size, { stand: true, alpha: Math.min(1, k * 5) }); continue; }
    const from = a.from || 0; growCell(a.name, Math.min(5, from + Math.floor(k * (6 - from))), x, y, a.size, { stand: a.stand, floor: a.floor, rot: a.rot, flipY: a.flipY, alpha: Math.min(1, (1 - k) * 5) * (a.alpha ?? 1) });
  }
}
function drawMageArt(T, P, now) {
  let burning = 0, frozen = 0, shocked = 0;
  // 暴風雪：把敵人捲進來的那一下，風雪往內收。
  const pull = (now - (T.grow?.pull ?? -9)) / 0.7;
  if (G.skills.aura && G.mauraR && grown('aura', 2) && pull < 1) growCell('blizzard', Math.floor(now * 12) % 6, P.x, P.y - 4, G.mauraR * (1.7 - 0.8 * pull), { floor: true, alpha: Math.min(1, pull * 6, (1 - pull) * 3) * 0.75 });
  // 冰域：地上一片雪花，慢慢呼吸。
  const f0 = G.mfield; if (f0) {
    const a = Math.min(1, f0.t * 4, (f0.dur - f0.t) * 3);
    ring(P.x, P.y - 4, f0.r, '#a8e4ff', 4, 0.4, { floor: true, alpha: a * 0.8 });
    growCell('seal', 2 + Math.floor(now * 3) % 2, P.x, P.y - 4, Math.min(300, f0.r * 1.9), { floor: true, alpha: a * (0.5 + 0.08 * Math.sin(now * 4)) });
  }
  for (const z of T.prisons || []) growCell('prison', Math.floor(now * 12) % 6, z.x, z.y, z.r * 2.2, { floor: true, alpha: Math.min(1, z.t * 5, (z.dur - z.t) * 3) * 0.9 });
  for (const f of T.flameRings || []) { const k = f.t / f.dur; growCell('firering', Math.min(5, Math.floor(k * 6)), f.x, f.y, Math.min(330, f.r * 1.95), { alpha: Math.min(1, (1 - k) * 4) * 0.92 }); }
  for (const f of G.mfalls) if (f.kind === 'meteor' && f.t > 0) {
    const k = Math.min(1, f.t / f.delay); ring(f.x, f.y, f.r * (0.4 + 0.6 * k), '#ff9a4a', 4, 0.4, { floor: true, alpha: 0.8 });
    growOne('meteor', f.x + (1 - k) * 70, f.y + 14 - (1 - k) * 300, clamp(f.r * 1.7, 90, 220), { stand: true, rot: 0.23 });
  }
  for (const e of [...G.enemies].sort((a, b) => a.y - b.y)) {
    if (e.dead || e.under) continue;
    const big = clamp(e.r * 3, 50, 130);
    if (e.burnT > 0 && grown('skyfire', 2) && burning++ < 12) growCell('burning', (Math.floor(now * 10) + (e.x | 0) % 6 + 6) % 6, e.x, e.y + 8, big * 1.1, { stand: true, alpha: 0.88 });
    if (e.vulnT > 0 && grown('skybolt', 1) && shocked++ < 24) growCell('shocked', (Math.floor(now * 14) + (e.x | 0) % 6 + 6) % 6, e.x, e.y - (e.h || e.r * 2) * 0.45, big * 1.05);
    const t = now - (e.frzAt ?? -99), full = e.frzFor || 1;
    if (t < full && e.stun > 0 && frozen++ < 30) growCell('encase', t < 0.06 ? 0 : t < 0.13 ? 1 : full - t < 0.25 ? 4 : t < 0.35 ? 3 : 2, e.x, e.y + 9, big * 1.25, { stand: true, alpha: 0.86 });
  }
  for (const b of T.balls || []) growCell('ball', Math.floor(b.t * 12) % 6, b.x, b.y - 26 + Math.sin(now * 5) * 3, 92 * Math.min(1, b.t * 6), { alpha: Math.min(1, (b.dur - b.t) * 5) });
}
