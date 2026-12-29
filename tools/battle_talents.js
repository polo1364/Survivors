// 路線天賦樹：每個節點改變技能的打法。目前只有劍士一轉使用，接在 battle_evolve.js 後面執行。
// 節點的名稱與說明在 game/scripts/talent_trees.gd；這裡只認節點 id，兩邊要一致（tools/test_talents.js 會比對）。
// 打到一半的舊存檔帶著舊天賦（G.tal 裡沒有這些 id），下面全部不會生效，照舊規則打完那一局。
const TREE_IDS = {
  whirl: 'root pull step cry twin dashes shock windwall after chase crywhirl big fast windstep eye blast blades slash hurricane rush'.split(' '),
  wave: 'root double charge fan pierce giant bounce split scar sunder echo rapid heavy quake chain homing focus execute cross sky'.split(' '),
  wall: 'root wall dashbash recoil ring push shatter riposte crack stun shieldwall slam jab throw reflect ward aftershock ricochet will collapse'.split(' '),
};
// 天賦直接教會的招式：[流派, 節點, 技能]。和選到的卡一樣佔技能欄。
const TREE_TEACH = [['whirl', 'cry', 'cry'], ['whirl', 'hurricane', 'hurricane'], ['wave', 'charge', 'charge'], ['wave', 'cross', 'cross'], ['wall', 'wall', 'wall'], ['wall', 'will', 'will']];
const TREE_K = 0.45;   // 節點附帶的傷害（爆炸、風刃、餘震…）整體再乘這個，用來調平衡
const TREE_SOLO = 14, TREE_MIX = 7;   // 一派投入這麼多點：專一獎勵；兩派都投入這麼多點：混合獎勵
const has = (b, k) => tl(b, k) > 0;
const treePoints = b => TREE_IDS[b].reduce((n, k) => n + (has(b, k) ? 1 : 0), 0);
const treeMix = (a, b) => treePoints(a) >= TREE_MIX && treePoints(b) >= TREE_MIX;
const treeOn = () => !!G && G.treeOn !== undefined ? G.treeOn : false;
function treeState() { return G.tn || (G.tn = { later: [], shots: [], zones: [], booms: [], orbits: [], burns: [], dash: null, kills: 0, chase: 0, waves: 0, bashes: 0, blocks: 0, chainAt: -9, ripAt: -9, wallAt: -9, wardAt: -9, windT: 0, windR: 0 }); }
function later(t, run) { treeState().later.push({ at: G.t + t, run }); }
const farOf = (o, x, y) => Math.hypot(o.x - x, o.y - y);
// 附帶的傷害不佔這一招「一次最多打幾隻」的名額。
function freely(run) { const was = G.hitFree; G.hitFree = true; try { return run(); } finally { G.hitFree = was; } }
function nearestTo(x, y, range, skip) {
  let best = null, bd = range;
  for (const e of G.enemies) {
    if (e.dead || e.under || skip?.has(e)) continue;
    const d = farOf(e, x, y) - e.r;
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function pushAway(e, x, y, power) {
  if (e.rank || e.dead) return;
  const a = Math.atan2(e.y - y, e.x - x);
  e.kb = { vx: Math.cos(a) * power / 0.2, vy: Math.sin(a) * power / 0.2, t: 0.2 }; e.pull = null;
}
function pullTo(e, x, y, t) { if (!e.rank && !e.dead && !e.kb && e.speed > 0) { e.pull = { x, y, t }; e.tnPull = G.t; } }

// ---- 開局：教會招式，並把改變大小、數量的節點直接加在技能數值上，說明與畫面才會一致 ----
const newGameBeforeTree = newGame;
newGame = function () {
  newGameBeforeTree(); G.learned = [];
  G.treeOn = heroClass() === 'swordsman' && Object.keys(TREE_IDS).some(b => treePoints(b) > 0);
  tuneTree();
  if (!G.treeOn) return;
  for (const b in TREE_IDS) {
    if (treePoints(b) >= 4) (G.tal[b] ||= {}).enhance = 1;   // 投入 4 點起，升級時會出現這一派的強化卡
  }
  for (const b in TREE_IDS) if (has(b, 'root')) G.learned.push(BRANCHES[b].main);
  for (const [b, k, id] of TREE_TEACH) if (has(b, k)) G.learned.push(id);
  startSkill();
  recalc();
};
// 只學會一招主攻就直接帶進場；兩招以上由 openStart 讓玩家選。其他學會的招升級時優先抽到。
function startSkill() { const list = startMains(); if (list.length === 1 && !G.skills[list[0]]) gainSkill(list[0]); }
const gainBeforeTree = gainSkill;
gainSkill = function (id) {
  const s = gainBeforeTree(id), b = s.b;
  if (!treeOn()) return s;
  if (id === 'whirl') b.area += (has('whirl', 'big') ? 0.35 : 0) - (has('whirl', 'fast') ? 0.1 : 0);
  if (id === 'wave') b.count += (has('wave', 'double') ? 1 : 0) + (has('wave', 'fan') ? 1 : 0);
  if (id === 'bash') { if (has('wall', 'push')) { b.knock += 0.8; b.area += 0.2; } if (has('wall', 'slam')) b.area += 0.3; }
  return s;
};
const restoreBeforeTree = restoreRun;
restoreRun = function (s) {
  restoreBeforeTree(s);
  G.treeOn = heroClass() === 'swordsman' && Object.keys(TREE_IDS).some(b => treePoints(b) > 0);
  tuneTree();
};
const statsBeforeTree = computeStatsBase;
computeStatsBase = function () { const st = statsBeforeTree(); if (has('wall', 'root')) st.shieldMax += 12; return st; };
const cooldownBeforeTree = cooldown;
cooldown = function (id) { return cooldownBeforeTree(id) * (treeOn() ? id === 'whirl' && has('whirl', 'big') ? 1.2 : id === 'bash' && has('wall', 'slam') ? 1.25 : id === 'charge' && has('wave', 'giant') ? 0.55 : 1 : 1); };
// 改變每下輕重的節點直接乘在這一招的基本傷害上，卡片與說明看到的數字才會跟著變。
const TREE_DMG = { whirl: { big: 1.1, fast: 0.62 }, wave: { double: 0.7, fan: 0.75, rapid: 0.4 }, bash: { slam: 1.35, jab: 0.75 } }, PLAIN_DMG = {};
function tuneTree() {
  for (const id in TREE_DMG) {
    const b = SKILL_BRANCH[id]; PLAIN_DMG[id] ??= BASE_DMG[id]; BASE_DMG[id] = PLAIN_DMG[id];
    if (treeOn()) for (const k in TREE_DMG[id]) if (has(b, k)) BASE_DMG[id] *= TREE_DMG[id][k];
  }
}
const hitStartBeforeTree = hitStart;
hitStart = function (id) { return hitStartBeforeTree(id) + (treeOn() ? id === 'wave' ? (has('wave', 'pierce') ? 2 : 0) + (has('wave', 'bounce') ? 1 : 0) : id === 'bash' ? (has('wall', 'push') ? 3 : 0) + (has('wall', 'ring') ? 3 : 0) : 0 : 0); };
const hitCapBeforeTree = hitCap;
hitCap = function (id) { return hitCapBeforeTree(id) + (id === 'wave' && treeOn() ? 1 : 0); };

// ---- 共用的零件 ----
// 以某一點為中心打一圈。
function treeBoom(x, y, r, k, id, o = {}) {
  freely(() => { for (const e of [...G.enemies]) if (!e.dead && farOf(e, x, y) <= r + e.r) { hitEnemy(e, o.dmg ?? BASE_DMG[id] * k * TREE_K, id); if (o.stun) stunEnemy(e, o.stun); if (o.push) pushAway(e, x, y, o.push); } });
  if (!o.big) treeState().booms.push({ x, y, r, t: 0, dur: 0.42, ramp: o.ramp || 'earth', slot: o.slot ?? 7 });
  if (!o.plain && G.rings.length < 30) addRing(x, y, r * 0.3, r, 0.35, o.color || '#ffb060', 7);
  if (o.shake) shake(o.shake);
}
function treeSpin(r, k) {
  const P = G.P;
  freely(() => { for (const e of [...G.enemies]) if (!e.dead && farOf(e, P.x, P.y) <= r + e.r) hitEnemy(e, BASE_DMG.whirl * k * TREE_K, 'whirl'); });
  addFx('fx_whirl.webp', P.x, P.y, r * 2.15, 0, 0.26, true, -9); SFX.play('whirl');
}
// 天賦放出來的飛行物：小劍氣 wave、風刃 blade、盾牌 shield、彈回去的子彈 bolt。
function treeShot(kind, x, y, ang, o) {
  const T = treeState();
  if (T.shots.length >= 90) return;
  T.shots.push({ kind, x, y, ang, t: 0, speed: 460, left: 240, w: 26, k: 0.4, id: 'wave', max: 1, hit: new Set(), ...o });
}
function treeZone(kind, x, y, o) {
  const T = treeState();
  if (T.zones.length >= 70) T.zones.shift();
  T.zones.push({ kind, x, y, r: 40, t: 0, dur: 1.5, tick: 0, every: 0.4, k: 0.15, id: 'whirl', ...o });
}
// 多放一道真正的劍氣。
function treeWave(ang, k, o = {}) {
  if (!G.skills.wave) return;
  const P = G.P, s = G.skills.wave, range = 400 * (1 + s.b.range);
  G.waves.push({ x: P.x, y: P.y, ang, left: range, range, w: 30 * G.st.area, pierce: true, base: BASE_DMG.wave * k * TREE_K, crit: false, extra: 0, hit: new Set(), seen: 0, tree: true, max: hitStart('wave'), turns: has('wave', 'bounce') ? 2 : 0, ...o });
  SFX.play('wave');
}
// 往前衝一小段。rush：千里行，沿路全部砍到。
function treeDash(ang, dist, o = {}) {
  const T = treeState(), P = G.P;
  if (T.dash || P.dead) return;
  const rush = !o.short && has('whirl', 'rush');
  if (rush) dist *= 1.8;
  T.dash = { ang, left: dist, speed: 640, hit: new Set(), at: 0, rush, again: o.again, cut: o.cut };
  if (has('whirl', 'windstep')) P.invuln = Math.max(P.invuln, dist / 640 + 0.3);
  SFX.play('dash'); onHero('dash', 84, 0.36, { x: -Math.cos(ang) * 46, y: -24 - Math.sin(ang) * 46, rot: ang });
}
function stepDash(again) { const P = G.P; if (P.moving) treeDash(Math.atan2(P.dirY, P.dirX), 85, { again }); }
function tickDash(dt) {
  const T = treeState(), P = G.P, d = T.dash;
  if (!d) return;
  const go = Math.min(d.left, d.speed * dt);
  P.x += Math.cos(d.ang) * go; P.y += Math.sin(d.ang) * go; d.left -= go; d.at += go;
  if (has('whirl', 'after') && d.at >= (d.mark || 0) + 42) { d.mark = d.at; treeZone('blade', P.x, P.y, { r: 48, dur: 1.4, k: 0.2 }); }
  if (G.skills.whirl && !d.cut && (d.rush || has('whirl', 'slash'))) {
    const r = d.rush ? 95 * G.st.area : 48;
    freely(() => { for (const e of [...G.enemies]) if (!e.dead && !d.hit.has(e) && farOf(e, P.x, P.y) <= r + e.r) { d.hit.add(e); hitEnemy(e, BASE_DMG.whirl * (d.rush ? 0.7 : 0.45), 'whirl'); } });
    if (d.rush && d.at >= (d.fx || 0) + 40) { d.fx = d.at; addFx('fx_whirl.webp', P.x, P.y, r * 2.15, 0, 0.2, true, 9); }
  }
  if (d.cut) freely(() => { for (const e of [...G.enemies]) if (!e.dead && !d.hit.has(e) && farOf(e, P.x, P.y) <= 60 + e.r) { d.hit.add(e); hitEnemy(e, d.cut, 'basic'); } });
  if (d.left <= 0.01) { T.dash = null; if (d.again) later(0.08, () => stepDash(false)); }
}

// ---- 旋風流 ----
const whirlAfterBeforeTree = whirlAfter;
whirlAfter = function (s, r) {
  whirlAfterBeforeTree(s, r);
  if (!treeOn()) return;
  const P = G.P, T = treeState(), long = G.skills.hurricane ? 1 : 0.3, near = G.enemies.filter(e => !e.dead && farOf(e, P.x, P.y) <= r + e.r);
  if (has('whirl', 'pull')) for (const e of G.enemies) { const d = farOf(e, P.x, P.y); if (d <= r * 1.9 && d > 46) pullTo(e, P.x, P.y, 0.4); }
  if (has('whirl', 'fast')) later(0.16, () => treeSpin(r, 0.6));
  if (has('whirl', 'twin')) later(long + 0.02, () => treeSpin(r, 0.4));
  if (has('whirl', 'windwall')) { T.windT = long + 0.35; T.windR = r + 14; }
  if (has('whirl', 'eye')) later(long, () => treeZone('tornado', G.P.x, G.P.y, { r: 66 * G.st.area, dur: 2.6, k: 0.16, every: 0.35, pull: true }));
  if (has('whirl', 'blades')) for (let i = 0; i < 6; i++) treeShot('blade', P.x, P.y, i * Math.PI / 3 + P.animT, { id: 'whirl', k: 0.4, left: r + 130, max: 2 });
  if (has('whirl', 'step')) later(long + 0.08, () => stepDash(has('whirl', 'dashes')));
  if (treeMix('whirl', 'wave')) later(long + 0.05, () => { const e = nearest(420); treeWave(e ? Math.atan2(e.y - G.P.y, e.x - G.P.x) : G.P.facing < 0 ? Math.PI : 0, 0.8); });
  if (treeMix('whirl', 'wall') && near.length >= 3) { P.extraShield = Math.max(P.extraShield, 14); addRing(P.x, P.y, 14, 60, 0.4, '#9fd4ff', 6, true); }
};
function treeCry(r) {
  const P = G.P, list = G.enemies.filter(e => !e.dead && !e.rank && farOf(e, P.x, P.y) <= r + e.r);
  for (const e of list) e.tnPull = G.t;
  if (has('whirl', 'shock')) later(0.55, () => { for (const e of list) if (!e.dead) stunEnemy(e, 1.2); addRing(G.P.x, G.P.y, 20, r * 0.7, 0.4, '#ffd860', 7); });
  if (has('whirl', 'crywhirl') && G.skills.whirl) later(0.6, () => treeSpin(100 * G.st.area * (1 + G.skills.whirl.b.area), 1));
}
const killBeforeTree = killEnemy;
killEnemy = function (e, byPlayer) {
  const live = !e.dead;
  killBeforeTree(e, byPlayer);
  if (!live || !e.dead || !byPlayer || !treeOn()) return;
  const T = treeState();
  if (has('whirl', 'blast') && G.skills.whirl && e.tnPull > G.t - 3 && !T.quiet) later(0.06, () => { T.quiet = true; try { treeBoom(e.x, e.y, 74, 0.45, 'whirl', { ramp: 'blood', color: '#ff8a6a', slot: 1 }); } finally { T.quiet = false; } });
  if (has('whirl', 'chase') && ++T.chase >= 8) { T.chase = 0; later(0.05, () => stepDash(false)); }
  if (treePoints('whirl') >= TREE_SOLO && G.skills.whirl && ++T.kills >= 20) { T.kills = 0; later(0.05, () => { treeSpin(180 * G.st.area, 1.5); shake(4); }); }
};

// ---- 劍氣流 ----
function shapeVolley(fresh) {
  const T = treeState(), P = G.P, front = fresh.filter(w => w.ang === fresh[0].ang), charged = fresh[0].crit;
  T.waves++;
  const sky = has('wave', 'sky') && T.waves % 4 === 0, giant = charged && has('wave', 'giant');
  let keep = fresh;
  if (has('wave', 'heavy') && front.length) {   // 正前方的劍氣合成一發
    const w = front[0], n = front.length;
    w.x = P.x; w.y = P.y; w.w *= 1.5; w.left *= 1.25; w.base *= (1 + 0.5 * (n - 1)); w.big = true;
    keep = [w, ...fresh.filter(o => !front.includes(o))];
  } else if (has('wave', 'fan') && front.length > 1) front.forEach((w, i) => { w.x = P.x; w.y = P.y; w.ang += (i - (front.length - 1) / 2) * 0.2; });
  const still = has('wave', 'focus') ? Math.min(1, (P.stillT || 0) / 2) : 0;
  for (const w of keep) {
    w.tree = true; w.pierce = true; w.seen = 0; w.turns = has('wave', 'bounce') ? 2 : 0;
    w.max = G.skills.waveM ? 99 : hitStart('wave') + hitMore('wave') + (w.big ? 3 : 0);
    w.w *= 1 + 0.8 * still; w.base *= 1 + 0.5 * still;
    if (giant) { w.w *= 1.8; w.max += 6; w.giantCut = true; }
  }
  if (sky) { const w = keep[0]; w.left = 900; w.w = Math.max(w.w, 90); w.max = 99; w.turns = 0; w.sky = true; shake(3); }
  G.waves = G.waves.filter(w => w.tree);
  if (has('wave', 'rapid')) for (const t of [0.13, 0.26]) later(t, () => { for (const w of keep) G.waves.push({ ...w, x: G.P.x, y: G.P.y, left: w.range, hit: new Set(), seen: 0, sky: false }); SFX.play('wave'); });
  if (treePoints('wave') >= TREE_SOLO && T.waves % 5 === 0) for (let i = 0; i < 10; i++) treeShot('wave', P.x, P.y, i * Math.PI / 5, { k: 0.7, left: 300, max: 3 });
}
const wavesBeforeTree = updateWaves;
updateWaves = function (dt) {
  if (!treeOn()) return wavesBeforeTree(dt);
  const fresh = G.waves.filter(w => !w.tree);
  if (fresh.length) shapeVolley(fresh);
  if (has('wave', 'homing')) for (const w of G.waves) if (!w.sky) {
    const e = nearestTo(w.x, w.y, 190, w.hit);
    if (e) { let d = Math.atan2(e.y - w.y, e.x - w.x) - w.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.4) w.ang += clamp(d, -4 * dt, 4 * dt); }
  }
  const list = G.waves;
  wavesBeforeTree(dt);
  for (const w of list) {
    if (has('wave', 'scar') && (w.mark === undefined || Math.hypot(w.x - w.mark, w.y - w.markY) >= 78)) { w.mark = w.x; w.markY = w.y; treeZone('scar', w.x, w.y, { r: 30 + w.w * 0.25, dur: 1.6, k: 0.08, every: 0.5, id: 'wave', ang: w.ang }); }
    if (w.hit.size > w.seen) {
      const hits = [...w.hit].slice(w.seen), first = w.seen === 0, last = hits.at(-1);
      w.seen = w.hit.size;
      if (w.giantCut && has('wave', 'sunder')) for (const e of hits) if (!e.dead) { e.vuln = Math.max(e.vulnT > 0 ? e.vuln : 0, 0.2); e.vulnT = 4; }
      if (first && has('wave', 'split')) for (const side of [-0.55, 0.55]) treeShot('wave', last.x, last.y, w.ang + side, { k: 0.35, left: 190, max: 2, hit: new Set([last]) });
      if (w.turns > 0 && w.left > 0) { const e = nearestTo(last.x, last.y, 230, w.hit); if (e) { w.turns--; w.x = last.x; w.y = last.y; w.ang = Math.atan2(e.y - last.y, e.x - last.x); w.left = Math.max(w.left, 240); } }
      if (w.hit.size >= w.max) w.left = 0;
    }
    if (w.left <= 0 && has('wave', 'quake') && !w.ended) { w.ended = true; treeBoom(w.x, w.y, w.giantCut || w.sky ? 105 : 62, w.giantCut || w.sky ? 0.5 : 0.18, 'wave', { ramp: 'ice', color: '#9fd8ff', slot: 4 }); }
  }
  G.waves = G.waves.filter(w => w.left > 0);
};
const hitBeforeTree = hitEnemy;
hitEnemy = function (e, base, id, force, extra) {
  if (!G.skills[id]) id = 'talent';   // 天賦效果先觸發、那一招還沒拿到：算在天賦上
  const alive = !e.dead, d = hitBeforeTree(e, base, id, force, extra);
  if (!d || !alive || !treeOn()) return d;
  const T = treeState();
  if (id === 'wave') {
    if (d.crit && has('wave', 'chain') && G.t - T.chainAt > 0.9) { T.chainAt = G.t; later(0.1, () => { const o = nearest(430); if (o) treeWave(Math.atan2(o.y - G.P.y, o.x - G.P.x), 0.7); }); }
    if (!e.dead && !e.rank && has('wave', 'execute') && e.hp < e.maxHp * (e.elite ? 0.06 : 0.12)) { G.nums.push({ x: e.x, y: e.y - e.h, text: '處決', color: '#ff9a6a', t: 0, loot: true }); e.hp = 0; killEnemy(e, true); }
  } else if (id === 'bash' && has('wall', 'stun') && !e.dead) stunEnemy(e, 0.7);
  return d;
};

// ---- 鐵壁流 ----
function treeBash(ang, r) {
  const P = G.P, T = treeState(), at = { x: P.x + Math.cos(ang) * r * 0.6, y: P.y + Math.sin(ang) * r * 0.6 };
  T.bashes++;
  if (has('wall', 'ring')) {
    freely(() => { for (const e of [...G.enemies]) if (!e.dead && farOf(e, P.x, P.y) <= r + e.r && angleDiff(Math.atan2(e.y - P.y, e.x - P.x), ang) > Math.PI / 4) { hitEnemy(e, BASE_DMG.bash * 0.6, 'bash'); pushAway(e, P.x, P.y, 70); } });
    T.booms.push({ x: P.x, y: P.y, r: r * 0.9, t: 0, dur: 0.4, ramp: 'earth', slot: 7, wide: true }); addRing(P.x, P.y, 20, r, 0.3, '#e8b860', 8);
  }
  if (has('wall', 'dashbash')) later(0.02, () => treeDash(ang, 60, { short: true }));
  if (has('wall', 'jab')) later(0.2, () => { fanHit(ang, r, 'bash', BASE_DMG.bash * 0.6, 40, 0); treeState().booms.push({ x: G.P.x + Math.cos(ang) * r * 0.6, y: G.P.y + Math.sin(ang) * r * 0.6, r: 46, t: 0, dur: 0.35, ramp: 'holy', slot: 7 }); SFX.play('bash'); });
  if (has('wall', 'crack')) { treeZone('crack', at.x, at.y, { r: 80, dur: 0.75, k: 0, ang }); later(0.7, () => treeBoom(at.x, at.y, 100, 0.4, 'bash')); }
  if (has('wall', 'aftershock')) for (const [t, k] of [[0.4, 0.25], [0.8, 0.2]]) later(t, () => treeBoom(G.P.x, G.P.y, 105, k, 'bash', { color: '#e8b860' }));
  if (has('wall', 'throw')) { const e = nearestTo(P.x, P.y, 420); treeShot('shield', P.x, P.y, e ? Math.atan2(e.y - P.y, e.x - P.x) : ang, { id: 'bash', k: 0.45, left: 330, speed: 520, w: 34, max: 99, turns: has('wall', 'ricochet') ? 4 : 0 }); }
  if (has('wall', 'collapse') && T.bashes % 3 === 0) later(0.12, () => treeBoom(G.P.x, G.P.y, 230 * G.st.area, 1.1, 'bash', { stun: 1, push: 60, shake: 8, color: '#ffd060' }));
  if (treeMix('wave', 'wall')) treeWave(ang, 0.9);
}
function blocked() {
  const T = treeState();
  if (treePoints('wall') >= TREE_SOLO && G.skills.bash && ++T.blocks % 5 === 0) later(0.02, () => treeBoom(G.P.x, G.P.y, 210 * G.st.area, 1.5, 'bash', { push: 90, shake: 6, ramp: 'holy', color: '#ffe58a' }));
}
const hurtBeforeTree = hurtPlayer;
hurtPlayer = function (...a) {
  const P = G.P, had = P.shield + P.extraShield, r = hurtBeforeTree(...a), now = P.shield + P.extraShield;
  if (!treeOn() || P.dead || !(had > 0 && now < had) || !G.skills.bash) return r;
  const T = treeState();
  blocked();
  if (has('wall', 'recoil')) treeBoom(P.x, P.y, 78, 0.35, 'bash', { push: 90, ramp: 'holy', color: '#9fd4ff' });
  if (has('wall', 'riposte') && G.t - T.ripAt > 2.5) { T.ripAt = G.t; const s = G.skills.bash; s.cd = 0; s.pcd = 0; s.castT = undefined; s.castRdy = true; s.firedAt = undefined; }
  if (now <= 0 && has('wall', 'shatter')) treeBoom(P.x, P.y, 150 * G.st.area, 0.8, 'bash', { push: 60, shake: 5, ramp: 'ice', color: '#bfe8ff' });
  return r;
};
// 子彈：旋風的風牆整圈打掉；盾牌擋下前方的，反射會彈回去。
function treeGuard(dt) {
  const P = G.P, T = treeState();
  if (T.windT > 0) {
    T.windT -= dt;
    for (const s of G.shots) if (s.left > 0 && farOf(s, P.x, P.y - 14) <= T.windR) { s.left = 0; addParts(s.x, s.y, 5, '#b9fff0', 160, 0.3, 4); }
  }
  if (!has('wall', 'shieldwall') || P.shield + P.extraShield <= 0) return;
  for (const s of G.shots) {
    if (G.t - T.wallAt < 0.3) return;
    if (s.left <= 0 || farOf(s, P.x, P.y - 14) > 54 || (s.x - P.x) * P.facing < -6) continue;
    s.left = 0; T.wallAt = G.t; blocked(); SFX.play('bash'); addRing(s.x, s.y, 6, 26, 0.25, '#ffe58a', 5);
    if (has('wall', 'reflect')) { const e = nearestTo(s.x, s.y, 460); treeShot('bolt', s.x, s.y, e ? Math.atan2(e.y - s.y, e.x - s.x) : Math.atan2(-s.vy, -s.vx), { id: 'bash', k: 0.8, left: 480, speed: 560, w: 20, max: 2 }); }
  }
}

// ---- 每一步 ----
// 從畫面特效認出哪一招剛放出去：這幾張圖每次施放剛好加一次。
const fxBeforeTree = addFx;
addFx = function (file, x, y, size, rot, ...rest) {
  fxBeforeTree(file, x, y, size, rot, ...rest);
  if (!treeOn()) return;
  if (file === 'fx_bash.webp') later(0, () => treeBash(rot, size / 1.25));
  else if (file === 'fx_cry.webp') treeCry(size / 2);
  else if (file === 'fx_slash.webp' && has('wave', 'echo') && G.skills.wave) treeShot('wave', G.P.x, G.P.y, rot, { k: 0.3, left: 260, max: 2 });
};
function tickShots(dt) {
  const T = treeState(), P = G.P;
  for (const s of T.shots) {
    s.t += dt;
    if (s.back) { s.ang = Math.atan2(P.y - s.y, P.x - s.x); s.left = 99; if (farOf(s, P.x, P.y) < 24) { s.left = 0; continue; } }
    if (s.homing || (s.kind === 'wave' && s.id === 'wave' && has('wave', 'homing'))) { const e = nearestTo(s.x, s.y, 200, s.hit); if (e) { let d = Math.atan2(e.y - s.y, e.x - s.x) - s.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); s.ang += clamp(d, -7 * dt, 7 * dt); } }
    const go = s.speed * dt;
    s.x += Math.cos(s.ang) * go; s.y += Math.sin(s.ang) * go; s.left -= go;
    if (!G.skills[s.id]) { s.left = 0; continue; }
    for (const e of G.enemies) {
      if (e.dead || e.under || s.hit.has(e) || farOf(e, s.x, s.y) > s.w / 2 + e.r + 3) continue;
      s.hit.add(e); freely(() => hitEnemy(e, s.dmg ?? BASE_DMG[s.id] * s.k * TREE_K, s.id));
      if (s.hit.size >= s.max) { s.left = 0; break; }
      if (s.turns > 0) { const o = nearestTo(e.x, e.y, 260, s.hit); if (o) { s.turns--; s.ang = Math.atan2(o.y - e.y, o.x - e.x); s.left = 270; } break; }
    }
    if (s.kind === 'shield' && s.left <= 0 && !s.back) { s.back = true; s.left = 99; s.turns = 0; s.hit = new Set(); }
    if (s.t > 4) s.left = 0;
  }
  T.shots = T.shots.filter(s => s.left > 0);
  for (const z of T.zones) {
    z.t += dt; z.tick -= dt;
    if (z.k <= 0 || z.tick > 0 || !G.skills[z.id]) continue;
    z.tick = z.every;
    freely(() => { for (const e of [...G.enemies]) if (!e.dead && farOf(e, z.x, z.y) <= z.r + e.r) hitEnemy(e, z.dmg ?? BASE_DMG[z.id] * z.k * TREE_K, z.id); });
    if (z.pull) for (const e of G.enemies) { const d = farOf(e, z.x, z.y); if (d <= z.r * 2 && d > 20) pullTo(e, z.x, z.y, z.every); }
  }
  T.zones = T.zones.filter(z => z.t < z.dur);
  for (const b of T.booms) b.t += dt;
  T.booms = T.booms.filter(b => b.t < b.dur);
  tickSprites(dt);
}
// 繞著自己轉的飛行物，同一個敵人每 0.5 秒打一次。
function tickOrbits(dt) {
  const T = treeState(), P = G.P;
  for (const o of T.orbits) {
    o.t += dt;
    if (o.hit.size > 300) for (const e of o.hit.keys()) if (e.dead) o.hit.delete(e);   // 一直轉著的，倒下的敵人不用再記
    for (let i = 0; i < o.n; i++) {
      const a = o.t * 3.6 + i * Math.PI * 2 / o.n, x = P.x + Math.cos(a) * o.r, y = P.y - 10 + Math.sin(a) * o.r;
      for (const e of G.enemies) {
        if (e.dead || e.under || farOf(e, x, y) > 16 + e.r || G.t - (o.hit.get(e) ?? -9) < 0.5) continue;
        o.hit.set(e, G.t); freely(() => hitEnemy(e, o.dmg, o.id));
      }
    }
  }
  T.orbits = T.orbits.filter(o => o.t < o.dur);
}
const updateBeforeTree = update;
update = function (dt) {
  if (!(treeOn() || nodesOn()) || G.P.dead || G.won && !looting()) return updateBeforeTree(dt);
  tickDash(dt);
  treeGuard(dt);
  updateBeforeTree(dt);
  const T = treeState(), P = G.P;
  if (P.dead) return;
  // 到時間的才做；做的過程可能再排新的。
  const due = T.later.filter(o => o.at <= G.t);
  if (due.length) { T.later = T.later.filter(o => o.at > G.t); withCombos(() => quietly(() => { for (const o of due) o.run(); })); }
  withCombos(() => { quietly(() => { tickShots(dt); tickOrbits(dt); }); tickNodes(dt); });
  if (has('wall', 'ward') && P.stillT >= 1 && G.t - T.wardAt >= 2 && nearest(420)) {
    T.wardAt = G.t; const v = 8 + G.st.maxHp * 0.06;
    if (P.extraShield < v) { P.extraShield = v; addRing(P.x, P.y, 14, 58, 0.45, '#9fd4ff', 6, true); }
  }
};

