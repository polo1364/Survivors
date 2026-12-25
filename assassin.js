'use strict';
// 刺客（2026-12-01）：第四個職業。拿匕首的近戰爆擊職業，三個流派：暗殺流、毒刃流、殘影流；二轉影刃、三轉幽夜行者。
// 這個檔要在 game.js、ranger.js、mage.js 之後載入（用到 ranger.js 的 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性：對滿血的敵人必定爆擊；影刃：擊殺敵人後的下一次攻擊必定爆擊；幽夜行者：爆擊傷害再提高。
// 數值是對著劍士用機器人調的起始值（原專案的數字放大約兩倍，和前三個職業同一個比例）。

Object.assign(BASE_CD, cdAdj({ ambush: 3.2, pblade: 1.5, shadowbury: 8, fangdance: 7, nightveil: 16 }));
// 2026-12-01 機器人第一輪：48 場贏 45 場、新角色輸出是劍士的 2.7 倍，影襲佔六成（滿血必爆＋範圍）。
// 影襲 44→20（之後調回 28）、旁邊被波及的敵人只受一半；毒刃 10→8、殘影 20→14、普攻 10→9；爆擊傷害的特性 10/15/25% → 5/10/15%。
// 第二輪：32/48，偏弱，後期輸出只有劍士的一半 → 影襲 20→28、毒刃 8→9、中毒 2→2.5、殘影 14→17、影葬 30→46、毒牙亂舞 18→28；爆擊傷害特性 8/12/20%。
Object.assign(BASE_DMG, { ambush: 28, pblade: 9, poison: 2.5, miasma: 3, shade: 17, shadowbury: 46, fangdance: 28 });
const AS_BASIC = 9, AS_RANGE = 64, AS_AMBUSH_RANGE = 260, AS_AMBUSH_R = 60, AS_PBLADE_R = 84, AS_PSN_TIME = 4, AS_SHADE_DIST = 150, AS_SHADE_RANGE = 220, AS_SHADE_WAIT = 2.5;   // AS_SHADE_WAIT：有影陣時，殘影最多等這麼久湊滿 3 個
const AS_CRITDMG = [0.08, 0.12, 0.20], AS_ASPD = 0.10, AS_DODGE = [0.06, 0.08, 0.10];   // 第三輪：輸出夠了但 48 場死 14 場（生命最少）→ 天生多一點迴避
//   // 職業特性：爆擊傷害（刺客、影刃、幽夜行者）、固定的攻擊速度
const AS_VEIL_TIME = 5, AS_VEIL_R = 200, AS_VEIL_SLOW = 0.7, AS_VEIL_DODGE = 0.15;

