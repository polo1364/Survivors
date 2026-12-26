'use strict';
// 機械師（2026-12-02）：第十三個職業。拿手槍、靠機關打仗，三個流派：砲塔流、炸彈流、無人機流；二轉機械大師、三轉精工總技師。
// 這個檔要在 game.js、ranger.js 之後載入（用到 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性：定時在原地架設自動砲塔。機械大師：可以同時存在兩座。精工總技師：砲塔傷害再提高（吟唱速度、範圍 +10%）。
// 砲塔分三種：'auto'（職業特性，傷害算在普攻）、'mg'（機槍塔卡）、'rail'（軌道砲）。彈藥補給、砲塔精通對 auto 和 mg 都有效。

Object.assign(BASE_CD, cdAdj({ mgturret: 8, grenade: 2.2, mine: 4, drone: 0.6, railgun: 9, carpet: 8, forcefield: 16 }));
Object.assign(BASE_DMG, { mgturret: 5, grenade: 18, mine: 30, drone: 10, railgun: 16, carpet: 16 });
// 2026-12-26 滿級實測輸出是狂戰士的 10 倍，前期只算中上 → 主要調低三轉的軌道砲 35→16、地毯轟炸 30→16；機槍塔 8→5、手榴彈 23→18、地雷 35→30、浮游砲 11→10。
// 2026-12-02 機器人第一輪：25/48（第 4、5 關各 2/8）→ 普攻 9→10、機槍塔 4→6、地雷 25→30、浮游砲 6→9、自動砲塔 3/3/4→4/4/5。第二輪：39/48（第 1 關 7/8、第 6 關 5/8），在其他職業 35～42 的範圍內，定案。
// 2026-12-06 修掉機槍塔多一座的 bug 後重測只剩 31/48（全職業最低，其他 35～46）→ 普攻 10→12、機槍塔 6→7、手榴彈 20→23、地雷 30→35、浮游砲 9→11、磁軌砲 30→35、地毯轟炸 26→30。重測 144 場平均 35/48，還在最低那一群 → 機槍塔再 7→8、自動砲塔 4/4/5→5/5/6。
const EN_BASIC = 12, EN_RANGE = 360, EN_AUTO_CD = 10, EN_AUTO_LIFE = 8, EN_AUTO_DMG = [5, 5, 6], EN_AUTO_CAP = [1, 2, 2], EN_TURRET_GAP = 0.3, EN_TURRET_RANGE = 300, EN_MG_LIFE = 10;
const EN_GRENADE_R = 70, EN_MINE_R = 60, EN_MINE_CAP = 4, EN_BURN_T = 3, EN_BURN = 4, EN_DRONE_RANGE = 320, EN_AREA = [0, 0.05, 0.10], EN_CAST = [0, 0, 0.10];
const EN_RAIL_LIFE = 6, EN_RAIL_GAP = 1.5, EN_FIELD_TIME = 5, EN_FIELD_R = 200;

