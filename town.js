'use strict';
// 城鎮「脊城」與局外養成的介面（GDD §6.6、§7）。在 game.js 之後載入。

const TOWN_W = 2400, TOWN_H = 1800;   // 能走的範圍是 4800 × 3600，以脊井廣場為中心
const TALK_RANGE = 80;
const NPCS = [
  { id: 'captain', name: '遠征隊長', sprite: 'npc_captain', x: 95, y: -255, act: 'expedition' },
  { id: 'smith', name: '鐵匠', sprite: 'npc_smith', x: -610, y: 55, act: 'smith' },
  { id: 'keeper', name: '寵物管理員', sprite: 'npc_keeper', x: 610, y: 55, act: 'pets' },
  { id: 'merchant', name: '商人', sprite: 'npc_merchant', x: 455, y: -285, act: 'merchant' },
  { id: 'stargazer', name: '觀星人', sprite: 'npc_stargazer', x: -455, y: -270, act: 'stars' },
  { id: 'elder', name: '長老', sprite: 'npc_elder', x: -160, y: 285, act: 'elder',
    lines: ['我們世世代代住在「嶽」的背上。牠走得很慢，慢到沒有人見過牠的全貌。', '蝕病是從心臟往外蔓延的。背脊草原只是開始，病灶在更深的地方。', '那些蟲子不是邪惡，是生病了。替牠們清除病灶，就是在救嶽，也是在救我們自己。'] },
];
const DECOR = [   // 由 tools/town_layout.py 產生，要改位置請改那支工具
  { file: 'town_monument.webp', x: 0, y: 40, size: 330 },
  { file: 'town_lamp.webp', x: -250, y: -120, size: 170 },
  { file: 'town_lamp.webp', x: 250, y: -120, size: 170 },
  { file: 'town_lamp.webp', x: -250, y: 250, size: 170 },
  { file: 'town_lamp.webp', x: 250, y: 250, size: 170 },
  { file: 'town_planter.webp', x: -190, y: -40, size: 96 },
  { file: 'town_planter.webp', x: 190, y: -40, size: 96 },
  { file: 'town_bench.webp', x: -255, y: 300, size: 130 },
  { file: 'town_cat.webp', x: -110, y: 335, size: 86 },
  { file: 'town_veg.webp', x: 250, y: 150, size: 200 },
  { file: 'town_tea.webp', x: -300, y: 110, size: 160 },
  { file: 'town_board.webp', x: 175, y: -185, size: 160 },
  { file: 'town_signpost.webp', x: 110, y: 400, size: 140 },
  { file: 'town_house_a.webp', x: -420, y: -400, size: 340 },
  { file: 'town_hall.webp', x: 0, y: -390, size: 430 },
  { file: 'town_shop.webp', x: 410, y: -400, size: 385 },
  { file: 'town_banner.webp', x: -160, y: -330, size: 180 },
  { file: 'town_banner.webp', x: 160, y: -330, size: 180 },
  { file: 'town_crates.webp', x: 640, y: -400, size: 150 },
  { file: 'town_barrels.webp', x: 690, y: -330, size: 110 },
  { file: 'town_flowerbed.webp', x: -640, y: -400, size: 140 },
  { file: 'town_house_b.webp', x: -1120, y: -20, size: 365 },
  { file: 'town_smithy.webp', x: -700, y: -20, size: 385 },
  { file: 'town_petbarn.webp', x: 700, y: -20, size: 375 },
  { file: 'town_house_a.webp', x: 1120, y: -20, size: 340 },
  { file: 'town_woodpile.webp', x: -920, y: -30, size: 160 },
  { file: 'town_barrels.webp', x: -480, y: -50, size: 110 },
  { file: 'town_trough.webp', x: 930, y: -30, size: 160 },
  { file: 'town_cart.webp', x: 500, y: -40, size: 170 },
  { file: 'town_fishrack.webp', x: 1330, y: -30, size: 160 },
  { file: 'town_laundry.webp', x: -1340, y: -30, size: 190 },
  { file: 'town_laundry.webp', x: -740, y: 330, size: 190 },
  { file: 'town_flowerbed.webp', x: -500, y: 300, size: 140 },
  { file: 'town_woodpile.webp', x: -960, y: 320, size: 150 },
  { file: 'town_laundry.webp', x: 760, y: 330, size: 190 },
  { file: 'town_flowerbed.webp', x: 520, y: 300, size: 140 },
  { file: 'town_cart.webp', x: 980, y: 330, size: 170 },
  { file: 'town_fence.webp', x: -330, y: 420, size: 140 },
  { file: 'town_fence.webp', x: 330, y: 420, size: 140 },
  { file: 'town_house_b.webp', x: -940, y: 560, size: 365 },
  { file: 'town_house_a.webp', x: -520, y: 560, size: 340 },
  { file: 'town_house_a.webp', x: 520, y: 560, size: 340 },
  { file: 'town_house_b.webp', x: 940, y: 560, size: 365 },
  { file: 'town_crates.webp', x: -1180, y: 560, size: 140 },
  { file: 'town_planter.webp', x: -310, y: 560, size: 96 },
  { file: 'town_planter.webp', x: 310, y: 560, size: 96 },
  { file: 'town_flowerbed.webp', x: 1180, y: 560, size: 140 },
  { file: 'town_fence.webp', x: -900, y: 800, size: 140 },
  { file: 'town_fence.webp', x: -620, y: 800, size: 140 },
  { file: 'town_fence.webp', x: 620, y: 800, size: 140 },
  { file: 'town_fence.webp', x: 900, y: 800, size: 140 },
  { file: 'town_tree.webp', x: -760, y: 900, size: 250 },
  { file: 'town_tree.webp', x: -300, y: 860, size: 250 },
  { file: 'town_tree.webp', x: 330, y: 880, size: 250 },
  { file: 'town_tree.webp', x: 780, y: 920, size: 250 },
  { file: 'town_tree.webp', x: -1250, y: 820, size: 250 },
  { file: 'town_tree.webp', x: 1250, y: 800, size: 250 },
  { file: 'town_tree.webp', x: -1480, y: 300, size: 250 },
  { file: 'town_tree.webp', x: 1500, y: 280, size: 250 },
  { file: 'town_tree.webp', x: -1500, y: -260, size: 250 },
  { file: 'town_tree.webp', x: 1520, y: -240, size: 250 },
  { file: 'town_tree.webp', x: -900, y: -560, size: 250 },
  { file: 'town_tree.webp', x: -200, y: -760, size: 250 },
  { file: 'town_tree.webp', x: 240, y: -780, size: 250 },
  { file: 'town_tree.webp', x: 900, y: -580, size: 250 },
  { file: 'town_tree.webp', x: -1300, y: -520, size: 250 },
  { file: 'town_tree.webp', x: 1320, y: -540, size: 250 },
];
// 鋪石板的範圍：中央的橢圓廣場（中心 x, y、左右半徑、上下半徑），和從廣場通往各處的路（起點、終點、寬度）。
const TOWN_PLAZA = [0, 70, 430, 300];
const TOWN_ROADS = [   // 由 tools/town_layout.py 產生
  [0, -180, 0, -300, 200],   // 會所前的路
  [-600, -300, 600, -300, 120],   // 北街：會所、雜貨店、民居
  [-1330, 70, 1330, 70, 150],   // 大街：鐵匠鋪、寵物小屋、民居
  [0, 300, 0, 650, 150],   // 往南的路
  [-1170, 650, 1170, 650, 130],   // 南街：住宅
  [0, 650, 0, 980, 130],   // 往城外
];
// 六個關卡是一路往巨獸體內深入的六站。目前只有第 1 站做好了，其餘先放在手札裡當預告。
const STAGES = [
  { name: '背脊草原', part: '背脊', level: [1, 8], score: 0, open: true, tier: 1, bossTime: '10:00',
    note: '巨獸背上的苔原，長滿像草一樣的鬃毛，脊城就在不遠處。蝕病剛蔓延到這裡，共生的小蟲開始攻擊人。',
    minis: [['巨蜱王', '3:00', 'tick_king'], ['孢子母樹', '6:00', 'spore_tree']], boss: ['蝕角獸王', 'horn_king'],
    mobs: [['苔蘚球', 'mossball'], ['鬃毛跳蚤', 'flea'], ['甲殼蜱', 'tick'], ['孢子蕈', 'sporecap'], ['脹氣蟲', 'bloater'], ['蛻皮蟲', 'molter']],
    pets: ['moss', 'flea', 'molter', 'horn'] },
  { name: '鱗片峽谷', part: '鱗片', level: [9, 16], score: 80, tier: 2, bossTime: '10:00', get open() { return !!(SAVE && SAVE.cleared); },   // 通關第 1 站後開放
    note: '巨大的鱗片一片疊著一片，縫隙形成深谷，鱗片邊緣長著礦晶。',
    minis: [['裂鱗巨蜥', '3:00', 'rift_lizard'], ['晶甲女王', '6:00', 'crystal_queen']], boss: ['剝鱗者', 'flayer'],
    mobs: [['鱗屑蟻', 'scale_ant'], ['峽風蜥', 'gale_lizard'], ['晶殼蟹', 'crystal_crab'], ['刺鱗蟲', 'quill_worm'], ['晶爆蟲', 'shard_bomber'], ['鑽鱗蟲', 'burrow_worm']], pets: ['ant', 'gale', 'burrow', 'flayer'] },
  { name: '肺之風洞', part: '肺', level: [17, 24], score: 160, tier: 3, bossTime: '12:00', get open() { return !!(SAVE && SAVE.cleared2); },   // 通關第 2 站後開放
    note: '巨獸每呼吸一次，洞裡就颳起一陣大風。垂在洞頂的氣囊一張一縮，站都站不穩。',
    minis: [['窒息之霧', '4:00', 'choke_mist'], ['風洞歌者', '8:00', 'wind_singer']], boss: ['喘鳴女王', 'wheeze_queen'],
    mobs: [['氣囊浮游', 'air_sac'], ['風刃燕蝠', 'swift_bat'], ['黏液塊', 'slime_blob'], ['噴霧管蟲', 'mist_worm'], ['氣爆囊', 'burst_sac'], ['共鳴蛾', 'echo_moth']], pets: ['sac', 'bat', 'moth', 'queen'] },
  { name: '血脈運河', part: '血脈', level: [25, 32], score: 260, tier: 4, bossTime: '12:00', get open() { return !!(SAVE && SAVE.cleared3); },   // 通關第 3 站後開放
    note: '血管寬得像運河，暗紅色的河水載著血球往心臟流。失控的體內守衛把所有外來者都當成病菌。',
    minis: [['凝血將軍', '4:00', 'clot_general'], ['白衛隊長', '8:00', 'guard_captain']], boss: ['赤潮君主', 'crimson_lord'],
    mobs: [['赤球', 'red_cell'], ['血蛭', 'leech'], ['凝塊巨人', 'clot_giant'], ['白衛兵', 'white_guard'], ['膿皰', 'pustule'], ['輸血蟲', 'transfuser']], pets: ['cell', 'leech', 'trans', 'lord'] },
  { name: '骨骸聖堂', part: '骨骸', level: [33, 41], score: 380, tier: 5, bossTime: '15:00', get open() { return !!(SAVE && SAVE.cleared4); },   // 通關第 4 站後開放
    note: '一排排肋骨像拱頂一樣往上合攏。這裡安靜得聽得見自己的腳步聲，還有骨頭裡傳來的敲擊聲。',
    minis: [['骸蟹女皇', '5:00', 'crab_empress'], ['髓液賢者', '10:00', 'marrow_sage']], boss: ['脊柱大主教', 'spine_bishop'],
    mobs: [['骨屑蟲', 'bone_mite'], ['髓蝠', 'marrow_bat'], ['肋骨衛士', 'rib_guard'], ['骨針祭司', 'needle_priest'], ['鈣化爆骨', 'calc_bomb'], ['骸蟹', 'husk_crab']], pets: ['mite', 'mbat', 'crab', 'bishop'] },
  { name: '心臟熔爐', part: '心臟', level: [42, 50], score: 500, tier: 6, bossTime: '15:00', get open() { return !!(SAVE && SAVE.cleared5); },   // 通關第 5 站後開放
    note: '蝕病的源頭。巨獸的心臟像熔爐一樣搏動，每跳一下，菌絲就往外多爬一寸。',
    minis: [['左心之主', '5:00', 'left_heart'], ['右心之主', '10:00', 'right_heart']], boss: ['蝕心', 'blight_heart'],
    mobs: [['蝕病孢子', 'blight_spore'], ['心火精', 'heart_wisp'], ['瓣膜守衛', 'valve_guard'], ['蝕脈術者', 'vein_caster'], ['搏動瘤', 'throb_tumor'], ['蝕病觸鬚', 'blight_tendril']], pets: ['spore', 'wisp', 'tendril', 'heart'] },
];

// 城鎮的碰撞：每樣擺設只擋底部的佔地範圍（樹擋樹幹、路燈擋燈柱），NPC 也擋。
// 佔地是橢圓：rx、ry 是左右與上下的半徑，oy 是中心往上的位移，都是相對於圖片邊長的比例；abs 是固定半徑的圓。
// 寬的東西（水池、攤位、長椅）左右比上下長很多，用圓會讓兩側穿得過去，所以一定要用橢圓。
// 下面的數字是從每張圖實際量出來的（底部那一段不透明像素的範圍），不是用猜的：
// cx 底座中心在圖片的左右位置（0.5 是正中央；旗桿、路燈、路牌的底座都偏左）、half 底座半寬、bottom 底部在圖片的上下位置，
// 都是相對於圖片邊長的比例；depth 是佔地的前後深度相對於半寬的比例（圓的東西比較深、扁的東西比較淺）。
const DECOR_FOOT = {
  'town_monument.webp': { cx: 0.491, half: 0.409, bottom: 0.990, depth: 0.62 },
  'town_stall.webp': { cx: 0.480, half: 0.383, bottom: 0.980, depth: 0.50 },
  'town_bench.webp': { cx: 0.490, half: 0.463, bottom: 0.879, depth: 0.36 },
  'town_planter.webp': { cx: 0.486, half: 0.404, bottom: 0.973, depth: 0.62 },
  'town_barrels.webp': { cx: 0.504, half: 0.441, bottom: 0.980, depth: 0.55 },
  'town_lamp.webp': { cx: 0.438, half: 0.148, bottom: 0.980, depth: 0.75 },
  'town_banner.webp': { cx: 0.367, half: 0.156, bottom: 0.980, depth: 0.75 },
  'town_signpost.webp': { cx: 0.455, half: 0.146, bottom: 0.980, depth: 0.75 },
  'town_tree.webp': { cx: 0.473, half: 0.309, bottom: 0.980, depth: 0.55 },
  // 2026-11-30 新增的建築與生活擺設（同樣是從圖上量底部那一段的範圍）
  'town_house_a.webp': { cx: 0.483, half: 0.389, bottom: 0.947, depth: 0.42 },
  'town_house_b.webp': { cx: 0.502, half: 0.377, bottom: 0.947, depth: 0.42 },
  'town_smithy.webp': { cx: 0.497, half: 0.423, bottom: 0.934, depth: 0.42 },
  'town_petbarn.webp': { cx: 0.504, half: 0.414, bottom: 0.918, depth: 0.42 },
  'town_hall.webp': { cx: 0.494, half: 0.412, bottom: 0.893, depth: 0.42 },
  'town_shop.webp': { cx: 0.500, half: 0.429, bottom: 0.869, depth: 0.42 },
  'town_laundry.webp': { cx: 0.500, half: 0.424, bottom: 0.879, depth: 0.30 },
  'town_cart.webp': { cx: 0.422, half: 0.229, bottom: 0.863, depth: 0.50 },
  'town_crates.webp': { cx: 0.502, half: 0.426, bottom: 0.945, depth: 0.50 },
  'town_fence.webp': { cx: 0.496, half: 0.397, bottom: 0.801, depth: 0.30 },
  'town_flowerbed.webp': { cx: 0.463, half: 0.384, bottom: 0.820, depth: 0.50 },
  'town_woodpile.webp': { cx: 0.502, half: 0.426, bottom: 0.816, depth: 0.50 },
  'town_trough.webp': { cx: 0.504, half: 0.416, bottom: 0.859, depth: 0.50 },
  'town_veg.webp': { cx: 0.510, half: 0.384, bottom: 0.902, depth: 0.50 },
  'town_cat.webp': { cx: 0.496, half: 0.386, bottom: 0.840, depth: 0.50 },
  'town_tea.webp': { cx: 0.498, half: 0.429, bottom: 0.922, depth: 0.50 },
  'town_fishrack.webp': { cx: 0.504, half: 0.424, bottom: 0.883, depth: 0.30 },
  'town_board.webp': { cx: 0.502, half: 0.396, bottom: 0.914, depth: 0.30 },
};
// 圖是以 (x, y) 為底部中央附近畫的：左上角在 (x − 邊長/2, y − 邊長×0.92)。碰撞區照同一套換算對準底座。
const TOWN_COLS = DECOR.map(d => {
  const f = DECOR_FOOT[d.file] || { cx: 0.5, half: 0.1, bottom: 0.98, depth: 0.75 };
  const rx = d.size * f.half, ry = rx * f.depth, bottomY = d.y + d.size * (f.bottom - 0.92);
  return { x: d.x + d.size * (f.cx - 0.5), y: bottomY - ry * 0.9, rx, ry, file: d.file };
}).concat(NPCS.map(n => ({ x: n.x, y: n.y, rx: 18, ry: 16 })));
// 把主角推出碰撞範圍；走路會沿著邊緣滑開。滑鼠點的目的地如果在東西裡面，碰到就停下，不會一直頂著。
function townCollide(P) { for (const c of TOWN_COLS) pushOutEllipse(P, c, P.r, true); }
const TOWN = { P: null, near: null, talkTo: null, t: 0 };
function townHero() {
  return { x: 0, y: 150, r: 12, facing: 1, dirX: 1, dirY: 0, moving: false, animT: 0, atkT: 9, hurtT: 9, invuln: 0,
    dead: false, deadT: 0, target: null, shield: 0, extraShield: 0, charged: false };
}
function enterTown() {
  scene = 'town'; mode = 'town'; G = null;
  bag.feed = []; bag.pick = ''; bag.fz = { ai: 0, mat: 0, mi: 0 }; mc.picked.clear(); mc.page = 0;   // 可能換了角色：別讓上一個角色勾的東西留著
  document.body.classList.add('in-town');
  TOWN.P = townHero(); TOWN.near = null; TOWN.talkTo = null; TOWN.run = !!readRun();
  mouse.down = false;
  $('title').classList.add('hidden'); $('hud').classList.add('hidden'); $('choose').classList.add('hidden');
  $('townhud').classList.remove('hidden');
  hideTip();
  gateOpen(['town_ground.webp', 'town_grass.webp', 'town_pave.webp', ...DECOR.map(d => d.file)], '回到脊城');
}

