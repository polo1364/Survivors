'use strict';
// 劍聖（2026-12-02）：第五個職業。拿太刀的高速近戰，三個流派：連斬流、居合流、劍舞流；二轉劍皇、三轉無想刀客。
// 這個檔要在 game.js、ranger.js 之後載入（用到 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性：連續命中疊加攻擊速度（每層 +1.5%），2 秒沒命中就歸零；層數上限 10／15／20。
// 劍皇：疊滿時普攻多放一道劍氣。無想刀客：上限再提高、攻擊速度與範圍 +10%、終極技觸發加快 10%。

Object.assign(BASE_CD, cdAdj({ flurry: 0.6, iai: 4.2, senjin: 8, danku: 7, bladefield: 16 }));
// 2026-12-02 機器人第一輪：48 場贏 44 場、輸出是劍士的 1.5～1.9 倍（居合、斷空最多）→ 居合 50→32、連斬 9→7、飛劍 7→6、千刃 26→18、斷空 60→36、普攻 10→9；每層攻擊速度 2%→1.5%。
// 第二輪：42/48，前中期還是偏強、第 6 關只有 4/8 → 連斬 7→6、居合 32→28；斷空 36→46、千刃 18→24。
Object.assign(BASE_DMG, { flurry: 6, iai: 28, flysword: 6, senjin: 24, danku: 46 });
const BS_BASIC = 9, BS_RANGE = 80, BS_FLURRY_R = 95, BS_IAI_LEN = 500, BS_IAI_W = 36, BS_ORBIT_R = 80, BS_ORBIT_SPD = 3.2;
const BS_CAP = [10, 15, 20], BS_STACK = 0.015, BS_DECAY = 2, BS_AREA = [0, 0.05, 0.10];
const BS_FIELD_TIME = 5, BS_FIELD_R = 200, BS_FIELD_SLOW = 0.7, BS_FIELD_VULN = 0.12;