Object.assign(SKILLS, {
  // ---- 砲塔流 ----
  mgturret: { name: '機槍塔', school: '砲塔流', role: '主攻', icon: 'icon_engineer_s00.webp', desc: `每 ${BASE_CD.mgturret} 秒在原地架設一座持續 ${EN_MG_LIFE} 秒的機槍塔，每 ${EN_TURRET_GAP} 秒射擊最近的敵人，每發 ${BASE_DMG.mgturret} 傷害；同時最多 3 座`, ups: { dmg: 0.2, cdr: 0.05, dur: 1, crit: 0.05 } },
  ammo: { name: '彈藥補給', school: '砲塔流', role: '輔助', needs: 'mgturret', icon: 'icon_engineer_s01.webp', desc: '機槍塔與職業特性的砲塔持續時間 +2 秒', ups: { dur: 0.5 } },
  turretM: { name: '砲塔精通', school: '砲塔流', role: '強化', needs: 'mgturret', icon: 'icon_engineer_s02.webp', desc: '機槍塔與職業特性的砲塔射速 +20%', farLabel: '砲塔射速', ups: { far: 0.04 } },
  heavygun: { name: '重砲', school: '砲塔流', role: '奧義', needs: 'mgturret', icon: 'icon_engineer_s03.webp', desc: '每第 3 座架設的機槍塔改為重砲塔，每發子彈命中後小範圍爆炸（半徑 45，子彈傷害的 60%）', ups: { dmg: 0.1 } },
  // ---- 炸彈流 ----
  grenade: { name: '榴彈', school: '炸彈流', role: '主攻', icon: 'icon_engineer_s10.webp', desc: `拋向一群敵人，落地爆炸，半徑 ${EN_GRENADE_R}，傷害 ${BASE_DMG.grenade}，冷卻 ${BASE_CD.grenade} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  mine: { name: '地雷', school: '炸彈流', role: '輔助', needs: 'grenade', icon: 'icon_engineer_s11.webp', desc: `每 ${BASE_CD.mine} 秒在腳下放一枚地雷，敵人踩到時對半徑 ${EN_MINE_R} 造成 ${BASE_DMG.mine} 傷害；最多同時存在 ${EN_MINE_CAP} 枚`, ups: { dmg: 0.2, cdr: 0.06 } },
  bombM: { name: '炸彈精通', school: '炸彈流', role: '強化', needs: 'grenade', icon: 'icon_engineer_s12.webp', desc: `榴彈與地雷爆炸後留下持續 ${EN_BURN_T} 秒的燃燒區域，每秒 ${EN_BURN} 傷害`, ups: { dmg: 0.2 } },
  cluster: { name: '集束彈', school: '炸彈流', role: '奧義', needs: 'grenade', icon: 'icon_engineer_s13.webp', desc: '榴彈爆炸後分裂成 4 顆小炸彈，各造成 40% 傷害', ups: { dmg: 0.1 } },
  // ---- 無人機流 ----
  drone: { name: '浮游砲', school: '無人機流', role: '主攻', icon: 'icon_engineer_s20.webp', desc: `1 架浮游砲常駐跟隨自己，每 ${BASE_CD.drone} 秒射擊最近的敵人，每發 ${BASE_DMG.drone} 傷害`, ups: { dmg: 0.2, cdr: 0.05, range: 0.1, crit: 0.05 } },
  formation: { name: '編隊', school: '無人機流', role: '輔助', needs: 'drone', icon: 'icon_engineer_s21.webp', desc: '浮游砲數量 +1', ups: { dmg: 0.1 } },
  droneM: { name: '無人機精通', school: '無人機流', role: '強化', needs: 'drone', icon: 'icon_engineer_s22.webp', desc: '浮游砲的子彈可穿透 1 個敵人', ups: { pierce: 1 } },
  hive: { name: '蜂群', school: '無人機流', role: '奧義', needs: 'drone', icon: 'icon_engineer_s23.webp', desc: '浮游砲數量 +2；被浮游砲打中的敵人易傷 10%，持續 2 秒', farLabel: '被浮游砲打中的易傷', ups: { far: 0.02 } },
  // ---- 精工總技師（三轉）專屬 ----
  railgun: { name: '軌道砲', school: '天砲流', role: '主攻', job3: true, icon: 'icon_engineer_t3a.webp', desc: `每 ${BASE_CD.railgun} 秒架設一座巨型砲塔 ${EN_RAIL_LIFE} 秒，每 ${EN_RAIL_GAP} 秒射出一道貫穿整個畫面的光束，傷害 ${BASE_DMG.railgun}`, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 } },
  carpet: { name: '地毯轟炸', school: '天爆流', role: '主攻', job3: true, icon: 'icon_engineer_t3b.webp', desc: `每 ${BASE_CD.carpet} 秒呼叫一排炸彈沿著直線依序落下，共 8 顆，每顆對半徑 80 造成 ${BASE_DMG.carpet} 傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  forcefield: { name: '力場發生器', school: '天翼流', role: '輔助', job3: true, icon: 'icon_engineer_t3c.webp', desc: `每 ${BASE_CD.forcefield} 秒展開跟著自己的力場 ${EN_FIELD_TIME} 秒（半徑 ${EN_FIELD_R}）：裡面的敵人緩速 30%，自己的砲塔與浮游砲射速 +20%`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.mechheart = { name: '機心', tag: '精工總技師被動', job3: true, cls: 'engineer', icon: 'icon_passive_engineer.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.engineer = { skills: ['mgturret', 'ammo', 'turretM', 'heavygun', 'grenade', 'mine', 'bombM', 'cluster', 'drone', 'formation', 'droneM', 'hive'], support: ['ammo', 'mine', 'formation', 'aegis', 'breath', 'daunt', 'stride', 'forcefield'], saint: ['railgun', 'carpet', 'forcefield'] };

function enIs() { return heroClass() === 'engineer'; }
function enSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => enIs() ? mine : prev(), enumerable: true, configurable: true });
}
enSwap(SKILLS.basic, 'icon', 'icon_engineer_basic.webp');
enSwap(SKILLS.basic, 'desc', `用手槍射擊最近的敵人，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），射程 ${EN_RANGE}，傷害 ${EN_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) enSwap(SKILLS[id], 'school', '機械師');
enSwap(SKILLS.aegis, 'name', '能量護盾'); enSwap(SKILLS.aegis, 'icon', 'icon_sup_engineer.webp');
enSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒啟動一層 ${AEGIS_BASE} 點的能量護盾（臨時護盾，先扣這一層，不會疊加）`);
enSwap(PASSIVES.edge, 'name', '槍械修練');

Object.assign(ULTS, {
  mgturret: { name: '雙管', desc: '機槍塔每次同時射擊兩個敵人', icon: 'ult_engineer_1.webp' },
  ammo: { name: '自爆程序', desc: '砲塔消失時爆炸，半徑 90，傷害相當於它 10 發子彈', icon: 'ult_engineer_2.webp' },
  turretM: { name: '過熱', desc: '砲塔存在的最後 3 秒射速加倍', icon: 'ult_engineer_3.webp' },
  grenade: { name: '黏性炸彈', desc: '榴彈黏在打中的第一個敵人身上，1 秒後爆炸，傷害 +50%', icon: 'ult_engineer_4.webp' },
  mine: { name: '雷區', desc: '每次一口氣放 2 枚地雷，數量上限提高到 6 枚', icon: 'ult_engineer_5.webp' },
  bombM: { name: '燃油', desc: '燃燒區域的半徑加大 40%', icon: 'ult_engineer_6.webp' },
  drone: { name: '聚焦', desc: '所有浮游砲集中打同一個敵人，每架傷害 +25%', icon: 'ult_engineer_7.webp' },
  formation: { name: '護航', desc: '每架浮游砲讓自己受到的傷害減少 3%', icon: 'ult_engineer_8.webp' },
  droneM: { name: '光束砲', desc: '浮游砲每第 5 發改成貫穿到底的光束，傷害 3 倍', icon: 'ult_engineer_9.webp' },
});
enSwap(ULTS.basic, 'name', '穿甲彈'); enSwap(ULTS.basic, 'desc', '每第 4 發普攻穿透所有敵人，傷害 2 倍'); enSwap(ULTS.basic, 'icon', 'ult_engineer_0.webp');
enSwap(ULT_EVERY, 'basic', 4);

// 護航：每架浮游砲減傷 3%（包在原本的受傷函式外面）
const enHurtBase = hurtPlayer;
hurtPlayer = function (amount, magic) {
  if (!enIs() || !G || !G.P || !hasUlt('formation')) return enHurtBase(amount, magic);
  return enHurtBase(amount * Math.max(0.5, 1 - 0.03 * ultA('formation') * (G.endrones ? G.endrones.length : 0)), magic);
};

// ---------- 小工具 ----------
function enExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.engineer.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'railgun') v += 0.10 * tl('turret3', 'sig');
  if (id === 'carpet') v += 0.10 * tl('bomb3', 'sig');
  return v;
}
function enVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function enSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
function enNear(x, y, r) { return G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - x, o.y - y) <= r + o.r); }
function enHeal(v) { const P = G.P; if (v <= 0 || P.hp >= G.st.maxHp) return; P.hp = Math.min(G.st.maxHp, P.hp + v); }
// 離 (x, y) 最近的 n 個敵人
function enClosest(x, y, range, n, skip) {
  const list = [];
  for (const o of G.enemies) { if (o.dead || o.under || (skip && skip.has(o))) continue; const d = Math.hypot(o.x - x, o.y - y) - o.r; if (d <= range) { o.enD = d; list.push(o); } }
  list.sort((a, b) => a.enD - b.enD); list.length = Math.min(list.length, n);
  return list;
}
// 射速倍率：砲塔精通、力場
function enRate(turret) {
  const S = G.skills; let k = 1;
  if (turret && S.turretM) k += (0.20 + S.turretM.b.far) * (1 + talentEff('turretM'));
  if (G.enField) k += 0.20;
  return k;
}
function enTurretLife(base) { const S = G.skills; return base + (S.ammo ? (2 + S.ammo.b.dur) * (1 + talentEff('ammo')) : 0); }
function enTurret(kind, x, y) {
  const S = G.skills, P = G.P;
  const t = { kind, x, y, t: 0, cd: 0.3, ang: 0, heavy: false };
  if (kind === 'auto') { t.life = enTurretLife(EN_AUTO_LIFE); t.id = 'basic'; t.dmg = EN_AUTO_DMG[Math.min(2, P.job)]; }
  else if (kind === 'mg') {
    t.life = enTurretLife(EN_MG_LIFE + S.mgturret.b.dur); t.id = 'mgturret'; t.dmg = BASE_DMG.mgturret;
    if (S.heavygun && ++G.enTurretN >= 3) { G.enTurretN = 0; t.heavy = true; }
  } else { t.life = EN_RAIL_LIFE + S.railgun.b.dur; t.id = 'railgun'; t.dmg = BASE_DMG.railgun; t.cd = 0.5; }
  G.enturrets.push(t);
  const cap = kind === 'auto' ? EN_AUTO_CAP[Math.min(2, P.job)] : kind === 'mg' ? 3 : 1;
  const same = G.enturrets.filter(o => o.kind === kind && !o.gone);
  if (same.length > cap) enTurretEnd(same[0], true);
  addRing(x, y, 30, 8, 0.3, '#d8b060', 5); SFX.play('deploy');
}
function enTurretEnd(t, quiet) {
  if (t.gone) return;
  t.gone = true;
  if (t.kind !== 'rail' && hasUlt('ammo') && G.skills[t.id]) {
    const r = 90 * G.st.area * ultA('ammo');
    for (const o of enNear(t.x, t.y, r)) hitEnemy(o, t.dmg * 10, t.id, false, enExtra(t.id));
    addRing(t.x, t.y, 10, r, 0.35, '#f0a040', 9); addParts(t.x, t.y - 10, 12, '#ffc870', 280, 0.4, 5); SFX.play('blast'); shake(2);
  } else if (!quiet) addParts(t.x, t.y - 10, 6, '#b8a070', 160, 0.3, 3);
}
// 爆炸（榴彈、地雷、小炸彈）。ratio：傷害倍率；id：算在哪一招
function enBoom(x, y, r, base, id, small) {
  if (typeof BattleCanvas !== 'undefined' && id === 'mine') addFx('fx_engineer_1.webp', x, y, r * 2, 0, 0.3, false, 0, 'mine');
  const S = G.skills, ex = enExtra(id), hit = enNear(x, y, r);
  hitFresh(id);   // 每一顆各算各的名額
  for (const o of hit) { hitEnemy(o, base, id, false, ex); if (!o.dead && id === 'grenade') enVuln(o, 0.03 * tl('bomb', 'specB2')); }
  addRing(x, y, r * 0.2, r, 0.3, '#f08a3a', small ? 6 : 9); addParts(x, y - 8, small ? 6 : 12, '#ffc060', 260, 0.4, small ? 4 : 5);
  SFX.play(small ? 'pop' : 'blast'); if (!small) shake(2);
  if (S.bombM && S.grenade && !small && id !== 'carpet') G.enburns.push({ x, y, r: r * 0.9 * (hasUlt('bombM') ? 1.4 * ultA('bombM') : 1), t: 0, dur: EN_BURN_T, tick: 0.5 });
  return hit;
}
function enGrenadeBoom(x, y, mult) {
  const S = G.skills, s = S.grenade;
  if (!s) return;
  const r = EN_GRENADE_R * G.st.area * (1 + s.b.area) * (1 + 0.06 * tl('bomb', 'expand'));
  const hit = enBoom(x, y, r, BASE_DMG.grenade * mult, 'grenade', false);
  if (s.cd > 0 && tl('bomb', 'haste')) s.cd = Math.max(0, s.cd - cooldown('grenade') * 0.01 * tl('bomb', 'haste') * Math.min(10, hit.length));
  if (S.cluster) {
    const k = 0.40 * (1 + S.cluster.b.dmg) * (1 + talentEff('cluster'));
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + rand(0, 1.5), d = r * 1.1; G.enlobs.push({ sx: x, sy: y, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8, t: 0, dur: 0.35, kind: 'mini', mult: mult * k, r: r * 0.6 }); }
  }
}
function enDroneCount() { const S = G.skills; return S.drone ? 1 + (S.formation ? 1 : 0) + (S.hive ? 2 : 0) : 0; }
function enBullet(x, y, ang, o) { G.enshots.push(Object.assign({ x, y, ang, left: 420, hit: new Set(), v: 900, hits: 1 }, o)); }
function enBeam(x, y, ang, base, id, w) {
  const ca = Math.cos(ang), sa = Math.sin(ang), ex = enExtra(id), len = 1100;
  for (const o of G.enemies) {
    if (o.dead || o.under) continue;
    const dx = o.x - x, dy = o.y - y, along = dx * ca + dy * sa;
    if (along < -o.r || along > len || Math.abs(dy * ca - dx * sa) > w + o.r) continue;
    hitEnemy(o, base, id, false, ex);
  }
  G.enbeams.push({ x, y, ang, len, w, t: 0 });
}

