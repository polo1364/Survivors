'use strict';
// 死靈法師（2026-12-02）：第八個職業。拿大鐮刀的召喚型法師，三個流派：亡靈流、骨矛流、屍爆流；二轉巫妖、三轉冥府祭司。
// 這個檔要在 game.js、ranger.js 之後載入（用到 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性：擊殺的敵人有機率變成替你作戰的「亡靈僕從」。巫妖：僕從數量上限提高，僕從消失時爆炸。
// 冥府祭司：僕從的傷害再提高、吟唱速度與範圍 +10%、終極技觸發加快 10%。走得慢，但生命比其他法師多。

Object.assign(BASE_CD, cdAdj({ raise: 6, bonespear: 1.6, corpse: 1.5, deathmarch: 10, bonestorm: 7, deathfield: 16 }));
// 2026-12-02 機器人第一輪：45/45 全勝、輸出遠高於劍士（屍爆的連鎖爆炸佔 5～7 成）→ 屍爆的爆炸 16→9、僕從 7→6、亡者行軍 30→24、骨之雨 24→20。
// 第二輪（同一批跑劍士對照：38/48）：45/48，第 1 關輸出是劍士的 1.9 倍、第 6 關 1.7 倍（屍爆、骨之雨）→ 屍爆的爆炸 9→7、骨片 10→8、骨之雨 20→14、亡者行軍 24→20。
// 第三輪：還是 45/48、一場都沒死，第 1 關輸出劍士的 1.5 倍、第 6 關 1.4 倍 → 屍爆的爆炸 7→6、亡者行軍 20→16、骨之雨 14→11。
// 第四輪：44/48，前 3 關幾乎不掉血、輸出是劍士的 1.3～1.5 倍（屍爆佔 6 成）→ 爆炸機率 30%→25%、骨片 8→7。
// 第五輪（同批法師對照）：45/48，輸出已低於法師，但擊殺數多 45%、最低生命 80% 上下（法師 13～73%）→ 拿掉額外 10% 生命（體質本來就比法師高）、爆炸半徑 60→50。第六輪：39/48，定案。
// 第七輪（全職業同批）：44/48（重跑也是 44），輸出不高但最低生命平均 37～89%。對照：拿掉大鐮刀的吸血只剩 29/48（吸血是耐打的主因，不動）；一轉、三轉的體質各 5→4（補到幸運、精神）→ 38/48、41/48，定案。
Object.assign(BASE_DMG, { raise: 6, bonespear: 14, corpse: 7, deathmarch: 16, bonestorm: 11 });
const NC_BASIC = 10, NC_RANGE = 320, NC_SPEAR_RANGE = 450, NC_MIN_LIFE = 15, NC_MIN_CAP = 3, NC_MIN_ATK = 0.8, NC_MIN_REACH = 22;
const NC_RAISE = [0.06, 0.08, 0.10], NC_TRAIT_LIFE = 10, NC_TRAIT_DMG = 5, NC_CAP_JOB = [0, 1, 2], NC_MIN_JOB = [0, 0, 0.20];
const NC_BOOM_R = 50, NC_BOOM_DMG = 6, NC_BOOM_P = 0.25, NC_AREA = [0, 0.05, 0.10], NC_CAST = [0, 0, 0.10];
const NC_DF_TIME = 5, NC_DF_R = 200, NC_DF_SLOW = 0.7;

