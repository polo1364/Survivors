'use strict';
// 狂戰士（2026-12-02）：第七個職業。拿雙手戰斧的高風險近戰，三個流派：血怒流、旋斧流、裂地流；二轉毀滅者、三轉裂天鬥士。
// 這個檔要在 game.js、ranger.js 之後載入（用到 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性：生命越低傷害越高（滿血 +0%，見底時 +40%／+50%／+60%）。毀滅者：生命低於一半時吸血 +3%。
// 裂天鬥士：低生命的加成再提高、攻擊速度與範圍 +10%、終極技觸發加快 10%。

Object.assign(BASE_CD, cdAdj({ rageslash: 1.3, axespin: 5, quakeslash: 2.2, bloodrite: 8, throwaxe: 6, warfield: 16 }));
// 2026-12-02 機器人第一輪：46/48、中期血怒斬佔 6 成、第 6 關血祭與擲斧偏高 → 血怒斬 12→10、血祭 30→24、擲斧 9→8。
// 第二輪（劍士對照 38/48）：42/48，第 1 關 6/8（劍士 3/8）→ 裂地斬 16→14。第三輪：41/48，和刺客（42）相當，定案。
Object.assign(BASE_DMG, { rageslash: 22, axespin: 9, quakeslash: 30, bloodrite: 50, throwaxe: 16 });
// 2026-12-26 滿級實測輸出全職業最低 → 血怒斬 12→22、旋風斧 5→9、裂地斬 17→30、血祭 24→50、擲斧 8→16、普攻 12→15。
const BZ_BASIC = 15, BZ_RANGE = 95, BZ_SLASH_R = 125, BZ_SPIN_T = 3, BZ_SPIN_R = 100, BZ_QUAKE_LEN = 350, BZ_QUAKE_W = 46, BZ_CLEFT = 4;
const BZ_LOW = [0.4, 0.5, 0.6], BZ_AREA = [0, 0.05, 0.10];
const BZ_FIELD_TIME = 5, BZ_FIELD_R = 200, BZ_FIELD_SLOW = 0.7;

