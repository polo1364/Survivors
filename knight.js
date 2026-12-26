'use strict';
// 重騎士（2026-12-02）：第十個職業。長槍配大盾的坦克，三個流派：荊棘流、震地流、衝鋒流；二轉壁壘騎士、三轉鐵城守將。
// 這個檔要在 game.js、ranger.js 之後載入（用到 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性：受到傷害時對周圍敵人造成反彈傷害（看自己的最大生命，不吃力量、智力，不會爆擊）。
// 另外最大生命 +10%／+15%／+25%、防禦 +6／+9／+12（一轉／二轉／三轉，見 KN_HP、KN_DEF）。
// 壁壘騎士：反彈同時把周圍敵人擊退。鐵城守將：反彈傷害再提高（範圍算在共用的轉職加成裡），終極技觸發加快 10%。
// 荊棘甲、怒刺、鋼棘陣和職業特性一樣是「看最大生命」的傷害：吃技能卡與天賦的增傷，不吃力量與等級的增傷、不會爆擊。

Object.assign(BASE_CD, cdAdj({ thornmail: 0.5, taunt: 8, earthquake: 3.5, ironhoof: 1, spikering: 5, fallhammer: 7, ironwall: 16 }));
// 2026-12-02 機器人第一輪：35/48（第 1 關 2/8、第 6 關 6/8），和劍士（35）同一個範圍，定案。
// 2026-12-04 全職業測試每 48 局只過 8 關 → 普攻 13→15、震地 27→30、鐵蹄 12→14、落錘 40→44。
Object.assign(BASE_DMG, { earthquake: 48, ironhoof: 24, fallhammer: 80 });
// 2026-12-26 滿級沒穿套裝時輸出全職業最低 → 普攻 15→19、大地震擊 30→48、鐵蹄 14→24、隕鎚 44→80、荊棘甲 3%→6%、鋼棘陣 8%→16%、怒刺 15%→25%。
// 2026-12-04：加了一成多傷害後過關數沒變（每 48 局 8.5 關，第 5 關 16 局全滅），坦克卻撐不住 → 職業特性補上最大生命與防禦。
const KN_HP = [1.10, 1.15, 1.25], KN_DEF = [6, 9, 12];   // 重騎士、壁壘騎士、鐵城守將（原本只有三轉 +10% 生命）
const KN_BASIC = 19, KN_RANGE = 110, KN_THORN = 0.06, KN_THORN_R = 34, KN_TAUNT_R = 220, KN_QUAKE_R = 160, KN_HOOF_R = 30;
const KN_REFLECT = [0.05, 0.06, 0.08], KN_REFLECT_R = 110, KN_SPITE_STEP = 0.2, KN_SPITE = 0.25, KN_SPITE_R = 150;
const KN_SPIKE = 0.16, KN_SPIKE_R = 140, KN_WALL_TIME = 5, KN_WALL_R = 200;