// ---------- 城鎮更新與繪圖 ----------
function updateTown(dt) {
  const P = TOWN.P;
  TOWN.t += dt; P.animT += dt;
  if (moveHero(P, 200, dt, TOWN_W, TOWN_H)) TOWN.talkTo = null;
  // 兩樣東西靠很近時，推開其中一個可能擠進另一個，所以算兩輪。
  townCollide(P); townCollide(P);
  stallCheck(P, dt);
  let best = null, bd = TALK_RANGE;
  for (const n of NPCS) { const d = Math.hypot(n.x - P.x, n.y - P.y); if (d <= bd) { bd = d; best = n; } }
  TOWN.near = best;
  // 用滑鼠點了 NPC：走到旁邊就開始說話。
  if (TOWN.talkTo && Math.hypot(TOWN.talkTo.x - P.x, TOWN.talkTo.y - P.y) <= TALK_RANGE - 10) {
    const n = TOWN.talkTo; TOWN.talkTo = null; P.target = null; P.moving = false;
    talkTo(n);
  }
}
// 在城鎮按滑鼠左鍵只是走路；要說話請點畫面下方的提示（或按空白鍵）。
function townClick(ev) { TOWN.talkTo = null; return false; }
function renderTown() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#10140d'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  calcScale();
  const P = TOWN.P, hw = canvas.width / 2 / viewScale, hh = canvas.height / 2 / viewScale;
  const L = P.x - hw, T = P.y - hh, R = P.x + hw, B = P.y + hh;
  ctx.setTransform(viewScale, 0, 0, viewScale, canvas.width / 2 - P.x * viewScale, canvas.height / 2 - P.y * viewScale);
  // 地面一路鋪到畫面外；相鄰的磚互為鏡像。
  // 地面分兩層（2026-11-30）：整片是草地，只有廣場和通往各建築的路鋪石板。
  // 原本整片都是米白色石板，和米白色的房子、擺設糊在一起；現在是綠地、灰藍的路、米白棕的房子三個色塊。
  ctx.fillStyle = mirrorPattern('town_grass.webp', 512) || mirrorPattern('town_ground.webp', 512) || '#7f9a55';
  ctx.fillRect(L - 2, T - 2, R - L + 4, B - T + 4);
  const pave = mirrorPattern('town_pave.webp', 512);
  if (pave) {
    const road = (style, grow) => {
      ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const r of TOWN_ROADS) { ctx.lineWidth = r[4] + grow; ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(r[2], r[3]); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(TOWN_PLAZA[0], TOWN_PLAZA[1], TOWN_PLAZA[2] + grow / 2, TOWN_PLAZA[3] + grow / 2, 0, 0, Math.PI * 2); ctx.fill();
    };
    road('rgba(74,92,58,.55)', 16);   // 路緣：比草地深一點的邊
    road(pave, 0);
  }

  const list = [];
  for (const d of DECOR) list.push({ y: d.y, draw: () => { const im = img(d.file); if (ready(im)) ctx.drawImage(im, d.x - d.size / 2, d.y - d.size * 0.92, d.size, d.size); } });
  for (const n of NPCS) list.push({ y: n.y, draw: () => drawNpc(n) });
  list.push({ y: P.y, draw: () => { if (SAVE.pet) drawPet(SAVE.pet, P.x - 34 * P.facing, P.y + 8, P.facing < 0, P.animT, P.moving); drawHero(P); drawStarOver(P); } });
  list.sort((a, b) => a.y - b.y);
  for (const o of list) o.draw();
}
function drawNpc(n) {
  shadow(n.x, n.y + 8, 18);
  drawSprite(n.sprite, 'idle', TOWN.t, n.x, n.y + 8, 62, TOWN.P.x < n.x);
  const near = TOWN.near === n;
  ctx.font = '900 15px "Microsoft JhengHei",sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = 4; ctx.strokeStyle = '#211a17'; ctx.fillStyle = near ? '#ffdb38' : '#fff';
  ctx.strokeText(n.name, n.x, n.y - 78); ctx.fillText(n.name, n.x, n.y - 78);
  // 有一局還沒打完：隊長頭上跳一個驚嘆號。
  if (n.id === 'captain' && TOWN.run) {
    const by = n.y - 112 - Math.abs(Math.sin(TOWN.t * 4)) * 7;
    ctx.fillStyle = '#ffb21e'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(n.x, by, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#211a17'; ctx.font = '900 19px "Microsoft JhengHei",sans-serif'; ctx.fillText('!', n.x, by + 7);
  }
}
function updateTownHud() {
  $('t-gold').textContent = SAVE.gold;
  $('t-base').textContent = SAVE.baseLv;
  $('t-job').textContent = SAVE.jobLv;
  const ap = attrPointsLeft(), tp = talentPointsLeft();
  $('b-char').classList.toggle('alert', ap > 0);
  $('b-talent').classList.toggle('alert', tp > 0);
  $('b-bag').classList.toggle('alert', SAVE.bag.some(i => i.isNew));
  const hint = $('talkhint');
  if (mode === 'town' && TOWN.near) { hint.textContent = TOWN.near.id === 'captain' && TOWN.run ? '有一局還沒打完，找遠征隊長接續（點這裡或按空白鍵）' : `和${TOWN.near.name}說話（點這裡或按空白鍵）`; hint.classList.remove('hidden'); }
  else hint.classList.add('hidden');
}

// ---------- 輸入 ----------
function townKey(ev) {
  if (ev.code === 'Space' || ev.code === 'Enter') { if (TOWN.near) talkTo(TOWN.near); }
  else if (ev.code === 'KeyC') openCharacter();
  else if (ev.code === 'KeyE') openEquip();
  else if (ev.code === 'KeyT') openTalents();
  else if (ev.code === 'KeyB') openBag('bag');
  else if (ev.code === 'KeyK') openCardBox();
  else if (ev.code === 'Escape') openTownMenu();
}
const HOT_KINDS = ['equip', 'bag', 'cards', 'char', 'talent'];
// 對話框開著時的額外按鍵：C、T 可以直接關掉對應的畫面。
function townPanelKey(ev) {
  if (scene !== 'town') return;
  const kind = $('panel').dataset.kind;
  if (JR_OPEN[kind] && ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(ev.code)) {
    const n = document.querySelectorAll('#panel [data-act="jr-sel"]').length, d = ev.code === 'ArrowUp' || ev.code === 'KeyW' ? -1 : 1;
    jr.sel[kind] = (jr.sel[kind] + d + n) % n; SFX.play('click'); JR_OPEN[kind]();
    return;
  }
  // 主角的幾個視窗：按自己的快捷鍵關掉，按別頁的快捷鍵直接換頁。
  const HOT = { KeyE: 'equip', KeyB: 'bag', KeyK: 'cards', KeyC: 'char', KeyT: 'talent' }, want = HOT[ev.code];
  if (!want || !HOT_KINDS.includes(kind) || (kind === 'bag' && bag.mode === 'smith')) return;
  hideTip();
  if (want === kind) closePanel(); else HERO_OPEN[want]();
}
// 面板重畫之後，原本滑鼠指著的那個元素已經不在了（不會收到 mouseout），說明卡會留在畫面上。
// 所以每次重畫都重新看一次滑鼠底下是什麼：還指著有說明的東西就換成它的說明，否則收起來。
const jrMouse = { x: -1, y: -1 };
addEventListener('mousemove', ev => { jrMouse.x = ev.clientX; jrMouse.y = ev.clientY; });
function refreshJrTip() {
  const under = jrMouse.x >= 0 ? document.elementFromPoint(jrMouse.x, jrMouse.y) : null;
  const el = under && under.closest ? under.closest('#panel [data-tip]') : null;
  if (el && jrTips[el.dataset.tip]) showJrTip(el); else hideTip();
}
function townPanel(kind, html, wide) {
  showPanel(html, wide);
  const p = $('panel'); p.dataset.kind = kind;
  requestAnimationFrame(refreshJrTip);
  // 大視窗縮到放得進畫面：showPanel 已經量過大小縮好了（fitPanel）。
}
const closeBtn = '<button class="btn alt" data-act="resume" data-esc>關閉（Esc）</button>';

// ---------- NPC ----------
let talkState = null;
function talkTo(n) {
  if (n.act === 'expedition') openExpedition();
  else if (n.act === 'smith') openSmith();
  else if (n.act === 'pets') openPets();
  else if (n.act === 'elder') openElder();
  else if (n.act === 'merchant') openMerchant();
  else if (n.act === 'stars') openStars();
  else { talkState = { npc: n, i: 0 }; showTalk(); }
}
function showTalk() {
  const { npc, i } = talkState, last = i >= npc.lines.length - 1;
  townPanel('talk', `<h2 class="who">${npc.name}</h2><p class="say">${npc.lines[i]}</p>
    <div class="row"><button class="btn sel" data-act="${last ? 'resume' : 'talk-next'}" data-esc>${last ? '結束' : '繼續'}（空白鍵）</button></div>`);
}
// ---------- 手札：所有 NPC 共用的介面 ----------
// 上面是 NPC 的頭像與一句話，左頁是清單，右頁是選中那一項的內容，右下角是主要動作。
const jr = { sel: { expedition: 0, smith: 0, pets: 0, elder: 0, char: 0, merchant: 0, stars: 0 } };
// 主角自己的頭像（二轉後換成劍豪）。
const heroFace = () => `<span class="spr face hero" style="background-image:url('${ASSET}${heroFaceFile(jobTier())}')"></span>`;
const JR_OPEN = { expedition: () => openExpedition(), smith: () => openSmith(), pets: () => openPets(), elder: () => openElder(), merchant: () => openMerchant(), stars: () => openStars() };
// 從動畫圖集取第一格當小圖。
// 怪物圖示：每隻怪在圖上的大小和位置都不一樣，照 sprbox.js 量好的範圍置中裁切（用百分比，所以大小不同的框都適用）。
function sprTile(sprite, action, cls) {
  const bx = (!action || action === 'move') && typeof SPR_BOX !== 'undefined' && SPR_BOX[sprite];
  const fit = bx ? `;background-size:${(bx[0] / bx[4] * 100).toFixed(1)}% auto;background-position:${bx[0] > bx[4] ? (bx[2] / (bx[0] - bx[4]) * 100).toFixed(2) : 0}% ${bx[1] > bx[4] ? (bx[3] / (bx[1] - bx[4]) * 100).toFixed(2) : 0}%` : '';
  return `<span class="spr ${cls || ''}" style="background-image:url('${ASSET}${sprite}_${action || 'move'}.webp')${fit}"></span>`;
}
function journal(kind, o) {
  const items = (o.items || []).map((it, i) => `<button class="jr-item ${i === jr.sel[kind] ? 'on' : ''} ${it.dim ? 'dim' : ''}" data-act="jr-sel" data-arg="${i}"${it.tip ? tipKey(it.tip) : ''}>
    <span class="jr-ico">${it.icon}</span><span class="jr-txt"><b>${it.name}</b><small>${it.sub || ''}</small></span>${it.tag ? `<i class="jr-tag ${it.tagCls || ''}">${it.tag}</i>` : ''}</button>`).join('');
  townPanel(kind, `<div class="jr">
    <div class="jr-head">${o.face || sprTile(o.npc, 'idle', 'face')}<div class="jr-title"><h1>${o.title}</h1><p>${o.quote}</p></div><div class="jr-note">${o.note || ''}</div></div>
    ${o.body ? `<div class="jr-body raw">${o.body}</div>` : `<div class="jr-body"><div class="jr-left ${o.route ? 'route' : ''} ${o.leftCls || ''}"><h4>${o.listTitle}</h4>${o.listHtml || items}</div><div class="jr-page ${o.pageCls || ''}">${o.page}</div></div>`}
    <div class="jr-foot"><div class="jr-footl"><button class="btn alt" data-act="resume" data-esc>闔上手札（Esc）</button>${o.footLeft || ''}</div>${o.foot || ''}</div></div>`, true);
}
const jrCheck = (ok, text) => `<div class="jr-check"><b class="${ok ? 'yes' : 'no'}">${ok ? '✔' : '✘'}</b>${text}</div>`;
const jrPhoto = (src, cap, stamp, cls) => `<div class="photo ${cls || ''}"><img src="${src}" alt="" onerror="this.style.visibility='hidden'"><span class="tape t1"></span><span class="tape t2"></span>${cap ? `<div class="cap">${cap}</div>` : ''}${stamp || ''}</div>`;

// 手札裡滑鼠移上去的說明：元素帶 data-tip，內容放在 jrTips 裡。
let jrTips = {};
function tipKey(html) { const k = 't' + Object.keys(jrTips).length; jrTips[k] = html; return ` data-tip="${k}"`; }
const ARCH_NAME = { swarm: '群聚型', runner: '疾行型', heavy: '重裝型', shooter: '射擊型', bomber: '自爆型', special: '特殊型' };
const ARCH_ORDER = ['swarm', 'runner', 'heavy', 'shooter', 'bomber', 'special'];
const ARCH_NOTE = {
  swarm: '數量多，直線追著你跑', runner: '速度快、生命低，成群衝過來', heavy: '速度慢、生命高', shooter: '停在遠處朝你射彈幕，本體碰到不會痛',
  bomber: '靠近後膨脹 1 秒再爆炸，膨脹時打死就不會爆', special: '每一站有自己的小機制',
};
const MOB_NOTE = { molter: '死亡時分裂成兩隻蛻皮幼蟲（生命是本體的四成，不給經驗）',
  throb_tumor: '靠近後膨脹 1 秒再爆炸；心臟搏動的那一下，離你夠近的也會直接開始膨脹', blight_tendril: '長在原地不會動，你走遠了會縮回地下、在你附近重新冒出來；靠近牠會甩下來抽打（有預警圈）', vein_caster: '停在遠處射出蝕病彈',
  calc_bomb: '靠近後膨脹 1 秒再爆炸，爆炸時向四周射出 8 片骨片', husk_crab: '死掉後原地冒出一叢骨刺 2 秒，別踩上去', needle_priest: '停在遠處，一次射出兩根骨針',
  pustule: '靠近後膨脹 1 秒再爆炸，爆炸後原地留下一灘酸液 5 秒，別站在上面', transfuser: '每秒替附近受傷的敵人補 5% 生命，優先打掉',
  burst_sac: '靠近後膨脹 1 秒再爆炸，爆炸的氣浪會把你推開一大段', echo_moth: '讓附近的敵人移動變快三成半，優先打掉',
  quill_worm: '停在遠處，一次射出三根呈小扇形的鱗刺', shard_bomber: '靠近後膨脹 1 秒再爆炸，爆炸時還會向四周噴出 6 片晶片', burrow_worm: '追一陣子就鑽進地下（這時打不到牠），再從你腳邊冒出來；看到腳下的小圈就走開' };
const BOSS_MOVES = {
  left_heart: ['血環：每 7 秒蓄力 0.9 秒後連放 3 圈往外擴散的血環，碰到受 58 魔法傷害；每一圈都有一個缺口，站在缺口的方向就打不到', '血彈：每 8.5 秒朝四周射出一圈 12 顆血彈，每顆 42 傷害', '火群：每 13 秒叫來 5 隻心火精'],
  right_heart: ['吸引：每 9 秒把你往牠身邊拉 2.4 秒，貼在牠身邊每 0.5 秒受 46 魔法傷害；吸完後 0.85 秒在身邊半徑 180 爆發，傷害 160，要趁預警往外跑', '黏液：每 7 秒在你附近留下 3 灘蝕病黏液 5 秒，站在上面每 0.5 秒受 44 魔法傷害', '觸鬚：每 14 秒叫來 3 根蝕病觸鬚'],
  blight_heart: ['蝕潮：每 8.5 秒連續 3 波，每波 12 顆蝕病彈從你四周的遠處往中間射進來，每顆 54 傷害；每一波的角度都錯開，從彈與彈之間穿出去', '心跳：每 15 秒一次，在你附近標出 2 個青白色的安全圈，3 秒後全場震波，不在安全圈裡受 200 魔法傷害', '黏液：每 6.5 秒在你附近留下 4 灘蝕病黏液 5 秒，站在上面每 0.5 秒受 50 魔法傷害', '狂暴：生命低於一半後，所有招式的間隔縮短兩成半', `出場後限時 ${BOSS_LIMIT} 秒，超時會蝕病爆發`],
  crab_empress: ['衝刺：每 6 秒一次，預警 0.9 秒後直線衝刺，命中傷害 108；沿途每隔一段留下一叢骨刺 3 秒，踩到每 0.4 秒受 34 魔法傷害', '骨片：每 5 秒朝你射出 7 片扇形的骨片，每片 44 傷害', '蟹群：每 13 秒叫來 3 隻骸蟹'],
  marrow_sage: ['骨柱：每 9 秒在你四周立起 4 根骨柱，1.3 秒後相鄰的骨柱連成線 4 秒，碰到線每 0.45 秒受 36 魔法傷害；留在圈裡不碰線就沒事', '骨矛：每 6.5 秒在你附近落下 4 根骨矛，預警 1.2 秒，每根 76 魔法傷害', '蝠群：每 13 秒叫來 4 隻髓蝠'],
  spine_bishop: ['骨雨：每 7.5 秒在你附近大範圍連續落下 9 根骨矛，預警 1.3 秒，每根 108 魔法傷害', '骨籠：每 12 秒以你的位置為中心圍起一圈骨牆，3.6 秒內從半徑 300 收到 80；牆碰不過去（碰到受 38 傷害），只有綠色標出的缺口能逃，收到底還在裡面受 160 傷害', '權杖：每 6.5 秒一次，預警 1.1 秒，前方半徑 220 的扇形橫掃，傷害 122', '狂暴：生命低於一半後，所有招式的間隔縮短兩成半', `出場後限時 ${BOSS_LIMIT} 秒，超時會蝕病爆發`],
  clot_general: ['分裂：每 15 秒一次，本體消失，分成 5 個小凝塊追著你 5 秒後重新聚合；分裂中打不到本體，但每打掉一個小凝塊，本體就少 8% 生命', '拳擊：每 5.5 秒一次，預警 0.9 秒，前方半徑 205 的扇形橫掃，傷害 92', '踏地：每 9 秒一次，預警 1.1 秒，半徑 215 的震波，傷害 100'],
  guard_captain: ['針雨：每 6 秒在你腳下標出一整排 7 個圈，1.1 秒後落下長針，每根 64 魔法傷害；往垂直那一排的方向走就躲得掉', '擲針：每 5 秒朝你射出 7 根扇形的針，每根 30 傷害', '號令：每 13 秒叫來 2 隻白衛兵'],
  crimson_lord: ['赤潮：每 8 秒一次，預警 1.5 秒，一道血浪掃過牠面前半徑 520 的半圓，傷害 115；繞到牠背後就躲得掉', '召喚：每 10 秒一次叫出 12 隻赤球', '血池：每 7 秒在你附近留下 4 灘血池，預警 1 秒後出現並留在地上 7 秒，站在裡面每 0.5 秒受 28 魔法傷害', '狂暴：生命低於一半後，所有招式的間隔縮短三成', `出場後限時 ${BOSS_LIMIT} 秒，超時會蝕病爆發`],
  choke_mist: ['毒霧：每 6 秒在你附近留下 3 片霧區，預警 1 秒後出現並留在地上 7 秒，站在裡面每 0.5 秒受 16 魔法傷害', '霧彈：每 5 秒朝你射出 5 發扇形的霧彈，每發 20 傷害', '浮游群：每 12 秒叫來 5 隻氣囊浮游'],
  wind_singer: ['聲波：每 7 秒一次，蓄力 0.8 秒後連續放出 3 圈向外擴散的聲波，每圈 34 魔法傷害；每一圈都有一個缺口，站在缺口的方向就打不到', '風刃：每 5.5 秒朝你射出 6 片扇形的風刃，每片 18 傷害', '共鳴：每 13 秒叫來 2 隻共鳴蛾'],
  wheeze_queen: ['吸氣：每 10 秒一次，2.4 秒內把你往牠身邊吸；被吸進半徑 135 內每 0.5 秒受 26 魔法傷害', '吐息：每 6.5 秒一次，預警 1 秒，前方半徑 330 的錐形強風，傷害 62', '風刃：每 4.5 秒朝你射出 9 片扇形的風刃，每片 26 傷害', '狂暴：生命低於一半後，所有招式的間隔縮短三成', `出場後限時 ${BOSS_LIMIT} 秒，超時會蝕病爆發`],
  rift_lizard: ['甩尾：每 5 秒一次，預警 0.9 秒，前方半徑 210 的大扇形橫掃，傷害 34', '撲咬：每 8 秒一次，預警 0.8 秒後短距離衝刺，傷害 30', '呼喚：每 12 秒叫來 3 隻峽風蜥'],
  crystal_queen: ['晶簇：每 6 秒在你附近的地上佈下 5 簇礦晶，2.2 秒後爆開，每簇 30 魔法傷害', '晶片：每 4.5 秒朝你射出 7 片扇形的晶片，每片 14 傷害', '蟻群：每 13 秒叫來 5 隻鱗屑蟻'],
  flayer: ['連續撲擊：每 7 秒一次，朝你連撲三次，每次都會重新瞄準，傷害 44', '落鱗：每 8 秒在你附近落下 5 片巨大的鱗片，預警 1.5 秒，每片 40 魔法傷害', '爪擊：每 6 秒一次，預警 0.8 秒，前方半徑 190 的扇形橫掃，傷害 46', '狂暴：生命低於一半後，所有招式的間隔縮短三成', `出場後限時 ${BOSS_LIMIT} 秒，超時會蝕病爆發`],
  tick_king: ['旋轉衝撞：每 6 秒一次，原地預警 1 秒並顯示方向，再直線衝 1 秒，命中傷害 25', '針刺：每 5 秒朝你噴出一排 5 發的扇形針刺，每發 9 傷害', '孵化：每 11 秒在身邊叫出 4 隻鬃毛跳蚤'],
  spore_tree: ['出現在你前方，緩慢走向你', '孢子環：每 4 秒向四周噴 12 發孢子彈，每發 10 魔法傷害', '每 8 秒在身邊長出 3 隻孢子蕈', '孢子雨：每 7 秒在你腳邊標出 4 個圈，1.2 秒後落下，每個 14 魔法傷害'],
  horn_king: ['衝撞：每 6 秒一次，預警 1 秒後直線衝刺，命中傷害 30', '踏地：每 9 秒一次，預警 1.2 秒，半徑 220 的震波，傷害 35', '蝕雷：每 8 秒在你附近標出 6 個圈，1 秒後落雷，每個 22 魔法傷害', '狂暴：生命低於一半後，所有招式的間隔縮短三成', `出場後限時 ${BOSS_LIMIT} 秒，超時會蝕病爆發`],
};
const tipChips = list => `<div class="tipchips">${list.map(t => `<span>${t}</span>`).join('')}</div>`;
function tipCard(o) {
  const rows = (o.rows || []).map(r => `<div class="tc-row">${r.icon ? `<img src="${ASSET + r.icon}" alt="">` : '<i></i>'}<span>${r.text}</span></div>`).join('');
  return `<div class="tc"><div class="tc-head ${o.kind || ''}"${o.color ? ` style="background:${o.color}"` : ''}>${o.icon || ''}<div><b>${o.title}</b><small>${o.sub || ''}</small></div></div>`
    + (o.chips && o.chips.length ? `<div class="tc-chips">${o.chips.map(c => `<span>${c}</span>`).join('')}</div>` : '')
    + (o.lines && o.lines.length ? `<div class="tc-body">${o.lines.map(l => `<p>${l}</p>`).join('')}</div>` : '')
    + (rows ? `<div class="tc-sec"><u>${o.rowsTitle || '會掉落'}</u>${rows}</div>` : '')
    + (o.foot ? `<div class="tc-foot">${o.foot}</div>` : '') + '</div>';
}
function mobTip(name, id, idx, stage) {
  const d = id && ENEMIES[id], arch = d ? d.arch : ARCH_ORDER[idx];
  if (!d) return tipCard({ kind: 'lock', icon: '<span class="tci q">？</span>', title: name, sub: `${ARCH_NAME[arch]}・第 ${stage} 站`, lines: [ARCH_NOTE[arch] + '。'], foot: '這一站還沒開放，詳細數值之後才會有。' });
  const sd = STAGE_DATA[stage - 1] || STAGE_DATA[0], hp = Math.round(d.hp * sd.hp), dv = Math.round(d.damage * sd.dmg);   // 顯示的是乘上關卡倍率後的數值
  const dmg = d.behavior === 'shooter' ? `彈幕 ${dv}（魔法）` : d.behavior === 'bomber' ? `爆炸 ${dv}` : `接觸 ${dv}`;
  const rows = [];
  if (CARDS[id]) rows.push({ icon: 'card_icon.webp', text: `<b>${CARDS[id].name}</b>${cardText(id)}（${cardSlotName(id)}）` });
  if (PET_BY_SOURCE[id]) { const pt = PETS[PET_BY_SOURCE[id]]; rows.push({ icon: eggIcon(PET_BY_SOURCE[id]), text: `<b>${pt.name}的蛋</b>每級${statText(pt.stat, pt.per)}` }); }
  return tipCard({ kind: 'mob', icon: sprTile(d.sprite, 'move', 'tci'), title: d.name, sub: `${ARCH_NAME[d.arch]}・一般敵人`,
    chips: [`生命 ${hp}`, `移速 ${d.speed}`, dmg, `經驗 ${d.exp}`], lines: [(MOB_NOTE[id] || ARCH_NOTE[d.arch]) + '。'], rows,
    foot: '生命每分鐘成長 12%；精英版生命 15 倍、傷害 1.5 倍。' });
}
function bossTip(name, id, time, isBoss, stage) {
  const d = id && ENEMIES[id], sub = `${isBoss ? '首領' : '小頭目'}・${time} 出場`;
  if (!d) return tipCard({ kind: 'lock', icon: '<span class="tci q">？</span>', title: name, sub: `${sub}・第 ${stage} 站`, foot: '這一站還沒開放，招式與數值之後才會有。' });
  const rows = isBoss
    ? [{ icon: 'equip_iron_sword.webp', text: '<b>永久裝備</b>必掉一件，至少精良' }, { icon: 'refine_stone.webp', text: '<b>精煉石</b>3 顆' }]
    : [{ icon: 'chest_gold.webp', text: '<b>免費寶箱</b>必掉' }, { icon: 'equip_iron_sword.webp', text: '<b>永久裝備</b>五成機率' }, { icon: 'refine_stone.webp', text: '<b>精煉石</b>1 顆' }, { icon: 'pickup_potion.webp', text: '<b>回復藥水</b>必掉' }];
  if (CARDS[id]) rows.push({ icon: 'card_icon.webp', text: `<b>${CARDS[id].name}</b>${isBoss ? '10%' : '5%'} 機率・${cardText(id)}（${cardSlotName(id)}）` });
  if (isBoss && PET_BY_SOURCE[id]) { const pt = PETS[PET_BY_SOURCE[id]]; rows.push({ icon: eggIcon(PET_BY_SOURCE[id]), text: `<b>${pt.name}的蛋</b>5% 機率・每級${statText(pt.stat, pt.per)}` }); }
  return tipCard({ kind: isBoss ? 'boss' : 'mini', icon: sprTile(d.sprite, 'move', 'tci'), title: d.name, sub,
    chips: [`生命 ${Math.round(d.hp * (STAGE_DATA[stage - 1] || STAGE_DATA[0]).hp).toLocaleString()}`, d.speed ? `移速 ${d.speed}` : '不會移動', `接觸 ${Math.round(d.damage * (STAGE_DATA[stage - 1] || STAGE_DATA[0]).dmg)}`, `經驗 ${d.exp}`],
    lines: BOSS_MOVES[id], rows, foot: '不會被牽引、擊退、定身；緩速效果減半。' });
}
function showJrTip(el) {
  if (!el || !jrTips[el.dataset.tip] || tipTouchBlocked()) return;
  const t = $('tip'), r = el.getBoundingClientRect();
  t.style.maxWidth = '';
  if (el.dataset.tipside === 'left' && r.left - 28 >= 250) t.style.maxWidth = Math.min(340, r.left - 28) + 'px';   // 左邊的空間不夠寬就把卡片縮窄
  const pg0 = el.dataset.tipside === 'page' && el.closest('.jr-page');
  if (pg0 && pg0.getBoundingClientRect().left - 14 >= 290) t.style.maxWidth = Math.min(372, pg0.getBoundingClientRect().left - 14) + 'px';
  t.innerHTML = jrTips[el.dataset.tip]; t.classList.remove('hidden');
  // 優先放在上面；放不下就放下面。左右不超出畫面。
  const w = t.offsetWidth, h = t.offsetHeight;
  const pg = el.dataset.tipside === 'page' && el.closest('.jr-page');
  if (pg) {   // 商人的貨：卡片貼著右頁的左緣往左放，貨架整個看得到
    const pr = pg.getBoundingClientRect();
    if (pr.left - w - 6 >= 4) { t.style.left = (pr.left - w - 6) + 'px'; t.style.top = clamp(clamp(r.top + r.height / 2 - h / 2, pr.top + 6, Math.max(pr.top + 6, pr.bottom - h - 6)), 8, Math.max(8, innerHeight - h - 8)) + 'px'; return; }
  }
  if (el.dataset.tipside === 'left' && r.left - w - 12 >= 8) {   // 屬性列：放在左邊，不蓋住上下的其他列
    t.style.left = (r.left - w - 12) + 'px'; t.style.top = clamp(r.top + r.height / 2 - h / 2, 8, innerHeight - h - 8) + 'px'; return;
  }
  t.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px';
  t.style.top = (r.top - h - 10 >= 8 ? r.top - h - 10 : Math.min(innerHeight - h - 8, r.bottom + 10)) + 'px';
}
$('panel').addEventListener('mouseover', ev => showJrTip(ev.target.closest('[data-tip]')));
$('panel').addEventListener('mouseout', ev => { const el = ev.target.closest('[data-tip]'); if (el && !el.contains(ev.relatedTarget)) hideTip(); });

// 遠征隊長：一路往巨獸體內深入的路線圖。
// 有一局打到一半（關掉網頁或斷線）：隊長先問要接續還是放棄，處理完才能看路線、再出發。
function openRunResume(run) {
  jrTips = {};
  const st = STAGES[run.stage || 0], ended = run.dead || run.won, d = diffClean(run.diff), score = diffScore(d);
  const when = new Date(run.at), pad = n => String(n).padStart(2, '0');
  const skills = Object.keys(run.skills).filter(id => SKILLS[id] && id !== 'talent').map(id => `<span class="chip">${SKILLS[id].name} Lv ${run.skills[id].level}</span>`).join('');
  const got = run.got || { equips: [], cards: [], eggs: [], stones: 0 };
  const lootN = got.equips.length + got.cards.length + got.eggs.length;
  journal('expedition', {
    npc: 'npc_captain', title: '遠征手札', quote: ended ? '「上一趟的結果還沒記下來。先把帳結了。」' : '「你上一趟走到一半就不見了。隊伍還在原地等你。」',
    note: `離開時間 <b>${when.getMonth() + 1}/${when.getDate()} ${pad(when.getHours())}:${pad(when.getMinutes())}</b>`,
    body: `<div class="rr"><div class="rr-photo">${jrPhoto(`${ASSET}stage_${(run.stage || 0) + 1}.jpg`, `第 ${(run.stage || 0) + 1} 站　${st.name}`, `<div class="stamp ${ended ? 'no' : 'ok'}">${run.won ? '已過關' : run.dead ? '倒下了' : '未完的一局'}</div>`)}</div>
      <div class="rr-info">
        <h5>這一局的進度</h5>
        <div class="rr-nums"><div><small>存活時間</small><b>${fmtTime(run.t)}</b></div><div><small>戰鬥等級</small><b>Lv ${run.P.level}</b></div><div><small>擊殺</small><b>${run.kills}</b></div><div><small>金幣</small><b>${Math.floor(run.gold)}</b></div></div>
        <h5>已經學到的技能</h5><div class="loots">${skills}</div>
        <h5>身上的戰利品</h5><div class="loots"><span class="chip">裝備、卡片、寵物蛋 ${lootN} 件</span><span class="chip"><img src="${ASSET}refine_stone.webp" alt="">精煉石 ${got.stones || 0}</span></div>
        <h5>蝕病濃度</h5><div class="loots"><span class="chip">${diffName(score)}</span>${Object.keys(DIFF).filter(k => d[k] > 1).map(k => `<span class="chip">${DIFF[k].label} ${diffVal(k, d[k])}</span>`).join('')}</div>
        <p class="jr-text">${ended ? '這一局已經分出勝負，只差結算。' : '接續會回到離開時的位置，敵人、掉在地上的東西和技能冷卻都照舊；回去後有 2 秒不會受傷。放棄則當成撤退，照常結算，戰利品保留。'}</p>
      </div></div>`,
    footLeft: ended ? '' : '<button class="btn alt" data-act="run-drop">放棄這一局（照常結算）</button>',
    foot: `<button class="btn sel ticket" data-act="run-resume">${ended ? '結算' : '接續'}<small>空白鍵</small></button>`,
  });
}
// 出發前調蝕病濃度的那一塊。拉桿拖動時只改數字，不重畫整頁（不然拖到一半就被打斷）。
// 每一站各記各的濃度：切到哪一站，拉桿就顯示那一站上次調的值；出發時用的也是那一站的。
function diffLoad(i) {
  SAVE.diffs = SAVE.diffs || {};
  if (!SAVE.diffs[0]) SAVE.diffs[0] = diffClean(SAVE.diff);   // 舊存檔原本只有一組，留給第 1 站
  if (!SAVE.diffs[i]) SAVE.diffs[i] = diffClean(null);
  SAVE.diff = SAVE.diffs[i] = diffClean(SAVE.diffs[i]);
}
function diffBlock() {
  diffLoad(jr.sel.expedition);
  const d = SAVE.diff, score = diffScore(d), stNo = jr.sel.expedition + 1;
  const rows = Object.keys(DIFF).map(k => `<label class="df-row" title="${DIFF[k].note}"><span>${DIFF[k].label}</span><input type="range" data-diff="${k}" min="1" max="${DIFF[k].max}" step="${DIFF[k].step}" value="${d[k]}"><b id="df-${k}">${diffVal(k, d[k])}</b></label>`).join('');
  return `<h5>第 ${stNo} 站的蝕病濃度（難度）<button class="df-reset" data-act="diff-reset">全部調回平常</button></h5>
    <div class="df"><div class="df-rows">${rows}</div>
    <div class="df-sum"><i id="df-name" class="lv${diffTone(score)}">${diffName(score)}</i><small id="df-rw">${diffRewardText(d).replace(/　/g, '<br>')}</small></div></div>
    <div id="df-tiers">${diffTiersHtml(score)}</div>`;
}
// 十階的階梯：目前在哪一階、還差幾分到下一階；滑鼠移到每一格看那一階的倍率。
function diffTiersHtml(score) {
  const t = diffTier(score), nx = DIFF_TIERS[t + 1], x = v => '×' + v;
  return `<p class="df-next">難度分 <b>${score}</b>${nx ? `　再 <b>${Math.round((nx.need - score) * 100) / 100}</b> 分升到「${nx.name}」（掉落 ${x(nx.drop)}、裝備 ${x(nx.equip)}、傳說率 ${(nx.legend * 100).toFixed(1)}%、經驗 ${x(nx.exp)}）` : '　已經是最高的濃度'}</p>`;
}
// 建議裝備分數那一行：濃度調高了，建議分數跟著變，並標出平常是多少。
function recCheck(st, score) {
  const d = st.open ? (SAVE.diffs && SAVE.diffs[STAGES.indexOf(st)]) || diffClean(null) : diffClean(null), need = recScore(st.score, d);
  return jrCheck(score >= need, `建議裝備分數 ${need}（你 ${score}）${need !== st.score ? `<small class="df-base">平常 ${st.score}・照目前的濃度估算</small>` : ''}`);
}
function diffRefresh() {
  const d = SAVE.diff, score = diffScore(d);
  const rc = $('df-rec'); if (rc) rc.innerHTML = recCheck(STAGES[jr.sel.expedition], gearBonus().score);
  for (const k in DIFF) { const el = $('df-' + k); if (el) el.textContent = diffVal(k, d[k]); }
  const nm = $('df-name'); if (nm) { nm.textContent = diffName(score); nm.className = 'lv' + diffTone(score); }
  const rw = $('df-rw'); if (rw) rw.innerHTML = diffRewardText(d).replace(/　/g, '<br>');
  const tr = $('df-tiers'); if (tr) tr.innerHTML = diffTiersHtml(score);
}
$('panel').addEventListener('input', ev => {
  const k = ev.target.dataset && ev.target.dataset.diff; if (!k || !DIFF[k]) return;
  SAVE.diff[k] = Number(ev.target.value); SAVE.diff = SAVE.diffs[jr.sel.expedition] = diffClean(SAVE.diff); diffRefresh();
});
// 放開拉桿時才存檔，並把焦點還回去，免得接著按上下鍵換站時連拉桿一起動。
$('panel').addEventListener('change', ev => { if (ev.target.dataset && ev.target.dataset.diff) { writeSave(); ev.target.blur(); } });
function openExpedition() {
  const pendingRun = readRun();
  TOWN.run = !!pendingRun;
  if (pendingRun) return openRunResume(pendingRun);
  jrTips = {};
  const i = jr.sel.expedition, st = STAGES[i], score = gearBonus().score;
  const clearedOf = k => k === 0 ? SAVE.cleared : k === 1 ? SAVE.cleared2 : k === 2 ? SAVE.cleared3 : k === 3 ? SAVE.cleared4 : k === 4 ? SAVE.cleared5 : k === 5 ? SAVE.cleared6 : false;
  const stateOf = (s, k) => s.open ? (clearedOf(k) ? ['已通關', 'ok'] : ['可前往', 'go']) : k === 5 && SAVE.cleared5 ? ['製作中', 'wip'] : ['未解鎖', 'lock'];
  const items = STAGES.map((s, k) => { const t = stateOf(s, k); return { icon: `<b class="stop">${k + 1}</b>`, name: s.name, sub: `${s.part}　建議 Lv ${s.level[0]}–${s.level[1]}`, tag: t[0], tagCls: t[1], dim: !s.open }; });
  const state = stateOf(st, i);
  const stamp = state[1] === 'ok' ? '<div class="stamp ok">已通關</div>' : state[1] === 'go' ? '' : `<div class="stamp no">${state[0]}</div>`;
  const tile = (name, sprite, sub, cls, tip) => `<div class="tile ${cls || ''}"${tipKey(tip)}>${sprite ? sprTile(sprite) : '<span class="spr q">？</span>'}<b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const bosses = st.minis.map(m => tile(m[0], m[2], `小頭目・${m[1]}`, '', bossTip(m[0], m[2], m[1], false, i + 1))).join('') + tile(st.boss[0], st.boss[1], `首領・${st.bossTime}`, 'boss', bossTip(st.boss[0], st.boss[1], st.bossTime, true, i + 1));
  const mobs = st.mobs.map((m, k) => tile(m[0], m[1], '', 'sm', mobTip(m[0], m[1], k, i + 1))).join('');
  const petTip = id => {
    const pt = PETS[id], own = SAVE.pets[id];
    return petTipCard(id);
  };
  const pets = st.pets ? st.pets.map(id => `<img class="loot" src="${ASSET + PETS[id].icon}"${tipKey(petTip(id))} alt="">`).join('') : `<span class="chip"${tipKey(tipCard({ kind: 'lock', icon: `<img class="tci" src="${ASSET}pet_egg.webp" alt="">`, title: '這一站的寵物', sub: `第 ${i + 1} 站`, lines: [st.petNames], foot: '這一站還沒開放。' }))}>${st.petNames}</span>`;
  const lootCard = (icon, title, sub, lines, rowsTitle, rows) => tipCard({ kind: 'item', icon: `<img class="tci" src="${ASSET + icon}" alt="">`, title, sub, lines, rowsTitle, rows: rows.map(t => ({ text: t })) });
  const lootTips = {
    equip: lootCard('equip_iron_sword.webp', `第 ${st.tier} 階永久裝備`, '局外養成・永久保留', [`基礎數值是第 1 階的 ${TIER_MULT[st.tier]} 倍。`, '24 種基底、六種品階，掉落時隨機。', '卡槽數量也是隨機的：品階越高越多；武器最多 4 個，其餘部位最多 2 個。'], '掉落機率', ['<b>一般敵人</b>0.05%', '<b>精英怪</b>15%', '<b>小頭目</b>50%', '<b>首領</b>必掉，至少精良']),
    card: lootCard('card_icon.webp', '怪物卡片', '插在裝備的卡槽裡生效', ['每種敵人各一張，每張卡只能插在指定部位的裝備上。', '可以免費拆下換到別件同部位的裝備；同名的卡片最多 3 張有效。'], '掉落機率', ['<b>一般敵人</b>0.02%', '<b>精英版</b>2%', '<b>小頭目</b>5%', '<b>首領</b>10%']),
    stone: lootCard('refine_stone.webp', '精煉石', '找鐵匠精煉裝備時用', ['每精煉一次消耗 1 顆。'], '來源', ['<b>一般敵人</b>0.02%', '<b>精英怪、小頭目</b>必掉 1 顆', '<b>首領</b>必掉 3 顆', '<b>分解稀有以上的裝備</b>1 顆']),
    egg: lootCard('pet_egg.webp', '寵物蛋', '結算時孵化', ['由對應的敵人掉落。', '已經有的寵物再拿到蛋，換成 200 金幣。'], '掉落機率', ['<b>一般敵人</b>0.01%', '<b>精英版</b>1%', '<b>首領</b>5%']),
  };
  journal('expedition', {
    npc: 'npc_captain', title: '遠征手札', quote: '「準備好了就出發。病灶不會等人。」', route: true, listTitle: '路線：從背脊到心臟',
    note: `裝備分數 <b>${score}</b>　基礎 Lv <b>${SAVE.baseLv}</b>`, items,
    page: `${jrPhoto(`${ASSET}stage_${i + 1}.jpg`, `第 ${i + 1} 站　${st.name}`, stamp, st.open ? '' : 'locked')}
      <p class="jr-text">${st.note}</p>
      <div class="jr-checks">${jrCheck(SAVE.baseLv >= st.level[0], `建議基礎等級 ${st.level[0]}–${st.level[1]}（你 Lv ${SAVE.baseLv}）`)}<span id="df-rec">${recCheck(st, score)}</span></div>
      ${st.open ? diffBlock() : ''}
      <h5>頭目</h5><div class="tiles">${bosses}</div>
      <h5>會遇到的敵人</h5><div class="tiles">${mobs}</div>
      <h5>戰利品</h5><div class="loots"><span class="chip"${tipKey(lootTips.equip)}>第 ${st.tier} 階永久裝備</span><span class="chip"${tipKey(lootTips.card)}><img src="${ASSET}card_icon.webp" alt="">怪物卡片</span><span class="chip"${tipKey(lootTips.stone)}><img src="${ASSET}refine_stone.webp" alt="">精煉石</span><span class="chip"${tipKey(lootTips.egg)}><img src="${ASSET}pet_egg.webp" alt="">寵物蛋</span>${pets}</div>`,
    foot: st.open ? '<button class="btn sel ticket" data-act="depart">出發<small>空白鍵</small></button>' : `<button class="btn ticket" disabled>${state[0]}<small>${state[1] === 'wip' ? '這一站還在製作' : '先通關前一站'}</small></button>`,
  });
}

// 鐵匠：六項永久強化，加上通往精煉台的入口。
const PERM_ICON = { attack: 'icon_passive_sharpen.webp', hp: 'icon_passive_tough.webp', speed: 'icon_passive_swift.webp', pickup: 'icon_passive_magnet.webp', fortune: 'item_coin.webp', reroll: 'talent_affinity.webp' };
function openSmith() {
  const ids = Object.keys(PERM), i = jr.sel.smith;
  const items = ids.map(id => { const lv = SAVE.perm[id]; return { icon: `<img src="${ASSET + PERM_ICON[id]}" alt="">`, name: PERM[id].name, sub: PERM[id].per, tag: lv >= PERM_MAX ? '滿階' : `+${lv}`, tagCls: lv >= PERM_MAX ? 'ok' : '' }; });
  items.push({ icon: `<img src="${ASSET}refine_stone.webp" alt="">`, name: '精煉裝備', sub: '把裝備敲到 +10', tag: `石 ${SAVE.stones}`, tagCls: 'go' });
  let page, foot;
  if (i < ids.length) {
    const id = ids[i], d = PERM[id], lv = SAVE.perm[id], max = lv >= PERM_MAX, price = max ? 0 : PERM_COST, ok = !max && SAVE.gold >= price;
    const pips = PERM_RATE.map((rt, k) => `<i class="${k < lv ? 'on' : k === lv ? 'next' : ''} ${k >= PERM_DROP_FROM ? 'risk' : ''}">+${k + 1}<br>${Math.round(rt * 100)}%</i>`).join('');
    page = `<div class="jr-hero"><img src="${ASSET + PERM_ICON[id]}" alt=""><div><h2>${d.name}　+${lv}</h2><p>${d.per}，共 ${PERM_MAX} 階</p></div></div>
      <h5>進度（格子裡是敲到那一階的成功率；紅色的失敗會退 1 階）</h5><div class="pips big rate">${pips}</div>
      <div class="jr-compare"><div><small>目前</small><b>${lv ? d.total(lv) : '尚未強化'}</b></div><span>➜</span><div><small>下一階</small><b>${max ? '已經滿階' : d.total(lv + 1)}</b></div></div>
      ${max ? '' : `<div class="jr-checks">${jrCheck(ok, `金幣 ${SAVE.gold}（每敲一次 ${PERM_COST}）`)}<div class="jr-check"><b class="${PERM_RATE[lv] >= 1 ? 'yes' : 'no'}">${PERM_RATE[lv] >= 1 ? '✔' : '！'}</b>這一次成功率 ${Math.round(PERM_RATE[lv] * 100)}%${PERM_RATE[lv] >= 1 ? '' : lv >= PERM_DROP_FROM ? '，失敗會退到 +' + (lv - 1) : '，失敗不會退階'}</div></div>`}
      ${jr.permMsg ? `<p class="msg">${jr.permMsg}</p>` : ''}
      <p class="jr-text">永久強化對每一局都有效。每敲一次固定 ${PERM_COST} 金幣，不管成功或失敗都會扣；+1～+3 必定成功，之後越來越難，敲 +8、+9、+10 失敗會退 1 階。</p>`;
    foot = `<button class="btn ${ok ? 'sel' : ''} ticket" data-act="perm" data-arg="${id}" ${ok ? '' : 'disabled'}>${max ? '已滿階' : `敲一次　${price} 金幣`}<small>${max ? '' : ok ? '空白鍵' : '金幣不夠'}</small></button>`;
  } else {
    const worn = SLOTS.filter(sl => findItem(SAVE.equipped[sl.id])).length;
    page = `<div class="jr-hero slim"><img src="${ASSET}refine_stone.webp" alt=""><div><h2>精煉裝備</h2><p>花金幣與精煉石，把永久裝備從 +0 敲到 +10</p></div></div>
      <div class="jr-checks">${jrCheck(SAVE.bag.length > 0, `背包裡有 ${SAVE.bag.length} 件裝備（穿著 ${worn} 件）`)}${jrCheck(SAVE.stones > 0, `精煉石 ${SAVE.stones} 顆（每次消耗 1 顆）`)}</div>
      <h5>成功率</h5><div class="pips big rate">${REFINE_RATE.map((r, k) => `<i class="${r < 1 ? 'risk' : 'on'}">+${k + 1}<br>${Math.round(r * 100)}%</i>`).join('')}</div>
      <p class="jr-text">每 +1，裝備的基礎數值多 5%。+5 起可能失敗：失敗退 1 級，最低退到 +4，裝備和插著的卡片都不會壞。</p>
      <h5>身上的裝備（點一件直接拿去精煉）</h5><div class="sm-worn">${SLOTS.map(sl => {
        const it = findItem(SAVE.equipped[sl.id]);
        if (!it) return `<div class="sm-it none"><span class="noimg"></span><span><b>（空）</b><i>${sl.name}</i></span></div>`;
        const max = it.refine >= 10, can = !max && SAVE.gold >= refineCost(it) && SAVE.stones >= 1;
        return `<button class="sm-it ${can ? 'can' : ''}" data-act="smith-item" data-arg="${it.uid}"${tipKey(itemTip(it))}><img src="${ASSET + gearIcon(it)}" alt="" style="border-color:${TIERS[it.q].color}"><em>+${it.refine}</em>
          <span><b style="color:${TIERS[it.q].color}">${baseName(it)}</b><i>${max ? '已經 +10' : `${sl.name}・${Math.round(REFINE_RATE[it.refine] * 100)}%・${refineCost(it)} 金`}</i></span></button>`;
      }).join('')}</div>`;
    foot = '<button class="btn sel ticket" data-act="shop-refine">打開精煉台<small>空白鍵</small></button>';
  }
  journal('smith', { npc: 'npc_smith', title: '鐵匠的帳本', quote: '「爐子燒起來了。要練基本功，還是把裝備敲得更硬？」', listTitle: '工作項目', leftCls: 'compact', pageCls: 'fit', note: `金幣 <b>${SAVE.gold}</b>　精煉石 <b>${SAVE.stones}</b>`, items, page, foot });
}
const openShop = openSmith;

// 寵物管理員：四隻寵物的照護紀錄。
function openPets() {
  jrTips = {};
  const ids = Object.keys(PETS), id = ids[jr.sel.pets], d = PETS[id], own = SAVE.pets[id];
  const items = ids.map(k => { const o = SAVE.pets[k]; return { icon: `<img src="${ASSET + (o ? petIcon(k) : eggIcon(k))}" alt="">`, name: o ? petName(k) : '？？？', sub: o ? `Lv ${petLevel(o.aff)}　${statText(PETS[k].stat, petValue(k))}` : `蛋由「${PETS[k].fromName}」掉落`, tag: SAVE.pet === k ? '出戰中' : o ? '' : '未取得', tagCls: SAVE.pet === k ? 'ok' : 'lock', dim: !o, tip: petTipCard(k) }; });
  // 每站 4 隻排成一排（6 排放得下，不用捲）；選到的那一格加橘框，出戰中的掛綠牌，沒拿到的是灰底的蛋。
  let listHtml = '';
  for (let st = 0; st * 4 < ids.length; st++) {
    listHtml += `<div class="pt-row"><em>${st + 1}<small>站</small></em>` + ids.slice(st * 4, st * 4 + 4).map((k, j) => { const o = SAVE.pets[k], i = st * 4 + j;
      return `<button class="pt-cell ${i === jr.sel.pets ? 'on' : ''} ${o ? '' : 'dim'}" data-act="jr-sel" data-arg="${i}"${tipKey(items[i].tip)}><img src="${ASSET + (o ? petIcon(k) : eggIcon(k))}" alt="">${o ? `<i>Lv ${petLevel(o.aff)}</i>` : ''}${o && petEvo(k) ? `<s>${'★'.repeat(petEvo(k))}</s>` : ''}${o && petCanEvolve(k) ? '<b class="pt-up">可進化</b>' : ''}${SAVE.pet === k ? '<u>出戰</u>' : ''}</button>`; }).join('') + '</div>';
  }
  const got = ids.filter(k => SAVE.pets[k]).length;
  let page, foot;
  if (own) {
    const lv = petLevel(own.aff), next = PET_AFF[lv], prev = PET_AFF[lv - 1], active = SAVE.pet === id;
    const evo = petEvo(id), maxed = evo >= PET_EVO_MAX, can = petCanEvolve(id), cost = PET_EVO_COST[evo], sv = v => statText(d.stat, v).replace(STATS[d.stat].label + ' ', '');
    // 進化：三個階段各一格（名字與滿級時的加成），現在在哪一格就亮哪一格；親密度滿了才能按。
    const evoHtml = `<h5>進化</h5><div class="pips big rate pt-evo">${PET_EVO_TAG.map((tg, k) => `<i class="${k <= evo ? 'on' : ''}"><img src="${ASSET + petIcon(id, k)}" alt="">${tg}${k ? ' ' + '★'.repeat(k) : ''}<br><b>${petName(id, k)}</b><br>滿級 ${sv(petValue(id, k, 5))}</i>`).join('')}</div>
      ${maxed ? '<p class="jr-text">已經是完全體，不能再進化了。</p>'
    : `<p class="jr-text">${can ? `親密度滿了！` : `親密度滿（Lv 5）之後，`}可以花 <b>${cost}</b> 金幣進化成「<b>${petName(id, evo + 1)}</b>」：進化後親密度從頭累積，但 1 級的加成就有 <b>${sv(petValue(id, evo + 1, 1))}</b>，不會比現在低。</p>
        <button class="btn small ${can && SAVE.gold >= cost ? 'sel' : ''}" data-act="pet-evo" data-arg="${id}" ${can && SAVE.gold >= cost ? '' : 'disabled'}>${!can ? '親密度還沒滿' : SAVE.gold < cost ? `金幣不夠（要 ${cost}）` : `進化（${cost} 金幣）`}</button>`}`;
    page = `<div class="jr-hero pet"><img src="${ASSET + petIcon(id)}" alt=""><div><h2>${petName(id)}　Lv ${lv}${evo ? `　<span class="pt-star">${'★'.repeat(evo)}</span>` : ''}</h2><p>${d.fromName}的${PET_EVO_TAG[evo]}。不會攻擊也不會受傷，只是陪著你。</p></div></div>
      <h5>親密度（帶牠出戰，每存活 1 分鐘 +1）</h5>
      <div class="jr-bar"><i style="width:${next ? Math.min(100, (own.aff - prev) / (next - prev) * 100) : 100}%"></i><span>${own.aff}${next ? ` / ${next}` : maxed ? '　已滿級' : '　已滿・可以進化'}</span></div>
      <h5>各等級的加成</h5><div class="pips big rate">${PET_AFF.map((a, k) => `<i class="${k < lv ? 'on' : ''}">Lv ${k + 1}<br>${sv(petValue(id, evo, k + 1))}</i>`).join('')}</div>
      <p class="jr-text">目前加成：<b>${statText(d.stat, petValue(id))}</b>。每局只能帶一隻出戰。</p>
      ${evoHtml}`;
    foot = `<button class="btn sel ticket" data-act="pet-set" data-arg="${active ? '' : id}">${active ? '讓牠休息' : '帶牠出戰'}<small>空白鍵</small></button>`;
  } else {
    page = `<div class="jr-hero pet egg"><img src="${ASSET + eggIcon(id)}" alt=""><div><h2>還沒孵出來</h2><p>這一頁還是空白的。</p></div></div>
      <div class="jr-checks">${jrCheck(false, `蛋由「${d.fromName}」掉落，精英版的機率比較高`)}</div>
      <p class="jr-text">拿到蛋之後，結算時就會孵化。已經有的寵物再拿到蛋，會換成 200 金幣。</p>`;
    foot = '<button class="btn ticket" disabled>尚未取得<small>先去找蛋</small></button>';
  }
  journal('pets', { npc: 'npc_keeper', title: '寵物照護紀錄', quote: '「牠們原本很親人的，是蝕病讓牠們變了樣。幼體還來得及。」', listTitle: `各站的幼體　已孵化 ${got} / ${ids.length}`, note: `出戰：<b>${SAVE.pet ? PETS[SAVE.pet].name : '沒有'}</b>`, items, listHtml, page, foot, leftCls: 'pets', pageCls: 'fit' });
}

// 觀星人：星座（stars.js）。左邊是 20 張星圖，右頁是效果、試煉條件；通過試煉就綁在這個角色身上。
function openStars() {
  jrTips = {};
  const id = STAR_IDS[jr.sel.stars], d = STARS[id], mine = SAVE.star === id, open = starOpen();
  const cell = (k, i) => `<button class="st-cell ${i === jr.sel.stars ? 'on' : ''} ${STARS[k].soon ? 'dim' : ''}" data-act="jr-sel" data-arg="${i}"><img src="${starImg(k, 46, !!STARS[k].soon)}" alt=""><span>${STARS[k].name}</span>${SAVE.star === k ? '<u>綁定</u>' : ''}</button>`;
  const grid = g => `<div class="sg-grid">${STAR_IDS.map((k, i) => STARS[k].group === g ? cell(k, i) : '').join('')}</div>`;
  const listHtml = grid('z') + '<h4>星野八座</h4>' + grid('s');
  let page, foot;
  const hero = `<div class="jr-hero star"><img src="${starImg(id, 104, !!d.soon)}" alt=""><div><h2>${d.name}</h2><p>${d.group === 'z' ? '黃道十二宮' : '星野八座'}${mine ? '・<b>已經綁定在這個角色身上</b>' : ''}</p></div></div>`;
  if (d.soon) {
    page = `${hero}<h5>預定的效果</h5><p class="jr-text"><b>${d.soon}</b></p>
      <p class="jr-text">「這一片的星光還很暗，我的望遠鏡還在校準。再等等。」<br>這個星座之後才會開放。</p>`;
    foot = '<button class="btn ticket" disabled>尚未開放<small>星光還很暗</small></button>';
  } else {
    const tiers = [0, 1, 2, 3, 4].map(k => `<i class="${k === 0 ? 'on' : ''}">第 ${k + 1} 階<br>${d.short(starValue(id, k))}</i>`).join('');
    page = `${hero}<h5>星座效果</h5><p class="jr-text"><b>${d.text(starValue(id, 0))}</b></p>
      <div class="pips big rate">${tiers}</div>
      <p class="jr-text">綁定後放在上方第 5 格，每一局從第 1 階開始；開寶箱有機會出現「星座升階」，升上去的只在那一局有效。</p>
      <h5>試煉副本</h5>
      <div class="jr-checks">${jrCheck(open, `基礎等級 ${STAR_LEVEL}（現在 Lv ${SAVE.baseLv}）`)}${jrCheck(!SAVE.star || mine, mine ? '已經通過試煉' : SAVE.star ? `身上已經有${STARS[SAVE.star].name}，要先放棄才能挑戰別的` : '身上還沒有星座')}</div>
      <p class="jr-text">條件：<b>${d.trial.text}</b>。限時 ${fmtTime(d.trial.time || TRIAL_TIME)}，${(d.trial.cards || TRIAL_CARDS) > 1 ? `開場先選 ${(d.trial.cards || TRIAL_CARDS) - 1} 張卡` : '開場不選卡'}；不帶寵物，不結算經驗、金幣與戰利品，失敗沒有損失，可以一直重來。</p>`;
    foot = mine ? `<button class="btn ticket ${jr.starDrop ? 'warn' : ''}" data-act="star-drop">${jr.starDrop ? '確定放棄？再按一次' : '放棄這個星座'}<small>${jr.starDrop ? '之後要重新通過試煉' : '第 5 格會空出來'}</small></button>`
      : `<button class="btn ${open && !SAVE.star ? 'sel' : ''} ticket" data-act="star-trial" ${open && !SAVE.star ? '' : 'disabled'}>${!open ? `基礎等級 ${STAR_LEVEL} 開放` : SAVE.star ? '先放棄身上的星座' : '開始試煉'}<small>${open && !SAVE.star ? '空白鍵' : ''}</small></button>`;
  }
  journal('stars', { npc: 'npc_stargazer', title: '觀星人的星圖', quote: '「牠的身體裡看不到天，但星星還記得你。」', listTitle: '黃道十二宮', note: `綁定：<b>${SAVE.star && STARS[SAVE.star] ? STARS[SAVE.star].name : '沒有'}</b>`, items: [], listHtml, page, foot, leftCls: 'pets', pageCls: 'fit' });
}

// 長老：嶽的三段故事，加上二轉。
// 長老轉職頁上每個職業自己的文字：q 長老說的話、gain 轉職之後多了什麼。
const JOB_TEXT = {
  spellblade: {
    q2: '「兩條路都走的人，常常兩邊都走不遠。讓我看看你走了多遠。」', q3: '「劍和魔你都握住了。接下來要學的，是讓它們不再打架。」',
    gain2: '特性強化：物理與魔法的交替加成可以同時存在（不會用掉，時間到才消失）；範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：雙刃流、元素流、劍墓流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：交替加成再提高，攻擊速度、吟唱速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「極光斬」（天魔流）、「元素風暴」（天元流），輔助「魔劍結界」（天塚流），被動「魔劍心」<br>開放三轉的三個天賦分支：天魔流、天元流、天塚流（職業等級 51 到 75 的 25 點）<br>可以穿戴雙極劍魔專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  thief: {
    q2: '「拿得走的東西都不值錢。讓我看看你留下了什麼。」', q3: '「你已經什麼都偷得到了。接下來要想的，是什麼不該偷。」',
    gain2: '特性強化：撿到的金幣更多；撿到金幣時有機率對周圍敵人造成傷害；範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：飛鉤流、詭計流、豪賭流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：金幣與掉落加成再提高，攻擊速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「旋鉤亂舞」（天鉤流）、「爆破陷阱」（天機流），輔助「障眼煙」（天財流），被動「盜心」<br>開放三轉的三個天賦分支：天鉤流、天機流、天財流（職業等級 51 到 75 的 25 點）<br>可以穿戴千面大盜專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  engineer: {
    q2: '「機器不會累，可是做機器的人會。讓我看看你為它熬了多少夜。」', q3: '「你做的東西已經比你強了。接下來要想的，是它該聽誰的。」',
    gain2: '特性強化：自動砲塔可以同時存在兩座；範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：要塞流、爆破流、僚機流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：自動砲塔傷害再提高，吟唱速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「軌道砲」（天砲流）、「地毯轟炸」（天爆流），輔助「力場發生器」（天翼流），被動「機心」<br>開放三轉的三個天賦分支：天砲流、天爆流、天翼流（職業等級 51 到 75 的 25 點）<br>可以穿戴精工總技師專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  knight: {
    q2: '「站得住不算什麼。讓我看看你身後護住了誰。」', q3: '「你已經是一面牆了。接下來要學的，是當一扇門。」',
    gain2: '特性強化：受傷反彈的傷害提高，並把周圍的敵人擊退；最大生命加成提高到 +15%、防禦加成提高到 +9；範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：鐵棘流、崩岳流、突騎流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：反彈傷害再提高，最大生命加成提高到 +25%、防禦加成提高到 +12，範圍 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「鋼棘陣」（天棘流）、「隕鎚」（天震流），輔助「鐵壁陣」（天馳流），被動「鐵心」<br>開放三轉的三個天賦分支：天棘流、天震流、天馳流（職業等級 51 到 75 的 25 點）<br>可以穿戴鐵城守將專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  warlock: {
    q2: '「詛咒別人的人，自己也背著一份。讓我看看你背了多少。」', q3: '「你的咒已經沒有解不開的了。接下來要學的，是為誰而下。」',
    gain2: '特性強化：詛咒可以疊加（最多 3 層），傳染範圍加大，傳染時連同層數一起傳；範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：疫病流、冤魂流、腐土流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：詛咒傷害 +20%，吟唱速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「萬咒」（天疫流）、「鬼門」（天怨流），輔助「咒域」（天穢流），被動「咒心」<br>開放三轉的三個天賦分支：天疫流、天怨流、天穢流（職業等級 51 到 75 的 25 點）<br>可以穿戴萬咒巫祝專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  paladin: {
    q2: '「光不是用來照亮自己的。讓我看看你把它帶到了哪裡。」', q3: '「你守住了很多人。接下來要學的，是連守不住的也不放下。」',
    gain2: '特性強化：天生護盾的上限提高到最大生命的 14%；護盾被打破的神聖爆炸後回復 3% 生命；範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：輝盾流、審判流、淨域流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：護盾上限提高到最大生命的 18%，護盾回復速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「聖裁」（天光流）、「天罰之錘」（天罰流），輔助「曙光庇護」（天佑流），被動「聖心」<br>開放三轉的三個天賦分支：天光流、天罰流、天佑流（職業等級 51 到 75 的 25 點）<br>可以穿戴曙光聖衛專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  monk: {
    q2: '「拳頭硬不稀奇。讓我看看你為了什麼出拳。」', q3: '「你的拳已經打得碎石頭了。接下來要練的，是收得住。」',
    gain2: '特性強化：連續擊殺累積鬥氣，滿 30 就放出一次範圍衝擊波；範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：迅拳流、真氣流、剛體流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：鬥氣累積快 50%，攻擊速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「流星拳」（天拳流）、「氣海」（天勁流），輔助「鬥氣圈」（天剛流），被動「拳心」<br>開放三轉的三個天賦分支：天拳流、天勁流、天剛流（職業等級 51 到 75 的 25 點）<br>可以穿戴裂空拳聖專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  berserker: {
    q2: '「流血不算勇敢。讓我看看你流了血之後還站在哪裡。」', q3: '「你已經不怕痛了。接下來要學的，是知道什麼時候該怕。」',
    gain2: '特性強化：見底時的傷害加成提高到 +50%；生命低於一半時吸血 +3%，範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：赤血流、狂嵐流、碎岩流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：見底時的傷害加成提高到 +60%，攻擊速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「血祭」（天怒流）、「擲斧」（天旋流），輔助「戰意領域」（天裂流），被動「戰心」<br>開放三轉的三個天賦分支：天怒流、天旋流、天裂流（職業等級 51 到 75 的 25 點）<br>可以穿戴裂天鬥士專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  necro: {
    q2: '「死去的不會說謊。讓我看看它們為什麼願意跟著你。」', q3: '「你已經叫得動亡者了。接下來要學的，是讓它們安息。」',
    gain2: '特性強化：亡靈僕從的數量上限 +1，僕從消失時會爆炸；範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：冥軍流、白骨流、腐朽流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：僕從數量上限再 +1、傷害 +20%，吟唱速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「亡者行軍」（天冥流）、「骨之雨」（天骸流），輔助「死域」（天葬流），被動「冥心」<br>開放三轉的三個天賦分支：天冥流、天骸流、天葬流（職業等級 51 到 75 的 25 點）<br>可以穿戴冥府祭司專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  bladesaint: {
    q2: '「刀快不算本事。讓我看看你一路上砍過什麼。」', q3: '「你的刀已經比念頭還快了。接下來要練的，是不出刀的時候。」',
    gain2: '特性強化：攻擊速度的疊加上限提高到 15 層；疊滿時普攻多放一道劍氣，範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：疾刃流、拔刀流、繚亂流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：疊加上限提高到 20 層，範圍 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「千刃」（天刃流）、「斷空」（天斬流），輔助「刃舞陣」（天舞流），被動「刀心」<br>開放三轉的三個天賦分支：天刃流、天斬流、天舞流（職業等級 51 到 75 的 25 點）<br>可以穿戴無想刀客專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  chrono: {
    q2: '「時間誰都留不住。讓我看看你把它花在了哪裡。」', q3: '「你已經能讓一切停下來。接下來要學的，是讓它繼續走。」',
    gain2: '特性強化：定時的緩速升級成定身 0.6 秒（頭目不會被定身），範圍 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：靜止流、光陰流、虛空流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：定身延長到 1 秒，範圍 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「時之牢」（天止流）、「時光洪流」（天瞬流），輔助「時緩領域」（天淵流），被動「時心」<br>開放三轉的三個天賦分支：天止流、天瞬流、天淵流（職業等級 51 到 75 的 25 點）<br>可以穿戴刻時者專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  assassin: {
    q2: '「沒人看見你，不代表你沒走過。讓我看看你的腳印。」', q3: '「你已經藏得夠好了。接下來要學的，是藏起殺意。」',
    gain2: '特性強化：擊殺敵人後的下一次攻擊必定爆擊，爆擊傷害加成提高到 12%，攻擊速度與範圍各 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：絕命流、蝕毒流、幻身流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：爆擊傷害加成提高到 20%，攻擊速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「影葬」（天殺流）、「毒牙亂舞」（天毒流），輔助「夜幕」（天影流），被動「影心」<br>開放三轉的三個天賦分支：天殺流、天毒流、天影流（職業等級 51 到 75 的 25 點）<br>可以穿戴幽夜行者專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  swordsman: {
    q2: '「光有力氣不夠。要讓我看見你走過的路。」', q3: '「劍已經夠利了。接下來要磨的，是握劍的那顆心。」',
    gain2: '特性強化：傷害加成提高到 15%，攻擊速度與範圍各 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：暴風流、破空流、不動流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：傷害加成提高到 20%，攻擊速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「天嵐」（天嵐流）、「天墜劍」（天劍流），輔助「劍域」（天盾流），被動「劍心」<br>開放三轉的三個天賦分支：天嵐流、天劍流、天盾流（職業等級 51 到 75 的 25 點）<br>可以穿戴破軍劍客專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  mage: {
    q2: '「咒語背得再熟，也要懂得什麼時候該停手。讓我看看你走過的路。」', q3: '「魔力你已經夠多了。接下來要學的，是讓它安靜下來。」',
    gain2: '特性強化：技能範圍加成提高到 20%，吟唱速度與範圍各 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：烈焰流、寒霜流、奔雷流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：技能範圍加成提高到 25%，吟唱速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「天火」（天火流）、「天雷」（天雷流），輔助「冰域」（天霜流），被動「魔心」<br>開放三轉的三個天賦分支：天火流、天霜流、天雷流（職業等級 51 到 75 的 25 點）<br>可以穿戴賢者專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
  ranger: {
    q2: '「箭射得再快，也要知道該往哪裡射。讓我看看你走過的路。」', q3: '「弓已經拉得夠滿了。接下來要練的，是放箭之前的那一口氣。」',
    gain2: '特性強化：移動中的傷害加成提高到 15%，所有的箭多穿透 1 個敵人，攻擊速度與範圍各 +5%<br>可以抽到天賦解鎖的奧義卡；一轉的天賦與配點全部保留<br>開放二轉的三個天賦分支：疾羽流、穿雲流、隕雨流（職業等級 21 到 50 的 30 點）',
    gain3: '特性強化：移動中的傷害加成提高到 20%，攻擊速度與範圍各 +10%，所有終極技觸發加快 10%<br>專屬技能會出現在三選一：主動「追風箭」（天羽流）、「穹光矢」（天穹流），輔助「星隕陣」（天隕流），被動「弓心」<br>開放三轉的三個天賦分支：天羽流、天穹流、天隕流（職業等級 51 到 75 的 25 點）<br>可以穿戴穿雲獵手專屬的「天裝」（第 5、6 關掉落，共 5 件，有套裝效果）',
  },
};
const ELDER_TOPICS = [['行走的巨獸', 'title_background.webp'], ['蝕病', 'stage_6.jpg'], ['生病的共生者', 'stage_1.jpg']];
function openElder() {
  const i = jr.sel.elder, lines = NPCS.find(n => n.id === 'elder').lines;
  const items = ELDER_TOPICS.map((t, k) => ({ icon: `<b class="stop">${'壹貳參'[k]}</b>`, name: t[0], sub: '長老口述' }));
  items.push({ icon: `<img src="${ASSET}portrait_${clsDef().keys[1]}.webp" alt="">`, name: `二轉：${clsDef().job2.name}`, sub: '只能做一次', tag: SAVE.job2 ? '已轉職' : job2Checks().every(c => c.ok) ? '可轉職' : '', tagCls: SAVE.job2 ? 'ok' : 'go' });
  items.push({ icon: `<img src="${ASSET}portrait_${clsDef().keys[2]}.webp" alt="">`, name: `三轉：${clsDef().job3.name}`, sub: '只能做一次', tag: SAVE.job3 ? '已轉職' : job3Checks().every(c => c.ok) ? '可轉職' : '', tagCls: SAVE.job3 ? 'ok' : 'go' });
  let page, foot = '';
  if (i < ELDER_TOPICS.length) {
    page = `${jrPhoto(ASSET + ELDER_TOPICS[i][1], ELDER_TOPICS[i][0])}<p class="jr-text story">${lines[i]}</p>`;
  } else if (i === ELDER_TOPICS.length) {
    const checks = job2Checks(), ok = checks.every(c => c.ok);
    const gain = Object.keys(clsDef().job2.attrs).map(k => `${ATTR_NAMES[k]} +${clsDef().job2.attrs[k]}`).join('、');
    page = `<div class="jr-hero pet"><img src="${ASSET}portrait_${clsDef().keys[1]}.webp" alt=""><div><h2>${clsDef().tiers[0]} ➜ ${clsDef().job2.name}</h2><p>${JOB_TEXT[heroClass()].q2}</p></div>${SAVE.job2 ? '<div class="stamp ok inline">已轉職</div>' : ''}</div>
      <h5>條件</h5><div class="jr-checks">${checks.map(c => jrCheck(SAVE.job2 || c.ok, c.text)).join('')}</div>
      <h5>轉職之後</h5><p class="jr-text">${gain}<br>外觀換成${clsDef().job2.name}<br>${JOB_TEXT[heroClass()].gain2}</p>`;
    foot = SAVE.job2 ? '<button class="btn ticket" disabled>已經轉職<small>這條路沒有回頭</small></button>'
      : `<button class="btn ${ok ? 'sel' : ''} ticket" data-act="job2-do" ${ok ? '' : 'disabled'}>${ok ? `轉職為${clsDef().job2.name}` : '條件還沒達成'}<small>${ok ? '空白鍵' : ''}</small></button>`;
  } else {
    const checks = job3Checks(), ok = checks.every(c => c.ok);
    const gain = Object.keys(clsDef().job3.attrs).map(k => `${ATTR_NAMES[k]} +${clsDef().job3.attrs[k]}`).join('、');
    page = `<div class="jr-hero pet"><img src="${ASSET}portrait_${clsDef().keys[2]}.webp" alt=""><div><h2>${clsDef().job2.name} ➜ ${clsDef().job3.name}</h2><p>${JOB_TEXT[heroClass()].q3}</p></div>${SAVE.job3 ? '<div class="stamp ok inline">已轉職</div>' : ''}</div>
      <h5>條件</h5><div class="jr-checks">${checks.map(c => jrCheck(SAVE.job3 || c.ok, c.text)).join('')}</div>
      <h5>轉職之後</h5><p class="jr-text">${gain}<br>外觀換成${clsDef().job3.name}<br>${JOB_TEXT[heroClass()].gain3}</p>`;
    foot = SAVE.job3 ? '<button class="btn ticket" disabled>已經轉職<small>這條路沒有回頭</small></button>'
      : `<button class="btn ${ok ? 'sel' : ''} ticket" data-act="job3-do" ${ok ? '' : 'disabled'}>${ok ? `轉職為${clsDef().job3.name}` : '條件還沒達成'}<small>${ok ? '空白鍵' : ''}</small></button>`;
  }
  journal('elder', { npc: 'npc_elder', title: '長老的口述', quote: '「孩子，想聽嶽的事，還是想走得更遠？」', listTitle: '想問什麼', note: `職業 <b>${jobName()}</b>　Lv <b>${SAVE.jobLv}</b>`, items, page, foot });
}
function openJob2() { jr.sel.elder = ELDER_TOPICS.length; openElder(); }

// ---------- 背包、穿戴、卡片、精煉 ----------
const BAG_TABS = [['all', '全部'], ['weapon', '武器'], ['head', '頭部'], ['armor', '護甲'], ['shield', '盾牌'], ['cloak', '披肩'], ['shoes', '鞋子'], ['acc', '飾品'], ['mat', '材料']];
const BAG_SORTS = [['score', '裝備分數'], ['q', '品階'], ['time', '取得時間']];
const bag = { tab: 'all', sort: 'score', onlyNew: false, sel: 0, mat: '', mode: 'bag', socket: -1, msg: '', feed: [], pick: '', fz: { ai: 0, mat: 0, mi: 0 } };   // feed：共鳴精煉的材料；pick：正在挑哪一種材料（'feed'／'fuse'）；fz：後綴合成選了什麼
function tabMatch(it, tab) { const ty = BASE_BY_ID[it.base].type; return tab === 'all' || (tab === 'head' ? ty.startsWith('head') : ty === tab); }
function openBag(mode) {
  jrTips = {};
  if (mode) { bag.mode = mode; bag.msg = ''; bag.socket = -1; bag.feed = []; bag.pick = ''; bag.fz = { ai: 0, mat: 0, mi: 0 }; }   // 換了要看的東西：上一件放的材料不留
  const smith = bag.mode === 'smith';
  const doll = SLOTS.map(s => {
    const it = findItem(SAVE.equipped[s.id]);
    return `<button class="dslot ${it && bag.sel === it.uid ? 'sel' : ''}" ${it ? `data-act="bag-sel" data-arg="${it.uid}"` : 'disabled'}>
      ${it ? `<img src="${ASSET + gearIcon(it)}" alt="" style="border-color:${TIERS[it.q].color}">` : '<span class="noimg"></span>'}
      <span><small>${s.name}</small>${it ? `<b style="color:${TIERS[it.q].color}">${equipName(it)}</b>` : '<b class="none">（空）</b>'}</span></button>`;
  }).join('');
  const cardKinds = Object.keys(SAVE.cards).filter(c => SAVE.cards[c] > 0);
  const tabs = BAG_TABS.map(([id, name]) => {
    const n = id === 'mat' ? cardKinds.length + (SAVE.stones > 0 ? 1 : 0) : SAVE.bag.filter(i => tabMatch(i, id)).length;
    return `<button class="tab ${bag.tab === id ? 'on' : ''}" data-act="bag-tab" data-arg="${id}">${name} ${n}</button>`;
  }).join('');
  let cells = '';
  if (bag.tab === 'mat') {
    if (SAVE.stones > 0) cells += `<button class="cell ${bag.mat === 'stone' ? 'sel' : ''}" data-act="bag-mat" data-arg="stone"><img src="${ASSET}refine_stone.webp" alt=""><em>${SAVE.stones}</em></button>`;
    for (const c of cardKinds) cells += `<button class="cell ${bag.mat === c ? 'sel' : ''}" data-act="bag-mat" data-arg="${c}"><img src="${ASSET}card_icon.webp" alt=""><em>${SAVE.cards[c]}</em></button>`;
  } else {
    const list = SAVE.bag.filter(i => tabMatch(i, bag.tab) && (!bag.onlyNew || i.isNew));
    const by = { score: (a, b) => equipScore(b) - equipScore(a) || b.uid - a.uid, q: (a, b) => b.q - a.q || equipScore(b) - equipScore(a), time: (a, b) => b.uid - a.uid };
    list.sort(by[bag.sort]);
    for (const it of list) {
      cells += `<button class="cell ${bag.sel === it.uid ? 'sel' : ''}" style="border-color:${TIERS[it.q].color}" data-act="bag-sel" data-arg="${it.uid}"${tipKey(itemTip(it))}>${sockPips(it, 'mini')}
        <img src="${ASSET + gearIcon(it)}" alt="">${slotOf(it.uid) ? '<i class="tagE">穿</i>' : ''}${smith && (bag.feed.includes(it.uid) || bag.fz.mat === it.uid) ? '<i class="tagN">材</i>' : it.isNew ? '<i class="tagN">新</i>' : ''}${it.refine ? `<em>+${it.refine}</em>` : ''}</button>`;
    }
  }
  if (!cells) cells = `<p class="empty">${bag.tab === 'mat' ? '還沒有材料。精煉石與卡片由敵人掉落。' : '這裡沒有裝備。永久裝備由敵人掉落，精英怪、小頭目與首領的機率比較高。'}</p>`;
  const tools = bag.tab === 'mat' ? '' : `排序：${BAG_SORTS.map(([id, name]) => `<button class="tab ${bag.sort === id ? 'on' : ''}" data-act="bag-sort" data-arg="${id}">${name}</button>`).join('')}
    <button class="tab ${bag.onlyNew ? 'on' : ''}" data-act="bag-new">只看新物品</button>`;
  heroWin('bag', {
    title: smith ? '精煉台' : '', noTabs: smith,
    body: `<div class="bag two"><div class="bagmain"><div class="tabs">${tabs}</div><div class="tools">${tools}</div><div class="grid">${cells}</div></div>
      <div class="detail">${bagDetail()}</div></div>`,
    footLeft: smith ? '<button class="btn alt" data-act="smith-menu">回鐵匠的帳本</button>' : '',
    hint: smith ? (bag.pick ? '在左邊點一件裝備當材料。再按一次「＋」可以取消。' : '挑一件裝備，在右邊精煉或合成後綴。') : `背包 ${SAVE.bag.length} / ${BAG_CAP}。雙擊物品可以直接穿上或卸下。`,
  });
}
// 這件裝備現在為什麼不能穿；能穿就回傳空字串。背包的「穿上」按鈕和雙擊都先問這個（2026-12-03：原本按鈕沒檢查，什麼都穿得上）。
function wearBlock(it) {
  if (wearable(it)) return '';
  const b = BASE_BY_ID[it.base];
  if (shieldBlocked(it)) return '拿著雙手武器時不能拿盾牌';
  if (!weaponOk(it)) return `${CLASS_GEAR[heroClass()].name}不能裝備`;
  if (!rankOk(it)) return `${RANK_LABEL[itemRank(it) - 1]}後才能穿`;
  if (b.job3) return b.cls === heroClass() ? '三轉後才能穿' : '這個職業不能穿';
  return '現在不能穿';
}
// 雙擊背包裡的物品：直接穿上或卸下。
// 不能用 dblclick 事件：第一下點擊就會把整個背包重畫，格子換成新的節點，瀏覽器就不送 dblclick 了。
// 改看 click 的 detail（連點的次數，和節點有沒有換掉無關）；這個監聽排在 game.js 的點擊處理之後，所以第二下點擊時背包已經重畫過、這一格也選起來了。
$('panel').addEventListener('click', ev => {
  if (ev.detail !== 2) return;
  const el = ev.target.closest('.cell[data-act="bag-sel"]');
  if (!el || bag.mode === 'smith') return;
  const it = findItem(Number(el.dataset.arg)); if (!it) return;
  const sl = slotOf(it.uid), why = sl ? '' : wearBlock(it);
  if (sl) delete SAVE.equipped[sl]; else if (!why) equipItem(it);
  fixHands();
  bag.msg = why ? `<b class="no">${why}</b>` : '';
  it.isNew = false; writeSave(); SFX.play('pick'); hideTip(); openBag();
});
function bagDetail() {
  if (bag.tab === 'mat') {
    if (bag.mat === 'stone') return `<h3>低階精煉石</h3><small>材料・持有 ${SAVE.stones}</small><p>精煉第 1、2 階的裝備時，每次消耗 1 顆。找鐵匠精煉。</p>`;
    if (CARDS[bag.mat] && SAVE.cards[bag.mat] > 0) return `<h3>${CARDS[bag.mat].name}</h3><small>卡片・持有 ${SAVE.cards[bag.mat]}</small><p>${fxLines(CARDS[bag.mat].fx).join('、')}</p>${CARD_SP[bag.mat] ? `<p>${cardSp(bag.mat)}</p>` : ''}<p>只能插在<b>${cardSlotName(bag.mat)}</b>的卡槽裡，插上才有效果，可以隨時免費拆下。同名的卡片最多 3 張有效。</p>`;
    return '<p class="empty">點一個材料看說明。</p>';
  }
  const it = findItem(bag.sel);
  if (!it) return '<p class="empty">點一件裝備看內容。</p>';
  const base = BASE_BY_ID[it.base], q = Q[it.q], slot = slotOf(it.uid), color = TIERS[it.q].color;
  let h = `<h3 style="color:${color}">${equipName(it)}</h3><small>${TIERS[it.q].name}・${TYPE_NAME[base.type]}・第 ${it.tier} 階・裝備分數 ${equipScore(it)}</small>
    <p>${equipLines(it).join('<br>')}</p>`;
  if (!slot) {
    const worn = SLOTS.filter(s => s.type === base.type).map(s => findItem(SAVE.equipped[s.id])).filter(Boolean)[0];
    if (worn) { const d = equipScore(it) - equipScore(worn); h += `<p class="cmp">目前穿戴：${equipName(worn)}（${statText(BASE_BY_ID[worn.base].stat, equipBaseValue(worn))}）<br>分數 <b class="${d >= 0 ? 'yes' : 'no'}">${d >= 0 ? '▲ +' : '▼ '}${d}</b></p>`; }
    else h += '<p class="cmp">這個部位目前是空的。</p>';
  }
  for (let i = 0; i < itemSlots(it); i++) {
    const c = it.cards[i];
    h += c ? `<div class="sock">卡槽：<b>${CARDS[c].name}</b><small>${cardText(c)}</small><button class="btn small" data-act="bag-uncard" data-arg="${i}">拆下</button></div>`
      : `<div class="sock">卡槽：空<button class="btn small" data-act="bag-socket" data-arg="${i}" ${i > it.cards.length ? 'disabled' : ''}>插卡</button></div>`;
  }
  if (bag.socket >= 0) {
    const all = Object.keys(SAVE.cards).filter(c => SAVE.cards[c] > 0), have = all.filter(c => cardFits(c, it));   // 只列出這個部位能插的卡
    h += `<div class="pick">${have.length ? have.map(c => `<button class="btn small" data-act="bag-card" data-arg="${c}">${CARDS[c].name} ×${SAVE.cards[c]}<small>${cardText(c)}</small></button>`).join('') : all.length ? `手上的卡片都不能插在${TYPE_NAME[BASE_BY_ID[it.base].type]}上。` : '沒有可以插的卡片。'}</div>`;
  }
  if (bag.mode === 'smith') {
    if (it.refine >= 10) h += `<div class="refine">已經精煉到 +10。${refineSlots(it).length ? `<div class="rf-road">${Array.from({ length: 10 }, (_, k) => { const n = splitStat(refineSlotText(it, refineTarget(it, k + 1)))[0]; return `<span class="done" title="${n}"><b>+${k + 1}</b>${n}</span>`; }).join('')}</div>` : ''}</div>`;
    else {
      const cost = refineCost(it), rate = REFINE_RATE[it.refine], ok = SAVE.gold >= cost && SAVE.stones >= 1;
      // 共鳴材料：最多 3 格，放了的顯示圖示與這一件加多少；空格按下去之後到左邊點裝備。
      const feed = feedList(it, bag.feed), reso = resoSum(it, bag.feed), rate2 = refineRate(it, bag.feed);
      const fslots = Array.from({ length: RESO_SLOTS }, (_, k) => { const m = feed[k]; return m ? `<button class="rs-s on" data-act="bag-feedrm" data-arg="${m.uid}"${tipKey(itemTip(m))}><img src="${ASSET + gearIcon(m)}" alt="" style="border:2px solid ${TIERS[m.q].color}"><b>+${Math.round(resoOf(it, m) * 100)}%</b></button>` : `<button class="rs-s ${bag.pick === 'feed' ? 'pick' : ''}" data-act="bag-feedpick">＋</button>`; }).join('');
      const resoBox = rate >= 1 ? '<small>這一級必定成功，不需要材料。</small><br>' : `<div class="rs"><div class="rs-h"><b>共鳴材料</b><button class="btn small" data-act="bag-feedauto">自動放</button></div>
        <div class="rs-row">${fslots}<span class="rs-sum ${reso >= RESO_SAFE ? 'safe' : ''}">共鳴 <b>+${Math.round(reso * 100)}%</b><br><small>${reso >= RESO_SAFE ? '失敗不退級' : `到 ${RESO_SAFE * 100}% 失敗不退級`}</small></span></div>
        <small>${bag.pick === 'feed' ? '在左邊點一件裝備放進來。' : ''}同部位、同詞條、品階高的共鳴多；材料會被吃掉。</small></div>`;
      const tg = refineTarget(it, it.refine + 1), nm = s => splitStat(s)[0], vl = s => splitStat(s)[1] || s;
      // 強化路線：+1 到 +10 各強化哪一條。已經敲過的塗綠、下一下塗黃。
      const road = tg === null ? '' : `<div class="rf-road">${Array.from({ length: 10 }, (_, k) => { const t = refineTarget(it, k + 1), n = nm(refineSlotText(it, t)); return `<span class="${k < it.refine ? 'done' : k === it.refine ? 'next' : ''}" title="${n}"><b>+${k + 1}</b>${n}</span>`; }).join('')}</div>`;
      h += `<div class="refine"><b>精煉到 +${it.refine + 1}</b>
        <div class="rf-ch"><span>${nm(statText(base.stat, equipBaseValue(it)))}</span><i>${vl(statText(base.stat, equipBaseValue(it)))}</i><u>▶</u><b>${vl(statText(base.stat, equipBaseValue(it, it.refine + 1)))}</b></div>
        ${tg === null ? '<small>這件裝備沒有可以強化的詞條，只提高基礎數值。</small>' : `<div class="rf-ch hit"><span>${nm(refineSlotText(it, tg))}</span><i>${vl(refineSlotText(it, tg))}</i><u>▶</u><b>${vl(refineSlotText(it, tg, it.refine + 1))}</b></div>`}
        ${road}
        ${resoBox}成功率 ${Math.round(rate * 100)}%${rate2 > rate ? ` ➜ <b class="yes">${Math.round(rate2 * 100)}%</b>` : ''}　費用 ${cost} 金幣＋精煉石 1 顆${rate < 1 ? `<br><small>${reso >= RESO_SAFE ? '共鳴夠高：失敗不退級' : '失敗退 1 級（最低 +4）'}，裝備與卡片不會損毀</small>` : ''}<br>
        <button class="btn small sel" data-act="bag-refine" ${ok ? '' : 'disabled'}>${ok ? '精煉' : SAVE.stones < 1 ? '沒有精煉石' : '金幣不夠'}</button></div>`;
    }
    h += smithFuse(it);
  }
  if (bag.msg) h += `<p class="msg">${bag.msg}</p>`;
  const offBtn = offhandOk(it) && !isOffhand(it) && !twoHandWorn() && SAVE.equipped.weapon && SAVE.equipped.weapon !== it.uid ? '<button class="btn small" data-act="bag-offhand">拿在左手（雙持）</button>' : '';
  h += `<div class="row"><button class="btn small" data-act="${slot ? 'bag-unequip' : 'bag-equip'}">${slot ? '卸下' : '穿上'}</button>${offBtn}
    <button class="btn small alt" data-act="bag-salvage">分解（+${salvageValue(it)} 金幣${it.q >= 3 ? '、精煉石 1' : ''}）</button></div>`;
  return h;
}
// 精煉台的「後綴合成」區塊：主裝備挑一個後綴、放一件材料再挑它的一個後綴，下面預覽合出來的新後綴。
function smithFuse(it) {
  const afs = itemAffixes(it);
  if (!afs.length) return '<div class="refine"><b>後綴合成</b><br><small>這件裝備沒有後綴。稀有以上的裝備才有。</small></div>';
  const done = afs.find(a => a.fz);
  if (done) return `<div class="refine"><b>後綴合成</b><br>已經合成出「<b>★ ${done.fz}</b>」，這件不能再合成。</div>`;
  const ai = afs[bag.fz.ai] ? bag.fz.ai : 0, A = afs[ai];
  const mat = findItem(bag.fz.mat), mafs = mat && feedOk(it, mat) ? itemAffixes(mat) : [], mi = mafs[bag.fz.mi] ? bag.fz.mi : 0, B = mafs[mi];
  const chip = (a, act, i, on) => `<button class="fz-c ${on ? 'on' : ''}" data-act="${act}" data-arg="${i}" style="--c:${AFFIX[a.id].color}">${AFFIX[a.id].name}</button>`;
  let h = `<div class="refine"><b>後綴合成</b><br><small>兩個後綴合成一個新後綴。成功後這件就不能再合成。</small>
    <div class="fz-row"><span>這一件</span>${afs.map((a, i) => chip(a, 'bag-fzmain', i, i === ai)).join('')}</div>
    <div class="fz-row"><span>材料</span>${B ? `<button class="rs-s on" data-act="bag-fzclear"${tipKey(itemTip(mat))}><img src="${ASSET + gearIcon(mat)}" alt="" style="border:2px solid ${TIERS[mat.q].color}"></button>${mafs.map((a, i) => chip(a, 'bag-fzmi', i, i === mi)).join('')}`
      : `<button class="rs-s ${bag.pick === 'fuse' ? 'pick' : ''}" data-act="bag-fzpick">＋</button><small>${bag.pick === 'fuse' ? '在左邊點一件有後綴的裝備。' : '放一件有後綴的裝備，任何部位都行。'}</small>`}</div>`;
  if (B) {
    const r = fuseOf(A.id, B.id), rate = fuseRate(it, A.id, mat, B.id), cost = fuseCost(it), ok = SAVE.gold >= cost && SAVE.stones >= FUSE_STONES;
    h += `<div class="fz-out"><b>${AFFIX[A.id].name} ＋ ${AFFIX[B.id].name} ➜ ★ ${r.name}</b><br>${r.text}</div>
      成功率 ${Math.round(rate * 100)}%${it.fzFail ? `（失敗過 ${it.fzFail} 次）` : ''}　費用 ${cost} 金幣＋精煉石 ${FUSE_STONES} 顆<br><small>失敗時這一件不變、下次 +${FUSE_FAIL * 100}%；材料不論成敗都會消失。</small><br>
      <button class="btn small sel" data-act="bag-fuse" ${ok ? '' : 'disabled'}>${ok ? '合成' : SAVE.stones < FUSE_STONES ? '精煉石不夠' : '金幣不夠'}</button>`;
  }
  return h + '</div>';
}
function bagAct(act, arg) {
  const it = findItem(bag.sel);
  if (act !== 'bag-refine') bag.msg = '';
  // 精煉台正在挑材料：這一下點的是材料，不是換一件來精煉。
  if (act === 'bag-sel' && bag.mode === 'smith' && bag.pick && it) {
    const m = findItem(Number(arg));
    if (!feedOk(it, m)) bag.msg = `<b class="no">${m === it ? '這是正在處理的那一件' : '穿在身上的不能當材料'}</b>`;
    else if (bag.pick === 'feed') { if (!bag.feed.includes(m.uid)) bag.feed.push(m.uid); bag.feed = feedList(it, bag.feed).map(x => x.uid); if (bag.feed.length >= RESO_SLOTS) bag.pick = ''; }
    else if (!itemAffixes(m).length) bag.msg = '<b class="no">這件沒有後綴</b>';
    else { bag.fz.mat = m.uid; bag.fz.mi = 0; bag.pick = ''; }
    SFX.play('pick'); return openBag();
  }
  if (act === 'bag-tab') { bag.tab = arg; bag.socket = -1; }
  else if (act === 'bag-sort') bag.sort = arg;
  else if (act === 'bag-new') bag.onlyNew = !bag.onlyNew;
  else if (act === 'bag-mat') bag.mat = arg;
  else if (act === 'bag-sel') { bag.sel = Number(arg); bag.socket = -1; bag.feed = []; bag.pick = ''; bag.fz = { ai: 0, mat: 0, mi: 0 }; const s = findItem(bag.sel); if (s) s.isNew = false; }
  else if (!it) return openBag();
  else if (act === 'bag-equip') { const why = wearBlock(it); if (why) bag.msg = `<b class="no">${why}</b>`; else equipItem(it); }
  else if (act === 'bag-unequip') { delete SAVE.equipped[slotOf(it.uid)]; fixHands(); }
  else if (act === 'bag-offhand') equipOffhand(it);
  else if (act === 'bag-salvage') { salvageItem(it); fixHands(); bag.sel = 0; bag.socket = -1; }
  else if (act === 'bag-socket') bag.socket = bag.socket === Number(arg) ? -1 : Number(arg);
  else if (act === 'bag-card') { if (SAVE.cards[arg] > 0 && it.cards.length < itemSlots(it) && cardFits(arg, it)) { SAVE.cards[arg]--; it.cards.push(arg); } bag.socket = -1; }
  else if (act === 'bag-uncard') { const c = it.cards.splice(Number(arg), 1)[0]; if (c) SAVE.cards[c] = (SAVE.cards[c] || 0) + 1; }
  else if (act === 'bag-feedpick') bag.pick = bag.pick === 'feed' ? '' : 'feed';
  else if (act === 'bag-feedrm') bag.feed = bag.feed.filter(u => u !== Number(arg));
  else if (act === 'bag-feedauto') { bag.feed = feedAuto(it); bag.pick = ''; if (!bag.feed.length) bag.msg = '背包裡沒有適合自動放的裝備（只挑精良以下、沒精煉、沒插卡的）。'; }
  else if (act === 'bag-fzmain') bag.fz.ai = Number(arg);
  else if (act === 'bag-fzpick') bag.pick = bag.pick === 'fuse' ? '' : 'fuse';
  else if (act === 'bag-fzmi') bag.fz.mi = Number(arg);
  else if (act === 'bag-fzclear') bag.fz.mat = 0;
  else if (act === 'bag-fuse') {
    const mat = findItem(bag.fz.mat), afs = itemAffixes(it), ai = afs[bag.fz.ai] ? bag.fz.ai : 0, mi = mat && itemAffixes(mat)[bag.fz.mi] ? bag.fz.mi : 0;
    const r = fuseItem(it, ai, mat, mi), done = r === 'ok' || r === 'fail';
    SFX.play(r === 'ok' ? 'refineok' : r === 'fail' ? 'refinefail' : 'click');
    bag.msg = r === 'ok' ? `<b class="yes">合成成功！得到「★ ${afs[ai].fz}」</b>` : r === 'fail' ? '<b class="no">合成失敗…材料消失了，這一件沒變</b>' : r;
    if (done) { bag.fz.mat = 0; bag.pick = ''; }
    writeSave(); openBag();
    if (done) refineFx(r, it, { text: r === 'ok' ? '合成成功' : '合成失敗', em: r === 'ok' ? afs[ai].fz : '' });
    return;
  }
  else if (act === 'bag-refine') {
    const r = refineItem(it, bag.feed), done = r === 'ok' || r === 'fail' || r === 'safe';
    if (done) { bag.feed = []; bag.pick = ''; }
    SFX.play(r === 'ok' ? 'refineok' : done ? 'refinefail' : 'click');
    bag.msg = r === 'ok' ? `<b class="yes">成功！現在是 +${it.refine}</b>` : r === 'fail' ? `<b class="no">失敗了…現在是 +${it.refine}</b>` : r === 'safe' ? `<b class="no">失敗了，但共鳴護住了等級，還是 +${it.refine}</b>` : r;
    writeSave(); openBag();
    if (done) refineFx(r === 'ok' ? 'ok' : 'fail', it);
    return;
  }
  writeSave();
  openBag();
}
// 精煉的成功／失敗特效：蓋在右邊的裝備詳情上，約 1.3 秒後自己消失。成功是金色光環、火花與跳出來的 +N；失敗是整塊晃動、暗紅裂痕與往下掉的碎屑。
// 永久強化的拉霸（成功率不到 100% 的那幾階才會轉）：結果在按下去的當下就決定並存檔了，這裡只是把它演出來。
// 三個轉輪由左到右依序停下：三格都是這一項的圖示＝成功；最後一格停在裂開的 ✘＝失敗（會退階的那幾階是紅色的「退」）。
let permSpinning = false;
function permSlot(id, res, lv0, done) {
  const box = document.querySelector('#panel .jr-page'); if (!box) return done();
  permSpinning = true;
  const ok = res === 'ok', icon = `<img src="${ASSET + PERM_ICON[id]}" alt="">`;
  const bad = res === 'drop' ? '<b class="ps-bad drop">退</b>' : '<b class="ps-bad">✘</b>';
  const pool = [icon, '<b class="ps-bad">✘</b>', '<b class="ps-star">★</b>', '<b class="ps-coin">＄</b>'];
  const ends = ok ? [icon, icon, icon] : [icon, Math.random() < 0.5 ? icon : pool[2], bad];   // 沒中的時候前面先給一點希望
  const reel = (end, n) => { let h = ''; for (let k = 0; k < n; k++) h += `<span>${pool[Math.floor(Math.random() * pool.length)]}</span>`; return h + `<span class="end">${end}</span>`; };
  const r = box.getBoundingClientRect(), el = document.createElement('div');
  el.className = 'ps';
  el.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  const T = [0.9, 1.3, 1.75];
  el.innerHTML = `<div class="ps-mach"><div class="ps-top"><i></i><i></i><i></i><b>${PERM[id].name}　+${lv0} ➜ +${lv0 + 1}</b><i></i><i></i><i></i></div>
    <div class="ps-reels">${ends.map((e, k) => `<div class="ps-win"><div class="ps-strip" style="--n:${14 + k * 5};animation-duration:${T[k]}s">${reel(e, 14 + k * 5)}</div></div>`).join('')}</div>
    <div class="ps-rate">成功率 ${Math.round(PERM_RATE[lv0] * 100)}%${lv0 >= PERM_DROP_FROM ? '　失敗退 1 階' : ''}</div></div>`;
  document.body.appendChild(el);
  const wins = el.querySelectorAll('.ps-win');
  T.forEach((t, k) => setTimeout(() => { SFX.play('click'); wins[k].classList.add('stop', k === 2 ? (ok ? 'hit' : 'miss') : 'x'); }, t * 1000));
  setTimeout(() => { el.remove(); done(); }, T[2] * 1000 + 480);
}
function refineFx(kind, it, o) {
  o = o || {};
  const box = document.querySelector(o.box || '#panel .detail'); if (!box) return;
  document.querySelectorAll('.rfx').forEach(e => e.remove());
  const r = box.getBoundingClientRect(), el = document.createElement('div'), ok = kind === 'ok';
  el.className = 'rfx ' + (ok ? 'ok' : 'fail');
  el.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  let parts = '';
  for (let i = 0; i < (ok ? 16 : 12); i++) {
    const a = ok ? i / 16 * 360 + Math.random() * 14 : 0, d = ok ? 90 + Math.random() * 70 : 0;
    parts += ok ? `<i style="--a:${a.toFixed(0)}deg;--d:${d.toFixed(0)}px;animation-delay:${(Math.random() * 0.12).toFixed(2)}s"></i>`
      : `<i style="--x:${(Math.random() * 180 - 90).toFixed(0)}px;--r:${(Math.random() * 360).toFixed(0)}deg;animation-delay:${(Math.random() * 0.18).toFixed(2)}s"></i>`;
  }
  el.innerHTML = `<div class="rfx-core"><span class="rfx-ring"></span><span class="rfx-ring r2"></span>${parts}<img src="${ASSET + (o.icon || gearIcon(it))}" alt="">${ok ? '' : '<svg class="rfx-crack" viewBox="0 0 100 100"><path d="M52 4 L44 30 L58 44 L40 62 L54 78 L46 96"/><path d="M44 30 L24 38"/><path d="M58 44 L80 40"/><path d="M40 62 L20 72"/></svg>'}</div>
    <b class="rfx-txt">${o.text || (ok ? '精煉成功' : '精煉失敗')}<em>${o.em !== undefined ? o.em : '+' + (o.lv !== undefined ? o.lv : it.refine)}</em></b>`;
  document.body.appendChild(el);
  box.classList.remove('rfx-shake', 'rfx-glow'); void box.offsetWidth; box.classList.add(ok ? 'rfx-glow' : 'rfx-shake');
  setTimeout(() => { el.remove(); box.classList.remove('rfx-shake', 'rfx-glow'); }, 1350);
}
// ---------- 選單（2026-12-01 重做） ----------
// 四個分頁：選單（角色資料與離開的選項；關卡裡是暫停）、設定、操作、說明。城鎮按 Esc、關卡裡按 Esc、開場畫面的「操作與說明」都開這一個。
const menuUI = { tab: 'main' };
const MENU_TABS = [['main', '選單'], ['opts', '設定'], ['keys', '操作'], ['help', '說明']];
const MENU_KEYS = [
  ['城鎮', [['W A S D', '方向鍵', '移動（也可以按住滑鼠左鍵朝游標走）'], ['空白鍵', '', '和旁邊的 NPC 說話（也可以直接點 NPC）'], ['E', '', '裝備'], ['B', '', '背包'], ['K', '', '卡片'], ['C', '', '數值與配點'], ['T', '', '天賦'], ['Esc', '', '選單']]],
  ['關卡裡', [['W A S D', '方向鍵', '移動（也可以按住滑鼠左鍵朝游標走）'], ['自動', '', '攻擊與技能全自動，敵人進入出手距離才會出手'], ['滾輪', '', '縮放畫面'], ['Esc', '', '暫停（也可以按右下的「暫停」）'], ['1x', '', '右下的速度鈕：點一下切換 1x、1.5x、2x'], ['撿取', '', '右下的撿取鈕：低於這個品階的裝備撿到時直接換成金幣'], ['精簡掉落', '', '把掉在一起的經驗寶石、金幣併成一顆，畫面比較乾淨']]],
  ['觸控（手機、平板）', [['拖曳', '', '手指按在畫面上拖，出現搖桿，往哪拖就往哪走；拖得越遠走得越快'], ['兩指', '', '捏合、張開來縮放畫面'], ['點一下', '', '選卡、按按鈕、和 NPC 說話'], ['長按', '', '按住圖示或裝備不放，看它的說明']]],
  ['升級選卡', [['1 2 3 4', '', '直接選那一張（由左到右；第 4 張只有後綴「慧眼」多給時才有）'], ['← →', 'A D', '移動選擇'], ['空白鍵', 'Enter', '確定'], ['R', '', '重抽（次數有限）'], ['X', '', '封印一張卡，這一局不再出現'], ['Q', '', '跳過']]],
  ['視窗與通用', [['Esc', '', '關閉視窗（點視窗外面也可以）'], ['↑ ↓', 'W S', '手札裡換上一項、下一項'], ['M', '', '開關音效']]],
];
// 說明頁：左邊是主題，右邊一次只看一個主題。每個主題：一句總結，接著是幾條「小標＋說明」，最後可以有一條提醒。
const MENU_HELP = [
  { icon: 'pickup_exp_gem.webp', title: '一局怎麼進行', lead: '攻擊全自動，你只負責走位。撐過小頭目、在時限內打倒首領就算通關。', rows: [
    ['出發', '在城鎮找<b>遠征隊長</b>，選要去的關卡。'],
    ['戰鬥', '角色會<b>自動攻擊</b>進入出手距離的敵人；你用移動來閃躲和拉開距離。'],
    ['升級', '打倒敵人會掉<b>經驗寶石</b>，撿滿就升級，從幾張卡裡<b>選一張</b>。可以重抽、封印一張這一局不再出現，或跳過換回復 10% 生命。'],
    ['寶箱', '精英怪和小頭目必掉<b>免費寶箱</b>；一般敵人偶爾掉的寶箱要花<b>這一局的金幣</b>開，越開越貴。開出來的道具只在這一局有效。'],
    ['路線', '畫面上方的<b>路線條</b>標出小頭目和首領什麼時候出現，下面那行字寫著下一個是誰、還有多久。'],
    ['首領', '每關有幾隻小頭目和一隻首領；首領出場後有<b>時間限制</b>。'],
  ], note: '倒下或撤退一樣會結算，這一局撿到的裝備、卡片、金幣都帶得回城鎮。' },
  { icon: 'icon_sword_wave.webp', title: '技能卡', lead: '一開始只有普攻，其餘全靠升級時抽到的卡。同一張卡再抽到就是升級。', rows: [
    ['主動', '自己會出手造成傷害的招，放在<b>技能欄</b>。'],
    ['輔助', '護盾、回復、控場這類，一樣放在<b>技能欄</b>。'],
    ['被動', '各流派的精通，加上通用與職業被動，一樣放在<b>技能欄</b>。技能欄除了普攻只有 <b>4 格</b>，主動、輔助、被動共用，要自己取捨。'],
    ['終極技', '某一招升到 <b>5 級</b>後，有機會抽到它的終極技，每招只能拿一次。'],
    ['奧義', '每個流派的第四張卡，要<b>二轉</b>後、天賦點了奧義節點才會出現。'],
  ], note: '輔助卡和強化卡要先在天賦點了對應的節點，而且這一局已經拿到同流派的主攻，才抽得到。' },
  { icon: 'equip_iron_sword.webp', title: '城鎮裡的養成', lead: '關卡外的成長全部會帶進下一局。', rows: [
    ['屬性', '<b>基礎等級</b>每升 1 級得到 2 點，在「數值」分頁配點。'],
    ['天賦', '<b>職業等級</b>每升 1 級得到 1 點，在「天賦」分頁投入，決定抽得到哪些卡。'],
    ['裝備', '有品階和隨機詞條，稀有以上還帶<b>後綴</b>。找<b>鐵匠</b>精煉、合成後綴；用不到的可以分解，或賣給<b>商人</b>。'],
    ['卡片', '怪物掉的卡片要<b>插在裝備的卡槽</b>上才有效，可以免費拆下來換。同名的卡最多 3 張有效；小頭目卡、首領卡另有特殊效果。'],
    ['永久強化', '在<b>鐵匠</b>那裡花金幣強化攻擊、生命、移速、拾取、財運、重抽次數，每一局都有效。敲到 +8 以上失敗會退一階。'],
    ['寵物', '蛋孵出來的幼體，每局帶<b>一隻</b>出戰，越常帶親密度越高。親密度滿了，找<b>寵物管理員</b>花金幣進化成成長體、完全體。'],
    ['星座', '基礎等級 5 之後，找<b>觀星人</b>挑戰試煉；通過就綁定那個星座，每一局多一個星座效果。'],
  ], note: '商人賣的裝備每 6 小時換一批（0 點、6 點、12 點、18 點）。' },
  { icon: 'refine_stone.webp', title: '精煉與後綴合成', lead: '都在鐵匠的精煉台做：挑一件裝備，右邊就有精煉和後綴合成兩塊。', rows: [
    ['精煉', '花金幣和 1 顆精煉石，把裝備從 +0 敲到 <b>+10</b>。每級基礎數值 +5%，並輪流強化一條詞條。敲到 +4 以前必定成功，之後失敗會退 1 級。'],
    ['共鳴', '精煉時可以放最多 <b>3 件裝備當材料</b>提高成功率：同部位、有相同詞條、品階高的加得多，合計最多 +40%。共鳴到 <b>25%</b> 以上，失敗不退級。'],
    ['後綴', '稀有以上的裝備帶有後綴（例如烈焰、守護），是戰鬥中會觸發的特殊效果。身上同名的後綴只算最強的那一件。'],
    ['後綴合成', '這一件的一個後綴，加上材料的一個後綴，合成一個<b>新後綴</b>。任兩個都能合，同名的也行。原本的效果保留；材料那個後綴也帶過來，但只有最低值。'],
    ['成敗', '一件裝備<b>只能合成成功一次</b>。失敗時這一件不變，下次成功率 +5%。'],
  ], note: '當材料的裝備不論成敗都會消失，插著的卡片會退回來。合成的成功率看材料的品階：稀有 30%、史詩 50%、傳說 70%，同名配方再 +15%。' },
  { icon: 'icon_job_saint.webp', title: '轉職', lead: '轉職在城鎮找長老，每一轉只能做一次。', rows: [
    ['二轉', '職業等級 <b>20</b>、通關第 1 關、裝備分數達標。'],
    ['三轉', '職業等級 <b>50</b>、通關第 4 關、裝備分數達標，而且已經二轉。'],
    ['好處', '基礎屬性提高、職業特性強化，外觀也會換。'],
    ['新內容', '開放那一轉的<b>三個天賦分支</b>；三轉還有專屬技能、被動與天裝。'],
  ], note: '各轉的天賦點分開算：1～20 級的點只能點一轉、21～50 級點二轉、51～75 級點三轉。' },
  { icon: 'talent_ultimate.webp', title: '蝕病濃度（難度）', lead: '出發前可以把這一關調難，換更好的報酬。', rows: [
    ['調什麼', '敵人的<b>數量、生命、傷害、速度</b>，以及精英怪出現的頻率。'],
    ['換什麼', '調得越高，<b>經驗、金幣、掉落率</b>的加成越多。'],
    ['各關分開', '每一關<b>各記各的</b>設定，換關卡不用重調。'],
  ], note: '第一次打某一關，建議先用預設的濃度。' },
  { icon: 'card_icon.webp', title: '存檔與角色', lead: '進度會自動存檔，不用手動存。', rows: [
    ['存在哪', '存在<b>這個瀏覽器</b>裡；換瀏覽器或換電腦看不到。'],
    ['備份', '選單的「設定」最下面可以<b>匯出存檔</b>成一個檔案，再到別的瀏覽器或裝置<b>匯入</b>。'],
    ['角色', '最多 <b>9 個角色</b>，進度各自分開。開場畫面按「讀取進度」可以挑。'],
    ['接續', '關卡打到一半關掉網頁，下次進城鎮可以<b>接著打</b>。'],
    ['安裝', '可以用瀏覽器的「安裝」或「加到主畫面」裝成 App，裝好之後<b>沒有網路也能玩</b>。'],
    ['沒聲音', 'iPhone 側邊的<b>靜音鍵</b>開著時遊戲不會出聲；左下角的音效鈕也要是「開」。'],
  ], note: '清除瀏覽器的網站資料會把存檔一起清掉，重要的進度記得先匯出一份。' },
];
function menuWhere() { return scene === 'town' ? 'town' : G && scene === 'run' ? 'run' : 'title'; }
function menuMain(where) {
  if (where === 'run') {
    return `<div class="mn-hero"><img src="${ASSET + heroFaceFile(G.P.job)}" alt=""><div><h2>${SAVE.name ? csEsc(SAVE.name) + '・' : ''}${clsDef().tiers[G.P.job]}<small>暫停中</small></h2>
        <p>${STAGE_DATA[G.stage].name}　已存活 ${fmtTime(G.t)}　戰鬥等級 ${G.P.level}　擊殺 ${G.kills}</p></div></div>
      <p class="mn-stats">${statsText()}</p>
      <div class="mn-acts"><button class="mn-act sel btn" data-act="resume" data-esc><b>繼續戰鬥</b><small>Esc</small></button>
        <button class="mn-act btn alt" data-act="giveup"><b>${G.trial ? '放棄試煉' : '撤退回城鎮'}</b><small>${G.trial ? '回城鎮，試煉算沒通過' : '照常結算，戰利品保留'}</small></button></div>`;
  }
  const g = gearBonus();
  return `<div class="mn-hero"><img src="${ASSET + heroFaceFile(jobTier())}" alt=""><div><h2>${SAVE.name ? csEsc(SAVE.name) + '・' : ''}${jobName()}<small>第 ${SLOT + 1} 格・${heroGender() === 'f' ? '女' : '男'}</small></h2>
      <p>基礎 Lv ${SAVE.baseLv}　職業 Lv ${SAVE.jobLv}　裝備分數 ${g.score}</p></div></div>
    <div class="mn-chips"><span>金幣 <b>${SAVE.gold}</b></span><span>精煉石 <b>${SAVE.stones}</b></span><span>出戰 <b>${SAVE.runs}</b> 次</span><span>累計擊殺 <b>${SAVE.kills}</b></span><span>最長存活 <b>${fmtTime(SAVE.best)}</b></span></div>
    <div class="mn-acts"><button class="mn-act sel btn" data-act="resume" data-esc><b>繼續</b><small>Esc</small></button>
      <button class="mn-act btn alt" data-act="menu-switch"><b>切換角色</b><small>回到角色選擇，換另一個角色或建立新的</small></button>
      <button class="mn-act btn alt" data-act="title"><b>回開場畫面</b><small>進度已經自動存好</small></button></div>`;
}
function menuOpts() {
  const seg = (act, list, cur) => `<span class="mn-seg">${list.map(([v, n]) => `<button class="${v === cur ? 'on' : ''}" data-act="${act}" data-arg="${v}">${n}</button>`).join('')}</span>`;
  const onoff = (act, on) => seg(act, [[1, '開'], [0, '關']], on ? 1 : 0);
  const row = (name, desc, ctl) => `<div class="mn-opt"><span><b>${name}</b><small>${desc}</small></span>${ctl}</div>`;
  const v = Math.round(SFX.vol * 100);
  return `${menuDisplay(row, seg)}<h5>聲音</h5>${row('音效', '也可以隨時按 M 開關', onoff('opt-mute', !SFX.muted))}
    ${row('音量', '所有音效的大小', `<span class="mn-vol"><input type="range" id="opt-vol" min="0" max="100" step="5" value="${v}"><b id="opt-volv">${v}%</b></span>`)}
    <h5>關卡裡</h5>${row('遊戲速度', '關卡裡的時間流速；也可以點畫面上的速度鈕', seg('opt-speed', [[1, '1 倍'], [1.5, '1.5 倍'], [2, '2 倍']], OPTS.speed))}
    ${row('裝備撿取門檻', '低於門檻的永久裝備撿到時直接換成金幣，不佔背包', seg('opt-pick', PICK_LABEL.map((n, i) => [i, n]), OPTS.minQ))}
    ${row('精簡掉落', '附近的經驗寶石、金幣各合併成一顆，地上比較乾淨（總量不變）', onoff('opt-compact', OPTS.compact))}
    ${row('戰況筆記', '左邊那張每秒輸出與各技能佔比的統計', onoff('opt-dmg', OPTS.dmg))}
    ${row('小地圖', '顯示整張地圖，或只顯示身邊附近', seg('opt-mini', [[0, '全圖'], [1, '附近']], OPTS.miniLocal ? 1 : 0))}
    <h5>語言 Language</h5>${menuWhere() === 'run' ? row('語言', '關卡裡不能切換，回城鎮或開場畫面再來', '') : row('語言', '切換後會重新載入畫面，進度會先存好', seg('opt-lang', I18N.LANGS, I18N.lang))}
    <h5>存檔備份</h5>${menuBackup()}`;
}
// 設定頁的「畫面」：桌面版可以選全螢幕或視窗、視窗解析度（desktop/preload.js 的 DESKTOP）；網頁版只能切全螢幕
function menuDisplay(row, seg) {
  const modes = [['full', '全螢幕'], ['win', '視窗']];
  if (window.DESKTOP) {
    const d = DESKTOP.display();
    return `<h5>畫面</h5>${row('顯示模式', '也可以隨時按 F11 切換', seg('opt-disp', modes, d.mode))}`
      + (d.mode === 'win' ? row('視窗解析度', '遊戲畫面的大小；只列出這個螢幕放得下的', seg('opt-res', d.list.map(([w, h]) => [`${w}x${h}`, `${w} × ${h}`]), `${d.w}x${d.h}`)) : '');
  }
  if (!document.fullscreenEnabled) return '';
  return `<h5>畫面</h5>${row('顯示模式', '全螢幕或一般網頁視窗', seg('opt-disp', modes, document.fullscreenElement ? 'full' : 'win'))}`;
}
function menuDisplayAct(act, arg) {
  if (window.DESKTOP) {
    const d = DESKTOP.display();
    const [w, h] = act === 'opt-res' ? arg.split('x').map(Number) : [d.w, d.h];
    DESKTOP.setDisplay({ mode: act === 'opt-res' ? 'win' : arg, w, h }).then(() => setTimeout(() => openMenu(), 300));
    return;
  }
  const p = arg === 'full' ? document.documentElement.requestFullscreen() : document.fullscreenElement ? document.exitFullscreen() : Promise.resolve();
  p.catch(() => { /* 瀏覽器不允許就算了 */ }).then(() => openMenu());
}
// 設定頁最下面的「存檔備份」：匯出成一個檔案、從檔案匯入。匯入會蓋掉所有角色，所以選完檔案先列出裡面有誰，再按一次才真的匯入。
function menuBackup() {
  const row = (name, desc, ctl) => `<div class="mn-opt"><span><b>${name}</b><small>${desc}</small></span>${ctl}</div>`;
  if (menuWhere() === 'run') return row('匯出／匯入', '關卡裡不能備份，回城鎮或開場畫面再來', '');
  const p = menuUI.imp;
  return row('匯出存檔', '把所有角色的進度存成一個檔案，可以拿到別的瀏覽器或別台裝置', '<button class="btn small" data-act="menu-export">匯出</button>')
    + (p ? `<div class="mn-imp"><b>要匯入這份備份嗎？</b><small>備份時間 ${p.time}。裡面有：</small><ul>${p.names.map(n => `<li>${csEsc(n)}</li>`).join('')}</ul>
        <small><b class="no">現在所有角色都會被這份備份取代。</b></small><div><button class="btn small sel" data-act="menu-impok">確定匯入</button><button class="btn small alt" data-act="menu-impno">取消</button></div></div>`
      : row('匯入存檔', '讀一個之前匯出的檔案；現在所有角色會被它取代', '<button class="btn small alt" data-act="menu-import">選檔案</button>'))
    + (window.PWA && PWA.files ? row('離線資料', PWA.done ? '全部圖片都存好了，沒有網路也能完整遊玩' : PWA.on ? `正在背景下載，還剩 ${PWA.left} 張；可以繼續玩` : '把全部圖片先存到這台裝置（約 50 MB），之後沒有網路也能玩。裝成 App 會自動下載',
        PWA.done || PWA.on ? '' : '<button class="btn small alt" data-act="menu-offline">下載</button>') : '')
    + (menuUI.dmsg ? `<p class="msg">${menuUI.dmsg}</p>` : '');
}
function menuKeys() {
  return `<div class="mn-keys">${MENU_KEYS.map(([t, rows]) => `<div class="mn-kbox"><h5>${t}</h5>${rows.map(r => `<div class="mn-key"><span>${r[0].split(' ').map(k => `<kbd>${k}</kbd>`).join('')}${r[1] ? `<i>或</i>${r[1].split(' ').map(k => `<kbd>${k}</kbd>`).join('')}` : ''}</span><em>${r[2]}</em></div>`).join('')}</div>`).join('')}</div>`;
}
function menuHelp() {
  const k = Math.min(MENU_HELP.length - 1, menuUI.help || 0), h = MENU_HELP[k];
  return `<div class="mn-help"><div class="mn-hnav">${MENU_HELP.map((x, i) => `<button class="${i === k ? 'on' : ''}" data-act="menu-help" data-arg="${i}"><img src="${ASSET + x.icon}" alt=""><span>${x.title}</span></button>`).join('')}</div>
    <div class="mn-hpage"><div class="mn-htitle"><img src="${ASSET + h.icon}" alt=""><div><h2>${h.title}</h2><p>${h.lead}</p></div></div>
      <div class="mn-hrows">${h.rows.map(r => `<div class="mn-hrow"><b>${r[0]}</b><span>${r[1]}</span></div>`).join('')}</div>
      ${h.note ? `<div class="mn-hnote"><i>提醒</i>${h.note}</div>` : ''}
      <div class="mn-hpager"><button class="btn small alt" data-act="menu-help" data-arg="${(k + MENU_HELP.length - 1) % MENU_HELP.length}">◀ 上一則</button><span>${k + 1} / ${MENU_HELP.length}</span><button class="btn small alt" data-act="menu-help" data-arg="${(k + 1) % MENU_HELP.length}">下一則 ▶</button></div></div></div>`;
}
function openMenu(tab) {
  const where = menuWhere();
  if (tab) menuUI.tab = tab;
  if (where === 'title' && menuUI.tab === 'main') menuUI.tab = 'keys';
  const cur = menuUI.tab, tabs = MENU_TABS.filter(t => where !== 'title' || t[0] !== 'main');
  const body = cur === 'main' ? menuMain(where) : cur === 'opts' ? menuOpts() : cur === 'keys' ? menuKeys()
    : menuHelp();
  const ver = ((document.querySelector('script[src*="game.js"]') || {}).src || '').split('v=')[1] || '';
  townPanel('menu', `<div class="win mn"><div class="win-head"><h1>${where === 'run' ? '暫停' : where === 'title' ? '操作與說明' : '選單'}</h1><div class="win-stat">${where === 'title' ? '' : '進度會自動存檔'}</div></div>
    <div class="win-tabs">${tabs.map(([id, name]) => `<button class="win-tab ${id === cur ? 'on' : ''}" data-act="menu-tab" data-arg="${id}">${id === 'main' && where === 'run' ? '暫停' : name}</button>`).join('')}</div>
    <div class="win-body">${body}</div>
    <div class="win-foot"><span class="win-hint">RPG Survivors${window.DESKTOP ? '' : ' 網頁版'}${ver ? '　版本 ' + ver : ''}</span><button class="btn alt" data-act="resume" data-esc>${cur === 'main' ? '關閉' : '關閉'}（Esc）</button></div></div>`, true);
}
function openTownMenu() { openMenu('main'); }
function menuAct(act, arg) {
  if (act === 'menu-tab') { openMenu(arg); return; }
  if (act === 'menu-help') { menuUI.help = +arg; openMenu(); return; }
  if (act === 'menu-offline') { if (window.PWA) PWA.start(); openMenu(); return; }
  if (act === 'menu-export') {
    if (SAVE && menuWhere() === 'town') writeSave();
    const d = new Date(), z = n => String(n).padStart(2, '0'), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }));
    a.download = `rpg-survivors-存檔-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    menuUI.dmsg = '<b class="yes">已經匯出，檔案在瀏覽器的下載資料夾。</b>'; openMenu(); return;
  }
  if (act === 'menu-import') {
    const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json';
    f.onchange = () => { const file = f.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => menuImportPick(String(r.result)); r.readAsText(file); };
    f.click(); return;
  }
  if (act === 'menu-impno') { menuUI.imp = null; menuUI.dmsg = ''; openMenu(); return; }
  if (act === 'menu-impok') {
    const r = menuUI.imp ? importData(menuUI.imp.text) : { ok: false, why: '沒有選檔案' };
    menuUI.imp = null;
    if (!r.ok) { menuUI.dmsg = `<b class="no">匯入失敗：${r.why}</b>`; openMenu(); return; }
    location.reload(); return;   // 存檔整批換掉了：重新載入，從開場畫面讀新的
  }
  if (act === 'menu-switch') { $('modal').classList.add('hidden'); toTitle(); cs.sel = SLOT; openSelect(); return; }
  if (act === 'opt-disp' || act === 'opt-res') { menuDisplayAct(act, arg); return; }
  if (act === 'opt-lang') { if (menuWhere() === 'run') return; if (SAVE && menuWhere() === 'town') writeSave(); I18N.set(arg); return; }
  if (act === 'opt-mute') { if (SFX.muted === (arg === '1')) SFX.toggle(); }
  else if (act === 'opt-speed') OPTS.speed = +arg;
  else if (act === 'opt-pick') OPTS.minQ = +arg;
  else if (act === 'opt-compact') OPTS.compact = arg === '1';
  else if (act === 'opt-dmg') { OPTS.dmg = arg === '1'; if (G && typeof updateDmgPanel === 'function') updateDmgPanel(); }
  else if (act === 'opt-mini') OPTS.miniLocal = arg === '1';
  saveOpts(); openMenu();
}
// 選好要匯入的檔案：先檢查，沒問題就列出裡面的角色等玩家確認。
function menuImportPick(text) {
  const c = importCheck(text);
  menuUI.imp = c.ok ? { text, names: c.names, time: String(c.data.time || '').slice(0, 16).replace('T', ' ') } : null;
  menuUI.dmsg = c.ok ? '' : `<b class="no">${c.why}</b>`;
  openMenu('opts');
}
// 音量滑桿：拉的時候馬上生效，放開時播一聲讓你聽聽看。
$('panel').addEventListener('input', ev => { if (ev.target.id === 'opt-vol') { SFX.setVol(ev.target.value / 100); const b = document.getElementById('opt-volv'); if (b) b.textContent = ev.target.value + '%'; } });
$('panel').addEventListener('change', ev => { if (ev.target.id === 'opt-vol') SFX.play('pick'); });