Object.assign(SKILLS, {
  // ---- 暗殺流 ----
  ambush: { name: '影襲', school: '暗殺流', role: '主攻', icon: 'icon_ambush.webp', desc: `瞬間斬擊最近的敵人（距離 ${AS_AMBUSH_RANGE} 內），對牠造成 ${BASE_DMG.ambush} 傷害，周圍半徑 ${AS_AMBUSH_R} 內的敵人受到一半，冷卻 ${BASE_CD.ambush} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  weak: { name: '弱點', school: '暗殺流', role: '輔助', needs: 'ambush', icon: 'icon_weak.webp', desc: '爆擊傷害 +20%', farLabel: '爆擊傷害', ups: { far: 0.04 } },
  killM: { name: '暗殺精通', school: '暗殺流', role: '強化', needs: 'ambush', icon: 'icon_kill_mastery.webp', desc: '影襲擊殺敵人時，有 40% 機率立刻對下一個最近的敵人再出手一次', farLabel: '再出手的機率', ups: { far: 0.05 } },
  lethal: { name: '致命一擊', school: '暗殺流', role: '奧義', needs: 'ambush', icon: 'icon_lethal.webp', desc: '影襲對生命低於 30% 的敵人造成 3 倍傷害', ups: { dmg: 0.2 } },
  // ---- 毒刃流 ----
  pblade: { name: '毒刃', school: '毒刃流', role: '主攻', icon: 'icon_pblade.webp', desc: `對身前扇形造成 ${BASE_DMG.pblade} 傷害，並讓敵人中毒 ${AS_PSN_TIME} 秒：每 0.5 秒受 ${BASE_DMG.poison} 傷害；冷卻 ${BASE_CD.pblade} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, burn: 0.2 } },
  miasma: { name: '毒霧', school: '毒刃流', role: '輔助', needs: 'pblade', icon: 'icon_miasma.webp', desc: `中毒的敵人死亡時，在原地留下 3 秒的毒霧（半徑 60），裡面的敵人每 0.5 秒受 ${BASE_DMG.miasma} 傷害`, ups: { burn: 0.2, dur: 0.5, area: 0.1 } },
  venomM: { name: '毒刃精通', school: '毒刃流', role: '強化', needs: 'pblade', icon: 'icon_venom_mastery.webp', desc: '中毒可以疊加到 2 層（每層各算一次傷害）', ups: { burn: 0.1 } },
  toxic: { name: '劇毒', school: '毒刃流', role: '奧義', needs: 'pblade', icon: 'icon_toxic.webp', desc: '中毒的傷害在持續期間每秒增加 20%（重新中毒時重算）', ups: { dmg: 0.05 } },
  // ---- 殘影流 ----
  shade: { name: '殘影', school: '殘影流', role: '主攻', icon: 'icon_shade.webp', desc: `每移動 ${AS_SHADE_DIST} 的距離留下一個殘影，1 秒後殘影突刺最近的敵人（距離 ${AS_SHADE_RANGE} 內），造成 ${BASE_DMG.shade} 傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  dashstep: { name: '疾走', school: '殘影流', role: '輔助', needs: 'shade', icon: 'icon_dashstep.webp', desc: '移動速度 +10%', farLabel: '移動速度', ups: { far: 0.02 } },
  shadeM: { name: '殘影精通', school: '殘影流', role: '強化', needs: 'shade', icon: 'icon_shade_mastery.webp', desc: '殘影有 25% 機率突刺兩次', farLabel: '突刺兩次的機率', ups: { far: 0.05 } },
  clone: { name: '影分身', school: '殘影流', role: '奧義', needs: 'shade', icon: 'icon_clone.webp', desc: '殘影突刺後不消失，多停留 3 秒，每秒再突刺一次', ups: { dur: 1, dmg: 0.1 } },
  // ---- 幽夜行者（三轉）專屬：影葬（天殺流）、毒牙亂舞（天毒流）放主動欄；夜幕（天影流）放輔助欄 ----
  shadowbury: { name: '影葬', school: '天殺流', role: '主攻', job3: true, icon: 'icon_shadowbury.webp', desc: `每 ${BASE_CD.shadowbury} 秒瞬間依序斬過附近 5 個敵人，每一刀必定爆擊，造成 ${BASE_DMG.shadowbury} 傷害`, ups: { dmg: 0.2, cdr: 0.05, count: 1 } },
  fangdance: { name: '毒牙亂舞', school: '天毒流', role: '主攻', job3: true, icon: 'icon_fangdance.webp', desc: `每 ${BASE_CD.fangdance} 秒向四周射出一圈 12 把毒刃，每把造成 ${BASE_DMG.fangdance} 傷害、可以穿透 2 個敵人，命中的敵人中毒且層數直接疊滿`, ups: { dmg: 0.2, cdr: 0.05, count: 2 } },
  nightveil: { name: '夜幕', school: '天影流', role: '輔助', job3: true, icon: 'icon_nightveil.webp', desc: `每 ${BASE_CD.nightveil} 秒展開跟著自己的黑幕 ${AS_VEIL_TIME} 秒（半徑 ${AS_VEIL_R}）：裡面的敵人緩速 30%，自己的迴避率 +15%`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.shadowheart = { name: '影心', tag: '幽夜行者被動', job3: true, cls: 'assassin', icon: 'icon_passive_shadowheart.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.assassin = { skills: ['ambush', 'weak', 'killM', 'lethal', 'pblade', 'miasma', 'venomM', 'toxic', 'shade', 'dashstep', 'shadeM', 'clone'], support: ['weak', 'miasma', 'dashstep', 'aegis', 'breath', 'daunt', 'stride', 'nightveil'], saint: ['shadowbury', 'fangdance', 'nightveil'] };

// 同一張卡在刺客身上顯示的名字、圖示與說明。前面的職業可能已經換過，所以要接在它們後面，不能蓋掉。
function asIs() { return heroClass() === 'assassin'; }
function asSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => asIs() ? mine : prev(), enumerable: true, configurable: true });
}
asSwap(SKILLS.basic, 'icon', 'icon_basic_dagger.webp');
asSwap(SKILLS.basic, 'desc', `用匕首快速斬擊身前的敵人，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），傷害 ${AS_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) asSwap(SKILLS[id], 'school', '刺客');
asSwap(SKILLS.aegis, 'name', '影幕'); asSwap(SKILLS.aegis, 'icon', 'icon_sup_shadowveil.webp');
asSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身上凝出一層 ${AEGIS_BASE} 點的影幕（臨時護盾，先扣這一層，不會疊加）`);
asSwap(PASSIVES.edge, 'name', '暗殺修練');

// 終極技：每一張技能卡各一個。
Object.assign(ULTS, {
  ambush: { name: '連影', desc: '影襲出手後，身後留下的影子再斬一次，傷害 50%', icon: 'ult_ambush.webp' },
  weak: { name: '破綻', desc: '被爆擊打中的敵人 3 秒內多受 10% 傷害', icon: 'ult_weak.webp' },
  killM: { name: '連殺', desc: '暗殺精通連續出手的機率提高到 60%，而且可以連續觸發，最多 3 次', icon: 'ult_killM.webp' },
  pblade: { name: '潰毒', desc: '毒刃打中已經中毒的敵人時，直接結算剩餘毒傷的 30%', icon: 'ult_pblade.webp' },
  miasma: { name: '瘴氣', desc: '毒霧裡的敵人緩速 25%', icon: 'ult_miasma.webp' },
  venomM: { name: '三重毒', desc: '中毒可以疊到 3 層', icon: 'ult_venomM.webp' },
  shade: { name: '影陣', desc: `殘影最多等 ${AS_SHADE_WAIT} 秒，湊滿 3 個就一齊突刺，傷害 +50%`, icon: 'ult_shade.webp' },
  dashstep: { name: '無蹤', desc: '持續移動 2 秒後，迴避率 +10%；停下來就消失', icon: 'ult_dashstep.webp' },
  shadeM: { name: '影爆', desc: '殘影突刺後爆炸，對半徑 50 內的敵人造成 60% 傷害', icon: 'ult_shadeM.webp' },
});
asSwap(ULTS.basic, 'name', '背刺'); asSwap(ULTS.basic, 'desc', '每第 4 下普攻必定爆擊，而且傷害是 150%'); asSwap(ULTS.basic, 'icon', 'ult_basic_dagger.webp');

// ---------- 小工具 ----------
function asExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && (b === 'venom' || b === 'shade') && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.assassin.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'shadowbury') v += 0.10 * tl('kill3', 'sig');
  if (id === 'fangdance') v += 0.10 * tl('venom3', 'sig');
  return v;
}
function asNear(x, y, r, skip) { let b = null, bd = r; for (const o of G.enemies) { if (o.dead || o.under || (skip && skip.has(o))) continue; const d = Math.hypot(o.x - x, o.y - y) - o.r; if (d < bd) { bd = d; b = o; } } return b; }
function asMaxStack() { const S = G.skills; return hasUlt('venomM') ? 3 : S.venomM ? 2 : 1; }
// 刺客的一擊：職業特性（滿血必爆、擊殺後必爆）在這裡處理；爆擊時套用「破綻」。回傳 hitEnemy 的結果。
function asHit(e, base, id, force, extra) {
  const P = G.P, full = e.hp >= e.maxHp, kc = P.job >= 1 && G.asKillCrit;
  if (kc) G.asKillCrit = false;
  const res = hitEnemy(e, base, id, force || full || kc, extra);
  if (res && res.crit && !e.dead && hasUlt('weak')) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, 0.10 * ultA('weak')); e.vulnT = Math.max(e.vulnT || 0, 3); }
  return res;
}
// 讓敵人中毒（full：層數直接疊滿）。毒傷算在毒刃名下；沒有毒刃（只有毒牙亂舞）時算在毒牙亂舞名下。
function asPoison(e, full) {
  if (e.dead) return;
  const S = G.skills, max = asMaxStack(), id = S.pblade ? 'pblade' : 'fangdance', up = S.pblade ? S.pblade.b.burn : 0;
  e.psn = full ? max : Math.min(max, (e.psnT > 0 ? e.psn || 0 : 0) + 1);
  e.psnT = AS_PSN_TIME; e.psnAge = 0; e.psnId = id;
  e.psnDps = BASE_DMG.poison * (1 + up + (S.venomM ? S.venomM.b.burn : 0)) * (1 + 0.05 * tl('venom2', 'sig')) * (S.venomM ? 1 + talentEff('venomM') : 1);
  if (!(e.psnTick > 0)) e.psnTick = 0.5;
  if (tl('venom', 'specB2')) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, 1 - 0.05 * tl('venom', 'specB2')); e.slowT = Math.max(e.slowT || 0, AS_PSN_TIME); }   // 麻痺毒
}
function asSlashFx(x1, y1, x2, y2) { G.aslines.push({ x1, y1, x2, y2, t: 0 }); }
// 影襲的一刀：打 e 和牠周圍的敵人。回傳有沒有殺掉 e。
function asAmbushHit(e, ratio, fromX, fromY) {
  const S = G.skills, s = S.ambush, r = AS_AMBUSH_R * G.st.area * (1 + s.b.area), extra = asExtra('ambush');
  const lethal = S.lethal;
  asSlashFx(fromX, fromY - 18, e.x, e.y - e.h * 0.5);
  addFx('fx_slash.webp', e.x, e.y - 18, r * 2, Math.atan2(e.y - fromY, e.x - fromX), 0.2);
  let killed = false;
  for (const o of G.enemies) {
    if (o.dead || o.under || Math.hypot(o.x - e.x, o.y - e.y) > r + o.r) continue;
    const low = lethal && o.hp < o.maxHp * 0.3;
    const res = asHit(o, BASE_DMG.ambush * ratio * (o === e ? 1 : 0.5) * (low ? 3 * (1 + lethal.b.dmg) * (1 + talentEff('lethal')) : 1), 'ambush', false, extra);
    if (res && res.crit && !o.dead && tl('kill', 'specB2')) { o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, 0.04 * tl('kill', 'specB2')); o.vulnT = Math.max(o.vulnT || 0, 3); }   // 碎甲
    if (o === e && o.dead) killed = true;
  }
  return killed;
}
// 殘影突刺：從殘影的位置刺向最近的敵人。回傳有沒有刺到。
function asShadeStab(sh, ratio) {
  const S = G.skills, s = S.shade, range = AS_SHADE_RANGE * G.st.area * (1 + s.b.area) * (1 + 0.10 * tl('shade', 'expand'));
  const e = asNear(sh.x, sh.y, range);
  if (!e) return false;
  const extra = asExtra('shade'), M = S.shadeM;
  const twice = M && Math.random() < (0.25 + M.b.far) * (1 + talentEff('shadeM'));
  sh.face = e.x < sh.x ? -1 : 1; sh.stabT = 0;
  for (let i = 0; i < (twice ? 2 : 1); i++) {
    if (e.dead) break;
    asSlashFx(sh.x, sh.y - 18, e.x, e.y - e.h * 0.5);
    asHit(e, BASE_DMG.shade * ratio, 'shade', false, extra);
    if (!e.dead && tl('shade', 'specB2')) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, 0.03 * tl('shade', 'specB2')); e.vulnT = Math.max(e.vulnT || 0, 3); }   // 影蝕
  }
  // 「攻擊目標」卡：同時刺向旁邊最近的幾隻。
  const more = hitMore('shade'), by = o => Math.hypot(o.x - sh.x, o.y - sh.y);
  if (more) for (const o of G.enemies.filter(o => o !== e && !o.dead && !o.under && by(o) <= range + o.r).sort((a, b) => by(a) - by(b)).slice(0, more)) { asSlashFx(sh.x, sh.y - 18, o.x, o.y - o.h * 0.5); asHit(o, BASE_DMG.shade * ratio, 'shade', false, extra); }
  if (hasUlt('shadeM')) {   // 影爆
    const r = 50 * ultA('shadeM');
    for (const o of G.enemies) if (o !== e && !o.dead && !o.under && Math.hypot(o.x - e.x, o.y - e.y) <= r + o.r) hitEnemy(o, BASE_DMG.shade * ratio * 0.6, 'shade', false, extra);
    addRing(e.x, e.y - 10, 8, r, 0.25, '#7a5fd0', 5);
  }
  if (e.dead && Math.random() < 0.12 * tl('shade', 'specA2')) G.shades.push({ x: e.x, y: e.y, t: 0, face: sh.face });   // 影遁
  SFX.play('stab');
  return true;
}
function asAddShade(x, y) {
  const P = G.P;
  G.shades.push({ x, y, t: 0, face: P.facing });
  if (hasUlt('shade')) {   // 影陣：同時有 3 個還沒出手的殘影，就一齊突刺
    const wait = G.shades.filter(sh => !sh.done);
    if (wait.length >= 3) for (const sh of wait) { sh.done = asShadeStab(sh, 1.5) || sh.done; if (sh.done) { sh.t = 1; sh.next = 2; } }
  }
}

// ---------- 掛點 ----------
CLS_HOOK.assassin = {
  start() {
    G.shades = []; G.aslines = []; G.asclouds = []; G.asknives = []; G.asveil = null; G.asechoes = [];
    G.asDist = 0; G.asShadeN = 0; G.asKills = 0; G.asKillCrit = false; G.asMoveT = 0; G.asGone = false; G.asHs = false;
    if (tl('venom', 'headstart') >= 1) {
      const w = G.skills.pblade = mkSkill(); G.branchGot.venom = true;
      if (tl('venom', 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
    }
  },
  // 數值：拿掉劍士的固定傷害加成，換成刺客的爆擊傷害特性與天賦。
  stats(st) {
    const P = G.P, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, S = G.skills;
    const dmg = 0.02 * (tl('venom', 'specB')) + advSum('venom', 'stat', ADV_STAT.venom[1], ADV_STAT.venom[2]) + 0.015 * tl('venom3', 'extra') * ownedIn('主動')
      + (G.t - G.t0 < 30 ? 0.10 * tl('shade', 'headstart') : 0) - flat;
    st.phys += dmg; st.magic += dmg;
    st.crit = Math.min(0.6, st.crit + 0.01 * tl('kill', 'specB') + advSum('kill', 'stat', ADV_STAT.kill[1], ADV_STAT.kill[2]) + 0.03 * passive('shadowheart') + (P.focus ? 0.08 * tl('kill', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + AS_CRITDMG[Math.min(2, j)] + 0.06 * tl('kill', 'specA') + 0.06 * tl('kill2', 'sig') + 0.08 * tl('kill3', 'extra') + 0.10 * passive('shadowheart')
      + (S.weak ? (0.20 + S.weak.b.far) * (1 + talentEff('weak')) : 0));
    st.atkSpeed = Math.min(2, st.atkSpeed + AS_ASPD + 0.02 * tl('venom', 'specA') + advSum('shade', 'stat', ADV_STAT.shade[1], ADV_STAT.shade[2]));
    st.dodge = Math.min(0.5, st.dodge + AS_DODGE[Math.min(2, j)] + 0.01 * tl('shade', 'specA') + (G.asveil ? AS_VEIL_DODGE : 0) + (G.asGone ? 0.10 : 0));
    const sp = CLASS_DEF.assassin.speed;
    st.speed = st.speed * sp / 200 + sp * (0.015 * tl('shade', 'specB') + 0.03 * tl('shade2', 'sig') + (P.moving ? 0.03 * tl('shade', 'affinity') : 0) + (S.dashstep ? (0.10 + S.dashstep.b.far) * (1 + talentEff('dashstep')) : 0));
  },
  hitMult(e, id) {
    let m = 0;
    if (tl('kill', 'headstart') && e.hp >= e.maxHp) m += 0.15 * tl('kill', 'headstart');
    if (id === 'ambush' && (e.elite || e.rank)) m += 0.06 * tl('kill', 'bmastery');
    return m;
  },
  kill(e) {
    const P = G.P, S = G.skills;
    if (P.job >= 1) G.asKillCrit = true;   // 影刃：擊殺後的下一次攻擊必定爆擊
    const lv = tl('venom', 'affinity');
    if (lv && ++G.asKills >= 20) { G.asKills = 0; const v = G.st.maxHp * 0.02 * lv; P.hp = Math.min(G.st.maxHp, P.hp + v); G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
    // 毒霧：中毒的敵人死掉，原地留下毒霧。
    if (S.miasma && e.psnT > 0) G.asclouds.push({ x: e.x, y: e.y, r: 60 * G.st.area * (1 + S.miasma.b.area), t: 0, dur: 3 + S.miasma.b.dur, tick: 0.5 });
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：匕首快斬
    s = S.basic;
    if (s.cd <= 0) {
      const r = AS_RANGE * st.area * (1 + s.b.area);
      if ((e = nearest(r))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), back = s.ult && ultTick('basic');
        const list = [];
        for (const o of G.enemies) {
          if (o.dead || o.under) continue;
          const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy);
          if (d > r * (back ? ultA('basic') : 1) + o.r) continue;
          if (d > o.r && angleDiff(Math.atan2(dy, dx), ang) > Math.PI / 4 + Math.asin(Math.min(1, o.r / d))) continue;
          o.fanD = d - o.r; list.push(o);
        }
        list.sort((a, b) => a.fanD - b.fanD); list.length = Math.min(list.length, basicTargets());
        for (const o of list) asHit(o, AS_BASIC * (back ? 1.5 : 1), 'basic', back);
        addFx('fx_slash.webp', P.x + Math.cos(ang) * r * 0.5, P.y - 18 + Math.sin(ang) * r * 0.5, r * 1.3, ang, 0.16);
        SFX.play(back ? 'stab' : 'dagger'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 影襲：瞬間斬擊最近的敵人。暗殺精通：殺掉就有機率接著斬下一個。
    if ((s = S.ambush) && s.cd <= 0) {
      const range = AS_AMBUSH_RANGE * (1 + 0.10 * tl('kill', 'expand'));
      if ((e = nearest(range))) {
        const M = S.killM, chance = M ? ((hasUlt('killM') ? 0.6 : 0.4) + M.b.far) * (1 + talentEff('killM')) : 0, maxChain = hasUlt('killM') ? 3 : 1;
        const seen = new Set(); let cur = e, fx = P.x, fy = P.y, chain = 0, first = true, anyKill = false;
        const more = tl('kill', 'haste') && ++s.m % 4 === 0 ? tl('kill', 'haste') : 0;   // 追擊：每第 4 次多斬幾個目標
        while (cur) {
          seen.add(cur);
          const killed = asAmbushHit(cur, 1, fx, fy);
          if (first && s.ult) G.asechoes.push({ t: 0.25, x: cur.x, y: cur.y, fx, fy });   // 連影
          first = false; anyKill = anyKill || killed; fx = cur.x; fy = cur.y;
          if (!(killed && chain < maxChain && Math.random() < chance)) break;
          chain++; cur = asNear(fx, fy, range, seen); hitFresh('ambush');   // 再出手是新的一刀，名額重算
        }
        for (let i = 0; i < more; i++) { const o = asNear(P.x, P.y, range, seen); if (!o) break; seen.add(o); hitFresh('ambush'); asAmbushHit(o, 1, P.x, P.y); }
        SFX.play('ambush'); s.cd = cooldown('ambush'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
        if (anyKill && Math.random() < 0.12 * tl('kill', 'specA2')) s.cd = Math.min(s.cd, 0.05);   // 獵首
      }
    }
    // 毒刃：身前扇形，命中的敵人中毒。
    if ((s = S.pblade) && s.cd <= 0) {
      const r = AS_PBLADE_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('venom', 'expand'));
      if ((e = nearest(r))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), extra = asExtra('pblade'); let hits = 0;
        for (const o of G.enemies) {
          if (o.dead || o.under) continue;
          const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy);
          if (d > r + o.r) continue;
          if (d > o.r && angleDiff(Math.atan2(dy, dx), ang) > Math.PI / 3 + Math.asin(Math.min(1, o.r / d))) continue;
          hits++;
          if (s.ult && o.psnT > 0) hitEnemy(o, o.psnDps * (o.psn || 1) * (o.psnT / 0.5) * 0.3 * ultA('pblade'), 'pblade', false, extra);   // 潰毒
          if (asHit(o, BASE_DMG.pblade, 'pblade', false, extra)) asPoison(o, false);   // 真的被打中的才中毒
        }
        addFx('fx_slash.webp', P.x + Math.cos(ang) * r * 0.5, P.y - 18 + Math.sin(ang) * r * 0.5, r * 1.5, ang, 0.2);
        addParts(P.x + Math.cos(ang) * r * 0.6, P.y - 18 + Math.sin(ang) * r * 0.6, 8, '#8fd94a', 160, 0.4, 4);
        SFX.play('poison'); s.cd = cooldown('pblade') * (1 - 0.01 * tl('venom', 'haste') * Math.min(10, hits)); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
        if (!s.echoed && Math.random() < 0.08 * tl('venom', 'specA2')) { s.cd = 0.15; s.echoed = true; } else s.echoed = false;   // 連刺
      }
    }
    // ---- 幽夜行者專屬 ----
    if ((s = S.shadowbury) && s.cd <= 0 && (e = nearest(300))) {
      const seen = new Set(), n = hitShown('shadowbury'), extra = asExtra('shadowbury'); let cur = e, fx = P.x, fy = P.y;
      for (let i = 0; i < n && cur; i++) {
        seen.add(cur); asSlashFx(fx, fy - 18, cur.x, cur.y - cur.h * 0.5);
        addFx('fx_slash.webp', cur.x, cur.y - 18, 110, Math.atan2(cur.y - fy, cur.x - fx), 0.22);
        asHit(cur, BASE_DMG.shadowbury, 'shadowbury', true, extra);
        fx = cur.x; fy = cur.y; cur = asNear(fx, fy, 260, seen);
      }
      SFX.play('ambush'); shake(4); s.cd = cooldown('shadowbury'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
    if ((s = S.fangdance) && s.cd <= 0 && nearest(260)) {
      const n = 12 + s.b.count, a0 = rand(0, 6.28), extra = asExtra('fangdance');
      for (let i = 0; i < n; i++) G.asknives.push({ x: P.x, y: P.y, ang: a0 + i / n * Math.PI * 2, v: 520, w: 9, left: 320 * st.area, hit: new Set(), pierce: 2, extra });
      SFX.play('poison'); s.cd = cooldown('fangdance'); addRing(P.x, P.y, 10, 60, 0.25, '#8fd94a', 5);
    }
    if ((s = S.nightveil) && s.cd <= 0 && nearest(AS_VEIL_R)) {
      G.asveil = { t: 0, dur: AS_VEIL_TIME + s.b.dur + 0.6 * tl('shade3', 'sig'), r: AS_VEIL_R * st.area * (1 + s.b.area) };
      SFX.play('veil'); s.cd = cooldown('nightveil'); addRing(P.x, P.y, 20, G.asveil.r, 0.5, '#5a4a8a', 6, true); recalc();
    }
    // ---- 通用輔助技（和劍士共用同一套做法） ----
    if ((s = S.aegis)) {   // 影幕
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('veil'); addRing(P.x, P.y, 14, 64, 0.45, '#7a6ab0', 7, true); addParts(P.x, P.y - 20, 10, '#b9a8e6', 180, 0.5, 4); }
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
        for (const o of G.enemies) {
          if (o.dead || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue;
          stunEnemy(o, DAUNT_STUN); o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, DAUNT_VULN + s.b.vuln); o.vulnT = 4; any = true;
        }
        if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#e0503a', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(255,220,120,.8)', 4); shake(3); }
      }
    }
    if ((s = S.stride)) {
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#a8f0e0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills;
    if (!G.asHs && G.t - G.t0 >= 30) { G.asHs = true; if (tl('shade', 'headstart')) recalc(); }
    // 無蹤（疾走的終極技）：持續移動 2 秒後迴避率 +10%。
    G.asMoveT = P.moving ? G.asMoveT + dt : 0;
    const gone = hasUlt('dashstep') && G.asMoveT >= 2;
    if (gone !== G.asGone) { G.asGone = gone; recalc(); }
    // 殘影：每移動一段距離留下一個。
    if (S.shade) {
      if (P.moving && G.asLast) G.asDist += Math.hypot(P.x - G.asLast[0], P.y - G.asLast[1]);
      G.asLast = [P.x, P.y];
      const need = AS_SHADE_DIST * (1 - Math.min(0.5, S.shade.b.cdr)) * (1 - advOf('shade', 'tempo'));
      if (G.asDist >= need) {
        G.asDist = 0; asAddShade(P.x, P.y);
        if (tl('shade', 'haste') && ++G.asShadeN % 4 === 0) for (let i = 0; i < tl('shade', 'haste'); i++) asAddShade(P.x + rand(-40, 40), P.y + rand(-40, 40));   // 分影
      }
      const cl = S.clone, stay = cl ? 3 + cl.b.dur : 0;
      for (const sh of G.shades) {
        sh.t += dt; if (sh.stabT !== undefined) sh.stabT += dt;
        if (!sh.done && sh.t >= (hasUlt('shade') ? AS_SHADE_WAIT : 1)) { sh.done = true; sh.t = 1; asShadeStab(sh, 1); sh.next = 2; }
        else if (sh.done && cl && sh.t >= sh.next && sh.t < 1.25 + stay) { sh.next += 1; asShadeStab(sh, (1 + cl.b.dmg) * (1 + talentEff('clone'))); }   // 影分身
      }
      G.shades = G.shades.filter(sh => !sh.done || sh.t < 1.25 + stay);
    }
    // 連影：延遲的那一刀
    for (const d of G.asechoes) { d.t -= dt; if (d.t <= 0 && !d.done) { d.done = true; const e = asNear(d.x, d.y, 90); if (e) asAmbushHit(e, 0.5 * ultA('ambush'), d.fx, d.fy); } }
    G.asechoes = G.asechoes.filter(d => !d.done);
    // 中毒
    const tox = S.toxic;
    for (const e of G.enemies) {
      if (e.dead || !(e.psnT > 0)) continue;
      e.psnT -= dt; e.psnTick -= dt; e.psnAge += dt;
      if (e.psnTick <= 0) {
        e.psnTick += 0.5;
        const id = G.skills[e.psnId] ? e.psnId : S.pblade ? 'pblade' : S.fangdance ? 'fangdance' : null;
        if (id) { G.hitFree = true; hitEnemy(e, e.psnDps * (e.psn || 1) * (tox ? 1 + (0.20 + tox.b.dmg) * (1 + talentEff('toxic')) * e.psnAge : 1), id, false, asExtra(id)); G.hitFree = false; }   // 毒傷不佔命中名額
      }
      if (e.psnT <= 0) e.psn = 0;
    }
    // 毒霧
    const slow = hasUlt('miasma');
    for (const c of G.asclouds) {
      c.t += dt; c.tick -= dt;
      const hit = c.tick <= 0; if (hit) c.tick += 0.5;
      for (const e of G.enemies) {
        if (e.dead || e.under || Math.hypot(e.x - c.x, e.y - c.y) > c.r + e.r) continue;
        if (slow) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, 0.75); e.slowT = Math.max(e.slowT || 0, 0.3); }
        if (hit && S.miasma) hitEnemy(e, BASE_DMG.miasma * (1 + S.miasma.b.burn) * (1 + talentEff('miasma')), 'miasma', false, asExtra('miasma'));
      }
    }
    G.asclouds = G.asclouds.filter(c => c.t < c.dur);
    // 毒牙亂舞的毒刃
    for (const a of G.asknives) {
      const step = a.v * dt;
      a.x += Math.cos(a.ang) * step; a.y += Math.sin(a.ang) * step; a.left -= step;
      for (const e of G.enemies) {
        if (e.dead || e.under || a.hit.has(e)) continue;
        if (Math.hypot(e.x - a.x, e.y - a.y) > a.w + e.r + 4) continue;
        a.hit.add(e);
        if (asHit(e, BASE_DMG.fangdance, 'fangdance', false, a.extra)) asPoison(e, true);
        if (a.pierce <= 0) { a.left = 0; break; }
        a.pierce--;
      }
    }
    G.asknives = G.asknives.filter(a => a.left > 0);
    // 夜幕：跟著自己
    const z = G.asveil;
    if (z) {
      z.t += dt;
      for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= z.r + e.r) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, AS_VEIL_SLOW); e.slowT = Math.max(e.slowT || 0, 0.3); }
      if (z.t >= z.dur) { G.asveil = null; recalc(); }
    }
    for (const b of G.aslines) b.t += dt;
    G.aslines = G.aslines.filter(b => b.t < 0.2);
  },
  draw() {
    const P = G.P, now = G.t;
    // 夜幕
    const z = G.asveil, zi = img('fx_nightveil.webp');
    if (z) {
      const k = Math.min(1, z.t / 0.3) * Math.min(1, (z.dur - z.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.55 * k;
      if (ready(zi)) { ctx.rotate(now * 0.15); ctx.drawImage(zi, -z.r, -z.r, z.r * 2, z.r * 2); }
      else { ctx.fillStyle = 'rgba(40,30,80,.28)'; ctx.strokeStyle = 'rgba(150,130,220,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 毒霧
    const ci = img('fx_miasma.webp');
    for (const c of G.asclouds) {
      const k = Math.min(1, c.t / 0.2) * Math.min(1, (c.dur - c.t) / 0.5);
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1, 0.7); ctx.globalAlpha = (0.6 + 0.08 * Math.sin(now * 5 + c.x)) * k;
      if (ready(ci)) { ctx.rotate(now * 0.3 + c.x); ctx.drawImage(ci, -c.r, -c.r, c.r * 2, c.r * 2); }
      else { ctx.fillStyle = 'rgba(120,200,70,.4)'; ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    // 殘影：半透明的自己
    const hk = heroKey(P.job), look = G.look || heroLook();
    for (const sh of G.shades) {
      const fade = sh.done ? Math.max(0, 1 - (sh.stabT || 0) / 0.25) : 1, alive = sh.done && G.skills.clone && sh.t < 4 + G.skills.clone.b.dur;
      const alpha = 0.5 * (alive ? 0.8 : sh.done ? fade : Math.min(1, sh.t / 0.15));
      if (alpha <= 0.02) continue;
      const act = sh.stabT !== undefined && sh.stabT < 0.3 ? 'attack' : 'idle', t = act === 'attack' ? 0.09 + sh.stabT * 0.6 : now;
      ctx.save(); ctx.filter = 'brightness(0.35) saturate(0.6)';
      if (!drawDoll(ctx, hk, act, t, sh.x, sh.y + 8, HERO_H[hk] || 58, sh.face < 0, alpha, look)) { ctx.globalAlpha = alpha; ctx.fillStyle = '#2a2140'; ctx.beginPath(); ctx.ellipse(sh.x, sh.y - 22, 14, 26, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    // 毒牙亂舞的毒刃
    const ki = img('fx_pknife.webp');
    for (const a of G.asknives) {
      ctx.save(); ctx.translate(a.x, a.y - 18); ctx.rotate(a.ang);
      if (ready(ki)) ctx.drawImage(ki, -18, -18, 36, 36);
      else { ctx.fillStyle = '#b8f26a'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -5); ctx.lineTo(-10, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 瞬間斬擊的刀光：一條很快消失的暗紫色線
    for (const b of G.aslines) {
      const k = 1 - b.t / 0.2;
      ctx.save(); ctx.globalAlpha = k; ctx.lineCap = 'round';
      for (const [w, c] of [[9, '#3a2a66'], [3.5, '#e9dcff']]) { ctx.strokeStyle = c; ctx.lineWidth = w * k; ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke(); }
      ctx.restore();
    }
    // 中毒的敵人頭上冒綠泡
    for (const e of G.enemies) {
      if (e.dead || !(e.psnT > 0)) continue;
      ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#8fd94a'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 1.5;
      for (let i = 0; i < (e.psn || 1); i++) { const bx = e.x - 8 + i * 8, by = e.y - e.h - 6 - 3 * Math.sin(now * 6 + i + e.x); ctx.beginPath(); ctx.arc(bx, by, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
  },
};
// 預先載入刺客的圖
['fx_nightveil.webp', 'fx_miasma.webp', 'fx_pknife.webp', 'icon_basic_dagger.webp'].forEach(img);
for (const id of CLS_ORDER.assassin.skills.concat(CLS_ORDER.assassin.saint)) img(SKILLS[id].icon);
