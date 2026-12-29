'use strict';
// RPG Survivors 網頁版：第 1 關「背脊草原」、劍士。
// 數值與規則出自 RPG Survivors 專案的 docs/GDD.md、skills.md、stages.md。

// ---------- 資料 ----------
const ASSET = 'img/';   // 網頁載入用的 WebP（tools/make_webp.py 從 assets/ 的 PNG 轉出來）
const CELL = 256, BODY = 154, BASE_PAD = 8;
const MAP = 3200, EDGE = 24;
const BOSS_TIME = 600, MINI_TIMES = [180, 360];
// 各關的設定（設計文件 stages.md）。hp、dmg 是這一關所有敵人的生命與傷害倍率；swarm 是開場就有的群聚型，
// kinds 是「打到這一關進度的幾成之後加入哪些敵人」，limited 是場上數量有上限的種類（重裝型、射擊型）。
// ground 是地面材質、shade 是壓暗地面的色調、mapPrefix 是擺設與貼花圖檔的開頭（沒寫就用第 1 關的 map_…）。
// 擺設的種類、分布與碰撞範圍各關共用，只換圖：第 2 關每一種都畫了外型相近的對應物（骨刺→豎立的鱗片、苔石→嵌晶岩…）。
const STAGE_DATA = [
  { name: '背脊草原', hp: 1, dmg: 1, tier: 1, bossTime: 600, swarm: 'mossball', kinds: [[0.10, 'flea'], [0.25, 'molter', 'bloater'], [0.45, 'tick'], [0.65, 'sporecap']], limited: ['tick', 'sporecap'],
    schedule: [{ time: 180, kind: 'tick_king' }, { time: 360, kind: 'spore_tree' }, { time: 600, kind: 'horn_king' }] },
  { name: '鱗片峽谷', hp: 2.3, dmg: 2.4, tier: 2, bossTime: 600, swarm: 'scale_ant', kinds: [[0.10, 'gale_lizard'], [0.25, 'burrow_worm', 'shard_bomber'], [0.45, 'crystal_crab'], [0.65, 'quill_worm']], limited: ['crystal_crab', 'quill_worm'],
    schedule: [{ time: 180, kind: 'rift_lizard' }, { time: 360, kind: 'crystal_queen' }, { time: 600, kind: 'flayer' }],
    ground: 'ground_scale.webp', groundBase: '#3f4c66', shade: 'rgba(12,16,34,.32)', mapPrefix: 'map2_' },   // 地面與擺設用自己的一套圖（檔名 map2_…）
  // 第 3 關：肺之風洞。小頭目 4:00、8:00，首領 12:00。wind 是這一關的機制：每隔一段時間颳一陣強風，把玩家和一般敵人往同一個方向推。
  { name: '肺之風洞', hp: 4.2, dmg: 4.1, tier: 3, bossTime: 720, swarm: 'air_sac', kinds: [[0.10, 'swift_bat'], [0.25, 'echo_moth', 'burst_sac'], [0.45, 'slime_blob'], [0.65, 'mist_worm']], limited: ['slime_blob', 'mist_worm', 'echo_moth'],
    schedule: [{ time: 240, kind: 'choke_mist' }, { time: 480, kind: 'wind_singer' }, { time: 720, kind: 'wheeze_queen' }],
    ground: 'ground_lung.webp', groundBase: '#6b5560', shade: 'rgba(24,14,26,.30)', mapPrefix: 'map3_', wind: { every: 26, warn: 1.6, time: 4, force: 95 } },
  // 第 4 關：血脈運河。小頭目 4:00、8:00，首領 12:00。
  // 2026-12-04 平衡：敵人生命倍率 6.3→5.0（先試 5.4：勝率 60%）。全系統套用、敵人 ×1.5 的測試裡這一站勝率 47%（第 3 站 78%、第 5 站 69%）：小怪太硬、等級升不上去，到首領戰時火力不夠。試過只降首領、小頭目、輸血蟲回血都沒用。
  { name: '血脈運河', hp: 5.0, dmg: 5.3, tier: 4, bossTime: 720, swarm: 'red_cell', kinds: [[0.10, 'leech'], [0.25, 'transfuser', 'pustule'], [0.45, 'clot_giant'], [0.65, 'white_guard']], limited: ['clot_giant', 'white_guard', 'transfuser'],
    schedule: [{ time: 240, kind: 'clot_general' }, { time: 480, kind: 'guard_captain' }, { time: 720, kind: 'crimson_lord' }],
    ground: 'ground_vessel.webp', groundBase: '#5a2630', shade: 'rgba(20,6,10,.30)', mapPrefix: 'map4_' },
  // 第 5 關：骨骸聖堂。小頭目 5:00、10:00，首領 15:00。
  { name: '骨骸聖堂', hp: 9.8, dmg: 8.2, tier: 5, bossTime: 900, swarm: 'bone_mite', kinds: [[0.10, 'marrow_bat'], [0.25, 'husk_crab', 'calc_bomb'], [0.45, 'rib_guard'], [0.65, 'needle_priest']], limited: ['rib_guard', 'needle_priest'],
    schedule: [{ time: 300, kind: 'crab_empress' }, { time: 600, kind: 'marrow_sage' }, { time: 900, kind: 'spine_bishop' }],
    ground: 'ground_bone.webp', groundBase: '#5c5148', shade: 'rgba(16,12,10,.30)', mapPrefix: 'map5_' },
  // 第 6 關：心臟熔爐。小頭目 5:00、10:00，首領 15:00。每隔幾秒心臟搏動一次，搏動的瞬間所有敵人短暫加速。
  { name: '心臟熔爐', hp: 18.5, dmg: 13, tier: 6, bossTime: 900, swarm: 'blight_spore', kinds: [[0.10, 'heart_wisp'], [0.25, 'blight_tendril', 'throb_tumor'], [0.45, 'valve_guard'], [0.65, 'vein_caster']], limited: ['valve_guard', 'vein_caster', 'blight_tendril'],
    schedule: [{ time: 300, kind: 'left_heart' }, { time: 600, kind: 'right_heart' }, { time: 900, kind: 'blight_heart' }],
    ground: 'ground_heart.webp', groundBase: '#4a232a', shade: 'rgba(20,4,8,.30)', mapPrefix: 'map6_', beat: { every: 6, time: 0.8, mult: 1.5 } },
];
let nextStage = 0;   // 下一次開局要進哪一關（出發時由遠征手札設定）
function stageData() { return G && G.trial ? trialStage(G.trial) : STAGE_DATA[G ? G.stage || 0 : 0]; }   // 星座試煉有自己的一套（stars.js）

const ATTR_NAMES = { strength: '力量', constitution: '體質', agility: '敏捷', intelligence: '智力', luck: '幸運', spirit: '精神' };
const ATTR_HINTS = { strength: '物理傷害、防禦', constitution: '最大生命、生命回復', agility: '爆擊率、攻擊速度', intelligence: '魔法傷害、吟唱速度', luck: '掉落率、迴避率', spirit: '魔法防禦、少量魔法傷害' };
const TIERS = [
  { name: '普通', color: '#998c7a', p: 0.55, mult: 1 },
  { name: '優良', color: '#5cad42', p: 0.25, mult: 1.25 },
  { name: '精良', color: '#3d8ce6', p: 0.12, mult: 1.5 },
  { name: '稀有', color: '#9961db', p: 0.055, mult: 1.75 },
  { name: '史詩', color: '#f28524', p: 0.02, mult: 2 },
  { name: '傳說', color: '#e6b81a', p: 0.005, mult: 1.5 },
];
const NO_TIER = '#78999e';
// 寶箱道具的品階沒有上限：超過傳說之後顯示成「傳說 +1、+2…」，顏色沿用傳說。
function itemTier(t) { const T = TIERS[Math.min(t, TIERS.length - 1)]; return { color: T.color, name: t >= TIERS.length ? `${T.name} +${t - TIERS.length + 1}` : T.name }; }
// 普攻、技能卡、被動卡都沒有等級上限，可以一路升到這一關結束（2026-11-29 依需求拿掉被動卡 Lv 10 的上限）。
const LEVEL_DAMAGE = 0.02;     // 戰鬥等級每升一級的傷害成長
const BOSS_LIMIT = 150;        // 首領出場後的限時（秒）；超時後蝕病爆發，傷害越來越高
const PITY_TIME = 45;          // 回血保底：生命低於一半、而且這麼久沒掉過回復藥水時，下一次擊殺必掉

function enemyAnims(name, deathFrames) {
  return {
    move: { file: name + '_move.webp', frames: 4, fps: 8, loop: true },
    attack: { file: name + '_attack.webp', frames: 3, fps: 10, loop: false },
    hurt: { file: name + '_hurt.webp', frames: 2, fps: 10, loop: false },
    death: { file: name + '_death.webp', frames: deathFrames || 4, fps: 12, loop: false },
  };
}
function mobAnims(name) { const a = enemyAnims(name); delete a.hurt; return a; }
function bossAnims(name) {
  return {
    move: { file: name + '_move.webp', frames: 4, fps: 6, loop: true },
    attack: { file: name + '_attack.webp', frames: 3, fps: 4, loop: false },
    death: { file: name + '_death.webp', frames: 4, fps: 6, loop: false },
  };
}
const ANIMS = {
  swordsman: {
    idle: { file: 'swordsman_idle.webp', frames: 4, fps: 6, loop: true },
    move: { file: 'swordsman_move.webp', frames: 6, fps: 10, loop: true },
    attack: { file: 'swordsman_attack.webp', frames: 4, fps: 12, loop: false },
    hurt: { file: 'swordsman_hurt.webp', frames: 2, fps: 8, loop: false },
    death: { file: 'swordsman_death.webp', frames: 6, fps: 8, loop: false },
  },
  mossball: enemyAnims('mossball', 5), flea: enemyAnims('flea'), tick: enemyAnims('tick'),
  sporecap: enemyAnims('sporecap'), bloater: enemyAnims('bloater'), molter: enemyAnims('molter'),
  star_lion: bossAnims('star_lion'), star_twin: bossAnims('star_twin'), star_hunter: bossAnims('star_hunter'),
  tick_king: bossAnims('tick_king'), spore_tree: bossAnims('spore_tree'), horn_king: bossAnims('horn_king'),
  // 第 2 關（沒有受傷的動作圖，受傷時改用閃白）
  scale_ant: mobAnims('scale_ant'), gale_lizard: mobAnims('gale_lizard'), crystal_crab: mobAnims('crystal_crab'),
  quill_worm: mobAnims('quill_worm'), shard_bomber: mobAnims('shard_bomber'), burrow_worm: mobAnims('burrow_worm'),
  rift_lizard: bossAnims('rift_lizard'), crystal_queen: bossAnims('crystal_queen'), flayer: bossAnims('flayer'),
  // 第 3 關
  air_sac: mobAnims('air_sac'), swift_bat: mobAnims('swift_bat'), slime_blob: mobAnims('slime_blob'),
  mist_worm: mobAnims('mist_worm'), burst_sac: mobAnims('burst_sac'), echo_moth: mobAnims('echo_moth'),
  choke_mist: bossAnims('choke_mist'), wind_singer: bossAnims('wind_singer'), wheeze_queen: bossAnims('wheeze_queen'),
  // 第 4 關
  red_cell: mobAnims('red_cell'), leech: mobAnims('leech'), clot_giant: mobAnims('clot_giant'),
  white_guard: mobAnims('white_guard'), pustule: mobAnims('pustule'), transfuser: mobAnims('transfuser'),
  clot_general: bossAnims('clot_general'), guard_captain: bossAnims('guard_captain'), crimson_lord: bossAnims('crimson_lord'),
  // 第 5 關
  bone_mite: mobAnims('bone_mite'), marrow_bat: mobAnims('marrow_bat'), rib_guard: mobAnims('rib_guard'),
  needle_priest: mobAnims('needle_priest'), calc_bomb: mobAnims('calc_bomb'), husk_crab: mobAnims('husk_crab'),
  crab_empress: bossAnims('crab_empress'), marrow_sage: bossAnims('marrow_sage'), spine_bishop: bossAnims('spine_bishop'),
  // 第 6 關
  blight_spore: mobAnims('blight_spore'), heart_wisp: mobAnims('heart_wisp'), valve_guard: mobAnims('valve_guard'),
  vein_caster: mobAnims('vein_caster'), throb_tumor: mobAnims('throb_tumor'), blight_tendril: mobAnims('blight_tendril'),
  left_heart: bossAnims('left_heart'), right_heart: bossAnims('right_heart'), blight_heart: bossAnims('blight_heart'),
};
ANIMS.swordsaint = Object.fromEntries(Object.keys(ANIMS.swordsman).map(k => [k, Object.assign({}, ANIMS.swordsman[k], { file: ANIMS.swordsman[k].file.replace('swordsman', 'swordsaint') })]));
// ---------- 紙娃娃 ----------
// 角色的圖是「空手的身體」（<職業>b_<動作>.webp），武器和盾牌用裝備圖示依每一格手的位置疊上去；沒穿就不畫。
// 座標都是 256 像素格子裡的位置。每一格：w = [握柄 x, y, 武器指向的角度（度，0 朝右、90 朝下）, 畫在身體前面嗎]；s = [盾牌中心 x, y, 大小倍率, 畫在前面嗎]。
// 女生的身體圖是 <職業>fb_<動作>.webp（例如 swordsmanfb_idle.webp），代號是男生的後面加 f。
const HERO_KEYS = ['swordsman', 'swordmaster', 'swordsaint', 'ranger', 'marksman', 'bowsaint', 'mage', 'archmage', 'magesaint', 'assassin', 'shadowblade', 'nightwalker', 'bladesaint', 'bladeking', 'voidblade', 'chrono', 'chronomentor', 'timekeeper', 'berserker', 'destroyer', 'skyrender', 'necro', 'lich', 'hierophant', 'paladin', 'templar', 'dawnguard', 'monk', 'grandmaster', 'skyfist', 'knight', 'bulwark', 'ironwarden', 'warlock', 'calamity', 'hexmaster', 'rogue', 'phantomrogue', 'masterrogue', 'engineer', 'mastermech', 'artificer', 'spellblade', 'spellbladelord', 'dualfiend'];
for (const k of HERO_KEYS.concat(HERO_KEYS.map(x => x + 'f'))) ANIMS[k + '_b'] = Object.fromEntries(Object.keys(ANIMS.swordsman).map(a => [a, Object.assign({}, ANIMS.swordsman[a], { file: ANIMS.swordsman[a].file.replace('swordsman_', k + 'b_') })]));
const PD_POSE = {
  idle: [{ w: [101, 203, 116, 0], s: [154, 186, 1, 1] }, { w: [101, 205, 116, 0], s: [154, 188, 1, 1] }, { w: [100, 205, 115, 0], s: [153, 187, 1, 1] }, { w: [100, 203, 116, 0], s: [154, 184, 1, 1] }],
  move: [{ w: [104, 202, 126, 0], s: [158, 184, 1, 1] }, { w: [106, 204, 133, 0], s: [156, 196, 1, 1] }, { w: [100, 184, 125, 0], s: [156, 176, 1, 1] },
    { w: [120, 209, 36, 1], s: [154, 184, 1, 1] }, { w: [126, 206, 30, 1], s: [160, 196, 1, 1] }, { w: [128, 199, 32, 1], s: [158, 179, 1, 1] }],
  attack: [{ w: [80, 150, -73, 0], s: [160, 180, 1.05, 1] }, { w: [122, 188, 26, 1], s: [142, 176, 0.85, 0] }, { w: [143, 171, 6, 1], s: [92, 178, 0.7, 0] }, { w: [100, 200, 114, 0], s: [154, 180, 1, 1] }],
  hurt: [{ w: [95, 192, 115, 0], s: [172, 160, 0.95, 1] }, { w: [96, 197, 122, 0], s: [169, 174, 1, 1] }],
  death: [{ w: [103, 194, 121, 0], s: [165, 171, 1, 1] }, { w: [106, 211, 97, 0], s: [154, 201, 1, 1] }, { w: [99, 216, 90, 0], s: [148, 206, 1, 1] },
    { w: [100, 226, 35, 1], s: [144, 196, 1, 1] }, { w: [108, 226, 27, 1], s: [141, 203, 1, 1] }, { w: [110, 226, 27, 1], s: [142, 203, 1, 1] }],
};
// 各職階的圖畫得不太一樣：整體位移（x, y）與武器、盾牌的大小倍率。
const PD_TIER = { swordsman: { dx: 0, dy: 0, w: 1, s: 1 }, swordmaster: { dx: 0, dy: 0, w: 1.12, s: 1.05 }, swordsaint: { dx: 0, dy: 0, w: 1.2, s: 1.08 },
  ranger: { dx: 0, dy: 0, w: 1.25, s: 1 }, marksman: { dx: 0, dy: 0, w: 1.35, s: 1 }, bowsaint: { dx: 0, dy: 0, w: 1.45, s: 1 },
  mage: { dx: 0, dy: 0, w: 1.3, s: 1 }, archmage: { dx: 0, dy: 0, w: 1.4, s: 1 }, magesaint: { dx: 0, dy: 0, w: 1.5, s: 1 },
  assassin: { dx: 0, dy: 0, w: 1.0, s: 0.95 }, shadowblade: { dx: 0, dy: 0, w: 1.05, s: 0.95 }, nightwalker: { dx: 0, dy: 0, w: 1.1, s: 0.95 },
  bladesaint: { dx: 0, dy: 0, w: 1.0, s: 1 }, bladeking: { dx: 0, dy: 0, w: 1.05, s: 1 }, voidblade: { dx: 0, dy: 0, w: 1.1, s: 1 },
  chrono: { dx: 0, dy: 0, w: 1.0, s: 1 }, chronomentor: { dx: 0, dy: 0, w: 1.05, s: 1 }, timekeeper: { dx: 0, dy: 0, w: 1.1, s: 1 },
  berserker: { dx: 0, dy: 0, w: 1.0, s: 1 }, destroyer: { dx: 0, dy: 0, w: 1.05, s: 1 }, skyrender: { dx: 0, dy: 0, w: 1.1, s: 1 },
  necro: { dx: 0, dy: 0, w: 1.0, s: 1 }, lich: { dx: 0, dy: 0, w: 1.05, s: 1 }, hierophant: { dx: 0, dy: 0, w: 1.1, s: 1 },
  paladin: { dx: 0, dy: 0, w: 1.0, s: 1 }, templar: { dx: 0, dy: 0, w: 1.05, s: 1 }, dawnguard: { dx: 0, dy: 0, w: 1.1, s: 1 },
  monk: { dx: 0, dy: 0, w: 1.0, s: 1 }, grandmaster: { dx: 0, dy: 0, w: 1.05, s: 1 }, skyfist: { dx: 0, dy: 0, w: 1.1, s: 1 },
  knight: { dx: 0, dy: 0, w: 1.0, s: 1 }, bulwark: { dx: 0, dy: 0, w: 1.05, s: 1 }, ironwarden: { dx: 0, dy: 0, w: 1.1, s: 1 },
  warlock: { dx: 0, dy: 0, w: 1.0, s: 1 }, calamity: { dx: 0, dy: 0, w: 1.05, s: 1 }, hexmaster: { dx: 0, dy: 0, w: 1.1, s: 1 },
  rogue: { dx: 0, dy: 0, w: 1.0, s: 1 }, phantomrogue: { dx: 0, dy: 0, w: 1.05, s: 1 }, masterrogue: { dx: 0, dy: 0, w: 1.1, s: 1 },
  engineer: { dx: 0, dy: 0, w: 1.0, s: 1 }, mastermech: { dx: 0, dy: 0, w: 1.05, s: 1 }, artificer: { dx: 0, dy: 0, w: 1.1, s: 1 },
  spellblade: { dx: 0, dy: 0, w: 1.0, s: 1 }, spellbladelord: { dx: 0, dy: 0, w: 1.05, s: 1 }, dualfiend: { dx: 0, dy: 0, w: 1.1, s: 1 } };
// 每種武器圖示（128 像素）上握柄的位置，和圖示本身指向的角度。
const PD_GRIP = { iron_sword: [35, 95, -50], dagger: [39, 95, -51], mace: [36, 94, -50], saint_blade: [42, 90, -49], oak_staff: [37, 92, -60], bow: [36, 58, 53, 1], sky_bow: [36, 58, 53, 1] };
const PD_WSIZE = 56, PD_SSIZE = 50;
function dollGear(c, kind, pose, look, tier) {
  const id = look[kind]; if (!id || !pose) return;
  const b = BASE_BY_ID[id]; if (!b) return;
  const rk = (kind === 'weapon' ? look.wr : look.sr) || 1;
  // 校正過的武器圖（2026-12-01，tools/weapon_fit.py）：每一把、每一轉都有自己量好的握點，圖是直立的 wpn_<鍵>.webp。
  const wkey = id + (rk > 1 && RANK_NAME[id] ? '_' + Math.min(3, rk) : ''), wg = kind === 'weapon' && typeof PD_WPN !== 'undefined' ? PD_WPN[wkey] : null;
  if (wg) {
    const wim = img(`wpn_${wkey}.webp`);
    if (ready(wim)) {
      const k = wg[3] * tier.w;
      c.save();
      c.translate(pose[0] + tier.dx, pose[1] + tier.dy); c.rotate((pose[2] - wg[2]) * Math.PI / 180);
      if (pose[4] && wg[4]) {   // 雙手握的劍：把劍柄那一段拉長，柄尾在後手、護手下方在前手
        const top = 2 * wg[1] - wg[4], st = Math.max(1, Math.min(2.2, (pose[4] + 10) / ((wg[4] - top) * k))), ya = top + (wg[4] - 0.22 * (wg[4] - top) - top) * st;
        c.drawImage(wim, 0, 0, 256, top, -wg[0] * k, -ya * k, 256 * k, top * k);
        c.drawImage(wim, 0, top, 256, 256 - top, -wg[0] * k, (top - ya) * k, 256 * k, (256 - top) * st * k);
      } else
      c.drawImage(wim, -wg[0] * k, -wg[1] * k, 256 * k, 256 * k);
      c.restore();
      return;
    }
  }
  // 左手拿的是武器（雙持的副手）：把那把武器的握點對在左手上，刀尖朝前上方。
  if (kind === 'shield' && b.type === 'weapon') {
    const og = typeof PD_WPN !== 'undefined' ? PD_WPN[wkey] : null, oim = og && img(`wpn_${wkey}.webp`);
    if (og && ready(oim)) {
      const k = og[3] * tier.w;
      c.save();
      c.translate(pose[0] + tier.dx, pose[1] + tier.dy); c.rotate((-55 - og[2]) * Math.PI / 180);
      c.drawImage(oim, -og[0] * k, -og[1] * k, 256 * k, 256 * k);
      c.restore();
    }
    return;
  }
  const im = img(rankIcon(id, rk)); if (!ready(im)) return;
  c.save();
  if (kind === 'weapon') {
    const g = (typeof PD_GRIP_T !== 'undefined' && PD_GRIP_T[id]) || PD_GRIP[id] || PD_GRIP.iron_sword, k = PD_WSIZE * tier.w / 128 * (g[4] || 1);   // 第五個數字：這種武器畫多大（短杖比法杖短）
    c.translate(pose[0] + tier.dx, pose[1] + tier.dy); c.rotate((pose[2] - g[2]) * Math.PI / 180);
    if (g[3]) c.scale(1, -1);   // 第四個數字是 1：圖示上下鏡射後再畫（弓：讓弓背朝外、裝飾留在下面）
    c.drawImage(im, -g[0] * k, -g[1] * k, 128 * k, 128 * k);
  } else {
    const sz = PD_SSIZE * tier.s * pose[2];
    c.drawImage(im, pose[0] + tier.dx - sz / 2, pose[1] + tier.dy - sz / 2, sz, sz);
  }
  c.restore();
}
// 長柄的雙手武器（雙手杖、雙手斧、大鐮刀、槍）：兩隻手都握在柄上。握點放在後面那隻手，柄朝前面那隻手的方向伸出去，
// 所以武器會跟著兩隻手的位置轉。太刀與雙手劍的柄太短、兩隻手握不到，維持單手的畫法；倒地的格子也維持原樣。
const GRIP_FIST = 9;   // 拳頭的半徑（角色格子的像素）
// 數字：整把武器沿著柄往前挪多少（後手才會握在靠近柄尾的地方，武器頭伸到前手的前面）
const TWO_HAND_HOLD = { staff: 16, axe: 26, scythe: 16, greatsword: 0, katana: 0, spear: 27 };
const TWO_HAND_SWORD = { greatsword: 1, katana: 1 };   // 劍類：握點在柄尾那隻手，柄拉長到另一隻手也握得到
const TWO_HAND_CAST = { staff: 1, scythe: 1 };         // 施法類：角度有限制，一隻手舉起來時只用放低的手握
const FRONT_HAND = { dagger: 1, throwing: 1 };          // 短武器只拿一把時：拿在舉起來的前手、刀尖朝前上方（拿在後手會垂在身後看不清楚）
function twoHandPose(pose, look, action, f, list) {
  if (!look || !look.weapon || look.shield || !pose.s || pose.s.length > 4 || !(pose.s[0] > 0) || (action === 'death' && f >= 1)) return pose.w;
  const type = typeof WEAPON_TYPE === 'undefined' ? undefined : WEAPON_TYPE[look.weapon];
  if (FRONT_HAND[type]) return pose.s[0] - 2 > pose.w[0] ? [pose.s[0] - 5, pose.s[1] + 1, -50, 1] : pose.w;
  const fwd = TWO_HAND_HOLD[type], sword = TWO_HAND_SWORD[type], cast = TWO_HAND_CAST[type];
  if (fwd === undefined) return pose.w;
  let ax = pose.w[0], ay = pose.w[1], bx = pose.s[0] - 2, by = pose.s[1] - 2;
  if (action === 'idle' && list && list.length && list.every(p => p.s && p.s[0] > 0)) {   // 待機只是呼吸：用各格的平均位置，武器才不會一格一格跳
    const m = i => list.reduce((a, p) => a + (i < 2 ? p.w[i] : p.s[i - 2] - 2), 0) / list.length;
    const bob = Math.max(-5, Math.min(5, (pose.w[1] + pose.s[1] - 2) / 2 - (m(1) + m(3)) / 2));   // 這一格身體比平均高或低多少：武器跟著身體起伏
    ax = m(0); ay = m(1) + bob; bx = m(2); by = m(3) + bob;
  }
  const r = ax <= bx ? [ax, ay, bx, by] : [bx, by, ax, ay];   // r：後面的手、前面的手
  const d = Math.hypot(r[2] - r[0], r[3] - r[1]);
  if (d < 22) return sword ? [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2 + 2, -38, 1] : pose.w.slice();   // 兩個拳頭疊在一起：劍類就是雙手握著柄，刀尖朝前上方；其他量不出方向
  if (!cast && Math.abs(r[3] - r[1]) > Math.abs(r[2] - r[0])) {   // 斧、劍、槍舉過頭：兩手一上一下 → 握在舉高的那隻手上、武器朝上，柄才不會橫過臉
    const up = r[1] < r[3] ? 0 : 2, lo = 2 - up;
    return [r[up], r[up + 1], Math.atan2(r[up + 1] - r[lo + 1], r[up] - r[lo]) * 180 / Math.PI, 1];
  }
  if (!cast && pose.w[0] > pose.s[0] && d > 60) return pose.w.slice();   // 刺出去、另一隻手留在胸前：兩手離太遠，這一格單手握
  if (sword) return [r[0], r[1], Math.atan2(r[3] - r[1], r[2] - r[0]) * 180 / Math.PI, 1, d];   // 第五個數字：兩手的距離
  if (cast && Math.abs(r[3] - r[1]) > 22) {   // 杖與鐮刀：一隻手舉起來施法 → 只用放低的那隻手握，杖頭朝前上方
    const lx = r[1] > r[3] ? r[0] : r[2], ly = Math.max(r[1], r[3]), q = -35 * Math.PI / 180;
    return [lx + Math.cos(q) * fwd, ly + Math.sin(q) * fwd, -35, 1];
  }
  let a = Math.atan2(r[3] - r[1], r[2] - r[0]) * 180 / Math.PI;
  if (cast) a = Math.max(-35, Math.min(35, a));   // 杖與鐮刀：施法時前手舉到臉旁，照實畫柄會橫過臉 → 角度最多斜 35 度
  const ra = a * Math.PI / 180;
  return [r[0] + Math.cos(ra) * fwd, r[1] + Math.sin(ra) * fwd, a, 1];
}
// 畫一格紙娃娃：先畫在身體後面的裝備，再畫身體，最後畫在前面的。身體圖還沒載好就回傳 false。
function drawDoll(c, key, action, t, x, feetY, h, flip, alpha, look) {
  const set = ANIMS[key + '_b'], a = set[action] || set.move, im = img(a.file);
  if (!ready(im)) return key.endsWith('f') ? drawDoll(c, key.slice(0, -1), action, t, x, feetY, h, flip, alpha, look) : false;   // 女生的圖還沒載好就先畫男生的
  const bk = key.endsWith('f') ? key.slice(0, -1) : key;   // 女生沒有另外量的資料時，沿用男生的
  let f = Math.floor(t * a.fps);
  f = a.loop ? f % a.frames : Math.min(f, a.frames - 1);
  const s = h / BODY, size = CELL * s, tp = typeof PD_POSE_T !== 'undefined' && ((PD_POSE_T[key] && PD_POSE_T[key][action]) || (PD_POSE_T[bk] && PD_POSE_T[bk][action]));   // pdpose.js 量好的資料優先
  const pose = (tp || PD_POSE[action] || PD_POSE.idle)[f] || PD_POSE.idle[0], tier = Object.assign({ dx: 0, dy: 0 }, PD_TIER[bk], typeof PD_TIER_T !== 'undefined' ? (PD_TIER_T[key] || PD_TIER_T[bk]) : null);
  c.save();
  c.translate(x, feetY - (CELL - BASE_PAD) * s);
  if (flip) c.scale(-1, 1);
  if (alpha !== undefined) c.globalAlpha = alpha;
  c.translate(-size / 2, 0); c.scale(s, s);
  const pw = twoHandPose(pose, look, action, f, tp || PD_POSE[action] || PD_POSE.idle);   // 長柄的雙手武器：握柄穿過兩隻手
  if (!pw[3]) dollGear(c, 'weapon', pw, look, tier);
  if (!pose.s[3]) dollGear(c, 'shield', pose.s, look, tier);
  c.drawImage(im, f * CELL, 0, CELL, CELL, 0, 0, CELL, CELL);
  if (pw[3]) dollGear(c, 'weapon', pw, look, tier);
  if (pw !== pose.w) {   // 雙手握：把兩個拳頭那一小塊身體再畫一次蓋在柄上，看起來才是手握著柄，而不是柄壓在手上
    c.save(); c.beginPath();
    c.arc(pose.w[0], pose.w[1], GRIP_FIST, 0, Math.PI * 2); c.arc(pose.s[0] - 2, pose.s[1] - 2, GRIP_FIST, 0, Math.PI * 2);
    c.clip(); c.drawImage(im, f * CELL, 0, CELL, CELL, 0, 0, CELL, CELL); c.restore();
  }
  if (pose.s[3]) dollGear(c, 'shield', pose.s, look, tier);
  if (pose.s.length > 4 && look.weapon && WEAPON_TYPE[look.weapon] === 'knuckle') dollGear(c, 'weapon', [pose.s[0], pose.s[1], pose.s[4], 1], look, tier);   // 拳套是一雙：前手也戴（位置與指節朝向由 pd_pose.py 量）
  c.restore();
  return true;
}
const HERO_H = { swordsman: 56, swordmaster: 60, swordsaint: 64, swordsmanf: 56, swordmasterf: 60, swordsaintf: 64, ranger: 56, marksman: 60, bowsaint: 64, rangerf: 56, marksmanf: 60, bowsaintf: 64,
  mage: 56, archmage: 60, magesaint: 64, magef: 56, archmagef: 60, magesaintf: 64,
  assassin: 56, shadowblade: 60, nightwalker: 64, assassinf: 56, shadowbladef: 60, nightwalkerf: 64,
  bladesaint: 56, bladeking: 60, voidblade: 64, bladesaintf: 56, bladekingf: 60, voidbladef: 64, chrono: 56, chronomentor: 60, timekeeper: 64, chronof: 56, chronomentorf: 60, timekeeperf: 64,
  berserker: 56, destroyer: 60, skyrender: 64, berserkerf: 56, destroyerf: 60, skyrenderf: 64, necro: 56, lich: 60, hierophant: 64, necrof: 56, lichf: 60, hierophantf: 64,
  paladin: 56, templar: 60, dawnguard: 64, paladinf: 56, templarf: 60, dawnguardf: 64, monk: 56, grandmaster: 60, skyfist: 64, monkf: 56, grandmasterf: 60, skyfistf: 64,
  knight: 56, bulwark: 60, ironwarden: 64, knightf: 56, bulwarkf: 60, ironwardenf: 64, warlock: 56, calamity: 60, hexmaster: 64, warlockf: 56, calamityf: 60, hexmasterf: 64,
  rogue: 56, phantomrogue: 60, masterrogue: 64, roguef: 56, phantomroguef: 60, masterroguef: 64, engineer: 56, mastermech: 60, artificer: 64, engineerf: 56, mastermechf: 60, artificerf: 64,
  spellblade: 56, spellbladelord: 60, dualfiend: 64, spellbladef: 56, spellbladelordf: 60, dualfiendf: 64 };
function curGender() { return typeof scene !== 'undefined' && scene !== 'town' && G && G.look && G.look.g ? G.look.g : heroGender(); }   // 局內用進場當下的性別
function heroKey(tier) { return clsDef().keys[Math.min(2, tier || 0)] + (curGender() === 'f' ? 'f' : ''); }
// 依職業階級挑角色圖：圖還沒載好就退回上一階的。
function heroSprite(tier, anim) { return tier >= 2 && ready(img(ANIMS.swordsaint[anim].file)) ? 'swordsaint' : tier >= 1 && ready(img(ANIMS.swordmaster[anim].file)) ? 'swordmaster' : 'swordsman'; }
// 女生的頭像三張都有，直接用（不必等載好才換：<img> 和背景圖自己會載）。
function heroFaceFile(tier) {
  const k = clsDef().keys[Math.min(2, tier || 0)];
  if (curGender() === 'f') return `portrait_${k}f.webp`;
  return heroClass() === 'swordsman' ? heroFaceFileM(tier) : `portrait_${k}.webp`;
}
function heroFaceFileM(tier) { return tier >= 2 && ready(img('portrait_swordsaint.webp')) ? 'portrait_swordsaint.webp' : tier >= 1 && ready(img('portrait_swordmaster.webp')) ? 'portrait_swordmaster.webp' : 'portrait_swordsman.webp'; }
ANIMS.swordmaster = Object.fromEntries(Object.keys(ANIMS.swordsman).map(k => [k, Object.assign({}, ANIMS.swordsman[k], { file: ANIMS.swordsman[k].file.replace('swordsman', 'swordmaster') })]));
for (const n of ['npc_captain', 'npc_smith', 'npc_keeper', 'npc_elder', 'npc_merchant', 'npc_stargazer']) ANIMS[n] = { idle: { file: n + '_idle.webp', frames: 4, fps: 4, loop: true } };

const ENEMIES = {
  mossball: { name: '苔蘚球', arch: 'swarm', behavior: 'chase', hp: 10, speed: 60, damage: 5, exp: 1, radius: 10, sprite: 'mossball' },
  flea: { name: '鬃毛跳蚤', arch: 'runner', behavior: 'chase', hp: 6, speed: 130, damage: 4, exp: 1, radius: 8, sprite: 'flea' },
  tick: { name: '甲殼蜱', arch: 'heavy', behavior: 'chase', hp: 80, speed: 50, damage: 12, exp: 5, radius: 16, sprite: 'tick' },
  sporecap: { name: '孢子蕈', arch: 'shooter', behavior: 'shooter', hp: 20, speed: 70, damage: 10, exp: 3, radius: 11, sprite: 'sporecap' },
  bloater: { name: '脹氣蟲', arch: 'bomber', behavior: 'bomber', hp: 15, speed: 90, damage: 15, exp: 2, radius: 11, sprite: 'bloater' },
  molter: { name: '蛻皮蟲', arch: 'special', behavior: 'chase', hp: 25, speed: 80, damage: 8, exp: 2, radius: 12, sprite: 'molter', splits: true },
  // ---- 第 2 關：鱗片峽谷。這裡寫的是基礎值，進場時再乘上關卡倍率（生命 ×1.8、傷害 ×1.6）；招式的傷害已經是乘好的。----
  scale_ant: { name: '鱗屑蟻', arch: 'swarm', behavior: 'chase', hp: 10, speed: 66, damage: 5, exp: 1, radius: 10, sprite: 'scale_ant' },
  gale_lizard: { name: '峽風蜥', arch: 'runner', behavior: 'chase', hp: 6, speed: 150, damage: 4, exp: 1, radius: 9, sprite: 'gale_lizard' },
  crystal_crab: { name: '晶殼蟹', arch: 'heavy', behavior: 'chase', hp: 95, speed: 48, damage: 12, exp: 5, radius: 17, sprite: 'crystal_crab' },
  quill_worm: { name: '刺鱗蟲', arch: 'shooter', behavior: 'shooter', hp: 20, speed: 70, damage: 9, exp: 3, radius: 11, sprite: 'quill_worm', burst: 3 },   // 一次射三根呈小扇形的鱗刺
  shard_bomber: { name: '晶爆蟲', arch: 'bomber', behavior: 'bomber', hp: 15, speed: 95, damage: 14, exp: 2, radius: 11, sprite: 'shard_bomber', shards: 6 },   // 爆炸時再向四周噴 6 片晶片
  burrow_worm: { name: '鑽鱗蟲', arch: 'special', behavior: 'burrow', hp: 26, speed: 70, damage: 9, exp: 2, radius: 12, sprite: 'burrow_worm' },   // 會鑽進地下，從玩家腳邊冒出來
  rift_lizard: { name: '裂鱗巨蜥', rank: 'miniboss', behavior: 'boss', hp: 1800, speed: 75, damage: 20, exp: 60, radius: 36, sprite: 'rift_lizard', roar: 'lizard',
    // 甩尾（前方大扇形）、撲咬（短衝刺）、叫來峽風蜥。
    moves: { sweep: { interval: 5, windup: 0.9, radius: 210, arc: 1.15, damage: 34 }, dash: { interval: 8, windup: 0.8, speed: 520, time: 0.6, damage: 30 }, summon: { interval: 12, count: 3, kind: 'gale_lizard' } } },
  crystal_queen: { name: '晶甲女王', rank: 'miniboss', behavior: 'boss', hp: 1800, speed: 55, damage: 20, exp: 60, radius: 38, sprite: 'crystal_queen', roar: 'queen',
    // 晶簇（佈在地上，過一陣子爆開）、晶片扇射、叫來鱗屑蟻。
    moves: { rain: { interval: 6, count: 5, radius: 78, delay: 2.2, damage: 30, scatter: 230, fx: 'fx_crystal_burst.webp', sfx: 'mineboom', icon: 'fx_crystal.webp', set: 'mineset' },
      fan: { interval: 4.5, count: 7, spread: 1.0, speed: 250, damage: 14, shard: true }, summon: { interval: 13, count: 5, kind: 'scale_ant' } } },
  flayer: { name: '剝鱗者', rank: 'boss', behavior: 'boss', hp: 16000, speed: 100, damage: 20, exp: 240, radius: 44, sprite: 'flayer', roar: 'flayerroar',
    // 連續撲擊（連撲三次）、落鱗（大片鱗片砸下來）、爪擊橫掃。生命低於一半後狂暴。
    moves: { dash: { interval: 7, windup: 0.75, speed: 560, time: 0.5, damage: 44, chain: 3, chainWind: 0.42, sfx: 'pounce' },
      rain: { interval: 8, count: 5, radius: 115, delay: 1.5, damage: 40, scatter: 330, fx: 'fx_scalefall.webp', sfx: 'scalefall', icon: 'fx_scale_shadow.webp' },
      sweep: { interval: 6, windup: 0.8, radius: 190, arc: 1.25, damage: 46 } }, frenzy: 0.7 },
  // ---- 第 3 關：肺之風洞。基礎值，進場時乘上關卡倍率（生命 ×3、傷害 ×2.5）；招式的傷害已經是乘好的。----
  air_sac: { name: '氣囊浮游', arch: 'swarm', behavior: 'chase', hp: 10, speed: 62, damage: 5, exp: 1, radius: 10, sprite: 'air_sac' },
  swift_bat: { name: '風刃燕蝠', arch: 'runner', behavior: 'chase', hp: 6, speed: 155, damage: 4, exp: 1, radius: 9, sprite: 'swift_bat' },
  slime_blob: { name: '黏液塊', arch: 'heavy', behavior: 'chase', hp: 100, speed: 46, damage: 12, exp: 5, radius: 18, sprite: 'slime_blob' },
  mist_worm: { name: '噴霧管蟲', arch: 'shooter', behavior: 'shooter', hp: 20, speed: 65, damage: 9, exp: 3, radius: 11, sprite: 'mist_worm', shot: 'mist' },
  burst_sac: { name: '氣爆囊', arch: 'bomber', behavior: 'bomber', hp: 15, speed: 95, damage: 13, exp: 2, radius: 11, sprite: 'burst_sac', push: 320 },   // 爆炸把玩家推開
  echo_moth: { name: '共鳴蛾', arch: 'special', behavior: 'chase', hp: 24, speed: 75, damage: 7, exp: 2, radius: 12, sprite: 'echo_moth', aura: 230 },   // 讓附近的敵人移動變快
  choke_mist: { name: '窒息之霧', rank: 'miniboss', behavior: 'boss', hp: 1400, speed: 60, damage: 20, exp: 70, radius: 38, sprite: 'choke_mist', roar: 'choke',
    // 毒霧（留在地上好幾秒的霧區）、霧彈扇射、叫來氣囊浮游。
    moves: { pool: { interval: 6, count: 3, radius: 95, delay: 1.0, life: 7, tick: 0.5, damage: 16, scatter: 240 },
      fan: { interval: 5, count: 5, spread: 0.8, speed: 220, damage: 20, kind: 'mist' }, summon: { interval: 12, count: 5, kind: 'air_sac' } } },
  wind_singer: { name: '風洞歌者', rank: 'miniboss', behavior: 'boss', hp: 1400, speed: 65, damage: 20, exp: 70, radius: 36, sprite: 'wind_singer', roar: 'singer',
    // 聲波（一圈一圈向外擴散，每一圈有一個缺口可以躲）、風刃扇射、叫來共鳴蛾。
    moves: { pulse: { interval: 7, windup: 0.8, rings: 3, gap: 0.6, speed: 290, max: 560, damage: 34, safe: 0.62 },
      fan: { interval: 5.5, count: 6, spread: 1.1, speed: 260, damage: 18, kind: 'blade' }, summon: { interval: 13, count: 2, kind: 'echo_moth' } } },
  wheeze_queen: { name: '喘鳴女王', rank: 'boss', behavior: 'boss', hp: 13000, speed: 85, damage: 20, exp: 280, radius: 46, sprite: 'wheeze_queen', roar: 'queenroar',
    // 吸氣（把玩家往身邊吸，靠太近會持續受傷）、吐息（前方大範圍的錐形強風）、風刃扇射。生命低於一半後狂暴。
    moves: { inhale: { interval: 10, time: 2.4, pull: 255, radius: 135, tick: 0.5, damage: 26 },
      sweep: { interval: 6.5, windup: 1.0, radius: 330, arc: 0.72, damage: 62, sfx: 'breath' },
      fan: { interval: 4.5, count: 9, spread: 1.5, speed: 300, damage: 26, kind: 'blade' } }, frenzy: 0.7 },
  // ---- 第 4 關：血脈運河。基礎值，進場時乘上關卡倍率（生命 ×5、傷害 ×4）；招式的傷害已經是乘好的。----
  red_cell: { name: '赤球', arch: 'swarm', behavior: 'chase', hp: 10, speed: 64, damage: 5, exp: 1, radius: 10, sprite: 'red_cell' },
  leech: { name: '血蛭', arch: 'runner', behavior: 'chase', hp: 6, speed: 150, damage: 4, exp: 1, radius: 9, sprite: 'leech' },
  clot_giant: { name: '凝塊巨人', arch: 'heavy', behavior: 'chase', hp: 105, speed: 45, damage: 12, exp: 5, radius: 19, sprite: 'clot_giant' },
  white_guard: { name: '白衛兵', arch: 'shooter', behavior: 'shooter', hp: 20, speed: 68, damage: 9, exp: 3, radius: 11, sprite: 'white_guard', shot: 'needle' },
  pustule: { name: '膿皰', arch: 'bomber', behavior: 'bomber', hp: 15, speed: 92, damage: 13, exp: 2, radius: 11, sprite: 'pustule', pool: { radius: 72, life: 5, tick: 0.5, mult: 0.35 } },   // 爆炸後留下一灘酸液
  transfuser: { name: '輸血蟲', arch: 'special', behavior: 'chase', hp: 24, speed: 72, damage: 7, exp: 2, radius: 12, sprite: 'transfuser', heal: { r: 210, pct: 0.05, every: 1 } },   // 替附近的敵人回復生命
  clot_shard: { name: '小凝塊', arch: 'special', behavior: 'chase', hp: 10, speed: 108, damage: 9, exp: 0, radius: 13, sprite: 'clot_giant' },   // 凝血將軍分裂出來的；生命進場後另外設定
  clot_general: { name: '凝血將軍', rank: 'miniboss', behavior: 'boss', hp: 900, speed: 62, damage: 20, exp: 80, radius: 38, sprite: 'clot_general', roar: 'clotroar',
    // 分裂（本體消失，分成幾個小凝塊追人，一段時間後重新聚合；打掉小凝塊會傷到本體）、拳擊橫掃、踏地。
    moves: { split: { interval: 15, count: 5, time: 5, share: 0.08 }, sweep: { interval: 5.5, windup: 0.9, radius: 205, arc: 1.1, damage: 92 }, stomp: { interval: 9, windup: 1.1, radius: 215, damage: 100 } } },
  guard_captain: { name: '白衛隊長', rank: 'miniboss', behavior: 'boss', hp: 900, speed: 68, damage: 20, exp: 80, radius: 36, sprite: 'guard_captain', roar: 'captainroar',
    // 針雨（標記玩家的位置，落下一整排針）、扇形擲針、叫來白衛兵。
    moves: { rain: { interval: 6, count: 7, radius: 52, delay: 1.1, damage: 64, line: 78, fx: 'fx_needlefall.webp', sfx: 'needlefall', tall: true },
      fan: { interval: 5, count: 7, spread: 0.9, speed: 280, damage: 30 }, summon: { interval: 13, count: 2, kind: 'white_guard' } } },
  crimson_lord: { name: '赤潮君主', rank: 'boss', behavior: 'boss', hp: 9000, speed: 80, damage: 20, exp: 320, radius: 46, sprite: 'crimson_lord', roar: 'lordroar',
    // 赤潮（一道血浪掃過面前的半圓）、召喚（一次叫出大量赤球）、血池（留在地上的血灘）。生命低於一半後狂暴。
    moves: { sweep: { interval: 8, windup: 1.5, radius: 520, arc: 1.57, damage: 115, sfx: 'tide', fx: 'fx_tide.webp' },
      summon: { interval: 10, count: 12, kind: 'red_cell' },
      pool: { interval: 7, count: 4, radius: 100, delay: 1.0, life: 7, tick: 0.5, damage: 28, scatter: 260, img: 'fx_bloodpool.webp', sfx: 'bloodpool' } }, frenzy: 0.7 },
  // ---- 第 5 關：骨骸聖堂。基礎值，進場時乘上關卡倍率（生命 ×8、傷害 ×6）；招式的傷害已經是乘好的。----
  bone_mite: { name: '骨屑蟲', arch: 'swarm', behavior: 'chase', hp: 10, speed: 66, damage: 5, exp: 1, radius: 10, sprite: 'bone_mite' },
  marrow_bat: { name: '髓蝠', arch: 'runner', behavior: 'chase', hp: 6, speed: 158, damage: 4, exp: 1, radius: 9, sprite: 'marrow_bat' },
  rib_guard: { name: '肋骨衛士', arch: 'heavy', behavior: 'chase', hp: 110, speed: 45, damage: 12, exp: 5, radius: 19, sprite: 'rib_guard' },
  needle_priest: { name: '骨針祭司', arch: 'shooter', behavior: 'shooter', hp: 20, speed: 66, damage: 9, exp: 3, radius: 11, sprite: 'needle_priest', shot: 'needle', burst: 2 },
  calc_bomb: { name: '鈣化爆骨', arch: 'bomber', behavior: 'bomber', hp: 15, speed: 92, damage: 14, exp: 2, radius: 11, sprite: 'calc_bomb', shards: 8, shardKind: 'bone' },   // 爆炸時骨片四射
  husk_crab: { name: '骸蟹', arch: 'special', behavior: 'chase', hp: 26, speed: 78, damage: 8, exp: 2, radius: 12, sprite: 'husk_crab', spikes: { radius: 46, life: 2, mult: 0.8 } },   // 死後原地留下骨刺 2 秒
  crab_empress: { name: '骸蟹女皇', rank: 'miniboss', behavior: 'boss', hp: 640, speed: 75, damage: 20, exp: 90, radius: 40, sprite: 'crab_empress', roar: 'empress',
    // 衝刺（沿途留下一排骨刺）、骨片扇射、叫來骸蟹。
    moves: { dash: { interval: 6, windup: 0.9, speed: 560, time: 0.8, damage: 108, trail: { gap: 72, radius: 44, life: 3.0, damage: 34 } },
      fan: { interval: 5, count: 7, spread: 1.0, speed: 280, damage: 44, kind: 'bone' }, summon: { interval: 13, count: 3, kind: 'husk_crab' } } },
  marrow_sage: { name: '髓液賢者', rank: 'miniboss', behavior: 'boss', hp: 640, speed: 74, damage: 20, exp: 90, radius: 36, sprite: 'marrow_sage', roar: 'sage',
    // 骨柱（在玩家四周立起幾根骨柱，骨柱之間連成會傷人的線）、落骨矛、叫來髓蝠。
    moves: { pillars: { interval: 9, count: 4, radius: 230, delay: 1.3, life: 4.0, tick: 0.45, damage: 36, width: 16 },
      rain: { interval: 6.5, count: 4, radius: 62, delay: 1.2, damage: 76, scatter: 200, fx: 'fx_bonespear.webp', sfx: 'bonerain', tall: true }, summon: { interval: 13, count: 4, kind: 'marrow_bat' } } },
  spine_bishop: { name: '脊柱大主教', rank: 'boss', behavior: 'boss', hp: 5600, speed: 78, damage: 20, exp: 400, radius: 46, sprite: 'spine_bishop', roar: 'bishop',
    // 骨雨（大範圍連續落下骨矛）、骨籠（用骨牆圍住玩家再往內收，只有一個缺口能逃）、權杖橫掃。生命低於一半後狂暴。
    moves: { rain: { interval: 7.5, count: 9, radius: 70, delay: 1.3, damage: 108, scatter: 400, fx: 'fx_bonespear.webp', sfx: 'bonerain', tall: true },
      cage: { interval: 12, r0: 300, r1: 80, time: 3.6, gap: 0.5, touch: 38, crush: 160 },
      sweep: { interval: 6.5, windup: 1.1, radius: 220, arc: 1.2, damage: 122 } }, frenzy: 0.75 },
  // ---- 第 6 關：心臟熔爐。基礎值，進場時乘上關卡倍率；招式的傷害已經是乘好的。----
  blight_spore: { name: '蝕病孢子', arch: 'swarm', behavior: 'chase', hp: 10, speed: 68, damage: 5, exp: 1, radius: 10, sprite: 'blight_spore' },
  heart_wisp: { name: '心火精', arch: 'runner', behavior: 'chase', hp: 6, speed: 165, damage: 4, exp: 1, radius: 9, sprite: 'heart_wisp' },
  valve_guard: { name: '瓣膜守衛', arch: 'heavy', behavior: 'chase', hp: 120, speed: 44, damage: 12, exp: 5, radius: 20, sprite: 'valve_guard' },
  vein_caster: { name: '蝕脈術者', arch: 'shooter', behavior: 'shooter', hp: 20, speed: 66, damage: 10, exp: 3, radius: 11, sprite: 'vein_caster', shot: 'blight' },
  throb_tumor: { name: '搏動瘤', arch: 'bomber', behavior: 'bomber', hp: 16, speed: 88, damage: 12, exp: 2, radius: 12, sprite: 'throb_tumor', beatFuse: 130 },   // 心臟搏動時，離玩家夠近的會直接開始膨脹
  blight_tendril: { name: '蝕病觸鬚', arch: 'special', behavior: 'tendril', hp: 34, speed: 0, damage: 9, exp: 3, radius: 13, sprite: 'blight_tendril', whip: { reach: 88, every: 3.0, windup: 0.75, mult: 1.2 } },   // 長在原地，靠近就揮擊
  left_heart: { name: '左心之主', rank: 'miniboss', behavior: 'boss', hp: 520, speed: 72, damage: 20, exp: 90, radius: 40, sprite: 'left_heart', roar: 'lheart',
    // 血環（一圈圈往外擴散，每圈有一個缺口）、一圈血彈、叫來心火精。
    moves: { pulse: { interval: 7, windup: 0.9, rings: 3, gap: 0.6, speed: 260, max: 620, damage: 58, safe: 0.7, col: 'blood' },
      ring: { interval: 8.5, count: 12, speed: 190, damage: 42 }, summon: { interval: 13, count: 5, kind: 'heart_wisp' } } },
  right_heart: { name: '右心之主', rank: 'miniboss', behavior: 'boss', hp: 520, speed: 74, damage: 20, exp: 90, radius: 40, sprite: 'right_heart', roar: 'rheart',
    // 吸引（把玩家往自己身邊拉，結束時近身爆發）、蝕病黏液、叫來蝕病觸鬚。
    moves: { inhale: { interval: 9, time: 2.4, pull: 235, radius: 100, tick: 0.5, damage: 46, burst: { radius: 180, windup: 0.85, damage: 160 } },
      pool: { interval: 7, count: 3, radius: 78, delay: 1.0, life: 5, tick: 0.5, damage: 44, scatter: 170, img: 'fx_blightpool.webp', sfx: 'acid' }, summon: { interval: 14, count: 3, kind: 'blight_tendril' } } },
  blight_heart: { name: '蝕心', rank: 'boss', behavior: 'boss', hp: 6000, speed: 70, damage: 22, exp: 500, radius: 50, sprite: 'blight_heart', roar: 'bheart',
    // 蝕潮（從四面八方湧來的蝕病彈幕，一波接一波）、心跳（全場震波，只有安全圈裡沒事）、蝕病黏液。生命低於一半後狂暴。
    moves: { tide: { interval: 8.5, waves: 3, gap: 0.8, count: 12, radius: 520, speed: 225, damage: 54 },
      quake: { interval: 15, windup: 3.0, zones: 2, zr: 110, spread: 240, damage: 200 },
      pool: { interval: 6.5, count: 4, radius: 82, delay: 1.0, life: 5, tick: 0.5, damage: 50, scatter: 210, img: 'fx_blightpool.webp', sfx: 'acid' } }, frenzy: 0.75 },
  molter_larva: { name: '蛻皮幼蟲', arch: 'special', behavior: 'chase', hp: 10, speed: 80, damage: 8, exp: 0, radius: 8, sprite: 'molter' },
  tick_king: { name: '巨蜱王', rank: 'miniboss', behavior: 'boss', hp: 2200, speed: 70, damage: 20, exp: 50, radius: 34, sprite: 'tick_king',
    // 三種招式：衝撞、朝玩家噴一排針刺、叫出一群跳蚤。
    moves: { dash: { interval: 6, windup: 1, speed: 450, time: 1, damage: 25 }, fan: { interval: 5, count: 5, spread: 0.7, speed: 230, damage: 9 }, summon: { interval: 11, count: 4, kind: 'flea' } } },
  spore_tree: { name: '孢子母樹', rank: 'miniboss', behavior: 'boss', hp: 2200, speed: 45, damage: 20, exp: 50, radius: 38, sprite: 'spore_tree',
    // 三種招式：孢子環、長出孢子蕈、在玩家腳邊降下孢子雨。
    moves: { ring: { interval: 4, count: 12, speed: 160, damage: 10 }, sprout: { interval: 8, count: 3 }, rain: { interval: 7, count: 4, radius: 70, delay: 1.2, damage: 14, scatter: 130, fx: 'fx_sporefall.webp', sfx: 'sporefall' } } },
  horn_king: { name: '蝕角獸王', rank: 'boss', behavior: 'boss', hp: 22000, speed: 90, damage: 20, exp: 200, radius: 44, sprite: 'horn_king',
    // 三種招式：衝撞、踏地、蝕雷（在玩家附近落下一串預警圈）。生命低於一半後進入狂暴，所有招式的間隔縮短三成。
    moves: { dash: { interval: 6, windup: 1, speed: 500, time: 0.8, damage: 30 }, stomp: { interval: 9, windup: 1.2, radius: 220, damage: 35 }, rain: { interval: 8, count: 6, radius: 85, delay: 1.0, damage: 22, scatter: 190, fx: 'fx_blightbolt.webp', sfx: 'blightbolt', tall: true } }, frenzy: 0.7 },
  // 星座試煉的星影首領（只在試煉副本裡出現）。
  star_lion: { name: '星獅', rank: 'miniboss', behavior: 'boss', hp: 2400, speed: 85, damage: 22, exp: 50, radius: 36, sprite: 'star_lion',
    moves: { dash: { interval: 5, windup: 0.9, speed: 480, time: 0.9, damage: 26, chain: 2, chainWind: 0.5 }, stomp: { interval: 9, windup: 1.2, radius: 190, damage: 28 } } },
  star_twin: { name: '雙子星影', rank: 'miniboss', behavior: 'boss', hp: 1300, speed: 80, damage: 18, exp: 30, radius: 28, sprite: 'star_twin',
    moves: { fan: { interval: 4, count: 5, spread: 0.7, speed: 230, damage: 9 }, ring: { interval: 7, count: 10, speed: 150, damage: 9 } } },
  star_hunter: { name: '獵戶星影', rank: 'miniboss', behavior: 'boss', hp: 1100, speed: 70, damage: 22, exp: 30, radius: 34, sprite: 'star_hunter',
    moves: { stomp: { interval: 6, windup: 1.1, radius: 180, damage: 28 }, dash: { interval: 8, windup: 1, speed: 420, time: 0.8, damage: 24 } } },
};

// 每招的基礎冷卻（秒）與每一下的基礎傷害。
// 2026-11-27 調整：原本冷卻太短（普攻 0.8、迴旋斬 1.5、劍氣斬 1.2、盾擊 2.5），整場都在連發，感覺不到每一招的節奏。
// 冷卻大約拉長到 1.5 到 2 倍，每一下的傷害跟著加重，每秒輸出只比原本低 3% 左右，首領的限時不用重調。
// 技能冷卻（2026-12-06）：全部比原本長 20%，而且不能比普攻快（cdAdj 會把太快的拉到普攻的冷卻）。
const SKILL_CD_MULT = 1.2;
function cdAdj(o, floor = 1.0) { for (const k in o) if (k !== 'basic') o[k] = Math.max(floor, Math.round(o[k] * SKILL_CD_MULT * 10) / 10); return o; }
const BASE_CD = cdAdj({ basic: 1.0, whirl: 3.0, cry: 12, wave: 2.2, charge: 10, bash: 4.5, aegis: 7, breath: 6, daunt: 5.5, stride: 6, skyblade: 7, domain: 16, tempest: 9 });
// 2026-11-29 重新評估冷卻：
// 1. 普攻改成一次只打 1 隻之後，1.2 秒太慢，縮到 1.0 秒；其餘五招維持不變。
// 2. 冷卻卡：每張縮 5%（戰吼、蓄力 6%），單招最多縮 50%（原本每張 6%／8%、上限 60%）。
// 3. 不管冷卻卡、攻擊速度、被動「迅捷」疊多少，每招的冷卻都不會短過基礎值的 35%（CD_FLOOR）。
//    原本沒有這條線，技能與被動改成可以無限升級後，冷卻會被壓到基礎值的 13%（普攻 0.16 秒、迴旋斬 0.4 秒），畫面上等於一直在放。
const CDR_CAP = 0.5, CD_FLOOR = 0.35;
// 一般敵人的傷害每分鐘 +5%（生命本來就每分鐘 +12%）。機器人測出養成過的角色整場血量都在七成以上，後段沒有壓力，所以加上這條。
const DMG_GROWTH = 0.05;
// 2026-12-04 全職業測試：劍士三輪合計每 48 局只過 7 關，和法師、重騎士一起墊底 → 普攻 12→13、迴旋斬 23→26、劍氣斬 25→28、盾擊 35→39。
// 2026-12-03 第二輪確認：上次調強後 384 局每 48 局仍只過 8.9 關（平均 11.5）→ 普攻 13→14、迴旋斬 26→28、劍氣斬 28→30、盾擊 39→42、反擊 30→32。
const BASE_DMG = { basic: 14, whirl: 28, wave: 24, bash: 42, counter: 32, skyblade: 22, tempest: 11 };   // 普攻 9→12（2026-11-29）：改成單體後太弱，12 才能在開場一刀打死苔蘚球
const NOVA_CD = 8, THORN_CD = 3;   // 聖盾爆發的間隔、荊棘反噬的最短間隔
// 技能卡。ups 是升級時會抽到的強化項目與普通品階的量。
const SHIELD_BASH_DMG = 0.2, SHIELD_BASH_KNOCK = 0.3;   // 有裝備盾牌時，重擊變成盾擊的加成
const SKILLS = {
  basic: { name: '普攻', school: '', role: '普攻', icon: 'icon_basic_sword.webp', desc: `朝最近的敵人揮劍，一次只打 1 個目標，攻擊距離 70，傷害 ${BASE_DMG.basic}，冷卻 ${BASE_CD.basic} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  whirl: { name: '迴旋斬', school: '旋風流', role: '主攻', icon: 'icon_whirl_slash.webp', desc: `以自己為中心環形揮砍，半徑 90，傷害 ${BASE_DMG.whirl}，冷卻 ${BASE_CD.whirl} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  cry: { name: '戰吼', school: '旋風流', role: '輔助', needs: 'whirl', icon: 'icon_war_cry.webp', desc: `每 ${BASE_CD.cry} 秒把半徑 200 內的敵人牽引到身邊（頭目不會被牽引）`, ups: { cdr: 0.06, area: 0.1 } },
  whirlM: { name: '旋風精通', school: '旋風流', role: '強化', needs: 'whirl', icon: 'icon_whirl_mastery.webp', desc: '迴旋斬半徑 +30%', ups: { area: 0.1 } },
  wave: { name: '劍氣斬', school: '劍氣流', role: '主攻', icon: 'icon_sword_wave.webp', desc: `朝最近的敵人放出直線劍氣，射程 400，傷害 ${BASE_DMG.wave}，冷卻 ${BASE_CD.wave} 秒`, ups: { dmg: 0.2, cdr: 0.05, count: 1, range: 0.1 } },
  charge: { name: '蓄力', school: '劍氣流', role: '輔助', needs: 'wave', icon: 'icon_charge.webp', desc: `每 ${BASE_CD.charge} 秒，下一發劍氣斬必定爆擊`, ups: { cdr: 0.06, dmg: 0.2 } },
  waveM: { name: '劍氣精通', school: '劍氣流', role: '強化', needs: 'wave', icon: 'icon_wave_mastery.webp', desc: '劍氣可以穿透多個敵人，射程 +30%', ups: { range: 0.1 } },
  bash: { name: '盾擊', school: '鐵壁流', role: '主攻', icon: 'icon_shield_bash.webp', desc: `朝最近的敵人扇形重擊，造成 ${BASE_DMG.bash} 傷害並擊退，冷卻 ${BASE_CD.bash} 秒。有裝備盾牌時改用盾牌撞出去（盾擊）：傷害 +${Math.round(SHIELD_BASH_DMG * 100)}%、擊退距離 +${Math.round(SHIELD_BASH_KNOCK * 100)}%`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, knock: 0.2 } },
  wall: { name: '鐵壁', school: '鐵壁流', role: '輔助', needs: 'bash', icon: 'icon_iron_wall.webp', desc: '護盾 +20，5 秒沒受傷後開始回復', ups: { shield: 8 } },
  counter: { name: '反擊精通', school: '鐵壁流', role: '強化', needs: 'bash', icon: 'icon_counter_mastery.webp', desc: '護盾被打破時，對周圍半徑 120 的敵人造成 32 傷害', ups: { dmg: 0.2, area: 0.1 } },
  // 奧義卡：每個流派的第四張卡。要二轉、天賦點了奧義節點、而且局內持有同流派的主攻卡才會出現。
  hurricane: { name: '颶風斬', school: '旋風流', role: '奧義', needs: 'whirl', icon: 'icon_hurricane.webp', desc: '迴旋斬改為持續 1 秒的旋風，期間每 0.25 秒造成一次傷害，每次為原傷害的 50%', ups: { power: 0.2 } },
  cross: { name: '十字劍氣', school: '劍氣流', role: '奧義', needs: 'wave', icon: 'icon_cross_wave.webp', desc: '劍氣斬每次以瞄準的方向為前，同時朝左右後三個方向各放一道', ups: { side: 0.2 } },
  will: { name: '鋼鐵意志', school: '鐵壁流', role: '奧義', needs: 'bash', icon: 'icon_steel_will.webp', desc: '身上有護盾時防禦 +20；護盾被打破 3 秒後，直接回復一半的護盾（臨時護盾不算）', ups: { def: 4, heal: 0.1 } },
};
// 鐵壁流的主攻：沒拿盾牌是「重擊」，有裝備盾牌是「盾擊」（名字和圖示跟著身上的裝備變）。
function hasShield() { return !!(typeof scene !== 'undefined' && scene !== 'town' && G && G.look ? G.look : heroLook()).shield; }
Object.defineProperty(SKILLS.bash, 'name', { get: () => hasShield() ? '盾擊' : '重擊', enumerable: true });
Object.defineProperty(SKILLS.bash, 'icon', { get: () => hasShield() ? 'icon_shield_bash.webp' : 'icon_heavy_bash.webp', enumerable: true });
SKILLS.talent = { name: '天賦效果', school: '', role: '天賦', icon: 'talent_mastery.webp', desc: '盾刺、殘光這類由天賦直接造成的傷害', ups: {} };
// 劍士專屬的輔助技（2026-11-29 新增）：不屬於任何流派、不需要天賦，和各流派的輔助技一起放（2026-12-03 起和主動、被動共用 4 格技能欄）。
// 都是自動施放，和其他技能一樣可以一路升級。
const SUPPORT_SLOTS = 3, AEGIS_BASE = 15, BREATH_BASE = 0.04, DAUNT_VULN = 0.10, DAUNT_STUN = 0.8;
const SW_SUPPORT = ['cry', 'charge', 'wall', 'aegis', 'breath', 'daunt', 'stride', 'domain'];   // 三個流派各自的輔助技 + 四個劍士通用輔助技
Object.assign(SKILLS, {
  aegis: { name: '劍氣護體', school: '劍士', role: '輔助', free: true, icon: 'icon_sup_aegis.webp', desc: `每 ${BASE_CD.aegis} 秒在身上凝出一層 ${AEGIS_BASE} 點的臨時護盾（先扣這一層，不會疊加）`, ups: { cdr: 0.06, shield: 5 } },
  breath: { name: '調息', school: '劍士', role: '輔助', free: true, icon: 'icon_sup_breath.webp', desc: `受傷時每 ${BASE_CD.breath} 秒回復 4% 最大生命`, ups: { cdr: 0.06, heal: 0.01 } },
  daunt: { name: '威嚇', school: '劍士', role: '輔助', free: true, icon: 'icon_sup_daunt.webp', desc: `每 ${BASE_CD.daunt} 秒震懾半徑 160 內的敵人：定身 0.8 秒，並在 4 秒內多受 10% 傷害（頭目不會被定身）`, ups: { cdr: 0.06, area: 0.1, vuln: 0.03 } },
  stride: { name: '疾步', school: '劍士', role: '輔助', free: true, icon: 'icon_sup_stride.webp', desc: `每 ${BASE_CD.stride} 秒進入疾步狀態 3 秒：移動速度 +30%`, ups: { cdr: 0.06, dur: 0.5 } },
});
// 破軍劍客（三轉）專屬技能：三轉後才會出現在三選一，不需要天賦。三招各自延續一個流派：
//   天嵐（天嵐流，承接旋風流）、天墜劍（天劍流，承接劍氣流）放主動欄；劍域（天盾流，承接鐵壁流）放輔助欄。
const SKY_FALL = 0.45, DOMAIN_TIME = 5, DOMAIN_SLOW = 0.7, DOMAIN_VULN = 0.12;
const TEMPEST_TIME = 3.5, TEMPEST_TICK = 0.3, TEMPEST_SPEED = 120;
Object.assign(SKILLS, {
  tempest: { name: '天嵐', school: '天嵐流', role: '主攻', job3: true, icon: 'icon_tempest.webp', desc: `每 ${BASE_CD.tempest} 秒朝最近的敵人放出一道龍捲風，前進 ${TEMPEST_TIME} 秒；捲到的敵人每 ${TEMPEST_TICK} 秒受 ${BASE_DMG.tempest} 傷害，一般敵人還會被往中心吸`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, dur: 0.5 } },
  skyblade: { name: '天墜劍', school: '天劍流', role: '主攻', job3: true, icon: 'icon_skyblade.webp', desc: `每 ${BASE_CD.skyblade} 秒從天上落下 3 把天劍，各自砸向附近隨機一個敵人，落地時對半徑 70 內的敵人造成 ${BASE_DMG.skyblade} 傷害`, ups: { dmg: 0.2, cdr: 0.05, count: 1, area: 0.1 } },
  domain: { name: '劍域', school: '天盾流', role: '輔助', job3: true, icon: 'icon_domain.webp', desc: `每 ${BASE_CD.domain} 秒展開跟著自己的劍域 ${DOMAIN_TIME} 秒（半徑 200）：裡面的敵人緩速 30%，並多受 12% 傷害`, ups: { cdr: 0.06, area: 0.1, dur: 0.5, vuln: 0.03 } },
});
function domainR() { return 200 * G.st.area * (1 + G.skills.domain.b.area); }
// 終極技觸發加快的倍率：破軍劍客本身 15%，加上天賦「終極領悟」。
// 二轉、三轉的同系分支某個節點的加成總和：二轉分支每級 v2、三轉分支每級 v3。
function advSum(base, key, v2, v3) { return v2 * tl(base + '2', key) + v3 * tl(base + '3', key); }
function advOf(id, key) { const b = SKILL_BRANCH[id]; return b ? advSum(b, key, ADV_V[1][key], ADV_V[2][key]) : 0; }
function ultHaste(id) { return 1 + (G.P.job >= 2 ? 0.10 : 0) + advOf(id, 'ult'); }
// 每個職業自己的技能清單：skills 流派的十二張卡、support 輔助欄的順序、saint 三轉專屬技能。其他職業在自己的檔案裡加進來。
const CLS_ORDER = { swordsman: { skills: ['whirl', 'cry', 'whirlM', 'hurricane', 'wave', 'charge', 'waveM', 'cross', 'bash', 'wall', 'counter', 'will'], support: SW_SUPPORT, saint: ['tempest', 'skyblade', 'domain'] } };
const CLS_HOOK = {};   // 職業專屬的掛點：start 進地圖、skills 每格的技能、tick 每格的飛行物、draw 繪圖、stats 數值、hitMult 增傷
function clsOrder() { return CLS_ORDER[heroClass()] || CLS_ORDER.swordsman; }
function clsHook() { return CLS_HOOK[heroClass()]; }
function skillOrder() { return clsOrder().skills; }
function supportOrder() { return clsOrder().support; }
function saintSkills() { return clsOrder().saint; }
function activeOrder() { const o = clsOrder(); return o.active || (o.active = o.skills.concat(o.saint).filter(id => catOf(id) === '主動')); }
function enhOrder() { const o = clsOrder(); return o.enh || (o.enh = o.skills.filter(id => catOf(id) === '被動')); }
// 2026-11-29 技能重新分成三大類，各有自己的欄位：
//   （2026-12-03 起三類共用 4 格技能欄，下面的格數是舊制）
//   主動（技能欄 3 格，二轉後 4 格；普攻另外算）：迴旋斬、劍氣斬、盾擊，以及三招奧義。自己會出手造成傷害的招。
//   輔助（輔助欄 3 格）：戰吼、蓄力、鐵壁（要先有同流派的主動技，且天賦解鎖），加上四個不分流派的劍士輔助技。
//   被動（被動欄 5 格）：旋風精通、劍氣精通、反擊（流派被動，條件同上），加上六張通用被動與五張劍士被動。
// 原本主動、輔助、強化全擠在同一排 4 格技能欄，拿了輔助就少一招主動；分開後三類各自搭配。
function catOf(id) { const r = id === 'basic' ? '普攻' : SKILLS[id].role; return r === '輔助' ? '輔助' : r === '強化' ? '被動' : '主動'; }
function activeSlots() { return G.P.job >= 2 ? 5 : G.P.job ? 4 : 3; }
function ownedIn(cat) {
  const S = G.skills;
  return cat === '主動' ? activeOrder().filter(id => S[id]).length : cat === '輔助' ? supportOrder().filter(id => S[id]).length : enhOrder().filter(id => S[id]).length + Object.keys(G.passives).length;
}
// 2026-12-03 改版：普攻 1 格 + 共用 4 格（主動、輔助、被動全部擠在這 4 格，自己取捨），合計 5 格。原本是主動 3～5、輔助 3、被動 5 各自一排。
const SHARED_SLOTS = 4;
function ownedAll() { return ownedIn('主動') + ownedIn('輔助') + ownedIn('被動'); }
function slotsIn(cat) { return SHARED_SLOTS; }
// 天賦：三個流派的主攻熟練等級加總，會強化普攻。
function talSum(key) { let n = 0; for (const b of clsBranchIds()) n += tl(b, key); return n; }
const TAL_BASIC = 0.02;   // 三個流派的主攻熟練每級：普攻傷害 +2%
// 各流派的輔助節點、被動節點：這張輔助技／被動卡歸哪個流派管，就吃那個流派節點的加成。
function aidCd(id) { for (const b of clsBranchIds()) if (TAL_AID[b].includes(id)) return 1 - TAL_AID_CD * tl(b, 'aid') - advSum(b, 'aid', ADV_V[1].aid, ADV_V[2].aid); return 1; }
function psvUp(id) { for (const b of clsBranchIds()) if (TAL_PSV[b].includes(id)) return 1 + TAL_PSV_UP * tl(b, 'psv') + advSum(b, 'psv', ADV_V[1].psv, ADV_V[2].psv); return 1; }
const UP_LABEL = { dmg: '傷害', cdr: '冷卻縮減', area: '範圍', crit: '爆擊率', count: '數量', targets: '攻擊目標', range: '射程', knock: '擊退距離', shield: '護盾', power: '旋風每次傷害', side: '側面與後方劍氣傷害', def: '有護盾時防禦', heal: '破盾後回復量' };
UP_LABEL.heal = '回復量'; UP_LABEL.dur = '持續時間'; UP_LABEL.vuln = '敵人多受傷害';

// 卡片上的數字：有小數就寫一位，免得「9% → 9%」看起來沒變。
function num1(v) { return String(Math.round(v * 10 + 1e-6) / 10); }
function pct1(v) { return num1(v * 100) + '%'; }
const PASSIVES = {
  sharpen: { name: '鋒銳', icon: 'icon_passive_sharpen.webp', desc: '所有傷害 +10%', unit: v => `所有傷害 +${pct1(0.10 * v)}` },
  haste: { name: '迅捷', icon: 'icon_passive_haste.webp', desc: '攻擊速度與吟唱速度 +8%', unit: v => `攻擊速度 +${pct1(0.08 * v)}` },
  expand: { name: '擴張', icon: 'icon_passive_expand.webp', desc: '技能範圍 +8%', unit: v => `技能範圍 +${pct1(0.08 * v)}` },
  swift: { name: '疾步', icon: 'icon_passive_swift.webp', desc: '移動速度 +6%', unit: v => `移動速度 +${pct1(0.06 * v)}` },
  magnet: { name: '磁石', icon: 'icon_passive_magnet.webp', desc: '拾取範圍 +20%', unit: v => `拾取範圍 +${pct1(0.20 * v)}` },
  tough: { name: '堅韌', icon: 'icon_passive_tough.webp', desc: '最大生命 +10%，每秒回復 +0.2', unit: v => `最大生命 +${pct1(0.10 * v)}、每秒回復 +${(0.2 * v).toFixed(2)}` },
  // 劍士專屬的被動（2026-11-29 新增）：不分流派，和上面六張通用被動共用被動欄，自己搭配。
  // maxed：對應的數值已經到上限時回傳 true，那張升級卡就不再出現，免得抽到沒用的卡。
  edge: { name: '劍術修練', tag: '職業被動', icon: 'icon_passive_edge.webp', desc: '爆擊率 +4%', unit: v => `爆擊率 +${pct1(0.04 * v)}`, maxed: () => G.st.crit >= 0.6 },
  rend: { name: '破甲', tag: '職業被動', icon: 'icon_passive_rend.webp', desc: '爆擊傷害 +15%', unit: v => `爆擊傷害 +${pct1(0.15 * v)}`, maxed: () => G.st.critDmg >= 4 },
  thirst: { name: '血刃', tag: '職業被動', icon: 'icon_passive_thirst.webp', desc: '吸血 +0.8%（造成傷害時回復生命）', unit: v => `吸血 +${num1(0.8 * v)}%`, maxed: () => G.st.lifesteal >= 0.1 },
  iron: { name: '鋼鐵體魄', tag: '職業被動', icon: 'icon_passive_iron.webp', desc: '防禦 +4，魔法防禦 +2', unit: v => `防禦 +${num1(4 * v)}、魔法防禦 +${num1(2 * v)}` },
  evade: { name: '見切', tag: '職業被動', icon: 'icon_passive_evade.webp', desc: '迴避率 +3%', unit: v => `迴避率 +${pct1(0.03 * v)}`, maxed: () => G.st.dodge >= 0.4 },
  // 破軍劍客專屬的被動：三轉後才會出現。
  saintheart: { name: '劍心', tag: '破軍劍客被動', job3: true, cls: 'swordsman', icon: 'icon_passive_saintheart.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct1(0.03 * v)}、爆擊傷害 +${pct1(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 },
};
const PASSIVE_SLOTS = 5;   // 舊制的被動欄格數，2026-12-03 起不再使用（改看 SHARED_SLOTS）

// 道具（GDD §6.3）：只在這一局有效，各對應一個戰鬥數值。品階從 0 開始、沒有上限，數值 = base ×（品階 + 1）。
// 道具圖示還沒畫，先用色塊加一個字代替。
const ITEMS = {
  sword: { name: '長劍', glyph: '劍', color: '#c0563e', base: 0.06, text: v => `物理傷害 +${pct(v)}` },
  staff: { name: '法杖', glyph: '杖', color: '#7a5cc7', base: 0.06, text: v => `魔法傷害 +${pct(v)}` },
  lens: { name: '銳眼鏡片', glyph: '鏡', color: '#3d8ce6', base: 0.03, text: v => `爆擊率 +${pct(v)}` },
  dagger: { name: '短刃', glyph: '刃', color: '#b0453f', base: 0.15, text: v => `爆擊傷害 +${pct(v)}` },
  gloves: { name: '疾風手套', glyph: '套', color: '#3fa37a', base: 0.05, text: v => `攻擊速度 +${pct(v)}` },
  tome: { name: '咒文書', glyph: '書', color: '#5b6fc9', base: 0.05, text: v => `吟唱速度 +${pct(v)}` },
  orb: { name: '生命寶珠', glyph: '珠', color: '#d9534f', base: 20, text: v => `最大生命 +${Math.round(v)}` },
  ring: { name: '再生指環', glyph: '環', color: '#5cad42', base: 0.3, text: v => `每秒生命回復 +${v.toFixed(1)}` },
  armor: { name: '重甲', glyph: '甲', color: '#6f7480', base: 4, text: v => `防禦 +${Math.round(v)}` },
  robe: { name: '法袍', glyph: '袍', color: '#8a64b8', base: 4, text: v => `魔法防禦 +${Math.round(v)}` },
  cloak: { name: '幻影披風', glyph: '披', color: '#4a5a78', base: 0.02, text: v => `迴避率 +${pct(v)}` },
  emblem: { name: '守護聖徽', glyph: '徽', color: '#4da3d9', base: 15, text: v => `護盾 +${Math.round(v)}` },
  fang: { name: '血牙護符', glyph: '牙', color: '#9c2f3d', base: 0.01, text: v => `吸血 +${pct(v)}` },
  coin: { name: '幸運幣', glyph: '幣', color: '#d9a01f', base: 0.06, text: v => `掉落率 +${pct(v)}` },
  boots: { name: '疾風靴', glyph: '靴', color: '#2f9a9a', base: 0.03, text: v => `移動速度 +${pct(v)}` },
};
const ITEM_SLOTS = 4;   // 寶箱道具 4 格；畫面上第 5 格先鎖著，之後再設計
// 掉在地上、撿到立刻生效的東西。
const DROPS = {
  heal: { name: '回復藥水' },
  magnet: { name: '磁鐵', glyph: '磁', color: '#d9534f' },
  rage: { name: '狂暴藥劑', glyph: '狂', color: '#f28524' },
  gale: { name: '疾風藥劑', glyph: '風', color: '#2f9a9a' },
  guard: { name: '守護藥劑', glyph: '盾', color: '#4da3d9' },
};

// ---------- 小工具 ----------
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pct = v => Math.round(v * 100) + '%';
const fmtTime = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const images = {};
// 圖片分批載入（2026-12-04）：原本一開網頁就把 1,781 張圖（137 MB）全部要一遍，現在改成——
// 1. 開機時各檔案最上層叫的 img() 只是「登記」，排進背景佇列，等標題畫面出來後慢慢載（一次最多 LOAD_BG 張）。
// 2. 開機之後叫到的 img()（畫面真的要畫這張圖）立刻載，不排隊。
// 3. 進城鎮、進關卡時開一道「載入閘門」（gateOpen）：蓋上載入畫面、遊戲先不動，等這幾幀用到的圖都到齊才放行。
// _s：0 還沒開始載、1 載入中、2 結束（載好或放棄）。
const LOAD = { boot: true, q: [], bg: 0, gate: null }, LOAD_BG = 4, LOAD_GATE_MAX = 20;
function loadStart(i, bg) {
  let tries = 0; i._s = 1; if (bg) LOAD.bg++;
  const end = () => { i._s = 2; if (bg) { LOAD.bg--; loadPump(); } };
  i.onload = end;
  // 瀏覽器偶爾會因為同時連線太多而放棄其中幾張；失敗的隔一下再試，最多 4 次。
  i.onerror = () => { i._e = 1; if (tries++ < 4) setTimeout(() => { i.src = ASSET + i._f + '?retry=' + tries; }, 600 * tries + Math.random() * 400); else end(); };
  i.src = ASSET + i._f;
}
function loadPump() {
  if (LOAD.boot || LOAD.gate || LOAD.hold) return;   // 閘門開著、或剛打開的面板還有圖沒到的時候，把頻寬讓給眼前要用的圖
  while (LOAD.bg < LOAD_BG && LOAD.q.length) { const i = LOAD.q.shift(); if (i._s === 0) loadStart(i, true); }
}
function img(file) {
  let i = images[file];
  if (!i) { i = images[file] = new Image(); i._f = file; i._s = 0; if (LOAD.boot) { LOAD.q.push(i); return i; } }
  if (i._s < 2 && !LOAD.boot) { if (i._s === 0) loadStart(i, false); if (LOAD.gate) LOAD.gate.set.add(i); }
  return i;
}
// 排到背景預載的最前面（還沒開始載的才排）：等一下很可能會用到、但現在還不用馬上畫的圖。
function loadSoon(files) {
  for (const f of [...files].reverse()) { let i = images[f]; if (!i) { i = images[f] = new Image(); i._f = f; i._s = 0; } if (i._s === 0) { const k = LOAD.q.indexOf(i); if (k >= 0) LOAD.q.splice(k, 1); LOAD.q.unshift(i); } }
  loadPump();
}
// 載入閘門：files 是「等一下會用到、但頭幾幀還畫不到」的圖（例如還沒出場的敵人）；畫得到的圖會自己被 img() 記進來。
function gateOpen(files, label) {
  LOAD.gate = { set: new Set(), t: 0, quiet: 0, n: 0 };
  for (const f of files || []) if (f) img(f);
  $('loading-text').textContent = label || '載入中';
  $('loading-fill').style.width = '0%';
  $('loading').classList.remove('hidden');
}
function gateTick(dt) {
  const g = LOAD.gate; if (!g) return;
  let left = 0; for (const i of g.set) if (i._s < 2 && !i._e) left++;   // 載失敗過的不讓它卡住閘門，背後繼續重試
  g.t += dt; g.n++;
  g.quiet = left ? 0 : g.quiet + 1;
  $('loading-fill').style.width = (g.set.size ? Math.round((g.set.size - left) / g.set.size * 100) : 100) + '%';
  if ((g.quiet >= 3 && g.n >= 4) || g.t > LOAD_GATE_MAX) { LOAD.gate = null; $('loading').classList.add('hidden'); loadPump(); }
}
// 這一關會出場的東西：地面、擺設、貼花、敵人（含頭目叫出來的）、所有特效與掉落物。
function stageFiles() {
  const sd = stageData(), out = [sd.ground];
  if (SAVE.pet && PETS[SAVE.pet]) out.push(petIcon(SAVE.pet));   // 出戰寵物目前階段的圖（進化後的圖不在開機清單裡）
  if (sd.mapPrefix) { for (const k in MAP_PROPS) out.push(MAP_PROPS[k].file.replace(/^map_/, sd.mapPrefix)); for (const k in MAP_DECALS) out.push(MAP_DECALS[k].replace(/^map_/, sd.mapPrefix)); }
  else { for (const k in MAP_PROPS) out.push(MAP_PROPS[k].file); for (const k in MAP_DECALS) out.push(MAP_DECALS[k]); }
  let txt = JSON.stringify(sd) + (G && G.trial ? JSON.stringify(TR()) : '');
  const kinds = new Set();
  for (let pass = 0; pass < 2; pass++) for (const k in ENEMIES) if (!kinds.has(k) && txt.includes('"' + k + '"')) { kinds.add(k); txt += JSON.stringify(ENEMIES[k]); }
  for (const k of kinds) { const an = ANIMS[ENEMIES[k].sprite]; for (const a in an || {}) out.push(an[a].file); }
  for (const f in images) if (/^(fx_|pickup_|drop_|chest_|item_|gold_)/.test(f)) out.push(f);
  return out;
}
const ready = i => i.complete && i.naturalWidth > 0;
function expToNext(level) { return Math.floor(5 + 5 * level + 0.5 * level * level); }
function angleDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); }

// ---------- 局內設定（會記在瀏覽器裡） ----------
// speed 遊戲速度；minQ 裝備撿取門檻（低於這個品階的裝備撿到時直接換成分解金幣）；
// compact 精簡掉落（附近的經驗寶石與金幣合併成一顆，地上比較乾淨）。
const OPTS = { speed: 1, minQ: 0, compact: false, miniLocal: false, dmg: true };
try { Object.assign(OPTS, JSON.parse(localStorage.getItem('rpgs_opts') || '{}')); } catch (e) { /* 讀不到就用預設值 */ }
if (![1, 1.5, 2].includes(OPTS.speed)) OPTS.speed = 1;
if (!(OPTS.minQ >= 0 && OPTS.minQ <= 3)) OPTS.minQ = 0;
function saveOpts() { try { localStorage.setItem('rpgs_opts', JSON.stringify(OPTS)); } catch (e) { /* 存不了就只在這次有效 */ } }
const PICK_LABEL = ['全部', '優良以上', '精良以上', '稀有以上'];

// ---------- 狀態 ----------
const canvas = $('game'), ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let scene = 'title';          // title, town, run
let mode = 'title';           // title, town, play, cards, modal, over
let panelReturn = 'play';     // 關掉對話框後回到哪個模式
let G = null;                 // 一局的狀態
let zoom = 1, viewScale = 1;
const keys = {};
const mouse = { down: false, x: 0, y: 0 };
let slotsDirty = true;

function newGame() {
  const gear = gearBonus();   // 裝備、卡片、寵物的加成，進地圖時就定下來
  const P = {
    x: 0, y: 0, r: 12, facing: 1, dirX: 1, dirY: 0,
    attrs: Object.fromEntries(Object.keys(BASE_ATTRS).map(k => [k, jobBaseAttr(k) + (SAVE.alloc[k] || 0) + (gear.attrs[k] || 0)])),
    level: 1, exp: 0, hp: 0, shield: 0, extraShield: 0, job: jobTier(), 
    invuln: 0, sinceHit: 99, moving: false, animT: 0, atkT: 9, hurtT: 9, dead: false, deadT: 0,
    target: null, charged: false,
  };
  G = {
    P, t: Number(params.get('t')) || 0, kills: 0,
    enemies: [], gems: [], drops: [], golds: [], chests: [], shots: [], waves: [], fx: [], nums: [], blasts: [],
    // 進地圖時帶著當下的天賦與永久強化，中途不會變。
    banishes: 2, banished: new Set(),
    tal: JSON.parse(JSON.stringify(SAVE.talents)), perm: Object.assign({}, SAVE.perm), rerolls: PERM_REROLL[SAVE.perm.reroll] || 0, branchGot: {},
    rings: [], parts: [], bolts: [], fissures: [], shocks: [], blades: [], shake: 0, flash: 0,
    ghosts: [], tornadoes: [], meteors: [], frost: [], spikes: [], frostT: 0,
    dmgTotal: 0, dmgB: new Array(10).fill(0), dmgBi: Math.floor((Number(params.get('t')) || 0) * 2), t0: Number(params.get('t')) || 0,
    bossT: 0, hazards: [], hazardT: 0, lastHeal: Number(params.get('t')) || 0, lastMagnet: 0,
    gear, loot: [], got: { equips: [], cards: [], eggs: [], stones: 0 }, pet: SAVE.pet, petPos: { x: -34, y: 8, flip: false },
    gold: 0, items: {}, chestOpens: 0, chestTwice: true, buffs: { rage: 0, gale: 0, wind: 0, domain: 0 }, skyblades: [], twisters: [], reborn: false, look: heroLook(), windKills: 0, whirlHits: 0, gusts: [], lsT: 0, lsLeft: 0,
    skills: { basic: mkSkill() }, passives: {}, pending: 0,
    spawnT: 0, eliteNext: 90, scheduleIdx: 0, bossOut: false, boss: null, won: false,
    god: params.get('god') === '1',
    diff: diffClean(SAVE.diff), saveT: 0, stage: nextStage,
    pools: [], pulses: [], beams: [], cages: [], quakes: [], beat: { t: 0, on: 0 }, push: { x: 0, y: 0 }, wind: { state: 'idle', t: 0, ang: 0 },
  };
  // 星座：平常帶著存檔綁的那一個（從第 1 階開始）；試煉副本裡不帶星座、固定用預設的蝕病濃度、不帶寵物。
  G.trial = pendingTrial; pendingTrial = null; G.trialHits = 0; G.starT = 0;
  G.sign = !G.trial && SAVE.star && STARS[SAVE.star] && !STARS[SAVE.star].soon ? { id: SAVE.star, tier: 0 } : null;
  if (G.trial) { G.stage = 0; G.diff = diffClean({}); G.pet = null; }
  starStart();
  if (mapCells && mapForTrial !== !!G.trial) { mapCells = null; mapThumb = null; }   // 進出試煉場：擺設重排
  G.rw = diffReward(G.diff);
  const SCHEDULE = stageData().schedule;
  while (G.scheduleIdx < SCHEDULE.length && SCHEDULE[G.scheduleIdx].time < G.t) G.scheduleIdx++;
  G.eliteNext = 90 / G.diff.elite;
  while (G.eliteNext < G.t) G.eliteNext += 90 / G.diff.elite;
  G.skills.talent = mkSkill();
  if (clsHook() && clsHook().start) clsHook().start();
  if (tl('whirl', 'headstart') >= 1) {
    const w = G.skills.whirl = mkSkill(); G.branchGot.whirl = true;
    if (tl('whirl', 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
  }
  P.extraShield = Math.max(P.extraShield || 0, 25 * tl('wall', 'headstart'));   // 職業的 start 可能已經給過（法師的開場冰甲）
  G.st = computeStats();
  P.hp = G.st.maxHp;
  const lv = Number(params.get('lv')) || (G.trial ? TR().cards || TRIAL_CARDS : 0);   // 試煉：開場先選幾張卡
  for (let i = 1; i < lv; i++) { P.level++; G.pending++; }
  recalc();
  slotsDirty = true;
}
function mkSkill() { return { n: 0, m: 0, ult: false, level: 1, b: { dmg: 0, cdr: 0, area: 0, crit: 0, count: 0, targets: 0, range: 0, pierce: 0, aspd: 0, far: 0, burn: 0, stack: 0, knock: 0, dur: 0, vuln: 0, shield: 0, power: 0, side: 0, def: 0, heal: 0 }, cd: 0, dealt: 0, picks: {} }; }

function passive(id) { return G.passives[id] ? G.passives[id].val * psvUp(id) : 0; }
function itemValue(id, tier) {
  if (tier === undefined) { if (!G.items[id]) return 0; tier = G.items[id].tier; }
  return ITEMS[id].base * (tier + 1);
}
// 天賦：某個分支某個節點點了幾級。
function tl(branch, key) { return (G.tal[branch] && G.tal[branch][key]) || 0; }
// 天賦專長（甲、乙與進階）對某個戰鬥數值的總加成。
function talentStat(stat) {
  if (stat === 'shield') return 5 * tl('wall', 'specA');   // 鐵衛
  return 0;
}
// 天賦給某張卡的傷害加成（主攻熟練、流派精通；反擊精通算強化卡的效果）。
function talentDmg(id) {
  if (id === 'basic') return TAL_BASIC * talSum('mastery');
  const b = SKILL_BRANCH[id]; if (!b) return 0;
  let v = BRANCHES[b].main === id ? 0.04 * tl(b, 'mastery') + advOf(id, 'power') : id === 'counter' ? talentEff(id) : 0;
  if (!ULT_FAST.has(b) && ['main', 'support', 'enhance', 'ult'].some(k => hasUlt(BRANCHES[b][k]))) v += advSum(b, 'ult', ADV_V[1].ultDmg, ADV_V[2].ultDmg);   // 終極技沒有間隔可以縮的流派：改加這一系的傷害
  // 風暴之心：每持有一張旋風流的卡，旋風流的傷害提高。
  if (b === 'whirl' && tl('whirl', 'bmastery')) v += 0.015 * tl('whirl', 'bmastery') * Math.min(4, ['whirl', 'cry', 'whirlM', 'hurricane'].filter(k => G.skills[k]).length);
  return v;
}
// 天賦給輔助卡、強化卡的效果加成。
function talentEff(id) {
  const b = SKILL_BRANCH[id]; if (!b) return 0;
  const key = BRANCHES[b].support === id ? 'support' : BRANCHES[b].enhance === id ? 'enhance' : null;
  return key ? 0.05 * tl(b, key) : 0;
}
// 天賦依目標狀態給的增傷（鷹眼、弱點洞悉、先手、一點突破），乘在算好的傷害上。
function talentHitMult(e, id) {
  const P = G.P;
  let m = 1;
  if (tl('wave', 'specA') && Math.hypot(e.x - P.x, e.y - P.y) >= 200) m += 0.03 * tl('wave', 'specA');
  if (tl('wave', 'headstart') && e.hp >= e.maxHp) m += 0.15 * tl('wave', 'headstart');
  if (id === 'wave' && (e.elite || e.rank)) m += 0.06 * tl('wave', 'bmastery');
  m += starHit(e);   // 星座
  const h = clsHook(); if (h && h.hitMult) m += h.hitMult(e, id);
  if (e.vulnT > 0) m *= 1 + e.vuln;
  return m;
}
// 迴旋斬的每一下：離心力（外圈增傷）、風壓（緩速），並計數給疾旋用。
function whirlHit(e, base, r) {
  const P = G.P, outer = Math.hypot(e.x - P.x, e.y - P.y) > r * 0.6;
  hitEnemy(e, base, 'whirl', false, outer ? 0.12 * tl('whirl', 'expand') : 0);
  G.whirlHits++;
  const sl = tl('whirl', 'specB');
  if (sl && !e.dead) { e.slowT = 1.5; e.slowK = 1 - 0.1 * sl; }
}
// 迴旋斬施放之後：疾旋、連環旋、殘風。
function whirlAfter(s, r) {
  s.cd *= 1 - 0.01 * tl('whirl', 'haste') * Math.min(10, G.whirlHits);
  if (!s.echoed && Math.random() < 0.08 * tl('whirl', 'specA2')) { s.cd = 0.22; s.echoed = true; G.nums.push({ x: G.P.x, y: G.P.y - 70, text: '連環旋', color: '#7ff0d8', t: 0, loot: true }); }
  else s.echoed = false;
  if (tl('whirl', 'specB2')) G.gusts.push({ x: G.P.x, y: G.P.y, r, t: 0, dur: 2, tick: 0.5, ratio: 0.15 * tl('whirl', 'specB2') });
}
function computeStats() { const st = computeStatsBase(), h = clsHook(); if (h && h.stats) h.stats(st); starStats(st); spStats(st); return st; }
function computeStatsBase() {
  const P = G.P, a = P.attrs, pm = G.perm, ts = talentStat;
  // 戰鬥等級每升一級，所有傷害 +2%（最大生命另外 +5，見 maxHp）。
  // 三轉天嵐流的「劍魂共鳴」算在所有傷害裡。
  const trait = (P.job >= 2 ? 0.20 : P.job ? 0.15 : 0.10) + LEVEL_DAMAGE * (P.level - 1) + 0.015 * tl('whirl3', 'extra') * ownedIn('主動');
  const it = itemValue, gs = k => G.gear.stats[k] || 0;
  return {
    phys: a.strength * 0.02 + trait + 0.10 * passive('sharpen') + it('sword') + PERM_PER.attack * pm.attack + gs('phys'),
    magic: a.intelligence * 0.02 + a.spirit * 0.005 + trait + 0.10 * passive('sharpen') + it('staff') + PERM_PER.attack * pm.attack + gs('magic'),
    crit: Math.min(0.6, a.agility * 0.01 + 0.04 * passive('edge') + 0.03 * passive('saintheart') + advSum('wave', 'stat', ADV_STAT.wave[1], ADV_STAT.wave[2]) + it('lens') + ts('crit') + gs('crit') + (P.focus ? 0.08 * tl('wave', 'affinity') : 0)),
    critDmg: Math.min(4, 2 + 0.15 * passive('rend') + 0.10 * passive('saintheart') + 0.06 * tl('wave2', 'sig') + 0.08 * tl('wave3', 'extra') + it('dagger') + ts('critDmg') + gs('critDmg')),
    atkSpeed: Math.min(2, a.agility * 0.01 + 0.08 * passive('haste') + (P.job >= 2 ? 0.10 : P.job ? 0.05 : 0) + advSum('whirl', 'stat', ADV_STAT.whirl[1], ADV_STAT.whirl[2]) + it('gloves') + ts('atkSpeed') + gs('atkSpeed') + (P.moving ? 0.03 * tl('whirl', 'specA') : 0) + (G.buffs.rage > 0 ? 0.3 : 0)),
    maxHp: (60 + a.constitution * 10 + 5 * (P.level - 1) + it('orb') + ts('maxHp') + gs('maxHp')) * (1 + 0.10 * passive('tough') + PERM_PER.hp * pm.hp + advSum('wall', 'stat', ADV_STAT.wall[1], ADV_STAT.wall[2])),
    regen: 0.2 + a.constitution * 0.05 + 0.2 * passive('tough') + it('ring') + gs('regen'),
    def: a.strength + 4 * passive('iron') + 3 * tl('wall2', 'sig') + 2 * tl('wall3', 'stat') + it('armor') + ts('def') + gs('def'), mdef: a.spirit + 2 * passive('iron') + it('robe') + gs('mdef'),
    dodge: Math.min(0.4, a.luck * 0.01 + 0.03 * passive('evade') + it('cloak') + gs('dodge')),
    drop: Math.min(1.5, a.luck * 0.02 + it('coin') + gs('drop')),
    speed: 200 * (1 + 0.06 * passive('swift') + 0.03 * tl('whirl2', 'sig') + it('boots') + PERM_PER.speed * pm.speed + gs('speed') + (G.buffs.wind > 0 ? 0.10 * tl('whirl', 'affinity') : 0) + (G.buffs.gale > 0 ? 0.3 : 0) + (G.afxT && G.afxT.gale > 0 ? afx('gale') * fzGaleMult() : 0) + fzSpeed()),
    area: (1 + 0.08 * passive('expand')) * (P.job >= 2 ? 1.10 : P.job ? 1.05 : 1),
    pickup: 60 * (1 + 0.20 * passive('magnet') + PERM_PER.pickup * pm.pickup) * (1 + afx('scavenge') + (fz('引力') ? 0.20 : 0)),
    shieldMax: (G.skills.wall ? (20 + G.skills.wall.b.shield) * (1 + talentEff('wall')) : 0) + it('emblem') + ts('shield') + gs('shield'),
    lifesteal: Math.min(0.1, 0.008 * passive('thirst') + it('fang') + gs('lifesteal')),
  };
}
// 數值有變動時重算；最大生命變多時，目前生命補上同樣的量。
function recalc() {
  const old = G.st, st = computeStats();
  if (st.maxHp > old.maxHp) G.P.hp += st.maxHp - old.maxHp;
  if (st.shieldMax > old.shieldMax) G.P.shield += st.shieldMax - old.shieldMax;
  G.P.hp = Math.min(G.P.hp, st.maxHp);
  G.st = st;
}

// ---------- 傷害 ----------
function cooldown(id) {
  const s = G.skills[id];
  const sup = aidCd(id) * (SKILL_BRANCH[id] && BRANCHES[SKILL_BRANCH[id]].main === id ? 1 - advOf(id, 'tempo') : 1);
  const v = Math.max(BASE_CD[id] * CD_FLOOR, BASE_CD[id] * sup * (1 - afx('charge')) * fzCdMult() * (1 - Math.min(CDR_CAP, s.b.cdr)) / (1 + G.st.atkSpeed));   // 後綴「蓄能」
  return id === 'basic' ? v : Math.max(v, cdFloor(id));
}
// 同一招兩次放出去的間隔（冷卻＋吟唱）不能比普攻快。冷卻縮減、天賦可以把冷卻縮到這條線為止。
function cdFloor(id) { return Math.max(0.05, cooldown('basic') - (castable(id) ? castTime(id) : 0)); }
// 這一招的冷卻已經到底了（再拿冷卻卡也不會更快）。
function cdMaxed(id) { return G.skills[id].b.cdr >= CDR_CAP || cooldown(id) <= BASE_CD[id] * CD_FLOOR + 0.02 || (id !== 'basic' && cooldown(id) <= cdFloor(id) + 0.02); }
const MOD_DMG = { bonespear: 'boneM', judgehammer: 'twinhammer', iai: 'issen', thornmail: 'thornM', wraithbolt: 'wraithM' };   // 這幾張強化卡升級加的傷害，算在它強化的那一招上
function rollDamage(base, id, forceCrit, extra) {
  const s = G.skills[id], st = G.st, md = G.skills[MOD_DMG[id]];
  if (md) extra = (extra || 0) + md.b.dmg;
  const crit = forceCrit || Math.random() < Math.min(0.6, st.crit + s.b.crit);
  const v = base * (1 + st.phys) * (1 + s.b.dmg + (extra || 0) + talentDmg(id)) * (crit ? st.critDmg : 1);
  return { v, crit };
}
// 命中隻數：範圍招沒有上限，範圍內有幾隻就打幾隻（2026-12-29）。
// 只有單體招（會穿透的飛行物）有上限：一次出手（0.25 秒內算同一次）一開始 1 隻，靠「穿透」卡加。頭目一定打得到、不佔名額。
// 超過上限時打最近的：敵人陣列在 update 開頭照離自己的距離排過。
const HIT_BURST = 0.25;
function hitSingle(id) { const u = SKILLS[id] && SKILLS[id].ups; return !!u && u.pierce !== undefined; }
const HIT_PIERCE1 = { volley: 1, sbwave: 1, coinshot: 1 };   // 說明寫「可穿透 1 個敵人」的招：一開始就能打到 2 隻
function hitBase(id) { return hitSingle(id) ? 1 + (HIT_PIERCE1[id] || 0) : 3; }
// 「穿透」卡、天賦與星座多給的隻數（舊存檔的局可能還帶著以前「攻擊目標」卡的隻數）。
function hitMore(id) { const s = G.skills[id]; return (s ? (hitSingle(id) ? s.b.pierce || 0 : s.b.targets || 0) : 0) + starCap(id); }
// 每一發（每一下）本來就只打得到固定隻數的招，寫真正的數字，不能跟範圍招一樣寫 3。
const HIT_NAMED = { shadowbury: 5, skybolt: 6, timeprison: 6, windarrow: 6, barrage: 12, fangdance: 12, senjin: 8, hookstorm: 16 };   // 說明裡寫明「幾個敵人／幾支」的招
function hitStart(id) {
  const S = G.skills, n = (k, base) => S[k] ? base + (S[k].b.count || 0) : 0;
  if (id === 'wave') return S.waveM ? 3 : 1;
  if (id === 'beartrap') return S.trapM ? 3 : 1;
  if (id === 'volley') return hitBase(id) + rgPierce();   // 神射手起：箭多穿透 1 個
  if (id === 'drone') return 1 + (S.droneM ? 1 + S.droneM.b.pierce : 0);
  if (id === 'chain') return 4 + n('chain', 0) + n('boltM', 2);
  if (id === 'curse') return 2 + n('contagion', hasUlt('contagion') ? 3 : 1);
  if (HIT_NAMED[id]) return HIT_NAMED[id] + n(id, 0);
  if (['mgturret', 'raise', 'corpse', 'shade', 'ghostgate'].includes(id)) return 1;
  return hitBase(id);
}
// 說明、卡片上寫的「一次最多打到幾隻」。
function hitShown(id) { return hitStart(id) + hitMore(id); }
// 真正的上限：多發的招，每多一發就多一個名額，不然多出來的那發會打不到人。
// 其他卡片讓這一招多放出來的發數。
function hitExtraShots(id) {
  const S = G.skills, n = k => S[k] ? S[k].b.count || 0 : 0;
  if (id === 'volley') return S.multi ? (hasUlt('multi') ? 4 : 2) : 0;
  if (id === 'timebolt') return S.accelM ? (hasUlt('accelM') ? 7 : 3) + n('accelM') : 0;
  if (id === 'bonespear') return (S.boneM ? (hasUlt('boneM') ? 4 : 2) : 0) + (S.boneprison ? 1 : 0);
  if (id === 'quakeslash') return S.quakeM ? 2 : 0;
  if (id === 'hooksweep') return (S.hookM ? 2 : 0) + (S.chainhook ? 2 + n('chainhook') : 0) + (hasUlt('hooksweep') ? 7 : 0);
  if (id === 'coinshot') return S.coinM ? (hasUlt('coinM') ? 7 : 3) : 0;
  if (id === 'risesword') return (S.riseM ? 1 : 0) + (hasUlt('risesword') ? 2 : 0);
  return 0;
}
// 一次落下好幾個爆炸的招，每個爆炸各算各的名額：爆炸前先呼叫這個。
function hitFresh(id) { if (G.hitN) delete G.hitN[id]; }
// 說明、卡片上要不要寫「一次最多打到幾隻」。
// 只有單體招，以及「挑幾隻、跳幾隻」的招才寫；範圍招範圍內全部打得到，不寫。
const HIT_PICK = new Set(['chain', 'skybolt', 'curse', 'holychain', ...Object.keys(HIT_NAMED)]);
function hitCounted(id) { return id !== 'basic' && !SKILLS[id].noCap && (hitSingle(id) || HIT_PICK.has(id)); }
function hitCap(id) {
  if (id === 'curse') return hitBase(id) + hitMore(id);   // 詛咒只有「爆炸」會佔名額：蔓延多選的目標數不能連爆炸能炸到的隻數一起加
  const s = G.skills[id], shots = s && id !== 'chain' && !HIT_NAMED[id] ? (s.b.count || 0) + (id === 'wave' && G.skills.cross ? 3 : 0) : 0;
  return Math.max(hitBase(id), hitStart(id)) + hitMore(id) + shots + hitExtraShots(id);
}
function hitAllowed(e, id) {
  if (id === 'basic' || !SKILLS[id] || SKILLS[id].noCap || !hitSingle(id) || e.rank || G.hitFree) return true;   // hitFree：持續傷害的結算、附帶的落雷，不算在這一招的名額裡
  const key = G.hitKey && G.hitKey.startsWith(id + ':') ? G.hitKey : id;   // hitKey（招式:名稱）：留在地上的附帶傷害另外算名額，不搶本體的
  const all = G.hitN || (G.hitN = {}), h = all[key] || (all[key] = { t: -9, set: new Set() });
  if (G.t - h.t > HIT_BURST) { h.t = G.t; h.set.clear(); }
  if (h.set.has(e)) return true;
  if (h.set.size >= hitCap(id)) return false;
  h.set.add(e); return true;
}
// 敵人頭上的傷害數字。燃燒、地面這種一下不到 1 點的小傷害，同一隻敵人累積到 1 點才跳一次，不會出現 0。
const numRest = new WeakMap();
function hitNum(e, v, crit) {
  const x = e.x + rand(-6, 6), sum = v + (numRest.get(e) || 0);
  if (sum < 1) { numRest.set(e, sum); return; }
  numRest.delete(e);
  G.nums.push({ x, y: e.y - e.h * 0.7, v: Math.round(sum), crit, t: 0 });
}
function hitEnemy(e, base, id, forceCrit, extra) {
  if (e.dead || e.under) return;   // 鑽在地下的打不到
  if (!hitAllowed(e, id)) return;
  const combo = afxCombo(e);   // 後綴「連擊」：數到了，這一下傷害加成
  const d = rollDamage(base, id, forceCrit, extra);
  SFX.play(d.crit ? 'crit' : 'hit');
  d.v *= talentHitMult(e, id) * starHitMult(e) * afxHitMult(e) * fzHitMult(e, d, id) * spHitMult(e) * (combo ? 1 + AFFIX_COMBO_BONUS : 1);
  if (d.crit && tl('wave', 'specB')) { e.vulnT = 3; e.vuln = 0.05 * tl('wave', 'specB'); }   // 弱點洞悉
  e.hp -= d.v; e.hurtT = 0;
  G.skills[id].dealt += d.v;
  // 輸出統計：總傷害，以及最近 5 秒（每半秒一格，共 10 格）。
  G.dmgTotal += d.v;
  const bi = Math.floor(G.t * 2);
  if (bi !== G.dmgBi) { for (let k = Math.max(G.dmgBi + 1, bi - 9); k <= bi; k++) G.dmgB[k % 10] = 0; G.dmgBi = bi; }
  G.dmgB[bi % 10] += d.v;
  hitNum(e, d.v, d.crit);
  // 吸血：每秒回復的量不超過最大生命的 10%。
  if (G.st.lifesteal > 0 && G.lsLeft > 0) {
    const heal = Math.min(d.v * G.st.lifesteal, G.lsLeft);
    G.lsLeft -= heal;
    const over = G.P.hp + heal - G.st.maxHp; if (over > 0) starOverheal(over);
    G.P.hp = Math.min(G.st.maxHp, G.P.hp + heal);
  }
  starAfterHit(e, d);
  afxAfterHit(e, d, combo);
  fzAfterHit(e, d, combo);   // 後綴合成
  spAfterHit(e, d);
  if (e.hp <= 0) killEnemy(e, true);
  return d;
}
// ---------- 後綴（2026-12-03；定義在 meta.js 的 AFFIX）----------
// 進地圖時 gearBonus 已經把身上的後綴整理成 G.gear.afx（同名只留最強的）。這裡是每一種的效果與畫面特效。
// 後綴自己造成的傷害（點燃、跳電）走 afxDamage，不經過 hitEnemy，所以不會再觸發別的後綴、也不吃爆擊。
const AFX_NONE = {};
function afxOf() { return (G && G.gear && G.gear.afx) || AFX_NONE; }
function afx(id) { return afxOf()[id] || 0; }
function afxT() { return G.afxT || (G.afxT = { gale: 0, side: 0, guardCd: 0, recoilCd: 0, aura: 0, step: 0, mark: 0, zap: 0 }); }
function afxDamage(e, v) {
  if (e.dead || e.under || !(v > 0)) return;
  e.hp -= v; e.hurtT = 0;
  G.dmgTotal += v; G.afxDealt = (G.afxDealt || 0) + v;
  const bi = Math.floor(G.t * 2);
  if (bi !== G.dmgBi) { for (let k = Math.max(G.dmgBi + 1, bi - 9); k <= bi; k++) G.dmgB[k % 10] = 0; G.dmgBi = bi; }
  G.dmgB[bi % 10] += v;
  hitNum(e, v, false);
  if (e.hp <= 0) killEnemy(e, true);
}
// 連擊：每命中 N 次，下一次命中傷害加成。
function afxCombo(e) {
  const n = afx('combo'); if (!n) return false;
  return fzCombo(e, n);   // 計數在 fuse.js（合成後綴會改怎麼數）
}
// 處決、獵首、閃身：這一下的傷害倍率。
function afxHitMult(e) {
  const ax = afxOf(); let m = 1;
  e.afLow = !!ax.execute && (e.hp < e.maxHp * fzLowTh() || fzForceLow(e));
  if (e.afLow) m += ax.execute;
  if (ax.hunter && (e.elite || e.rank)) m += ax.hunter;
  if (ax.sidestep && afxT().side > 0) m += ax.sidestep;
  return m;
}
function afxAfterHit(e, d, combo) {
  const ax = afxOf(), T = afxT(), cy = e.y - e.h * 0.5;
  if (combo) { addRing(e.x, cy, 6, 54, 0.28, AFFIX.combo.color, 5); addParts(e.x, cy, 12, AFFIX.combo.color, 300, 0.4, 4); addParts(e.x, cy, 4, '#fff', 180, 0.3, 3); }
  if (e.afLow && e.hp <= 0) { addRing(e.x, cy, 4, 40, 0.25, AFFIX.execute.color, 6); addParts(e.x, cy, 10, AFFIX.execute.color, 320, 0.4, 4); }   // 處決：被這一下收掉
  if (ax.hunter && (e.elite || e.rank) && G.t - T.mark > 0.35) { T.mark = G.t; addRing(e.x, cy, e.r + 26, e.r + 6, 0.3, AFFIX.hunter.color, 3); addParts(e.x, cy, 4, AFFIX.hunter.color, 160, 0.3, 3); }   // 獵首：往內收的準星
  if (ax.thunder && Math.random() < AFFIX_PROC.thunder * fzProc('thunder', e)) afxChain(e, d.v, fz('雷暴') ? 4 : 2, 0);
  if (e.hp <= 0) return;   // 點燃、緩速只對還活著的有用；跳電在上面，收掉敵人的那一下也會跳
  if (ax.blaze && Math.random() < AFFIX_PROC.blaze * fzProc('blaze', e)) afxIgnite(e, d.v * ax.blaze);
  if (ax.frost && Math.random() < AFFIX_PROC.frost) afxChill(e);
}
// 跳電、點燃、緩速、反震、守護、加速的本體都在 fuse.js（afxChain、afxIgnite、afxChill、afxRecoil、afxGuard、afxGale）：合成後綴會改它們的行為。
// 受傷前：不屈的減傷。
function afxHurtMult() {
  const v = afx('unyield'), P = G.P, m = fzHurtMult();
  if (!v || P.hp >= G.st.maxHp * fzUnyTh()) return m;
  addRing(P.x, P.y - 20, 46, 24, 0.3, AFFIX.unyield.color, 6, false); addParts(P.x, P.y - 24, 6, AFFIX.unyield.color, 160, 0.35, 4);
  return m * (1 - v - fzUnyMore());
}
// 受傷後（還活著）：反震（震退加暈眩）、守護護盾。
function afxHurt() {
  const ax = afxOf(), T = afxT();
  if (T.shHad && G.P.extraShield <= 0) {   // 護盾被這一下打破（要在守護把盾補回來之前看）
    T.shPrev = 0;
    if (fz('震盾')) afxRecoil({ free: true });
    if (fz('電網')) fzNear(G.P.x, G.P.y, 280, 6, fzBolt);
  }
  if (ax.recoil && T.recoilCd <= 0) afxRecoil();
  if (ax.guard && T.guardCd <= 0) afxGuard();
  fzHurt();
}
// 迴避成功：閃身。
function afxDodge() {
  fzDodged();
  if (!afx('sidestep')) return;
  const P = G.P; afxT().side = AFFIX_SIDE_TIME * (fz('殘影') ? 2 : 1);
  addRing(P.x, P.y - 20, 20, 80, 0.35, AFFIX.sidestep.color, 6); addParts(P.x, P.y - 24, 12, AFFIX.sidestep.color, 260, 0.4, 4);
}
// 生命歸零：甦生（每場一次）。
function afxRevive() {
  const v = afx('revive'), P = G.P;
  if (!v) return false;
  const k = fzReviveKind();   // 第一次是 1；輪迴、贖命、天佑能再站起來
  if (!k) return false;
  P.hp = G.st.maxHp * (k < 0 ? 0.1 : v * k); P.invuln = 2; banner(k < 0 ? '天佑！' : '甦生！'); SFX.play('holy'); shake(6); G.flash = Math.max(G.flash, 0.3);
  addRing(P.x, P.y, 20, 240, 0.7, AFFIX.revive.color, 10); addRing(P.x, P.y, 10, 150, 0.5, '#fff', 5); addParts(P.x, P.y - 20, 30, AFFIX.revive.color, 300, 0.9, 5);
  if (k > 0) fzRevived();
  return true;
}
// 擊殺：疾風。
function afxKill(e) {
  if (!afx('gale')) return;
  G.afxKills = (G.afxKills || 0) + (e && e.afLow && fz('追獵') ? 2 : 1);
  if (G.afxKills < AFFIX_GALE_KILLS) return;
  G.afxKills = 0; afxGale();
}
// 每一格：計時、點燃跳傷害、掛在身上與敵人身上的持續特效。
function afxTick(dt) {
  const ax = afxOf(), P = G.P, T = afxT();
  T.guardCd -= dt; T.recoilCd -= dt; T.aura -= dt; T.step -= dt;
  fzTick(dt);
  if (T.gale > 0) { T.gale -= dt; if (T.gale <= 0) recalc(); else if (P.moving && Math.random() < dt * 24) G.parts.push({ x: P.x + rand(-12, 12), y: P.y - rand(4, 40), vx: -P.dirX * 140, vy: -P.dirY * 140, color: Math.random() < 0.5 ? AFFIX.gale.color : '#e8ffd8', dur: 0.35, size: 3.5, t: 0 }); }
  if (T.side > 0) { T.side -= dt; if (Math.random() < dt * 14) G.parts.push({ x: P.x + rand(-14, 14), y: P.y - rand(6, 44), vx: 0, vy: -50, color: AFFIX.sidestep.color, dur: 0.4, size: 3.5, t: 0 }); }
  if (ax.unyield && P.hp < G.st.maxHp * AFFIX_UNYIELD_HP && T.aura <= 0) { T.aura = 0.7; addRing(P.x, P.y - 20, 22, 44, 0.6, AFFIX.unyield.color, 4, true); }
  fzStride(dt);
  if (!ax.blaze && !ax.frost) return;
  for (const e of G.enemies.slice()) {
    if (e.dead) continue;
    if (e.afFrostT > 0) { e.afFrostT -= dt; if (Math.random() < dt * 5) G.parts.push({ x: e.x + rand(-e.r, e.r), y: e.y - rand(0, e.h * 0.8), vx: rand(-12, 12), vy: 26, color: Math.random() < 0.5 ? AFFIX.frost.color : '#dff4ff', dur: 0.6, size: 3, t: 0 }); }
    if (e.afBurnT > 0) {
      e.afBurnT -= dt; e.afBurnTick -= dt;
      if (Math.random() < dt * 9) G.parts.push({ x: e.x + rand(-e.r, e.r), y: e.y - rand(0, e.h * 0.6), vx: rand(-14, 14), vy: -rand(70, 130), color: Math.random() < 0.5 ? AFFIX.blaze.color : '#ffd23a', dur: 0.45, size: 4, t: 0 });
      if (e.afBurnTick <= 0) { e.afBurnTick += 0.5; afxDamage(e, e.afBurnDps * 0.5 * fzBurnMult(e)); }
    }
  }
}
// 被後綴點燃、凍住的敵人：頭上一簇跳動的火苗；腳下一片冰、頭上一顆冰晶。看得出是哪幾隻中了。
function drawAfxStatus() {
  const ax = afxOf(); if (!ax.blaze && !ax.frost) return;
  for (const e of G.enemies) {
    if (e.dead || e.under) continue;
    if (e.afFrostT > 0) {
      const a = Math.min(1, e.afFrostT / 0.4), ty = e.y - e.h - 10;
      ctx.globalAlpha = 0.42 * a; ctx.fillStyle = '#9fdcff';
      ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r * 1.6 + 6, e.r * 0.6 + 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a; ctx.lineWidth = 5; ctx.strokeStyle = '#1b3a55';
      for (let pass = 0; pass < 2; pass++) {   // 先畫深色外框、再畫亮色，草地上才看得清楚
        ctx.beginPath(); for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3 + Math.PI / 6; ctx.moveTo(e.x - Math.cos(an) * 8, ty - Math.sin(an) * 8); ctx.lineTo(e.x + Math.cos(an) * 8, ty + Math.sin(an) * 8); }
        ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#e8f8ff';
      }
    }
    if (e.afBurnT > 0) {
      const a = Math.min(1, e.afBurnT / 0.4), by = e.y - e.h * 0.85;
      ctx.globalAlpha = a;
      for (let i = -1; i <= 1; i++) {
        const fl = 0.75 + 0.25 * Math.sin(G.t * 17 + i * 2.1 + e.x * 0.05), w = (i ? 6 : 8), h = (i ? 15 : 23) * fl, x = e.x + i * 9;
        const flame = (ww, hh, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - ww, by); ctx.quadraticCurveTo(x - ww, by - hh * 0.5, x, by - hh); ctx.quadraticCurveTo(x + ww, by - hh * 0.5, x + ww, by); ctx.quadraticCurveTo(x, by + ww * 0.8, x - ww, by); ctx.fill(); };
        flame(w + 2, h + 3, '#7a2408'); flame(w, h, '#ff7a2c'); flame(w * 0.5, h * 0.55, '#ffe45c');
      }
    }
  }
  ctx.globalAlpha = 1;
}

function addLoot(kind, data, e) {
  if (kind === 'equip' && G.afxLucky) { G.afxLucky = false; addRing(e.x, e.y - 10, 10, 70, 0.5, AFFIX.lucky.color, 5); addParts(e.x, e.y - 10, 16, AFFIX.lucky.color, 260, 0.7, 4); G.nums.push({ x: e.x, y: e.y - e.h - 10, text: '幸運星！品階提高', color: AFFIX.lucky.color, t: 0, loot: true }); }
  G.loot.push({ kind, data, x: e.x + rand(-40, 40), y: e.y + rand(-30, 40), pull: false, t: 0 }); }
function takeLoot(l) {
  SFX.play('loot');
  const got = G.got;
  let text, color = '#fff';
  if (l.kind === 'equip' && l.data.q < OPTS.minQ) {
    const v = salvageValue(l.data); G.gold += v; got.salvaged = (got.salvaged || 0) + 1;
    G.nums.push({ x: G.P.x, y: G.P.y - 76, text: `分解 ${equipName(l.data)} +${v} 金幣`, color: '#ffd23a', t: -0.5, loot: true });
    return;
  }
  if (l.kind === 'equip') { got.equips.push(l.data); text = equipName(l.data); color = TIERS[l.data.q].color; }
  else if (l.kind === 'card') { got.cards.push(l.data); text = CARDS[l.data].name; color = '#ffdb38'; }
  else if (l.kind === 'egg') { got.eggs.push(l.data); text = PETS[l.data].name + '的蛋'; color = '#9be07b'; }
  else { got.stones++; text = '精煉石'; color = '#9fd8ff'; }
  G.nums.push({ x: G.P.x, y: G.P.y - 76, text: '獲得 ' + text, color, t: -0.5, loot: true });
}
// 回復藥水：一般敵人兩瓶至少隔 HEAL_GAP 秒，也不吃掉落率加成；地上最多留 HEAL_MAX 瓶，再掉就收掉最舊的。
const HEAL_CHANCE = 0.0005, HEAL_GAP = 60, HEAL_MAX = 2;
function addHeal(x, y) {
  const old = G.drops.filter(p => p.kind === 'heal').slice(0, -(HEAL_MAX - 1));
  if (old.length) G.drops = G.drops.filter(p => !old.includes(p));
  addDrop('heal', x, y); G.lastHeal = G.t;
}
// 磁鐵比照藥水：不吃掉落率加成，兩個至少隔 MAGNET_GAP 秒，地上只留最新的一個。
const MAGNET_CHANCE = 0.0002, MAGNET_ELITE = 0.1, MAGNET_GAP = 120;
function addMagnet(x, y) { G.drops = G.drops.filter(p => p.kind !== 'magnet'); addDrop('magnet', x, y); G.lastMagnet = G.t; }
function addDrop(kind, x, y) { G.drops.push({ kind, x: x + rand(-12, 12), y: y + rand(-12, 12) }); }
function addChest(x, y, free) {
  if (!free) {
    // 一般敵人掉的寶箱最多同時 3 個，超過時最舊的消失。
    const normal = G.chests.filter(c => !c.free);
    if (normal.length >= 3) G.chests.splice(G.chests.indexOf(normal[0]), 1);
  }
  const spot = { x, y }; mapCollide(spot, 30, false); mapCollide(spot, 30, false);
  G.chests.push({ x: spot.x, y: spot.y, free, ignored: false, t: 0 });
}
// 這一局掉的永久裝備：蝕病濃度調高時，有機率品階至少再高一階。
function runEquip(minQ) { let it = rollEquip(Math.random() < G.rw.legend - LEGEND_BASE ? Q.length - 1 : minQ);
  if (it.q < Q.length - 1 && Math.random() < fzLuck()) { it = rollEquip(Math.min(Q.length - 1, it.q + (fz('天選') && Math.random() < 0.10 ? 2 : 1))); G.afxLucky = true; }   // 後綴「幸運星」：品階提高一階，整件重擲
  it.tier = stageData().tier; it.rank = rollRank(it.tier);   // 幾轉的裝備跟著關卡走
  if (it.tier >= 5 && Math.random() < SAINT_DROP) { it.rank = 1; const sp = SAINT_BASES.filter(b => b.cls === heroClass()), sb = sp[Math.floor(Math.random() * sp.length)]; it.base = sb.id; it.slots = Math.min(slotMax(sb.type), rollSlots(it.q, sb.type)); it.lines = it.lines.filter(l => l.k !== sb.stat && l.k !== sb.extra); it.afx = rollAffixes(it.q, sb.type); }   // 第 5、6 關：有機會換成破軍劍客專屬的天裝
  return it; }   // 裝備階級跟著關卡
// 打倒頭目後先留時間撿東西，再進結算；地上的裝備類戰利品和金幣都撿完就提早結束。
const LOOT_TIME = 10;
function looting() { return G.won && G.lootT > 0; }
function lootTick(dt) {
  G.endT += dt; G.lootT -= dt;
  for (const e of G.enemies) if (!e.dead) { e.dead = true; e.deadT = 0; }   // 剩下的敵人跟著倒下，不算擊殺、也不掉東西
  for (const k of ['shots', 'hazards', 'pools', 'pulses', 'beams', 'cages', 'quakes']) G[k] = [];
  G.push.x = G.push.y = 0; G.wind.state = 'idle'; G.beat.on = 0;
  const left = [...G.loot, ...G.golds];
  if (!left.length) G.lootT = Math.min(G.lootT, 1.2);   // 撿完再停一下，看得到最後撿了什麼
  if (G.lootT <= 0 && left.some(o => o.pull)) G.lootT = 0.01;   // 已經飛過來的要進口袋才算結束
  if (left.length && G.lootT > 0) banner(`撿取戰利品　剩 ${Math.ceil(G.lootT)} 秒`);
}
function killEnemy(e, byPlayer) {
  if (e.dead) return;   // 同一下命中裡被追加傷害先殺掉的，不再殺第二次（否則掉落、擊殺數都算兩份）
  e.dead = true; e.deadT = 0;
  if (G.trial && byPlayer) trialKill(e);
  if (e.def.spikes) {   // 骸蟹：不管怎麼死的，原地都會冒出骨刺，短時間內踩到會受傷
    const sp = e.def.spikes;
    G.pools.push({ x: e.x, y: e.y, r: sp.radius * (e.elite ? 1.5 : 1), t: 0, delay: 0.3, life: sp.life, tick: 0.4, tk: 0, dmg: e.damage * sp.mult, a: 0, img: 'fx_bonespikes.webp', sfx: 'bonespike', still: true });
  }
  if (!byPlayer) return;
  G.kills++; afxKill(e); spKill(e);
  // 凝血將軍的小凝塊：打掉一塊，本體就少那麼多生命；本體因此歸零就直接倒下。
  if (e.shardOf && !e.shardOf.dead) {
    const b = e.shardOf; b.hp -= e.maxHp; b.hurtT = 0;
    if (b.hp <= 0) { b.under = false; b.state = 'chase'; b.x = e.x; b.y = e.y; for (const o of G.enemies) if (o.shardOf === b && !o.dead) { o.dead = true; o.deadT = 9; } killEnemy(b, true); }
  }
  if (!e.rank) SFX.play('kill');
  // 乘風：每擊殺 15 隻敵人，短暫加速。
  if (byPlayer && clsHook() && clsHook().kill) clsHook().kill(e);
  if (tl('whirl', 'affinity') && ++G.windKills >= 15) { G.windKills = 0; G.buffs.wind = 3; recalc(); }
  if (e.exp > 0) dropGem(e.x, e.y, e.exp);
  fzKill(e);   // 後綴合成
  const drop = (1 + G.st.drop) * G.rw.drop;   // 蝕病濃度調高，掉落機率跟著變高
  if (e.elite || e.rank) {
    // 精英怪與小頭目必掉一個免費寶箱；精英怪另外掉磁鐵或藥劑。
    if (e.rank !== 'boss') addChest(e.x, e.y, true);
    if (e.elite) { if (Math.random() < MAGNET_ELITE) addMagnet(e.x, e.y + 30); else addDrop(['rage', 'gale', 'guard'][Math.floor(Math.random() * 3)], e.x, e.y + 30); }
    else addHeal(e.x, e.y + 30);
  } else {
    if (Math.random() < 0.10 * drop * foeMult('reward')) addGold(e.x + rand(-8, 8), e.y + rand(-8, 8));
    const pity = G.P.hp < G.st.maxHp * 0.5 && G.t - G.lastHeal >= PITY_TIME;
    if (pity || G.t - G.lastHeal >= HEAL_GAP && Math.random() < HEAL_CHANCE * foeMult('reward')) addHeal(e.x, e.y);
    if (G.t - G.lastMagnet >= MAGNET_GAP && Math.random() < MAGNET_CHANCE * foeMult('reward')) addMagnet(e.x, e.y);
    if (Math.random() < 0.005 * drop * foeMult('reward')) addChest(e.x, e.y, false);
  }
  // 局外養成用的戰利品（GDD §7.3～§7.6）：永久裝備、卡片、寵物蛋、精煉石，都受掉落率影響。
  const less = e.rank ? 1 : foeMult(e.elite ? 'eliteLoot' : 'reward');
  const roll = p => Math.random() < p * drop * less, kind = e.kind;
  const rollE = p => Math.random() < p * (1 + G.st.drop) * G.rw.equip * less;   // 永久裝備有自己的倍率
  if (e.rank === 'boss') {
    addLoot('equip', runEquip(2), e);   // 首領必掉一件，至少精良
    for (let i = 0; i < 3; i++) addLoot('stone', 1, e);
    if (CARDS[kind] && roll(0.10)) addLoot('card', kind, e);
    if (PET_BY_SOURCE[kind] && roll(0.05)) addLoot('egg', PET_BY_SOURCE[kind], e);
  } else if (e.rank) {
    if (rollE(0.3)) addLoot('equip', runEquip(0), e);
    addLoot('stone', 1, e);
    if (CARDS[kind] && roll(0.05)) addLoot('card', kind, e);   // 小頭目卡
  } else if (e.elite) {
    if (rollE(0.08)) addLoot('equip', runEquip(0), e);
    if (CARDS[kind] && roll(0.02)) addLoot('card', kind, e);
    if (PET_BY_SOURCE[kind] && roll(0.01)) addLoot('egg', PET_BY_SOURCE[kind], e);
    if (Math.random() < less) addLoot('stone', 1, e);
  } else {
    if (rollE(0.0001)) addLoot('equip', runEquip(0), e);
    if (CARDS[kind] && roll(0.0002)) addLoot('card', kind, e);
    if (PET_BY_SOURCE[kind] && roll(0.0001)) addLoot('egg', PET_BY_SOURCE[kind], e);
    if (roll(0.0002)) addLoot('stone', 1, e);
  }
  fzKillEnd(e);
  if (e.def.splits && !e.elite) {
    for (let i = 0; i < 2; i++) {
      const c = spawnEnemy('molter_larva', e.x + rand(-14, 14), e.y + rand(-14, 14));
      c.hp = c.maxHp = e.maxHp * 0.4;
    }
  }
  if (e.rank) {
    if (G.boss === e) G.boss = G.enemies.find(o => o.rank && !o.dead && o !== e) || null;
    if (e.rank === 'boss') { G.won = true; G.endT = 0; if (!G.trial) G.lootT = LOOT_TIME; SFX.play('win'); }
  }
}
// 附近還沒被吸走的寶石合成一顆，地上不會被寶石蓋滿。n 記合了幾顆，撿起來時照顆數算效果（試煉要數顆數，不合併）。
function dropGem(x, y, exp) {
  const near = G.trial ? 0 : OPTS.compact ? 110 : 64;
  for (const g of G.gems) if (!g.pull && Math.abs(g.x - x) < near && Math.abs(g.y - y) < near) { g.exp += exp; g.n = (g.n || 1) + 1; return; }
  if (G.gems.length >= 400) {
    // 上限：把離玩家最遠的那顆搬過來並合併經驗，經驗不會流失。
    let far = G.gems[0], fd = -1;
    for (const g of G.gems) { const d = (g.x - G.P.x) ** 2 + (g.y - G.P.y) ** 2; if (d > fd) { fd = d; far = g; } }
    far.x = x; far.y = y; far.exp += exp; far.n = (far.n || 1) + 1; return;
  }
  G.gems.push({ x, y, exp, n: 1, pull: false });
}
// 地上的金幣最多留這麼多枚，超過就把最遠的併成一枚，金額不變。
const GOLD_CAP = 200;
function trimGold() {
  if (G.golds.length <= GOLD_CAP) return;
  const far = g => g.pull ? -1 : (g.x - G.P.x) ** 2 + (g.y - G.P.y) ** 2;
  G.golds.sort((a, b) => far(a) - far(b));
  const last = G.golds[GOLD_CAP - 1];
  for (const g of G.golds.splice(GOLD_CAP)) last.v = (last.v || 1) + (g.v || 1);
}
function addGold(x, y) {
  if (OPTS.compact) for (const g of G.golds) if (!g.pull && Math.abs(g.x - x) < 46 && Math.abs(g.y - y) < 46) { g.v++; return; }
  G.golds.push({ x, y, v: 1, pull: false });
}

function hurtPlayer(amount, magic) {
  const P = G.P, st = G.st;
  if (P.invuln > 0 || P.dead || G.won) return false;
  P.invuln = 0.5;
  if (Math.random() < st.dodge + fzDodge() || spMist()) { G.nums.push({ x: P.x, y: P.y - 60, text: '迴避', t: 0, own: true }); afxDodge(); return true; }   // spMist：窒息之霧卡的「霧隱」
  if (G.god) return true;
  if (starBlock()) return true;   // 巨蟹座的星殼
  if (fzVoid()) return true;      // 合成後綴「絕處」
  if (G.trial) G.trialHits++;
  const will = G.skills.will, willDef = will && !magic && P.shield + P.extraShield > 0 ? 20 + will.b.def : 0;   // 奧義「鋼鐵意志」
  const stillDef = !magic && P.focus ? 6 * tl('wall', 'specB') : 0;   // 不動如山
  let dmg = amount * G.diff.dmg * diffLvMult(G.diff) * 50 / (50 + (magic ? st.mdef : st.def + willDef + stillDef));
  dmg *= starHurtMult() * afxHurtMult() * spHurtMult();
  P.sinceHit = 0; P.hurtT = 0; SFX.play('hurt');
  // 終極技「以牙還牙」：每次受傷都反擊。
  if (hasUlt('counter') && G.t - (P.lastCounter || -9) >= ultTime('counter')) { P.lastCounter = G.t; counterBurst(true); }
  G.nums.push({ x: P.x, y: P.y - 60, v: Math.max(1, Math.round(dmg)), t: 0, own: true });
  if (P.extraShield > 0) {
    const used = Math.min(P.extraShield, dmg); P.extraShield -= used; dmg -= used;
    if (P.extraShield <= 0 && P.shield <= 0 && G.skills.counter) counterBurst(hasUlt('counter'));   // 只有臨時護盾時，打破它也算「護盾被打破」
  }
  if (P.shield > 0 && dmg > 0) {
    const used = Math.min(P.shield, dmg);
    P.shield -= used; dmg -= used;
    if (P.shield <= 0 && will) P.willT = 3;
    if (P.shield <= 0) P.invuln = Math.max(P.invuln, 0.5 + 0.4 * tl('wall', 'specB2'));   // 破盾無敵
    if (P.shield <= 0 && G.skills.counter) counterBurst(hasUlt('counter'));
  }
  P.hp -= dmg;
  if (P.hp <= 0 && (tl('wall3', 'extra') || tl('rain3', 'extra') || tl('frost3', 'extra') || tl('shade3', 'extra') || tl('sworddance3', 'extra') || tl('stasis3', 'extra') || tl('earth3', 'extra') || tl('undead3', 'extra') || tl('radiant3', 'extra') || tl('tremor3', 'extra') || tl('thorns3', 'extra') || tl('bog3', 'extra') || tl('loot3', 'extra') || tl('wing3', 'extra') || tl('gsword3', 'extra')) && !G.reborn) {   // 三轉天盾流「不滅」：每局一次
    G.reborn = true; P.hp = G.st.maxHp * 0.4; P.invuln = 2; banner('不滅！'); SFX.play('holy'); shake(6);
    addRing(P.x, P.y, 20, 220, 0.6, '#ffe9a0', 10); addParts(P.x, P.y - 20, 24, '#fff3c4', 260, 0.8, 5);
    return true;
  }
  if (P.hp <= 0 && starRevive()) return true;   // 南十字
  if (P.hp <= 0 && afxRevive()) return true;    // 後綴「甦生」
  if (P.hp <= 0 && spRevive()) return true;     // 脊柱大主教卡「聖堂庇護」
  if (P.hp > 0) { afxHurt(); spHurt(); }        // 後綴「反震」「守護」；卡片的受傷觸發
  if (P.hp <= 0) { SFX.play('die'); P.hp = 0; P.dead = true; P.deadT = 0; G.endT = 0; }
  return true;
}

// ---------- 敵人 ----------
// 2026-12-29：天賦改版後角色變強，敵人跟著調強調多（星座試煉維持自己的設計）。count 同場數量、hp／dmg 生命與傷害、boss 頭目生命、elite 菁英間隔秒數、reward 一般敵人的經驗、金幣與所有掉落機率，eliteLoot 菁英的裝備、卡片、蛋、精煉石機率（數量變多，每隻少給一點，每場拿到的量才不會變多）。
const FOE = { count: 1.4, hp: 1.5, dmg: 1.3, boss: 2, elite: 65, reward: 0.5, eliteLoot: 0.7 };
function foeMult(key, plain = 1) { return G.trial ? plain : FOE[key]; }
function spawnEnemy(kind, x, y, elite) {
  const def = ENEMIES[kind];
  const growth = def.rank ? 1 : 1 + 0.12 * (G.t / 60), sd = stageData();
  const e = {
    kind, def, x, y, rank: def.rank || null, elite: !!elite,
    r: def.radius * (elite ? 1.8 : 1),
    hp: def.hp * growth * (elite ? 15 : 1) * G.diff.hp * diffLvMult(G.diff) * sd.hp * foeMult(def.rank ? 'boss' : 'hp'),
    speed: def.speed * G.diff.speed, damage: def.damage * sd.dmg * foeMult('dmg') * (elite ? 1.5 : 1) * (def.rank ? 1 : 1 + DMG_GROWTH * (G.t / 60)), exp: def.exp * (elite ? 10 : def.rank ? 1 : foeMult('reward')),
    animT: rand(0, 1), hurtT: 9, atkT: 9, dead: false, deadT: 0, flip: false,
    shootT: 2.5, fuse: -1, kb: null, pull: null, state: 'chase', stateT: 0, timers: {},
  };
  e.maxHp = e.hp;
  e.h = def.rank === 'boss' ? 170 : def.rank === 'miniboss' ? 110 : (kind === 'molter_larva' ? 28 : 24 + def.radius * 1.6) * (elite ? 1.8 : 1);
  if (def.moves) for (const m in def.moves) e.timers[m] = def.moves[m].interval;
  G.enemies.push(e);
  return e;
}
function ringPosition() {
  const P = G.P;
  for (let i = 0; i < 10; i++) {
    const a = rand(0, Math.PI * 2), d = rand(750, 850);
    const x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
    if (Math.abs(x) < MAP - EDGE && Math.abs(y) < MAP - EDGE) return { x, y };
  }
  return { x: clamp(P.x + 800, -MAP + EDGE, MAP - EDGE), y: clamp(P.y, -MAP + EDGE, MAP - EDGE) };
}
function spawnKinds() {
  const sd = stageData(), p = G.t / sd.bossTime, k = [sd.swarm];
  for (const row of sd.kinds) if (p >= row[0]) k.push(...row.slice(1));
  return k;
}
// 這個時間點場上要有幾隻敵人：照時間慢慢往上加，只增不減；死掉的馬上補，直到首領出場。實際最多 FIELD_CAP 隻。
const SPAWN_CURVE = [[0, 15], [0.10, 40], [0.25, 80], [0.45, 120], [0.65, 180], [0.85, 250], [1, 280]];
function spawnWant() {
  const p = G.t / stageData().bossTime;
  if (G.trial) return Math.round((p < 0.10 ? 15 : p < 0.25 ? 40 : p < 0.45 ? 80 : p < 0.65 ? 120 : p < 0.85 ? 180 : 250) * G.diff.count);
  const i = SPAWN_CURVE.findIndex(r => p < r[0]), b = SPAWN_CURVE[i], a = SPAWN_CURVE[i - 1];
  return Math.round((b ? a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]) : SPAWN_CURVE.at(-1)[1]) * G.diff.count * FOE.count);
}
function spawnTarget() { return Math.min(FIELD_CAP, spawnWant()); }
function updateSpawner(dt) {
  // 頭目依時間表出場。
  const SCHEDULE = stageData().schedule;
  while (G.scheduleIdx < SCHEDULE.length && G.t >= SCHEDULE[G.scheduleIdx].time) {
    const s = SCHEDULE[G.scheduleIdx++], P = G.P;
    let pos = ringPosition();
    if (s.kind === 'spore_tree') pos = { x: clamp(P.x + P.dirX * 400, -MAP + 60, MAP - 60), y: clamp(P.y + P.dirY * 400, -MAP + 60, MAP - 60) };
    const b = spawnEnemy(s.kind, pos.x, pos.y);
    G.boss = b;
    if (b.rank === 'boss') G.bossOut = true;
    SFX.play(b.def.roar || (b.rank === 'boss' ? 'boss' : 'miniboss'));
    banner(b.rank === 'boss' ? `首領　${b.def.name}　出現！` : `小頭目　${b.def.name}　出現！`);
  }
  if (G.bossOut) return;   // 首領出場後不再生小怪和菁英，場上剩下的照打
  if (G.t >= G.eliteNext) {
    G.eliteNext += (G.trial && TR().eliteEvery) || foeMult('elite', 90) / G.diff.elite;
    const kinds = spawnKinds(), pos = ringPosition();
    spawnEnemy(kinds[Math.floor(Math.random() * kinds.length)], pos.x, pos.y, true);
    SFX.play('elite');
  }
  G.spawnT -= dt;
  if (G.spawnT > 0) return;
  G.spawnT = G.trial ? clamp(FIELD_CAP / spawnWant(), 0.15, 1) : 0.1;
  const count = {}; let alive = 0;
  for (const e of G.enemies) if (!e.dead && !e.rank) { alive++; count[e.kind] = (count[e.kind] || 0) + 1; }
  const target = spawnTarget(), kinds = spawnKinds();
  while (alive < target) {
    let kind = kinds[Math.floor(Math.random() * kinds.length)];
    if (stageData().limited.includes(kind) && (count[kind] || 0) >= target * 0.15) kind = stageData().swarm;
    const pos = ringPosition();
    spawnEnemy(kind, pos.x, pos.y);
    count[kind] = (count[kind] || 0) + 1; alive++;
  }
}

// 首領戰限時：首領出場後開始倒數，超時後腳下不斷冒出蝕病膿包（有預警），越拖越密、越痛。
// ---- 第 3 關的東西：強風、毒霧區、聲波環 ----
function updateStage(dt) {
  const P = G.P, sd = stageData(), w = G.wind;
  // 強風：平常倒數 → 預警（畫面提示方向）→ 颳風（玩家和一般敵人都被往同一個方向推）。首領出場後就不颳了。
  if (sd.wind && !G.bossOut) {
    w.t += dt;
    if (w.state === 'idle' && w.t >= sd.wind.every) { w.state = 'warn'; w.t = 0; w.ang = Math.floor(Math.random() * 8) * Math.PI / 4; banner('強風要來了！'); }
    else if (w.state === 'warn' && w.t >= sd.wind.warn) { w.state = 'blow'; w.t = 0; SFX.play('gust'); }
    else if (w.state === 'blow') {
      const fx = Math.cos(w.ang) * sd.wind.force, fy = Math.sin(w.ang) * sd.wind.force;
      G.push.x += fx; G.push.y += fy;
      for (const e of G.enemies) if (!e.dead && !e.rank && !e.under) { e.x += fx * 0.7 * dt; e.y += fy * 0.7 * dt; }
      if (G.parts.length < 500 && Math.random() < dt * 40) {   // 風的流線
        const px = P.x + rand(-700, 700), py = P.y + rand(-420, 420);
        G.parts.push({ x: px, y: py, vx: Math.cos(w.ang) * 900, vy: Math.sin(w.ang) * 900, color: 'rgba(235,245,255,.8)', dur: 0.45, size: 3, t: 0 });
      }
      if (w.t >= sd.wind.time) { w.state = 'idle'; w.t = 0; }
    }
  } else if (w.state !== 'idle') { w.state = 'idle'; w.t = 0; }
  // 心臟搏動（第 6 關）：每隔幾秒跳一下，跳的那一瞬間所有敵人短暫加速；離玩家夠近的搏動瘤會跟著心跳開始膨脹。
  if (sd.beat) {
    const bt = G.beat; bt.t += dt; if (bt.on > 0) bt.on -= dt;
    if (bt.t >= sd.beat.every) {
      bt.t = 0; bt.on = sd.beat.time; SFX.play('heartbeat'); shake(2);
      for (const e of G.enemies) if (!e.dead && e.def.beatFuse && e.fuse < 0 && Math.hypot(P.x - e.x, P.y - e.y) <= e.def.beatFuse) { e.fuse = 0; e.atkT = 0; }
    }
  } else G.beat.on = 0;
  // 毒霧區：出現前有預警圈，之後留在地上，站在裡面每隔一下受一次魔法傷害。
  for (const p of G.pools) {
    p.t += dt;
    if (p.t < p.delay) continue;
    if (!p.on) { p.on = true; SFX.play(p.sfx || 'gaspool'); }
    p.tk -= dt;
    if (p.tk <= 0 && Math.hypot(P.x - p.x, P.y - p.y) <= p.r + P.r * 0.5) { p.tk = p.tick; hurtPlayer(p.dmg, true); }
  }
  G.pools = G.pools.filter(p => p.t < p.delay + p.life);
  // 聲波環：一圈往外長的環，環經過玩家時造成傷害；每一圈有一個缺口，站在缺口的方向就打不到。
  for (const r of G.pulses) {
    r.t += dt;
    if (r.t < 0) continue;
    const before = r.r; r.r += r.speed * dt;
    const d = Math.hypot(P.x - r.x, P.y - r.y);
    if (!r.hit && d >= before - P.r && d <= r.r + P.r) {
      r.hit = true;
      if (angleDiff(Math.atan2(P.y - r.y, P.x - r.x), r.safeAng) > r.safe) hurtPlayer(r.dmg, true);
    }
  }
  G.pulses = G.pulses.filter(r => r.r < r.max);
  // 骨柱連線：幾根骨柱圍成一圈，預警後相鄰的骨柱之間連成線，碰到線就受傷（站在圈裡不碰線是安全的）。
  for (const b of G.beams) {
    b.t += dt;
    if (b.t < b.delay) continue;
    if (!b.on) { b.on = true; SFX.play('beam'); }
    b.tk -= dt;
    if (b.tk > 0) continue;
    for (let i = 0; i < b.pts.length; i++) {
      const p1 = b.pts[i], p2 = b.pts[(i + 1) % b.pts.length], vx = p2.x - p1.x, vy = p2.y - p1.y;
      const u = clamp(((P.x - p1.x) * vx + (P.y - p1.y) * vy) / (vx * vx + vy * vy), 0, 1);
      if (Math.hypot(P.x - (p1.x + vx * u), P.y - (p1.y + vy * u)) <= b.w + P.r * 0.5) { b.tk = b.tick; hurtPlayer(b.dmg, true); break; }
    }
  }
  G.beams = G.beams.filter(b => b.t < b.delay + b.life);
  // 骨籠：以玩家當時的位置為中心圍一圈骨牆，一邊收縮。牆碰不過去（碰到會受傷），只有缺口能出去；收到底還在裡面就被夾。
  for (const c of G.cages) {
    c.t += dt; c.tk -= dt;
    c.r = c.r0 + (c.r1 - c.r0) * Math.min(1, c.t / c.dur);
    if (c.out) continue;
    const dx = P.x - c.x, dy = P.y - c.y, d = Math.hypot(dx, dy) || 0.001;
    if (d > c.r - 14) {
      if (angleDiff(Math.atan2(dy, dx), c.gapAng) <= c.gap) { if (d > c.r + 16) { c.out = true; SFX.play('pick'); } }
      else {
        const k = Math.max(0, c.r - 14) / d; P.x = c.x + dx * k; P.y = c.y + dy * k; P.target = null;
        if (c.tk <= 0) { c.tk = 0.5; hurtPlayer(c.touch, false); }
      }
    }
    if (c.t >= c.dur) { c.done = true; SFX.play('cagesnap'); shake(8); addFx('fx_boneburst.webp', c.x, c.y, c.r1 * 4, rand(0, 6.28), 0.45); if (!c.out) hurtPlayer(c.crush, false); }
  }
  G.cages = G.cages.filter(c => !c.done && c.t < c.dur + 0.1);
  // 心跳震波：預警結束的瞬間全場受傷，只有站在安全圈裡的人沒事。
  for (const q of G.quakes) {
    q.t += dt;
    if (q.t >= q.delay && !q.done) {
      q.done = true; SFX.play('heartquake'); shake(12);
      for (const z of q.zones) addFx('fx_heartquake.webp', z.x, z.y, q.r * 3.2, rand(0, 6.28), 0.5);
      if (!q.zones.some(z => Math.hypot(P.x - z.x, P.y - z.y) <= q.r)) hurtPlayer(q.dmg, true);
    }
  }
  G.quakes = G.quakes.filter(q => q.t < q.delay + 0.35);
}
// 把玩家往某個方向炸飛一小段（氣爆囊）。
function shoveHero(fromX, fromY, power) {
  const P = G.P, dx = P.x - fromX, dy = P.y - fromY, d = Math.hypot(dx, dy) || 1;
  P.kb = { vx: dx / d * power / 0.28, vy: dy / d * power / 0.28, t: 0.28 }; P.target = null;
}
function updateEnrage(dt) {
  // 地上的預警圈（頭目的招式與蝕病爆發共用）不管首領出場了沒都要算。
  for (const h of G.hazards) {
    h.t += dt;
    if (h.t < h.delay) continue;
    h.done = true;
    G.blasts.push({ x: h.x, y: h.y, r: h.r, t: 0, source: h.sfx === 'burrow' ? 'burrow_worm' : h.fx });
    // 頭目招式的圈：落地時放專屬的特效與音效（蝕雷是直立的閃電，底部對在圈的中心）。
    if (!h.fx && h.sfx) SFX.play(h.sfx);
    if (h.fx) { if (h.tall) addFx(h.fx, h.x, h.y - h.r * 1.45, h.r * 3.4, 0, 0.32, false, 0, h.ownerKind); else addFx(h.fx, h.x, h.y, h.r * 2.5, rand(0, 6.28), 0.45); SFX.play(h.sfx); if (h.tall) shake(3); }
    if (Math.hypot(G.P.x - h.x, G.P.y - h.y) <= h.r + G.P.r) hurtPlayer(h.dmg, !h.phys);
  }
  G.hazards = G.hazards.filter(h => !h.done);
  if (!G.bossOut) return;
  const before = G.bossT;
  G.bossT += dt;
  const over = G.bossT - BOSS_LIMIT;
  if (over < 0) return;
  if (before < BOSS_LIMIT) banner('蝕病爆發！快擊敗首領');
  G.hazardT -= dt;
  if (G.hazardT > 0) return;
  G.hazardT = Math.max(0.4, 0.9 - over * 0.01);
  const P = G.P, lead = 0.5;
  G.hazards.push({
    x: P.x + (P.moving ? P.dirX * G.st.speed * lead : 0) + rand(-60, 60), y: P.y + (P.moving ? P.dirY * G.st.speed * lead : 0) + rand(-60, 60),
    r: 100, t: 0, delay: 0.9, dmg: 25 + over * 1.0,
  });
}
function updateEnemy(e, dt) {
  const P = G.P;
  e.animT += dt; e.hurtT += dt; e.atkT += dt;
  if (e.vulnT > 0) e.vulnT -= dt;
  if (e.dead) { e.deadT += dt; return; }
  if (e.stun > 0 && !e.kb) { e.stun -= dt; return; }   // 定身：不能動，也不會造成接觸傷害
  if (e.hasteT > 0) { e.hasteT -= dt; dt *= 1.35; }
  if (G.beat.on > 0) dt *= e.rank ? 1.2 : stageData().beat.mult;   // 心臟搏動的瞬間，所有敵人動得更快   // 共鳴蛾的聲音讓附近的敵人動得更快
  if (e.def.heal) {   // 輸血蟲：每隔一下替附近受傷的同伴補血（不補頭目，也不補別的輸血蟲）
    e.healT = (e.healT || 0) - dt;
    if (e.healT <= 0) {
      e.healT = e.def.heal.every; let any = false;
      for (const o of G.enemies) if (o !== e && !o.dead && !o.rank && !o.def.heal && o.hp < o.maxHp && Math.hypot(o.x - e.x, o.y - e.y) <= e.def.heal.r) { o.hp = Math.min(o.maxHp, o.hp + o.maxHp * e.def.heal.pct);
        if (!any && G.stage === 3) e.healFx = { x: o.x, y: o.y - o.r * 2, at: G.t };
        any = true; }
      if (any) { addRing(e.x, e.y - 8, 10, e.def.heal.r * 0.55, 0.5, 'rgba(255,120,140,.55)', 4); SFX.play('transfuse'); }
    }
  }
  if (e.def.aura) {   // 共鳴蛾：每半秒對附近的同伴發一次共鳴
    e.auraT = (e.auraT || 0) - dt;
    if (e.auraT <= 0) {
      e.auraT = 0.5;
      for (const o of G.enemies) if (o !== e && !o.dead && !o.rank && !o.def.aura && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 <= e.def.aura ** 2) o.hasteT = 0.8;
      if (Math.random() < 0.5) addRing(e.x, e.y - 10, 10, e.def.aura * 0.5, 0.5, 'rgba(120,200,235,.5)', 3);
    }
  }
  if (e.slowT > 0) { e.slowT -= dt; const k = e.slowK || 0.5; dt *= e.rank && !(e.afFrostT > 0 && fz('冰獄')) ? (1 + k) / 2 : k; }   // 緩速：小頭目與首領的效果減半
  let dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 0.001;
  if (e.state !== 'dash') e.flip = dx < 0;

  // 回收：被甩太遠的敵人重新放到外圈。
  if (dist > 1200 && e.speed > 0) { const p = ringPosition(); e.x = p.x; e.y = p.y; return; }

  if (e.kb) {
    e.x += e.kb.vx * dt; e.y += e.kb.vy * dt; e.kb.t -= dt;
    if (e.kb.t <= 0) e.kb = null;
  } else if (e.pull) {
    const px = e.pull.x - e.x, py = e.pull.y - e.y, pd = Math.hypot(px, py);
    e.pull.t -= dt;
    if (pd <= 40 || e.pull.t <= 0) e.pull = null;
    else { e.x += px / pd * 300 * dt; e.y += py / pd * 300 * dt; }
  } else if (e.def.behavior === 'boss') {
    updateBoss(e, dt, dx, dy, dist);
  } else if (e.def.behavior === 'shooter') {
    if (dist > 300) { e.x += dx / dist * e.speed * dt; e.y += dy / dist * e.speed * dt; }
    if (dist <= 360) {
      e.shootT -= dt;
      if (e.shootT <= 0) {
        e.shootT = 2.5; e.atkT = 0;
        if (dist < 520) SFX.play(e.def.shot === 'blight' ? 'blightshot' : e.def.burst ? 'needle' : 'spit');
        const nb = e.def.burst || 1, a0 = Math.atan2(dy, dx);
        for (let i = 0; i < nb; i++) {
          const a = a0 + (nb > 1 ? (i - (nb - 1) / 2) * 0.22 : 0);
          G.shots.push({ x: e.x, y: e.y - e.h * 0.4, vx: Math.cos(a) * 180, vy: Math.sin(a) * 180, r: 7 * (e.elite ? 1.5 : 1), dmg: e.damage, left: 900, needle: nb > 1 || e.def.shot === 'needle', kind: e.def.shot === 'needle' ? undefined : e.def.shot });
        }
      }
    }
  } else if (e.def.behavior === 'bomber') {
    if (e.fuse >= 0) {
      e.fuse += dt;
      if (e.fuse >= 1) {
        const r = 70 * (e.elite ? 1.8 : 1);
        G.blasts.push({ x: e.x, y: e.y, r, t: 0, source: e.kind }); SFX.play(e.def.shardKind === 'bone' ? 'bonepop' : e.def.shards ? 'shardpop' : 'boom');
        if (e.def.shards) for (let i = 0; i < e.def.shards; i++) {   // 晶爆蟲：爆炸後晶片再往外飛
          const a = i / e.def.shards * Math.PI * 2 + rand(0, 0.5);
          G.shots.push({ x: e.x, y: e.y - 10, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, r: 6, dmg: e.damage * 0.5, left: 260, shard: true, kind: e.def.shardKind });
        }
        if (dist <= r + P.r) hurtPlayer(e.damage, false);
        if (e.def.push && dist <= r * 1.8 + P.r) { shoveHero(e.x, e.y, e.def.push); SFX.play('airpop'); }   // 氣爆囊：爆炸的氣浪把玩家推開（範圍比傷害大）
        if (e.def.pool) {   // 膿皰：原地留下一灘酸液
          const pl = e.def.pool;
          G.pools.push({ x: e.x, y: e.y, r: pl.radius * (e.elite ? 1.5 : 1), t: 0, delay: 0, life: pl.life, tick: pl.tick, tk: 0.35, dmg: e.damage * pl.mult, a: rand(0, 6.28), img: 'fx_acidpool.webp', sfx: 'acid' });
        }
        killEnemy(e, false); e.deadT = 9;
      }
    } else if (dist <= 60 + e.r) { e.fuse = 0; e.atkT = 0; SFX.play('fuse'); }
    else { e.x += dx / dist * e.speed * dt; e.y += dy / dist * e.speed * dt; }
  } else if (e.def.behavior === 'tendril') {
    // 蝕病觸鬚：長在原地不動。玩家走遠了就縮回地下，在玩家附近重新冒出來；玩家靠近就甩下來抽打（有預警圈）。
    const wp = e.def.whip, reach = wp.reach * (e.elite ? 1.4 : 1);
    e.stateT += dt;
    if (e.state === 'rise') {
      if (e.stateT >= 0.8) { e.state = 'chase'; e.stateT = 0; e.under = false; e.shootT = 0.6; addParts(e.x, e.y, 10, '#5a3a66', 200, 0.45, 5); }
    } else if (dist > 560) {
      const a = rand(0, Math.PI * 2), d = rand(170, 300);
      e.x = clamp(P.x + Math.cos(a) * d, -MAP + 60, MAP - 60); e.y = clamp(P.y + Math.sin(a) * d, -MAP + 60, MAP - 60);
      e.state = 'rise'; e.stateT = 0; e.under = true;
    } else {
      e.shootT -= dt;
      if (e.shootT <= 0 && dist <= reach + 10) {
        e.shootT = wp.every; e.atkT = 0;
        G.hazards.push({ x: e.x, y: e.y, r: reach, t: 0, delay: wp.windup, dmg: e.damage * wp.mult, phys: true, fx: 'fx_tendrilwhip.webp', sfx: 'tendril' });
      }
    }
  } else if (e.def.behavior === 'burrow') {
    // 鑽鱗蟲：在地面上追 3 秒 → 鑽進地下快速接近（這時打不到牠，牠也不會碰傷人）→ 在玩家腳邊標一個小圈、0.7 秒後冒出來 → 重複。
    e.stateT += dt;
    if (e.state === 'chase') {
      e.x += dx / dist * e.speed * dt; e.y += dy / dist * e.speed * dt;
      if (e.stateT > 3 && dist > 60 && dist < 700) { e.state = 'dive'; e.stateT = 0; e.under = true; addParts(e.x, e.y, 8, '#8a7a66', 160, 0.4, 4); }
    } else if (e.state === 'dive') {
      e.x += dx / dist * 230 * dt; e.y += dy / dist * 230 * dt;
      if (dist < 46 || e.stateT > 3) {
        e.state = 'rise'; e.stateT = 0;
        G.hazards.push({ x: e.x, y: e.y, r: 46, t: 0, delay: 0.7, dmg: e.damage * 1.5, phys: true, sfx: 'burrow' });
      }
    } else if (e.state === 'rise') {
      if (e.stateT >= 0.7) { e.state = 'chase'; e.stateT = 0; e.under = false; e.atkT = 0; addParts(e.x, e.y, 12, '#8a7a66', 220, 0.45, 5); }
    }
  } else {
    e.x += dx / dist * e.speed * dt; e.y += dy / dist * e.speed * dt;
  }
  if (!e.rank) {
    // 堅硬的擺設也擋一般敵人；牠們朝玩家走，被擋住時沿著邊緣繞過去。首領不受影響。
    e.moving = true; e.dirX = dx / dist; e.dirY = dy / dist;
    e.x = clamp(e.x, -MAP + EDGE, MAP - EDGE); e.y = clamp(e.y, -MAP + EDGE, MAP - EDGE);
    mapCollide(e, e.r * 0.7, true);
  }
  e.x = clamp(e.x, -MAP + 2, MAP - 2); e.y = clamp(e.y, -MAP + 2, MAP - 2);

  // 接觸傷害（射擊型與自爆型的本體不造成傷害）。
  const b = e.def.behavior;
  if ((b === 'chase' || (b === 'boss' && !e.under) || (b === 'burrow' && !e.under)) && Math.hypot(P.x - e.x, P.y - e.y) < e.r + P.r) {
    const dmg = e.state === 'dash' ? e.def.moves.dash.damage : e.damage;
    if (hurtPlayer(dmg, false)) {
      if (e.rank) e.contactAt = G.t;
      e.atkT = 0;
      // 盾刺：身上有護盾時，碰到你的敵人會受傷。
      if (tl('wall', 'specA2') && P.shield + P.extraShield > 0) hitEnemy(e, 4 * tl('wall', 'specA2') / (1 + G.st.phys), 'talent');
    }
  }
}

function updateBoss(e, dt, dx, dy, dist) {
  const P = G.P, moves = e.def.moves;
  e.stateT += dt;
  if (e.tideN > 0) {   // 蝕潮：一波一波從玩家四周的遠處往中間射進來，每一波的角度都錯開
    e.tideT -= dt;
    if (e.tideT <= 0) {
      const mv = moves.tide, off = rand(0, Math.PI * 2);
      e.tideN--; e.tideT = mv.gap; SFX.play('blighttide');
      for (let i = 0; i < mv.count; i++) {
        const a = off + i / mv.count * Math.PI * 2, aim = a + Math.PI + rand(-0.12, 0.12);
        G.shots.push({ x: P.x + Math.cos(a) * mv.radius, y: P.y + Math.sin(a) * mv.radius, vx: Math.cos(aim) * mv.speed, vy: Math.sin(aim) * mv.speed, r: 9, dmg: mv.damage, left: mv.radius * 1.8, ownerKind: e.kind, kind: 'blight' });
      }
    }
  }
  if (e.state === 'chase') {
    if (e.speed > 0 && dist > e.r) { e.x += dx / dist * e.speed * dt; e.y += dy / dist * e.speed * dt; }
    for (const m in e.timers) e.timers[m] -= dt;
    // 狂暴：生命低於一半後，招式的間隔縮短（只有設了 frenzy 的頭目會）。
    const fz = e.def.frenzy && e.hp < e.maxHp * 0.5 ? e.def.frenzy : 1;
    if (fz < 1 && !e.frenzied) { e.frenzied = true; banner(`${e.def.name}狂暴了！`); SFX.play('frenzy'); shake(8); }
    // 狂暴中：腳下一直冒出旋轉的氣場。
    if (e.frenzied && (e.auraT = (e.auraT || 0) - dt) <= 0) { e.auraT = 0.55; addFx('fx_frenzy.webp', e.x, e.y + 8, e.r * 4.6, rand(0, 6.28), 0.7, false, 2.5); }
    // 一次只出一招。
    if (moves.dash && e.timers.dash <= 0) {
      e.timers.dash = moves.dash.interval * fz; e.state = 'dashWind'; e.stateT = 0; e.dir = { x: dx / dist, y: dy / dist }; e.atkT = 0; SFX.play(moves.dash.sfx || 'bcharge');
      e.chain = (moves.dash.chain || 1) - 1; e.windT = moves.dash.windup;   // 連續撲擊：後面還要再撲幾次
    } else if (moves.sweep && e.timers.sweep <= 0 && dist < moves.sweep.radius + 60) {
      // 橫掃：鎖定現在的方向，預警一個扇形，時間到了扇形裡的都會被打到。
      e.timers.sweep = moves.sweep.interval * fz; e.state = 'sweepWind'; e.stateT = 0; e.dir = { x: dx / dist, y: dy / dist }; e.atkT = 0;
    } else if (moves.stomp && e.timers.stomp <= 0) {
      e.timers.stomp = moves.stomp.interval * fz; e.state = 'stompWind'; e.stateT = 0; e.atkT = 0;
    } else if (moves.ring && e.timers.ring <= 0) {
      e.timers.ring = moves.ring.interval; e.atkT = 0; SFX.play('bspore');
      const off = rand(0, Math.PI * 2);
      for (let i = 0; i < moves.ring.count; i++) {
        const a = off + i / moves.ring.count * Math.PI * 2;
        G.shots.push({ x: e.x, y: e.y - 20, vx: Math.cos(a) * moves.ring.speed, vy: Math.sin(a) * moves.ring.speed, r: 8, dmg: moves.ring.damage, left: 900, ring: true });
      }
    } else if (moves.quake && e.timers.quake <= 0 && dist < 900 && !G.quakes.length) {
      // 心跳：在玩家附近標出幾個安全圈，預警結束時全場震波。
      const mv = moves.quake, a0 = rand(0, Math.PI * 2), zones = [];
      e.timers.quake = mv.interval * fz; e.atkT = 0; SFX.play('quakewarn'); banner('心跳要來了，快進安全圈！');
      for (let i = 0; i < mv.zones; i++) { const a = a0 + i / mv.zones * Math.PI * 2 + rand(-0.4, 0.4), d = rand(mv.spread * 0.55, mv.spread); zones.push({ x: clamp(P.x + Math.cos(a) * d, -MAP + 140, MAP - 140), y: clamp(P.y + Math.sin(a) * d, -MAP + 140, MAP - 140) }); }
      G.quakes.push({ zones, t: 0, delay: mv.windup, r: mv.zr, dmg: mv.damage });
    } else if (moves.tide && e.timers.tide <= 0 && dist < 900 && !(e.tideN > 0)) {
      e.timers.tide = moves.tide.interval * fz; e.atkT = 0; e.tideN = moves.tide.waves; e.tideT = 0.5;
    } else if (moves.pillars && e.timers.pillars <= 0 && dist < 700) {
      // 骨柱：在玩家四周立起幾根骨柱，預警後連成線。
      const mv = moves.pillars, a0 = rand(0, Math.PI * 2), pts = [];
      // 中心往賢者那邊偏一點：賢者離得近時會一起被圍在裡面，不會被線隔開打不到。
      const pk = Math.min(dist, mv.radius * 1.3) * 0.5 / (dist || 1), pcx = P.x + (e.x - P.x) * pk, pcy = P.y + (e.y - P.y) * pk;
      e.timers.pillars = mv.interval * fz; e.atkT = 0; SFX.play('pillar');
      for (let i = 0; i < mv.count; i++) { const a = a0 + i / mv.count * Math.PI * 2; pts.push({ x: clamp(pcx + Math.cos(a) * mv.radius, -MAP + 60, MAP - 60), y: clamp(pcy + Math.sin(a) * mv.radius, -MAP + 60, MAP - 60) }); }
      G.beams.push({ pts, t: 0, delay: mv.delay, life: mv.life, tick: mv.tick, tk: 0, dmg: mv.damage, w: mv.width });
    } else if (moves.cage && e.timers.cage <= 0 && dist < 800 && !G.cages.length) {
      // 骨籠：圍住玩家再往內收。缺口的方向隨機。
      const mv = moves.cage;
      e.timers.cage = mv.interval * fz; e.atkT = 0; SFX.play('cage');
      G.cages.push({ x: P.x, y: P.y, r: mv.r0, r0: mv.r0, r1: mv.r1, t: 0, dur: mv.time, gapAng: rand(0, Math.PI * 2), gap: mv.gap, touch: mv.touch, crush: mv.crush, tk: 0 });
    } else if (moves.split && e.timers.split <= 0 && dist < 600) {
      // 分裂：本體消失（打不到、也不會碰傷人），分成幾個小凝塊追人。
      e.timers.split = moves.split.interval * fz; e.state = 'split'; e.stateT = 0; e.under = true; e.atkT = 0; SFX.play('split');
      addFx('fx_clotburst.webp', e.x, e.y - 10, e.r * 6, rand(0, 6.28), 0.5);
      for (let i = 0; i < moves.split.count; i++) {
        const a = i / moves.split.count * Math.PI * 2, c = spawnEnemy('clot_shard', e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60);
        c.hp = c.maxHp = e.maxHp * moves.split.share; c.shardOf = e; c.kb = { vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, t: 0.25 };
      }
    } else if (moves.pool && e.timers.pool <= 0 && dist < 760) {
      // 毒霧：在玩家附近留下幾片霧區，預警後出現，留在地上好幾秒。
      e.timers.pool = moves.pool.interval * fz; e.atkT = 0; SFX.play('bspore');
      for (let i = 0; i < moves.pool.count; i++) {
        const a = rand(0, Math.PI * 2), d = i === 0 ? 0 : rand(70, moves.pool.scatter);
        G.pools.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: moves.pool.radius, t: -i * 0.2, delay: moves.pool.delay, life: moves.pool.life, tick: moves.pool.tick, tk: 0, dmg: moves.pool.damage, a: rand(0, 6.28), ownerKind: e.kind, img: moves.pool.img, sfx: moves.pool.sfx });
      }
    } else if (moves.pulse && e.timers.pulse <= 0 && dist < 620) {
      // 聲波：先蓄力，再連續放出幾圈往外擴散的環。
      e.timers.pulse = moves.pulse.interval * fz; e.state = 'pulseWind'; e.stateT = 0; e.atkT = 0;
    } else if (moves.inhale && e.timers.inhale <= 0 && dist < 700 && dist > 105) {
      // 吸氣：一段時間內把玩家往自己身邊吸。
      e.timers.inhale = moves.inhale.interval * fz; e.state = 'inhale'; e.stateT = 0; e.atkT = 0; e.tickT = 0; SFX.play('inhale');
    } else if (moves.fan && e.timers.fan <= 0 && dist < 520) {
      // 針刺：朝玩家的方向噴出一排扇形的子彈。
      e.timers.fan = moves.fan.interval * fz; e.atkT = 0; SFX.play(moves.fan.kind === 'bone' ? 'bonepop' : moves.fan.kind === 'blade' ? 'windblade' : moves.fan.kind === 'mist' ? 'spit' : moves.fan.shard ? 'shardpop' : 'needle');
      const base = Math.atan2(dy, dx), n = moves.fan.count;
      for (let i = 0; i < n; i++) {
        const a = base + (n > 1 ? (i / (n - 1) - 0.5) * moves.fan.spread : 0);
        G.shots.push({ x: e.x, y: e.y - e.h * 0.3, vx: Math.cos(a) * moves.fan.speed, vy: Math.sin(a) * moves.fan.speed, r: 7, dmg: moves.fan.damage, left: 700, needle: !moves.fan.shard && !moves.fan.kind, shard: !!moves.fan.shard, kind: moves.fan.kind, ownerKind: e.kind });
      }
    } else if (moves.summon && e.timers.summon <= 0) {
      // 召喚：在身邊叫出一群小怪。
      e.timers.summon = moves.summon.interval * fz; e.atkT = 0; SFX.play('hatch'); addFx('fx_hatch.webp', e.x, e.y - 6, e.r * 5.5, rand(0, 6.28), 0.5, false, 0, e.kind);
      for (let i = 0; i < moves.summon.count; i++) {
        const a = rand(0, Math.PI * 2);
        spawnEnemy(moves.summon.kind, e.x + Math.cos(a) * (e.r + 40), e.y + Math.sin(a) * (e.r + 40));
      }
      addRing(e.x, e.y, e.r, e.r + 80, 0.4, '#b0352f', 6);
    } else if (moves.rain && e.timers.rain <= 0 && dist < 700) {
      // 落雨／蝕雷：在玩家附近的地上標出幾個圈，過一下才炸，看到圈走開就躲得掉。第一個圈一定落在玩家腳下。
      e.timers.rain = moves.rain.interval * fz; e.atkT = 0; SFX.play(moves.rain.set || 'bspore'); e.lineA = rand(0, Math.PI);   // 出招的提示音；落地時另外有各自的音效
      for (let i = 0; i < moves.rain.count; i++) {
        // 有 line 的是「排成一直線」（白衛隊長的針雨）：穿過玩家腳下、方向隨機的一整排，幾乎同時落下。
        const ln = moves.rain.line, a = ln ? e.lineA : rand(0, Math.PI * 2), d = ln ? (i - (moves.rain.count - 1) / 2) * ln : i === 0 ? 0 : rand(40, moves.rain.scatter);
        G.hazards.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: moves.rain.radius, t: ln ? -i * 0.05 : -i * 0.18, delay: moves.rain.delay, dmg: moves.rain.damage, ownerKind: e.kind, fx: moves.rain.fx, sfx: moves.rain.sfx, tall: moves.rain.tall, warn: !moves.rain.icon, icon: moves.rain.icon });
      }
    } else if (moves.sprout && e.timers.sprout <= 0) {
      e.timers.sprout = moves.sprout.interval;
      for (let i = 0; i < moves.sprout.count; i++) {
        const a = rand(0, Math.PI * 2);
        const bud = spawnEnemy('sporecap', e.x + Math.cos(a) * 70, e.y + Math.sin(a) * 70);
        if (bud) bud.sproutAt = G.t;
      }
    }
  } else if (e.state === 'dashWind') {
    if (e.stateT >= (e.windT || moves.dash.windup)) { e.state = 'dash'; e.stateT = 0; e.flip = e.dir.x < 0; }
  } else if (e.state === 'dash') {
    e.x += e.dir.x * moves.dash.speed * dt; e.y += e.dir.y * moves.dash.speed * dt;
    if (moves.dash.trail) {   // 骸蟹女皇：衝刺的路上每隔一段留下一叢骨刺
      const tr = moves.dash.trail; e.trailD = (e.trailD || 0) + moves.dash.speed * dt;
      if (e.trailD >= tr.gap) { e.trailD = 0; G.pools.push({ x: e.x, y: e.y, r: tr.radius, t: 0, delay: 0.35, life: tr.life, tick: 0.4, tk: 0, dmg: tr.damage, a: 0, img: 'fx_bonespikes.webp', sfx: 'bonespike', still: true }); }
    }
    if (e.stateT >= moves.dash.time) {
      if (e.chain > 0) {   // 還沒撲完：重新瞄準，短暫預警後再撲
        e.chain--; e.state = 'dashWind'; e.stateT = 0; e.windT = moves.dash.chainWind; e.atkT = 0; SFX.play(moves.dash.sfx || 'bcharge');
        const ddx = P.x - e.x, ddy = P.y - e.y, dd = Math.hypot(ddx, ddy) || 1; e.dir = { x: ddx / dd, y: ddy / dd };
      } else { e.state = 'chase'; e.stateT = 0; }
    }
  } else if (e.state === 'split') {
    // 時間到、或小凝塊全被打掉：在還活著的小凝塊中間重新聚合。
    const live = G.enemies.filter(o => o.shardOf === e && !o.dead);
    if (e.stateT >= moves.split.time || !live.length) {
      if (live.length) { e.x = live.reduce((a, o) => a + o.x, 0) / live.length; e.y = live.reduce((a, o) => a + o.y, 0) / live.length; }
      for (const o of live) { o.dead = true; o.deadT = 9; addParts(o.x, o.y - 10, 6, '#8a1f2a', 200, 0.4, 5); }
      e.under = false; e.state = 'chase'; e.stateT = 0; e.atkT = 0; e.reformAt = G.t; SFX.play('reform');
      addRing(e.x, e.y, e.r * 3, e.r, 0.4, '#b0352f', 8); shake(5);
    }
  } else if (e.state === 'pulseWind') {
    if (e.stateT >= moves.pulse.windup) {
      for (let i = 0; i < moves.pulse.rings; i++) G.pulses.push({ x: e.x, y: e.y, r: e.r, t: -i * moves.pulse.gap, speed: moves.pulse.speed, max: moves.pulse.max, dmg: moves.pulse.damage, safe: moves.pulse.safe, safeAng: rand(0, Math.PI * 2), hit: false, col: moves.pulse.col });
      SFX.play('pulse'); shake(4); e.atkT = 0; e.state = 'chase'; e.stateT = 0;
    }
  } else if (e.state === 'inhale') {
    const mv = moves.inhale, pdx = e.x - P.x, pdy = e.y - P.y, pd = Math.hypot(pdx, pdy) || 1;
    G.push.x += pdx / pd * mv.pull; G.push.y += pdy / pd * mv.pull;
    e.tickT -= dt;
    if (e.tickT <= 0 && pd <= mv.radius + P.r) { e.tickT = mv.tick; hurtPlayer(mv.damage, true); }
    if (G.parts.length < 500 && Math.random() < dt * 50) { const a = rand(0, 6.28), d = rand(180, 420); G.parts.push({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, vx: -Math.cos(a) * 520, vy: -Math.sin(a) * 520, color: 'rgba(225,245,250,.85)', dur: 0.4, size: 4, t: 0 }); }
    if (e.stateT >= mv.time) {
      e.state = 'chase'; e.stateT = 0;
      // 右心之主：吸完之後在身邊爆發一次（有預警圈，趕快往外跑）
      if (mv.burst) G.hazards.push({ x: e.x, y: e.y, r: mv.burst.radius, t: 0, delay: mv.burst.windup, dmg: mv.burst.damage, fx: 'fx_heartburst.webp', sfx: 'heartburst' });
    }
  } else if (e.state === 'sweepWind') {
    if (e.stateT >= moves.sweep.windup) {
      const ang = Math.atan2(e.dir.y, e.dir.x), R = moves.sweep.radius;
      const pdx = P.x - e.x, pdy = P.y - e.y, pd = Math.hypot(pdx, pdy);
      if (pd <= R + P.r && angleDiff(Math.atan2(pdy, pdx), ang) <= moves.sweep.arc) hurtPlayer(moves.sweep.damage, false);
      SFX.play(moves.sweep.sfx || 'sweep'); shake(5); e.atkT = 0;
      addFx(moves.sweep.fx || 'fx_sweep.webp', e.x + Math.cos(ang) * R * 0.5, e.y + Math.sin(ang) * R * 0.5, R * 1.9, moves.sweep.fx ? ang : ang + Math.PI, moves.sweep.fx ? 0.45 : 0.3, false, 0, e.kind);   // 圖上的弧是往左鼓的，轉半圈讓它朝揮出去的方向
      e.state = 'chase'; e.stateT = 0;
    }
  } else if (e.state === 'stompWind') {
    if (e.stateT >= moves.stomp.windup) {
      G.blasts.push({ x: e.x, y: e.y, r: moves.stomp.radius, t: 0, source: e.kind });
      if (Math.hypot(P.x - e.x, P.y - e.y) <= moves.stomp.radius + P.r) hurtPlayer(moves.stomp.damage, false);
      e.state = 'chase'; e.stateT = 0;
    }
  }
}

// 敵人之間互相推開，不會疊成一團（不然範圍技一下就全部打死）。玩家還是可以穿過敵人，只會受到接觸傷害。
// 場上最多 600 多隻，兩兩比對太慢，所以先把敵人放進格子，每隻只跟自己和右邊、下面幾格的比。
// 正在被擊退或被牽引的敵人先不管，讓那些技能照常把牠們甩開或聚過來；頭目不會被小怪推動。
const SEP_CELL = 64;
// Collision passes touch only these four fields. Keep double precision and
// the original pair order, without looking up heterogeneous enemy properties.
let separationData = new Float64Array(0);
function separateEnemies() {
  if (separationData.length < G.enemies.length * 4) separationData = new Float64Array(G.enemies.length * 4 + 256);
  const data = separationData;
  const grid = new Map(), list = [];
  for (const e of G.enemies) {
    if (e.dead || e.kb || e.pull) continue;
    e.gx = Math.floor(e.x / SEP_CELL); e.gy = Math.floor(e.y / SEP_CELL);
    const key = e.gx * 4096 + e.gy, c = grid.get(key);
    const i = list.length * 4;
    data[i] = e.x; data[i + 1] = e.y; data[i + 2] = e.r; data[i + 3] = e.rank || e.speed <= 0 ? 1 : 0;
    if (c) c.push(i); else grid.set(key, [i]);
    list.push(e);
  }
  const push = (a, b) => {
    const dx = data[b] - data[a], dy = data[b + 1] - data[a + 1], min = data[a + 2] + data[b + 2], d2 = dx * dx + dy * dy;
    if (d2 >= min * min) return;
    let d = Math.sqrt(d2), nx, ny;
    if (d < 0.01) { const ang = Math.random() * 6.283; nx = Math.cos(ang); ny = Math.sin(ang); d = 0; } else { nx = dx / d; ny = dy / d; }
    const over = (min - d) * 0.5;
    // 體型大的、不會動的不讓位：頭目完全不動，其餘各退一半。
    const fa = data[a + 3], fb = data[b + 3];
    if (fa && fb) return;
    const ka = fa ? 0 : fb ? 1 : 0.5, kb = fb ? 0 : fa ? 1 : 0.5;
    data[a] -= nx * over * 2 * ka; data[a + 1] -= ny * over * 2 * ka;
    data[b] += nx * over * 2 * kb; data[b + 1] += ny * over * 2 * kb;
  };
  const NEAR = [[1, 0], [-1, 1], [0, 1], [1, 1]];
  // 一大群同時往玩家擠的時候，推一輪不夠（推開這隻又擠到那隻），所以多推幾輪。
  // 三輪使用相同的分格，保留每輪的推擠順序，只查一次鄰格。
  const cells = [];
  for (const cell of grid.values()) {
    const {gx, gy} = list[cell[0] / 4], neighbours = [];
    for (const [ox, oy] of NEAR) {
      const other = grid.get((gx + ox) * 4096 + gy + oy);
      if (other) neighbours.push(other);
    }
    cells.push({cell,neighbours});
  }
  for (let pass = 0; pass < 3; pass++) for (const {cell,neighbours} of cells) {
    for (let i = 0; i < cell.length; i++) for (let j = i + 1; j < cell.length; j++) push(cell[i], cell[j]);
    for (const other of neighbours) {
      for (let i = 0; i < cell.length; i++) for (let j = 0; j < other.length; j++) push(cell[i], other[j]);
    }
  }
  // 頭目體型比格子大，另外跟所有敵人比一次。
  for (let b = 0; b < list.length; b++) if (list[b].rank) {
    for (let i = 0; i < list.length; i++) if (!list[i].rank) push(b * 4, i * 4);
  }
  for (let i = 0; i < list.length; i++) {
    list[i].x = data[i * 4]; list[i].y = data[i * 4 + 1];
  }
}

// ---------- 技能 ----------
function nearest(range) {
  const P = G.P; let best = null, bd = Infinity;
  for (const e of G.enemies) {
    if (e.dead) continue;
    const d = Math.hypot(e.x - P.x, e.y - P.y) - e.r;
    if (d <= range && d < bd) { bd = d; best = e; }
  }
  return best;
}
function addFx(file, x, y, size, rot, dur, follow, spin, ownerKind) { G.fx.push({ file, x, y, size, rot, dur, t: 0, follow, spin: spin || 0, ownerKind }); }
// max 有給的話，只打扇形裡離自己最近的 max 隻（普攻用）；沒給就是扇形裡全部都打。
function fanHit(ang, radius, id, base, knock, stun, max) {
  const P = G.P;
  let list = G.enemies;
  if (max) {
    list = [];
    for (const e of G.enemies) {
      if (e.dead) continue;
      const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
      if (d > radius + e.r) continue;
      if (d > e.r && angleDiff(Math.atan2(dy, dx), ang) > Math.PI / 4 + Math.asin(Math.min(1, e.r / d))) continue;
      e.fanD = d - e.r; list.push(e);
    }
    list.sort((a, b) => a.fanD - b.fanD); list.length = Math.min(list.length, max);
  }
  for (const e of list) {
    if (e.dead) continue;
    const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
    if (d > radius + e.r) continue;
    if (d > e.r && angleDiff(Math.atan2(dy, dx), ang) > Math.PI / 4 + Math.asin(Math.min(1, e.r / d))) continue;
    hitEnemy(e, base, id);
    if (stun) stunEnemy(e, stun);
    if (knock && !e.rank && !e.dead) {
      const nx = d > 0.1 ? dx / d : Math.cos(ang), ny = d > 0.1 ? dy / d : Math.sin(ang);
      e.kb = { vx: nx * knock / 0.2, vy: ny * knock / 0.2, t: 0.2 }; e.pull = null;
    }
  }
}
// 吟唱：普攻以外、有冷卻的技能，冷卻好了要先吟唱一段時間才放得出來（可以邊走邊吟唱，好幾招可以同時吟唱）。
// 做法不用改各職業的技能程式：吟唱中把冷卻壓在 CAST_HOLD，技能程式就會以為還在冷卻；吟唱完把冷卻歸零、記 castRdy，技能程式照原本的條件放出來。
// 放出去之後冷卻被設回來，castRdy 才清掉；放完立刻補一發（連珠火之類，冷卻被設得比正常的一半還短）不用再吟唱。
// 同一招兩次放出去的間隔不能比普攻的冷卻短：連發、重置冷卻、冷卻縮減都一樣，太快的話把冷卻補到間隔夠為止。
const CAST_K = 0.15, CAST_MIN = 0.2, CAST_MAX = 1.2, CAST_HOLD = 30;
const castable = id => id !== 'basic' && BASE_CD[id] > 0;
const castTime = id => clamp(BASE_CD[id] * CAST_K, CAST_MIN, CAST_MAX) / (1 + Math.max(0, G.st.atkSpeed) + itemValue('tome'));   // 吟唱速度（攻擊速度）越高越快
function updateCasts(dt) {
  const S = G.skills;
  for (const id in S) {
    const s = S[id];
    if (!castable(id)) continue;
    if (s.castT === undefined) {
      if (s.pcd !== undefined && s.pcd <= 0 && s.cd > 0) { s.firedAt = G.t; s.castRdy = s.cd < cooldown(id) * 0.5; }   // 剛放出去
      if (s.firedAt !== undefined) { const gap = s.firedAt + (s.castRdy ? cooldown('basic') : cdFloor(id)) - G.t; if (gap > 0 && s.cd < gap) s.cd = gap; }
      if (s.castRdy || s.cd > dt + 1e-9) { s.pcd = s.cd; continue; }   // 有些技能自己還會再扣一次 dt，所以差一幀就先開始吟唱
      s.castT = 0; s.castDur = castTime(id);
    }
    s.castT += dt;
    if (s.castT >= s.castDur) { s.castT = undefined; s.castRdy = true; s.cd = 0; }
    else s.cd = CAST_HOLD;
    s.pcd = s.cd;
  }
}
// 頭上的吟唱條（同時吟唱好幾招就往上疊）
function drawCasts(P) {
  let n = 0;
  for (const id in G.skills) {
    const s = G.skills[id];
    if (s.castT === undefined || n >= 4) continue;
    const w = 46, x = P.x - w / 2, y = P.y - 78 - n * 12, k = clamp(s.castT / s.castDur, 0, 1);
    ctx.fillStyle = 'rgba(33,26,23,.85)'; ctx.fillRect(x - 2, y - 2, w + 4, 8);
    ctx.fillStyle = '#7fc8ff'; ctx.fillRect(x, y, w * k, 4);
    const ic = SKILLS[id] && SKILLS[id].icon ? img(SKILLS[id].icon) : null;
    if (ic && ready(ic)) { ctx.fillStyle = 'rgba(33,26,23,.85)'; ctx.fillRect(x - 15, y - 4, 12, 12); ctx.drawImage(ic, x - 14, y - 3, 10, 10); }
    n++;
  }
}
function updateSkills(dt) {
  const P = G.P, S = G.skills, st = G.st;
  for (const id in S) if (S[id].cd > 0 && id !== 'charge') S[id].cd -= dt;
  updateCasts(dt);
  updateUlts(dt);
  if (clsHook() && clsHook().skills) { clsHook().skills(dt); return; }   // 其他職業有自己的一套技能

  // 普攻
  let s = S.basic;
  if (s.cd <= 0) {
    const r = 70 * st.area * (1 + s.b.area), e = nearest(r);
    if (e) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x);
      if (s.ult && ultTick('basic')) ultBasic(r, ang); else fanHit(ang, r, 'basic', BASE_DMG.basic, 0, 0, basicTargets());
      addFx('fx_slash.webp', P.x + Math.cos(ang) * r * 0.5, P.y - 18 + Math.sin(ang) * r * 0.5, r * 1.3, ang, 0.2);
      SFX.play('slash'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
  }
  // 迴旋斬
  if ((s = S.whirl) && s.cd <= 0) {
    const r = 90 * st.area * (1 + s.b.area) * (1 + (S.whirlM ? 0.3 * (1 + talentEff('whirlM')) + S.whirlM.b.area : 0));
    if (nearest(r) && S.hurricane) {
      // 奧義「颶風斬」：改成持續 1 秒的旋風，每 0.25 秒打一次。
      G.whirlHits = 0;
      G.spin = { t: 0, next: 0, r, ratio: 0.5 * (1 + S.hurricane.b.power + talentEff('hurricane')) };
      addFx(ready(img('fx_hurricane.webp')) ? 'fx_hurricane.webp' : 'fx_whirl.webp', P.x, P.y, r * 2.6, 0, 1.0, true, 11);
      SFX.play('wind');
      SFX.play('whirl'); s.cd = cooldown('whirl'); P.atkT = 0; if (s.ult) ultWhirl(r); if (hasUlt('whirlM') && ultTick('whirlM')) ultTornado(); whirlAfter(s, r);
    } else if (nearest(r)) {
      G.whirlHits = 0;
      for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= r + e.r) whirlHit(e, BASE_DMG.whirl, r);
      addFx('fx_whirl.webp', P.x, P.y, r * 2.15, 0, 0.3, true, 9);
      SFX.play('whirl'); s.cd = cooldown('whirl'); P.atkT = 0; if (s.ult) ultWhirl(r); if (hasUlt('whirlM') && ultTick('whirlM')) ultTornado(); whirlAfter(s, r);
    }
  }
  if (G.spin) {
    const sp = G.spin; sp.t += dt;
    while (sp.next <= sp.t && sp.next < 1) {
      sp.next += 0.25;
      for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= sp.r + e.r) whirlHit(e, BASE_DMG.whirl * sp.ratio, sp.r);
    }
    if (sp.t >= 1) { G.spin = null; if (S.whirl) S.whirl.cd *= 1 - 0.01 * tl('whirl', 'haste') * Math.min(10, G.whirlHits); } else P.atkT = Math.min(P.atkT, 0.2);
  }
  // 戰吼
  if ((s = S.cry) && s.cd <= 0) {
    const r = 200 * st.area * (1 + s.b.area) * (1 + talentEff('cry'));
    let any = false;
    for (const e of G.enemies) {
      if (e.dead || e.rank) continue;
      const d = Math.hypot(e.x - P.x, e.y - P.y);
      if (d <= r + e.r && d > 44) { e.pull = { x: P.x, y: P.y, t: Math.max(0.6, d / 300) }; any = true; }
    }
    if (any) { addFx('fx_cry.webp', P.x, P.y, r * 2, 0, 0.5, true); SFX.play('roar'); s.cd = cooldown('cry'); if (s.ult) ultCry(r * ultA('cry')); }
  }
  // ---- 劍士通用輔助技 ----
  // 劍氣護體：補一層臨時護盾（身上那層還比較厚就不動它）。
  if ((s = S.aegis)) {
    const v = AEGIS_BASE + s.b.shield;
    if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('holy'); addRing(P.x, P.y, 14, 64, 0.45, '#9fd4ff', 7, true); addParts(P.x, P.y - 20, 10, '#cfeaff', 180, 0.5, 4); }
  }
  // 調息：有受傷才放，滿血時留著不浪費。
  if ((s = S.breath)) {
    if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
      const v = st.maxHp * (BREATH_BASE + s.b.heal); P.hp = Math.min(st.maxHp, P.hp + v); s.cd = cooldown('breath'); SFX.play('heal');
      G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); addRing(P.x, P.y, 10, 50, 0.5, '#8fe08a', 6, true); addParts(P.x, P.y - 10, 12, '#b8f2a8', 140, 0.7, 4);
    }
  }
  // 威嚇：附近有敵人才放。
  if ((s = S.daunt)) {
    if (s.cd <= 0) {
      const r = 160 * st.area * (1 + s.b.area); let any = false;
      for (const e of G.enemies) {
        if (e.dead || Math.hypot(e.x - P.x, e.y - P.y) > r + e.r) continue;
        stunEnemy(e, DAUNT_STUN); e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, DAUNT_VULN + s.b.vuln); e.vulnT = 4; any = true;
      }
      if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#e0503a', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(255,220,120,.8)', 4); shake(3); }
    }
  }
  // ---- 破軍劍客專屬 ----
  // 天嵐：朝最近的敵人放出一道會前進的龍捲風。
  if ((s = S.tempest) && s.cd <= 0) {
    const e = nearest(520);
    if (e) {
      const a = Math.atan2(e.y - P.y, e.x - P.x);
      G.twisters.push({ x: P.x + Math.cos(a) * 40, y: P.y + Math.sin(a) * 40, vx: Math.cos(a) * TEMPEST_SPEED, vy: Math.sin(a) * TEMPEST_SPEED, t: 0, tk: 0, dur: TEMPEST_TIME + s.b.dur, r: 78 * st.area * (1 + s.b.area) });
      s.cd = cooldown('tempest'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1; SFX.play('gust');
    }
  }
  for (const w of G.twisters) {
    w.t += dt; w.tk -= dt; w.x += w.vx * dt; w.y += w.vy * dt;
    if (w.tk > 0 || !S.tempest) continue;
    w.tk = TEMPEST_TICK;
    for (const e of G.enemies) {
      if (e.dead || Math.hypot(e.x - w.x, e.y - w.y) > w.r + e.r) continue;
      hitEnemy(e, BASE_DMG.tempest, 'tempest', false, 0.10 * tl('whirl3', 'sig'));
      if (!e.dead && !e.rank && !e.kb && e.speed > 0) e.pull = { x: w.x, y: w.y, t: 0.18 };
    }
  }
  if (G.twisters.length) G.twisters = G.twisters.filter(w => w.t < w.dur);
  // 天墜劍：附近有敵人才放。每把劍各自挑一個目標，一把接一把落下。
  if ((s = S.skyblade) && s.cd <= 0) {
    const cand = G.enemies.filter(e => !e.dead && !e.under && Math.hypot(e.x - P.x, e.y - P.y) <= 430);
    if (cand.length) {
      const n = 3 + s.b.count, r = 70 * st.area * (1 + s.b.area);
      for (let i = 0; i < n; i++) { const e = cand[Math.floor(Math.random() * cand.length)]; G.skyblades.push({ x: e.x + rand(-12, 12), y: e.y + rand(-12, 12), r, t: -i * 0.13 }); }
      s.cd = cooldown('skyblade'); P.atkT = 0; SFX.play('skyblade');
    }
  }
  for (const b of G.skyblades) {
    b.t += dt;
    if (b.t >= SKY_FALL && !b.done) {
      b.done = true;
      hitFresh('skyblade');
      if (S.skyblade) for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - b.x, e.y - b.y) <= b.r + e.r) hitEnemy(e, BASE_DMG.skyblade, 'skyblade', false, 0.10 * tl('wave3', 'sig'));
      addRing(b.x, b.y, 12, b.r, 0.3, '#ffe9a0', 6); addParts(b.x, b.y, 8, '#fff3c4', 220, 0.4, 4); shake(2); SFX.play('skyhit');
    }
  }
  if (G.skyblades.length) G.skyblades = G.skyblades.filter(b => b.t < SKY_FALL + 0.4);
  // 劍域：附近有敵人才展開；展開期間每一刻都讓範圍裡的敵人緩速、易傷。
  if ((s = S.domain)) {
    if (s.cd <= 0 && nearest(230)) { G.buffs.domain = DOMAIN_TIME + s.b.dur + 0.6 * tl('wall3', 'sig'); s.cd = cooldown('domain'); SFX.play('domain'); shake(2); }
    if (G.buffs.domain > 0) {
      const r = domainR(), v = DOMAIN_VULN + s.b.vuln;
      for (const e of G.enemies) {
        if (e.dead || Math.hypot(e.x - P.x, e.y - P.y) > r + e.r) continue;
        if (!(e.slowT > 0.3 && e.slowK < DOMAIN_SLOW)) { e.slowT = 0.25; e.slowK = DOMAIN_SLOW; }
        if (!(e.vulnT > 0.3 && e.vuln > v)) { e.vuln = v; e.vulnT = 0.3; }
      }
    }
  }
  // 疾步：沿用加速藥劑的那個狀態。
  if ((s = S.stride)) {
    if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#a8f0e0', 220, 0.4, 4); recalc(); }
  }
  // 蓄力
  if ((s = S.charge) && !P.charged) {
    s.cd -= dt;
    if (s.cd <= 0) { P.charged = true; s.cd = cooldown('charge'); }
  }
  // 劍氣斬
  if ((s = S.wave) && s.cd <= 0) {
    const range = 400 * (1 + s.b.range + (S.waveM ? 0.3 * (1 + talentEff('waveM')) + S.waveM.b.range : 0)), e = nearest(range);
    if (e) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x), n = 1 + s.b.count + (tl('wave', 'haste') && ++s.m % 4 === 0 ? tl('wave', 'haste') : 0), w = 30 * st.area * (1 + 0.15 * tl('wave', 'expand'));
      const crit = P.charged, extra = crit && S.charge ? S.charge.b.dmg + talentEff('charge') : 0;
      P.charged = false;
      // 奧義「十字劍氣」：以瞄準的方向為前，再加左、右、後。
      // 終極技「隕星劍」：每第 5 發另外召來一把從天而降的巨劍。
      const giant = false, gw = w, gr = range;
      if (s.ult && ultTick('wave')) ultWave();
      if (S.cross && ready(img('fx_cross.webp'))) addFx('fx_cross.webp', P.x, P.y - 12, 210, ang, 0.32);
      const dirs = S.cross ? 4 : 1, sideExtra = S.cross ? S.cross.b.side + talentEff('cross') : 0;
      for (let k = 0; k < dirs; k++) {
        const a = ang + k * Math.PI / 2;
        for (let i = 0; i < (k ? 1 : n); i++) {   // 劍氣數量只加在正前方
          const off = k ? 0 : (i - (n - 1) / 2) * w * 0.75;
          G.waves.push({ x: P.x - Math.sin(a) * off, y: P.y + Math.cos(a) * off, ang: a, left: gr, range: gr, w: gw, pierce: giant || !!S.waveM, base: BASE_DMG.wave, giant, boom: crit && hasUlt('charge'), crit, extra: extra + (k ? sideExtra : 0), hit: new Set() });
        }
      }
      SFX.play('wave'); s.cd = cooldown('wave'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
  }
  // 重擊（有盾牌時是盾擊）
  if ((s = S.bash) && s.cd <= 0) {
    const r = 100 * st.area * (1 + s.b.area), e = nearest(r);
    if (e) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x);
      // 厚積：傷害加上護盾上限的一部分。震盪：命中定身。乘勝：有擊殺就縮短冷卻。
      const k0 = G.kills;
      const sb = hasShield();   // 有盾牌：盾擊，傷害與擊退都更高
      fanHit(ang, r, 'bash', (BASE_DMG.bash + st.shieldMax * 0.06 * tl('wall', 'bmastery')) * (sb ? 1 + SHIELD_BASH_DMG : 1), 80 * (1 + s.b.knock) * (sb ? 1 + SHIELD_BASH_KNOCK : 1), 0.3 * tl('wall', 'expand'));
      if (s.ult) ultBash(ang);
      addFx('fx_bash.webp', P.x + Math.cos(ang) * r * 0.55, P.y - 14 + Math.sin(ang) * r * 0.55, r * 1.25, ang, 0.25);
      SFX.play('bash'); s.cd = cooldown('bash') * (G.kills > k0 ? 1 - 0.15 * tl('wall', 'haste') : 1); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
  }
}
// ---------- 終極技 ----------
// 每一招技能各有一張終極技卡：那招升到 Lv 5 之後才會出現，出現機率很低，每招只能拿一次。
// 拿到後那招會多一段更強、特效更華麗的效果。
const ULT_LEVEL = 5, ULT_WEIGHT = 0.2;
const ULTS = {
  basic: { name: '殘影連斬', desc: '每第 4 下普攻時，分出三道殘影衝向附近的三個敵人各砍一刀，每刀傷害 300%' },
  whirl: { name: '天崩旋', desc: '迴旋斬施放完後，一圈劍氣向四面八方擴散到 2.5 倍半徑，造成同等傷害並擊退' },
  cry: { name: '震魂吼', desc: '戰吼同時造成 25 傷害，並讓被拉過來的敵人定身 1.5 秒' },
  whirlM: { name: '龍捲', desc: '每第 3 次迴旋斬捲起一道龍捲風：持續 5 秒，自己追著敵人跑，把附近的敵人吸過去並每 0.3 秒造成 6 傷害' },
  wave: { name: '隕星劍', desc: '每第 5 發劍氣斬時，一把巨劍從天而降砸在敵人最密集的地方：半徑 150、傷害 400%，並定身 0.6 秒' },
  charge: { name: '雷霆蓄力', desc: '蓄力的那一發命中時引發雷爆，對半徑 120 內的敵人造成 200% 傷害' },
  waveM: { name: '霜痕', desc: '劍氣飛過的地面結霜 3 秒：踩在上面的敵人緩速 50%，並每 0.5 秒受到 4 傷害' },
  bash: { name: '崩山擊', desc: '盾擊後地面朝前方裂開 320 長，造成 150% 傷害並定身 1 秒' },
  wall: { name: '聖盾爆發', desc: `護盾全滿時，每 ${NOVA_CD} 秒向四周放出一圈聖光，傷害是護盾上限的 150%，半徑 160` },
  counter: { name: '荊棘反噬', desc: `不必等護盾被打破：每次受傷，地面都會竄出一圈荊棘反擊（每 ${THORN_CD} 秒最多一次）` },
};
for (const id in ULTS) ULTS[id].icon = `ult_${id}.webp`;
const ULT_FX = ['fx_tornado.webp', 'fx_bigsword.webp', 'fx_thorn.webp', 'fx_frost.webp', 'fx_thunder.webp', 'fx_fissure.webp', 'fx_holy.webp', 'fx_roar.webp', 'fx_impact.webp'];
function hasUlt(id) { return !!(G.skills[id] && G.skills[id].ult); }
// 終極技拿到之後還能繼續升級（沒有上限）：每張卡強化「範圍」或「冷卻」其中一項。
// 冷卻分兩種：ULT_EVERY 是「每第幾下觸發」的招，升級後更常觸發，最快每一下都觸發；
// ULT_TIME 是有自己秒數的招，升級後秒數變短，不會短過 ULT_TIME_MIN。其餘的終極技每次都跟著技能發動，沒有冷卻可以縮，只會抽到範圍。
const ULT_EVERY = { basic: 4, whirlM: 3, wave: 5 };
const ULT_TIME = { basic: 0, wall: NOVA_CD, counter: THORN_CD }, ULT_TIME_MIN = { basic: 0, wall: 1, counter: 0.5 };   // basic：只有死靈法師的普攻終極技用秒數（necro.js）
const ULT_UP = { area: 0.12, cd: 0.15 }, ULT_UP_WEIGHT = 0.5;
function ultU(id) { const sk = G.skills[id]; if (!sk.u) sk.u = { area: 0, cd: 0, lv: 1 }; return sk.u; }
function ultA(id) { const sk = G.skills[id]; return 1 + (sk && sk.u ? sk.u.area : 0); }                 // 範圍倍率
function ultTime(id) { return Math.max(ULT_TIME_MIN[id], ULT_TIME[id] / ((1 + ultU(id).cd) * ultHaste(id))); }          // 有秒數的招：目前的冷卻
function ultEvery(id) { return Math.max(1, ULT_EVERY[id] / ((1 + ultU(id).cd) * ultHaste(id))); }                       // 每第幾下觸發（可以不是整數）
// 「每第 N 下觸發」的計數：每放一次技能加 1，累積到門檻就觸發一次。
function ultTick(id) { const sk = G.skills[id], n = ultEvery(id); sk.acc = (sk.acc || 0) + 1; if (sk.acc < n - 1e-6) return false; sk.acc = Math.min(sk.acc - n, n - 1); return true; }
function ultCdMaxed(id) { return ULT_EVERY[id] ? ultEvery(id) <= 1 : ULT_TIME[id] ? ultTime(id) <= ULT_TIME_MIN[id] : true; }
// 這些終極技的效果沒有範圍可以放大（例如機率、層數、緩速幅度），抽到「範圍」等於白抽。
const ULT_NOAREA = new Set('multi frostM killM miasma venomM shade dashstep calm iaiM stopfield stasisM accelM gravity riftM raise corpse corpseM holyshock twinhammer refuge combo qiball stomp thornmail thornM ironhoof contagion hexM wraithbolt wraithM fester mireM backhook hookM coinshot plunder coinM mgturret grenade mine droneM enchslash enchM quicken riftgate quakeslash boneM hooksweep sbwave risesword resonance'.split(' '));
const ULT_BASIC_NOAREA = new Set(['assassin', 'bladesaint', 'chrono', 'engineer', 'necro', 'spellblade', 'thief', 'warlock']);   // 這些職業的普攻終極技沒有範圍，或放大了也打不到更多人
function ultUpKeys(id) { const k = []; if (!(id === 'basic' ? ULT_BASIC_NOAREA.has(heroClass()) : ULT_NOAREA.has(id))) k.push('area'); if (!ultCdMaxed(id)) k.push('cd'); return k; }
function rollUltUp(id) {
  const tier = rollTier(), mult = tier === 5 ? 2.5 : TIERS[tier].mult;
  const keys = ultUpKeys(id).length ? ultUpKeys(id) : ['area'], key = keys[Math.floor(Math.random() * keys.length)];
  return { tier, key, amount: ULT_UP[key] * mult };
}
function ultCdText(id, cd) {
  const u = ultU(id), keep = u.cd; u.cd = cd;
  const t = ULT_EVERY[id] ? `每 ${(Math.round(ultEvery(id) * 10) / 10)} 下觸發一次` : `每 ${ultTime(id).toFixed(1)} 秒一次`;
  u.cd = keep; return t;
}
function ultIcon(id) { return ready(img(ULTS[id].icon)) ? ULTS[id].icon : SKILLS[id].icon; }
// 終極技升級卡有自己的圖示（ultup_<招式>.webp，Codex CLI 生成）；還沒載好就先用終極技原本的圖示。
for (const id in ULTS) img(`ultup_${id}.webp`);
function ultUpIcon(id) { const f = id === 'basic' && heroClass() === 'ranger' ? 'ultup_basic_bow.webp' : id === 'basic' && heroClass() === 'mage' ? 'ultup_basic_staff.webp' : id === 'basic' && heroClass() === 'assassin' ? 'ultup_basic_dagger.webp' : id === 'basic' && heroClass() === 'bladesaint' ? 'ultup_basic_katana.webp' : id === 'basic' && heroClass() === 'chrono' ? 'ultup_basic_tome.webp' : id === 'basic' && heroClass() === 'berserker' ? 'ultup_basic_axe.webp' : id === 'basic' && heroClass() === 'necro' ? 'ultup_basic_scythe.webp' : id === 'basic' && heroClass() === 'paladin' ? 'ultup_basic_mace.webp' : id === 'basic' && heroClass() === 'monk' ? 'ultup_basic_knuckle.webp' : id === 'basic' && heroClass() === 'knight' ? 'ultup_basic_spear.webp' : id === 'basic' && heroClass() === 'warlock' ? 'ultup_basic_talisman.webp' : id === 'basic' && heroClass() === 'thief' ? 'ultup_basic_throwing.webp' : id === 'basic' && heroClass() === 'engineer' ? 'ultup_basic_gun.webp' : id === 'basic' && heroClass() === 'spellblade' ? 'ultup_basic_runeblade.webp' : `ultup_${id}.webp`; return ready(img(f)) ? f : ultIcon(id); }

// 特效的零件：擴散的環、粒子、閃電、地裂、畫面震動與閃光。
function addRing(x, y, r0, r1, dur, color, width, follow) { G.rings.push({ x, y, r0, r1, dur, color, width: width || 6, follow, t: 0 }); }
function addParts(x, y, n, color, speed, dur, size) {
  for (let i = 0; i < n && G.parts.length < 500; i++) {
    const a = rand(0, Math.PI * 2), v = speed * rand(0.4, 1);
    G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, dur: dur * rand(0.6, 1), size: size * rand(0.6, 1.2), t: 0 });
  }
}
function addBolt(x0, y0, x1, y1) {
  const pts = [[x0, y0]], n = 6;
  for (let i = 1; i < n; i++) pts.push([x0 + (x1 - x0) * i / n + rand(-16, 16), y0 + (y1 - y0) * i / n + rand(-16, 16)]);
  pts.push([x1, y1]);
  G.bolts.push({ pts, t: 0, dur: 0.28 });
}
function shake(v) { G.shake = Math.max(G.shake, v); }
function basicTargets() { return 1 + (G.skills.basic.b.targets || 0); }
function stunEnemy(e, t) { if (!e.rank) e.stun = Math.max(e.stun || 0, t); }

// 殘影連斬：三道殘影衝向附近的三個敵人各砍一刀。
function ultBasic(r, ang) {
  const P = G.P; SFX.play('dash');
  fanHit(ang, r, 'basic', BASE_DMG.basic, 0, 0, basicTargets());
  const near = G.enemies.filter(e => !e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= 280 * ultA('basic') + e.r)
    .sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, 3);
  for (const e of near) {
    const dir = e.x < P.x ? -1 : 1;
    G.ghosts.push({ x0: P.x, y0: P.y, x1: e.x - dir * (e.r + 14), y1: e.y, flip: dir < 0, t: 0, dur: 0.34 });
    addParts(e.x, e.y - 14, 8, '#d9c8ff', 240, 0.35, 4);
    hitEnemy(e, BASE_DMG.basic * 3, 'basic');
  }
  if (near.length) shake(3);
}
// 隕星劍：巨劍從天而降，砸在敵人最密集的地方。
function ultWave() {
  const P = G.P, pool = G.enemies.filter(e => !e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= 600);
  if (!pool.length) return;
  let best = pool[0], bn = -1;
  for (let i = 0; i < 8; i++) {
    const c = pool[Math.floor(Math.random() * pool.length)];
    let n = 0; for (const e of pool) if (Math.hypot(e.x - c.x, e.y - c.y) <= 120) n++;
    if (n > bn) { bn = n; best = c; }
  }
  G.meteors.push({ x: best.x, y: best.y, r: 150 * ultA('wave'), delay: 0.7, t: 0, done: false }); SFX.play('fall');
}
function meteorLand(m) {
  m.done = true; SFX.play('impact');
  for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - m.x, e.y - m.y) <= m.r + e.r) { hitEnemy(e, BASE_DMG.wave * 4, 'wave'); stunEnemy(e, 0.6); }
  addFx('fx_impact.webp', m.x, m.y, m.r * 2.5, rand(0, 6.28), 0.5);
  addRing(m.x, m.y, 30, m.r, 0.4, '#ffe58a', 12); addRing(m.x, m.y, 10, m.r * 1.3, 0.55, 'rgba(255,255,255,.7)', 5);
  addParts(m.x, m.y - 10, 36, '#ffd98a', 460, 0.7, 7); addParts(m.x, m.y - 10, 16, '#8a6a4a', 300, 0.6, 6);
  shake(10); G.flash = Math.max(G.flash, 0.3);
}
// 龍捲：一道自己追著敵人跑的龍捲風。
function ultTornado() {
  if (G.tornadoes.length >= 2) G.tornadoes.shift();
  G.tornadoes.push({ x: G.P.x, y: G.P.y, t: 0, dur: 5, tick: 0, k: ultA('whirlM') }); SFX.play('wind');
}
// 天崩旋：迴旋斬之後，一圈劍氣向外擴散。命中判定用一圈往外長的環。
function ultWhirl(r) {
  const P = G.P; SFX.play('spread');
  const far = r * 2.5 * ultA('whirl');
  G.shocks.push({ x: P.x, y: P.y, r, max: far, hit: new Set(), base: BASE_DMG.whirl, id: 'whirl', knock: 60, n: 14, color: '#7ff0d8' });
  addRing(P.x, P.y, r * 0.5, far, 0.5, 'rgba(127,240,216,.7)', 5);
  addParts(P.x, P.y - 10, 26, '#b9fff0', 380, 0.55, 5);
  shake(4);
}
// 震魂吼：戰吼帶傷害與定身。
function ultCry(r) {
  const P = G.P;
  for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= r + e.r) { hitEnemy(e, 25, 'cry'); stunEnemy(e, 1.5); }
  for (let i = 0; i < 3; i++) G.rings.push({ x: P.x, y: P.y, r0: 20, r1: r, dur: 0.45, color: '#ffd23a', width: 9 - i * 2, follow: false, t: -i * 0.09 });
  // 音波圖是朝上鼓起的弧形：朝四個方向各放一道，圍成一圈往外震開。
  for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2; addFx('fx_roar.webp', P.x + Math.cos(an) * r * 0.5, P.y + Math.sin(an) * r * 0.5, r * 1.15, an + Math.PI / 2, 0.5); }
  addParts(P.x, P.y - 20, 30, '#ffd23a', 420, 0.5, 6);
  shake(7); G.flash = Math.max(G.flash, 0.25);
}
// 雷霆蓄力：命中點的雷爆。
function ultCharge(x, y) {
  SFX.play('thunder');
  const R = 120 * ultA('charge');
  for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - x, e.y - y) <= R + e.r) hitEnemy(e, BASE_DMG.wave * 2, 'charge');
  for (let i = 0; i < 7; i++) { const a = rand(0, Math.PI * 2); addBolt(x, y - 10, x + Math.cos(a) * (R + 10), y - 10 + Math.sin(a) * (R + 10)); }
  addBolt(x + rand(-30, 30), y - 420, x, y - 10);
  addFx('fx_thunder.webp', x, y - 10, R * 2.5, rand(0, 6.28), 0.4);
  addRing(x, y, 20, R, 0.3, '#bfe8ff', 7);
  addParts(x, y - 10, 24, '#e6f6ff', 360, 0.4, 5);
  shake(6); G.flash = Math.max(G.flash, 0.3);
}
// 崩山擊：朝前方裂開的地面。
function ultBash(ang) {
  SFX.play('quake');
  const P = G.P, K = ultA('bash'), len = 320 * K, half = 34 * K, cx = Math.cos(ang), sy = Math.sin(ang);
  for (const e of G.enemies) {
    if (e.dead) continue;
    const dx = e.x - P.x, dy = e.y - P.y, along = dx * cx + dy * sy, side = Math.abs(-dx * sy + dy * cx);
    if (along >= 0 && along <= len + e.r && side <= half + e.r) { hitEnemy(e, BASE_DMG.bash * 1.5, 'bash'); stunEnemy(e, 1); }
  }
  const pts = [];
  for (let i = 0; i <= 10; i++) { const d = len * i / 10, o = i === 0 ? 0 : rand(-16, 16); pts.push([P.x + cx * d - sy * o, P.y + sy * d + cx * o]); }
  G.fissures.push({ pts, t: 0, dur: 0.9, x: P.x, y: P.y, ang, len });
  for (let i = 2; i <= 10; i += 2) addParts(pts[i][0], pts[i][1], 6, '#ffb060', 260, 0.5, 6);
  shake(8);
}
// 聖盾爆發：護盾全滿時定時放出的聖光。
function ultWall(r, dmg) {
  const P = G.P; SFX.play('holy');
  for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= r + e.r) hitEnemy(e, dmg, 'wall');
  addFx('fx_holy.webp', P.x, P.y, r * 2.4, 0, 0.55, true, 1.5);
  addRing(P.x, P.y, 30, r, 0.45, '#ffe58a', 10);
  addParts(P.x, P.y - 16, 28, '#fff3b0', 340, 0.6, 5);
  shake(4);
}
// 反擊：護盾被打破時（或有終極技時每次受傷）對周圍造成傷害。
function counterBurst(flashy) {
  const P = G.P, c = G.skills.counter, r = 120 * G.st.area * (1 + c.b.area) * (flashy ? ultA('counter') : 1);
  addFx('fx_counter.webp', P.x, P.y, r * 2, 0, 0.4, true);
  for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= r + e.r) hitEnemy(e, BASE_DMG.counter, 'counter');
  if (!flashy) return;
  SFX.play('thorn');
  // 終極技「荊棘反噬」：地面竄出兩圈尖刺。
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 9 + ring * 5; i++) {
    const a = i / (9 + ring * 5) * Math.PI * 2 + ring * 0.3, d = r * (0.5 + ring * 0.42);
    G.spikes.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, h: 38 + ring * 16, lean: Math.cos(a) * 0.35, t: -ring * 0.07, dur: 0.6 });
  }
  addParts(P.x, P.y - 6, 18, '#7d9a4a', 300, 0.45, 5);
  shake(5);
}
// 常駐的終極技與擴散中的劍氣，每一格都要算。
function updateUlts(dt) {
  const P = G.P, S = G.skills, st = G.st;
  // 殘風：迴旋斬留下的風場，每 0.5 秒打一次。
  for (const gu of G.gusts) {
    gu.t += dt; gu.tick -= dt;
    if (gu.tick > 0) continue;
    gu.tick = 0.5;
    for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - gu.x, e.y - gu.y) <= gu.r + e.r) hitEnemy(e, BASE_DMG.whirl * gu.ratio, 'whirl');
  }
  G.gusts = G.gusts.filter(gu => gu.t < gu.dur);
  // 龍捲：追最近的敵人，把附近的吸過去並持續傷害。
  for (const tn of G.tornadoes) {
    tn.t += dt; tn.tick -= dt;
    let target = null, bd = 420;
    for (const e of G.enemies) { if (e.dead) continue; const d = Math.hypot(e.x - tn.x, e.y - tn.y); if (d < bd) { bd = d; target = e; } }
    if (target && bd > 10) { tn.x += (target.x - tn.x) / bd * 130 * dt; tn.y += (target.y - tn.y) / bd * 130 * dt; }
    if (tn.tick <= 0) {
      tn.tick = 0.3;
      for (const e of G.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - tn.x, e.y - tn.y);
        if (d <= 62 * tn.k + e.r) hitEnemy(e, 6, 'whirlM');
        else if (d <= 130 * tn.k && !e.rank && !e.kb) e.pull = { x: tn.x, y: tn.y, t: 0.3 };
      }
    }
    if (G.parts.length < 500 && Math.random() < dt * 30) { const a = rand(0, 6.28); G.parts.push({ x: tn.x + Math.cos(a) * 40, y: tn.y - rand(0, 90), vx: -Math.sin(a) * 160, vy: -30, color: '#d8fff6', dur: 0.4, size: 4, t: 0 }); }
  }
  G.tornadoes = G.tornadoes.filter(tn => tn.t < tn.dur);
  // 隕星劍：落地的那一刻才造成傷害。
  for (const m of G.meteors) { m.t += dt; if (!m.done && m.t >= m.delay) meteorLand(m); }
  G.meteors = G.meteors.filter(m => m.t < m.delay + 0.7);
  // 霜痕：踩在上面的敵人緩速，每 0.5 秒受一次傷害。
  for (const f of G.frost) f.t += dt;
  G.frost = G.frost.filter(f => f.t < f.dur);
  G.frostT -= dt;
  const frostHit = G.frostT <= 0;
  if (frostHit) G.frostT = 0.5;
  if (G.frost.length) for (const e of G.enemies) {
    if (e.dead) continue;
    for (const f of G.frost) {
      if (Math.abs(e.x - f.x) > f.r + e.r || Math.hypot(e.x - f.x, e.y - f.y) > f.r + e.r) continue;
      e.slowT = 0.3; e.slowK = 0.5;
      if (frostHit) hitEnemy(e, 4, 'waveM');
      break;
    }
  }
  // 聖盾爆發
  if (hasUlt('wall') && st.shieldMax > 0 && P.shield >= st.shieldMax - 0.01) {
    S.wall.nova = (S.wall.nova === undefined ? NOVA_CD : S.wall.nova) - dt;
    const nr = 160 * ultA('wall');
    if (S.wall.nova <= 0 && nearest(nr)) { ultWall(nr, st.shieldMax * 1.5); S.wall.nova = ultTime('wall'); }
  }
  // 向外擴散的劍氣環
  for (const k of G.shocks) {
    k.r += 520 * dt;
    for (const e of G.enemies) {
      if (e.dead || k.hit.has(e)) continue;
      const dx = e.x - k.x, dy = e.y - k.y, d = Math.hypot(dx, dy);
      if (d > k.r + e.r) continue;
      k.hit.add(e); hitEnemy(e, k.base, k.id);
      if (k.knock && !e.rank && !e.dead && d > 1) { e.kb = { vx: dx / d * k.knock / 0.2, vy: dy / d * k.knock / 0.2, t: 0.2 }; e.pull = null; }
    }
  }
  G.shocks = G.shocks.filter(k => k.r < k.max);
}
function drawUltFx() {
  const P = G.P, wv = img('fx_wave.webp');
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // 地裂：外面一層橘光，中間是深色裂縫。
  for (const f of G.fissures) {
    const a = 1 - f.t / f.dur, grow = Math.min(1, f.t / 0.12), n = Math.max(2, Math.ceil(f.pts.length * grow));
    const cim = img('fx_fissure.webp');
    if (ready(cim)) {
      // 圖是由左往右的裂縫：轉到盾擊的方向，從玩家腳下一路裂出去。
      const L = f.len * 1.1;
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.5); ctx.translate(f.x, f.y); ctx.rotate(f.ang);
      ctx.beginPath(); ctx.rect(0, -L / 2, L * grow, L); ctx.clip();
      ctx.drawImage(cim, 0, -L / 2, L, L); ctx.restore();
      continue;
    }
    const path = () => { ctx.beginPath(); ctx.moveTo(f.pts[0][0], f.pts[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(f.pts[i][0], f.pts[i][1]); };
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ff9a3a'; ctx.lineWidth = 26; path(); ctx.stroke();
    ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 14; path(); ctx.stroke();
    ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 6; path(); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  drawAfxStatus();
  for (const r of G.rings) {
    if (r.t < 0) continue;
    if (ctx.accent && (r.color === 'rgba(120,200,235,.5)' || (r.color === '#bfe8ff' && r.r1 === 34)) && !ctx.accent(r.x, r.y)) continue;
    const k = r.t / r.dur, rad = r.r0 + (r.r1 - r.r0) * (1 - (1 - k) * (1 - k));
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = r.color; ctx.lineWidth = r.width * (1 - k * 0.6);
    ctx.beginPath(); ctx.arc(r.follow ? P.x : r.x, r.follow ? P.y : r.y, rad, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // 擴散的劍氣：一圈新月形劍氣朝外飛。
  const crescents = (x, y, rad, n, alpha, ray, color) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x + Math.cos(a) * rad, y - 12 + Math.sin(a) * rad); ctx.rotate(a);
      if (ray) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-26, -5); ctx.lineTo(22, 0); ctx.lineTo(-26, 5); ctx.closePath(); ctx.fill(); }
      else if (ready(wv)) ctx.drawImage(wv, -34, -34, 68, 68);
      else { ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-14, 0, 22, -0.9, 0.9); ctx.stroke(); }
      ctx.restore();
    }
  };
  for (const k of G.shocks) crescents(k.x, k.y, k.r, k.n, Math.min(1, (k.max - k.r) / (k.max * 0.25)), false, k.color);
  for (const b of G.blades) { const k = b.t / 0.35; crescents(b.x, b.y, b.r + (b.max - b.r) * k, b.n, 1 - k, b.ray, b.color); }
  // 殘風：原地慢慢轉、漸漸變淡的風圈。
  for (const gu of G.gusts) {
    const wim = img('fx_whirl.webp'), a = Math.min(1, (gu.dur - gu.t) / 0.6) * 0.45;
    if (!ready(wim)) continue;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(gu.x, gu.y - 6); ctx.scale(1, 0.8); ctx.rotate(gu.t * 5);
    ctx.drawImage(wim, -gu.r * 1.05, -gu.r * 1.05, gu.r * 2.1, gu.r * 2.1); ctx.restore();
  }
  // 霜痕：地上一片一片的冰。
  for (const f of G.frost) {
    const a = Math.min(1, f.t / 0.15) * Math.min(1, (f.dur - f.t) / 0.6);
    const fim = img('fx_frost.webp');
    if (ready(fim)) {
      // 圖本身已經畫成有透視的扁平冰面，只做左右翻面來增加變化。
      ctx.save(); ctx.globalAlpha = 0.92 * a; ctx.translate(f.x, f.y); if (f.a > 3) ctx.scale(-1, 1);
      ctx.drawImage(fim, -f.r * 1.6, -f.r * 1.6, f.r * 3.2, f.r * 3.2); ctx.restore();
      continue;
    }
    ctx.globalAlpha = 0.5 * a; ctx.fillStyle = '#bfeaff';
    ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.9 * a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const an = f.a + i * 2.09; ctx.beginPath(); ctx.moveTo(f.x - Math.cos(an) * f.r * 0.5, f.y - Math.sin(an) * f.r * 0.28); ctx.lineTo(f.x + Math.cos(an) * f.r * 0.5, f.y + Math.sin(an) * f.r * 0.28); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  // 荊棘：從地面竄出來再縮回去的尖刺。
  for (const sp of G.spikes) {
    if (sp.t < 0) continue;
    const k = sp.t / sp.dur, grow = k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75 * 0.9, h = sp.h * grow;
    const tim = img('fx_thorn.webp');
    if (ready(tim)) {
      const w = sp.h * 1.7, hh = sp.h * 1.7 * grow;
      ctx.save(); ctx.translate(sp.x, sp.y + 6); if (sp.lean < 0) ctx.scale(-1, 1);
      ctx.globalAlpha = Math.min(1, (1 - k) * 3); ctx.drawImage(tim, -w / 2, -hh, w, hh); ctx.restore();
      continue;
    }
    ctx.fillStyle = '#5f8a3a'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sp.x - 9, sp.y); ctx.lineTo(sp.x + sp.lean * h, sp.y - h); ctx.lineTo(sp.x + 9, sp.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b6d67a'; ctx.beginPath(); ctx.moveTo(sp.x - 3, sp.y - 2); ctx.lineTo(sp.x + sp.lean * h, sp.y - h); ctx.lineTo(sp.x + 2, sp.y - 2); ctx.closePath(); ctx.fill();
  }
  // 殘影：半透明的分身衝向目標，身後拖一道光。
  for (const gh of G.ghosts) {
    const k = gh.t / gh.dur, e2 = 1 - (1 - Math.min(1, k * 1.6)) ** 2, x = gh.x0 + (gh.x1 - gh.x0) * e2, y = gh.y0 + (gh.y1 - gh.y0) * e2;
    ctx.globalAlpha = 0.5 * (1 - k); ctx.strokeStyle = '#d9c8ff'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(gh.x0, gh.y0 - 20); ctx.lineTo(x, y - 20); ctx.stroke();
    ctx.globalAlpha = 1;
    const sprite = heroSprite(P.job, 'attack'), hk2 = heroKey(P.job);
    if (!drawDoll(ctx, hk2, 'attack', 0.09 + k * 0.2, x, y + 8, 58, gh.flip, 0.75 * (1 - k * k), G.look || heroLook())) drawSprite(sprite, 'attack', 0.09 + k * 0.2, x, y + 8, 58, gh.flip, 0.75 * (1 - k * k));
  }
  // 龍捲：一層一層往上變寬、左右搖晃的風圈。
  for (const tn of G.tornadoes) {
    const a = Math.min(1, tn.t / 0.3) * Math.min(1, (tn.dur - tn.t) / 0.5);
    shadow(tn.x, tn.y + 4, 30);
    const nim = img('fx_tornado.webp');
    if (ready(nim)) {
      // 單張圖：用左右翻面加寬度的伸縮做出旋轉的感覺。
      const spin = Math.cos(tn.t * 16), H = 190 * (tn.k || 1) * (0.6 + 0.4 * a), W = H * (0.8 + 0.2 * Math.abs(spin));
      ctx.save(); ctx.globalAlpha = a; ctx.translate(tn.x + Math.sin(tn.t * 7) * 5, tn.y + 10); ctx.scale(spin < 0 ? -1 : 1, 1);
      ctx.drawImage(nim, -W / 2, -H, W, H); ctx.restore();
      continue;
    }
    for (let i = 0; i < 8; i++) {
      const yy = tn.y - i * 15, w = 14 + i * 9, off = Math.sin(tn.t * 9 + i * 0.8) * (4 + i);
      ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#c9fff3';
      ctx.beginPath(); ctx.ellipse(tn.x + off, yy, w, w * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a * 0.95; ctx.strokeStyle = i % 2 ? '#7ff0d8' : '#fff'; ctx.lineWidth = 4;
      const st0 = tn.t * 11 + i * 1.3;
      ctx.beginPath(); ctx.ellipse(tn.x + off, yy, w, w * 0.34, 0, st0, st0 + 4.2); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  // 隕星劍：先是地上的預警圈與影子，再是砸下來插在地上的巨劍。
  for (const m of G.meteors) {
    const k = Math.min(1, m.t / m.delay), after = m.t - m.delay;
    if (after < 0) {
      ctx.fillStyle = `rgba(255,214,60,${0.1 + 0.25 * k})`; ctx.strokeStyle = 'rgba(255,214,60,.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(20,16,14,.4)'; ctx.beginPath(); ctx.ellipse(m.x, m.y, 50 * k, 20 * k, 0, 0, Math.PI * 2); ctx.fill();
    }
    const fall = after < 0 ? (1 - k * k) * 700 : 0, alpha = after < 0 ? 1 : Math.max(0, 1 - after / 0.7);
    const L = 190, x = m.x, y = m.y - fall;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(after < 0 ? 0 : 0.08);
    if (after < 0) { ctx.strokeStyle = 'rgba(255,230,150,.55)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(0, -L); ctx.lineTo(0, -L - 220); ctx.stroke(); }
    const sim = img('fx_bigsword.webp');
    if (ready(sim)) { const H = 250; ctx.drawImage(sim, -H / 2, -H * 0.97, H, H); ctx.restore(); continue; }
    ctx.shadowColor = '#ffd23a'; ctx.shadowBlur = 26;
    ctx.fillStyle = '#e4edf7'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-17, -38); ctx.lineTo(-17, -L + 44); ctx.lineTo(17, -L + 44); ctx.lineTo(17, -38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#9fb6cf'; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -L + 44); ctx.lineTo(17, -L + 44); ctx.lineTo(17, -38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.rect(-38, -L + 30, 76, 15); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a4b2a'; ctx.beginPath(); ctx.rect(-8, -L - 6, 16, 36); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(0, -L - 12, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  for (const b of G.bolts) {
    const a = 1 - b.t / b.dur;
    const path = () => { ctx.beginPath(); ctx.moveTo(b.pts[0][0], b.pts[0][1]); for (let i = 1; i < b.pts.length; i++) ctx.lineTo(b.pts[i][0], b.pts[i][1]); };
    ctx.globalAlpha = a; ctx.strokeStyle = '#6fc3ff'; ctx.lineWidth = 9; path(); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; path(); ctx.stroke();
  }
  const stride = ctx.skillFrame ? Math.max(1, Math.ceil(G.parts.length / (G.enemies.length >= 100 ? 24 : 72))) : 1;
  for (let i = 0; i < G.parts.length; i += stride) {
    const p = G.parts[i];
    const k = p.t / p.dur;
    ctx.globalAlpha = 1 - k; ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - k * 0.5), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function updateWaves(dt) {
  for (const w of G.waves) {
    const step = 500 * dt;
    w.x += Math.cos(w.ang) * step; w.y += Math.sin(w.ang) * step; w.left -= step;
    for (const e of G.enemies) {
      if (e.dead || w.hit.has(e)) continue;
      if (Math.hypot(e.x - w.x, e.y - w.y) <= w.w / 2 + e.r + 4) {
        w.hit.add(e);
        const res = hitEnemy(e, w.base, 'wave', w.crit, w.extra);
        // 追獵：擊殺時有機率立刻冷卻完畢。殘光：爆擊時在命中處炸開。
        if (e.dead && Math.random() < 0.12 * tl('wave', 'specA2')) G.skills.wave.cd = Math.min(G.skills.wave.cd, 0.05);
        if (res && res.crit && tl('wave', 'specB2')) {
          for (const o of G.enemies) if (o !== e && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) <= 70 + o.r) hitEnemy(o, res.v * 0.2 * tl('wave', 'specB2') / (1 + G.st.phys), 'talent');
          addRing(e.x, e.y - 10, 10, 70, 0.25, '#fff3c4', 5); addParts(e.x, e.y - 10, 6, '#ffe58a', 220, 0.3, 4);
        }
        if (w.boom) { w.boom = false; ultCharge(e.x, e.y); }
        if (!w.pierce && w.hit.size > hitMore('wave')) { w.left = 0; break; }
      }
    }
  }
  // 終極技「霜痕」：劍氣飛過的地面結霜。
  if (hasUlt('waveM')) for (const w of G.waves) {
    if (w.frostX !== undefined && Math.hypot(w.x - w.frostX, w.y - w.frostY) < 36) continue;
    w.frostX = w.x; w.frostY = w.y;
    if (G.frost.length >= 140) G.frost.shift();
    SFX.play('frost');
    G.frost.push({ x: w.x, y: w.y, r: Math.max(26, w.w * 0.9) * ultA('waveM'), t: 0, dur: 3, a: rand(0, 6) });
  }
  G.waves = G.waves.filter(w => w.left > 0);
}

// ---------- 升級與卡片 ----------
function rollTier() { const a = rollTier0(); return starTierLuck() ? Math.max(a, rollTier0()) : a; }   // 處女座：有機率擲兩次取高的
function rollTier0() {
  let r = Math.random();
  for (let i = 0; i < TIERS.length; i++) { r -= TIERS[i].p; if (r < 0) return i; }
  return 0;
}
// far 原本是遊俠的「遠距增傷」；其他職業的輔助、強化卡借它來加強自己的效果，所以那些卡用 farLabel 寫出真正加強的是什麼。
const UP_NAME = {
  pblade: { burn: '中毒傷害' }, venomM: { burn: '中毒傷害' }, miasma: { burn: '毒霧傷害' }, toxic: { dmg: '中毒每秒的增幅' }, shade: { cdr: '留下殘影的距離縮短' },
  quicken: { aspd: '吟唱速度' }, swordtomb: { dmg: '消失時爆炸的傷害' }, will: { heal: '護盾回復量' },
};
// 「持續時間」卡的起點（秒）。沒列到的是 3 秒。
const UP_DUR = { tempest: 3.5, domain: 5, storm: 2, starfield: 5, freeze: 1, frostfield: 5, nightveil: 5, bladefield: 5, stillness: 0.8, freezeT: 2, timerush: 5, timebeam: 2, slowfield: 5,
  daze: 2, warfield: 5, raise: 15, boneprison: 1, deathfield: 5, sanctum: 6, dawnaegis: 5, hundred: 2, vajra: 2, qiaura: 5, heavystep: 0.8, ironwall: 5, curse: 5, mire: 5, ghostgate: 4, cursefield: 5,
  smokescreen: 5, mgturret: 10, railgun: 6, forcefield: 5, scar: 2, runefield: 5 };
// 這幾張卡是替別的效果加時間，所以寫「增加幾秒」。
const UP_DUR_ADD = { stasisM: 1, spinM: 0.5, ammo: 2 };
const UP_VULN = { domain: 0.12, starfield: 0.12, frostfield: 0.12, bladefield: 0.12, slowfield: 0.12, shock: 0.15 };
function secText(v) { return String(Math.round(v * 100) / 100); }
function upgradeText(key, amount, id) {
  const own = UP_NAME[id] && UP_NAME[id][key];
  if (own) return `${own} +${pct1(amount)}`;
  if (key === 'dur' && id === 'prayer') return `等待時間再縮短 ${secText(amount)} 秒`;
  if (key === 'dur' && id === 'endless') return `最多延長的時間 +${secText(amount)} 秒`;
  if (key === 'far' && id && SKILLS[id] && SKILLS[id].farLabel) return `${SKILLS[id].farLabel} +${pct1(amount)}`;
  if (key === 'count') return `數量 +${amount}`;
  if (key === 'targets') return `多攻擊 ${amount} 個目標`;
  if (key === 'pierce') return `多穿透 ${amount} 個敵人`;
  if (key === 'shield') return `護盾 +${Math.round(amount)}`;
  if (key === 'dur') return `持續時間 +${secText(amount)} 秒`;
  if (key === 'def') return `有護盾時防禦 +${Math.round(amount)}`;
  return `${UP_LABEL[key]} +${pct1(amount)}`;
}
function rollUpgrade(id) {
  const tier = rollTier(), T = TIERS[tier], ups = SKILLS[id].ups;
  // 冷卻已經到底（縮滿 50%，或已經壓到基礎值的 35%）就不再抽到冷卻縮減（那張卡只有這一項強化時除外）。
  let keys = Object.keys(ups).filter(k => k !== 'cdr' || !cdMaxed(id));
  if (!keys.length) keys = Object.keys(ups);
  const names = keys.sort(() => Math.random() - 0.5).slice(0, tier === 5 ? 2 : 1);
  const gains = names.map(k => ({ key: k, amount: k === 'count' ? (tier >= 4 ? 2 : 1) * (ups[k] > 1 ? ups[k] : 1) : k === 'pierce' ? 1 : ups[k] * T.mult }));
  return { tier, gains };
}
function buildPool() {
  const S = G.skills, pool = [];
  // 普攻、技能卡、被動卡都沒有等級上限。
  pool.push({ type: 'up', id: 'basic', w: 1 });
  for (const id of skillOrder()) {
    // 輔助卡與強化卡：要先在天賦點了對應的技能節點，而且局內持有同流派的主攻卡。
    const d = SKILLS[id], br = SKILL_BRANCH[id], w = 1;
    const unlocked = !d.needs || (S[d.needs] && (d.role === '奧義' ? G.P.job && tl(br, 'ultimate') >= 1 : tl(br, d.role === '輔助' ? 'support' : 'enhance') >= 1));
    if (S[id]) pool.push({ type: 'up', id, w });
    else if (ownedAll() < SHARED_SLOTS && unlocked) pool.push({ type: 'new', id, w, main: d.role === '主攻' });
  }
  // 劍士通用輔助技：不看流派與天賦，技能欄還有空位就會出現。
  for (const id of supportOrder()) {
    if (!SKILLS[id].free) continue;   // 流派的輔助技在上面那一圈已經處理過
    if (S[id]) pool.push({ type: 'up', id, w: 1 });
    else if (ownedAll() < SHARED_SLOTS) pool.push({ type: 'new', id, w: 0.8 });
  }
  // 破軍劍客專屬技能：三轉後才會出現，不看天賦。
  if (G.P.job >= 2) for (const id of saintSkills()) {
    const cat = catOf(id);
    if (S[id]) pool.push({ type: 'up', id, w: 1 });
    else if (ownedAll() < SHARED_SLOTS) pool.push({ type: 'new', id, w: 1.2, main: cat === '主動' });
  }
  // 終極技：那招升到一定等級後才會出現，權重很低。
  for (const id in ULTS) if (S[id] && !S[id].ult && S[id].level >= ULT_LEVEL) pool.push({ type: 'ult', id, w: ULT_WEIGHT });
  // 已經有的終極技：可以繼續升級範圍或冷卻。
  for (const id in ULTS) if (S[id] && S[id].ult && ultUpKeys(id).length) pool.push({ type: 'ultup', id, w: ULT_UP_WEIGHT });
  if (ownedAll() < SHARED_SLOTS) for (const id of learnedLeft()) if (!pool.some(c => c.id === id)) pool.push({ type: 'new', id, w: 1, main: SKILLS[id].role === '主攻' });
  const pOwned = ownedAll();
  for (const id in PASSIVES) {
    if (G.passives[id]) { if ((id !== 'haste' || Object.keys(BASE_CD).some(k => S[k] && cooldown(k) > BASE_CD[k] * CD_FLOOR + 1e-6)) && !(PASSIVES[id].maxed && PASSIVES[id].maxed())) pool.push({ type: 'pup', id, w: 1 }); }
    else if (pOwned < SHARED_SLOTS && !(PASSIVES[id].maxed && PASSIVES[id].maxed()) && (!PASSIVES[id].job3 || G.P.job >= 2) && (!PASSIVES[id].cls || PASSIVES[id].cls === heroClass())) pool.push({ type: 'pnew', id, w: 1 });
  }
  const noCards = pool.length === 0;
  // 技能欄拿滿之後，升級只會出現手上那幾張卡的升級（不再出屬性卷軸）。
  if (ownedAll() < SHARED_SLOTS) for (const a in ATTR_NAMES) pool.push({ type: 'scroll', id: a, w: 0.5 });
  if (noCards) pool.push({ type: 'heal', id: 'heal', w: 1 });
  return pool.filter(c => !G.banished.has(cardKey(c)));
}
function pickWeighted(pool) {
  let total = 0; for (const c of pool) total += c.w;
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) { r -= pool[i].w; if (r <= 0) return pool.splice(i, 1)[0]; }
  return pool.pop();
}
function rollCards() {
  const pool = buildPool(), picks = [];
  // 還沒有任何技能卡時，保證至少有一張主攻卡。
  if (!skillOrder().some(id => G.skills[id])) {
    const mains = pool.filter(c => c.main);
    if (mains.length) { const m = mains[Math.floor(Math.random() * mains.length)]; pool.splice(pool.indexOf(m), 1); picks.push(m); }
  }
  // 天賦學會的招優先出現：最多兩張，剩下的照常抽。
  const known = learnedLeft();
  while (picks.filter(c => known.includes(c.id)).length < 2) {
    const list = pool.filter(c => c.type === 'new' && known.includes(c.id));
    if (!list.length) break;
    const c = list[Math.floor(Math.random() * list.length)]; pool.splice(pool.indexOf(c), 1); picks.push(c);
  }
  const want = 3 + (fz('慧眼') && Math.random() < 0.25 ? 1 : 0);   // 後綴合成「慧眼」：有機率多一張
  while (picks.length < want && pool.length) picks.push(pickWeighted(pool));
  picks.sort(() => Math.random() - 0.5);
  for (const c of picks) {
    if (c.type === 'up') Object.assign(c, rollUpgrade(c.id));
    if (c.type === 'pup') c.tier = rollTier();
    if (c.type === 'ultup') Object.assign(c, rollUltUp(c.id));
  }
  return picks;
}
function cardView(c) {
  if (c.type === 'luck') return { icon: 'icon_scroll_luck.webp', name: '隨機一招', role: '', school: '', sub: '', band: '隨機', color: '#c98a1e', desc: '從主攻招裡隨機帶一招', more: '' };
  if (c.type === 'ultup') {
    const d = SKILLS[c.id], u = ULTS[c.id], uu = ultU(c.id), T = TIERS[c.tier];
    const desc = c.key === 'area' ? `<b>終極技範圍 +${pct1(c.amount)}</b>` : `<b>終極技冷卻加快 ${pct1(c.amount)}</b>`;
    const more = c.key === 'area' ? `範圍累計 +${pct1(uu.area)} → +${pct1(uu.area + c.amount)}` : `${ultCdText(c.id, uu.cd)} → ${ultCdText(c.id, uu.cd + c.amount)}`;
    return { icon: ultUpIcon(c.id), name: u.name, school: d.school, role: '終極技', sub: `終極技 Lv ${uu.lv} → Lv ${uu.lv + 1}`, band: T.name, color: T.color, desc, more };
  }
  if (c.type === 'ult') {
    const d = SKILLS[c.id], u = ULTS[c.id];
    return { icon: ultIcon(c.id), name: u.name, isNew: true, school: d.school, role: '終極技', sub: `${d.name}的終極技`, band: '終極技', color: 'linear-gradient(90deg,#b0352f,#f28524,#ffd23a,#f28524,#b0352f)', desc: u.desc, more: '每招只能拿一次' };
  }
  if (c.type === 'new' || c.type === 'up') {
    const d = SKILLS[c.id], lv = G.skills[c.id] ? G.skills[c.id].level : 0;
    let more = '';
    if (c.type === 'up') more = c.gains.map(g => upPreview(c.id, g, c.gains)).join('<br>');
    else if (d.needs) more = `搭配已有的「${SKILLS[d.needs].name}」`;
    else if (d.role === '主攻') {
      // 主攻卡：列出拿了之後、天賦已經解鎖而能抽到的同流派卡。
      const br = SKILL_BRANCH[c.id], b = BRANCHES[br], open = [];
      if (tl(br, 'support') >= 1) open.push(SKILLS[b.support].name);
      if (tl(br, 'enhance') >= 1) open.push(SKILLS[b.enhance].name);
      if (G.P.job && tl(br, 'ultimate') >= 1) open.push(SKILLS[b.ult].name);
      for (const id of G.learned || []) if (SKILLS[id].needs === c.id && !open.includes(SKILLS[id].name)) open.unshift(SKILLS[id].name);   // 天賦學會的
      more = open.length ? `之後可以抽到：${open.join('、')}` : '';
    }
    return {
      icon: d.icon, name: d.name, isNew: c.type === 'new', school: d.school, role: d.role === '奧義' ? '主動・奧義' : catOf(c.id), more,
      sub: c.type === 'new' ? `技能欄 ${ownedAll() + 1}/${SHARED_SLOTS}（${catOf(c.id)}）` : `Lv ${lv} → Lv ${lv + 1}`,
      band: c.type === 'new' ? (d.role === '奧義' ? '奧義' : '新技能') : TIERS[c.tier].name, color: c.type === 'new' ? (d.role === '奧義' ? '#b0352f' : 'var(--moss)') : TIERS[c.tier].color,
      desc: c.type === 'new' ? d.desc : c.gains.map(g => `<b>${upgradeText(g.key, g.amount, c.id)}</b>`).join('<br>'),
    };
  }
  if (c.type === 'pnew' || c.type === 'pup') {
    const d = PASSIVES[c.id], p = G.passives[c.id];
    const add = c.type === 'pup' ? 0.5 * (c.tier === 5 ? 3 : TIERS[c.tier].mult) : 1;
    return {
      icon: d.icon, name: d.name, isNew: c.type === 'pnew',
      sub: c.type === 'pnew' ? `技能欄 ${ownedAll() + 1}/${SHARED_SLOTS}（被動）` : `Lv ${p.level} → Lv ${p.level + 1}`, role: '被動',
      band: c.type === 'pnew' ? '新被動' : TIERS[c.tier].name, color: c.type === 'pnew' ? 'var(--moss)' : TIERS[c.tier].color,
      desc: c.type === 'pnew' ? d.desc : `<b>${d.unit(add)}</b>`, add,
      more: c.type === 'pup' ? `合計：${d.unit(p.val + add)}` : '',
    };
  }
  if (c.type === 'star') return starCardView(c);
  if (c.type === 'item') {
    const d = ITEMS[c.id], own = G.items[c.id], tier = own ? own.tier + 1 : 0;
    return {
      glyph: d.glyph, glyphColor: d.color, icon: itemIcon(c.id), name: d.name, isNew: !own,
      sub: own ? `${itemTier(own.tier).name} → ${itemTier(tier).name}` : '道具',
      band: itemTier(tier).name, color: itemTier(tier).color,
      desc: `<b>${d.text(itemValue(c.id, tier))}</b>` + (own ? `<br>原本 ${d.text(itemValue(c.id, own.tier))}` : ''),
    };
  }
  if (c.type === 'scroll') return { icon: `icon_scroll_${c.id}.webp`, name: ATTR_NAMES[c.id] + '卷軸', sub: '屬性卷軸', band: '卷軸', color: NO_TIER, desc: `<b>${ATTR_NAMES[c.id]} +3</b><br>${ATTR_HINTS[c.id]}`, more: `${ATTR_NAMES[c.id]} ${G.P.attrs[c.id]} → ${G.P.attrs[c.id] + 3}` };
  return { icon: 'pickup_potion.webp', name: '休息', sub: '回復', band: '回復', color: NO_TIER, desc: '<b>回復 30% 最大生命</b>' };
}
// 局內學到一招。天賦對這一招的加成由 battle_talents.js、battle_nodes.js 接著補上。
function gainSkill(id) { return G.skills[id] = mkSkill(); }
// 天賦學會、但這一局還沒拿到的招（主攻要先拿到，同流派的輔助與奧義才會出現）。
function learnedLeft() { return (G.learned || []).filter(id => !G.skills[id] && (!SKILLS[id].needs || G.skills[SKILLS[id].needs])); }
// 開局選招：天賦學會兩招以上的主攻時，先選一招帶進場，或交給運氣。
function startMains() { return (G.learned || []).filter(id => SKILLS[id].role === '主攻' && !SKILLS[id].needs && SKILL_BRANCH[id]); }
function openStart() {
  const list = startMains();
  if (list.length < 2 || list.some(id => G.skills[id])) return false;
  openCards([...list.map(id => ({ type: 'new', id })), { type: 'luck', id: 'luck' }], 'start', '選擇開局招式', '其他學會的招，升級時會優先出現');
  return true;
}
function applyCard(c) {
  if (c.type === 'luck') { const list = startMains(); c = { type: 'new', id: list[Math.floor(Math.random() * list.length)] }; }
  const S = G.skills;
  if (c.type === 'new') {
    const s = gainSkill(c.id);
    if (c.id === 'charge') s.cd = BASE_CD.charge;
  }
  else if (c.type === 'up') {
    const s = S[c.id]; s.level++;
    for (const g of c.gains) { s.b[g.key] += g.amount; s.picks[g.key] = (s.picks[g.key] || 0) + g.amount; }
  }
  else if (c.type === 'ultup') { const uu = ultU(c.id); uu.lv++; uu[c.key] += c.amount; }
  else if (c.type === 'ult') {
    S[c.id].ult = true; ultU(c.id);
    banner(`終極技　${ULTS[c.id].name}！`);
    addRing(G.P.x, G.P.y, 20, 260, 0.6, '#ffd23a', 10, true); addParts(G.P.x, G.P.y - 20, 40, '#ffe58a', 420, 0.8, 6); G.flash = 0.35;
  }
  else if (c.type === 'pnew') G.passives[c.id] = { level: 1, val: 1 };
  else if (c.type === 'pup') { const p = G.passives[c.id]; p.level++; p.val += cardView(c).add; }
  else if (c.type === 'scroll') G.P.attrs[c.id] += 3;
  else if (c.type === 'item') { if (G.items[c.id]) G.items[c.id].tier++; else G.items[c.id] = { tier: 0 }; }
  else if (c.type === 'star') starUp();
  recalc();
  if (c.type === 'heal') G.P.hp = Math.min(G.st.maxHp, G.P.hp + G.st.maxHp * 0.3);
  slotsDirty = true;
}

let cards = [], cardSel = 0, cardCtx = 'level', cardLock = 0, banishMode = false;
const SCHOOL_COLOR = { '火焰流': '#d9572b', '冰霜流': '#3aa0c8', '雷電流': '#7a5fd0', '天火流': '#d9572b', '天霜流': '#3aa0c8', '天雷流': '#7a5fd0', '連射流': '#3aa35a', '狙擊流': '#4f7fd9', '箭雨流': '#d9772b', '天羽流': '#3aa35a', '天穹流': '#4f7fd9', '天隕流': '#d9772b', '旋風流': '#2f9a7a', '劍氣流': '#3d8ce6', '鐵壁流': '#c98a1e', '破軍劍客': '#b8860b', '天嵐流': '#2f9a7a', '天劍流': '#3d8ce6', '天盾流': '#c98a1e' };
// 道具圖示：圖畫好了就用圖，還沒有就用色塊加一個字。
function itemIcon(id) { const f = `item_${id}.webp`; return ready(img(f)) ? f : ''; }
function iconHtml(v) {
  return v.glyph && !v.icon ? `<div class="glyph" style="background:${v.glyphColor}">${v.glyph}</div>` : `<img src="${ASSET + v.icon}" alt="">`;
}
// 卡片在排除清單裡用的名字：同一張技能卡、被動卡或卷軸各算一種。
function cardKey(c) { return c.type === 'scroll' ? 'scroll:' + c.id : c.type === 'pnew' || c.type === 'pup' ? 'p:' + c.id : c.type + ':' + c.id; }
// 升級卡的「選了之後實際會變成多少」。
function upPreview(id, g, all) {
  const s = G.skills[id], k = g.key, v = s.b[k];
  if (k === 'dmg' && BASE_DMG[id]) {
    const base = (id === 'basic' && heroClass() === 'ranger' ? RG_BASIC : id === 'basic' && heroClass() === 'mage' ? MG_BASIC : id === 'basic' && heroClass() === 'assassin' ? AS_BASIC : id === 'basic' && heroClass() === 'bladesaint' ? BS_BASIC : id === 'basic' && heroClass() === 'chrono' ? CH_BASIC : id === 'basic' && heroClass() === 'berserker' ? BZ_BASIC : id === 'basic' && heroClass() === 'necro' ? NC_BASIC : id === 'basic' && heroClass() === 'paladin' ? PL_BASIC : id === 'basic' && heroClass() === 'monk' ? MK_BASIC : id === 'basic' && heroClass() === 'knight' ? KN_BASIC : id === 'basic' && heroClass() === 'warlock' ? WL_BASIC : id === 'basic' && heroClass() === 'thief' ? TH_BASIC : id === 'basic' && heroClass() === 'engineer' ? EN_BASIC : id === 'basic' && heroClass() === 'spellblade' ? SB_BASIC : BASE_DMG[id]) * (1 + (id === 'risesword' || id === 'elemstorm' ? G.st.magic : G.st.phys)), t = talentDmg(id);
    if (id === 'curse') { const c = base * (1 + WL_CURSE_JOB[Math.min(2, G.P.job)]); return `每秒傷害 ${(c * (1 + v + t)).toFixed(1)} → ${(c * (1 + v + g.amount + t)).toFixed(1)}`; }
    return `每下傷害 ${(base * (1 + v + t)).toFixed(1)} → ${(base * (1 + v + g.amount + t)).toFixed(1)}`;
  }
  if (k === 'cdr' && BASE_CD[id]) {
    const a = cooldown(id); s.b.cdr = v + g.amount; const b = cooldown(id); s.b.cdr = v;
    return `冷卻 ${a.toFixed(2)} → ${b.toFixed(2)} 秒`;
  }
  if (k === 'count') return `數量 +${v} → +${v + g.amount}`;
  if (k === 'pierce') { const b0 = id === 'timebolt' ? 0 : id === 'volley' ? 1 + rgPierce() : 1; return `穿透 ${b0 + v} → ${b0 + v + g.amount} 個敵人`; }
  if (k === 'targets') { const start = () => id === 'basic' ? 1 : hitStart(id), b0 = start(), more = (all || []).find(x => x.key === 'count'), n = s.b.count;
    if (more) s.b.count = n + more.amount;   // 傳說卡同時加數量：隻數也會跟著變多
    const b1 = start(); s.b.count = n;
    return `一次攻擊 ${b0 + (v || 0)} → ${b1 + (v || 0) + g.amount} 個目標`; }
  if (k === 'shield') { const b0 = id === 'aegis' ? AEGIS_BASE : id === 'shieldM' ? 25 : 20; return `護盾 ${Math.round(b0 + v)} → ${Math.round(b0 + v + g.amount)}`; }
  if (k === 'dur') {
    if (id === 'prayer') return `等待時間縮短 ${secText(0.5 + v)} → ${secText(0.5 + v + g.amount)} 秒`;
    if (id === 'endless') return `最多延長 ${secText(3 + v)} → ${secText(3 + v + g.amount)} 秒`;
    if (UP_DUR_ADD[id]) return `增加 ${secText(UP_DUR_ADD[id] + v)} → ${secText(UP_DUR_ADD[id] + v + g.amount)} 秒`;
    const b0 = UP_DUR[id] || 3; return `持續 ${secText(b0 + v)} → ${secText(b0 + v + g.amount)} 秒`;
  }
  if (k === 'heal' && id === 'will') return `回復護盾上限的 ${pct1(0.5 * (1 + v))} → ${pct1(0.5 * (1 + v + g.amount))}`;
  if (k === 'heal') return `每次回復 ${pct1(BREATH_BASE + v)} → ${pct1(BREATH_BASE + v + g.amount)} 最大生命`;
  if (k === 'vuln') { const b0 = UP_VULN[id] || DAUNT_VULN; return `多受傷害 ${pct1(b0 + v)} → ${pct1(b0 + v + g.amount)}`; }
  if (k === 'def') return `有護盾時防禦 ${Math.round(20 + v)} → ${Math.round(20 + v + g.amount)}`;
  return `累計 +${pct1(v)} → +${pct1(v + g.amount)}`;
}
function renderCards(animate) {
  const box = $('cards'); box.innerHTML = '';
  box.classList.toggle('banish', banishMode);
  cards.forEach((c, i) => {
    const v = cardView(c), el = document.createElement('div');
    el.className = `card box ${c.type === 'ult' ? 'tu' : c.tier >= 3 ? 't' + c.tier : ''} ${animate ? 'deal' : ''}`;
    el.style.animationDelay = (i * 0.07) + 's';
    const tags = (v.school ? `<span class="tag" style="background:${SCHOOL_COLOR[v.school] || '#7a6a58'}">${v.school}</span>` : '') + (v.role ? `<span class="tag role">${v.role}</span>` : '');
    el.innerHTML = `<div class="band" style="background:${v.color}">${v.band}</div>
      <div class="tags">${tags}</div>
      <div class="ico">${iconHtml(v)}</div>
      <h3>${v.name}</h3><div class="sub">${v.sub}</div><p>${v.desc}</p>
      ${v.more ? `<small class="pv">${v.more}</small>` : ''}
      ${v.isNew ? '<div class="new">新</div>' : ''}`;
    el.onclick = () => chooseCard(i);
    el.onmouseenter = () => { cardSel = i; markCard(); };
    box.appendChild(el);
  });
  markCard();
  fitCards();
  const level = cardCtx === 'level';
  $('reroll').classList.toggle('hidden', !(level && G.rerolls > 0));
  $('reroll').textContent = `重抽（R）剩 ${G.rerolls}`;
  $('banish').classList.toggle('hidden', !(level && G.banishes > 0));
  $('banish').classList.toggle('sel', banishMode);
  $('banish').textContent = banishMode ? '點一張卡把它排除（X 取消）' : `排除（X）剩 ${G.banishes}`;
  $('skip').classList.toggle('hidden', !level);
}
// 上方那一排：目前的普攻、技能、被動，滑鼠移上去看說明，方便比較。
function renderBuild() {
  const box = $('build'); box.innerHTML = '';
  if (cardCtx !== 'level') { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  const add = (icon, level, tip, small) => {
    const el = document.createElement('div');
    el.className = 'slot' + (small ? ' small' : '');
    el.innerHTML = `<img src="${ASSET + icon}" alt=""><em>${level}</em>`;
    el.onmouseenter = ev => showTip(tip(), ev, true); el.onmouseleave = hideTip;
    box.appendChild(el);
  };
  const text = t => { const el = document.createElement('span'); el.textContent = t; box.appendChild(el); };
  const owned = activeOrder().filter(id => G.skills[id]), pOwned = Object.keys(G.passives), enh = enhOrder().filter(id => G.skills[id]);
  add(SKILLS.basic.icon, G.skills.basic.level, () => skillTip('basic'));
  for (const id of owned) add(SKILLS[id].icon, G.skills[id].level, () => skillTip(id));
  const sup = supportOrder().filter(id => G.skills[id]);
  for (const id of sup) add(SKILLS[id].icon, G.skills[id].level, () => skillTip(id));
  for (const id of enh) add(SKILLS[id].icon, G.skills[id].level, () => skillTip(id), true);
  for (const id of pOwned) add(PASSIVES[id].icon, G.passives[id].level, () => `<h4>${PASSIVES[id].name}　Lv ${G.passives[id].level}</h4><small>${PASSIVES[id].tag || '通用被動'}</small><br>${PASSIVES[id].unit(passive(id))}`, true);
  text(`技能欄 ${ownedAll()}/${SHARED_SLOTS}`);
}
function openCards(list, ctxName, title, sub) {
  cards = list; cardCtx = ctxName; cardSel = 0; mode = 'cards'; banishMode = false;
  // 剛跳出來的 0.4 秒內不接受選擇，避免正在按方向鍵或空白鍵時誤選。
  cardLock = performance.now() + 400;
  $('choose-title').textContent = title;
  $('choose-sub').textContent = sub + (ctxName === 'level' && G.pending > 1 ? `（之後還有 ${G.pending - 1} 次升級）` : '');
  $('cardmsg').textContent = '';
  hideTip();
  renderBuild();
  renderCards(true);
  $('choose').classList.remove('hidden');
}
// 永久強化「重抽」：升級三選一可以整組換掉。
function rerollCards() {
  if (mode !== 'cards' || cardCtx !== 'level' || G.rerolls <= 0) return;
  G.rerolls--;
  cards = rollCards(); banishMode = false; cardSel = 0;
  renderCards(true);
}
// 排除：把一張還沒拿到的卡從這一局的卡池裡拿掉，那一格補一張新的。
function toggleBanish() {
  if (mode !== 'cards' || cardCtx !== 'level' || G.banishes <= 0) return;
  banishMode = !banishMode; $('cardmsg').textContent = '';
  renderCards(false);
}
function banishCard(i) {
  const c = cards[i];
  if (c.type === 'up' || c.type === 'pup' || c.type === 'heal' || c.type === 'star') { $('cardmsg').textContent = '已經持有的卡不能排除，只能排除新卡與屬性卷軸。'; return; }
  G.banished.add(cardKey(c)); G.banishes--;
  const taken = new Set(cards.filter((_, j) => j !== i).map(cardKey));
  const pool = buildPool().filter(x => !taken.has(cardKey(x)));
  const next = pool.length ? pickWeighted(pool) : { type: 'heal', id: 'heal' };
  if (next.type === 'up') Object.assign(next, rollUpgrade(next.id));
  if (next.type === 'pup') next.tier = rollTier();
  if (next.type === 'ultup') Object.assign(next, rollUltUp(next.id));
  cards[i] = next; banishMode = false;
  $('cardmsg').textContent = `這一局不會再出現「${cardView(c).name}」。`;
  renderCards(false);
}
// 跳過：三張都不想要時，換成回復 10% 生命。
function skipCards() {
  if (mode !== 'cards' || cardCtx !== 'level' || performance.now() < cardLock) return;
  G.P.hp = Math.min(G.st.maxHp, G.P.hp + G.st.maxHp * 0.1);
  finishCards();
}
$('reroll').onclick = rerollCards;
$('banish').onclick = toggleBanish;
$('skip').onclick = skipCards;
function markCard() { [...$('cards').children].forEach((el, i) => el.classList.toggle('sel', i === cardSel)); }
function chooseCard(i) {
  if (mode !== 'cards' || !cards[i] || performance.now() < cardLock) return;
  if (banishMode) { banishCard(i); return; }
  SFX.play(cards[i].type === 'ult' ? 'ult' : 'pick');
  applyCard(cards[i]);
  finishCards();
}
function finishCards() {
  if (cardCtx === 'level') G.pending--;
  $('choose').classList.add('hidden');
  hideTip();
  mode = 'play';
  nextPrompt();
  saveRun();
}
// 局內沒有轉職：二轉是局外的事（找長老），進地圖時就已經決定是一轉還是二轉。
function nextPrompt() {
  if (G.P.dead || G.won) return;
  if (G.pending > 0) openCards(rollCards(), 'level', `升到 Lv ${G.P.level - G.pending + 1}！`, '選一張卡片');
}
function gainExp(v) {
  const P = G.P; P.exp += v * starExpMult() * (1 + afx('learned') + fzExp());
  let leveled = false;
  while (P.exp >= expToNext(P.level)) {
    P.exp -= expToNext(P.level); P.level++; G.pending++; leveled = true;
  }
  if (leveled) { SFX.play('levelup'); recalc(); if (mode === 'play') nextPrompt(); }
}

// ---------- 更新 ----------
// 移動：鍵盤優先，否則走向滑鼠點的位置。戰鬥地圖與城鎮共用。用了鍵盤回傳 true。
function moveHero(P, speed, dt, boundX, boundY) {
  let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let my = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  if (!mx && !my && STICK.on && (STICK.x || STICK.y)) { mx = STICK.x; my = STICK.y; }   // 觸控搖桿：和鍵盤一樣優先於「走到點的位置」
  const byKeys = !!(mx || my), analog = Math.min(1, Math.hypot(mx, my));
  if (byKeys) P.target = null;
  else {
    if (mouse.down) P.target = screenToWorld(mouse.x, mouse.y);
    if (P.target) {
      const dx = P.target.x - P.x, dy = P.target.y - P.y, d = Math.hypot(dx, dy);
      if (d < 5) P.target = null; else { mx = dx / d; my = dy / d; }
    }
  }
  const ml = Math.hypot(mx, my);
  P.moving = ml > 0;
  if (P.moving) {
    mx /= ml; my /= ml;
    const sk = byKeys ? Math.max(0.35, analog) : 1;   // 搖桿只推一點點就慢慢走
    P.x = clamp(P.x + mx * speed * sk * dt, -boundX, boundX);
    P.y = clamp(P.y + my * speed * sk * dt, -boundY, boundY);
    P.dirX = mx; P.dirY = my;
    if (Math.abs(mx) > 0.1 && P.atkT > 0.3) P.facing = mx < 0 ? -1 : 1;
  }
  return byKeys;
}
function update(dt) {
  const P = G.P, st = G.st;
  if (looting()) lootTick(dt);
  if (P.dead || G.won && !looting()) {
    if (!G.endSaved) { G.endSaved = true; saveRun(); }   // 勝負已定也記下來，這時關掉網頁，回來還是會結算
    G.endT += dt; P.deadT += dt; P.animT += dt;
    for (const e of G.enemies) { e.animT += dt; if (e.dead) e.deadT += dt; }
    G.enemies = G.enemies.filter(e => !e.dead || e.deadT < 0.6);
    updateFloaters(dt);
    if (G.endT > (G.won ? 1.6 : 1.3)) endGame();
    return;
  }
  G.t += dt;
  if (G.trial && trialTick(dt)) return;
  starTick(dt);
  if (G.t - G.saveT >= 3) saveRun();
  // 敵人陣列照「離自己的距離」由近到遠排（每 0.15 秒排一次）：範圍招有命中隻數上限時，先打到的就是最近的那幾隻。
  if (G.t - (G.nearT || 0) >= 0.15) { G.nearT = G.t; const px = P.x, py = P.y; for (const e of G.enemies) e.nd = (e.x - px) * (e.x - px) + (e.y - py) * (e.y - py); G.enemies.sort((a, b) => a.nd - b.nd); }

  // 外力：強風、首領的吸氣（每一格累加在 G.push，用完歸零），以及爆炸的短暫擊飛（P.kb）。
  if (G.push.x || G.push.y) { P.x += G.push.x * dt; P.y += G.push.y * dt; G.push.x = G.push.y = 0; }
  if (P.kb) { P.x += P.kb.vx * dt; P.y += P.kb.vy * dt; P.kb.t -= dt; if (P.kb.t <= 0) P.kb = null; }
  moveHero(P, st.speed, dt, MAP - EDGE, MAP - EDGE);
  // 堅硬的擺設會擋路；算兩輪，避免推開一個又擠進另一個。
  mapCollide(P, P.r, true); mapCollide(P, P.r, true);
  // 走路時已經限制在地圖邊界內了；這裡只擋最外面那條線，不然邊界會把主角推回邊緣那圈骨刺裡面。
  P.x = clamp(P.x, -MAP + 2, MAP - 2); P.y = clamp(P.y, -MAP + 2, MAP - 2);
  stallCheck(P, dt);
  // 「移動中」與「站穩了」（不動滿 1 秒）會影響幾個天賦，狀態一變就重算數值。
  P.stillT = P.moving ? 0 : (P.stillT || 0) + dt;
  const focus = P.stillT >= 1;
  if (P.moving !== P.wasMoving || focus !== P.focus) { P.wasMoving = P.moving; P.focus = focus; recalc(); }
  P.animT += dt; P.atkT += dt; P.hurtT += dt; P.invuln -= dt; P.sinceHit += dt;
  P.hp = Math.min(st.maxHp, P.hp + st.regen * dt);
  if (st.shieldMax > 0 && P.sinceHit >= 5 - 0.4 * tl('wall', 'specA')) P.shield = Math.min(st.shieldMax, P.shield + st.shieldMax * 0.2 * dt);
  if (P.willT > 0) {
    P.willT -= dt;
    if (P.willT <= 0 && G.skills.will) {
      const back = Math.min(st.shieldMax, st.shieldMax * 0.5 * (1 + G.skills.will.b.heal + talentEff('will')));
      if (back > P.shield) { P.shield = back; SFX.play('holy'); if (ready(img('fx_will.webp'))) addFx('fx_will.webp', P.x, P.y, 200, 0, 0.5, true, 2); G.nums.push({ x: P.x, y: P.y - 60, text: '鋼鐵意志', color: '#9fd8ff', t: 0, loot: true }); }
    }
  }

  if (!G.won) { updateSpawner(dt); updateEnrage(dt); updateStage(dt); }
  for (const e of G.enemies) updateEnemy(e, dt);
  separateEnemies();
  updateSkills(dt);
  updateWaves(dt);
  if (clsHook() && clsHook().tick) clsHook().tick(dt);
  afxTick(dt); spTick(dt);
  G.enemies = G.enemies.filter(e => !e.dead || e.deadT < 0.45);

  // 敵人彈幕（魔法傷害）。無敵時間內直接穿過。
  for (const s of G.shots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.left -= Math.hypot(s.vx, s.vy) * dt;
    if (P.invuln <= 0 && Math.hypot(s.x - P.x, s.y - (P.y - 14)) < s.r + P.r + 4) { hurtPlayer(s.dmg, true); s.left = 0; }
  }
  G.shots = G.shots.filter(s => s.left > 0);

  // 拾取。
  let gained = 0;
  for (const g of G.gems) {
    const dx = P.x - g.x, dy = P.y - g.y, d = Math.hypot(dx, dy);
    if (d <= st.pickup) g.pull = true;
    if (g.pull) {
      if (d < 14) {
        const n = g.n || 1; gained += g.exp; SFX.play('gem');
        for (let i = 0; i < n; i++) { gained += fzGem(g.exp / n); starGem(); }
        g.exp = 0;
        if (st.shieldMax > 0) P.shield = Math.min(st.shieldMax, P.shield + 0.5 * n * tl('wall', 'affinity'));   // 護盾充能
        continue;
      }
      const v = Math.max(400, st.speed * 1.5) * dt;
      g.x += dx / d * v; g.y += dy / d * v;
    }
  }
  G.gems = G.gems.filter(g => g.exp > 0);
  trimGold();
  for (const g of G.golds) {
    const dx = P.x - g.x, dy = P.y - g.y, d = Math.hypot(dx, dy);
    if (d <= st.pickup) g.pull = true;
    if (g.pull) {
      if (d < 14) { g.used = true; const gv = (g.v || 1) * (1 + PERM_PER.fortune * G.perm.fortune) * (1 + afx('greed') + fzGoldMult()); G.gold += gv; fzGold(gv); if (afx('greed')) addParts(P.x, P.y - 30, 3, AFFIX.greed.color, 120, 0.35, 3); SFX.play('coin'); if (clsHook() && clsHook().gold) clsHook().gold(gv); continue; }
      const v = Math.max(400, st.speed * 1.5) * dt;
      g.x += dx / d * v; g.y += dy / d * v;
    }
  }
  G.golds = G.golds.filter(g => !g.used);
  for (const l of G.loot) {
    l.t += dt;
    const dx = P.x - l.x, dy = P.y - l.y, d = Math.hypot(dx, dy);
    if (d <= st.pickup) l.pull = true;
    if (l.pull) {
      if (d < 16) { l.used = true; takeLoot(l); continue; }
      const v = Math.max(400, st.speed * 1.5) * dt;
      l.x += dx / d * v; l.y += dy / d * v;
    }
  }
  G.loot = G.loot.filter(l => !l.used);
  // 出戰的寵物跟在玩家身邊，不攻擊也不受傷。
  if (G.pet) {
    const pp = G.petPos, tx = -34 * P.facing, k = Math.min(1, dt * 5);
    pp.x += (tx - pp.x) * k; pp.flip = P.facing < 0;
  }
  for (const p of G.drops) {
    if (Math.hypot(P.x - p.x, P.y - p.y) >= 30) continue;
    p.used = true; SFX.play('heal');
    let text = DROPS[p.kind].name;
    if (p.kind === 'heal') { P.hp = Math.min(st.maxHp, P.hp + st.maxHp * 0.2); text = '+' + Math.round(st.maxHp * 0.2); }
    else if (p.kind === 'magnet') { for (const g of G.gems) g.pull = true; for (const g of G.golds) g.pull = true; }
    else if (p.kind === 'guard') P.extraShield = Math.max(P.extraShield || 0, 50);
    else { G.buffs[p.kind] = 20; recalc(); }
    G.nums.push({ x: P.x, y: P.y - 60, text, heal: true, t: 0 });
  }
  G.drops = G.drops.filter(p => !p.used);
  for (const k in G.buffs) if (G.buffs[k] > 0) { G.buffs[k] -= dt; if (G.buffs[k] <= 0) recalc(); }
  G.lsT -= dt;
  if (G.lsT <= 0) { G.lsT = 1; G.lsLeft = G.st.maxHp * 0.1; }
  updateFloaters(dt);
  gained += fzOwed();
  if (gained) gainExp(gained);

  // 寶箱：走到旁邊就暫停詢問；選離開後要先走遠再回來才會再問。
  if (mode === 'play' && !G.won) {   // 過關後道具已經用不到，不再花金幣開寶箱
    for (const c of G.chests) {
      c.t += dt;
      const d = Math.hypot(P.x - c.x, P.y - c.y);
      if (d > 70) c.ignored = false;
      // 金幣不夠時不暫停，只在寶箱上方顯示提示。
      c.poor = d < 44 && G.gold < chestCost(c);
      if (d < 36 && !c.poor) { chestOpen(c); break; }
    }
  }
}

// ---------- 寶箱與道具 ----------
// 每開一次加倍：10、20、40、80、160……
function chestCost(c) { return c.free ? 0 : Math.round(10 * 2 ** G.chestOpens * (fz('財運') ? 0.75 : 1)); }
// 走到寶箱旁，金幣夠（或是免費的）就直接打開，跳出三件道具選一件；不夠的話只在寶箱上方顯示提示。
function chestOpen(c) {
  const cost = chestCost(c);
  if (G.gold < cost) return;
  G.gold -= cost; SFX.play('chest');
  if (!c.free) G.chestOpens++;
  G.chests.splice(G.chests.indexOf(c), 1);
  if (!G.autoChest) { G.P.target = null; mouse.down = false; }   // 隨機選卡不跳畫面，繼續往原本的方向走
  addRing(c.x, c.y, 10, 70, 0.35, '#ffd23a', 6); addParts(c.x, c.y - 10, 14, '#ffe58a', 260, 0.5, 5);
  openCards(rollItems(), 'chest', c.free ? '打開金色寶箱！' : `打開寶箱！（花了 ${cost} 金幣）`, '選一件道具（只在這一局有效）');
}
function rollItems() {
  const owned = Object.keys(G.items), full = owned.length >= ITEM_SLOTS;
  const pool = Object.keys(ITEMS).filter(id => G.items[id] || !full).sort(() => Math.random() - 0.5);
  const picks = pool.slice(0, 3).map(id => ({ type: 'item', id }));
  while (picks.length < 3) picks.push({ type: 'heal', id: 'heal' });
  return starChestPick(picks);
}
function updateFloaters(dt) {
  for (const f of G.fx) f.t += dt;
  G.fx = G.fx.filter(f => f.t < f.dur);
  for (const n of G.nums) n.t += dt;
  G.nums = G.nums.filter(n => n.t < 0.85);
  for (const k of ['rings', 'bolts', 'fissures', 'blades', 'ghosts', 'spikes']) { for (const o of G[k]) o.t += dt; G[k] = G[k].filter(o => o.t < (o.dur || 0.35)); }
  for (const p of G.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; }
  G.parts = G.parts.filter(p => p.t < p.dur);
  G.shake = Math.max(0, G.shake - dt * 24); G.flash = Math.max(0, G.flash - dt * 1.4);
  for (const b of G.blasts) b.t += dt;
  G.blasts = G.blasts.filter(b => b.t < 0.35);
  if (bannerT > 0) bannerT -= dt;
}

// ---------- 繪圖 ----------
function fitCards() {
  const cz = parseFloat(getComputedStyle($('choose')).zoom) || 1;   // 外層已經縮過就除回去，不要縮兩次
  $('cards').style.zoom = Math.min(1, innerWidth / 880 / cz, innerHeight / 760 / cz);
}
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
}
function calcScale() { viewScale = Math.max(canvas.height / 720, canvas.width / 1600) * zoom; }
function screenToWorld(sx, sy) {
  const dpr = canvas.width / innerWidth, c = scene === 'town' ? TOWN.P : G.P;
  return { x: c.x + (sx * dpr - canvas.width / 2) / viewScale, y: c.y + (sy * dpr - canvas.height / 2) / viewScale };
}
function drawSprite(sprite, action, t, x, feetY, h, flip, alpha) {
  const set = ANIMS[sprite], a = set[action] || set.move, im = img(a.file);
  if (!ready(im)) return false;
  let f = Math.floor(t * a.fps);
  f = a.loop ? f % a.frames : Math.min(f, a.frames - 1);
  const s = h / BODY, size = CELL * s;
  ctx.save();
  ctx.translate(x, feetY - (CELL - BASE_PAD) * s);
  if (flip) ctx.scale(-1, 1);
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  ctx.drawImage(im, f * CELL, 0, CELL, CELL, -size / 2, 0, size, size);
  ctx.restore();
  return true;
}
function shadow(x, y, r) {
  ctx.fillStyle = 'rgba(15,25,10,.35)';
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
}
// 地面圖樣：把一塊磚和它的三個鏡像拼成一張大圖，再當成圖樣鋪滿。
// 一塊一塊分開畫的話，縮放後相鄰的磚之間會出現細縫（看起來像格線）；拼成圖樣就沒有接縫。
const groundPatterns = {};
function mirrorPattern(file, size) {
  if (groundPatterns[file]) return groundPatterns[file];
  const im = img(file);
  if (!ready(im)) return null;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = size * 2;
  for (let fy = 0; fy < 2; fy++) for (let fx = 0; fx < 2; fx++) {
    x.save(); x.translate(fx ? size * 2 : 0, fy ? size * 2 : 0); x.scale(fx ? -1 : 1, fy ? -1 : 1);
    x.drawImage(im, 0, 0, size, size); x.restore();
  }
  return groundPatterns[file] = ctx.createPattern(c, 'repeat');
}
function drawGround(left, top, right, bottom) {
  const sd = stageData(), pat = mirrorPattern(sd.ground || 'ground_grass.webp', 512);
  ctx.fillStyle = pat || sd.groundBase || '#4d7a35';
  ctx.fillRect(-MAP, -MAP, MAP * 2, MAP * 2);
  ctx.fillStyle = sd.shade || 'rgba(18,30,14,.4)'; ctx.fillRect(-MAP, -MAP, MAP * 2, MAP * 2);
  ctx.strokeStyle = '#211a17'; ctx.lineWidth = 10; ctx.strokeRect(-MAP, -MAP, MAP * 2, MAP * 2);
}
// ---------- 第 1 關地圖的擺設 ----------
// 草原分成幾種地帶（岩地、花原、濕地），各有不同的擺設；位置由座標算出來，每次進地圖都一樣。
// 擺設只是裝飾，不擋路。h 是顯示高度；flat 的貼在地上，其餘依上下位置和角色互相遮擋。
const MAP_PROPS = {
  spine: { file: 'map_spine.webp', h: 170 }, spikes: { file: 'map_spikes.webp', h: 70 },
  boulder: { file: 'map_boulder.webp', h: 74 }, rocks: { file: 'map_rocks.webp', h: 34, flat: true },
  tuft: { file: 'map_tuft.webp', h: 58 }, flowerW: { file: 'map_flower_white.webp', h: 34, flat: true },
  flowerY: { file: 'map_flower_yellow.webp', h: 34, flat: true }, shroom: { file: 'map_shroom.webp', h: 40 },
  fern: { file: 'map_fern.webp', h: 54 }, scale: { file: 'map_scale.webp', h: 60 },
  crystal: { file: 'map_crystal.webp', h: 46 }, bone: { file: 'map_bone.webp', h: 44, flat: true },
};
const MAP_DECALS = { dirt: 'map_dirt.webp', moss: 'map_moss.webp', puddle: 'map_puddle.webp', meadow: 'map_meadow.webp' };
const ZONE_PROPS = {
  rocky: ['boulder', 'rocks', 'rocks', 'spikes', 'bone', 'scale', 'tuft'],
  meadow: ['flowerW', 'flowerY', 'flowerW', 'flowerY', 'tuft', 'fern'],
  wet: ['shroom', 'shroom', 'crystal', 'fern', 'tuft', 'flowerW'],
  plain: ['tuft', 'tuft', 'rocks', 'flowerW', 'flowerY', 'fern', 'bone'],
};
function hash2(x, y, s) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// 平滑的雜訊（0～1），用來決定地帶。
function smoothNoise(x, y, scale, seed) {
  const gx = x / scale, gy = y / scale, x0 = Math.floor(gx), y0 = Math.floor(gy);
  const fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0, seed), b = hash2(x0 + 1, y0, seed), c = hash2(x0, y0 + 1, seed), d = hash2(x0 + 1, y0 + 1, seed);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}
function zoneAt(x, y) {
  const wet = smoothNoise(x, y, 1100, 7), rock = smoothNoise(x, y, 900, 3);
  return wet > 0.66 ? 'wet' : rock > 0.6 ? 'rocky' : rock < 0.38 ? 'meadow' : 'plain';
}
// 會擋路的擺設（堅硬的）：數字是從圖片量出來的底部佔地，意義和城鎮那一組相同。
// 草叢、蕨叢、蘑菇、花、碎石、斷骨是軟的或貼地的，可以直接走過去，戰鬥中才不會動不動就被卡住。
const PROP_FOOT = {
  spine: { cx: 0.398, half: 0.344, bottom: 0.930, depth: 0.50 },
  spikes: { cx: 0.496, half: 0.445, bottom: 0.836, depth: 0.40 },
  boulder: { cx: 0.482, half: 0.400, bottom: 0.867, depth: 0.60 },
  scale: { cx: 0.447, half: 0.396, bottom: 0.875, depth: 0.40 },
  crystal: { cx: 0.496, half: 0.445, bottom: 0.910, depth: 0.50 },
};
const FOOT_SHRINK = 0.8;   // 碰撞區比看到的底座小一點，貼著邊走不會被勾住
// 把一個圓（o 的位置、半徑 r）推出橢圓 c 之外。城鎮與關卡共用。
// 沿著橢圓表面真正的法線往外推；slide 為真時，正對著撞上去會往旁邊帶一點，讓它沿著邊緣繞過去。
function pushOutEllipse(o, c, r, slide) {
  const a = c.rx + r, b = c.ry + r;
  if (Math.abs(o.x - c.x) >= a || Math.abs(o.y - c.y) >= b) return false;
  let nx = 0, ny = 0, hit = false;
  for (let k = 0; k < 4; k++) {
    const ux = (o.x - c.x) / a, uy = (o.y - c.y) / b, n = Math.hypot(ux, uy);
    if (n >= 1) break;
    hit = true;
    if (n < 0.001) { o.y = c.y + b; ny = 1; break; }
    const gx = ux / a, gy = uy / b, gl = Math.hypot(gx, gy);
    nx = gx / gl; ny = gy / gl;
    const step = (1 - n) * n / gl + 0.15;
    o.x += nx * step; o.y += ny * step;
  }
  if (!hit) return false;
  if (slide && o.moving) {
    const tx = -ny, ty = nx, along = o.dirX * tx + o.dirY * ty;
    if (Math.abs(along) < 0.3) { const side = along >= 0 ? 1 : -1; o.x += tx * side * 1.6; o.y += ty * side * 1.6; }
  }
  const t = o.target;
  if (t && Math.hypot((t.x - c.x) / (a + 6), (t.y - c.y) / (b + 6)) < 1) o.target = null;
  return true;
}
// 用滑鼠點了目的地卻被擋住：1.2 秒內沒有更接近目的地就停下來（原地頂著或在兩樣東西之間打轉都算）。
// 目的地換了（重新點、或按住滑鼠拖著走）就重新計時。
function stallCheck(P, dt) {
  if (!P.target) { P.stallRef = null; return; }
  const d = Math.hypot(P.target.x - P.x, P.target.y - P.y);
  if (P.stallRef !== P.target) { P.stallRef = P.target; P.stallBest = d; P.stallT = 0; return; }
  if (d < P.stallBest - 4) { P.stallBest = d; P.stallT = 0; }
  else if ((P.stallT += dt) > 1.2) P.target = null;
}
// 關卡裡：把 o 推出附近所有會擋路的擺設。只查它所在的那一格和相鄰的格子。
const collisionCells = new Map();
function mapCollide(o, r, slide) {
  if (!mapCells) buildMap();
  const cx = Math.floor(o.x / MAP_CELL), cy = Math.floor(o.y / MAP_CELL);
  // Props are fixed until buildMap. Share the ordered 3x3 neighbourhood.
  const edge = Math.ceil(MAP / MAP_CELL) + 1;
  if (Math.abs(cx) > edge || Math.abs(cy) > edge) return false;
  const key = cy * (edge * 2 + 1) + cx;
  let nearby = collisionCells.get(key);
  if (!nearby) {
    nearby = [];
    for (let gy = cy - 1; gy <= cy + 1; gy++) for (let gx = cx - 1; gx <= cx + 1; gx++) {
      const cell = mapCells.get(gx + ',' + gy); if (!cell) continue;
      for (const pr of cell.props) if (pr.col) nearby.push(pr.col);
    }
    collisionCells.set(key, nearby);
  }
  let hit = false;
  for (const col of nearby) if (pushOutEllipse(o, col, r, slide)) hit = true;
  return hit;
}
const MAP_CELL = 400;
let mapCells = null;
let mapForTrial = false;   // 現在這份擺設是不是給星座試煉用的（試煉場是空曠的星空場地，沒有草原的擺設）
function buildMap() {
  collisionCells.clear();
  mapCells = new Map(); mapForTrial = !!(G && G.trial);
  if (mapForTrial) return;
  const cell = (x, y) => {
    const k = Math.floor(x / MAP_CELL) + ',' + Math.floor(y / MAP_CELL);
    if (!mapCells.has(k)) mapCells.set(k, { decals: [], props: [] });
    return mapCells.get(k);
  };
  const inside = (x, y, m) => Math.abs(x) < MAP - m && Math.abs(y) < MAP - m;
  // 地面貼花：每 520 像素一格，六成的格子有一塊。
  for (let gy = -7; gy < 7; gy++) for (let gx = -7; gx < 7; gx++) {
    if (hash2(gx, gy, 11) > 0.62) continue;
    const x = (gx + 0.2 + 0.6 * hash2(gx, gy, 12)) * 520, y = (gy + 0.2 + 0.6 * hash2(gx, gy, 13)) * 520;
    if (!inside(x, y, 220)) continue;
    const z = zoneAt(x, y), r = hash2(gx, gy, 14);
    const kind = z === 'wet' ? (r < 0.55 ? 'puddle' : 'moss') : z === 'rocky' ? 'dirt' : z === 'meadow' ? 'meadow' : (r < 0.4 ? 'moss' : r < 0.7 ? 'dirt' : 'meadow');
    cell(x, y).decals.push({ kind, x, y, size: 260 + 200 * hash2(gx, gy, 15), flip: hash2(gx, gy, 16) < 0.5 });
  }
  // 小擺設：每 150 像素一格，依地帶決定密度與種類。
  for (let gy = -22; gy < 22; gy++) for (let gx = -22; gx < 22; gx++) {
    const x = (gx + 0.15 + 0.7 * hash2(gx, gy, 21)) * 150, y = (gy + 0.15 + 0.7 * hash2(gx, gy, 22)) * 150;
    if (!inside(x, y, 60) || Math.hypot(x, y) < 130) continue;
    const z = zoneAt(x, y), density = z === 'plain' ? 0.3 : z === 'meadow' ? 0.62 : 0.5;
    if (hash2(gx, gy, 23) > density) continue;
    const list = ZONE_PROPS[z], kind = list[Math.floor(hash2(gx, gy, 24) * list.length)];
    cell(x, y).props.push({ kind, x, y, s: 0.8 + 0.5 * hash2(gx, gy, 25), flip: hash2(gx, gy, 26) < 0.5 });
  }
  // 大骨刺：散在各處當地標，岩地比較多；地圖邊緣圍一圈。
  for (let gy = -5; gy < 5; gy++) for (let gx = -5; gx < 5; gx++) {
    const x = (gx + 0.2 + 0.6 * hash2(gx, gy, 31)) * 640, y = (gy + 0.2 + 0.6 * hash2(gx, gy, 32)) * 640;
    if (!inside(x, y, 300) || Math.hypot(x, y) < 320) continue;
    if (hash2(gx, gy, 33) > (zoneAt(x, y) === 'rocky' ? 0.8 : 0.35)) continue;
    cell(x, y).props.push({ kind: 'spine', x, y, s: 0.9 + 0.6 * hash2(gx, gy, 34), flip: hash2(gx, gy, 35) < 0.5 });
  }
  for (let i = -12; i <= 12; i++) {
    const t = i * 260 + 60 * (hash2(i, 0, 41) - 0.5), s = 1.1 + 0.5 * hash2(i, 0, 42), e = MAP - 30;
    cell(t, -e).props.push({ kind: 'spine', x: t, y: -e + 10, s, flip: i < 0 });
    cell(t, e - 1).props.push({ kind: 'spine', x: t, y: e, s, flip: i < 0 });
    cell(-e, t).props.push({ kind: 'spine', x: -e, y: t, s, flip: false });
    cell(e - 1, t).props.push({ kind: 'spine', x: e, y: t, s, flip: true });
  }
  // 堅硬的擺設：依圖片量到的底座位置算出碰撞用的橢圓（左右翻面的圖，底座的偏移也要跟著翻）。
  for (const cell of mapCells.values()) for (const pr of cell.props) {
    const f = PROP_FOOT[pr.kind]; if (!f) continue;
    const h = MAP_PROPS[pr.kind].h * pr.s, rx = h * f.half * FOOT_SHRINK, ry = rx * f.depth, off = h * (f.cx - 0.5) * (pr.flip ? -1 : 1);
    pr.col = { x: pr.x + off, y: pr.y + h * (f.bottom - 0.94) - ry * 0.9, rx, ry };
  }
  // 兩個堅硬擺設靠太近、中間留不出讓人通過的空隙時，推開一個就會擠進另一個，玩家和敵人會被夾住。
  // 所以由大到小檢查一遍：和已經留下來的擺設之間空隙不到 34 像素的，就把比較小的那一個拿掉。
  const solid = [];
  for (const cell of mapCells.values()) for (const pr of cell.props) if (pr.col) solid.push({ pr, cell });
  solid.sort((a, b) => b.pr.col.rx - a.pr.col.rx);
  const kept = [];
  for (const it of solid) {
    const c = it.pr.col;
    if (kept.some(k => Math.abs(k.x - c.x) < k.rx + c.rx + 34 && Math.abs(k.y - c.y) < k.ry + c.ry + 34)) it.cell.props.splice(it.cell.props.indexOf(it.pr), 1);
    else kept.push(c);
  }
}
// 這一關的擺設／貼花圖檔：有自己的一套就用自己的，還沒載好或沒畫的那一張先用第 1 關的頂著。
function mapFile(f) { const p = stageData().mapPrefix; if (!p) return f; const g = f.replace(/^map_/, p); return ready(img(g)) ? g : f; }
function drawDecal(d) {
  const im = img(mapFile(MAP_DECALS[d.kind])); if (!ready(im)) return;
  ctx.save(); ctx.translate(d.x, d.y); if (d.flip) ctx.scale(-1, 1);
  ctx.globalAlpha = 0.9; ctx.drawImage(im, -d.size / 2, -d.size / 2, d.size, d.size);   // 圖是正方形，內容本身就是扁的
  ctx.restore();
}
function drawProp(p) {
  const def = MAP_PROPS[p.kind], im = img(mapFile(def.file)); if (!ready(im)) return;
  const h = def.h * p.s;
  if (!def.flat) shadow(p.x, p.y, h * 0.28);
  ctx.save(); ctx.translate(p.x, p.y); if (p.flip) ctx.scale(-1, 1);
  ctx.drawImage(im, -h / 2, def.flat ? -h / 2 : -h * 0.94, h, h);
  ctx.restore();
}
// 小地圖用的「大地圖微縮版」：把整張地圖的地面、貼花、擺設照實際位置縮小畫成一張圖，之後小地圖直接貼這張圖。
// 每一關畫一次就留著；圖還沒全部載好時先畫現有的，等載好再重畫一次。擺設照比例縮小會小到看不見，所以放大 1.8 倍畫。
const THUMB = 720, THUMB_PROP = 1.8;
let mapThumb = null;
function getMapThumb() {
  const sd = stageData(), key = G.trial || G.stage || 0;
  if (mapThumb && mapThumb.key === key && mapThumb.done) return mapThumb.c;
  if (mapThumb && mapThumb.key === key && performance.now() - mapThumb.at < 700) return mapThumb.c;   // 還在等圖：不要每一格都重畫
  if (!mapCells) buildMap();
  const c = mapThumb && mapThumb.key === key ? mapThumb.c : document.createElement('canvas'), x = c.getContext('2d'), k = THUMB / (MAP * 2);
  c.width = c.height = THUMB;
  let done = true;
  x.save(); x.scale(k, k); x.translate(MAP, MAP);
  const pat = mirrorPattern(sd.ground || 'ground_grass.webp', 512);
  if (!pat) done = false;
  x.fillStyle = pat || sd.groundBase || '#4d7a35'; x.fillRect(-MAP, -MAP, MAP * 2, MAP * 2);
  x.fillStyle = sd.shade || 'rgba(18,30,14,.4)'; x.fillRect(-MAP, -MAP, MAP * 2, MAP * 2);
  const props = [];
  for (const cell of mapCells.values()) {
    for (const d of cell.decals) {
      const im = img(mapFile(MAP_DECALS[d.kind])); if (!ready(im)) { done = false; continue; }
      x.save(); x.translate(d.x, d.y); if (d.flip) x.scale(-1, 1); x.globalAlpha = 0.9; x.drawImage(im, -d.size / 2, -d.size / 2, d.size, d.size); x.restore();
    }
    for (const pr of cell.props) props.push(pr);
  }
  props.sort((a, b) => a.y - b.y);
  for (const pr of props) {
    const def = MAP_PROPS[pr.kind], im = img(mapFile(def.file)); if (!ready(im)) { done = false; continue; }
    const h = def.h * pr.s * THUMB_PROP;
    x.save(); x.translate(pr.x, pr.y); if (pr.flip) x.scale(-1, 1); x.drawImage(im, -h / 2, def.flat ? -h / 2 : -h * 0.94, h, h); x.restore();
  }
  x.restore();
  if (sd.mapPrefix && !ready(img(sd.mapPrefix + 'spine.webp'))) done = false;   // 這一關自己的圖還沒載好，先用替代圖畫的不算完成
  mapThumb = { c, key, done, at: performance.now() };
  return c;
}
// 把畫面裡的貼花與平貼的擺設畫在地上，回傳要和角色一起排序的直立擺設。
function drawMapGround(left, top, right, bottom) {
  if (!mapCells) buildMap();
  const tall = [], flat = [];
  for (let cy = Math.floor((top - 300) / MAP_CELL); cy <= Math.floor((bottom + 300) / MAP_CELL); cy++) {
    for (let cx = Math.floor((left - 300) / MAP_CELL); cx <= Math.floor((right + 300) / MAP_CELL); cx++) {
      const c = mapCells.get(cx + ',' + cy); if (!c) continue;
      for (const d of c.decals) drawDecal(d);
      for (const p of c.props) (MAP_PROPS[p.kind].flat ? flat : tall).push(p);
    }
  }
  for (const p of flat) drawProp(p);
  return tall;
}
function drawEnemy(e) {
  const feet = e.y + e.r * 0.5;
  if (e.state === 'split' && !e.dead) return;   // 分裂中的凝血將軍：本體不畫，場上只有小凝塊
  if (e.under && !e.dead) {   // 鑽在地下：只畫一坨會動的土堆
    const wob = Math.sin(e.animT * 18) * 2;
    ctx.fillStyle = 'rgba(33,26,23,.3)'; ctx.beginPath(); ctx.ellipse(e.x, feet + 2, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a7a66'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(e.x, feet - 3 + wob * 0.3, 16 + wob, 9, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    return;
  }
  let action = 'move', t = e.animT, alpha;
  if (e.dead) { action = 'death'; t = e.deadT; if (e.deadT > 0.3) alpha = Math.max(0, 1 - (e.deadT - 0.3) / 0.15); }
  else if (e.fuse >= 0) { action = 'attack'; t = e.fuse * 0.3; }
  else if (e.state === 'dashWind' || e.state === 'stompWind' || e.state === 'sweepWind' || e.state === 'pulseWind') { action = 'attack'; t = e.stateT * 0.5; }
  else if (e.state === 'inhale') { action = 'attack'; t = 0.3; }
  else if (e.state === 'dash') { action = 'attack'; t = 0.6; }
  else if (e.atkT < 0.3) { action = 'attack'; t = e.atkT; }
  else if (e.hurtT < 0.15 && ANIMS[e.def.sprite].hurt) { action = 'hurt'; t = e.hurtT; }
  if (!e.dead) shadow(e.x, feet, e.r * 1.2);
  let h = e.h * (e.fuse >= 0 ? 1 + e.fuse * 0.35 : 1);
  if (!drawSprite(e.def.sprite, action, t, e.x, feet, h, e.flip, alpha)) {
    ctx.fillStyle = e.elite ? '#d9a13a' : '#6f9f52';
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
  }
  if (!e.dead && e.hurtT < 0.08 && !ANIMS[e.def.sprite].hurt) {
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(e.x, e.y - e.h * 0.4, e.r * 1.4, 0, Math.PI * 2); ctx.fill();
  }
  if (!e.dead && (e.elite || e.rank)) {
    const w = e.r * 2.6, y = feet - e.h - 14;
    ctx.fillStyle = '#211a17'; ctx.fillRect(e.x - w / 2 - 2, y - 2, w + 4, 9);
    ctx.fillStyle = e.rank ? '#c0392b' : '#f59a2b'; ctx.fillRect(e.x - w / 2, y, w * clamp(e.hp / e.maxHp, 0, 1), 5);
  }
}
function drawHero(P) {
  const feet = P.y + 8;
  let action = P.moving ? 'move' : 'idle', t = P.animT;
  if (P.dead) { action = 'death'; t = P.deadT; }
  else if (P.hurtT < 0.2) { action = 'hurt'; t = P.hurtT; }
  else if (P.atkT < 0.33) { action = 'attack'; t = P.atkT; }
  shadow(P.x, feet, 16);
  const blink = !P.dead && P.invuln > 0 && Math.floor(P.invuln * 20) % 2 === 0 ? 0.55 : undefined;
  // 二轉後換成劍豪的圖；圖還沒好就沿用劍士的。
  const jt = scene === 'town' ? jobTier() : P.job, hs = heroSprite(jt, action);
  const look = scene === 'town' ? heroLook() : (G.look || (G.look = heroLook())), hk = heroKey(jt);
  // 紙娃娃：身體底圖載好了就用它，再疊上身上穿的武器與盾牌；還沒載好才用舊的整張圖。
  if (drawDoll(ctx, hk, action, t, P.x, feet, HERO_H[hk], P.facing < 0, blink, look)) { /* 畫好了 */ }
  else if (!drawSprite(hs, action, t, P.x, feet, hs === 'swordsaint' ? 64 : hs === 'swordmaster' ? 60 : 56, P.facing < 0, blink) && !drawSprite('swordsman', action, t, P.x, feet, 56, P.facing < 0, blink)) {
    ctx.fillStyle = '#3d8ce6'; ctx.beginPath(); ctx.arc(P.x, P.y - 14, 14, 0, Math.PI * 2); ctx.fill();
  }
  const wim = img('fx_will.webp');
  if (P.shield + P.extraShield > 0 && scene === 'run' && G && G.skills.will && ready(wim)) {
    // 奧義「鋼鐵意志」：有護盾時身邊多一圈緩緩轉動的鋼鐵屏障。
    ctx.save(); ctx.globalAlpha = 0.9; ctx.translate(P.x, P.y - 16); ctx.scale(1, 0.72); ctx.rotate(P.animT * 0.9);
    ctx.drawImage(wim, -52, -52, 104, 104); ctx.restore();
  } else if (P.shield + P.extraShield > 0) {
    ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(P.x, P.y - 20, 30, 36, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (P.charged) {
    ctx.fillStyle = '#ffdb38'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(P.x + 20 * P.facing, P.y - 62, 5 + Math.sin(P.animT * 10) * 1.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (scene === 'run' && G && G.skills && !P.dead) drawCasts(P);
}
// 某種寵物的蛋的圖；專屬的蛋圖還沒有時用通用的那一顆。
function eggIcon(id) { return PETS[id] && ready(img(PETS[id].egg)) ? PETS[id].egg : 'pet_egg.webp'; }
// 寵物是單張圖，走路時用上下彈跳代替逐格動畫。
function drawPet(id, x, y, flip, t, moving) {
  const art = img(petIcon(id)), hop = moving ? Math.abs(Math.sin(t * 9)) * 5 : Math.sin(t * 3) * 1.5;
  shadow(x, y + 8, 10);
  if (!ready(art)) { ctx.fillStyle = '#9be07b'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y - 6 - hop, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); return; }
  // 進化過的寵物：體型大一號，腳下多一圈光（成長體琥珀色、完全體亮黃）。
  const evo = petEvo(id), k = 1 + 0.16 * evo;
  if (evo) { ctx.save(); ctx.globalAlpha = 0.3 + 0.12 * Math.sin(t * 4); ctx.fillStyle = evo >= 2 ? '#ffdb38' : '#f59a2b'; ctx.beginPath(); ctx.ellipse(x, y + 8, 15 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(x, y + 10 - hop); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(art, -17 * k, -34 * k, 34 * k, 34 * k); ctx.restore();
}
function drawChest(c) {
  const bob = Math.sin(c.t * 4) * 2, x = c.x, y = c.y + bob;
  shadow(c.x, c.y + 14, 22);
  const art = img(c.free ? 'chest_gold.webp' : 'chest_wood.webp');
  if (ready(art)) {
    ctx.drawImage(art, x - 26, y - 34, 52, 52);
    if (!c.free) {
      const text = String(chestCost(c));
      ctx.font = '900 14px "Microsoft JhengHei",sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = 4; ctx.strokeStyle = '#211a17'; ctx.strokeText(text, x, y - 36);
      ctx.fillStyle = G.gold >= chestCost(c) ? '#ffd23a' : '#ff8a80'; ctx.fillText(text, x, y - 36);
    }
    return;
  }
  ctx.strokeStyle = '#211a17'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.fillStyle = c.free ? '#e0a52e' : '#a8693a';
  ctx.beginPath(); ctx.rect(x - 20, y - 6, 40, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c.free ? '#f5c84a' : '#c98249';
  ctx.beginPath(); ctx.moveTo(x - 20, y - 6); ctx.lineTo(x - 20, y - 14); ctx.quadraticCurveTo(x, y - 28, x + 20, y - 14); ctx.lineTo(x + 20, y - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c.free ? '#fff3b0' : '#f59a2b';
  ctx.beginPath(); ctx.rect(x - 5, y - 10, 10, 11); ctx.fill(); ctx.stroke();
  if (!c.free) {
    const text = String(chestCost(c));
    ctx.font = '900 14px "Microsoft JhengHei",sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeText(text, x, y - 30); ctx.fillStyle = G.gold >= chestCost(c) ? '#ffd23a' : '#ff8a80'; ctx.fillText(text, x, y - 30);
  }
}
function drawTelegraphs() {
  // 毒霧區
  const poolImg = img('fx_gaspool.webp');
  for (const p of G.pools) {
    if (p.t < 0) continue;
    if (p.t < p.delay) {   // 還沒出現：預警圈
      const k = p.t / p.delay;
      ctx.fillStyle = `rgba(150,190,70,${0.1 + 0.25 * k})`; ctx.strokeStyle = 'rgba(150,190,70,.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      continue;
    }
    const left = p.delay + p.life - p.t, al = Math.min(1, (p.t - p.delay) / 0.3) * Math.min(1, left / 0.6), s2 = p.r * 2.3 * (1 + 0.04 * Math.sin(p.t * 3));
    ctx.save(); ctx.globalAlpha = 0.82 * al; ctx.translate(p.x, p.y); ctx.rotate(p.still ? 0 : p.a + p.t * 0.25);
    const pim = p.img ? img(p.img) : poolImg;   // 毒霧、酸液、血池各有自己的圖
    if (ctx.heart && G.stage === 5 && p.img === 'fx_blightpool.webp') ctx.heart(p.ownerKind === 'right_heart' ? 'm7-pool' : 'm8-pool', 0, 0, p.r * 2.4, p.t % 1);
    else if (ctx.bone && G.stage === 4 && p.img === 'fx_bonespikes.webp') ctx.bone(p.delay === 0.35 ? 'm6-trail' : 'm5-trail', 0, -14, p.r * 2.42, p.t % 1);
    else if (ctx.lung && G.stage === 2 && !p.img) ctx.lung('m6-cast', 0, 0, p.r * 2.36, p.t % 1);
    else if (ctx.canal && G.stage === 3 && (p.img === 'fx_acidpool.webp' || p.img === 'fx_bloodpool.webp'))
      ctx.canal(p.img === 'fx_acidpool.webp' ? 'm4-pool' : 'm9-pool', 0, 0, p.r * 2.4, p.t % 1);
    else if (ready(pim)) ctx.drawImage(pim, -s2 / 2, -s2 / 2, s2, s2);
    else { ctx.fillStyle = 'rgba(150,190,70,.5)'; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  // 骨柱與連線
  const pillarImg = img('fx_pillar.webp');
  for (const b of G.beams) {
    const on = b.t >= b.delay, left = b.delay + b.life - b.t, al = Math.min(1, left / 0.5);
    for (let i = 0; i < b.pts.length; i++) {
      const p1 = b.pts[i], p2 = b.pts[(i + 1) % b.pts.length];
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y - 8); ctx.lineTo(p2.x, p2.y - 8);
      if (on) { ctx.strokeStyle = `rgba(255,190,60,${0.85 * al})`; ctx.lineWidth = b.w * 1.2 + Math.sin(b.t * 20) * 2; ctx.stroke(); ctx.strokeStyle = `rgba(255,250,220,${0.95 * al})`; ctx.lineWidth = 4; ctx.stroke(); }
      else { ctx.setLineDash([12, 10]); ctx.strokeStyle = `rgba(255,190,60,${0.35 + 0.5 * (b.t / b.delay)})`; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); }
    }
    for (const p of b.pts) {
      const s3 = 96 * Math.min(1, b.t / 0.25);
      if (ctx.bone && G.stage === 4) ctx.bone('m7-link', p.x, p.y - 39, 121, b.t % 1, 0, al);
      else if (ready(pillarImg)) { ctx.save(); ctx.globalAlpha = al; ctx.drawImage(pillarImg, p.x - s3 / 2, p.y - s3 * 0.86, s3, s3); ctx.restore(); }
      else { ctx.fillStyle = '#e8dcc0'; ctx.fillRect(p.x - 8, p.y - 60, 16, 60); }
    }
  }
  // 骨籠：一圈骨樁，缺口那一段不畫，並用綠色標出來
  const postImg = img('fx_bonepost.webp');
  for (const c of G.cages) {
    const n = Math.max(10, Math.round(c.r * 2 * Math.PI / 34));
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      if (angleDiff(a, c.gapAng) <= c.gap) continue;
      const px = c.x + Math.cos(a) * c.r, py = c.y + Math.sin(a) * c.r;
      if (ctx.bone && G.stage === 4) ctx.bone('m8-post', px, py - 24, 79, G.t % 1);
      else if (ready(postImg)) ctx.drawImage(postImg, px - 24, py - 40, 48, 48);
      else { ctx.fillStyle = '#e8dcc0'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2; ctx.fillRect(px - 5, py - 30, 10, 32); ctx.strokeRect(px - 5, py - 30, 10, 32); }
    }
    if (!c.out) { ctx.strokeStyle = 'rgba(120,230,120,.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, c.gapAng - c.gap, c.gapAng + c.gap); ctx.stroke(); }
  }
  // 聲波環：缺口的方向不畫，站在那裡打不到
  for (const r of G.pulses) {
    if (r.t < 0) continue;
    const al = Math.min(1, (r.max - r.r) / 120);
    // The painted sound waves sit inside the live collision arc. Keep its safe opening.
    if (ctx.heart && G.stage === 5 && r.col === 'blood') ctx.heart('m6-cast', r.x, r.y, r.r * 2.22, r.t % 1, r.safeAng, 0.83 * al);
    if (ctx.lung && G.stage === 2 && !r.col) ctx.lung('m7-cast', r.x, r.y, r.r * 2.22, (r.t * 2) % 1, r.safeAng, 0.58 * al);
    ctx.strokeStyle = r.col === 'blood' ? `rgba(215,40,60,${0.9 * al})` : `rgba(90,190,235,${0.85 * al})`; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, r.safeAng + r.safe, r.safeAng - r.safe + Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(235,250,255,${0.9 * al})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, r.safeAng + r.safe, r.safeAng - r.safe + Math.PI * 2); ctx.stroke();
  }
  // 劍域：跟著玩家的金色劍陣
  if (G.buffs.domain > 0 && G.skills.domain) {
    const r = domainR(), al = Math.min(1, G.buffs.domain / 0.5), di = img('fx_domain.webp');
    if (ready(di)) { ctx.save(); ctx.globalAlpha = 0.5 * al; ctx.translate(G.P.x, G.P.y); ctx.rotate(G.t * 0.35); ctx.drawImage(di, -r * 1.04, -r * 1.04, r * 2.08, r * 2.08); ctx.restore(); }
    ctx.strokeStyle = `rgba(255,214,110,${0.85 * al})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(G.P.x, G.P.y, r, 0, Math.PI * 2); ctx.stroke();
  }
  // 天嵐：會前進的龍捲風（左右輕輕擺動，快結束時淡出）
  const twImg = img('fx_tempest.webp');
  for (const w of G.twisters) {
    const al = Math.min(1, w.t / 0.2, (w.dur - w.t) / 0.4), sz = w.r * 2.6, sway = Math.sin(w.t * 9) * 6;
    ctx.strokeStyle = `rgba(150,235,215,${0.5 * al})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, w.r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    if (ready(twImg)) { ctx.save(); ctx.globalAlpha = Math.max(0, al); ctx.translate(w.x + sway, w.y); ctx.scale(Math.floor(w.t * 8) % 2 ? -1 : 1, 1); ctx.drawImage(twImg, -sz / 2, -sz * 0.94, sz, sz); ctx.restore(); }
  }
  // 天墜劍：落點的圈，和從上面掉下來的天劍
  const skyImg = img('fx_skyblade.webp');
  for (const b of G.skyblades) {
    if (b.t < 0) continue;
    const k = Math.min(1, b.t / SKY_FALL), sz = b.r * 2.3, al = b.done ? Math.max(0, 1 - (b.t - SKY_FALL) / 0.4) : 1;
    if (!b.done) { ctx.fillStyle = `rgba(255,220,120,${0.10 + 0.25 * k})`; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,110,.9)'; ctx.lineWidth = 2; ctx.stroke(); }
    if (ready(skyImg)) { ctx.save();
      if (ctx.meadow) ctx.effectFrame = Math.min(11, Math.floor(k * 6 + Math.max(0, b.t - SKY_FALL) * 15));
      ctx.globalAlpha = al; ctx.drawImage(skyImg, b.x - sz / 2, b.y - sz * 0.93 - (1 - k) * (1 - k) * 460, sz, sz); ctx.restore(); }
  }
  // 心臟搏動：跳的那一下整個畫面泛紅
  if (G.beat.on > 0) { const sb = stageData().beat, k = G.beat.on / (sb ? sb.time : 1); ctx.fillStyle = `rgba(255,60,50,${0.13 * k})`; ctx.fillRect(G.P.x - 1400, G.P.y - 900, 2800, 1800); }
  // 心跳震波：全場越來越紅，安全圈用青白色標出來，圈外圍一圈倒數
  const safeImg = img('fx_safezone.webp');
  for (const q of G.quakes) {
    const k = Math.min(1, q.t / q.delay);
    if (q.done) { ctx.fillStyle = `rgba(255,235,220,${0.5 * (1 - (q.t - q.delay) / 0.35)})`; ctx.fillRect(G.P.x - 1400, G.P.y - 900, 2800, 1800); continue; }
    ctx.fillStyle = `rgba(200,20,40,${0.10 + 0.22 * k + 0.04 * Math.sin(q.t * 18)})`; ctx.fillRect(G.P.x - 1400, G.P.y - 900, 2800, 1800);
    for (const z of q.zones) {
      ctx.fillStyle = 'rgba(190,255,240,.30)'; ctx.beginPath(); ctx.arc(z.x, z.y, q.r, 0, Math.PI * 2); ctx.fill();
      if (ctx.heart && G.stage === 5) ctx.heart('m8-safe', z.x, z.y, q.r * 2.27, k);
      else if (ready(safeImg)) ctx.drawImage(safeImg, z.x - q.r * 1.12, z.y - q.r * 1.12, q.r * 2.24, q.r * 2.24);
      ctx.strokeStyle = 'rgba(210,255,245,.95)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(z.x, z.y, q.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(z.x, z.y, q.r + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k)); ctx.stroke();
    }
  }
  // 強風預警：玩家身邊一排指著風向的箭頭
  if (G.wind.state === 'warn' || G.wind.state === 'blow') {
    const w = G.wind, P0 = G.P, blink = w.state === 'warn' ? 0.5 + 0.5 * Math.sin(w.t * 14) : 0.55;
    ctx.save(); ctx.translate(P0.x, P0.y - 90); ctx.rotate(w.ang); ctx.globalAlpha = blink;
    ctx.fillStyle = '#eaf6ff'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 34 + 14, 0); ctx.lineTo(i * 34 - 10, -13); ctx.lineTo(i * 34 - 4, 0); ctx.lineTo(i * 34 - 10, 13); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  for (const h of G.hazards) {
    if (h.t < 0) continue;   // 一串圈是一個接一個冒出來的，還沒輪到的先不畫
    const k = h.t / h.delay;
    ctx.fillStyle = `rgba(168,84,201,${0.12 + 0.4 * k})`;
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(168,84,201,.95)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r * k, 0, Math.PI * 2); ctx.stroke();
    // 頭目招式的圈多畫一個警告紋章，和蝕病爆發的圈分得出來；越接近落下越清楚。
    const wi = img('fx_warn.webp');
    const ic = h.icon && img(h.icon);
    if (ctx.canyon && G.stage === 1 && h.fx === 'fx_crystal_burst.webp') ctx.canyon('m7-cast', h.x, h.y - h.r * 0.48, h.r * 3.02, k * 0.57);
    else if (ic && ready(ic)) { const s2 = h.r * (1.0 + 0.5 * k); ctx.drawImage(ic, h.x - s2, h.y - s2 * 1.1, s2 * 2, s2 * 2); }   // 晶簇越長越大、鱗片的影子越來越清楚
    if (h.warn && ready(wi) && !(ctx.meadow && (h.fx === 'fx_sporefall.webp' || h.fx === 'fx_blightbolt.webp'))) { ctx.save(); ctx.globalAlpha = 0.35 + 0.6 * k; ctx.drawImage(wi, h.x - h.r, h.y - h.r, h.r * 2, h.r * 2); ctx.restore(); }
  }
  for (const e of G.enemies) {
    if (e.dead || !e.rank) continue;
    const m = e.def.moves;
    if (e.state === 'dashWind') {
      const k = e.stateT / m.dash.windup, len = m.dash.speed * m.dash.time + e.r;
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.atan2(e.dir.y, e.dir.x));
      ctx.fillStyle = `rgba(230,71,69,${0.15 + 0.4 * k})`; ctx.fillRect(0, -e.r, len, e.r * 2);
      ctx.strokeStyle = 'rgba(230,71,69,.9)'; ctx.lineWidth = 3; ctx.strokeRect(0, -e.r, len, e.r * 2);
      ctx.restore();
    } else if (e.state === 'pulseWind') {
      const k = e.stateT / m.pulse.windup;
      ctx.strokeStyle = `rgba(90,190,235,${0.4 + 0.5 * k})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 30 + 60 * (1 - k), 0, Math.PI * 2); ctx.stroke();
    } else if (e.state === 'inhale') {
      const sw = img('fx_inhale.webp'), s3 = 520 * (1 - 0.12 * Math.sin(e.stateT * 9));
      if (ctx.heart && G.stage === 5) ctx.heart('m7-cast', e.x, e.y - 20, 478, e.stateT / m.inhale.time);
      else if (ctx.lung && G.stage === 2) ctx.lung('m8-cast', e.x, e.y - 20, 477, e.stateT / m.inhale.time, 0, 0.8);
      else if (ready(sw)) { ctx.save(); ctx.globalAlpha = 0.55; ctx.translate(e.x, e.y - 20); ctx.rotate(-e.stateT * 4); ctx.drawImage(sw, -s3 / 2, -s3 / 2, s3, s3); ctx.restore(); }
      ctx.strokeStyle = 'rgba(230,71,69,.85)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(e.x, e.y, m.inhale.radius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    } else if (e.state === 'sweepWind') {
      const k = e.stateT / m.sweep.windup, ang = Math.atan2(e.dir.y, e.dir.x);
      ctx.fillStyle = `rgba(230,71,69,${0.14 + 0.4 * k})`; ctx.strokeStyle = 'rgba(230,71,69,.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.arc(e.x, e.y, m.sweep.radius, ang - m.sweep.arc, ang + m.sweep.arc); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.arc(e.x, e.y, m.sweep.radius * k, ang - m.sweep.arc, ang + m.sweep.arc); ctx.closePath(); ctx.stroke();
    } else if (e.state === 'stompWind') {
      const k = e.stateT / m.stomp.windup;
      ctx.fillStyle = `rgba(230,71,69,${0.12 + 0.4 * k})`;
      ctx.beginPath(); ctx.arc(e.x, e.y, m.stomp.radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(230,71,69,.9)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(e.x, e.y, m.stomp.radius * k, 0, Math.PI * 2); ctx.stroke();
    }
  }
  for (const e of G.enemies) {
    if (e.dead || e.fuse < 0) continue;
    ctx.strokeStyle = `rgba(245,154,43,${0.4 + 0.5 * e.fuse})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(e.x, e.y, 70 * (e.elite ? 1.8 : 1), 0, Math.PI * 2); ctx.stroke();
  }
}
function drawFx(f) {
  if (ctx.canyon && G.stage === 1 && drawCanyonFx(f)) return;
  if (ctx.lung && G.stage === 2 && drawLungFx(f)) return;
  if (ctx.canal && G.stage === 3 && drawCanalFx(f)) return;
  if (ctx.bone && G.stage === 4 && drawBoneFx(f)) return;
  if (ctx.heart && G.stage === 5 && drawHeartFx(f)) return;
  if (ctx.skillFrame && f.ownerKind === 'mine') return ctx.skillFrame(f.file, 5, f.x, f.y - f.size * 0.13, f.size, Math.min(11, 3 + Math.floor(9 * f.t / f.dur)));
  if (ctx.bearTrap && f.ownerKind === 'beartrap') return ctx.bearTrap(f.x, f.y, Math.min(11, 6 + Math.floor(6 * f.t / f.dur)));
  const im = img(f.file), a = 1 - f.t / f.dur;
  const x = f.follow ? G.P.x : f.x, y = f.follow ? G.P.y - 10 : f.y;
  ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.6); ctx.translate(x, y);
  const fixed = ctx.meadow && (f.file === 'fx_whirl.webp' || f.file === 'fx_sporefall.webp');
  ctx.rotate(fixed ? 0 : f.rot + f.spin * f.t);
  const s = f.size * (0.8 + 0.2 * (f.t / f.dur));
  if (ready(im)) ctx.drawImage(im, -s / 2, -s / 2, s, s);
  else { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, s / 2, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
let bannerText = '', bannerT = 0;
function banner(text) { bannerText = text; bannerT = 3; }

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#10140d'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (!G) return;
  calcScale();
  const P = G.P, hw = canvas.width / 2 / viewScale, hh = canvas.height / 2 / viewScale;
  const L = P.x - hw, T = P.y - hh, R = P.x + hw, B = P.y + hh;
  const shx = G.shake > 0 ? rand(-G.shake, G.shake) * viewScale : 0, shy = G.shake > 0 ? rand(-G.shake, G.shake) * viewScale : 0;
  ctx.setTransform(viewScale, 0, 0, viewScale, canvas.width / 2 - P.x * viewScale + shx, canvas.height / 2 - P.y * viewScale + shy);
  drawGround(L, T, R, B);
  if (G.trial) trialDraw();
  const tallProps = drawMapGround(L, T, R, B);
  if (stageData().tint) { ctx.fillStyle = stageData().tint; ctx.fillRect(L, T, R - L, B - T); }
  drawTelegraphs();
  const vis = o => o.x > L - 200 && o.x < R + 200 && o.y > T - 200 && o.y < B + 260;

  const gem = img('pickup_exp_gem.webp'), pot = img('pickup_potion.webp');
  for (const g of G.gems) if (vis(g)) { const s = g.exp >= 20 ? 34 : g.exp >= 5 ? 26 : 20; if (ready(gem)) ctx.drawImage(gem, g.x - s / 2, g.y - s / 2, s, s); }
  const coin = img('gold_coin.webp');
  for (const g of G.golds) if (vis(g)) {
    if (ready(coin)) { const cs = g.v > 4 ? 26 : g.v > 1 ? 22 : 18; ctx.drawImage(coin, g.x - cs / 2, g.y - cs / 2, cs, cs); continue; }
    ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(g.x, g.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(g.x - 2, g.y - 2, 2, 0, Math.PI * 2); ctx.fill();
  }
  for (const p of G.drops) if (vis(p)) {
    const d = DROPS[p.kind];
    if (p.kind === 'heal') { if (ready(pot)) ctx.drawImage(pot, p.x - 16, p.y - 20, 32, 32); continue; }
    const art = img(`drop_${p.kind}.webp`);
    if (ready(art)) { ctx.drawImage(art, p.x - 16, p.y - 20, 32, 32); continue; }
    ctx.fillStyle = d.color; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y - 4, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 15px "Microsoft JhengHei",sans-serif';
    ctx.fillText(d.glyph, p.x, p.y + 1.5);
  }
  for (const c of G.chests) if (vis(c)) {
    drawChest(c);
    if (!c.poor) continue;
    const text = `金幣不夠（需要 ${chestCost(c)}，你有 ${Math.floor(G.gold)}）`;
    ctx.font = '900 15px "Microsoft JhengHei",sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 4; ctx.strokeStyle = '#211a17'; ctx.strokeText(text, c.x, c.y - 56);
    ctx.fillStyle = '#ff8a80'; ctx.fillText(text, c.x, c.y - 56);
  }
  // 戰利品：底下一圈品階顏色的光，東西本身上下浮動。
  for (const l of G.loot) if (vis(l)) {
    const file = l.kind === 'equip' ? gearIcon(l.data) : l.kind === 'card' ? 'card_icon.webp' : l.kind === 'egg' ? eggIcon(l.data) : 'refine_stone.webp';
    const color = l.kind === 'equip' ? TIERS[l.data.q].color : l.kind === 'card' ? '#ffdb38' : l.kind === 'egg' ? '#9be07b' : '#9fd8ff';
    const bob = Math.sin(l.t * 4) * 3, art = img(file);
    ctx.globalAlpha = 0.55; ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(l.x, l.y + 12, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (ready(art)) ctx.drawImage(art, l.x - 17, l.y - 22 + bob, 34, 34);
    else { ctx.strokeStyle = '#211a17'; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(l.x - 10, l.y - 14 + bob, 20, 20); ctx.fill(); ctx.stroke(); }
  }

  const list = G.enemies.filter(vis);
  list.push(P);
  for (const p of tallProps) list.push(p);
  list.sort((a, b) => a.y - b.y);
  for (const o of list) {
    if (o.kind && MAP_PROPS[o.kind] && !o.def) { drawProp(o); continue; }
    if (o !== P) { drawEnemy(o); continue; }
    if (G.pet) drawPet(G.pet, P.x + G.petPos.x, P.y + G.petPos.y, G.petPos.flip, P.animT, P.moving);
    drawHero(P); drawStarOver(P);
  }

  for (const f of G.fx) drawFx(f);
  drawUltFx();
  if (clsHook() && clsHook().draw) clsHook().draw();
  const wv = img('fx_wave.webp');
  for (const w of G.waves) {
    ctx.save(); ctx.translate(w.x, w.y - 16); ctx.rotate(w.ang);
    const s = w.w * 2.6;
    if (w.giant) { ctx.shadowColor = '#ffd23a'; ctx.shadowBlur = 28; }
    if (ready(wv)) ctx.drawImage(wv, -s / 2, -s / 2, s, s);
    else { ctx.fillStyle = '#bfe8ff'; ctx.fillRect(-12, -w.w / 2, 24, w.w); }
    ctx.restore();
  }
  const needleImg = img('fx_needle.webp'), warnImg = img('fx_warn.webp');
  for (const s of G.shots) {
    if (ctx.trialFx && G.trial && !s.kind && !s.shard) {
      ctx.trialFx(s.needle ? 'm8-shot' : s.ring ? 'm8-orb' : 'm3-shot', s.x, s.y, s.needle ? 64 : s.ring ? 65 : 59, (G.t * 2) % 1, Math.atan2(s.vy, s.vx));
      continue;
    }
    if (ctx.heart && G.stage === 5 && (s.ring || s.kind === 'blight')) {
      const tide = s.ownerKind === 'blight_heart';
      ctx.heart(s.ring ? 'm6-shot' : tide ? 'm8-shot' : 'm3-shot', s.x, s.y, s.ring ? 69 : tide ? 85 : 59, (G.t * 2) % 1, Math.atan2(s.vy, s.vx));
      continue;
    }
    if (ctx.bone && G.stage === 4 && (s.needle || s.kind === 'bone')) {
      const queen = s.ownerKind === 'crab_empress';
      ctx.bone(s.needle ? 'm3-shot' : queen ? 'm6-shot' : 'm4-shot', s.x, s.y, s.needle ? 63 : queen ? 58 : 39, (G.t * 2) % 1, Math.atan2(s.vy, s.vx));
      continue;
    }
    if (ctx.lung && G.stage === 2 && (s.kind === 'mist' || s.kind === 'blade')) {
      const id = s.kind === 'mist' ? (s.ownerKind === 'choke_mist' ? 'm6-shot' : 'm3-shot') : (s.ownerKind === 'wheeze_queen' ? 'm8-blade' : 'm7-blade');
      ctx.lung(id, s.x, s.y, s.ownerKind ? 60 : 51, (G.t * 2) % 1, Math.atan2(s.vy, s.vx));
      continue;
    }
    if (s.kind === 'mist' || s.kind === 'blade' || s.kind === 'bone' || s.kind === 'blight') {   // 霧彈、風刃、骨片、蝕病彈
      const ki = img(s.kind === 'mist' ? 'fx_mistbolt.webp' : s.kind === 'bone' ? 'fx_boneshard.webp' : s.kind === 'blight' ? 'fx_blightshot.webp' : 'fx_windblade.webp');
      if (ready(ki)) { const sz = s.kind === 'mist' ? 40 : 52; ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx)); ctx.drawImage(ki, -sz / 2, -sz / 2, sz, sz); ctx.restore(); continue; }
    }
    if (ctx.canal && G.stage === 3 && s.needle) {
      ctx.canal(s.ownerKind === 'guard_captain' ? 'm8-shot' : 'm3-shot', s.x, s.y, s.ownerKind ? 73 : 63, (G.t * 2) % 1, Math.atan2(s.vy, s.vx));
      continue;
    }
    if (ctx.canyon && G.stage === 1 && (s.needle || s.shard)) {
      const id = s.needle ? 'm3-dart' : s.ownerKind === 'crystal_queen' ? 'm7-prism' : 'm4-shard';
      ctx.canyon(id, s.x, s.y, s.needle ? 60 : s.ownerKind ? 54 : 40, (G.t * 2) % 1, Math.atan2(s.vy, s.vx));
      continue;
    }
    const shardImg = img('fx_shard.webp');
    if (ctx.meadow && !G.stage && !G.trial && !s.shard && !s.kind) {
      ctx.meadow(s.needle ? 15 : s.ring ? 16 : 8, s.x, s.y, s.needle ? 68 : s.r * 3.4, (G.t * 2) % 1, Math.atan2(s.vy, s.vx));
      continue;
    }
    if (s.shard && ready(shardImg)) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx)); ctx.drawImage(shardImg, -22, -22, 44, 44); ctx.restore(); continue; }
    if (s.needle && ready(needleImg)) {   // 針刺：照飛行方向轉
      const w = 72, hh = w * needleImg.naturalHeight / needleImg.naturalWidth;
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx)); ctx.drawImage(needleImg, -w * 0.62, -hh / 2, w, hh); ctx.restore();
      continue;
    }
    ctx.fillStyle = '#c77bd9'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f3d6fa'; ctx.beginPath(); ctx.arc(s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.35, 0, Math.PI * 2); ctx.fill();
  }
  for (const b of G.blasts) {
    const k = b.t / 0.35;
    if (ctx.trialFx && G.trial && ['star_lion','star_hunter','bloater'].includes(b.source)) {
      ctx.trialFx(b.source === 'star_lion' ? 'm7-stomp' : b.source === 'star_hunter' ? 'm9-cast' : 'm4-cast', b.x, b.y, b.r * 2.23, k);
      continue;
    }
    if (ctx.heart && G.stage === 5) {
      if (b.source === 'fx_heartburst.webp' || b.source === 'fx_tendrilwhip.webp') continue;
      if (b.source === 'throb_tumor') { ctx.heart('m4-cast', b.x, b.y, b.r * 2.18, k); continue; }
    }
    if (ctx.bone && G.stage === 4) {
      if (b.source === 'fx_bonespear.webp') continue;
      if (b.source === 'calc_bomb') { ctx.bone('m4-cast', b.x, b.y, b.r * 2.13, k); continue; }
    }
    if (ctx.canal && G.stage === 3) {
      if (b.source === 'fx_needlefall.webp') continue;
      if (b.source === 'pustule' || b.source === 'clot_general') {
        ctx.canal(b.source === 'pustule' ? 'm4-cast' : 'm7-stomp', b.x, b.y, b.r * 2.26, k);
        continue;
      }
    }
    if (ctx.lung && G.stage === 2 && b.source === 'burst_sac') {
      ctx.lung('m4-cast', b.x, b.y, b.r * 2.28, k);
      continue;
    }
    if (ctx.canyon && G.stage === 1) {
      if (b.source === 'shard_bomber') { ctx.canyon('m4-cast', b.x, b.y, b.r * 2.1, k); continue; }
      if (b.source === 'burrow_worm') { ctx.canyon('m5-cast', b.x, b.y - 20, b.r * 2.46, 0.22 + k * 0.78); continue; }
      if (b.source === 'fx_crystal_burst.webp' || b.source === 'fx_scalefall.webp') continue;
    }
    if (ctx.meadow && (b.source === 'bloater' || b.source === 'horn_king')) {
      ctx.meadow(b.source === 'bloater' ? 4 : 7, b.x, b.y, b.r * 2, k, 0, 1 - k);
      continue;
    }
    ctx.fillStyle = `rgba(255,190,90,${0.5 * (1 - k)})`; ctx.strokeStyle = `rgba(33,26,23,${1 - k})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (0.6 + 0.4 * k), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const n of ctx.damageLabels ? ctx.damageLabels(G.nums) : G.nums) {
    // 每一下剛跳出來時都放大一下，爆擊更大；前半段維持不透明，後半段才淡出。
    const k = Math.max(0, n.t) / 0.85, pop = n.t < 0.09, size = n.crit ? (pop ? 36 : 28) : n.own || n.heal || n.loot ? 20 : pop ? 27 : 21;
    ctx.font = `900 ${size}px "Microsoft JhengHei",sans-serif`;
    ctx.globalAlpha = Math.min(1, 2 * (1 - k));
    ctx.lineWidth = n.crit ? 8 : 7; ctx.strokeStyle = '#211a17';
    ctx.fillStyle = n.color || (n.heal ? '#7be07b' : n.own ? '#ff6b68' : n.crit ? '#ffdb38' : '#fff');
    const text = n.text || String(n.v) + (n.crit ? '!' : '');
    if (n.crit && ctx.critLabel) { ctx.critLabel(text, n.x, n.y - k * 28, n.t, k); continue; }
    ctx.strokeText(text, n.x, n.y - k * 28); ctx.fillText(text, n.x, n.y - k * 28);
  }
  ctx.globalAlpha = 1;

  if (G.flash > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,248,220,${G.flash})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  if (bannerT > 0) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const u = canvas.height / 720;
    ctx.globalAlpha = Math.min(1, bannerT);
    ctx.font = `900 ${34 * u}px "Microsoft JhengHei",sans-serif`;
    ctx.lineWidth = 8 * u; ctx.strokeStyle = '#211a17'; ctx.fillStyle = '#ffdb38';
    ctx.strokeText(bannerText, canvas.width / 2, canvas.height * 0.28); ctx.fillText(bannerText, canvas.width / 2, canvas.height * 0.28);
    ctx.globalAlpha = 1;
  }
}

// ---------- HUD ----------
// 技能說明卡（2026-12-06 改版）：和城鎮的裝備卡同一套樣式（.tx），顏色跟著流派／類型。
const SKILL_TIP_COLOR = { '普攻': '#8a7458', '主攻': '#d9772b', '輔助': '#3a86c8', '強化': '#5a9a3a', '奧義': '#7a5fd0', '終極技': '#b8500a' };
function skTipRow(label, value, note) {
  return `<div class="tx-row"><i></i><span class="tx-c"><span class="tx-t">${label}</span><b class="tx-v">${value}</b></span><span></span><em>${note || ''}</em></div>`;
}
function skTipCard(o) {
  return `<div class="tx sk" style="--q:${o.color}"><div class="tx-head"><div class="tx-ico"><img src="${ASSET + o.icon}" alt=""></div>
    <div class="tx-name"><b>${o.title}</b><small>${o.sub}</small></div><div class="tx-badge"><b>${o.level}</b><small>LV</small></div></div>`
    + (o.tags && o.tags.length ? `<div class="tx-tags">${o.tags.map(g => `<span class="${g[1] || ''}">${g[0]}</span>`).join('')}</div>` : '')
    + `<div class="sk-desc">${o.desc}</div>`
    + (o.rows && o.rows.length ? `<div class="tx-rows">${o.rows.join('')}</div>` : '')
    + (o.secs || []).filter(s => s && s[1]).map(s => `<div class="tx-sec"><u>${s[0]}</u>${s[1]}</div>`).join('')
    + (o.foot ? `<div class="tx-foot">${o.foot}</div>` : '') + '</div>';
}
function skillTip(id) {
  const d = SKILLS[id], s = G.skills[id];
  const cat = id === 'basic' ? '主動・普攻' : d.role === '奧義' ? '主動・奧義' : catOf(id);
  const color = SCHOOL_COLOR[d.school] || SKILL_TIP_COLOR[id === 'basic' ? '普攻' : d.role] || '#8a7458';
  const rows = [];
  if (BASE_CD[id]) rows.push(skTipRow('目前冷卻', `${cooldown(id).toFixed(2)} 秒`));
  if (castable(id)) rows.push(skTipRow('吟唱時間', `${castTime(id).toFixed(2)} 秒`, s.castT !== undefined ? '吟唱中' : ''));
  let foot = '';
  if (hitCounted(id)) { rows.push(skTipRow('一次最多打到', `${hitShown(id)} 個敵人`, id === 'corpse' ? `爆炸 ${hitCap(id)} 個敵人` : '')); if (hitSingle(id)) foot = '抽到「穿透」可以增加目標數；頭目不算在內'; }
  if (s.dealt > 0) rows.push(skTipRow('本局傷害', Math.round(s.dealt)));
  let ult = '';
  if (ULTS[id]) {
    const u = ULTS[id];
    ult = s.ult
      ? `<div class="sk-ult on"><div class="sk-ult-h"><img src="${ASSET + (u.icon || d.icon)}" alt=""><b>${u.name}</b><span class="sk-ult-tag">Lv ${ultU(id).lv}</span></div><p>${u.desc}</p>`
        + (ultU(id).lv > 1 ? `<small>範圍 +${pct(ultU(id).area)}${ULT_EVERY[id] || ULT_TIME[id] ? `　${ultCdText(id, ultU(id).cd)}` : ''}</small>` : '') + '</div>'
      : `<div class="sk-ult off"><div class="sk-ult-h"><span class="sk-lock">🔒</span><b>${u.name}</b><span class="sk-ult-tag">未取得</span></div><p>${u.desc}</p><small>Lv ${ULT_LEVEL} 之後有很低的機率抽到終極技卡，抽到才會生效</small></div>`;
  }
  const picks = Object.keys(s.picks).map(k => upgradeText(k, s.picks[k], id));
  return skTipCard({
    color, icon: d.icon, title: d.name, sub: `${d.school ? d.school + '・' : ''}${cat}`, level: s.level,
    desc: d.desc, rows,
    secs: [['終極技', ult], ['已選的強化', picks.length ? `<div class="tx-pieces">${picks.map(p => `<span class="on">${p}</span>`).join('')}</div>` : '']],
    foot,
  });
}
function passiveTip(id) {
  const p = PASSIVES[id];
  return skTipCard({ color: SKILL_TIP_COLOR['強化'], icon: p.icon, title: p.name, sub: p.tag || '通用被動', level: G.passives[id].level, desc: p.unit(passive(id)) });
}
function buildSlots() {
  slotsDirty = false;
  const face = img('portrait_swordmaster.webp'); img('portrait_swordsaint.webp');
 img('icon_heavy_bash.webp'); img('fx_skyblade.webp'); img('fx_domain.webp'); img('fx_tempest.webp');
  $('portrait').firstElementChild.src = ASSET + heroFaceFile(G.P.job);
  $('route-pin').firstElementChild.src = ASSET + heroFaceFile(G.P.job);   // 路線帶上的圖釘也是自己的頭像
  const box = $('slots'); box.innerHTML = '';
  const add = (cls, icon, level, tip, id) => {
    const el = document.createElement('div');
    el.className = 'slot ' + cls;
    if (icon) el.innerHTML = `<img src="${ASSET + icon}" alt=""><div class="cd"></div><em>${level}</em>`;
    if (id) el.dataset.skill = id;
    el.onmouseenter = ev => showTip(typeof tip === 'function' ? tip() : tip, ev);
    el.onmouseleave = hideTip;
    box.appendChild(el);
  };
  add('', SKILLS.basic.icon, G.skills.basic.level, () => skillTip('basic'), 'basic');
  const sep = document.createElement('div'); sep.className = 'sep'; box.appendChild(sep);
  // 共用技能欄：主動、輔助、被動照這個順序排進同一排 4 格。
  const all = activeOrder().filter(id => G.skills[id]).concat(supportOrder().filter(id => G.skills[id]), enhOrder().filter(id => G.skills[id]), Object.keys(G.passives));
  for (let i = 0; i < Math.max(SHARED_SLOTS, all.length); i++) {
    const id = all[i];
    if (id && SKILLS[id] && G.skills[id]) add('', SKILLS[id].icon, G.skills[id].level, () => skillTip(id), id);
    else if (id) add('', PASSIVES[id].icon, G.passives[id].level, () => passiveTip(id));
    else add('empty', null, 0, '<h4>技能欄</h4>主動技能、輔助技、被動卡都放在這 4 格，拿滿就不會再出現新的');
  }
  // 道具欄：右上角的小圓點顏色表示品階。
  const ibox = $('items'); ibox.innerHTML = '';
  const iOwned = Object.keys(G.items);
  for (let i = 0; i < ITEM_SLOTS; i++) {
    const id = iOwned[i], el = document.createElement('div');
    el.className = 'slot small' + (id ? '' : ' empty');
    let tip = '<h4>道具欄</h4>打開寶箱選到的道具會放進來，只在這一局有效';
    if (id) {
      const d = ITEMS[id], tier = G.items[id].tier;
      el.innerHTML = `${itemIcon(id) ? `<img src="${ASSET + itemIcon(id)}" alt="">` : `<div class="glyph" style="background:${d.color}">${d.glyph}</div>`}<i class="dot" style="background:${itemTier(tier).color}"></i>`;
      tip = `<h4>${d.name}</h4><small>道具・${itemTier(tier).name}</small><br>${d.text(itemValue(id))}`;
    }
    el.onmouseenter = ev => showTip(tip, ev);
    el.onmouseleave = hideTip;
    ibox.appendChild(el);
  }
  // 第 5 格：星座（stars.js）。沒綁定就是一把鎖；綁了顯示星圖，右下角的小點是這一局升到第幾階。
  const lk = document.createElement('div'), sid = G.sign ? G.sign.id : G.trial;
  lk.className = 'slot small star' + (G.sign ? (G.P.shell ? ' lit' : '') : G.trial ? ' trial' : ' empty locked');
  lk.innerHTML = sid ? `<img src="${starImg(sid, 38, !G.sign)}" alt="">${G.sign ? `<i class="dot" style="background:${itemTier(G.sign.tier).color}"></i>` : ''}` : '<span>\u{1F512}</span>';
  lk.onmouseenter = ev => showTip(starSlotTip(), ev); lk.onmouseleave = hideTip; ibox.appendChild(lk);
}
function showTip(html, ev, below) {
  if (tipTouchBlocked()) return;
  const t = $('tip'); t.innerHTML = html; t.classList.remove('hidden');
  const r = ev.currentTarget.getBoundingClientRect();
  t.style.left = clamp(r.left - 60, 8, innerWidth - 300) + 'px';
  // 指定放下面但下面放不下（右下角的工具袋）就改放上面；放上面但上面放不下就改放下面。
  const h = t.offsetHeight, down = below ? r.bottom + 12 + h <= innerHeight - 4 : r.top - h - 12 < 4;
  t.style.top = (down ? r.bottom + 12 : r.top - h - 12) + 'px';
}
function hideTip() { $('tip').classList.add('hidden'); $('tip').style.maxWidth = ''; $('tip').style.zoom = ''; }
// ---- 觸控看說明（2026-12-04）----
// 手機沒有「滑鼠移上去」：長按有說明的東西（裝備、卡片、圖示、按鈕）約 0.4 秒會跳出說明，放開後留著，再點別的地方就收起來。
// 長按放開的那一下不算點擊（不會順便穿上裝備或選到卡）。點一下時瀏覽器補發的「滑鼠移入」不顯示說明，免得說明卡留在畫面上。
const TIPHOLD = { timer: 0, x: 0, y: 0, live: false, shown: false, eat: 0, last: -9999 };
function tipTouchBlocked() { return !TIPHOLD.live && performance.now() - TIPHOLD.last < 800; }
function tipHoldTarget(n) {
  for (; n && n !== document.body; n = n.parentElement) {
    if (n.dataset && n.dataset.tip && n.closest('#panel')) return { el: n, jr: true };
    if (typeof n.onmouseenter === 'function' && !n.classList.contains('card')) return { el: n, jr: false };
  }
  return null;
}
addEventListener('touchstart', ev => {
  document.body.classList.add('touch');
  TIPHOLD.last = performance.now(); clearTimeout(TIPHOLD.timer);
  if (TIPHOLD.shown) { hideTip(); TIPHOLD.shown = false; }
  if (ev.touches.length !== 1) return;
  const hit = tipHoldTarget(ev.target); if (!hit) return;
  TIPHOLD.x = ev.touches[0].clientX; TIPHOLD.y = ev.touches[0].clientY;
  TIPHOLD.timer = setTimeout(() => {
    TIPHOLD.live = true;
    try { if (hit.jr) showJrTip(hit.el); else hit.el.onmouseenter({ currentTarget: hit.el, target: hit.el, clientX: TIPHOLD.x, clientY: TIPHOLD.y }); } catch (e) { /* 說明顯示失敗不影響操作 */ }
    TIPHOLD.live = false;
    TIPHOLD.shown = !$('tip').classList.contains('hidden');
    if (TIPHOLD.shown) {
      // 手機畫面小：說明卡比畫面還大就整張縮小，再收進畫面裡（縮小後 left／top 的數字也跟著被縮，所以要除回去）。
      const t = $('tip'), b = t.getBoundingClientRect(), z = Math.min(1, (innerHeight - 12) / b.height, (innerWidth - 12) / b.width);
      t.style.zoom = z;
      t.style.left = clamp(b.left, 6, Math.max(6, innerWidth - b.width * z - 6)) / z + 'px'; t.style.top = clamp(b.top, 6, Math.max(6, innerHeight - b.height * z - 6)) / z + 'px';
      if (navigator.vibrate) navigator.vibrate(12);
    }
  }, 400);
}, { capture: true, passive: true });
addEventListener('touchmove', ev => { const t = ev.touches[0]; if (t && Math.hypot(t.clientX - TIPHOLD.x, t.clientY - TIPHOLD.y) > 12) clearTimeout(TIPHOLD.timer); }, { capture: true, passive: true });
for (const type of ['touchend', 'touchcancel']) addEventListener(type, () => { clearTimeout(TIPHOLD.timer); TIPHOLD.last = performance.now(); if (TIPHOLD.shown) TIPHOLD.eat = TIPHOLD.last; }, { capture: true, passive: true });
addEventListener('click', ev => { if (performance.now() - TIPHOLD.eat < 600) { TIPHOLD.eat = 0; ev.stopPropagation(); ev.preventDefault(); } }, true);
addEventListener('contextmenu', ev => { if (document.body.classList.contains('touch')) ev.preventDefault(); });

let miniTick = 0;
// 路線帶：把這一場的行程畫成一條路。小頭目、首領照出場時間標在路上，圖釘（自己的頭像）隨時間往右走；
// 旁邊的印章寫下一件事還有多久（小頭目、首領、首領戰限時），快到了變紅。
function updateRoute() {
  const sd = stageData(), total = sd.bossTime || 600, box = $('route-marks');
  const sched = (sd.schedule || []).filter(x => ENEMIES[x.kind]), key = sd.name + '|' + sched.length + '|' + total;
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    const hasBoss = sched.some(x => ENEMIES[x.kind].rank === 'boss');
    box.innerHTML = sched.map(x => { const b = ENEMIES[x.kind].rank === 'boss'; return `<i class="${b ? 'boss' : ''}" data-t="${x.time}" style="left:${clamp(x.time / total, 0, 1) * 100}%">${b ? '首' : '王'}</i>`; }).join('')
      + (hasBoss ? '' : `<i class="boss" data-t="${total}" style="left:100%">終</i>`);
  }
  for (const el of box.children) el.classList.toggle('past', G.t >= +el.dataset.t);
  const at = clamp(G.t / total, 0, 1) * 100 + '%';
  $('route-pin').style.left = at; $('route-done').style.width = at; $('timer').style.left = at;
  const nextMini = sched.filter(x => ENEMIES[x.kind].rank === 'miniboss').map(x => x.time).find(t => G.t < t), nx = $('route-next');
  let text, hot = false;
  if (G.trial) text = trialHud();
  else if (nextMini) { text = `小頭目還有 ${fmtTime(nextMini - G.t)}`; hot = nextMini - G.t <= 30; }
  else if (!G.bossOut) { text = `首領還有 ${fmtTime(total - G.t)}`; hot = total - G.t <= 30; }
  else { text = G.bossT < BOSS_LIMIT ? '限時 ' + fmtTime(BOSS_LIMIT - G.bossT + 0.99) : '蝕病爆發'; hot = G.bossT >= BOSS_LIMIT - 30; }
  nx.textContent = text || ''; nx.classList.toggle('hidden', !text); nx.classList.toggle('hot', hot);
}
function updateHud() {
  const P = G.P, st = G.st;
  if (slotsDirty) buildSlots();
  $('jobtag').textContent = jobName();
  $('lvbadge').textContent = 'Lv ' + P.level;
  const hp = $('hpbar');
  hp.children[0].style.width = clamp(P.hp / st.maxHp, 0, 1) * 100 + '%';
  const shield = P.shield + P.extraShield;
  hp.children[1].style.width = clamp(shield / st.maxHp, 0, 1) * 100 + '%';
  hp.children[1].style.display = shield > 0 ? '' : 'none';
  hp.children[2].textContent = `${Math.ceil(P.hp)} / ${Math.round(st.maxHp)}` + (shield > 0 ? `（護盾 ${Math.ceil(shield)}）` : '');
  const need = expToNext(P.level), ex = $('expbar');
  ex.children[0].style.width = clamp(P.exp / need, 0, 1) * 100 + '%';
  ex.children[1].textContent = `經驗 ${Math.floor(P.exp / need * 100)}%（${P.exp} / ${need}）`;
  $('timer').textContent = fmtTime(G.t);
  updateRoute();
  $('rb-kill').textContent = G.kills;
  $('rb-gold').textContent = Math.floor(G.gold);
  const nextCost = chestCost({ free: false });
  $('rb-chest').textContent = `下個寶箱 ${nextCost}`;
  $('rb-chest').classList.toggle('poor', G.gold < nextCost);
  $('rb-bag').textContent = `${SAVE.bag.length + G.got.equips.length} / ${BAG_CAP}`;
  $('rb-pick').textContent = PICK_LABEL[OPTS.minQ];
  $('rb-compact').classList.toggle('on', OPTS.compact);
  $('rb-speed').textContent = OPTS.speed + 'x';
  $('rb-speed').classList.toggle('on', OPTS.speed > 1);
  const nextMini = stageData().schedule.filter(x => ENEMIES[x.kind].rank === 'miniboss').map(x => x.time).find(t => G.t < t);
  $('s-mini').textContent = nextMini ? fmtTime(nextMini - G.t) : '已出現';
  $('s-boss').textContent = G.trial ? trialHud() : !G.bossOut ? fmtTime(stageData().bossTime - G.t) : G.bossT < BOSS_LIMIT ? '限時 ' + fmtTime(BOSS_LIMIT - G.bossT + 0.99) : '蝕病爆發';
  $('s-boss').style.color = G.bossOut && G.bossT >= BOSS_LIMIT - 30 ? '#ff8a80' : '';
  const bb = $('bossbar');
  if (G.boss && !G.boss.dead) {
    bb.classList.remove('hidden');
    bb.children[0].textContent = G.boss.def.name;
    bb.children[1].children[0].style.width = clamp(G.boss.hp / G.boss.maxHp, 0, 1) * 100 + '%';
  } else bb.classList.add('hidden');
  const buffs = [];
  if (P.charged) buffs.push('蓄力完成');
  if (G.buffs.rage > 0) buffs.push(`狂暴 ${Math.ceil(G.buffs.rage)}`);
  if (G.buffs.gale > 0) buffs.push(`疾風 ${Math.ceil(G.buffs.gale)}`);
  if (G.buffs.wind > 0) buffs.push(`乘風 ${Math.ceil(G.buffs.wind)}`);
  if (P.focus && (tl('wave', 'affinity') || tl('wall', 'specB') || tl('snipe', 'affinity') || tl('frost', 'affinity') || tl('kill', 'affinity') || tl('rapid', 'affinity') || tl('stasis', 'affinity') || tl('earth', 'affinity') || tl('undead', 'affinity') || tl('radiant', 'affinity') || tl('fist', 'affinity') || tl('thorns', 'affinity') || tl('hex', 'affinity') || tl('hook', 'affinity') || tl('turret', 'affinity') || tl('mblade', 'affinity'))) buffs.push('站穩了');
  $('buffs').textContent = buffs.join('　');

  for (const el of $('slots').children) {
    const id = el.dataset.skill;
    if (!id || !G.skills[id]) continue;
    el.classList.toggle('ult', !!G.skills[id].ult);
    if (!BASE_CD[id]) continue;
    const s = G.skills[id], total = cooldown(id), cd = el.querySelector('.cd');
    if (id === 'charge' && P.charged) { cd.style.background = 'none'; cd.textContent = '★'; continue; }
    if (s.castT !== undefined) {   // 吟唱中：藍色的進度
      const deg = clamp(s.castT / s.castDur, 0, 1) * 360;
      cd.style.background = `conic-gradient(rgba(127,200,255,.55) ${deg}deg, rgba(20,16,14,.45) ${deg}deg)`; cd.textContent = ''; continue;
    }
    const left = Math.max(0, s.cd);
    if (left <= 0) { cd.style.background = 'none'; cd.textContent = ''; continue; }
    const deg = (1 - left / total) * 360;
    cd.style.background = `conic-gradient(transparent ${deg}deg, rgba(20,16,14,.68) ${deg}deg)`;
    cd.textContent = total < 1.5 ? '' : left >= 1 ? Math.ceil(left) : left.toFixed(1);
  }

  if (++miniTick % 6 === 0) {
    // 小地圖：全圖，或只看附近（以自己為中心）。
    const m = $('mini'), c = m.getContext('2d'), R = OPTS.miniLocal ? 1300 : MAP, ox = OPTS.miniLocal ? P.x : 0, oy = OPTS.miniLocal ? P.y : 0, k = m.width / (R * 2);
    const X = x => (x - ox + R) * k, Y = y => (y - oy + R) * k, u = m.width / 170;   // u：畫布比顯示尺寸大幾倍，點的大小要跟著放大
    c.fillStyle = '#10140d'; c.fillRect(0, 0, m.width, m.height);
    // 底圖是大地圖的微縮版（地面、貼花、擺設都在實際的位置），上面再蓋一層薄薄的暗色，讓敵人和寶箱的點看得清楚。
    c.imageSmoothingQuality = 'high'; c.drawImage(getMapThumb(), X(-MAP), Y(-MAP), MAP * 2 * k, MAP * 2 * k);
    c.fillStyle = 'rgba(8,10,8,.22)'; c.fillRect(X(-MAP), Y(-MAP), MAP * 2 * k, MAP * 2 * k);
    c.strokeStyle = '#211a17'; c.lineWidth = 1.5; c.strokeRect(X(-MAP), Y(-MAP), MAP * 2 * k, MAP * 2 * k);
    c.fillStyle = '#ff5a4a';
    for (const e of G.enemies) if (!e.dead && !e.rank && !e.under) c.fillRect(X(e.x) - u, Y(e.y) - u, (e.elite ? 3.5 : 1.8) * u, (e.elite ? 3.5 : 1.8) * u);
    c.fillStyle = '#ffd23a'; for (const ch of G.chests) c.fillRect(X(ch.x) - 2 * u, Y(ch.y) - 2 * u, 4 * u, 4 * u);
    c.fillStyle = '#9fd8ff'; for (const l of G.loot) c.fillRect(X(l.x) - 1.5 * u, Y(l.y) - 1.5 * u, 3 * u, 3 * u);
    for (const e of G.enemies) if (!e.dead && e.rank) { c.fillStyle = '#ff3b30'; c.strokeStyle = '#fff'; c.lineWidth = u; c.beginPath(); c.arc(X(e.x), Y(e.y), 4.5 * u, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = '#fff'; c.strokeStyle = '#211a17'; c.lineWidth = 1.5 * u; c.beginPath(); c.arc(X(P.x), Y(P.y), 3.5 * u, 0, 7); c.fill(); c.stroke();
    $('s-pos').textContent = `${Math.round(P.x / 10)}, ${Math.round(P.y / 10)}`;
    $('s-range').textContent = OPTS.miniLocal ? '附近' : '全圖';
  }
  if (miniTick % 15 === 0) updateDmgPanel();
}
// 戰況筆記：近 5 秒輸出、平均輸出、總傷害、各技能佔比。
const fmtBig = n => n >= 1e4 ? (n / 1e4).toFixed(1) + ' 萬' : String(Math.round(n));
function updateDmgPanel() {
  const box = $('dmg');
  box.classList.toggle('hidden', !OPTS.dmg);
  $('s-dmg').classList.toggle('on', OPTS.dmg);
  if (!OPTS.dmg) return;
  const cur = Math.floor(G.t * 2);
  let recent = 0;
  for (let k = Math.max(cur - 9, G.dmgBi - 9); k <= G.dmgBi; k++) recent += G.dmgB[((k % 10) + 10) % 10];
  $('d-now').textContent = fmtBig(recent / 5);
  $('d-avg').textContent = fmtBig(G.dmgTotal / Math.max(1, G.t - G.t0));
  $('d-total').textContent = fmtBig(G.dmgTotal);
  const ids = Object.keys(G.skills).filter(id => G.skills[id].dealt > 0).sort((a, b) => G.skills[b].dealt - G.skills[a].dealt).slice(0, 7);
  const top = ids.length ? G.skills[ids[0]].dealt : 1, total = G.dmgTotal || 1;
  $('d-skills').innerHTML = ids.map(id => {
    const d = SKILLS[id], v = G.skills[id].dealt, color = SCHOOL_COLOR[d.school] || (id === 'talent' ? '#c98a1e' : '#8a7a66');
    return `<div class="dskill"><i style="width:${v / top * 100}%;background:${color}"></i><span>${d.name}${G.skills[id].ult ? '★' : ''}</span><b>${(v / total * 100).toFixed(v / total < 0.1 ? 1 : 0)}%</b></div>`;
  }).join('') || '<small>還沒有造成傷害</small>';
}
$('s-range').onclick = () => { OPTS.miniLocal = !OPTS.miniLocal; saveOpts(); SFX.play('click'); };
$('s-dmg').onclick = $('dmg-x').onclick = () => { OPTS.dmg = !OPTS.dmg; saveOpts(); SFX.play('click'); if (G) updateDmgPanel(); };

// 資訊列上可以點的幾顆，以及滑鼠移上去的說明。
function runTip(el, html) { el.onmouseenter = ev => showTip(typeof html === 'function' ? html() : html, ev, true); el.onmouseleave = hideTip; }
$('rb-pause').onclick = () => { if (mode === 'play') { SFX.play('click'); pauseGame(); } };
$('rb-speed').onclick = () => { OPTS.speed = OPTS.speed === 1 ? 1.5 : OPTS.speed === 1.5 ? 2 : 1; saveOpts(); SFX.play('click'); };
$('rb-pickbtn').onclick = () => { OPTS.minQ = (OPTS.minQ + 1) % 4; saveOpts(); SFX.play('click'); hideTip(); };
$('rb-compactbtn').onclick = () => { OPTS.compact = !OPTS.compact; saveOpts(); SFX.play('click'); };
runTip($('rb-speed'), '<h4>遊戲速度</h4>點一下切換 1x、1.5x、2x。<br><small>只是讓時間過得比較快，數值與掉落都不變。</small>');
runTip($('rb-killbox'), '<h4>擊殺數</h4>結算時每 5 隻換 1 點經驗。');
runTip($('rb-goldbox'), () => `<h4>金幣</h4>這一局撿到的金幣，可以拿來開寶箱；沒花掉的結算時帶回城鎮。<br>走到寶箱旁，金幣夠就會自動打開。下一個一般寶箱要 <b>${chestCost({ free: false })}</b> 金幣，每開一次價格加倍。<br><small>精英怪與小頭目掉的金色寶箱免費。</small>`);
runTip($('rb-pickbtn'), () => `<h4>裝備撿取門檻</h4>目前：<b>${PICK_LABEL[OPTS.minQ]}</b>。點一下切換。<br>低於門檻的永久裝備撿到時直接換成分解金幣，不佔背包。<br><small>這一局已經自動分解 ${G.got.salvaged || 0} 件。</small>`);
runTip($('rb-compactbtn'), '<h4>精簡掉落</h4>打開後，掉在附近的經驗寶石會合併成一顆、金幣也一樣，地上比較乾淨。<br><small>經驗和金幣的總量不變。</small>');
runTip($('rb-bagbox'), () => {
  const got = G.got, list = got.equips.map(it => `<span style="color:${TIERS[it.q].color}">${equipName(it)}</span>`);
  return `<h4>背包裡的裝備</h4>城鎮裡的 ${SAVE.bag.length} 件，加上這一局撿到的 ${got.equips.length} 件；上限 ${BAG_CAP}。`
    + (list.length ? `<div class="tipdrop"><u>這一局撿到</u>${list.slice(-8).join('<br>')}${list.length > 8 ? `<br>……共 ${list.length} 件` : ''}</div>` : '')
    + `<div class="tipdrop"><u>其他</u>卡片 ${got.cards.length} 張・寵物蛋 ${got.eggs.length} 顆・精煉石 ${got.stones} 顆</div>`;
});

// ---------- 畫面流程 ----------
function showPanel(html, wide) {
  $('panel').innerHTML = html; $('panel').classList.toggle('wide', !!wide);
  for (const i of $('panel').querySelectorAll('img')) i.decoding = 'async';   // 圖片在背景解碼，不卡住畫面
  $('modal').classList.remove('hidden');
  fitPanel(wide); holdForPanel();
  if (mode !== 'modal') panelReturn = mode;
  mode = 'modal';
}
// 面板縮到放得進畫面。用 transform 縮，不用 zoom：iPhone 的 Safari 對多層 zoom 的寬度算法跟 Chrome 不一樣，面板右半邊會被切掉。
// 外層 #modal 也不再用 index.html 的 zoom，整個縮放只在這裡算一次。大視窗量實際大小來縮；一般面板照寬度縮（它自己有 max-height 可以捲動）。
try { localStorage.removeItem('rpgs_fit'); } catch (e) { /* 清掉測試時記下的縮放方式 */ }
function fitPanel(wide) {
  const p = $('panel'), small = matchMedia('(max-height:560px),(max-width:700px)').matches ? 0.66 : 1;
  p.style.transform = ''; p.style.zoom = '';
  const w = p.offsetWidth, h = p.offsetHeight;
  const z = wide ? Math.min(1, (innerWidth - 24) / w, (innerHeight - 24) / h) : Math.min(small, (innerWidth - 16) / w);
  if (z >= 1) return;
  p.style.transform = `scale(${z})`;
}
// 面板剛打開時裡面的圖（頭像、職業圖示、裝備圖示）常常還沒下載過；背景預載先停下來讓它們先到，到齊（或 4 秒）再繼續。
// 手機網路慢的時候，不這樣做面板會空著一陣子才慢慢補上圖。
function holdForPanel() {
  const pend = [...$('panel').querySelectorAll('img')].filter(i => !i.complete);
  if (!pend.length) return;
  const h = LOAD.hold = { n: pend.length }, release = () => { if (LOAD.hold === h) { LOAD.hold = null; loadPump(); } };
  pend.forEach(i => { const done = () => { if (--h.n <= 0) release(); }; i.addEventListener('load', done, { once: true }); i.addEventListener('error', done, { once: true }); });
  setTimeout(release, 4000);
}
function closePanel() { $('modal').classList.add('hidden'); hideTip(); mode = panelReturn; }
function panelAct(act, btn) {
  if (act === 'resume') closePanel();
  else if (act === 'giveup') { $('modal').classList.add('hidden'); mode = 'play'; G.quit = true; endGame(); }
  else if (act === 'retry') {
    if (G && G.trial && G.won) return panelAct('town');   // 試煉通過了：沒有「再打一次」
    if (G && G.trial) pendingTrial = G.trial;
    const st = G ? G.stage : 0; $('modal').classList.add('hidden'); startGame(null, st);
  }
  else if (act === 'town') { $('modal').classList.add('hidden'); enterTown(); }
  else if (act === 'title') { $('modal').classList.add('hidden'); toTitle(); }
  else townAct(act, btn);
}
$('panel').addEventListener('click', ev => { const b = ev.target.closest('[data-act]'); if (b && !b.disabled) { SFX.play('click'); panelAct(b.dataset.act, b); } });
// 點對話框外面的暗色區域 = 按 Esc：有「關閉／取消／離開」那顆按鈕的對話框才會關，結算畫面不會被誤關。
$('modal').addEventListener('click', ev => {
  if (ev.target !== $('modal') || mode !== 'modal') return;
  const b = $('panel').querySelector('[data-esc]');
  if (b && !b.disabled) panelAct(b.dataset.act, b);
});
function pauseGame() {
  if (mode !== 'play') return;
  saveRun();
  if (typeof openMenu === 'function') { openMenu('main'); return; }   // 暫停用同一個選單視窗（設定、操作、說明都在裡面）
  showPanel(`<h1>暫停</h1><p>${statsText()}</p><div class="row"><button class="btn sel" data-act="resume" data-esc>繼續（Esc）</button><button class="btn alt" data-act="giveup">撤退回城鎮（照常結算，戰利品保留）</button></div>`);
}
function statsText() {
  const st = G.st;
  return `物理傷害 +${pct(st.phys)}　魔法傷害 +${pct(st.magic)}　爆擊率 ${pct(st.crit)}　爆擊傷害 ${pct(st.critDmg)}<br>攻擊速度 +${pct(st.atkSpeed)}　防禦 ${st.def}　魔法防禦 ${st.mdef}　迴避率 ${pct(st.dodge)}<br>吸血 ${pct(st.lifesteal)}　掉落率 +${pct(st.drop)}　移動速度 ${Math.round(st.speed)}　金幣 ${Math.floor(G.gold)}`;
}
function endGame() {
  if (mode === 'over') return;
  mode = 'over';
  if (G.trial) return trialResult();   // 星座試煉：不結算
  clearRun();   // 這一局結算了，不能再接續
  $('choose').classList.add('hidden');
  const rows = Object.keys(G.skills).filter(id => G.skills[id].dealt > 0).sort((a, b) => G.skills[b].dealt - G.skills[a].dealt);
  const total = rows.reduce((s, id) => s + G.skills[id].dealt, 0) || 1;
  // 每一局只結算一次：經驗、等級、金幣寫進存檔。
  const r = settleRun(G);
  const up = n => n > 0 ? `　<b style="color:#b8500a">升 ${n} 級！</b>` : '';
  $('panel').classList.remove('wide');
  $('panel').innerHTML = `<h1>${G.won ? '過關！病灶已清除' : G.quit ? '撤退' : '倒下了…'}</h1>
    <table>
      <tr><td>存活時間</td><td>${fmtTime(G.t)}${r.newBest ? '（新紀錄）' : ''}</td></tr>
      <tr><td>戰鬥等級</td><td>Lv ${G.P.level}</td></tr>
      <tr><td>擊殺數</td><td>${G.kills}</td></tr>
      ${G.rw.tier > 0 ? `<tr><td>蝕病濃度</td><td>${diffName(G.rw.score)}（${diffRewardText(G.diff).replace(/　/g, '、')}）</td></tr>` : ''}
      ${rows.map(id => `<tr><td>${SKILLS[id].name}</td><td>${Math.round(G.skills[id].dealt)}（${pct(G.skills[id].dealt / total)}）</td></tr>`).join('')}
      <tr><td colspan="2"><hr></td></tr>
      <tr><td>獲得經驗</td><td>${r.exp}</td></tr>
      <tr><td>基礎等級</td><td>Lv ${SAVE.baseLv}${up(r.baseUp)}</td></tr>
      <tr><td>職業等級</td><td>Lv ${SAVE.jobLv}${up(r.jobUp)}</td></tr>
      <tr><td>金幣</td><td>帶回 ${r.carried} ＋ 獎勵 ${r.reward}</td></tr>
    </table>
    ${r.loot.length ? `<p><b>戰利品</b><br>${r.loot.join('、')}</p>` : ''}
    ${r.petUp ? `<p>${r.petUp}</p>` : ''}
    ${r.baseUp || r.jobUp ? `<p>新得到 ${r.baseUp * 2} 點屬性點、${r.jobUp} 點天賦點，回城鎮分配。</p>` : ''}
    <div class="row"><button class="btn sel" data-act="town">回城鎮（空白鍵）</button><button class="btn alt" data-act="retry">再打一次（R）</button></div>`;
  $('modal').classList.remove('hidden');
  fitPanel(false);
}
// ---------- 接續打到一半的那一局 ----------
// 這一局裡會變的狀態，全部是單純的數字、字串、陣列，可以直接存成文字。
// 特效、子彈、飄字這類幾秒就消失的東西不存；敵人只記種類、位置和生命，回來時重新生出來。
const RUN_FIELDS = ['lootT', 'afxReborn', 'spReborn', 'reborn', 'fzGold', 't', 't0', 'kills', 'tal', 'perm', 'rerolls', 'branchGot', 'banishes', 'dmgTotal', 'dmgB', 'dmgBi', 'bossT', 'lastHeal', 'lastMagnet',
  'gear', 'loot', 'got', 'pet', 'gold', 'items', 'chestOpens', 'chestTwice', 'buffs', 'windKills', 'whirlHits', 'skills', 'passives', 'pending',
  'spawnT', 'eliteNext', 'scheduleIdx', 'bossOut', 'diff', 'sign', 'starT', 'starN', 'starGems', 'starUsed', 'gems', 'drops', 'golds', 'chests', 'frostT', 'lsT', 'lsLeft', 'hazardT'];
const RUN_HERO = ['x', 'y', 'facing', 'dirX', 'dirY', 'level', 'exp', 'hp', 'shield', 'extraShield', 'shell', 'job', 'charged', 'willT', 'lastCounter'];
function snapshotRun() {
  const P = G.P, r1 = v => Math.round(v * 10) / 10;
  const s = { v: 1, at: Date.now(), stage: G.stage || 0, P: {}, attrs: P.attrs, dead: P.dead, won: G.won };
  for (const k of RUN_HERO) s.P[k] = P[k];
  for (const k of RUN_FIELDS) s[k] = G[k];
  s.banished = [...G.banished];
  if (G.afxT) s.fzRe = [G.afxT.re2 ? 1 : 0, G.afxT.re3 ? 1 : 0];   // 輪迴、贖命用過沒
  s.enemies = G.enemies.filter(e => !e.dead).map(e => ({ k: e.kind, x: Math.round(e.x), y: Math.round(e.y), hp: Math.max(0.1, r1(e.hp)), m: r1(e.maxHp), e: e.elite ? 1 : 0, x2: e.exp }));
  // 寶箱已經付錢打開、正在三選一的時候離開：回來要再讓玩家選一次。
  s.startPick = cardCtx === 'start' && mode === 'cards';
  s.chestPick = cardCtx === 'chest' && (mode === 'cards' || (mode === 'modal' && panelReturn === 'cards'));
  return s;
}
function saveRun() {
  if (!G || scene !== 'run' || mode === 'over' || G.trial) return;   // 試煉不能接續，也不蓋掉打到一半的那一局
  G.saveT = G.t;
  try { localStorage.setItem(runKey(), JSON.stringify(snapshotRun())); } catch (e) { /* 存不了就算了，這一局照常打 */ }
}
function restoreRun(s) {
  nextStage = STAGE_DATA[s.stage] ? s.stage : 0;
  newGame();
  for (const k of RUN_FIELDS) if (s[k] !== undefined) G[k] = s[k];
  if (s.chestOpens && !s.chestTwice) G.chestOpens = Math.round(Math.log2(1 + s.chestOpens / 2));   // 舊戰局是每次貴 5，換成價格最接近的次數
  G.banished = new Set(s.banished || []);
  if (s.fzRe && typeof fzT === 'function') { const T = fzT(); T.re2 = !!s.fzRe[0]; T.re3 = !!s.fzRe[1]; }
  for (const id in G.skills) G.skills[id].b = Object.assign(mkSkill().b, G.skills[id].b);   // 存檔比較舊時補上後來才加的欄位
  G.diff = diffClean(G.diff); G.rw = diffReward(G.diff);
  const lastMag = G.drops.filter(p => p.kind === 'magnet').pop(); G.drops = G.drops.filter(p => p.kind !== 'magnet' || p === lastMag);   // 舊存檔可能堆了一地磁鐵
  const P = G.P;
  P.attrs = s.attrs;
  for (const e of s.enemies) {
    if (!ENEMIES[e.k]) continue;
    const n = spawnEnemy(e.k, e.x, e.y, !!e.e);
    n.hp = Math.max(0.1, e.hp); n.maxHp = e.m; n.exp = e.x2;
    if (n.rank) G.boss = n;
  }
  Object.assign(P, s.P);   // 等級會影響數值，要先放回去再算
  G.st = computeStats();
  P.hp = Math.min(P.hp, G.st.maxHp);
  P.invuln = 2;   // 回來時身邊可能圍滿敵人，給 2 秒緩衝
  if (s.dead) { P.dead = true; P.hp = 0; P.deadT = 9; G.endT = 9; G.endSaved = true; }
  if (s.won) { G.won = true; G.endT = 9; G.endSaved = true; }
  G.saveT = G.t;
  slotsDirty = true;
}
// run 有值：接續那一局；沒有：照存檔重新開一局。
function startGame(run, stage) {
  if (run) restoreRun(run); else { if (!pendingTrial) clearRun(); nextStage = STAGE_DATA[stage] ? stage : 0; newGame(); }
  scene = 'run';
  document.body.classList.remove('in-town');
  $('title').classList.add('hidden'); $('townhud').classList.add('hidden'); $('hud').classList.remove('hidden');
  $('rb-diffbox').classList.toggle('hidden', G.rw.tier <= 0);
  $('rb-diff').textContent = diffName(G.rw.score);
  $('s-map').textContent = stageData().name;   // 小地圖上的關卡名稱
  $('rb-diffbox').title = Object.keys(DIFF).map(k => `${DIFF[k].label} ${diffVal(k, G.diff[k])}`).join('　') + '\n' + diffRewardText(G.diff);
  mode = 'play'; bannerT = 0;
  if (run && !run.dead && !run.won) banner('接續上一局');
  if (G.trial) trialStart();
  $('s-bosslab').textContent = G.trial ? '試煉' : '首領'; $('s-minirow').style.display = G.trial ? 'none' : '';
  if (G.trial) banner(`${STARS[G.trial].name}的試煉：${STARS[G.trial].trial.text}`);
  if (run && run.chestPick && !run.dead && !run.won) openCards(rollItems(), 'chest', '打開寶箱！', '選一件道具（只在這一局有效）');
  else nextPrompt();
  if (!run) saveRun();
  gateOpen(stageFiles(), `前往${stageData().name}`);
}
function toTitle() {
  scene = 'title'; mode = 'title'; G = null;
  $('hud').classList.add('hidden'); $('townhud').classList.add('hidden'); $('title').classList.remove('hidden');
  refreshTitle();
}

// ---------- 輸入 ----------
addEventListener('keydown', ev => {
  // 正在輸入框裡打字（取角色名字）：按鍵留給輸入框，不當成遊戲的快捷鍵；Esc 只是離開輸入框。
  if (ev.target && ev.target.tagName === 'INPUT') { if (ev.code === 'Escape') ev.target.blur(); return; }
  keys[ev.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(ev.code)) ev.preventDefault();
  if (ev.repeat) return;
  if (mode === 'title') titleKey(ev);
  else if (mode === 'town') townKey(ev);
  else if (mode === 'cards') {
    if (ev.code === 'KeyR') rerollCards();
    else if (ev.code === 'KeyX') toggleBanish();
    else if (ev.code === 'KeyQ') skipCards();
    else if (ev.code === 'Escape' && banishMode) toggleBanish();
    else if (ev.code === 'Digit1' || ev.code === 'Numpad1') chooseCard(0);
    else if (ev.code === 'Digit2' || ev.code === 'Numpad2') chooseCard(1);
    else if (ev.code === 'Digit3' || ev.code === 'Numpad3') chooseCard(2);
    else if (ev.code === 'Digit4' || ev.code === 'Numpad4') chooseCard(3);
    else if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') { cardSel = (cardSel + cards.length - 1) % cards.length; markCard(); }
    else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') { cardSel = (cardSel + 1) % cards.length; markCard(); }
    else if (ev.code === 'Space' || ev.code === 'Enter') chooseCard(cardSel);
  }
  else if (mode === 'modal') {
    const b = $('panel').querySelector(ev.code === 'Escape' ? '[data-esc]' : '.btn.sel');
    if (b && !b.disabled && (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'Escape')) panelAct(b.dataset.act, b);
    else if (!b && ev.code === 'Escape') closePanel();
    else townPanelKey(ev);
  }
  else if (mode === 'over') {
    if (ev.code === 'KeyR') panelAct('retry');
    else if (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'Escape') panelAct('town');
  }
  else if (mode === 'play' && ev.code === 'Escape') pauseGame();
});
addEventListener('keyup', ev => { keys[ev.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; touches.clear(); pinch = 0; stickEnd(); });
// ---- 觸控操作（2026-12-04）----
// 手指按在畫面上拖：以按下的位置為中心出現一支浮動搖桿，往哪邊推就往哪邊走（推得越遠越快到全速）。
// 手指點一下就放開（沒有拖）：走到點的位置，城鎮裡點居民照舊是對話。兩指捏合、張開：縮放鏡頭。
// 滑鼠照原本的方式（按住往游標走），不受影響。
const STICK = { id: null, on: false, ox: 0, oy: 0, x: 0, y: 0, moved: false, t0: 0 };
const STICK_R = 56, STICK_DEAD = 10;
const touches = new Map();   // 目前按在畫面上的手指（算兩指縮放用）
let pinch = 0;               // 兩指縮放開始時的距離 ÷ 當時的 zoom
function stickDraw() {
  const el = $('stick'); if (!el) return;
  el.classList.toggle('hidden', !(STICK.on && STICK.moved));
  if (!STICK.on) return;
  el.style.left = STICK.ox + 'px'; el.style.top = STICK.oy + 'px';
  el.firstElementChild.style.transform = `translate(${STICK.x * STICK_R}px,${STICK.y * STICK_R}px)`;
}
function stickEnd() { STICK.on = false; STICK.id = null; STICK.x = STICK.y = 0; stickDraw(); }
function touchDown(ev) {
  document.body.classList.add('touch');
  touches.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y) / zoom; stickEnd(); return; }
  if (touches.size > 2 || (mode !== 'play' && mode !== 'town')) return;
  Object.assign(STICK, { id: ev.pointerId, on: true, ox: ev.clientX, oy: ev.clientY, x: 0, y: 0, moved: false, t0: performance.now() });
  stickDraw();
}
function touchMove(ev) {
  const t = touches.get(ev.pointerId); if (!t) return;
  t.x = ev.clientX; t.y = ev.clientY;
  if (touches.size === 2 && pinch) { const [a, b] = [...touches.values()]; zoom = clamp(Math.hypot(a.x - b.x, a.y - b.y) / pinch, 0.6, 1.8); return; }
  if (ev.pointerId !== STICK.id) return;
  const dx = ev.clientX - STICK.ox, dy = ev.clientY - STICK.oy, d = Math.hypot(dx, dy);
  if (d > STICK_DEAD) STICK.moved = true;
  const k = d > STICK_R ? STICK_R / d : 1;
  STICK.x = d > STICK_DEAD ? dx * k / STICK_R : 0; STICK.y = d > STICK_DEAD ? dy * k / STICK_R : 0;
  stickDraw();
}
function touchUp(ev) {
  if (!touches.delete(ev.pointerId)) return;
  if (touches.size < 2) pinch = 0;
  if (ev.pointerId !== STICK.id) return;
  // 沒有拖、很快就放開：當成點一下。城鎮裡先看是不是點到居民，否則走到那個位置。
  const tap = !STICK.moved && performance.now() - STICK.t0 < 350 && ev.type === 'pointerup';
  stickEnd();
  if (!tap) return;
  if (scene === 'town' && mode === 'town' && townClick(ev)) return;
  const P = scene === 'town' ? (typeof TOWN !== 'undefined' && TOWN.P) : G && G.P;
  if (P && (mode === 'play' || mode === 'town')) P.target = screenToWorld(ev.clientX, ev.clientY);
}
canvas.addEventListener('pointerdown', ev => {
  if (ev.pointerType === 'touch') { touchDown(ev); return; }
  if (ev.button === 0) { if (scene === 'town' && mode === 'town' && townClick(ev)) return; mouse.down = true; mouse.x = ev.clientX; mouse.y = ev.clientY; }
});
addEventListener('pointermove', ev => { if (ev.pointerType === 'touch') { touchMove(ev); return; } mouse.x = ev.clientX; mouse.y = ev.clientY; });
addEventListener('pointerup', ev => { if (ev.pointerType === 'touch') { touchUp(ev); return; } mouse.down = false; });
addEventListener('pointercancel', ev => { if (ev.pointerType === 'touch') touchUp(ev); else mouse.down = false; });
canvas.addEventListener('contextmenu', ev => ev.preventDefault());
// 只有在城鎮走動或戰鬥中才縮放畫面；介面開著時滾輪是拿來捲動介面內容的。
addEventListener('wheel', ev => { if (mode !== 'town' && mode !== 'play') return; zoom = clamp(zoom * (ev.deltaY < 0 ? 1.1 : 1 / 1.1), 0.6, 1.8); }, { passive: true });
// 手機轉向（橫轉直、直轉橫）時，開著的面板、選卡畫面要照新的畫面大小重新縮放，不然會跑到畫面外面、按鈕點不到。
// iPhone 轉向後頁面偶爾會被捲動一點，固定位置的按鈕看得到卻點不到，順便捲回原點。
function relayout() {
  resize();
  scrollTo(0, 0);
  if (!$('modal').classList.contains('hidden')) fitPanel($('panel').classList.contains('wide'));
  if (!$('choose').classList.contains('hidden')) fitCards();
  hideTip();
  // iPhone 的 Safari：轉向後 zoom 的大小改了（index.html 的媒體查詢），畫面已經畫在新位置，可是「點得到的範圍」還停在舊位置，
  // 要點按鈕旁邊才有反應。把這幾塊用了 zoom 的介面先藏起來再放回來，逼它重新算一次位置。
  for (const id of ['townhud', 'hud', 'mute', 'title', 'choose', 'loading']) {
    const el = $(id); if (!el) continue;
    const d = el.style.display; el.style.display = 'none'; void el.offsetHeight; el.style.display = d;
  }
}
addEventListener('resize', relayout);
addEventListener('orientationchange', () => { setTimeout(relayout, 300); setTimeout(relayout, 900); });   // iPhone 轉向後尺寸有時晚一點才更新
document.addEventListener('visibilitychange', () => { if (document.hidden) { saveRun(); pauseGame(); touches.clear(); pinch = 0; stickEnd(); } });
addEventListener('pagehide', saveRun);
addEventListener('beforeunload', saveRun);

// ---------- 主迴圈 ----------
let last = performance.now(), speedAcc = 0;
let lastBgDraw = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const hold = !!LOAD.gate;   // 載入閘門開著：只畫、不更新
  // 開著面板（mode === 'modal'）時，後面的畫面只是背景、遊戲也停著：降到一秒 30 張，把手機的力氣留給面板。
  const bgIdle = mode === 'modal' && now - lastBgDraw < 30;
  if (scene === 'town') {
    if (mode === 'town' && !hold) updateTown(dt);
    if (!bgIdle) { renderTown(); updateTownHud(); lastBgDraw = now; }
  } else if (scene === 'run' && G) {
    if (mode === 'play' && !hold) { speedAcc += OPTS.speed; while (speedAcc >= 1 && mode === 'play') { update(dt); speedAcc -= 1; } }
    if (!bgIdle) { render(); updateHud(); lastBgDraw = now; }
  }
  gateTick(dt);
  requestAnimationFrame(frame);
}
// 先把圖登記進背景佇列（見 img() 上面的說明）：標題畫面出來後才慢慢載，不擋開場。
for (const s in ANIMS) for (const a in ANIMS[s]) img(ANIMS[s][a].file);
['ground_grass.webp', 'pickup_exp_gem.webp', 'pickup_potion.webp', 'fx_slash.webp', 'fx_whirl.webp', 'fx_wave.webp', 'fx_bash.webp', 'fx_cry.webp', 'fx_counter.webp'].forEach(img);
img('portrait_swordmaster.webp');
['fx_hurricane.webp', 'fx_cross.webp', 'fx_will.webp'].forEach(img);
for (const b in BRANCHES) for (const k in BRANCHES[b].nodes) img(`tal_${b}_${k}.webp`);
for (const id in ULTS) img(ULTS[id].icon);
ULT_FX.forEach(img);
['fx_blightshot.webp', 'fx_tendrilwhip.webp', 'fx_heartburst.webp', 'fx_blightpool.webp', 'fx_safezone.webp', 'fx_heartquake.webp'].forEach(img);   // 第 6 關的特效
['fx_bonespikes.webp', 'fx_boneshard.webp', 'fx_pillar.webp', 'fx_bonespear.webp', 'fx_bonepost.webp', 'fx_boneburst.webp'].forEach(img);   // 第 5 關的特效
['fx_acidpool.webp', 'fx_tide.webp', 'fx_healring.webp', 'fx_needlefall.webp', 'fx_bloodpool.webp', 'fx_clotburst.webp'].forEach(img);   // 第 4 關的特效
['fx_gaspool.webp', 'fx_soundwave.webp', 'fx_windblade.webp', 'fx_mistbolt.webp', 'fx_inhale.webp', 'fx_gust.webp'].forEach(img);   // 第 3 關的特效
['fx_sweep.webp', 'fx_crystal.webp', 'fx_crystal_burst.webp', 'fx_scalefall.webp', 'fx_scale_shadow.webp', 'fx_shard.webp'].forEach(img);   // 第 2 關的特效
['fx_needle.webp', 'fx_hatch.webp', 'fx_sporefall.webp', 'fx_blightbolt.webp', 'fx_frenzy.webp', 'fx_warn.webp'].forEach(img);   // 頭目招式的特效
for (const sd of STAGE_DATA) {   // 各關自己的地面、擺設、貼花
  if (sd.ground) img(sd.ground);
  if (!sd.mapPrefix) continue;
  for (const k in MAP_PROPS) img(MAP_PROPS[k].file.replace(/^map_/, sd.mapPrefix));
  for (const k in MAP_DECALS) img(MAP_DECALS[k].replace(/^map_/, sd.mapPrefix));
}
for (const k in MAP_PROPS) img(MAP_PROPS[k].file);
for (const k in MAP_DECALS) img(MAP_DECALS[k]);
for (const id in ITEMS) img(`item_${id}.webp`);
['chest_wood.webp', 'chest_gold.webp', 'gold_coin.webp', 'drop_magnet.webp', 'drop_rage.webp', 'drop_gale.webp', 'drop_guard.webp', 'refine_stone.webp', 'card_icon.webp', 'pet_egg.webp'].forEach(img);
for (const id in PETS) { img(PETS[id].icon); img(PETS[id].egg); }
resize();
requestAnimationFrame(frame);
// 測試用：網址加 ?t=秒數 從那個時間開始、?lv=等級、?god=1 不受傷。
window.__game = { get G() { return G; }, get mode() { return mode; }, get scene() { return scene; }, get save() { return SAVE; }, get town() { return TOWN; }, step(n, dt) { for (let i = 0; i < n; i++) if (mode === 'play') update(dt || 1 / 60); } };
// 女生的身體圖和頭像一開網頁就先載好，切換性別或第一次進關卡時才不會閃一下男生。
for (const k of HERO_KEYS.slice(3).concat(HERO_KEYS.map(x => x + 'f'))) { img('portrait_' + k + '.webp'); for (const a in ANIMS[k + '_b']) img(ANIMS[k + '_b'][a].file); }