Object.assign(SKILLS, {
  // ---- 連斬流 ----
  flurry: { name: '疾風連斬', school: '連斬流', role: '主攻', icon: 'icon_bladesaint_s00.webp', desc: `朝最近的敵人扇形快斬，半徑 ${BS_FLURRY_R}，傷害 ${BASE_DMG.flurry}，冷卻 ${BASE_CD.flurry} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  stepin: { name: '踏步', school: '連斬流', role: '輔助', needs: 'flurry', icon: 'icon_bladesaint_s01.webp', desc: '攻擊命中後 2 秒內移動速度 +10%', farLabel: '命中後的移動速度', ups: { far: 0.03 } },
  flurryM: { name: '連斬精通', school: '連斬流', role: '強化', needs: 'flurry', icon: 'icon_bladesaint_s02.webp', desc: '疾風連斬每 4 次多斬一刀', ups: { dmg: 0.1 } },
  afterimage: { name: '殘像斬', school: '連斬流', role: '奧義', needs: 'flurry', icon: 'icon_bladesaint_s03.webp', desc: '每次疾風連斬在 0.3 秒後重複一次，傷害為 50%', ups: { dmg: 0.1 } },
  // ---- 居合流 ----
  iai: { name: '居合', school: '居合流', role: '主攻', icon: 'icon_bladesaint_s10.webp', desc: `朝最近的敵人方向斬出一道長直線，射程 ${BS_IAI_LEN}，傷害 ${BASE_DMG.iai}，冷卻 ${BASE_CD.iai} 秒`, ups: { dmg: 0.2, cdr: 0.05, range: 0.1, crit: 0.05 } },
  calm: { name: '凝神', school: '居合流', role: '輔助', needs: 'iai', icon: 'icon_bladesaint_s11.webp', desc: '下一次居合的爆擊率隨著冷卻逐漸上升，最多 +20%，出招後歸零', farLabel: '爆擊率的上限', ups: { far: 0.04 } },
  iaiM: { name: '居合精通', school: '居合流', role: '強化', needs: 'iai', icon: 'icon_bladesaint_s12.webp', desc: '居合擊殺至少一個敵人時，冷卻縮短 20%', farLabel: '擊殺時的冷卻縮短', ups: { far: 0.04 } },
  issen: { name: '一閃', school: '居合流', role: '奧義', needs: 'iai', icon: 'icon_bladesaint_s13.webp', desc: '居合爆擊時冷卻立刻重置，每 8 秒最多觸發一次', ups: { dmg: 0.2 } },
  // ---- 劍舞流 ----
  flysword: { name: '飛劍', school: '劍舞流', role: '主攻', icon: 'icon_bladesaint_s20.webp', desc: `2 把劍常駐環繞自己，碰到的敵人每 0.5 秒受到 ${BASE_DMG.flysword} 傷害`, ups: { dmg: 0.2, area: 0.1, count: 1 } },
  swordarray: { name: '劍陣', school: '劍舞流', role: '輔助', needs: 'flysword', icon: 'icon_bladesaint_s21.webp', desc: '飛劍數量 +1', ups: { count: 1 } },
  danceM: { name: '劍舞精通', school: '劍舞流', role: '強化', needs: 'flysword', icon: 'icon_bladesaint_s22.webp', desc: '飛劍的環繞半徑與轉速 +20%', ups: { area: 0.05 } },
  swordrain: { name: '劍雨', school: '劍舞流', role: '奧義', needs: 'flysword', icon: 'icon_bladesaint_s23.webp', desc: '每 10 秒，所有飛劍一齊射向最近的敵人再飛回，造成 3 倍傷害', ups: { dmg: 0.2 } },
  // ---- 無想刀客（三轉）專屬 ----
  senjin: { name: '千刃', school: '天刃流', role: '主攻', job3: true, icon: 'icon_bladesaint_t3a.webp', desc: `每 ${BASE_CD.senjin} 秒瞬間對身邊半徑 150 內的敵人連斬 8 刀，每刀隨機挑一個敵人，造成 ${BASE_DMG.senjin} 傷害`, ups: { dmg: 0.2, cdr: 0.05, count: 2 } },
  danku: { name: '斷空', school: '天斬流', role: '主攻', job3: true, icon: 'icon_bladesaint_t3b.webp', desc: `每 ${BASE_CD.danku} 秒朝敵人最密集的方向斬出一道貫穿整個畫面的斬線，0.4 秒後沿線爆發，造成 ${BASE_DMG.danku} 傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  bladefield: { name: '刃舞陣', school: '天舞流', role: '輔助', job3: true, icon: 'icon_bladesaint_t3c.webp', desc: `每 ${BASE_CD.bladefield} 秒展開跟著自己的刀陣 ${BS_FIELD_TIME} 秒（半徑 ${BS_FIELD_R}）：裡面的敵人緩速 30%，並多受 12% 傷害`, ups: { cdr: 0.06, area: 0.1, dur: 0.5, vuln: 0.03 } },
});
PASSIVES.bladeheart = { name: '刀心', tag: '無想刀客被動', job3: true, cls: 'bladesaint', icon: 'icon_passive_bladesaint.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.bladesaint = { skills: ['flurry', 'stepin', 'flurryM', 'afterimage', 'iai', 'calm', 'iaiM', 'issen', 'flysword', 'swordarray', 'danceM', 'swordrain'], support: ['stepin', 'calm', 'swordarray', 'aegis', 'breath', 'daunt', 'stride', 'bladefield'], saint: ['senjin', 'danku', 'bladefield'] };

function bsIs() { return heroClass() === 'bladesaint'; }
function bsSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => bsIs() ? mine : prev(), enumerable: true, configurable: true });
}
bsSwap(SKILLS.basic, 'icon', 'icon_bladesaint_basic.webp');
bsSwap(SKILLS.basic, 'desc', `用太刀快速斬擊身前的敵人，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），傷害 ${BS_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) bsSwap(SKILLS[id], 'school', '劍聖');
bsSwap(SKILLS.aegis, 'name', '刀氣護身'); bsSwap(SKILLS.aegis, 'icon', 'icon_sup_bladesaint.webp');
bsSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身上凝出一層 ${AEGIS_BASE} 點的刀氣（臨時護盾，先扣這一層，不會疊加）`);
bsSwap(PASSIVES.edge, 'name', '刀術修練');