Object.assign(SKILLS, {
  // ---- 亡靈流 ----
  raise: { name: '喚靈', school: '亡靈流', role: '主攻', icon: 'icon_necro_s00.webp', desc: `每 ${BASE_CD.raise} 秒召喚一隻亡靈僕從，存在 ${NC_MIN_LIFE} 秒，同時最多 ${NC_MIN_CAP} 隻；僕從每次攻擊造成 ${BASE_DMG.raise} 傷害`, ups: { dmg: 0.2, cdr: 0.05, dur: 2 } },
  legion: { name: '亡靈軍勢', school: '亡靈流', role: '輔助', needs: 'raise', icon: 'icon_necro_s01.webp', desc: '亡靈僕從的數量上限 +1', ups: { count: 1 } },
  undeadM: { name: '亡靈精通', school: '亡靈流', role: '強化', needs: 'raise', icon: 'icon_necro_s02.webp', desc: '亡靈僕從的傷害 +25%', farLabel: '僕從的傷害', ups: { far: 0.05 } },
  giant: { name: '骸骨巨兵', school: '亡靈流', role: '奧義', needs: 'raise', icon: 'icon_necro_s03.webp', desc: '每第 5 隻召喚出來的是巨型僕從，傷害與存在時間都是 3 倍', ups: { dmg: 0.2 } },
  // ---- 骨矛流 ----
  bonespear: { name: '骨矛', school: '骨矛流', role: '主攻', icon: 'icon_necro_s10.webp', desc: `朝最近的敵人射出貫穿直線的骨矛，射程 ${NC_SPEAR_RANGE}，傷害 ${BASE_DMG.bonespear}，冷卻 ${BASE_CD.bonespear} 秒`, ups: { dmg: 0.2, cdr: 0.05, range: 0.1, crit: 0.05 } },
  bonespur: { name: '骨刺', school: '骨矛流', role: '輔助', needs: 'bonespear', icon: 'icon_necro_s11.webp', desc: '骨矛每命中一個敵人，向兩側濺射骨刺，傷害為本體的 30%', farLabel: '骨刺的傷害比例', ups: { far: 0.05 } },
  boneM: { name: '骨矛精通', school: '骨矛流', role: '強化', needs: 'bonespear', icon: 'icon_necro_s12.webp', desc: '每 3 次施放，一次射出 3 支成扇形', ups: { dmg: 0.1 } },
  boneprison: { name: '骨牢', school: '骨矛流', role: '奧義', needs: 'bonespear', icon: 'icon_necro_s13.webp', desc: '骨矛命中的第一個敵人定身 1 秒（頭目不會被定身），並從那個位置再往前射出一支骨矛', ups: { dur: 0.2 } },
  // ---- 屍爆流 ----
  corpse: { name: '屍爆', school: '屍爆流', role: '主攻', icon: 'icon_necro_s20.webp', desc: `每 ${BASE_CD.corpse} 秒朝最近的敵人射出一發骨片，造成 ${BASE_DMG.corpse} 傷害；另外，被擊殺的敵人有 ${Math.round(NC_BOOM_P * 100)}% 機率爆炸，半徑 ${NC_BOOM_R}，傷害 ${NC_BOOM_DMG}`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  chainblast: { name: '連環屍爆', school: '屍爆流', role: '輔助', needs: 'corpse', icon: 'icon_necro_s21.webp', desc: '被屍爆炸死的敵人，爆炸機率額外 +20%', farLabel: '爆炸機率', ups: { far: 0.04 } },
  corpseM: { name: '屍爆精通', school: '屍爆流', role: '強化', needs: 'corpse', icon: 'icon_necro_s22.webp', desc: '屍爆半徑 +25%', ups: { area: 0.05 } },
  pestburst: { name: '瘟疫爆', school: '屍爆流', role: '奧義', needs: 'corpse', icon: 'icon_necro_s23.webp', desc: '被屍爆波及的敵人中毒，每秒 8 傷害，持續 4 秒', ups: { dmg: 0.2 } },
  // ---- 冥府祭司（三轉）專屬 ----
  deathmarch: { name: '亡者行軍', school: '天冥流', role: '主攻', job3: true, icon: 'icon_necro_t3a.webp', desc: `每 ${BASE_CD.deathmarch} 秒召喚一排骸骨騎兵從身後衝過整個畫面，撞到的敵人受到 ${BASE_DMG.deathmarch} 傷害並被擊退`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  bonestorm: { name: '骨之雨', school: '天骸流', role: '主攻', job3: true, icon: 'icon_necro_t3b.webp', desc: `每 ${BASE_CD.bonestorm} 秒在敵人最密集的地方落下 8 支骨矛，每支對半徑 50 造成 ${BASE_DMG.bonestorm} 傷害`, ups: { dmg: 0.2, cdr: 0.05, count: 2 } },
  deathfield: { name: '死域', school: '天葬流', role: '輔助', job3: true, icon: 'icon_necro_t3c.webp', desc: `每 ${BASE_CD.deathfield} 秒展開跟著自己的領域 ${NC_DF_TIME} 秒（半徑 ${NC_DF_R}）：裡面的敵人緩速 30%，在裡面死掉的敵人必定屍爆`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.necroheart = { name: '冥心', tag: '冥府祭司被動', job3: true, cls: 'necro', icon: 'icon_passive_necro.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.necro = { skills: ['raise', 'legion', 'undeadM', 'giant', 'bonespear', 'bonespur', 'boneM', 'boneprison', 'corpse', 'chainblast', 'corpseM', 'pestburst'], support: ['legion', 'bonespur', 'chainblast', 'aegis', 'breath', 'daunt', 'stride', 'deathfield'], saint: ['deathmarch', 'bonestorm', 'deathfield'] };

function ncIs() { return heroClass() === 'necro'; }
function ncSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => ncIs() ? mine : prev(), enumerable: true, configurable: true });
}
ncSwap(SKILLS.basic, 'icon', 'icon_necro_basic.webp');
ncSwap(SKILLS.basic, 'desc', `朝最近的敵人射出一團冥火，一次只打 1 個目標，射程 ${NC_RANGE}，傷害 ${NC_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) ncSwap(SKILLS[id], 'school', '死靈法師');
ncSwap(SKILLS.aegis, 'name', '骨甲'); ncSwap(SKILLS.aegis, 'icon', 'icon_sup_necro.webp');
ncSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身上凝出一層 ${AEGIS_BASE} 點的骨甲（臨時護盾，先扣這一層，不會疊加）`);
ncSwap(PASSIVES.edge, 'name', '死靈修練');
ncSwap(PASSIVES.thirst, 'name', '汲魂');

Object.assign(ULTS, {
  raise: { name: '雙生喚靈', desc: '每次召喚 2 隻，數量上限不變', icon: 'ult_necro_1.webp' },
  legion: { name: '督軍', desc: '場上每有一隻僕從，自己的所有傷害 +3%', icon: 'ult_necro_2.webp' },
  undeadM: { name: '狂骨', desc: '僕從的攻擊速度 +30%', icon: 'ult_necro_3.webp' },
  bonespear: { name: '骨鏈', desc: '同一支骨矛打中的敵人之間連起骨鏈 2 秒，期間每個敵人分擔其他敵人 20% 的骨矛傷害', icon: 'ult_necro_4.webp' },
  bonespur: { name: '骨荊', desc: '骨刺濺射後留在地上 2 秒，踩到的敵人緩速 30%', icon: 'ult_necro_5.webp' },
  boneM: { name: '五連矛', desc: '扇形的 3 支變成 5 支', icon: 'ult_necro_6.webp' },
  corpse: { name: '連爆', desc: `屍爆的爆炸機率從 ${Math.round(NC_BOOM_P * 100)}% 提高到 50%`, icon: 'ult_necro_7.webp' },
  chainblast: { name: '鬼火', desc: '屍爆的位置留下鬼火 3 秒，每 0.5 秒傷害附近一個敵人', icon: 'ult_necro_8.webp' },
  corpseM: { name: '骨片', desc: '屍爆時向四周射出 6 片骨片，每片傷害為屍爆的 30%', icon: 'ult_necro_9.webp' },
});
ncSwap(ULTS.basic, 'name', '奪魂'); ncSwap(ULTS.basic, 'desc', '普攻擊殺的敵人必定變成亡靈僕從（每 4 秒最多一次）'); ncSwap(ULTS.basic, 'icon', 'ult_necro_0.webp');
ULT_EVERY.boneM = 3;
ncSwap(ULT_EVERY, 'basic', 0); ncSwap(ULT_TIME, 'basic', 4); ncSwap(ULT_TIME_MIN, 'basic', 1);   // 奪魂是每幾秒一次，不是每幾下

// ---------- 小工具 ----------
function ncExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.necro.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'deathmarch') v += 0.10 * tl('undead3', 'sig');
  if (id === 'bonestorm') v += 0.10 * tl('bone3', 'sig');
  return v;
}
function ncVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function ncSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
function ncCap() { const S = G.skills; return NC_MIN_CAP + (S.legion ? 1 + S.legion.b.count : 0) + NC_CAP_JOB[Math.min(2, G.P.job)]; }
// 召喚一隻僕從。trait：職業特性變出來的（存在時間短、傷害低、算普攻的輸出）。
function ncSummon(x, y, kind) {
  const S = G.skills, cap = ncCap();
  if (G.ncmin.length >= cap) { if (kind === 'trait') return; G.ncmin.sort((a, b) => (a.big - b.big) || (a.life - a.t) - (b.life - b.t)); G.ncmin.shift(); }
  let big = false;
  if (kind === 'raise' && S.giant && ++G.ncGiantN % 5 === 0) big = true;
  const id = kind === 'trait' ? 'basic' : 'raise';
  const life = (kind === 'trait' ? NC_TRAIT_LIFE : NC_MIN_LIFE + (S.raise ? S.raise.b.dur : 0)) * (big ? 3 : 1);
  G.ncmin.push({ x: x + rand(-10, 10), y: y + rand(-10, 10), t: 0, life, id, big, atk: rand(0, 0.4), face: 1, bob: rand(0, 6) });
  addParts(x, y - 10, 8, '#bfe8a8', 140, 0.4, 4);
}
// 僕從打一下的基礎傷害（亡靈精通、冥府祭司加成算在裡面）。
function ncMinDmg(m) {
  const S = G.skills;
  let v = m.id === 'basic' ? NC_TRAIT_DMG : BASE_DMG.raise;
  if (S.undeadM) v *= 1 + (0.25 + S.undeadM.b.far) * (1 + talentEff('undeadM'));
  if (S.legion) v *= 1 + talentEff('legion') * (1 + S.legion.b.count) / ncCap();   // 多出來的那幾隻的份
  if (m.big) v *= 3 * (S.giant ? 1 + S.giant.b.dmg : 1);
  return v * (1 + NC_MIN_JOB[Math.min(2, G.P.job)]);
}
// 屍爆：排進佇列，下一格才炸（連鎖時才不會一口氣遞迴到底，看起來也像一個接一個炸）。
// 炸死的敵人再爆算下一環，一串最多 NC_CHAIN 環；每秒最多爆 NC_BOOM_RATE 次，怪再多也會停。
const NC_CHAIN = 4, NC_BOOM_RATE = 15;
function ncQueueBoom(x, y, delay) {
  const link = G.ncBlast ? (G.ncLink || 0) + 1 : 0;
  G.ncBoomAt = (G.ncBoomAt || []).filter(t => t > G.t - 1 && t <= G.t);
  if (link > NC_CHAIN || G.ncBoomAt.length >= NC_BOOM_RATE) return;
  G.ncBoomAt.push(G.t);
  G.ncbooms.push({ x, y, t: -(delay || 0.12), done: false, link });
}
function ncBoom(b) {
  const S = G.skills, st = G.st;
  const r = NC_BOOM_R * st.area * (S.corpse ? 1 + S.corpse.b.area : 1) * (S.corpseM ? 1 + (0.25 + S.corpseM.b.area) * (1 + talentEff('corpseM')) : 1) * (1 + 0.06 * tl('plague', 'expand')) * (1 + 0.05 * tl('plague2', 'sig'));
  const id = S.corpse ? 'corpse' : S.deathfield ? 'deathfield' : 'basic', extra = id === 'corpse' ? ncExtra('corpse') : 0;   // 只有死域、沒有屍爆卡時，算在死域的輸出
  G.ncBlast = true; G.ncLink = b.link || 0;
  let n = 0;
  for (const o of G.enemies) {
    if (o.dead || o.under || Math.hypot(o.x - b.x, o.y - b.y) > r + o.r) continue;
    const got = hitEnemy(o, NC_BOOM_DMG, id, false, extra); n++;
    ncVuln(o, 0.03 * tl('plague', 'specB2'));
    if (S.pestburst && got && !o.dead) { o.ncPsn = 4 * (1 + S.pestburst.b.dmg) * (1 + talentEff('pestburst')); o.ncPsnT = 4; o.ncPsnTick = o.ncPsnTick || 0.5; }
  }
  G.ncBlast = false;
  if (S.corpse && tl('plague', 'haste')) S.corpse.cd *= 1 - 0.01 * tl('plague', 'haste') * Math.min(10, n);
  if (hasUlt('chainblast')) G.ncwisps.push({ x: b.x, y: b.y, t: 0, dur: 3 * ultA('chainblast'), tick: 0.5 });
  if (hasUlt('corpseM')) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; G.ncshots.push({ x: b.x, y: b.y, ang: a, v: 520, w: 8, left: 160, id: 'corpse', base: NC_BOOM_DMG * 0.3, hit: new Set(), pierce: 0, kind: 'shard' }); }
  addRing(b.x, b.y - 8, r * 0.2, r, 0.35, '#9b5fd0', 8); addParts(b.x, b.y - 10, 12, '#a8e070', 260, 0.45, 5);
  G.ncpops.push({ x: b.x, y: b.y, r, t: 0 });
  SFX.play('corpseboom');
}
// 一支骨矛
function ncSpear(x, y, ang, child, mult) {
  const s = G.skills.bonespear, range = NC_SPEAR_RANGE * (1 + s.b.range) * (1 + 0.06 * tl('bone', 'expand'));
  G.ncshots.push({ x, y, ang, v: 760, w: 12, left: range, id: 'bonespear', base: BASE_DMG.bonespear * (mult || 1), hit: new Set(), pierce: 999, kind: 'spear', first: !child, child, list: [] });
}

