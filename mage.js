'use strict';
// 法師（2026-12-01）：第三個職業。用法杖的魔法職業，三個流派：火焰流、冰霜流、雷電流；二轉大魔導士、三轉賢者。
// 這個檔要在 game.js、ranger.js 之後載入（用到 ranger.js 的 rgDensest）。
// 職業特性：技能範圍 +15%（大魔導士 +20%、賢者 +25%）。傷害吃魔法傷害（智力），冷卻吃吟唱速度（智力），不吃力量與敏捷。

Object.assign(BASE_CD, cdAdj({ fireball: 2.6, chain: 2.8, skyfire: 8, skybolt: 7, frostfield: 16 }));
// 2026-12-01 機器人第一輪：法師輸出比劍士低一到三成、而且常被打死（力量是 1，防禦幾乎是 0）。
// 連鎖閃電 12→16、天雷 40→60、火球 16→17；另外精神的一半算進防禦（見 stats）。
// 三職業一起比（每組 8 場）：法師新角色勝率偏高、第 6 關輸出最高卻最常被打死 → 普攻 12→11、火球冷卻 2.4→2.6 秒，防禦改成精神的七成；三轉的屬性多給 2 點體質（從敏捷挪過來）。
// 2026-12-04 全職業測試每 48 局只過 8 關 → 普攻 11→12、火球 17→19、連鎖閃電 16→18、天火 34→38。
Object.assign(BASE_DMG, { fireball: 19, burn: 3, aura: 4, chain: 18, skyfire: 38, skybolt: 60 });
const MG_BASIC = 12, MG_RANGE = 320, MG_FIRE_RANGE = 400, MG_FIRE_R = 70, MG_BURN_TIME = 3, MG_AURA_R = 110, MG_AURA_TICK = 0.5, MG_AURA_SLOW = 0.7;
const MG_CHAIN_RANGE = 380, MG_CHAIN_HOP = 150, MG_AREA = [0.15, 0.20, 0.25];   // 職業特性：技能範圍（法師、大魔導士、賢者）
const MG_FIELD_TIME = 5, MG_FIELD_R = 200, MG_FIELD_SLOW = 0.7, MG_FIELD_VULN = 0.12;