Object.assign(ULTS, {
  flurry: { name: '真空刃', desc: '每次疾風連斬向前放出一道短距離的真空刃，傷害為 50%', icon: 'ult_bladesaint_1.webp' },
  stepin: { name: '乘風', desc: '踏步加速的期間，攻擊速度也 +10%', icon: 'ult_bladesaint_2.webp' },
  flurryM: { name: '亂刃', desc: '多斬的那一刀改成打整個圓周', icon: 'ult_bladesaint_3.webp' },
  iai: { name: '返刀', desc: '居合斬出後沿原路再斬回一次，傷害為 60%', icon: 'ult_bladesaint_4.webp' },
  calm: { name: '明鏡', desc: '凝神疊到上限時，下一次居合傷害 +50%', icon: 'ult_bladesaint_5.webp' },
  iaiM: { name: '收刀', desc: '居合一次命中 5 個以上敵人時，2 秒內攻擊速度 +30%', icon: 'ult_bladesaint_6.webp' },
  flysword: { name: '劍輪', desc: '飛劍每轉滿 3 圈向外放出一圈劍氣，傷害是飛劍的 2 倍', icon: 'ult_bladesaint_7.webp' },
  swordarray: { name: '雙環', desc: '多出來的飛劍排成外圈，外圈半徑是 1.6 倍', icon: 'ult_bladesaint_8.webp' },
  danceM: { name: '斬鐵', desc: '飛劍連續打中同一個敵人時，每次傷害 +10%，最多 +50%', icon: 'ult_bladesaint_9.webp' },
});
bsSwap(ULTS.basic, 'name', '瞬連'); bsSwap(ULTS.basic, 'desc', '每第 4 下普攻追加 2 刀'); bsSwap(ULTS.basic, 'icon', 'ult_bladesaint_0.webp');

// ---------- 小工具 ----------
function bsExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.bladesaint.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'senjin') v += 0.10 * tl('rapid3', 'sig');
  if (id === 'danku') v += 0.10 * tl('iaido3', 'sig');
  return v;
}
function bsNear(x, y, r, skip) { let b = null, bd = r; for (const o of G.enemies) { if (o.dead || o.under || (skip && skip.has(o))) continue; const d = Math.hypot(o.x - x, o.y - y) - o.r; if (d < bd) { bd = d; b = o; } } return b; }
function bsVuln(e, v) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, 3); } }
// 有命中：疊一層攻擊速度（職業特性），重新計時。
function bsGain() {
  const cap = BS_CAP[Math.min(2, G.P.job)];
  G.bsHitT = 0;
  if (G.bsStack < cap) { G.bsStack++; recalc(); }
  if (G.skills.stepin) { G.bsStepT = 2; if (!G.bsStepOn) { G.bsStepOn = true; recalc(); } }
}
// 扇形斬擊：回傳打到幾個。
function bsFan(ang, r, half, base, id, extra, max) {
  const P = G.P, list = [];
  for (const o of G.enemies) {
    if (o.dead || o.under) continue;
    const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy);
    if (d > r + o.r) continue;
    if (half < Math.PI && d > o.r && angleDiff(Math.atan2(dy, dx), ang) > half + Math.asin(Math.min(1, o.r / d))) continue;
    o.fanD = d - o.r; list.push(o);
  }
  list.sort((a, b) => a.fanD - b.fanD); if (max) list.length = Math.min(list.length, max);
  for (const o of list) hitEnemy(o, base, id, false, extra);
  return list;
}
// 直線斬擊：從 (x, y) 朝 ang 方向、長 len、寬 w。回傳打到的敵人。
function bsLine(x, y, ang, len, w, base, id, extra, crit) {
  const c = Math.cos(ang), s = Math.sin(ang), hit = [];
  for (const o of G.enemies) {
    if (o.dead || o.under) continue;
    const dx = o.x - x, dy = o.y - y, along = dx * c + dy * s, side = Math.abs(-dx * s + dy * c);
    if (along < -o.r || along > len + o.r || side > w / 2 + o.r) continue;
    const res = hitEnemy(o, base, id, crit && crit(o), extra); hit.push([o, res]);
  }
  G.bslines.push({ x, y, ang, len, w, t: 0 });
  return hit;
}

