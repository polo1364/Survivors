'use strict';
// 局外養成的資料與存檔（GDD §7）。這個檔要在 game.js 之前載入。

const SAVE_KEY = 'rpgs_save_v1';
const LEVEL_CAP = 75;   // 基礎等級與職業等級的上限（2026-11-29：50 → 75）
// 升到下一級需要的經驗 = 這個數字 × 目前等級。職業等級升得比基礎等級快，天賦與二轉才不會太遠。
const BASE_EXP_PER_LEVEL = 100, JOB_EXP_PER_LEVEL = 40;
const BASE_ATTRS = { strength: 9, constitution: 7, agility: 5, intelligence: 2, luck: 5, spirit: 2 };

// 二轉（劍士 → 劍豪）是局外的事：職業等級、通關與裝備分數都達標後，在城鎮找長老轉職，只能做一次。
// 轉職後基礎屬性 +15、特性強化（2026-12-03 起技能欄固定共用 4 格，轉職不再加格）；一轉的天賦保留。局內不會轉職。
const JOB2 = { name: '劍豪', needJobLv: 20, needScore: 60, attrs: { strength: 4, constitution: 4, agility: 3, luck: 3, spirit: 1 } };
// 三轉（劍豪 → 破軍劍客）一樣在城鎮找長老：職業等級 50、通關第 4 關、裝備分數達標，而且已經二轉。
// 轉職後基礎屬性再 +20、特性再強化、終極技觸發加快 10%；開放破軍劍客專屬的技能、三轉的三個天賦分支與裝備，
// 職業等級 51 到 75 拿到的 25 點是三轉的天賦點，只能點在三轉的分支。
const JOB3 = { name: '破軍劍客', needJobLv: 50, needScore: 300, attrs: { strength: 6, constitution: 5, agility: 4, luck: 3, spirit: 2 } };
// 每個職業都有一男一女（2026-11-30）：只影響外觀（身體圖與頭像），能力完全一樣。存檔記 'm' 或 'f'。
// 職業定義（2026-11-30）：存檔記 cls。每個職業：三個職階的名字與外觀代號、一轉基礎屬性、二轉三轉的條件與屬性、三個一轉天賦分支、起始武器、基礎移速。
// 二轉、三轉的天賦分支代號是一轉分支後面加 2、3（例如 volley → volley2、volley3）。
// 職階名稱（2026-12-01 定案，每一階都是獨立的名字，預留到五轉）：
//   劍士線：劍士 → 劍豪 → 破軍劍客 → 無雙劍豪（四轉）→ 劍神（五轉）
//   遊俠線：遊俠 → 神射手 → 穿雲獵手 → 蒼穹射手（四轉）→ 弓神（五轉）
//   法師線：法師 → 大魔導士 → 賢者 → 星界賢者（四轉）→ 魔導神（五轉）
//   刺客線：刺客 → 影刃 → 幽夜行者 → 無影修羅（四轉）→ 影神（五轉）
//   劍聖線：劍聖 → 劍皇 → 無想刀客 → 斬月刀皇（四轉）→ 刀神（五轉）
//   時空法師線：時空法師 → 時空導師 → 刻時者 → 永劫觀測者（四轉）→ 時神（五轉）
//   狂戰士線：狂戰士 → 毀滅者 → 裂天鬥士 → 修羅戰鬼（四轉）→ 戰神（五轉）
//   死靈法師線：死靈法師 → 巫妖 → 冥府祭司 → 亡者之王（四轉）→ 冥神（五轉）
//   聖騎士線：聖騎士 → 聖殿騎士 → 曙光聖衛 → 天輝聖使（四轉）→ 聖光神（五轉）
//   武鬥家線：武鬥家 → 武道宗師 → 裂空拳聖 → 金剛鬥皇（四轉）→ 拳神（五轉）
//   重騎士線：重騎士 → 壁壘騎士 → 鐵城守將 → 不落要塞（四轉）→ 守護神（五轉）
//   咒術師線：咒術師 → 災厄術士 → 萬咒巫祝 → 厄災化身（四轉）→ 咒神（五轉）
//   盜賊線：盜賊 → 怪盜 → 千面大盜 → 幻影盜王（四轉）→ 盜神（五轉）
//   機械師線：機械師 → 機械大師 → 精工總技師 → 機關造物主（四轉）→ 機神（五轉）
//   魔劍士線：魔劍士 → 魔劍領主 → 雙極劍魔 → 虛空魔劍王（四轉）→ 魔劍神（五轉）
//   四轉、五轉還沒做，名字先記在這裡。其餘 11 個職業的名字在 docs/職業文字草稿.md。
const CLASS_DEF = {
  swordsman: { name: '劍士', tiers: ['劍士', '劍豪', '破軍劍客'], keys: ['swordsman', 'swordmaster', 'swordsaint'], attrs: BASE_ATTRS, job2: JOB2, job3: JOB3, branches: ['whirl', 'wave', 'wall'], starter: 'iron_sword', speed: 200 },
  ranger: { name: '遊俠', tiers: ['遊俠', '神射手', '穿雲獵手'], keys: ['ranger', 'marksman', 'bowsaint'], attrs: { strength: 5, constitution: 4, agility: 10, intelligence: 3, luck: 6, spirit: 2 },
    job2: { name: '神射手', needJobLv: 20, needScore: 60, attrs: { strength: 4, constitution: 2, agility: 6, luck: 3 } },
    job3: { name: '穿雲獵手', needJobLv: 50, needScore: 300, attrs: { strength: 5, constitution: 3, agility: 7, luck: 3, spirit: 2 } },
    branches: ['volley', 'snipe', 'rain'], starter: 'bow', speed: 220 },
  mage: { name: '法師', tiers: ['法師', '大魔導士', '賢者'], keys: ['mage', 'archmage', 'magesaint'], attrs: { strength: 1, constitution: 3, agility: 3, intelligence: 12, luck: 3, spirit: 8 },
    job2: { name: '大魔導士', needJobLv: 20, needScore: 60, attrs: { constitution: 1, agility: 2, intelligence: 7, luck: 1, spirit: 4 } },
    job3: { name: '賢者', needJobLv: 50, needScore: 300, attrs: { constitution: 4, agility: 1, intelligence: 9, luck: 1, spirit: 5 } },   // 三轉多給體質：第 6 關法師常被打死
    branches: ['fire', 'frost', 'bolt'], starter: 'wand', speed: 200 },
  assassin: { name: '刺客', tiers: ['刺客', '影刃', '幽夜行者'], keys: ['assassin', 'shadowblade', 'nightwalker'], attrs: { strength: 5, constitution: 2, agility: 12, intelligence: 2, luck: 8, spirit: 1 },
    job2: { name: '影刃', needJobLv: 20, needScore: 60, attrs: { strength: 3, constitution: 1, agility: 7, luck: 4 } },
    job3: { name: '幽夜行者', needJobLv: 50, needScore: 300, attrs: { strength: 5, constitution: 4, agility: 7, luck: 3, spirit: 1 } },
    branches: ['kill', 'venom', 'shade'], starter: 'dagger', speed: 230 },
  bladesaint: { name: '劍聖', tiers: ['劍聖', '劍皇', '無想刀客'], keys: ['bladesaint', 'bladeking', 'voidblade'], attrs: { strength: 9, constitution: 3, agility: 9, intelligence: 2, luck: 5, spirit: 2 },
    job2: { name: '劍皇', needJobLv: 20, needScore: 60, attrs: { strength: 5, constitution: 2, agility: 6, luck: 2 } },
    job3: { name: '無想刀客', needJobLv: 50, needScore: 300, attrs: { strength: 6, constitution: 4, agility: 7, luck: 2, spirit: 1 } },
    branches: ['rapid', 'iaido', 'sworddance'], starter: 'katana', speed: 210 },
  chrono: { name: '時空法師', tiers: ['時空法師', '時空導師', '刻時者'], keys: ['chrono', 'chronomentor', 'timekeeper'], attrs: { strength: 1, constitution: 3, agility: 4, intelligence: 11, luck: 3, spirit: 8 },
    job2: { name: '時空導師', needJobLv: 20, needScore: 60, attrs: { constitution: 1, agility: 3, intelligence: 6, luck: 1, spirit: 4 } },
    job3: { name: '刻時者', needJobLv: 50, needScore: 300, attrs: { constitution: 4, agility: 2, intelligence: 9, luck: 1, spirit: 4 } },
    branches: ['stasis', 'accel', 'rift'], starter: 'tome', speed: 200 },
  berserker: { name: '狂戰士', tiers: ['狂戰士', '毀滅者', '裂天鬥士'], keys: ['berserker', 'destroyer', 'skyrender'], attrs: { strength: 12, constitution: 5, agility: 5, intelligence: 1, luck: 6, spirit: 1 },
    job2: { name: '毀滅者', needJobLv: 20, needScore: 60, attrs: { strength: 6, constitution: 3, agility: 3, luck: 3 } },
    job3: { name: '裂天鬥士', needJobLv: 50, needScore: 300, attrs: { strength: 7, constitution: 5, agility: 4, luck: 3, spirit: 1 } },
    branches: ['blood', 'cyclone', 'earth'], starter: 'battle_axe', speed: 200 },
  necro: { name: '死靈法師', tiers: ['死靈法師', '巫妖', '冥府祭司'], keys: ['necro', 'lich', 'hierophant'], attrs: { strength: 1, constitution: 4, agility: 2, intelligence: 11, luck: 3, spirit: 9 },
    job2: { name: '巫妖', needJobLv: 20, needScore: 60, attrs: { constitution: 2, agility: 1, intelligence: 6, luck: 1, spirit: 5 } },
    job3: { name: '冥府祭司', needJobLv: 50, needScore: 300, attrs: { constitution: 4, agility: 1, intelligence: 9, luck: 1, spirit: 5 } },
    branches: ['undead', 'bone', 'plague'], starter: 'scythe', speed: 190 },
  paladin: { name: '聖騎士', tiers: ['聖騎士', '聖殿騎士', '曙光聖衛'], keys: ['paladin', 'templar', 'dawnguard'], attrs: { strength: 7, constitution: 8, agility: 3, intelligence: 4, luck: 3, spirit: 5 },
    job2: { name: '聖殿騎士', needJobLv: 20, needScore: 60, attrs: { strength: 5, constitution: 5, intelligence: 1, spirit: 4 } },
    job3: { name: '曙光聖衛', needJobLv: 50, needScore: 300, attrs: { strength: 7, constitution: 6, agility: 2, luck: 1, spirit: 4 } },
    branches: ['radiant', 'verdict', 'sanct'], starter: 'mace', speed: 190 },
  monk: { name: '武鬥家', tiers: ['武鬥家', '武道宗師', '裂空拳聖'], keys: ['monk', 'grandmaster', 'skyfist'], attrs: { strength: 7, constitution: 5, agility: 10, intelligence: 1, luck: 5, spirit: 2 },
    job2: { name: '武道宗師', needJobLv: 20, needScore: 60, attrs: { strength: 4, constitution: 2, agility: 6, luck: 3 } },
    job3: { name: '裂空拳聖', needJobLv: 50, needScore: 300, attrs: { strength: 5, constitution: 3, agility: 8, luck: 3, spirit: 1 } },
    branches: ['fist', 'qi', 'tremor'], starter: 'knuckle', speed: 220 },
  knight: { name: '重騎士', tiers: ['重騎士', '壁壘騎士', '鐵城守將'], keys: ['knight', 'bulwark', 'ironwarden'], attrs: { strength: 8, constitution: 13, agility: 2, intelligence: 1, luck: 4, spirit: 2 },
    job2: { name: '壁壘騎士', needJobLv: 20, needScore: 60, attrs: { strength: 4, constitution: 7, luck: 2, spirit: 2 } },
    job3: { name: '鐵城守將', needJobLv: 50, needScore: 300, attrs: { strength: 6, constitution: 9, agility: 1, luck: 2, spirit: 2 } },
    branches: ['thorns', 'seism', 'lancer'], starter: 'spear', speed: 170 },
  warlock: { name: '咒術師', tiers: ['咒術師', '災厄術士', '萬咒巫祝'], keys: ['warlock', 'calamity', 'hexmaster'], attrs: { strength: 1, constitution: 4, agility: 3, intelligence: 11, luck: 4, spirit: 7 },
    job2: { name: '災厄術士', needJobLv: 20, needScore: 60, attrs: { constitution: 1, agility: 2, intelligence: 7, luck: 1, spirit: 4 } },
    job3: { name: '萬咒巫祝', needJobLv: 50, needScore: 300, attrs: { constitution: 4, agility: 1, intelligence: 9, luck: 1, spirit: 5 } },
    branches: ['hex', 'wraith', 'bog'], starter: 'talisman', speed: 200 },
  thief: { name: '盜賊', tiers: ['盜賊', '怪盜', '千面大盜'], keys: ['rogue', 'phantomrogue', 'masterrogue'], attrs: { strength: 5, constitution: 4, agility: 9, intelligence: 1, luck: 10, spirit: 1 },
    job2: { name: '怪盜', needJobLv: 20, needScore: 60, attrs: { strength: 2, constitution: 2, agility: 5, luck: 6 } },
    job3: { name: '千面大盜', needJobLv: 50, needScore: 300, attrs: { strength: 3, constitution: 3, agility: 6, luck: 7, spirit: 1 } },
    branches: ['hook', 'trap', 'loot'], starter: 'shuriken', speed: 230 },
  engineer: { name: '機械師', tiers: ['機械師', '機械大師', '精工總技師'], keys: ['engineer', 'mastermech', 'artificer'], attrs: { strength: 2, constitution: 4, agility: 6, intelligence: 8, luck: 4, spirit: 6 },
    job2: { name: '機械大師', needJobLv: 20, needScore: 60, attrs: { constitution: 2, agility: 3, intelligence: 5, luck: 2, spirit: 3 } },
    job3: { name: '精工總技師', needJobLv: 50, needScore: 300, attrs: { constitution: 3, agility: 4, intelligence: 7, luck: 2, spirit: 4 } },
    branches: ['turret', 'bomb', 'wing'], starter: 'gun', speed: 200 },
  spellblade: { name: '魔劍士', tiers: ['魔劍士', '魔劍領主', '雙極劍魔'], keys: ['spellblade', 'spellbladelord', 'dualfiend'], attrs: { strength: 7, constitution: 3, agility: 4, intelligence: 7, luck: 3, spirit: 6 },
    job2: { name: '魔劍領主', needJobLv: 20, needScore: 60, attrs: { strength: 4, constitution: 2, agility: 2, intelligence: 4, spirit: 3 } },
    job3: { name: '雙極劍魔', needJobLv: 50, needScore: 300, attrs: { strength: 5, constitution: 3, agility: 3, intelligence: 5, luck: 1, spirit: 3 } },
    branches: ['mblade', 'enchant', 'gsword'], starter: 'runeblade', speed: 200 },
};
function heroClass() { return SAVE && CLASS_DEF[SAVE.cls] ? SAVE.cls : 'swordsman'; }
function clsDef() { return CLASS_DEF[heroClass()]; }
function clsBranchIds() { return clsDef().branches; }
function heroGender() { return SAVE && SAVE.gender === 'f' ? 'f' : 'm'; }
function jobTier() { return SAVE.job3 ? 2 : SAVE.job2 ? 1 : 0; }   // 0 劍士、1 劍豪、2 破軍劍客
function jobCap() { return LEVEL_CAP; }
function jobName() { return clsDef().tiers[jobTier()]; }
function jobBaseAttr(k) { const d = clsDef(); return d.attrs[k] + (SAVE.job2 ? d.job2.attrs[k] || 0 : 0) + (SAVE.job3 ? d.job3.attrs[k] || 0 : 0); }
function job3Checks() {
  const score = gearBonus().score;
  return [
    { text: `已經二轉為${clsDef().job2.name}`, ok: !!SAVE.job2 },
    { text: `職業等級達到 ${clsDef().job3.needJobLv}（目前 ${SAVE.jobLv}）`, ok: SAVE.jobLv >= clsDef().job3.needJobLv },
    { text: '通關第 4 關「血脈運河」', ok: !!SAVE.cleared4 },
    { text: `裝備分數達到 ${clsDef().job3.needScore}（目前 ${score}）`, ok: score >= clsDef().job3.needScore },
  ];
}
// 二轉、三轉的天賦分支：每一轉各三個分支，各自承接同一系的一轉流派（旋風／劍氣／鐵壁）。
// 用的是同一池天賦點（職業等級每級 1 點）；二轉的分支要二轉後才能點，三轉的要三轉後。
// row 是第幾排（門檻 = 排 × 5 點，只算投在這個分支裡的）。節點的 key 在各分支通用：
//   power 主攻傷害、stat 這一系的基本數值、tempo 主攻冷卻、aid 輔助技冷卻、psv 被動卡效果、ult 終極技觸發、sig 與 extra 是分支的招牌。
const ADV_V = [null, { power: 0.04, tempo: 0.03, aid: 0.05, psv: 0.06, ult: 0.06, ultDmg: 0.02 }, { power: 0.05, tempo: 0.04, aid: 0.05, psv: 0.08, ult: 0.08, ultDmg: 0.03 }];   // 二轉、三轉每級的量
const ADV_STAT = { whirl: [0, 0.015, 0.02], wave: [0, 0.01, 0.015], wall: [0, 0.02, 0.03] };   // 旋風：攻擊速度；劍氣：爆擊率；鐵壁：最大生命
const ADV_STAT_TEXT = { whirl: '攻擊速度', wave: '爆擊率', wall: '最大生命' };
const ADV_AID_TEXT = { whirl: '「戰吼」「疾步」', wave: '「蓄力」「威嚇」', wall: '「劍氣護體」「調息」' };
const ADV_PSV_TEXT = { whirl: '「疾步」「迅捷」「擴張」「見切」', wave: '「鋒銳」「劍術修練」「破甲」「磁石」', wall: '「堅韌」「鋼鐵體魄」「血刃」' };
const ADV_MAIN_TEXT = { whirl: '迴旋斬', wave: '劍氣斬', wall: '重擊（盾擊）' };
const ADV_ICON = { power: 'talent_mastery.webp', stat: 'talent_attack_speed.webp', tempo: 'talent_speed.webp', aid: 'talent_affinity.webp', psv: 'talent_head_start.webp', ult: 'talent_reach.webp' };
const ADV_MAIN_ICON = { whirl: 'icon_whirl_slash.webp', wave: 'icon_sword_wave.webp', wall: 'icon_shield_bash.webp', volley: 'icon_volley.webp', snipe: 'icon_snipe.webp', rain: 'icon_rain.webp' };
const ADV_STAT_ICON = { whirl: 'talent_attack_speed.webp', wave: 'talent_crit_rate.webp', wall: 'talent_max_hp.webp', volley: 'talent_attack_speed.webp', snipe: 'talent_crit_rate.webp', rain: 'talent_mastery.webp' };
// 遊俠：連射流＝攻擊速度、狙擊流＝爆擊率、箭雨流＝所有傷害
Object.assign(ADV_STAT, { volley: [0, 0.015, 0.02], snipe: [0, 0.01, 0.015], rain: [0, 0.015, 0.02] });
Object.assign(ADV_STAT_TEXT, { volley: '攻擊速度', snipe: '爆擊率', rain: '所有傷害' });
Object.assign(ADV_AID_TEXT, { volley: '「疾步」', snipe: '「威嚇」', rain: '「風障」「調息」' });
Object.assign(ADV_PSV_TEXT, { volley: '「疾步」「迅捷」「見切」', snipe: '「鋒銳」「弓術修練」「破甲」「磁石」', rain: '「擴張」「堅韌」「血刃」「鋼鐵體魄」' });
Object.assign(ADV_MAIN_TEXT, { volley: '連射', snipe: '貫穿箭', rain: '箭雨' });
// 法師：火焰流＝所有傷害、冰霜流＝最大生命、雷電流＝爆擊率
Object.assign(ADV_MAIN_ICON, { fire: 'icon_fireball.webp', frost: 'icon_aura.webp', bolt: 'icon_chain.webp' });
Object.assign(ADV_STAT_ICON, { fire: 'talent_mastery.webp', frost: 'talent_max_hp.webp', bolt: 'talent_crit_rate.webp' });
Object.assign(ADV_STAT, { fire: [0, 0.015, 0.02], frost: [0, 0.02, 0.03], bolt: [0, 0.01, 0.015] });
Object.assign(ADV_STAT_TEXT, { fire: '所有傷害', frost: '最大生命', bolt: '爆擊率' });
Object.assign(ADV_AID_TEXT, { fire: '「魔力護盾」「調息」', frost: '「威嚇」', bolt: '「疾步」' });
Object.assign(ADV_PSV_TEXT, { fire: '「鋒銳」「擴張」「汲魔」', frost: '「堅韌」「鋼鐵體魄」「見切」「疾步」', bolt: '「迅捷」「魔導修練」「破甲」「磁石」' });
Object.assign(ADV_MAIN_TEXT, { fire: '火球', frost: '冰霜光環', bolt: '連鎖閃電' });
// 刺客：暗殺流＝爆擊率、毒刃流＝所有傷害、殘影流＝攻擊速度
Object.assign(ADV_MAIN_ICON, { kill: 'icon_ambush.webp', venom: 'icon_pblade.webp', shade: 'icon_shade.webp' });
Object.assign(ADV_STAT_ICON, { kill: 'talent_crit_rate.webp', venom: 'talent_mastery.webp', shade: 'talent_attack_speed.webp' });
Object.assign(ADV_STAT, { kill: [0, 0.01, 0.015], venom: [0, 0.015, 0.02], shade: [0, 0.015, 0.02] });
Object.assign(ADV_STAT_TEXT, { kill: '爆擊率', venom: '所有傷害', shade: '攻擊速度' });
Object.assign(ADV_AID_TEXT, { kill: '「威嚇」', venom: '「影幕」「調息」', shade: '「疾步」' });
Object.assign(ADV_PSV_TEXT, { kill: '「鋒銳」「暗殺修練」「破甲」「磁石」', venom: '「擴張」「堅韌」「血刃」「鋼鐵體魄」', shade: '「疾步」「迅捷」「見切」' });
Object.assign(ADV_MAIN_TEXT, { kill: '影襲', venom: '毒刃', shade: '殘影' });
// 劍聖：連斬流＝攻擊速度、居合流＝爆擊率、劍舞流＝所有傷害
Object.assign(ADV_MAIN_ICON, { rapid: 'icon_bladesaint_s00.webp', iaido: 'icon_bladesaint_s10.webp', sworddance: 'icon_bladesaint_s20.webp' });
Object.assign(ADV_STAT_ICON, { rapid: 'talent_attack_speed.webp', iaido: 'talent_crit_rate.webp', sworddance: 'talent_mastery.webp' });
Object.assign(ADV_STAT, { rapid: [0, 0.015, 0.02], iaido: [0, 0.01, 0.015], sworddance: [0, 0.015, 0.02] });
Object.assign(ADV_STAT_TEXT, { rapid: '攻擊速度', iaido: '爆擊率', sworddance: '所有傷害' });
Object.assign(ADV_AID_TEXT, { rapid: '「疾步」', iaido: '「威嚇」', sworddance: '「刀氣護身」「調息」' });
Object.assign(ADV_PSV_TEXT, { rapid: '「疾步」「迅捷」「見切」', iaido: '「鋒銳」「刀術修練」「破甲」「磁石」', sworddance: '「擴張」「堅韌」「血刃」「鋼鐵體魄」' });
Object.assign(ADV_MAIN_TEXT, { rapid: '疾風連斬', iaido: '居合', sworddance: '飛劍' });
// 時空法師：停滯流＝最大生命、加速流＝爆擊率、裂隙流＝所有傷害
Object.assign(ADV_MAIN_ICON, { stasis: 'icon_chrono_s00.webp', accel: 'icon_chrono_s10.webp', rift: 'icon_chrono_s20.webp' });
Object.assign(ADV_STAT_ICON, { stasis: 'talent_max_hp.webp', accel: 'talent_crit_rate.webp', rift: 'talent_mastery.webp' });
Object.assign(ADV_STAT, { stasis: [0, 0.02, 0.03], accel: [0, 0.01, 0.015], rift: [0, 0.015, 0.02] });
Object.assign(ADV_STAT_TEXT, { stasis: '最大生命', accel: '爆擊率', rift: '所有傷害' });
Object.assign(ADV_AID_TEXT, { stasis: '「威嚇」', accel: '「疾步」', rift: '「時之障壁」「調息」' });
Object.assign(ADV_PSV_TEXT, { stasis: '「堅韌」「鋼鐵體魄」「見切」「疾步」', accel: '「迅捷」「時術修練」「破甲」「磁石」', rift: '「鋒銳」「擴張」「汲時」' });
Object.assign(ADV_MAIN_TEXT, { stasis: '時停場', accel: '時光彈', rift: '時空裂隙' });
// 狂戰士：血怒流＝最大生命、旋斧流＝攻擊速度、裂地流＝所有傷害
Object.assign(ADV_MAIN_ICON, { blood: 'icon_berserker_s00.webp', cyclone: 'icon_berserker_s10.webp', earth: 'icon_berserker_s20.webp' });
Object.assign(ADV_STAT_ICON, { blood: 'talent_max_hp.webp', cyclone: 'talent_attack_speed.webp', earth: 'talent_mastery.webp' });
Object.assign(ADV_STAT, { blood: [0, 0.02, 0.03], cyclone: [0, 0.015, 0.02], earth: [0, 0.015, 0.02] });
Object.assign(ADV_STAT_TEXT, { blood: '最大生命', cyclone: '攻擊速度', earth: '所有傷害' });
Object.assign(ADV_AID_TEXT, { blood: '「鬥氣護體」「調息」', cyclone: '「疾步」', earth: '「威嚇」' });
Object.assign(ADV_PSV_TEXT, { blood: '「堅韌」「鋼鐵體魄」「血刃」', cyclone: '「疾步」「迅捷」「擴張」「見切」', earth: '「鋒銳」「斧術修練」「破甲」「磁石」' });
Object.assign(ADV_MAIN_TEXT, { blood: '血怒斬', cyclone: '旋風斧', earth: '裂地斬' });
// 死靈法師：亡靈流＝最大生命、骨矛流＝爆擊率、屍爆流＝所有傷害
Object.assign(ADV_MAIN_ICON, { undead: 'icon_necro_s00.webp', bone: 'icon_necro_s10.webp', plague: 'icon_necro_s20.webp' });
Object.assign(ADV_STAT_ICON, { undead: 'talent_max_hp.webp', bone: 'talent_crit_rate.webp', plague: 'talent_mastery.webp' });
Object.assign(ADV_STAT, { undead: [0, 0.02, 0.03], bone: [0, 0.01, 0.015], plague: [0, 0.015, 0.02] });
Object.assign(ADV_STAT_TEXT, { undead: '最大生命', bone: '爆擊率', plague: '所有傷害' });
Object.assign(ADV_AID_TEXT, { undead: '「骨甲」「調息」', bone: '「疾步」', plague: '「威嚇」' });
Object.assign(ADV_PSV_TEXT, { undead: '「堅韌」「鋼鐵體魄」「見切」「疾步」', bone: '「迅捷」「死靈修練」「破甲」「磁石」', plague: '「鋒銳」「擴張」「汲魂」' });
Object.assign(ADV_MAIN_TEXT, { undead: '喚靈（僕從）', bone: '骨矛', plague: '屍爆' });
// 聖騎士：聖盾流＝最大生命、聖錘流＝所有傷害、聖域流＝爆擊率
Object.assign(ADV_MAIN_ICON, { radiant: 'icon_paladin_s00.webp', verdict: 'icon_paladin_s10.webp', sanct: 'icon_paladin_s20.webp' });
Object.assign(ADV_STAT_ICON, { radiant: 'talent_max_hp.webp', verdict: 'talent_mastery.webp', sanct: 'talent_crit_rate.webp' });
Object.assign(ADV_STAT, { radiant: [0, 0.02, 0.03], verdict: [0, 0.015, 0.02], sanct: [0, 0.01, 0.015] });
Object.assign(ADV_STAT_TEXT, { radiant: '最大生命', verdict: '所有傷害', sanct: '爆擊率' });
Object.assign(ADV_AID_TEXT, { radiant: '「聖光護體」「調息」', verdict: '「威嚇」', sanct: '「疾步」' });
Object.assign(ADV_PSV_TEXT, { radiant: '「堅韌」「鋼鐵體魄」「見切」', verdict: '「鋒銳」「錘術修練」「破甲」「磁石」', sanct: '「疾步」「迅捷」「擴張」「血刃」' });
Object.assign(ADV_MAIN_TEXT, { radiant: '聖光衝擊', verdict: '審判之錘', sanct: '聖域' });
// 武鬥家：連拳流＝攻擊速度、氣功流＝爆擊率、震腳流＝最大生命
Object.assign(ADV_MAIN_ICON, { fist: 'icon_monk_s00.webp', qi: 'icon_monk_s10.webp', tremor: 'icon_monk_s20.webp' });
Object.assign(ADV_STAT_ICON, { fist: 'talent_attack_speed.webp', qi: 'talent_crit_rate.webp', tremor: 'talent_max_hp.webp' });
Object.assign(ADV_STAT, { fist: [0, 0.015, 0.02], qi: [0, 0.01, 0.015], tremor: [0, 0.02, 0.03] });
Object.assign(ADV_STAT_TEXT, { fist: '攻擊速度', qi: '爆擊率', tremor: '最大生命' });
Object.assign(ADV_AID_TEXT, { fist: '「疾步」', qi: '「威嚇」', tremor: '「金鐘罩」「調息」' });
Object.assign(ADV_PSV_TEXT, { fist: '「迅捷」「疾步」「血刃」「見切」', qi: '「鋒銳」「拳術修練」「破甲」「磁石」', tremor: '「堅韌」「鋼鐵體魄」「擴張」' });
Object.assign(ADV_MAIN_TEXT, { fist: '連環拳', qi: '氣功彈', tremor: '震腳' });
// 重騎士：荊棘流＝最大生命、震地流＝所有傷害、衝鋒流＝爆擊率
Object.assign(ADV_MAIN_ICON, { thorns: 'icon_knight_s00.webp', seism: 'icon_knight_s10.webp', lancer: 'icon_knight_s20.webp' });
Object.assign(ADV_STAT_ICON, { thorns: 'talent_max_hp.webp', seism: 'talent_mastery.webp', lancer: 'talent_crit_rate.webp' });
Object.assign(ADV_STAT, { thorns: [0, 0.02, 0.03], seism: [0, 0.015, 0.02], lancer: [0, 0.01, 0.015] });
Object.assign(ADV_STAT_TEXT, { thorns: '最大生命', seism: '所有傷害', lancer: '爆擊率' });
Object.assign(ADV_AID_TEXT, { thorns: '「鋼鐵護壁」「調息」', seism: '「威嚇」', lancer: '「疾步」' });
Object.assign(ADV_PSV_TEXT, { thorns: '「堅韌」「鋼鐵體魄」「見切」', seism: '「鋒銳」「槍術修練」「破甲」「磁石」', lancer: '「疾步」「迅捷」「擴張」「血刃」' });
Object.assign(ADV_MAIN_TEXT, { thorns: '荊棘甲', seism: '大地震擊', lancer: '鐵蹄' });
// 咒術師：瘟疫流＝所有傷害、怨靈流＝爆擊率、毒沼流＝最大生命
Object.assign(ADV_MAIN_ICON, { hex: 'icon_warlock_s00.webp', wraith: 'icon_warlock_s10.webp', bog: 'icon_warlock_s20.webp' });
Object.assign(ADV_STAT_ICON, { hex: 'talent_mastery.webp', wraith: 'talent_crit_rate.webp', bog: 'talent_max_hp.webp' });
Object.assign(ADV_STAT, { hex: [0, 0.015, 0.02], wraith: [0, 0.01, 0.015], bog: [0, 0.02, 0.03] });
Object.assign(ADV_STAT_TEXT, { hex: '所有傷害', wraith: '爆擊率', bog: '最大生命' });
Object.assign(ADV_AID_TEXT, { hex: '「威嚇」', wraith: '「疾步」', bog: '「咒縛結界」「調息」' });
Object.assign(ADV_PSV_TEXT, { hex: '「鋒銳」「咒術修練」「破甲」「磁石」', wraith: '「迅捷」「疾步」「血刃」「見切」', bog: '「堅韌」「鋼鐵體魄」「擴張」' });
Object.assign(ADV_MAIN_TEXT, { hex: '詛咒', wraith: '怨靈彈', bog: '毒沼' });
// 盜賊：鉤刃流＝爆擊率、陷阱流＝所有傷害、財寶流＝最大生命
Object.assign(ADV_MAIN_ICON, { hook: 'icon_thief_s00.webp', trap: 'icon_thief_s10.webp', loot: 'icon_thief_s20.webp' });
Object.assign(ADV_STAT_ICON, { hook: 'talent_crit_rate.webp', trap: 'talent_mastery.webp', loot: 'talent_max_hp.webp' });
Object.assign(ADV_STAT, { hook: [0, 0.01, 0.015], trap: [0, 0.015, 0.02], loot: [0, 0.02, 0.03] });
Object.assign(ADV_STAT_TEXT, { hook: '爆擊率', trap: '所有傷害', loot: '最大生命' });
Object.assign(ADV_AID_TEXT, { hook: '「威嚇」', trap: '「障眼法」「調息」', loot: '「疾步」' });
Object.assign(ADV_PSV_TEXT, { hook: '「鋒銳」「鉤術修練」「破甲」「磁石」', trap: '「堅韌」「鋼鐵體魄」「見切」', loot: '「疾步」「迅捷」「擴張」「血刃」' });
Object.assign(ADV_MAIN_TEXT, { hook: '鉤刃掃', trap: '捕獸夾', loot: '金幣彈' });
// 機械師：砲塔流＝所有傷害、炸彈流＝爆擊率、無人機流＝最大生命
Object.assign(ADV_MAIN_ICON, { turret: 'icon_engineer_s00.webp', bomb: 'icon_engineer_s10.webp', wing: 'icon_engineer_s20.webp' });
Object.assign(ADV_STAT_ICON, { turret: 'talent_mastery.webp', bomb: 'talent_crit_rate.webp', wing: 'talent_max_hp.webp' });
Object.assign(ADV_STAT, { turret: [0, 0.015, 0.02], bomb: [0, 0.01, 0.015], wing: [0, 0.02, 0.03] });
Object.assign(ADV_STAT_TEXT, { turret: '所有傷害', bomb: '爆擊率', wing: '最大生命' });
Object.assign(ADV_AID_TEXT, { turret: '「威嚇」', bomb: '「能量護盾」「調息」', wing: '「疾步」' });
Object.assign(ADV_PSV_TEXT, { turret: '「鋒銳」「槍械修練」「破甲」「磁石」', bomb: '「堅韌」「鋼鐵體魄」「擴張」', wing: '「疾步」「迅捷」「血刃」「見切」' });
Object.assign(ADV_MAIN_TEXT, { turret: '機槍塔', bomb: '榴彈', wing: '浮游砲' });
// 魔劍士：魔刃流＝爆擊率、附魔流＝所有傷害、地劍流＝最大生命
Object.assign(ADV_MAIN_ICON, { mblade: 'icon_spellblade_s00.webp', enchant: 'icon_spellblade_s10.webp', gsword: 'icon_spellblade_s20.webp' });
Object.assign(ADV_STAT_ICON, { mblade: 'talent_crit_rate.webp', enchant: 'talent_mastery.webp', gsword: 'talent_max_hp.webp' });
Object.assign(ADV_STAT, { mblade: [0, 0.01, 0.015], enchant: [0, 0.015, 0.02], gsword: [0, 0.02, 0.03] });
Object.assign(ADV_STAT_TEXT, { mblade: '爆擊率', enchant: '所有傷害', gsword: '最大生命' });
Object.assign(ADV_AID_TEXT, { mblade: '「威嚇」', enchant: '「魔紋護體」「調息」', gsword: '「疾步」' });
Object.assign(ADV_PSV_TEXT, { mblade: '「鋒銳」「魔劍修練」「破甲」「磁石」', enchant: '「堅韌」「鋼鐵體魄」「擴張」', gsword: '「疾步」「迅捷」「血刃」「見切」' });
Object.assign(ADV_MAIN_TEXT, { mblade: '魔刃波', enchant: '附魔斬', gsword: '地劍' });
const ULT_FAST = new Set(['whirl', 'wave', 'wall', 'volley', 'frost', 'bolt', 'accel', 'rift', 'earth', 'bone', 'wraith', 'hook', 'wing', 'mblade', 'gsword']);   // 終極技有「每幾下／每幾秒」間隔的流派；其他流派的這個節點改加傷害
function advNodes(base, tier, names, sig, extra) {
  const v = ADV_V[tier], pc = x => Math.round(x * 1000) / 10 + '%', m = ADV_MAIN_TEXT[base];
  const list = [
    { key: 'power', row: 0, col: 0, max: 5, name: names[0], per: `${m}傷害 +${pc(v.power)}`, icon: ADV_MAIN_ICON[base] },
    { key: 'stat', row: 0, col: 2, max: 5, name: names[1], per: `${ADV_STAT_TEXT[base]} +${pc(ADV_STAT[base][tier])}${base === 'wall' && tier === 2 ? '、防禦 +2' : ''}`, icon: ADV_STAT_ICON[base] },
    { key: 'tempo', row: 1, col: 0, max: 3, name: names[2], per: `${m}冷卻 −${pc(v.tempo)}`, icon: 'talent_speed.webp' },
    { key: 'aid', row: 1, col: 1, max: 3, name: names[3], per: `輔助技${ADV_AID_TEXT[base]}的冷卻 −${pc(v.aid)}`, icon: 'talent_affinity.webp' },
    { key: 'psv', row: 1, col: 2, max: 3, name: names[4], per: `被動卡${ADV_PSV_TEXT[base]}的效果 +${pc(v.psv)}`, icon: 'talent_head_start.webp' },
    { key: 'ult', row: 2, col: 0, max: 3, name: names[5], per: ULT_FAST.has(base) ? `這一系的終極技觸發加快 ${pc(v.ult)}` : `有這一系的終極技時，這一系的傷害 +${pc(v.ultDmg)}`, icon: 'talent_reach.webp' },
    Object.assign({ key: 'sig', row: 2, col: 2 }, sig),
  ];
  if (extra) list.push(Object.assign({ key: 'extra', row: 3, col: 1 }, extra));
  return list;
}
const ADV_BRANCHES = {
  // ---- 二轉：劍豪 ----
  whirl2: { tier: 1, base: 'whirl', name: '暴風流', color: '#2f9a7a', nodes: advNodes('whirl', 1, ['暴風之力', '迅身', '急旋', '風之助', '風之悟', '風極'], { max: 3, name: '乘勢', per: '移動速度 +3%', icon: 'icon_sup_stride.webp' }) },
  wave2: { tier: 1, base: 'wave', name: '破空流', color: '#3d8ce6', nodes: advNodes('wave', 1, ['破空之力', '銳眼', '連斬', '氣之助', '氣之悟', '氣極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  wall2: { tier: 1, base: 'wall', name: '不動流', color: '#c98a1e', nodes: advNodes('wall', 1, ['不動之力', '厚實', '連擊', '盾之助', '盾之悟', '盾極'], { max: 3, name: '磐石', per: '防禦 +3', icon: 'icon_iron_wall.webp' }) },
  // ---- 三轉：破軍劍客 ----
  whirl3: { tier: 2, base: 'whirl', name: '天嵐流', color: '#2f9a7a', nodes: advNodes('whirl', 2, ['天嵐之力', '神速', '嵐旋', '嵐之助', '嵐之悟', '嵐極'], { max: 3, name: '天嵐修練', per: '「天嵐」傷害 +10%', icon: 'icon_tempest.webp' }, { max: 2, name: '劍魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_job_saint.webp' }) },
  wave3: { tier: 2, base: 'wave', name: '天劍流', color: '#3d8ce6', nodes: advNodes('wave', 2, ['天劍之力', '神眼', '瞬斬', '劍之助', '劍之悟', '劍極'], { max: 3, name: '天劍修練', per: '「天墜劍」傷害 +10%', icon: 'icon_skyblade.webp' }, { max: 3, name: '劍心通明', per: '爆擊傷害 +8%', icon: 'icon_passive_saintheart.webp' }) },
  wall3: { tier: 2, base: 'wall', name: '天盾流', color: '#c98a1e', nodes: advNodes('wall', 2, ['天盾之力', '天佑', '天擊', '天之助', '天之悟', '天極'], { max: 3, name: '劍域修練', per: '「劍域」持續時間 +0.6 秒', icon: 'icon_domain.webp' }, { max: 1, name: '不滅', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
};
Object.assign(ADV_BRANCHES, {
  // ---- 二轉：神射手 ----
  volley2: { tier: 1, base: 'volley', name: '疾羽流', color: '#3aa35a', nodes: advNodes('volley', 1, ['疾羽之力', '快弦', '連弦', '羽之助', '羽之悟', '羽極'], { max: 3, name: '輕身', per: '移動速度 +3%', icon: 'icon_sup_stride.webp' }) },
  snipe2: { tier: 1, base: 'snipe', name: '穿雲流', color: '#4f7fd9', nodes: advNodes('snipe', 1, ['穿雲之力', '銳眼', '速狙', '雲之助', '雲之悟', '雲極'], { max: 3, name: '銳矢', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  rain2: { tier: 1, base: 'rain', name: '隕雨流', color: '#d9772b', nodes: advNodes('rain', 1, ['隕雨之力', '重矢', '急雨', '雨之助', '雨之悟', '雨極'], { max: 3, name: '廣域', per: '箭雨的半徑 +5%', icon: 'talent_reach.webp' }) },
  // ---- 三轉：穿雲獵手 ----
  volley3: { tier: 2, base: 'volley', name: '天羽流', color: '#3aa35a', nodes: advNodes('volley', 2, ['天羽之力', '神速', '疾弦', '天羽之助', '天羽之悟', '天羽之極'], { max: 3, name: '追風修練', per: '「追風箭」傷害 +10%', icon: 'icon_windarrow.webp' }, { max: 2, name: '箭魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_bowheart.webp' }) },
  snipe3: { tier: 2, base: 'snipe', name: '天穹流', color: '#4f7fd9', nodes: advNodes('snipe', 2, ['天穹之力', '神眼', '瞬狙', '天穹之助', '天穹之悟', '天穹之極'], { max: 3, name: '穹光修練', per: '「穹光矢」傷害 +10%', icon: 'icon_skyshot.webp' }, { max: 3, name: '心眼', per: '爆擊傷害 +8%', icon: 'icon_passive_bowheart.webp' }) },
  rain3: { tier: 2, base: 'rain', name: '天隕流', color: '#d9772b', nodes: advNodes('rain', 2, ['天隕之力', '天威', '驟雨', '天隕之助', '天隕之悟', '天隕之極'], { max: 3, name: '星隕修練', per: '「星隕陣」持續時間 +0.6 秒', icon: 'icon_starfield.webp' }, { max: 1, name: '脫兔', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
});
Object.assign(ADV_BRANCHES, {
  // ---- 二轉：大魔導士 ----
  fire2: { tier: 1, base: 'fire', name: '烈焰流', color: '#d9572b', nodes: advNodes('fire', 1, ['烈焰之力', '熾熱', '速燃', '焰之助', '焰之悟', '焰極'], { max: 3, name: '擴爆', per: '火球的爆炸半徑 +5%', icon: 'talent_reach.webp' }) },
  frost2: { tier: 1, base: 'frost', name: '寒霜流', color: '#3aa0c8', nodes: advNodes('frost', 1, ['寒霜之力', '冰肌', '急凍', '霜之助', '霜之悟', '霜極'], { max: 3, name: '冰甲', per: '防禦 +3', icon: 'talent_defense.webp' }) },
  bolt2: { tier: 1, base: 'bolt', name: '奔雷流', color: '#7a5fd0', nodes: advNodes('bolt', 1, ['奔雷之力', '電眼', '迅雷', '雷之助', '雷之悟', '雷極'], { max: 3, name: '過載', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  // ---- 三轉：賢者 ----
  fire3: { tier: 2, base: 'fire', name: '天火流', color: '#d9572b', nodes: advNodes('fire', 2, ['天火之力', '神炎', '瞬燃', '天火之助', '天火之悟', '天火之極'], { max: 3, name: '天火修練', per: '「天火」傷害 +10%', icon: 'icon_skyfire.webp' }, { max: 2, name: '魔力共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_magicheart.webp' }) },
  frost3: { tier: 2, base: 'frost', name: '天霜流', color: '#3aa0c8', nodes: advNodes('frost', 2, ['天霜之力', '天佑', '瞬凍', '天霜之助', '天霜之悟', '天霜之極'], { max: 3, name: '冰域修練', per: '「冰域」持續時間 +0.6 秒', icon: 'icon_frostfield.webp' }, { max: 1, name: '冰棺', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  bolt3: { tier: 2, base: 'bolt', name: '天雷流', color: '#7a5fd0', nodes: advNodes('bolt', 2, ['天雷之力', '神眼', '瞬雷', '天雷之助', '天雷之悟', '天雷之極'], { max: 3, name: '天雷修練', per: '「天雷」傷害 +10%', icon: 'icon_skybolt.webp' }, { max: 3, name: '雷心', per: '爆擊傷害 +8%', icon: 'icon_passive_magicheart.webp' }) },
});
Object.assign(ADV_BRANCHES, {
  // ---- 二轉：影刃 ----
  kill2: { tier: 1, base: 'kill', name: '絕命流', color: '#8a3fb0', nodes: advNodes('kill', 1, ['絕命之力', '銳目', '速襲', '殺之助', '殺之悟', '殺極'], { max: 3, name: '奪命', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  venom2: { tier: 1, base: 'venom', name: '蝕毒流', color: '#5aa832', nodes: advNodes('venom', 1, ['蝕毒之力', '濃毒', '疾刃', '毒之助', '毒之悟', '毒極'], { max: 3, name: '烈毒', per: '中毒的傷害 +5%', icon: 'icon_pblade.webp' }) },
  shade2: { tier: 1, base: 'shade', name: '幻身流', color: '#4a6fb5', nodes: advNodes('shade', 1, ['幻身之力', '輕靈', '疾影', '影之助', '影之悟', '影極'], { max: 3, name: '飄忽', per: '移動速度 +3%', icon: 'icon_sup_stride.webp' }) },
  // ---- 三轉：幽夜行者 ----
  kill3: { tier: 2, base: 'kill', name: '天殺流', color: '#8a3fb0', nodes: advNodes('kill', 2, ['天殺之力', '神眼', '瞬殺', '天殺之助', '天殺之悟', '天殺之極'], { max: 3, name: '影葬修練', per: '「影葬」傷害 +10%', icon: 'icon_shadowbury.webp' }, { max: 3, name: '殺心', per: '爆擊傷害 +8%', icon: 'icon_passive_shadowheart.webp' }) },
  venom3: { tier: 2, base: 'venom', name: '天毒流', color: '#5aa832', nodes: advNodes('venom', 2, ['天毒之力', '天威', '瞬毒', '天毒之助', '天毒之悟', '天毒之極'], { max: 3, name: '毒牙修練', per: '「毒牙亂舞」傷害 +10%', icon: 'icon_fangdance.webp' }, { max: 2, name: '影魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_shadowheart.webp' }) },
  shade3: { tier: 2, base: 'shade', name: '天影流', color: '#4a6fb5', nodes: advNodes('shade', 2, ['天影之力', '神速', '瞬影', '天影之助', '天影之悟', '天影之極'], { max: 3, name: '夜幕修練', per: '「夜幕」持續時間 +0.6 秒', icon: 'icon_nightveil.webp' }, { max: 1, name: '金蟬脫殼', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
});
Object.assign(ADV_BRANCHES, {
  // ---- 二轉：劍皇 ----
  rapid2: { tier: 1, base: 'rapid', name: '疾刃流', color: '#2fa088', nodes: advNodes('rapid', 1, ['疾刃之力', '迅身', '急斬', '刃之助', '刃之悟', '刃極'], { max: 3, name: '乘勢', per: '移動速度 +3%', icon: 'icon_sup_stride.webp' }) },
  iaido2: { tier: 1, base: 'iaido', name: '拔刀流', color: '#4a6fd0', nodes: advNodes('iaido', 1, ['拔刀之力', '銳眼', '速拔', '刀之助', '刀之悟', '刀極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  sworddance2: { tier: 1, base: 'sworddance', name: '繚亂流', color: '#c9a226', nodes: advNodes('sworddance', 1, ['繚亂之力', '厚劍', '亂舞', '舞之助', '舞之悟', '舞極'], { max: 3, name: '劍甲', per: '防禦 +3', icon: 'talent_defense.webp' }) },
  // ---- 三轉：無想刀客 ----
  rapid3: { tier: 2, base: 'rapid', name: '天刃流', color: '#2fa088', nodes: advNodes('rapid', 2, ['天刃之力', '神速', '瞬刃', '天刃之助', '天刃之悟', '天刃之極'], { max: 3, name: '千刃修練', per: '「千刃」傷害 +10%', icon: 'icon_bladesaint_t3a.webp' }, { max: 2, name: '刀魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_bladesaint.webp' }) },
  iaido3: { tier: 2, base: 'iaido', name: '天斬流', color: '#4a6fd0', nodes: advNodes('iaido', 2, ['天斬之力', '神眼', '瞬斬', '天斬之助', '天斬之悟', '天斬之極'], { max: 3, name: '斷空修練', per: '「斷空」傷害 +10%', icon: 'icon_bladesaint_t3b.webp' }, { max: 3, name: '無想', per: '爆擊傷害 +8%', icon: 'icon_passive_bladesaint.webp' }) },
  sworddance3: { tier: 2, base: 'sworddance', name: '天舞流', color: '#c9a226', nodes: advNodes('sworddance', 2, ['天舞之力', '天佑', '瞬舞', '天舞之助', '天舞之悟', '天舞之極'], { max: 3, name: '刃舞陣修練', per: '「刃舞陣」持續時間 +0.6 秒', icon: 'icon_bladesaint_t3c.webp' }, { max: 1, name: '不動心', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  // ---- 二轉：時空導師 ----
  stasis2: { tier: 1, base: 'stasis', name: '靜止流', color: '#5aa7d9', nodes: advNodes('stasis', 1, ['靜止之力', '時甲', '速停', '靜之助', '靜之悟', '靜極'], { max: 3, name: '凍時', per: '防禦 +3', icon: 'talent_defense.webp' }) },
  accel2: { tier: 1, base: 'accel', name: '光陰流', color: '#d9a62b', nodes: advNodes('accel', 1, ['光陰之力', '銳時', '急時', '光之助', '光之悟', '光極'], { max: 3, name: '過載', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  rift2: { tier: 1, base: 'rift', name: '虛空流', color: '#7a4fd0', nodes: advNodes('rift', 1, ['虛空之力', '深淵', '速裂', '虛之助', '虛之悟', '虛極'], { max: 3, name: '擴裂', per: '裂隙的爆發半徑 +5%', icon: 'talent_reach.webp' }) },
  // ---- 三轉：刻時者 ----
  stasis3: { tier: 2, base: 'stasis', name: '天止流', color: '#5aa7d9', nodes: advNodes('stasis', 2, ['天止之力', '天佑', '瞬止', '天止之助', '天止之悟', '天止之極'], { max: 3, name: '時之牢修練', per: '「時之牢」傷害 +10%', icon: 'icon_chrono_t3a.webp' }, { max: 1, name: '時光倒流', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  accel3: { tier: 2, base: 'accel', name: '天瞬流', color: '#d9a62b', nodes: advNodes('accel', 2, ['天瞬之力', '神眼', '瞬時', '天瞬之助', '天瞬之悟', '天瞬之極'], { max: 3, name: '洪流修練', per: '「時光洪流」傷害 +10%', icon: 'icon_chrono_t3b.webp' }, { max: 3, name: '時心通明', per: '爆擊傷害 +8%', icon: 'icon_passive_chrono.webp' }) },
  // ---- 二轉：毀滅者 ----
  blood2: { tier: 1, base: 'blood', name: '赤血流', color: '#c43a3a', nodes: advNodes('blood', 1, ['赤血之力', '血軀', '急怒', '血之助', '血之悟', '血極'], { max: 3, name: '血甲', per: '防禦 +3', icon: 'talent_defense.webp' }) },
  cyclone2: { tier: 1, base: 'cyclone', name: '狂嵐流', color: '#e08a2a', nodes: advNodes('cyclone', 1, ['狂嵐之力', '迅斧', '急旋', '嵐之助', '嵐之悟', '嵐極'], { max: 3, name: '乘勢', per: '移動速度 +3%', icon: 'icon_sup_stride.webp' }) },
  earth2: { tier: 1, base: 'earth', name: '碎岩流', color: '#a07a3a', nodes: advNodes('earth', 1, ['碎岩之力', '岩威', '速裂', '岩之助', '岩之悟', '岩極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  // ---- 三轉：裂天鬥士 ----
  blood3: { tier: 2, base: 'blood', name: '天怒流', color: '#c43a3a', nodes: advNodes('blood', 2, ['天怒之力', '天軀', '瞬怒', '天怒之助', '天怒之悟', '天怒之極'], { max: 3, name: '血祭修練', per: '「血祭」傷害 +10%', icon: 'icon_berserker_t3a.webp' }, { max: 2, name: '戰魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_berserker.webp' }) },
  cyclone3: { tier: 2, base: 'cyclone', name: '天旋流', color: '#e08a2a', nodes: advNodes('cyclone', 2, ['天旋之力', '神速', '瞬旋', '天旋之助', '天旋之悟', '天旋之極'], { max: 3, name: '擲斧修練', per: '「擲斧」傷害 +10%', icon: 'icon_berserker_t3b.webp' }, { max: 3, name: '狂戰之眼', per: '爆擊傷害 +8%', icon: 'icon_passive_berserker.webp' }) },
  earth3: { tier: 2, base: 'earth', name: '天裂流', color: '#a07a3a', nodes: advNodes('earth', 2, ['天裂之力', '天威', '瞬裂', '天裂之助', '天裂之悟', '天裂之極'], { max: 3, name: '戰意修練', per: '「戰意領域」持續時間 +0.6 秒', icon: 'icon_berserker_t3c.webp' }, { max: 1, name: '不倒', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  // ---- 二轉：巫妖 ----
  undead2: { tier: 1, base: 'undead', name: '冥軍流', color: '#6aa84a', nodes: advNodes('undead', 1, ['冥軍之力', '屍軀', '急召', '冥之助', '冥之悟', '冥極'], { max: 3, name: '屍甲', per: '防禦 +3', icon: 'talent_defense.webp' }) },
  bone2: { tier: 1, base: 'bone', name: '白骨流', color: '#b8ac8a', nodes: advNodes('bone', 1, ['白骨之力', '銳眼', '速矛', '骨之助', '骨之悟', '骨極'], { max: 3, name: '銳骨', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  plague2: { tier: 1, base: 'plague', name: '腐朽流', color: '#8a4fc0', nodes: advNodes('plague', 1, ['腐朽之力', '腐威', '速腐', '腐之助', '腐之悟', '腐極'], { max: 3, name: '擴散', per: '屍爆的半徑 +5%', icon: 'talent_reach.webp' }) },
  // ---- 三轉：冥府祭司 ----
  undead3: { tier: 2, base: 'undead', name: '天冥流', color: '#6aa84a', nodes: advNodes('undead', 2, ['天冥之力', '天佑', '瞬召', '天冥之助', '天冥之悟', '天冥之極'], { max: 3, name: '行軍修練', per: '「亡者行軍」傷害 +10%', icon: 'icon_necro_t3a.webp' }, { max: 1, name: '不死身', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  bone3: { tier: 2, base: 'bone', name: '天骸流', color: '#b8ac8a', nodes: advNodes('bone', 2, ['天骸之力', '神眼', '瞬矛', '天骸之助', '天骸之悟', '天骸之極'], { max: 3, name: '骨雨修練', per: '「骨之雨」傷害 +10%', icon: 'icon_necro_t3b.webp' }, { max: 3, name: '冥眼', per: '爆擊傷害 +8%', icon: 'icon_passive_necro.webp' }) },
  plague3: { tier: 2, base: 'plague', name: '天葬流', color: '#8a4fc0', nodes: advNodes('plague', 2, ['天葬之力', '天威', '瞬腐', '天葬之助', '天葬之悟', '天葬之極'], { max: 3, name: '死域修練', per: '「死域」持續時間 +0.6 秒', icon: 'icon_necro_t3c.webp' }, { max: 2, name: '冥魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_necro.webp' }) },
  // ---- 二轉：聖殿騎士 ----
  radiant2: { tier: 1, base: 'radiant', name: '輝盾流', color: '#e0b84a', nodes: advNodes('radiant', 1, ['輝盾之力', '聖軀', '急光', '輝之助', '輝之悟', '輝極'], { max: 3, name: '光盾', per: '護盾 +8', icon: 'talent_defense.webp' }) },
  verdict2: { tier: 1, base: 'verdict', name: '審判流', color: '#8ab4e0', nodes: advNodes('verdict', 1, ['審判之力', '判威', '急錘', '判之助', '判之悟', '判極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  sanct2: { tier: 1, base: 'sanct', name: '淨域流', color: '#b8d870', nodes: advNodes('sanct', 1, ['淨域之力', '淨眼', '急域', '域之助', '域之悟', '域極'], { max: 3, name: '擴域', per: '聖域的半徑 +5%', icon: 'talent_reach.webp' }) },
  // ---- 三轉：曙光聖衛 ----
  radiant3: { tier: 2, base: 'radiant', name: '天光流', color: '#e0b84a', nodes: advNodes('radiant', 2, ['天光之力', '天軀', '瞬光', '天光之助', '天光之悟', '天光之極'], { max: 3, name: '聖裁修練', per: '「聖裁」傷害 +10%', icon: 'icon_paladin_t3a.webp' }, { max: 1, name: '不屈', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  verdict3: { tier: 2, base: 'verdict', name: '天罰流', color: '#8ab4e0', nodes: advNodes('verdict', 2, ['天罰之力', '天威', '瞬錘', '天罰之助', '天罰之悟', '天罰之極'], { max: 3, name: '天罰修練', per: '「天罰之錘」傷害 +10%', icon: 'icon_paladin_t3b.webp' }, { max: 3, name: '聖眼', per: '爆擊傷害 +8%', icon: 'icon_passive_paladin.webp' }) },
  sanct3: { tier: 2, base: 'sanct', name: '天佑流', color: '#b8d870', nodes: advNodes('sanct', 2, ['天佑之力', '神眼', '瞬域', '天佑之助', '天佑之悟', '天佑之極'], { max: 3, name: '曙光修練', per: '「曙光庇護」持續時間 +0.6 秒', icon: 'icon_paladin_t3c.webp' }, { max: 2, name: '聖魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_paladin.webp' }) },
  // ---- 二轉：武道宗師 ----
  fist2: { tier: 1, base: 'fist', name: '迅拳流', color: '#e0503a', nodes: advNodes('fist', 1, ['迅拳之力', '迅身', '急拳', '迅之助', '迅之悟', '迅極'], { max: 3, name: '迅步', per: '移動速度 +3%', icon: 'icon_sup_stride.webp' }) },
  qi2: { tier: 1, base: 'qi', name: '真氣流', color: '#6ab4e8', nodes: advNodes('qi', 1, ['真氣之力', '氣眼', '急氣', '氣之助', '氣之悟', '氣極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  tremor2: { tier: 1, base: 'tremor', name: '剛體流', color: '#c09a4a', nodes: advNodes('tremor', 1, ['剛體之力', '剛軀', '急震', '剛之助', '剛之悟', '剛極'], { max: 3, name: '鐵骨', per: '防禦 +3', icon: 'talent_defense.webp' }) },
  // ---- 三轉：裂空拳聖 ----
  fist3: { tier: 2, base: 'fist', name: '天拳流', color: '#e0503a', nodes: advNodes('fist', 2, ['天拳之力', '神速', '瞬拳', '天拳之助', '天拳之悟', '天拳之極'], { max: 3, name: '流星修練', per: '「流星拳」傷害 +10%', icon: 'icon_monk_t3a.webp' }, { max: 2, name: '拳魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_monk.webp' }) },
  qi3: { tier: 2, base: 'qi', name: '天勁流', color: '#6ab4e8', nodes: advNodes('qi', 2, ['天勁之力', '神眼', '瞬氣', '天勁之助', '天勁之悟', '天勁之極'], { max: 3, name: '氣海修練', per: '「氣海」傷害 +10%', icon: 'icon_monk_t3b.webp' }, { max: 3, name: '氣眼', per: '爆擊傷害 +8%', icon: 'icon_passive_monk.webp' }) },
  tremor3: { tier: 2, base: 'tremor', name: '天剛流', color: '#c09a4a', nodes: advNodes('tremor', 2, ['天剛之力', '天軀', '瞬震', '天剛之助', '天剛之悟', '天剛之極'], { max: 3, name: '鬥氣修練', per: '「鬥氣圈」持續時間 +0.6 秒', icon: 'icon_monk_t3c.webp' }, { max: 1, name: '不壞身', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  // ---- 二轉：壁壘騎士 ----
  thorns2: { tier: 1, base: 'thorns', name: '鐵棘流', color: '#5a8a4a', nodes: advNodes('thorns', 1, ['鐵棘之力', '鐵軀', '急棘', '棘之助', '棘之悟', '棘極'], { max: 3, name: '厚甲', per: '防禦 +3', icon: 'talent_defense.webp' }) },
  seism2: { tier: 1, base: 'seism', name: '崩岳流', color: '#b08a5a', nodes: advNodes('seism', 1, ['崩岳之力', '岳眼', '急震', '岳之助', '岳之悟', '岳極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  lancer2: { tier: 1, base: 'lancer', name: '突騎流', color: '#6a90c0', nodes: advNodes('lancer', 1, ['突騎之力', '騎眼', '急蹄', '騎之助', '騎之悟', '騎極'], { max: 3, name: '迅步', per: '移動速度 +3%', icon: 'icon_sup_stride.webp' }) },
  // ---- 三轉：鐵城守將 ----
  thorns3: { tier: 2, base: 'thorns', name: '天棘流', color: '#5a8a4a', nodes: advNodes('thorns', 2, ['天棘之力', '天軀', '瞬棘', '天棘之助', '天棘之悟', '天棘之極'], { max: 3, name: '鋼棘修練', per: '「鋼棘陣」傷害 +10%', icon: 'icon_knight_t3a.webp' }, { max: 1, name: '不落', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  seism3: { tier: 2, base: 'seism', name: '天震流', color: '#b08a5a', nodes: advNodes('seism', 2, ['天震之力', '神眼', '瞬震', '天震之助', '天震之悟', '天震之極'], { max: 3, name: '隕鎚修練', per: '「隕鎚」傷害 +10%', icon: 'icon_knight_t3b.webp' }, { max: 3, name: '震眼', per: '爆擊傷害 +8%', icon: 'icon_passive_knight.webp' }) },
  lancer3: { tier: 2, base: 'lancer', name: '天馳流', color: '#6a90c0', nodes: advNodes('lancer', 2, ['天馳之力', '神速', '瞬蹄', '天馳之助', '天馳之悟', '天馳之極'], { max: 3, name: '鐵壁陣修練', per: '「鐵壁陣」持續時間 +0.6 秒', icon: 'icon_knight_t3c.webp' }, { max: 2, name: '槍魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_knight.webp' }) },
  // ---- 二轉：災厄術士 ----
  hex2: { tier: 1, base: 'hex', name: '疫病流', color: '#9a5ad0', nodes: advNodes('hex', 1, ['疫病之力', '疫眼', '急疫', '疫之助', '疫之悟', '疫極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  wraith2: { tier: 1, base: 'wraith', name: '冤魂流', color: '#6ac8d0', nodes: advNodes('wraith', 1, ['冤魂之力', '魂眼', '急魂', '魂之助', '魂之悟', '魂極'], { max: 3, name: '迅詠', per: '吟唱速度 +2%', icon: 'talent_attack_speed.webp' }) },
  bog2: { tier: 1, base: 'bog', name: '腐土流', color: '#4a7a3a', nodes: advNodes('bog', 1, ['腐土之力', '腐軀', '急沼', '土之助', '土之悟', '土極'], { max: 3, name: '擴沼', per: '毒沼的半徑 +5%', icon: 'talent_reach.webp' }) },
  // ---- 三轉：萬咒巫祝 ----
  hex3: { tier: 2, base: 'hex', name: '天疫流', color: '#9a5ad0', nodes: advNodes('hex', 2, ['天疫之力', '神眼', '瞬疫', '天疫之助', '天疫之悟', '天疫之極'], { max: 3, name: '萬咒修練', per: '「萬咒」傷害 +10%', icon: 'icon_warlock_t3a.webp' }, { max: 2, name: '咒魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_warlock.webp' }) },
  wraith3: { tier: 2, base: 'wraith', name: '天怨流', color: '#6ac8d0', nodes: advNodes('wraith', 2, ['天怨之力', '怨眼', '瞬魂', '天怨之助', '天怨之悟', '天怨之極'], { max: 3, name: '鬼門修練', per: '「鬼門」傷害 +10%', icon: 'icon_warlock_t3b.webp' }, { max: 3, name: '咒眼', per: '爆擊傷害 +8%', icon: 'icon_passive_warlock.webp' }) },
  bog3: { tier: 2, base: 'bog', name: '天穢流', color: '#4a7a3a', nodes: advNodes('bog', 2, ['天穢之力', '天軀', '瞬沼', '天穢之助', '天穢之悟', '天穢之極'], { max: 3, name: '咒域修練', per: '「咒域」持續時間 +0.6 秒', icon: 'icon_warlock_t3c.webp' }, { max: 1, name: '不朽', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  // ---- 二轉：怪盜 ----
  hook2: { tier: 1, base: 'hook', name: '飛鉤流', color: '#b04a8a', nodes: advNodes('hook', 1, ['飛鉤之力', '鉤眼', '急鉤', '鉤之助', '鉤之悟', '鉤極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  trap2: { tier: 1, base: 'trap', name: '詭計流', color: '#8a6a4a', nodes: advNodes('trap', 1, ['詭計之力', '詭心', '急阱', '計之助', '計之悟', '計極'], { max: 3, name: '滑溜', per: '迴避率 +1%', icon: 'talent_speed.webp' }) },
  loot2: { tier: 1, base: 'loot', name: '豪賭流', color: '#d8a820', nodes: advNodes('loot', 1, ['豪賭之力', '賭軀', '急財', '賭之助', '賭之悟', '賭極'], { max: 3, name: '貪財', per: '掉落率 +3%', icon: 'talent_affinity.webp' }) },
  // ---- 三轉：千面大盜 ----
  hook3: { tier: 2, base: 'hook', name: '天鉤流', color: '#b04a8a', nodes: advNodes('hook', 2, ['天鉤之力', '神眼', '瞬鉤', '天鉤之助', '天鉤之悟', '天鉤之極'], { max: 3, name: '旋鉤修練', per: '「旋鉤亂舞」傷害 +10%', icon: 'icon_thief_t3a.webp' }, { max: 3, name: '盜眼', per: '爆擊傷害 +8%', icon: 'icon_passive_thief.webp' }) },
  trap3: { tier: 2, base: 'trap', name: '天機流', color: '#8a6a4a', nodes: advNodes('trap', 2, ['天機之力', '天心', '瞬阱', '天機之助', '天機之悟', '天機之極'], { max: 3, name: '爆破修練', per: '「爆破陷阱」傷害 +10%', icon: 'icon_thief_t3b.webp' }, { max: 2, name: '盜魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_thief.webp' }) },
  loot3: { tier: 2, base: 'loot', name: '天財流', color: '#d8a820', nodes: advNodes('loot', 2, ['天財之力', '天軀', '瞬財', '天財之助', '天財之悟', '天財之極'], { max: 3, name: '障眼煙修練', per: '「障眼煙」持續時間 +0.6 秒', icon: 'icon_thief_t3c.webp' }, { max: 1, name: '脫身', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  // ---- 二轉：機械大師 ----
  turret2: { tier: 1, base: 'turret', name: '要塞流', color: '#c89a40', nodes: advNodes('turret', 1, ['要塞之力', '塞眼', '急塔', '塞之助', '塞之悟', '塞極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  bomb2: { tier: 1, base: 'bomb', name: '爆破流', color: '#e0602a', nodes: advNodes('bomb', 1, ['爆破之力', '爆眼', '急爆', '爆之助', '爆之悟', '爆極'], { max: 3, name: '迅詠', per: '吟唱速度 +2%', icon: 'talent_attack_speed.webp' }) },
  wing2: { tier: 1, base: 'wing', name: '僚機流', color: '#4aa8e0', nodes: advNodes('wing', 1, ['僚機之力', '機軀', '急翼', '翼之助', '翼之悟', '翼極'], { max: 3, name: '迅步', per: '移動速度 +3%', icon: 'icon_sup_stride.webp' }) },
  // ---- 三轉：精工總技師 ----
  turret3: { tier: 2, base: 'turret', name: '天砲流', color: '#c89a40', nodes: advNodes('turret', 2, ['天砲之力', '神眼', '瞬塔', '天砲之助', '天砲之悟', '天砲之極'], { max: 3, name: '軌道砲修練', per: '「軌道砲」傷害 +10%', icon: 'icon_engineer_t3a.webp' }, { max: 2, name: '機魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_engineer.webp' }) },
  bomb3: { tier: 2, base: 'bomb', name: '天爆流', color: '#e0602a', nodes: advNodes('bomb', 2, ['天爆之力', '炸眼', '瞬爆', '天爆之助', '天爆之悟', '天爆之極'], { max: 3, name: '轟炸修練', per: '「地毯轟炸」傷害 +10%', icon: 'icon_engineer_t3b.webp' }, { max: 3, name: '機眼', per: '爆擊傷害 +8%', icon: 'icon_passive_engineer.webp' }) },
  wing3: { tier: 2, base: 'wing', name: '天翼流', color: '#4aa8e0', nodes: advNodes('wing', 2, ['天翼之力', '天軀', '瞬翼', '天翼之助', '天翼之悟', '天翼之極'], { max: 3, name: '力場修練', per: '「力場發生器」持續時間 +0.6 秒', icon: 'icon_engineer_t3c.webp' }, { max: 1, name: '緊急修復', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  // ---- 二轉：魔劍領主 ----
  mblade2: { tier: 1, base: 'mblade', name: '雙刃流', color: '#b06ae0', nodes: advNodes('mblade', 1, ['雙刃之力', '刃心', '急刃', '刃之助', '刃之悟', '刃極'], { max: 3, name: '看破', per: '爆擊傷害 +6%', icon: 'talent_crit_damage.webp' }) },
  enchant2: { tier: 1, base: 'enchant', name: '元素流', color: '#e07a3a', nodes: advNodes('enchant', 1, ['元素之力', '元素之眼', '急斬', '元素之助', '元素之悟', '元素之極'], { max: 3, name: '迅詠', per: '攻擊速度與吟唱速度 +2%', icon: 'talent_attack_speed.webp' }) },
  gsword2: { tier: 1, base: 'gsword', name: '劍墓流', color: '#6a8ad8', nodes: advNodes('gsword', 1, ['劍墓之力', '墓軀', '急湧', '墓之助', '墓之悟', '墓極'], { max: 3, name: '迅步', per: '移動速度 +3%', icon: 'icon_sup_stride.webp' }) },
  // ---- 三轉：雙極劍魔 ----
  mblade3: { tier: 2, base: 'mblade', name: '天魔流', color: '#b06ae0', nodes: advNodes('mblade', 2, ['天魔之力', '天心', '瞬刃', '天魔之助', '天魔之悟', '天魔之極'], { max: 3, name: '極光修練', per: '「極光斬」傷害 +10%', icon: 'icon_spellblade_t3a.webp' }, { max: 3, name: '魔眼', per: '爆擊傷害 +8%', icon: 'icon_passive_spellblade.webp' }) },
  enchant3: { tier: 2, base: 'enchant', name: '天元流', color: '#e07a3a', nodes: advNodes('enchant', 2, ['天元之力', '神眼', '瞬斬', '天元之助', '天元之悟', '天元之極'], { max: 3, name: '風暴修練', per: '「元素風暴」傷害 +10%', icon: 'icon_spellblade_t3b.webp' }, { max: 2, name: '魔魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_spellblade.webp' }) },
  gsword3: { tier: 2, base: 'gsword', name: '天塚流', color: '#6a8ad8', nodes: advNodes('gsword', 2, ['天塚之力', '天軀', '瞬湧', '天塚之助', '天塚之悟', '天塚之極'], { max: 3, name: '結界修練', per: '「魔劍結界」持續時間 +0.6 秒', icon: 'icon_spellblade_t3c.webp' }, { max: 1, name: '不滅魔紋', per: '每一局一次：受到致命傷時不會倒下，回復 40% 生命並無敵 2 秒', icon: 'talent_max_hp.webp' }) },
  rift3: { tier: 2, base: 'rift', name: '天淵流', color: '#7a4fd0', nodes: advNodes('rift', 2, ['天淵之力', '天威', '瞬裂', '天淵之助', '天淵之悟', '天淵之極'], { max: 3, name: '時緩修練', per: '「時緩領域」持續時間 +0.6 秒', icon: 'icon_chrono_t3c.webp' }, { max: 2, name: '時魂共鳴', per: '每持有一張主動技能卡，所有傷害 +1.5%', icon: 'icon_passive_chrono.webp' }) },
});
const TIER_JOB = ['劍士', '劍豪', '破軍劍客'];
function advSpent(b) { let n = 0; const t = SAVE.talents[b] || {}; for (const k in t) n += t[k]; return n; }
function advSpentAll() { let n = 0; for (const b in ADV_BRANCHES) n += advSpent(b); return n; }
function advBlock(b, node) {
  const br = ADV_BRANCHES[b], lv = (SAVE.talents[b] || {})[node.key] || 0;
  if (jobTier() < br.tier) return `${br.tier === 1 ? '二' : '三'}轉為${clsDef().tiers[br.tier]}之後才能點`;
  if (lv >= node.max) return '已經點滿';
  if (tierLeft(br.tier) <= 0) return `${'一二三'[br.tier]}轉的天賦點用完了（${tierRange(br.tier)}）`;
  if (advSpent(b) < node.row * 5) return `要先在${br.name}投入 ${node.row * 5} 點`;
  return '';
}
// 二轉的三個條件，各回傳 { text, ok }。
function job2Checks() {
  const score = gearBonus().score;
  return [
    { text: `職業等級達到 ${clsDef().job2.needJobLv}（目前 ${SAVE.jobLv}）`, ok: SAVE.jobLv >= clsDef().job2.needJobLv },
    { text: '通關第 1 關「背脊草原」', ok: SAVE.cleared },
    { text: `裝備分數達到 ${clsDef().job2.needScore}（目前 ${score}）`, ok: score >= clsDef().job2.needScore },
  ];
}

// 永久強化（GDD §7.2）：6 項，各 5 級。
// 永久強化（2026-12-03 改版）：每項 10 階，每敲一次固定 500 金幣。+1～+3 必定成功，之後成功率逐階下降；
// 敲 +8、+9、+10 失敗會退 1 階，其他階失敗只是白花金幣。舊制是 5 階、價格 50/100/200/400/800、必定成功。
const PERM_MAX = 10, PERM_COST = 500, PERM_DROP_FROM = 7;   // 目前等級 >= 7（也就是要敲 +8 以上）失敗會退階
const PERM_RATE = [1, 1, 1, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2];   // 敲到 +1 … +10 的成功率
const PERM_PER = { attack: 0.03, hp: 0.04, speed: 0.015, pickup: 0.08, fortune: 0.08 };   // 每階給多少；+10 是 30%、40%、15%、80%、80%
const PERM_REROLL = [0, 1, 2, 3, 3, 4, 4, 5, 5, 6, 7];   // 重抽：各階的每局重抽次數
const permPct = (id, l) => Math.round(PERM_PER[id] * l * 1000) / 10;
const PERM = {
  attack: { name: '攻擊', per: '所有傷害 +3%', total: l => `所有傷害 +${permPct('attack', l)}%` },
  hp: { name: '生命', per: '最大生命 +4%', total: l => `最大生命 +${permPct('hp', l)}%` },
  speed: { name: '移速', per: '移動速度 +1.5%', total: l => `移動速度 +${permPct('speed', l)}%` },
  pickup: { name: '拾取', per: '拾取範圍 +8%', total: l => `拾取範圍 +${permPct('pickup', l)}%` },
  fortune: { name: '財運', per: '金幣獲得 +8%', total: l => `金幣獲得 +${permPct('fortune', l)}%` },
  reroll: { name: '重抽', per: '每局升級可重抽次數增加', total: l => `每局可重抽 ${PERM_REROLL[l]} 次` },
};
const PERM_PRICE = Array(PERM_MAX).fill(PERM_COST);
// 舊存檔（5 階制）換算成新的階數：換完的效果不會比原本少。
const PERM_OLD = { attack: 0.04, hp: 0.05, speed: 0.02, pickup: 0.10, fortune: 0.10 };
function permFromOld(p) {
  const o = {};
  for (const id in PERM) {
    const l = Math.max(0, Math.min(5, p[id] || 0));
    o[id] = id === 'reroll' ? PERM_REROLL.findIndex(v => v >= l) : Math.min(PERM_MAX, Math.ceil(PERM_OLD[id] * l / PERM_PER[id] - 1e-9));
  }
  return o;
}
// 敲一次。回傳 'ok'、'fail'（沒升）、'drop'（退 1 階），或不能敲的原因。
function permTry(id) {
  const lv = SAVE.perm[id];
  if (lv >= PERM_MAX) return '已經滿階';
  if (SAVE.gold < PERM_COST) return '金幣不夠';
  SAVE.gold -= PERM_COST;
  if (Math.random() < PERM_RATE[lv]) { SAVE.perm[id]++; return 'ok'; }
  if (lv >= PERM_DROP_FROM) { SAVE.perm[id]--; return 'drop'; }
  return 'fail';
}

// 劍士的三個天賦分支。每個分支有四個技能節點（主攻熟練、輔助、強化、奧義，決定局內抽得到哪些卡），
// 其餘九個是這個分支專屬的特色節點：nodes 的索引對應 TALENT_NODES 的位置，內容各分支都不一樣。
// 每個節點：name 名稱、per 每級效果的說明、slot 是圖示還沒畫好時暫用的舊圖。
const BRANCHES = {
  // 旋風流：風與旋轉，越動越強。
  whirl: { name: '旋風流', main: 'whirl', support: 'cry', enhance: 'whirlM', ult: 'hurricane', nodes: {
    specA: { name: '順風', per: '移動中攻擊速度 +3%', slot: 'talent_attack_speed.webp' },
    specB: { name: '風壓', per: '被迴旋斬打中的敵人緩速 10%，持續 1.5 秒', slot: 'talent_max_hp.webp' },
    expand: { name: '離心力', per: '迴旋斬對站在外圈（半徑外側四成）的敵人傷害 +12%', slot: 'talent_reach.webp' },
    affinity: { name: '乘風', per: '每擊殺 15 隻敵人，獲得 3 秒移動速度 +10%', slot: 'talent_affinity.webp' },
    specA2: { name: '連環旋', per: '迴旋斬有 8% 機率立刻再放一次（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '疾旋', per: '迴旋斬每打中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手風', per: '第 1 級：進地圖時直接持有迴旋斬。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '風暴之心', per: '每持有一張旋風流的卡，旋風流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '殘風', per: '迴旋斬結束後原地留下風場 2 秒，每 0.5 秒造成迴旋斬 15% 的傷害', slot: 'talent_max_hp.webp' },
    aid: { name: '風之眷顧', per: '輔助技「戰吼」「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '風之修練', per: '被動卡「疾步」「迅捷」「擴張」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  // 劍氣流：精準與距離，站穩了打得更痛。
  wave: { name: '劍氣流', main: 'wave', support: 'charge', enhance: 'waveM', ult: 'cross', nodes: {
    specA: { name: '鷹眼', per: '對距離 200 以上的敵人，所有傷害 +3%', slot: 'talent_crit_rate.webp' },
    specB: { name: '弱點洞悉', per: '爆擊會讓目標易傷 3 秒，受到的所有傷害 +5%', slot: 'talent_crit_damage.webp' },
    expand: { name: '劍壓', per: '劍氣的寬度 +15%', slot: 'talent_reach.webp' },
    affinity: { name: '凝神', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '追獵', per: '劍氣斬擊殺敵人時，12% 機率立刻冷卻完畢', slot: 'talent_crit_rate.webp' },
    haste: { name: '連發', per: '每第 4 發劍氣斬多射 1 道', slot: 'talent_speed.webp' },
    headstart: { name: '先手', per: '對滿血的敵人，所有傷害 +15%', slot: 'talent_head_start.webp' },
    bmastery: { name: '一點突破', per: '劍氣斬對精英怪、小頭目與首領的傷害 +6%', slot: 'talent_mastery.webp' },
    specB2: { name: '殘光', per: '劍氣斬爆擊時在命中處炸開光痕，對半徑 70 內的敵人造成這一擊 20% 的傷害', slot: 'talent_crit_damage.webp' },
    aid: { name: '凝氣', per: '輔助技「蓄力」「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '劍心', per: '被動卡「鋒銳」「劍術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_crit_rate.webp' },
  } },
  // 鐵壁流：把防禦變成攻擊。
  wall: { name: '鐵壁流', main: 'bash', support: 'wall', enhance: 'counter', ult: 'will', nodes: {
    specA: { name: '鐵衛', per: '護盾上限 +5，而且護盾開始回復前的等待時間縮短 0.4 秒', slot: 'talent_shield.webp' },
    specB: { name: '不動如山', per: '站著不動滿 1 秒後防禦 +6，一移動就消失', slot: 'talent_defense.webp' },
    expand: { name: '震盪', per: '被重擊（盾擊）打中的敵人定身 0.3 秒', slot: 'talent_reach.webp' },
    affinity: { name: '護盾充能', per: '每撿到一顆經驗寶石，回復 0.5 點護盾', slot: 'talent_affinity.webp' },
    specA2: { name: '反刺', per: '身上有護盾時，碰到你的敵人每次受到 4 傷害', slot: 'talent_shield.webp' },
    haste: { name: '乘勝', per: '重擊（盾擊）有擊殺敵人時，這次的冷卻縮短 15%', slot: 'talent_speed.webp' },
    headstart: { name: '開場護盾', per: '進地圖時獲得 25 點額外護盾（打完就沒有，不會回復）', slot: 'talent_head_start.webp' },
    bmastery: { name: '厚積', per: '重擊（盾擊）的傷害額外加上護盾上限的 6%', slot: 'talent_mastery.webp' },
    specB2: { name: '破盾無敵', per: '護盾被打破的瞬間，多獲得 0.4 秒無敵', slot: 'talent_defense.webp' },
    aid: { name: '守勢', per: '輔助技「劍氣護體」「調息」的冷卻 −8%', slot: 'talent_shield.webp' },
    psv: { name: '鐵骨', per: '被動卡「堅韌」「鋼鐵體魄」「血刃」的效果 +10%', slot: 'talent_defense.webp' },
  } },
};
// ---------- 遊俠的三個天賦分支（2026-11-30） ----------
Object.assign(BRANCHES, {
  // 連射流：快、多、一直動。
  volley: { cls: 'ranger', name: '連射流', main: 'volley', support: 'multi', enhance: 'volleyM', ult: 'barrage', nodes: {
    specA: { name: '快手', per: '攻擊速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '銳矢', per: '爆擊率 +1%', slot: 'talent_crit_rate.webp' },
    expand: { name: '長羽', per: '連射的箭多飛 10% 的距離', slot: 'talent_reach.webp' },
    affinity: { name: '遊走', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '連珠', per: '連射有 8% 機率立刻再射一次（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '順手', per: '連射的箭每命中一個敵人，連射的冷卻縮短 2%（每次射擊最多算 5 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手箭', per: '第 1 級：進地圖時直接持有連射。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '連射之心', per: '每持有一張連射流的卡，連射流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '彈射', per: '連射的箭命中後有 10% 機率彈向附近另一個敵人，造成 50% 傷害', slot: 'talent_crit_rate.webp' },
    aid: { name: '風之眷顧', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '獵人步法', per: '被動卡「疾步」「迅捷」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  // 狙擊流：遠、準、一箭一個。
  snipe: { cls: 'ranger', name: '狙擊流', main: 'snipe', support: 'eagle', enhance: 'snipeM', ult: 'heartshot', nodes: {
    specA: { name: '致命', per: '爆擊傷害 +6%', slot: 'talent_crit_damage.webp' },
    specB: { name: '蓄勢', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '遠射', per: '貫穿箭的射程 +10%', slot: 'talent_reach.webp' },
    affinity: { name: '屏息', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '獵殺', per: '貫穿箭擊殺敵人時，12% 機率立刻冷卻完畢', slot: 'talent_crit_rate.webp' },
    haste: { name: '連狙', per: '每第 4 發貫穿箭多射 1 支', slot: 'talent_speed.webp' },
    headstart: { name: '先手', per: '對滿血的敵人，所有傷害 +15%', slot: 'talent_head_start.webp' },
    bmastery: { name: '獵王', per: '貫穿箭對精英怪、小頭目與首領的傷害 +6%', slot: 'talent_mastery.webp' },
    specB2: { name: '碎甲', per: '貫穿箭爆擊會讓目標易傷 3 秒，受到的所有傷害 +4%', slot: 'talent_crit_damage.webp' },
    aid: { name: '凝神', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '弓心', per: '被動卡「鋒銳」「弓術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_crit_rate.webp' },
  } },
  // 箭雨流：大範圍，把一整片地蓋住。
  rain: { cls: 'ranger', name: '箭雨流', main: 'rain', support: 'ember', enhance: 'rainM', ult: 'storm', nodes: {
    specA: { name: '重矢', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '速射', per: '攻擊速度 +2%', slot: 'talent_attack_speed.webp' },
    expand: { name: '散布', per: '箭雨的半徑 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '補給', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '追加', per: '箭雨有 8% 機率立刻在同一個地方再下一次', slot: 'talent_attack_speed.webp' },
    haste: { name: '密集', per: '箭雨每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '開場火力', per: '進地圖後的前 30 秒，所有傷害 +10%', slot: 'talent_head_start.webp' },
    bmastery: { name: '箭雨之心', per: '每持有一張箭雨流的卡，箭雨流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '釘地', per: '被箭雨打中的敵人緩速 10%，持續 1.5 秒', slot: 'talent_max_hp.webp' },
    aid: { name: '野外求生', per: '輔助技「風障」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '獵人體魄', per: '被動卡「擴張」「堅韌」「血刃」「鋼鐵體魄」的效果 +10%', slot: 'talent_defense.webp' },
  } },
});
// ---------- 法師的三個天賦分支（2026-12-01） ----------
Object.assign(BRANCHES, {
  // 火焰流：爆炸與燃燒，範圍傷害。
  fire: { cls: 'mage', name: '火焰流', main: 'fireball', support: 'burn', enhance: 'fireM', ult: 'meteor', nodes: {
    specA: { name: '熾焰', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '快詠', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    expand: { name: '爆風', per: '火球的爆炸半徑 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '餘溫', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '連珠火', per: '火球有 8% 機率立刻再放一顆（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '餘燼', per: '火球每炸到一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手火', per: '第 1 級：進地圖時直接持有火球。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '火焰之心', per: '每持有一張火焰流的卡，火焰流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '灼傷', per: '被火球炸到的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '火之眷顧', per: '輔助技「魔力護盾」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '火之修練', per: '被動卡「鋒銳」「擴張」「汲魔」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  // 冰霜流：緩速與定身，貼身也不怕。
  frost: { cls: 'mage', name: '冰霜流', main: 'aura', support: 'freeze', enhance: 'frostM', ult: 'blizzard', nodes: {
    specA: { name: '冰膚', per: '魔法防禦 +2', slot: 'talent_defense.webp' },
    specB: { name: '寒意', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '擴散', per: '冰霜光環的半徑 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '凝冰', per: '站著不動滿 1 秒後防禦 +6，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '凍傷', per: '冰霜光環每次造成傷害，有 2% 機率讓那個敵人定身 0.5 秒', slot: 'talent_attack_speed.webp' },
    haste: { name: '急凍', per: '冰霜光環造成傷害的間隔縮短 5%', slot: 'talent_speed.webp' },
    headstart: { name: '開場冰甲', per: '進地圖時獲得 25 點額外護盾（打完就沒有，不會回復）', slot: 'talent_head_start.webp' },
    bmastery: { name: '冰霜之心', per: '每持有一張冰霜流的卡，冰霜流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '寒氣', per: '在冰霜光環裡的敵人，受到的所有傷害 +2%', slot: 'talent_crit_damage.webp' },
    aid: { name: '霜之眷顧', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '霜之修練', per: '被動卡「堅韌」「鋼鐵體魄」「見切」「疾步」的效果 +10%', slot: 'talent_defense.webp' },
  } },
  // 雷電流：彈跳與易傷，快又準。
  bolt: { cls: 'mage', name: '雷電流', main: 'chain', support: 'shock', enhance: 'boltM', ult: 'thunderstorm', nodes: {
    specA: { name: '電流', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '銳電', per: '爆擊率 +1%', slot: 'talent_crit_rate.webp' },
    expand: { name: '導電', per: '連鎖閃電的彈跳距離 +10%', slot: 'talent_reach.webp' },
    affinity: { name: '電光步', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '獵雷', per: '連鎖閃電擊殺敵人時，12% 機率立刻冷卻完畢', slot: 'talent_crit_rate.webp' },
    haste: { name: '連閃', per: '每第 4 次連鎖閃電多彈跳 2 次', slot: 'talent_speed.webp' },
    headstart: { name: '先手', per: '對滿血的敵人，所有傷害 +15%', slot: 'talent_head_start.webp' },
    bmastery: { name: '破雷', per: '連鎖閃電對精英怪、小頭目與首領的傷害 +6%', slot: 'talent_mastery.webp' },
    specB2: { name: '殘響', per: '連鎖閃電爆擊時在目標處炸開，對半徑 70 內的敵人造成這一擊 20% 的傷害', slot: 'talent_crit_damage.webp' },
    aid: { name: '雷之眷顧', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '雷之修練', per: '被動卡「迅捷」「魔導修練」「破甲」「磁石」的效果 +10%', slot: 'talent_crit_rate.webp' },
  } },
});
// ---------- 刺客的三個天賦分支（2026-12-01） ----------
Object.assign(BRANCHES, {
  // 暗殺流：一刀一個，全靠爆擊。
  kill: { cls: 'assassin', name: '暗殺流', main: 'ambush', support: 'weak', enhance: 'killM', ult: 'lethal', nodes: {
    specA: { name: '剜心', per: '爆擊傷害 +6%', slot: 'talent_crit_damage.webp' },
    specB: { name: '銳刃', per: '爆擊率 +1%', slot: 'talent_crit_rate.webp' },
    expand: { name: '潛行', per: '影襲的出手距離 +10%', slot: 'talent_reach.webp' },
    affinity: { name: '伏擊', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '獵首', per: '影襲擊殺敵人時，12% 機率立刻冷卻完畢', slot: 'talent_crit_rate.webp' },
    haste: { name: '追擊', per: '每第 4 次影襲多斬 1 個目標', slot: 'talent_speed.webp' },
    headstart: { name: '先機', per: '對滿血的敵人，所有傷害 +15%', slot: 'talent_head_start.webp' },
    bmastery: { name: '斬將', per: '影襲對精英怪、小頭目與首領的傷害 +6%', slot: 'talent_mastery.webp' },
    specB2: { name: '裂傷', per: '影襲爆擊會讓目標易傷 3 秒，受到的所有傷害 +4%', slot: 'talent_crit_damage.webp' },
    aid: { name: '殺氣', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '刺客之道', per: '被動卡「鋒銳」「暗殺修練」「破甲」「磁石」的效果 +10%', slot: 'talent_crit_rate.webp' },
  } },
  // 毒刃流：讓敵人中毒，慢慢磨死一整群。
  venom: { cls: 'assassin', name: '毒刃流', main: 'pblade', support: 'miasma', enhance: 'venomM', ult: 'toxic', nodes: {
    specA: { name: '快刃', per: '攻擊速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '淬毒', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '寬刃', per: '毒刃的範圍 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '以戰養戰', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '連刺', per: '毒刃有 8% 機率立刻再出手一次（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '順刃', per: '毒刃每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手毒', per: '第 1 級：進地圖時直接持有毒刃。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '毒刃之心', per: '每持有一張毒刃流的卡，毒刃流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '麻痺毒', per: '中毒的敵人緩速 5%', slot: 'talent_max_hp.webp' },
    aid: { name: '藏身', per: '輔助技「影幕」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '毒師體魄', per: '被動卡「擴張」「堅韌」「血刃」「鋼鐵體魄」的效果 +10%', slot: 'talent_defense.webp' },
  } },
  // 殘影流：一直跑，殘影替你出手。
  shade: { cls: 'assassin', name: '殘影流', main: 'shade', support: 'dashstep', enhance: 'shadeM', ult: 'clone', nodes: {
    specA: { name: '閃身', per: '迴避率 +1%', slot: 'talent_affinity.webp' },
    specB: { name: '輕足', per: '移動速度 +1.5%', slot: 'talent_speed.webp' },
    expand: { name: '長影', per: '殘影的突刺距離 +10%', slot: 'talent_reach.webp' },
    affinity: { name: '穿梭', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '影遁', per: '殘影突刺擊殺敵人時，12% 機率在原地再留一個殘影', slot: 'talent_crit_rate.webp' },
    haste: { name: '分影', per: '每留下第 4 個殘影，同時在旁邊多留 1 個', slot: 'talent_speed.webp' },
    headstart: { name: '開場突襲', per: '進地圖後的前 30 秒，所有傷害 +10%', slot: 'talent_head_start.webp' },
    bmastery: { name: '殘影之心', per: '每持有一張殘影流的卡，殘影流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '影蝕', per: '被殘影刺中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '風之步', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '影之修練', per: '被動卡「疾步」「迅捷」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
});
// ---------- 劍聖的三個天賦分支（2026-12-02） ----------
Object.assign(BRANCHES, {
  rapid: { cls: 'bladesaint', name: '連斬流', main: 'flurry', support: 'stepin', enhance: 'flurryM', ult: 'afterimage', nodes: {
    specA: { name: '快刀', per: '攻擊速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '銳鋒', per: '爆擊率 +1%', slot: 'talent_crit_rate.webp' },
    expand: { name: '長刃', per: '「疾風連斬」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '伏刃', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '連刀', per: '疾風連斬有 8% 機率立刻再斬一次（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '順刀', per: '疾風連斬每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手斬', per: '第 1 級：進地圖時直接持有疾風連斬。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '連斬之心', per: '每持有一張連斬流的卡，連斬流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '裂風', per: '被疾風連斬打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '疾風之助', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '刀客步法', per: '被動卡「疾步」「迅捷」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  iaido: { cls: 'bladesaint', name: '居合流', main: 'iai', support: 'calm', enhance: 'iaiM', ult: 'issen', nodes: {
    specA: { name: '斷念', per: '爆擊傷害 +6%', slot: 'talent_crit_damage.webp' },
    specB: { name: '沉刀', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '遠斬', per: '「居合」的範圍或距離 +10%', slot: 'talent_reach.webp' },
    affinity: { name: '養氣', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '再閃', per: '居合有 8% 機率很快就能再出刀', slot: 'talent_attack_speed.webp' },
    haste: { name: '速收', per: '居合每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手居合', per: '第 1 級：進地圖時直接持有居合。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '居合之心', per: '每持有一張居合流的卡，居合流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '刀痕', per: '被居合打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '殺氣', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '刀心', per: '被動卡「鋒銳」「刀術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  sworddance: { cls: 'bladesaint', name: '劍舞流', main: 'flysword', support: 'swordarray', enhance: 'danceM', ult: 'swordrain', nodes: {
    specA: { name: '劍意', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '輕身', per: '移動速度 +1.5%', slot: 'talent_speed.webp' },
    expand: { name: '廣環', per: '「飛劍」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '遊身', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '雙擊', per: '飛劍命中時有 8% 機率多打一次', slot: 'talent_attack_speed.webp' },
    haste: { name: '迴旋', per: '飛劍的轉速 +4%', slot: 'talent_speed.webp' },
    headstart: { name: '起手劍', per: '第 1 級：進地圖時直接持有飛劍。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '劍舞之心', per: '每持有一張劍舞流的卡，劍舞流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '刻痕', per: '被飛劍打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '護身', per: '輔助技「刀氣護身」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '劍客體魄', per: '被動卡「擴張」「堅韌」「血刃」「鋼鐵體魄」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
});
// ---------- 時空法師的三個天賦分支（2026-12-02） ----------
Object.assign(BRANCHES, {
  stasis: { cls: 'chrono', name: '停滯流', main: 'stopfield', support: 'stillness', enhance: 'stasisM', ult: 'freezeT', nodes: {
    specA: { name: '時膚', per: '魔法防禦 +2', slot: 'talent_defense.webp' },
    specB: { name: '凝時', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '擴域', per: '「時停場」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '靜觀', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '雙場', per: '時停場有 8% 機率同時在另一群敵人那裡多放一個', slot: 'talent_attack_speed.webp' },
    haste: { name: '滯流', per: '時停場裡每有一個敵人，每 0.5 秒時停場的冷卻縮短 0.01 秒（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手時停', per: '第 1 級：進地圖時直接持有時停場。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '停滯之心', per: '每持有一張停滯流的卡，停滯流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '時傷', per: '被時停場打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '時之眷顧', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '時之修練', per: '被動卡「堅韌」「鋼鐵體魄」「見切」「疾步」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  accel: { cls: 'chrono', name: '加速流', main: 'timebolt', support: 'quicken', enhance: 'accelM', ult: 'timerush', nodes: {
    specA: { name: '快詠', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '輕步', per: '移動速度 +1.5%', slot: 'talent_speed.webp' },
    expand: { name: '遠射', per: '「時光彈」的射程 +10%', slot: 'talent_reach.webp' },
    affinity: { name: '汲時', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '連發', per: '時光彈有 8% 機率多射一發', slot: 'talent_attack_speed.webp' },
    haste: { name: '急流', per: '時光彈每命中一個敵人，時光彈的冷卻縮短 0.02 秒', slot: 'talent_speed.webp' },
    headstart: { name: '起手時光', per: '第 1 級：進地圖時直接持有時光彈。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '加速之心', per: '每持有一張加速流的卡，加速流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '時蝕', per: '被時光彈打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '光陰之助', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '光陰修練', per: '被動卡「迅捷」「時術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  rift: { cls: 'chrono', name: '裂隙流', main: 'riftgate', support: 'gravity', enhance: 'riftM', ult: 'blackhole', nodes: {
    specA: { name: '虛空', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '速詠', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    expand: { name: '擴裂', per: '「時空裂隙」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '遊時', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '雙裂', per: '時空裂隙有 8% 機率同時多開一道', slot: 'talent_attack_speed.webp' },
    haste: { name: '崩解', per: '裂隙每炸到一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手裂隙', per: '第 1 級：進地圖時直接持有時空裂隙。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '裂隙之心', per: '每持有一張裂隙流的卡，裂隙流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '撕裂', per: '被時空裂隙打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '虛空之助', per: '輔助技「時之障壁」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '虛空修練', per: '被動卡「鋒銳」「擴張」「汲時」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
});
// ---------- 魔劍士的天賦分支（2026-12-02） ----------
Object.assign(BRANCHES, {
  mblade: { cls: 'spellblade', name: '魔刃流', main: 'sbwave', support: 'resonance', enhance: 'sbwaveM', ult: 'twinblade', nodes: {
    specA: { name: '利刃', per: '爆擊率 +1%', slot: 'talent_crit_rate.webp' },
    specB: { name: '劍勁', per: '物理傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '遠波', per: '「魔刃波」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '沉穩', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '連波', per: '魔刃波有 8% 機率立刻再出手一次（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '順波', per: '魔刃波每命中一個敵人，這次的冷卻縮短 1%', slot: 'talent_speed.webp' },
    headstart: { name: '起手魔刃', per: '第 1 級：進地圖時直接持有魔刃波。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '魔刃之心', per: '每持有一張魔刃流的卡，魔刃流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '刃痕', per: '被魔刃波打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '震懾', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '劍理', per: '被動卡「鋒銳」「魔劍修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  enchant: { cls: 'spellblade', name: '附魔流', main: 'enchslash', support: 'infuse', enhance: 'enchM', ult: 'chainburst', nodes: {
    specA: { name: '魔力', per: '魔法傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '快劍', per: '攻擊速度與吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    expand: { name: '廣斬', per: '「附魔斬」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '戰意', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '餘爆', per: '附魔斬有 8% 機率在旁邊多引發一次元素爆發', slot: 'talent_attack_speed.webp' },
    haste: { name: '引燃', per: '元素爆發每炸到一個敵人，附魔斬的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手附魔', per: '第 1 級：進地圖時直接持有附魔斬。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '附魔之心', per: '每持有一張附魔流的卡，附魔流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '灼痕', per: '被元素爆發炸到的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '護體之助', per: '輔助技「魔紋護體」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '護身', per: '被動卡「堅韌」「鋼鐵體魄」「擴張」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  gsword: { cls: 'spellblade', name: '地劍流', main: 'risesword', support: 'scar', enhance: 'riseM', ult: 'swordtomb', nodes: {
    specA: { name: '迅詠', per: '攻擊速度與吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '魔紋', per: '魔法傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '廣劍', per: '「地劍」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '遊身', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '雙湧', per: '地劍有 8% 機率多刺出一把', slot: 'talent_attack_speed.webp' },
    haste: { name: '地脈', per: '地劍每刺中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手地劍', per: '第 1 級：進地圖時直接持有地劍。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '地劍之心', per: '每持有一張地劍流的卡，地劍流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '劍傷', per: '被地劍刺中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '疾行', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '身法', per: '被動卡「疾步」「迅捷」「血刃」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
});
// ---------- 盜賊、機械師的天賦分支（2026-12-02） ----------
Object.assign(BRANCHES, {
  hook: { cls: 'thief', name: '鉤刃流', main: 'hooksweep', support: 'backhook', enhance: 'hookM', ult: 'chainhook', nodes: {
    specA: { name: '利鉤', per: '爆擊率 +1%', slot: 'talent_crit_rate.webp' },
    specB: { name: '快手', per: '攻擊速度 +2%', slot: 'talent_attack_speed.webp' },
    expand: { name: '長鍊', per: '「鉤刃掃」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '沉穩', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '連掃', per: '鉤刃掃有 8% 機率立刻再出手一次（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '順鉤', per: '鉤刃掃每命中一個敵人，這次的冷卻縮短 1%', slot: 'talent_speed.webp' },
    headstart: { name: '起手鉤刃', per: '第 1 級：進地圖時直接持有鉤刃掃。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '鉤刃之心', per: '每持有一張鉤刃流的卡，鉤刃流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '鉤痕', per: '被鉤刃掃打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '唬人', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '鉤理', per: '被動卡「鋒銳」「鉤術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  trap: { cls: 'thief', name: '陷阱流', main: 'beartrap', support: 'bait', enhance: 'trapM', ult: 'chaintrap', nodes: {
    specA: { name: '暗勁', per: '物理傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '靈巧', per: '迴避率 +1%', slot: 'talent_speed.webp' },
    expand: { name: '寬夾', per: '「捕獸夾」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '戰意', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '雙夾', per: '放捕獸夾時有 8% 機率在旁邊多放一個', slot: 'talent_attack_speed.webp' },
    haste: { name: '收網', per: '陷阱每打到一個敵人，捕獸夾的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手陷阱', per: '第 1 級：進地圖時直接持有捕獸夾。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '陷阱之心', per: '每持有一張陷阱流的卡，陷阱流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '夾痕', per: '被陷阱打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '障眼之助', per: '輔助技「障眼法」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '保命功夫', per: '被動卡「堅韌」「鋼鐵體魄」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  loot: { cls: 'thief', name: '財寶流', main: 'coinshot', support: 'plunder', enhance: 'coinM', ult: 'goldrain', nodes: {
    specA: { name: '好運', per: '掉落率 +3%', slot: 'talent_affinity.webp' },
    specB: { name: '飛毛腿', per: '移動速度 +1.5%', slot: 'talent_speed.webp' },
    expand: { name: '遠擲', per: '「金幣彈」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '遊身', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '雙擲', per: '金幣彈有 8% 機率多丟一枚', slot: 'talent_attack_speed.webp' },
    haste: { name: '回本', per: '金幣彈每命中一個敵人，冷卻縮短 1%', slot: 'talent_speed.webp' },
    headstart: { name: '起手金幣', per: '第 1 級：進地圖時直接持有金幣彈。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '財寶之心', per: '每持有一張財寶流的卡，財寶流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '幣痕', per: '被金幣彈打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '腳底抹油', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '身法', per: '被動卡「疾步」「迅捷」「擴張」「血刃」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  turret: { cls: 'engineer', name: '砲塔流', main: 'mgturret', support: 'ammo', enhance: 'turretM', ult: 'heavygun', nodes: {
    specA: { name: '火力', per: '魔法傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '快速組裝', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    expand: { name: '長管', per: '「機槍塔」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '沉穩', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '雙塔', per: '架機槍塔時有 8% 機率在旁邊多架一座', slot: 'talent_attack_speed.webp' },
    haste: { name: '供彈', per: '機槍塔的子彈每命中一次，機槍塔的冷卻縮短 0.02 秒', slot: 'talent_speed.webp' },
    headstart: { name: '起手砲塔', per: '第 1 級：進地圖時直接持有機槍塔。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '砲塔之心', per: '每持有一張砲塔流的卡，砲塔流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '彈痕', per: '被機槍塔打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '警報器', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '槍理', per: '被動卡「鋒銳」「槍械修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  bomb: { cls: 'engineer', name: '炸彈流', main: 'grenade', support: 'mine', enhance: 'bombM', ult: 'cluster', nodes: {
    specA: { name: '快手裝填', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '火藥', per: '魔法傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '廣爆', per: '「榴彈」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '戰意', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '雙彈', per: '榴彈有 8% 機率多丟一顆', slot: 'talent_attack_speed.webp' },
    haste: { name: '連爆', per: '榴彈每炸到一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手榴彈', per: '第 1 級：進地圖時直接持有榴彈。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '炸彈之心', per: '每持有一張炸彈流的卡，炸彈流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '爆痕', per: '被榴彈炸到的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '護盾之助', per: '輔助技「能量護盾」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '防爆裝', per: '被動卡「堅韌」「鋼鐵體魄」「擴張」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  wing: { cls: 'engineer', name: '無人機流', main: 'drone', support: 'formation', enhance: 'droneM', ult: 'hive', nodes: {
    specA: { name: '輕裝', per: '移動速度 +1.5%', slot: 'talent_speed.webp' },
    specB: { name: '校準', per: '魔法傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '遠程瞄準', per: '「浮游砲」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '遊身', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '連發', per: '浮游砲每次射擊有 8% 機率多射一發', slot: 'talent_attack_speed.webp' },
    haste: { name: '導熱', per: '浮游砲每命中一次，所有浮游砲的冷卻縮短一點', slot: 'talent_speed.webp' },
    headstart: { name: '起手浮游砲', per: '第 1 級：進地圖時直接持有浮游砲。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '無人機之心', per: '每持有一張無人機流的卡，無人機流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '灼痕', per: '被浮游砲打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '推進器', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '機動訓練', per: '被動卡「疾步」「迅捷」「血刃」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
});
// ---------- 重騎士、咒術師的天賦分支（2026-12-02） ----------
Object.assign(BRANCHES, {
  thorns: { cls: 'knight', name: '荊棘流', main: 'thornmail', support: 'taunt', enhance: 'thornM', ult: 'spite', nodes: {
    specA: { name: '壯甲', per: '最大生命 +15', slot: 'talent_max_hp.webp' },
    specB: { name: '鐵皮', per: '防禦 +2', slot: 'talent_defense.webp' },
    expand: { name: '長棘', per: '「荊棘甲」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '沉穩', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '連刺', per: '荊棘甲每次傷害有 8% 機率立刻再刺一次', slot: 'talent_attack_speed.webp' },
    haste: { name: '順棘', per: '荊棘甲每打到一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手荊棘', per: '第 1 級：進地圖時直接持有荊棘甲。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '荊棘之心', per: '每持有一張荊棘流的卡，荊棘流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '棘痕', per: '被荊棘甲打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '護壁之助', per: '輔助技「鋼鐵護壁」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '重甲修練', per: '被動卡「堅韌」「鋼鐵體魄」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  seism: { cls: 'knight', name: '震地流', main: 'earthquake', support: 'heavystep', enhance: 'seismM', ult: 'aftershock', nodes: {
    specA: { name: '磐石', per: '防禦 +2', slot: 'talent_defense.webp' },
    specB: { name: '崩力', per: '物理傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '廣震', per: '「大地震擊」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '戰意', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '再震', per: '大地震擊有 8% 機率很快再震一次', slot: 'talent_attack_speed.webp' },
    haste: { name: '崩勁', per: '大地震擊每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手震擊', per: '第 1 級：進地圖時直接持有大地震擊。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '震地之心', per: '每持有一張震地流的卡，震地流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '震痕', per: '被大地震擊打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '喝陣', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '槍理', per: '被動卡「鋒銳」「槍術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  lancer: { cls: 'knight', name: '衝鋒流', main: 'ironhoof', support: 'gallop', enhance: 'chargeM', ult: 'trample', nodes: {
    specA: { name: '疾騎', per: '移動速度 +1.5%', slot: 'talent_speed.webp' },
    specB: { name: '壯騎', per: '最大生命 +10', slot: 'talent_max_hp.webp' },
    expand: { name: '寬蹄', per: '「鐵蹄」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '奔馳', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '重蹄', per: '鐵蹄每次撞擊有 8% 機率造成 2 倍傷害', slot: 'talent_attack_speed.webp' },
    haste: { name: '連蹄', per: '鐵蹄撞同一個敵人的間隔縮短 4%', slot: 'talent_speed.webp' },
    headstart: { name: '起手鐵蹄', per: '第 1 級：進地圖時直接持有鐵蹄。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '衝鋒之心', per: '每持有一張衝鋒流的卡，衝鋒流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '蹄痕', per: '被鐵蹄撞到的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '騎之助', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '騎術', per: '被動卡「疾步」「迅捷」「擴張」「血刃」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  hex: { cls: 'warlock', name: '瘟疫流', main: 'curse', support: 'contagion', enhance: 'hexM', ult: 'doom', nodes: {
    specA: { name: '咒力', per: '魔法傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '急咒', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    expand: { name: '遠咒', per: '「詛咒」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '沉穩', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '連咒', per: '詛咒有 8% 機率立刻再施放一次（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '順咒', per: '詛咒每選中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手詛咒', per: '第 1 級：進地圖時直接持有詛咒。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '瘟疫之心', per: '每持有一張瘟疫流的卡，瘟疫流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '咒痕', per: '被詛咒選中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '喝咒', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '咒理', per: '被動卡「鋒銳」「咒術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  wraith: { cls: 'warlock', name: '怨靈流', main: 'wraithbolt', support: 'grudge', enhance: 'wraithM', ult: 'hundredghost', nodes: {
    specA: { name: '疾詠', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '怨力', per: '魔法傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '廣怨', per: '「怨靈彈」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '食怨', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '雙魂', per: '怨靈彈有 8% 機率多放一發', slot: 'talent_attack_speed.webp' },
    haste: { name: '回怨', per: '怨靈彈每命中一個敵人，冷卻縮短 1%', slot: 'talent_speed.webp' },
    headstart: { name: '起手怨靈', per: '第 1 級：進地圖時直接持有怨靈彈。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '怨靈之心', per: '每持有一張怨靈流的卡，怨靈流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '怨痕', per: '被怨靈彈打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '魂步之助', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '身法', per: '被動卡「迅捷」「疾步」「血刃」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  bog: { cls: 'warlock', name: '毒沼流', main: 'mire', support: 'fester', enhance: 'mireM', ult: 'rotmire', nodes: {
    specA: { name: '咒袍', per: '魔法防禦 +2', slot: 'talent_defense.webp' },
    specB: { name: '穢體', per: '最大生命 +10', slot: 'talent_max_hp.webp' },
    expand: { name: '廣沼', per: '「毒沼」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '遊身', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '雙沼', per: '放毒沼時有 8% 機率在旁邊多放一個', slot: 'talent_attack_speed.webp' },
    haste: { name: '蝕土', per: '毒沼每次傷害時，每打到一個敵人，毒沼的冷卻縮短 0.02 秒（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手毒沼', per: '第 1 級：進地圖時直接持有毒沼。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '毒沼之心', per: '每持有一張毒沼流的卡，毒沼流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '沼痕', per: '被毒沼傷害的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '結界之助', per: '輔助技「咒縛結界」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '穢體修練', per: '被動卡「堅韌」「鋼鐵體魄」「擴張」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
});
// ---------- 聖騎士、武鬥家的天賦分支（2026-12-02） ----------
Object.assign(BRANCHES, {
  radiant: { cls: 'paladin', name: '聖盾流', main: 'holyshock', support: 'prayer', enhance: 'shieldM', ult: 'holynova', nodes: {
    specA: { name: '厚盾', per: '護盾 +6', slot: 'talent_defense.webp' },
    specB: { name: '聖甲', per: '防禦 +2', slot: 'talent_defense.webp' },
    expand: { name: '光環', per: '「聖光衝擊」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '沉穩', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '連光', per: '聖光衝擊有 8% 機率立刻再放一次（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '順光', per: '聖光衝擊每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手聖光', per: '第 1 級：進地圖時直接持有聖光衝擊。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '聖盾之心', per: '每持有一張聖盾流的卡，聖盾流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '光痕', per: '被聖光衝擊打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '聖光之助', per: '輔助技「聖光護體」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '護衛體魄', per: '被動卡「堅韌」「鋼鐵體魄」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  verdict: { cls: 'paladin', name: '聖錘流', main: 'judgehammer', support: 'twinhammer', enhance: 'hammerM', ult: 'spinhammer', nodes: {
    specA: { name: '重錘', per: '物理傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '判眼', per: '爆擊率 +1%', slot: 'talent_crit_rate.webp' },
    expand: { name: '遠投', per: '「審判之錘」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '鬥志', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '連投', per: '審判之錘有 8% 機率立刻再投一把', slot: 'talent_attack_speed.webp' },
    haste: { name: '迴錘', per: '審判之錘每命中一個敵人，冷卻縮短 1%', slot: 'talent_speed.webp' },
    headstart: { name: '起手聖錘', per: '第 1 級：進地圖時直接持有審判之錘。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '聖錘之心', per: '每持有一張聖錘流的卡，聖錘流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '錘痕', per: '被審判之錘打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '威光', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '錘術', per: '被動卡「鋒銳」「錘術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  sanct: { cls: 'paladin', name: '聖域流', main: 'sanctum', support: 'refuge', enhance: 'sanctM', ult: 'holyland', nodes: {
    specA: { name: '聖息', per: '每秒生命回復 +0.15', slot: 'talent_max_hp.webp' },
    specB: { name: '聖袍', per: '魔法防禦 +2', slot: 'talent_defense.webp' },
    expand: { name: '廣域', per: '「聖域」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '巡禮', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '雙域', per: '放聖域時有 8% 機率在旁邊多放一個', slot: 'talent_attack_speed.webp' },
    haste: { name: '淨化', per: '聖域每次傷害時，每打到一個敵人，聖域的冷卻縮短 0.02 秒（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手聖域', per: '第 1 級：進地圖時直接持有聖域。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '聖域之心', per: '每持有一張聖域流的卡，聖域流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '域痕', per: '被聖域傷害的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '步之助', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '巡禮修練', per: '被動卡「疾步」「迅捷」「擴張」「血刃」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  fist: { cls: 'monk', name: '連拳流', main: 'combo', support: 'inch', enhance: 'comboM', ult: 'hundred', nodes: {
    specA: { name: '快拳', per: '攻擊速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '飲勁', per: '吸血 +0.3%', slot: 'talent_mastery.webp' },
    expand: { name: '長拳', per: '「連環拳」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '沉穩', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '追拳', per: '連環拳有 8% 機率立刻再打一拳', slot: 'talent_attack_speed.webp' },
    haste: { name: '順勁', per: '連環拳每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手連拳', per: '第 1 級：進地圖時直接持有連環拳。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '連拳之心', per: '每持有一張連拳流的卡，連拳流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '拳痕', per: '被連環拳打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '步法之助', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '身法', per: '被動卡「迅捷」「疾步」「血刃」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  qi: { cls: 'monk', name: '氣功流', main: 'qiball', support: 'gather', enhance: 'qiM', ult: 'qicannon', nodes: {
    specA: { name: '明眼', per: '爆擊率 +1%', slot: 'talent_crit_rate.webp' },
    specB: { name: '勁力', per: '物理傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '遠勁', per: '「氣功彈」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '養氣', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '連掌', per: '氣功彈有 8% 機率很快再發一發', slot: 'talent_attack_speed.webp' },
    haste: { name: '回氣', per: '氣功彈每命中一個敵人，冷卻縮短 1%', slot: 'talent_speed.webp' },
    headstart: { name: '起手氣功', per: '第 1 級：進地圖時直接持有氣功彈。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '氣功之心', per: '每持有一張氣功流的卡，氣功流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '氣痕', per: '被氣功彈打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '喝氣', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '拳理', per: '被動卡「鋒銳」「拳術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  tremor: { cls: 'monk', name: '震腳流', main: 'stomp', support: 'vajra', enhance: 'stompM', ult: 'rumble', nodes: {
    specA: { name: '鐵布', per: '防禦 +2', slot: 'talent_defense.webp' },
    specB: { name: '壯體', per: '最大生命 +10', slot: 'talent_max_hp.webp' },
    expand: { name: '廣震', per: '「震腳」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '遊身', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '再震', per: '震腳有 8% 機率很快再震一次', slot: 'talent_attack_speed.webp' },
    haste: { name: '崩勁', per: '震腳每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手震腳', per: '第 1 級：進地圖時直接持有震腳。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '震腳之心', per: '每持有一張震腳流的卡，震腳流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '震痕', per: '被震腳打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '護體之助', per: '輔助技「金鐘罩」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '硬功', per: '被動卡「堅韌」「鋼鐵體魄」「擴張」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
});
// ---------- 狂戰士、死靈法師的天賦分支（2026-12-02） ----------
Object.assign(BRANCHES, {
  blood: { cls: 'berserker', name: '血怒流', main: 'rageslash', support: 'bloodlust', enhance: 'laststand', ult: 'bloodbath', nodes: {
    specA: { name: '血氣', per: '最大生命 +3%', slot: 'talent_max_hp.webp' },
    specB: { name: '狂血', per: '吸血 +0.5%', slot: 'talent_mastery.webp' },
    expand: { name: '巨刃', per: '「血怒斬」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '鬥志', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '連劈', per: '血怒斬有 8% 機率立刻再揮一次（不會連續觸發）', slot: 'talent_attack_speed.webp' },
    haste: { name: '順勢', per: '血怒斬每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手血怒', per: '第 1 級：進地圖時直接持有血怒斬。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '血怒之心', per: '每持有一張血怒流的卡，血怒流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '血痕', per: '被血怒斬打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '鬥氣之助', per: '輔助技「鬥氣護體」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '戰士體魄', per: '被動卡「堅韌」「鋼鐵體魄」「血刃」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  cyclone: { cls: 'berserker', name: '旋斧流', main: 'axespin', support: 'rush', enhance: 'spinM', ult: 'endless', nodes: {
    specA: { name: '狂旋', per: '攻擊速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '輕步', per: '移動速度 +1.5%', slot: 'talent_speed.webp' },
    expand: { name: '大旋', per: '「旋風斧」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '遊戰', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '連旋', per: '旋風斧的每一下有 8% 機率多打一次', slot: 'talent_attack_speed.webp' },
    haste: { name: '急旋', per: '旋風斧的冷卻 −4%', slot: 'talent_speed.webp' },
    headstart: { name: '起手旋斧', per: '第 1 級：進地圖時直接持有旋風斧。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '旋斧之心', per: '每持有一張旋斧流的卡，旋斧流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '風痕', per: '被旋風斧打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '疾風之助', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '狂嵐步法', per: '被動卡「疾步」「迅捷」「擴張」「見切」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  earth: { cls: 'berserker', name: '裂地流', main: 'quakeslash', support: 'daze', enhance: 'quakeM', ult: 'cleft', nodes: {
    specA: { name: '碎岩', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '戰眼', per: '爆擊率 +1%', slot: 'talent_crit_rate.webp' },
    expand: { name: '長裂', per: '「裂地斬」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '沉穩', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '再裂', per: '裂地斬有 8% 機率很快就能再劈', slot: 'talent_attack_speed.webp' },
    haste: { name: '崩岩', per: '裂地斬每命中一個敵人，這次的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手裂地', per: '第 1 級：進地圖時直接持有裂地斬。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '裂地之心', per: '每持有一張裂地流的卡，裂地流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '震痕', per: '被裂地斬打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '殺氣', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '斧術', per: '被動卡「鋒銳」「斧術修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  undead: { cls: 'necro', name: '亡靈流', main: 'raise', support: 'legion', enhance: 'undeadM', ult: 'giant', nodes: {
    specA: { name: '骨膚', per: '魔法防禦 +2', slot: 'talent_defense.webp' },
    specB: { name: '冥力', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    expand: { name: '廣召', per: '亡靈僕從的攻擊距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '靜候', per: '站著不動滿 1 秒後爆擊率 +8%，一移動就消失', slot: 'talent_affinity.webp' },
    specA2: { name: '多召', per: '喚靈有 8% 機率多召喚一隻', slot: 'talent_attack_speed.webp' },
    haste: { name: '急召', per: '喚靈的冷卻 −4%', slot: 'talent_speed.webp' },
    headstart: { name: '起手喚靈', per: '第 1 級：進地圖時直接持有喚靈。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '亡靈之心', per: '每持有一張亡靈流的卡，亡靈流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '屍痕', per: '被僕從打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '冥護', per: '輔助技「骨甲」「調息」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '亡靈修練', per: '被動卡「堅韌」「鋼鐵體魄」「見切」「疾步」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  bone: { cls: 'necro', name: '骨矛流', main: 'bonespear', support: 'bonespur', enhance: 'boneM', ult: 'boneprison', nodes: {
    specA: { name: '快詠', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    specB: { name: '輕步', per: '移動速度 +1.5%', slot: 'talent_speed.webp' },
    expand: { name: '長矛', per: '「骨矛」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '噬魂', per: '每擊殺 20 隻敵人，回復 2% 最大生命', slot: 'talent_affinity.webp' },
    specA2: { name: '連矛', per: '骨矛有 8% 機率多射一支', slot: 'talent_attack_speed.webp' },
    haste: { name: '急矛', per: '骨矛每命中一個敵人，骨矛的冷卻縮短 1%', slot: 'talent_speed.webp' },
    headstart: { name: '起手骨矛', per: '第 1 級：進地圖時直接持有骨矛。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '骨矛之心', per: '每持有一張骨矛流的卡，骨矛流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '骨痕', per: '被骨矛打中的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '骨之助', per: '輔助技「疾步」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '白骨修練', per: '被動卡「迅捷」「死靈修練」「破甲」「磁石」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
  plague: { cls: 'necro', name: '屍爆流', main: 'corpse', support: 'chainblast', enhance: 'corpseM', ult: 'pestburst', nodes: {
    specA: { name: '腐力', per: '所有傷害 +2%', slot: 'talent_mastery.webp' },
    specB: { name: '速詠', per: '吟唱速度 +2%', slot: 'talent_attack_speed.webp' },
    expand: { name: '擴爆', per: '「屍爆」的範圍或距離 +6%', slot: 'talent_reach.webp' },
    affinity: { name: '遊魂', per: '移動中移動速度 +3%', slot: 'talent_affinity.webp' },
    specA2: { name: '殉爆', per: '屍爆有 8% 機率在同一個位置再爆一次', slot: 'talent_attack_speed.webp' },
    haste: { name: '連鎖', per: '屍爆每炸到一個敵人，屍爆的冷卻縮短 1%（最多算 10 個）', slot: 'talent_speed.webp' },
    headstart: { name: '起手屍爆', per: '第 1 級：進地圖時直接持有屍爆。第 2 級：而且是 Lv 2', slot: 'talent_head_start.webp' },
    bmastery: { name: '屍爆之心', per: '每持有一張屍爆流的卡，屍爆流的傷害 +1.5%（最多算 4 張）', slot: 'talent_mastery.webp' },
    specB2: { name: '腐痕', per: '被屍爆炸到的敵人易傷 3 秒，受到的所有傷害 +3%', slot: 'talent_crit_damage.webp' },
    aid: { name: '腐之助', per: '輔助技「威嚇」的冷卻 −8%', slot: 'talent_speed.webp' },
    psv: { name: '腐朽修練', per: '被動卡「鋒銳」「擴張」「汲魂」的效果 +10%', slot: 'talent_affinity.webp' },
  } },
});
// 各流派的「輔助」「被動」節點（2026-11-29 新增）強化哪些輔助技、哪些被動卡。每張只歸一個流派，不會重複加成。
const TAL_AID = { whirl: ['cry', 'stride'], wave: ['charge', 'daunt'], wall: ['aegis', 'breath'] };
const TAL_PSV = { whirl: ['swift', 'haste', 'expand', 'evade'], wave: ['sharpen', 'edge', 'rend', 'magnet'], wall: ['tough', 'iron', 'thirst'] };
Object.assign(TAL_AID, { volley: ['stride'], snipe: ['daunt'], rain: ['aegis', 'breath'] });
Object.assign(TAL_PSV, { volley: ['swift', 'haste', 'evade'], snipe: ['sharpen', 'edge', 'rend', 'magnet'], rain: ['expand', 'tough', 'thirst', 'iron'] });
Object.assign(TAL_AID, { fire: ['aegis', 'breath'], frost: ['daunt'], bolt: ['stride'] });
Object.assign(TAL_PSV, { fire: ['sharpen', 'expand', 'thirst'], frost: ['tough', 'iron', 'evade', 'swift'], bolt: ['haste', 'edge', 'rend', 'magnet'] });
Object.assign(TAL_AID, { kill: ['daunt'], venom: ['aegis', 'breath'], shade: ['stride'] });
Object.assign(TAL_PSV, { kill: ['sharpen', 'edge', 'rend', 'magnet'], venom: ['expand', 'tough', 'thirst', 'iron'], shade: ['swift', 'haste', 'evade'] });
Object.assign(TAL_AID, { rapid: ['stride'], iaido: ['daunt'], sworddance: ['aegis', 'breath'], stasis: ['daunt'], accel: ['stride'], rift: ['aegis', 'breath'] });
Object.assign(TAL_PSV, { rapid: ['swift', 'haste', 'evade'], iaido: ['sharpen', 'edge', 'rend', 'magnet'], sworddance: ['expand', 'tough', 'thirst', 'iron'], stasis: ['tough', 'iron', 'evade', 'swift'], accel: ['haste', 'edge', 'rend', 'magnet'], rift: ['sharpen', 'expand', 'thirst'] });
Object.assign(TAL_AID, { blood: ['aegis', 'breath'], cyclone: ['stride'], earth: ['daunt'], undead: ['aegis', 'breath'], bone: ['stride'], plague: ['daunt'] });
Object.assign(TAL_PSV, { blood: ['tough', 'iron', 'thirst'], cyclone: ['swift', 'haste', 'expand', 'evade'], earth: ['sharpen', 'edge', 'rend', 'magnet'], undead: ['tough', 'iron', 'evade', 'swift'], bone: ['haste', 'edge', 'rend', 'magnet'], plague: ['sharpen', 'expand', 'thirst'] });
Object.assign(TAL_AID, { radiant: ['aegis', 'breath'], verdict: ['daunt'], sanct: ['stride'], fist: ['stride'], qi: ['daunt'], tremor: ['aegis', 'breath'] });
Object.assign(TAL_PSV, { radiant: ['tough', 'iron', 'evade'], verdict: ['sharpen', 'edge', 'rend', 'magnet'], sanct: ['swift', 'haste', 'expand', 'thirst'], fist: ['haste', 'swift', 'thirst', 'evade'], qi: ['sharpen', 'edge', 'rend', 'magnet'], tremor: ['tough', 'iron', 'expand'] });
Object.assign(TAL_AID, { thorns: ['aegis', 'breath'], seism: ['daunt'], lancer: ['stride'], hex: ['daunt'], wraith: ['stride'], bog: ['aegis', 'breath'] });
Object.assign(TAL_PSV, { thorns: ['tough', 'iron', 'evade'], seism: ['sharpen', 'edge', 'rend', 'magnet'], lancer: ['swift', 'haste', 'expand', 'thirst'], hex: ['sharpen', 'edge', 'rend', 'magnet'], wraith: ['haste', 'swift', 'thirst', 'evade'], bog: ['tough', 'iron', 'expand'] });
Object.assign(TAL_AID, { hook: ['daunt'], trap: ['aegis', 'breath'], loot: ['stride'], turret: ['daunt'], bomb: ['aegis', 'breath'], wing: ['stride'] });
Object.assign(TAL_PSV, { hook: ['sharpen', 'edge', 'rend', 'magnet'], trap: ['tough', 'iron', 'evade'], loot: ['swift', 'haste', 'expand', 'thirst'], turret: ['sharpen', 'edge', 'rend', 'magnet'], bomb: ['tough', 'iron', 'expand'], wing: ['swift', 'haste', 'thirst', 'evade'] });
Object.assign(TAL_AID, { mblade: ['daunt'], enchant: ['aegis', 'breath'], gsword: ['stride'] });
Object.assign(TAL_PSV, { mblade: ['sharpen', 'edge', 'rend', 'magnet'], enchant: ['tough', 'iron', 'expand'], gsword: ['swift', 'haste', 'thirst', 'evade'] });
const TAL_AID_CD = 0.08, TAL_PSV_UP = 0.10;   // 每級：冷卻縮短、效果提高
const SKILL_BRANCH = { whirl: 'whirl', cry: 'whirl', whirlM: 'whirl', wave: 'wave', charge: 'wave', waveM: 'wave', bash: 'wall', wall: 'wall', counter: 'wall', hurricane: 'whirl', cross: 'wave', will: 'wall' };
Object.assign(SKILL_BRANCH, { volley: 'volley', multi: 'volley', volleyM: 'volley', barrage: 'volley', snipe: 'snipe', eagle: 'snipe', snipeM: 'snipe', heartshot: 'snipe', rain: 'rain', ember: 'rain', rainM: 'rain', storm: 'rain' });
Object.assign(SKILL_BRANCH, { fireball: 'fire', burn: 'fire', fireM: 'fire', meteor: 'fire', aura: 'frost', freeze: 'frost', frostM: 'frost', blizzard: 'frost', chain: 'bolt', shock: 'bolt', boltM: 'bolt', thunderstorm: 'bolt' });
Object.assign(SKILL_BRANCH, { ambush: 'kill', weak: 'kill', killM: 'kill', lethal: 'kill', pblade: 'venom', miasma: 'venom', venomM: 'venom', toxic: 'venom', shade: 'shade', dashstep: 'shade', shadeM: 'shade', clone: 'shade' });
Object.assign(SKILL_BRANCH, { flurry: 'rapid', stepin: 'rapid', flurryM: 'rapid', afterimage: 'rapid', iai: 'iaido', calm: 'iaido', iaiM: 'iaido', issen: 'iaido', flysword: 'sworddance', swordarray: 'sworddance', danceM: 'sworddance', swordrain: 'sworddance' });
Object.assign(SKILL_BRANCH, { rageslash: 'blood', bloodlust: 'blood', laststand: 'blood', bloodbath: 'blood', axespin: 'cyclone', rush: 'cyclone', spinM: 'cyclone', endless: 'cyclone', quakeslash: 'earth', daze: 'earth', quakeM: 'earth', cleft: 'earth' });
Object.assign(SKILL_BRANCH, { raise: 'undead', legion: 'undead', undeadM: 'undead', giant: 'undead', bonespear: 'bone', bonespur: 'bone', boneM: 'bone', boneprison: 'bone', corpse: 'plague', chainblast: 'plague', corpseM: 'plague', pestburst: 'plague' });
Object.assign(SKILL_BRANCH, { holyshock: 'radiant', prayer: 'radiant', shieldM: 'radiant', holynova: 'radiant', judgehammer: 'verdict', twinhammer: 'verdict', hammerM: 'verdict', spinhammer: 'verdict', sanctum: 'sanct', refuge: 'sanct', sanctM: 'sanct', holyland: 'sanct' });
Object.assign(SKILL_BRANCH, { combo: 'fist', inch: 'fist', comboM: 'fist', hundred: 'fist', qiball: 'qi', gather: 'qi', qiM: 'qi', qicannon: 'qi', stomp: 'tremor', vajra: 'tremor', stompM: 'tremor', rumble: 'tremor' });
Object.assign(SKILL_BRANCH, { thornmail: 'thorns', taunt: 'thorns', thornM: 'thorns', spite: 'thorns', earthquake: 'seism', heavystep: 'seism', seismM: 'seism', aftershock: 'seism', ironhoof: 'lancer', gallop: 'lancer', chargeM: 'lancer', trample: 'lancer' });
Object.assign(SKILL_BRANCH, { curse: 'hex', contagion: 'hex', hexM: 'hex', doom: 'hex', wraithbolt: 'wraith', grudge: 'wraith', wraithM: 'wraith', hundredghost: 'wraith', mire: 'bog', fester: 'bog', mireM: 'bog', rotmire: 'bog' });
Object.assign(SKILL_BRANCH, { hooksweep: 'hook', backhook: 'hook', hookM: 'hook', chainhook: 'hook', beartrap: 'trap', bait: 'trap', trapM: 'trap', chaintrap: 'trap', coinshot: 'loot', plunder: 'loot', coinM: 'loot', goldrain: 'loot' });
Object.assign(SKILL_BRANCH, { mgturret: 'turret', ammo: 'turret', turretM: 'turret', heavygun: 'turret', grenade: 'bomb', mine: 'bomb', bombM: 'bomb', cluster: 'bomb', drone: 'wing', formation: 'wing', droneM: 'wing', hive: 'wing' });
Object.assign(SKILL_BRANCH, { sbwave: 'mblade', resonance: 'mblade', sbwaveM: 'mblade', twinblade: 'mblade', enchslash: 'enchant', infuse: 'enchant', enchM: 'enchant', chainburst: 'enchant', risesword: 'gsword', scar: 'gsword', riseM: 'gsword', swordtomb: 'gsword' });
Object.assign(SKILL_BRANCH, { stopfield: 'stasis', stillness: 'stasis', stasisM: 'stasis', freezeT: 'stasis', timebolt: 'accel', quicken: 'accel', accelM: 'accel', timerush: 'accel', riftgate: 'rift', gravity: 'rift', riftM: 'rift', blackhole: 'rift' });
// 每個分支同一副骨架：第幾排（門檻 = 排 × 5 點）、第幾欄、最高等級、前置節點。奧義節點還沒開放。
// 天賦樹是 7 排、5 欄；row 是第幾排，col 是第幾欄，req 是前置節點（畫成箭頭）。
const TALENT_NODES = [
  { key: 'mastery', row: 0, col: 1, max: 5 },
  { key: 'specA', row: 0, col: 3, max: 5 },
  { key: 'support', row: 1, col: 1, max: 3, req: ['mastery', 1] },
  { key: 'specB', row: 1, col: 4, max: 3 },
  { key: 'expand', row: 2, col: 0, max: 3, req: ['mastery', 3] },
  { key: 'aid', row: 2, col: 4, max: 3 },    // 輔助節點：這個流派負責的輔助技冷卻縮短
  { key: 'psv', row: 4, col: 4, max: 3 },    // 被動節點：這個流派負責的被動卡效果提高
  { key: 'affinity', row: 2, col: 2, max: 2 },
  { key: 'enhance', row: 3, col: 1, max: 3, req: ['support', 1] },
  { key: 'specA2', row: 3, col: 3, max: 3, req: ['specA', 5] },
  { key: 'haste', row: 4, col: 0, max: 3, req: ['expand', 1] },
  { key: 'headstart', row: 4, col: 2, max: 2, req: ['affinity', 1] },
  { key: 'bmastery', row: 5, col: 0, max: 5, req: ['enhance', 1] },
  { key: 'specB2', row: 5, col: 4, max: 3, req: ['specB', 3] },
  { key: 'ultimate', row: 6, col: 2, max: 1, req: ['enhance', 1] },
];
function talentNodeInfo(branchId, key) {
  const b = BRANCHES[branchId], S = SKILLS;
  switch (key) {
    case 'mastery': return { name: '主攻熟練', icon: S[b.main].icon, desc: `${S[b.main].name}傷害 +4%；普攻傷害 +2%（三個流派的主攻熟練加總）` };
    case 'support': return { name: `輔助：${S[b.support].name}`, icon: S[b.support].icon, desc: `第 1 級解鎖「${S[b.support].name}」，局內才抽得到；每級效果 +5%` };
    case 'enhance': return { name: `強化：${S[b.enhance].name}`, icon: S[b.enhance].icon, desc: `第 1 級解鎖「${S[b.enhance].name}」，局內才抽得到；每級效果 +5%` };
    case 'ultimate': return { name: `奧義：${S[b.ult].name}`, icon: 'talent_ultimate.webp', desc: `解鎖奧義卡「${S[b.ult].name}」：${S[b.ult].desc}。要二轉後、而且局內持有${S[b.main].name}才抽得到` };
  }
  // 特色節點：專屬圖示畫好了就用，還沒有就暫用舊圖。
  const n = b.nodes[key], own = `tal_${branchId}_${key}.webp`;
  return { name: n.name, icon: ready(img(own)) ? own : n.slot, desc: n.per };
}

// ---------- 蝕病濃度（地圖難度） ----------
// 出發前可以把五項各自往上調，全部是 1 就是原本的難度。w 是「這一項每多 1 倍，算多少難度分」：
// 敵人變多本來就會多掉東西、多給經驗，所以分數給得低；速度的範圍窄但很要命，所以給得高。
const DIFF = {
  count: { label: '敵人數量', max: 20, step: 0.5, w: 0.2, note: '一般敵人的數量。場上最多同時 600 隻，超過的部分改成補得更快' },
  hp: { label: '敵人生命', max: 20, step: 0.5, w: 0.4, note: '包含精英怪、小頭目和首領' },
  dmg: { label: '敵人傷害', max: 20, step: 0.5, w: 0.4, note: '碰撞、彈幕和首領招式都算' },
  speed: { label: '敵人速度', max: 20, step: 0.5, w: 0.4, note: '所有敵人的移動速度' },
  elite: { label: '精英頻率', max: 20, step: 0.5, w: 0.15, note: '精英怪出現得更頻繁（原本每 90 秒一隻）' },
  lv: { label: '蝕化等級', max: 20, step: 1, w: 0.1, lv: true, note: '每高 1 級，敵人的生命與傷害再多 10%' },
};
const FIELD_CAP = 600;   // 場上同時存在的一般敵人上限（再多瀏覽器會跑不動）
function diffClean(d) {
  const o = {};
  for (const k in DIFF) { const v = Number(d && d[k]); o[k] = v >= 1 ? Math.min(DIFF[k].max, Math.round(Math.round(v / DIFF[k].step) * DIFF[k].step * 100) / 100) : 1; }
  return o;
}
// 拉桿旁顯示的數字：五項是百分比，蝕化等級是 Lv。
function diffVal(k, v) { return DIFF[k].lv ? 'Lv ' + v : Math.round(v * 100) + '%'; }
function diffLvMult(d) { return 1 + 0.1 * (d.lv - 1); }
function diffScore(d) { let s = 0; for (const k in DIFF) s += (d[k] - 1) * DIFF[k].w; return Math.round(s * 100) / 100; }
// 調了濃度之後的建議裝備分數（估計值）：敵人的生命和傷害各算一半（蝕化等級兩邊都乘），數量、速度、精英頻率各再加一點。
// 全部是平常的時候倍率就是 1，建議分數不變。
function diffNeed(d) {
  const lv = diffLvMult(d);
  return Math.sqrt(d.hp * lv * d.dmg * lv) * (1 + 0.15 * (d.count - 1)) * (1 + 0.25 * (d.speed - 1)) * (1 + 0.05 * (d.elite - 1));
}
function recScore(base, d) { const m = diffNeed(d); return m <= 1 ? base : Math.round(Math.max(base, 15) * m); }
// 難度分換成獎勵：一般掉落的倍率、永久裝備掉落的倍率、結算經驗的倍率，以及掉出的裝備直接是最高品階的機率。
const LEGEND_BASE = 0.005;
// 蝕病濃度分 10 階（2026-12-01）：照難度分落在哪一階給固定的倍率，不再是一分一分地加。
// 每一階：need 要幾分才到、name 名字、drop 一般掉落倍率、equip 永久裝備掉落倍率、legend 掉出來直接是傳說的機率、exp 結算經驗倍率。
// 六條拉桿全部拉滿是 31.35 分。越後面的階要的分數差距越大，倍率也拉得越開。
const DIFF_TIERS = [
  { need: 0, name: '平常', drop: 1, equip: 1, set: 1, legend: 0.005, exp: 1 },
  { need: 0.5, name: '微蝕', drop: 1.2, equip: 1.2, set: 1.3, legend: 0.006, exp: 1.15 },
  { need: 1.5, name: '偏濃', drop: 1.5, equip: 1.4, set: 1.8, legend: 0.007, exp: 1.4 },
  { need: 3, name: '濃烈', drop: 2, equip: 1.7, set: 2.6, legend: 0.009, exp: 1.8 },
  { need: 5, name: '侵蝕', drop: 2.7, equip: 2, set: 3.8, legend: 0.011, exp: 2.4 },
  { need: 8, name: '窒息', drop: 3.6, equip: 2.3, set: 5.4, legend: 0.014, exp: 3.2 },
  { need: 12, name: '腐蝕', drop: 5, equip: 2.7, set: 7.8, legend: 0.018, exp: 4.4 },
  { need: 16, name: '蝕骨', drop: 6.5, equip: 3.1, set: 10.5, legend: 0.023, exp: 5.6 },
  { need: 21, name: '蝕心', drop: 8.5, equip: 3.5, set: 14, legend: 0.029, exp: 7.2 },
  { need: 26, name: '滅頂', drop: 11, equip: 4, set: 18, legend: 0.036, exp: 9.5 },
];
function diffTier(s) { let t = 0; for (let i = 0; i < DIFF_TIERS.length; i++) if (s >= DIFF_TIERS[i].need) t = i; return t; }   // 第幾階（0 是第 1 階）
function diffReward(d) { const s = diffScore(d), t = diffTier(s), T = DIFF_TIERS[t]; return { score: s, tier: t, drop: T.drop, equip: T.equip, set: T.set, exp: T.exp, legend: T.legend }; }
function diffName(s) { const t = diffTier(s); return DIFF_TIERS[t].name; }   // 只顯示名字，不顯示第幾階
function diffTone(s) { return Math.min(4, Math.ceil(diffTier(s) / 2.25)); }
function diffRewardText(d) {
  const r = diffReward(d), x = v => '×' + (Math.round(v * 10) / 10);
  return r.tier <= 0 ? '掉落與經驗照原本計算' : `掉落 ${x(r.drop)}　裝備 ${x(r.equip)}　結算經驗 ${x(r.exp)}`;
}

// ---------- 打到一半的那一局（關掉網頁或斷線後接續用） ----------
const RUN_KEY = 'rpgs_run_v1';
// 角色欄位（2026-11-30；2026-12-03 改成 9 個，選角畫面排成 3×3）：最多 9 個角色，各自的進度和打到一半的那一局分開存。
// 第 1 格沿用原本的鍵名（舊存檔直接變成第 1 個角色），其他格在鍵名後面加 _s<編號>。
const SLOT_COUNT = 9;
let SLOT = 0;
try { SLOT = Math.min(SLOT_COUNT - 1, Math.max(0, parseInt(localStorage.getItem('rpgs_slot') || '0', 10) || 0)); } catch (e) { /* 讀不到就用第 1 格 */ }
function saveKey(i) { i = i === undefined ? SLOT : i; return i ? SAVE_KEY + '_s' + i : SAVE_KEY; }
function runKey(i) { i = i === undefined ? SLOT : i; return i ? RUN_KEY + '_s' + i : RUN_KEY; }
function setSlot(i) { SLOT = i; try { localStorage.setItem('rpgs_slot', String(i)); } catch (e) { /* 存不了就只在這次有效 */ } }
function deleteSlot(i) { try { localStorage.removeItem(saveKey(i)); localStorage.removeItem(runKey(i)); } catch (e) { /* 沒東西可清 */ } }
function readRun() {
  try {
    const r = JSON.parse(localStorage.getItem(runKey()) || 'null');
    return r && r.v === 1 && r.P && r.skills && Array.isArray(r.enemies) ? r : null;
  } catch (e) { return null; }
}
function clearRun() { try { localStorage.removeItem(runKey()); } catch (e) { /* 沒東西可清 */ } }

// ---------- 存檔備份：匯出與匯入（2026-12-04）----------
// 匯出：把 9 個角色的進度、各自打到一半的那一局、設定，包成一個 JSON 檔。內容就是 localStorage 裡的原文，匯入時原樣寫回去，讀檔時照常補欄位。
// 匯入會蓋掉現在所有角色，所以動手前先把現在的狀態留一份在 rpgs_undo（只留最近一次）。
const BACKUP_TAG = 'rpg-survivors-backup';
function exportData() {
  const o = { tag: BACKUP_TAG, v: 1, time: new Date().toISOString(), slot: SLOT, saves: {}, runs: {}, opts: null };
  try {
    for (let i = 0; i < SLOT_COUNT; i++) { const s = localStorage.getItem(saveKey(i)), r = localStorage.getItem(runKey(i)); if (s) o.saves[i] = s; if (r) o.runs[i] = r; }
    o.opts = localStorage.getItem('rpgs_opts');
  } catch (e) { /* 讀不到的就不放 */ }
  return JSON.stringify(o);
}
// 檢查一份備份能不能用。能用就回傳 { ok: true, data, names: 每個角色的簡介 }，不能用回傳 { ok: false, why }。
function importCheck(text) {
  let o; try { o = JSON.parse(text); } catch (e) { return { ok: false, why: '這不是備份檔（內容讀不懂）' }; }
  if (!o || o.tag !== BACKUP_TAG || !o.saves || typeof o.saves !== 'object') return { ok: false, why: '這不是這款遊戲的備份檔' };
  const names = [];
  for (const k in o.saves) {
    const i = Number(k); let d = null;
    try { d = JSON.parse(o.saves[k]); } catch (e) { /* 下面一起擋 */ }
    if (!/^[0-8]$/.test(k) || i >= SLOT_COUNT || typeof o.saves[k] !== 'string' || !d || typeof d !== 'object' || Array.isArray(d) || !CLASS_DEF[d.cls]) return { ok: false, why: '備份檔的內容壞了' };
    names.push(`第 ${i + 1} 格 ${d.name || '（沒取名）'}・基礎 Lv ${d.baseLv || 1}`);
  }
  if (!names.length) return { ok: false, why: '這份備份裡沒有角色' };
  return { ok: true, data: o, names };
}
function importData(text) {
  const c = importCheck(text); if (!c.ok) return c;
  try {
    localStorage.setItem('rpgs_undo', exportData());
    for (let i = 0; i < SLOT_COUNT; i++) deleteSlot(i);
    for (const k in c.data.saves) localStorage.setItem(saveKey(Number(k)), c.data.saves[k]);
    for (const k in c.data.runs || {}) if (c.data.saves[k] && typeof c.data.runs[k] === 'string') localStorage.setItem(runKey(Number(k)), c.data.runs[k]);
    if (typeof c.data.opts === 'string') localStorage.setItem('rpgs_opts', c.data.opts);
    setSlot(c.data.saves[c.data.slot] ? c.data.slot : Number(Object.keys(c.data.saves)[0]));
  } catch (e) {
    try {   // 寫到一半失敗：照剛才留的那一份還原
      const u = JSON.parse(localStorage.getItem('rpgs_undo'));
      for (let i = 0; i < SLOT_COUNT; i++) deleteSlot(i);
      for (const k in u.saves) localStorage.setItem(saveKey(Number(k)), u.saves[k]);
      for (const k in u.runs) localStorage.setItem(runKey(Number(k)), u.runs[k]);
      setSlot(u.slot);
    } catch (e2) { /* 連還原都寫不進去就沒辦法了 */ }
    return { ok: false, why: '寫不進去（瀏覽器的儲存空間滿了或被擋住），已還原成匯入前的狀態' };
  }
  return c;
}

// ---------- 存檔 ----------
let SAVE = null;
function defaultSave() {
  return {
    v: 1, star: '', gold: 0, baseLv: 1, baseExp: 0, jobLv: 1, jobExp: 0,
    alloc: { strength: 0, constitution: 0, agility: 0, intelligence: 0, luck: 0, spirit: 0 },
    talents: { whirl: {}, wave: {}, wall: {}, whirl2: {}, wave2: {}, wall2: {}, whirl3: {}, wave3: {}, wall3: {},
      volley: {}, snipe: {}, rain: {}, volley2: {}, snipe2: {}, rain2: {}, volley3: {}, snipe3: {}, rain3: {},
      fire: {}, frost: {}, bolt: {}, fire2: {}, frost2: {}, bolt2: {}, fire3: {}, frost3: {}, bolt3: {},
      kill: {}, venom: {}, shade: {}, kill2: {}, venom2: {}, shade2: {}, kill3: {}, venom3: {}, shade3: {},
      rapid: {}, iaido: {}, sworddance: {}, rapid2: {}, iaido2: {}, sworddance2: {}, rapid3: {}, iaido3: {}, sworddance3: {},
      stasis: {}, accel: {}, rift: {}, stasis2: {}, accel2: {}, rift2: {}, stasis3: {}, accel3: {}, rift3: {},
      blood: {}, cyclone: {}, earth: {}, blood2: {}, cyclone2: {}, earth2: {}, blood3: {}, cyclone3: {}, earth3: {},
      undead: {}, bone: {}, plague: {}, undead2: {}, bone2: {}, plague2: {}, undead3: {}, bone3: {}, plague3: {},
      radiant: {}, verdict: {}, sanct: {}, radiant2: {}, verdict2: {}, sanct2: {}, radiant3: {}, verdict3: {}, sanct3: {},
      fist: {}, qi: {}, tremor: {}, fist2: {}, qi2: {}, tremor2: {}, fist3: {}, qi3: {}, tremor3: {},
      thorns: {}, seism: {}, lancer: {}, thorns2: {}, seism2: {}, lancer2: {}, thorns3: {}, seism3: {}, lancer3: {},
      hex: {}, wraith: {}, bog: {}, hex2: {}, wraith2: {}, bog2: {}, hex3: {}, wraith3: {}, bog3: {},
      hook: {}, trap: {}, loot: {}, hook2: {}, trap2: {}, loot2: {}, hook3: {}, trap3: {}, loot3: {},
      turret: {}, bomb: {}, wing: {}, turret2: {}, bomb2: {}, wing2: {}, turret3: {}, bomb3: {}, wing3: {},
      mblade: {}, enchant: {}, gsword: {}, mblade2: {}, enchant2: {}, gsword2: {}, mblade3: {}, enchant3: {}, gsword3: {} },
    perm: { attack: 0, hp: 0, speed: 0, pickup: 0, fortune: 0, reroll: 0 }, permV: 2,
    runs: 0, kills: 0, best: 0, cleared: false, cleared2: false, cleared3: false, cleared4: false, cleared5: false, cleared6: false, diffs: {}, job2: false, job3: false, gender: 'm', name: '', cls: 'swordsman',
    diff: { count: 1, hp: 1, dmg: 1, speed: 1, elite: 1 },   // 出發前調的蝕病濃度（地圖難度）
    // 永久裝備、卡片、精煉石、寵物（GDD §7.3～§7.6）
    bag: [], equipped: {}, cards: {}, stones: 0, pets: {}, pet: '', uid: 1,
  };
}
// 存檔壞掉或缺欄位時補成預設值，不會當掉。
function readSave(slot) {
  try {
    const raw = localStorage.getItem(saveKey(slot));
    if (!raw) return null;
    const d = JSON.parse(raw), base = defaultSave();
    if (!d || typeof d !== 'object') return null;
    const oldPerm = d.permV === undefined;   // 還是 5 階制永久強化的舊存檔
    for (const k in base) {
      if (d[k] === undefined || typeof d[k] !== typeof base[k]) d[k] = base[k];
      else if (typeof base[k] === 'object') d[k] = Object.assign(base[k], d[k]);
    }
    if (!CLASS_DEF[d.cls]) d.cls = 'swordsman';
    if (oldPerm) d.perm = permFromOld(d.perm);   // 舊的 5 階制永久強化換算成 10 階制
    d.permV = 2;
    d.bag = d.bag.filter(it => it && BASE_BY_ID[it.base]).map(normalizeItem);
    // 卡片改成限定部位之前插上去的卡：部位不合的自動拆下來放回卡片匣，不會不見。
    // 卡槽上限調低後多出來的卡也一樣拆下來放回去。
    for (const it of d.bag) { const keep = []; for (const c of it.cards) { if (CARDS[c] && cardFits(c, it) && keep.length < it.slots) keep.push(c); else if (CARDS[c]) d.cards[c] = (d.cards[c] || 0) + 1; } it.cards = keep; }
    // 舊存檔：身上穿著現在不能拿的武器（法杖、弓）就卸下來放回背包。
    for (const sl in d.equipped) { const it = d.bag.find(i => i.uid === d.equipped[sl]); if (!it || !weaponOk(it, d.cls)) delete d.equipped[sl]; }
    { const w = d.bag.find(i => i.uid === d.equipped.weapon); if (w && TWO_HAND.includes(WEAPON_TYPE[w.base])) delete d.equipped.shield; }   // 雙手武器配著盾的舊存檔：卸下盾牌
    d.diff = diffClean(d.diff);
    starterGear(d);
    return d;
  } catch (e) { return null; }
}
// 起始武器：新角色送一把最基本的鐵劍並直接穿上（紙娃娃之後角色一開始是空手）。
// 舊存檔也補一次：背包裡完全沒有能拿的武器才送，已經有的就只記下「送過了」。
function starterGear(d) {
  if (d.starter) return false;
  d.starter = true;
  if (d.bag.some(it => BASE_BY_ID[it.base] && BASE_BY_ID[it.base].type === 'weapon' && weaponOk(it, d.cls))) return true;
  const it = { base: (CLASS_DEF[d.cls] || CLASS_DEF.swordsman).starter, tier: 1, q: 0, prefix: '', prefixV: 0, roll: 1, lines: [], refine: 0, cards: [], slots: 0, uid: d.uid++ };
  d.bag.push(it);
  if (!d.bag.some(i => i.uid === d.equipped.weapon)) d.equipped.weapon = it.uid;
  return true;
}
function writeSave() { try { localStorage.setItem(saveKey(), JSON.stringify(SAVE)); } catch (e) { /* 存不了就只留在記憶體 */ } }

// ---------- 屬性配點（GDD §7.7） ----------
function attrCost(n) { return n < 10 ? 1 : n < 20 ? 2 : 3; }   // 已投入 n 點時，再加 1 點的費用
function attrSpentOn(n) { let s = 0; for (let i = 0; i < n; i++) s += attrCost(i); return s; }
function attrPointsTotal() { return 10 + 2 * (SAVE.baseLv - 1); }
function attrPointsLeft() { let s = 0; for (const k in SAVE.alloc) s += attrSpentOn(SAVE.alloc[k]); return attrPointsTotal() - s; }

// ---------- 天賦（GDD §7.8） ----------
function branchSpent(b) { let s = 0; for (const k in SAVE.talents[b] || {}) s += SAVE.talents[b][k]; return s; }
// 天賦點分三池，各轉的點只能點在那一轉的三個分支（2026-11-29）：
//   一轉 20 點：職業等級 1 到 20，每級 1 點。
//   二轉 30 點：職業等級 21 到 50，每級 1 點；二轉後才能用。
//   三轉 25 點：職業等級 51 到 75，每級 1 點；三轉後才能用。
// 剛好對上轉職的等級（二轉 20 級、三轉 50 級），滿級 75 級一共 75 點。
const TAL_POOL = [20, 30, 25], TAL_FROM = [0, 20, 50];
const TAL_ROW_NEED = 3;   // 一轉分支每一排的門檻（排 × 3 點；一轉只有 20 點，原本的排 × 5 走不到底）
function tierPoints(t) { return Math.max(0, Math.min(TAL_POOL[t], SAVE.jobLv - TAL_FROM[t])); }
function tierSpent(t) { let n = 0; for (const b of clsBranchIds()) n += t === 0 ? branchSpent(b) : advSpent(b + (t + 1)); return n; }   // 只算這個職業的分支
function tierLeft(t) { return tierPoints(t) - tierSpent(t); }
function tierRange(t) { return `職業等級 ${TAL_FROM[t] + 1} 到 ${TAL_FROM[t] + TAL_POOL[t]} 每級 1 點，共 ${TAL_POOL[t]} 點`; }
// 現在點得下去的點數總和（還沒轉職的那一池不算）。
function talentPointsLeft() { let n = 0; for (let t = 0; t <= jobTier(); t++) n += Math.max(0, tierLeft(t)); return n; }
// 舊存檔：某一池花掉的點比現在給的多（例如一轉原本可以點到 50 點），那一池整個退點重來。
function talentFix() {
  let fixed = false;
  for (let t = 0; t < 3; t++) {
    if (tierSpent(t) <= tierPoints(t)) continue;
    for (const b of clsBranchIds()) SAVE.talents[t === 0 ? b : b + (t + 1)] = {};
    fixed = true;
  }
  return fixed;
}
// 這個節點現在能不能點；不能的話回傳原因。
function talentBlock(b, node) {
  const t = SAVE.talents[b], lv = t[node.key] || 0;
  if (node.closed) return '奧義節點尚未開放';
  if (lv >= node.max) return '已經點滿';
  if (tierLeft(0) <= 0) return `一轉的天賦點用完了（${tierRange(0)}）`;
  if (branchSpent(b) < node.row * TAL_ROW_NEED) return `要先在${BRANCHES[b].name}投入 ${node.row * TAL_ROW_NEED} 點`;
  if (node.req && (t[node.req[0]] || 0) < node.req[1]) return `要先把「${talentNodeInfo(b, node.req[0]).name}」點到 ${node.req[1]} 級`;
  return '';
}

// ---------- 結算（GDD §7.1、§7.7） ----------
function settleRun(run) {
  const minutes = run.t / 60;
  const exp = Math.round((run.kills * 0.2 + minutes * 20) * (run.rw ? run.rw.exp : 1));
  const reward = Math.floor(minutes) * 20 + (run.won ? 300 : 0);
  const carried = Math.floor(run.gold);
  const before = { baseLv: SAVE.baseLv, jobLv: SAVE.jobLv };
  SAVE.baseExp += exp; SAVE.jobExp += exp;
  while (SAVE.baseLv < LEVEL_CAP && SAVE.baseExp >= BASE_EXP_PER_LEVEL * SAVE.baseLv) { SAVE.baseExp -= BASE_EXP_PER_LEVEL * SAVE.baseLv; SAVE.baseLv++; }
  while (SAVE.jobLv < jobCap() && SAVE.jobExp >= JOB_EXP_PER_LEVEL * SAVE.jobLv) { SAVE.jobExp -= JOB_EXP_PER_LEVEL * SAVE.jobLv; SAVE.jobLv++; }
  SAVE.gold += carried + reward;
  SAVE.runs++; SAVE.kills += run.kills;
  const newBest = run.t > SAVE.best;
  if (newBest) SAVE.best = run.t;
  if (run.won) { if (run.stage === 5) SAVE.cleared6 = true; else if (run.stage === 4) SAVE.cleared5 = true; else if (run.stage === 3) SAVE.cleared4 = true; else if (run.stage === 2) SAVE.cleared3 = true; else if (run.stage === 1) SAVE.cleared2 = true; else SAVE.cleared = true; }

  // 局內撿到的戰利品在這時放進背包；中途倒下也照樣保留。
  const loot = [], got = run.got;
  for (const it of got.equips) {
    if (SAVE.bag.length >= BAG_CAP) { const g = Q[it.q].salvage * it.tier; SAVE.gold += g; loot.push(`${equipName(it)}（背包滿了，換成 ${g} 金幣）`); continue; }
    it.uid = SAVE.uid++; it.isNew = true; SAVE.bag.push(it);
    loot.push(`<span style="color:${TIERS[it.q].color}">${equipName(it)}</span>`);
  }
  for (const c of got.cards) { SAVE.cards[c] = (SAVE.cards[c] || 0) + 1; loot.push(CARDS[c].name); }
  for (const e of got.eggs) {
    if (SAVE.pets[e]) { SAVE.gold += 200; loot.push(`${PETS[e].name}的蛋（已經有了，換成 200 金幣）`); }
    else { SAVE.pets[e] = { aff: 0 }; loot.push(`${PETS[e].name}的蛋，孵化了！`); }
  }
  if (got.stones) { SAVE.stones += got.stones; loot.push(`低階精煉石 × ${got.stones}`); }
  // 出戰的寵物：每存活 1 分鐘親密度 +1。
  let petUp = '';
  if (run.pet && SAVE.pets[run.pet]) {
    const p = SAVE.pets[run.pet], lv = petLevel(p.aff);
    p.aff += Math.floor(minutes);
    if (petLevel(p.aff) > lv) petUp = `${petName(run.pet)}升到 ${petLevel(p.aff)} 級！`;
    if (petCanEvolve(run.pet) && petLevel(p.aff) > lv) petUp += '親密度滿了，可以找寵物管理員進化！';
  }
  writeSave();
  return { exp, reward, carried, newBest, loot, petUp, baseUp: SAVE.baseLv - before.baseLv, jobUp: SAVE.jobLv - before.jobLv };
}

// ---------- 戰鬥數值的名稱與基準值（GDD §3.4；基準值用在裝備、詞條） ----------
const STATS = {
  phys: { label: '物理傷害', base: 0.06, pct: true }, magic: { label: '魔法傷害', base: 0.06, pct: true },
  crit: { label: '爆擊率', base: 0.03, pct: true }, critDmg: { label: '爆擊傷害', base: 0.15, pct: true },
  atkSpeed: { label: '攻擊速度', base: 0.05, pct: true }, cast: { label: '吟唱速度', base: 0.05, pct: true },
  maxHp: { label: '最大生命', base: 20 }, regen: { label: '每秒生命回復', base: 0.3, dec: true },
  def: { label: '防禦', base: 4 }, mdef: { label: '魔法防禦', base: 4 },
  dodge: { label: '迴避率', base: 0.02, pct: true }, shield: { label: '護盾', base: 15 },
  lifesteal: { label: '吸血', base: 0.01, pct: true }, drop: { label: '掉落率', base: 0.06, pct: true },
  speed: { label: '移動速度', base: 0.03, pct: true },
  // 各職業通用的兩個合併數值（2026-11-29）：寵物、裝備的隨機詞條用這兩個，不再出現只有物理系或魔法系吃得到的。
  // 算加成時「所有傷害」會同時加到物理與魔法傷害，「攻擊與吟唱速度」會同時加到攻擊速度與吟唱速度（見 gearBonus）。
  dmg: { label: '所有傷害', base: 0.05, pct: true }, haste: { label: '攻擊與吟唱速度', base: 0.04, pct: true },
  // 攻擊力（2026-12-01）：武器的主要數值，一個直接的整數。每 1 點 = 所有傷害 +0.25%（ATK_DMG），在 gearBonus 裡換算。
  atk: { label: '攻擊力', base: 20, int: true },
};
const ATK_DMG = 0.0025;
// 雙手武器（只是標示；目前沒有限制雙手武器不能配盾，會拿盾的職業用的都是單手武器）。
const TWO_HAND = ['staff', 'bow', 'katana', 'axe', 'greatsword', 'katar', 'knuckle', 'scythe'];   // 燧發槍是單手拿的短槍（機械師本來就不能配盾）
const STAT_SPLIT = { dmg: ['phys', 'magic'], haste: ['atkSpeed', 'cast'] };
const STAT_MERGE = { phys: 'dmg', magic: 'dmg', atkSpeed: 'haste', cast: 'haste' };
// 隨機詞條會出現的數值：單一系的四種不放。
const LINE_STATS = Object.keys(STATS).filter(k => !STAT_MERGE[k] && k !== 'atk');   // 攻擊力只會是武器的主要數值，不會出現在隨機詞條
const ATTR_LABEL = { strength: '力量', constitution: '體質', agility: '敏捷', intelligence: '智力', luck: '幸運', spirit: '精神' };
function statText(k, v) {
  if (k.indexOf('attr:') === 0) return `${ATTR_LABEL[k.slice(5)]} +${v}`;   // 屬性點（例如共鳴蛾卡的敏捷 +2）
  const s = STATS[k];
  const n = s.int ? String(Math.round(v)) : s.pct ? Math.round(v * 1000) / 10 + '%' : s.dec ? String(Math.round(v * 100) / 100) : String(Math.round(v * 10) / 10);
  return `${s.label} +${n}`;
}

// ---------- 永久裝備（GDD §7.3） ----------
const BAG_CAP = 200;
// 品階：基礎數值倍率、前綴的屬性加成、有沒有固有詞條、卡槽數、分解金幣、掉落機率。
const Q = [
  { mult: 1, prefix: 0, affix: false, slots: 0, salvage: 10, p: 0.50 },
  { mult: 1.2, prefix: 1, affix: false, slots: 1, salvage: 20, p: 0.28 },
  { mult: 1.4, prefix: 2, affix: false, slots: 1, salvage: 40, p: 0.14 },
  { mult: 1.7, prefix: 2, affix: true, slots: 2, salvage: 80, p: 0.05 },
  { mult: 2, prefix: 3, affix: true, slots: 2, salvage: 160, p: 0.025 },
  { mult: 2.5, prefix: 4, affix: true, slots: 2, salvage: 400, p: 0.005 },
];
const TIER_MULT = [0, 1, 1.2, 1.4, 1.6, 1.8, 2];
// 裝備種類（2026-11-29 擴充到 53 種，給 15 個職業用；2026-12-03 第三波與武器第二種樣式後共 90 種）：武器 36 種、盾牌 6 種、頭部 14 種、護甲 7 種、披肩 6 種、鞋子 7 種、飾品 14 種。
// 基礎數值都用各職業通用的（所有傷害、攻擊與吟唱速度、爆擊、生命、防禦……）。防具與飾品不分系別，誰都能穿；
// 武器依類別限制哪些職業能拿（見 CLASS_GEAR）。掉落時 53 種完全隨機，不偏向目前的職業，也不依力量、敏捷、智力系分配。
const EQUIP_BASES = [
  // 武器
  ['iron_sword', '鐵劍', 'weapon', 'dmg'], ['oak_staff', '橡木杖', 'weapon', 'dmg'], ['wand', '短杖', 'weapon', 'haste'], ['dagger', '匕首', 'weapon', 'critDmg'], ['bow', '獵弓', 'weapon', 'haste'], ['mace', '釘頭錘', 'weapon', 'crit'],
  ['katana', '太刀', 'weapon', 'crit'], ['battle_axe', '戰斧', 'weapon', 'dmg'], ['greatsword', '巨劍', 'weapon', 'critDmg'], ['spear', '長槍', 'weapon', 'def'],
  ['katar', '拳刃', 'weapon', 'haste'], ['knuckle', '拳套', 'weapon', 'haste'], ['shuriken', '鉤刃', 'weapon', 'drop'], ['tome', '魔導書', 'weapon', 'dmg'],
  ['scythe', '大鐮刀', 'weapon', 'lifesteal'], ['talisman', '咒符', 'weapon', 'crit'], ['runeblade', '魔劍', 'weapon', 'dmg'], ['gun', '燧發槍', 'weapon', 'critDmg'],
  // 武器的第二種樣式（2026-12-03）：18 個類別各加一種，特性和同類別原本那把不同（類別見 WEAPON_TYPE）。
  ['scimitar', '彎刀', 'weapon', 'haste'], ['stiletto', '錐刺', 'weapon', 'crit'], ['morningstar', '晨星錘', 'weapon', 'critDmg'], ['crystal_staff', '水晶杖', 'weapon', 'crit'], ['scepter', '權杖', 'weapon', 'dmg'], ['longbow', '長弓', 'weapon', 'critDmg'],
  ['odachi', '大太刀', 'weapon', 'critDmg'], ['halberd', '戰戟', 'weapon', 'crit'], ['sawblade', '鋸齒大劍', 'weapon', 'lifesteal'], ['trident', '三叉戟', 'weapon', 'crit'], ['claw', '鐵爪', 'weapon', 'crit'], ['cestus', '纏手帶', 'weapon', 'crit'],
  ['sickle', '手鐮', 'weapon', 'haste'], ['grimoire', '禁咒書', 'weapon', 'haste'], ['bone_scythe', '骨鐮', 'weapon', 'critDmg'], ['prayer_beads', '念珠', 'weapon', 'haste'], ['rune_rapier', '符文細劍', 'weapon', 'crit'], ['revolver', '轉輪槍', 'weapon', 'haste'],
  // 盾牌
  ['round_shield', '圓盾', 'shield', 'def'], ['rune_shield', '符文盾', 'shield', 'mdef'], ['holy_shield', '聖徽盾', 'shield', 'shield'], ['tower_shield', '塔盾', 'shield', 'maxHp'],
  ['buckler', '小圓盾', 'shield', 'dodge'], ['spiked_shield', '荊棘盾', 'shield', 'dmg'],   // 2026-12-03 新增
  // 頭部
  ['helm', '鐵盔', 'head1', 'maxHp'], ['wizard_hat', '巫師帽', 'head1', 'haste'], ['feather_hat', '羽飾帽', 'head1', 'crit'], ['goggles', '護目鏡', 'head2', 'crit'], ['earring', '耳墜', 'head2', 'drop'],
  ['mask', '面罩', 'head3', 'dodge'], ['fang_mask', '獠牙面具', 'head3', 'lifesteal'],
  // 護甲、披肩、鞋子
  ['chainmail', '鎖甲', 'armor', 'def'], ['silk_robe', '絲袍', 'armor', 'mdef'], ['leather', '皮衣', 'armor', 'dodge'], ['plate_armor', '鐵板甲', 'armor', 'maxHp'],
  ['thick_cloak', '厚披風', 'cloak', 'maxHp'], ['night_cloak', '夜行斗篷', 'cloak', 'dodge'], ['mage_mantle', '法師披肩', 'cloak', 'mdef'],
  ['swift_boots', '疾行靴', 'shoes', 'speed'], ['travel_boots', '旅人靴', 'shoes', 'regen'], ['iron_greaves', '鐵脛甲', 'shoes', 'def'], ['cloth_shoes', '布鞋', 'shoes', 'haste'],
  // 飾品
  ['ruby_ring', '紅寶石戒指', 'acc', 'regen'], ['clover_necklace', '幸運草項鍊', 'acc', 'drop'], ['hero_badge', '勇者徽章', 'acc', 'maxHp'],
  ['war_band', '戰士臂環', 'acc', 'dmg'], ['swift_charm', '疾風護符', 'acc', 'speed'], ['guard_amulet', '守護符', 'acc', 'def'],
  ['eagle_pendant', '鷹眼墜飾', 'acc', 'crit'], ['fang_necklace', '獠牙項鍊', 'acc', 'critDmg'], ['hourglass_watch', '沙漏懷錶', 'acc', 'haste'], ['moonstone_ring', '月光石戒指', 'acc', 'mdef'],
  ['shadow_bracelet', '影紗手環', 'acc', 'dodge'], ['blood_jade', '血玉墜', 'acc', 'lifesteal'], ['crystal_ward', '水晶護符', 'acc', 'shield'], ['herb_sachet', '藥草香囊', 'acc', 'regen'],
  // 第三波（2026-12-03）：補頭部、護甲、披肩、鞋子共 16 種，主要數值都是該欄位原本沒有的。只有圖示，不畫在角色身上。
  ['leather_cap', '皮帽', 'head1', 'dodge'], ['headband', '布頭帶', 'head1', 'critDmg'], ['hood', '布兜帽', 'head1', 'mdef'],
  ['monocle', '單片眼鏡', 'head2', 'haste'], ['hairpin', '花髮飾', 'head2', 'regen'], ['straw', '麥稈', 'head3', 'speed'], ['iron_jaw', '鐵面頰', 'head3', 'def'],
  ['travel_coat', '旅人外套', 'armor', 'regen'], ['hunter_vest', '獵人背心', 'armor', 'crit'], ['vestment', '祭服', 'armor', 'shield'],
  ['feather_cape', '輕羽披肩', 'cloak', 'speed'], ['guard_cape', '守衛披風', 'cloak', 'def'], ['wool_scarf', '毛圍巾', 'cloak', 'regen'],
  ['soft_boots', '軟底靴', 'shoes', 'dodge'], ['sandals', '涼鞋', 'shoes', 'mdef'], ['hunter_boots', '獵靴', 'shoes', 'crit'],
].map(a => ({ id: a[0], name: a[1], type: a[2], stat: a[3], icon: `equip_${a[0]}.webp` }));
// 武器的主要數值一律是「攻擊力」。原本那個數值（攻擊速度、爆擊率……）變成這種武器的「特性」，量是原本的四成；
// 有特性的武器攻擊力是八成，原本就是「所有傷害」的武器（鐵劍、法杖這類）沒有特性、攻擊力十成。
for (const b of EQUIP_BASES) if (b.type === 'weapon') { b.trait = b.stat === 'dmg' ? null : b.stat; b.stat = 'atk'; if (b.trait) b.apower = 0.8; }   // apower 只影響攻擊力的量，不影響裝備分數
function equipTrait(it, refine) { const b = BASE_BY_ID[it.base]; return b.trait ? STATS[b.trait].base * 0.4 * RANK_POWER[itemRank(it) - 1] * TIER_MULT[it.tier] * Q[it.q].mult * refineMult(it, 'trait', refine) : 0; }
const BASE_BY_ID = Object.fromEntries(EQUIP_BASES.map(b => [b.id, b]));
// ---------- 轉職階級的裝備（2026-11-29） ----------
// 53 種裝備每種都有一轉、二轉、三轉三個版本：名字、圖示各不相同（越高轉越華麗），基礎數值也越高。
// 二轉裝備要二轉後才能穿，三轉裝備要三轉後才能穿。裝備上記的是 rank（1、2、3；沒記就是 1）。
// 掉落：第 1、2 關只掉一轉；第 3、4 關六成是二轉；第 5、6 關五成三轉、三成二轉、兩成一轉。
const RANK_NAME = {
  iron_sword: ['鐵劍', '騎士劍', '王者之劍'],
  oak_staff: ['橡木杖', '秘銀法杖', '星辰法杖'],
  wand: ['短杖', '秘銀短杖', '星輝短杖'],
  dagger: ['匕首', '精鋼匕首', '月影匕首'],
  bow: ['獵弓', '複合弓', '蒼穹之弓'],
  mace: ['釘頭錘', '戰錘', '裁決之錘'],
  katana: ['太刀', '名刀', '曉之妖刀'],
  battle_axe: ['戰斧', '雙刃巨斧', '破軍之斧'],
  greatsword: ['巨劍', '斬馬劍', '龍牙巨劍'],
  spear: ['長槍', '騎槍', '貫星之槍'],
  katar: ['拳刃', '精鋼拳刃', '影牙拳刃'],
  knuckle: ['拳套', '鋼拳', '霸王拳'],
  shuriken: ['鉤刃', '精鋼鉤刃', '月牙鉤刃'],
  tome: ['魔導書', '秘典', '創世秘典'],
  scythe: ['大鐮刀', '收割之鐮', '冥王之鐮'],
  talisman: ['咒符', '靈符', '天命咒符'],
  runeblade: ['魔劍', '符文魔劍', '深淵魔劍'],
  gun: ['燧發槍', '精工手槍', '黃金獵鷹'],
  round_shield: ['圓盾', '鳶盾', '守護者之盾'],
  rune_shield: ['符文盾', '秘紋盾', '星界盾'],
  holy_shield: ['聖徽盾', '輝徽盾', '曙光盾'],
  tower_shield: ['塔盾', '城牆盾', '不落之壁'],
  helm: ['鐵盔', '騎士盔', '王冠盔'],
  wizard_hat: ['巫師帽', '賢者帽', '星術師之帽'],
  feather_hat: ['羽飾帽', '獵鷹帽', '鳳羽冠'],
  goggles: ['護目鏡', '精工護目鏡', '洞察之鏡'],
  earring: ['耳墜', '銀耳墜', '星淚耳墜'],
  mask: ['面罩', '影面罩', '夜梟面具'],
  fang_mask: ['獠牙面具', '鬼面', '修羅面'],
  chainmail: ['鎖甲', '鱗甲', '龍鱗甲'],
  silk_robe: ['絲袍', '賢者長袍', '星紋法袍'],
  leather: ['皮衣', '硬皮甲', '影行者之衣'],
  plate_armor: ['鐵板甲', '騎士鎧', '王者鎧'],
  thick_cloak: ['厚披風', '毛皮披風', '王者披風'],
  night_cloak: ['夜行斗篷', '暗影斗篷', '月蝕斗篷'],
  mage_mantle: ['法師披肩', '賢者披肩', '星辰披肩'],
  swift_boots: ['疾行靴', '疾風靴', '飛翼靴'],
  travel_boots: ['旅人靴', '遠行靴', '朝聖者之靴'],
  iron_greaves: ['鐵脛甲', '騎士脛甲', '王者脛甲'],
  cloth_shoes: ['布鞋', '絲履', '星紗履'],
  ruby_ring: ['紅寶石戒指', '紅玉戒', '烈陽之戒'],
  clover_necklace: ['幸運草項鍊', '四葉金墜', '福星項鍊'],
  hero_badge: ['勇者徽章', '英雄勳章', '傳說勳章'],
  war_band: ['戰士臂環', '鬥士臂環', '霸者臂環'],
  swift_charm: ['疾風護符', '旋風護符', '風神護符'],
  guard_amulet: ['守護符', '堅守符', '不動護符'],
  eagle_pendant: ['鷹眼墜飾', '銀鷹墜飾', '天眼墜飾'],
  fang_necklace: ['獠牙項鍊', '狼王牙鍊', '龍牙項鍊'],
  hourglass_watch: ['沙漏懷錶', '銀殼懷錶', '時之懷錶'],
  moonstone_ring: ['月光石戒指', '月華戒', '滿月之戒'],
  shadow_bracelet: ['影紗手環', '暗紗手環', '幻影手環'],
  blood_jade: ['血玉墜', '赤血玉', '鳳血玉'],
  crystal_ward: ['水晶護符', '稜鏡護符', '極光護符'],
  herb_sachet: ['藥草香囊', '靈草香囊', '仙草香囊'],
  leather_cap: ['皮帽', '獵人帽', '風行者之帽'],
  headband: ['布頭帶', '鬥士額帶', '霸者額冠'],
  hood: ['布兜帽', '秘紋兜帽', '星幕兜帽'],
  monocle: ['單片眼鏡', '銀框鏡', '賢者之眼'],
  hairpin: ['花髮飾', '銀葉髮飾', '世界樹髮飾'],
  straw: ['麥稈', '四葉草莖', '金穗'],
  iron_jaw: ['鐵面頰', '鋼顎甲', '龍顎甲'],
  travel_coat: ['旅人外套', '遠行大衣', '朝聖者長衣'],
  hunter_vest: ['獵人背心', '鷹紋獵裝', '蒼穹獵裝'],
  vestment: ['祭服', '輝紋祭服', '曙光聖衣'],
  feather_cape: ['輕羽披肩', '風羽披肩', '天翼披肩'],
  guard_cape: ['守衛披風', '騎士披風', '不落披風'],
  wool_scarf: ['毛圍巾', '絨織圍巾', '極光圍巾'],
  soft_boots: ['軟底靴', '無聲靴', '幻步靴'],
  sandals: ['涼鞋', '秘紋涼鞋', '星界涼鞋'],
  hunter_boots: ['獵靴', '追獵靴', '鷹爪靴'],
  buckler: ['小圓盾', '鋼釦盾', '流光盾'],
  spiked_shield: ['荊棘盾', '鋼棘盾', '龍棘盾'],
  scimitar: ['彎刀', '新月彎刀', '烈日彎刀'],
  stiletto: ['錐刺', '秘銀錐刺', '流星刺'],
  morningstar: ['晨星錘', '鋼星錘', '隕星錘'],
  crystal_staff: ['水晶杖', '稜晶法杖', '極光法杖'],
  scepter: ['權杖', '銀權杖', '王權之杖'],
  longbow: ['長弓', '鷹羽長弓', '流星長弓'],
  odachi: ['大太刀', '斬鬼刀', '鳴神'],
  halberd: ['戰戟', '鋼月戟', '裂空戟'],
  sawblade: ['鋸齒大劍', '噬血大劍', '血月魔劍'],
  trident: ['三叉戟', '鋼潮戟', '怒濤之戟'],
  claw: ['鐵爪', '鋼爪', '虎王爪'],
  cestus: ['纏手帶', '鐵纏手', '龍紋纏手'],
  sickle: ['手鐮', '利鐮', '殘月鐮'],
  grimoire: ['禁咒書', '血契魔典', '深淵魔典'],
  bone_scythe: ['骨鐮', '骸骨大鐮', '亡者之鐮'],
  prayer_beads: ['念珠', '靈木念珠', '天珠'],
  rune_rapier: ['符文細劍', '秘紋細劍', '星界細劍'],
  revolver: ['轉輪槍', '精工轉輪', '銀星轉輪'],
};
const RANK_POWER = [1, 1.15, 1.3], RANK_LABEL = ['一轉', '二轉', '三轉'];
function itemRank(it) { return RANK_NAME[it.base] ? Math.max(1, Math.min(3, it.rank || 1)) : 1; }
function rankIcon(baseId, rank) { return rank > 1 && RANK_NAME[baseId] ? `equip_${baseId}_${rank}.webp` : BASE_BY_ID[baseId].icon; }
function gearIcon(it) { return rankIcon(it.base, itemRank(it)); }
function baseName(it) { return RANK_NAME[it.base] ? RANK_NAME[it.base][itemRank(it) - 1] : BASE_BY_ID[it.base].name; }
function rollRank(tier) { const r = Math.random(); return tier >= 5 ? (r < 0.5 ? 3 : r < 0.8 ? 2 : 1) : tier >= 3 ? (r < 0.6 ? 2 : 1) : 1; }
// 破軍劍客專屬裝備（天裝，共 5 件）：只有三轉後才能穿。基礎數值是同階一般裝備的 1.3 倍，另外固定多一條專屬數值；
// 同時穿 2 件、4 件還有套裝效果。只在第 5、6 關掉落（不在一般裝備的抽選池裡）。
const SAINT_POWER = 1.3, SAINT_DROP = 0.12;
const SAINT_BASES = [
  ['saint_blade', '天裁大劍', 'weapon', 'atk', 'atkSpeed'], ['saint_aegis', '天輝盾', 'shield', 'shield', 'def'],
  ['saint_crown', '天翼額冠', 'head1', 'crit', 'critDmg'], ['saint_plate', '天銀鎧', 'armor', 'def', 'maxHp'], ['saint_mantle', '天白披風', 'cloak', 'maxHp', 'dodge'],
  // 穿雲獵手的天裝（2026-11-30）：一樣 5 件、同一套套裝效果。遊俠不能拿盾，所以第五件是鞋子。
  ['sky_bow', '天穹長弓', 'weapon', 'atk', 'atkSpeed', 'ranger'], ['sky_circlet', '天羽額冠', 'head1', 'crit', 'critDmg', 'ranger'],
  ['sky_coat', '天風獵裝', 'armor', 'dodge', 'maxHp', 'ranger'], ['sky_cape', '天翔披風', 'cloak', 'maxHp', 'speed', 'ranger'], ['sky_boots', '天行靴', 'shoes', 'speed', 'dodge', 'ranger'],
  // 賢者的天裝（2026-12-01）
  ['star_staff', '天啟法杖', 'weapon', 'atk', 'cast', 'mage'], ['star_crown', '天星冠', 'head1', 'crit', 'critDmg', 'mage'],
  ['star_robe', '天穹法袍', 'armor', 'mdef', 'maxHp', 'mage'], ['star_mantle', '天幕披肩', 'cloak', 'maxHp', 'dodge', 'mage'], ['star_shoes', '天步履', 'shoes', 'speed', 'mdef', 'mage'],
  // 幽夜行者的天裝（2026-12-01）
  ['umbra_fang', '天影短刃', 'weapon', 'atk', 'atkSpeed', 'assassin'], ['umbra_mask', '天隱面罩', 'head1', 'crit', 'critDmg', 'assassin'],
  ['umbra_garb', '天夜行衣', 'armor', 'dodge', 'maxHp', 'assassin'], ['umbra_cape', '天蝕斗篷', 'cloak', 'maxHp', 'speed', 'assassin'], ['umbra_boots', '天無聲靴', 'shoes', 'speed', 'dodge', 'assassin'],
  // 無想刀客、刻時者的天裝（2026-12-02）
  ['void_katana', '天斬太刀', 'weapon', 'atk', 'atkSpeed', 'bladesaint'], ['void_katana_head1', '天鋒額冠', 'head1', 'crit', 'critDmg', 'bladesaint'],
  ['void_katana_armor', '天流武服', 'armor', 'dodge', 'maxHp', 'bladesaint'], ['void_katana_cloak', '天霞披風', 'cloak', 'maxHp', 'speed', 'bladesaint'], ['void_katana_shoes', '天迅靴', 'shoes', 'speed', 'dodge', 'bladesaint'],
  ['epoch_tome', '天時秘典', 'weapon', 'atk', 'cast', 'chrono'], ['epoch_tome_head1', '天刻冠', 'head1', 'crit', 'critDmg', 'chrono'],
  ['epoch_tome_armor', '天輪法袍', 'armor', 'mdef', 'maxHp', 'chrono'], ['epoch_tome_cloak', '天曆披肩', 'cloak', 'maxHp', 'dodge', 'chrono'], ['epoch_tome_shoes', '天瞬履', 'shoes', 'speed', 'mdef', 'chrono'],
  // 裂天鬥士、冥府祭司的天裝（2026-12-02）
  ['rift_axe', '天裂巨斧', 'weapon', 'atk', 'atkSpeed', 'berserker'], ['rift_axe_head1', '天怒戰盔', 'head1', 'crit', 'critDmg', 'berserker'],
  ['rift_axe_armor', '天鬥鎧', 'armor', 'def', 'maxHp', 'berserker'], ['rift_axe_cloak', '天血披風', 'cloak', 'maxHp', 'speed', 'berserker'], ['rift_axe_shoes', '天踏戰靴', 'shoes', 'speed', 'dodge', 'berserker'],
  ['nether_scythe', '天冥之鐮', 'weapon', 'atk', 'cast', 'necro'], ['nether_scythe_head1', '天骸冠', 'head1', 'crit', 'critDmg', 'necro'],
  ['nether_scythe_armor', '天葬法袍', 'armor', 'mdef', 'maxHp', 'necro'], ['nether_scythe_cloak', '天魂披肩', 'cloak', 'maxHp', 'dodge', 'necro'], ['nether_scythe_shoes', '天渡履', 'shoes', 'speed', 'mdef', 'necro'],
  // 曙光聖衛、裂空拳聖的天裝（2026-12-02）。聖騎士可以配盾，所以第五件是盾牌（和劍士的天裝一樣）。
  ['dawn_hammer', '天罰戰錘', 'weapon', 'atk', 'atkSpeed', 'paladin'], ['dawn_hammer_shield', '天佑聖盾', 'shield', 'shield', 'def', 'paladin'],
  ['dawn_hammer_head1', '天光額冠', 'head1', 'crit', 'critDmg', 'paladin'], ['dawn_hammer_armor', '天聖鎧', 'armor', 'def', 'maxHp', 'paladin'], ['dawn_hammer_cloak', '天祈披風', 'cloak', 'maxHp', 'dodge', 'paladin'],
  ['vajra_knuckle', '天剛拳套', 'weapon', 'atk', 'atkSpeed', 'monk'], ['vajra_knuckle_head1', '天鬥額帶', 'head1', 'crit', 'critDmg', 'monk'],
  ['vajra_knuckle_armor', '天武道服', 'armor', 'dodge', 'maxHp', 'monk'], ['vajra_knuckle_cloak', '天風披巾', 'cloak', 'maxHp', 'speed', 'monk'], ['vajra_knuckle_shoes', '天躍武靴', 'shoes', 'speed', 'dodge', 'monk'],
  // 鐵城守將、萬咒巫祝的天裝（2026-12-02）。重騎士可以配盾，所以第五件是盾牌。
  ['bastion_lance', '天衛騎槍', 'weapon', 'atk', 'maxHp', 'knight'], ['bastion_lance_shield', '天壁重盾', 'shield', 'shield', 'def', 'knight'],
  ['bastion_lance_head1', '天城頭盔', 'head1', 'def', 'maxHp', 'knight'], ['bastion_lance_armor', '天鋼重鎧', 'armor', 'def', 'maxHp', 'knight'], ['bastion_lance_cloak', '天守披風', 'cloak', 'maxHp', 'mdef', 'knight'],
  ['doom_talisman', '天禍靈符', 'weapon', 'atk', 'cast', 'warlock'], ['doom_talisman_head1', '天巫冠', 'head1', 'crit', 'critDmg', 'warlock'],
  ['doom_talisman_armor', '天咒法袍', 'armor', 'mdef', 'maxHp', 'warlock'], ['doom_talisman_cloak', '天穢披肩', 'cloak', 'maxHp', 'dodge', 'warlock'], ['doom_talisman_shoes', '天厄履', 'shoes', 'speed', 'mdef', 'warlock'],
  // 千面大盜、精工總技師的天裝（2026-12-02）
  ['star_hook', '天星鉤刃', 'weapon', 'atk', 'atkSpeed', 'thief'], ['star_hook_head1', '天羽禮帽', 'head1', 'crit', 'critDmg', 'thief'],
  ['star_hook_armor', '天盜夜衣', 'armor', 'dodge', 'maxHp', 'thief'], ['star_hook_cloak', '天幻披風', 'cloak', 'maxHp', 'dodge', 'thief'], ['star_hook_shoes', '天輕靴', 'shoes', 'speed', 'dodge', 'thief'],
  // 雙極劍魔的天裝（2026-12-02）
  ['abyss_runeblade', '天魔之劍', 'weapon', 'atk', 'atkSpeed', 'spellblade'], ['abyss_runeblade_head1', '天紋額冠', 'head1', 'crit', 'critDmg', 'spellblade'],
  ['abyss_runeblade_armor', '天符鎧', 'armor', 'def', 'maxHp', 'spellblade'], ['abyss_runeblade_cloak', '天極披風', 'cloak', 'maxHp', 'mdef', 'spellblade'], ['abyss_runeblade_shoes', '天界靴', 'shoes', 'speed', 'mdef', 'spellblade'],
  ['astral_gun', '天工銃', 'weapon', 'atk', 'cast', 'engineer'], ['astral_gun_head1', '天鏡護目鏡', 'head1', 'crit', 'critDmg', 'engineer'],
  ['astral_gun_armor', '天械工裝', 'armor', 'def', 'maxHp', 'engineer'], ['astral_gun_cloak', '天樞背包', 'cloak', 'maxHp', 'mdef', 'engineer'], ['astral_gun_shoes', '天輪靴', 'shoes', 'speed', 'mdef', 'engineer'],
].map(a => ({ id: a[0], name: a[1], type: a[2], stat: a[3], extra: a[4], icon: `equip_${a[0]}.webp`, job3: true, cls: a[5] || 'swordsman', power: SAINT_POWER }));
for (const b of SAINT_BASES) BASE_BY_ID[b.id] = b;
const SAINT_SET = [[2, { phys: 0.08, magic: 0.08 }, '所有傷害 +8%'], [4, { critDmg: 0.25, atkSpeed: 0.08 }, '爆擊傷害 +25%、攻擊速度 +8%']];
// 武器類別：每個職業只能拿合理的幾種。劍士（含劍豪、破軍劍客）：匕首、單手劍、單手鈍器；盾牌另外算，可拿可不拿。
// 其他職業的武器劍士不能裝備，但一樣會掉（掉落完全隨機），可以留著或分解。
const WEAPON_TYPE = { iron_sword: 'sword', saint_blade: 'sword', sky_bow: 'bow', star_staff: 'staff', umbra_fang: 'dagger', void_katana: 'katana', epoch_tome: 'tome', rift_axe: 'axe', nether_scythe: 'scythe', dawn_hammer: 'mace', vajra_knuckle: 'knuckle', bastion_lance: 'spear', doom_talisman: 'talisman', star_hook: 'throwing', astral_gun: 'gun', abyss_runeblade: 'runeblade', wand: 'wand', dagger: 'dagger', mace: 'mace', oak_staff: 'staff', bow: 'bow', katana: 'katana', battle_axe: 'axe', greatsword: 'greatsword',
  spear: 'spear', katar: 'katar', knuckle: 'knuckle', shuriken: 'throwing', tome: 'tome', scythe: 'scythe', talisman: 'talisman', runeblade: 'runeblade', gun: 'gun',
  // 第二種樣式（2026-12-03）：每個類別各一種
  scimitar: 'sword', stiletto: 'dagger', morningstar: 'mace', crystal_staff: 'staff', scepter: 'wand', longbow: 'bow', odachi: 'katana', halberd: 'axe', sawblade: 'greatsword', trident: 'spear',
  claw: 'katar', cestus: 'knuckle', sickle: 'throwing', grimoire: 'tome', bone_scythe: 'scythe', prayer_beads: 'talisman', rune_rapier: 'runeblade', revolver: 'gun' };
const WT_NAME = { sword: '單手劍', dagger: '匕首', mace: '單手鈍器', staff: '雙手杖', wand: '單手杖', bow: '弓', katana: '太刀', axe: '雙手斧', greatsword: '雙手劍', spear: '長槍', katar: '拳刃', knuckle: '拳套',
  throwing: '鉤刃', tome: '魔導書', scythe: '鐮刀', talisman: '咒符', runeblade: '魔劍', gun: '槍械' };
// 十五個職業各自能拿的武器類別，以及能不能拿盾牌。防具（頭部、護甲、披肩、鞋子）和飾品不限職業。
const CLASS_GEAR = {
  swordsman: { name: '劍士', weapons: ['dagger', 'sword', 'mace'], shield: true },
  bladesaint: { name: '劍聖', weapons: ['katana', 'sword'], shield: false },
  berserker: { name: '狂戰士', weapons: ['axe', 'greatsword'], shield: false },
  knight: { name: '重騎士', weapons: ['spear', 'mace'], shield: true },
  paladin: { name: '聖騎士', weapons: ['mace', 'sword'], shield: true },
  assassin: { name: '刺客', weapons: ['dagger', 'katar'], shield: true, dual: 'dagger' },   // 左手可以拿盾，也可以拿第二把匕首（雙持，副手攻擊力算 50%）；拿拳刃（雙手）時都不行
  monk: { name: '武鬥家', weapons: ['knuckle'], shield: false },
  ranger: { name: '遊俠', weapons: ['bow', 'dagger'], shield: false },
  thief: { name: '盜賊', weapons: ['throwing', 'dagger'], shield: true, dual: 'throwing' },   // 主武器鉤刃可以雙持
  mage: { name: '法師', weapons: ['wand', 'staff', 'tome'], shield: true },   // 單手杖、魔導書可以配盾；雙手杖不行
  chrono: { name: '時空法師', weapons: ['tome', 'staff', 'wand'], shield: true },   // 和法師同規則：雙手杖不能配盾
  necro: { name: '死靈法師', weapons: ['scythe', 'staff'], shield: false },
  warlock: { name: '咒術師', weapons: ['talisman', 'tome'], shield: false },
  spellblade: { name: '魔劍士', weapons: ['runeblade', 'sword'], shield: false },
  engineer: { name: '機械師', weapons: ['gun', 'mace'], shield: false },
};
// 哪些職業能用這件裝備；回傳 null 表示不限職業。
function gearClasses(baseId) {
  const b = BASE_BY_ID[baseId]; if (!b) return null;
  if (b.type === 'weapon') return Object.keys(CLASS_GEAR).filter(c => CLASS_GEAR[c].weapons.includes(WEAPON_TYPE[baseId]));
  if (b.type === 'shield') return Object.keys(CLASS_GEAR).filter(c => CLASS_GEAR[c].shield);
  return null;
}
function weaponType(it) { return WEAPON_TYPE[it.base] || ''; }
function weaponOk(it, cls) { const cs = gearClasses(it.base); return !cs || cs.includes(cls && CLASS_DEF[cls] ? cls : heroClass()); }   // 這個職業能不能用（武器看類別、盾牌看職業；其他不限）
function rankOk(it) { return jobTier() >= itemRank(it) - 1; }   // 二轉裝備要二轉、三轉裝備要三轉
// 單手、雙手（2026-12-01）：雙手武器不能配盾。穿上雙手武器會自動卸下盾牌；拿著雙手武器時盾牌穿不上去。
// 雙手杖因為不能配盾，攻擊力是單手武器的 1.25 倍。
// 有特性的雙手杖（水晶杖）兩條規則相乘：1.25 × 0.8 = 1.0 倍，不然會同時拿到 1.25 倍攻擊力和特性。
for (const _b of EQUIP_BASES.concat(SAINT_BASES)) if (WEAPON_TYPE[_b.id] === 'staff') _b.apower = 1.25 * (_b.apower || 1);
function twoHanded(it) { return !!it && BASE_BY_ID[it.base].type === 'weapon' && TWO_HAND.includes(weaponType(it)); }
function twoHandWorn() { return twoHanded(findItem(SAVE.equipped.weapon)); }
function shieldBlocked(it) { return BASE_BY_ID[it.base].type === 'shield' && twoHandWorn(); }
function wearable(it) { return !shieldBlocked(it) && weaponOk(it) && rankOk(it) && (!BASE_BY_ID[it.base].job3 || (!!SAVE.job3 && BASE_BY_ID[it.base].cls === heroClass())); }
// 雙持（2026-12-01）：刺客（匕首）、盜賊（鉤刃）的左手那一格可以放盾牌，也可以放第二把主武器，二選一。
// 副手那把的攻擊力只算 50%，附加屬性與卡片照算全額。拿雙手武器時左手不能放東西。
const OFFHAND_ATK = 0.5;
function dualType() { const g = CLASS_GEAR[heroClass()]; return (g && g.dual) || null; }
function offhandOk(it) { return !!it && BASE_BY_ID[it.base].type === 'weapon' && weaponType(it) === dualType() && wearable(it); }
function isOffhand(it) { return !!it && SAVE.equipped.shield === it.uid && BASE_BY_ID[it.base].type === 'weapon'; }
// 整理兩隻手：雙手武器 → 左手清空；左手放的武器不合規定 → 卸下；右手空著、左手有武器 → 換到右手。穿脫之後都要叫一次。
function fixHands() {
  const w = findItem(SAVE.equipped.weapon), o = findItem(SAVE.equipped.shield);
  if (w && twoHanded(w)) { delete SAVE.equipped.shield; return; }
  if (o && BASE_BY_ID[o.base].type === 'weapon') {
    if (!offhandOk(o)) delete SAVE.equipped.shield;
    else if (!w) { SAVE.equipped.weapon = o.uid; delete SAVE.equipped.shield; }
  }
}
function equipOffhand(it) { const old = slotOf(it.uid); if (old) delete SAVE.equipped[old]; SAVE.equipped.shield = it.uid; fixHands(); }
// 紙娃娃：身上現在拿的武器與盾牌（裝備的種類代號；沒穿就是 null）。
function heroLook() {
  const w = findItem(SAVE.equipped.weapon), s = findItem(SAVE.equipped.shield);
  return { weapon: w ? w.base : null, shield: s ? s.base : null, wr: w ? itemRank(w) : 1, sr: s ? itemRank(s) : 1, g: heroGender() };
}
function saintWorn() { let n = 0; for (const s of SLOTS) { const it = findItem(SAVE.equipped[s.id]); if (it && BASE_BY_ID[it.base].job3 && BASE_BY_ID[it.base].cls === heroClass()) n++; } return n; }
// 專屬數值：那個數值的基準值的六成，跟著階級、品階走（不擲骰）。
function equipExtra(it, refine) { const b = BASE_BY_ID[it.base]; return b.extra ? STATS[b.extra].base * 0.6 * TIER_MULT[it.tier] * Q[it.q].mult * refineMult(it, 'extra', refine) : 0; }
// 十個部位；飾品有兩格。
const SLOTS = [
  { id: 'head1', name: '頭部（上）', type: 'head1' }, { id: 'head2', name: '頭部（中）', type: 'head2' }, { id: 'head3', name: '頭部（下）', type: 'head3' },
  { id: 'armor', name: '護甲', type: 'armor' }, { id: 'weapon', name: '武器', type: 'weapon' }, { id: 'shield', name: '盾牌', type: 'shield' },
  { id: 'cloak', name: '披肩', type: 'cloak' }, { id: 'shoes', name: '鞋子', type: 'shoes' },
  { id: 'acc1', name: '飾品', type: 'acc' }, { id: 'acc2', name: '飾品', type: 'acc' },
];
const TYPE_NAME = { weapon: '武器', shield: '盾牌', head1: '頭部（上）', head2: '頭部（中）', head3: '頭部（下）', armor: '護甲', cloak: '披肩', shoes: '鞋子', acc: '飾品' };
const PREFIX_NAME = { strength: '力量之', constitution: '體質之', agility: '敏捷之', intelligence: '智力之', luck: '幸運之', spirit: '精神之' };

// 裝備的數值是擲出來的，同一種裝備每一件都不一樣：
// - roll：基礎數值的浮動，85% 到 115%。
// - prefixV：前綴的屬性加成，在這個品階上限的一半到上限之間。
// - lines：隨機詞條。品階越高條數越多；每條從 15 種戰鬥數值與 6 項屬性裡抽（不重複、不和基礎數值相同），
//   數值在這個品階上限的 40% 到 100% 之間。p 是擲到幾成，九成以上算極品。
const LINE_COUNT = [0, 1, 2, 3, 4, 5];
const ROLL_MIN = 0.85, ROLL_MAX = 1.15, LINE_MIN = 0.4, FINE_ROLL = 0.9;
function lineMax(k, tier, q) {
  if (k.startsWith('attr:')) return 1 + Math.floor((q + 1) / 2);            // 屬性：+1 到 +4
  return STATS[k].base * 0.5 * TIER_MULT[tier] * (1 + 0.15 * q);            // 戰鬥數值：基準值的一半起跳，隨階級與品階提高（目前掉落與商店擲詞條時階級一律當第 1 階，所以實際只隨品階）
}
function rollLine(k, tier, q) {
  const max = lineMax(k, tier, q);
  if (k.startsWith('attr:')) { const v = 1 + Math.floor(Math.random() * max); return { k, v, p: v / max }; }
  const p = LINE_MIN + Math.random() * (1 - LINE_MIN);
  return { k, v: max * p, p };
}
// ---------- 後綴（2026-12-03）----------
// 稀有以上的裝備會帶「後綴」：有名字、有特殊效果（不只是加數字），名稱接在最後面，例如「力量之鐵劍・烈焰」。
// - 稀有、史詩 1 個，傳說 2 個；普通到精良沒有。
// - 依部位分四個池子：武器（進攻）、盾牌與護甲（防禦）、披肩與鞋子（機動）、頭部與飾品（功能）。
// - 全部各職業都吃得到（不分物理、魔法）。同名後綴穿好幾件只算最強的那一件（見 gearBonus）。
// - 強度也是擲的：p 是擲到幾成（40%～100%），數值在 v[0]～v[1] 之間，史詩再 ×1.1、傳說 ×1.2。
//   inv：數字越小越好（連擊的「每幾下」），品階倍率改成用除的。
// 效果本身寫在 game.js 的「後綴」那一段。
// 2026-12-03 用打關工具量過各後綴實際佔多少傷害、擋多少傷害之後調過一輪：荊棘、守護、疾風、雷鳴調弱，烈焰、獵首、不屈、踏浪調強；
// 荊棘（受傷時反擊身邊敵人）量出來單穿就佔總傷害一成、近戰是遠程的三倍，降數值也壓不下來，換成不造成傷害的「反震」；舊裝備上的荊棘讀檔時自動轉過去。
// 連擊從「必定爆擊」改成「傷害 +50%」（刺客本來就幾乎每下都爆擊，必爆對刺客等於沒效果）。
const AFFIX_COUNT = [0, 0, 0, 1, 1, 2];
const AFFIX_POOL = { weapon: 'weapon', shield: 'guard', armor: 'guard', cloak: 'move', shoes: 'move', head1: 'mind', head2: 'mind', head3: 'mind', acc: 'mind' };
const AFFIX_PROC = { blaze: 0.2, frost: 0.2, thunder: 0.10 }, AFFIX_BURN_TIME = 3, AFFIX_FROST_TIME = 2, AFFIX_LOW_HP = 0.3, AFFIX_UNYIELD_HP = 0.5, AFFIX_GUARD_CD = 20, AFFIX_RECOIL_CD = 4, AFFIX_RECOIL_R = 130, AFFIX_RECOIL_KNOCK = 90, AFFIX_GALE_KILLS = 35, AFFIX_COMBO_BONUS = 0.5, AFFIX_GALE_TIME = 4, AFFIX_SIDE_TIME = 3;
const _ap = v => Math.round(v * 1000) / 10 + '%';
const AFFIX = {
  blaze: { name: '烈焰', pool: 'weapon', v: [0.40, 0.70], color: '#ff7a2c', text: v => `命中有 ${_ap(AFFIX_PROC.blaze)} 機率點燃敵人，${AFFIX_BURN_TIME} 秒內每秒造成那一下傷害的 ${_ap(v)}` },
  frost: { name: '寒霜', pool: 'weapon', v: [0.20, 0.35], color: '#6fc3ff', text: v => `命中有 ${_ap(AFFIX_PROC.frost)} 機率讓敵人緩速 ${_ap(v)}，持續 ${AFFIX_FROST_TIME} 秒` },
  thunder: { name: '雷鳴', pool: 'weapon', v: [0.30, 0.50], color: '#c9a6ff', text: v => `命中有 ${_ap(AFFIX_PROC.thunder)} 機率跳電到附近 2 隻敵人，各造成那一下傷害的 ${_ap(v)}` },
  execute: { name: '處決', pool: 'weapon', v: [0.12, 0.25], color: '#e0453a', text: v => `對生命低於 ${_ap(AFFIX_LOW_HP)} 的敵人，傷害 +${_ap(v)}` },
  hunter: { name: '獵首', pool: 'weapon', v: [0.15, 0.30], color: '#ffc93a', text: v => `對精英、小頭目與首領的傷害 +${_ap(v)}` },
  combo: { name: '連擊', pool: 'weapon', v: [12, 8], int: true, inv: true, color: '#ffe45c', text: v => `每命中 ${v} 次，下一次命中的傷害 +${_ap(AFFIX_COMBO_BONUS)}` },
  recoil: { name: '反震', pool: 'guard', v: [0.6, 1.0], dec: true, color: '#7bbf3a', text: v => `受傷時震退身邊的敵人，並讓牠們暈眩 ${v} 秒（冷卻 ${AFFIX_RECOIL_CD} 秒；對小頭目與首領無效）` },
  unyield: { name: '不屈', pool: 'guard', v: [0.12, 0.25], color: '#ff9a4a', text: v => `生命低於 ${_ap(AFFIX_UNYIELD_HP)} 時，受到的傷害 -${_ap(v)}` },
  guard: { name: '守護', pool: 'guard', v: [0.05, 0.10], color: '#7fd0ff', text: v => `受傷後得到最大生命 ${_ap(v)} 的護盾（冷卻 ${AFFIX_GUARD_CD} 秒）` },
  revive: { name: '甦生', pool: 'guard', v: [0.20, 0.40], color: '#fff0a8', text: v => `每場一次：生命歸零時不會倒下，回復 ${_ap(v)} 生命` },
  gale: { name: '疾風', pool: 'move', v: [0.10, 0.18], color: '#9be07b', text: v => `每擊殺 ${AFFIX_GALE_KILLS} 隻敵人，移動速度 +${_ap(v)}，持續 ${AFFIX_GALE_TIME} 秒` },
  sidestep: { name: '閃身', pool: 'move', v: [0.10, 0.20], color: '#c58bff', text: v => `迴避成功後 ${AFFIX_SIDE_TIME} 秒內，傷害 +${_ap(v)}` },
  scavenge: { name: '拾荒', pool: 'move', v: [0.20, 0.40], color: '#d8b46a', text: v => `拾取範圍 +${_ap(v)}` },
  stride: { name: '踏浪', pool: 'move', v: [1.0, 2.0], dec: true, color: '#6fe0c0', text: v => `移動中每秒多回復 ${v} 生命` },
  greed: { name: '貪婪', pool: 'mind', v: [0.10, 0.20], color: '#ffd23a', text: v => `撿到的金幣 +${_ap(v)}` },
  learned: { name: '博學', pool: 'mind', v: [0.04, 0.08], color: '#8fd0ff', text: v => `獲得的經驗 +${_ap(v)}` },
  charge: { name: '蓄能', pool: 'mind', v: [0.03, 0.06], color: '#b9a0ff', text: v => `技能冷卻 -${_ap(v)}` },
  lucky: { name: '幸運星', pool: 'mind', v: [0.05, 0.10], color: '#ffe680', text: v => `掉落的裝備有 ${_ap(v)} 機率品階提高一階` },
};
function rollAffixes(q, type) {
  const pool = Object.keys(AFFIX).filter(id => AFFIX[id].pool === AFFIX_POOL[type]), out = [];
  for (let n = 0; n < (AFFIX_COUNT[q] || 0) && pool.length; n++) out.push({ id: pool.splice(Math.floor(Math.random() * pool.length), 1)[0], p: LINE_MIN + Math.random() * (1 - LINE_MIN) });
  return out;
}
// 這件裝備上某個後綴實際的數值。
function affixValue(it, a) {
  const d = AFFIX[a.id], m = 1 + 0.1 * Math.max(0, it.q - 3), raw = d.v[0] + (d.v[1] - d.v[0]) * a.p, v = d.inv ? raw / m : raw * m;
  return d.int ? Math.round(v) : d.dec ? Math.round(v * 100) / 100 : v;
}
function affixBetter(id, a, b) { return AFFIX[id].inv ? a < b : a > b; }
function itemAffixes(it) { return Array.isArray(it.afx) ? it.afx.filter(a => AFFIX[a.id]) : []; }

// 卡槽數量每件裝備各自擲骰（2026-11-29）：品階越高，範圍越高。武器最多 4 個，其餘部位最多 2 個。
// 原本是每個品階固定的數量（Q 裡的 slots：0、1、1、2、2、2）；那個數字現在只用在舊存檔的裝備上。
// 每一列是普通、優良、精良、稀有、史詩、傳說各自的最少與最多。
const SLOT_RANGE_WEAPON = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]];
const SLOT_RANGE_OTHER = [[0, 1], [0, 1], [0, 2], [1, 2], [1, 2], [2, 2]];
function slotMax(type) { return type === 'weapon' ? 4 : 2; }
function rollSlots(q, type) { const t = type === 'weapon' ? SLOT_RANGE_WEAPON : SLOT_RANGE_OTHER, r = t[q] || t[0]; return r[0] + Math.floor(Math.random() * (r[1] - r[0] + 1)); }
function itemSlots(it) { return typeof it.slots === 'number' ? it.slots : Q[it.q].slots; }
function rollEquip(minQ) {
  let r = Math.random(), q = 0;
  for (let i = 0; i < Q.length; i++) { r -= Q[i].p; if (r < 0) { q = i; break; } }
  q = Math.max(q, minQ || 0);
  const base = EQUIP_BASES[Math.floor(Math.random() * EQUIP_BASES.length)];   // 全部種類完全隨機，不偏向目前的職業
  const it = { base: base.id, tier: 1, q, prefix: '', prefixV: 0, roll: ROLL_MIN + Math.random() * (ROLL_MAX - ROLL_MIN), lines: [], refine: 0, cards: [], slots: rollSlots(q, base.type) };
  if (Q[q].prefix) {
    const ks = Object.keys(PREFIX_NAME); it.prefix = ks[Math.floor(Math.random() * ks.length)];
    const lo = Math.ceil(Q[q].prefix / 2); it.prefixV = lo + Math.floor(Math.random() * (Q[q].prefix - lo + 1));
  }
  // 詞條池：戰鬥數值各 1 份、屬性各半份；抽過的不再抽，也不抽和前綴相同的屬性。
  const pool = LINE_STATS.filter(k => k !== base.stat && k !== STAT_MERGE[base.stat] && k !== base.trait && k !== STAT_MERGE[base.trait]).map(k => [k, 1])
    .concat(Object.keys(PREFIX_NAME).filter(k => k !== it.prefix).map(k => ['attr:' + k, 0.5]));
  for (let n = 0; n < LINE_COUNT[q] && pool.length; n++) {
    let t = Math.random() * pool.reduce((a, x) => a + x[1], 0), idx = 0;
    while (idx < pool.length - 1 && (t -= pool[idx][1]) > 0) idx++;
    it.lines.push(rollLine(pool.splice(idx, 1)[0][0], it.tier, q));
  }
  it.afx = rollAffixes(q, base.type);
  return it;
}
// 舊存檔裡的裝備沒有擲骰的欄位：補成「剛好擲在中間」的樣子，原本的固有詞條轉成一條詞條。
function normalizeItem(it) {
  if (typeof it.roll !== 'number') it.roll = 1;
  if (typeof it.prefixV !== 'number') it.prefixV = it.prefix ? Q[it.q].prefix : 0;
  if (!Array.isArray(it.lines)) {
    it.lines = [];
    if (it.affix && STATS[it.affix]) it.lines.push({ k: it.affix, v: STATS[it.affix].base * 0.5 * Q[it.q].mult, p: 0.8 });
  }
  delete it.affix;
  it.rank = itemRank(it);
  // 舊裝備上單一系的詞條（物理傷害、魔法傷害、攻擊速度、吟唱速度）換成各職業通用的；換完同一種有兩條的留比較高的那條。
  const seenK = {};
  it.lines = it.lines.map(l => STAT_MERGE[l.k] ? Object.assign({}, l, { k: STAT_MERGE[l.k] }) : l).sort((a, b) => b.v - a.v).filter(l => !STAT_SPLIT[l.k] || !seenK[l.k] && (seenK[l.k] = 1));
  if (!Array.isArray(it.cards)) it.cards = [];
  // 後綴（2026-12-03）之前掉的裝備：稀有以上的補擲一次，不然舊裝備會直接被新掉的比下去。
  if (Array.isArray(it.afx)) for (const a of it.afx) if (a.id === 'thorns') a.id = 'recoil';   // 荊棘換成反震（擲到幾成照舊）
  it.afx = Array.isArray(it.afx) ? itemAffixes(it) : rollAffixes(it.q, BASE_BY_ID[it.base].type);
  // 卡槽改成隨機之前掉的裝備：維持當時那個品階固定的數量（已經插著的卡不會被擠掉）。
  if (typeof it.slots !== 'number') it.slots = Math.max(Q[it.q].slots, it.cards.length);
  it.slots = Math.min(slotMax(BASE_BY_ID[it.base].type), Math.max(0, Math.round(it.slots)));   // 武器最多 4 個，其餘最多 2 個
  return it;
}
function equipName(it) { return (it.refine ? `+${it.refine} ` : '') + (it.prefix ? PREFIX_NAME[it.prefix] : '') + baseName(it) + itemAffixes(it).map(a => '・' + (a.fz || AFFIX[a.id].name)).join(''); }
// 基礎數值 = 基準值 × 階級 × 品階 × 這一件擲到的浮動 × 精煉（每 +1 多 5%）。
function equipBaseValue(it, refine) {
  const b = BASE_BY_ID[it.base];
  return STATS[b.stat].base * (b.power || 1) * (b.apower || 1) * RANK_POWER[itemRank(it) - 1] * TIER_MULT[it.tier] * Q[it.q].mult * it.roll * (1 + 0.05 * (refine === undefined ? it.refine : refine));
}
function lineText(l) { return l.k.startsWith('attr:') ? `${ATTR_NAMES[l.k.slice(5)]} +${l.v}` : statText(l.k, l.v); }
// 裝備分數：基礎分數跟著基礎數值的浮動走，每條詞條依擲到幾成給 1 到 4 分。
function equipScore(it) {
  return Math.round(10 * it.tier * Q[it.q].mult * it.roll * (BASE_BY_ID[it.base].power || 1) * RANK_POWER[itemRank(it) - 1] + it.lines.reduce((a, l) => a + 1 + 3 * l.p, 0) + itemAffixes(it).reduce((a, x) => a + 4 + 6 * x.p + (x.fz ? 12 : 0), 0) + it.refine * 2 + it.cards.length * 5);
}
// 一件裝備的說明：第一行是基礎數值，接著是前綴，然後是隨機詞條（極品加上 ★）。
function equipLines(it) {
  const rollPct = Math.round((it.roll - ROLL_MIN) / (ROLL_MAX - ROLL_MIN) * 100);
  const lines = [`<b>${statText(BASE_BY_ID[it.base].stat, equipBaseValue(it))}</b><small class="rollp">基礎・擲到 ${rollPct}%</small>`];
  const sb = BASE_BY_ID[it.base];
  if (sb.trait) lines.push(`${statText(sb.trait, equipTrait(it))}<small class="rollp">武器特性</small>`);
  if (sb.extra) lines.push(`<b style="color:#b8860b">${statText(sb.extra, equipExtra(it))}</b><small class="rollp">${CLASS_DEF[sb.cls].tiers[2]}專屬</small>`);
  if (it.prefix) lines.push(`${ATTR_NAMES[it.prefix]} +${it.prefixV}<small class="rollp">前綴</small>`);
  for (const l of itemLines(it)) lines.push(`<span class="${l.p >= FINE_ROLL ? 'fine' : ''}">${l.p >= FINE_ROLL ? '★ ' : ''}${lineText(l)}</span><small class="rollp">${Math.round(l.p * 100)}%</small>`);
  for (const a of itemAffixes(it)) lines.push(`<span class="afx"><b style="background:${AFFIX[a.id].color};color:#2a1d0a;padding:0 6px;border-radius:5px;border:1.5px solid #2a1d0a">◆ ${AFFIX[a.id].name}</b> ${AFFIX[a.id].text(affixValue(it, a))}</span><small class="rollp">後綴・${Math.round(a.p * 100)}%</small>`, ...(a.fz ? [`<span class="afx fzl"><b style="background:linear-gradient(90deg,${AFFIX[a.id].color},${(AFFIX[a.fz2] || AFFIX[a.id]).color});color:#2a1d0a;padding:0 6px;border-radius:5px;border:1.5px solid #2a1d0a">★ ${a.fz}</b> ${fuseOf(a.id, a.fz2 || a.id).text}</span><small class="rollp">合成</small>`, ...(AFFIX[a.fz2] && a.fz2 !== a.id ? [`<span class="afx" style="opacity:.8">並帶有「${AFFIX[a.fz2].name}」：${AFFIX[a.fz2].text(affixValue(it, { id: a.fz2, p: 0 }))}</span><small class="rollp">最低值</small>`] : [])] : []));
  if (sb.job3) {
    const n = saintWorn();
    lines.push(`<span style="color:#b8860b">天裝套裝（目前穿 ${n} 件）</span><small class="rollp">${SAVE.job3 ? '' : '三轉後才能穿'}</small>`);
    for (const st of SAINT_SET) lines.push(`<span style="${n >= st[0] ? 'color:#3a7d22' : 'opacity:.6'}">${st[0]} 件：${st[2]}</span>`);
  }
  return lines;
}
function findItem(uid) { return SAVE.bag.find(i => i.uid === uid); }
function slotOf(uid) { for (const s in SAVE.equipped) if (SAVE.equipped[s] === uid) return s; return ''; }
// 穿上：飾品先找空的那一格，都滿了就換掉第一格。
function equipItem(it) {
  const type = BASE_BY_ID[it.base].type;
  let slot = SLOTS.filter(s => s.type === type).map(s => s.id);
  slot = slot.find(s => !findItem(SAVE.equipped[s])) || slot[0];
  if (type === 'weapon' && SAVE.equipped.shield === it.uid) delete SAVE.equipped.shield;   // 原本拿在左手的那一把換到右手
  SAVE.equipped[slot] = it.uid;
  fixHands();   // 雙手武器：左手自動清空
}
function salvageValue(it) { return Q[it.q].salvage * it.tier; }
// ---------- 商人（2026-11-30） ----------
// 賣給商人：金幣比分解多五成，但拿不到精煉石（分解稀有以上的裝備會多 1 顆）。插著的卡片會先退回卡片匣。
const SELL_MULT = 1.5, BUY_MULT = 10, STONE_PRICE = 150, SHOP_SIZE = 8, SHOP_HOURS = 6;
function sellValue(it) { return Math.round(salvageValue(it) * SELL_MULT * RANK_POWER[itemRank(it) - 1] * (1 + 0.1 * it.refine)); }
function sellItem(it) {
  if (slotOf(it.uid)) return 0;   // 穿在身上的不能賣
  const v = sellValue(it);
  for (const c of it.cards) SAVE.cards[c] = (SAVE.cards[c] || 0) + 1;
  SAVE.gold += v; SAVE.bag.splice(SAVE.bag.indexOf(it), 1);
  return v;
}
function buyPrice(it) { return Math.round(salvageValue(it) * BUY_MULT * RANK_POWER[itemRank(it) - 1] * (1 + 0.12 * it.lines.length)); }
// 商人的裝備每 6 小時換一批，從當地時間 00:00 起算（00:00、06:00、12:00、18:00）。
// 同一個時段裡不管開幾次都是同一批：用時段編號當亂數種子，把產生裝備時用到的 Math.random 暫時換掉。
function shopPeriod(now) {
  const d = new Date(now === undefined ? Date.now() : now), day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const span = SHOP_HOURS * 3600000, idx = Math.floor((d.getTime() - day) / span);
  return { id: Math.round(day / span) * 4 + idx, next: day + (idx + 1) * span, from: day + idx * span };
}
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// 貨色跟著進度走：最高打到第幾關，就賣到第幾階（還沒通關任何一關時賣第 1 階）。
function shopTier() { return SAVE.cleared5 ? 6 : SAVE.cleared4 ? 5 : SAVE.cleared3 ? 4 : SAVE.cleared2 ? 3 : SAVE.cleared ? 2 : 1; }
function shopStock() {
  const per = shopPeriod(), tier = shopTier(), keep = Math.random, list = [];
  Math.random = seeded(per.id * 7919 + tier * 104729);
  try {
    for (let i = 0; i < SHOP_SIZE; i++) {
      const it = rollEquip(i === 0 ? 3 : i < 3 ? 2 : 0);   // 第一件至少稀有，再兩件至少精良，其餘隨機
      it.tier = tier; it.rank = rollRank(tier); it.shopIdx = i;
      list.push(it);
    }
  } finally { Math.random = keep; }
  if (!SAVE.shop || SAVE.shop.id !== per.id || SAVE.shop.tier !== tier) SAVE.shop = { id: per.id, tier, bought: [] };
  return { per, list };
}
function shopBuy(idx) {
  const { list } = shopStock(), it = list[idx];
  if (!it || SAVE.shop.bought.includes(idx)) return '賣完了';
  if (SAVE.bag.length >= BAG_CAP) return '背包滿了';
  const price = buyPrice(it);
  if (SAVE.gold < price) return '金幣不夠';
  SAVE.gold -= price; SAVE.shop.bought.push(idx);
  delete it.shopIdx; it.uid = SAVE.uid++; it.isNew = true; SAVE.bag.push(it);
  return 'ok';
}
function buyStones(n) { const price = STONE_PRICE * n; if (SAVE.gold < price) return '金幣不夠'; SAVE.gold -= price; SAVE.stones += n; return 'ok'; }
function salvageItem(it) {
  const s = slotOf(it.uid); if (s) delete SAVE.equipped[s];
  for (const c of it.cards) SAVE.cards[c] = (SAVE.cards[c] || 0) + 1;   // 插著的卡片退回背包
  SAVE.gold += salvageValue(it);
  if (it.q >= 3) SAVE.stones++;   // 稀有以上另外得到 1 顆精煉石
  SAVE.bag.splice(SAVE.bag.indexOf(it), 1);
}

// ---------- 精煉（GDD §7.5） ----------
const REFINE_RATE = [1, 1, 1, 1, 0.8, 0.65, 0.5, 0.4, 0.3, 0.2];
// 精煉強化（2026-12-04）：每 +1 除了基礎數值 +5%（原本就有），還會輪流強化這件裝備自己的一條屬性 +10%。
// 輪到哪一條是照裝備身上的順序排的：先是掉落時隨機擲出的數值詞條，再來是武器特性、專屬詞條；輪完一圈再從頭。
// 每件裝備擲到的詞條都不一樣，所以每件的強化路線也不一樣。屬性點的詞條（力量 +3 這種）與前綴、後綴不會被強化。
// 強化幅度直接從精煉等級算出來，不另外存檔：精煉失敗退 1 級，最後那一次強化也跟著退掉。
const REFINE_LINE = 0.10;
function refineSlots(it) {
  const b = BASE_BY_ID[it.base], out = [];
  it.lines.forEach((l, i) => { if (!l.k.startsWith('attr:')) out.push(i); });
  if (b.trait) out.push('trait');
  if (b.extra) out.push('extra');
  return out;
}
function refineTarget(it, lv) { const s = refineSlots(it); return s.length ? s[(lv - 1) % s.length] : null; }   // 敲到 +lv 的那一下強化哪一條
function refineHits(it, slot, refine) {
  const s = refineSlots(it), n = refine === undefined ? it.refine || 0 : refine, i = s.indexOf(slot);
  return i < 0 || !n ? 0 : Math.floor(n / s.length) + (n % s.length > i ? 1 : 0);
}
function refineMult(it, slot, refine) { return 1 + REFINE_LINE * refineHits(it, slot, refine); }
// 這件裝備的詞條（已經算進精煉強化）。要讀詞條的數值一律走這裡，不要直接讀 it.lines。
function itemLines(it, refine) { return it.lines.map((l, i) => l.k.startsWith('attr:') ? l : { k: l.k, v: l.v * refineMult(it, i, refine), p: l.p }); }
function refineSlotText(it, slot, refine) {
  const b = BASE_BY_ID[it.base];
  return slot === 'trait' ? statText(b.trait, equipTrait(it, refine)) : slot === 'extra' ? statText(b.extra, equipExtra(it, refine)) : lineText(itemLines(it, refine)[slot]);
}
function refineCost(it) { return 50 * (it.refine + 1); }
// 回傳 'ok'、'fail'，或不能精煉的原因。失敗退 1 級，最低退到 +4；裝備與卡片不會損毀。
function refineItem(it, feed) {
  if (it.refine >= 10) return '已經是 +10';
  if (SAVE.gold < refineCost(it)) return '金幣不夠';
  if (SAVE.stones < 1) return '沒有精煉石';
  const mats = REFINE_RATE[it.refine] >= 1 ? [] : feedList(it, feed), reso = resoSum(it, feed), rate = refineRate(it, feed);   // 共鳴精煉（規則在 fuse.js）
  SAVE.gold -= refineCost(it); SAVE.stones--;
  for (const x of mats) eatItem(x);
  if (Math.random() < rate) { it.refine++; return 'ok'; }
  if (reso >= RESO_SAFE) return 'safe';   // 共鳴夠高：失敗不退級
  it.refine = Math.max(Math.min(it.refine, 4), it.refine - 1);
  return 'fail';
}

// ---------- 卡片（GDD §7.4、stages.md 第 1 關） ----------
const CARDS = {
  mossball: { name: '苔蘚球卡', slot: 'armor', fx: { maxHp: 15 } },
  flea: { name: '鬃毛跳蚤卡', slot: 'shoes', fx: { speed: 0.03 } },
  tick: { name: '甲殼蜱卡', slot: 'shield', fx: { def: 4 } },
  sporecap: { name: '孢子蕈卡', slot: 'head', fx: { mdef: 4 } },
  bloater: { name: '脹氣蟲卡', slot: 'weapon', fx: { critDmg: 0.12 } },
  molter: { name: '蛻皮蟲卡', slot: 'cloak', fx: { regen: 0.3 } },
  horn_king: { name: '蝕角獸王卡', slot: 'armor', fx: { phys: 0.05, magic: 0.05, maxHp: 20 }, boss: true },
  // 小頭目卡（2026-11-29 新增，原本小頭目沒有卡）：每張兩個數值，強度在一般卡和首領卡之間，擊敗小頭目時 5% 掉落。
  tick_king: { name: '巨蜱王卡', slot: 'shield', fx: { def: 5, maxHp: 10 }, mini: true },
  spore_tree: { name: '孢子母樹卡', slot: 'cloak', fx: { regen: 0.4, maxHp: 10 }, mini: true },
  rift_lizard: { name: '裂鱗巨蜥卡', slot: 'shoes', fx: { speed: 0.04, dodge: 0.01 }, mini: true },
  crystal_queen: { name: '晶甲女王卡', slot: 'shield', fx: { shield: 14, def: 3 }, mini: true },
  choke_mist: { name: '窒息之霧卡', slot: 'cloak', fx: { dodge: 0.03, mdef: 4 }, mini: true },
  wind_singer: { name: '風洞歌者卡', slot: 'acc', fx: { atkSpeed: 0.05, cast: 0.05, crit: 0.01 }, mini: true },
  clot_general: { name: '凝血將軍卡', slot: 'armor', fx: { maxHp: 30, regen: 0.3 }, mini: true },
  guard_captain: { name: '白衛隊長卡', slot: 'weapon', fx: { phys: 0.06, magic: 0.06, crit: 0.02 }, mini: true },
  crab_empress: { name: '骸蟹女皇卡', slot: 'shoes', fx: { speed: 0.05, def: 5 }, mini: true },
  marrow_sage: { name: '髓液賢者卡', slot: 'head', fx: { crit: 0.04, critDmg: 0.10 }, mini: true },
  left_heart: { name: '左心之主卡', slot: 'weapon', fx: { phys: 0.07, magic: 0.07, lifesteal: 0.008 }, mini: true },
  right_heart: { name: '右心之主卡', slot: 'armor', fx: { maxHp: 45, def: 6 }, mini: true },
  // 第 2 關：鱗片峽谷（數值照 stages.md）
  scale_ant: { name: '鱗屑蟻卡', slot: 'weapon', fx: { phys: 0.04, magic: 0.04 } },
  gale_lizard: { name: '峽風蜥卡', slot: 'acc', fx: { atkSpeed: 0.04, cast: 0.04 } },
  crystal_crab: { name: '晶殼蟹卡', slot: 'shield', fx: { shield: 12 } },
  quill_worm: { name: '刺鱗蟲卡', slot: 'head', fx: { crit: 0.02 } },
  shard_bomber: { name: '晶爆蟲卡', slot: 'acc', fx: { drop: 0.05 } },
  burrow_worm: { name: '鑽鱗蟲卡', slot: 'cloak', fx: { dodge: 0.02 } },
  flayer: { name: '剝鱗者卡', slot: 'weapon', fx: { atkSpeed: 0.06, cast: 0.06, crit: 0.03 }, boss: true },
  // 第 3 關：肺之風洞。原本照 stages.md 有吟唱速度這類單一系的數值，已改成各職業通用的（見 fxLines）；以下是改之前留下的註解：留給之後的法系職業用的。
  air_sac: { name: '氣囊浮游卡', slot: 'armor', fx: { maxHp: 22 } },
  swift_bat: { name: '風刃燕蝠卡', slot: 'shoes', fx: { speed: 0.045 } },
  slime_blob: { name: '黏液塊卡', slot: 'shield', fx: { mdef: 6 } },
  mist_worm: { name: '噴霧管蟲卡', slot: 'head', fx: { atkSpeed: 0.05, cast: 0.05 } },
  burst_sac: { name: '氣爆囊卡', slot: 'weapon', fx: { critDmg: 0.18 } },
  echo_moth: { name: '共鳴蛾卡', slot: 'acc', fx: { 'attr:luck': 2 } },
  wheeze_queen: { name: '喘鳴女王卡', slot: 'head', fx: { atkSpeed: 0.07, cast: 0.07, phys: 0.05, magic: 0.05 }, boss: true },
  // 第 4 關：血脈運河（數值照 stages.md）
  red_cell: { name: '赤球卡', slot: 'weapon', fx: { lifesteal: 0.01 } },
  leech: { name: '血蛭卡', slot: 'acc', fx: { atkSpeed: 0.06, cast: 0.06 } },
  clot_giant: { name: '凝塊巨人卡', slot: 'shield', fx: { def: 6 } },
  white_guard: { name: '白衛兵卡', slot: 'head', fx: { phys: 0.06, magic: 0.06 } },
  pustule: { name: '膿皰卡', slot: 'acc', fx: { drop: 0.075 } },
  transfuser: { name: '輸血蟲卡', slot: 'cloak', fx: { regen: 0.45 } },
  crimson_lord: { name: '赤潮君主卡', slot: 'armor', fx: { lifesteal: 0.015, maxHp: 40 }, boss: true },
  // 第 5 關：骨骸聖堂（數值照 stages.md）
  bone_mite: { name: '骨屑蟲卡', slot: 'weapon', fx: { phys: 0.08, magic: 0.08 } },
  marrow_bat: { name: '髓蝠卡', slot: 'cloak', fx: { dodge: 0.04 } },
  rib_guard: { name: '肋骨衛士卡', slot: 'shield', fx: { shield: 24 } },
  needle_priest: { name: '骨針祭司卡', slot: 'head', fx: { crit: 0.04 } },
  calc_bomb: { name: '鈣化爆骨卡', slot: 'acc', fx: { 'attr:luck': 3 } },
  husk_crab: { name: '骸蟹卡', slot: 'shoes', fx: { 'attr:constitution': 3 } },
  spine_bishop: { name: '脊柱大主教卡', slot: 'shield', fx: { def: 8, mdef: 8 }, boss: true },
  // 第 6 關：心臟熔爐（數值照 stages.md）
  blight_spore: { name: '蝕病孢子卡', slot: 'weapon', fx: { phys: 0.09, magic: 0.09 } },
  heart_wisp: { name: '心火精卡', slot: 'head', fx: { atkSpeed: 0.08, cast: 0.08 } },
  valve_guard: { name: '瓣膜守衛卡', slot: 'armor', fx: { maxHp: 30 } },
  vein_caster: { name: '蝕脈術者卡', slot: 'acc', fx: { mdef: 10 } },
  throb_tumor: { name: '搏動瘤卡', slot: 'weapon', fx: { critDmg: 0.24 } },
  blight_tendril: { name: '蝕病觸鬚卡', slot: 'cloak', fx: { lifesteal: 0.015 } },
  blight_heart: { name: '蝕心卡', slot: 'weapon', fx: { phys: 0.10, magic: 0.10, critDmg: 0.20 }, boss: true },
};
// ---------- 小頭目卡、首領卡的特殊效果（2026-12-04；效果本體在 cardsp.js）----------
// 每張小頭目卡、首領卡除了數值之外，各有一個專屬的特殊效果。同一張卡插幾張，特殊效果都只算一次；不同的卡可以同時生效。
// 設計原則：小頭目卡是「小而常見」的觸發，首領卡是「看得到、有感」的招牌效果；每一種對 15 個職業都有用。
// 數值依實測調過（全部 18 張一起插、三個職業各跑一場）：赤潮原本佔重騎士總傷害 35%（每 25 殺、最大生命 15%）→ 每 40 殺、4%；晶甲碎裂 20% → 8%；喘鳴風暴在法師身上佔到 26%（半徑 220、傷害 35）→ 半徑 200、傷害 22；洞察佔不到 2% → 機率 20%→30%、傷害 40%→50%。
const SPV = {
  shellCd: 12, shellCut: 0.5,                                   // 巨蜱王：厚殼
  sporeHp: 0.5, sporeHeal: 0.01,                                // 孢子母樹：孢子庇護
  tailCd: 8, tailTime: 2, tailSpeed: 0.25,                      // 裂鱗巨蜥：斷尾
  crystalCd: 5, crystalR: 150, crystalDmg: 0.08,                // 晶甲女王：晶甲碎裂
  mistCd: 15,                                                   // 窒息之霧：霧隱
  resonKills: 20, resonTime: 5, resonSpeed: 0.12,               // 風洞歌者：共鳴
  clotHp: 0.35, clotHeal: 0.20, clotCd: 60,                     // 凝血將軍：凝血
  cmdHp: 0.8, cmdDmg: 0.15,                                     // 白衛隊長：先鋒號令
  crabCut: 0.08,                                                // 骸蟹女皇：橫行
  sageProc: 0.3, sageDmg: 0.5,                                  // 髓液賢者：洞察
  beatCd: 6, beatDmg: 0.8, beatHeal: 0.02,                      // 左心之主：左心搏動
  rbeatCd: 8, rbeatShield: 0.06,                                // 右心之主：右心搏動
  roarHp: 0.4, roarCd: 45, roarTime: 6, roarCut: 0.3, roarR: 200, roarStun: 1.5,   // 蝕角獸王：獸王怒吼
  flayPer: 0.02, flayMax: 10,                                   // 剝鱗者：剝鱗
  gustCd: 10, gustR: 200, gustDmg: 22,                          // 喘鳴女王：喘鳴風暴
  tideKills: 40, tideHeal: 0.05, tideR: 180, tideDmg: 0.04,     // 赤潮君主：赤潮
  bishopHp: 0.3, bishopInv: 2,                                  // 脊柱大主教：聖堂庇護
  blightProc: 0.15, blightTime: 4, blightDps: 0.3, blightSpread: 150,   // 蝕心：蝕病
};
const _sp = v => Math.round(v * 1000) / 10 + '%';
const CARD_SP = {
  tick_king: { name: '厚殼', color: '#c9a45a', text: `每 ${SPV.shellCd} 秒長出一層厚殼，下一次受到的傷害 -${_sp(SPV.shellCut)}` },
  spore_tree: { name: '孢子庇護', color: '#8fd06a', text: `生命低於 ${_sp(SPV.sporeHp)} 時，每秒回復 ${_sp(SPV.sporeHeal)} 最大生命` },
  rift_lizard: { name: '斷尾', color: '#7fd0a0', text: `受傷後 ${SPV.tailTime} 秒內移動速度 +${_sp(SPV.tailSpeed)}（冷卻 ${SPV.tailCd} 秒）` },
  crystal_queen: { name: '晶甲碎裂', color: '#8fd6ff', text: `受傷時晶甲碎裂，對身邊半徑 ${SPV.crystalR} 的敵人造成最大生命 ${_sp(SPV.crystalDmg)} 的傷害（冷卻 ${SPV.crystalCd} 秒）` },
  choke_mist: { name: '霧隱', color: '#b8c4cc', text: `每 ${SPV.mistCd} 秒，下一次受到的攻擊必定迴避` },
  wind_singer: { name: '共鳴', color: '#8fe0f0', text: `每擊殺 ${SPV.resonKills} 隻敵人，${SPV.resonTime} 秒內攻擊與吟唱速度 +${_sp(SPV.resonSpeed)}` },
  clot_general: { name: '凝血', color: '#e0453a', text: `受傷後生命低於 ${_sp(SPV.clotHp)} 時，立刻回復 ${_sp(SPV.clotHeal)} 最大生命（冷卻 ${SPV.clotCd} 秒）` },
  guard_captain: { name: '先鋒號令', color: '#f3ecd6', text: `對生命高於 ${_sp(SPV.cmdHp)} 的敵人，傷害 +${_sp(SPV.cmdDmg)}` },
  crab_empress: { name: '橫行', color: '#d9c7a0', text: `移動中受到的傷害 -${_sp(SPV.crabCut)}` },
  marrow_sage: { name: '洞察', color: '#d8f08a', text: `爆擊時有 ${_sp(SPV.sageProc)} 機率追加一擊，造成那一下傷害的 ${_sp(SPV.sageDmg)}` },
  left_heart: { name: '左心搏動', color: '#ff5a5a', text: `每 ${SPV.beatCd} 秒，下一次命中的傷害 +${_sp(SPV.beatDmg)}，並回復 ${_sp(SPV.beatHeal)} 最大生命` },
  right_heart: { name: '右心搏動', color: '#ff8fa8', text: `每 ${SPV.rbeatCd} 秒得到最大生命 ${_sp(SPV.rbeatShield)} 的護盾（不疊加）` },
  horn_king: { name: '獸王怒吼', color: '#f59a2b', text: `受傷後生命低於 ${_sp(SPV.roarHp)} 時怒吼：震退身邊的敵人並讓牠們暈眩 ${SPV.roarStun} 秒，${SPV.roarTime} 秒內受到的傷害 -${_sp(SPV.roarCut)}（冷卻 ${SPV.roarCd} 秒；震退與暈眩對小頭目、首領無效）` },
  flayer: { name: '剝鱗', color: '#ffd23a', text: `每次命中都剝掉敵人一片鱗甲：同一隻敵人每被你命中一次，之後受到你的傷害 +${_sp(SPV.flayPer)}，最多 +${_sp(SPV.flayPer * SPV.flayMax)}` },
  wheeze_queen: { name: '喘鳴風暴', color: '#a8e6ff', text: `身邊有敵人時，每 ${SPV.gustCd} 秒放出一圈風刃：對半徑 ${SPV.gustR} 的敵人造成 ${SPV.gustDmg} 傷害（吃你的傷害加成）並把牠們推開` },
  crimson_lord: { name: '赤潮', color: '#c9302c', text: `每擊殺 ${SPV.tideKills} 隻敵人掀起赤潮：回復 ${_sp(SPV.tideHeal)} 最大生命，並對半徑 ${SPV.tideR} 的敵人造成最大生命 ${_sp(SPV.tideDmg)} 的傷害` },
  spine_bishop: { name: '聖堂庇護', color: '#e9dfc0', text: `每場一次：生命歸零時不會倒下，回復 ${_sp(SPV.bishopHp)} 生命並無敵 ${SPV.bishopInv} 秒` },
  blight_heart: { name: '蝕病', color: '#b05ad0', text: `命中有 ${_sp(SPV.blightProc)} 機率讓敵人染上蝕病：${SPV.blightTime} 秒內每秒受到那一下傷害的 ${_sp(SPV.blightDps)}；染病的敵人倒下時，會傳染給附近的另一隻` },
};
function cardSp(id) { return CARD_SP[id] ? `【${CARD_SP[id].name}】${CARD_SP[id].text}` : ''; }
// 每張卡只能插在指定部位的裝備上（slot）：依效果的性質分配——攻擊類插武器、生命類插護甲、防禦與護盾插盾牌、
// 爆擊與魔法插頭部、回復與迴避插披肩、移動插鞋子、攻速與掉落插飾品。'head' 代表頭部上、中、下三個部位都可以。
const CARD_SLOT_NAME = { weapon: '武器', shield: '盾牌', head: '頭部', armor: '護甲', cloak: '披肩', shoes: '鞋子', acc: '飾品' };
function cardSlotName(id) { return CARD_SLOT_NAME[CARDS[id].slot] || '任何部位'; }
function cardFits(id, it) {
  const slot = CARDS[id] && CARDS[id].slot, type = BASE_BY_ID[it.base].type;
  return !slot || (slot === 'head' ? type.indexOf('head') === 0 : type === slot);
}
// 卡片的效果要對 15 個職業都有用（2026-11-29）：不放只有物理系或只有魔法系吃得到的數值。
// 傷害一律物理、魔法一起加（顯示成「所有傷害」），速度一律攻擊、吟唱一起加（顯示成「攻擊與吟唱速度」）；屬性點只用體質、幸運這種不分系的。
function fxLines(fx) {
  const k = Object.assign({}, fx), o = [], pc = v => Math.round(v * 1000) / 10 + '%';
  if (k.phys && k.phys === k.magic) { o.push(`所有傷害 +${pc(k.phys)}`); delete k.phys; delete k.magic; }
  if (k.atkSpeed && k.atkSpeed === k.cast) { o.push(`攻擊與吟唱速度 +${pc(k.atkSpeed)}`); delete k.atkSpeed; delete k.cast; }
  for (const x in k) o.push(statText(x, k[x]));
  return o;
}
function cardText(id) { return fxLines(CARDS[id].fx).join('、') + (CARD_SP[id] ? `、【${CARD_SP[id].name}】` : ''); }   // 短版：特殊效果只列名字，完整說明用 cardSp

// ---------- 寵物（GDD §7.6、stages.md） ----------
const PETS = {
  moss: { name: '小苔蘚球', from: 'mossball', fromName: '苔蘚球', stat: 'regen', per: 0.2, icon: 'pet_moss.webp' },
  flea: { name: '小跳蚤', from: 'flea', fromName: '鬃毛跳蚤', stat: 'speed', per: 0.015, icon: 'pet_flea.webp' },
  molter: { name: '小蛻皮蟲', from: 'molter', fromName: '蛻皮蟲', stat: 'maxHp', per: 10, icon: 'pet_molter.webp' },
  horn: { name: '幼角獸', from: 'horn_king', fromName: '蝕角獸王', stat: 'dmg', per: 0.02, icon: 'pet_horn.webp' },
  // 第 2 關：鱗片峽谷
  ant: { name: '小鱗蟻', from: 'scale_ant', fromName: '鱗屑蟻', stat: 'def', per: 2, icon: 'pet_ant.webp' },
  gale: { name: '小峽蜥', from: 'gale_lizard', fromName: '峽風蜥', stat: 'haste', per: 0.02, icon: 'pet_gale.webp' },
  burrow: { name: '小鑽鱗蟲', from: 'burrow_worm', fromName: '鑽鱗蟲', stat: 'dodge', per: 0.01, icon: 'pet_burrow.webp' },
  flayer: { name: '幼剝鱗者', from: 'flayer', fromName: '剝鱗者', stat: 'crit', per: 0.015, icon: 'pet_flayer.webp' },
  // 第 3 關：肺之風洞
  sac: { name: '小浮游', from: 'air_sac', fromName: '氣囊浮游', stat: 'mdef', per: 2, icon: 'pet_sac.webp' },
  bat: { name: '小燕蝠', from: 'swift_bat', fromName: '風刃燕蝠', stat: 'haste', per: 0.03, icon: 'pet_bat.webp' },
  moth: { name: '小共鳴蛾', from: 'echo_moth', fromName: '共鳴蛾', stat: 'drop', per: 0.04, icon: 'pet_moth.webp' },
  queen: { name: '幼女王', from: 'wheeze_queen', fromName: '喘鳴女王', stat: 'dmg', per: 0.03, icon: 'pet_queen.webp' },
  // 第 4 關：血脈運河
  cell: { name: '小赤球', from: 'red_cell', fromName: '赤球', stat: 'maxHp', per: 20, icon: 'pet_cell.webp' },
  leech: { name: '小血蛭', from: 'leech', fromName: '血蛭', stat: 'lifesteal', per: 0.003, icon: 'pet_leech.webp' },
  trans: { name: '小輸血蟲', from: 'transfuser', fromName: '輸血蟲', stat: 'regen', per: 0.4, icon: 'pet_trans.webp' },
  lord: { name: '幼君主', from: 'crimson_lord', fromName: '赤潮君主', stat: 'drop', per: 0.05, icon: 'pet_lord.webp' },
  // 第 5 關：骨骸聖堂
  mite: { name: '小骨屑蟲', from: 'bone_mite', fromName: '骨屑蟲', stat: 'def', per: 4, icon: 'pet_mite.webp' },
  mbat: { name: '小髓蝠', from: 'marrow_bat', fromName: '髓蝠', stat: 'dodge', per: 0.015, icon: 'pet_mbat.webp' },
  crab: { name: '小骸蟹', from: 'husk_crab', fromName: '骸蟹', stat: 'shield', per: 10, icon: 'pet_crab.webp' },
  bishop: { name: '幼主教', from: 'spine_bishop', fromName: '脊柱大主教', stat: 'critDmg', per: 0.08, icon: 'pet_bishop.webp' },
  // 第 6 關：心臟熔爐
  spore: { name: '小孢子', from: 'blight_spore', fromName: '蝕病孢子', stat: 'dmg', per: 0.03, icon: 'pet_spore.webp' },
  wisp: { name: '小心火', from: 'heart_wisp', fromName: '心火精', stat: 'haste', per: 0.035, icon: 'pet_wisp.webp' },
  tendril: { name: '小觸鬚', from: 'blight_tendril', fromName: '蝕病觸鬚', stat: 'lifesteal', per: 0.004, icon: 'pet_tendril.webp' },
  heart: { name: '幼蝕心', from: 'blight_heart', fromName: '蝕心', stat: 'dmg', per: 0.04, icon: 'pet_heart.webp' },
};
// 每種寵物的蛋各有自己的樣子。
for (const id in PETS) PETS[id].egg = `pet_egg_${id}.webp`;
const PET_BY_SOURCE = Object.fromEntries(Object.keys(PETS).map(k => [PETS[k].from, k]));
const PET_AFF = [0, 30, 90, 180, 300];   // 升到 1～5 級所需的累計親密度
function petLevel(aff) { let lv = 1; for (let i = 1; i < PET_AFF.length; i++) if (aff >= PET_AFF[i]) lv = i + 1; return lv; }

// ---------- 寵物進化（2026-12-04）----------
// 帶著出戰累積親密度（每存活 1 分鐘 +1）；親密度滿（Lv 5）之後找寵物管理員，花金幣進化。
// 一共三個階段：幼體 → 成長體 → 完全體。進化後親密度歸零、等級回到 1，但加成不會掉：
//   加成 = 每級數值 ×（PET_EVO_BASE + PET_EVO_STEP ×（等級 − 1））
//   幼體 1～5 倍（和進化系統加入前一樣）、成長體 5～7 倍、完全體 7～9 倍。完全體滿級是幼體滿級的 1.8 倍。
// 進化後的圖目前沿用原本的，身上多一圈光、體型變大，名字與星數會變。
const PET_EVO_MAX = 2, PET_EVO_COST = [1500, 6000], PET_EVO_BASE = [1, 5, 7], PET_EVO_STEP = [1, 0.5, 0.5], PET_EVO_TAG = ['幼體', '成長體', '完全體'];
const PET_EVO_NAMES = {
  moss: ['苔蘚團子', '千年苔靈'], flea: ['疾跳蚤', '鬃原跳王'], molter: ['二蛻蟲', '金蛻蟲'], horn: ['少角獸', '蝕角王子'],
  ant: ['鱗甲蟻', '鱗蟻衛兵'], gale: ['追風蜥', '峽谷飛蜥'], burrow: ['鑽地蟲', '裂岩蟲'], flayer: ['利爪剝鱗者', '剝鱗獵手'],
  sac: ['氣囊水母', '風洞浮燈'], bat: ['風刃蝠', '疾風燕王'], moth: ['鳴翅蛾', '回音蛾后'], queen: ['喘鳴公主', '風洞女王'],
  cell: ['赤球團', '赤潮之核'], leech: ['貪食蛭', '血河蛭王'], trans: ['輸血管蟲', '血脈醫者'], lord: ['赤潮王儲', '赤潮少君'],
  mite: ['骨甲蟲', '聖堂骨衛'], mbat: ['髓翼蝠', '夜禱蝠'], crab: ['骸甲蟹', '聖堂重蟹'], bishop: ['脊柱輔祭', '脊柱主教'],
  spore: ['蝕孢團', '蝕病之花'], wisp: ['心焰精', '熔爐之焰'], tendril: ['纏繞觸鬚', '蝕脈之藤'], heart: ['搏動蝕心', '蝕心之核'],
};
function petEvo(id) { const o = SAVE.pets[id]; return Math.min(PET_EVO_MAX, (o && o.evo) || 0); }
function petName(id, evo) { const e = evo === undefined ? petEvo(id) : evo; return e ? PET_EVO_NAMES[id][e - 1] : PETS[id].name; }
// 這隻寵物目前（或指定階段）的圖：成長體 pet_<代號>_1、完全體 pet_<代號>_2（Codex 畫的，提示詞在 art_source/petevo_setup.py）。
function petIcon(id, evo) { const e = evo === undefined ? petEvo(id) : evo; return e ? `pet_${id}_${e}.webp` : PETS[id].icon; }
function petMult(evo, lv) { return PET_EVO_BASE[evo] + PET_EVO_STEP[evo] * (lv - 1); }
// 這隻寵物的加成；不給階段、等級就用目前的。
function petValue(id, evo, lv) {
  const o = SAVE.pets[id];
  return PETS[id].per * petMult(evo === undefined ? petEvo(id) : evo, lv === undefined ? (o ? petLevel(o.aff) : 1) : lv);
}
function petCanEvolve(id) { const o = SAVE.pets[id]; return !!o && petEvo(id) < PET_EVO_MAX && o.aff >= PET_AFF[PET_AFF.length - 1]; }
// 回傳 'ok'，或不能進化的原因。
function petEvolve(id) {
  const o = SAVE.pets[id]; if (!o) return '還沒有這隻寵物';
  const evo = petEvo(id);
  if (evo >= PET_EVO_MAX) return '已經是完全體';
  if (o.aff < PET_AFF[PET_AFF.length - 1]) return '親密度還沒滿';
  if (SAVE.gold < PET_EVO_COST[evo]) return '金幣不夠';
  SAVE.gold -= PET_EVO_COST[evo]; o.evo = evo + 1; o.aff = 0;
  return 'ok';
}

// ---------- 裝備、卡片、寵物合起來給的加成 ----------
function gearBonus() {
  const stats = {}, attrs = {}, seen = {}, afx = {}, sp = {}, fz = {};
  let score = 0;
  // 合併數值在這裡拆開：所有傷害 → 物理 + 魔法；攻擊與吟唱速度 → 攻擊速度 + 吟唱速度。
  const add = (o, k, v) => { if (o === stats && STAT_SPLIT[k]) { for (const x of STAT_SPLIT[k]) o[x] = (o[x] || 0) + v; } else o[k] = (o[k] || 0) + v; };
  for (const s of SLOTS) {
    const it = findItem(SAVE.equipped[s.id]); if (!it) continue;
    score += equipScore(it);
    add(stats, BASE_BY_ID[it.base].stat, equipBaseValue(it) * (s.id === 'shield' && BASE_BY_ID[it.base].type === 'weapon' ? OFFHAND_ATK : 1));   // 副手的武器：攻擊力只算一半
    if (BASE_BY_ID[it.base].trait) add(stats, BASE_BY_ID[it.base].trait, equipTrait(it));
    if (BASE_BY_ID[it.base].extra) add(stats, BASE_BY_ID[it.base].extra, equipExtra(it));
    if (it.prefix) add(attrs, it.prefix, it.prefixV);
    for (const l of itemLines(it)) { if (l.k.startsWith('attr:')) add(attrs, l.k.slice(5), l.v); else add(stats, l.k, l.v); }
    for (const a of itemAffixes(it)) { const v = affixValue(it, a); if (afx[a.id] === undefined || affixBetter(a.id, v, afx[a.id])) afx[a.id] = v;
      if (a.fz) { fz[a.fz] = true; if (AFFIX[a.fz2]) { const v2 = affixValue(it, { id: a.fz2, p: 0 }); if (afx[a.fz2] === undefined || affixBetter(a.fz2, v2, afx[a.fz2])) afx[a.fz2] = v2; } }   // 合成過的後綴：材料那個後綴也算，但只有最低值
    }   // 同名後綴只算最強的那一件
    for (const c of it.cards) {
      seen[c] = (seen[c] || 0) + 1;
      if (CARD_SP[c]) sp[c] = true;   // 小頭目卡、首領卡的特殊效果：插幾張都只算一次
      if (seen[c] <= 3) for (const k in CARDS[c].fx) { if (k.indexOf('attr:') === 0) add(attrs, k.slice(5), CARDS[c].fx[k]); else add(stats, k, CARDS[c].fx[k]); }   // 同名卡片最多 3 張有效
    }
  }
  if (SAVE.pet && SAVE.pets[SAVE.pet]) { const p = PETS[SAVE.pet]; add(stats, p.stat, petValue(SAVE.pet)); }
  const setN = saintWorn();   // 天裝套裝
  for (const st of SAINT_SET) if (setN >= st[0]) for (const k in st[1]) add(stats, k, st[1][k]);
  if (stats.atk) { stats.phys = (stats.phys || 0) + stats.atk * ATK_DMG; stats.magic = (stats.magic || 0) + stats.atk * ATK_DMG; }   // 攻擊力換算成所有傷害
  return { stats, attrs, score, setN, afx, sp, fz, fzOn: Object.keys(fz).length > 0 };
}
