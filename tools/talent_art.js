// 天賦效果的小物件：圖在 game/assets/fields/talents.png（畫布上的第 6 張圖集），這裡只管畫面，不影響傷害。
const TALENT_PROPS = 'gather 1 .66,shove 1 .68,sweep 1 1,guard .69 1,wings 1 .54,watch .78 1,mark .99 1,crack2 .9 1,cleaver .84 1,link 1 .38,heart .88 1,haste 1 .75,boot 1 .74,magnet .94 1,dash 1 .66,icecuff 1 .78,'
  + 'fire blood soul ice poison holy earth teal violet'.split(' ').map(r => `nova_${r} 1 .99`).join() + ',' + 'fire blood soul ice poison holy earth teal violet'.split(' ').map(r => `comet_${r} .47 1`).join();
let talentPropsReady = false;
function talentProps() {
  if (talentPropsReady) return;
  talentPropsReady = true;
  TALENT_PROPS.split(',').forEach((row, i) => { const [name, w, h] = row.split(' '); PROPS['t_' + name] = [i, +w, +h, 6]; });
}
// 同一種小物件短時間內只出現一次，最多同時 60 個，畫面才不會亂。
function show(kind, x, y, size, dur, o = {}) {
  const T = treeState(), list = T.sprites || (T.sprites = []), seen = T.spriteAt || (T.spriteAt = {});
  if (list.length >= 60 || (o.gap && G.t - (seen[kind] ?? -99) < o.gap)) return;
  seen[kind] = G.t; list.push({ kind, x, y, size, dur, t: 0, ...o });
}
const onHero = (kind, size, dur, o) => show(kind, 0, 0, size, dur, { on: G.P, ...o });
function tickSprites(dt) { const T = G.tn; if (T?.sprites) { for (const s of T.sprites) s.t += dt; T.sprites = T.sprites.filter(s => s.t < s.dur); } }
function drawTalentSprites() {
  talentProps();
  const ease = k => 1 - (1 - k) * (1 - k);
  let marks = 0, cuffs = 0;
  for (const e of G.enemies) {
    if (e.dead || e.under) continue;
    if (e.tnCuff > G.t && cuffs++ < 24) prop('t_icecuff', e.x, e.y - 2, clamp(e.r * 2.8, 40, 72), { alpha: Math.min(0.95, (e.tnCuff - G.t) * 3) });
    if (e.tnMark && marks++ < 16) prop('t_mark', e.x, e.y - (e.h || e.r * 2) - 14 + Math.sin(G.t * 5 + e.x) * 2, 24);
  }
  for (const s of G.tn?.sprites || []) {
    const k = s.t / s.dur, x = s.x + (s.on ? s.on.x : 0), y = s.y + (s.on ? s.on.y : 0), out = Math.min(1, (1 - k) * 3), pop = Math.min(1, s.t / 0.12);
    const name = 't_' + s.kind;
    if (s.kind === 'gather') prop(name, x, y, s.size * (1.1 - 0.75 * ease(k)), { floor: true, alpha: Math.min(1, k * 6) * out });
    else if (s.kind === 'shove') prop(name, x, y, s.size * (0.3 + 0.7 * ease(k)), { floor: true, alpha: out });
    else if (s.kind === 'sweep') for (const a of [0, Math.PI]) { const q = a + ease(k) * 5; prop(name, x + Math.cos(q) * s.size * 0.34, y - 14 + Math.sin(q) * s.size * 0.28, s.size * 0.42, { rot: q, alpha: out * 0.95 }); }
    else if (s.kind === 'dash') prop(name, x, y, s.size, { rot: s.rot, flip: Math.cos(s.rot) < 0, alpha: out * 0.9 });
    else if (s.kind === 'cleaver') { const d = Math.min(1, s.t / 0.14); prop(name, x, y - (1 - d * d) * 60, s.size, { alpha: Math.min(1, d * 2) * out }); }
    else if (s.kind === 'link') { const q = Math.floor(s.t * 16) % 2 > 0; prop(name, (s.x + s.x2) / 2, (s.y + s.y2) / 2, s.size, { rot: s.rot, flip: q, alpha: out }); }
    else if (s.kind.startsWith('nova')) prop(name, x, y, s.size * (0.35 + 0.65 * ease(Math.min(1, k * 1.6))), { floor: true, alpha: Math.min(1, (1 - k) * 1.8) * 0.72 });
    else if (s.kind.startsWith('comet')) stand(name, x, y - (1 - k) * 170 + 6, s.size, { alpha: Math.min(1, k * 5) });
    else prop(name, x, y - 8 * ease(k), s.size * (0.6 + 0.4 * pop), { alpha: out });
  }
}