CLS_HOOK.bladesaint = {
  start() {
    G.bslines = []; G.bsdelay = []; G.bsfield = null; G.bsStack = 0; G.bsHitT = 0; G.bsStepT = 0; G.bsStepOn = false; G.bsBuffT = 0; G.bsKills = 0;
    G.bsAngle = 0; G.bsTurns = 0; G.bsRainT = 10; G.bsSwordHit = new Map(); G.bsIssenT = 0; G.bsHs = false;
    for (const [br, id] of [['rapid', 'flurry'], ['iaido', 'iai'], ['sworddance', 'flysword']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  stats(st) {
    const P = G.P, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, S = G.skills;
    const dmg = 0.02 * (tl('iaido', 'specB') + tl('sworddance', 'specA')) + advSum('sworddance', 'stat', ADV_STAT.sworddance[1], ADV_STAT.sworddance[2]) + 0.015 * tl('rapid3', 'extra') * ownedIn('主動') - flat;
    st.phys += dmg; st.magic += dmg;
    st.def += 3 * tl('sworddance2', 'sig');   // 劍甲
    st.crit = Math.min(0.6, st.crit + 0.01 * tl('rapid', 'specB') + advSum('iaido', 'stat', ADV_STAT.iaido[1], ADV_STAT.iaido[2]) + 0.03 * passive('bladeheart') + (P.focus ? 0.08 * tl('rapid', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('iaido', 'specA') + 0.06 * tl('iaido2', 'sig') + 0.08 * tl('iaido3', 'extra') + 0.10 * passive('bladeheart'));
    st.atkSpeed = Math.min(2, st.atkSpeed + BS_STACK * (G.bsStack || 0) + 0.02 * tl('rapid', 'specA') + advSum('rapid', 'stat', ADV_STAT.rapid[1], ADV_STAT.rapid[2])
      + (G.bsStepOn && hasUlt('stepin') ? 0.10 * ultA('stepin') : 0) + (G.bsBuffT > 0 ? 0.30 : 0));
    st.area *= 1 + BS_AREA[Math.min(2, j)];
    const sp = CLASS_DEF.bladesaint.speed;
    st.speed = st.speed * sp / 200 + sp * (0.015 * tl('sworddance', 'specB') + 0.03 * tl('rapid2', 'sig') + (P.moving ? 0.03 * tl('sworddance', 'affinity') : 0) + (G.bsStepOn && S.stepin ? (0.10 + S.stepin.b.far) * (1 + talentEff('stepin')) : 0));
  },
  hitMult(e, id) {
    let m = 0;
    if (id === 'flysword' && hasUlt('danceM')) m += Math.min(0.5, 0.10 * (e.bsCut || 0)) * ultA('danceM');
    return m;
  },
  kill(e) {
    const lv = tl('iaido', 'affinity');
    if (lv && ++G.bsKills >= 20) { G.bsKills = 0; const v = G.st.maxHp * 0.02 * lv; G.P.hp = Math.min(G.st.maxHp, G.P.hp + v); G.nums.push({ x: G.P.x, y: G.P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：太刀快斬。疊滿層數（劍皇以上）多放一道劍氣。
    s = S.basic;
    if (s.cd <= 0) {
      const r = BS_RANGE * st.area * (1 + s.b.area);
      if ((e = nearest(r))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), extra = s.ult && ultTick('basic') ? 2 : 0;
        let hits = bsFan(ang, r, Math.PI / 4, BS_BASIC, 'basic', 0, basicTargets()).length;
        for (let i = 0; i < extra; i++) G.bsdelay.push({ t: 0.08 * (i + 1), kind: 'basic', r: r * ultA('basic') });
        if (P.job >= 1 && G.bsStack >= BS_CAP[Math.min(2, P.job)]) { hits += bsLine(P.x, P.y - 4, ang, 260 * st.area, 30, BS_BASIC, 'basic', 0).length; }
        if (hits) bsGain();
        addFx('fx_slash.webp', P.x + Math.cos(ang) * r * 0.5, P.y - 18 + Math.sin(ang) * r * 0.5, r * 1.4, ang, 0.16);
        SFX.play('katana'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 疾風連斬
    if ((s = S.flurry) && s.cd <= 0) {
      const r = BS_FLURRY_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('rapid', 'expand'));
      if ((e = nearest(r))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), extra = bsExtra('flurry');
        const list = bsFan(ang, r, Math.PI / 4, BASE_DMG.flurry, 'flurry', extra);
        for (const o of list) bsVuln(o, 0.03 * tl('rapid', 'specB2'));
        if (list.length) bsGain();
        s.n++;
        if (S.flurryM && s.n % 4 === 0) G.bsdelay.push({ t: 0.1, kind: hasUlt('flurryM') ? 'ring' : 'flurry', r, ang, ratio: (1 + S.flurryM.b.dmg) * (1 + talentEff('flurryM')) });
        if (S.afterimage) G.bsdelay.push({ t: 0.3, kind: 'flurry', r, ang, ratio: 0.5 * (1 + S.afterimage.b.dmg) * (1 + talentEff('afterimage')) });
        if (s.ult) bsLine(P.x, P.y - 4, ang, 180 * ultA('flurry'), 28, BASE_DMG.flurry * 0.5, 'flurry', extra);
        addFx('fx_slash.webp', P.x + Math.cos(ang) * r * 0.5, P.y - 18 + Math.sin(ang) * r * 0.5, r * 1.6, ang, 0.18);
        SFX.play('katana'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
        s.cd = cooldown('flurry') * (1 - 0.01 * tl('rapid', 'haste') * Math.min(10, list.length));
        if (!s.echoed && Math.random() < 0.08 * tl('rapid', 'specA2')) { s.cd = 0.1; s.echoed = true; } else s.echoed = false;
      }
    }
    // 居合
    if ((s = S.iai) && s.cd <= 0) {
      const len = BS_IAI_LEN * (1 + s.b.range) * (1 + 0.10 * tl('iaido', 'expand'));
      if ((e = nearest(len))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), extra = bsExtra('iai') + (G.bsMirror ? 0.5 : 0);
        const calmC = S.calm ? Math.min(0.20 + S.calm.b.far, (s.wait || 0) / Math.max(0.5, s.cdFull || BASE_CD.iai) * (0.20 + S.calm.b.far)) * (1 + talentEff('calm')) : 0;
        if (S.calm && hasUlt('calm')) G.bsMirror = false;
        const hit = bsLine(P.x, P.y - 4, ang, len, BS_IAI_W * st.area, BASE_DMG.iai, 'iai', extra, () => Math.random() < calmC);
        let kills = 0, crit = false;
        for (const [o, r] of hit) { if (o.dead) kills++; if (r && r.crit) crit = true; bsVuln(o, 0.03 * tl('iaido', 'specB2')); }
        if (hit.length) bsGain();
        if (s.ult) G.bsdelay.push({ t: 0.25, kind: 'iaiback', x: P.x + Math.cos(ang) * len, y: P.y - 4 + Math.sin(ang) * len, ang: ang + Math.PI, len, ratio: 0.6 * ultA('iai') });
        if (hasUlt('iaiM') && hit.length >= 5) { G.bsBuffT = 2; recalc(); }
        s.cd = cooldown('iai') * (1 - 0.01 * tl('iaido', 'haste') * Math.min(10, hit.length));
        if (S.iaiM && kills) s.cd *= 1 - (0.20 + S.iaiM.b.far) * (1 + talentEff('iaiM'));
        if (S.issen && crit && G.t >= G.bsIssenT) { s.cd = 0.15; G.bsIssenT = G.t + 8; }
        if (Math.random() < 0.08 * tl('iaido', 'specA2')) s.cd = Math.min(s.cd, 0.2);
        s.cdFull = Math.max(1.5, s.cd);   // 凝神以這一次實際的冷卻為準（至少 1.5 秒，一閃重置時不會瞬間疊滿）
        s.wait = 0; SFX.play('iai'); shake(2); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    } else if (S.iai) { S.iai.wait = (S.iai.wait || 0) + dt; if (S.calm && hasUlt('calm') && S.iai.wait >= (S.iai.cdFull || BASE_CD.iai) * 0.95) G.bsMirror = true; }
    // ---- 無想刀客專屬 ----
    if ((s = S.senjin) && s.cd <= 0) {
      const r = 150 * st.area, near = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) <= r + o.r);
      if (near.length) {
        const n = hitShown('senjin'), extra = bsExtra('senjin'); let bag = [];
        for (let i = 0; i < n; i++) {   // 每刀隨機挑一個還活著的；全部挑過一輪才會重複
          bag = bag.filter(o => !o.dead); if (!bag.length) bag = near.filter(o => !o.dead); if (!bag.length) break;
          const o = bag.splice(Math.floor(Math.random() * bag.length), 1)[0]; hitEnemy(o, BASE_DMG.senjin, 'senjin', false, extra); G.bslines.push({ x: o.x - 30, y: o.y - 40, ang: rand(0, 6.28), len: 60, w: 10, t: -i * 0.03 });
        }
        bsGain(); SFX.play('iai'); shake(3); s.cd = cooldown('senjin');
      }
    }
    if ((s = S.danku) && s.cd <= 0 && (e = rgDensest(520, 140))) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x);
      G.bsdelay.push({ t: 0.4, kind: 'danku', x: P.x - Math.cos(ang) * 700, y: P.y - 4 - Math.sin(ang) * 700, ang, len: 1400, w: 50 * st.area * (1 + s.b.area) });
      G.bslines.push({ x: P.x - Math.cos(ang) * 700, y: P.y - 4 - Math.sin(ang) * 700, ang, len: 1400, w: 6, t: 0, warn: true });
      SFX.play('iai'); s.cd = cooldown('danku');
    }
    if ((s = S.bladefield) && s.cd <= 0 && nearest(BS_FIELD_R)) {
      G.bsfield = { t: 0, dur: BS_FIELD_TIME + s.b.dur + 0.6 * tl('sworddance3', 'sig'), r: BS_FIELD_R * st.area * (1 + s.b.area), vuln: BS_FIELD_VULN + s.b.vuln };
      SFX.play('domain'); s.cd = cooldown('bladefield'); addRing(P.x, P.y, 20, G.bsfield.r, 0.5, '#3fb8a0', 6, true);
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('holy'); addRing(P.x, P.y, 14, 64, 0.45, '#7fe0c8', 7, true); addParts(P.x, P.y - 20, 10, '#c8f5ea', 180, 0.5, 4); }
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
        if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#e0503a', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(255,220,120,.8)', 4); shake(3); }
      }
    }
    if ((s = S.stride)) {
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#a8f0e0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    // 職業特性：2 秒沒命中，攻擊速度的層數歸零。
    G.bsHitT += dt;
    if (G.bsStack && G.bsHitT >= BS_DECAY) { G.bsStack = 0; recalc(); }
    if (G.bsStepOn && (G.bsStepT -= dt) <= 0) { G.bsStepOn = false; recalc(); }
    if (G.bsBuffT > 0 && (G.bsBuffT -= dt) <= 0) recalc();
    // 延遲的斬擊
    for (const d of G.bsdelay) {
      d.t -= dt; if (d.t > 0 || d.done) continue; d.done = true;
      if (d.kind === 'basic') { const e = nearest(d.r); if (e) { const a = Math.atan2(e.y - P.y, e.x - P.x); bsFan(a, d.r, Math.PI / 4, BS_BASIC, 'basic', 0, basicTargets()); addFx('fx_slash.webp', P.x + Math.cos(a) * d.r * 0.5, P.y - 18 + Math.sin(a) * d.r * 0.5, d.r * 1.3, a, 0.14); } }
      else if (d.kind === 'flurry' && S.flurry) { const e = nearest(d.r), a = e ? Math.atan2(e.y - P.y, e.x - P.x) : d.ang; bsFan(a, d.r, Math.PI / 4, BASE_DMG.flurry * d.ratio, 'flurry', bsExtra('flurry')); addFx('fx_slash.webp', P.x + Math.cos(a) * d.r * 0.5, P.y - 18 + Math.sin(a) * d.r * 0.5, d.r * 1.5, a, 0.16); }
      else if (d.kind === 'ring' && S.flurry) { G.hitFree = true; bsFan(0, d.r * ultA('flurryM'), Math.PI, BASE_DMG.flurry * d.ratio, 'flurry', bsExtra('flurry')); G.hitFree = false; addRing(P.x, P.y, d.r * 0.3, d.r, 0.25, '#bff5e8', 7, true); }
      else if (d.kind === 'iaiback' && S.iai) bsLine(d.x, d.y, d.ang, d.len, BS_IAI_W * st.area, BASE_DMG.iai * d.ratio, 'iai', bsExtra('iai'));
      else if (d.kind === 'danku' && S.danku) { bsLine(d.x, d.y, d.ang, d.len, d.w, BASE_DMG.danku, 'danku', bsExtra('danku')); shake(5); SFX.play('impact'); }
    }
    G.bsdelay = G.bsdelay.filter(d => !d.done);
    // 飛劍
    const fs = S.flysword;
    if (fs) {
      const M = S.danceM, k = M ? 1 + 0.20 * (1 + talentEff('danceM')) + M.b.area : 1;
      const R = BS_ORBIT_R * st.area * (1 + fs.b.area) * (1 + 0.06 * tl('sworddance', 'expand')) * k, spd = BS_ORBIT_SPD * k * (1 + 0.04 * tl('sworddance', 'haste'));
      const prev = G.bsAngle; G.bsAngle += spd * dt;
      if (Math.floor(G.bsAngle / (Math.PI * 2)) > Math.floor(prev / (Math.PI * 2))) {
        G.bsTurns++;
        if (fs.ult && G.bsTurns % 3 === 0) { const rr = (R + 40) * ultA('flysword'); for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) <= rr + o.r) hitEnemy(o, BASE_DMG.flysword * 2, 'flysword', false, bsExtra('flysword')); addRing(P.x, P.y, R, rr, 0.3, '#ffe39a', 6, true); }
      }
      const inner = 2 + fs.b.count, outer = S.swordarray ? 1 + S.swordarray.b.count : 0, list = [];
      const ring = (n, rad, off) => { for (let i = 0; i < n; i++) { const a = G.bsAngle * (off ? -0.8 : 1) + i / n * Math.PI * 2; list.push({ x: P.x + Math.cos(a) * rad, y: P.y - 14 + Math.sin(a) * rad * 0.75, a }); } };
      if (hasUlt('swordarray')) { ring(inner, R, false); ring(outer, R * 1.6 * ultA('swordarray'), true); } else ring(inner + outer, R, false);
      G.bsSwords = list;
      const extra = bsExtra('flysword');
      for (const sw of list) for (const o of G.enemies) {
        if (o.dead || o.under || Math.hypot(o.x - sw.x, o.y - 14 - sw.y + 14) > 18 + o.r) continue;
        const key = o; const last = G.bsSwordHit.get(key) || -9;
        if (G.t - last < 0.5 * (1 - advOf('flysword', 'tempo'))) continue;
        G.bsSwordHit.set(key, G.t);
        o.bsCut = G.bsLastCut === o ? (o.bsCut || 0) + 1 : 0; G.bsLastCut = o;
        hitEnemy(o, BASE_DMG.flysword * (list.indexOf(sw) >= inner ? 1 + talentEff('swordarray') : 1), 'flysword', false, extra);
        if (Math.random() < 0.08 * tl('sworddance', 'specA2')) hitEnemy(o, BASE_DMG.flysword, 'flysword', false, extra);
        bsVuln(o, 0.03 * tl('sworddance', 'specB2')); bsGain();
      }
      // 劍雨（奧義）：每 10 秒所有飛劍射向最近的敵人
      if (S.swordrain && (G.bsRainT -= dt) <= 0) {
        const e = nearest(400);
        if (e) { G.bsRainT = 10; for (const sw of list) { G.bslines.push({ x: sw.x, y: sw.y, ang: Math.atan2(e.y - 14 - sw.y, e.x - sw.x), len: Math.hypot(e.x - sw.x, e.y - 14 - sw.y), w: 8, t: 0 }); hitEnemy(e, BASE_DMG.flysword * 3 * (1 + S.swordrain.b.dmg) * (1 + talentEff('swordrain')), 'flysword', false, extra); if (e.dead) break; } SFX.play('iai'); }
      }
      if (G.bsSwordHit.size > 400) G.bsSwordHit.clear();
    }
    // 刃舞陣
    const z = G.bsfield;
    if (z) {
      z.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= z.r + o.r) { o.slowT = Math.max(o.slowT || 0, 0.3); o.slowK = Math.min(o.slowK && o.slowT > 0 ? o.slowK : 1, BS_FIELD_SLOW); o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, z.vuln); o.vulnT = Math.max(o.vulnT || 0, 0.3); }
      if (z.t >= z.dur) G.bsfield = null;
    }
    for (const b of G.bslines) b.t += dt;
    G.bslines = G.bslines.filter(b => b.t < (b.warn ? 0.4 : 0.2));
  },
  draw() {
    const P = G.P, now = G.t;
    const z = G.bsfield, zi = img('fx_bladesaint_0.webp');
    if (z) {
      const k = Math.min(1, z.t / 0.3) * Math.min(1, (z.dur - z.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ready(zi)) { ctx.rotate(now * 0.4); ctx.drawImage(zi, -z.r, -z.r, z.r * 2, z.r * 2); }
      else { ctx.strokeStyle = 'rgba(80,200,170,.9)'; ctx.fillStyle = 'rgba(80,200,170,.15)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 斬線
    const qi = img('fx_bladesaint_1.webp');
    for (const b of G.bslines) {
      if (b.t < 0) continue;
      const k = 1 - b.t / (b.warn ? 0.4 : 0.2);
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang); ctx.globalAlpha = b.warn ? 0.5 * k : k;
      if (b.warn) { ctx.strokeStyle = '#bff5e8'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(b.len, 0); ctx.stroke(); }
      else if (ready(qi) && b.len > 120) ctx.drawImage(qi, 0, -b.w, b.len, b.w * 2);
      else { ctx.lineCap = 'round'; for (const [w, c] of [[b.w * 0.6 + 4, '#1d6e62'], [b.w * 0.25 + 2, '#eafff9']]) { ctx.strokeStyle = c; ctx.lineWidth = w * k; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(b.len, 0); ctx.stroke(); } }
      ctx.restore();
    }
    // 飛劍
    if (G.skills.flysword && G.bsSwords) {
      const si = img('fx_bladesaint_2.webp');
      for (const sw of G.bsSwords) {
        ctx.save(); ctx.translate(sw.x, sw.y); ctx.rotate(sw.a + Math.PI / 2);
        if (ready(si)) ctx.drawImage(si, -22, -22, 44, 44);
        else { ctx.fillStyle = '#e8fbf6'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -5); ctx.lineTo(-10, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        ctx.restore();
      }
    }
    // 攻擊速度層數：頭上一排小點
    if (G.bsStack) { const cap = BS_CAP[Math.min(2, P.job)]; ctx.save(); ctx.fillStyle = G.bsStack >= cap ? '#ffd23a' : '#7fe0c8'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 3; const t = '刃 ' + G.bsStack; ctx.strokeText(t, P.x, P.y - 78); ctx.fillText(t, P.x, P.y - 78); ctx.restore(); }
  },
};
['fx_bladesaint_0.webp', 'fx_bladesaint_1.webp', 'fx_bladesaint_2.webp', 'icon_bladesaint_basic.webp'].forEach(img);
for (const id of CLS_ORDER.bladesaint.skills.concat(CLS_ORDER.bladesaint.saint)) img(SKILLS[id].icon);
