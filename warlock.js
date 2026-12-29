'use strict';
// 咒術師（2026-12-02）：第十一個職業。拿咒符的持續傷害型法師，三個流派：瘟疫流、怨靈流、毒沼流；二轉災厄術士、三轉萬咒巫祝。
// 這個檔要在 game.js、ranger.js 之後載入（用到 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性：被詛咒的敵人死亡時，詛咒傳染給旁邊的一個敵人。災厄術士：詛咒可以疊加（最多 3 層），傳染範圍加大。
// 萬咒巫祝：詛咒傷害再提高、吟唱速度與範圍 +10%、終極技觸發加快 10%。
// 詛咒：每層每秒 WL_CURSE 傷害，每 0.5 秒結算一次；有「詛咒」卡時傷害算在詛咒卡（吃它的增傷），沒有時算在施加它的那一招。

const WL_ALLCURSE = 0.12;   // 2026-12-26 原本是 1：單局輸出會爆到其他職業的 10 倍以上
Object.assign(BASE_CD, cdAdj({ curse: 1.5, wraithbolt: 1.8, mire: 6, allcurse: 8, ghostgate: 10, cursefield: 16 }));
// 2026-12-02 機器人第一輪：35/48（第 1 關 4/8、第 6 關 4/8），和劍士（35）同一個範圍，定案。
// 2026-12-04 帶後綴的全職業測試：咒術師第 2～6 關 80 局只過 21 關（平均 34），沒後綴時也墊底 → 普攻 11→12、詛咒 8→9、怨靈彈 18→20、泥沼 7→8、鬼門 8→9。
// 2026-12-24 各流派模擬：瘟疫流三轉輸出是中位數的十幾倍以上 → 詛咒 9→6，詛咒爆炸炸死的敵人不再接著爆炸。
Object.assign(BASE_DMG, { curse: 5, wraithbolt: 20, mire: 8, ghostgate: 9 });
// 2026-12-26 滿級實測仍遠高於其他職業 → 詛咒 6→5。
const WL_BASIC = 12, WL_RANGE = 330, WL_CURSE_RANGE = 380, WL_CURSE_T = 5, WL_CURSE = BASE_DMG.curse;
const WL_STACK = [1, 3, 3], WL_SPREAD_R = [140, 200, 220], WL_CURSE_JOB = [0, 0, 0.20], WL_AREA = [0, 0.05, 0.10], WL_CAST = [0, 0, 0.10];
const WL_BOLT_R = 50, WL_MIRE_R = 100, WL_MIRE_T = 5, WL_FIELD_TIME = 5, WL_FIELD_R = 200;

