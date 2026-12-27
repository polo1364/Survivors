// 路線天賦樹的共用引擎：資料在 talent_nodes.js，零件（飛行物、地面、爆炸、衝刺）用 battle_talents.js 的。
// 點了哪些節點看 G.tal[樹][節點]；劍士一轉的三棵樹是 battle_talents.js 裡的專用版本，不走這裡。
const NODE_TREES = {};
const nodeOwner = id => SKILLS[id]?.role === '奧義' && SKILL_BRANCH[id] ? BRANCHES[SKILL_BRANCH[id]].main : id;
const NODE_REVIVE = new Set(Object.keys(ADV_BRANCHES).filter(id => ADV_BRANCHES[id].nodes.some(n => n.key === 'extra' && n.per.includes('致命傷'))));
for (const cls in CLASS_DEF) CLASS_DEF[cls].branches.forEach((b, i) => {
  const order = CLS_ORDER[cls], used = new Set();
  SCHOOLS[b].tiers.forEach((plan, tier) => {
    if (!plan) return;
    const skill = [BRANCHES[b].main, 'basic', order.saint.find(id => SKILLS[id].school === ADV_BRANCHES[b + '3'].name)][tier], ups = SKILLS[skill]?.ups || {}, field = tier === 2 && SKILLS[skill].role === '輔助';
    const cast = tier !== 1 && !field && castable(skill) && !['thornmail', 'ironhoof', 'drone', 'shade'].includes(skill);
    const can = n => n === 'wide' ? 'area' in ups : n === 'far' ? 'range' in ups && !('area' in ups) : n === 'slow' ? skill !== 'domain' : n === 'stun' ? skill !== 'beartrap' : n === 'knock' ? skill !== 'ironhoof' : n === 'more' ? 'count' in ups : n === 'long' ? 'dur' in ups : n === 'pierce' ? 'pierce' in ups
      : n === 'twice' ? cast && !EVO_ONCE.has(skill) : n === 'critblast' || n === 'critshot' ? skill !== 'thornmail' && skill !== 'spikering' : n === 'heavy' || n === 'quick' || n === 'kfast' ? cast : true;
    const id = b + (tier ? tier + 1 : '');
    NODE_TREES[id] = { id, cls, branch: b, tier, plan, skill, field, cast, sup: order.skills[i * 4 + 1], ult: order.skills[i * 4 + 3],
      nodes: layTree(tier, plan, { field, revive: NODE_REVIVE.has(id) }, can, used) };
  });
});
// 每棵樹附帶傷害的倍率，模擬後調整。
const NODE_POWER = { wall: 0.7, whirl: 1.34, iaido: 0.56, seism: 0.5, thorns: 1.94, wave: 2.16, blood: 1.32, rapid: 2.2, cyclone: 0.87, earth: 0.75, lancer: 1.54, radiant: 1.75, verdict: 1.43, sanct: 1.15, sworddance: 1.89, kill: 0.5, venom: 0.7, qi: 0.5, fist: 2.19, tremor: 0.85, snipe: 1.02, shade: 0.5, fire: 1.58, rain: 1.29, frost: 2.2, trap: 1.13, volley: 1.41, bolt: 0.58, stasis: 1.29, loot: 0.59, hook: 0.75, accel: 1.6, rift: 0.94, plague: 2.2, undead: 0.5, bone: 2.08, hex: 1.54, enchant: 0.82, bog: 0.58, mblade: 1.46, turret: 0.5, gsword: 0.53, bomb: 1.21, wraith: 0.5, wing: 0.83, thorns2: 2.2, thorns3: 2.2, whirl2: 1.3, whirl3: 1.3, wall2: 2.2, wall3: 2.2, blood2: 1.21, blood3: 1.21, radiant2: 2.2, radiant3: 2.2, cyclone2: 1.82, cyclone3: 1.82, sanct2: 2.2, sanct3: 2.2, rapid2: 0.59, rapid3: 0.59, verdict2: 1.65, verdict3: 1.65, iaido2: 0.5, iaido3: 0.5, seism2: 2.2, seism3: 2.15, wave2: 1.44, wave3: 1.44, kill2: 0.5, kill3: 0.5, lancer2: 2.8, lancer3: 2.8, earth2: 2.2, earth3: 2.2, sworddance2: 2.2, sworddance3: 2.2, qi2: 1.02, qi3: 1.02, venom2: 1.18, venom3: 1.18, tremor2: 2.2, tremor3: 2.2, shade2: 0.5, shade3: 0.5, stasis2: 1.86, stasis3: 1.86, rain2: 0.75, rain3: 0.75, snipe2: 0.5, snipe3: 0.5, fire2: 0.5, fire3: 0.5, bolt2: 0.5, bolt3: 0.5, frost2: 1.1, frost3: 1.1, fist2: 1.5, fist3: 1.5, trap2: 0.77, trap3: 0.77, hook2: 1.08, hook3: 1.08, volley2: 0.5, volley3: 0.5, loot2: 2.2, loot3: 2.2, accel2: 1.19, accel3: 1.19, rift2: 2.2, rift3: 2.2, plague2: 1.97, plague3: 1.97, bone2: 1.36, bone3: 1.36, hex2: 0.5, hex3: 0.5, undead2: 0.5, undead3: 0.5, mblade2: 0.91, mblade3: 0.91, bog2: 1.93, bog3: 1.93, enchant2: 1.01, enchant3: 1.01, gsword2: 0.5, gsword3: 0.5, wraith2: 0.5, wraith3: 0.5, turret2: 0.5, turret3: 0.5, bomb2: 0.81, bomb3: 0.81, wing2: 0.93, wing3: 0.93 };
// 少數招式本身就比別人強或弱太多，點了它的樹再乘這個。
const NODE_SKILL = { wave: 1.5, seism: 0.75, kill: 0.63, qi: 0.68, shade: 0.27, undead: 0.79, wraith: 0.83, frost: 1.17, plague: 1.36, thorns: 1.16, wall3: 1.5, seism3: 1.36, kill3: 0.47, lancer3: 2, tremor3: 1.5, rain3: 0.86, shade3: 0.25, volley3: 0.4, bolt3: 0.43, undead3: 0.4, hex3: 0.75, wraith3: 0.64, turret3: 0.73, gsword3: 0.53, sworddance3: 1.18, snipe3: 0.42, snipe: 0.85, lancer: 1.5 };
const NODE_UNIT = 6;
const MIX_POWER = 1.5;   // 混合兩派時點不到底，附帶傷害補一些，才不會輸給專一

