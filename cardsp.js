// ---------- 小頭目卡、首領卡的特殊效果（2026-12-04；說明文字與數值在 meta.js 的 CARD_SP、SPV）----------
// 進地圖時 gearBonus 把身上插著的卡整理成 G.gear.sp（卡片代號 → true；同一張插幾張都只算一次）。
// 這裡自己造成的傷害一律走 afxDamage：不經過 hitEnemy，所以不會再觸發別的效果、也不吃爆擊。
const SP_NONE = {};
function spOf() { return (G && G.gear && G.gear.sp) || SP_NONE; }
function sp(id) { return !!spOf()[id]; }
function spT() {
  return G.spT || (G.spT = { shell: SPV.shellCd, mist: SPV.mistCd, beat: SPV.beatCd, rbeat: 2, gust: 4, tail: 0, tailCd: 0, burstCd: 0, clotCd: 0, roar: 0, roarCd: 0, reson: 0, kills: 0, tide: 0, heal: 0, blTick: 0 });
}
function spNote(text, color) { const P = G.P; G.nums.push({ x: P.x, y: P.y - 84, text, color, t: 0, loot: true }); }
function spHeal(v) { const P = G.P; P.hp = Math.min(G.st.maxHp, P.hp + v); }
function spColor(id) { return CARD_SP[id].color; }

