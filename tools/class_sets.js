// 職業套裝：第 1 關就會掉、不用轉職，穿 3、6、全部件數各有一種效果。效果強度 = 關卡 × 職業等級。
// 只有新版會用到。這裡和 battle_driver.js 一樣，接在共用規則後面執行。
// 每次擊殺掉一件的機率（還沒乘掉落率加成）：一般、精英、小頭目、首領。
const SET_DROP = { normal: 0.00001, elite: 0.0001, mini: 0.0005, boss: 0.001 };
// 每件：[代號, 名稱, 部位, 主要數值, 特性, 暫代的武器／盾牌外觀]
// 每種效果：[件數, 名稱, 說明, 說明裡的滿級數字, 直接加的數值, 按比例加的數值]
const CLASS_SETS = {
  lion: { name: '獅心套裝', cls: 'swordsman', pieces: [
    ['lion_sword', '獅心劍', 'weapon', 'atk', null, 'iron_sword'], ['lion_shield', '獅心盾', 'shield', 'shield', null, 'round_shield'],
    ['lion_crown', '獅心冠', 'head1', 'maxHp'], ['lion_goggles', '獅心護目鏡', 'head2', 'crit'], ['lion_jaw', '獅心面甲', 'head3', 'def'],
    ['lion_plate', '獅心鎧', 'armor', 'def'], ['lion_cloak', '獅心披風', 'cloak', 'maxHp'], ['lion_boots', '獅心戰靴', 'shoes', 'speed'],
    ['lion_band', '獅心臂環', 'acc', 'dmg'], ['lion_medal', '獅心勳章', 'acc', 'critDmg']],
    effects: [[3, '獅子之力', '所有傷害 +@%', [10], { dmg: 0.10 }], [6, '王者氣勢', '技能範圍 +@%、爆擊率 +@%', [15, 8], { crit: 0.08 }, { area: 0.15 }],
      [10, '獅王劍影', '每施放 8 次技能，劍影橫掃身邊所有敵人，造成普攻 @% 的傷害', [250], {}]] },
  frost: { name: '霜月套裝', cls: 'bladesaint', pieces: [
    ['frost_katana', '霜月太刀', 'weapon', 'atk', 'crit', 'odachi'],
    ['frost_band', '霜月額帶', 'head1', 'critDmg'], ['frost_pin', '霜月髮飾', 'head2', 'crit'], ['frost_mask', '霜月面罩', 'head3', 'dodge'],
    ['frost_coat', '霜月武服', 'armor', 'maxHp'], ['frost_cape', '霜月斗篷', 'cloak', 'def'], ['frost_boots', '霜月輕靴', 'shoes', 'speed'],
    ['frost_bracelet', '霜月手環', 'acc', 'haste'], ['frost_ring', '霜月戒指', 'acc', 'crit']],
    effects: [[3, '月下疾步', '攻擊速度 +@%', [8], { atkSpeed: 0.08 }], [6, '冷月無聲', '職業特性疊滿攻擊速度時，爆擊傷害 +@%', [30], {}],
      [9, '霜月斬', '每命中 15 次，斬出一道貫穿全場的月光，造成普攻 @% 的傷害', [300], {}]] },
  rock: { name: '磐石套裝', cls: 'knight', pieces: [
    ['rock_lance', '磐石長槍', 'weapon', 'atk', 'def', 'spear'], ['rock_shield', '磐石巨盾', 'shield', 'shield', null, 'tower_shield'], ['rock_helm', '磐石盔', 'head1', 'maxHp'], ['rock_goggles', '磐石目鏡', 'head2', 'def'],
    ['rock_jaw', '磐石面甲', 'head3', 'def'], ['rock_mail', '磐石重鎧', 'armor', 'def'], ['rock_cape', '磐石披風', 'cloak', 'maxHp'], ['rock_greaves', '磐石鐵靴', 'shoes', 'def'],
    ['rock_amulet', '磐石護符', 'acc', 'def'], ['rock_ring', '磐石戒指', 'acc', 'maxHp']],
    effects: [[3, '山之硬殼', '防禦 +@%', [15], {}, { def: 0.15 }], [6, '以石還石', '反彈傷害 +@%', [40], {}],
      [10, '磐石震波', '每受傷 6 次，放出震波，造成最大生命 @% 的傷害', [35], {}]] },
  dawn: { name: '晨曦套裝', cls: 'paladin', pieces: [
    ['daybreak_hammer', '晨曦戰錘', 'weapon', 'atk', 'crit', 'mace'], ['daybreak_shield', '晨曦聖盾', 'shield', 'shield', null, 'holy_shield'], ['daybreak_hood', '晨曦頭冠', 'head1', 'maxHp'], ['daybreak_monocle', '晨曦單鏡', 'head2', 'crit'],
    ['daybreak_mask', '晨曦面紗', 'head3', 'mdef'], ['daybreak_robe', '晨曦聖衣', 'armor', 'def'], ['daybreak_mantle', '晨曦披肩', 'cloak', 'shield'], ['daybreak_boots', '晨曦長靴', 'shoes', 'speed'],
    ['daybreak_medal', '晨曦聖徽', 'acc', 'dmg'], ['daybreak_charm', '晨曦項鍊', 'acc', 'shield']],
    effects: [[3, '晨光護佑', '護盾 +@%、所有傷害 +@%', [15, 10], { dmg: 0.10 }, { shieldMax: 0.15 }], [6, '破曉之怒', '身上有護盾時，所有傷害 +@%', [30], {}],
      [10, '晨曦重生', '每 4 秒放出聖光，對周圍造成普攻 @% 的傷害；護盾被打破時立刻回復 @% 的護盾，冷卻 20 秒', [300, 50], {}]] },
  wolf: { name: '血狼套裝', cls: 'berserker', pieces: [
    ['wolf_axe', '血狼戰斧', 'weapon', 'atk', 'lifesteal', 'battle_axe'], ['wolf_band', '血狼頭帶', 'head1', 'critDmg'], ['wolf_goggles', '血狼眼罩', 'head2', 'crit'], ['wolf_fang', '血狼獠牙', 'head3', 'lifesteal'],
    ['wolf_hide', '血狼皮甲', 'armor', 'maxHp'], ['wolf_cloak', '血狼毛披風', 'cloak', 'maxHp'], ['wolf_boots', '血狼獵靴', 'shoes', 'speed'], ['wolf_necklace', '血狼牙鍊', 'acc', 'critDmg'],
    ['wolf_jade', '血狼血玉', 'acc', 'dmg']],
    effects: [[3, '狼之體魄', '最大生命 +@%、所有傷害 +@%', [10, 10], { dmg: 0.10 }, { maxHp: 0.10 }], [6, '嗜血本能', '所有傷害 +@%；生命低於一半時，吸血 +@%', [20, 4], { dmg: 0.20 }],
      [9, '血狼狂怒', '每擊殺 20 隻敵人，或生命低於 40% 時，狂怒 8 秒，傷害 +@%，冷卻 16 秒', [70], {}]] },
  tiger: { name: '雷虎套裝', cls: 'monk', pieces: [
    ['tiger_fist', '雷虎拳套', 'weapon', 'atk', 'haste', 'knuckle'], ['tiger_band', '雷虎額帶', 'head1', 'critDmg'], ['tiger_monocle', '雷虎目飾', 'head2', 'crit'], ['tiger_mask', '雷虎面具', 'head3', 'dodge'],
    ['tiger_vest', '雷虎武服', 'armor', 'maxHp'], ['tiger_scarf', '雷虎圍巾', 'cloak', 'dodge'], ['tiger_boots', '雷虎輕靴', 'shoes', 'speed'], ['tiger_charm', '雷虎護符', 'acc', 'haste'],
    ['tiger_pendant', '雷虎墜飾', 'acc', 'crit']],
    effects: [[3, '虎步生風', '攻擊速度 +@%', [8], { atkSpeed: 0.08 }], [6, '連環虎擊', '連續命中會提高傷害，最多 +@%，2 秒沒命中就重來', [20], {}],
      [9, '雷虎一擊', '每命中 30 次，下一招範圍 +@%、傷害 +@%', [100, 150], {}]] },
  spider: { name: '影蛛套裝', cls: 'assassin', pieces: [
    ['spider_fang', '影蛛之牙', 'weapon', 'atk', 'crit', 'dagger'], ['spider_sting', '影蛛毒刺', 'weapon', 'atk', 'haste', 'stiletto'], ['spider_hood', '影蛛兜帽', 'head1', 'critDmg'], ['spider_eye', '影蛛之眼', 'head2', 'crit'],
    ['spider_mask', '影蛛面罩', 'head3', 'dodge'], ['spider_garb', '影蛛夜衣', 'armor', 'dodge'], ['spider_cloak', '影蛛斗篷', 'cloak', 'dodge'], ['spider_boots', '影蛛軟靴', 'shoes', 'speed'],
    ['spider_bracelet', '影蛛手環', 'acc', 'critDmg'], ['spider_pendant', '影蛛墜飾', 'acc', 'crit']],
    effects: [[3, '蛛影殺機', '爆擊傷害 +@%', [20], { critDmg: 0.20 }], [6, '毒牙初噬', '對滿血的敵人傷害 +@%', [35], {}],
      [10, '蛛影分身', '擊殺時 20% 機率留下影分身，攻擊 3 秒，每下造成普攻 @% 的傷害', [200], {}]] },
  fox: { name: '金狐套裝', cls: 'thief', pieces: [
    ['fox_hook', '金狐鉤刃', 'weapon', 'atk', 'crit', 'shuriken'], ['fox_sickle', '金狐短鐮', 'weapon', 'atk', 'haste', 'sickle'], ['fox_cap', '金狐帽', 'head1', 'crit'], ['fox_earring', '金狐耳墜', 'head2', 'crit'],
    ['fox_straw', '金狐草莖', 'head3', 'speed'], ['fox_vest', '金狐背心', 'armor', 'dodge'], ['fox_scarf', '金狐圍巾', 'cloak', 'dodge'], ['fox_boots', '金狐快靴', 'shoes', 'speed'],
    ['fox_necklace', '金狐項鍊', 'acc', 'drop'], ['fox_watch', '金狐懷錶', 'acc', 'dmg']],
    effects: [[3, '招財金狐', '撿到的金幣 +@%', [15], {}, { gold: 0.15 }], [6, '見錢眼開', '撿金幣會提高傷害，最多 +@%，5 秒沒撿到就重來', [35], {}],
      [10, '金幣雨', '擊殺時 5% 機率爆出金幣雨，造成普攻 @% 的傷害', [400], {}]] },
  hawk: { name: '蒼鷹套裝', cls: 'ranger', pieces: [
    ['hawk_bow', '蒼鷹長弓', 'weapon', 'atk', 'critDmg', 'longbow'], ['hawk_crest', '蒼鷹羽冠', 'head1', 'crit'], ['hawk_eye', '蒼鷹之眼', 'head2', 'crit'], ['hawk_whistle', '蒼鷹羽哨', 'head3', 'speed'],
    ['hawk_vest', '蒼鷹獵裝', 'armor', 'maxHp'], ['hawk_cape', '蒼鷹羽披風', 'cloak', 'dodge'], ['hawk_boots', '蒼鷹獵靴', 'shoes', 'speed'], ['hawk_pendant', '蒼鷹墜飾', 'acc', 'critDmg'],
    ['hawk_charm', '蒼鷹護符', 'acc', 'haste']],
    effects: [[3, '鷹之銳目', '所有傷害 +@%', [10], { dmg: 0.10 }], [6, '乘風而行', '移動中傷害 +@%', [12], {}],
      [9, '蒼鷹追獵', '每攻擊 6 次，多射 3 支追蹤箭，每支造成普攻 @% 的傷害', [120], {}]] },
  gear: { name: '齒輪套裝', cls: 'engineer', pieces: [
    ['gear_gun', '齒輪手槍', 'weapon', 'atk', 'haste', 'gun'], ['gear_helm', '齒輪頭盔', 'head1', 'maxHp'], ['gear_goggles', '齒輪護目鏡', 'head2', 'crit'], ['gear_mask', '齒輪面罩', 'head3', 'def'],
    ['gear_coat', '齒輪工裝', 'armor', 'maxHp'], ['gear_cape', '齒輪披肩', 'cloak', 'def'], ['gear_boots', '齒輪工靴', 'shoes', 'speed'], ['gear_watch', '齒輪懷錶', 'acc', 'haste'],
    ['gear_badge', '齒輪徽章', 'acc', 'dmg']],
    effects: [[3, '精密齒輪', '砲塔和浮游砲傷害 +@%', [15], {}], [6, '高速運轉', '砲塔攻擊速度 +@%', [15], {}],
      [9, '全速過載', '每 20 秒，砲塔和浮游砲加速 5 秒，攻擊速度 +@%', [60], {}]] },
  nova: { name: '星焰套裝', cls: 'mage', pieces: [
    ['nova_wand', '星焰法杖', 'weapon', 'atk', 'haste', 'scepter'], ['nova_ward', '星焰星盾', 'shield', 'shield', null, 'crystal_ward'], ['nova_hat', '星焰尖帽', 'head1', 'maxHp'], ['nova_monocle', '星焰單鏡', 'head2', 'crit'],
    ['nova_pin', '星焰髮飾', 'head3', 'critDmg'], ['nova_robe', '星焰長袍', 'armor', 'maxHp'], ['nova_mantle', '星焰披肩', 'cloak', 'mdef'], ['nova_sandals', '星焰涼鞋', 'shoes', 'speed'],
    ['nova_ring', '星焰戒指', 'acc', 'haste'], ['nova_charm', '星焰護符', 'acc', 'critDmg']],
    effects: [[3, '星火燎原', '魔法傷害 +@%', [10], { magic: 0.10 }], [6, '星界擴張', '技能範圍 +@%', [10], {}, { area: 0.10 }],
      [10, '隕星天降', '每施放 10 次技能，召喚一顆流星，造成普攻 @% 的傷害', [400], {}]] },
  sands: { name: '沙漏套裝', cls: 'chrono', pieces: [
    ['sands_tome', '沙漏之書', 'weapon', 'atk', 'haste', 'tome'], ['sands_ward', '沙漏時盾', 'shield', 'shield', null, 'rune_shield'], ['sands_hood', '沙漏兜帽', 'head1', 'haste'], ['sands_goggles', '沙漏目鏡', 'head2', 'crit'],
    ['sands_mask', '沙漏面紗', 'head3', 'dodge'], ['sands_robe', '沙漏法衣', 'armor', 'maxHp'], ['sands_cloak', '沙漏斗篷', 'cloak', 'def'], ['sands_shoes', '沙漏布鞋', 'shoes', 'speed'],
    ['sands_watch', '沙漏懷錶', 'acc', 'haste'], ['sands_ring', '沙漏戒指', 'acc', 'dmg']],
    effects: [[3, '光陰似箭', '吟唱速度 +@%', [8], { cast: 0.08 }], [6, '時光侵蝕', '對被緩速或停住的敵人傷害 +@%', [18], {}],
      [10, '沙漏停擺', '每 25 秒，讓周圍的敵人停住 2 秒，並造成普攻 @% 的傷害', [400], {}]] },
  skull: { name: '骨王套裝', cls: 'necro', pieces: [
    ['skull_scythe', '骨王鐮刀', 'weapon', 'atk', 'critDmg', 'bone_scythe'], ['skull_hood', '骨王兜帽', 'head1', 'maxHp'], ['skull_monocle', '骨王之眼', 'head2', 'crit'], ['skull_jaw', '骨王顎甲', 'head3', 'def'],
    ['skull_robe', '骨王祭袍', 'armor', 'maxHp'], ['skull_cloak', '骨王披風', 'cloak', 'def'], ['skull_boots', '骨王長靴', 'shoes', 'speed'], ['skull_necklace', '骨王項鍊', 'acc', 'dmg'],
    ['skull_jade', '骨王血玉', 'acc', 'haste']],
    effects: [[3, '不朽之軀', '最大生命 +@%', [10], {}, { maxHp: 0.10 }], [6, '亡者號令', '僕從傷害 +@%', [30], {}],
      [9, '骨王降臨', '每擊殺 40 隻敵人，召喚骨王戰鬥 10 秒，每下造成普攻 @% 的傷害', [300], {}]] },
  crow: { name: '夜鴉套裝', cls: 'warlock', pieces: [
    ['crow_talisman', '夜鴉咒符', 'weapon', 'atk', 'haste', 'talisman'], ['crow_hat', '夜鴉尖帽', 'head1', 'critDmg'], ['crow_pin', '夜鴉羽飾', 'head2', 'crit'], ['crow_mask', '夜鴉面具', 'head3', 'dodge'],
    ['crow_robe', '夜鴉長袍', 'armor', 'def'], ['crow_cape', '夜鴉羽衣', 'cloak', 'maxHp'], ['crow_boots', '夜鴉軟靴', 'shoes', 'speed'], ['crow_sachet', '夜鴉香囊', 'acc', 'haste'],
    ['crow_bracelet', '夜鴉手環', 'acc', 'dmg']],
    effects: [[3, '鴉羽纏身', '詛咒和毒沼的傷害 +@%', [12], {}], [6, '不祥之兆', '攻擊時有 @% 機率讓敵人中詛咒', [6], {}],
      [9, '夜鴉哀鳴', '被詛咒的敵人死亡時爆炸，造成普攻 @% 的傷害', [60], {}]] },
  gemini: { name: '雙星套裝', cls: 'spellblade', pieces: [
    ['gemini_blade', '雙星魔劍', 'weapon', 'atk', 'crit', 'runeblade'], ['gemini_band', '雙星額帶', 'head1', 'critDmg'], ['gemini_earring', '雙星耳墜', 'head2', 'crit'], ['gemini_jaw', '雙星面甲', 'head3', 'def'],
    ['gemini_armor', '雙星戰鎧', 'armor', 'maxHp'], ['gemini_cape', '雙星披風', 'cloak', 'def'], ['gemini_boots', '雙星戰靴', 'shoes', 'speed'], ['gemini_ring', '雙星戒指', 'acc', 'dmg'],
    ['gemini_charm', '雙星護符', 'acc', 'haste']],
    effects: [[3, '雙星輝映', '物理和魔法傷害 +@%', [8], { dmg: 0.08 }], [6, '交相輝映', '物理和魔法輪流出招時，傷害再 +@%', [10], {}],
      [9, '雙星爆裂', '每輪流出招 8 次，引發一次爆炸，造成普攻 @% 的傷害', [220], {}]] },
};
const SET_LION = { casts: 8, r: 230 }, SET_MOON = { hits: 15, len: 1500, w: 70, gap: 1 };
const SET_OF = {}, SET_ART = {};
for (const [set, d] of Object.entries(CLASS_SETS)) for (const [id, name, type, stat, trait, art] of d.pieces) {
  if (BASE_BY_ID[id]) throw new Error('裝備代號重複：' + id);
  BASE_BY_ID[id] = { id, name, type, stat, trait: trait || null, apower: trait ? 0.8 : 1, icon: `equip_${id}.webp`, cls: d.cls, set };
  SET_OF[id] = set;
  if (art) SET_ART[id] = art;
  if (type === 'weapon') WEAPON_TYPE[id] = WEAPON_TYPE[art];
}
function setLevel() { return 0.5 + 0.5 * (Math.max(1, Math.min(75, SAVE.jobLv || 1)) - 1) / 74; }
// 裝備本身的數值：關卡越後面越好，再隨職業等級最多 +15%。
function setPower(it) { return SET_OF[it.base] ? (1 + 0.03 * (it.tier - 1)) * (1 + 0.15 * (2 * setLevel() - 1)) : 1; }
const plainValue = equipBaseValue, plainTrait = equipTrait, plainBonus = gearBonus, plainKill = killEnemy, plainLook = heroLook, plainWear = wearable;
equipBaseValue = (it, refine) => plainValue(it, refine) * setPower(it);
equipTrait = (it, refine) => plainTrait(it, refine) * setPower(it);
wearable = it => plainWear(it) && (!SET_OF[it.base] || BASE_BY_ID[it.base].cls === heroClass());
heroLook = () => { const k = plainLook(); for (const [a, r] of [['weapon', 'wr'], ['shield', 'sr']]) if (SET_ART[k[a]]) { k[a] = SET_ART[k[a]]; k[r] = 3; } return k; };
// 身上的套裝：同一件只算一次；k 是目前的效果強度。
function setWorn() {
  const best = {};
  for (const s of SLOTS) {
    const it = findItem(SAVE.equipped[s.id]);
    if (it && SET_OF[it.base] && BASE_BY_ID[it.base].cls === heroClass()) best[it.base] = Math.max(best[it.base] || 0, it.tier);
  }
  const ids = Object.keys(best), n = ids.length;
  return n ? { id: SET_OF[ids[0]], n, k: (0.4 + 0.1 * ids.reduce((a, b) => a + best[b], 0) / n) * setLevel() } : null;
}
gearBonus = function () {
  const g = plainBonus(), w = setWorn();
  if (!w) return g;
  g.cset = w;
  for (const [need, , , , stats] of CLASS_SETS[w.id].effects) if (w.n >= need)
    for (const [key, v] of Object.entries(stats)) for (const x of STAT_SPLIT[key] || [key]) g.stats[x] = (g.stats[x] || 0) + v * w.k;
  return g;
};
// 目前有沒有第 i 種效果（0、1、2）；沒有是 0，有就是強度。
function setOn(id, i) { const w = G && G.gear && G.gear.cset; return w && w.id === id && w.n >= CLASS_SETS[id].effects[i][0] ? w.k : 0; }
const plainStats = computeStats;
computeStats = function () {
  const st = plainStats();
  const w = G && G.gear && G.gear.cset;
  if (w) for (const [need, , , , , rate] of CLASS_SETS[w.id].effects) if (rate && w.n >= need)
    for (const [key, v] of Object.entries(rate)) if (key in st) st[key] *= 1 + v * w.k;
  if (setOn('frost', 1) && G.bsStack >= BS_CAP[Math.min(2, G.P.job)]) st.critDmg = Math.min(4, st.critDmg + 0.30 * setOn('frost', 1));
  if (G && G.csetLow) st.lifesteal += 0.04 * setOn('wolf', 1);
  if (G && G.csetReady) st.area *= 1 + setOn('tiger', 2);
  return st;
};
RUN_FIELDS.push('csetDealt');   // 中途離開再接著打，傷害占比要接得上
// 套裝自己的傷害：吃普攻的加成和爆擊，但不會再觸發別的效果。
function setHit(e, base) { setHurt(e, rollDamage(base, 'basic').v); }
// 連鎖擊殺時，名單後面的敵人可能已經被打死，不能再算進傷害占比。
function setHurt(e, v) {
  if (e.dead || e.under) return;
  G.csetDealt = (G.csetDealt || 0) + v;
  afxDamage(e, v);
}
const setTargets = ok => G.enemies.filter(e => !e.dead && !e.under && ok(e));
// 套裝對每一下傷害的倍率。
let setReflect = false;
function setMult(e, id) {
  let m = 1;
  if (setReflect) m += 0.40 * setOn('rock', 1);
  if (G.P.shield + G.P.extraShield > 0) m += 0.30 * setOn('dawn', 1);
  if (G.t < (G.csetRage || 0)) m += 0.70 * setOn('wolf', 2);
  m += 0.20 * setOn('tiger', 1) * Math.min(1, (G.csetCombo || 0) / 20);
  if (e && e.hp >= e.maxHp) m += 0.35 * setOn('spider', 1);
  m += 0.35 * setOn('fox', 1) * Math.min(1, (G.csetGold || 0) / 20);
  if (G.P.moving) m += 0.12 * setOn('hawk', 1);
  if (e && (e.slowT > 0 || e.stun > 0)) m += 0.18 * setOn('sands', 1);
  if (G.hitFree || id === 'mire') m += 0.12 * setOn('crow', 0);
  if (G.csetReady && id !== 'basic') m += 1.5 * setOn('tiger', 2);
  return m;
}
const plainMult = talentHitMult, plainReflect = knReflect, plainHurt = hurtPlayer;
talentHitMult = (e, id) => plainMult(e, id) * setMult(e, id);
knReflect = function () { setReflect = true; plainReflect(); setReflect = false; };
hurtPlayer = function (amount, magic) {
  const P = G.P, had = P.shield, before = P.hp + P.shield + P.extraShield, r = plainHurt(amount, magic);
  if (P.dead) return r;
  if (setOn('rock', 2) && P.hp + P.shield + P.extraShield < before && (G.csetN = (G.csetN || 0) + 1) >= 6) { G.csetN = 0; setShock(setOn('rock', 2)); }
  if (setOn('dawn', 2) && had > 0 && P.shield <= 0 && G.t >= (G.csetAt || 0)) {
    G.csetAt = G.t + 20; P.shield = G.st.shieldMax * 0.5 * setOn('dawn', 2);
    setNote('dawn', '#ffe08a', 110); SFX.play('holy');
  }
  return r;
};
// 頭上跳出效果名稱，加一圈光。
function setNote(id, color, r) {
  const P = G.P;
  G.nums.push({ x: P.x, y: P.y - 80, text: CLASS_SETS[id].effects[2][1], color, t: 0, loot: true });
  addRing(P.x, P.y - 10, 20, r, 0.45, color, 7, true); addParts(P.x, P.y - 20, 14, color, 240, 0.5, 4);
}
// 磐石震波：看最大生命，和重騎士的反彈一樣不吃增傷、不爆擊。
function setShock(k) {
  const P = G.P, r = 210 * G.st.area, v = G.st.maxHp * 0.35 * k;
  for (const e of setTargets(e => Math.hypot(e.x - P.x, e.y - P.y) <= r + e.r)) setHurt(e, v);
  addRing(P.x, P.y, 30, r, 0.45, '#d9c9a8', 12); addRing(P.x, P.y, 10, r * 0.7, 0.4, '#8f8371', 7);
  addParts(P.x, P.y, 20, '#b8a88c', 320, 0.5, 5); SFX.play('stomp'); shake(3);
}
// 影分身：站在原地，每 0.5 秒刺最近的敵人；最多同時 3 個。
function setShades(dt) {
  const k = setOn('spider', 2);
  for (const sh of G.csetShades) {
    sh.t += dt; sh.cd -= dt; if (sh.stabT !== undefined) sh.stabT += dt;
    const e = sh.cd <= 0 && asNear(sh.x, sh.y, 200);
    if (!e) continue;
    sh.cd = 0.5; sh.stabT = 0; sh.face = e.x < sh.x ? -1 : 1;
    asSlashFx(sh.x, sh.y - 18, e.x, e.y - e.h * 0.5); SFX.play('stab');
    setHit(e, AS_BASIC * 2 * k);
  }
  G.csetShades = G.csetShades.filter(sh => sh.t < 3);
}
// 追蹤箭：一路轉向目標，目標倒下就換最近的敵人。
function setArrows(dt) {
  const k = setOn('hawk', 2);
  for (const a of G.csetArrows) {
    a.t += dt;
    if (!a.to || a.to.dead || a.to.under) a.to = setTargets(() => true).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
    if (a.to) {
      const want = Math.atan2(a.to.y - 14 - a.y, a.to.x - a.x), diff = Math.atan2(Math.sin(want - a.ang), Math.cos(want - a.ang));
      a.ang += Math.max(-9 * dt, Math.min(9 * dt, diff)) * (1 + a.t * 3);
    }
    a.x += Math.cos(a.ang) * a.v * dt; a.y += Math.sin(a.ang) * a.v * dt;
    if (a.to && Math.hypot(a.to.x - a.x, a.to.y - 14 - a.y) <= a.to.r + 14) { a.left = 0; addParts(a.x, a.y, 5, '#cfe6ff', 180, 0.3, 3); setHit(a.to, RG_BASIC * 1.2 * k); }
    if (a.t > 1.8) a.left = 0;
  }
  G.csetArrows = G.csetArrows.filter(a => a.left > 0);
}
// 借用原本畫殘影和箭的程式，把套裝的分身和追蹤箭一起畫。
for (const [cls, list, extra] of [['assassin', 'shades', 'csetShades'], ['ranger', 'arrows', 'csetArrows'], ['mage', 'mfalls', 'csetFalls'], ['necro', 'ncmin', 'csetKings']]) {
  const draw = CLS_HOOK[cls].draw;
  CLS_HOOK[cls].draw = function () {
    const own = G[list];
    if (G[extra] && G[extra].length) G[list] = own.concat(G[extra]);
    try { draw.call(this); } finally { G[list] = own; }
  };
}
const plainGold = CLS_HOOK.thief.gold, plainRate = enRate, plainBullet = enBullet, plainBeam = enBeam;
CLS_HOOK.thief.gold = function (v) {
  plainGold.call(this, v);
  G.gold += v * 0.15 * setOn('fox', 0);
  if (setOn('fox', 1)) { G.csetGold = Math.min(20, (G.csetGold || 0) + 1); G.csetGoldT = G.t; }
};
enRate = turret => plainRate(turret) + (turret ? 0.15 * setOn('gear', 1) : 0) + (G.t < (G.csetFast || 0) ? 0.60 * setOn('gear', 2) : 0);
enBullet = (x, y, ang, o) => plainBullet(x, y, ang, o.turret || o.drone ? Object.assign({}, o, { dmg: o.dmg * (1 + 0.15 * setOn('gear', 0)) }) : o);
enBeam = (x, y, ang, base, id, w) => plainBeam(x, y, ang, base * (id === 'railgun' || id === 'drone' ? 1 + 0.15 * setOn('gear', 0) : 1), id, w);
const plainMinion = ncMinDmg, plainAlt = sbAlt, plainSbCast = sbCast;
ncMinDmg = m => plainMinion(m) * (1 + 0.30 * setOn('skull', 1));
sbAlt = () => plainAlt() + 0.10 * setOn('gemini', 1);
// 雙星：真的有「輪流」到（吃到加成）才算一次。
sbCast = function (kind) {
  const k = plainSbCast(kind);
  if (k > 1 && setOn('gemini', 2)) G.csetN = (G.csetN || 0) + 1;
  return k;
};
// 範圍爆炸：打到範圍內的每一隻。
function setBlast(x, y, r, base) {
  for (const o of setTargets(o => Math.hypot(o.x - x, o.y - y) <= r + o.r)) setHit(o, base);
}
// 流星：0.5 秒後落地。
function setFalls(dt) {
  for (const f of G.csetFalls) {
    f.t += dt;
    if (f.t < f.delay) continue;
    f.done = true;
    G.mbooms.push({ x: f.x, y: f.y, r: f.r, t: 0, big: true });
    addRing(f.x, f.y - 8, f.r * 0.3, f.r, 0.35, '#ffb347', 9); addParts(f.x, f.y - 8, 16, '#ffe0a0', 300, 0.45, 5); shake(4); SFX.play('impact');
    setBlast(f.x, f.y, f.r, MG_BASIC * 4 * setOn('nova', 2));
  }
  G.csetFalls = G.csetFalls.filter(f => !f.done);
}
// 骨王：追著最近的敵人，一次砸一小片；吃僕從的加成。
function setKings(dt) {
  const k = setOn('skull', 2) * (1 + 0.30 * setOn('skull', 1));
  for (const m of G.csetKings) {
    m.t += dt; m.atk -= dt; if (m.hitT > 0) m.hitT -= dt;
    const e = setTargets(() => true).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0];
    if (!e) continue;
    const dx = e.x - m.x, dy = e.y - m.y, d = Math.hypot(dx, dy) || 1;
    m.face = dx < 0 ? -1 : 1;
    if (d - e.r > 40) { m.x += dx / d * 260 * dt; m.y += dy / d * 260 * dt; }
    else if (m.atk <= 0) {
      m.atk = 0.8; m.hitT = 0.15;
      addRing(e.x, e.y, 12, 80, 0.25, '#d8f0b0', 6);
      setBlast(e.x, e.y, 80, NC_BASIC * 3 * k);
    }
  }
  G.csetKings = G.csetKings.filter(m => m.t < m.life);
}
// 夜鴉：下一小步才炸；被這個炸死的不再爆，不會一路連鎖。
function setHexes(dt) {
  const list = G.csetHexes; G.csetHexes = [];
  G.csetInHex = true;
  for (const b of list) {
    if ((b.t -= dt) > 0) { G.csetHexes.push(b); continue; }
    const r = 80 * G.st.area;
    addRing(b.x, b.y - 8, r * 0.2, r, 0.3, '#8a58c8', 7); addParts(b.x, b.y - 12, 10, '#5a3a86', 220, 0.45, 5); SFX.play('hexburst');
    setBlast(b.x, b.y, r, WL_BASIC * 0.6 * setOn('crow', 2));
  }
  G.csetInHex = false;
}
// 擊殺時：影分身、金幣雨、骨王、詛咒爆炸。
function setKill(e, cursed) {
  if (cursed && !G.csetInHex && setOn('crow', 2)) (G.csetHexes || (G.csetHexes = [])).push({ x: e.x, y: e.y, t: 0.1 });
  if (setOn('skull', 2) && (G.csetN = (G.csetN || 0) + 1) >= 40) {
    G.csetN = 0;
    const list = G.csetKings || (G.csetKings = []);
    if (list.length) list.shift();   // 一次只有一隻：舊的換成新的
    list.push({ x: G.P.x + 30, y: G.P.y, t: 0, life: 10, big: true, atk: 0.3, face: 1, bob: 0 });
    setNote('skull', '#d8f0b0', 90); SFX.play('deploy');
  }
  if (setOn('wolf', 2)) G.csetN = (G.csetN || 0) + 1;
  if (setOn('spider', 2) && Math.random() < 0.20) {
    const list = G.csetShades || (G.csetShades = []);
    if (list.length < 3) { list.push({ x: e.x, y: e.y, t: 0, cd: 0.2, face: G.P.facing }); addParts(e.x, e.y - 16, 8, '#7a5fd0', 160, 0.4, 4); }
  }
  const k = setOn('fox', 2);
  if (k && Math.random() < 0.05) {
    const r = 120 * G.st.area;
    addRing(e.x, e.y, 16, r, 0.4, '#ffd23a', 8); addParts(e.x, e.y - 40, 26, '#ffe680', 300, 0.7, 5); addParts(e.x, e.y - 20, 12, '#ffb52e', 200, 0.6, 6);
    SFX.play('coin');
    for (const o of setTargets(o => Math.hypot(o.x - e.x, o.y - e.y) <= r + o.r)) setHit(o, TH_BASIC * 4 * k);
  }
}
// 每一小步：血狼看生命、雷虎看連擊有沒有中斷、齒輪看時間、分身和追蹤箭往前走。
function setTick(dt) {
  const P = G.P;
  if (setOn('wolf', 1)) { const low = P.hp < G.st.maxHp * 0.5; if (low !== !!G.csetLow) { G.csetLow = low; recalc(); } }
  if (setOn('wolf', 2) && !P.dead && (P.hp < G.st.maxHp * 0.4 || (G.csetN || 0) >= 20) && G.t >= (G.csetAt || 0)) {
    G.csetN = 0; G.csetAt = G.t + 16; G.csetRage = G.t + 8;
    setNote('wolf', '#ff6a55', 120); SFX.play('roar');
  }
  if (G.t < (G.csetRage || 0) && G.t >= (G.csetPuff || 0)) { G.csetPuff = G.t + 0.25; addParts(P.x, P.y - 24, 3, '#ff5a48', 120, 0.5, 4); }
  if (G.csetGold && G.t - G.csetGoldT > 5) G.csetGold = 0;
  if (setOn('gear', 2) && G.t >= (G.csetAt || 0) && (G.enturrets.length || G.endrones.length)) {
    G.csetAt = G.t + 20; G.csetFast = G.t + 5; setNote('gear', '#ffc46b', 100); SFX.play('deploy');
    for (const t of G.enturrets) addRing(t.x, t.y - 10, 10, 46, 0.4, '#ffc46b', 5);
  }
  if (G.csetShades) setShades(dt);
  if (G.csetArrows) setArrows(dt);
  if (G.csetFalls) setFalls(dt);
  if (G.csetKings) setKings(dt);
  if (G.csetHexes) setHexes(dt);
  // 晨曦：每 4 秒一圈聖光；身邊沒有敵人就先留著。
  if (setOn('dawn', 2) && G.t >= (G.csetPulse || 0)) {
    const r = 190 * G.st.area, near = setTargets(e => Math.hypot(e.x - P.x, e.y - P.y) <= r + e.r);
    if (near.length) {
      G.csetPulse = G.t + 4;
      addRing(P.x, P.y - 8, r * 0.25, r, 0.4, '#ffe08a', 8); addParts(P.x, P.y - 20, 12, '#fff0b8', 260, 0.45, 4); SFX.play('holy');
      for (const e of near) setHit(e, PL_BASIC * 3 * setOn('dawn', 2));
    }
  }
  if (setOn('sands', 2) && G.t >= (G.csetAt || 0)) {
    const r = 240 * G.st.area, near = setTargets(e => Math.hypot(e.x - P.x, e.y - P.y) <= r + e.r);
    if (near.length) {
      G.csetAt = G.t + 25;
      for (const e of near) { stunEnemy(e, 2); setHit(e, CH_BASIC * 4 * setOn('sands', 2)); }
      setNote('sands', '#bfe4ff', r); SFX.play('timestop');
    }
  }
  if (setOn('gemini', 2) && G.csetN >= 8) {
    const e = setTargets(e => Math.hypot(e.x - P.x, e.y - P.y) <= 300).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
    if (e) {   // 身邊沒有敵人就先留著
      const r = 130 * G.st.area; G.csetN = 0;
      addRing(e.x, e.y - 8, 16, r, 0.4, '#ff8a5c', 8); addRing(e.x, e.y - 8, 10, r * 0.75, 0.4, '#7ab8ff', 8);
      addParts(e.x, e.y - 12, 12, '#ffb48c', 280, 0.45, 5); addParts(e.x, e.y - 12, 12, '#a8d0ff', 280, 0.45, 5); SFX.play('impact'); shake(3);
      setBlast(e.x, e.y, r, SB_BASIC * 2.2 * setOn('gemini', 2));
    }
  }
  if (G.csetCombo && G.t - G.csetHit > 2) G.csetCombo = 0;
  if (G.csetReady && G.csetEnd && G.t >= G.csetEnd) { G.csetReady = false; G.csetEnd = 0; recalc(); }
}
// 每次攻擊（普攻也算）：蒼鷹的追蹤箭。
function setAttack() {
  if (!setOn('hawk', 2)) return;
  G.csetN = (G.csetN || 0) + 1;
  if (G.csetN < 6) return;
  G.csetN = 0;
  const P = G.P, near = setTargets(o => Math.hypot(o.x - P.x, o.y - P.y) <= 700).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
  if (!near.length) return;
  const list = G.csetArrows || (G.csetArrows = []);
  for (let i = 0; i < 3; i++) {
    const to = near[i % near.length], ang = Math.atan2(to.y - P.y, to.x - P.x) + (i - 1) * 0.9;
    list.push({ x: P.x, y: P.y - 16, ang, v: 620, w: 8, left: 1, pierce: 0, hit: new Set(), n: 0, t: 0, to, big: true, glow: '#8ec8ff' });
  }
  SFX.play('bow');
}
function setCast() {
  // 雷虎：強化只給這一招，留一小段時間讓它打完。
  if (G.csetReady && !G.csetEnd) G.csetEnd = G.t + HIT_BURST;
  if (setOn('nova', 2) && (G.csetN = (G.csetN || 0) + 1) >= 10) {
    const r = 130 * G.st.area, e = rgDensest(420, r);
    if (e) { G.csetN = 0; (G.csetFalls || (G.csetFalls = [])).push({ x: e.x, y: e.y, r, t: 0, delay: 0.5, kind: 'meteor' }); SFX.play('fall'); }
  }
  const k = setOn('lion', 2); if (!k) return;
  G.csetN = (G.csetN || 0) + 1;
  if (G.csetN < SET_LION.casts) return;
  const P = G.P, r = SET_LION.r * G.st.area, list = setTargets(e => Math.hypot(e.x - P.x, e.y - P.y) <= r + e.r);
  if (!list.length) return;   // 身邊沒有敵人就留到下一招
  G.csetN = 0;
  addFx('fx_whirl.webp', P.x, P.y, r * 2.1, 0, 0.35, true, 9);
  addRing(P.x, P.y, r * 0.35, r, 0.35, '#ffc93a', 9, true); addRing(P.x, P.y, r * 0.2, r * 0.8, 0.3, '#fff3c4', 4, true);
  SFX.play('whirl');
  for (const e of list) setHit(e, BASE_DMG.basic * 2.5 * k);
}
function setStrike(e) {
  if (setOn('crow', 1) && !G.hitFree && !e.dead && Math.random() < 0.06 * setOn('crow', 1)) wlCurse(e, 'basic');
  if (setOn('tiger', 1)) { G.csetCombo = (G.csetCombo || 0) + 1; G.csetHit = G.t; }
  if (setOn('tiger', 2) && !G.csetReady && (G.csetN = (G.csetN || 0) + 1) >= 30) {
    G.csetN = 0; G.csetReady = true; G.csetEnd = 0; recalc();
    setNote('tiger', '#ffe14d', 90); SFX.play('stomp');
  }
  const k = setOn('frost', 2); if (!k) return;
  G.csetN = (G.csetN || 0) + 1;
  if (G.csetN < SET_MOON.hits || G.t < (G.csetAt || 0)) return;
  G.csetN = 0; G.csetAt = G.t + SET_MOON.gap;
  const P = G.P, ang = Math.atan2(e.y - P.y, e.x - P.x), c = Math.cos(ang), s = Math.sin(ang), { len, w } = SET_MOON;
  // 分成幾段往外推進，近處也看得清楚。
  for (let i = 0; i * 300 < len; i++) G.bslines.push({ x: P.x + c * 300 * i, y: P.y - 12 + s * 300 * i, ang, len: 340, w: 46, t: -0.035 * i });
  addRing(P.x, P.y - 10, 14, 70, 0.25, '#bfe6ff', 5);
  SFX.play('katana');
  for (const o of setTargets(o => { const x = o.x - P.x, y = o.y - P.y, d = x * c + y * s; return d > -o.r && d < len + o.r && Math.abs(y * c - x * s) <= w / 2 + o.r; })) setHit(o, BS_BASIC * 3 * k);
}
// ---------- 掉落 ----------
// 已經有的套裝部位；null 表示這個版本還不會掉套裝。
let setOwned = null;
// 至少稀有，所以每件一定有隨機特殊詞綴；隨機數值不會和這件的主要數值重複。
function setPiece() {
  const pieces = Object.values(CLASS_SETS).find(d => d.cls === heroClass()).pieces.map(p => p[0]);
  const got = new Set([...setOwned, ...G.got.equips.map(x => x.base), ...G.loot.filter(l => l.kind === 'equip').map(l => l.data.base)]);
  const missing = pieces.filter(id => !got.has(id)), from = missing.length ? missing : pieces;
  const b = BASE_BY_ID[from[Math.floor(Math.random() * from.length)]];
  let it;
  do it = runEquip(3); while (it.lines.some(l => l.k === b.stat || l.k === b.trait));
  it.base = b.id; it.rank = 1; it.slots = rollSlots(it.q, b.type);
  it.afx = rollAffixes(it.q, b.type);
  return it;
}
// 套裝太稀有，不會被「自動分解」處理掉。
const plainTake = takeLoot;
takeLoot = function (l) {
  const q = OPTS.minQ;
  if (l.kind === 'equip' && SET_OF[l.data.base]) OPTS.minQ = 0;
  plainTake(l);
  OPTS.minQ = q;
};
function setChance(e) {
  const base = e.rank === 'boss' ? SET_DROP.boss : e.rank ? SET_DROP.mini : e.elite ? SET_DROP.elite : SET_DROP.normal;
  return base * (e.rank ? 1 : foeMult(e.elite ? 'eliteLoot' : 'reward')) * (1 + G.st.drop) * G.rw.set;   // 套裝有自己的難度倍率
}
killEnemy = function (e, byPlayer) {
  const done = e.dead, cursed = wlCursed(e);
  plainKill(e, byPlayer);
  if (!done) setKill(e, cursed);
  if (done || !setOwned || !Object.values(CLASS_SETS).some(d => d.cls === heroClass()) || !(Math.random() < setChance(e))) return;
  addLoot('equip', setPiece(), e);
};