const SOLO_AT = [TREE_SOLO, 18, 16], MIX_AT = [TREE_MIX, 10, 9];   // 每一轉：專一與混合獎勵要的點數
const nodesOn = () => !!(G && G.nd && G.nd.length);
function quietly(run) { const was = G.tnHit; G.tnHit = true; try { return run(); } finally { G.tnHit = was; } }
const treeCount = id => NODE_TREES[id] ? NODE_TREES[id].nodes.filter(n => tl(id, n)).length : TREE_IDS[id] ? treePoints(id) : 0;
function setupNodes() {
  G.nd = []; G.nodeTaught = [];
  for (const id in NODE_TREES) {
    const t = NODE_TREES[id];
    if (t.cls !== heroClass() || G.P.job < t.tier || !treeCount(id)) continue;
    const cd = t.tier === 1 ? 2 : t.field ? 1 : t.cast ? BASE_CD[t.skill] : 2, sc = SCHOOLS[t.branch];
    const set = new Set(t.nodes.filter(n => tl(id, n)));
    G.nd.push({ t, set, U: NODE_UNIT * Math.pow(cd, 0.8) * (NODE_POWER[id] || 1), art: sc.art, ramp: sc.ramp, floor: sc.floor, n: {}, at: {}, until: -1 });
    if (t.tier === 0) { if (set.has('sup')) G.nodeTaught.push(t.sup); if (set.has('ult')) G.nodeTaught.push(t.ult); if (treeCount(id) >= 4) G.tal[t.branch].enhance = 1; }
    if (t.tier === 2 && set.has('saint')) G.nodeTaught.push(t.skill);
  }
  G.ndSolo = {}; G.ndMix = [];
  for (let tier = 0; tier < 3; tier++) {
    const list = G.nd.filter(d => d.t.tier === tier);
    for (const d of list) if (treeCount(d.t.id) >= SOLO_AT[tier]) d.solo = true;
    list.forEach((a, i) => list.slice(i + 1).forEach(b => { if (treeCount(a.t.id) >= MIX_AT[tier] && treeCount(b.t.id) >= MIX_AT[tier]) a.mix = (a.mix || []).concat(b); }));
  }
  for (const d of G.nd) if (d.mix || G.nd.some(o => o.mix?.includes(d))) d.U *= MIX_POWER;
  tuneNodes();
}
// 換取捨的節點乘在這一招的基本傷害上，卡片上的數字會跟著變；沒有基本傷害的招在命中時乘。
const NODE_DMG = { heavy: 1.4, quick: 0.72, strong: 1.25, light: 0.85 };
const NOT_BASE = new Set(['curse', 'allcurse', 'thornmail', 'spikering']);   // 這幾招的傷害不看 BASE_DMG
function tuneNodes() {
  tuneTree();
  for (const d of G.nd) {
    const id = d.t.skill; d.mult = d.t.tier === 1 ? 1 : NODE_SKILL[d.t.id] || 1;
    for (const k in NODE_DMG) if (d.set.has(k)) d.mult *= NODE_DMG[k];
    if (!(id in BASE_DMG) || NOT_BASE.has(id)) continue;
    PLAIN_DMG[id] ??= BASE_DMG[id]; BASE_DMG[id] = PLAIN_DMG[id] * d.mult; d.mult = 1;
  }
}
const tuneTreeOnly = tuneTree;
tuneTree = function () { for (const id in PLAIN_DMG) BASE_DMG[id] = PLAIN_DMG[id]; tuneTreeOnly(); };
const newGameBeforeNodes = newGame;
newGame = function () {
  newGameBeforeNodes(); setupNodes();
  if (!nodesOn()) return;
  const S = G.skills, teach = id => { if (!S[id]) S[id] = mkSkill(); };
  for (const { t, set } of G.nd) {
    if (t.tier === 0) { if (set.has('main')) { teach(t.skill); G.branchGot[t.branch] = true; } if (set.has('sup')) teach(t.sup); if (set.has('ult')) teach(t.ult); }
    if (t.tier === 2 && set.has('saint')) teach(t.skill);
    const b = S[t.skill]?.b, ups = SKILLS[t.skill]?.ups;
    if (!b || !ups) continue;
    if (set.has('wide')) b.area += 0.25;
    if (set.has('far')) { b.range += 0.3; b.targets = (b.targets || 0) + 2; }
    if (set.has('more')) b.count += EVO_COUNT[t.skill] || 1;
    if (set.has('long')) b.dur += t.field ? 2 : ({ mire: 2, sanctum: 2, tempest: 1.2 })[t.skill] ?? 1;
    if (set.has('pierce')) b.pierce += 1;
  }
  recalc();
};
const restoreBeforeNodes = restoreRun;
restoreRun = function (s) { restoreBeforeNodes(s); setupNodes(); if (nodesOn()) { const hp = G.P.hp; G.st = computeStats(); G.P.hp = Math.min(hp, G.st.maxHp); } };
const statsBeforeNodes = computeStatsBase;
computeStatsBase = function () { const st = statsBeforeNodes(); for (const d of G.nd || []) st.speed *= d.set.has('strong') ? 0.92 : d.set.has('light') ? 1.1 : 1; return st; };
const cooldownBeforeNodes = cooldown;
cooldown = function (id) { let v = cooldownBeforeNodes(id); for (const d of G.nd || []) if (d.t.skill === id && d.t.tier !== 1) v *= d.set.has('heavy') ? 1.3 : d.set.has('quick') ? 0.75 : 1; return v; };