// ---------- 角色與屬性配點 ----------
function attrRecommend(cls) {
  const b = CLASS_DEF[cls].attrs, vals = [...new Set(Object.values(b))].sort((x, y) => y - x), out = {};
  const main = Object.keys(b).filter(k => b[k] === vals[0]);
  for (const k of main) out[k] = 1;
  if (main.length === 1 && vals.length > 1) for (const k of Object.keys(b)) if (b[k] === vals[1]) out[k] = 2;
  return out;
}
// ---------- 主角視窗：裝備、背包、數值 ----------
// 這三頁要常常點來點去，所以不用手札那種分頁與歪斜的裝飾：版面平直、按鈕位置固定、點擊範圍大。
const HERO_TABS = [['equip', '裝備', 'E'], ['bag', '背包', 'B'], ['cards', '卡片', 'K'], ['char', '數值', 'C'], ['talent', '天賦', 'T']];
const HERO_OPEN = { equip: () => openEquip(), bag: () => openBag('bag'), cards: () => openCardBox(), char: () => openCharacter(), talent: () => openTalents() };
function heroWin(kind, o) {
  const dot = { bag: SAVE.bag.some(i => i.isNew), char: attrPointsLeft() > 0, talent: talentPointsLeft() > 0 };
  const tabs = o.noTabs ? '' : `<div class="win-tabs">${HERO_TABS.map(([id, name, key]) => `<button class="win-tab ${id === kind ? 'on' : ''}" data-act="hero-tab" data-arg="${id}">${name}<small>${key}</small>${dot[id] ? '<i></i>' : ''}</button>`).join('')}</div>`;
  const bar = (label, now, need, full, cls) => `<div class="win-lv"><b>${label}</b><div class="jr-bar ${cls}"><i style="width:${full ? 100 : Math.min(100, now / need * 100)}%"></i><span>${full ? '已滿級' : `${now} / ${need}`}</span></div></div>`;
  townPanel(kind, `<div class="win">
    <div class="win-head"><h1>${o.title || (SAVE.name ? csEsc(SAVE.name) + '・' : '') + jobName()}</h1>
      ${bar(`基礎 Lv ${SAVE.baseLv}`, SAVE.baseExp, BASE_EXP_PER_LEVEL * SAVE.baseLv, SAVE.baseLv >= LEVEL_CAP, '')}${bar(`職業 Lv ${SAVE.jobLv}`, SAVE.jobExp, JOB_EXP_PER_LEVEL * SAVE.jobLv, SAVE.jobLv >= jobCap(), 'job')}
      <div class="win-stat">金幣 <b>${SAVE.gold}</b>　精煉石 <b>${SAVE.stones}</b>　裝備分數 <b>${gearBonus().score}</b></div></div>
    ${tabs}<div class="win-body">${o.body}</div>
    <div class="win-foot"><div class="win-footl">${o.footLeft || ''}<span class="win-hint">${o.hint || ''}</span></div><button class="btn alt" data-act="resume" data-esc>關閉（Esc）</button></div></div>`, true);
}
// 裝備介面中間的角色：用紙娃娃畫（身體 + 身上穿的武器與盾牌），換裝備馬上看得到。
setInterval(() => {
  const cv = document.getElementById('eqdoll'); if (!cv) return;
  const c = cv.getContext('2d'), hk = heroKey(jobTier());
  c.clearRect(0, 0, 256, 256);
  drawDoll(c, hk, 'idle', performance.now() / 1000, 128, CELL - BASE_PAD, BODY, false, undefined, heroLook());
}, 100);
// ---------- 商人：販賣裝備、強化材料、購買裝備 ----------
const mc = { type: 'all', picked: new Set(), cards: false, refined: false, page: 0 };
const MC_PER = 44;   // 販賣頁一頁放幾件（11 欄 × 4 排），放不下就翻頁，不出現捲軸
function mcSellable() {
  return SAVE.bag.filter(it => !slotOf(it.uid) && tabMatch(it, mc.type));
}
function mcLeftText(ms) { const m = Math.max(0, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} 小時 ${m % 60} 分` : `${m} 分`; }
function openMerchant() {
  jrTips = {};
  const i = jr.sel.merchant, per = shopPeriod();
  const items = [
    { icon: `<img src="${ASSET}item_coin.webp" alt="">`, name: '販賣裝備', sub: '把用不到的換成金幣', tag: `${SAVE.bag.filter(it => !slotOf(it.uid)).length} 件`, tagCls: '' },
    { icon: `<img src="${ASSET}refine_stone.webp" alt="">`, name: '強化材料', sub: '精煉武器、防具用的', tag: `石 ${SAVE.stones}`, tagCls: 'go' },
    { icon: `<img src="${ASSET}equip_iron_sword.webp" alt="">`, name: '購買裝備', sub: '每 6 小時換一批', tag: mcLeftText(per.next - Date.now()), tagCls: '' },
  ];
  let page, foot = '';
  if (i === 0) {
    // 已經不在背包裡、或穿上去了的，從勾選清單拿掉
    for (const uid of [...mc.picked]) { const it = findItem(uid); if (!it || slotOf(uid)) mc.picked.delete(uid); }
    const list = mcSellable();
    const tabs = BAG_TABS.filter(t => t[0] !== 'mat').map(([k, n]) => `<button class="cd-tab ${k === mc.type ? 'on' : ''}" data-act="mc-type" data-arg="${k}">${n}<small>${SAVE.bag.filter(it => !slotOf(it.uid) && tabMatch(it, k)).length}</small></button>`).join('');
    const quick = TIERS.map((t, q) => { const n = list.filter(it => it.q === q).length; return `<button class="mc-q" data-act="mc-quick" data-arg="${q}" ${n ? '' : 'disabled'} style="border-color:${t.color};color:${t.color}">${t.name} ${n}</button>`; }).join('');
    const pages = Math.max(1, Math.ceil(list.length / MC_PER)); mc.page = clamp(mc.page, 0, pages - 1);
    const pager = pages > 1 ? `<span class="mc-pager"><button class="mc-q" data-act="mc-page" data-arg="-1" ${mc.page ? '' : 'disabled'}>◀</button><b>${mc.page + 1} / ${pages}</b><button class="mc-q" data-act="mc-page" data-arg="1" ${mc.page < pages - 1 ? '' : 'disabled'}>▶</button></span>` : '';
    const cells = list.slice(mc.page * MC_PER, (mc.page + 1) * MC_PER).map(it => `<button class="cell ${mc.picked.has(it.uid) ? 'sel' : ''}" style="border-color:${TIERS[it.q].color}" data-act="mc-pick" data-arg="${it.uid}"${tipKey(itemTip(it))} data-tipside="page">
        <img src="${ASSET + gearIcon(it)}" alt="">${sockPips(it, 'mini')}${it.refine ? `<em>+${it.refine}</em>` : ''}<span class="mc-pr">${sellValue(it)}</span></button>`).join('') || '<p class="cd-empty">沒有可以賣的裝備。穿在身上的不會列出來。</p>';
    let total = 0; for (const uid of mc.picked) total += sellValue(findItem(uid));
    page = `<div class="cd-tabs">${tabs}${pager}</div>
      <div class="mc-quick"><span>一鍵勾選：</span>${quick}<button class="mc-q" data-act="mc-clear">全部取消</button>
        <label><input type="checkbox" data-act="mc-opt" data-arg="cards" ${mc.cards ? 'checked' : ''}>包含已插卡的</label><label><input type="checkbox" data-act="mc-opt" data-arg="refined" ${mc.refined ? 'checked' : ''}>包含已精煉的</label></div>
      <div class="mc-grid">${cells}</div>
      <p class="jr-text mc-note">點裝備就會勾起來，再點一次取消。賣價比分解多五成，但拿不到精煉石；插著的卡片會自動退回卡片匣。穿在身上的不能賣。</p>`;
    foot = `<button class="btn ${mc.picked.size ? 'sel' : ''} ticket" data-act="mc-sell" ${mc.picked.size ? '' : 'disabled'}>${mc.picked.size ? `販賣 ${mc.picked.size} 件　+${total} 金幣` : '先勾選要賣的裝備'}<small>${mc.picked.size ? '空白鍵' : ''}</small></button>`;
  } else if (i === 1) {
    const row = (n) => { const price = STONE_PRICE * n, ok = SAVE.gold >= price; return `<button class="btn small ${ok ? 'sel' : ''}" data-act="mc-stone" data-arg="${n}" ${ok ? '' : 'disabled'}>×${n}　${price} 金幣</button>`; };
    page = `<div class="jr-hero"><img src="${ASSET}refine_stone.webp" alt=""><div><h2>精煉石</h2><p>精煉武器、防具、飾品都用它，每敲一次消耗 1 顆</p></div></div>
      <div class="mc-row"><div><b>精煉石</b><small>持有 ${SAVE.stones} 顆・每顆 ${STONE_PRICE} 金幣</small></div><div class="mc-btns">${row(1)}${row(10)}</div></div>
      <p class="jr-text">精煉要找廣場上的鐵匠。精英怪、小頭目和首領也會掉精煉石，分解稀有以上的裝備也會多 1 顆。</p>`;
  } else {
    const { list } = shopStock();
    const rows = list.map((it, k) => {
      const sold = SAVE.shop.bought.includes(k), price = buyPrice(it), ok = !sold && SAVE.gold >= price, can = wearable(it);
      return `<div class="mc-item ${sold ? 'sold' : ''}" style="--q:${TIERS[it.q].color}"${tipKey(itemTip(it))} data-tipside="page"><span class="mc-ico"><img src="${ASSET + gearIcon(it)}" alt="">${sockPips(it, 'mini')}</span>
        <span class="etxt"><b>${equipName(it)}</b><small><i class="mc-qt">${TIERS[it.q].name}</i>${RANK_LABEL[itemRank(it) - 1]}・詞條 ${it.lines.length}</small>${can ? '' : '<i class="mc-no">目前職業穿不了</i>'}</span>
        <button class="btn small ${ok ? 'sel' : ''}" data-act="mc-buy" data-arg="${k}" ${ok ? '' : 'disabled'}>${sold ? '已售出' : `<img src="${ASSET}item_coin.webp" alt="">${price}`}</button></div>`;
    }).join('');
    page = `<p class="jr-text mc-note">這一批還有 <b>${mcLeftText(per.next - Date.now())}</b> 換貨（每天 00:00、06:00、12:00、18:00 各換一次）。貨色跟著你打到第幾站走，現在是第 ${shopTier()} 階。滑鼠移到裝備上看詳細數值。</p>
      <div class="mc-list">${rows}</div>`;
  }
  journal('merchant', { npc: 'npc_merchant', title: '商人的貨單', quote: '「來來來，看一看！好東西不等人，六個時辰就換一批。」', listTitle: '想做什麼', note: `金幣 <b>${SAVE.gold}</b>`, items, page, foot, pageCls: 'fit' });
}
// ---------- 卡片匣（角色視窗的「卡片」分頁） ----------
// 只列手上有的卡（放在卡片匣裡的和已經插在裝備上的），沒拿到的不顯示——這是自己的卡片收納，不是圖鑑。
// 左邊是卡片格（可依部位篩選），右邊是選中那張卡的詳情：效果、能插的部位、來源、手上幾張、插在哪幾件裝備上。
// 卡面用的是那隻怪物自己的圖，照 sprbox.js 的範圍置中。
const cardUI = { tab: 'all', sel: null };
const CARD_TABS = [['all', '全部'], ['weapon', '武器'], ['head', '頭部'], ['armor', '護甲'], ['shield', '盾牌'], ['cloak', '披肩'], ['shoes', '鞋子'], ['acc', '飾品']];
// 每張卡：卡片匣裡幾張、插在裝備上幾張（以及是哪幾件）。
function cardCounts() {
  const o = {};
  for (const id in CARDS) o[id] = { loose: SAVE.cards[id] || 0, used: 0, on: [] };
  for (const it of SAVE.bag) for (const c of it.cards) if (o[c]) { o[c].used++; o[c].on.push(it); }
  return o;
}
function cardStage(id) { for (let i = 0; i < STAGES.length; i++) { const s = STAGES[i]; if ((s.boss && s.boss[1] === id) || s.mobs.some(m => m[1] === id) || s.minis.some(m => m[2] === id)) return i; } return -1; }
function cardFace(id, cls) {
  const c = CARDS[id], en = ENEMIES[id];
  return `<span class="cd-face ${c.boss ? 'boss' : c.mini ? 'mini' : ''} ${cls || ''}">${en ? sprTile(en.sprite, 'move', 'cd-art') : `<img class="cd-art" src="${ASSET}card_icon.webp" alt="">`}</span>`;
}
function openCardBox() {
  jrTips = {};
  const cnt = cardCounts(), ids = Object.keys(CARDS);
  const has = id => cnt[id].loose + cnt[id].used > 0;
  const inTab = id => cardUI.tab === 'all' || CARDS[id].slot === cardUI.tab;
  const shown = ids.filter(id => inTab(id) && has(id));
  if (!shown.includes(cardUI.sel)) cardUI.sel = shown[0] || null;
  const tabs = CARD_TABS.map(([k, n]) => {
    const num = ids.filter(id => k === 'all' || CARDS[id].slot === k).reduce((a, id) => a + cnt[id].loose + cnt[id].used, 0);
    return `<button class="cd-tab ${k === cardUI.tab ? 'on' : ''}" data-act="cd-tab" data-arg="${k}">${n}<small>${num}</small></button>`;
  }).join('');
  const cells = shown.map(id => {
    const c = CARDS[id], n = cnt[id], own = has(id);
    return `<button class="cd-cell ${id === cardUI.sel ? 'sel' : ''} ${own ? '' : 'none'}" data-act="cd-sel" data-arg="${id}"${tipKey(cardTip(id))}>${cardFace(id)}<b>${c.name.replace(/卡$/, '')}</b>${n.loose ? `<em>${n.loose}</em>` : ''}${n.used ? `<i>插 ${n.used}</i>` : ''}</button>`;
  }).join('') || `<p class="cd-empty">${cardUI.tab === 'all' ? '還沒有卡片。' : `還沒有${CARD_TABS.find(t => t[0] === cardUI.tab)[1]}用的卡片。`}打倒敵人有機會掉落牠的卡片（一般 0.02%、精英版 2%、小頭目 5%、首領 10%），各站會掉哪些卡可以在遠征手札裡看。</p>`;
  let detail = '<p class="cd-empty">點選卡片即可查看效果。</p>';
  if (cardUI.sel) {
    const id = cardUI.sel, c = CARDS[id], n = cnt[id], en = ENEMIES[id], si = cardStage(id), own = has(id);
    const fx = fxLines(c.fx).map(x => `<li>${x}</li>`).join('');
    const src = en ? `<b>${en.name}</b>${si >= 0 ? `（第 ${si + 1} 站　${STAGES[si].name}）` : ''}<br>${c.boss ? '擊敗首領時 10%' : c.mini ? '擊敗小頭目時 5%' : '一般 0.02%、精英版 2%'}` : '—';
    const onList = n.on.length ? n.on.map(it => `<li><span style="color:${TIERS[it.q].color}">${equipName(it)}</span>${slotOf(it.uid) ? '<small>穿戴中</small>' : ''}</li>`).join('') : '<li class="dim">還沒有插在任何裝備上</li>';
    const total = n.loose + n.used;
    detail = `<div class="cd-top">${cardFace(id, 'big' + (own ? '' : ' none'))}<div><h3>${c.name}</h3><span class="chip">${c.boss ? '首領卡' : c.mini ? '小頭目卡' : '怪物卡'}</span><span class="chip">${cardSlotName(id)}</span>
        <p class="cd-own">${own ? `持有 <b>${total}</b> 張（卡片匣 ${n.loose}、已插 ${n.used}）` : '尚未取得'}</p></div></div>
      <h5>效果（插在${cardSlotName(id)}的卡槽上）</h5><ul class="cd-fx">${fx}</ul>
      ${n.used > 3 ? '<p class="cd-warn">同名的卡片最多 3 張有效，多插的不會再加成。</p>' : ''}
      <h5>來源</h5><p class="cd-src">${src}</p>
      <h5>插在這些裝備上</h5><ul class="cd-on">${onList}</ul>
      ${n.loose ? '<button class="btn small" data-act="cd-equip">到裝備介面插卡（E）</button>' : ''}`;
  }
  const kinds = ids.filter(has).length, totalAll = ids.reduce((a, id) => a + cnt[id].loose + cnt[id].used, 0);
  heroWin('cards', {
    body: `<div class="cd"><div class="cd-left"><div class="cd-tabs">${tabs}</div>
      <div class="cd-grid">${cells}</div></div><div class="cd-detail">${detail}</div></div>`,
    hint: `持有 ${totalAll} 張卡片（${kinds} 種）。卡片要插在裝備的卡槽上才有效，可以免費拆下來換。`,
  });
}
// 裝備上的卡槽標記：一格一個小菱形，插了卡的是實心金色，空的是空心。沒有卡槽就不畫。
function sockPips(it, cls) {
  const n = itemSlots(it); if (!n) return '';
  let h = '';
  for (let i = 0; i < n; i++) h += `<u class="${it.cards[i] ? 'on' : ''}"></u>`;
  return `<span class="sockpips ${cls || ''}" title="卡槽 ${it.cards.length} / ${n}">${h}</span>`;
}
// 裝備介面裡「目前穿的」那一件的卡槽：直接在這裡插卡、拔卡。
function eqSockets(worn) {
  const n = itemSlots(worn);
  if (!n) return '<div class="esock none">這件裝備沒有卡槽。</div>';
  let h = '<div class="esocks">';
  for (let i = 0; i < n; i++) {
    const c = worn.cards[i];
    h += c ? `<div class="esock"${tipKey(cardTip(c))}>${cardFace(c)}<span><b>${CARDS[c].name}</b><small>${cardText(c)}</small></span><button class="btn small" data-act="eq-uncard" data-arg="${i}">拔下</button></div>`
      : `<div class="esock empty ${eq.sock === i ? 'on' : ''}"><span class="cd-face blank">＋</span><span><b>空卡槽</b><small>可以插${TYPE_NAME[BASE_BY_ID[worn.base].type]}用的卡</small></span><button class="btn small ${eq.sock === i ? 'sel' : ''}" data-act="eq-sock" data-arg="${i}" ${i > worn.cards.length ? 'disabled' : ''}>${eq.sock === i ? '取消' : '插卡'}</button></div>`;
  }
  return h + '</div>';
}
// 選了空卡槽之後，中間那一格改成可以插的卡片清單。
function eqPicker(worn) {
  const n = worn ? itemSlots(worn) : 0;
  let h = '';
  if (worn && eq.sock >= 0 && eq.sock < n && !worn.cards[eq.sock]) {
    const all = Object.keys(SAVE.cards).filter(c => SAVE.cards[c] > 0 && CARDS[c]), have = all.filter(c => cardFits(c, worn));
    h += `<div class="epick">${have.length ? have.map(c => `<button class="cd-cell" data-act="eq-card" data-arg="${c}"${tipKey(cardTip(c))}>${cardFace(c)}<b>${CARDS[c].name.replace(/卡$/, '')}</b><em>${SAVE.cards[c]}</em><small>${cardText(c)}</small></button>`).join('')
      : `<p class="empty">${all.length ? `手上的卡片都不能插在${TYPE_NAME[BASE_BY_ID[worn.base].type]}上。` : '卡片匣裡沒有卡片。'}</p>`}</div>`;
  }
  return h;
}
// 一件裝備帶來的所有加成（基礎數值、前綴、固有詞條、卡片），用來比較兩件裝備。
function itemBonus(it) {
  const o = {}; if (!it) return o;
  const add = (k, v) => { o[k] = (o[k] || 0) + v; };
  add(BASE_BY_ID[it.base].stat, equipBaseValue(it));
  if (BASE_BY_ID[it.base].trait) add(BASE_BY_ID[it.base].trait, equipTrait(it));
  if (BASE_BY_ID[it.base].extra) add(BASE_BY_ID[it.base].extra, equipExtra(it));
  if (it.prefix) add('attr:' + it.prefix, it.prefixV);
  for (const l of itemLines(it)) add(l.k, l.v);
  for (const c of it.cards) for (const k in CARDS[c].fx) add(k, CARDS[c].fx[k]);
  return o;
}
function diffText(k, d) {
  if (k.startsWith('attr:')) return `${ATTR_NAMES[k.slice(5)]} ${d > 0 ? '+' : '−'}${Math.round(Math.abs(d) * 10) / 10}`;
  return statText(k, Math.abs(d)).replace(' +', d > 0 ? ' +' : ' −');
}
// ---------- 裝備、卡片、寵物的提示卡（2026-12-01 重做） ----------
// 同一套版面：上面是品階色的標題帶（大圖示、名字、右邊一個數字徽章），接著是標籤、主要數值（大字加一條擲骰的進度條）、
// 各條詞條（右邊一小條顯示擲到幾成）、分段的補充（套裝、卡槽、來源），最下面是提示。
// o：color 主色、icon 圖示的 HTML、stars 幾顆星、title、sub、badge [數字, 小字]、tags [[文字, 樣式]]、
//    main { label, value, pct, note }、rows [{ text, pct, note, cls }]、secs [[標題, HTML]]、foot
function richTip(o) {
  const bar = p => `<span class="tx-mini"><i style="width:${Math.max(4, Math.min(100, p))}%"></i></span>`;
  // 詞條拆成「名稱」和「數值」兩段：數值做成小牌子靠右對齊，一眼掃得到；負的數值是紅牌。
  const cut = t => { const fine = t.startsWith('★ '), m = splitStat(fine ? t.slice(2) : t); return m[1] && !/[<（]/.test(m[0]) ? `<span class="tx-t">${fine ? '<s>★</s>' : ''}${m[0]}</span><b class="tx-v ${/^[−-]/.test(m[1]) ? 'neg' : ''}">${m[1]}</b>` : `<span class="tx-t">${t}</span>`; };
  const rows = (o.rows || []).map(r => `<div class="tx-row ${r.cls || ''}"><i></i><span class="tx-c">${r.cls === 'none' ? r.text : cut(r.text)}</span>${r.pct !== undefined ? bar(r.pct) : '<span></span>'}<em>${r.note || (r.pct !== undefined ? Math.round(r.pct) + '%' : '')}</em></div>`).join('');
  return `<div class="tx" style="--q:${o.color || '#998c7a'}"><div class="tx-head"><div class="tx-ico">${o.icon || ''}${o.stars ? `<span class="tx-stars">${'★'.repeat(o.stars)}</span>` : ''}</div>
    <div class="tx-name"><b>${o.title}</b><small>${o.sub || ''}</small></div>${o.badge ? `<div class="tx-badge"><b>${o.badge[0]}</b><small>${o.badge[1]}</small></div>` : ''}</div>`
    + (o.tags && o.tags.length ? `<div class="tx-tags">${o.tags.map(g => `<span class="${g[1] || ''}">${g[0]}</span>`).join('')}</div>` : '')
    + (o.main ? `<div class="tx-main"><span>${o.main.label}</span><b>${o.main.value}</b>${o.main.pct !== undefined ? `<div class="tx-bar"><i style="width:${Math.max(3, Math.min(100, o.main.pct))}%"></i></div>` : ''}${o.main.note ? `<small>${o.main.note}</small>` : ''}</div>` : '')
    + (rows ? `<div class="tx-rows">${rows}</div>` : '')
    + (o.secs || []).filter(s => s && s[1]).map(s => `<div class="tx-sec"><u>${s[0]}</u>${s[1]}</div>`).join('')
    + (o.foot ? `<div class="tx-foot">${o.foot}</div>` : '') + '</div>';
}
// 把「攻擊速度 +4%」拆成名稱和數值兩段。
function splitStat(s) { const m = /^(.*?)\s*([+−-]\s*[\d.]+.*)$/.exec(s); return m ? [m[1], m[2]] : [s, '']; }
function itemTip(it) {
  const base = BASE_BY_ID[it.base], slot = slotOf(it.uid), q = TIERS[it.q], rank = itemRank(it);
  const tags = [[q.name, 'q'], [TYPE_NAME[base.type]]];
  if (base.type === 'weapon' && WT_NAME[weaponType(it)]) { tags.push([WT_NAME[weaponType(it)]]); tags.push([TWO_HAND.includes(weaponType(it)) ? '雙手武器' : '單手武器']); }
  if (base.job3) tags.push([CLASS_DEF[base.cls].tiers[2] + '專屬', 'gold']);
  if (it.refine) tags.push([`精煉 +${it.refine}`, 'gold']);
  if (slot) tags.push([isOffhand(it) ? '拿在左手（攻擊力算 50%）' : '穿戴中', 'ok']);
  if (!weaponOk(it)) tags.push([`${CLASS_GEAR[heroClass()].name}不能裝備`, 'bad']);
  else if (shieldBlocked(it)) tags.push(['拿著雙手武器，不能配盾', 'bad']);
  else if (twoHanded(it) && CLASS_GEAR[heroClass()].shield && !slot) tags.push(['穿上會卸下盾牌']);
  if (!rankOk(it)) tags.push([`${RANK_LABEL[rank - 1]}後才能穿`, 'bad']);
  const rollPct = Math.round((it.roll - ROLL_MIN) / (ROLL_MAX - ROLL_MIN) * 100), ms = splitStat(statText(base.stat, equipBaseValue(it)));
  const rows = [];
  const rfN = slot => { const n = refineHits(it, slot); return n ? `精煉 +${n * 10}%` : ''; };   // 這一條被精煉強化了多少
  if (base.trait) rows.push({ text: statText(base.trait, equipTrait(it)), note: '特性' + (rfN('trait') ? '・' + rfN('trait') : '') });
  if (base.extra) { const s = statText(base.extra, equipExtra(it)); rows.push({ text: s, note: '專屬' + (rfN('extra') ? '・' + rfN('extra') : ''), cls: 'gold' }); }
  if (it.prefix) rows.push({ text: `${ATTR_NAMES[it.prefix]} +${it.prefixV}`, note: '前綴' });
  itemLines(it).forEach((l, i) => rows.push({ text: (l.p >= FINE_ROLL ? '★ ' : '') + lineText(l), pct: l.p * 100, cls: l.p >= FINE_ROLL ? 'fine' : '', note: rfN(i) ? `${Math.round(l.p * 100)}%・${rfN(i)}` : undefined }));
  if (!rows.length) rows.push({ text: '沒有附加詞條（品階越高、詞條越多；起始裝備一條都沒有）', cls: 'none' });
  const secs = [];
  if (base.job3) {
    const n = saintWorn();
    // 套裝：列出整套有哪幾件（身上穿著的亮起來）、幾件有什麼效果、在哪裡掉。
    const mine = base.cls === heroClass(), setB = SAINT_BASES.filter(b => b.cls === base.cls), wornIds = SLOTS.map(sl => findItem(SAVE.equipped[sl.id])).filter(Boolean).map(w => w.base);
    const nn = mine ? n : 0;
    secs.push([`${CLASS_DEF[base.cls].tiers[2]}天裝（${nn} / ${setB.length} 件）${SAVE.job3 && mine ? '' : `・${mine ? '三轉後才能穿' : '這個職業不能穿'}`}`,
      `<div class="tx-pieces">${setB.map(b => `<span class="${mine && wornIds.includes(b.id) ? 'on' : ''}">${b.name}</span>`).join('')}</div>`
      + SAINT_SET.map(st => `<div class="tx-set ${nn >= st[0] ? 'on' : ''}"><b>${st[0]} 件</b>${st[2]}</div>`).join('')
      + '<div class="tx-line dim">第 5、6 關掉落（每件裝備有 12% 機率換成天裝）</div>']);
  }
  const ns = itemSlots(it);
  if (ns) {
    let h = '';
    for (let k = 0; k < ns; k++) { const c = it.cards[k]; h += c ? `<div class="tx-sock on"><i></i><span><b>${CARDS[c].name}</b>${cardText(c)}</span></div>` : '<div class="tx-sock"><i></i><span>空卡槽</span></div>'; }
    secs.push([`卡槽 ${it.cards.length} / ${ns}`, `<div class="tx-socks">${h}</div>`]);
  }
  const cls = gearClasses(it.base);
  // 還沒穿上的：跟身上同一格那件比分數（那一格空著就不比）。
  if (!slot && wearable(it)) {
    const ids = SLOTS.filter(sl => sl.type === base.type).map(sl => sl.id), worn = ids.every(k => findItem(SAVE.equipped[k])) ? findItem(SAVE.equipped[ids[0]]) : null;
    if (worn) { const d = equipScore(it) - equipScore(worn); tags.push(d > 0 ? [`▲ 比身上的高 ${d} 分`, 'ok'] : d < 0 ? [`▼ 比身上的低 ${-d} 分`, 'low'] : ['＝ 和身上的同分']); }
    else if (ids.length) tags.push(['這一格還空著', 'ok']);
  }
  const me = heroClass();
  return richTip({ color: q.color, icon: `<img src="${ASSET + gearIcon(it)}" alt="">`, stars: RANK_NAME[it.base] ? rank : 0, title: equipName(it),
    sub: `${RANK_NAME[it.base] ? RANK_LABEL[rank - 1] + '裝備・' : ''}第 ${it.tier} 階`, badge: [equipScore(it), '分數'], tags,
    main: { label: ms[0], value: ms[1], pct: rollPct, note: `基礎數值・擲到 ${rollPct}%` + (base.stat === 'atk' ? `　・　每 1 點攻擊力 = 所有傷害 +${ATK_DMG * 100}%` : '') }, rows, secs,
    foot: (base.job3 ? `只有${CLASS_DEF[base.cls].tiers[2]}能穿` : cls ? `<div class="tx-cls"><em>可用職業</em>${cls.map(c => `<i class="${c === me ? 'me' : ''}">${CLASS_GEAR[c].name}</i>`).join('')}${ns ? '' : '<i class="no">沒有卡槽</i>'}</div>` : '所有職業都能穿') + (ns || (cls && !base.job3) ? '' : '　・　沒有卡槽') });
}
// 卡片的提示卡。
function cardTip(id) {
  const c = CARDS[id], en = ENEMIES[id], n = cardCounts()[id], si = cardStage(id), total = n.loose + n.used;
  const kind = c.boss ? '首領卡' : c.mini ? '小頭目卡' : '怪物卡', color = c.boss ? '#c9562b' : c.mini ? '#c98a1e' : '#5a8f3a';
  const fx = fxLines(c.fx).map(x => ({ text: x }));
  const secs = [CARD_SP[id] ? ['特殊效果', `<div class="tx-line"><b style="background:${CARD_SP[id].color};color:#2a1d0a;padding:0 6px;border-radius:5px;border:1.5px solid #2a1d0a">◆ ${CARD_SP[id].name}</b></div><div class="tx-line">${CARD_SP[id].text}</div><div class="tx-line dim">同一張卡插幾張，特殊效果都只算一次</div>`] : null, ['來源', en ? `<div class="tx-line"><b>${en.name}</b>${si >= 0 ? `　第 ${si + 1} 站・${STAGES[si].name}` : ''}</div><div class="tx-line dim">${c.boss ? '擊敗首領時 10%' : c.mini ? '擊敗小頭目時 5%' : '一般 0.02%、精英版 2%'}</div>` : '']];
  if (n.on.length) secs.push(['插在這些裝備上', n.on.slice(0, 4).map(it => `<div class="tx-line"><b style="color:${TIERS[it.q].color}">${equipName(it)}</b>${slotOf(it.uid) ? '　穿戴中' : ''}</div>`).join('') + (n.on.length > 4 ? `<div class="tx-line dim">……共 ${n.on.length} 件</div>` : '')]);
  return richTip({ color, icon: en ? sprTile(en.sprite, 'move') : `<img src="${ASSET}card_icon.webp" alt="">`, title: c.name, sub: `${kind}・插在${cardSlotName(id)}`,
    badge: [total, '持有'], tags: [[kind, 'q'], [cardSlotName(id)], [total ? `卡片匣 ${n.loose}・已插 ${n.used}` : '尚未取得', total ? '' : 'bad']],
    rows: fx, secs, foot: '同名的卡片最多 3 張有效。卡片可以免費拆下來換。' });
}
// 寵物的提示卡。
function petTipCard(id) {
  const pt = PETS[id], own = SAVE.pets[id], lv = own ? petLevel(own.aff) : 0, en = ENEMIES[pt.from], active = SAVE.pet === id, evo = petEvo(id);
  const ms = splitStat(statText(pt.stat, petValue(id, evo, Math.max(1, lv))));
  const pips = PET_AFF.map((a, k) => `<i class="${k < lv ? 'on' : ''}"><b>Lv ${k + 1}</b>${splitStat(statText(pt.stat, petValue(id, evo, k + 1)))[1]}</i>`).join('');
  const next = own ? PET_AFF[lv] : 0, prev = own ? PET_AFF[lv - 1] : 0;
  const secs = [['各等級的加成', `<div class="tx-pips">${pips}</div>`]];
  secs.push(['蛋的來源', `<div class="tx-line"><b>${pt.fromName}</b></div><div class="tx-line dim">${en && en.rank ? '擊敗首領時 5%' : '一般 0.01%、精英版 1%'}</div>`]);
  return richTip({ color: '#3f8f8a', icon: `<img src="${ASSET + (own ? petIcon(id) : eggIcon(id))}" alt="">`, title: own ? petName(id) + (evo ? ' ' + '★'.repeat(evo) : '') : '還沒孵出來的蛋', sub: own ? `${pt.fromName}的${PET_EVO_TAG[evo]}` : `蛋由「${pt.fromName}」掉落`,
    badge: own ? [lv, '等級'] : null, tags: [['寵物', 'q'], own ? [active ? '出戰中' : '休息中', active ? 'ok' : ''] : ['尚未取得', 'bad']],
    main: { label: (own ? '目前加成　' : '1 級的加成　') + ms[0], value: ms[1], pct: own ? (next ? (own.aff - prev) / (next - prev) * 100 : 100) : undefined, note: own ? `親密度 ${own.aff}${next ? ` / ${next}` : evo >= PET_EVO_MAX ? '・已滿級' : '・已滿，可以找寵物管理員進化'}（帶牠出戰，每存活 1 分鐘 +1）` : '拿到蛋之後，結算時就會孵化' },
    secs, foot: '出戰時跟在身邊，不攻擊也不會受傷。每局只能帶一隻。' });
}

// 裝備頁：十個部位排在兩側，中間是主角；點一個部位，下面列出目前穿的、比較、可以換的。
const eq = { slot: 'weapon', cand: 0 };
const EQ_LEFT = ['head1', 'head2', 'head3', 'armor', 'cloak'], EQ_RIGHT = ['weapon', 'shield', 'shoes', 'acc1', 'acc2'];
function autoEquip() {
  const used = new Set();
  for (const sl of SLOTS) {
    const best = SAVE.bag.filter(i => BASE_BY_ID[i.base].type === sl.type && !used.has(i.uid) && wearable(i)).sort((a, b) => equipScore(b) - equipScore(a))[0];
    if (best) { SAVE.equipped[sl.id] = best.uid; used.add(best.uid); best.isNew = false; } else delete SAVE.equipped[sl.id];
  }
  // 挑到雙手武器時再比一次：「最好的單手武器 + 最好的盾牌」分數加起來比較高的話，改穿那一組。
  const w2 = findItem(SAVE.equipped.weapon);
  if (twoHanded(w2) && CLASS_GEAR[heroClass()].shield) {
    const top = f => SAVE.bag.filter(f).sort((a, b) => equipScore(b) - equipScore(a))[0];
    const w1 = top(i => BASE_BY_ID[i.base].type === 'weapon' && !twoHanded(i) && weaponOk(i) && rankOk(i) && (!BASE_BY_ID[i.base].job3 || wearable(i)));
    const sh = top(i => BASE_BY_ID[i.base].type === 'shield' && weaponOk(i) && rankOk(i) && (!BASE_BY_ID[i.base].job3 || (!!SAVE.job3 && BASE_BY_ID[i.base].cls === heroClass())));
    if (w1 && sh && equipScore(w1) + equipScore(sh) > equipScore(w2)) { SAVE.equipped.weapon = w1.uid; SAVE.equipped.shield = sh.uid; w1.isNew = sh.isNew = false; }
  }
  // 可以雙持的職業：左手沒有盾牌可拿時，放第二好的主武器。
  if (dualType() && !SAVE.equipped.shield && !twoHandWorn() && SAVE.equipped.weapon) {
    const o = SAVE.bag.filter(i => i.uid !== SAVE.equipped.weapon && offhandOk(i)).sort((a, b) => equipScore(b) - equipScore(a))[0];
    if (o) { SAVE.equipped.shield = o.uid; o.isNew = false; }
  }
  fixHands();
}
function openEquip() {
  jrTips = {};
  const slotBtn = id => {
    const sl = Object.assign({}, SLOTS.find(x => x.id === id), id === 'shield' && dualType() ? { name: '左手（盾牌或副手）' } : null), it = findItem(SAVE.equipped[id]);
    return `<button class="eslot ${eq.slot === id ? 'on' : ''}" data-act="eq-slot" data-arg="${id}"${it ? tipKey(itemTip(it)) : ''} ${it ? `style="border-color:${TIERS[it.q].color}"` : ''}>
      ${it ? `<img src="${ASSET + gearIcon(it)}" alt="">` : '<span class="noimg"></span>'}
      <span class="etxt"><small>${sl.name}</small>${it ? `<b style="color:${TIERS[it.q].color}">${equipName(it)}</b>` : '<b class="none">（空）</b>'}</span>${it ? sockPips(it) : ''}${it ? `<em>${equipScore(it)}</em>` : ''}</button>`;
  };
  const sl = SLOTS.find(x => x.id === eq.slot), worn = findItem(SAVE.equipped[eq.slot]);
  const cands = SAVE.bag.filter(i => i !== worn && (BASE_BY_ID[i.base].type === sl.type ? wearable(i) : sl.id === 'shield' && !twoHandWorn() && i.uid !== SAVE.equipped.weapon && offhandOk(i))).sort((a, b) => equipScore(b) - equipScore(a));
  const cand = cands.find(i => i.uid === eq.cand) || null;
  const wornBox = worn
    ? `<div class="erow"><img src="${ASSET + gearIcon(worn)}" alt="" style="border-color:${TIERS[worn.q].color}"><div><b style="color:${TIERS[worn.q].color}">${equipName(worn)}</b><small>${TIERS[worn.q].name}・裝備分數 ${equipScore(worn)}・精煉 +${worn.refine}・卡片 ${worn.cards.length}/${itemSlots(worn)}</small></div></div>
       ${eqSockets(worn)}<p>${equipLines(worn).join('<br>')}</p><div class="ebtns"><button class="btn small" data-act="eq-off">卸下</button><button class="btn small alt" data-act="eq-bag" data-arg="${worn.uid}">在背包裡看（精煉、分解）</button></div>`
    : '<p class="empty">這個部位目前是空的。從右邊挑一件穿上。</p>';
  let cmpBox = '<p class="empty">點右邊清單裡的裝備，這裡會列出換上之後每項數值的增減。</p>';
  if (cand) {
    const a = itemBonus(worn), b = itemBonus(cand), keys = [...new Set([...Object.keys(a), ...Object.keys(b)])], ds = equipScore(cand) - (worn ? equipScore(worn) : 0);
    cmpBox = `<div class="erow"><img src="${ASSET + gearIcon(cand)}" alt="" style="border-color:${TIERS[cand.q].color}"><div><b style="color:${TIERS[cand.q].color}">${equipName(cand)}</b><small>換上之後</small></div></div>
      <p><b class="${ds >= 0 ? 'yes' : 'no'}">裝備分數 ${ds >= 0 ? '▲ +' : '▼ '}${ds}</b><br>${keys.map(k => { const d = (b[k] || 0) - (a[k] || 0); return Math.abs(d) < 1e-9 ? '' : `<span class="${d > 0 ? 'yes' : 'no'}">${d > 0 ? '▲' : '▼'} ${diffText(k, d)}</span><br>`; }).join('')}</p>
      <div class="ebtns"><button class="btn small sel" data-act="eq-wear" data-arg="${cand.uid}">穿上（空白鍵）</button></div>`;
  }
  const list = cands.length ? cands.map(i => {
    const d = equipScore(i) - (worn ? equipScore(worn) : 0), other = slotOf(i.uid);
    return `<div class="ecand ${cand === i ? 'on' : ''}" data-act="eq-cand" data-arg="${i.uid}"${tipKey(itemTip(i))}>
      <img src="${ASSET + gearIcon(i)}" alt="" style="border-color:${TIERS[i.q].color}"><span class="etxt"><b style="color:${TIERS[i.q].color}">${equipName(i)}</b><small>${statText(BASE_BY_ID[i.base].stat, equipBaseValue(i))}・詞條 ${i.lines.length}${other ? '・另一格穿著' : ''}${i.isNew ? '・新' : ''}</small></span>${sockPips(i)}
      <em class="${d >= 0 ? 'yes' : 'no'}">${equipScore(i)} ${d >= 0 ? '▲' : '▼'}${Math.abs(d)}</em><button class="btn small" data-act="eq-wear" data-arg="${i.uid}">穿上</button></div>`;
  }).join('') : '<p class="empty">背包裡沒有這個部位的其他裝備。</p>';
  const sprite = heroSprite(jobTier(), 'idle'), pickBox = eqPicker(worn);
  heroWin('equip', {
    body: `<div class="eq"><div class="eq-col">${EQ_LEFT.map(slotBtn).join('')}</div>
        <div class="eq-mid">${ready(img(ANIMS[heroKey(jobTier()) + '_b'].idle.file)) ? '<canvas class="heroanim doll" id="eqdoll" width="256" height="256"></canvas>' : `<div class="heroanim" style="background-image:url('${ASSET}${sprite}_idle.webp')"></div>`}<button class="btn small" data-act="eq-auto">一鍵穿裝</button><small>每個部位換上裝備分數最高的那一件</small></div>
        <div class="eq-col">${EQ_RIGHT.map(slotBtn).join('')}</div></div>
      <div class="eq-bot"><div class="ebox"><h5>${sl.name}・目前穿的</h5>${wornBox}</div><div class="ebox"><h5>${pickBox ? `選一張卡片插在「${equipName(worn)}」上` : '比較'}</h5>${pickBox || cmpBox}</div><div class="ebox list"><h5>可以換的（${cands.length}）</h5>${list}</div></div>`,
    hint: '點部位看可以換什麼；清單裡直接按「穿上」，或先點一下看比較。穿著的裝備可以直接在這裡插卡、拔卡。',
  });
}

// 每 1 點屬性給什麼（GDD §3.1）。
const ATTR_PER = {
  strength: ['物理傷害 +2%', '防禦 +1'], constitution: ['最大生命 +10', '每秒生命回復 +0.05'], agility: ['爆擊率 +1%（上限 60%）', '攻擊速度 +1%'],
  intelligence: ['魔法傷害 +2%', '吟唱速度 +1%'], luck: ['掉落率 +2%', '迴避率 +1%（上限 40%）'], spirit: ['魔法防禦 +1', '魔法傷害 +0.5%'],
};
// 進地圖當下的戰鬥數值：職業、配點、裝備、卡片、寵物、永久強化、常駐的天賦都算進去；局內的卡片與道具不算。
function previewStats() {
  const g = gearBonus(), a = {}, pm = SAVE.perm, tv = (b, k) => (SAVE.talents[b] || {})[k] || 0, adv = (base, key, v2, v3) => v2 * tv(base + '2', key) + v3 * tv(base + '3', key), gs = k => g.stats[k] || 0;
  // 劍士的特性是固定的傷害加成；遊俠的特性是「移動中」才有的增傷，不算在這張表裡。
  const mg = heroClass() === 'mage';
  const trait = heroClass() === 'spellblade' ? adv('enchant', 'stat', ADV_STAT.enchant[1], ADV_STAT.enchant[2]) : heroClass() === 'thief' ? 0.02 * tv('trap', 'specA') + adv('trap', 'stat', ADV_STAT.trap[1], ADV_STAT.trap[2]) : heroClass() === 'engineer' ? 0.02 * (tv('turret', 'specA') + tv('bomb', 'specB') + tv('wing', 'specB')) + adv('turret', 'stat', ADV_STAT.turret[1], ADV_STAT.turret[2]) : heroClass() === 'knight' ? 0.02 * tv('seism', 'specB') + adv('seism', 'stat', ADV_STAT.seism[1], ADV_STAT.seism[2]) : heroClass() === 'warlock' ? 0.02 * (tv('hex', 'specA') + tv('wraith', 'specB')) + adv('hex', 'stat', ADV_STAT.hex[1], ADV_STAT.hex[2]) : heroClass() === 'paladin' ? 0.02 * tv('verdict', 'specA') + adv('verdict', 'stat', ADV_STAT.verdict[1], ADV_STAT.verdict[2]) : heroClass() === 'monk' ? 0.02 * tv('qi', 'specB') : heroClass() === 'berserker' ? 0.02 * tv('earth', 'specA') + adv('earth', 'stat', ADV_STAT.earth[1], ADV_STAT.earth[2]) : heroClass() === 'necro' ? 0.02 * (tv('undead', 'specB') + tv('plague', 'specA')) + adv('plague', 'stat', ADV_STAT.plague[1], ADV_STAT.plague[2]) : heroClass() === 'bladesaint' ? 0.02 * (tv('iaido', 'specB') + tv('sworddance', 'specA')) + adv('sworddance', 'stat', ADV_STAT.sworddance[1], ADV_STAT.sworddance[2]) : heroClass() === 'chrono' ? 0.02 * (tv('stasis', 'specB') + tv('rift', 'specA')) + adv('rift', 'stat', ADV_STAT.rift[1], ADV_STAT.rift[2]) : heroClass() === 'assassin' ? 0.02 * tv('venom', 'specB') + adv('venom', 'stat', ADV_STAT.venom[1], ADV_STAT.venom[2]) : mg ? 0.02 * (tv('fire', 'specA') + tv('frost', 'specB')) + adv('fire', 'stat', ADV_STAT.fire[1], ADV_STAT.fire[2]) : heroClass() === 'ranger' ? 0.02 * (tv('snipe', 'specB') + tv('rain', 'specA')) + adv('rain', 'stat', ADV_STAT.rain[1], ADV_STAT.rain[2]) : SAVE.job3 ? 0.20 : SAVE.job2 ? 0.15 : 0.10;
  for (const k in BASE_ATTRS) a[k] = jobBaseAttr(k) + SAVE.alloc[k] + (g.attrs[k] || 0);
  const rg = heroClass() === 'ranger';
  const p1 = v => (Math.round(v * 1000) / 10) + '%';
  return { attrs: a, list: [
    ['攻擊力', Math.round(gs('atk'))], ['裝備分數', g.score],
    ['物理傷害', '+' + p1(a.strength * 0.02 + trait + PERM_PER.attack * pm.attack + gs('phys'))], ['魔法傷害', '+' + p1(a.intelligence * 0.02 + a.spirit * 0.005 + trait + PERM_PER.attack * pm.attack + gs('magic'))],
    ['爆擊率', p1(Math.min(0.6, a.agility * 0.01 + adv('wave', 'stat', ADV_STAT.wave[1], ADV_STAT.wave[2]) + adv('snipe', 'stat', ADV_STAT.snipe[1], ADV_STAT.snipe[2]) + adv('bolt', 'stat', ADV_STAT.bolt[1], ADV_STAT.bolt[2]) + 0.01 * (tv('volley', 'specB') + tv('bolt', 'specB')) + gs('crit')))], ['爆擊傷害', p1(Math.min(4, 2 + 0.06 * tv('wave2', 'sig') + 0.08 * tv('wave3', 'extra') + 0.06 * tv('snipe', 'specA') + 0.06 * tv('snipe2', 'sig') + 0.08 * tv('snipe3', 'extra') + 0.06 * tv('bolt2', 'sig') + 0.08 * tv('bolt3', 'extra') + gs('critDmg')))],
    ['攻擊速度', '+' + p1(Math.min(2, a.agility * 0.01 + (SAVE.job3 ? 0.10 : SAVE.job2 ? 0.05 : 0) + adv('whirl', 'stat', ADV_STAT.whirl[1], ADV_STAT.whirl[2]) + adv('volley', 'stat', ADV_STAT.volley[1], ADV_STAT.volley[2]) + 0.02 * (tv('volley', 'specA') + tv('rain', 'specB')) + gs('atkSpeed')))], ['吟唱速度', '+' + p1(Math.min(2, a.intelligence * 0.01 + (mg ? (SAVE.job3 ? 0.10 : SAVE.job2 ? 0.05 : 0) + 0.02 * (tv('fire', 'specB') + tv('bolt', 'specA')) : 0) + gs('cast')))],
    ['最大生命', Math.round((60 + a.constitution * 10 + gs('maxHp')) * (1 + PERM_PER.hp * pm.hp + adv('wall', 'stat', ADV_STAT.wall[1], ADV_STAT.wall[2])))], ['每秒生命回復', (0.2 + a.constitution * 0.05 + gs('regen')).toFixed(2)],
    ['防禦', Math.round((a.strength + 3 * tv('wall2', 'sig') + 2 * tv('wall3', 'stat') + gs('def')) * 10) / 10], ['魔法防禦', Math.round((a.spirit + gs('mdef')) * 10) / 10],
    ['迴避率', p1(Math.min(0.4, a.luck * 0.01 + gs('dodge')))], ['護盾', Math.round(gs('shield') + 5 * tv('wall', 'specA'))],
    ['吸血', p1(Math.min(0.1, gs('lifesteal')))], ['掉落率', '+' + p1(Math.min(1.5, a.luck * 0.02 + gs('drop')))],
    ['移動速度', Math.round(clsDef().speed * (1 + PERM_PER.speed * pm.speed + 0.03 * tv('volley2', 'sig') + gs('speed')))], ['拾取範圍', Math.round(60 * (1 + PERM_PER.pickup * pm.pickup))], ['金幣獲得', '+' + permPct('fortune', pm.fortune) + '%'], ['每局重抽', (PERM_REROLL[pm.reroll] || 0) + ' 次'],
  ] };
}
// 數值頁：六角形雷達圖、配點、進地圖時的戰鬥數值。
function openCharacter() {
  jrTips = {};
  const left = attrPointsLeft(), keys = Object.keys(BASE_ATTRS), pv = previewStats(), a = pv.attrs, g = gearBonus();
  const maxV = Math.max(30, ...keys.map(k => a[k])), C = 130, R = 84;
  const pt = (i, r) => { const an = -Math.PI / 2 + i * Math.PI / 3; return [C + Math.cos(an) * r, C + Math.sin(an) * r]; };
  const poly = r => keys.map((_, i) => pt(i, r).map(v => v.toFixed(1)).join(',')).join(' ');
  const radar = `<svg class="radar" width="260" height="260" viewBox="0 0 260 260">
    ${[1, 2 / 3, 1 / 3].map(f => `<polygon points="${poly(R * f)}" class="ring"/>`).join('')}${keys.map((_, i) => `<line x1="${C}" y1="${C}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" class="ring"/>`).join('')}
    <polygon points="${keys.map((k, i) => pt(i, R * Math.max(0.06, a[k] / maxV)).map(v => v.toFixed(1)).join(',')).join(' ')}" class="val"/>
    ${keys.map((k, i) => { const p = pt(i, R + 26); return `<text x="${p[0]}" y="${p[1] - 3}" class="lab">${ATTR_NAMES[k]}</text><text x="${p[0]}" y="${p[1] + 14}" class="num">${a[k]}</text>`; }).join('')}</svg>`;
  // 推薦配點：照這個職業一轉的基礎屬性，最高的是「主推薦」（並列就都算），第二高的是「推薦」。
  const rec = attrRecommend(heroClass());
  const rows = keys.map(k => {
    const n = SAVE.alloc[k], cost = attrCost(n), full = n >= 30;
    return `<div class="arow${rec[k] ? ' rec' + rec[k] : ''}"${tipKey(tipCard({ kind: 'mob', color: rec[k] === 1 ? '#c9641a' : rec[k] === 2 ? '#a8860f' : '', icon: `<img class="tci" src="${ASSET}icon_scroll_${k}.webp" alt="">`, title: `${ATTR_NAMES[k]}　${a[k]}`, sub: ATTR_HINTS[k],
      chips: (rec[k] ? [rec[k] === 1 ? '★ 這個職業的主推薦' : '☆ 這個職業的推薦'] : []).concat([`職業基礎 ${jobBaseAttr(k)}`, `配點 +${n}`], g.attrs[k] ? [`裝備 +${g.attrs[k]}`] : []),
      rowsTitle: '每 1 點給你', rows: ATTR_PER[k].map(t => { const i = t.indexOf(' +'); return { text: `<span class="tc-k">${t.slice(0, i)}</span><b class="tc-up">${t.slice(i + 1)}</b>` }; }),
      foot: `<div class="tc-bar"><i style="width:${Math.round(n / 30 * 100)}%"></i><em style="left:33.3%"></em><em style="left:66.6%"></em></div>已投入 <b>${n}</b> / 30${full ? '（已滿）' : `，下一點花 <b>${cost}</b> 點`}<br>前 10 點每點花 1、第 11～20 點花 2、第 21～30 點花 3。` }))} data-tipside="left">
      ${rec[k] ? `<em class="recm r${rec[k]}">${rec[k] === 1 ? '★ 主推薦' : '☆ 推薦'}</em>` : ''}<img src="${ASSET}icon_scroll_${k}.webp" alt=""><span class="etxt"><b>${ATTR_NAMES[k]}</b><small>${ATTR_HINTS[k]}</small></span>
      <span class="aval">${a[k]}${n ? `<i>+${n}</i>` : ''}<small>${full ? '已滿' : `下一點花 ${cost}`}</small></span>
      <button class="btn small" data-act="attr-dec" data-arg="${k}" ${n <= 0 ? 'disabled' : ''}>−</button>
      <button class="btn small" data-act="attr-inc" data-arg="${k}" ${full || left < cost ? 'disabled' : ''}>＋</button>
      <button class="btn small alt" data-act="attr-inc5" data-arg="${k}" ${full || left < cost ? 'disabled' : ''}>＋5</button></div>`;
  }).join('');
  heroWin('char', {
    body: `<div class="st"><div class="st-radar">${radar}<div class="st-left">可用屬性點 <b>${left}</b><small>基礎等級每升 1 級得到 2 點</small></div></div>
      <div class="st-rows"><h5>屬性配點（滑鼠移到每一列看每 1 點給什麼）</h5>${rows}</div>
      <div class="st-stats"><h5>進地圖時的戰鬥數值</h5><div class="st-grid">${pv.list.map(([n, v]) => `<div><span>${n}</span><b>${v}</b></div>`).join('')}</div>
        <small>已算入職業、配點、裝備、卡片、寵物、永久強化與常駐的天賦；不含局內拿到的卡片和道具。</small></div></div>`,
    footLeft: `<button class="btn alt" data-act="attr-reset">重置配點</button><button class="btn alt" data-act="gender-toggle">外觀：${heroGender() === 'f' ? '女' : '男'}（點一下換成${heroGender() === 'f' ? '男' : '女'}）</button>`,
    hint: `出戰 ${SAVE.runs} 次・累計擊殺 ${SAVE.kills}・最長存活 ${fmtTime(SAVE.best)}`,
  });
}

// ---------- 天賦 ----------
let talentHover = null, talTier = 0;   // talTier：天賦視窗現在看第幾轉的分支（0 一轉、1 二轉、2 三轉）
// 天賦樹：每個分支 7 排、5 欄；有前置關係的節點之間畫箭頭，前置達成了箭頭變綠。
const TCW = 54, TCH = 62, TNODE = 46;
function openTalents() {
  jrTips = {};
  if (talentFix()) writeSave();
  const marker = (id, color) => `<marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${color}"/></marker>`;
  const cols = clsBranchIds().map(b => {
    const spent = branchSpent(b), t = SAVE.talents[b];
    let nodes = '', lines = '', needs = '';
    for (let r = 0; r < 7; r++) needs += `<span class="need ${spent >= r * TAL_ROW_NEED ? 'ok' : ''}" style="top:${r * TCH + TCH / 2 - 9}px">${r * TAL_ROW_NEED}</span>`;
    for (const node of TALENT_NODES) {
      const lv = t[node.key] || 0, info = talentNodeInfo(b, node.key), block = talentBlock(b, node);
      const state = node.closed ? 'ult' : lv >= node.max ? 'maxed' : !block ? 'open' : lv > 0 ? 'in' : 'locked';
      nodes += `<button class="node ${state}" style="left:${node.col * TCW + (TCW - TNODE) / 2}px;top:${node.row * TCH + (TCH - TNODE) / 2}px" data-act="talent" data-arg="${b}:${node.key}"${tipKey(tipCard({ color: SCHOOL_COLOR[BRANCHES[b].name], icon: `<img class="tci" src="${ASSET + info.icon}" alt="">`, title: info.name, sub: `${BRANCHES[b].name}${node.closed ? '' : `・${lv} / ${node.max} 級`}`, lines: [`每級：${info.desc}`], foot: `<b class="${block ? 'no' : 'yes'}">${block || '可以投入，點一下加 1 點'}</b>` }))}><img src="${ASSET + info.icon}" alt=""><em>${node.closed ? '奧義' : `${lv}/${node.max}`}</em></button>`;
      if (!node.req) continue;
      const p = TALENT_NODES.find(n => n.key === node.req[0]), ok = (t[p.key] || 0) >= node.req[1];
      const x1 = p.col * TCW + TCW / 2, y1 = p.row * TCH + TCH / 2, x2 = node.col * TCW + TCW / 2, y2 = node.row * TCH + TCH / 2;
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, pad = TNODE / 2 + 5;
      lines += `<line x1="${x1 + ux * pad}" y1="${y1 + uy * pad}" x2="${x2 - ux * (pad + 3)}" y2="${y2 - uy * (pad + 3)}" class="${ok ? 'ok' : ''}" marker-end="url(#ah-${ok ? 'ok' : 'no'})"/>`;
    }
    return `<div class="branch"><h3>${BRANCHES[b].name}<small>已投入 ${spent} 點</small></h3>
      <div class="tgrid" style="width:${5 * TCW}px;height:${7 * TCH}px">${needs}
        <svg width="${5 * TCW}" height="${7 * TCH}"><defs>${marker('ah-ok', '#3a7d22')}${marker('ah-no', '#9a8c76')}</defs>${lines}</svg>${nodes}</div></div>`;
  }).join('');
  // 二轉、三轉的分支：每一轉三個分支，各 3 欄 4 排。
  const advCol = b => {
    const br = ADV_BRANCHES[b], tv = SAVE.talents[b] || {}, spent = advSpent(b), locked = jobTier() < br.tier;
    let nodes = '', needs = '';
    for (let r = 0; r < 4; r++) needs += `<span class="need ${spent >= r * 5 ? 'ok' : ''}" style="top:${r * TCH + TCH / 2 - 9}px">${r * 5}</span>`;
    for (const node of br.nodes) {
      const lv = tv[node.key] || 0, block = advBlock(b, node);
      const state = lv >= node.max ? 'maxed' : !block ? 'open' : lv > 0 ? 'in' : 'locked';
      nodes += `<button class="node ${state}" style="left:${(node.col + 1) * TCW + (TCW - TNODE) / 2}px;top:${node.row * TCH + (TCH - TNODE) / 2}px" data-act="adv-talent" data-arg="${b}:${node.key}"${tipKey(tipCard({ color: br.color, icon: `<img class="tci" src="${ASSET + node.icon}" alt="">`, title: node.name, sub: `${br.name}・${lv} / ${node.max} 級`, lines: [`每級：${node.per}`], foot: `<b class="${block ? 'no' : 'yes'}">${block || '可以投入，點一下加 1 點'}</b>` }))}><img src="${ASSET + node.icon}" alt=""><em>${lv}/${node.max}</em></button>`;
    }
    return `<div class="branch"><h3>${br.name}<small>${locked ? `${br.tier === 1 ? '二' : '三'}轉後開放` : `已投入 ${spent} 點`}・承接${BRANCHES[br.base].name}</small></h3>
      <div class="tgrid" style="width:${5 * TCW}px;height:${4 * TCH}px;${locked ? 'opacity:.55' : ''}">${needs}${nodes}</div></div>`;
  };
  const tierCols = talTier === 0 ? cols : clsBranchIds().map(b => b + (talTier + 1)).map(advCol).join('');
  const tierTabs = clsDef().tiers.map((n, k) => `<button class="btn small ${k === talTier ? 'sel' : ''}" data-act="tal-tier" data-arg="${k}">${'一二三'[k]}轉・${n}　${jobTier() < k ? '未開放' : `剩 ${Math.max(0, tierLeft(k))} 點`}</button>`).join('');
  heroWin('talent', {
    body: `<div class="talhead">${'一二三'[talTier]}轉天賦點 <b>${Math.max(0, tierLeft(talTier))}</b> / ${tierPoints(talTier)}<small>${tierRange(talTier)}${jobTier() < talTier ? '（轉職後才能用）' : ''}。各轉的點只能點在那一轉的分支。每一排左邊的數字是要先在這個流派投入幾點；箭頭是前置節點，達成後變綠。</small></div><div class="taltabs" style="display:flex;gap:8px;margin:6px 0 8px">${tierTabs}</div><div class="tree">${tierCols}</div>`,
    footLeft: '<button class="btn alt" data-act="talent-reset">重置天賦</button>',
    hint: '滑鼠移到節點上看說明，點一下投入 1 點。',
  });
  // 剛點完節點：滑鼠還停在上面，說明要跟著更新。
  if (talentHover) { showJrTip(document.querySelector(`#panel [data-arg="${talentHover}"]`)); talentHover = null; }
}