Object.assign(SKILLS, {
  // ---- 血怒流 ----
  rageslash: { name: '血怒斬', school: '血怒流', role: '主攻', icon: 'icon_berserker_s00.webp', desc: `對身前大扇形範圍（半徑 ${BZ_SLASH_R}）造成 ${BASE_DMG.rageslash} 傷害，冷卻 ${BASE_CD.rageslash} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  bloodlust: { name: '嗜血', school: '血怒流', role: '輔助', needs: 'rageslash', icon: 'icon_berserker_s01.webp', desc: '吸血 +2%（造成傷害時回復生命）', farLabel: '吸血', ups: { far: 0.005 } },
  laststand: { name: '背水', school: '血怒流', role: '強化', needs: 'rageslash', icon: 'icon_berserker_s02.webp', desc: '生命低於 30% 時攻擊速度 +20%', farLabel: '背水時的攻擊速度', ups: { far: 0.04 } },
  bloodbath: { name: '浴血', school: '血怒流', role: '奧義', needs: 'rageslash', icon: 'icon_berserker_s03.webp', desc: '生命低於 30% 時，血怒斬改為打整個圓周，並額外獲得吸血 +3%', ups: { dmg: 0.1 } },
  // ---- 旋斧流 ----
  axespin: { name: '旋風斧', school: '旋斧流', role: '主攻', icon: 'icon_berserker_s10.webp', desc: `持續旋轉 ${BZ_SPIN_T} 秒，期間每 0.3 秒對周圍半徑 ${BZ_SPIN_R} 造成 ${BASE_DMG.axespin} 傷害；冷卻 ${BASE_CD.axespin} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, dur: 0.3 } },
  rush: { name: '狂奔', school: '旋斧流', role: '輔助', needs: 'axespin', icon: 'icon_berserker_s11.webp', desc: '旋轉期間移動速度 +15%', farLabel: '旋轉時的移動速度', ups: { far: 0.03 } },
  spinM: { name: '旋斧精通', school: '旋斧流', role: '強化', needs: 'axespin', icon: 'icon_berserker_s12.webp', desc: '旋轉時間 +0.5 秒', ups: { dur: 0.2 } },
  endless: { name: '無盡旋風', school: '旋斧流', role: '奧義', needs: 'axespin', icon: 'icon_berserker_s13.webp', desc: '旋轉期間每擊殺一個敵人，旋轉時間延長 0.2 秒，最多延長 3 秒', ups: { dur: 0.5 } },
  // ---- 裂地流 ----
  quakeslash: { name: '裂地斬', school: '裂地流', role: '主攻', icon: 'icon_berserker_s20.webp', desc: `朝最近的敵人劈出直線衝擊波，射程 ${BZ_QUAKE_LEN}，傷害 ${BASE_DMG.quakeslash}，冷卻 ${BASE_CD.quakeslash} 秒`, ups: { dmg: 0.2, cdr: 0.05, range: 0.1, crit: 0.05 } },
  daze: { name: '震懾', school: '裂地流', role: '輔助', needs: 'quakeslash', icon: 'icon_berserker_s21.webp', desc: '裂地斬命中的敵人緩速 30%，持續 2 秒', ups: { dur: 0.3 } },
  quakeM: { name: '裂地精通', school: '裂地流', role: '強化', needs: 'quakeslash', icon: 'icon_berserker_s22.webp', desc: '裂地斬兩側各多一道衝擊波，傷害為本體的 40%', ups: { dmg: 0.1 } },
  cleft: { name: '地裂', school: '裂地流', role: '奧義', needs: 'quakeslash', icon: 'icon_berserker_s23.webp', desc: `衝擊波經過的地面留下持續 3 秒的裂痕，範圍內每 0.5 秒造成 ${BZ_CLEFT} 傷害`, ups: { dmg: 0.2 } },
  // ---- 裂天鬥士（三轉）專屬 ----
  bloodrite: { name: '血祭', school: '天怒流', role: '主攻', job3: true, icon: 'icon_berserker_t3a.webp', desc: `每 ${BASE_CD.bloodrite} 秒消耗自己 5% 生命，對身邊半徑 160 造成 ${BASE_DMG.bloodrite} 傷害；生命越低範圍越大（最多 2 倍）`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  throwaxe: { name: '擲斧', school: '天旋流', role: '主攻', job3: true, icon: 'icon_berserker_t3b.webp', desc: `每 ${BASE_CD.throwaxe} 秒朝最近的敵人擲出旋轉的巨斧，飛 400 後飛回，沿途每 0.2 秒造成 ${BASE_DMG.throwaxe} 傷害`, ups: { dmg: 0.2, cdr: 0.05, count: 1 } },
  warfield: { name: '戰意領域', school: '天裂流', role: '輔助', job3: true, icon: 'icon_berserker_t3c.webp', desc: `每 ${BASE_CD.warfield} 秒展開跟著自己的領域 ${BZ_FIELD_TIME} 秒（半徑 ${BZ_FIELD_R}）：裡面的敵人緩速 30%，自己在這段時間吸血 +3%`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.warheart = { name: '戰心', tag: '裂天鬥士被動', job3: true, cls: 'berserker', icon: 'icon_passive_berserker.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.berserker = { skills: ['rageslash', 'bloodlust', 'laststand', 'bloodbath', 'axespin', 'rush', 'spinM', 'endless', 'quakeslash', 'daze', 'quakeM', 'cleft'], support: ['bloodlust', 'rush', 'daze', 'aegis', 'breath', 'daunt', 'stride', 'warfield'], saint: ['bloodrite', 'throwaxe', 'warfield'] };

function bzIs() { return heroClass() === 'berserker'; }
function bzSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => bzIs() ? mine : prev(), enumerable: true, configurable: true });
}
bzSwap(SKILLS.basic, 'icon', 'icon_berserker_basic.webp');
bzSwap(SKILLS.basic, 'desc', `用戰斧劈向身前的敵人，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），傷害 ${BZ_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) bzSwap(SKILLS[id], 'school', '狂戰士');
bzSwap(SKILLS.aegis, 'name', '鬥氣護體'); bzSwap(SKILLS.aegis, 'icon', 'icon_sup_berserker.webp');
bzSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身上凝出一層 ${AEGIS_BASE} 點的鬥氣（臨時護盾，先扣這一層，不會疊加）`);
bzSwap(PASSIVES.edge, 'name', '斧術修練');

Object.assign(ULTS, {
  rageslash: { name: '血潮', desc: '血怒斬每命中一個敵人，下一次血怒斬傷害 +4%，最多 +40%', icon: 'ult_berserker_1.webp' },
  bloodlust: { name: '飲血', desc: '擊殺敵人時回復 1% 最大生命，每秒最多一次', icon: 'ult_berserker_2.webp' },
  laststand: { name: '不屈', desc: '背水觸發的期間，受到的傷害減少 15%', icon: 'ult_berserker_3.webp' },
  axespin: { name: '斧影', desc: '旋轉結束時把斧頭甩出去一圈，對半徑 180 內造成一次 3 倍傷害', icon: 'ult_berserker_4.webp' },
  rush: { name: '踏破', desc: '旋轉期間撞到的敵人被擊退', icon: 'ult_berserker_5.webp' },
  spinM: { name: '餘勁', desc: '旋轉結束後 2 秒內攻擊速度 +25%', icon: 'ult_berserker_6.webp' },
  quakeslash: { name: '三重裂', desc: '每第 3 次裂地斬連劈三道，後兩道傷害各 60%', icon: 'ult_berserker_7.webp' },
  daze: { name: '碎膽', desc: '被震懾的敵人同時多受 12% 傷害', icon: 'ult_berserker_8.webp' },
  quakeM: { name: '岩刺', desc: '衝擊波的盡頭冒出一片岩刺，半徑 70，傷害為本體的 80%', icon: 'ult_berserker_9.webp' },
});
bzSwap(ULTS.basic, 'name', '重劈'); bzSwap(ULTS.basic, 'desc', '每第 3 下普攻範圍加大 50%，並擊退敵人'); bzSwap(ULTS.basic, 'icon', 'ult_berserker_0.webp');
bzSwap(ULT_EVERY, 'basic', 3);
ULT_EVERY.quakeslash = 3;

// 不屈：背水期間受到的傷害 −15%（包在原本的受傷函式外面）。
const bzHurtBase = hurtPlayer;
hurtPlayer = function (amount, magic) {
  if (bzIs() && G && G.bzLow30 && G.skills.laststand && hasUlt('laststand')) amount *= 1 - Math.min(0.5, 0.15 * ultA('laststand'));
  return bzHurtBase(amount, magic);
};

// ---------- 小工具 ----------
function bzExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.berserker.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'bloodrite') v += 0.10 * tl('blood3', 'sig');
  if (id === 'throwaxe') v += 0.10 * tl('cyclone3', 'sig');
  return v;
}
function bzVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function bzSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
function bzKnock(e, fx, fy, k) { if (e.dead || e.rank) return; const dx = e.x - fx, dy = e.y - fy, d = Math.hypot(dx, dy) || 1; e.x += dx / d * k; e.y += dy / d * k; }
function bzFrac() { return Math.max(0, Math.min(1, G.P.hp / G.st.maxHp)); }
// 扇形（half = π 就是整圈）。回傳打到的敵人。
function bzFan(ang, r, half, base, id, extra, max) {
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
// 直線衝擊波：從 (x, y) 朝 ang、長 len、寬 w。回傳打到的敵人。
function bzLine(x, y, ang, len, w, base, id, extra) {
  const c = Math.cos(ang), s = Math.sin(ang), hit = [];
  for (const o of G.enemies) {
    if (o.dead || o.under) continue;
    const dx = o.x - x, dy = o.y - y, along = dx * c + dy * s, side = Math.abs(-dx * s + dy * c);
    if (along < -o.r || along > len + o.r || side > w / 2 + o.r) continue;
    hitEnemy(o, base, id, false, extra); hit.push(o);
  }
  G.bzcracks.push({ x, y, ang, len, w, t: 0, dur: 0.5 });
  return hit;
}
// 一道裂地斬（含兩側、地裂、岩刺）。ratio 是這一道的傷害倍率。
function bzQuake(ang, ratio) {
  const P = G.P, S = G.skills, s = S.quakeslash, st = G.st;
  const len = BZ_QUAKE_LEN * (1 + s.b.range) * (1 + 0.06 * tl('earth', 'expand')), w = BZ_QUAKE_W * st.area, extra = bzExtra('quakeslash');
  const lines = [[ang, 1]];
  if (S.quakeM) lines.push([ang - 0.35, 0.4 * (1 + S.quakeM.b.dmg) * (1 + talentEff('quakeM'))], [ang + 0.35, 0.4 * (1 + S.quakeM.b.dmg) * (1 + talentEff('quakeM'))]);
  let n = 0;
  for (const [a, k] of lines) {
    const hit = bzLine(P.x, P.y - 4, a, len, w, BASE_DMG.quakeslash * ratio * k, 'quakeslash', extra);
    n += hit.length;
    for (const o of hit) {
      bzVuln(o, 0.03 * tl('earth', 'specB2'));
      if (S.daze) { bzSlow(o, 0.7, (2 + S.daze.b.dur) * (1 + talentEff('daze'))); if (hasUlt('daze')) bzVuln(o, 0.12 * ultA('daze'), 2 + S.daze.b.dur); }
    }
    if (S.cleft) G.bzclefts.push({ x: P.x, y: P.y - 4, ang: a, len, w, t: 0, dur: 3, tick: 0.5, base: BZ_CLEFT * (1 + S.cleft.b.dmg) * (1 + talentEff('cleft')) });
    if (hasUlt('quakeM') && k === 1) {
      const ex = P.x + Math.cos(a) * len, ey = P.y - 4 + Math.sin(a) * len, r = 70 * ultA('quakeM');
      for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - ex, o.y - ey) <= r + o.r) hitEnemy(o, BASE_DMG.quakeslash * ratio * 0.8, 'quakeslash', false, extra);
      addRing(ex, ey, 8, r, 0.3, '#c9a15a', 6); addParts(ex, ey - 8, 10, '#8a6a3a', 220, 0.4, 5);
    }
  }
  return n;
}