// ---- 零件 ----
const every = (d, key, n) => { d.n[key] = (d.n[key] || 0) + 1; return d.n[key] % n === 0; };
const ready2 = (d, key, sec) => { if (G.t - (d.at[key] ?? -99) < sec) return false; d.at[key] = G.t; return true; };
const aimAt = e => e ? Math.atan2(e.y - G.P.y, e.x - G.P.x) : Math.atan2(G.P.dirY || 0, G.P.dirX || G.P.facing || 1);
function nShot(d, x, y, ang, k, o = {}) { treeShot(d.art, x, y, ang, { id: d.t.skill, dmg: d.U * k, left: 340, w: 26, max: 1, ...o }); }
const chaser = (d, x, y, k, o) => nShot(d, x, y, Math.random() * Math.PI * 2, k, { homing: true, left: 620, ...o });
const circle = (d, n, k, o) => { for (let i = 0; i < n; i++) nShot(d, G.P.x, G.P.y, i * Math.PI * 2 / n + 0.2, k, { left: 260, ...o }); };
// 大範圍的爆炸用整張爆發圖，小的用原本的爆炸。
const nBoom = (d, x, y, r, k, o = {}) => { treeBoom(x, y, r, 0, d.t.skill, { ramp: d.ramp, dmg: d.U * k, slot: -1, plain: true, big: r >= 150, ...o }); if (r >= 150) show('nova_' + d.ramp, x, y, Math.min(340, r * 1.35), 0.42); };
const nZone = (d, x, y, o = {}) => treeZone(d.floor, x, y, { id: d.t.skill, r: 52, dur: 2.4, k: 1, dmg: d.U * 0.11, every: 0.4, ang: Math.random() * 3, ...o });
function strikes(d, n, k) {
  const near = shuffled(G.enemies.filter(e => !e.dead && !e.under && farOf(e, G.P.x, G.P.y) < 440)).slice(0, n);
  near.forEach((e, i) => later(0.05 + i * 0.07, () => { const { x, y } = e; show('comet_' + d.ramp, x, y, 58, 0.2); later(0.2, () => nBoom(d, x, y, 62, k)); }));
}
function pullAll(x, y, r) { for (const e of G.enemies) { const dd = farOf(e, x, y); if (dd < r && dd > 40) pullTo(e, x, y, 0.45); } show('gather', x, y, r * 1.7, 0.4); }
function shoveAll(r, power) { for (const e of G.enemies) if (!e.dead && farOf(e, G.P.x, G.P.y) < r + e.r) pushAway(e, G.P.x, G.P.y, power); show('shove', G.P.x, G.P.y, r * 2.3, 0.38); }
function clearShots(r) { let n = 0; for (const s of G.shots) if (s.left > 0 && farOf(s, G.P.x, G.P.y) <= r) { s.left = 0; n++; addParts(s.x, s.y, 5, '#d8f6ff', 160, 0.3, 4); } if (n) onHero('sweep', r * 1.5, 0.35); }
function barrier() { const P = G.P, v = 6 + G.st.maxHp * 0.05; if (P.extraShield < v) { P.extraShield = v; onHero('guard', 36, 0.7, { x: 34, y: -34, gap: 1 }); } }
function mend(k) { const P = G.P, v = G.st.maxHp * k; if (P.hp >= G.st.maxHp) return; P.hp = Math.min(G.st.maxHp, P.hp + v); onHero('heart', 26, 0.7, { x: -30, y: -78, gap: 0.8 }); G.nums.push({ x: P.x, y: P.y - 50, text: '+' + Math.max(1, Math.round(v)), color: '#7fe08a', t: 0, loot: true }); }
function sprint() { onHero('boot', 32, 0.7, { x: -36, y: -8, gap: 1.5 }); G.buffs.gale = Math.max(G.buffs.gale, 2); recalc(); }
function hasten(sec) { onHero('haste', 40, 0.7, { y: -104, gap: 1 }); for (const id in G.skills) if (castable(id) && G.skills[id].cd > 0.1) G.skills[id].cd -= Math.min(sec, G.skills[id].cd * 0.3); }
function spinAround(d, n, dur, k) { treeState().orbits.push({ kind: d.art, id: d.t.skill, n, dur, r: 78, t: 0, dmg: d.U * k, hit: new Map() }); }
const weaken = e => { if (!e.dead) { if (!(e.vulnT > 0)) show('crack2', e.x, e.y - (e.h || e.r * 2) - 10, 28, 0.6, { gap: 0.12 }); e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, 0.15); e.vulnT = Math.max(e.vulnT || 0, 3); } };
function spread(d, e, k) {
  const near = G.enemies.filter(o => o !== e && !o.dead && !o.under && farOf(o, e.x, e.y) < 130).sort((a, b) => farOf(a, e.x, e.y) - farOf(b, e.x, e.y)).slice(0, 2);
  for (const o of near) { hitFree(o, d.U * k, d.t.skill); show('link', e.x, e.y - 16, farOf(o, e.x, e.y) + 20, 0.32, { x2: o.x, y2: o.y - 16, rot: Math.atan2(o.y - e.y, o.x - e.x) }); treeState().booms.push({ x: o.x, y: o.y, r: 24, t: 0, dur: 0.28, ramp: d.ramp, slot: -1 }); }
}
const hitFree = (e, v, id) => freely(() => hitEnemy(e, v, id));