CLS_HOOK.necro = {
  start() {
    G.ncmin = []; G.ncshots = []; G.ncbooms = []; G.ncpops = []; G.ncwisps = []; G.ncthorns = []; G.nclinks = []; G.ncmarch = null; G.ncrain = []; G.ncdf = null;
    G.ncGiantN = 0; G.ncKills = 0; G.ncSoulT = 0; G.ncBlast = false; G.ncSpearN = 0;
    for (const [br, id] of [['undead', 'raise'], ['bone', 'bonespear'], ['plague', 'corpse']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  // 數值：和法師一樣，傷害吃魔法傷害、冷卻吃吟唱速度；拿掉劍士的固定傷害加成。生命比其他法師多一點（體質 4，法師 3）。
  stats(st) {
    const P = G.P, a = P.attrs, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, gs = k => G.gear.stats[k] || 0;
    const dmg = 0.02 * (tl('undead', 'specB') + tl('plague', 'specA')) + advSum('plague', 'stat', ADV_STAT.plague[1], ADV_STAT.plague[2]) + 0.015 * tl('plague3', 'extra') * ownedIn('主動') - flat;
    st.magic += dmg + itemValue('sword');
    st.phys = st.magic;
    st.atkSpeed = Math.min(2, st.atkSpeed - a.agility * 0.01 - gs('atkSpeed') + a.intelligence * 0.01 + gs('cast') + NC_CAST[Math.min(2, j)] + 0.02 * (tl('bone', 'specA') + tl('plague', 'specB')));
    st.crit = Math.min(0.6, st.crit + advSum('bone', 'stat', ADV_STAT.bone[1], ADV_STAT.bone[2]) + 0.03 * passive('necroheart') + (P.focus ? 0.08 * tl('undead', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('bone2', 'sig') + 0.08 * tl('bone3', 'extra') + 0.10 * passive('necroheart'));
    st.maxHp *= 1 + advSum('undead', 'stat', ADV_STAT.undead[1], ADV_STAT.undead[2]);
    st.mdef += 2 * tl('undead', 'specA');
    st.def += Math.round(a.spirit * 0.5) + 3 * tl('undead2', 'sig');
    st.area *= 1 + NC_AREA[Math.min(2, j)];
    const sp = CLASS_DEF.necro.speed;
    st.speed = st.speed * sp / 200 + sp * (0.015 * tl('bone', 'specB') + (P.moving ? 0.03 * tl('plague', 'affinity') : 0));
  },
  hitMult() { return hasUlt('legion') ? 0.03 * ultA('legion') * G.ncmin.length : 0; },
  kill(e) {
    const S = G.skills, P = G.P;
    const lv = tl('bone', 'affinity');
    if (lv && ++G.ncKills >= 20) { G.ncKills = 0; const v = G.st.maxHp * 0.02 * lv; P.hp = Math.min(G.st.maxHp, P.hp + v); G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
    // 屍爆：被擊殺的敵人有機率爆炸；死域裡必定爆炸
    const inField = G.ncdf && Math.hypot(e.x - P.x, e.y - P.y) <= G.ncdf.r + e.r;
    if (S.corpse || inField) {
      let p = S.corpse ? (hasUlt('corpse') ? 0.5 : NC_BOOM_P) : 0;
      if (G.ncBlast && S.chainblast) p += (0.20 + S.chainblast.b.far) * (1 + talentEff('chainblast'));
      if (inField || Math.random() < p) { ncQueueBoom(e.x, e.y); if (Math.random() < 0.08 * tl('plague', 'specA2')) ncQueueBoom(e.x, e.y, 0.3); }
    }
    // 職業特性：有機率變成僕從
    if (Math.random() < NC_RAISE[Math.min(2, P.job)]) ncSummon(e.x, e.y, 'trait');
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：冥火彈
    s = S.basic;
    if (s.cd <= 0) {
      const range = NC_RANGE * (1 + s.b.area);
      if ((e = nearest(range))) {
        const list = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) - o.r <= range).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, basicTargets());
        for (const o of list) { const ang = Math.atan2(o.y - P.y, o.x - P.x); G.ncshots.push({ x: P.x + Math.cos(ang) * 14, y: P.y + Math.sin(ang) * 14, ang, v: 600, w: 9, left: range, id: 'basic', base: NC_BASIC, hit: new Set(), pierce: 0, kind: 'orb' }); }
        SFX.play('soulbolt'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 喚靈
    if ((s = S.raise) && s.cd <= 0 && nearest(460)) {
      const n = hasUlt('raise') ? 2 : 1;
      for (let i = 0; i < n; i++) ncSummon(P.x + rand(-40, 40), P.y + rand(-30, 30), 'raise');
      if (Math.random() < 0.08 * tl('undead', 'specA2')) ncSummon(P.x + rand(-40, 40), P.y + rand(-30, 30), 'raise');
      SFX.play('summon'); s.cd = cooldown('raise') * (1 - 0.04 * tl('undead', 'haste')); P.atkT = 0;
    }
    // 骨矛
    if ((s = S.bonespear) && s.cd <= 0) {
      const range = NC_SPEAR_RANGE * (1 + s.b.range) * (1 + 0.06 * tl('bone', 'expand'));
      if ((e = nearest(range))) {
        const a0 = Math.atan2(e.y - P.y, e.x - P.x), fan = S.boneM && ultTick('boneM');
        const angs = fan ? (hasUlt('boneM') ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.2, 0, 0.2]).map(d => a0 + d) : [a0];
        if (Math.random() < 0.08 * tl('bone', 'specA2')) angs.push(a0 + 0.1);
        for (const a of angs) ncSpear(P.x + Math.cos(a) * 14, P.y + Math.sin(a) * 14, a, false, fan ? 1 + talentEff('boneM') : 1);
        SFX.play('bonespike'); s.cd = cooldown('bonespear'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 屍爆：骨片
    if ((s = S.corpse) && s.cd <= 0 && (e = nearest(400))) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x);
      G.ncshots.push({ x: P.x + Math.cos(ang) * 14, y: P.y + Math.sin(ang) * 14, ang, v: 640, w: 9, left: 420, id: 'corpse', base: BASE_DMG.corpse, hit: new Set(), pierce: hitMore('corpse'), kind: 'shard' });
      SFX.play('bonepop'); s.cd = cooldown('corpse'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
    // ---- 冥府祭司專屬 ----
    if ((s = S.deathmarch) && s.cd <= 0 && nearest(400)) {
      const dir = P.facing || 1, h = 260 * st.area * (1 + s.b.area);
      G.ncmarch = { x: P.x - dir * 700, y: P.y, dir, h, t: 0, hit: new Set() };
      SFX.play('march'); s.cd = cooldown('deathmarch');
    }
    if ((s = S.bonestorm) && s.cd <= 0 && (e = rgDensest(460, 90))) {
      const n = 8 + s.b.count;
      for (let i = 0; i < n; i++) G.ncrain.push({ x: e.x + rand(-90, 90), y: e.y + rand(-60, 60), t: -(0.3 + i * 0.06), done: false });
      SFX.play('bonerain'); s.cd = cooldown('bonestorm');
    }
    if ((s = S.deathfield) && s.cd <= 0 && nearest(NC_DF_R)) {
      G.ncdf = { t: 0, dur: NC_DF_TIME + s.b.dur + 0.6 * tl('plague3', 'sig'), r: NC_DF_R * st.area * (1 + s.b.area) };
      SFX.play('domain'); s.cd = cooldown('deathfield'); addRing(P.x, P.y, 20, G.ncdf.r, 0.5, '#7ad04a', 6, true);
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('holy'); addRing(P.x, P.y, 14, 64, 0.45, '#d8e8c0', 7, true); addParts(P.x, P.y - 20, 10, '#f0f6e2', 180, 0.5, 4); }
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
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#c8f0b0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    // 僕從：找最近的敵人走過去打；附近沒有敵人就跟著自己。
    const aspd = (1 + st.atkSpeed) * (hasUlt('undeadM') ? 1 + 0.3 * ultA('undeadM') : 1);
    const reach = NC_MIN_REACH * (1 + 0.06 * tl('undead', 'expand'));
    for (const m of G.ncmin) {
      m.t += dt; m.atk -= dt;
      let best = null, bd = 420;
      for (const o of G.enemies) { if (o.dead || o.under) continue; const d = Math.hypot(o.x - m.x, o.y - m.y) - o.r; if (d < bd) { bd = d; best = o; } }
      const sz = m.big ? 1.6 : 1;
      if (best) {
        if (bd > reach * sz) { const dx = best.x - m.x, dy = best.y - m.y, d = Math.hypot(dx, dy) || 1, sp = 250 * dt; m.x += dx / d * sp; m.y += dy / d * sp; m.face = dx < 0 ? -1 : 1; }
        else if (m.atk <= 0) {
          m.atk = NC_MIN_ATK / aspd; m.face = best.x < m.x ? -1 : 1; m.hitT = 0.15;
          const id = m.id === 'basic' || !G.skills.raise ? 'basic' : 'raise';
          if (m.big) { for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - best.x, o.y - best.y) <= 50 + o.r) hitEnemy(o, ncMinDmg(m), id, false, id === 'raise' ? ncExtra('raise') : 0); }
          else {
            // 「攻擊目標」卡：連旁邊的敵人一起打。
            const more = id === 'raise' ? hitMore('raise') : 0, by = o => Math.hypot(o.x - best.x, o.y - best.y);
            const side = more ? G.enemies.filter(o => o !== best && !o.dead && !o.under && by(o) <= 60 + o.r).sort((a, b) => by(a) - by(b)).slice(0, more) : [];
            for (const o of [best, ...side]) hitEnemy(o, ncMinDmg(m), id, false, id === 'raise' ? ncExtra('raise') : 0);
          }
          if (!best.dead) ncVuln(best, 0.03 * tl('undead', 'specB2'));
          // 奪魂（普攻的終極技）也會讓僕從打死的敵人有機會變成新的僕從，交給 kill 鉤子處理
        }
      } else {
        const dx = P.x - m.x, dy = P.y - m.y, d = Math.hypot(dx, dy);
        if (d > 70) { const sp = 260 * dt; m.x += dx / d * sp; m.y += dy / d * sp; m.face = dx < 0 ? -1 : 1; }
      }
      if (m.hitT > 0) m.hitT -= dt;
    }
    // 存在時間到：消失；巫妖以上消失時爆炸
    for (const m of G.ncmin) if (m.t >= m.life) {
      m.gone = true;
      if (P.job >= 1) { const r = 60 * st.area; for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - m.x, o.y - m.y) <= r + o.r) hitEnemy(o, 12, G.skills.raise ? 'raise' : 'basic'); addRing(m.x, m.y - 8, 6, r, 0.3, '#bfe8a8', 6); }
      else addParts(m.x, m.y - 10, 6, '#e8e8d8', 120, 0.3, 4);
    }
    G.ncmin = G.ncmin.filter(m => !m.gone);
    // 飛行物：冥火、骨矛、骨片
    for (const a of G.ncshots) {
      const step = a.v * dt;
      a.x += Math.cos(a.ang) * step; a.y += Math.sin(a.ang) * step; a.left -= step;
      for (const e of G.enemies) {
        if (e.dead || e.under || a.hit.has(e)) continue;
        if (Math.hypot(e.x - a.x, e.y - 14 - a.y + 14) > a.w + e.r + 4) continue;
        a.hit.add(e);
        const extra = a.id === 'basic' ? 0 : ncExtra(a.id);
        hitEnemy(e, a.base, a.id, false, extra);
        if (a.id === 'basic' && e.dead && hasUlt('basic') && G.t >= G.ncSoulT) { G.ncSoulT = G.t + ultTime('basic'); ncSummon(e.x, e.y, 'trait'); }
        if (a.kind === 'spear') {
          a.list.push(e);
          ncVuln(e, 0.03 * tl('bone', 'specB2'));
          if (S.bonespear && tl('bone', 'haste')) S.bonespear.cd *= 1 - 0.01 * tl('bone', 'haste');
          if (S.bonespur) {
            const k = (0.30 + S.bonespur.b.far) * (1 + talentEff('bonespur'));
            G.hitKey = 'bonespear:spur';
            for (const o of G.enemies) if (o !== e && !o.dead && !o.under && Math.hypot(o.x - e.x, o.y - e.y) <= 55 + o.r) hitEnemy(o, a.base * k, 'bonespear', false, extra);
            G.hitKey = null;
            if (hasUlt('bonespur')) G.ncthorns.push({ x: e.x, y: e.y, r: 55 * ultA('bonespur'), t: 0, dur: 2 });
          }
          if (a.first && S.boneprison) { a.first = false; stunEnemy(e, (1 + S.boneprison.b.dur) * (1 + talentEff('boneprison'))); ncSpear(e.x, e.y, a.ang, true); addRing(e.x, e.y - 14, 6, 34, 0.3, '#f0ead8', 5); }
        }
        if (a.pierce <= 0) { a.left = 0; break; }
        a.pierce--;
      }
      if (a.left <= 0 && a.kind === 'spear' && hasUlt('bonespear') && a.list.length >= 2) G.nclinks.push({ list: a.list.slice(), t: 0, dur: 2, tick: 0.5, base: a.base * 0.2 * ultA('bonespear') * Math.min(4, a.list.length - 1) / 4 });
    }
    G.ncshots = G.ncshots.filter(a => a.left > 0);
    // 骨鏈：2 秒內每 0.5 秒，鏈上的每個敵人分擔一次傷害
    for (const l of G.nclinks) { l.t += dt; l.tick -= dt; if (l.tick <= 0) { l.tick += 0.5; for (const o of l.list) if (!o.dead) hitEnemy(o, l.base, 'bonespear', false, ncExtra('bonespear')); } }
    G.nclinks = G.nclinks.filter(l => l.t < l.dur);
    // 骨荊：踩到的敵人緩速
    for (const th of G.ncthorns) { th.t += dt; for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - th.x, o.y - th.y) <= th.r + o.r) ncSlow(o, 0.7, 0.3); }
    G.ncthorns = G.ncthorns.filter(th => th.t < th.dur);
    // 屍爆佇列
    for (const b of G.ncbooms) { b.t += dt; if (!b.done && b.t >= 0) { b.done = true; ncBoom(b); } }
    G.ncbooms = G.ncbooms.filter(b => !b.done);
    for (const p of G.ncpops) p.t += dt;
    G.ncpops = G.ncpops.filter(p => p.t < 0.35);
    // 瘟疫：中毒的敵人每 0.5 秒受傷
    for (const o of G.enemies) {
      if (!o.ncPsnT || o.dead) continue;
      o.ncPsnT -= dt; o.ncPsnTick -= dt;
      if (o.ncPsnTick <= 0) { o.ncPsnTick += 0.5; if (G.skills.corpse) { G.hitFree = true; hitEnemy(o, o.ncPsn, 'corpse', false, ncExtra('corpse')); G.hitFree = false; } }
      if (o.ncPsnT <= 0) o.ncPsnT = 0;
    }
    // 鬼火
    for (const w of G.ncwisps) {
      w.t += dt; w.tick -= dt;
      if (w.tick <= 0) { w.tick += 0.5; let best = null, bd = 120; for (const o of G.enemies) { if (o.dead || o.under) continue; const d = Math.hypot(o.x - w.x, o.y - w.y); if (d < bd) { bd = d; best = o; } } if (best) { hitEnemy(best, NC_BOOM_DMG * 0.3, 'corpse', false, ncExtra('corpse')); addParts(best.x, best.y - 14, 4, '#a8e070', 120, 0.25, 3); } }
    }
    G.ncwisps = G.ncwisps.filter(w => w.t < w.dur);
    // 亡者行軍：一排騎兵掃過畫面
    const mr = G.ncmarch;
    if (mr) {
      mr.t += dt; mr.x += mr.dir * 1000 * dt;
      for (const o of G.enemies) {
        if (o.dead || o.under || mr.hit.has(o) || Math.abs(o.x - mr.x) > 40 + o.r || Math.abs(o.y - mr.y) > mr.h / 2 + o.r) continue;
        mr.hit.add(o); const got = hitEnemy(o, BASE_DMG.deathmarch, 'deathmarch', false, ncExtra('deathmarch'));
        if (got && !o.rank && !o.dead) o.x += mr.dir * 60;
      }
      if (mr.t >= 1.4) G.ncmarch = null;
    }
    // 骨之雨
    for (const r of G.ncrain) {
      r.t += dt;
      if (!r.done && r.t >= 0) {
        r.done = true;
        const rad = 50 * st.area; hitFresh('bonestorm');
        for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - r.x, o.y - r.y) <= rad + o.r) hitEnemy(o, BASE_DMG.bonestorm, 'bonestorm', false, ncExtra('bonestorm'));
        addRing(r.x, r.y - 6, 6, rad, 0.25, '#f0ead8', 5); addParts(r.x, r.y - 10, 6, '#e8e2cc', 180, 0.3, 4);
      }
    }
    G.ncrain = G.ncrain.filter(r => !r.done || r.t < 0.25);
    // 死域
    const z = G.ncdf;
    if (z) {
      z.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= z.r + o.r) ncSlow(o, NC_DF_SLOW, 0.3);
      if (z.t >= z.dur) G.ncdf = null;
    }
  },
  draw() {
    const P = G.P, now = G.t;
    const fi = img('fx_necro_0.webp'), si = img('fx_necro_1.webp'), mi = img('fx_necro_2.webp');
    const z = G.ncdf;
    if (z) {
      const k = Math.min(1, z.t / 0.3) * Math.min(1, (z.dur - z.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ready(fi)) { ctx.rotate(now * 0.3); ctx.drawImage(fi, -z.r, -z.r, z.r * 2, z.r * 2); }
      else { ctx.strokeStyle = 'rgba(110,200,80,.9)'; ctx.fillStyle = 'rgba(140,90,200,.15)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    for (const th of G.ncthorns) { ctx.save(); ctx.globalAlpha = 0.5 * Math.min(1, (th.dur - th.t) / 0.4); ctx.fillStyle = 'rgba(230,224,200,.5)'; ctx.beginPath(); ctx.ellipse(th.x, th.y, th.r, th.r * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    for (const p of G.ncpops) { const k = p.t / 0.35;
      if (ctx.skillFrame) { ctx.skillFrame(mi.file, 7, p.x, p.y - 8, p.r * 2, Math.min(11, Math.floor(k * 12))); continue; }
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = 'rgba(150,90,210,.5)'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 8, p.r * (0.6 + 0.5 * k), p.r * 0.7 * (0.6 + 0.5 * k), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    for (const w of G.ncwisps) { const k = Math.min(1, (w.dur - w.t) / 0.4); ctx.save(); ctx.globalAlpha = 0.8 * k; ctx.fillStyle = '#9be060'; ctx.strokeStyle = '#2a3a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w.x, w.y - 26 + Math.sin(now * 5 + w.x) * 4, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); }
    // 骨之雨：落下中的骨矛
    for (const r of G.ncrain) {
      if (r.t < -0.3) continue;
      const k = Math.min(1, (r.t + 0.3) / 0.3), y = r.y - 18 - (1 - k) * 220;
      ctx.save(); ctx.translate(r.x, y); ctx.rotate(Math.PI / 2); ctx.globalAlpha = r.done ? 1 - r.t / 0.25 : 1;
      if (ctx.skillFrame) ctx.skillFrame(si.file, 4, 0, 0, 70);
      else if (ready(si)) ctx.drawImage(si, -30, -10, 60, 20); else { ctx.fillStyle = '#f0ead8'; ctx.fillRect(-24, -3, 48, 6); }
      ctx.restore();
    }
    // 僕從
    const drawMin = (x, y, face, sz, a, slot = 14) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(face, 1); ctx.globalAlpha = a;
      if (ctx.skillFrame) ctx.skillFrame(mi.file, slot, 0, -sz * 0.5, sz * 1.26, slot === 14 ? Math.min(11, Math.floor(G.ncmarch.t * 11)) : slot === 10 ? Math.floor(3 + 2 * Math.sin(now * 6)) : undefined);
      else if (ready(mi)) ctx.drawImage(mi, -sz / 2, -sz, sz, sz);
      else { ctx.fillStyle = '#efe8d4'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -sz * 0.6, sz * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    };
    for (const m of G.ncmin) {
      const sz = m.big ? 84 : 50, hop = Math.abs(Math.sin(now * 9 + m.bob)) * 3, lunge = m.hitT > 0 ? m.face * 6 : 0;
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(m.x, m.y, sz * 0.3, sz * 0.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      drawMin(m.x + lunge, m.y - hop, m.face, sz, Math.min(1, (m.life - m.t) / 0.5, m.t / 0.2), m.big ? 10 : 1);
    }
    // 亡者行軍
    const mr = G.ncmarch;
    if (mr) {
      const k = Math.min(1, mr.t / 0.15) * Math.min(1, (1.05 - mr.t) / 0.15), n = Math.max(4, Math.round(mr.h / 46));
      for (let i = 0; i < n; i++) { const yy = mr.y - mr.h / 2 + (i + 0.5) * mr.h / n; drawMin(mr.x - mr.dir * (i % 2) * 26, yy + 20, mr.dir, 62, 0.9 * k); }
      ctx.save(); ctx.globalAlpha = 0.22 * k; ctx.fillStyle = '#bfe8a8';   // 每個騎兵拖一條漸細的尾跡
      for (let i = 0; i < n; i++) { const tx = mr.x - mr.dir * (i % 2) * 26, ty = mr.y - mr.h / 2 + (i + 0.5) * mr.h / n + 2; for (const [len, r] of [[70, 11], [120, 6]]) { ctx.beginPath(); ctx.moveTo(tx, ty - r); ctx.lineTo(tx - mr.dir * len, ty); ctx.lineTo(tx, ty + r); ctx.closePath(); ctx.fill(); } }
      ctx.restore();
    }
    // 飛行物
    for (const a of G.ncshots) {
      ctx.save(); ctx.translate(a.x, a.y - 18); ctx.rotate(a.ang);
      if (a.kind === 'spear') { if (ctx.skillFrame) ctx.skillFrame(si.file, 4, 0, 0, 77); else if (ready(si)) ctx.drawImage(si, -34, -12, 68, 24); else { ctx.fillStyle = '#f0ead8'; ctx.fillRect(-26, -3, 52, 6); } }
      else if (a.kind === 'shard') { ctx.fillStyle = '#efe8d4'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else { ctx.fillStyle = '#8fe060'; ctx.strokeStyle = '#1e3a12'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(180,120,240,.6)'; ctx.beginPath(); ctx.arc(-9, 0, 5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  },
};
['fx_necro_0.webp', 'fx_necro_1.webp', 'fx_necro_2.webp', 'icon_necro_basic.webp'].forEach(img);
for (const id of CLS_ORDER.necro.skills.concat(CLS_ORDER.necro.saint)) img(SKILLS[id].icon);