Object.assign(SKILLS, {
  // ---- 荊棘流 ----
  thornmail: { name: '荊棘甲', school: '荊棘流', role: '主攻', icon: 'icon_knight_s00.webp', desc: `碰到自己的敵人每 ${BASE_CD.thornmail} 秒受到相當於自己最大生命 ${Math.round(KN_THORN * 100)}% 的傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  taunt: { name: '挑釁', school: '荊棘流', role: '輔助', needs: 'thornmail', icon: 'icon_knight_s01.webp', desc: `每 ${BASE_CD.taunt} 秒把半徑 ${KN_TAUNT_R} 內的敵人牽引到身邊（頭目不會被牽引）`, ups: { cdr: 0.06, area: 0.1 } },
  thornM: { name: '荊棘精通', school: '荊棘流', role: '強化', needs: 'thornmail', icon: 'icon_knight_s02.webp', desc: '荊棘甲的作用範圍向外擴大 30', ups: { dmg: 0.1 } },
  spite: { name: '怒刺', school: '荊棘流', role: '奧義', needs: 'thornmail', icon: 'icon_knight_s03.webp', desc: `每累積受到相當於最大生命 ${Math.round(KN_SPITE_STEP * 100)}% 的傷害，向四周爆發一次（半徑 ${KN_SPITE_R}），造成最大生命 ${Math.round(KN_SPITE * 100)}% 的傷害`, ups: { dmg: 0.1 } },
  // ---- 震地流 ----
  earthquake: { name: '大地震擊', school: '震地流', role: '主攻', icon: 'icon_knight_s10.webp', desc: `以自己為中心大範圍震擊，半徑 ${KN_QUAKE_R}，傷害 ${BASE_DMG.earthquake}，冷卻 ${BASE_CD.earthquake} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  heavystep: { name: '重踏', school: '震地流', role: '輔助', needs: 'earthquake', icon: 'icon_knight_s11.webp', desc: '震擊命中的敵人定身 0.8 秒（頭目不會被定身）', ups: { dur: 0.2 } },
  seismM: { name: '震地精通', school: '震地流', role: '強化', needs: 'earthquake', icon: 'icon_knight_s12.webp', desc: '震擊半徑 +25%', ups: { area: 0.05 } },
  aftershock: { name: '餘震', school: '震地流', role: '奧義', needs: 'earthquake', icon: 'icon_knight_s13.webp', desc: '大地震擊後 1 秒再震一次，傷害為 60%', ups: { dmg: 0.1 } },
  // ---- 衝鋒流 ----
  ironhoof: { name: '鐵蹄', school: '衝鋒流', role: '主攻', icon: 'icon_knight_s20.webp', desc: `移動時撞到的敵人受到 ${BASE_DMG.ironhoof} 傷害並被擊退，同一個敵人每 ${BASE_CD.ironhoof} 秒最多一次`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, knock: 0.2 } },
  gallop: { name: '疾馳', school: '衝鋒流', role: '輔助', needs: 'ironhoof', icon: 'icon_knight_s21.webp', desc: '移動速度 +10%', farLabel: '移動速度', ups: { far: 0.02 } },
  chargeM: { name: '衝鋒精通', school: '衝鋒流', role: '強化', needs: 'ironhoof', icon: 'icon_knight_s22.webp', desc: '持續移動 2 秒以上時，鐵蹄傷害 +40%', ups: { dmg: 0.1 } },
  trample: { name: '踐踏', school: '衝鋒流', role: '奧義', needs: 'ironhoof', icon: 'icon_knight_s23.webp', desc: '持續移動 3 秒後，下一次撞擊變成範圍傷害（半徑 90），並讓命中的敵人定身 1 秒（頭目不會被定身）', ups: { dmg: 0.2 } },
  // ---- 鐵城守將（三轉）專屬 ----
  spikering: { name: '鋼棘陣', school: '天棘流', role: '主攻', job3: true, icon: 'icon_knight_t3a.webp', desc: `每 ${BASE_CD.spikering} 秒從腳下向四周刺出一圈鋼棘（半徑 ${KN_SPIKE_R}），造成最大生命 ${Math.round(KN_SPIKE * 100)}% 的傷害並擊退敵人`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  fallhammer: { name: '隕鎚', school: '天震流', role: '主攻', job3: true, icon: 'icon_knight_t3b.webp', desc: `每 ${BASE_CD.fallhammer} 秒高高躍起，砸向敵人最密集的地方（躍起時無敵），落地時對半徑 130 造成 ${BASE_DMG.fallhammer} 傷害並定身 1 秒（頭目不會被定身）`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  ironwall: { name: '鐵壁陣', school: '天馳流', role: '輔助', job3: true, icon: 'icon_knight_t3c.webp', desc: `每 ${BASE_CD.ironwall} 秒展開跟著自己的陣 ${KN_WALL_TIME} 秒（半徑 ${KN_WALL_R}）：裡面的敵人緩速 30%，自己受到的傷害減少 15%`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.ironheart = { name: '鐵心', tag: '鐵城守將被動', job3: true, cls: 'knight', icon: 'icon_passive_knight.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.knight = { skills: ['thornmail', 'taunt', 'thornM', 'spite', 'earthquake', 'heavystep', 'seismM', 'aftershock', 'ironhoof', 'gallop', 'chargeM', 'trample'], support: ['taunt', 'heavystep', 'gallop', 'aegis', 'breath', 'daunt', 'stride', 'ironwall'], saint: ['spikering', 'fallhammer', 'ironwall'] };

function knIs() { return heroClass() === 'knight'; }
function knSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => knIs() ? mine : prev(), enumerable: true, configurable: true });
}
knSwap(SKILLS.basic, 'icon', 'icon_knight_basic.webp');
knSwap(SKILLS.basic, 'desc', `用長槍往前刺，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），距離 ${KN_RANGE}，傷害 ${KN_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) knSwap(SKILLS[id], 'school', '重騎士');
knSwap(SKILLS.aegis, 'name', '鋼鐵護壁'); knSwap(SKILLS.aegis, 'icon', 'icon_sup_knight.webp');
knSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身前立起一層 ${AEGIS_BASE} 點的鋼鐵護壁（臨時護盾，先扣這一層，不會疊加）`);
knSwap(PASSIVES.edge, 'name', '槍術修練');

Object.assign(ULTS, {
  thornmail: { name: '棘爆', desc: '被荊棘甲傷害到的敵人死亡時，向四周射出 6 根尖刺（每根是最大生命 2% 的傷害）', icon: 'ult_knight_1.webp' },
  taunt: { name: '怒喝', desc: '被挑釁拉過來的敵人 3 秒內多受 15% 傷害', icon: 'ult_knight_2.webp' },
  thornM: { name: '倒鉤', desc: '被荊棘甲傷到的敵人緩速 20%', icon: 'ult_knight_3.webp' },
  earthquake: { name: '地脈', desc: '震擊後地面留下裂紋 3 秒，踩在上面的敵人每 0.5 秒受 4 傷害', icon: 'ult_knight_4.webp' },
  heavystep: { name: '壓制', desc: '被定身的敵人受到的震擊傷害 +50%', icon: 'ult_knight_5.webp' },
  seismM: { name: '震波', desc: '震擊的外圈再多一道擴散的衝擊波，傷害為 50%', icon: 'ult_knight_6.webp' },
  ironhoof: { name: '馬蹄印', desc: '鐵蹄每撞到 10 個敵人，下一次撞擊變成 3 倍傷害', icon: 'ult_knight_7.webp' },
  gallop: { name: '破陣', desc: '持續移動時獲得一層護盾，上限為最大生命的 8%', icon: 'ult_knight_8.webp' },
  chargeM: { name: '貫陣', desc: '鐵蹄撞到的敵人不再被推開，而是被帶著一起往前拖行 1 秒', icon: 'ult_knight_9.webp' },
});
knSwap(ULTS.basic, 'name', '盾衝'); knSwap(ULTS.basic, 'desc', '每第 4 下普攻改成往前衝撞一小段，撞到的敵人定身 0.5 秒'); knSwap(ULTS.basic, 'icon', 'ult_knight_0.webp');
knSwap(ULT_EVERY, 'basic', 4);

// 受傷：職業特性的反彈、怒刺的累積；鐵壁陣減傷（包在原本的受傷函式外面）。
const knHurtBase = hurtPlayer;
hurtPlayer = function (amount, magic) {
  if (!knIs() || !G || !G.P) return knHurtBase(amount, magic);
  const P = G.P, before = P.hp + P.shield + P.extraShield;
  const r = knHurtBase(G.knWall ? amount * 0.85 : amount, magic);
  const lost = before - (P.hp + P.shield + P.extraShield);
  if (lost > 0 && !P.dead) {
    knReflect();
    const s = G.skills.spite;
    if (s) {
      G.knSpite += lost;
      const step = G.st.maxHp * KN_SPITE_STEP;
      while (G.knSpite >= step) { G.knSpite -= step; knSpiteBurst(); }
    }
  }
  return r;
};

// ---------- 小工具 ----------
function knExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.knight.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'spikering') v += 0.10 * tl('thorns3', 'sig');
  if (id === 'fallhammer') v += 0.10 * tl('seism3', 'sig');
  return v;
}
function knVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function knSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
function knKnock(e, fx, fy, dist) {
  if (e.rank || e.dead) return;
  const dx = e.x - fx, dy = e.y - fy, d = Math.hypot(dx, dy) || 1;
  e.kb = { vx: dx / d * dist / 0.2, vy: dy / d * dist / 0.2, t: 0.2 }; e.pull = null;
}
function knHeal(v) { const P = G.P; if (v <= 0 || P.hp >= G.st.maxHp) return; P.hp = Math.min(G.st.maxHp, P.hp + v); }
// 看最大生命的傷害：不吃力量與等級的增傷、不會爆擊；吃技能卡、天賦的增傷與敵人的易傷。
function knRaw(e, v, id, extra) {
  if (e.dead || e.under) return;
  if (!hitAllowed(e, id)) return;   // 命中隻數上限（和 hitEnemy 同一套）
  const s = G.skills[id], md = G.skills[MOD_DMG[id]];
  v *= (1 + (s ? s.b.dmg : 0) + (md ? md.b.dmg : 0) + (extra || 0) + talentDmg(id)) * talentHitMult(e, id);
  SFX.play('hit');
  e.hp -= v; e.hurtT = 0;
  if (s) s.dealt += v;
  G.dmgTotal += v;
  const bi = Math.floor(G.t * 2);
  if (bi !== G.dmgBi) { for (let k = Math.max(G.dmgBi + 1, bi - 9); k <= bi; k++) G.dmgB[k % 10] = 0; G.dmgBi = bi; }
  G.dmgB[bi % 10] += v;
  G.nums.push({ x: e.x + rand(-6, 6), y: e.y - e.h * 0.7, v: Math.round(v), crit: false, t: 0 });
  if (e.hp <= 0) killEnemy(e, true);
}
function knNear(x, y, r) { return G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - x, o.y - y) <= r + o.r); }
// 職業特性：反彈（壁壘騎士以後順便擊退）
function knReflect() {
  const P = G.P, st = G.st, r = KN_REFLECT_R * st.area;
  const list = knNear(P.x, P.y, r);
  if (!list.length) return;
  const v = st.maxHp * KN_REFLECT[Math.min(2, P.job)];
  for (const o of list) { knRaw(o, v, 'basic', 0); if (P.job >= 1) knKnock(o, P.x, P.y, 40); }
  addRing(P.x, P.y, 16, r, 0.3, '#c8d0dc', 6, true); addParts(P.x, P.y - 20, 8, '#e8ecf2', 220, 0.35, 4);
}
function knSpiteBurst() {
  const P = G.P, st = G.st, s = G.skills.spite, r = KN_SPITE_R * st.area;
  for (const o of knNear(P.x, P.y, r)) knRaw(o, st.maxHp * KN_SPITE * (1 + talentEff('spite')), 'thornmail', knExtra('thornmail') + s.b.dmg);
  G.knspikes.push({ x: P.x, y: P.y, r, t: 0, dur: 0.4 });
  addRing(P.x, P.y, 20, r, 0.4, '#5a8a4a', 10); SFX.play('thorn'); shake(3);
}
function knThornR() { const S = G.skills, s = S.thornmail; return (KN_THORN_R + (S.thornM ? 30 * (1 + talentEff('thornM')) : 0)) * G.st.area * (1 + s.b.area) * (1 + 0.06 * tl('thorns', 'expand')); }
function knQuakeR() { const S = G.skills, s = S.earthquake; return KN_QUAKE_R * G.st.area * (1 + s.b.area) * (S.seismM ? 1 + (0.25 + S.seismM.b.area) * (1 + talentEff('seismM')) : 1) * (1 + 0.06 * tl('seism', 'expand')); }
// 大地震擊（ratio：餘震 0.6、震波 0.5）
function knQuake(x, y, ratio) {
  const S = G.skills, r = knQuakeR(), ex = knExtra('earthquake'), hit = [];
  for (const o of G.enemies) {
    if (o.dead || o.under || Math.hypot(o.x - x, o.y - y) > r + o.r) continue;
    hitEnemy(o, BASE_DMG.earthquake * ratio, 'earthquake', false, ex + ((o.stun > 0 || !o.rank) && hasUlt('heavystep') ? 0.5 * ultA('heavystep') : 0));
    hit.push(o);
    if (!o.dead) {
      knVuln(o, 0.03 * tl('seism', 'specB2'));
      if (S.heavystep) stunEnemy(o, (0.8 + S.heavystep.b.dur) * (1 + talentEff('heavystep')));
    }
  }
  addRing(x, y, 20, r, 0.4, '#c89a5a', 10); G.knwaves.push({ x, y, r, t: 0, dur: 0.45 }); addParts(x, y - 6, 14, '#b08a5a', 260, 0.45, 5);
  return hit;
}
// 鐵蹄撞到一個敵人
function knHoof(o, big) {
  const P = G.P, S = G.skills, s = S.ironhoof;
  let mult = 1;
  if (S.chargeM && G.knMoveT >= 2) mult += 0.4 + S.chargeM.b.dmg + talentEff('chargeM') * 0.4;
  if (G.knHoofBig) { G.knHoofBig = false; mult *= 3; }
  if (Math.random() < 0.08 * tl('lancer', 'specA2')) mult *= 2;
  const ex = knExtra('ironhoof');
  if (big) {
    const r = 90 * G.st.area, k = 1 + S.trample.b.dmg * (1 + talentEff('trample'));
    for (const t of knNear(o.x, o.y, r)) { hitEnemy(t, BASE_DMG.ironhoof * mult * k, 'ironhoof', false, ex); if (!t.dead) stunEnemy(t, 1); }
    addRing(o.x, o.y, 10, r, 0.35, '#8ab0d8', 8); SFX.play('quake'); shake(2);
  } else hitEnemy(o, BASE_DMG.ironhoof * mult, 'ironhoof', false, ex);
  if (o.dead) return;
  knVuln(o, 0.03 * tl('lancer', 'specB2'));
  if (hasUlt('chargeM') && !o.rank) { o.kb = { vx: G.knVx, vy: G.knVy, t: 1 * ultA('chargeM') }; o.pull = null; }
  else knKnock(o, P.x, P.y, 60 * (1 + s.b.knock));
  if (hasUlt('ironhoof') && ++G.knHoofN >= 10) { G.knHoofN = 0; G.knHoofBig = true; }
}