Object.assign(SKILLS, {
  // ---- 瘟疫流 ----
  curse: { name: '詛咒', school: '瘟疫流', role: '主攻', icon: 'icon_warlock_s00.webp', desc: `每 ${BASE_CD.curse} 秒詛咒最近的 2 個敵人（優先選還沒被詛咒的）：每秒 ${WL_CURSE} 傷害，持續 ${WL_CURSE_T} 秒`, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5, crit: 0.05 } },
  contagion: { name: '蔓延', school: '瘟疫流', role: '輔助', needs: 'curse', icon: 'icon_warlock_s01.webp', desc: '每次詛咒額外多選 1 個敵人', ups: { count: 1 } },
  hexM: { name: '瘟疫精通', school: '瘟疫流', role: '強化', needs: 'curse', icon: 'icon_warlock_s02.webp', desc: '被詛咒的敵人死亡時爆炸，半徑 60，傷害 12；被爆炸炸死的敵人不會再爆炸', ups: { dmg: 0.1 } },
  doom: { name: '災厄', school: '瘟疫流', role: '奧義', needs: 'curse', icon: 'icon_warlock_s03.webp', desc: '被詛咒的敵人同時易傷 20%', farLabel: '被詛咒敵人的易傷', ups: { far: 0.03 } },
  // ---- 怨靈流 ----
  wraithbolt: { name: '怨靈彈', school: '怨靈流', role: '主攻', icon: 'icon_warlock_s10.webp', desc: `放出自動追蹤敵人的慢速彈，命中時對半徑 ${WL_BOLT_R} 內的敵人造成 ${BASE_DMG.wraithbolt} 傷害，冷卻 ${BASE_CD.wraithbolt} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  grudge: { name: '怨念', school: '怨靈流', role: '輔助', needs: 'wraithbolt', icon: 'icon_warlock_s11.webp', desc: '怨靈彈命中後分裂出 2 個小怨靈，追向其他敵人，各造成 30% 傷害', farLabel: '小怨靈的傷害比例', ups: { far: 0.05 } },
  wraithM: { name: '怨靈精通', school: '怨靈流', role: '強化', needs: 'wraithbolt', icon: 'icon_warlock_s12.webp', desc: '怨靈彈命中後不消失，繼續追蹤下一個敵人，最多多命中 1 次', ups: { dmg: 0.1 } },
  hundredghost: { name: '百鬼', school: '怨靈流', role: '奧義', needs: 'wraithbolt', icon: 'icon_warlock_s13.webp', desc: '每 10 秒一次放出 6 個怨靈彈', ups: { count: 1 } },
  // ---- 毒沼流 ----
  mire: { name: '毒沼', school: '毒沼流', role: '主攻', icon: 'icon_warlock_s20.webp', desc: `每 ${BASE_CD.mire} 秒在一群敵人的位置放置持續 ${WL_MIRE_T} 秒的毒沼，半徑 ${WL_MIRE_R}，區域內每 0.5 秒 ${BASE_DMG.mire} 傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, dur: 0.5 } },
  fester: { name: '潰爛', school: '毒沼流', role: '輔助', needs: 'mire', icon: 'icon_warlock_s21.webp', desc: '毒沼內的敵人易傷：受到的傷害 +15%', farLabel: '毒沼內敵人的易傷', ups: { far: 0.03 } },
  mireM: { name: '毒沼精通', school: '毒沼流', role: '強化', needs: 'mire', icon: 'icon_warlock_s22.webp', desc: '毒沼半徑 +25%，並緩速 20%', ups: { area: 0.05 } },
  rotmire: { name: '腐沼', school: '毒沼流', role: '奧義', needs: 'mire', icon: 'icon_warlock_s23.webp', desc: '毒沼的持續時間加倍，最多可同時存在 3 個', ups: { dmg: 0.1 } },
  // ---- 萬咒巫祝（三轉）專屬 ----
  allcurse: { noCap: true, name: '萬咒', school: '天疫流', role: '主攻', job3: true, icon: 'icon_warlock_t3a.webp', desc: `每 ${BASE_CD.allcurse} 秒，畫面上所有被詛咒的敵人立刻受到「剩餘詛咒傷害總和」的 ${WL_ALLCURSE * 100}%（詛咒不會因此消失）`, ups: { dmg: 0.2, cdr: 0.05 } },
  ghostgate: { name: '鬼門', school: '天怨流', role: '主攻', job3: true, icon: 'icon_warlock_t3b.webp', desc: `每 ${BASE_CD.ghostgate} 秒在身邊開一道鬼門 4 秒，持續湧出追蹤敵人的小怨靈（每個 ${BASE_DMG.ghostgate} 傷害）`, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 } },
  cursefield: { name: '咒域', school: '天穢流', role: '輔助', job3: true, icon: 'icon_warlock_t3c.webp', desc: `每 ${BASE_CD.cursefield} 秒展開跟著自己的領域 ${WL_FIELD_TIME} 秒（半徑 ${WL_FIELD_R}）：裡面的敵人緩速 30%，並每秒被施加一層詛咒`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.curseheart = { name: '咒心', tag: '萬咒巫祝被動', job3: true, cls: 'warlock', icon: 'icon_passive_warlock.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.warlock = { skills: ['curse', 'contagion', 'hexM', 'doom', 'wraithbolt', 'grudge', 'wraithM', 'hundredghost', 'mire', 'fester', 'mireM', 'rotmire'], support: ['contagion', 'grudge', 'fester', 'aegis', 'breath', 'daunt', 'stride', 'cursefield'], saint: ['allcurse', 'ghostgate', 'cursefield'] };

function wlIs() { return heroClass() === 'warlock'; }
function wlSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => wlIs() ? mine : prev(), enumerable: true, configurable: true });
}
wlSwap(SKILLS.basic, 'icon', 'icon_warlock_basic.webp');
wlSwap(SKILLS.basic, 'desc', `朝最近的敵人擲出一張咒符，一次只打 1 個目標，射程 ${WL_RANGE}，傷害 ${WL_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) wlSwap(SKILLS[id], 'school', '咒術師');
wlSwap(SKILLS.aegis, 'name', '咒縛結界'); wlSwap(SKILLS.aegis, 'icon', 'icon_sup_warlock.webp');
wlSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身邊張開一層 ${AEGIS_BASE} 點的咒縛結界（臨時護盾，先扣這一層，不會疊加）`);
wlSwap(PASSIVES.edge, 'name', '咒術修練');