// ---- 畫面 ----
const drawMovesBeforeTree = drawMoves;
drawMoves = function (cls, layers) {
  drawMovesBeforeTree(cls, layers);
  const T = G.tn, P = G.P;
  if (!T || !(treeOn() || nodesOn())) return;
  for (const z of T.zones) {
    const a = Math.min(1, z.t / 0.15, (z.dur - z.t) / 0.35);
    if (z.kind === 'tornado') stand('tornado', z.x + Math.sin(z.t * 8) * 4, z.y + 10, z.r * 1.9, { alpha: a * 0.9, flip: Math.floor(z.t * 8) % 2 > 0, slot: 1 });
    else if (z.kind === 'blade') whirl('jade', z.x, z.y, z.r, z.t * 7, 0.3, 1, a * 0.45);
    else if (z.kind === 'scar') slash('blue', z.x, z.y, z.ang, z.r * 1.9, 0.45, { slot: 4, alpha: a * 0.5 });
    else if (z.kind === 'fire') flames({ x: z.x, y: z.y, r: z.r }, a);
    else if (z.kind !== 'crack') prop(z.kind, z.x, z.y, z.r * 2.1, { floor: true, alpha: a * 0.75, slot: z.slot ?? -1 });
    else prop('crack', z.x, z.y, z.r * 2.2, { rot: z.ang, floor: true, grow: Math.min(1, z.t / 0.15), alpha: a, slot: 7 });
  }
  for (const b of T.booms) {
    if (!b.wide) { blast(b.ramp, b.x, b.y - 8, b.r * 1.9, b.t / b.dur, b.slot); continue; }
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; blast('earth', b.x + Math.cos(a) * b.r * 0.72, b.y + Math.sin(a) * b.r * 0.5 - 6, 78, b.t / b.dur - (i % 2) * 0.08, b.slot); }
  }
  for (const s of T.shots) {
    if (s.kind === 'shield') prop('shield', s.x, s.y - 14, 46, { rot: s.t * 14, slot: 7 });
    else if (s.kind === 'blade') slash('jade', s.x, s.y - 12, s.ang, 46, 0.3, { slot: 1 });
    else if (s.kind === 'bolt') ctx.weapon('orbg', s.x, s.y - 14, 34, 7, 1, s.ang);
    else ctx.weapon(s.kind, s.x, s.y - 12, s.size || 34, s.id === 'wave' ? 4 : -1, 1, s.ang);
  }
  for (const o of T.orbits) for (let i = 0; i < o.n; i++) {
    const a = o.t * 3.6 + i * TAU / o.n;
    ctx.weapon(o.kind, P.x + Math.cos(a) * o.r, P.y - 10 + Math.sin(a) * o.r, 32, -1, 1, a + Math.PI / 2);
  }
  drawTalentSprites();
  if (T.windT > 0) ring(P.x, P.y - 8, T.windR, '#74d8cc', 4, 0.6, { alpha: Math.min(1, T.windT * 3) });
};
