'use strict';
// 盜賊（2026-12-02）：第十二個職業。拿鉤刃的資源型機動職業，三個流派：鉤刃流、陷阱流、財寶流；二轉怪盜、三轉千面大盜。
// 這個檔要在 game.js、ranger.js 之後載入（用到 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性：撿到的金幣變多、寶箱比較常掉、拾取範圍大。怪盜：撿到金幣時有機率對周圍敵人造成傷害。
// 千面大盜：金幣與掉落加成再提高（攻擊速度、範圍、終極技觸發的加成算在共用的轉職加成裡）。
// 鉤刃：甩出去到盡頭後一定會拉回來；有「回鉤」卡時回程才有傷害。

Object.assign(BASE_CD, cdAdj({ hooksweep: 1, beartrap: 3, coinshot: 1.2, hookstorm: 6, blasttrap: 7, smokescreen: 16 }));
Object.assign(BASE_DMG, { hooksweep: 10, beartrap: 44, coinshot: 17, hookstorm: 12, blasttrap: 35 });
// 2026-12-02 機器人第一輪：27/48（新角色第 1 關 0/8）→ 普攻 10→11、鉤刃掃 7→8、捕獸夾 25→36、金幣彈 10→14。第二輪：37/48（第 1 關 4/8、第 6 關 6/8），和劍士（35）同一個範圍，定案。
const TH_BASIC = 12, TH_RANGE = 200, TH_HOOK_RANGE = 300, TH_HOOK_FAN = 0.3, TH_TRAP_CAP = 5, TH_TRAP_R = 60, TH_BAIT_R = 100, TH_COIN_RANGE = 420;
const TH_GOLD = [0.20, 0.30, 0.50], TH_DROP = [0.10, 0.10, 0.20], TH_CHEST = [0.003, 0.003, 0.006], TH_PICKUP = 1.5;
const TH_POP_CHANCE = 0.30, TH_POP_R = 130, TH_POP_DMG = 12, TH_SMOKE_TIME = 5, TH_SMOKE_R = 200;

