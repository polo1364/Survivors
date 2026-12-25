'use strict';
// 星座（2026-12-03）：上方第 5 格。黃道十二宮加上八個有名的星野，共 20 個。
// 規則：找廣場上的「觀星人」挑一個星座、通過它的試煉副本就綁定在這個角色身上（存在角色自己的存檔裡）。
//       一個角色同時只能綁一個；可以放棄，放棄後想再拿（包含同一個）都要重新通過試煉。基礎等級 5 開放。
// 局內：綁定的星座放在上方第 5 格，從第 1 階開始，開寶箱有機會出現「星座升階」，一局最多升到第 5 階（只在這一局有效）。
//       角色頭頂會浮著那個星座的星圖。
// 試煉：獨立的副本（各有自己的地面圖），3 分鐘，開場先選 9 張卡；不結算經驗、金幣和戰利品，只看有沒有達成條件。
// 這個檔在 game.js 之後、town.js 之前載入。
const STAR_MAX = 4, STAR_LEVEL = 5, TRIAL_TIME = 180, TRIAL_CARDS = 10, STAR_CHEST = 0.35;
let pendingTrial = null;   // 觀星人那邊按下「開始試煉」時設定，newGame 讀走
// pts：星圖上每顆星的位置（0～100 的方格，y 往下）；lines：哪兩顆星連線；big：特別亮的那顆。
// base、step：第 1 階的數值與每升一階加多少；text(v)：效果說明。soon：還沒開放（效果與試煉之後補上）。
const STARS = {
  aries: { name: '牡羊座', glyph: '羊', group: 'z', color: '#c0563e', base: 0.12, step: 0.06, text: v => `對滿血的敵人傷害 +${pct(v)}`, short: v => '+' + pct(v),
    trial: { goal: 'kills', n: 150, text: '3 分鐘內擊倒 150 隻', ground: 'ground_star_aries.webp', base: '#4a3038' },
    pts: [[8, 62], [42, 42], [74, 34], [92, 50]], lines: [[0, 1], [1, 2], [2, 3]], big: 2 },
  taurus: { name: '金牛座', glyph: '牛', group: 'z', color: '#8a6a2a', base: 0.12, step: 0.04, text: v => `最大生命 +${pct(v)}；站定不動時受到的傷害 −15%`, short: v => '+' + pct(v),
    trial: { goal: 'stay', r: 230, text: '守在星圈裡撐滿 3 分鐘，離開圈外超過 1.5 秒就失敗', ground: 'ground_star_taurus.webp', base: '#3f4a30' },
    pts: [[5, 10], [35, 40], [50, 56], [66, 40], [95, 14], [40, 88]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]], big: 2 },
  gemini: { name: '雙子座', glyph: '雙', group: 'z', color: '#3d8ce6', base: 0.15, step: 0.04, text: v => `命中時有 ${pct(v)} 機率再追加一次 50% 的傷害`, short: v => pct(v),
    trial: { goal: 'boss', kinds: ['star_twin', 'star_twin'], at: [6, 6], text: '3 分鐘內打倒一起出現的兩隻星影', ground: 'ground_star_gemini.webp', base: '#3d4258' },
    pts: [[22, 8], [26, 46], [16, 88], [60, 8], [63, 46], [72, 88]], lines: [[0, 1], [1, 2], [3, 4], [4, 5], [1, 4], [0, 3]], big: 0 },
  cancer: { name: '巨蟹座', glyph: '蟹', group: 'z', color: '#4a8fa8', base: 24, step: -2, text: v => `每 ${v} 秒長出一層星殼，擋掉一次傷害`, short: v => v + ' 秒',
    trial: { goal: 'hits', n: 5, text: '撐滿 3 分鐘，而且被打到不超過 5 次', ground: 'ground_star_cancer.webp', base: '#2f3d52' },
    pts: [[50, 8], [50, 46], [18, 88], [86, 76]], lines: [[0, 1], [1, 2], [1, 3]], big: 1 },
  leo: { name: '獅子座', glyph: '獅', group: 'z', color: '#c98a1e', base: 0.08, step: 0.04, text: v => `對精英、小頭目、首領傷害 +${pct(v)}`, short: v => '+' + pct(v),
    trial: { goal: 'boss', kinds: ['star_lion'], at: [8], text: '3 分鐘內打倒闖進場內的星獅', ground: 'ground_star_leo.webp', base: '#5a4a30' },
    pts: [[20, 26], [30, 8], [46, 14], [46, 36], [36, 52], [86, 50], [96, 72], [40, 74]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 7], [7, 6], [6, 5], [5, 3]], big: 4 },
  virgo: { name: '處女座', glyph: '處', group: 'z', color: '#7a9a4a', base: 0.30, step: 0.10, text: v => `每局重抽 +2（每升一階再 +1）；抽卡時有 ${pct(v)} 機率品階擲兩次取高的`, short: v => pct(v),
    trial: { goal: 'kills', n: 60, cards: 1, text: '不先選卡、從 1 級開始，3 分鐘內擊倒 60 隻', ground: 'ground_star_virgo.webp', base: '#5a4c2e' },
    pts: [[8, 50], [34, 44], [56, 30], [82, 18], [56, 62], [82, 76], [32, 82]], lines: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 6]], big: 0 },
  libra: { name: '天秤座', glyph: '秤', group: 'z', color: '#5a8f3a', base: 0.10, step: 0.03, text: v => `生命在一半以上時傷害 +${pct(v)}；低於一半時受到的傷害 −20%`, short: v => '+' + pct(v),
    trial: { goal: 'hpband', lo: 0.4, hi: 0.6, time: 120, text: '撐滿 2 分鐘，結束那一刻生命要在 40%～60% 之間', ground: 'ground_star_libra.webp', base: '#4a4852' },
    pts: [[50, 8], [14, 46], [86, 46], [24, 88], [76, 88]], lines: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]], big: 0 },
  scorpio: { name: '天蠍座', glyph: '蠍', group: 'z', color: '#8a3a6a', base: 0.15, step: 0.05, text: v => `所有傷害附帶中毒：3 秒內再造成那一下的 ${pct(v)}`, short: v => pct(v),
    trial: { goal: 'elites', n: 5, eliteEvery: 18, text: '3 分鐘內擊倒 5 隻精英', ground: 'ground_star_scorpio.webp', base: '#5a3a30' },
    pts: [[8, 14], [20, 30], [30, 46], [44, 62], [60, 76], [78, 80], [92, 68], [88, 48]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]], big: 2 },
  sagittarius: { name: '射手座', glyph: '射', group: 'z', color: '#b0453f', base: 0.15, step: 0.05, text: v => `敵人離你越遠受傷越高，距離 300 以上 +${pct(v)}`, short: v => '+' + pct(v),
    trial: { goal: 'streak', n: 50, text: '連續擊倒 50 隻而不被打到（被打到就重新數），限時 3 分鐘', ground: 'ground_star_sagittarius.webp', base: '#3e4430' },
    pts: [[18, 60], [40, 40], [62, 36], [82, 56], [60, 72], [36, 76], [52, 12]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [2, 6]], big: 2 },
  capricorn: { name: '摩羯座', glyph: '羯', group: 'z', color: '#5c5148', base: 0.02, step: 0.005, text: v => `每過 1 分鐘傷害 +${Math.round(v * 1000) / 10}%（最多算 10 分鐘）`, short: v => Math.round(v * 1000) / 10 + '%/分',
    trial: { goal: 'survive', hp: 1.8, dmg: 1.5, text: '敵人比平常強得多，撐滿 3 分鐘', ground: 'ground_star_capricorn.webp', base: '#454a55' },
    pts: [[5, 22], [30, 32], [60, 26], [95, 14], [70, 70], [44, 86]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], big: 3 },
  aquarius: { name: '水瓶座', glyph: '瓶', group: 'z', color: '#3a7ab8', base: 0.10, step: 0.04, text: v => `經驗 +${pct(v)}；攻擊速度 +6%`, short: v => '+' + pct(v),
    trial: { goal: 'level', n: 14, text: '3 分鐘內升到 14 級', ground: 'ground_star_aquarius.webp', base: '#2e4a4c' },
    pts: [[5, 40], [25, 24], [45, 44], [65, 24], [86, 44], [62, 82], [30, 76]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 6], [6, 5]], big: 2 },
  pisces: { name: '雙魚座', glyph: '魚', group: 'z', color: '#4aa39a', base: 0.10, step: 0.05, text: v => `吸血 +2%；補過頭的生命變成護盾（最多是最大生命的 ${pct(v)}）`, short: v => pct(v),
    trial: { goal: 'survive', drain: 0.012, killHeal: 0.008, time: 120, text: '生命會一直流失（擊倒敵人回一點），撐滿 2 分鐘', ground: 'ground_star_pisces.webp', base: '#34365a' },
    pts: [[10, 14], [24, 34], [40, 56], [55, 82], [70, 56], [84, 30], [95, 14], [80, 8]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 5]], big: 3 },
  orion: { name: '獵戶座', glyph: '獵', group: 's', color: '#b8500a', val: t => 1 + Math.floor(t / 2), text: v => `單體技能一次多打 ${v} 隻`, short: v => '+' + v + ' 隻',
    trial: { goal: 'boss', kinds: ['star_hunter', 'star_hunter', 'star_hunter'], at: [5, 55, 105], time: 210, text: '3 分半內依序打倒腰帶上的三隻星影', ground: 'ground_star_orion.webp', base: '#3a4658' },
    pts: [[26, 5], [76, 10], [40, 45], [50, 48], [60, 51], [20, 92], [82, 96]], lines: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1], [5, 6]], big: 6 },
  dipper: { name: '北斗七星', glyph: '斗', group: 's', color: '#3d6cb0', base: 1, step: 0.25, text: v => `每第 7 次命中，那一下的傷害 +${pct(v)}`, short: v => '+' + pct(v),
    trial: { goal: 'spots', ordered: true, pts: [[-400, -180], [-225, -250], [-70, -180], [70, -90], [110, 140], [360, 180], [380, -70]], text: '依照斗杓的順序踩亮七顆星，限時 3 分鐘', ground: 'ground_star_dipper.webp', base: '#4a4036' },
    pts: [[5, 30], [25, 22], [42, 30], [58, 40], [62, 66], [90, 70], [92, 42]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], big: 6 },
  andromeda: { name: '仙女座星系', glyph: '仙', group: 's', color: '#7a5cc7', ring: true, val: t => 2 + t, text: v => `範圍技能一次多打 ${v} 隻；範圍 +10%`, short: v => '+' + v + ' 隻',
    trial: { goal: 'multikill', k: 5, n: 8, text: '一秒內連續擊倒 5 隻，3 分鐘內達成 8 次', ground: 'ground_star_andromeda.webp', base: '#352e5a' },
    pts: [[50, 50], [34, 42], [66, 58], [18, 56], [82, 44], [30, 74], [70, 26]], lines: [[3, 1], [1, 0], [0, 2], [2, 4]], big: 0 },
  milkyway: { name: '銀河', glyph: '河', group: 's', color: '#5a6ab8', base: 0.40, step: 0.10, text: v => `拾取範圍 +${pct(v)}；每撿 60 顆經驗，放出一道星河打周圍所有敵人`, short: v => '+' + pct(v),
    trial: { goal: 'gems', n: 120, text: '3 分鐘內撿到 120 顆經驗', ground: 'ground_star_milkyway.webp', base: '#3c4658' },
    pts: [[5, 86], [24, 66], [40, 56], [56, 42], [76, 30], [95, 12], [30, 44], [66, 56]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], big: 3 },
  pleiades: { name: '昴宿星團', glyph: '昴', group: 's', color: '#4a9ad0', base: 3, step: 1, text: v => `七顆小星繞著你轉，碰到的敵人受到 ${v} 點傷害`, short: v => v + ' 傷害',
    trial: { goal: 'move', still: 6, text: '不能停下腳步：站著不動累計超過 6 秒就失敗，撐滿 3 分鐘', ground: 'ground_star_pleiades.webp', base: '#2f4a4a' },
    pts: [[30, 40], [45, 28], [60, 34], [56, 52], [40, 56], [72, 56], [82, 72]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6]], big: 3 },
  sirius: { name: '天狼星', glyph: '狼', group: 's', color: '#2f8a8a', base: 0.50, step: 0.25, text: v => `出戰寵物的加成 +${pct(v)}（沒帶寵物就沒有效果）`, short: v => '+' + pct(v),
    trial: { goal: 'kills', n: 90, time: 90, text: '90 秒內擊倒 90 隻', ground: 'ground_star_sirius.webp', base: '#3a4a4a' },
    pts: [[40, 14], [55, 40], [45, 66], [72, 76], [24, 86]], lines: [[0, 1], [1, 2], [2, 3], [2, 4]], big: 0 },
  crux: { name: '南十字', glyph: '十', group: 's', color: '#a84a4a', base: 0.30, step: 0.10, text: v => `每局可以復活一次，回復 ${pct(v)} 生命`, short: v => pct(v),
    trial: { goal: 'hits', n: 0, time: 60, text: '一下都不能被打到，撐滿 60 秒', ground: 'ground_star_crux.webp', base: '#3a3234' },
    pts: [[50, 5], [50, 95], [14, 46], [88, 38], [66, 64]], lines: [[0, 1], [2, 3]], big: 1 },
  polaris: { name: '北極星', glyph: '極', group: 's', color: '#8a8a3a', val: t => 1 + t, text: v => `開場多選 1 張卡；每升一階再多選 1 張（這一局共多 ${v} 張）`, short: v => '+' + v + ' 張',
    trial: { goal: 'spots', n: 5, far: true, text: '找到並點亮散在四周的 5 盞星燈，限時 3 分鐘', ground: 'ground_star_polaris.webp', base: '#34485a' },
    pts: [[90, 10], [70, 22], [52, 32], [38, 46], [20, 46], [15, 70], [36, 72]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], big: 0 },
};
const STAR_IDS = Object.keys(STARS);
const STAR_ART_IDS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces', 'orion', 'dipper', 'andromeda', 'milkyway', 'pleiades', 'sirius', 'crux', 'polaris'];   // 已經有徽記圖的
function starValue(id, tier) { const d = STARS[id]; return d.val ? d.val(tier) : Math.round((d.base + d.step * tier) * 1000) / 1000; }
function starOpen() { return SAVE.baseLv >= STAR_LEVEL; }