// ---- 每次放出這一招 ----
const ON_CAST = {
  ring: d => circle(d, 6, 0.3),
  fan: (d, e, a) => { for (const k of [-0.35, 0, 0.35]) nShot(d, G.P.x, G.P.y, a + k, 0.34); },
  homing: d => { for (let i = 0; i < 2; i++) chaser(d, G.P.x, G.P.y, 0.42); },
  back: (d, e, a) => { for (const k of [-0.2, 0.2]) nShot(d, G.P.x, G.P.y, a + Math.PI + k, 0.45, { max: 2 }); },
  late: (d, e) => { if (e) { const { x, y } = e; later(0.6, () => nBoom(d, x, y, 80, 0.3)); } },
  quake: d => nBoom(d, G.P.x, G.P.y, 92, 0.25),
  zone: (d, e) => e && nZone(d, e.x, e.y),
  gather: (d, e) => pullAll(e ? e.x : G.P.x, e ? e.y : G.P.y, 170),
  shove: d => ready2(d, 'shove', 1) && shoveAll(95, 70),
  dash: d => ready2(d, 'dash', 2) && G.P.moving && treeDash(aimAt(null), 80),
  guard: d => ready2(d, 'guard', 3) && barrier(),
  sweep: d => clearShots(120),
  orbit: d => ready2(d, 'orbit', 3) && spinAround(d, 2, 2.6, 0.22),
  rain: d => strikes(d, 2, 0.2),
  third: (d, e) => e && every(d, 'third', 3) && nBoom(d, e.x, e.y, 112, 0.75, { shake: 3 }),
  eight: d => every(d, 'eight', 4) && circle(d, 8, 0.7, { max: 2, left: 320 }),
  lance: (d, e, a) => every(d, 'lance', 3) && nShot(d, G.P.x, G.P.y, a, 0.8, { max: 12, left: 620, w: 44, size: 60, speed: 620 }),
  twice: d => { const s = G.skills[d.t.skill]; if (every(d, 'twice', 4)) { s.cd = s.pcd = 0.12; s.castRdy = true; s.firedAt = undefined; } },
  gust: d => sprint(),
  storm: d => every(d, 'storm', 5) && strikes(d, 8, 0.5),
  giant: (d, e, a) => every(d, 'giant', 4) && nShot(d, G.P.x, G.P.y, a, 1.6, { max: 40, left: 950, w: 80, size: 104, speed: 560 }),
  nova: d => every(d, 'nova', 5) && nBoom(d, G.P.x, G.P.y, 220, 1.5, { stun: 1, shake: 6 }),
  swarm: d => { if (every(d, 'swarm', 4)) for (let i = 0; i < 8; i++) chaser(d, G.P.x, G.P.y, 0.42); },
};
function castNodes(d) {
  quietly(() => {
    const e = nearest(560), a = aimAt(e);
    for (const k in ON_CAST) if (d.set.has(k)) ON_CAST[k](d, e, a);
    for (const b of d.mix || []) if (ready2(d, 'mix' + b.t.id, 1)) chaser(b, G.P.x, G.P.y, 0.5);
  });
}
// ---- 打中、爆擊、打倒 ----
const icd = (e, key, sec) => { const m = e.tnAt || (e.tnAt = {}); if (G.t - (m[key] ?? -99) < sec) return false; m[key] = G.t; return true; };
const ON_HIT = {
  stun: (d, e) => icd(e, 'stun', 4) && stunEnemy(e, 0.6),
  slow: (d, e) => { e.slowK = Math.min(e.slowT > 0 && e.slowK ? e.slowK : 1, 0.7); e.slowT = Math.max(e.slowT || 0, 1.5); e.tnCuff = G.t + 1.5; },
  vuln: (d, e) => weaken(e),
  split: (d, e) => { if (ready2(d, 'split', 0.4)) for (const k of [-0.6, 0.6]) nShot(d, e.x, e.y, aimAt(e) + k, 0.25, { left: 170, hit: new Set([e]) }); },
  chain: (d, e) => ready2(d, 'chain', 0.4) && spread(d, e, 0.25),
  mark: (d, e) => { if (!e.tnMark) { e.tnMark = { d, n: 0 }; addParts(e.x, e.y - e.h, 4, '#ffd860', 80, 0.4, 4); } },   // 倒數寫在 countMark
  burn: (d, e) => { if (icd(e, 'burn' + d.t.id, 1)) { const T = treeState(); T.burns = T.burns.filter(b => b.e !== e || b.d !== d); if (T.burns.length < 90) T.burns.push({ e, d, t: 0, tick: 0.5 }); } },
  execute: (d, e) => { if (!e.dead && !e.rank && e.hp < e.maxHp * (e.elite ? 0.06 : 0.12)) { G.nums.push({ x: e.x, y: e.y - e.h, text: '處決', color: '#ff9a6a', t: 0, loot: true }); show('cleaver', e.x, e.y - e.h * 0.8, 58, 0.45, { gap: 0.1 }); e.hp = 0; killEnemy(e, true); } },
  knock: (d, e) => icd(e, 'knock', 1.5) && pushAway(e, G.P.x, G.P.y, 60),
};
const ON_CRIT = {
  critblast: (d, e) => ready2(d, 'critblast', 0.5) && nBoom(d, e.x, e.y, 66, 0.35),
  critshot: (d, e) => ready2(d, 'critshot', 0.5) && chaser(d, e.x, e.y, 0.45, { hit: new Set([e]) }),
};
const ON_KILL = {
  kblast: (d, e) => ready2(d, 'kblast', 0.15) && nBoom(d, e.x, e.y, 70, 0.3),
  kshot: (d, e) => ready2(d, 'kshot', 0.3) && chaser(d, e.x, e.y, 0.42),
  kzone: (d, e) => ready2(d, 'kzone', 0.6) && nZone(d, e.x, e.y),
  kheal: d => every(d, 'kheal', 10) && mend(0.02),
  kfast: d => { const s = G.skills[d.t.skill]; if (s && ready2(d, 'kfast', 0.4)) later(0.02, () => { if (s.cd > 0.1) s.cd -= Math.min(0.4, s.cd * 0.15); }); },
  kpull: (d, e) => ready2(d, 'kpull', 0.6) && pullAll(e.x, e.y, 110),
};
// ---- 普攻 ----
const ON_BASIC = {
  b_shot: (d, e) => ready2(d, 'b_shot', 1.5) && chaser(d, G.P.x, G.P.y, 0.5),
  b_vuln: (d, e) => weaken(e),
  b_chain: (d, e) => ready2(d, 'b_chain', 0.6) && spread(d, e, 0.3),
};
const ON_SWING = {
  b_blast: (d, e) => every(d, 'b_blast', 4) && nBoom(d, e.x, e.y, 78, 0.7),
  b_zone: (d, e) => every(d, 'b_zone', 5) && nZone(d, e.x, e.y),
  b_back: (d, e) => nShot(d, G.P.x, G.P.y, aimAt(e) + Math.PI, 0.35, { max: 2 }),
  b_gather: (d, e) => every(d, 'b_gather', 5) && pullAll(G.P.x, G.P.y, 190),
  b_ring: d => every(d, 'b_ring', 6) && circle(d, 6, 0.45),
  b_fast: d => every(d, 'b_fast', 4) && hasten(0.3),
  b_stun: (d, e) => every(d, 'b_stun', 5) && stunEnemy(e, 1),
  u_echo: d => every(d, 'u_echo', 8) && circle(d, 8, 1, { max: 4, left: 360, w: 40, size: 54 }),
};
const nodesFor = id => (G.nd || []).filter(d => d.t.skill === id && d.t.tier !== 1);
const hitBeforeNodes = hitEnemy;
hitEnemy = function (e, base, id, force, extra) {
  if (!nodesOn() || G.tnHit) return hitBeforeNodes(e, base, id, force, extra);
  const own = nodeOwner(id), mine = nodesFor(own), alive = !e.dead;
  for (const d of mine) base *= d.mult;
  const res = hitBeforeNodes(e, base, id, force, extra);
  if (res && alive) nodeHit(mine, e, id, res.crit);
  return res;
};
// 重騎士的反傷不走 hitEnemy，一樣算打中。
const rawBeforeNodes = knRaw;
knRaw = function (e, v, id, extra) {
  if (!nodesOn() || G.tnHit) return rawBeforeNodes(e, v, id, extra);
  const mine = nodesFor(nodeOwner(id)), alive = !e.dead, hp = e.hp;
  for (const d of mine) v *= d.mult;
  rawBeforeNodes(e, v, id, extra);
  if (alive && e.hp < hp) nodeHit(mine, e, id, false);
};
function countMark(e) {
  const m = e.tnMark;
  if (m && ++m.n >= 5) { e.tnMark = null; const { x, y } = e; later(0, () => nBoom(m.d, x, y, 82, 0.6)); }
}
function nodeHit(mine, e, id, crit) {
  countMark(e);
  quietly(() => {
    for (const d of mine) {
      if (!d.t.cast && !d.t.field && ready2(d, 'pulse', 2)) later(0, () => castNodes(d));
      for (const k in ON_HIT) if (d.set.has(k) && (!e.dead || k === 'chain')) ON_HIT[k](d, e);
      if (crit) for (const k in ON_CRIT) if (d.set.has(k)) ON_CRIT[k](d, e);
      if (e.dead) for (const k in ON_KILL) if (d.set.has(k)) ON_KILL[k](d, e);
    }
    if (id !== 'basic') return;
    for (const d of G.nd) if (d.t.tier === 1) {
      for (const k in ON_BASIC) if (d.set.has(k)) ON_BASIC[k](d, e);
      if (!ready2(d, 'swing', 0.3)) continue;   // 一刀掃到好幾隻只算一次
      for (const k in ON_SWING) if (d.set.has(k)) ON_SWING[k](d, e);
      if (d.mix && every(d, 'mix', 5)) for (const b of [d, ...d.mix]) chaser(b, G.P.x, G.P.y, 0.6);
    }
  });
}
// ---- 打倒任何敵人 ----
const ON_SLAY = {
  k_ring: [10, d => circle(d, 8, 0.55)], k_quake: [20, d => nBoom(d, G.P.x, G.P.y, 165, 1, { push: 60, shake: 3 })], k_guard: [12, d => barrier()],
  k_dash: [8, d => G.P.moving && treeDash(aimAt(null), 90)], k_heal: [15, d => mend(0.025)], k_rain: [12, d => strikes(d, 3, 0.4)], k_fast: [10, d => hasten(0.4)],
  k_magnet: [40, d => { onHero('magnet', 38, 0.8, { y: -106 }); for (const g of G.gems) g.pull = true; for (const g of G.golds) g.pull = true; }], k_zone: [5, (d, e) => nZone(d, e.x, e.y)],
  u_spree: [50, d => nBoom(d, G.P.x, G.P.y, 300, 2.4, { stun: 1.5, shake: 7 })],
};
const SOLO_NEED = [20, 30, 25];
const killBeforeNodes = killEnemy;
killEnemy = function (e, byPlayer) {
  const live = !e.dead;
  killBeforeNodes(e, byPlayer);
  if (!live || !e.dead || !byPlayer || !nodesOn()) return;
  for (const d of G.nd) {
    if (d.t.tier === 1) for (const k in ON_SLAY) if (d.set.has(k) && every(d, k, ON_SLAY[k][0])) { const { x, y } = e; later(0.03, () => ON_SLAY[k][1](d, { x, y })); }
    if (d.solo && every(d, 'solo', SOLO_NEED[d.t.tier])) later(0.05, () => d.t.tier === 0 ? circle(d, 12, 0.8, { max: 2 }) : d.t.tier === 1 ? strikes(d, 6, 0.5) : [0, 0.25, 0.5].forEach(t => later(t, () => { const o = nearest(420); if (o) nBoom(d, o.x, o.y, 110, 0.9); })));
  }
};
// ---- 受傷 ----
const ON_HURT = {
  h_push: [3, d => { shoveAll(130, 90); nBoom(d, G.P.x, G.P.y, 105, 0.35); }], h_ring: [3, d => circle(d, 8, 0.55)], h_run: [2, d => sprint()], h_zone: [3, d => nZone(d, G.P.x, G.P.y, { r: 80, dur: 3 })],
  h_safe: [8, d => { G.P.invuln = Math.max(G.P.invuln, 1); onHero('wings', 104, 1, { y: -40 }); }], h_stun: [5, d => { for (const e of G.enemies) if (!e.dead && farOf(e, G.P.x, G.P.y) < 130) stunEnemy(e, 1); onHero('watch', 40, 0.7, { y: -106 }); }],
};
const hurtBeforeNodes = hurtPlayer;
hurtPlayer = function (...a) {
  const P = G.P, had = P.hp + P.shield + P.extraShield, r = hurtBeforeNodes(...a);
  if (nodesOn() && !P.dead && P.hp + P.shield + P.extraShield < had) for (const d of G.nd) if (d.t.tier === 1) for (const k in ON_HURT) if (d.set.has(k) && ready2(d, k, ON_HURT[k][0])) later(0, () => ON_HURT[k][1](d));
  return r;
};
// ---- 時間、移動、站定 ----
const still = d => (G.P.stillT || 0) >= 0.8, moving = d => G.P.moving;
const crowdNear = () => G.enemies.filter(e => !e.dead && farOf(e, G.P.x, G.P.y) < 130 + e.r).length > 6;
const ON_TIME = {   // [間隔, 條件, 效果]
  m_zone: [0.5, moving, d => nZone(d, G.P.x, G.P.y, { r: 44, dur: 1.8 })], m_shot: [0.9, moving, d => nShot(d, G.P.x, G.P.y, aimAt(null) + Math.PI, 0.38, { max: 2 })],
  m_dash: [5, moving, d => treeDash(aimAt(null), 110)], m_sweep: [4, moving, d => clearShots(130)], m_hunt: [2, moving, d => chaser(d, G.P.x, G.P.y, 0.55)],
  i_guard: [3, still, d => barrier()], i_field: [0.5, still, d => { for (const e of G.enemies) if (farOf(e, G.P.x, G.P.y) < 180) ON_HIT.slow(d, e); }],
  i_shot: [1, still, d => nShot(d, G.P.x, G.P.y, aimAt(nearest(460)), 0.6, { left: 460, max: 2 })], i_quake: [3, still, d => nBoom(d, G.P.x, G.P.y, 120, 0.8)],
  t_rain: [6, null, d => strikes(d, 3, 0.5)], t_orbit: [8, null, d => spinAround(d, 3, 4, 0.3)], t_sweep: [7, null, d => clearShots(150)], t_quake: [7, null, d => nBoom(d, G.P.x, G.P.y, 135, 1.1)], t_gather: [7, null, d => pullAll(G.P.x, G.P.y, 220)],
  t_hunt: [4, null, d => { const e = G.enemies.filter(o => !o.dead && !o.under && farOf(o, G.P.x, G.P.y) < 480).sort((a, b) => b.maxHp - a.maxHp)[0]; if (e) nShot(d, G.P.x, G.P.y, aimAt(e), 1.4, { left: 560, w: 40, size: 56, max: 3 }); }],
  low: [3, () => G.P.hp < G.st.maxHp * 0.4, d => circle(d, 8, 0.7)], crowd: [4, crowdNear, d => { shoveAll(140, 90); nBoom(d, G.P.x, G.P.y, 130, 0.7); }],
  u_storm: [12, null, d => strikes(d, 10, 0.7)], u_time: [14, null, d => { for (const e of G.enemies) if (farOf(e, G.P.x, G.P.y) < 260) stunEnemy(e, 1.5); onHero('watch', 58, 0.9, { y: -116 }); }],
  u_army: [6, null, d => spinAround(d, 3, 6.05, 0.4)], u_blink: [6, moving, d => treeDash(aimAt(null), 230, { cut: d.U * 1.2 })],
};
function tickNodes(dt) {
  if (!nodesOn()) return;
  const T = treeState(), P = G.P;
  quietly(() => {
    for (const d of G.nd) if (d.t.tier === 1) for (const k in ON_TIME) if (d.set.has(k)) {
      const [sec, when, run] = ON_TIME[k];
      if ((!when || when(d)) && G.enemies.length && G.t > 1 && ready2(d, k, sec)) run(d);
    }
    for (const b of T.burns) { b.t += dt; b.tick -= dt; if (b.tick <= 0 && !b.e.dead) { b.tick = 0.5; hitFree(b.e, b.d.U * 0.08, b.d.t.skill); addParts(b.e.x, b.e.y - 14, 2, '#ff9a4a', 60, 0.3, 3); } }
  });
  T.burns = T.burns.filter(b => b.t < 3 && !b.e.dead);
  // 展開的領域：每秒傷害裡面的敵人，並觸發一次「每次放出」的節點。
  for (const d of G.nd) if (d.t.field && G.t < d.until && ready2(d, 'pulse', 1)) {
    const r = 200 * (1 + (G.skills[d.t.skill]?.b.area || 0)) * G.st.area;
    if (d.set.has('saint')) freely(() => { for (const e of [...G.enemies]) if (!e.dead && !e.under && farOf(e, P.x, P.y) <= r + e.r) hitEnemy(e, d.U * 0.8, d.t.skill); });
    castNodes(d);
  }
}
const castsBeforeNodes = updateCasts;
updateCasts = function (dt) {
  if (!nodesOn()) return castsBeforeNodes(dt);
  const S = G.skills, was = {};
  for (const id in S) was[id] = S[id].firedAt;
  castsBeforeNodes(dt);
  for (const d of G.nd) {
    const s = S[d.t.skill];
    if (!s || !(d.t.cast || d.t.field) || s.firedAt === was[d.t.skill] || (s.firedAt === undefined && !s.again)) continue;
    if (d.t.field) { d.until = G.t + 5 + (s.b.dur || 0); d.at.pulse = G.t - 0.7; } else castNodes(d);
  }
};