// 這一下的傷害倍率：白衛隊長（敵人生命還很高）、剝鱗者（同一隻疊層）、左心之主（搏動到了）。
function spHitMult(e) {
  const s = spOf(); let m = 1;
  if (s.guard_captain && e.hp > e.maxHp * SPV.cmdHp) m += SPV.cmdDmg;
  if (s.flayer && e.spFlay) m += SPV.flayPer * e.spFlay;
  if (s.left_heart) { const T = spT(); T.beatHit = T.beat <= 0; if (T.beatHit) m += SPV.beatDmg; }
  return m;
}
function spAfterHit(e, d) {
  const s = spOf(), cy = e.y - e.h * 0.5;
  if (s.flayer && (e.spFlay || 0) < SPV.flayMax) { e.spFlay = (e.spFlay || 0) + 1; if (e.spFlay === SPV.flayMax) { addRing(e.x, cy, e.r + 20, e.r, 0.3, spColor('flayer'), 4); addParts(e.x, cy, 8, spColor('flayer'), 220, 0.35, 4); } }
  if (s.left_heart) {
    const T = spT();
    if (T.beatHit) { T.beatHit = false; T.beat = SPV.beatCd; spHeal(G.st.maxHp * SPV.beatHeal); addRing(e.x, cy, 8, 70, 0.3, spColor('left_heart'), 8); addParts(e.x, cy, 14, spColor('left_heart'), 300, 0.4, 5); addRing(G.P.x, G.P.y - 20, 40, 18, 0.3, '#ffc2c2', 5, true); SFX.play('crit'); }
  }
  if (s.marrow_sage && d.crit && Math.random() < SPV.sageProc) { addRing(e.x, cy, 4, 44, 0.25, spColor('marrow_sage'), 5); addParts(e.x, cy, 8, '#f4ffd0', 260, 0.3, 4); afxDamage(e, d.v * SPV.sageDmg); }
  if (e.hp <= 0) return;
  if (s.blight_heart && Math.random() < SPV.blightProc) spBlight(e, d.v * SPV.blightDps);
}
function spBlight(e, dps) {
  if (!(e.spBlT > 0)) { const cy = e.y - e.h * 0.5; addRing(e.x, cy, 6, 40, 0.3, spColor('blight_heart'), 5); addParts(e.x, cy, 8, '#3a1d4a', 200, 0.45, 5); }
  e.spBlDps = Math.max(e.spBlT > 0 ? e.spBlDps : 0, dps); e.spBlT = SPV.blightTime;
}
// 受傷前的減傷：巨蜱王的厚殼、骸蟹女皇的橫行、蝕角獸王怒吼後的硬化。
function spHurtMult() {
  const s = spOf(), P = G.P; let m = 1;
  if (s.tick_king) { const T = spT(); if (T.shell <= 0) { T.shell = SPV.shellCd; m *= 1 - SPV.shellCut; spNote('厚殼', spColor('tick_king')); addRing(P.x, P.y - 20, 52, 26, 0.3, spColor('tick_king'), 8); addParts(P.x, P.y - 24, 10, '#e9d9b0', 220, 0.4, 5); SFX.play('stomp'); } }
  if (s.crab_empress && P.moving) m *= 1 - SPV.crabCut;
  if (s.horn_king && spT().roar > 0) m *= 1 - SPV.roarCut;
  return m;
}
// 窒息之霧：時間到了，下一次受傷必定迴避（照樣會觸發後綴「閃身」）。
function spMist() {
  if (!sp('choke_mist')) return false;
  const T = spT(), P = G.P; if (T.mist > 0) return false;
  T.mist = SPV.mistCd; spNote('霧隱', spColor('choke_mist'));
  addRing(P.x, P.y - 20, 16, 90, 0.5, spColor('choke_mist'), 10); addParts(P.x, P.y - 24, 16, '#e4e9ee', 160, 0.7, 6);
  return true;
}
// 身邊一圈：傷害、可選的推開與暈眩。小頭目與首領不會被推、不會暈。
function spBurst(r, dmg, knock, stun, color) {
  const P = G.P;
  addRing(P.x, P.y - 10, 16, r, 0.35, color, 9); addRing(P.x, P.y - 10, 8, r * 0.7, 0.3, '#fff', 3);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + rand(-0.12, 0.12); G.parts.push({ x: P.x + Math.cos(a) * 20, y: P.y - 10 + Math.sin(a) * 20, vx: Math.cos(a) * r * 3, vy: Math.sin(a) * r * 3, color, dur: 0.3, size: 5, t: 0 }); }
  for (const e of G.enemies.slice()) {
    if (e.dead || e.under) continue;
    const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
    if (d > r + e.r) continue;
    if (!e.rank) { if (knock) { const k = d > 1 ? 1 / d : 0; e.kb = { vx: dx * k * knock / 0.2, vy: dy * k * knock / 0.2, t: 0.2 }; e.pull = null; } if (stun) stunEnemy(e, stun); }
    if (dmg > 0) afxDamage(e, dmg);
  }
}
// 受傷後（還活著）。
function spHurt() {
  const s = spOf(), P = G.P, st = G.st, T = spT();
  if (s.rift_lizard && T.tailCd <= 0) { T.tailCd = SPV.tailCd; T.tail = SPV.tailTime; recalc(); spNote('斷尾', spColor('rift_lizard')); addParts(P.x, P.y - 10, 12, spColor('rift_lizard'), 260, 0.4, 4); }
  if (s.crystal_queen && T.burstCd <= 0) { T.burstCd = SPV.crystalCd; spBurst(SPV.crystalR, st.maxHp * SPV.crystalDmg, 0, 0, spColor('crystal_queen')); SFX.play('crit'); }
  if (s.clot_general && T.clotCd <= 0 && P.hp < st.maxHp * SPV.clotHp) { T.clotCd = SPV.clotCd; spHeal(st.maxHp * SPV.clotHeal); spNote('凝血', spColor('clot_general')); addRing(P.x, P.y - 20, 70, 24, 0.45, spColor('clot_general'), 9, true); addParts(P.x, P.y - 24, 16, '#ff8a8a', 200, 0.6, 5); SFX.play('holy'); }
  if (s.horn_king && T.roarCd <= 0 && P.hp < st.maxHp * SPV.roarHp) { T.roarCd = SPV.roarCd; T.roar = SPV.roarTime; banner('獸王怒吼！'); spBurst(SPV.roarR, 0, 120, SPV.roarStun, spColor('horn_king')); shake(6); SFX.play('stomp'); }
}
// 生命歸零：脊柱大主教的聖堂庇護（每場一次）。
function spRevive() {
  if (!sp('spine_bishop') || G.spReborn) return false;
  const P = G.P; G.spReborn = true; P.hp = G.st.maxHp * SPV.bishopHp; P.invuln = SPV.bishopInv; banner('聖堂庇護！'); SFX.play('holy'); shake(6); G.flash = Math.max(G.flash, 0.3);
  addRing(P.x, P.y, 20, 240, 0.7, spColor('spine_bishop'), 10); addRing(P.x, P.y, 10, 150, 0.5, '#fff', 5); addParts(P.x, P.y - 20, 30, '#f3ecd6', 300, 0.9, 5);
  return true;
}
// 擊殺：風洞歌者的共鳴、赤潮君主的赤潮、蝕心的傳染。
function spKill(e) {
  const s = spOf(), T = spT(), P = G.P;
  if (s.blight_heart && e.spBlT > 0) {
    let best = null, bd = SPV.blightSpread;
    for (const o of G.enemies) { if (o === e || o.dead || o.under || o.spBlT > 0) continue; const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; best = o; } }
    if (best) { addBolt(e.x, e.y - e.h * 0.5, best.x, best.y - best.h * 0.5); spBlight(best, e.spBlDps); }
  }
  if (s.wind_singer && ++T.kills >= SPV.resonKills) { T.kills = 0; const was = T.reson > 0; T.reson = SPV.resonTime; if (!was) { recalc(); addRing(P.x, P.y - 20, 20, 80, 0.4, spColor('wind_singer'), 5, true); addParts(P.x, P.y - 24, 10, '#e2fbff', 240, 0.4, 4); } }
  if (s.crimson_lord && ++T.tide >= SPV.tideKills) { T.tide = 0; spHeal(G.st.maxHp * SPV.tideHeal); spNote('赤潮', spColor('crimson_lord')); spBurst(SPV.tideR, G.st.maxHp * SPV.tideDmg, 0, 0, spColor('crimson_lord')); SFX.play('crit'); }
}
function spGustDmg() { return SPV.gustDmg * (1 + Math.max(G.st.phys, G.st.magic)); }
// 每一格：計時、定時觸發的效果、蝕病跳傷害。
function spTick(dt) {
  const s = spOf(); if (s === SP_NONE) return;
  const P = G.P, st = G.st, T = spT();
  T.shell -= dt; T.mist -= dt; T.beat -= dt; T.tailCd -= dt; T.burstCd -= dt; T.clotCd -= dt; T.roarCd -= dt;
  if (T.tail > 0) { T.tail -= dt; if (T.tail <= 0) recalc(); else if (Math.random() < dt * 20) G.parts.push({ x: P.x + rand(-12, 12), y: P.y - rand(4, 30), vx: -P.dirX * 120, vy: -P.dirY * 120, color: spColor('rift_lizard'), dur: 0.3, size: 3.5, t: 0 }); }
  if (T.reson > 0) { T.reson -= dt; if (T.reson <= 0) recalc(); else if (Math.random() < dt * 10) G.parts.push({ x: P.x + rand(-16, 16), y: P.y - rand(10, 50), vx: 0, vy: -60, color: spColor('wind_singer'), dur: 0.4, size: 3.5, t: 0 }); }
  if (T.roar > 0) { T.roar -= dt; if (Math.random() < dt * 8) addRing(P.x, P.y - 20, 24, 44, 0.5, spColor('horn_king'), 3, true); }
  if (s.right_heart && (T.rbeat -= dt) <= 0) { T.rbeat = SPV.rbeatCd; const v = st.maxHp * SPV.rbeatShield; if (P.extraShield < v) { P.extraShield = v; addRing(P.x, P.y - 20, 60, 28, 0.4, spColor('right_heart'), 7, true); addParts(P.x, P.y - 24, 8, '#ffd0d8', 160, 0.45, 4); } }
  if (s.spore_tree && P.hp < st.maxHp * SPV.sporeHp) { spHeal(st.maxHp * SPV.sporeHeal * dt); if ((T.heal -= dt) <= 0) { T.heal = 0.4; G.parts.push({ x: P.x + rand(-14, 14), y: P.y - 6, vx: rand(-15, 15), vy: -70, color: spColor('spore_tree'), dur: 0.7, size: 4.5, t: 0 }); } }
  if (s.wheeze_queen && (T.gust -= dt) <= 0) {
    const r = SPV.gustR;
    if (G.enemies.some(e => !e.dead && !e.under && Math.hypot(e.x - P.x, e.y - P.y) < r + e.r)) { T.gust = SPV.gustCd; spBurst(r, spGustDmg(), 110, 0, spColor('wheeze_queen')); SFX.play('pew'); }
    else T.gust = 0.3;   // 身邊沒有敵人就先留著
  }
  if (!s.blight_heart) return;
  const hit = (T.blTick -= dt) <= 0; if (hit) T.blTick += 0.5;
  for (const e of G.enemies.slice()) {
    if (e.dead || !(e.spBlT > 0)) continue;
    e.spBlT -= dt;
    if (Math.random() < dt * 8) G.parts.push({ x: e.x + rand(-e.r, e.r), y: e.y - rand(0, e.h * 0.7), vx: rand(-14, 14), vy: -rand(30, 70), color: Math.random() < 0.5 ? spColor('blight_heart') : '#3a1d4a', dur: 0.5, size: 4, t: 0 });
    if (hit) afxDamage(e, e.spBlDps * 0.5);
  }
}
// 暫時的數值加成：斷尾（移動速度）、共鳴（攻擊與吟唱速度）。
function spStats(st) {
  const T = G && G.spT; if (!T) return;
  if (T.tail > 0) st.speed *= 1 + SPV.tailSpeed;
  if (T.reson > 0) st.atkSpeed += SPV.resonSpeed;   // 法系職業的吟唱速度在職業那邊已經換算進 atkSpeed，這裡加一次就好
}