Object.assign(SKILLS, {
  // ---- 火焰流 ----
  fireball: { name: '火球', school: '火焰流', role: '主攻', icon: 'icon_fireball.webp', desc: `朝最近的敵人發射火球，命中後爆炸，半徑 ${MG_FIRE_R}，傷害 ${BASE_DMG.fireball}，冷卻 ${BASE_CD.fireball} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  burn: { name: '燃燒', school: '火焰流', role: '輔助', needs: 'fireball', icon: 'icon_burn.webp', desc: `被火球炸到的敵人燃燒 ${MG_BURN_TIME} 秒，每 0.5 秒受 ${BASE_DMG.burn} 傷害`, ups: { burn: 0.2, dur: 0.5 } },
  fireM: { name: '火焰精通', school: '火焰流', role: '強化', needs: 'fireball', icon: 'icon_fire_mastery.webp', desc: '火球的爆炸半徑 +25%', ups: { area: 0.05 } },
  meteor: { name: '隕石', school: '火焰流', role: '奧義', needs: 'fireball', icon: 'icon_meteor.webp', desc: '每第 4 顆火球變成從天而降的隕石，爆炸半徑與傷害都是 2 倍', ups: { dmg: 0.2 } },
  // ---- 冰霜流 ----
  aura: { name: '冰霜光環', school: '冰霜流', role: '主攻', icon: 'icon_aura.webp', desc: `常駐環繞自己，半徑 ${MG_AURA_R}；範圍內的敵人每 ${MG_AURA_TICK} 秒受 ${BASE_DMG.aura} 傷害，並緩速 30%`, ups: { dmg: 0.2, area: 0.1 } },
  freeze: { name: '冰封', school: '冰霜流', role: '輔助', needs: 'aura', icon: 'icon_freeze.webp', desc: '在光環內連續停留 3 秒的敵人定身 1 秒；同一個敵人 6 秒內只會被冰封一次（頭目不會被定身）', ups: { dur: 0.25 } },
  frostM: { name: '冰霜精通', school: '冰霜流', role: '強化', needs: 'aura', icon: 'icon_frost_mastery.webp', desc: '對緩速或定身中的敵人，所有傷害 +20%', farLabel: '對緩速、定身敵人的傷害', ups: { far: 0.04 } },
  blizzard: { name: '暴風雪', school: '冰霜流', role: '奧義', needs: 'aura', icon: 'icon_blizzard.webp', desc: '冰霜光環的半徑 +50%，對定身中的敵人傷害是 3 倍', ups: { area: 0.1 } },
  // ---- 雷電流 ----
  chain: { name: '連鎖閃電', school: '雷電流', role: '主攻', icon: 'icon_chain.webp', desc: `打擊最近的敵人後再彈跳 3 次（彈跳距離 ${MG_CHAIN_HOP}），每一下傷害 ${BASE_DMG.chain}，冷卻 ${BASE_CD.chain} 秒`, ups: { dmg: 0.2, cdr: 0.05, count: 1, crit: 0.05 } },
  shock: { name: '感電', school: '雷電流', role: '輔助', needs: 'chain', icon: 'icon_shock.webp', desc: '被閃電打中的敵人易傷 4 秒，受到的所有傷害 +15%', ups: { vuln: 0.03 } },
  boltM: { name: '雷電精通', school: '雷電流', role: '強化', needs: 'chain', icon: 'icon_bolt_mastery.webp', desc: '連鎖閃電多彈跳 2 次', ups: { count: 1 } },
  thunderstorm: { name: '雷暴', school: '雷電流', role: '奧義', needs: 'chain', icon: 'icon_thunderstorm.webp', desc: '閃電彈跳結束時，在最後一個目標身上落雷：半徑 80，傷害 2 倍', ups: { dmg: 0.2, area: 0.1 } },
  // ---- 賢者（三轉）專屬：天火（天火流）、天雷（天雷流）放主動欄；冰域（天霜流）放輔助欄 ----
  skyfire: { name: '天火', school: '天火流', role: '主攻', job3: true, icon: 'icon_skyfire.webp', desc: `每 ${BASE_CD.skyfire} 秒落下 3 顆天火，各自砸向附近隨機一個敵人，對半徑 80 內的敵人造成 ${BASE_DMG.skyfire} 傷害`, ups: { dmg: 0.2, cdr: 0.05, count: 1, area: 0.1 } },
  skybolt: { name: '天雷', school: '天雷流', role: '主攻', job3: true, icon: 'icon_skybolt.webp', desc: `每 ${BASE_CD.skybolt} 秒劈下一道天雷，在 6 個敵人之間跳躍（跳躍距離 220），每一下 ${BASE_DMG.skybolt} 傷害`, ups: { dmg: 0.2, cdr: 0.05, count: 1 } },
  frostfield: { name: '冰域', school: '天霜流', role: '輔助', job3: true, icon: 'icon_frostfield.webp', desc: `每 ${BASE_CD.frostfield} 秒展開跟著自己的冰域 ${MG_FIELD_TIME} 秒（半徑 ${MG_FIELD_R}）：裡面的敵人緩速 30%，並多受 12% 傷害`, ups: { cdr: 0.06, area: 0.1, dur: 0.5, vuln: 0.03 } },
});
PASSIVES.magicheart = { name: '魔心', tag: '賢者被動', job3: true, cls: 'mage', icon: 'icon_passive_magicheart.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.mage = { skills: ['fireball', 'burn', 'fireM', 'meteor', 'aura', 'freeze', 'frostM', 'blizzard', 'chain', 'shock', 'boltM', 'thunderstorm'], support: ['burn', 'freeze', 'shock', 'aegis', 'breath', 'daunt', 'stride', 'frostfield'], saint: ['skyfire', 'skybolt', 'frostfield'] };

// 同一張卡在法師身上顯示的名字、圖示與說明。前面的職業可能已經換過一次（ranger.js），所以要接在它後面，不能蓋掉。
function mgIs() { return heroClass() === 'mage'; }
function mgSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => mgIs() ? mine : prev(), enumerable: true, configurable: true });
}
mgSwap(SKILLS.basic, 'icon', 'icon_basic_staff.webp');
mgSwap(SKILLS.basic, 'desc', `朝最近的敵人射出一顆魔彈，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），射程 ${MG_RANGE}，傷害 ${MG_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) mgSwap(SKILLS[id], 'school', '法師');
mgSwap(SKILLS.aegis, 'name', '魔力護盾'); mgSwap(SKILLS.aegis, 'icon', 'icon_sup_manashield.webp');
mgSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身上凝出一層 ${AEGIS_BASE} 點的魔力護盾（臨時護盾，先扣這一層，不會疊加）`);
mgSwap(PASSIVES.edge, 'name', '魔導修練');
mgSwap(PASSIVES.thirst, 'name', '汲魔');

// 終極技：每一張技能卡各一個。
Object.assign(ULTS, {
  fireball: { name: '連環爆', desc: '火球爆炸後，周圍再接連炸開 3 次小爆炸，每次傷害 60%', icon: 'ult_fireball.webp' },
  burn: { name: '燎原', desc: '燃燒中的敵人死亡時，火焰會蔓延到半徑 100 內的其他敵人身上', icon: 'ult_burn.webp' },
  fireM: { name: '熔岩', desc: '火球爆炸的地方留下熔岩 3 秒，踩在上面的敵人每 0.5 秒受 4 傷害', icon: 'ult_fireM.webp' },
  aura: { name: '冰刺環', desc: '冰霜光環每 4 秒向四周射出一圈 10 支冰刺，每支傷害是光環的 4 倍', icon: 'ult_aura.webp' },
  freeze: { name: '碎冰', desc: '敵人被冰封的瞬間受到光環 8 倍的傷害', icon: 'ult_freeze.webp' },
  frostM: { name: '絕對零度', desc: '冰霜光環的緩速從 30% 提高到 50%', icon: 'ult_frostM.webp' },
  chain: { name: '分岔', desc: '閃電每彈跳一次，有 30% 機率多分出一道打向旁邊的另一個敵人', icon: 'ult_chain.webp' },
  shock: { name: '超載', desc: '閃電打中已經感電的敵人時，額外引發一次 60% 傷害的電擊', icon: 'ult_shock.webp' },
  boltM: { name: '雷球', desc: '每第 3 次連鎖閃電，在最後一個目標的位置留下一顆雷球 3 秒，每 0.5 秒電擊附近的一個敵人', icon: 'ult_boltM.webp' },
});
mgSwap(ULTS.basic, 'name', '三連彈'); mgSwap(ULTS.basic, 'desc', '每第 4 下普攻改成一次射出 3 顆魔彈，每顆傷害 200%'); mgSwap(ULTS.basic, 'icon', 'ult_basic_staff.webp');
ULT_EVERY.boltM = 3; ULT_TIME.aura = 4; ULT_TIME_MIN.aura = 1.5;

// ---------- 小工具 ----------
function mgExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && (b === 'fire' || b === 'frost') && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.mage.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'skyfire') v += 0.10 * tl('fire3', 'sig');
  if (id === 'skybolt') v += 0.10 * tl('bolt3', 'sig');
  return v;
}
function mgNear(x, y, r, skip) { let b = null, bd = r; for (const o of G.enemies) { if (o.dead || o.under || (skip && skip.has(o))) continue; const d = Math.hypot(o.x - x, o.y - y) - o.r; if (d < bd) { bd = d; b = o; } } return b; }
function mgZap(x1, y1, x2, y2, big, hop = null) {   // 一道閃電的畫面：中間隨機折幾下
  const pts = [[x1, y1]], n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 36));
  for (let i = 1; i < n; i++) pts.push([x1 + (x2 - x1) * i / n + rand(-10, 10), y1 + (y2 - y1) * i / n + rand(-10, 10)]);
  pts.push([x2, y2]); G.mzaps.push({ pts, t: 0, big, hop });
}
// 火球（或隕石、連環爆）爆炸。
function mgExplode(x, y, r, base, opts) {
  const S = G.skills, sf = S.fireball, o = opts || {}; let hits = 0;
  for (const e of G.enemies) {
    if (e.dead || e.under || Math.hypot(e.x - x, e.y - y) > r + e.r) continue;
    hitEnemy(e, base, 'fireball', false, mgExtra('fireball')); hits++;
    if (e.dead) continue;
    if (S.burn) { e.burnT = MG_BURN_TIME + S.burn.b.dur; e.burnDps = BASE_DMG.burn * (1 + S.burn.b.burn) * (1 + talentEff('burn')); if (!(e.burnTick > 0)) e.burnTick = 0.5; }
    if (tl('fire', 'specB2')) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, 0.03 * tl('fire', 'specB2')); e.vulnT = Math.max(e.vulnT || 0, 3); }   // 灼傷
  }
  addRing(x, y - 8, r * 0.3, r, 0.3, '#ff9a3c', 8); addParts(x, y - 8, 14, '#ffd27a', 300, 0.4, 5); shake(o.big ? 6 : 3); SFX.play(o.big ? 'impact' : 'fireboom');
  G.mbooms.push({ x, y, r, t: 0, big: o.big });
  if (o.main) {
    if (sf && tl('fire', 'haste')) sf.cd *= 1 - 0.01 * tl('fire', 'haste') * Math.min(10, hits);   // 餘燼
    if (hasUlt('fireball')) for (let i = 0; i < 3; i++) { const a = rand(0, Math.PI * 2), d = r * rand(0.5, 0.95); G.mdelay.push({ t: 0.18 + i * 0.14, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: r * 0.6 * ultA('fireball'), base: base * 0.6 }); }   // 連環爆
    if (hasUlt('fireM')) G.mlava.push({ x, y, r: r * ultA('fireM'), t: 0, dur: 3, tick: 0.5 });   // 熔岩
  }
}
// 一次連鎖閃電：從 (sx, sy) 打向 e，接著彈跳 hops 次。回傳最後一個目標。
function mgChain(sx, sy, e, hops, hopR, base, id, extra) {
  const S = G.skills, hit = new Set(); let cur = e, px = sx, py = sy, last = e;
  for (let i = 0; i <= hops && cur; i++) {
    hit.add(cur); mgZap(px, py - 16, cur.x, cur.y - cur.h * 0.5, id === 'skybolt', id === 'chain' ? i : 0);
    const was = cur.vulnT > 0 && cur.shocked;
    const res = hitEnemy(cur, base * (id === 'chain' && S.boltM && i > hops - 2 - S.boltM.b.count ? 1 + talentEff('boltM') : 1), id, false, extra);
    if (id === 'chain') {
      if (cur.dead && S.chain && Math.random() < 0.12 * tl('bolt', 'specA2')) { if (S.chain.cd > 0) S.chain.cd = Math.min(S.chain.cd, 0.05); else S.chain.hunt = true; }   // 獵雷（正在放的這一次，等冷卻設好再歸零）
      if (res && res.crit && tl('bolt', 'specB2')) { for (const o of G.enemies) if (o !== cur && !o.dead && Math.hypot(o.x - cur.x, o.y - cur.y) <= 70 + o.r) hitEnemy(o, res.v * 0.2 * tl('bolt', 'specB2') / (1 + G.st.phys), 'talent'); addRing(cur.x, cur.y - 10, 10, 70, 0.25, '#cfe6ff', 5); }   // 落雷殘響
      if (was && hasUlt('shock') && !cur.dead) hitEnemy(cur, base * 0.6 * ultA('shock'), 'chain', false, extra);   // 超載
      if (hasUlt('chain') && Math.random() < 0.3) { const side = mgNear(cur.x, cur.y, hopR * ultA('chain'), hit); if (side) { mgZap(cur.x, cur.y - 16, side.x, side.y - side.h * 0.5); hitEnemy(side, base, 'chain', false, extra); if (S.shock && !side.dead) { side.vuln = Math.max(side.vulnT > 0 && side.vuln ? side.vuln : 0, (0.15 + S.shock.b.vuln) * (1 + talentEff('shock'))); side.vulnT = 4; side.shocked = true; } } }   // 分岔
    }
    if (S.shock && !cur.dead && (id === 'chain' || id === 'skybolt')) { cur.vuln = Math.max(cur.vulnT > 0 && cur.vuln ? cur.vuln : 0, (0.15 + S.shock.b.vuln) * (1 + talentEff('shock'))); cur.vulnT = 4; cur.shocked = true; }
    last = cur; px = cur.x; py = cur.y;
    cur = mgNear(px, py, hopR, hit);
  }
  return last;
}

// ---------- 掛點 ----------
CLS_HOOK.mage = {
  start() {
    G.orbs = []; G.mzaps = []; G.mbooms = []; G.mdelay = []; G.mlava = []; G.mfalls = []; G.mballs = []; G.mfield = null; G.mgKills = 0; G.mgSpike = 0;
    if (tl('fire', 'headstart') >= 1) {
      const w = G.skills.fireball = mkSkill(); G.branchGot.fire = true;
      if (tl('fire', 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
    }
    G.P.extraShield = Math.max(G.P.extraShield || 0, 25 * tl('frost', 'headstart'));
  },
  // 數值：傷害改吃魔法傷害、冷卻改吃吟唱速度；拿掉劍士的固定傷害加成，換成法師的範圍特性與天賦。
  stats(st) {
    const P = G.P, a = P.attrs, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, gs = k => G.gear.stats[k] || 0;
    const dmg = 0.02 * (tl('fire', 'specA') + tl('frost', 'specB')) + advSum('fire', 'stat', ADV_STAT.fire[1], ADV_STAT.fire[2]) + 0.015 * tl('fire3', 'extra') * ownedIn('主動') - flat;
    st.magic += dmg + itemValue('sword');
    st.phys = st.magic;   // 傷害公式用的是 phys，法師的技能全部算魔法傷害
    st.atkSpeed = Math.min(2, st.atkSpeed - a.agility * 0.01 - gs('atkSpeed') + a.intelligence * 0.01 + gs('cast') + 0.02 * (tl('fire', 'specB') + tl('bolt', 'specA')));
    st.crit = Math.min(0.6, st.crit + 0.01 * tl('bolt', 'specB') + advSum('bolt', 'stat', ADV_STAT.bolt[1], ADV_STAT.bolt[2]) + 0.03 * passive('magicheart'));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('bolt2', 'sig') + 0.08 * tl('bolt3', 'extra') + 0.10 * passive('magicheart'));
    st.maxHp *= 1 + advSum('frost', 'stat', ADV_STAT.frost[1], ADV_STAT.frost[2]);
    st.mdef += 2 * tl('frost', 'specA');
    st.def += Math.round(a.spirit * 0.5) + 3 * tl('frost2', 'sig') + (P.focus ? 6 * tl('frost', 'affinity') : 0);   // 魔力護體：精神的一半算進防禦
    st.area *= 1 + MG_AREA[Math.min(2, j)];
    st.speed *= 1 + (P.moving ? 0.03 * tl('bolt', 'affinity') : 0);
  },
  hitMult(e, id) {
    const S = G.skills; let m = 0;
    if (S.frostM && (e.slowT > 0 || e.stun > 0)) m += (0.20 + S.frostM.b.far) * (1 + talentEff('frostM'));
    if (tl('bolt', 'headstart') && e.hp >= e.maxHp) m += 0.15 * tl('bolt', 'headstart');
    if ((id === 'chain' || id === 'skybolt') && (e.elite || e.rank)) m += 0.06 * tl('bolt', 'bmastery');
    return m;
  },
  kill(e) {
    const lv = tl('fire', 'affinity');
    if (lv && ++G.mgKills >= 20) { G.mgKills = 0; const v = G.st.maxHp * 0.02 * lv; G.P.hp = Math.min(G.st.maxHp, G.P.hp + v); G.nums.push({ x: G.P.x, y: G.P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
    // 燎原：燃燒中的敵人死掉，火燒到旁邊的敵人身上。
    if (e.burnT > 0 && hasUlt('burn')) { const r = 100 * ultA('burn'); for (const o of G.enemies) if (!o.dead && o !== e && Math.hypot(o.x - e.x, o.y - e.y) <= r + o.r) { o.burnT = Math.max(o.burnT || 0, MG_BURN_TIME); o.burnDps = Math.max(o.burnDps || 0, e.burnDps); if (!(o.burnTick > 0)) o.burnTick = 0.5; } addRing(e.x, e.y - 8, 10, r, 0.3, '#ff7a2c', 5); }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：魔彈
    s = S.basic;
    if (s.cd <= 0) {
      const range = MG_RANGE * (1 + s.b.area);
      if ((e = nearest(range))) {
        const list = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) - o.r <= range).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, basicTargets());
        const triple = s.ult && ultTick('basic');
        for (const o of list) {
          const ang = Math.atan2(o.y - P.y, o.x - P.x);
          for (const d of (triple ? [-0.18, 0, 0.18] : [0])) G.orbs.push({ x: P.x + Math.cos(ang) * 14, y: P.y + Math.sin(ang) * 14, ang: ang + d, v: 560, w: 9, left: range * (triple ? ultA('basic') : 1), id: 'basic', base: MG_BASIC * (triple ? 2 : 1), kind: 'orb', hit: new Set(), pierce: 0, big: triple });
        }
        SFX.play('magicbolt'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 火球：飛到目標附近就爆炸。每第 4 顆是隕石（奧義）。
    if ((s = S.fireball) && s.cd <= 0 && (e = nearest(MG_FIRE_RANGE))) {
      const M = S.fireM, r = MG_FIRE_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('fire', 'expand') + 0.05 * tl('fire2', 'sig')) * (M ? 1 + (0.25 + M.b.area) * (1 + talentEff('fireM')) : 1);
      s.n++;
      if (S.meteor && s.n % 4 === 0) G.mfalls.push({ x: e.x, y: e.y, r: r * 2, t: 0, delay: 0.5, base: BASE_DMG.fireball * 2 * (1 + S.meteor.b.dmg) * (1 + talentEff('meteor')), kind: 'meteor' });
      else { const ang = Math.atan2(e.y - P.y, e.x - P.x); G.orbs.push({ x: P.x + Math.cos(ang) * 14, y: P.y + Math.sin(ang) * 14, ang, v: 500, w: 11, left: Math.hypot(e.x - P.x, e.y - P.y) + 30, id: 'fireball', base: BASE_DMG.fireball, kind: 'fire', r, hit: new Set(), pierce: 0 }); }
      SFX.play('fireball'); s.cd = cooldown('fireball'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      if (!s.echoed && Math.random() < 0.08 * tl('fire', 'specA2')) { s.cd = 0.2; s.echoed = true; } else s.echoed = false;   // 連珠火
    }
    // 冰霜光環：常駐，每隔一段時間結算一次。
    if ((s = S.aura) && s.cd <= 0) {
      const bz = S.blizzard, r = MG_AURA_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('frost', 'expand')) * (bz ? 1 + (0.5 + bz.b.area) * (1 + talentEff('blizzard')) : 1);
      const slow = hasUlt('frostM') ? 0.5 : MG_AURA_SLOW, extra = mgExtra('aura');
      G.mauraR = r;
      for (const o of G.enemies) {
        if (o.dead || o.under) continue;
        if (Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) { o.auraT = 0; continue; }
        hitEnemy(o, BASE_DMG.aura * (bz && o.stun > 0 ? 3 : 1), 'aura', false, extra);
        if (o.dead) continue;
        o.slowT = Math.max(o.slowT || 0, 0.8); o.slowK = slow;
        if (tl('frost', 'specB2')) { o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, 0.02 * tl('frost', 'specB2')); o.vulnT = Math.max(o.vulnT || 0, 0.8); }   // 寒氣
        if (Math.random() < 0.02 * tl('frost', 'specA2')) stunEnemy(o, 0.5);   // 凍傷
        if (S.freeze) {
          o.auraT = (o.auraT || 0) + MG_AURA_TICK;
          if (o.auraT >= 3 && G.t - (o.frzAt === undefined ? -99 : o.frzAt) >= 6) {
            o.auraT = 0; o.frzAt = G.t; stunEnemy(o, (1 + S.freeze.b.dur) * (1 + talentEff('freeze')));
            addRing(o.x, o.y - 10, 6, 34, 0.3, '#bfe8ff', 5);
            if (hasUlt('freeze')) hitEnemy(o, BASE_DMG.aura * 8 * ultA('freeze'), 'aura', false, extra);   // 碎冰
          }
        }
      }
      s.cd = MG_AURA_TICK * (1 - 0.05 * tl('frost', 'haste')) * (1 - advOf('aura', 'tempo'));
      // 冰刺環（終極技）：每隔幾秒向四周射一圈冰刺。
      if (s.ult) { G.mgSpike -= MG_AURA_TICK; if (G.mgSpike <= 0 && nearest(r + 120)) { G.mgSpike = ultTime('aura'); const a0 = rand(0, 6.28); for (let i = 0; i < 10; i++) G.orbs.push({ x: P.x, y: P.y, ang: a0 + i / 10 * Math.PI * 2, v: 520, w: 9, left: (r + 160) * ultA('aura'), id: 'aura', base: BASE_DMG.aura * 4, kind: 'ice', hit: new Set(), pierce: 2, extra }); SFX.play('frost'); } }
    }
    // 連鎖閃電
    if ((s = S.chain) && s.cd <= 0 && (e = nearest(MG_CHAIN_RANGE))) {
      const M = S.boltM, hl = tl('bolt', 'haste');
      const hops = 3 + hitMore('chain') + s.b.count + (M ? 2 + M.b.count : 0) + (hl && ++s.m % 4 === 0 ? 2 * hl : 0), hopR = MG_CHAIN_HOP * st.area * (1 + 0.10 * tl('bolt', 'expand'));
      const last = mgChain(P.x, P.y, e, hops, hopR, BASE_DMG.chain, 'chain', mgExtra('chain'));
      const ts = S.thunderstorm;
      if (ts && last) { const r = 80 * st.area * (1 + ts.b.area); G.hitFree = true; for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - last.x, o.y - last.y) <= r + o.r) hitEnemy(o, BASE_DMG.chain * 2 * (1 + ts.b.dmg) * (1 + talentEff('thunderstorm')), 'chain', false, mgExtra('chain')); G.hitFree = false; mgZap(last.x, last.y - 320, last.x, last.y - 10, true); addRing(last.x, last.y - 8, 12, r, 0.3, '#cfe6ff', 7); shake(4); }
      if (hasUlt('boltM') && ultTick('boltM') && last) G.mballs.push({ x: last.x, y: last.y, t: 0, dur: 3, tick: 0.5, r: 130 * ultA('boltM') });   // 雷球
      SFX.play('chainzap'); s.cd = s.hunt ? 0.05 : cooldown('chain'); s.hunt = false; P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
    // ---- 賢者專屬 ----
    if ((s = S.skyfire) && s.cd <= 0) {
      const near = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) <= 500);
      if (near.length) {
        const n = 3 + s.b.count, r = 80 * st.area * (1 + s.b.area);
        for (let i = 0; i < n; i++) { const o = near[Math.floor(Math.random() * near.length)]; G.mfalls.push({ x: o.x + rand(-20, 20), y: o.y + rand(-20, 20), r, t: -i * 0.12, delay: 0.5, base: BASE_DMG.skyfire, kind: 'skyfire' }); }
        SFX.play('fall'); s.cd = cooldown('skyfire');
      }
    }
    if ((s = S.skybolt) && s.cd <= 0 && (e = rgDensest(480, 160))) {
      mgZap(e.x, e.y - 340, e.x, e.y - 10, true);
      mgChain(e.x, e.y - 40, e, hitShown('skybolt') - 1, 220 * st.area, BASE_DMG.skybolt, 'skybolt', mgExtra('skybolt'));
      SFX.play('thunder'); shake(5); s.cd = cooldown('skybolt');
    }
    if ((s = S.frostfield) && s.cd <= 0 && nearest(MG_FIELD_R)) {
      G.mfield = { t: 0, dur: MG_FIELD_TIME + s.b.dur + 0.6 * tl('frost3', 'sig'), r: MG_FIELD_R * st.area * (1 + s.b.area), vuln: MG_FIELD_VULN + s.b.vuln };
      SFX.play('frost'); s.cd = cooldown('frostfield'); addRing(P.x, P.y, 20, G.mfield.r, 0.5, '#bfe8ff', 6, true);
    }
    // ---- 通用輔助技（和劍士共用同一套做法） ----
    if ((s = S.aegis)) {   // 魔力護盾
      s.cd -= dt;
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('holy'); addRing(P.x, P.y, 14, 64, 0.45, '#c9b6ff', 7, true); addParts(P.x, P.y - 20, 10, '#e6dcff', 180, 0.5, 4); }
    }
    if ((s = S.breath)) {
      s.cd -= dt;
      if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
        const v = st.maxHp * (BREATH_BASE + s.b.heal); P.hp = Math.min(st.maxHp, P.hp + v); s.cd = cooldown('breath'); SFX.play('heal');
        G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); addRing(P.x, P.y, 10, 50, 0.5, '#8fe08a', 6, true); addParts(P.x, P.y - 10, 12, '#b8f2a8', 140, 0.7, 4);
      }
    }
    if ((s = S.daunt)) {
      s.cd -= dt;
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
      s.cd -= dt;
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#a8f0e0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills;
    // 魔彈、火球、冰刺
    for (const a of G.orbs) {
      const step = a.v * dt;
      a.x += Math.cos(a.ang) * step; a.y += Math.sin(a.ang) * step; a.left -= step; a.t = (a.t || 0) + dt;
      for (const e of G.enemies) {
        if (e.dead || e.under || a.hit.has(e)) continue;
        if (Math.hypot(e.x - a.x, e.y - a.y) > a.w + e.r + 4) continue;
        a.hit.add(e);
        if (a.kind === 'fire') { a.left = 0; break; }
        hitEnemy(e, a.base, a.id, false, a.extra || 0);
        if (a.pierce <= 0) { a.left = 0; break; }
        a.pierce--;
      }
      if (a.left <= 0 && a.kind === 'fire') mgExplode(a.x, a.y, a.r, a.base, { main: true });
    }
    G.orbs = G.orbs.filter(a => a.left > 0);
    // 從天上掉下來的（隕石、天火）
    for (const f of G.mfalls) {
      f.t += dt;
      if (!f.done && f.t >= f.delay) {
        f.done = true;
        if (f.kind === 'meteor') mgExplode(f.x, f.y, f.r, f.base, { main: true, big: true });
        else { for (const e of G.enemies) if (!e.dead && !e.under && Math.hypot(e.x - f.x, e.y - f.y) <= f.r + e.r) hitEnemy(e, f.base, 'skyfire', false, mgExtra('skyfire')); addRing(f.x, f.y - 8, f.r * 0.3, f.r, 0.3, '#ffb347', 8); addParts(f.x, f.y - 8, 12, '#ffe0a0', 280, 0.4, 5); shake(4); SFX.play('impact'); G.mbooms.push({ x: f.x, y: f.y, r: f.r, t: 0, sky: true }); }
      }
    }
    G.mfalls = G.mfalls.filter(f => !f.done);
    // 連環爆：延遲的小爆炸
    for (const d of G.mdelay) { d.t -= dt; if (d.t <= 0 && !d.done) { d.done = true; mgExplode(d.x, d.y, d.r, d.base, {}); } }
    G.mdelay = G.mdelay.filter(d => !d.done);
    // 熔岩
    for (const f of G.mlava) { f.t += dt; f.tick -= dt; if (f.tick <= 0) { f.tick += 0.5; for (const e of G.enemies) if (!e.dead && !e.under && Math.hypot(e.x - f.x, e.y - f.y) <= f.r + e.r) hitEnemy(e, 4, 'fireball', false, mgExtra('fireball')); } }
    G.mlava = G.mlava.filter(f => f.t < f.dur);
    // 雷球
    for (const b of G.mballs) { b.t += dt; b.tick -= dt; if (b.tick <= 0) { b.tick += 0.5; const e = mgNear(b.x, b.y, b.r); if (e) { mgZap(b.x, b.y - 26, e.x, e.y - e.h * 0.5); hitEnemy(e, BASE_DMG.chain * 0.5, 'chain', false, mgExtra('chain')); } } }
    G.mballs = G.mballs.filter(b => b.t < b.dur);
    // 燃燒
    if (S.burn) for (const e of G.enemies) {
      if (e.dead || !(e.burnT > 0)) continue;
      e.burnT -= dt; e.burnTick -= dt;
      if (e.burnTick <= 0) { e.burnTick += 0.5; hitEnemy(e, e.burnDps, 'burn', false, mgExtra('burn')); }
    }
    // 冰域：跟著自己
    const z = G.mfield;
    if (z) {
      z.t += dt;
      for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= z.r + e.r) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, MG_FIELD_SLOW); e.slowT = Math.max(e.slowT || 0, 0.3); e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, z.vuln); e.vulnT = Math.max(e.vulnT || 0, 0.3); }
      if (z.t >= z.dur) G.mfield = null;
    }
    for (const b of G.mzaps) b.t += dt;
    G.mzaps = G.mzaps.filter(b => b.t < 0.22);
    for (const b of G.mbooms) b.t += dt;
    G.mbooms = G.mbooms.filter(b => b.t < 0.35);
  },
  draw() {
    const P = G.P, S = G.skills, now = G.t;
    // 冰域
    const z = G.mfield, zi = img('fx_frostfield.webp');
    if (z) {
      const k = Math.min(1, z.t / 0.3) * Math.min(1, (z.dur - z.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ready(zi)) { ctx.rotate(-now * 0.2); ctx.drawImage(zi, -z.r, -z.r, z.r * 2, z.r * 2); }
      else { ctx.fillStyle = 'rgba(160,220,255,.16)'; ctx.strokeStyle = 'rgba(160,220,255,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 冰霜光環
    if (S.aura && G.mauraR) {
      const r = G.mauraR, ai = img('fx_aura.webp');
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 + 0.08 * Math.sin(now * 4);
      if (ready(ai)) { ctx.rotate(now * 0.5); ctx.drawImage(ai, -r, -r, r * 2, r * 2); }
      else { const g = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r); g.addColorStop(0, 'rgba(150,215,255,0)'); g.addColorStop(0.8, 'rgba(150,215,255,.28)'); g.addColorStop(1, 'rgba(210,240,255,.7)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    // 熔岩
    const li = img('fx_ember.webp');
    for (const f of G.mlava) {
      const k = Math.min(1, f.t / 0.2) * Math.min(1, (f.dur - f.t) / 0.5);
      ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.7); ctx.globalAlpha = (0.6 + 0.1 * Math.sin(now * 12 + f.x)) * k;
      if (ready(li)) ctx.drawImage(li, -f.r, -f.r, f.r * 2, f.r * 2);
      else { ctx.fillStyle = 'rgba(240,110,40,.5)'; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    // 掉下來的隕石、天火：地上先有落點，火球從上面落下。
    const mi = img('fx_meteor.webp');
    for (const f of G.mfalls) {
      if (f.t < 0) continue;
      const k = Math.min(1, f.t / f.delay);
      ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.7); ctx.strokeStyle = 'rgba(200,60,20,.7)'; ctx.fillStyle = 'rgba(240,110,40,.16)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, f.r * (0.4 + 0.6 * k), 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      const sz = f.kind === 'meteor' ? 110 : 70, fy = f.y - (1 - k) * 300;
      ctx.save(); ctx.translate(f.x + (1 - k) * 90, fy - 20);
      if (ctx.fallingFire) ctx.fallingFire(f.kind, k, sz);
      else if (ready(mi)) ctx.drawImage(mi, -sz / 2, -sz / 2, sz, sz);
      else { ctx.fillStyle = '#ff7a2c'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, sz * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 爆炸的火光
    const bi = img('fx_fireboom.webp');
    for (const b of G.mbooms) {
      const k = b.t / 0.35, r = b.r * (0.6 + 0.5 * k);
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(b.x, b.y - 10);
      if (ctx.meadow) ctx.meadow(b.sky ? 25 : b.big ? 13 : 30, 0, 0, r * 2, k);
      else if (ready(bi)) ctx.drawImage(bi, -r, -r, r * 2, r * 2);
      else { const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r); g.addColorStop(0, 'rgba(255,240,170,.95)'); g.addColorStop(0.5, 'rgba(255,150,50,.7)'); g.addColorStop(1, 'rgba(220,70,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    // 雷球
    for (const b of G.mballs) {
      const r = 16 + 3 * Math.sin(now * 14);
      ctx.save(); ctx.translate(b.x, b.y - 26); ctx.shadowColor = '#9fd0ff'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#eaf6ff'; ctx.strokeStyle = '#3d6fd0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // 魔彈、火球、冰刺
    const oi = img('fx_orb.webp'), fi = img('fx_fireball.webp'), ii = img('fx_iceshard.webp');
    for (const a of G.orbs) {
      ctx.save(); ctx.translate(a.x, a.y - 18); ctx.rotate(a.ang);
      const im = a.kind === 'fire' ? fi : a.kind === 'ice' ? ii : oi, sz = a.kind === 'fire' ? 46 : a.big ? 36 : 28;
      ctx.shadowColor = a.kind === 'fire' ? '#ff9a3c' : a.kind === 'ice' ? '#bfe8ff' : '#c9b6ff'; ctx.shadowBlur = 12;
      if (ready(im)) ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
      else { ctx.fillStyle = a.kind === 'fire' ? '#ff8a2c' : a.kind === 'ice' ? '#dff3ff' : '#b79cff'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, sz * 0.36, sz * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 閃電
    for (const b of G.mzaps) {
      const delay = ctx.meadow ? Math.min(b.hop || 0, 6) * 0.018 : 0;
      if (b.t < delay) continue;
      const k = 1 - (b.t - delay) / (0.22 - delay);
      if (ctx.meadow && !b.big && b.hop != null) {
        const [x, y] = b.pts.at(-1);
        ctx.meadow(45, x, y, 54, 1 - k, 0, k);
      }
      ctx.save(); ctx.globalAlpha = k; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = '#9fd0ff'; ctx.shadowBlur = 14;
      for (const [w, c] of [[b.big ? 12 : 8, '#3d6fd0'], [b.big ? 6 : 4, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(b.pts[0][0], b.pts[0][1]); for (let i = 1; i < b.pts.length; i++) ctx.lineTo(b.pts[i][0], b.pts[i][1]); ctx.stroke(); }
      ctx.restore();
    }
  },
};
// 預先載入法師的圖
['fx_orb.webp', 'fx_fireball.webp', 'fx_iceshard.webp', 'fx_meteor.webp', 'fx_fireboom.webp', 'fx_aura.webp', 'fx_frostfield.webp', 'icon_basic_staff.webp'].forEach(img);
for (const id of CLS_ORDER.mage.skills.concat(CLS_ORDER.mage.saint)) img(SKILLS[id].icon);