// ---- 給天賦頁的資料 ----
function talentCatalog() {
  const out = {}, jobs = 'swordsman bladesaint berserker knight paladin assassin monk ranger thief mage chrono necro warlock spellblade engineer'.split(' ');
  const art = (cls, id) => { const i = CLS_ORDER[cls].skills.indexOf(id), s = CLS_ORDER[cls].saint.indexOf(id); return s === 2 ? 'advance/' + SKILLS[id].icon : `fx:${jobs.indexOf(cls)}:${s >= 0 ? 14 + s : i % 4 === 3 ? 10 + (i >> 2) : 1 + (i >> 2) * 3 + i % 4}`; };
  for (const id in NODE_TREES) {
    const t = NODE_TREES[id];
    out[id] = { cls: t.cls, branch: t.branch, tier: t.tier, name: t.tier ? ADV_BRANCHES[id].name : BRANCHES[id].name, color: ADV_BRANCHES[t.branch + '2'].color, job: jobs.indexOf(t.cls), skill: t.tier === 1 ? '普攻' : SKILLS[t.skill].name, art: SCHOOLS[t.branch].art, floor: SCHOOLS[t.branch].floor,
      cast: t.cast, field: t.field, names: t.plan.names, left: t.plan.left, right: t.plan.right, sup: SKILLS[t.sup].name, ult: SKILLS[t.ult].name, desc: { main: SKILLS[t.skill]?.desc || '', saint: SKILLS[t.skill]?.desc || '', sup: SKILLS[t.sup].desc, ult: SKILLS[t.ult].desc },
      icons: { main: t.tier !== 1 ? art(t.cls, t.skill) : '', saint: t.tier === 2 ? art(t.cls, t.skill) : '', sup: art(t.cls, t.sup), ult: art(t.cls, t.ult) }, nodes: t.nodes };
  }
  return out;
}
