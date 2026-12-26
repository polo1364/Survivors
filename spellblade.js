'use strict';
// 魔劍士（2026-12-02）：第十四個職業。拿魔劍的近戰職業，物理和魔法各半。三個流派：魔刃流、附魔流、地劍流；二轉魔劍領主、三轉雙極劍魔。
// 這個檔要在 game.js、ranger.js 之後載入（用到 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性「交替增傷」：出一招物理技能後，接下來 SB_ALT_TIME 秒內出的魔法技能傷害提高，反過來也一樣。
//   一轉：加成用掉就沒了（要輪流出）。二轉：兩邊的加成可以同時存在，時間到才消失。三轉：加成再提高。
// 傷害公式只認 st.phys，所以魔法的那一下在 sbHit 裡暫時把 st.phys 換成 st.magic。冷卻吃「攻擊速度與吟唱速度的平均」。
// 草稿的「落劍」和劍士三轉的「天墜劍」幾乎一樣，這裡改成魔劍從敵人腳下刺出來的「地劍」。

Object.assign(BASE_CD, cdAdj({ sbwave: 1.2, enchslash: 1.4, risesword: 2.2, aurora: 6, elemstorm: 9, runefield: 16 }));
// 2026-12-02 機器人第一輪：38/48（新角色第 1 關 5/8），和劍士（35）、盜賊（37）、機械師（39）同一個範圍；但地劍佔了一半傷害、魔刃波不到一成半 → 魔刃波 12→16 並可穿透 1 個敵人，地劍 16→14。第二輪：40/48（新角色第 1 關 5/8、第 6 關 7/8），三個流派的傷害比例接近了，定案。
// 2026-12-04 平衡：全系統套用、敵人 ×1.5 的測試裡魔劍士 26／48 勝（全職業平均 35.6），輸的多半是被打死。
// 傷害約 +7%（普攻 11→12、魔刃波 16→17、附魔斬 13→14、地劍 14→15、極光斬 30→32），最大生命 +8%（寫在 stats 裡）。
// 先試過傷害 +14%：144 場平均 39.3／48，比平均還高，所以砍半。
Object.assign(BASE_DMG, { sbwave: 25, enchslash: 20, risesword: 21, aurora: 46, elemstorm: 12 });
// 2026-12-26 滿級沒穿套裝時輸出倒數第二 → 魔刃波 17→25、附魔斬 14→20、元素爆發 8→11、地劍 15→21、極光斬 32→46、元素風暴 8→12、普攻 12→14；套裝相對調低。
const SB_BASIC = 14, SB_RANGE = 120, SB_WAVE_RANGE = 400, SB_SLASH_R = 130, SB_SLASH_FAN = 0.85, SB_BURST_R = 60, SB_BURST = 11, SB_BURN = 4;
const SB_RISE_RANGE = 420, SB_RISE_R = 50, SB_SCAR = 4, SB_TOMB = 4, SB_ALT = [0.15, 0.15, 0.25], SB_ALT_TIME = 4;
const SB_FIELD_TIME = 5, SB_FIELD_R = 200, SB_STORM_R = 170, SB_COL = { p: '#ff9a4a', m: '#7ab0ff' }, SB_ELEM = ['#ff8a3a', '#8ad8ff', '#f0e060'];