// ---------- 對話框裡的動作 ----------
function townAct(act, btn) {
  const arg = btn && btn.dataset.arg;
  if (act.startsWith('bag-')) { hideTip(); bagAct(act, arg); }
  else if (act === 'hero-tab') { hideTip(); HERO_OPEN[arg](); }
  else if (act === 'cd-tab') { cardUI.tab = arg; openCardBox(); }
  else if (act === 'cd-sel') { cardUI.sel = arg; openCardBox(); }
  else if (act === 'cd-equip') {   // 跳到裝備介面：選到這張卡能插、而且有穿裝備的那個部位
    const sl = SLOTS.find(s => { const it = findItem(SAVE.equipped[s.id]); return it && cardFits(cardUI.sel, it) && it.cards.length < itemSlots(it); }) || SLOTS.find(s => { const it = findItem(SAVE.equipped[s.id]); return it && cardFits(cardUI.sel, it); });
    if (sl) { eq.slot = sl.id; eq.cand = 0; const it = findItem(SAVE.equipped[sl.id]); eq.sock = it.cards.length < itemSlots(it) ? it.cards.length : -1; }
    openEquip();
  }
  else if (act.startsWith('eq-')) {
    hideTip();
    if (act === 'eq-slot') { eq.slot = arg; eq.cand = 0; eq.sock = -1; }
    else if (act === 'eq-sock') eq.sock = eq.sock === Number(arg) ? -1 : Number(arg);
    else if (act === 'eq-card') { const w = findItem(SAVE.equipped[eq.slot]); if (w && SAVE.cards[arg] > 0 && w.cards.length < itemSlots(w) && cardFits(arg, w)) { SAVE.cards[arg]--; w.cards.push(arg); SFX.play('pick'); } eq.sock = -1; }
    else if (act === 'eq-uncard') { const w = findItem(SAVE.equipped[eq.slot]), c = w && w.cards.splice(Number(arg), 1)[0]; if (c) { SAVE.cards[c] = (SAVE.cards[c] || 0) + 1; SFX.play('click'); } eq.sock = -1; }
    else if (act === 'eq-cand') eq.cand = eq.cand === Number(arg) ? 0 : Number(arg);
    else if (act === 'eq-wear') {
      const it = findItem(Number(arg));
      if (it) { const old = slotOf(it.uid); if (old) delete SAVE.equipped[old]; SAVE.equipped[eq.slot] = it.uid; fixHands(); it.isNew = false; eq.cand = 0; SFX.play('pick'); }
    }
    else if (act === 'eq-off') { delete SAVE.equipped[eq.slot]; fixHands(); }
    else if (act === 'eq-auto') { autoEquip(); eq.cand = 0; SFX.play('pick'); }
    else if (act === 'eq-bag') { bag.sel = Number(arg); bag.tab = 'all'; bag.onlyNew = false; writeSave(); openBag('bag'); return; }
    writeSave(); openEquip();
  }
  else if (act === 'attr-inc5') {
    for (let k = 0; k < 5; k++) { const n = SAVE.alloc[arg]; if (n >= 30 || attrPointsLeft() < attrCost(n)) break; SAVE.alloc[arg]++; }
    writeSave(); openCharacter();
  }
  else if (act.startsWith('mc-')) {
    if (act === 'mc-type') { mc.type = arg; mc.page = 0; }
    else if (act === 'mc-page') mc.page += Number(arg);
    else if (act === 'mc-pick') { const uid = Number(arg); if (mc.picked.has(uid)) mc.picked.delete(uid); else mc.picked.add(uid); }
    else if (act === 'mc-quick') { for (const it of mcSellable()) if (it.q === Number(arg) && (mc.cards || !it.cards.length) && (mc.refined || !it.refine)) mc.picked.add(it.uid); }
    else if (act === 'mc-clear') mc.picked.clear();
    else if (act === 'mc-opt') mc[arg] = !mc[arg];
    else if (act === 'mc-sell') { let n = 0; for (const uid of [...mc.picked]) { const it = findItem(uid); if (it && sellItem(it)) n++; } mc.picked.clear(); if (n) SFX.play('pick'); writeSave(); }
    else if (act === 'mc-stone') { if (buyStones(Number(arg)) === 'ok') SFX.play('pick'); writeSave(); }
    else if (act === 'mc-buy') { if (shopBuy(Number(arg)) === 'ok') SFX.play('levelup'); writeSave(); }
    hideTip(); openMerchant();
  }
  else if (act === 'jr-sel') { const kind = $('panel').dataset.kind; jr.sel[kind] = Number(arg); jr.permMsg = ''; jr.starDrop = false; JR_OPEN[kind](); }
  else if (act === 'star-trial') {   // 進這個星座的試煉副本
    const id = STAR_IDS[jr.sel.stars];
    if (STARS[id].trial && starOpen() && !SAVE.star) { hideTip(); $('modal').classList.add('hidden'); pendingTrial = id; startGame(null, 0); }
  }
  else if (act === 'star-drop') {   // 放棄：要按兩次
    if (jr.starDrop) { SAVE.star = ''; jr.starDrop = false; writeSave(); SFX.play('click'); } else jr.starDrop = true;
    openStars();
  }
  else if (act === 'elder-menu') openElder();
  else if (act === 'elder-talk') openElder();
  else if (act === 'elder-job') openJob2();
  else if (act === 'job3-do') {
    if (!SAVE.job3 && job3Checks().every(c => c.ok)) { SAVE.job3 = true; writeSave(); SFX.play('ult'); }
    openElder();
  }
  else if (act === 'adv-talent') {
    const [b, key] = arg.split(':'), node = ADV_BRANCHES[b] && ADV_BRANCHES[b].nodes.find(n => n.key === key);
    if (node && !advBlock(b, node)) { if (!SAVE.talents[b]) SAVE.talents[b] = {}; SAVE.talents[b][key] = (SAVE.talents[b][key] || 0) + 1; writeSave(); }
    talentHover = arg; openTalents();
  }
  else if (act === 'tal-tier') { talTier = Number(arg) || 0; hideTip(); openTalents(); }
  else if (act === 'job2-do') {
    if (!SAVE.job2 && job2Checks().every(c => c.ok)) { SAVE.job2 = true; writeSave(); SFX.play('ult'); }
    openElder();
  }
  else if (act === 'smith-menu') openSmith();
  else if (act === 'shop-perm') openShop();
  else if (act === 'shop-refine') openBag('smith');
  else if (act === 'smith-item') { bag.sel = Number(arg); bag.tab = 'all'; bag.onlyNew = false; bag.msg = ''; openBag('smith'); }
  else if (act === 'pet-evo') {
    const res = petEvolve(arg);
    SFX.play(res === 'ok' ? 'refineok' : 'click');
    if (res === 'ok') { writeSave(); openPets(); refineFx('ok', null, { box: '#panel .jr-page', icon: petIcon(arg), em: '★'.repeat(petEvo(arg)), text: `進化成${petName(arg)}` }); }
  }
  else if (act === 'pet-set') { SAVE.pet = arg || ''; writeSave(); openPets(); }
  else if (act === 'diff-reset') { SAVE.diffs = SAVE.diffs || {}; SAVE.diff = SAVE.diffs[jr.sel.expedition] = diffClean(null); writeSave(); openExpedition(); }
  else if (act === 'run-resume' || act === 'run-drop') {
    const run = readRun();
    $('modal').classList.add('hidden'); hideTip();
    if (!run) { TOWN.run = false; mode = 'town'; return; }
    try {
      startGame(run);
      if (act === 'run-drop') { G.quit = true; endGame(); }
    } catch (e) {
      // 存下來的那一局讀不回來（例如遊戲改版後格式對不上）：丟掉它，留在城鎮，不要卡住。
      console.error(e); clearRun(); $('choose').classList.add('hidden'); enterTown();
    }
  }
  else if (act === 'depart') { if (STAGES[jr.sel.expedition].open) { $('modal').classList.add('hidden'); startGame(null, jr.sel.expedition); } }
  else if (act === 'talk-next') { talkState.i++; showTalk(); }
  else if (act === 'perm') {
    if (permSpinning) return;
    const lv0 = SAVE.perm[arg], spin = lv0 < PERM_MAX && SAVE.gold >= PERM_COST && PERM_RATE[lv0] < 1;   // 必定成功的那幾階不轉拉霸
    const res = permTry(arg), lv = SAVE.perm[arg];
    writeSave();
    const done = () => {
      permSpinning = false;
      SFX.play(res === 'ok' ? 'refineok' : res === 'fail' || res === 'drop' ? 'refinefail' : 'click');
      jr.permMsg = res === 'ok' ? `<b class="yes">成功！${PERM[arg].name}現在是 +${lv}</b>` : res === 'drop' ? `<b class="no">失敗，退了 1 階…${PERM[arg].name}現在是 +${lv}</b>` : res === 'fail' ? `<b class="no">失敗了，${PERM[arg].name}還是 +${lv}</b>` : res;
      if ($('panel').dataset.kind !== 'smith') return;   // 轉到一半把帳本關掉了：結果已經存好，不用再畫
      openShop();
      if (res === 'ok' || res === 'fail' || res === 'drop') refineFx(res === 'ok' ? 'ok' : 'fail', null, { box: '#panel .jr-page', icon: PERM_ICON[arg], lv, text: res === 'ok' ? '強化成功' : res === 'drop' ? '失敗退階' : '強化失敗' });
    };
    if (spin) permSlot(arg, res, lv0, done); else done();
  }
  else if (act === 'attr-inc') {
    const n = SAVE.alloc[arg];
    if (n < 30 && attrPointsLeft() >= attrCost(n)) { SAVE.alloc[arg]++; writeSave(); }
    openCharacter();
  }
  else if (act === 'attr-dec') { if (SAVE.alloc[arg] > 0) { SAVE.alloc[arg]--; writeSave(); } openCharacter(); }
  else if (act === 'attr-reset') { for (const k in SAVE.alloc) SAVE.alloc[k] = 0; writeSave(); openCharacter(); }
  else if (act === 'talent') {
    const [b, key] = arg.split(':'), node = TALENT_NODES.find(n => n.key === key);
    if (!talentBlock(b, node)) { SAVE.talents[b][key] = (SAVE.talents[b][key] || 0) + 1; writeSave(); }
    talentHover = arg; openTalents();
  }
  else if (act === 'talent-reset') { for (const b in SAVE.talents) SAVE.talents[b] = {}; writeSave(); hideTip(); openTalents(); }
  else if (act.startsWith('cs-')) csAct(act, arg);
  else if (act.startsWith('menu-') || act.startsWith('opt-')) menuAct(act, arg);
  else if (act === 'gender-toggle') { SAVE.gender = heroGender() === 'f' ? 'm' : 'f'; writeSave(); SFX.play('pick'); openCharacter(); }
  else if (act === 'new-cancel') { $('modal').classList.add('hidden'); mode = 'title'; }
}