Object.assign(ULTS, {
  curse: { name: '深咒', desc: `詛咒的持續時間從 ${WL_CURSE_T} 秒延長到 ${WL_CURSE_T + 3} 秒`, icon: 'ult_warlock_1.webp' },
  contagion: { name: '疫散', desc: '多選的敵人從 1 個變成 3 個', icon: 'ult_warlock_2.webp' },
  hexM: { name: '疫爆', desc: '詛咒爆炸波及的敵人也被詛咒', icon: 'ult_warlock_3.webp' },
  wraithbolt: { name: '厲鬼', desc: '每第 4 發怨靈彈變成大怨靈，半徑與傷害都是 2 倍', icon: 'ult_warlock_4.webp' },
  grudge: { name: '糾纏', desc: '小怨靈命中的敵人緩速 30% 持續 2 秒', icon: 'ult_warlock_5.webp' },
  wraithM: { name: '不散', desc: '怨靈彈可以多命中 3 次', icon: 'ult_warlock_6.webp' },
  mire: { name: '沼澤蔓生', desc: '毒沼在持續期間慢慢擴大，最多到 1.5 倍半徑', icon: 'ult_warlock_7.webp' },
  fester: { name: '蝕甲', desc: '毒沼裡的敵人易傷從 +15% 提高到 +25%', icon: 'ult_warlock_8.webp' },
  mireM: { name: '泥淖', desc: '毒沼的緩速從 20% 提高到 40%', icon: 'ult_warlock_9.webp' },
});
wlSwap(ULTS.basic, 'name', '咒印'); wlSwap(ULTS.basic, 'desc', '每第 3 發普攻讓打中的敵人被詛咒'); wlSwap(ULTS.basic, 'icon', 'ult_warlock_0.webp');
wlSwap(ULT_EVERY, 'basic', 3);

// ---------- 小工具 ----------
function wlExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.warlock.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'allcurse') v += 0.10 * tl('hex3', 'sig');
  if (id === 'ghostgate') v += 0.10 * tl('wraith3', 'sig');
  return v;
}
function wlVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function wlSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
function wlNear(x, y, r) { return G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - x, o.y - y) <= r + o.r); }
function wlCursed(e) { return e.wlC && e.wlC.t > 0; }
function wlCurseDur() { const s = G.skills.curse; return WL_CURSE_T + (s ? s.b.dur : 0) + (hasUlt('curse') ? 3 * ultA('curse') : 0); }
// 每層每 0.5 秒的基礎傷害（萬咒巫祝 +20%）
function wlTickBase() { return WL_CURSE * 0.5 * (1 + WL_CURSE_JOB[Math.min(2, G.P.job)]); }
// 施加一層詛咒；src 是施加它的招式（沒有詛咒卡時傷害算在它身上）
function wlCurse(e, src, n) {
  if (!e || e.dead || e.under) return;
  const max = WL_STACK[Math.min(2, G.P.job)], dur = wlCurseDur(), id = G.skills.curse ? 'curse' : src;
  const c = e.wlC;
  if (c && c.t > 0) { c.n = Math.min(max, c.n + (n || 1)); c.t = Math.max(c.t, dur); if (id === 'curse') c.id = id; }
  else e.wlC = { n: Math.min(max, n || 1), t: dur, tick: 0.5, id };
  addParts(e.x, e.y - e.h * 0.6, 4, '#b070e0', 90, 0.35, 3);
}
// 詛咒爆炸（瘟疫精通）
function wlHexBoom(x, y) {
  const S = G.skills, r = 60 * G.st.area * (1 + 0.06 * tl('hex', 'expand'));
  G.wlInBoom = true;
  for (const o of wlNear(x, y, r)) { hitEnemy(o, 12 * (1 + S.hexM.b.dmg) * (1 + talentEff('hexM')), 'curse', false, wlExtra('curse')); if (hasUlt('hexM') && !o.dead) wlCurse(o, 'curse'); }
  G.wlInBoom = false;
  addRing(x, y - 8, r * 0.2, r, 0.3, '#a060d8', 7); addParts(x, y - 10, 10, '#c890f0', 220, 0.4, 4);
  SFX.play('hexburst');
}
// 怨靈：kind 'bolt'（怨靈彈）、'big'（厲鬼）、'mini'（小怨靈）
function wlBolt(x, y, ang, kind, target) {
  const S = G.skills, s = S.wraithbolt;
  const hits = kind === 'mini' ? 1 : 1 + (S.wraithM ? 1 : 0) + (hasUlt('wraithM') ? 3 : 0);
  G.wlbolts.push({ x, y, ang, kind, target, hits, t: 0, life: kind === 'mini' ? 2.5 : 4, hit: new Set(), v: kind === 'mini' ? 380 : 260 });
}
function wlBoltHit(b, e) {
  const S = G.skills, st = G.st;
  if (b.kind === 'mini') {
    const base = b.base;
    hitEnemy(e, base, b.id, false, wlExtra(b.id));
    if (b.id === 'wraithbolt' && hasUlt('grudge') && !e.dead) wlSlow(e, 0.7, 2 * ultA('grudge'));
    return;
  }
  const s = S.wraithbolt, big = b.kind === 'big';
  const r = WL_BOLT_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('wraith', 'expand')) * (big ? 2 : 1);
  const hit = wlNear(e.x, e.y, r);
  for (const o of hit) { hitEnemy(o, BASE_DMG.wraithbolt * (big ? 2 : 1) * (b.hit.size > 1 ? 1 + talentEff('wraithM') : 1), 'wraithbolt', false, wlExtra('wraithbolt')); if (!o.dead) wlVuln(o, 0.03 * tl('wraith', 'specB2')); }
  if (s.cd > 0 && tl('wraith', 'haste')) s.cd = Math.max(0, s.cd - cooldown('wraithbolt') * 0.01 * tl('wraith', 'haste') * Math.min(10, hit.length));
  if (S.grudge) {
    const k = (0.30 + S.grudge.b.far) * (1 + talentEff('grudge'));
    for (let i = 0; i < 2; i++) { const a = b.ang + (i ? 1 : -1) * 1.2; G.wlbolts.push({ x: e.x, y: e.y - 10, ang: a, kind: 'mini', target: null, hits: 1, t: 0, life: 2, hit: new Set([e]), v: 380, base: BASE_DMG.wraithbolt * k, id: 'wraithbolt' }); }
  }
  addRing(e.x, e.y - 10, 6, r, 0.3, '#8ae0e8', 6); addParts(e.x, e.y - 14, 8, '#c8f4f8', 200, 0.35, 4);
  SFX.play('wraith');
}
function wlMireR(s) { const S = G.skills; return WL_MIRE_R * G.st.area * (1 + s.b.area) * (S.mireM ? 1 + (0.25 + S.mireM.b.area) * (1 + talentEff('mireM')) : 1) * (1 + 0.06 * tl('bog', 'expand')) * (1 + 0.05 * tl('bog2', 'sig')); }
function wlPlaceMire(x, y) {
  const S = G.skills, s = S.mire, cap = S.rotmire ? 3 : 2;
  const dur = (WL_MIRE_T + s.b.dur) * (S.rotmire ? 2 : 1);
  G.wlmires.push({ x, y, r0: wlMireR(s), r: wlMireR(s), t: 0, dur, tick: 0.5 });
  while (G.wlmires.length > cap) G.wlmires.shift();
  SFX.play('mire');
}