Object.assign(SKILLS, {
  // ---- 魔刃流 ----
  sbwave: { name: '魔刃波', school: '魔刃流', role: '主攻', icon: 'icon_spellblade_s00.webp', desc: `朝最近的敵人放出劍氣（可穿透 1 個敵人），射程 ${SB_WAVE_RANGE}，傷害 ${BASE_DMG.sbwave}，冷卻 ${BASE_CD.sbwave} 秒；傷害類型每次在物理與魔法之間輪替`, ups: { dmg: 0.2, cdr: 0.05, pierce: 1, crit: 0.05 } },
  resonance: { name: '共鳴', school: '魔刃流', role: '輔助', needs: 'sbwave', icon: 'icon_spellblade_s01.webp', desc: '職業特性「交替增傷」的效果 +25%', farLabel: '交替增傷的效果', ups: { far: 0.05 } },
  sbwaveM: { name: '魔刃精通', school: '魔刃流', role: '強化', needs: 'sbwave', icon: 'icon_spellblade_s02.webp', desc: '每第 3 發魔刃波穿透所有敵人', ups: { dmg: 0.1 } },
  twinblade: { name: '雙屬魔刃', school: '魔刃流', role: '奧義', needs: 'sbwave', icon: 'icon_spellblade_s03.webp', desc: '魔刃波每次同時造成物理與魔法兩段傷害，各為 70%', farLabel: '每一段的傷害比例', ups: { far: 0.05 } },
  // ---- 附魔流 ----
  enchslash: { name: '附魔斬', school: '附魔流', role: '主攻', icon: 'icon_spellblade_s10.webp', desc: `對身前扇形造成 ${BASE_DMG.enchslash} 傷害，冷卻 ${BASE_CD.enchslash} 秒；每次斬擊後在落點引發一次元素爆發，半徑 ${SB_BURST_R}，造成 ${SB_BURST} 魔法傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  infuse: { name: '元素灌注', school: '附魔流', role: '輔助', needs: 'enchslash', icon: 'icon_spellblade_s11.webp', desc: '元素爆發的半徑 +30%', ups: { area: 0.1 } },
  enchM: { name: '附魔精通', school: '附魔流', role: '強化', needs: 'enchslash', icon: 'icon_spellblade_s12.webp', desc: `元素爆發附加燃燒：每秒 ${SB_BURN} 傷害，持續 3 秒`, ups: { dmg: 0.1 } },
  chainburst: { name: '元素連爆', school: '附魔流', role: '奧義', needs: 'enchslash', icon: 'icon_spellblade_s13.webp', desc: '元素爆發後 0.5 秒，在同一個位置再爆發一次', ups: { dmg: 0.1 } },
  // ---- 地劍流 ----
  risesword: { name: '地劍', school: '地劍流', role: '主攻', icon: 'icon_spellblade_s20.webp', desc: `魔劍從隨機 3 個敵人的腳下刺出來，每把對半徑 ${SB_RISE_R} 造成 ${BASE_DMG.risesword} 魔法傷害，冷卻 ${BASE_CD.risesword} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  scar: { name: '劍痕', school: '地劍流', role: '輔助', needs: 'risesword', icon: 'icon_spellblade_s21.webp', desc: `地劍刺出的地方留下持續 2 秒的劍痕，範圍內每 0.5 秒 ${SB_SCAR} 傷害`, ups: { dur: 0.5 } },
  riseM: { name: '地劍精通', school: '地劍流', role: '強化', needs: 'risesword', icon: 'icon_spellblade_s22.webp', desc: '地劍數量 +1', ups: { dmg: 0.1 } },
  swordtomb: { name: '劍塚', school: '地劍流', role: '奧義', needs: 'risesword', icon: 'icon_spellblade_s23.webp', desc: `刺出來的魔劍留在原地 4 秒，每秒對周圍造成 ${SB_TOMB} 傷害，消失時再爆炸一次`, ups: { dmg: 0.1 } },
  // ---- 雙極劍魔（三轉）專屬 ----
  aurora: { name: '極光斬', school: '天魔流', role: '主攻', job3: true, icon: 'icon_spellblade_t3a.webp', desc: `每 ${BASE_CD.aurora} 秒向前斬出一道大扇形的光刃，先打一段 ${BASE_DMG.aurora} 物理傷害，緊接著一段 ${BASE_DMG.aurora} 魔法傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  elemstorm: { name: '元素風暴', school: '天元流', role: '主攻', job3: true, icon: 'icon_spellblade_t3b.webp', desc: `每 ${BASE_CD.elemstorm} 秒以自己為中心捲起元素風暴 3 秒（半徑 ${SB_STORM_R}），每 0.3 秒輪流造成火（燃燒）、冰（緩速）、雷（易傷）的 ${BASE_DMG.elemstorm} 魔法傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  runefield: { name: '魔劍結界', school: '天塚流', role: '輔助', job3: true, icon: 'icon_spellblade_t3c.webp', desc: `每 ${BASE_CD.runefield} 秒展開跟著自己的結界 ${SB_FIELD_TIME} 秒（半徑 ${SB_FIELD_R}）：裡面的敵人緩速 30%，自己的交替增傷不會消失`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.sbheart = { name: '魔劍心', tag: '雙極劍魔被動', job3: true, cls: 'spellblade', icon: 'icon_passive_spellblade.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.spellblade = { skills: ['sbwave', 'resonance', 'sbwaveM', 'twinblade', 'enchslash', 'infuse', 'enchM', 'chainburst', 'risesword', 'scar', 'riseM', 'swordtomb'], support: ['resonance', 'infuse', 'scar', 'aegis', 'breath', 'daunt', 'stride', 'runefield'], saint: ['aurora', 'elemstorm', 'runefield'] };

function sbIs() { return heroClass() === 'spellblade'; }
function sbSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => sbIs() ? mine : prev(), enumerable: true, configurable: true });
}
sbSwap(SKILLS.basic, 'icon', 'icon_spellblade_basic.webp');
sbSwap(SKILLS.basic, 'desc', `用魔劍砍最近的敵人（物理傷害），一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），距離 ${SB_RANGE}，傷害 ${SB_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) sbSwap(SKILLS[id], 'school', '魔劍士');
sbSwap(SKILLS.aegis, 'name', '魔紋護體'); sbSwap(SKILLS.aegis, 'icon', 'icon_sup_spellblade.webp');
sbSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒用魔紋替自己擋下 ${AEGIS_BASE} 點傷害（臨時護盾，先扣這一層，不會疊加）`);
sbSwap(PASSIVES.edge, 'name', '魔劍修練');

Object.assign(ULTS, {
  sbwave: { name: '交錯', desc: '每第 4 發魔刃波改成 X 字形的兩道', icon: 'ult_spellblade_1.webp' },
  resonance: { name: '諧振', desc: '交替增傷觸發時，1.5 秒內攻擊速度與吟唱速度 +10%', icon: 'ult_spellblade_2.webp' },
  sbwaveM: { name: '貫流', desc: '穿透的那一發每穿過一個敵人傷害 +10%，最多 +100%', icon: 'ult_spellblade_3.webp' },
  enchslash: { name: '三相', desc: '元素爆發每次隨機變成火（燃燒）、冰（緩速）或雷（易傷）', icon: 'ult_spellblade_4.webp' },
  infuse: { name: '滿溢', desc: '元素爆發的傷害 +40%', icon: 'ult_spellblade_5.webp' },
  enchM: { name: '烈焰附魔', desc: '燃燒的持續時間從 3 秒延長到 6 秒', icon: 'ult_spellblade_6.webp' },
  risesword: { name: '劍林', desc: '每第 3 次地劍改成在同一個位置刺出 5 把', icon: 'ult_spellblade_7.webp' },
  scar: { name: '刻印', desc: '站在劍痕上的敵人多受 12% 傷害', icon: 'ult_spellblade_8.webp' },
  riseM: { name: '追魂劍', desc: '多出來的那把劍一定從生命最多的敵人腳下刺出，傷害 2 倍', icon: 'ult_spellblade_9.webp' },
});
sbSwap(ULTS.basic, 'name', '雙極'); sbSwap(ULTS.basic, 'desc', '普攻改成物理、魔法輪流，每一下都吃得到交替增傷'); sbSwap(ULTS.basic, 'icon', 'ult_spellblade_0.webp');
sbSwap(ULT_EVERY, 'basic', 0);   // 雙極每一下都有效，沒有間隔可以縮
ULT_EVERY.sbwave = 4; ULT_EVERY.risesword = 3;

// ---------- 小工具 ----------
function sbExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.spellblade.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'aurora') v += 0.10 * tl('mblade3', 'sig');
  if (id === 'elemstorm') v += 0.10 * tl('enchant3', 'sig');
  return v;
}
function sbVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function sbSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
function sbNear(x, y, r) { return G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - x, o.y - y) <= r + o.r); }
function sbHeal(v) { const P = G.P; if (v <= 0 || P.hp >= G.st.maxHp) return; P.hp = Math.min(G.st.maxHp, P.hp + v); }
// 打一下。kind：'p' 物理、'm' 魔法；k：交替增傷之類的倍率。
function sbHit(e, base, id, kind, k) {
  if (!G.skills[id]) return;
  const st = G.st, p = st.phys;
  if (kind === 'm') st.phys = st.magic;
  const got = hitEnemy(e, base * (k || 1), id, false, sbExtra(id));
  st.phys = p;
  return got;
}
// 交替增傷的幅度（共鳴會再放大）
function sbAlt() {
  const s = G.skills.resonance;
  return SB_ALT[Math.min(2, G.P.job)] * (1 + (s ? (0.25 + s.b.far) * (1 + talentEff('resonance')) : 0));
}
// 出一招：回傳這一招的傷害倍率，並把「另一種」的加成點亮。
function sbCast(kind) {
  const P = G.P, other = kind === 'p' ? 'm' : 'p', on = G.sbBuf[kind] > 0 || !!G.sbField;
  if (P.job < 1) G.sbBuf[kind] = 0;   // 一轉：用掉就沒了
  G.sbBuf[other] = SB_ALT_TIME;
  if (on && hasUlt('resonance')) { const was = G.sbHaste > 0; G.sbHaste = 1.5 * ultA('resonance'); if (!was) recalc(); }
  return on ? 1 + sbAlt() : 1;
}
// 扇形裡的敵人
function sbFan(ang, r, half) {
  const P = G.P, list = [];
  for (const o of G.enemies) {
    if (o.dead || o.under) continue;
    const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy);
    if (d > r + o.r || (d > o.r && angleDiff(Math.atan2(dy, dx), ang) > half + Math.asin(Math.min(1, o.r / d)))) continue;
    o.fanD = d; list.push(o);
  }
  return list.sort((a, b) => a.fanD - b.fanD);
}
function sbBurn(e, k, t) {
  const S = G.skills;
  const old = e.sbBurn && e.sbBurn.t > 0 ? e.sbBurn : null;   // 還在燒：保留原本的跳傷計時，否則重上得太快會一直跳不到
  e.sbBurn = { t: t || (hasUlt('enchM') ? 6 : 3), tick: old ? old.tick : 1, dps: SB_BURN * (1 + (S.enchM ? S.enchM.b.dmg : 0)) * (1 + talentEff('enchM')) * (k || 1) };
}
// 元素爆發。k：交替增傷的倍率；ratio：連爆之類的比例
function sbBurst(x, y, k, ratio) {
  const S = G.skills, s = S.enchslash;
  if (!s) return;
  const r = SB_BURST_R * G.st.area * (1 + s.b.area) * (1 + (S.infuse ? (0.30 + S.infuse.b.area) * (1 + talentEff('infuse')) : 0));
  const elem = s.ult ? Math.floor(Math.random() * 3) : -1;   // 三相：0 火、1 冰、2 雷
  const dmg = SB_BURST * (ratio || 1) * (hasUlt('infuse') ? 1 + 0.4 * ultA('infuse') : 1);
  const list = sbNear(x, y, r);
  for (const o of list) {
    const got = sbHit(o, dmg, 'enchslash', 'm', k);
    if (o.dead) continue;
    sbVuln(o, 0.03 * tl('enchant', 'specB2'));
    if (got && (S.enchM || elem === 0)) sbBurn(o, k);
    if (elem === 1) sbSlow(o, 0.7, 2);
    if (elem === 2) sbVuln(o, 0.08, 3);
  }
  if (s.cd > 0.2 && tl('enchant', 'haste')) s.cd = Math.max(0.2, s.cd - cooldown('enchslash') * 0.01 * tl('enchant', 'haste') * Math.min(10, list.length));
  G.sbbursts.push({ x, y, r, t: 0, elem });
  addRing(x, y, 8, r, 0.3, elem < 0 ? '#b08aff' : SB_ELEM[elem], 7); addParts(x, y - 8, 8, elem < 0 ? '#d8c0ff' : SB_ELEM[elem], 240, 0.35, 4);
  SFX.play('elemburst');
}
// 一把地劍。mult：追魂劍的倍率
function sbSword(x, y, k, delay, mult) { G.sbswords.push({ x, y, k, t: -(delay || 0), mult: mult || 1, rot: rand(-0.12, 0.12) }); }
function sbSwordR() { const s = G.skills.risesword; return SB_RISE_R * G.st.area * (1 + (s ? s.b.area : 0)) * (1 + 0.06 * tl('gsword', 'expand')); }
function sbSwordHit(w, base) {
  const S = G.skills, s = S.risesword;
  if (!s) return;
  const list = sbNear(w.x, w.y, sbSwordR());
  for (const o of list) { sbHit(o, base * w.mult, 'risesword', 'm', w.k); if (!o.dead) sbVuln(o, 0.03 * tl('gsword', 'specB2')); }
  if (s.cd > 0.2 && tl('gsword', 'haste')) s.cd = Math.max(0.2, s.cd - cooldown('risesword') * 0.01 * tl('gsword', 'haste') * Math.min(10, list.length));
}