CLS_HOOK.engineer = {
  start() {
    G.enturrets = []; G.enshots = []; G.enlobs = []; G.enmines = []; G.enburns = []; G.endrones = []; G.enbeams = []; G.ensticky = []; G.encarpet = []; G.enField = null;
    G.enAutoT = 2; G.enTurretN = 0; G.enKills = 0;
    for (const [br, id] of [['turret', 'mgturret'], ['bomb', 'grenade'], ['wing', 'drone']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  // 數值：和法師一樣，傷害吃魔法傷害、冷卻吃吟唱速度；拿掉劍士的固定傷害加成。
  stats(st) {
    const P = G.P, a = P.attrs, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, gs = k => G.gear.stats[k] || 0;
    const dmg = 0.02 * (tl('turret', 'specA') + tl('bomb', 'specB') + tl('wing', 'specB')) + advSum('turret', 'stat', ADV_STAT.turret[1], ADV_STAT.turret[2]) + 0.015 * tl('turret3', 'extra') * ownedIn('主動') - flat;
    st.magic += dmg + itemValue('sword');
    st.phys = st.magic;
    st.atkSpeed = Math.min(2, st.atkSpeed - a.agility * 0.01 - gs('atkSpeed') + a.intelligence * 0.01 + gs('cast') + EN_CAST[Math.min(2, j)] + 0.02 * (tl('turret', 'specB') + tl('bomb', 'specA') + tl('bomb2', 'sig')));
    st.crit = Math.min(0.6, st.crit + advSum('bomb', 'stat', ADV_STAT.bomb[1], ADV_STAT.bomb[2]) + 0.03 * passive('mechheart') + (P.focus ? 0.08 * tl('turret', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('turret2', 'sig') + 0.08 * tl('bomb3', 'extra') + 0.10 * passive('mechheart'));
    st.maxHp *= 1 + advSum('wing', 'stat', ADV_STAT.wing[1], ADV_STAT.wing[2]);
    st.def += Math.round(a.spirit * 0.5);
    st.area *= 1 + EN_AREA[Math.min(2, j)];
    const sp = CLASS_DEF.engineer.speed;
    st.speed = st.speed * sp / 200 + sp * (0.015 * tl('wing', 'specA') + 0.03 * tl('wing2', 'sig') + (P.moving ? 0.03 * tl('wing', 'affinity') : 0));
  },
  kill(e) {
    const P = G.P, lv = tl('bomb', 'affinity');
    if (lv && ++G.enKills >= 20) { G.enKills = 0; const v = G.st.maxHp * 0.02 * lv; enHeal(v); G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：手槍。終極技「穿甲彈」：每第 4 發穿透所有敵人、傷害 2 倍。
    s = S.basic;
    if (s.cd <= 0) {
      const range = EN_RANGE * (1 + s.b.area);
      if ((e = nearest(range))) {
        const ap = s.ult && ultTick('basic');
        for (const o of enClosest(P.x, P.y, range, basicTargets())) {
          const ang = Math.atan2(o.y - 14 - (P.y - 22), o.x - P.x);
          enBullet(P.x + Math.cos(ang) * 16, P.y - 22 + Math.sin(ang) * 16, ang, { id: 'basic', dmg: EN_BASIC * (ap ? 2 : 1), left: ap ? 900 : range + 30, hits: ap ? Infinity : 1, ap });
        }
        SFX.play('gunshot'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 職業特性：定時在原地架設自動砲塔
    G.enAutoT -= dt * (1 + st.atkSpeed);
    if (G.enAutoT <= 0 && nearest(420)) { G.enAutoT = EN_AUTO_CD; enTurret('auto', P.x + rand(-16, 16), P.y + rand(-10, 10)); }
    // 機槍塔
    if ((s = S.mgturret) && s.cd <= 0 && nearest(420)) {
      enTurret('mg', P.x, P.y);
      if (Math.random() < 0.08 * tl('turret', 'specA2')) enTurret('mg', P.x + rand(-60, 60), P.y + rand(-40, 40));
      s.cd = cooldown('mgturret');
    }
    // 榴彈；黏性炸彈：黏在最近的敵人身上 1 秒後爆炸
    if ((s = S.grenade) && s.cd <= 0 && (e = rgDensest(400, 80))) {
      if (hasUlt('grenade')) G.enlobs.push({ sx: P.x, sy: P.y - 20, x: e.x, y: e.y, t: 0, dur: 0.3, kind: 'sticky', target: e, mult: 1.5 });
      else G.enlobs.push({ sx: P.x, sy: P.y - 20, x: e.x, y: e.y, t: 0, dur: 0.45, kind: 'grenade', mult: 1 });
      if (Math.random() < 0.08 * tl('bomb', 'specA2')) G.enlobs.push({ sx: P.x, sy: P.y - 20, x: e.x + rand(-70, 70), y: e.y + rand(-50, 50), t: 0, dur: 0.5, kind: 'grenade', mult: 1 });
      SFX.play('lob'); s.cd = cooldown('grenade'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
    // 地雷
    if ((s = S.mine) && s.cd <= 0) {
      const n = hasUlt('mine') ? 2 : 1, cap = hasUlt('mine') ? 6 : EN_MINE_CAP;
      for (let i = 0; i < n; i++) G.enmines.push({ x: P.x + (i ? rand(-40, 40) : 0), y: P.y + (i ? rand(-30, 30) : 0), t: 0 });
      while (G.enmines.length > cap) G.enmines.shift();
      s.cd = cooldown('mine');
    }
    // ---- 精工總技師專屬 ----
    if ((s = S.railgun) && s.cd <= 0 && nearest(460)) { enTurret('rail', P.x, P.y); s.cd = cooldown('railgun'); }
    if ((s = S.carpet) && s.cd <= 0 && (e = rgDensest(420, 120))) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x), r = 80 * st.area * (1 + s.b.area);
      for (let i = 0; i < 8; i++) { const d = (i - 3.5) * 70; G.encarpet.push({ x: e.x + Math.cos(ang) * d, y: e.y + Math.sin(ang) * d, t: -i * 0.12, dur: 0.4, r }); }
      SFX.play('lob'); s.cd = cooldown('carpet'); P.atkT = 0;
    }
    if ((s = S.forcefield) && s.cd <= 0 && nearest(EN_FIELD_R)) {
      G.enField = { t: 0, dur: EN_FIELD_TIME + s.b.dur + 0.6 * tl('wing3', 'sig'), r: EN_FIELD_R * st.area * (1 + s.b.area) };
      SFX.play('deploy'); s.cd = cooldown('forcefield'); addRing(P.x, P.y, 20, G.enField.r, 0.5, '#6ac0f0', 6, true);
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('deploy'); addRing(P.x, P.y, 14, 64, 0.45, '#8ad0f8', 7, true); addParts(P.x, P.y - 20, 10, '#d8f0ff', 180, 0.5, 4); }
    }
    if ((s = S.breath)) {
      if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
        const v = st.maxHp * (BREATH_BASE + s.b.heal); enHeal(v); s.cd = cooldown('breath'); SFX.play('heal');
        G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); addRing(P.x, P.y, 10, 50, 0.5, '#8fe08a', 6, true); addParts(P.x, P.y - 10, 12, '#b8f2a8', 140, 0.7, 4);
      }
    }
    if ((s = S.daunt)) {
      if (s.cd <= 0) {
        const r = 160 * st.area * (1 + s.b.area); let any = false;
        for (const o of G.enemies) { if (o.dead || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue; stunEnemy(o, DAUNT_STUN); o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, DAUNT_VULN + s.b.vuln); o.vulnT = 4; any = true; }
        if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#e0b03a', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(255,230,140,.8)', 4); shake(3); }
      }
    }
    if ((s = S.stride)) {
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#d8e8f0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    // ---- 砲塔 ----
    for (const t of G.enturrets) {
      if (t.gone) continue;
      t.t += dt;
      if (t.t >= t.life) { enTurretEnd(t); continue; }
      if (!G.skills[t.id]) continue;
      let rate = enRate(t.kind !== 'rail') * (1 + st.atkSpeed);
      if (t.kind !== 'rail' && hasUlt('turretM') && t.life - t.t <= 3 * ultA('turretM')) rate *= 2;
      t.cd -= dt * rate;
      if (t.cd > 0) continue;
      if (t.kind === 'rail') {
        const e = rgDensest(520, 100) || enClosest(t.x, t.y, 700, 1)[0];
        if (!e) { t.cd = 0.2; continue; }
        t.cd = EN_RAIL_GAP; t.ang = Math.atan2(e.y - t.y, e.x - t.x);
        enBeam(t.x, t.y - 26, t.ang, t.dmg, 'railgun', 26); SFX.play('laser'); shake(3);
        continue;
      }
      const range = EN_TURRET_RANGE * (1 + 0.06 * tl('turret', 'expand'));
      const list = enClosest(t.x, t.y, range, t.kind === 'mg' && hasUlt('mgturret') ? 2 : 1);
      if (!list.length) { t.cd = 0.1; continue; }
      t.cd = EN_TURRET_GAP;
      for (const o of list) {
        const ang = Math.atan2(o.y - 14 - (t.y - 22), o.x - t.x);
        t.ang = ang;
        enBullet(t.x + Math.cos(ang) * 18, t.y - 22 + Math.sin(ang) * 18, ang, { id: t.id, dmg: t.dmg, left: range + 60, heavy: t.heavy, turret: t.kind, hits: 1 + (t.id === 'mgturret' ? hitMore('mgturret') : 0) });
      }
      SFX.play('turret');
    }
    G.enturrets = G.enturrets.filter(t => !t.gone);
    // ---- 浮游砲：跟著自己繞圈，各自射擊 ----
    const want = enDroneCount();
    while (G.endrones.length < want) G.endrones.push({ x: P.x, y: P.y - 60, cd: rand(0.1, 0.6), n: 0, ang: 0 });
    if (G.endrones.length > want) G.endrones.length = want;
    const sd = S.drone;
    if (sd) {
      const range = EN_DRONE_RANGE * (1 + sd.b.range) * (1 + 0.06 * tl('wing', 'expand'));
      const focus = hasUlt('drone') ? enClosest(P.x, P.y, range, 1)[0] : null;
      G.endrones.forEach((d, i) => {
        const a = G.t * 1.6 + i / Math.max(1, want) * Math.PI * 2, tx = P.x + Math.cos(a) * 52, ty = P.y - 58 + Math.sin(a) * 18;
        d.x += (tx - d.x) * Math.min(1, dt * 8); d.y += (ty - d.y) * Math.min(1, dt * 8);
        d.cd -= dt * enRate(false) * (1 + st.atkSpeed) / (1 - Math.min(0.6, sd.b.cdr));
        if (d.cd > 0) return;
        const e = focus && !focus.dead ? focus : enClosest(d.x, d.y + 40, range, 1)[0];
        if (!e) { d.cd = 0.1; return; }
        d.cd = BASE_CD.drone * (1 - advOf('drone', 'tempo'));
        const ang = Math.atan2(e.y - 14 - d.y, e.x - d.x), k = (focus ? 1 + 0.25 * ultA('drone') : 1) * (1 + (S.formation ? S.formation.b.dmg : 0)) * (S.formation && i === want - 1 ? 1 + talentEff('formation') : 1);
        d.ang = ang;
        if (hasUlt('droneM') && ++d.n >= 5 / ultHaste('droneM') - 1e-6) { d.n -= 5 / ultHaste('droneM'); enBeam(d.x, d.y, ang, BASE_DMG.drone * 3 * k * (1 + talentEff('droneM')), 'drone', 12); SFX.play('laser'); }
        else {
          enBullet(d.x, d.y, ang, { id: 'drone', dmg: BASE_DMG.drone * k, left: range + 80, hits: hitShown('drone'), drone: true, v: 760 });
          if (Math.random() < 0.08 * tl('wing', 'specA2')) enBullet(d.x, d.y, ang + rand(-0.2, 0.2), { id: 'drone', dmg: BASE_DMG.drone * k, left: range + 80, hits: 1, drone: true, v: 760 });
          SFX.play('pew');
        }
      });
    }
    // ---- 子彈 ----
    for (const b of G.enshots) {
      const step = b.v * dt;
      b.x += Math.cos(b.ang) * step; b.y += Math.sin(b.ang) * step; b.left -= step;
      for (const o of G.enemies) {
        if (o.dead || o.under || b.hit.has(o) || Math.hypot(o.x - b.x, o.y - 14 - b.y) > 9 + o.r) continue;
        b.hit.add(o);
        if (G.skills[b.id]) {
          hitEnemy(o, b.dmg * (b.drone && b.hit.size > 1 ? 1 + talentEff('droneM') : 1), b.id, false, enExtra(b.id));
          if (b.heavy && S.mgturret) { const r = 45 * st.area, k = 0.6 * (1 + (S.heavygun ? S.heavygun.b.dmg : 0)) * (1 + talentEff('heavygun')); for (const q of enNear(o.x, o.y, r)) if (q !== o) hitEnemy(q, b.dmg * k, b.id, false, enExtra(b.id)); addRing(o.x, o.y - 10, 4, r, 0.2, '#f0a040', 5); }
          if (!o.dead) {
            if (b.turret === 'mg') enVuln(o, 0.03 * tl('turret', 'specB2'));
            if (b.drone) { enVuln(o, 0.03 * tl('wing', 'specB2')); if (S.hive) enVuln(o, (0.10 + S.hive.b.far) * (1 + talentEff('hive')), 2); }
          }
          if (b.turret === 'mg' && S.mgturret.cd > 0 && tl('turret', 'haste')) S.mgturret.cd = Math.max(0, S.mgturret.cd - 0.02 * tl('turret', 'haste'));
          if (b.drone && tl('wing', 'haste')) for (const d of G.endrones) d.cd -= 0.004 * tl('wing', 'haste');
        }
        if (--b.hits <= 0) { b.left = 0; break; }
      }
    }
    G.enshots = G.enshots.filter(b => b.left > 0);
    // ---- 拋出去的炸彈 ----
    for (const l of G.enlobs) {
      l.t += dt;
      if (l.kind === 'sticky' && l.target && !l.target.dead) { l.x = l.target.x; l.y = l.target.y; }
      if (l.t < l.dur || l.done) continue;
      l.done = true;
      if (l.kind === 'grenade') enGrenadeBoom(l.x, l.y, l.mult);
      else if (l.kind === 'mini') { if (S.grenade) enBoom(l.x, l.y, l.r, BASE_DMG.grenade * l.mult, 'grenade', true); }
      else G.ensticky.push({ target: l.target, x: l.x, y: l.y, t: 0, mult: l.mult });
    }
    G.enlobs = G.enlobs.filter(l => !l.done);
    for (const k of G.ensticky) {
      k.t += dt;
      if (k.target && !k.target.dead) { k.x = k.target.x; k.y = k.target.y; }
      if (k.t >= 1 && !k.done) { k.done = true; enGrenadeBoom(k.x, k.y, k.mult); }
    }
    G.ensticky = G.ensticky.filter(k => !k.done);
    // ---- 地雷 ----
    const sm = S.mine;
    for (const m of G.enmines) {
      m.t += dt;
      if (m.t < 0.4 || !sm) continue;
      for (const o of G.enemies) {
        if (o.dead || o.under || Math.hypot(o.x - m.x, o.y - m.y) > 18 + o.r) continue;
        m.done = true; enBoom(m.x, m.y, EN_MINE_R * st.area, BASE_DMG.mine * (1 + talentEff('mine')), 'mine', false); break;
      }
    }
    G.enmines = G.enmines.filter(m => !m.done);
    // ---- 燃燒區域 ----
    for (const f of G.enburns) {
      f.t += dt; f.tick -= dt;
      if (f.tick <= 0) { f.tick += 0.5; if (S.grenade && S.bombM) for (const o of enNear(f.x, f.y, f.r)) hitEnemy(o, EN_BURN * 0.5 * (1 + S.bombM.b.dmg) * (1 + talentEff('bombM')), 'grenade', false, enExtra('grenade')); }
    }
    G.enburns = G.enburns.filter(f => f.t < f.dur);
    // ---- 地毯轟炸 ----
    for (const c of G.encarpet) {
      c.t += dt;
      if (c.t >= c.dur && !c.done) { c.done = true; if (S.carpet) enBoom(c.x, c.y, c.r, BASE_DMG.carpet, 'carpet', false); }
    }
    G.encarpet = G.encarpet.filter(c => !c.done);
    // ---- 力場 ----
    const f = G.enField;
    if (f) {
      f.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= f.r + o.r) enSlow(o, 0.7, 0.3);
      if (f.t >= f.dur) G.enField = null;
    }
    for (const b of G.enbeams) b.t += dt;
    G.enbeams = G.enbeams.filter(b => b.t < 0.22);
  },
  draw() {
    const P = G.P, now = G.t;
    const fi = img('fx_engineer_0.webp'), ti = img('fx_engineer_1.webp'), di = img('fx_engineer_2.webp');
    // 力場
    const f = G.enField;
    if (f) {
      const k = Math.min(1, f.t / 0.3) * Math.min(1, (f.dur - f.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ready(fi)) { ctx.rotate(now * 0.2); ctx.drawImage(fi, -f.r, -f.r, f.r * 2, f.r * 2); }
      else { ctx.strokeStyle = 'rgba(106,192,240,.9)'; ctx.fillStyle = 'rgba(106,192,240,.15)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 燃燒區域
    for (const b of G.enburns) {
      const k = Math.min(1, (b.dur - b.t) / 0.5);
      ctx.save(); ctx.globalAlpha = 0.28 * k; ctx.fillStyle = '#f07a2a';
      ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r, b.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.6 * k; ctx.fillStyle = '#ffc040';
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + b.x, rr = b.r * 0.55, h = 10 + 6 * Math.sin(now * 9 + i * 2); ctx.beginPath(); ctx.moveTo(b.x + Math.cos(a) * rr - 5, b.y + Math.sin(a) * rr * 0.72); ctx.lineTo(b.x + Math.cos(a) * rr, b.y + Math.sin(a) * rr * 0.72 - h); ctx.lineTo(b.x + Math.cos(a) * rr + 5, b.y + Math.sin(a) * rr * 0.72); ctx.fill(); }
      ctx.restore();
    }
    // 地雷
    for (const m of G.enmines) {
      const k = Math.min(1, m.t / 0.3);
      if (ctx.skillFrame) { ctx.skillFrame(ti.file, 5, m.x, m.y - 9, 60, Math.floor(k * 2)); continue; }
      ctx.save(); ctx.translate(m.x, m.y); ctx.scale(k, 0.65 * k);
      ctx.fillStyle = '#5a5f66'; ctx.strokeStyle = '#1a1c20'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = Math.floor(now * 3 + m.x) % 2 ? '#ff5040' : '#8a2a20'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // 地毯轟炸：落點與落下的炸彈
    for (const c of G.encarpet) {
      if (c.t < -0.3) continue;
      const k = Math.max(0, c.t) / c.dur;
      ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#f08a3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r, c.r * 0.72, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      if (c.t >= 0) { ctx.save(); ctx.translate(c.x, c.y - 10 - (1 - k) * 260); ctx.fillStyle = '#3a3f48'; ctx.strokeStyle = '#101216'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e04030'; ctx.fillRect(-8, -16, 16, 5); ctx.restore(); }
    }
    // 砲塔
    for (const t of G.enturrets) {
      const k = Math.min(1, t.t / 0.25) * Math.min(1, (t.life - t.t) / 0.25), sz = (t.kind === 'rail' ? 96 : t.heavy ? 64 : t.kind === 'auto' ? 46 : 54) * k;
      ctx.save(); ctx.translate(t.x, t.y);
      if (Math.cos(t.ang) < 0) ctx.scale(-1, 1);
      if (ctx.skillFrame) {
        const slot = t.kind === 'rail' ? 14 : t.heavy ? 10 : 1;
        ctx.translate(0, -sz * 0.32);
        ctx.rotate(Math.atan2(Math.sin(t.ang), Math.abs(Math.cos(t.ang))) + (slot === 10 ? 0.56 : 0));
        ctx.skillFrame(ti.file, slot, 0, 0, sz * 1.32);
      } else if (ready(ti)) ctx.drawImage(ti, -sz / 2, -sz * 0.82, sz, sz);
      else { ctx.fillStyle = '#c8a050'; ctx.strokeStyle = '#2a2010'; ctx.lineWidth = 2.5; ctx.fillRect(-sz * 0.2, -sz * 0.6, sz * 0.4, sz * 0.4); ctx.strokeRect(-sz * 0.2, -sz * 0.6, sz * 0.4, sz * 0.4); ctx.fillRect(0, -sz * 0.48, sz * 0.5, sz * 0.12); }
      ctx.restore();
      if (t.heavy || t.kind === 'rail') { ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = t.kind === 'rail' ? '#6ad0ff' : '#f0a040'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(t.x, t.y, sz * 0.45, sz * 0.2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    }
    // 拋物線上的炸彈、黏住的炸彈
    for (const l of G.enlobs) {
      const k = Math.min(1, l.t / l.dur), x = l.sx + (l.x - l.sx) * k, y = l.sy + (l.y - l.sy) * k - Math.sin(k * Math.PI) * (l.kind === 'mini' ? 30 : 70), r = l.kind === 'mini' ? 6 : 9;
      if (ctx.skillFrame) { ctx.skillFrame(ti.file, 4, x, y - 8, r * 5, Math.min(11, Math.floor(k * 12))); continue; }
      ctx.save(); ctx.fillStyle = '#2e3238'; ctx.strokeStyle = '#0c0e10'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y - 8, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.arc(x + r * 0.7, y - 8 - r, 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const s of G.ensticky) {
      ctx.save(); ctx.fillStyle = Math.floor(s.t * 10) % 2 ? '#ff5040' : '#2e3238'; ctx.strokeStyle = '#0c0e10'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(s.x, s.y - 22, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // 浮游砲
    for (const d of G.endrones) {
      ctx.save(); ctx.translate(d.x, d.y + Math.sin(now * 5 + d.x) * 2);
      if (Math.cos(d.ang) < 0) ctx.scale(-1, 1);
      if (ctx.skillFrame) ctx.skillFrame(di.file, 7, 0, 0, 49);
      else if (ready(di)) ctx.drawImage(di, -19, -19, 38, 38);
      else { ctx.fillStyle = '#7ac8f0'; ctx.strokeStyle = '#10283a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 子彈
    for (const b of G.enshots) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang);
      ctx.strokeStyle = b.drone ? '#8adcff' : b.ap ? '#fff0a0' : '#ffd870'; ctx.lineWidth = b.ap || b.heavy ? 5 : 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(4, 0); ctx.stroke();
      ctx.restore();
    }
    // 光束
    for (const b of G.enbeams) {
      const k = 1 - b.t / 0.22;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang); ctx.globalAlpha = 0.85 * k; ctx.lineCap = 'round';
      ctx.strokeStyle = '#6ad0ff'; ctx.lineWidth = b.w * 1.2 * k + 2; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(b.len, 0); ctx.stroke();
      ctx.strokeStyle = '#f0fbff'; ctx.lineWidth = b.w * 0.45 * k + 1; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(b.len, 0); ctx.stroke();
      ctx.restore();
    }
  },
};
['fx_engineer_0.webp', 'fx_engineer_1.webp', 'fx_engineer_2.webp', 'icon_engineer_basic.webp'].forEach(img);
for (const id of CLS_ORDER.engineer.skills.concat(CLS_ORDER.engineer.saint)) img(SKILLS[id].icon);