// ---------- 開場畫面 ----------
function refreshTitle() {
  // 只要任何一格有角色就能讀取進度（按下去會到角色選擇，自己挑要玩哪一個）。
  const n = savedSlots().length, s = readSave() || (n ? readSave(savedSlots()[0]) : null), cont = $('continue');
  cont.disabled = !n;
  cont.classList.toggle('sel', !!n); $('newgame').classList.toggle('sel', !n);
  $('best').textContent = s
    ? `共 ${n} 個角色。上次遊玩：${s.name ? '「' + csEsc(s.name) + '」' : ''}${CLASS_DEF[s.cls].tiers[s.job3 ? 2 : s.job2 ? 1 : 0]}，基礎等級 ${s.baseLv}、職業等級 ${s.jobLv}、金幣 ${s.gold}、出戰 ${s.runs} 次`
    : '還沒有存檔。';
}
function beginNew(g, name, cls) { SAVE = defaultSave(); SAVE.cls = CLASS_DEF[cls] ? cls : 'swordsman'; SAVE.gender = g === 'f' ? 'f' : 'm'; SAVE.name = name || ''; starterGear(SAVE); writeSave(); clearRun(); enterTown(); }
function savedSlots() { const a = []; for (let i = 0; i < SLOT_COUNT; i++) if (readSave(i)) a.push(i); return a; }
// 讀取進度：到角色選擇，預設選在上次玩的那個角色（那一格沒有角色就選第一個有角色的）。
function continueGame() { const a = savedSlots(); if (!a.length) return; cs.sel = a.includes(SLOT) ? SLOT : a[0]; openSelect(); }
// ---------- 選角：角色選擇與建立角色（2026-11-30） ----------
// 按「新遊戲」先到角色選擇：9 個欄位（3×3），各自一份進度。選空位可以建立角色，選已有的角色可以開始或刪除。
const cs = { sel: 0, g: 'm', cls: 'swordsman', name: '', anim: 'idle' };
const CS_NAMES = ['阿嶽', '小脊', '苔苔', '風鈴', '石穗', '暮禾', '琥珀', '青梧', '霜葉', '燈芯', '雲雀', '杉杉', '麥穗', '曉星'];
// 隨機取名是直接當成角色名字存起來的（不經過翻譯），所以英文、日文各有自己的名單
const CS_NAMES_I18N = {
  en: ['Yue', 'Moss', 'Chime', 'Pebble', 'Dusk', 'Amber', 'Wren', 'Frost', 'Wick', 'Lark', 'Cedar', 'Barley', 'Dawn', 'Fern'],
  ja: ['ガク', 'セキ', 'コケ', '風鈴', 'イシホ', '夕禾', 'コハク', '青桐', '霜葉', 'トモシビ', 'ヒバリ', 'スギ', '麦穂', '暁星'],
};
const CS_ANIMS = [['idle', '待機'], ['move', '行走'], ['attack', '攻擊']];
// 職業介紹：目前只開放劍士，其餘先列出來、鎖著。
const CS_CLASS_INFO = {
  spellblade: { desc: '物理和魔法各半的近戰職業：兩種傷害輪流打會互相加成，力量和智力都要養；一開始送一把魔劍。',
    schools: [['icon_spellblade_s00.webp', '魔刃流', '物理、魔法輪流的劍氣'], ['icon_spellblade_s10.webp', '附魔流', '砍下去會引發元素爆發'], ['icon_spellblade_s20.webp', '地劍流', '從敵人腳下刺出來的魔劍']] },
  thief: { desc: '資源型的機動職業：打起來不是最強，但金幣和寶箱拿得最多，養成最快；一開始送一把鉤刃，可以雙持或配盾。',
    schools: [['icon_thief_s00.webp', '鉤刃流', '朝跑的方向甩出鉤刃再拉回來'], ['icon_thief_s10.webp', '陷阱流', '在路上佈置捕獸夾'], ['icon_thief_s20.webp', '財寶流', '身上金幣越多打得越痛']] },
  engineer: { desc: '靠機關打仗的職業：自己火力普通，但會一直架砲塔、丟炸彈、放浮游砲，站對位置就很強；一開始送一把燧發槍。',
    schools: [['icon_engineer_s00.webp', '砲塔流', '架在地上的機槍塔'], ['icon_engineer_s10.webp', '炸彈流', '榴彈和地雷'], ['icon_engineer_s20.webp', '無人機流', '跟著你飛的浮游砲']] },
  knight: { desc: '最耐打的坦克職業：生命最多、走得最慢，敵人打你反而自己受傷；一開始送一把長槍，可以配盾。',
    schools: [['icon_knight_s00.webp', '荊棘流', '讓敵人自己撞上來'], ['icon_knight_s10.webp', '震地流', '大範圍震擊加定身'], ['icon_knight_s20.webp', '衝鋒流', '靠移動把敵人撞開']] },
  warlock: { desc: '持續傷害型的魔法職業：下了詛咒就不用再管，敵人會自己慢慢死掉，死了還會傳染給旁邊；一開始送一疊咒符。',
    schools: [['icon_warlock_s00.webp', '瘟疫流', '會傳染的詛咒'], ['icon_warlock_s10.webp', '怨靈流', '自己會追人的怨靈彈'], ['icon_warlock_s20.webp', '毒沼流', '讓一塊地上的敵人變弱']] },
  paladin: { desc: '攻守兼備的近戰職業：天生帶著一層護盾，護盾被打破時會爆炸，還能幫自己回血；一開始送一把釘頭錘，可以配盾。',
    schools: [['icon_paladin_s00.webp', '聖盾流', '護盾越厚打得越痛'], ['icon_paladin_s10.webp', '聖錘流', '丟出去會飛回來的戰錘'], ['icon_paladin_s20.webp', '聖域流', '守住腳下一塊地']] },
  monk: { desc: '貼身連擊的近戰職業：出手範圍小但極快，打死敵人會回血；只能拿拳套、不能配盾；一開始送一副拳套。',
    schools: [['icon_monk_s00.webp', '連拳流', '貼在身上的極速連打'], ['icon_monk_s10.webp', '氣功流', '能打遠的氣彈'], ['icon_monk_s20.webp', '震腳流', '把身邊敵人震開']] },
  berserker: { desc: '高風險高傷害的近戰職業：生命越低打得越痛，靠吸血把血吸回來；只能拿雙手武器、不能配盾；一開始送一把戰斧。',
    schools: [['icon_berserker_s00.webp', '血怒流', '大扇形揮砍加吸血'], ['icon_berserker_s10.webp', '旋斧流', '持續旋轉掃蕩四周'], ['icon_berserker_s20.webp', '裂地流', '直線的衝擊波']] },
  necro: { desc: '召喚型的魔法職業：自己打得不多，靠亡靈僕從和連鎖屍爆清場；走得慢，但生命比其他法師多；傷害看智力；一開始送一把大鐮刀，不能配盾。',
    schools: [['icon_necro_s00.webp', '亡靈流', '召喚僕從替你打'], ['icon_necro_s10.webp', '骨矛流', '貫穿一整排的骨矛'], ['icon_necro_s20.webp', '屍爆流', '敵人死掉會炸到旁邊的敵人']] },
  bladesaint: { desc: '高速劍技的近戰職業：連續命中會越打越快，2 秒沒打到就歸零；生命少、不能配盾；一開始送一把太刀。',
    schools: [['icon_bladesaint_s00.webp', '連斬流', '貼身的極速快斬'], ['icon_bladesaint_s10.webp', '居合流', '等很久、一刀很痛的長直線'], ['icon_bladesaint_s20.webp', '劍舞流', '環繞自己的飛劍']] },
  chrono: { desc: '控場型的魔法職業：定時讓身邊的敵人變慢，技能能讓一整群敵人停下來、吸成一團；傷害看智力；一開始送一本魔導書，可以配盾（拿雙手杖時不行）。',
    schools: [['icon_chrono_s00.webp', '停滯流', '讓一塊地上的敵人變慢、停住'], ['icon_chrono_s10.webp', '加速流', '又快又密的時光彈'], ['icon_chrono_s20.webp', '裂隙流', '把敵人吸成一團再炸開']] },
  assassin: { desc: '爆擊型的近戰職業：跑得最快、天生比較會閃、對滿血的敵人必定爆擊，但生命是所有職業裡最少的；一開始送一把匕首。左手可以拿盾，也可以再拿一把匕首。',
    schools: [['icon_ambush.webp', '暗殺流', '一刀很痛的單體爆擊'], ['icon_pblade.webp', '毒刃流', '讓敵人中毒慢慢扣血'], ['icon_shade.webp', '殘影流', '邊跑邊留下會出手的殘影']] },
  swordsman: { desc: '近戰的全能職業，攻守都行；一開始送一把鐵劍。',
    schools: [['icon_whirl_slash.webp', '旋風流', '身邊一圈的範圍攻擊'], ['icon_sword_wave.webp', '劍氣流', '遠距離的直線劍氣'], ['icon_iron_wall.webp', '鐵壁流', '護盾與反擊']] },
  mage: { desc: '魔法職業：範圍大、能控場，傷害看智力、冷卻看吟唱速度，但生命是三個職業裡最少的；一開始送一把短杖。單手杖和魔導書可以配盾，雙手杖攻擊力高但不能配盾。',
    schools: [['icon_fireball.webp', '火焰流', '會爆炸的火球與燃燒'], ['icon_aura.webp', '冰霜流', '環繞自己的冰霜光環，緩速與定身'], ['icon_chain.webp', '雷電流', '在敵人之間彈跳的閃電']] },
  ranger: { desc: '遠程的機動職業：邊跑邊射，移動中傷害更高，但生命比劍士少；一開始送一把獵弓。',
    schools: [['icon_volley.webp', '連射流', '又快又多的箭'], ['icon_snipe.webp', '狙擊流', '遠距離貫穿的重箭'], ['icon_rain.webp', '箭雨流', '從天而降的大範圍箭雨']] },
};
function csPath(cls) { const d = CLASS_DEF[cls]; return [[d.tiers[0], ''], [d.tiers[1], '職業 Lv ' + d.job2.needJobLv], [d.tiers[2], '職業 Lv ' + d.job3.needJobLv]]; }
// 職業卡上的圖示：用那個職業最有代表性的一件裝備。
const CS_CLASS_ICON = { swordsman: 'iron_sword', bladesaint: 'katana', berserker: 'battle_axe', knight: 'spear', paladin: 'holy_shield', assassin: 'dagger', monk: 'knuckle', ranger: 'bow',
  thief: 'shuriken', mage: 'oak_staff', chrono: 'tome', necro: 'scythe', warlock: 'talisman', spellblade: 'runeblade', engineer: 'gun' };