CLS_HOOK.berserker = {
  start() {
    G.bzcracks = []; G.bzclefts = []; G.bzaxes = []; G.bzdelay = []; G.bzField = null;
    G.bzSpin = 0; G.bzSpinExt = 0; G.bzSpinTick = 0; G.bzAfterT = 0; G.bzTide = 0; G.bzKills = 0; G.bzDrinkT = 0;
    G.bzLow30 = false; G.bzLow50 = false; G.bzBasicN = 0;
    for (const [br, id] of [['blood', 'rageslash'], ['cyclone', 'axespin'], ['earth', 'quakeslash']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  stats(st) {
    const P = G.P, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, S = G.skills;
    const dmg = 0.02 * tl('earth', 'specA') + advSum('earth', 'stat', ADV_STAT.earth[1], ADV_STAT.earth[2]) + 0.015 * tl('blood3', 'extra') * ownedIn('主動') - flat;
    st.phys += dmg; st.magic += dmg;
    st.crit = Math.min(0.6, st.crit + 0.01 * tl('earth', 'specB') + 0.03 * passive('warheart') + (P.focus ? 0.08 * tl('earth', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('earth2', 'sig') + 0.08 * tl('cyclone3', 'extra') + 0.10 * passive('warheart'));
    st.atkSpeed = Math.min(2, st.atkSpeed + 0.02 * tl('cyclone', 'specA') + advSum('cyclone', 'stat', ADV_STAT.cyclone[1], ADV_STAT.cyclone[2]) + (j >= 2 ? 0.10 : 0)
      + (G.bzLow30 && S.laststand ? (0.20 + S.laststand.b.far) * (1 + talentEff('laststand')) : 0) + (G.bzAfterT > 0 ? 0.25 : 0));
    st.maxHp *= 1 + 0.03 * tl('blood', 'specA') + advSum('blood', 'stat', ADV_STAT.blood[1], ADV_STAT.blood[2]);
    st.def += 3 * tl('blood2', 'sig');
    st.lifesteal = Math.min(0.15, st.lifesteal + 0.005 * tl('blood', 'specB') + (S.bloodlust ? (0.02 + S.bloodlust.b.far) * (1 + talentEff('bloodlust')) : 0)
      + (G.bzLow50 && j >= 1 ? 0.03 : 0) + (G.bzLow30 && S.bloodbath ? 0.03 : 0) + (G.bzField ? 0.03 : 0));
    st.area *= 1 + BZ_AREA[Math.min(2, j)];
    const sp = CLASS_DEF.berserker.speed;
    st.speed = st.speed * sp / 200 + sp * (0.015 * tl('cyclone', 'specB') + 0.03 * tl('cyclone2', 'sig') + (P.moving ? 0.03 * tl('cyclone', 'affinity') : 0)
      + (G.bzSpin > 0 && S.rush ? (0.15 + S.rush.b.far) * (1 + talentEff('rush')) : 0));
  },
  // 職業特性：生命越低傷害越高。
  hitMult() { return BZ_LOW[Math.min(2, G.P.job)] * (1 - bzFrac()); },
  kill(e) {
    const S = G.skills, lv = tl('blood', 'affinity');
    if (lv && ++G.bzKills >= 20) { G.bzKills = 0; const v = G.st.maxHp * 0.02 * lv; G.P.hp = Math.min(G.st.maxHp, G.P.hp + v); G.nums.push({ x: G.P.x, y: G.P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
    if (hasUlt('bloodlust') && G.t >= G.bzDrinkT) { G.bzDrinkT = G.t + 1 / ultA('bloodlust'); G.P.hp = Math.min(G.st.maxHp, G.P.hp + G.st.maxHp * 0.01); }
    if (G.bzSpin > 0 && S.endless && G.bzSpinExt < 3 + S.endless.b.dur) { const add = Math.min(0.2 * (1 + talentEff('endless')), 3 + S.endless.b.dur - G.bzSpinExt); G.bzSpin += add; G.bzSpinExt += add; }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：戰斧劈砍。終極技「重劈」：每第 3 下範圍 +50% 並擊退。
    s = S.basic;
    if (s.cd <= 0) {
      const r0 = BZ_RANGE * st.area * (1 + s.b.area);
      if ((e = nearest(r0))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), big = s.ult && ultTick('basic'), r = big ? r0 * 1.5 * ultA('basic') : r0;
        const list = bzFan(ang, r, Math.PI / 3, BZ_BASIC, 'basic', 0, big ? 0 : basicTargets());
        if (big) { for (const o of list) bzKnock(o, P.x, P.y, 40); shake(3); }
        addFx('fx_slash.webp', P.x + Math.cos(ang) * r * 0.5, P.y - 18 + Math.sin(ang) * r * 0.5, r * 1.5, ang, 0.2);
        SFX.play('axe'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 血怒斬：大扇形；浴血（生命低於 30%）改打整圈。
    if ((s = S.rageslash) && s.cd <= 0) {
      const r = BZ_SLASH_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('blood', 'expand'));
      if ((e = nearest(r))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), full = S.bloodbath && G.bzLow30, extra = bzExtra('rageslash') + (hasUlt('rageslash') ? G.bzTide : 0);
        const list = bzFan(ang, r, full ? Math.PI : 1.22, BASE_DMG.rageslash * (full ? 1 + S.bloodbath.b.dmg : 1), 'rageslash', extra);
        for (const o of list) bzVuln(o, 0.03 * tl('blood', 'specB2'));
        if (hasUlt('rageslash')) G.bzTide = Math.min(0.4 * ultA('rageslash'), 0.04 * list.length);
        if (full) addRing(P.x, P.y, r * 0.3, r, 0.3, '#d43a3a', 8, true);
        else addFx('fx_slash.webp', P.x + Math.cos(ang) * r * 0.5, P.y - 18 + Math.sin(ang) * r * 0.5, r * 1.8, ang, 0.22);
        SFX.play('cleave'); shake(2); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
        s.cd = cooldown('rageslash') * (1 - 0.01 * tl('blood', 'haste') * Math.min(10, list.length));
        if (!s.echoed && Math.random() < 0.08 * tl('blood', 'specA2')) { s.cd = 0.15; s.echoed = true; } else s.echoed = false;
      }
    }
    // 旋風斧：開始旋轉（冷卻從轉完才開始算）。
    if ((s = S.axespin) && s.cd <= 0 && G.bzSpin <= 0 && nearest(BZ_SPIN_R * 1.6)) {
      G.bzSpin = BZ_SPIN_T + s.b.dur + (S.spinM ? (0.5 + S.spinM.b.dur) * (1 + talentEff('spinM')) : 0); G.bzSpinExt = 0; G.bzSpinTick = 0;
      s.cd = G.bzSpin + cooldown('axespin') * (1 - 0.04 * tl('cyclone', 'haste'));
      SFX.play('whirl'); recalc();
    }
    // 裂地斬；終極技「三重裂」每第 3 次再劈兩道。
    if ((s = S.quakeslash) && s.cd <= 0) {
      const len = BZ_QUAKE_LEN * (1 + s.b.range) * (1 + 0.06 * tl('earth', 'expand'));
      if ((e = nearest(len))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), n = bzQuake(ang, 1);
        if (hasUlt('quakeslash') && ultTick('quakeslash')) { G.bzdelay.push({ t: 0.18, kind: 'quake', ang }); G.bzdelay.push({ t: 0.36, kind: 'quake', ang }); }
        SFX.play('quake'); shake(3); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
        s.cd = cooldown('quakeslash') * (1 - 0.01 * tl('earth', 'haste') * Math.min(10, n));
        if (Math.random() < 0.08 * tl('earth', 'specA2')) s.cd = Math.min(s.cd, 0.2);
      }
    }
    // ---- 裂天鬥士專屬 ----
    if ((s = S.bloodrite) && s.cd <= 0 && nearest(160)) {
      const cost = G.st.maxHp * 0.05; if (P.hp > cost + 1) P.hp -= cost;
      const r = 160 * st.area * (1 + s.b.area) * (1 + (1 - bzFrac()));
      for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) <= r + o.r) hitEnemy(o, BASE_DMG.bloodrite, 'bloodrite', false, bzExtra('bloodrite'));
      addRing(P.x, P.y, 20, r, 0.45, '#c42a2a', 10, true); addParts(P.x, P.y - 20, 18, '#e04848', 320, 0.5, 5);
      SFX.play('bloodrite'); shake(4); s.cd = cooldown('bloodrite');
    }
    if ((s = S.throwaxe) && s.cd <= 0 && (e = nearest(420))) {
      const n = 1 + s.b.count, a0 = Math.atan2(e.y - P.y, e.x - P.x);
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.35; G.bzaxes.push({ x: P.x, y: P.y - 20, ang: a, out: 400, back: false, t: 0, hit: new Map() }); }
      SFX.play('whirl'); s.cd = cooldown('throwaxe');
    }
    if ((s = S.warfield) && s.cd <= 0 && nearest(BZ_FIELD_R)) {
      G.bzField = { t: 0, dur: BZ_FIELD_TIME + s.b.dur + 0.6 * tl('earth3', 'sig'), r: BZ_FIELD_R * st.area * (1 + s.b.area) };
      SFX.play('roar'); s.cd = cooldown('warfield'); addRing(P.x, P.y, 20, G.bzField.r, 0.5, '#d43a3a', 6, true); recalc();
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('holy'); addRing(P.x, P.y, 14, 64, 0.45, '#ff9a6a', 7, true); addParts(P.x, P.y - 20, 10, '#ffd2b8', 180, 0.5, 4); }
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
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#ffc8a0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    // 低生命的狀態（背水、浴血、毀滅者的吸血）改變時重算數值。
    const f = bzFrac(), l30 = f < 0.3, l50 = f < 0.5;
    if (l30 !== G.bzLow30 || l50 !== G.bzLow50) { G.bzLow30 = l30; G.bzLow50 = l50; recalc(); }
    if (G.bzAfterT > 0 && (G.bzAfterT -= dt) <= 0) recalc();
    // 旋風斧
    if (G.bzSpin > 0) {
      const s = S.axespin, r = BZ_SPIN_R * st.area * (s ? 1 + s.b.area : 1) * (1 + 0.06 * tl('cyclone', 'expand'));
      G.bzSpin -= dt; G.bzSpinTick -= dt;
      if (G.bzSpinTick <= 0 && s) {
        G.bzSpinTick += 0.3;
        const extra = bzExtra('axespin');
        for (const o of G.enemies) {
          if (o.dead || o.under || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue;
          hitEnemy(o, BASE_DMG.axespin, 'axespin', false, extra);
          if (Math.random() < 0.08 * tl('cyclone', 'specA2')) hitEnemy(o, BASE_DMG.axespin, 'axespin', false, extra);
          bzVuln(o, 0.03 * tl('cyclone', 'specB2'));
          if (hasUlt('rush')) bzKnock(o, P.x, P.y, 30 * ultA('rush'));
        }
      }
      if (G.bzSpin <= 0) {
        G.bzSpin = 0;
        if (s && hasUlt('axespin')) { const rr = 180 * ultA('axespin'); for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) <= rr + o.r) hitEnemy(o, BASE_DMG.axespin * 3, 'axespin', false, bzExtra('axespin')); addRing(P.x, P.y, r, rr, 0.35, '#ff9a3a', 8, true); SFX.play('impact'); shake(3); }
        if (hasUlt('spinM')) G.bzAfterT = 2 * ultA('spinM');
        recalc();
      }
    }
    // 延遲的裂地斬（三重裂）
    for (const d of G.bzdelay) { d.t -= dt; if (d.t <= 0 && !d.done) { d.done = true; if (d.kind === 'quake' && S.quakeslash) { bzQuake(d.ang, 0.6); SFX.play('quake'); } } }
    G.bzdelay = G.bzdelay.filter(d => !d.done);
    // 地裂：每 0.5 秒傷害一次
    for (const c of G.bzclefts) {
      c.t += dt; c.tick -= dt;
      if (c.tick <= 0) {
        c.tick += 0.5;
        const co = Math.cos(c.ang), si = Math.sin(c.ang); G.hitKey = 'quakeslash:cleft';
        for (const o of G.enemies) { if (o.dead || o.under) continue; const dx = o.x - c.x, dy = o.y - c.y, al = dx * co + dy * si, side = Math.abs(-dx * si + dy * co); if (al > -o.r && al < c.len + o.r && side < c.w / 2 + o.r) hitEnemy(o, c.base, 'quakeslash', false, bzExtra('quakeslash')); }
        G.hitKey = null;
      }
    }
    G.bzclefts = G.bzclefts.filter(c => c.t < c.dur);
    // 擲斧：飛出去再飛回來，沿途每 0.2 秒對同一個敵人傷害一次
    for (const a of G.bzaxes) {
      a.t += dt;
      const sp = 520 * dt;
      if (!a.back) { a.x += Math.cos(a.ang) * sp; a.y += Math.sin(a.ang) * sp; a.out -= sp; if (a.out <= 0) a.back = true; }
      else { const dx = P.x - a.x, dy = P.y - 20 - a.y, d = Math.hypot(dx, dy); if (d < 24) { a.done = true; continue; } a.x += dx / d * sp * 1.2; a.y += dy / d * sp * 1.2; }
      for (const o of G.enemies) {
        if (o.dead || o.under || Math.hypot(o.x - a.x, o.y - 14 - a.y + 14) > 34 + o.r) continue;
        if (G.t - (a.hit.get(o) || -9) < 0.2) continue;
        a.hit.set(o, G.t); hitEnemy(o, BASE_DMG.throwaxe, 'throwaxe', false, bzExtra('throwaxe'));
      }
      if (a.t > 4) a.done = true;
    }
    G.bzaxes = G.bzaxes.filter(a => !a.done);
    // 戰意領域
    const z = G.bzField;
    if (z) {
      z.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= z.r + o.r) bzSlow(o, BZ_FIELD_SLOW, 0.3);
      if (z.t >= z.dur) { G.bzField = null; recalc(); }
    }
    for (const c of G.bzcracks) c.t += dt;
    G.bzcracks = G.bzcracks.filter(c => c.t < c.dur);
  },
  draw() {
    const P = G.P, now = G.t;
    const zi = img('fx_berserker_0.webp'), ci = img('fx_berserker_1.webp'), ai = img('fx_berserker_2.webp');
    const z = G.bzField;
    if (z) {
      const k = Math.min(1, z.t / 0.3) * Math.min(1, (z.dur - z.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ready(zi)) { ctx.rotate(now * 0.4); ctx.drawImage(zi, -z.r, -z.r, z.r * 2, z.r * 2); }
      else { ctx.strokeStyle = 'rgba(210,60,60,.9)'; ctx.fillStyle = 'rgba(210,60,60,.15)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 地裂（持續的裂痕）與衝擊波
    const crack = (c, alpha) => {
      ctx.save(); ctx.translate(c.x, c.y + 6); ctx.rotate(c.ang); ctx.globalAlpha = alpha;
      if (ready(ci)) ctx.drawImage(ci, 0, -c.w * 0.6, c.len, c.w * 1.2);
      else { ctx.strokeStyle = '#7a4a1a'; ctx.lineWidth = c.w * 0.3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(c.len, 0); ctx.stroke(); }
      ctx.restore();
    };
    for (const c of G.bzclefts) crack(c, 0.55 * Math.min(1, (c.dur - c.t) / 0.5));
    for (const c of G.bzcracks) crack(c, 1 - c.t / c.dur);
    // 旋風斧：身邊轉的斧頭
    if (G.bzSpin > 0) {
      const s = G.skills.axespin, r = BZ_SPIN_R * G.st.area * (s ? 1 + s.b.area : 1) * (1 + 0.06 * tl('cyclone', 'expand'));
      ctx.save(); ctx.translate(P.x, P.y - 20); ctx.scale(1, 0.75); ctx.rotate(now * 14); ctx.globalAlpha = 0.85;
      if (ready(ai)) ctx.drawImage(ai, -r, -r, r * 2, r * 2);
      else { ctx.strokeStyle = 'rgba(255,160,60,.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 1.4); ctx.stroke(); }
      ctx.restore();
    }
    for (const a of G.bzaxes) {
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(now * 16);
      if (ready(ai)) ctx.drawImage(ai, -34, -34, 68, 68);
      else { ctx.fillStyle = '#c0c4cc'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  },
};
['fx_berserker_0.webp', 'fx_berserker_1.webp', 'fx_berserker_2.webp', 'icon_berserker_basic.webp'].forEach(img);
for (const id of CLS_ORDER.berserker.skills.concat(CLS_ORDER.berserker.saint)) img(SKILLS[id].icon);