Object.assign(SKILLS, {
  // ---- 鉤刃流 ----
  hooksweep: { name: '鉤刃掃', school: '鉤刃流', role: '主攻', icon: 'icon_thief_s00.webp', desc: `朝移動方向扇形甩出 3 道鉤刃（會穿過敵人），射程 ${TH_HOOK_RANGE}，每道傷害 ${BASE_DMG.hooksweep}，冷卻 ${BASE_CD.hooksweep} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  backhook: { name: '回鉤', school: '鉤刃流', role: '輔助', needs: 'hooksweep', icon: 'icon_thief_s01.webp', desc: '鉤刃甩到盡頭後拉回，回程傷害為 50%', farLabel: '回程的傷害比例', ups: { far: 0.05 } },
  hookM: { name: '鉤刃精通', school: '鉤刃流', role: '強化', needs: 'hooksweep', icon: 'icon_thief_s02.webp', desc: '每 3 次出手，鉤刃數量 +2', ups: { dmg: 0.1 } },
  chainhook: { name: '連環鉤', school: '鉤刃流', role: '奧義', needs: 'hooksweep', icon: 'icon_thief_s03.webp', desc: '每道鉤刃第一次命中後，彈向下一個最近的敵人，最多彈 2 次', ups: { count: 1 } },
  // ---- 陷阱流 ----
  beartrap: { name: '捕獸夾', school: '陷阱流', role: '主攻', icon: 'icon_thief_s10.webp', desc: `每 ${BASE_CD.beartrap} 秒在腳下放一個陷阱，敵人踩到受到 ${BASE_DMG.beartrap} 傷害並定身 1.5 秒（頭目不會被定身）；最多同時存在 ${TH_TRAP_CAP} 個`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  bait: { name: '誘餌', school: '陷阱流', role: '輔助', needs: 'beartrap', icon: 'icon_thief_s11.webp', desc: `陷阱每 3 秒牽引半徑 ${TH_BAIT_R} 內的敵人（頭目不會被牽引）`, ups: { area: 0.1 } },
  trapM: { name: '陷阱精通', school: '陷阱流', role: '強化', needs: 'beartrap', icon: 'icon_thief_s12.webp', desc: `陷阱觸發時對半徑 ${TH_TRAP_R} 內所有敵人造成傷害`, ups: { dmg: 0.1 } },
  chaintrap: { name: '連環陷阱', school: '陷阱流', role: '奧義', needs: 'beartrap', icon: 'icon_thief_s13.webp', desc: '一個陷阱觸發時，場上其他陷阱同時引爆', ups: { dmg: 0.1 } },
  // ---- 財寶流 ----
  coinshot: { name: '金幣彈', school: '財寶流', role: '主攻', icon: 'icon_thief_s20.webp', desc: `朝最近的敵人丟出金幣，可穿透 1 個敵人，傷害 ${BASE_DMG.coinshot}，冷卻 ${BASE_CD.coinshot} 秒；本局每持有 100 金幣傷害 +5%，最多 +50%`, ups: { dmg: 0.2, cdr: 0.05, pierce: 1, crit: 0.05 } },
  plunder: { name: '搜刮', school: '財寶流', role: '輔助', needs: 'coinshot', icon: 'icon_thief_s21.webp', desc: '掉落率 +20%', farLabel: '掉落率', ups: { far: 0.04 } },
  coinM: { name: '財寶精通', school: '財寶流', role: '強化', needs: 'coinshot', icon: 'icon_thief_s22.webp', desc: '撿到金幣時，向四周射出 4 枚金幣彈', ups: { dmg: 0.1 } },
  goldrain: { name: '黃金雨', school: '財寶流', role: '奧義', needs: 'coinshot', icon: 'icon_thief_s23.webp', desc: '每擊殺 30 個敵人，在周圍落下 8 枚金幣彈', ups: { count: 2 } },
  // ---- 千面大盜（三轉）專屬 ----
  hookstorm: { name: '旋鉤亂舞', school: '天鉤流', role: '主攻', job3: true, icon: 'icon_thief_t3a.webp', desc: `每 ${BASE_CD.hookstorm} 秒向四面八方甩出 16 道鉤刃，每道可以穿透 2 個敵人，傷害 ${BASE_DMG.hookstorm}`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  blasttrap: { name: '爆破陷阱', school: '天機流', role: '主攻', job3: true, icon: 'icon_thief_t3b.webp', desc: `每 ${BASE_CD.blasttrap} 秒在敵人最密集的地方丟出 3 個炸藥陷阱，1 秒後一起爆炸，每個對半徑 90 造成 ${BASE_DMG.blasttrap} 傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  smokescreen: { name: '障眼煙', school: '天財流', role: '輔助', job3: true, icon: 'icon_thief_t3c.webp', desc: `每 ${BASE_CD.smokescreen} 秒展開跟著自己的煙幕 ${TH_SMOKE_TIME} 秒（半徑 ${TH_SMOKE_R}）：裡面的敵人緩速 30%，在煙幕裡死掉的敵人多掉 30% 金幣`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.thiefheart = { name: '盜心', tag: '千面大盜被動', job3: true, cls: 'thief', icon: 'icon_passive_thief.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.thief = { skills: ['hooksweep', 'backhook', 'hookM', 'chainhook', 'beartrap', 'bait', 'trapM', 'chaintrap', 'coinshot', 'plunder', 'coinM', 'goldrain'], support: ['backhook', 'bait', 'plunder', 'aegis', 'breath', 'daunt', 'stride', 'smokescreen'], saint: ['hookstorm', 'blasttrap', 'smokescreen'] };

function thIs() { return heroClass() === 'thief'; }
function thSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => thIs() ? mine : prev(), enumerable: true, configurable: true });
}
thSwap(SKILLS.basic, 'icon', 'icon_thief_basic.webp');
thSwap(SKILLS.basic, 'desc', `朝最近的敵人甩出鉤刃再拉回來，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），距離 ${TH_RANGE}，傷害 ${TH_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) thSwap(SKILLS[id], 'school', '盜賊');
thSwap(SKILLS.aegis, 'name', '障眼法'); thSwap(SKILLS.aegis, 'icon', 'icon_sup_thief.webp');
thSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒用障眼法替自己擋下 ${AEGIS_BASE} 點傷害（臨時護盾，先扣這一層，不會疊加）`);
thSwap(PASSIVES.edge, 'name', '鉤術修練');

Object.assign(ULTS, {
  hooksweep: { name: '滿月掃', desc: '每第 4 次出手改成向整個圓周甩一圈', icon: 'ult_thief_1.webp' },
  backhook: { name: '收鉤', desc: '拉回來的鉤刃傷害提高到 100%', icon: 'ult_thief_2.webp' },
  hookM: { name: '疊刃', desc: '多出來的鉤刃改成每 2 次出手就觸發', icon: 'ult_thief_3.webp' },
  beartrap: { name: '倒刺', desc: '被陷阱夾住的敵人流血 4 秒，每秒受陷阱傷害的 20%', icon: 'ult_thief_4.webp' },
  bait: { name: '香餌', desc: '誘餌的牽引半徑加大到 160', icon: 'ult_thief_5.webp' },
  trapM: { name: '絆索', desc: `陷阱觸發時，半徑 ${TH_TRAP_R} 內的敵人也一起定身 0.8 秒`, icon: 'ult_thief_6.webp' },
  coinshot: { name: '重金', desc: '金幣彈的金幣加成上限從 +50% 提高到 +100%', icon: 'ult_thief_7.webp' },
  plunder: { name: '識貨', desc: '精英與頭目必定多掉一個金幣袋', icon: 'ult_thief_8.webp' },
  coinM: { name: '散財', desc: '撿金幣射出的金幣彈從 4 枚變成 8 枚', icon: 'ult_thief_9.webp' },
});
thSwap(ULTS.basic, 'name', '順手牽羊'); thSwap(ULTS.basic, 'desc', '每第 5 下普攻讓被打中的敵人掉出 1 枚金幣（頭目每秒最多一次）'); thSwap(ULTS.basic, 'icon', 'ult_thief_0.webp');
thSwap(ULT_EVERY, 'basic', 5);
ULT_EVERY.hooksweep = 4;

// ---------- 小工具 ----------
function thExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.thief.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'hookstorm') v += 0.10 * tl('hook3', 'sig');
  if (id === 'blasttrap') v += 0.10 * tl('trap3', 'sig');
  return v;
}
function thVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function thSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
function thNear(x, y, r) { return G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - x, o.y - y) <= r + o.r); }
function thHeal(v) { const P = G.P; if (v <= 0 || P.hp >= G.st.maxHp) return; P.hp = Math.min(G.st.maxHp, P.hp + v); }
// 甩出一道鉤刃。o：{ id, dmg, range, pierce（還能穿過幾個，Infinity＝全部）, back（回程傷害比例，0＝沒有傷害）, chain（還能彈幾次） }
function thHook(ang, o) {
  const P = G.P;
  G.thhooks.push(Object.assign({ x: P.x + Math.cos(ang) * 12, y: P.y + Math.sin(ang) * 12, ang, out: true, left: o.range, hitOut: new Set(), hitBack: new Set(), spin: rand(0, 6), first: true }, o));
}
// 連環鉤：從 e 彈向最近的下一個敵人
function thChain(e, n, dmg, id, seen) {
  let from = e;
  for (let i = 0; i < n; i++) {
    let best = null, bd = 180;
    for (const o of G.enemies) { if (o.dead || o.under || seen.has(o)) continue; const d = Math.hypot(o.x - from.x, o.y - from.y); if (d < bd) { bd = d; best = o; } }
    if (!best) break;
    seen.add(best);
    G.thlines.push({ x1: from.x, y1: from.y, x2: best.x, y2: best.y, t: 0 });
    hitEnemy(best, dmg, id, false, thExtra(id));
    from = best;
  }
}
// 金幣彈的金幣加成
function thCoinMult() { return 1 + Math.min(hasUlt('coinshot') ? 1 : 0.5, Math.floor(G.gold / 100) * 0.05); }
function thCoin(x, y, ang, ratio) {
  const s = G.skills.coinshot;
  G.thcoins.push({ x, y, ang, left: TH_COIN_RANGE * (1 + 0.06 * tl('loot', 'expand')), hits: 2 + (s ? s.b.pierce : 0), hit: new Set(), ratio: ratio || 1, spin: rand(0, 6) });
}
function thCoinHit(c, e) {
  hitEnemy(e, BASE_DMG.coinshot * thCoinMult() * c.ratio, 'coinshot', false, thExtra('coinshot'));
  if (!e.dead) thVuln(e, 0.03 * tl('loot', 'specB2'));
  const s = G.skills.coinshot;
  if (s && s.cd > 0 && tl('loot', 'haste')) s.cd = Math.max(0, s.cd - cooldown('coinshot') * 0.01 * tl('loot', 'haste'));
}
// 陷阱觸發。first：踩到的那個敵人（連環引爆時沒有）
function thTrapGo(t, first) {
  const S = G.skills, s = S.beartrap;
  if (!s || t.done) return;
  const ex = thExtra('beartrap'), r = TH_TRAP_R * G.st.area * (1 + s.b.area) * (1 + 0.06 * tl('trap', 'expand'));
  const list = S.trapM || !first ? thNear(t.x, t.y, r) : [];
  if (!first && !list.length) return;   // 連環引爆時旁邊沒有敵人的陷阱留著，不要白白炸掉
  t.done = true;
  if (first && !list.includes(first)) list.unshift(first);
  // 「攻擊目標」卡：沒有精通時，也多傷到旁邊最近的幾隻。
  if (first && !S.trapM) list.push(...thNear(t.x, t.y, r).filter(o => o !== first).sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y)).slice(0, hitMore('beartrap')));
  if (!first) { list.sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y)); list.length = Math.min(list.length, hitCap('beartrap')); G.hitFree = true; }   // 連環引爆的每個陷阱各算各的名額
  const k = first ? 1 : 1 + (S.chaintrap ? S.chaintrap.b.dmg : 0) * (1 + talentEff('chaintrap'));
  for (const o of list) {
    const main = o === first;
    hitEnemy(o, BASE_DMG.beartrap * (main ? 1 : (1 + (S.trapM ? S.trapM.b.dmg : 0)) * (1 + (S.trapM ? talentEff('trapM') : 0))) * k, 'beartrap', false, ex);
    if (o.dead) continue;
    thVuln(o, 0.03 * tl('trap', 'specB2'));
    if (main) stunEnemy(o, 1.5); else if (hasUlt('trapM')) stunEnemy(o, 0.8 * ultA('trapM'));
    if (main && hasUlt('beartrap')) o.thBleed = { t: 4, tick: 1, dps: BASE_DMG.beartrap * 0.2 * ultA('beartrap') };
  }
  G.hitFree = false;
  if (s.cd > 0 && tl('trap', 'haste')) s.cd = Math.max(0, s.cd - cooldown('beartrap') * 0.01 * tl('trap', 'haste') * Math.min(10, list.length));
  addRing(t.x, t.y, 6, S.trapM || !first ? r : 26, 0.3, '#b08a5a', 6); addParts(t.x, t.y - 6, 8, '#c8ccd0', 200, 0.35, 4);
  if (typeof BattleCanvas !== 'undefined') addFx('fx_thief_0.webp', t.x, t.y, 86, 0, 0.25, false, 0, 'beartrap');
  SFX.play('trap');
  if (first && S.chaintrap) for (const o of G.thtraps) if (o !== t && !o.done) G.thdelay.push({ t: 0.12, trap: o });
}
function thPlaceTrap(x, y) {
  G.thtraps.push({ x, y, t: 0, bait: 3 });
  const cap = TH_TRAP_CAP;
  while (G.thtraps.length > cap) G.thtraps.shift();
}