CLS_HOOK.knight = {
  start() {
    G.knwaves = []; G.knspikes = []; G.kncracks = []; G.knshots = []; G.kndelay = []; G.knthrusts = [];
    G.knLeap = null; G.knWall = null; G.knSpite = 0; G.knMoveT = 0; G.knHoofN = 0; G.knHoofBig = false; G.knKills = 0;
    G.knLx = G.P.x; G.knLy = G.P.y; G.knVx = 0; G.knVy = 0;
    for (const [br, id] of [['thorns', 'thornmail'], ['seism', 'earthquake'], ['lancer', 'ironhoof']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  stats(st) {
    const P = G.P, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, S = G.skills;
    const dmg = 0.02 * tl('seism', 'specB') + advSum('seism', 'stat', ADV_STAT.seism[1], ADV_STAT.seism[2]) + 0.015 * tl('lancer3', 'extra') * ownedIn('主動') - flat;
    st.phys += dmg; st.magic += dmg;
    st.crit = Math.min(0.6, st.crit + advSum('lancer', 'stat', ADV_STAT.lancer[1], ADV_STAT.lancer[2]) + 0.03 * passive('ironheart') + (P.focus ? 0.08 * tl('thorns', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('seism2', 'sig') + 0.08 * tl('seism3', 'extra') + 0.10 * passive('ironheart'));
    st.maxHp = (st.maxHp + 15 * tl('thorns', 'specA') + 10 * tl('lancer', 'specB')) * (1 + advSum('thorns', 'stat', ADV_STAT.thorns[1], ADV_STAT.thorns[2])) * KN_HP[Math.min(2, j)];
    st.def += KN_DEF[Math.min(2, j)] + 2 * tl('thorns', 'specB') + 2 * tl('seism', 'specA') + 3 * tl('thorns2', 'sig');
    const sp = CLASS_DEF.knight.speed;
    st.speed = st.speed * sp / 200 + sp * (0.015 * tl('lancer', 'specA') + 0.03 * tl('lancer2', 'sig') + (S.gallop ? (0.10 + S.gallop.b.far) * (1 + talentEff('gallop')) : 0) + (P.moving ? 0.03 * tl('lancer', 'affinity') : 0));
  },
  kill(e) {
    const P = G.P, lv = tl('seism', 'affinity');
    if (lv && ++G.knKills >= 20) { G.knKills = 0; const v = G.st.maxHp * 0.02 * lv; knHeal(v); G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
    // 棘爆：被荊棘甲傷到不久的敵人死掉時射出 6 根尖刺
    if (hasUlt('thornmail') && e.knThornT && G.t - e.knThornT < 0.8) {
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + rand(-0.2, 0.2); G.knshots.push({ x: e.x, y: e.y, ang: a, left: 170, hit: new Set() }); }
    }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：長槍突刺。終極技「盾衝」：每第 4 下往前衝撞一小段，撞到的敵人定身。
    s = S.basic;
    if (s.cd <= 0) {
      const r = KN_RANGE * st.area * (1 + s.b.area);
      if ((e = nearest(r))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), bash = s.ult && ultTick('basic');
        const list = [];
        for (const o of G.enemies) {
          if (o.dead || o.under) continue;
          const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy);
          if (d > r + o.r || (d > o.r && angleDiff(Math.atan2(dy, dx), ang) > Math.PI / 7 + Math.asin(Math.min(1, o.r / d)))) continue;
          o.fanD = d; list.push(o);
        }
        list.sort((a, b) => a.fanD - b.fanD); list.length = Math.min(list.length, basicTargets());
        for (const o of list) { hitEnemy(o, KN_BASIC, 'basic'); if (bash && !o.dead) stunEnemy(o, 0.5 * ultA('basic')); }
        if (bash) { const v = 600; P.kb = { vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: 0.12 }; addRing(P.x, P.y, 10, 60, 0.25, '#c8d8ee', 6, true); SFX.play('bash'); }
        G.knthrusts.push({ x: P.x, y: P.y - 18, ang, len: r, t: 0 });
        SFX.play('lance'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 荊棘甲：碰到自己的敵人定時受傷
    if ((s = S.thornmail) && s.cd <= 0) {
      const r = knThornR(), list = knNear(P.x, P.y, r);
      if (list.length) {
        const v = st.maxHp * KN_THORN;
        for (const o of list) {
          knRaw(o, v, 'thornmail', knExtra('thornmail'));
          o.knThornT = G.t;
          if (!o.dead) { knVuln(o, 0.03 * tl('thorns', 'specB2')); if (hasUlt('thornM')) knSlow(o, 0.8, 1); }
        }
        if (Math.random() < 0.08 * tl('thorns', 'specA2')) for (const o of list) if (!o.dead) knRaw(o, v, 'thornmail', knExtra('thornmail'));
        addParts(P.x, P.y - 10, 4, '#7aa05a', 140, 0.25, 3);
        s.cd = cooldown('thornmail') * (1 - 0.01 * tl('thorns', 'haste') * Math.min(10, list.length));
      }
    }
    // 挑釁
    if ((s = S.taunt) && s.cd <= 0) {
      const r = KN_TAUNT_R * st.area * (1 + s.b.area) * (1 + talentEff('taunt')); let any = false;
      for (const o of G.enemies) {
        if (o.dead || o.rank) continue;
        const d = Math.hypot(o.x - P.x, o.y - P.y);
        if (d <= r + o.r && d > 44) { o.pull = { x: P.x, y: P.y, t: 0.6 }; any = true; if (hasUlt('taunt')) knVuln(o, 0.15, 3 * ultA('taunt')); }
      }
      if (any) { s.cd = cooldown('taunt'); SFX.play('roar'); addRing(P.x, P.y, r, 30, 0.45, '#d05a3a', 6, true); }
    }
    // 大地震擊；餘震 1 秒後再震一次（60%）
    if ((s = S.earthquake) && s.cd <= 0) {
      const r = knQuakeR();
      if (nearest(r * 0.85)) {
        const hit = knQuake(P.x, P.y, 1);
        if (S.aftershock) G.kndelay.push({ t: 1, x: P.x, y: P.y, kind: 'after' });
        if (hasUlt('seismM')) G.kndelay.push({ t: 0.25, x: P.x, y: P.y, kind: 'wave' });
        if (hasUlt('earthquake')) G.kncracks.push({ x: P.x, y: P.y, r: r * 0.8 * ultA('earthquake'), t: 0, dur: 3, tick: 0.5 });
        if (Math.random() < 0.08 * tl('seism', 'specA2')) G.kndelay.push({ t: 0.3, x: P.x, y: P.y, kind: 'again' });
        SFX.play('quake'); shake(3); P.atkT = 0;
        s.cd = cooldown('earthquake') * (1 - 0.01 * tl('seism', 'haste') * Math.min(10, hit.length));
      }
    }
    // ---- 鐵城守將專屬 ----
    if ((s = S.spikering) && s.cd <= 0) {
      const r = KN_SPIKE_R * st.area * (1 + s.b.area);
      const list = knNear(P.x, P.y, r);
      if (list.length) {
        for (const o of list) { knRaw(o, st.maxHp * KN_SPIKE, 'spikering', knExtra('spikering')); knKnock(o, P.x, P.y, 70); }
        G.knspikes.push({ x: P.x, y: P.y, r, t: 0, dur: 0.45 });
        SFX.play('spikes'); shake(2); s.cd = cooldown('spikering');
      }
    }
    if ((s = S.fallhammer) && s.cd <= 0 && !G.knLeap && (e = rgDensest(380, 110))) {
      const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1, dur = 0.45;
      P.kb = { vx: dx / dur, vy: dy / dur, t: dur };
      P.invuln = Math.max(P.invuln || 0, dur + 0.2);
      G.knLeap = { t: 0, dur, x: e.x, y: e.y, r: 130 * st.area * (1 + s.b.area) };
      SFX.play('dash'); s.cd = cooldown('fallhammer'); P.facing = e.x < P.x ? -1 : 1;
    }
    if ((s = S.ironwall) && s.cd <= 0 && nearest(KN_WALL_R)) {
      G.knWall = { t: 0, dur: KN_WALL_TIME + s.b.dur + 0.6 * tl('lancer3', 'sig'), r: KN_WALL_R * st.area * (1 + s.b.area) };
      SFX.play('bash'); s.cd = cooldown('ironwall'); addRing(P.x, P.y, 20, G.knWall.r, 0.5, '#8ab0d8', 6, true);
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('bash'); addRing(P.x, P.y, 14, 64, 0.45, '#c8d8ee', 7, true); addParts(P.x, P.y - 20, 10, '#e8f0fa', 180, 0.5, 4); }
    }
    if ((s = S.breath)) {
      if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
        const v = st.maxHp * (BREATH_BASE + s.b.heal); knHeal(v); s.cd = cooldown('breath'); SFX.play('heal');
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
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#dde8f6', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    // 移動速度（貫陣拖行用）與持續移動的時間
    if (dt > 0) { G.knVx = (P.x - G.knLx) / dt; G.knVy = (P.y - G.knLy) / dt; }
    G.knLx = P.x; G.knLy = P.y;
    G.knMoveT = P.moving ? G.knMoveT + dt : 0;
    // 破陣：移動中累積護盾
    if (P.moving && S.gallop && hasUlt('gallop')) { const cap = st.maxHp * 0.08 * ultA('gallop'); if (P.extraShield < cap) P.extraShield = Math.min(cap, P.extraShield + st.maxHp * 0.02 * dt); }
    // 鐵蹄
    const hs = S.ironhoof;
    if (hs && P.moving && !G.knLeap) {
      const r = KN_HOOF_R * (1 + hs.b.area) * (1 + 0.06 * tl('lancer', 'expand')), gap = cooldown('ironhoof') * (1 - 0.04 * tl('lancer', 'haste'));
      for (const o of G.enemies) {
        if (o.dead || o.under || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r || G.t < (o.knHoofT || 0)) continue;
        o.knHoofT = G.t + gap;
        const big = S.trample && G.knMoveT >= 3 && G.t >= (G.knTrampT || 0);
        if (big) G.knTrampT = G.t + 3;   // 踐踏自己算間隔，不把「持續移動」的時間洗掉（衝鋒精通要用）
        knHoof(o, big);
        SFX.play('hoof');
      }
    }
    // 延遲的動作（餘震、震波、再震）
    for (const d of G.kndelay) {
      d.t -= dt;
      if (d.t <= 0 && !d.done) {
        d.done = true;
        if (!S.earthquake) continue;
        if (d.kind === 'after') { knQuake(d.x, d.y, 0.6 * (1 + S.aftershock.b.dmg) * (1 + talentEff('aftershock'))); SFX.play('quake'); shake(2); }
        if (d.kind === 'again') { knQuake(d.x, d.y, 1); SFX.play('quake'); }
        if (d.kind === 'wave') {   // 震波：震擊範圍外圈到 1.6 倍半徑之間
          const r = knQuakeR(), ex = knExtra('earthquake');
          addRing(d.x, d.y, r * 0.9, r * 1.6 * ultA('seismM'), 0.4, '#d8b07a', 7);
          for (const o of G.enemies) { if (o.dead || o.under) continue; const dd = Math.hypot(o.x - d.x, o.y - d.y); if (dd > r && dd <= r * 1.6 * ultA('seismM') + o.r) hitEnemy(o, BASE_DMG.earthquake * 0.5, 'earthquake', false, ex); }
        }
      }
    }
    G.kndelay = G.kndelay.filter(d => !d.done);
    // 地脈：裂紋
    for (const c of G.kncracks) {
      c.t += dt; c.tick -= dt;
      if (c.tick <= 0) { c.tick += 0.5; if (S.earthquake) for (const o of knNear(c.x, c.y, c.r)) hitEnemy(o, 4, 'earthquake', false, knExtra('earthquake')); }
    }
    G.kncracks = G.kncracks.filter(c => c.t < c.dur);
    // 棘爆的尖刺
    for (const a of G.knshots) {
      const step = 560 * dt; a.x += Math.cos(a.ang) * step; a.y += Math.sin(a.ang) * step; a.left -= step;
      for (const o of G.enemies) {
        if (o.dead || o.under || a.hit.has(o) || Math.hypot(o.x - a.x, o.y - a.y) > 10 + o.r) continue;
        a.hit.add(o); if (S.thornmail) knRaw(o, st.maxHp * 0.02, 'thornmail', knExtra('thornmail')); a.left = 0; break;
      }
    }
    G.knshots = G.knshots.filter(a => a.left > 0);
    // 隕鎚：落地
    const lp = G.knLeap;
    if (lp) {
      lp.t += dt;
      if (lp.t >= lp.dur) {
        G.knLeap = null;
        for (const o of knNear(P.x, P.y, lp.r)) { hitEnemy(o, BASE_DMG.fallhammer, 'fallhammer', false, knExtra('fallhammer')); if (!o.dead) stunEnemy(o, 1); }
        G.knwaves.push({ x: P.x, y: P.y, r: lp.r, t: 0, dur: 0.5 });
        addRing(P.x, P.y, 20, lp.r, 0.45, '#d8b07a', 12); addParts(P.x, P.y - 6, 20, '#b08a5a', 340, 0.5, 6); SFX.play('impact'); shake(6);
      }
    }
    // 鐵壁陣
    const w = G.knWall;
    if (w) {
      w.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= w.r + o.r) knSlow(o, 0.7, 0.3);
      if (w.t >= w.dur) G.knWall = null;
    }
    for (const x of G.knwaves) x.t += dt;
    G.knwaves = G.knwaves.filter(x => x.t < x.dur);
    for (const x of G.knspikes) x.t += dt;
    G.knspikes = G.knspikes.filter(x => x.t < x.dur);
    for (const x of G.knthrusts) x.t += dt;
    G.knthrusts = G.knthrusts.filter(x => x.t < 0.16);
  },
  draw() {
    const P = G.P, now = G.t;
    const wi = img('fx_knight_0.webp'), qi = img('fx_knight_1.webp'), si = img('fx_knight_2.webp');
    // 鐵壁陣
    const w = G.knWall;
    if (w) {
      const k = Math.min(1, w.t / 0.3) * Math.min(1, (w.dur - w.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ready(wi)) { ctx.rotate(now * 0.25); ctx.drawImage(wi, -w.r, -w.r, w.r * 2, w.r * 2); }
      else { ctx.strokeStyle = 'rgba(140,176,216,.9)'; ctx.fillStyle = 'rgba(140,176,216,.15)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, w.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 地脈裂紋
    for (const c of G.kncracks) {
      const k = Math.min(1, (c.dur - c.t) / 0.4);
      ctx.save(); ctx.globalAlpha = 0.55 * k; ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + c.x; ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.cos(a) * c.r * 0.5, c.y + Math.sin(a) * c.r * 0.3 + 6); ctx.lineTo(c.x + Math.cos(a + 0.2) * c.r, c.y + Math.sin(a + 0.2) * c.r * 0.62); ctx.stroke(); }
      ctx.restore();
    }
    // 震波
    for (const x of G.knwaves) {
      const k = x.t / x.dur;
      ctx.save(); ctx.translate(x.x, x.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.7 * (1 - k);
      const r = x.r * (0.5 + 0.6 * k);
      if (ready(qi)) ctx.drawImage(qi, -r, -r, r * 2, r * 2);
      ctx.restore();
    }
    // 鋼棘（怒刺、鋼棘陣）：一圈從地面刺出的尖刺
    for (const x of G.knspikes) {
      const k = x.t / x.dur, n = Math.max(8, Math.round(x.r / 14)), up = Math.min(1, x.t / 0.08);
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, rr = x.r * 0.75, sx = x.x + Math.cos(a) * rr, sy = x.y + Math.sin(a) * rr * 0.72, sz = 40 * up;
        ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4;
        if (ready(si)) ctx.drawImage(si, sx - sz / 2, sy - sz, sz, sz);
        else { ctx.fillStyle = '#9aa4b0'; ctx.beginPath(); ctx.moveTo(sx - 6, sy); ctx.lineTo(sx, sy - sz); ctx.lineTo(sx + 6, sy); ctx.fill(); }
        ctx.restore();
      }
    }
    // 棘爆的尖刺
    for (const a of G.knshots) {
      ctx.save(); ctx.translate(a.x, a.y - 16); ctx.rotate(a.ang);
      ctx.fillStyle = '#b8c0b0'; ctx.strokeStyle = '#1e2a18'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -4); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // 長槍突刺的槍影
    for (const t of G.knthrusts) {
      const k = t.t / 0.16;
      ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.ang); ctx.globalAlpha = 0.8 * (1 - k);
      ctx.strokeStyle = '#eef4ff'; ctx.lineWidth = 6 * (1 - k) + 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(t.len * 0.25, 0); ctx.lineTo(t.len * (0.75 + 0.25 * k), 0); ctx.stroke();
      ctx.restore();
    }
    // 隕鎚：落點的提示
    const lp = G.knLeap;
    if (lp) {
      ctx.save(); ctx.globalAlpha = 0.35 + 0.3 * (lp.t / lp.dur); ctx.strokeStyle = '#d8b07a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(lp.x, lp.y, lp.r * (1 - 0.3 * lp.t / lp.dur), lp.r * 0.72 * (1 - 0.3 * lp.t / lp.dur), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  },
};
['fx_knight_0.webp', 'fx_knight_1.webp', 'fx_knight_2.webp', 'icon_knight_basic.webp'].forEach(img);
for (const id of CLS_ORDER.knight.skills.concat(CLS_ORDER.knight.saint)) img(SKILLS[id].icon);