function csFace(tier, g, cls) {   // 頭像的 <img>；女生的頭像讀不到就自動換成男生的
  const k = CLASS_DEF[cls || cs.cls].keys[tier];
  return g === 'f' ? `<img src="${ASSET}portrait_${k}f.webp" onerror="this.onerror=null;this.src='${ASSET}portrait_${k}.webp'" alt="">` : `<img src="${ASSET}portrait_${k}.webp" alt="">`;
}
function csEsc(s) { return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
function csKey(tier, g, cls) { return CLASS_DEF[cls || cs.cls].keys[tier] + (g === 'f' ? 'f' : ''); }
function csLook(d) {
  const f = u => d.bag.find(i => i.uid === u), w = f(d.equipped.weapon), s = f(d.equipped.shield);
  return { weapon: w ? w.base : null, shield: s ? s.base : null, wr: w ? itemRank(w) : 1, sr: s ? itemRank(s) : 1, g: d.gender === 'f' ? 'f' : 'm' };
}
function csDoll(key, look, anim) { return `<canvas class="csdoll" width="256" height="256" data-key="${key}" data-anim="${anim || 'idle'}" data-look='${JSON.stringify(look)}'></canvas>`; }
function csName() { const n = document.getElementById('cs-name'); if (n) cs.name = n.value; }
function openSelect(pickEmpty) {
  const slots = []; for (let i = 0; i < SLOT_COUNT; i++) slots.push(readSave(i));
  if (pickEmpty) { const e = slots.findIndex(s => !s); cs.sel = e < 0 ? SLOT : e; }
  const cur = slots[cs.sel];
  const cards = slots.map((d, i) => {
    const on = i === cs.sel ? ' on' : '';
    if (!d) return `<button class="cs-slot empty${on}" data-act="cs-pick" data-arg="${i}"><b class="cs-plus">＋</b>空位</button>`;
    const tier = d.job3 ? 2 : d.job2 ? 1 : 0, job = CLASS_DEF[d.cls].tiers[tier];
    return `<button class="cs-slot${on}" data-act="cs-pick" data-arg="${i}"><div class="cs-mini">${csDoll(csKey(tier, d.gender, d.cls), csLook(d))}</div>
      <div class="cs-info"><b class="cs-nm">${csEsc(d.name || '無名' + job)}</b><span>${job}・${d.gender === 'f' ? '女' : '男'}</span><small>基礎 Lv ${d.baseLv}・職業 Lv ${d.jobLv}</small></div>${i === SLOT ? '<i class="cs-last">上次遊玩</i>' : ''}</button>`;
  }).join('');
  showPanel(`<div class="win cs"><div class="win-head"><h1>角色選擇</h1><div class="win-stat">最多 ${SLOT_COUNT} 個角色，進度各自分開存</div></div>
    <div class="cs-grid">${cards}</div>
    <div class="win-foot"><div class="win-footl"><button class="btn alt" data-act="cs-del"${cur ? '' : ' disabled'}>刪除角色</button><span class="win-hint">點空位可以建立新角色；同一格再點一下直接${cur ? '開始' : '建立'}。</span></div>
      <div class="cs-btns"><button class="btn alt" data-act="new-cancel" data-esc>返回（Esc）</button><button class="btn${cur ? ' alt' : ' sel'}" data-act="cs-new"${cur ? ' disabled' : ''}>建立角色</button><button class="btn${cur ? ' sel' : ''}" data-act="cs-start"${cur ? '' : ' disabled'}>開始遊戲</button></div></div></div>`, true);
}
function openCreate() {
  const g = cs.g, cg = CLASS_GEAR[cs.cls], info = CS_CLASS_INFO[cs.cls];
  const cls = Object.keys(CLASS_GEAR).map(k => {
    const open = !!CLASS_DEF[k];
    return `<button class="cs-cls${k === cs.cls ? ' on' : ''}" data-act="cs-cls" data-arg="${k}"${open ? '' : ' disabled'}><img src="${ASSET}equip_${CS_CLASS_ICON[k]}.webp" alt=""><b>${CLASS_GEAR[k].name}</b><small>${open ? '可以選' : '尚未開放'}</small></button>`;
  }).join('');
  const gen = (v, sym, name) => `<button class="cs-gen${g === v ? ' on' : ''}" data-act="cs-g" data-arg="${v}">${csFace(0, v)}<span><b>${sym} ${name}</b><small>${name}${cg.name}</small></span></button>`;
  const path = csPath(cs.cls).map((p, i) => `${i ? `<i class="cs-arrow">▶<small>${p[1]}</small></i>` : ''}<span class="cs-step">${csFace(i, g)}<b>${p[0]}</b></span>`).join('');
  const schools = info.schools.map(s => `<div class="cs-school"><img src="${ASSET}${s[0]}" alt=""><b>${s[1]}</b><small>${s[2]}</small></div>`).join('');
  showPanel(`<div class="win cs"><div class="win-head"><h1>建立角色</h1><div class="win-stat">第 ${cs.sel + 1} 格</div></div>
    <div class="cs-new">
      <div class="cs-left">
        <div class="cs-stage"><div class="cs-ped"></div>${csDoll(csKey(0, g), { weapon: CLASS_DEF[cs.cls].starter, shield: null, wr: 1, sr: 1, g }, cs.anim)}
          <div class="cs-plate"><b id="cs-plate">${csEsc(cs.name.trim() || '無名' + cg.name)}</b><small>${cg.name}・${g === 'f' ? '女' : '男'}</small></div>
          <div class="cs-anims">${CS_ANIMS.map(a => `<button class="cs-anim${a[0] === cs.anim ? ' on' : ''}" data-act="cs-anim" data-arg="${a[0]}">${a[1]}</button>`).join('')}</div></div>
        <div class="cs-info"><div class="cs-ihead">轉職路線</div><div class="cs-path">${path}</div><div class="cs-ihead cs-ihead2">三個流派</div><div class="cs-schools">${schools}</div></div>
      </div>
      <div class="cs-right">
        <div class="cs-sec"><div class="cs-lab">名字<small>最多 10 個字，不填就叫「無名${cg.name}」</small></div>
          <div class="cs-row"><input id="cs-name" class="cs-input" maxlength="10" placeholder="幫角色取個名字" value="${csEsc(cs.name)}"><button class="btn alt cs-dice" data-act="cs-rand">隨機取名</button></div></div>
        <div class="cs-sec"><div class="cs-lab">性別<small>只影響外觀，能力完全一樣；之後在「數值」分頁可以隨時換</small></div>
          <div class="cs-row">${gen('m', '♂', '男')}${gen('f', '♀', '女')}</div></div>
        <div class="cs-sec"><div class="cs-lab">職業<small>目前開放劍士、遊俠、法師，其他職業之後陸續加入</small></div>
          <div class="cs-clsgrid">${cls}</div></div>
        <div class="cs-sec cs-about"><div class="cs-abhead"><img src="${ASSET}equip_${CS_CLASS_ICON[cs.cls]}.webp" alt=""><div><b>${cg.name}</b><span>${info.desc}</span><span>能拿的武器：${cg.weapons.map(w => WT_NAME[w]).join('、')}${cg.shield ? '、盾牌' : ''}</span></div></div></div>
      </div>
    </div>
    <div class="win-foot"><div class="win-footl"><span class="win-hint">名字和性別之後都看得到：名字顯示在角色視窗，性別可以在「數值」分頁換。</span></div>
      <div class="cs-btns"><button class="btn alt" data-act="cs-back" data-esc>取消（Esc）</button><button class="btn sel cs-go" data-act="cs-create">建立角色</button></div></div></div>`, true);
}
// 打名字的時候，預覽下面的名牌跟著變。
$('panel').addEventListener('input', ev => {
  if (ev.target.id !== 'cs-name') return;
  const p = document.getElementById('cs-plate'); if (p) p.textContent = ev.target.value.trim() || '無名' + CLASS_GEAR[cs.cls].name;
});
function csAct(act, arg) {
  csName();
  if (act === 'cs-pick') {
    const i = +arg, again = i === cs.sel; cs.sel = i;
    if (again) csAct(readSave(i) ? 'cs-start' : 'cs-new'); else openSelect();
  }
  else if (act === 'cs-new') { if (readSave(cs.sel)) { openSelect(); return; } cs.name = ''; cs.anim = 'idle'; openCreate(); }
  else if (act === 'cs-start') { const s = readSave(cs.sel); if (!s) return; setSlot(cs.sel); SAVE = s; $('modal').classList.add('hidden'); mode = 'title'; enterTown(); }
  else if (act === 'cs-del') {
    const d = readSave(cs.sel); if (!d) return;
    showPanel(`<h1>刪除角色？</h1><p>「${csEsc(d.name || '無名' + CLASS_DEF[d.cls].tiers[0])}」（基礎 Lv ${d.baseLv}）的進度會全部清掉，無法復原。</p>
      <div class="row"><button class="btn alt" data-act="cs-del-yes">刪除</button><button class="btn sel" data-act="cs-back" data-esc>取消（Esc）</button></div>`);
  }
  else if (act === 'cs-del-yes') { deleteSlot(cs.sel); if (cs.sel === SLOT) SAVE = defaultSave(); refreshTitle(); openSelect(); }
  else if (act === 'cs-back') openSelect();
  else if (act === 'cs-g') { cs.g = arg === 'f' ? 'f' : 'm'; openCreate(); }
  else if (act === 'cs-cls') { if (CLASS_DEF[arg]) cs.cls = arg; openCreate(); }
  else if (act === 'cs-anim') { cs.anim = arg; openCreate(); }
  else if (act === 'cs-rand') { let n; do { const list = (window.I18N && CS_NAMES_I18N[I18N.lang]) || CS_NAMES; n = list[Math.floor(Math.random() * list.length)]; } while (n === cs.name); cs.name = n; openCreate(); }
  else if (act === 'cs-create') {
    if (readSave(cs.sel)) { openSelect(); return; }   // 那一格已經有角色就不蓋掉
    setSlot(cs.sel); $('modal').classList.add('hidden'); mode = 'title'; beginNew(cs.g, cs.name.trim().slice(0, 10), cs.cls);
  }
}
// 選角畫面上的角色：每一格畫面都重畫（動作才順）。
// 攻擊這類「只播一次」的動作在預覽裡要重複播：播完停一下再從頭來，不然會停在最後一格不動。
// 腳下畫一塊影子：行走有兩格是騰空的，沒有影子看起來像飄在台子上。
function csDraw() {
  requestAnimationFrame(csDraw);
  const cvs = document.querySelectorAll('canvas.csdoll'); if (!cvs.length) return;
  const now = performance.now() / 1000;
  for (const cv of cvs) {
    const c = cv.getContext('2d'), set = ANIMS[cv.dataset.key + '_b'], an = set[cv.dataset.anim] || set.idle;
    const t = an.loop ? now : now % (an.frames / an.fps + 0.55);
    // 動畫一秒只有十來格：格數沒變就不用重畫。每幀都重畫的話，手機（尤其 iPhone）整個面板會跟著一直重繪，選角畫面就卡。
    const fk = cv.dataset.anim + '|' + Math.floor(t * an.fps);
    if (cv._fk === fk) continue;
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = 'rgba(33,26,23,.3)'; c.beginPath(); c.ellipse(128, CELL - BASE_PAD - 1, 40, 8, 0, 0, Math.PI * 2); c.fill();
    cv._fk = drawDoll(c, cv.dataset.key, cv.dataset.anim, t, 128, CELL - BASE_PAD, BODY, false, undefined, cv._look || (cv._look = JSON.parse(cv.dataset.look))) === false ? null : fk;   // 圖還沒載好就下一幀再試
  }
}
csDraw();
function askNew() { openSelect(true); }
function titleKey(ev) {
  if (ev.code === 'Space' || ev.code === 'Enter') { if (savedSlots().length) continueGame(); else askNew(); }
}
$('continue').onclick = continueGame;
$('newgame').onclick = askNew;
$('howbtn').onclick = () => { SFX.play('click'); openMenu('keys'); };
$('talkhint').onclick = () => { if (mode === 'town' && TOWN.near) { SFX.play('click'); talkTo(TOWN.near); } };
$('b-char').onclick = () => { if (mode === 'town') openCharacter(); };
$('b-talent').onclick = () => { if (mode === 'town') openTalents(); };
$('b-bag').onclick = () => { if (mode === 'town') openBag('bag'); };
$('b-equip').onclick = () => { if (mode === 'town') openEquip(); };
$('b-menu').onclick = () => { if (mode === 'town') openTownMenu(); };

SAVE = readSave() || defaultSave();
['town_ground.webp', 'town_grass.webp', 'town_pave.webp', ...DECOR.map(d => d.file)].forEach(img);
refreshTitle();
// 所有檔案都跑完了：開機階段結束，之後叫到的圖立刻載；背景佇列等標題畫面穩定後再開始。
// 背景預載的順序：面板會用到的小圖（頭像、裝備、技能圖示、武器）排最前面，打開面板時才不會一張張慢慢冒出來；
// 角色、敵人的動畫圖比較大，排後面（進關卡時的載入閘門會先抓這一關要用的）。sort 是穩定排序，同一類保持原本的順序。
{ const UI_FIRST = [/^portrait_/, /^equip_/, /^icon_/, /^wpn_/], rank = f => { const k = UI_FIRST.findIndex(r => r.test(f)); return k < 0 ? UI_FIRST.length : k; };
  LOAD.q.sort((a, b) => rank(a._f) - rank(b._f));
  // 開場第一個會開的大面板是角色選擇／建立角色：每個職業的圖示、三階頭像、三個流派圖示先排到最前面，點職業切換時就不用等圖。
  const cs0 = [];
  for (const k in CLASS_DEF) {
    if (CS_CLASS_ICON[k]) cs0.push(`equip_${CS_CLASS_ICON[k]}.webp`);
    for (const key of CLASS_DEF[k].keys.slice(0, 3)) cs0.push(`portrait_${key}.webp`);
    for (const sc of (CS_CLASS_INFO[k] && CS_CLASS_INFO[k].schools) || []) cs0.push(sc[0]);
  }
  loadSoon(cs0.filter(Boolean)); }
LOAD.boot = false; setTimeout(loadPump, 1200);