CLS_HOOK.thief = {
  start() {
    G.thhooks = []; G.thtraps = []; G.thcoins = []; G.thlines = []; G.thdelay = []; G.thfalls = []; G.thbombs = []; G.thSmoke = null;
    G.thSweepN = 0; G.thKills = 0; G.thRainKills = 0; G.thDir = 0; G.thPopT = 0; G.thCoinT = 0; G.thStealT = 0;
    for (const [br, id] of [['hook', 'hooksweep'], ['trap', 'beartrap'], ['loot', 'coinshot']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  stats(st) {
    const P = G.P, j = Math.min(2, P.job), S = G.skills;
    const dmg = 0.02 * tl('trap', 'specA') + advSum('trap', 'stat', ADV_STAT.trap[1], ADV_STAT.trap[2]) + 0.015 * tl('trap3', 'extra') * ownedIn('主動');
    st.phys += dmg; st.magic += dmg;
    st.crit = Math.min(0.6, st.crit + 0.01 * tl('hook', 'specA') + advSum('hook', 'stat', ADV_STAT.hook[1], ADV_STAT.hook[2]) + 0.03 * passive('thiefheart') + (P.focus ? 0.08 * tl('hook', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('hook2', 'sig') + 0.08 * tl('hook3', 'extra') + 0.10 * passive('thiefheart'));
    st.atkSpeed = Math.min(2, st.atkSpeed + 0.02 * tl('hook', 'specB'));
    st.dodge = Math.min(0.4, st.dodge + 0.01 * tl('trap', 'specB') + 0.01 * tl('trap2', 'sig'));
    st.maxHp *= 1 + advSum('loot', 'stat', ADV_STAT.loot[1], ADV_STAT.loot[2]);
    st.drop = Math.min(1.5, st.drop + TH_DROP[j] + 0.03 * tl('loot', 'specA') + 0.03 * tl('loot2', 'sig') + (S.plunder ? (0.20 + S.plunder.b.far) * (1 + talentEff('plunder')) : 0));
    st.pickup *= TH_PICKUP;
    const sp = CLASS_DEF.thief.speed;
    st.speed = st.speed * sp / 200 + sp * (0.015 * tl('loot', 'specB') + (P.moving ? 0.03 * tl('loot', 'affinity') : 0));
  },
  // 撿到金幣（game.js 的拾取會呼叫）：職業特性的加成、怪盜的金幣爆、財寶精通。
  gold(v) {
    const P = G.P, S = G.skills, j = Math.min(2, P.job);
    G.gold += v * TH_GOLD[j];
    if (P.job >= 1 && G.t >= G.thPopT && Math.random() < TH_POP_CHANCE) {
      G.thPopT = G.t + 0.3;
      const r = TH_POP_R * G.st.area;
      for (const o of thNear(P.x, P.y, r)) hitEnemy(o, TH_POP_DMG, 'basic');
      addRing(P.x, P.y, 10, r, 0.3, '#ffd23a', 6); addParts(P.x, P.y - 16, 8, '#ffe680', 220, 0.35, 4);
    }
    if (S.coinM && S.coinshot && G.t >= G.thCoinT) {
      G.thCoinT = G.t + 0.25;
      const n = hasUlt('coinM') ? 8 : 4, a0 = rand(0, Math.PI * 2), k = (1 + S.coinM.b.dmg) * (1 + talentEff('coinM'));
      for (let i = 0; i < n; i++) thCoin(P.x, P.y - 16, a0 + i / n * Math.PI * 2, k);
    }
  },
  kill(e) {
    const P = G.P, S = G.skills, j = Math.min(2, P.job);
    const lv = tl('trap', 'affinity');
    if (lv && ++G.thKills >= 20) { G.thKills = 0; const v = G.st.maxHp * 0.02 * lv; thHeal(v); G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
    // 職業特性：寶箱比較常掉
    if (!e.elite && !e.rank && Math.random() < TH_CHEST[j] * (1 + G.st.drop)) addChest(e.x, e.y, false);
    // 識貨：精英與頭目多掉一個金幣袋
    if ((e.elite || e.rank) && hasUlt('plunder')) for (let i = 0; i < 6; i++) addGold(e.x + rand(-26, 26), e.y + rand(-20, 20));
    // 障眼煙：煙幕裡死掉的敵人多掉金幣
    const sm = G.thSmoke;
    if (sm && !e.rank && Math.hypot(e.x - P.x, e.y - P.y) <= sm.r + e.r && Math.random() < 0.30) addGold(e.x + rand(-8, 8), e.y + rand(-8, 8));
    // 黃金雨
    if (S.goldrain && S.coinshot && ++G.thRainKills >= 30) {
      G.thRainKills = 0;
      const n = 8 + S.goldrain.b.count, pool = thNear(P.x, P.y, 320);
      for (let i = 0; i < n; i++) {
        const o = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
        G.thfalls.push({ x: o ? o.x + rand(-14, 14) : P.x + rand(-200, 200), y: o ? o.y + rand(-10, 10) : P.y + rand(-150, 150), t: -i * 0.06, dur: 0.35 });
      }
    }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    if (P.moving) G.thDir = Math.atan2(P.dirY, P.dirX);
    // 普攻：甩出鉤刃再拉回來。終極技「順手牽羊」：每第 5 下讓打中的敵人掉金幣。
    s = S.basic;
    if (s.cd <= 0) {
      const range = TH_RANGE * (1 + s.b.area);
      if ((e = nearest(range))) {
        const steal = s.ult && ultTick('basic');
        const list = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) - o.r <= range).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, basicTargets());
        for (const o of list) thHook(Math.atan2(o.y - P.y, o.x - P.x), { id: 'basic', dmg: TH_BASIC, range: range + 20, pierce: 0, back: 0, chain: 0, steal, v: 760 });
        SFX.play('hook'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 鉤刃掃：朝移動方向的扇形。鉤刃精通：每 3 次（疊刃：每 2 次）多 2 道。滿月掃：每第 4 次改成一整圈。
    if ((s = S.hooksweep) && s.cd <= 0 && nearest(TH_HOOK_RANGE * 1.2)) {
      const range = TH_HOOK_RANGE * (1 + s.b.area) * (1 + 0.06 * tl('hook', 'expand'));
      let n = 3;
      if (S.hookM && ++G.thSweepN >= (hasUlt('hookM') ? 2 : 3)) { G.thSweepN = 0; n += 2; }
      const moon = s.ult && ultTick('hooksweep');
      const back = S.backhook ? (hasUlt('backhook') ? 1 : 0.5 + S.backhook.b.far) * (1 + talentEff('backhook')) : 0;
      const chain = S.chainhook ? 2 + S.chainhook.b.count : 0;
      const o = { id: 'hooksweep', dmg: BASE_DMG.hooksweep * (1 + (S.hookM ? S.hookM.b.dmg : 0)) * (n > 3 ? 1 + talentEff('hookM') : 1), range, pierce: Infinity, back, chain, v: 640 };
      if (moon) { const m = Math.max(10, n * 3); for (let i = 0; i < m; i++) thHook(G.thDir + i / m * Math.PI * 2, o); }
      else for (let i = 0; i < n; i++) thHook(G.thDir + (i - (n - 1) / 2) * TH_HOOK_FAN, o);
      SFX.play('hook'); P.atkT = 0;
      s.cd = cooldown('hooksweep');
      if (!s.echoed && Math.random() < 0.08 * tl('hook', 'specA2')) { s.cd = 0.15; s.echoed = true; } else s.echoed = false;
    }
    // 捕獸夾
    if ((s = S.beartrap) && s.cd <= 0) {
      thPlaceTrap(P.x, P.y);
      if (Math.random() < 0.08 * tl('trap', 'specA2')) thPlaceTrap(P.x + rand(-50, 50), P.y + rand(-40, 40));
      s.cd = cooldown('beartrap');
    }
    // 金幣彈
    if ((s = S.coinshot) && s.cd <= 0 && (e = nearest(TH_COIN_RANGE))) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x);
      thCoin(P.x, P.y - 16, ang, 1);
      if (Math.random() < 0.08 * tl('loot', 'specA2')) thCoin(P.x, P.y - 16, ang + rand(-0.3, 0.3), 1);
      SFX.play('cointoss'); s.cd = cooldown('coinshot'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
    // ---- 千面大盜專屬 ----
    if ((s = S.hookstorm) && s.cd <= 0 && nearest(260)) {
      const range = 320 * (1 + s.b.area), a0 = rand(0, Math.PI * 2);
      for (let i = 0; i < 16; i++) thHook(a0 + i / 16 * Math.PI * 2, { id: 'hookstorm', dmg: BASE_DMG.hookstorm, range, pierce: 2, back: 0, chain: 0, v: 700 });
      SFX.play('hookstorm'); shake(2); s.cd = cooldown('hookstorm'); P.atkT = 0;
    }
    if ((s = S.blasttrap) && s.cd <= 0 && (e = rgDensest(400, 110))) {
      const r = 90 * st.area * (1 + s.b.area);
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + rand(0, 1); G.thbombs.push({ x: e.x + Math.cos(a) * 55, y: e.y + Math.sin(a) * 40, t: 0, dur: 1, r, sx: P.x, sy: P.y }); }
      SFX.play('cointoss'); s.cd = cooldown('blasttrap'); P.atkT = 0;
    }
    if ((s = S.smokescreen) && s.cd <= 0 && nearest(TH_SMOKE_R)) {
      G.thSmoke = { t: 0, dur: TH_SMOKE_TIME + s.b.dur + 0.6 * tl('loot3', 'sig'), r: TH_SMOKE_R * st.area * (1 + s.b.area) };
      SFX.play('smoke'); s.cd = cooldown('smokescreen'); addRing(P.x, P.y, 20, G.thSmoke.r, 0.5, '#9a8ab0', 6, true);
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      s.cd -= dt;
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('smoke'); addRing(P.x, P.y, 14, 64, 0.45, '#b8a8d0', 7, true); addParts(P.x, P.y - 20, 10, '#e0d8ee', 180, 0.5, 4); }
    }
    if ((s = S.breath)) {
      s.cd -= dt;
      if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
        const v = st.maxHp * (BREATH_BASE + s.b.heal); thHeal(v); s.cd = cooldown('breath'); SFX.play('heal');
        G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); addRing(P.x, P.y, 10, 50, 0.5, '#8fe08a', 6, true); addParts(P.x, P.y - 10, 12, '#b8f2a8', 140, 0.7, 4);
      }
    }
    if ((s = S.daunt)) {
      s.cd -= dt;
      if (s.cd <= 0) {
        const r = 160 * st.area * (1 + s.b.area); let any = false;
        for (const o of G.enemies) { if (o.dead || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue; stunEnemy(o, DAUNT_STUN); o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, DAUNT_VULN + s.b.vuln); o.vulnT = 4; any = true; }
        if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#e0b03a', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(255,230,140,.8)', 4); shake(3); }
      }
    }
    if ((s = S.stride)) {
      s.cd -= dt;
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#e8dcc0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    // 鉤刃：去程直線飛，到盡頭（或穿透次數用完）就拉回玩家手上
    for (const h of G.thhooks) {
      h.spin += dt * 16;
      if (h.out) {
        const step = h.v * dt;
        h.x += Math.cos(h.ang) * step; h.y += Math.sin(h.ang) * step; h.left -= step;
        for (const o of G.enemies) {
          if (o.dead || o.under || h.hitOut.has(o) || Math.hypot(o.x - h.x, o.y - 14 - (h.y - 14)) > 14 + o.r) continue;
          h.hitOut.add(o);
          if (!G.skills[h.id]) continue;
          hitEnemy(o, h.dmg, h.id, false, thExtra(h.id));
          if (h.id === 'hooksweep') {
            if (!o.dead) thVuln(o, 0.03 * tl('hook', 'specB2'));
            const s = S.hooksweep;
            if (s && s.cd > 0.2 && tl('hook', 'haste')) s.cd = Math.max(0.2, s.cd - cooldown('hooksweep') * 0.01 * tl('hook', 'haste'));
          }
          if (h.steal && (!o.rank || G.t >= G.thStealT)) { if (o.rank) G.thStealT = G.t + 1; addGold(o.x + rand(-10, 10), o.y + rand(-8, 8)); }
          if (h.first && h.chain > 0) { h.first = false; const seen = new Set(h.hitOut); thChain(o, h.chain, h.dmg, h.id, seen); }
          if (h.pierce-- <= 0) { h.out = false; break; }
        }
        if (h.left <= 0) h.out = false;
      } else {
        const dx = P.x - h.x, dy = P.y - h.y, d = Math.hypot(dx, dy) || 1, step = h.v * 1.25 * dt;
        if (d <= step + 16) { h.done = true; continue; }
        h.ang = Math.atan2(-dy, -dx);
        h.x += dx / d * step; h.y += dy / d * step;
        if (h.back > 0 && G.skills[h.id]) for (const o of G.enemies) {
          if (o.dead || o.under || h.hitBack.has(o) || Math.hypot(o.x - h.x, o.y - h.y) > 14 + o.r) continue;
          h.hitBack.add(o); hitEnemy(o, h.dmg * h.back, h.id, false, thExtra(h.id));
        }
      }
    }
    G.thhooks = G.thhooks.filter(h => !h.done);
    // 捕獸夾
    const st2 = S.beartrap;
    for (const t of G.thtraps) {
      if (t.done) continue;
      t.t += dt;
      if (S.bait) {
        t.bait -= dt;
        if (t.bait <= 0) {
          t.bait = 3;
          const r = (hasUlt('bait') ? 160 * ultA('bait') : TH_BAIT_R) * (1 + S.bait.b.area) * (1 + talentEff('bait'));
          let any = false;
          for (const o of G.enemies) { if (o.dead || o.rank || o.under) continue; const d = Math.hypot(o.x - t.x, o.y - t.y); if (d <= r + o.r && d > 20) { o.pull = { x: t.x, y: t.y, t: 0.45 }; any = true; } }
          if (any) addRing(t.x, t.y, r, 12, 0.4, '#c8a060', 4);
        }
      }
      if (t.t < 0.35 || !st2) continue;
      for (const o of G.enemies) { if (o.dead || o.under || Math.hypot(o.x - t.x, o.y - t.y) > 20 * (1 + st2.b.area) + o.r) continue; thTrapGo(t, o); break; }
    }
    for (const d of G.thdelay) { d.t -= dt; if (d.t <= 0 && !d.fired) { d.fired = true; thTrapGo(d.trap, null); } }
    G.thdelay = G.thdelay.filter(d => !d.fired);
    G.thtraps = G.thtraps.filter(t => !t.done);
    // 倒刺：流血
    if (S.beartrap) for (const o of G.enemies) {
      const b = o.thBleed;
      if (!b || o.dead) continue;
      b.t -= dt; b.tick -= dt;
      if (b.tick <= 0) { b.tick += 1; hitEnemy(o, b.dps, 'beartrap', false, thExtra('beartrap')); }
      if (b.t <= 0) o.thBleed = null;
    }
    // 金幣彈
    for (const c of G.thcoins) {
      const step = 600 * dt;
      c.x += Math.cos(c.ang) * step; c.y += Math.sin(c.ang) * step; c.left -= step; c.spin += dt * 14;
      for (const o of G.enemies) {
        if (o.dead || o.under || c.hit.has(o) || Math.hypot(o.x - c.x, o.y - 14 - c.y) > 11 + o.r) continue;
        c.hit.add(o);
        if (S.coinshot) thCoinHit(c, o);
        if (--c.hits <= 0) { c.left = 0; break; }
      }
    }
    G.thcoins = G.thcoins.filter(c => c.left > 0);
    // 黃金雨：從天上掉下來的金幣
    for (const f of G.thfalls) {
      f.t += dt;
      if (f.t >= f.dur && !f.done) {
        f.done = true;
        if (S.coinshot) for (const o of thNear(f.x, f.y, 40 * st.area)) thCoinHit({ ratio: 1 }, o);
        addRing(f.x, f.y, 4, 40 * st.area, 0.25, '#ffd23a', 5); addParts(f.x, f.y - 6, 5, '#ffe680', 160, 0.3, 3);
      }
    }
    G.thfalls = G.thfalls.filter(f => !f.done);
    // 爆破陷阱
    for (const b of G.thbombs) {
      b.t += dt;
      if (b.t >= b.dur && !b.done) {
        b.done = true;
        if (S.blasttrap) for (const o of thNear(b.x, b.y, b.r)) hitEnemy(o, BASE_DMG.blasttrap, 'blasttrap', false, thExtra('blasttrap'));
        addRing(b.x, b.y, 10, b.r, 0.35, '#f08a3a', 10); addParts(b.x, b.y - 8, 14, '#ffc060', 300, 0.45, 5); SFX.play('blast'); shake(4);
      }
    }
    G.thbombs = G.thbombs.filter(b => !b.done);
    // 障眼煙
    const sm = G.thSmoke;
    if (sm) {
      sm.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= sm.r + o.r) thSlow(o, 0.7, 0.3);
      if (sm.t >= sm.dur) G.thSmoke = null;
    }
    for (const l of G.thlines) l.t += dt;
    G.thlines = G.thlines.filter(l => l.t < 0.25);
  },
  draw() {
    const P = G.P, now = G.t;
    const fi = img('fx_thief_0.webp'), ci = img('fx_thief_1.webp'), hi = img('fx_thief_2.webp');
    // 障眼煙
    const sm = G.thSmoke;
    if (sm) {
      const k = Math.min(1, sm.t / 0.3) * Math.min(1, (sm.dur - sm.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ready(fi)) { ctx.rotate(now * 0.2); ctx.drawImage(fi, -sm.r, -sm.r, sm.r * 2, sm.r * 2); }
      else { ctx.strokeStyle = 'rgba(150,130,180,.9)'; ctx.fillStyle = 'rgba(150,130,180,.18)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, sm.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 捕獸夾：兩排鋸齒
    for (const t of G.thtraps) {
      const k = Math.min(1, t.t / 0.3);
      if (ctx.bearTrap) { ctx.bearTrap(t.x, t.y, Math.floor(k * 4)); continue; }
      ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, 0.6 * k);
      ctx.fillStyle = '#8a9098'; ctx.strokeStyle = '#1e2228'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a3a2a'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8dce0';
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.16) * 16, Math.sin(a - 0.16) * 16); ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); ctx.lineTo(Math.cos(a + 0.16) * 16, Math.sin(a + 0.16) * 16); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 爆破陷阱：飛過去的炸藥與落點提示
    for (const b of G.thbombs) {
      const k = Math.min(1, b.t / 0.35), x = b.sx + (b.x - b.sx) * k, y = b.sy + (b.y - b.sy) * k - Math.sin(k * Math.PI) * 60;
      ctx.save(); ctx.globalAlpha = 0.3 + 0.3 * (b.t / b.dur); ctx.strokeStyle = '#f08a3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r, b.r * 0.72, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(x, y - 8);
      ctx.fillStyle = Math.floor(b.t * 8) % 2 ? '#c8342a' : '#8a2018'; ctx.strokeStyle = '#1e1210'; ctx.lineWidth = 2.5;
      ctx.fillRect(-9, -7, 18, 14); ctx.strokeRect(-9, -7, 18, 14);
      ctx.strokeStyle = '#e8c860'; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(4, -14); ctx.stroke();
      ctx.restore();
    }
    // 連環鉤的線
    for (const l of G.thlines) {
      ctx.save(); ctx.globalAlpha = 0.8 * (1 - l.t / 0.25); ctx.strokeStyle = '#d8dce8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(l.x1, l.y1 - 16); ctx.lineTo(l.x2, l.y2 - 16); ctx.stroke(); ctx.restore();
    }
    // 鉤刃與鍊子
    for (const h of G.thhooks) {
      ctx.save(); ctx.globalAlpha = 0.55; ctx.strokeStyle = '#8a8f98'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(P.x, P.y - 20); ctx.lineTo(h.x, h.y - 16); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(h.x, h.y - 16); ctx.rotate(h.ang + (h.out ? 0 : Math.PI) + Math.sin(h.spin) * 0.25);
      const sz = h.id === 'basic' ? 34 : 38;
      if (ready(hi)) ctx.drawImage(hi, -sz / 2, -sz / 2, sz, sz);
      else { ctx.strokeStyle = '#e8ecf2'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 9, -1.2, 1.6); ctx.stroke(); }
      ctx.restore();
    }
    // 金幣彈
    for (const c of G.thcoins) {
      ctx.save(); ctx.translate(c.x, c.y - 4);
      const w = 22 * Math.abs(Math.cos(c.spin)) + 5;
      if (ready(ci)) ctx.drawImage(ci, -w / 2, -13, w, 26);
      else { ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, w / 2, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 黃金雨
    for (const f of G.thfalls) {
      if (f.t < 0) continue;
      const k = f.t / f.dur;
      ctx.save(); ctx.translate(f.x, f.y - 14 - (1 - k) * 220); ctx.globalAlpha = Math.min(1, k * 3);
      if (ready(ci)) ctx.drawImage(ci, -11, -11, 22, 22);
      else { ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  },
};
['fx_thief_0.webp', 'fx_thief_1.webp', 'fx_thief_2.webp', 'icon_thief_basic.webp'].forEach(img);
for (const id of CLS_ORDER.thief.skills.concat(CLS_ORDER.thief.saint)) img(SKILLS[id].icon);