CLS_HOOK.spellblade = {
  start() {
    G.sbwaves = []; G.sbarcs = []; G.sbbursts = []; G.sbdelay = []; G.sbswords = []; G.sbscars = []; G.sbStorm = null; G.sbField = null;
    G.sbBuf = { p: 0, m: 0 }; G.sbHaste = 0; G.sbBasicK = 'm'; G.sbWaveK = 'm'; G.sbWaveN = 0; G.sbKills = 0;
    for (const [br, id] of [['mblade', 'sbwave'], ['enchant', 'enchslash'], ['gsword', 'risesword']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  // 數值：物理吃力量、魔法吃智力，兩邊都留著；冷卻吃攻擊速度與吟唱速度的平均。
  stats(st) {
    const P = G.P, a = P.attrs, gs = k => G.gear.stats[k] || 0;
    const dmg = advSum('enchant', 'stat', ADV_STAT.enchant[1], ADV_STAT.enchant[2]) + 0.015 * tl('enchant3', 'extra') * ownedIn('主動');
    st.phys += dmg + 0.02 * tl('mblade', 'specB'); st.magic += dmg + itemValue('sword') + 0.02 * (tl('enchant', 'specA') + tl('gsword', 'specB'));
    st.atkSpeed = Math.min(2, st.atkSpeed - 0.5 * (a.agility * 0.01 + gs('atkSpeed')) + 0.5 * (a.intelligence * 0.01 + gs('cast')) + 0.02 * (tl('enchant', 'specB') + tl('gsword', 'specA') + tl('enchant2', 'sig')) + (G.sbHaste > 0 ? 0.10 : 0));
    st.crit = Math.min(0.6, st.crit + 0.01 * tl('mblade', 'specA') + advSum('mblade', 'stat', ADV_STAT.mblade[1], ADV_STAT.mblade[2]) + 0.03 * passive('sbheart') + (P.focus ? 0.08 * tl('mblade', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('mblade2', 'sig') + 0.08 * tl('mblade3', 'extra') + 0.10 * passive('sbheart'));
    st.maxHp *= 1.08 + advSum('gsword', 'stat', ADV_STAT.gsword[1], ADV_STAT.gsword[2]);
    const sp = CLASS_DEF.spellblade.speed;
    st.speed = st.speed * sp / 200 + sp * (0.03 * tl('gsword2', 'sig') + (P.moving ? 0.03 * tl('gsword', 'affinity') : 0));
  },
  kill() {
    const P = G.P, lv = tl('enchant', 'affinity');
    if (lv && ++G.sbKills >= 20) { G.sbKills = 0; const v = G.st.maxHp * 0.02 * lv; sbHeal(v); G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：用魔劍砍。終極技「雙極」：物理、魔法輪流。
    s = S.basic;
    if (s.cd <= 0) {
      const r = SB_RANGE * st.area * (1 + s.b.area);
      if ((e = nearest(r))) {
        const kind = s.ult ? (G.sbBasicK = G.sbBasicK === 'p' ? 'm' : 'p') : 'p', k = sbCast(kind), ang = Math.atan2(e.y - P.y, e.x - P.x);
        const list = sbNear(P.x, P.y, r).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, basicTargets());
        for (const o of list) sbHit(o, SB_BASIC, 'basic', kind, k);
        G.sbarcs.push({ ang, r: Math.min(r, 100), half: 0.7, t: 0, dur: 0.18, kind });
        SFX.play('runeslash'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 魔刃波：物理、魔法輪替。魔刃精通：每第 3 發穿透所有敵人。交錯：每第 4 發改成 X 字形的兩道。
    if ((s = S.sbwave) && s.cd <= 0 && (e = nearest(SB_WAVE_RANGE))) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x), kind = G.sbWaveK = G.sbWaveK === 'p' ? 'm' : 'p', k = sbCast(kind);
      let all = false;
      if (S.sbwaveM && ++G.sbWaveN >= 3) { G.sbWaveN = 0; all = true; }
      const cross = s.ult && ultTick('sbwave'), range = SB_WAVE_RANGE * (1 + 0.06 * tl('mblade', 'expand'));
      for (const a of cross ? [ang - 0.22, ang + 0.22] : [ang])
        G.sbwaves.push({ x: P.x + Math.cos(a) * 14, y: P.y - 18 + Math.sin(a) * 14, ang: a, kind, k, left: range, hits: all ? Infinity : 2 + s.b.pierce, all, n: 0, hit: new Set(), dmg: BASE_DMG.sbwave * (1 + (S.sbwaveM ? S.sbwaveM.b.dmg : 0)) * (all ? 1 + talentEff('sbwaveM') : 1) });
      SFX.play('bladewave'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      s.cd = cooldown('sbwave');
      if (!s.echoed && Math.random() < 0.08 * tl('mblade', 'specA2')) { s.cd = 0.15; s.echoed = true; } else s.echoed = false;
    }
    // 附魔斬：扇形的物理斬擊，接著在目標位置引發魔法的元素爆發。
    if ((s = S.enchslash) && s.cd <= 0) {
      const r = SB_SLASH_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('enchant', 'expand'));
      if ((e = nearest(r))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), kp = sbCast('p'), bx = e.x, by = e.y;
        for (const o of sbFan(ang, r, SB_SLASH_FAN)) sbHit(o, BASE_DMG.enchslash, 'enchslash', 'p', kp);
        G.sbarcs.push({ ang, r, half: SB_SLASH_FAN, t: 0, dur: 0.22, kind: 'p', big: true });
        SFX.play('runeslash'); s.cd = cooldown('enchslash'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
        const km = sbCast('m');
        sbBurst(bx, by, km, 1);
        if (Math.random() < 0.08 * tl('enchant', 'specA2')) sbBurst(bx + rand(-60, 60), by + rand(-45, 45), km, 1);
        if (S.chainburst) G.sbdelay.push({ t: 0.5, x: bx, y: by, k: km, ratio: (1 + S.chainburst.b.dmg) * (1 + talentEff('chainburst')) });
      }
    }
    // 地劍：魔劍從敵人腳下刺出來。地劍精通：多一把。劍林：每第 3 次改成同一個位置 5 把。追魂劍：多的那把找生命最多的敵人。
    if ((s = S.risesword) && s.cd <= 0 && nearest(SB_RISE_RANGE)) {
      const k = sbCast('m'), pool = sbNear(P.x, P.y, SB_RISE_RANGE + 40);
      if (!pool.length) { s.cd = 0.2; }
      else if (s.ult && ultTick('risesword')) {
        const c = rgDensest(SB_RISE_RANGE, 90) || pool[0];
        sbSword(c.x, c.y, k, 0);
        for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.6; sbSword(c.x + Math.cos(a) * 44, c.y + Math.sin(a) * 32, k, 0.07 * (i + 1)); }
      } else {
        let n = 3 + (Math.random() < 0.08 * tl('gsword', 'specA2') ? 1 : 0);
        const rest = pool.slice();
        if (S.riseM) {
          if (hasUlt('riseM')) { const top = rest.reduce((a, b) => (b.hp > a.hp ? b : a)); rest.splice(rest.indexOf(top), 1); sbSword(top.x, top.y, k, 0, 2 * ultA('riseM') * (1 + talentEff('riseM'))); }
          else n++;
        }
        for (let i = 0; i < n; i++) {
          const o = rest.length ? rest.splice(Math.floor(Math.random() * rest.length), 1)[0] : pool[Math.floor(Math.random() * pool.length)];
          const far = !rest.length && i > 0;   // 敵人不夠多：多的劍落在旁邊
          sbSword(o.x + (far ? rand(-40, 40) : 0), o.y + (far ? rand(-30, 30) : 0), k, 0.06 * i, S.riseM && !hasUlt('riseM') && i === n - 1 ? 1 + talentEff('riseM') : 1);
        }
      }
      SFX.play('risesword'); s.cd = cooldown('risesword'); P.atkT = 0;
    }
    // ---- 雙極劍魔專屬 ----
    if ((s = S.aurora) && s.cd <= 0 && (e = nearest(230))) {
      const r = 260 * st.area * (1 + s.b.area), ang = Math.atan2(e.y - P.y, e.x - P.x), kp = sbCast('p');
      for (const o of sbFan(ang, r, 1.0)) sbHit(o, BASE_DMG.aurora, 'aurora', 'p', kp);
      G.sbarcs.push({ ang, r, half: 1.0, t: 0, dur: 0.3, kind: 'p', big: true, aurora: true });
      G.sbdelay.push({ t: 0.18, aurora: true, ang, r });
      SFX.play('aurora'); shake(4); s.cd = cooldown('aurora'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
    if ((s = S.elemstorm) && s.cd <= 0 && nearest(SB_STORM_R)) {
      G.sbStorm = { t: 0, dur: 3, tick: 0, i: 0, r: SB_STORM_R * st.area * (1 + s.b.area), k: sbCast('m') };
      SFX.play('elemstorm'); s.cd = cooldown('elemstorm'); P.atkT = 0;
    }
    if ((s = S.runefield) && s.cd <= 0 && nearest(SB_FIELD_R)) {
      G.sbField = { t: 0, dur: SB_FIELD_TIME + s.b.dur + 0.6 * tl('gsword3', 'sig'), r: SB_FIELD_R * st.area * (1 + s.b.area) };
      SFX.play('runefield'); s.cd = cooldown('runefield'); addRing(P.x, P.y, 20, G.sbField.r, 0.5, '#9a7aff', 6, true);
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('runefield'); addRing(P.x, P.y, 14, 64, 0.45, '#9a8aff', 7, true); addParts(P.x, P.y - 20, 10, '#d0c8ff', 180, 0.5, 4); }
    }
    if ((s = S.breath)) {
      if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
        const v = st.maxHp * (BREATH_BASE + s.b.heal); sbHeal(v); s.cd = cooldown('breath'); SFX.play('heal');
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
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#e8dcc0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills;
    // 交替增傷的計時；結界展開時不會倒數
    if (!G.sbField) { G.sbBuf.p = Math.max(0, G.sbBuf.p - dt); G.sbBuf.m = Math.max(0, G.sbBuf.m - dt); }
    if (G.sbHaste > 0) { G.sbHaste -= dt; if (G.sbHaste <= 0) { G.sbHaste = 0; recalc(); } }
    // 魔刃波
    for (const w of G.sbwaves) {
      const step = 620 * dt;
      w.x += Math.cos(w.ang) * step; w.y += Math.sin(w.ang) * step; w.left -= step;
      for (const o of G.enemies) {
        if (o.dead || o.under || w.hit.has(o) || Math.hypot(o.x - w.x, o.y - 16 - w.y) > 20 + o.r) continue;
        w.hit.add(o);
        if (S.sbwave) {
          G.hitFree = !!w.all;   // 魔刃精通的那一發：線上的敵人全部打到
          let d = w.dmg * (w.all && hasUlt('sbwaveM') ? 1 + Math.min(1, 0.10 * ultA('sbwaveM') * w.n) : 1);
          w.n++;
          if (S.twinblade) { d *= 0.7 + S.twinblade.b.far; sbHit(o, d, 'sbwave', 'p', w.k); sbHit(o, d, 'sbwave', 'm', w.k); }
          else sbHit(o, d, 'sbwave', w.kind, w.k);
          G.hitFree = false;
          if (!o.dead) sbVuln(o, 0.03 * tl('mblade', 'specB2'));
          const s = S.sbwave;
          if (s.cd > 0.2 && tl('mblade', 'haste')) s.cd = Math.max(0.2, s.cd - cooldown('sbwave') * 0.01 * tl('mblade', 'haste'));
        }
        if (--w.hits <= 0) { w.left = 0; break; }
      }
    }
    G.sbwaves = G.sbwaves.filter(w => w.left > 0);
    // 延後發生的事：元素連爆、極光斬的第二段
    for (const d of G.sbdelay) {
      d.t -= dt;
      if (d.t > 0 || d.fired) continue;
      d.fired = true;
      if (d.aurora) {
        const km = sbCast('m');
        for (const o of sbFan(d.ang, d.r, 1.0)) sbHit(o, BASE_DMG.aurora, 'aurora', 'm', km);
        G.sbarcs.push({ ang: d.ang, r: d.r, half: 1.0, t: 0, dur: 0.3, kind: 'm', big: true, aurora: true });
      } else sbBurst(d.x, d.y, d.k, d.ratio);
    }
    G.sbdelay = G.sbdelay.filter(d => !d.fired);
    // 燃燒
    for (const o of G.enemies) {
      const b = o.sbBurn;
      if (!b || o.dead) continue;
      b.t -= dt; b.tick -= dt;
      if (b.tick <= 0) { b.tick += 1; G.hitFree = true; sbHit(o, b.dps, S.enchslash ? 'enchslash' : 'elemstorm', 'm'); G.hitFree = false; }   // 燃燒不佔命中名額
      if (b.t <= 0) o.sbBurn = null;
    }
    // 地劍：先在地上亮起符文，0.3 秒後刺出來
    for (const w of G.sbswords) {
      w.t += dt;
      if (w.t >= 0.3 && !w.up) {
        w.up = true;
        sbSwordHit(w, BASE_DMG.risesword * (1 + (S.riseM ? S.riseM.b.dmg : 0)));
        const r = sbSwordR();
        addRing(w.x, w.y, 6, r, 0.3, '#9a7aff', 6); addParts(w.x, w.y - 8, 6, '#c8b8ff', 200, 0.35, 4);
        if (S.scar) G.sbscars.push({ x: w.x, y: w.y, r, t: 0, dur: 2 + S.scar.b.dur, tick: 0.5, k: w.k });
        w.stay = S.swordtomb ? 4 : 0.45; w.tomb = !!S.swordtomb; w.sec = 1;
      }
      if (!w.up) continue;
      w.stay -= dt;
      if (w.tomb) {
        w.sec -= dt;
        if (w.sec <= 0 && w.stay > 0) { w.sec += 1; G.hitKey = 'risesword:tomb'; for (const o of sbNear(w.x, w.y, sbSwordR())) sbHit(o, SB_TOMB, 'risesword', 'm', w.k); G.hitKey = null; }
        if (w.stay <= 0) {
          sbSwordHit(w, BASE_DMG.risesword * (1 + (S.swordtomb ? S.swordtomb.b.dmg : 0)) * (1 + talentEff('swordtomb')));
          addRing(w.x, w.y, 10, sbSwordR() * 1.1, 0.35, '#c090ff', 8); addParts(w.x, w.y - 10, 10, '#e0d0ff', 260, 0.4, 4); SFX.play('elemburst');
        }
      }
      if (w.stay <= 0) w.done = true;
    }
    G.sbswords = G.sbswords.filter(w => !w.done);
    // 劍痕。刻印：站在上面的敵人易傷
    for (const c of G.sbscars) {
      c.t += dt; c.tick -= dt;
      const hit = c.tick <= 0;
      if (hit) c.tick += 0.5;
      if (hit || hasUlt('scar')) for (const o of sbNear(c.x, c.y, c.r)) {
        if (hasUlt('scar')) sbVuln(o, 0.12 * ultA('scar'), 0.6);
        if (hit && S.scar) { G.hitKey = 'risesword:scar'; sbHit(o, SB_SCAR * (1 + talentEff('scar')), 'risesword', 'm', c.k); G.hitKey = null; }
      }
    }
    G.sbscars = G.sbscars.filter(c => c.t < c.dur);
    // 元素風暴：火、冰、雷輪流
    const sm = G.sbStorm;
    if (sm) {
      sm.t += dt; sm.tick -= dt;
      if (sm.tick <= 0) {
        sm.tick += 0.3;
        const el = sm.i++ % 3;
        for (const o of sbNear(P.x, P.y, sm.r)) {
          const got = sbHit(o, BASE_DMG.elemstorm, 'elemstorm', 'm', sm.k);
          if (o.dead) continue;
          if (el === 0) { if (got) sbBurn(o, sm.k, 3); } else if (el === 1) sbSlow(o, 0.7, 1.5); else sbVuln(o, 0.05, 2);
        }
        addRing(P.x, P.y, sm.r * 0.3, sm.r, 0.28, SB_ELEM[el], 5, true);
      }
      if (sm.t >= sm.dur) G.sbStorm = null;
    }
    // 魔劍結界
    const f = G.sbField;
    if (f) {
      f.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= f.r + o.r) sbSlow(o, 0.7, 0.3);
      if (f.t >= f.dur) G.sbField = null;
    }
    for (const a of G.sbarcs) a.t += dt;
    G.sbarcs = G.sbarcs.filter(a => a.t < a.dur);
    for (const b of G.sbbursts) b.t += dt;
    G.sbbursts = G.sbbursts.filter(b => b.t < 0.35);
  },
  draw() {
    const P = G.P, now = G.t;
    const fi = img('fx_spellblade_0.webp'), wi = img('fx_spellblade_1.webp'), si = img('fx_spellblade_2.webp');
    // 魔劍結界：地上的符文圈
    const f = G.sbField;
    if (f) {
      const k = Math.min(1, f.t / 0.3) * Math.min(1, (f.dur - f.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ctx.skillFrame) ctx.skillFrame(fi.file, 16, 0, 0, f.r * 2.46);
      else if (ready(fi)) { ctx.rotate(now * 0.25); ctx.drawImage(fi, -f.r, -f.r, f.r * 2, f.r * 2); }
      else { ctx.strokeStyle = 'rgba(154,122,255,.9)'; ctx.fillStyle = 'rgba(154,122,255,.14)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 元素風暴：三種顏色的旋轉弧線
    const sm = G.sbStorm;
    if (sm) {
      const k = Math.min(1, sm.t / 0.25) * Math.min(1, (sm.dur - sm.t) / 0.3);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.lineCap = 'round';
      if (ctx.skillFrame) { ctx.globalAlpha = 0.76 * k; ctx.skillFrame(fi.file, 15, 0, 0, sm.r * 2.37); }
      else for (let i = 0; i < 6; i++) {
        const a = now * 5 + i / 6 * Math.PI * 2, r = sm.r * (0.45 + 0.5 * ((i * 0.37 + now * 0.8) % 1));
        ctx.globalAlpha = 0.55 * k; ctx.strokeStyle = SB_ELEM[i % 3]; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(0, 0, r, a, a + 1.1); ctx.stroke();
      }
      ctx.restore();
    }
    // 劍痕：地上發亮的裂痕
    for (const c of G.sbscars) {
      const k = Math.min(1, (c.dur - c.t) / 0.4);
      if (ctx.skillFrame) { ctx.skillFrame(si.file, 8, c.x, c.y, c.r * 2.4 * k); continue; }
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1, 0.6); ctx.globalAlpha = 0.55 * k;
      ctx.strokeStyle = '#b08aff'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(140,100,255,.16)';
      ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = '#e0d0ff';
      ctx.beginPath(); ctx.moveTo(-c.r * 0.6, -c.r * 0.2); ctx.lineTo(-c.r * 0.1, 0); ctx.lineTo(c.r * 0.15, -c.r * 0.25); ctx.lineTo(c.r * 0.6, c.r * 0.2); ctx.stroke();
      ctx.restore();
    }
    // 地劍：亮起的符文，然後刺出來的魔劍
    for (const w of G.sbswords) {
      if (w.t < 0) continue;
      const r = sbSwordR();
      if (!w.up) {
        const k = w.t / 0.3;
        ctx.save(); ctx.translate(w.x, w.y); ctx.scale(1, 0.6); ctx.globalAlpha = 0.35 + 0.4 * k; ctx.strokeStyle = '#b08aff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, r * (0.4 + 0.6 * k), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        continue;
      }
      const up = Math.min(1, (w.t - 0.3) / 0.1), fade = Math.min(1, Math.max(0, w.stay) / 0.3), h = 62 * up;
      ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.rot); ctx.globalAlpha = fade;
      if (ctx.skillFrame) ctx.skillFrame(si.file, w.tomb ? 12 : 7, 0, -h * 0.52, 104 * up, Math.min(11, Math.floor((w.t - 0.3) * 12 / (w.tomb ? 4 : 0.45))));
      else if (ready(si)) { ctx.beginPath(); ctx.rect(-40, -80, 80, 82); ctx.clip(); ctx.drawImage(si, -24, -h, 48, 72); }
      else {
        ctx.fillStyle = '#c8b8ff'; ctx.strokeStyle = '#2a1e50'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(7, -h + 14); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.lineTo(-7, -h + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
    // 元素爆發
    for (const b of G.sbbursts) {
      const k = b.t / 0.35, col = b.elem < 0 ? '#b08aff' : SB_ELEM[b.elem];
      ctx.save(); ctx.translate(b.x, b.y - 6); ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(0, 0, b.r * (0.5 + 0.5 * k), b.r * (0.5 + 0.5 * k) * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // 斬擊的弧光
    for (const a of G.sbarcs) {
      const k = a.t / a.dur, col = a.aurora ? (a.kind === 'p' ? '#ffd87a' : '#8af0e0') : SB_COL[a.kind];
      ctx.save(); ctx.translate(P.x, P.y - 18); ctx.scale(1, 0.8); ctx.rotate(a.ang); ctx.lineCap = 'round';
      if (ctx.skillFrame) {
        const slot = a.aurora ? 14 : a.big ? 4 : jobTier() ? 13 : 0;
        ctx.globalAlpha = a.aurora && a.kind === 'm' ? 0.48 : 0.88;
        ctx.skillFrame(si.file, slot, 0, 0, a.r * 2.28, Math.min(11, Math.floor(k * 12)));
        ctx.restore(); continue;
      }
      const sweep = a.half * 2, a0 = -a.half + sweep * Math.min(1, k * 1.6) - sweep * 0.55, a1 = -a.half + sweep * Math.min(1, k * 1.6);
      ctx.globalAlpha = 0.85 * (1 - k); ctx.strokeStyle = col; ctx.lineWidth = a.big ? 16 : 10;
      ctx.beginPath(); ctx.arc(0, 0, a.r * 0.82, Math.max(-a.half, a0), a1); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = a.big ? 5 : 3;
      ctx.beginPath(); ctx.arc(0, 0, a.r * 0.86, Math.max(-a.half, a0), a1); ctx.stroke();
      ctx.restore();
    }
    // 魔刃波：彎月形的劍氣，物理偏橘、魔法偏藍
    for (const w of G.sbwaves) {
      ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.ang);
      ctx.lineCap = 'round'; ctx.globalAlpha = 0.6; ctx.strokeStyle = SB_COL[w.kind]; ctx.lineWidth = w.all ? 13 : 9;
      ctx.beginPath(); ctx.arc(-16, 0, 26, -0.85, 0.85); ctx.stroke();
      ctx.globalAlpha = 1;
      if (ctx.skillFrame) ctx.skillFrame(wi.file, G.skills.twinblade ? 10 : 1, 0, 0, 75);
      else if (ready(wi)) ctx.drawImage(wi, -26, -26, 52, 52);
      else { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-16, 0, 26, -0.7, 0.7); ctx.stroke(); }
      ctx.restore();
    }
    // 交替增傷的提示：頭上兩顆小光點（橘＝下一招物理有加成、藍＝下一招魔法有加成）
    let i = 0;
    for (const kind of ['p', 'm']) {
      if (!(G.sbBuf[kind] > 0) && !G.sbField) { i++; continue; }
      ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = SB_COL[kind]; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(P.x + (i++ ? 9 : -9), P.y - 78 + Math.sin(now * 5 + i) * 1.5, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  },
};
['fx_spellblade_0.webp', 'fx_spellblade_1.webp', 'fx_spellblade_2.webp', 'icon_spellblade_basic.webp'].forEach(img);
for (const id of CLS_ORDER.spellblade.skills.concat(CLS_ORDER.spellblade.saint)) img(SKILLS[id].icon);