CLS_HOOK.warlock = {
  start() {
    G.wlshots = []; G.wlbolts = []; G.wlmires = []; G.wlgates = []; G.wlpops = []; G.wlbooms = []; G.wlField = null;
    G.wlBoltN = 0; G.wlKills = 0; G.wlHundredT = 10; G.wlFieldTick = 0;
    for (const [br, id] of [['hex', 'curse'], ['wraith', 'wraithbolt'], ['bog', 'mire']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  // 數值：和法師一樣，傷害吃魔法傷害、冷卻吃吟唱速度；拿掉劍士的固定傷害加成。
  stats(st) {
    const P = G.P, a = P.attrs, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, gs = k => G.gear.stats[k] || 0;
    const dmg = 0.02 * (tl('hex', 'specA') + tl('wraith', 'specB')) + advSum('hex', 'stat', ADV_STAT.hex[1], ADV_STAT.hex[2]) + 0.015 * tl('hex3', 'extra') * ownedIn('主動') - flat;
    st.magic += dmg + itemValue('sword');
    st.phys = st.magic;
    st.atkSpeed = Math.min(2, st.atkSpeed - a.agility * 0.01 - gs('atkSpeed') + a.intelligence * 0.01 + gs('cast') + WL_CAST[Math.min(2, j)] + 0.02 * (tl('hex', 'specB') + tl('wraith', 'specA') + tl('wraith2', 'sig')));
    st.crit = Math.min(0.6, st.crit + advSum('wraith', 'stat', ADV_STAT.wraith[1], ADV_STAT.wraith[2]) + 0.03 * passive('curseheart') + (P.focus ? 0.08 * tl('hex', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('hex2', 'sig') + 0.08 * tl('wraith3', 'extra') + 0.10 * passive('curseheart'));
    st.maxHp = (st.maxHp + 10 * tl('bog', 'specB')) * (1 + advSum('bog', 'stat', ADV_STAT.bog[1], ADV_STAT.bog[2]));
    st.mdef += 2 * tl('bog', 'specA');
    st.def += Math.round(a.spirit * 0.5);
    st.area *= 1 + WL_AREA[Math.min(2, j)];
    const sp = CLASS_DEF.warlock.speed;
    st.speed = st.speed * sp / 200 + sp * (P.moving ? 0.03 * tl('bog', 'affinity') : 0);
  },
  hitMult(e) {
    const S = G.skills; let m = 0;
    if (S.doom && wlCursed(e)) m += (0.20 + S.doom.b.far) * (1 + talentEff('doom'));
    return m;
  },
  kill(e) {
    const P = G.P, S = G.skills;
    const lv = tl('wraith', 'affinity');
    if (lv && ++G.wlKills >= 20) { G.wlKills = 0; const v = G.st.maxHp * 0.02 * lv; P.hp = Math.min(G.st.maxHp, P.hp + v); G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
    if (!wlCursed(e)) return;
    // 職業特性：傳染給旁邊的一個敵人（災厄術士以後連同層數一起傳）
    const r = WL_SPREAD_R[Math.min(2, P.job)] * G.st.area;
    let best = null, bd = r;
    for (const o of G.enemies) { if (o === e || o.dead || o.under) continue; const d = Math.hypot(o.x - e.x, o.y - e.y) + (wlCursed(o) ? 60 : 0); if (d < bd) { bd = d; best = o; } }
    if (best) { wlCurse(best, e.wlC.id, P.job >= 1 ? e.wlC.n : 1); if (G.wlpops.length < 40) G.wlpops.push({ spread: true, x1: e.x, y1: e.y, x2: best.x, y2: best.y, t: 0 }); }
    e.wlC = null;
    if (S.hexM && !G.wlInBoom) G.wlbooms.push({ x: e.x, y: e.y, t: -0.1 });   // 排進佇列，下一格才炸；被爆炸炸死的不再爆
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：咒符。終極技「咒印」：每第 3 發讓打中的敵人被詛咒。
    s = S.basic;
    if (s.cd <= 0) {
      const range = WL_RANGE * (1 + s.b.area);
      if ((e = nearest(range))) {
        const mark = s.ult && ultTick('basic');
        const list = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) - o.r <= range).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, basicTargets());
        for (const o of list) { const ang = Math.atan2(o.y - P.y, o.x - P.x); G.wlshots.push({ x: P.x + Math.cos(ang) * 14, y: P.y + Math.sin(ang) * 14, ang, left: range, hit: new Set(), mark, spin: rand(0, 6) }); }
        SFX.play('talisman'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 詛咒：最近的 2 個（蔓延 +1、疫散 +3），先挑還沒被詛咒、層數少的
    if ((s = S.curse) && s.cd <= 0) {
      const range = WL_CURSE_RANGE * (1 + 0.06 * tl('hex', 'expand'));
      const cand = wlNear(P.x, P.y, range);
      if (cand.length) {
        const n = hitShown('curse');
        cand.sort((a, b) => ((a.wlC && a.wlC.t > 0 ? a.wlC.n : 0) - (b.wlC && b.wlC.t > 0 ? b.wlC.n : 0)) * 1000 + Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
        const pick = cand.slice(0, n);
        for (const o of pick) { wlCurse(o, 'curse'); wlVuln(o, 0.03 * tl('hex', 'specB2')); G.wlpops.push({ x1: P.x, y1: P.y - 30, x2: o.x, y2: o.y, t: 0 }); }
        SFX.play('curse'); P.atkT = 0;
        s.cd = cooldown('curse') * (1 - 0.01 * tl('hex', 'haste') * Math.min(10, pick.length));
        if (!s.echoed && Math.random() < 0.08 * tl('hex', 'specA2')) { s.cd = 0.15; s.echoed = true; } else s.echoed = false;
      }
    }
    // 怨靈彈；厲鬼每第 4 發變大
    if ((s = S.wraithbolt) && s.cd <= 0 && (e = nearest(460))) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x);
      const big = hasUlt('wraithbolt') && ++G.wlBoltN >= 4 / ultHaste('wraithbolt') - 1e-6;
      if (big) G.wlBoltN -= 4 / ultHaste('wraithbolt');   // 留下零頭，加快一點點也算數
      wlBolt(P.x, P.y - 24, ang, big ? 'big' : 'bolt', e);
      if (Math.random() < 0.08 * tl('wraith', 'specA2')) wlBolt(P.x, P.y - 24, ang + 0.5, 'bolt', null);
      SFX.play('wraith'); s.cd = cooldown('wraithbolt'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
    // 百鬼：每 10 秒一次 6 發
    if (S.hundredghost && S.wraithbolt) {
      G.wlHundredT -= dt;
      if (G.wlHundredT <= 0 && nearest(460)) {
        G.wlHundredT = 10;
        const n = 6 + S.hundredghost.b.count;
        for (let i = 0; i < n; i++) wlBolt(P.x, P.y - 24, i / n * Math.PI * 2, 'bolt', null);
        SFX.play('ghostgate');
      }
    }
    // 毒沼
    if ((s = S.mire) && s.cd <= 0 && (e = rgDensest(420, 100))) {
      wlPlaceMire(e.x, e.y);
      if (Math.random() < 0.08 * tl('bog', 'specA2')) wlPlaceMire(e.x + rand(-80, 80), e.y + rand(-60, 60));
      s.cd = cooldown('mire'); P.atkT = 0;
    }
    // ---- 萬咒巫祝專屬 ----
    if ((s = S.allcurse) && s.cd <= 0) {
      const list = G.enemies.filter(o => !o.dead && !o.under && wlCursed(o) && Math.hypot(o.x - P.x, o.y - P.y) < 700);
      if (list.length) {
        for (const o of list) { const c = o.wlC; if (!c || o.dead) continue;   // 前一隻的引爆（或雷鳴後綴的跳電）可能已經把這隻打死、詛咒也清掉了
          const rest = WL_ALLCURSE * wlTickBase() * 2 * c.n * c.t * (1 + (S.curse ? S.curse.b.dmg : 0)); hitEnemy(o, rest, 'allcurse', false, wlExtra('allcurse')); G.wlpops.push({ x1: o.x, y1: o.y - 60, x2: o.x, y2: o.y, t: 0, burst: true }); addParts(o.x, o.y - 14, 6, '#c070f0', 200, 0.4, 4); }
        SFX.play('hexburst'); shake(2); s.cd = cooldown('allcurse');
      }
    }
    if ((s = S.ghostgate) && s.cd <= 0 && nearest(420)) {
      G.wlgates.push({ x: P.x + (P.facing || 1) * 50, y: P.y - 10, t: 0, dur: 4 + s.b.dur, tick: 0 });
      SFX.play('ghostgate'); s.cd = cooldown('ghostgate');
    }
    if ((s = S.cursefield) && s.cd <= 0 && nearest(WL_FIELD_R)) {
      G.wlField = { t: 0, dur: WL_FIELD_TIME + s.b.dur + 0.6 * tl('bog3', 'sig'), r: WL_FIELD_R * st.area * (1 + s.b.area) };
      G.wlFieldTick = 0; SFX.play('curse'); s.cd = cooldown('cursefield'); addRing(P.x, P.y, 20, G.wlField.r, 0.5, '#a060d8', 6, true);
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('holy'); addRing(P.x, P.y, 14, 64, 0.45, '#c890f0', 7, true); addParts(P.x, P.y - 20, 10, '#ecd8fa', 180, 0.5, 4); }
    }
    if ((s = S.breath)) {
      if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
        const v = st.maxHp * (BREATH_BASE + s.b.heal); P.hp = Math.min(st.maxHp, P.hp + v); s.cd = cooldown('breath'); SFX.play('heal');
        G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); addRing(P.x, P.y, 10, 50, 0.5, '#8fe08a', 6, true); addParts(P.x, P.y - 10, 12, '#b8f2a8', 140, 0.7, 4);
      }
    }
    if ((s = S.daunt)) {
      if (s.cd <= 0) {
        const r = 160 * st.area * (1 + s.b.area); let any = false;
        for (const o of G.enemies) { if (o.dead || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue; stunEnemy(o, DAUNT_STUN); o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, DAUNT_VULN + s.b.vuln); o.vulnT = 4; any = true; }
        if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#a060d8', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(220,180,250,.8)', 4); shake(3); }
      }
    }
    if ((s = S.stride)) {
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#e0c8f4', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    // 詛咒結算
    const base = wlTickBase() * (S.contagion ? 1 + talentEff('contagion') / 3 : 1);   // 蔓延多選的那一個，占 3 個裡的 1 個
    for (const o of G.enemies) {
      const c = o.wlC;
      if (!c || o.dead) continue;
      if (c.t <= 0) { o.wlC = null; continue; }
      c.t -= dt; c.tick -= dt;
      if (c.tick <= 0) {
        c.tick += 0.5;
        const left = c.t; if (left <= 0) c.t = 0.001;   // 最後一跳打死的也算「被詛咒時死亡」
        if (G.skills[c.id]) { G.hitFree = true; hitEnemy(o, base * c.n, c.id, false, wlExtra(c.id)); G.hitFree = false; }
        if (c.t === 0.001) c.t = left;
      }   // 詛咒的持續傷害不佔命中名額
    }
    // 詛咒爆炸佇列
    for (const b of G.wlbooms) { b.t += dt; if (!b.done && b.t >= 0) { b.done = true; if (S.hexM) wlHexBoom(b.x, b.y); } }
    G.wlbooms = G.wlbooms.filter(b => !b.done);
    // 咒符
    for (const a of G.wlshots) {
      const step = 620 * dt;
      a.x += Math.cos(a.ang) * step; a.y += Math.sin(a.ang) * step; a.left -= step; a.spin += dt * 10;
      for (const e of G.enemies) {
        if (e.dead || e.under || a.hit.has(e) || Math.hypot(e.x - a.x, e.y - a.y) > 10 + e.r) continue;
        a.hit.add(e); hitEnemy(e, WL_BASIC, 'basic');
        if (a.mark && !e.dead) wlCurse(e, 'basic');
        a.left = 0; break;
      }
    }
    G.wlshots = G.wlshots.filter(a => a.left > 0);
    // 怨靈：追蹤
    for (const b of G.wlbolts) {
      b.t += dt;
      if (!b.target || b.target.dead || b.target.under || b.hit.has(b.target)) {
        b.target = null; let bd = 520;
        for (const o of G.enemies) { if (o.dead || o.under || b.hit.has(o)) continue; const d = Math.hypot(o.x - b.x, o.y - b.y); if (d < bd) { bd = d; b.target = o; } }
      }
      if (b.target) {
        const want = Math.atan2(b.target.y - 14 - b.y, b.target.x - b.x);
        let da = want - b.ang; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
        const turn = (b.kind === 'mini' ? 9 : 5) * dt; b.ang += Math.max(-turn, Math.min(turn, da));
      }
      b.x += Math.cos(b.ang) * b.v * dt; b.y += Math.sin(b.ang) * b.v * dt;
      for (const o of G.enemies) {
        if (o.dead || o.under || b.hit.has(o) || Math.hypot(o.x - b.x, o.y - 14 - b.y) > (b.kind === 'big' ? 20 : 12) + o.r) continue;
        b.hit.add(o); b.target = null;
        wlBoltHit(b, o);
        if (--b.hits <= 0) { b.done = true; break; }
      }
      if (b.t >= b.life) b.done = true;
    }
    G.wlbolts = G.wlbolts.filter(b => !b.done);
    // 毒沼
    const sm = S.mire;
    for (const m of G.wlmires) {
      m.t += dt; m.tick -= dt;
      if (hasUlt('mire')) m.r = m.r0 * (1 + 0.5 * ultA('mire') * Math.min(1, m.t / m.dur));
      const inside = wlNear(m.x, m.y, m.r);
      if (S.mireM) for (const o of inside) wlSlow(o, hasUlt('mireM') ? 0.6 : 0.8, 0.3);
      if (S.fester) for (const o of inside) wlVuln(o, ((hasUlt('fester') ? 0.25 : 0.15) + S.fester.b.far) * (1 + talentEff('fester')), 0.4);
      if (m.tick <= 0 && sm) {
        m.tick += 0.5;
        const k = S.rotmire ? 1 + S.rotmire.b.dmg : 1;
        for (const o of inside) { hitEnemy(o, BASE_DMG.mire * k, 'mire', false, wlExtra('mire')); if (!o.dead) wlVuln(o, 0.03 * tl('bog', 'specB2')); }
        if (inside.length && sm.cd > 0) sm.cd = Math.max(0, sm.cd - 0.02 * tl('bog', 'haste') * Math.min(10, inside.length));
      }
    }
    G.wlmires = G.wlmires.filter(m => m.t < m.dur);
    // 鬼門：持續湧出小怨靈
    const sg = S.ghostgate;
    for (const g of G.wlgates) {
      g.t += dt; g.tick -= dt;
      if (g.tick <= 0 && sg) {
        g.tick += 0.3;
        G.wlbolts.push({ x: g.x, y: g.y - 30, ang: rand(0, Math.PI * 2), kind: 'mini', target: null, hits: 1 + hitMore('ghostgate'), t: 0, life: 2.5, hit: new Set(), v: 380, base: BASE_DMG.ghostgate, id: 'ghostgate' });
      }
    }
    G.wlgates = G.wlgates.filter(g => g.t < g.dur);
    // 咒域
    const f = G.wlField;
    if (f) {
      f.t += dt; G.wlFieldTick -= dt;
      const inside = wlNear(P.x, P.y, f.r);
      for (const o of inside) wlSlow(o, 0.7, 0.3);
      if (G.wlFieldTick <= 0) { G.wlFieldTick += 1; for (const o of inside) wlCurse(o, 'cursefield'); }
      if (f.t >= f.dur) G.wlField = null;
    }
    for (const p of G.wlpops) p.t += dt;
    G.wlpops = G.wlpops.filter(p => p.t < 0.3);
  },
  draw() {
    const P = G.P, now = G.t;
    const fi = img('fx_warlock_0.webp'), gi = img('fx_warlock_1.webp'), mi = img('fx_warlock_2.webp');
    // 毒沼
    for (const m of G.wlmires) {
      const k = Math.min(1, m.t / 0.3) * Math.min(1, (m.dur - m.t) / 0.5);
      ctx.save(); ctx.translate(m.x, m.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.6 * k;
      if (ctx.skillFrame) ctx.skillFrame(mi.file, G.skills.rotmire ? 12 : 7, 0, 0, m.r * 2.45);
      else if (ready(mi)) { ctx.rotate(now * 0.15 + m.x); ctx.drawImage(mi, -m.r, -m.r, m.r * 2, m.r * 2); }
      else { ctx.fillStyle = 'rgba(70,110,50,.35)'; ctx.strokeStyle = 'rgba(40,70,30,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, m.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 咒域
    const f = G.wlField;
    if (f) {
      const k = Math.min(1, f.t / 0.3) * Math.min(1, (f.dur - f.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ctx.skillFrame) ctx.skillFrame(fi.file, 16, 0, 0, f.r * 2.45);
      else if (ready(fi)) { ctx.rotate(-now * 0.3); ctx.drawImage(fi, -f.r, -f.r, f.r * 2, f.r * 2); }
      else { ctx.strokeStyle = 'rgba(160,96,216,.9)'; ctx.fillStyle = 'rgba(160,96,216,.15)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 鬼門：一道直立的紫黑色門縫
    for (const g of G.wlgates) {
      const k = Math.min(1, g.t / 0.25) * Math.min(1, (g.dur - g.t) / 0.3), h = 90 * k, w = 34 * k;
      if (ctx.skillFrame) { ctx.skillFrame(gi.file, 15, g.x, g.y - 40, 154 * k); continue; }
      ctx.save(); ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#2a1238'; ctx.strokeStyle = '#a060d8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(g.x, g.y - 40, w, h / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(200,150,240,.5)'; ctx.beginPath(); ctx.ellipse(g.x, g.y - 40, w * 0.4, h * 0.35, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 被詛咒的敵人：頭上的紫色咒紋（層數越多越大）
    for (const o of G.enemies) {
      if (o.dead || !wlCursed(o)) continue;
      const n = o.wlC.n, y = o.y - o.h - 8 + Math.sin(now * 4 + o.x) * 2;
      if (ctx.curseMark) { ctx.curseMark(o.x, y, n, o.rank || o.elite); continue; }
      ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = '#2a1238'; ctx.fillStyle = '#b070e0'; ctx.lineWidth = 2;
      for (let i = 0; i < n; i++) { const x = o.x + (i - (n - 1) / 2) * 10; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 4, y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 詛咒飛過去的線、傳染的線
    for (const p of G.wlpops) {
      const k = p.t / 0.3;
      if (ctx.accent && G.wlpops.length > 18 && !ctx.accent(p.x2, p.y2)) continue;
      if (ctx.skillFrame) ctx.skillFrame(fi.file, p.burst ? 14 : p.spread ? 2 : G.skills.doom ? 10 : 1, p.x2, p.y2 - 21, 74, Math.min(11, Math.floor(k * 12)));
      ctx.save(); ctx.globalAlpha = 0.7 * (1 - k); ctx.strokeStyle = '#b070e0'; ctx.lineWidth = p.burst ? 6 : 3; ctx.setLineDash(p.burst ? [] : [6, 5]);
      ctx.beginPath(); ctx.moveTo(p.x1, p.y1 - 20); ctx.lineTo(p.x2, p.y2 - 20); ctx.stroke(); ctx.restore();
    }
    // 怨靈
    for (const b of G.wlbolts) {
      const sz = b.kind === 'big' ? 76 : b.kind === 'mini' ? 30 : 46;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang); ctx.globalAlpha = Math.min(1, (b.life - b.t) / 0.3);
      if (ctx.skillFrame) ctx.skillFrame(gi.file, b.kind === 'mini' && b.id === 'wraithbolt' ? 5 : 4, 0, 0, sz * 1.32);
      else if (ready(gi)) ctx.drawImage(gi, -sz / 2, -sz / 2, sz, sz);
      else { ctx.fillStyle = '#bff0f4'; ctx.strokeStyle = '#1e3a40'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, sz * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 咒符
    for (const a of G.wlshots) {
      ctx.save(); ctx.translate(a.x, a.y - 18); ctx.rotate(a.ang + Math.sin(a.spin) * 0.3);
      if (ctx.skillFrame) { ctx.skillFrame(fi.file, jobTier() ? 13 : 0, 0, 0, 43); ctx.restore(); continue; }
      ctx.fillStyle = a.mark ? '#f0d8ff' : '#f4ead0'; ctx.strokeStyle = '#2a1238'; ctx.lineWidth = 2;
      ctx.fillRect(-9, -5, 18, 10); ctx.strokeRect(-9, -5, 18, 10);
      ctx.strokeStyle = '#a040c0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.moveTo(0, -3); ctx.lineTo(0, 3); ctx.stroke();
      ctx.restore();
    }
  },
};
['fx_warlock_0.webp', 'fx_warlock_1.webp', 'fx_warlock_2.webp', 'icon_warlock_basic.webp'].forEach(img);
for (const id of CLS_ORDER.warlock.skills.concat(CLS_ORDER.warlock.saint)) img(SKILLS[id].icon);