// ---------- 局內效果 ----------
// game.js 在這些地方來問星座：開局 starStart、升階 starUp、算數值 starStats、每一下命中 starHit／starHitMult／starAfterHit、
// 受傷 starBlock／starHurtMult／starRevive、吸血補過頭 starOverheal、命中隻數 starCap、卡片品階 starTierLuck、經驗 starExpMult、撿經驗 starGem、每一格時間 starTick。
function starVal() { return starValue(G.sign.id, G.sign.tier); }
function starIs(id) { return !!G.sign && G.sign.id === id; }
function starPet(mult) {   // 天狼星：把出戰寵物的加成再加上去一部分（直接加在這一局的裝備加成裡）
  const p = G.pet && PETS[G.pet], o = p && SAVE.pets[G.pet]; if (!o) return;
  G.gear.stats[p.stat] = (G.gear.stats[p.stat] || 0) + petValue(G.pet) * mult;
}
function starStart() {
  if (!G.sign) return;
  G.starN = 0; G.starGems = 0; G.starUsed = false;
  if (starIs('polaris')) G.pending += 1;
  if (starIs('virgo')) G.rerolls += 2;
  if (starIs('sirius')) starPet(starVal());
}
function starUp() {
  G.sign.tier = Math.min(STAR_MAX, G.sign.tier + 1);
  if (starIs('polaris')) G.pending += 1;
  if (starIs('virgo')) G.rerolls += 1;
  if (starIs('sirius')) starPet(STARS.sirius.step);
  banner(`${STARS[G.sign.id].name}升到第 ${G.sign.tier + 1} 階`);
}
function starStats(st) {
  if (!G.sign) return;
  const id = G.sign.id, v = starVal();
  if (id === 'taurus') st.maxHp *= 1 + v;
  else if (id === 'aquarius') st.atkSpeed += 0.06;
  else if (id === 'pisces') st.lifesteal += 0.02;
  else if (id === 'milkyway') st.pickup *= 1 + v;
  else if (id === 'andromeda') st.area *= 1.10;
}
// 依目標狀態給的增傷（加在 talentHitMult 裡，和天賦的增傷加在一起）。
function starHit(e) {
  if (!G.sign) return 0;
  const id = G.sign.id, P = G.P;
  if (id === 'aries') return e.hp >= e.maxHp ? starVal() : 0;
  if (id === 'leo') return e.elite || e.rank ? starVal() : 0;
  if (id === 'libra') return P.hp >= G.st.maxHp * 0.5 ? starVal() : 0;
  if (id === 'sagittarius') return starVal() * Math.min(1, Math.hypot(e.x - P.x, e.y - P.y) / 300);
  if (id === 'capricorn') return starVal() * Math.min(10, G.t / 60);
  return 0;
}
// 整下傷害再乘的倍率：北斗七星每第 7 次命中。
function starHitMult(e) {
  if (!starIs('dipper')) return 1;
  G.starN = (G.starN || 0) + 1;
  if (G.starN % 7) return 1;
  addRing(e.x, e.y - e.h * 0.4, 6, 46, 0.3, '#ffd23a', 5);
  return 1 + starVal();
}
// 命中之後：雙子座追加一下、天蠍座上毒。（這裡只扣血不判定死亡，回到 hitEnemy 再一起判定。）
function starAfterHit(e, d) {
  if (!G.sign) return;
  const id = G.sign.id;
  if (id === 'gemini' && Math.random() < starVal()) {
    const x = d.v * 0.5; e.hp -= x; G.dmgTotal += x; G.skills.basic.dealt += x;
    G.nums.push({ x: e.x + rand(-10, 10), y: e.y - e.h * 0.95, v: Math.round(x), t: 0 });
  } else if (id === 'scorpio') { e.starPsn = (e.starPsn || 0) + d.v * starVal(); e.starPsnN = 6; }
}
function starHurtMult() {
  if (!G.sign) return 1;
  if (starIs('taurus')) return G.P.moving ? 1 : 0.85;
  if (starIs('libra')) return G.P.hp < G.st.maxHp * 0.5 ? 0.8 : 1;
  return 1;
}
// 南十字：這一局第一次倒下時站起來。
function starRevive() {
  if (!starIs('crux') || G.starUsed) return false;
  const P = G.P;
  G.starUsed = true; P.hp = G.st.maxHp * starVal(); P.invuln = 2; slotsDirty = true; banner('南十字的星光把你拉了回來'); SFX.play('holy'); shake(6);
  addRing(P.x, P.y, 20, 220, 0.6, '#ffe9a0', 10); addParts(P.x, P.y - 20, 24, '#fff3c4', 260, 0.8, 5);
  return true;
}
function starOverheal(over) {
  if (!starIs('pisces')) return;
  const P = G.P, cap = G.st.maxHp * starVal();
  if (P.extraShield < cap) P.extraShield = Math.min(cap, P.extraShield + over);
}
function starCap(id) {
  if (!G.sign) return 0;
  if (G.sign.id === 'orion') return hitSingle(id) ? starVal() : 0;
  if (G.sign.id === 'andromeda') return hitSingle(id) ? 0 : starVal();
  return 0;
}
function starTierLuck() { return starIs('virgo') && Math.random() < starVal(); }
function starExpMult() { return starIs('aquarius') ? 1 + starVal() : 1; }
// 撿到一顆經驗：銀河每 60 顆放一道星河；試煉也在這裡數。
function starGem() {
  if (G.trial && G.tr) G.tr.gems++;
  if (!starIs('milkyway')) return;
  G.starGems = (G.starGems || 0) + 1;
  if (G.starGems < 60) return;
  G.starGems = 0;
  const P = G.P, R = 290;
  addRing(P.x, P.y, 30, R, 0.5, '#cfd8ff', 9); addParts(P.x, P.y - 10, 22, '#e6ecff', 320, 0.6, 4); SFX.play('holy');
  for (const e of [...G.enemies]) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) < R) hitEnemy(e, 16 + 6 * G.sign.tier, 'basic');
}
const PLEI_R = 76, PLEI_N = 7;
function starTick(dt) {
  if (!G.sign) return;
  const P = G.P, id = G.sign.id;
  if (id === 'cancer' && !P.shell) {
    G.starT = (G.starT || 0) + dt;
    if (G.starT >= starVal()) { P.shell = true; G.starT = 0; slotsDirty = true; addRing(P.x, P.y, 60, 22, 0.4, '#bfe6ff', 5, true); G.nums.push({ x: P.x, y: P.y - 76, text: '星殼', t: 0, own: true }); }
  } else if (id === 'scorpio') {   // 中毒：每 0.5 秒結算一次，3 秒扣完
    G.starT = (G.starT || 0) + dt;
    if (G.starT >= 0.5) {
      G.starT -= 0.5;
      for (const e of [...G.enemies]) {
        if (e.dead || !e.starPsn || !e.starPsnN) continue;
        const x = e.starPsn / e.starPsnN; e.starPsn -= x; e.starPsnN--; e.hp -= x; G.dmgTotal += x; G.skills.basic.dealt += x;
        if (e.hp <= 0) killEnemy(e, true);
      }
    }
  } else if (id === 'pleiades') {   // 七顆小星：每 0.3 秒打一次碰到的敵人
    G.starA = (G.starA || 0) + dt * 2.4; G.starT = (G.starT || 0) + dt;
    if (G.starT >= 0.3) {
      G.starT = 0;
      const step = Math.PI * 2 / PLEI_N, v = starVal();
      for (const e of [...G.enemies]) {
        if (e.dead) continue;
        const dx = e.x - P.x, dy = e.y - (P.y - 14), dist = Math.hypot(dx, dy);
        if (Math.abs(dist - PLEI_R) > 22 + (e.r || 12)) continue;
        let a = (Math.atan2(dy, dx) - G.starA) % step; if (a < 0) a += step;
        if (Math.min(a, step - a) * dist < 24 + (e.r || 12)) hitEnemy(e, v, 'basic');
      }
    }
  }
}
// 畫在主角身邊的星座效果：昴宿星團的七顆小星、巨蟹座的星殼。
function starDrawFx(P) {
  if (!G || !G.sign || P.dead) return;
  if (G.sign.id === 'pleiades') {
    const t = performance.now() / 1000;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < PLEI_N; k++) {
      const a = (G.starA || 0) + k * Math.PI * 2 / PLEI_N, x = P.x + Math.cos(a) * PLEI_R, y = P.y - 14 + Math.sin(a) * PLEI_R, r = k === 0 ? 5.2 : 3.6, L = r * (2 + 0.4 * Math.sin(t * 5 + k));
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, 'rgba(170,215,255,.75)'); g.addColorStop(1, 'rgba(170,215,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2fbff'; ctx.beginPath(); ctx.moveTo(x, y - L); ctx.quadraticCurveTo(x, y, x + L, y); ctx.quadraticCurveTo(x, y, x, y + L); ctx.quadraticCurveTo(x, y, x - L, y); ctx.quadraticCurveTo(x, y, x, y - L); ctx.fill();
    }
    ctx.restore();
  } else if (G.sign.id === 'cancer' && P.shell) {
    ctx.save(); ctx.strokeStyle = 'rgba(191,230,255,.85)'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.lineDashOffset = -performance.now() / 60;
    ctx.beginPath(); ctx.ellipse(P.x, P.y - 22, 30, 38, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
}
// 受傷之前先問星座：回傳 true 表示這一下被擋掉了。
function starBlock() {
  const P = G.P;
  if (!P.shell) return false;
  P.shell = false; G.starT = 0; P.invuln = Math.max(P.invuln, 0.6); slotsDirty = true; SFX.play('holy');
  addRing(P.x, P.y, 18, 90, 0.4, '#bfe6ff', 7); addParts(P.x, P.y - 20, 12, '#dff3ff', 220, 0.5, 4);
  G.nums.push({ x: P.x, y: P.y - 60, text: '星殼擋下', t: 0, own: true });
  return true;
}
// 寶箱：綁了星座、還沒升滿，就有機會把其中一個選項換成「星座升階」。
function starChestPick(picks) {
  if (G.sign && G.sign.tier < STAR_MAX && Math.random() < STAR_CHEST) picks[Math.floor(Math.random() * picks.length)] = { type: 'star', id: G.sign.id };
  return picks;
}
function starCardView(c) {
  const d = STARS[c.id], t = G.sign.tier;
  return { glyph: d.glyph, glyphColor: d.color, name: d.name, isNew: false, sub: `星座・第 ${t + 1} 階 → 第 ${t + 2} 階`, band: '星座', color: '#c98a1e',
    desc: `<b>${d.text(starValue(c.id, t + 1))}</b><br>原本 ${d.text(starValue(c.id, t))}`, more: '只在這一局有效' };
}
function starSlotTip() {
  if (G.trial) return `<h4>${STARS[G.trial].name}的試煉</h4>${STARS[G.trial].trial.text}`;
  if (!G.sign) return '<h4>星座</h4>還沒有綁定星座。到廣場找觀星人，通過試煉就能把一個星座帶在身上（基礎等級 5 開放）';
  const d = STARS[G.sign.id];
  return `<h4>${d.name}</h4><small>星座・第 ${G.sign.tier + 1} 階（最高第 ${STAR_MAX + 1} 階）</small><br>${d.text(starVal())}<br><small>開寶箱有機會升階，只在這一局有效</small>`;
}

// ---------- 頭頂的星圖 ----------
// 畫在 (cx, cy) 為中心、寬 w 的範圍裡：先畫墨色的連線底、再畫米白的細線，星星是琥珀色的小圓加墨邊，會輪流閃。
function drawStarSign(id, cx, cy, w, t, alpha, on, sky) { drawStarOn(on || ctx, id, cx, cy, w, t, alpha, sky); }
function drawStarOn(ctx, id, cx, cy, w, t, alpha, sky) {
  const d = STARS[id]; if (!d) return;
  const h = w * 0.74, X = p => cx + (p[0] - 50) / 100 * w, Y = p => cy + (p[1] - 50) / 100 * h;
  ctx.save();
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const k = Math.max(0.62, w / 62);   // 線條與星星的粗細跟著大小走（太小時留個下限，免得看不見）
  if (sky) {   // 頭頂用：後面墊一小片夜空，亮色的地面上也看得清楚
    const g = ctx.createRadialGradient(cx, cy, w * 0.12, cx, cy, w * 0.72);
    g.addColorStop(0, 'rgba(34,32,84,.62)'); g.addColorStop(0.7, 'rgba(34,32,84,.28)'); g.addColorStop(1, 'rgba(34,32,84,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.72, h * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    // 發光：一圈會呼吸的金色光暈，加上幾顆往上飄的光點
    const pu = 0.5 + 0.5 * Math.sin(t * 2.2), a = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * (0.62 + 0.1 * pu));
    a.addColorStop(0, `rgba(255,222,110,${0.34 + 0.2 * pu})`); a.addColorStop(0.55, `rgba(255,200,70,${0.12 + 0.1 * pu})`); a.addColorStop(1, 'rgba(255,200,70,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = a; ctx.beginPath(); ctx.arc(cx, cy, w * 0.74, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.45 + i / 4) % 1, sx = cx + Math.sin(i * 2.3 + t * 0.9) * w * 0.46, sy = cy + h * 0.5 - ph * h * 1.15, sa = Math.sin(ph * Math.PI);
      ctx.fillStyle = `rgba(255,240,180,${0.85 * sa})`; ctx.beginPath(); ctx.arc(sx, sy, 1.1 + 0.9 * sa, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (d.ring) {   // 星系：一圈斜斜的光暈
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.42);
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(0, 0, w * (0.5 - k * 0.13), h * (0.26 - k * 0.07), 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(214,196,255,${0.3 + k * 0.16})`; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }
  const path = () => { ctx.beginPath(); for (const [a, b] of d.lines) { ctx.moveTo(X(d.pts[a]), Y(d.pts[a])); ctx.lineTo(X(d.pts[b]), Y(d.pts[b])); } };
  path(); ctx.strokeStyle = 'rgba(33,26,23,.6)'; ctx.lineWidth = 3.8 * k; ctx.stroke();
  if (sky) { ctx.shadowColor = '#ffcf3a'; ctx.shadowBlur = 9 + 5 * Math.sin(t * 2.2); }   // 連線自己也發光
  path(); ctx.strokeStyle = 'rgba(255,246,214,.95)'; ctx.lineWidth = 1.6 * k; ctx.stroke();
  if (sky) { path(); ctx.stroke(); ctx.shadowBlur = 0; }
  d.pts.forEach((p, i) => {
    const big = i === d.big, tw = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.7), r = (big ? 4.4 : 2.7) * k * (0.86 + 0.2 * tw), x = X(p), y = Y(p);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.4);
    g.addColorStop(0, `rgba(255,214,74,${0.5 + 0.3 * tw})`); g.addColorStop(1, 'rgba(255,214,74,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, Math.PI * 2); ctx.fill();
    if (big) {   // 最亮的那顆：四角星芒
      const L = r * (2.3 + 0.5 * tw);
      ctx.beginPath(); ctx.moveTo(x, y - L); ctx.quadraticCurveTo(x, y, x + L, y); ctx.quadraticCurveTo(x, y, x, y + L); ctx.quadraticCurveTo(x, y, x - L, y); ctx.quadraticCurveTo(x, y, x, y - L); ctx.closePath();
      ctx.fillStyle = '#fff3c4'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 1.6 * k; ctx.stroke(); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = big ? '#fffdf4' : '#ffd23a'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 1.4 * k; ctx.fill(); ctx.stroke();
  });
  ctx.restore();
}
// 星座徽記的圖（Codex 畫的，assets/star_<id>.webp）。還沒有圖的就用上面程式畫的星圖頂著。
const STAR_ART = new Set(STAR_ART_IDS);
function starFile(id) { return 'star_' + id + '.webp'; }
// 主角頭頂：城鎮裡看存檔綁的那個，局內看這一局帶的那個。小小一枚徽記，輕輕上下飄，外面一圈會呼吸的金光和幾顆往上飄的光點。
function drawStarOver(P) {
  const id = scene === 'town' ? SAVE.star : G && G.sign ? G.sign.id : '';
  if (scene === 'run') starDrawFx(P);
  if (!id || !STARS[id] || P.dead) return;
  const t = performance.now() / 1000, im = STAR_ART.has(id) ? img(starFile(id)) : null;
  if (!im || !ready(im)) return drawStarSign(id, P.x, P.y - 76 + Math.sin(t * 1.6) * 2, 50, t, 0.97, null, true);
  const S = 40, cx = P.x, cy = P.y - 71 + Math.sin(t * 1.6) * 2, pu = 0.5 + 0.5 * Math.sin(t * 2.2);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const a = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * (0.78 + 0.1 * pu));
  a.addColorStop(0, `rgba(255,222,110,${0.42 + 0.22 * pu})`); a.addColorStop(0.5, `rgba(255,200,70,${0.16 + 0.12 * pu})`); a.addColorStop(1, 'rgba(255,200,70,0)');
  ctx.fillStyle = a; ctx.beginPath(); ctx.arc(cx, cy, S * 0.9, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowColor = '#ffd23a'; ctx.shadowBlur = 8 + 6 * pu;   // 徽記本身的外緣也發光
  const k = S / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h);
  ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.45 + i / 4) % 1, sx = cx + Math.sin(i * 2.3 + t * 0.9) * S * 0.6, sy = cy + S * 0.5 - ph * S * 1.2, sa = Math.sin(ph * Math.PI);
    ctx.fillStyle = `rgba(255,240,180,${0.9 * sa})`; ctx.beginPath(); ctx.arc(sx, sy, 1 + 0.9 * sa, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// 給網頁介面用（帳本的大圖、小格子、第 5 格、試煉結果）：有圖就用圖，沒有就把星圖畫成一張圖。dim：還沒開放或沒通過的，壓暗。
const starImgCache = {};
function starImg(id, size, dim) {
  if (STAR_ART.has(id)) return ASSET + starFile(id) + (dim ? '#dim' : '');
  const key = id + '|' + size + '|' + (dim ? 1 : 0);
  if (starImgCache[key]) return starImgCache[key];
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = size * 2;
  x.scale(2, 2);
  drawStarSign(id, size / 2, size / 2, size * 0.8, 1.2, dim ? 0.45 : 1, x);
  return (starImgCache[key] = c.toDataURL());
}

// ---------- 試煉副本 ----------
// trial 的欄位：goal 過關條件的種類、text 說明、ground 地面圖、base 地面底色；
//   time 限時（預設 3 分鐘）、cards 開場的等級（預設 10，也就是先選 9 張卡）、hp／dmg 敵人的生命與傷害倍率、eliteEvery 每幾秒出一隻精英。
// goal：kills 擊倒 n 隻｜boss 打倒 kinds 裡的每一隻（at 是各自的出場時間）｜hits 被打到不超過 n 次並撐到時間到｜stay 留在半徑 r 的星圈裡｜
//       hpband 時間到時生命在 lo～hi 之間｜elites 擊倒 n 隻精英｜streak 連續擊倒 n 隻不被打到｜survive 撐到時間到（drain 每秒流失的生命比例）｜
//       level 升到 n 級｜spots 踩亮星位（ordered 要照順序；far 是散在遠處、隨機擺）｜multikill 一秒內擊倒 k 隻、達成 n 次｜gems 撿 n 顆經驗｜move 站著不動累計不超過 still 秒。
function TR() { return STARS[G.trial].trial; }
function trialTime() { return TR().time || TRIAL_TIME; }
const trialStages = {};
function trialStage(id) {
  if (trialStages[id]) return trialStages[id];
  const d = STARS[id], tr = d.trial, g = ready(img(tr.ground)) ? tr.ground : STAGE_DATA[0].ground;
  const sd = Object.assign({}, STAGE_DATA[0], { name: `${d.name}的試煉`, bossTime: tr.time || TRIAL_TIME, schedule: tr.goal === 'boss' ? tr.kinds.map((kind, i) => ({ time: tr.at[i], kind })) : [],
    hp: tr.hp || 1, dmg: tr.dmg || 1, ground: g, groundBase: tr.base, shade: 'rgba(14,12,44,.20)', tint: 'rgba(40,36,110,.12)', mapPrefix: '' });
  if (g === tr.ground) trialStages[id] = sd;   // 圖還沒載好時先用第 1 關的地面，不記下來，下次再看
  return sd;
}
// 進副本時準備好這一場要數的東西。
function trialStart() {
  const tr = TR(), s = G.tr = { bosses: 0, elites: 0, streak: 0, lastHits: 0, multi: 0, mk: [], gems: 0, still: 0, out: 0, spots: null };
  if (tr.eliteEvery) G.eliteNext = 8;
  if (tr.goal === 'spots') {
    if (tr.far) { const a0 = Math.random() * 6.28; s.spots = []; for (let k = 0; k < tr.n; k++) { const a = a0 + k * 6.28 / tr.n + rand(-0.3, 0.3), R = rand(430, 760); s.spots.push({ x: Math.cos(a) * R, y: Math.sin(a) * R, lit: false }); } }
    else s.spots = tr.pts.map(p => ({ x: p[0], y: p[1], lit: false }));
  }
}
function trialEnd(ok) {
  if (G.won || G.P.dead) return;
  if (ok) { G.won = true; G.endT = 0; SFX.play('win'); }
  else { G.P.dead = true; G.P.deadT = 0; G.endT = 0; SFX.play('die'); }
}
function trialSpotNext() { const s = G.tr.spots; return TR().ordered ? s.findIndex(p => !p.lit) : -1; }
// 每一格時間檢查試煉條件；回傳 true 表示已經分出結果。
function trialTick(dt) {
  const tr = TR(), s = G.tr, P = G.P, over = G.t >= trialTime(), g = tr.goal;
  if (G.trialHits !== s.lastHits) { s.lastHits = G.trialHits; s.streak = 0; }
  const need = (ok) => { if (ok) trialEnd(true); else if (over) trialEnd(false); };   // 限時內要達成
  const hold = (bad) => { if (bad) trialEnd(false); else if (over) trialEnd(true); };  // 撐到時間到、中途不能犯規
  if (g === 'kills') need(G.kills >= tr.n);
  else if (g === 'boss') need(s.bosses >= tr.kinds.length);
  else if (g === 'hits') hold(G.trialHits > tr.n);
  else if (g === 'stay') { s.out = Math.hypot(P.x, P.y) > tr.r ? s.out + dt : 0; hold(s.out > 1.5); }
  else if (g === 'hpband') { if (over) { const k = P.hp / G.st.maxHp; trialEnd(k >= tr.lo && k <= tr.hi); } }
  else if (g === 'elites') need(s.elites >= tr.n);
  else if (g === 'streak') need(s.streak >= tr.n);
  else if (g === 'survive') { if (tr.drain) { P.hp -= G.st.maxHp * tr.drain * dt; if (P.hp <= 0) { P.hp = 0; trialEnd(false); } } hold(false); }
  else if (g === 'level') need(P.level >= tr.n);
  else if (g === 'multikill') need(s.multi >= tr.n);
  else if (g === 'gems') need(s.gems >= tr.n);
  else if (g === 'move') { if (!P.moving) s.still += dt; hold(s.still > tr.still); }
  else if (g === 'spots') {
    const nx = trialSpotNext();
    s.spots.forEach((p, i) => {
      if (p.lit || (tr.ordered && i !== nx) || Math.hypot(p.x - P.x, p.y - P.y) > 44) return;
      p.lit = true; SFX.play('holy'); addRing(p.x, p.y, 10, 90, 0.45, '#ffd23a', 7); addParts(p.x, p.y - 6, 14, '#fff3c4', 240, 0.6, 4);
    });
    need(s.spots.every(p => p.lit));
  }
  return G.won || G.P.dead;
}
// 玩家擊倒一隻敵人。
function trialKill(e) {
  const tr = TR(), s = G.tr; if (!s) return;
  if (e.rank) s.bosses++;
  if (e.elite) s.elites++;
  s.streak++;
  if (tr.goal === 'multikill') { s.mk.push(G.t); while (s.mk.length && G.t - s.mk[0] > 1) s.mk.shift(); if (s.mk.length >= tr.k) { s.multi++; s.mk.length = 0; G.nums.push({ x: G.P.x, y: G.P.y - 80, text: `連殺 ${s.multi} / ${tr.n}`, t: 0, own: true }); } }
  if (tr.killHeal) G.P.hp = Math.min(G.st.maxHp, G.P.hp + G.st.maxHp * tr.killHeal);
}
function trialHud() {
  const tr = TR(), s = G.tr || {}, left = '　剩 ' + fmtTime(Math.max(0, trialTime() - G.t)), g = tr.goal;
  const head = g === 'kills' ? `擊倒 ${Math.min(G.kills, tr.n)} / ${tr.n}` : g === 'boss' ? `星影 ${s.bosses} / ${tr.kinds.length}` : g === 'hits' ? `被打到 ${G.trialHits} / ${tr.n}`
    : g === 'stay' ? (s.out > 0 ? '快回星圈裡！' : '守在星圈裡') : g === 'hpband' ? `生命 ${Math.round(G.P.hp / G.st.maxHp * 100)}%（要 ${tr.lo * 100}～${tr.hi * 100}%）` : g === 'elites' ? `精英 ${s.elites} / ${tr.n}`
    : g === 'streak' ? `連續 ${Math.min(s.streak, tr.n)} / ${tr.n}` : g === 'survive' ? '撐下去' : g === 'level' ? `等級 ${G.P.level} / ${tr.n}` : g === 'multikill' ? `連殺 ${s.multi} / ${tr.n}`
    : g === 'gems' ? `經驗 ${Math.min(s.gems, tr.n)} / ${tr.n}` : g === 'move' ? `停留 ${s.still.toFixed(1)} / ${tr.still} 秒` : `星位 ${s.spots.filter(p => p.lit).length} / ${s.spots.length}`;
  return head + left;
}
// 畫在地面上的試煉記號：星圈、星位，還有指向下一個星位的小箭頭。
function trialDraw() {
  const tr = TR(), s = G.tr, P = G.P, t = performance.now() / 1000; if (!s) return;
  ctx.save(); ctx.lineCap = 'round';
  if (tr.goal === 'stay') {
    ctx.fillStyle = 'rgba(255,214,74,.07)'; ctx.beginPath(); ctx.arc(0, 0, tr.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = s.out > 0 ? 'rgba(255,120,100,.95)' : 'rgba(255,230,150,.85)'; ctx.lineWidth = 5; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 22; ctx.stroke();
  }
  if (s.spots) {
    const nx = trialSpotNext();
    let near = null, nd = 1e9;
    s.spots.forEach((p, i) => {
      const hot = !p.lit && (!tr.ordered || i === nx), pu = 0.5 + 0.5 * Math.sin(t * 4);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 62); g.addColorStop(0, p.lit ? 'rgba(255,220,100,.75)' : hot ? `rgba(255,220,100,${0.25 + 0.2 * pu})` : 'rgba(200,205,255,.14)'); g.addColorStop(1, 'rgba(255,220,100,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 62, 0, Math.PI * 2); ctx.fill();
      ctx.setLineDash(p.lit ? [] : [9, 8]); ctx.lineWidth = 4; ctx.strokeStyle = p.lit ? '#ffd23a' : hot ? '#fff3c4' : 'rgba(230,232,255,.5)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 40 + (hot ? 3 * pu : 0), 0, Math.PI * 2); ctx.stroke();
      const L = p.lit ? 20 : 12; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y - L); ctx.quadraticCurveTo(p.x, p.y, p.x + L, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + L); ctx.quadraticCurveTo(p.x, p.y, p.x - L, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - L); ctx.closePath();
      ctx.fillStyle = p.lit ? '#ffd23a' : hot ? '#fff3c4' : 'rgba(230,232,255,.55)'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2; ctx.fill(); ctx.stroke();
      if (tr.ordered && !p.lit) { ctx.font = '900 18px "Microsoft JhengHei",sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeText(i + 1, p.x, p.y - 48); ctx.fillStyle = '#fff8e3'; ctx.fillText(i + 1, p.x, p.y - 48); }
      const dd = Math.hypot(p.x - P.x, p.y - P.y); if (hot && dd < nd) { nd = dd; near = p; }
    });
    if (near && nd > 260) {   // 下一個星位在畫面外：身邊畫一個指過去的箭頭
      const a = Math.atan2(near.y - P.y, near.x - P.x), x = P.x + Math.cos(a) * 86, y = P.y - 14 + Math.sin(a) * 86;
      ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.closePath();
      ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}
// 試煉的結果：不結算經驗、金幣與戰利品；通過就把星座綁在這個角色身上。
function trialResult() {
  const id = G.trial, d = STARS[id], ok = G.won;
  $('choose').classList.add('hidden');
  if (ok) { SAVE.star = id; writeSave(); }
  $('panel').classList.remove('wide');
  $('panel').innerHTML = `<div class="tr-end ${ok ? 'ok' : 'fail'}"><h1>${ok ? '試煉通過！' : G.quit ? '離開了試煉' : '試煉失敗…'}</h1>
    <div class="tr-sky"><img src="${starImg(id, 150, !ok)}" alt="">${ok ? '<b class="tr-stamp">綁定</b>' : ''}</div>
    <h2>${d.name}</h2>
    <p>${ok ? `${d.name}認得你了。從現在起它會跟著這個角色：<br><b>${d.text(starValue(id, 0))}</b><br><small>進地圖後開寶箱有機會升階，最高第 ${STAR_MAX + 1} 階。</small>` : `條件：${d.trial.text}。<br><small>失敗沒有任何損失，可以馬上再試一次。</small>`}</p>
    <div class="row"><button class="btn sel" data-act="${ok ? 'town' : 'retry'}">${ok ? '回城鎮（空白鍵）' : '再試一次（R）'}</button>${ok ? '' : '<button class="btn alt" data-act="town">回城鎮</button>'}</div></div>`;
  $('modal').classList.remove('hidden');
  fitPanel(false);
}
