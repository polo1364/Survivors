// 進化天賦的樹：每一轉一頁，每頁三棵（每個流派一棵）。接在 battle_nodes.js 後面、battle_growth.js 前面執行。
// 要加第四轉：GROW_TIERS 多一列、這裡每個職業多一頁、battle_growth.js 每一招的 steps 多一段，畫面會自己多一個分頁。
// 每一轉：職業等級超過 from 之後每級 1 點，最多 max 點。
const GROW_TIERS = [{ from: 0, max: 20 }, { from: 20, max: 30 }, { from: 50, max: 25 }];
const GROW_GATE = 3;   // 每往下一排，這棵樹要多投入 3 點
// 屬性：[圖示, 每級加多少, 單位, 名字（中英日）]。單位 % 是百分比，s 是秒，n 是個數，v 是數值。
const GROW_STATS = {
  dmg: ['talent_mastery', 0.03, '%', ['傷害', 'damage', 'ダメージ']], area: ['talent_reach', 0.04, '%', ['範圍', 'area', '範囲']],
  cdr: ['talent_speed', 0.03, '%', ['冷卻縮減', 'cooldown', 'クールダウン短縮']], dur: ['talent_head_start', 0.4, 's', ['持續時間', 'duration', '持続時間']],
  count: ['icon_wave_mastery', 1, 'n', ['數量', 'count', '数']], targets: ['icon_wave_mastery', 1, 'n', ['攻擊目標', 'targets', '対象数']], hops: ['icon_wave_mastery', 1, 'n', ['彈跳次數', 'jumps', '跳ねる回数']],
  crit: ['talent_crit_rate', 0.02, '%', ['爆擊率', 'Crit Rate', 'クリティカル率']], critd: ['talent_crit_damage', 0.1, '%', ['爆擊傷害', 'Crit Damage', 'クリティカルダメージ']],
  boss: ['talent_ultimate', 0.04, '%', ['對頭目傷害', 'Boss Damage', 'ボスへのダメージ']], haste: ['talent_attack_speed', 0.02, '%', ['施放速度', 'Cast Speed', '発動速度']],
  hp: ['talent_max_hp', 0.03, '%', ['最大生命', 'Max HP', '最大HP']], def: ['talent_defense', 4, 'v', ['雙防禦', 'Defenses', '両防御']], shield: ['talent_shield', 0.02, '%', ['生命護盾', 'HP Shield', 'HPシールド']],
  burnT: ['talent_head_start', 0.5, 's', ['燃燒時間', 'Burn Time', '燃焼時間']], burnD: ['talent_mastery', 0.1, '%', ['燃燒傷害', 'Burn Damage', '燃焼ダメージ']], burnR: ['talent_reach', 0.06, '%', ['火焰範圍', 'Fire Area', '炎の範囲']], spread: ['talent_reach', 0.2, '%', ['延燒距離', 'Spread Range', '延焼距離']],
  stun: ['icon_shield_bash', 0.2, 's', ['暈眩時間', 'Stun Time', '気絶時間']], blastR: ['talent_reach', 0.12, '%', ['爆炎範圍', 'Blast Area', '爆炎の範囲']], meteors: ['icon_wave_mastery', 1, 'n', ['隕石數量', 'Meteors', '隕石の数']],
  freezeT: ['icon_passive_expand', 0.2, 's', ['結冰時間', 'Freeze Time', '凍結時間']], pull: ['icon_passive_magnet', 0.2, '%', ['吸引力', 'Pull', '吸引力']], shards: ['icon_wave_mastery', 1, 'n', ['碎片數量', 'Shards', '破片の数']], zero: ['talent_speed', 0.8, 's', ['零度加快', 'Zero Cooldown', '零度の短縮']], shatter: ['talent_mastery', 0.1, '%', ['碎冰傷害', 'Shatter Damage', '砕氷ダメージ']], rainR: ['talent_reach', 0.12, '%', ['冰雨範圍', 'Ice Rain Area', '氷の雨の範囲']], winter: ['talent_mastery', 0.1, '%', ['永冬傷害', 'Winter Damage', '永冬ダメージ']],
  shockT: ['talent_head_start', 1, 's', ['感電時間', 'Shock Time', '感電時間']], shockD: ['talent_affinity', 0.02, '%', ['感電加深', 'Shock Power', '感電強化']], strikes: ['icon_wave_mastery', 2, 'n', ['雷擊次數', 'Strikes', '落雷回数']], stormR: ['talent_reach', 0.12, '%', ['雷暴範圍', 'Storm Area', '雷嵐の範囲']], coreR: ['talent_reach', 0.12, '%', ['雷核範圍', 'Core Area', '雷核の範囲']],
};
// 一棵樹：第一段是前置三招各在哪一欄；後面每格是「排 欄 內容 上限 箭頭來源」。
// 內容 s1～s3＝那一招的下一段進化；dmg:0＝只加第 1 招；crit＝整個流派。來源 P＝前置，12＝第 1 排第 2 欄。
const GROW_TREES = {}, GROW_NODES = {};   // GROW_NODES：樹 id → 節點 [{id, r, c, stat, skill, max, from}]；同一頁同一種屬性不會重複，所以內容就是節點的 id
const GROW_MOVES = {}, GROW_HOOK = {};   // 每個職業自己的檔案（growth_職業.js）把招式和戰鬥效果放進來
const growTreeId = (b, t) => b + (t ? t + 1 : '');
// 每一格：排 欄 屬性:第幾招 上限 箭頭來源 [代號]。改掉屬性時用最後一欄留住舊代號，已經點的點數才不會不見。
function addGrowTrees(cls, pages) {
  GROW_TREES[cls] = pages;
  pages.forEach((page, t) => { for (const b in page) {
    const [pre, ...rows] = page[b].split('|');
    GROW_NODES[growTreeId(b, t)] = { cls, b, t, pre: pre.split(' ').map(Number), nodes: rows.map(row => { const [r, c, what, max, from, id] = row.split(' '), [stat, i] = what.split(':');
      return { id: id || what.replace(':', ''), r: +r, c: +c, step: /^s\d$/.test(stat) ? +stat[1] - 1 : -1, stat, skill: i === undefined ? -1 : +i, max: +max, from: from === 'P' ? null : [+from[0], +from[1]] }; }) };
  } });
}
addGrowTrees('mage', [{
    fire: '0 1 3|0 0 dmg:0 5 P|0 1 cdr:1 3 P|0 3 area:2 5 P|1 0 s1 1 00|1 1 s2 1 01|2 0 crit 5 10|2 1 area:1 3 11|2 3 s3 1 03|3 1 haste 3 21|3 2 burnT 3 31|3 3 cdr:2 3 23|4 0 boss 3 20|4 1 critd 5 31',
    frost: '0 2 3|0 0 area:0 5 P|0 2 dmg:1 5 P|1 0 s1 1 00|1 1 hp 3 10|1 2 s2 1 02|1 3 dur:2 3 P|2 1 shield 3 11|2 2 crit 5 12|2 3 s3 1 13|3 0 dmg:0 5 10|3 2 cdr:1 3 22|4 1 def 3 21|4 2 boss 3 32|4 3 area:2 3 23',
    bolt: '1 2 3|0 1 dmg:0 5 P|0 2 cdr:1 3 P|0 3 dmg:2 5 P|1 0 haste 3 11|1 1 s1 1 01|1 2 s2 1 02|2 1 hops:0 3 11|2 2 targets:1 2 12|2 3 s3 1 03|3 0 crit 5 10|3 2 critd 5 22|4 1 boss 3 21|4 3 dur:2 3 23',
  }, {
    fire: '0 2 3|0 0 area:0 5 P|0 2 burnD 5 P|1 0 s1 1 00|1 1 stun 3 10|1 2 s2 1 02|1 3 dmg:2 5 P|2 2 spread 3 12|2 3 s3 1 13|3 0 dmg:0 5 10|3 1 crit 5 11|4 0 boss 3 30|4 2 burnT 3 22|4 3 blastR 3 23',
    frost: '0 1 2|0 0 freezeT 3 P|0 1 dmg:1 5 P|0 2 area:2 5 P|1 0 s1 1 00|1 2 s3 1 02|1 3 def 3 12|2 0 pull 3 10|2 1 s2 1 01|3 1 shards 2 21|3 2 cdr:2 3 12|3 3 shield 5 13|4 0 dmg:0 5 20|4 1 crit 5 31',
    bolt: '0 2 3|0 0 dmg:0 5 P|0 2 shockT 3 P|0 3 crit 5 P|1 0 s1 1 00|1 1 stun 3 10|1 3 s3 1 03|2 0 hops:0 3 10|2 2 s2 1 02|3 1 critd 5 11|3 2 dmg:1 5 22|3 3 dur:2 3 13|4 0 haste 3 20|4 2 boss 3 32',
  }, {
    fire: '0 2 3|0 0 dmg:0 5 P|0 2 burnR 5 P|0 3 area:2 3 P|1 0 cdr:0 3 00|1 2 crit 5 02|2 0 s1 1 10|2 1 meteors 2 20|2 3 s3 1 03|3 2 s2 1 12|3 3 dmg:2 5 23|4 0 boss 5 20|4 1 critd 5 21|4 2 burnT 3 32',
    frost: '0 2 3|0 0 area:0 5 P|0 2 count:1 2 P|0 3 dur:2 3 P|1 0 zero 3 00|1 2 freezeT 3 02|2 0 s1 1 10|2 1 shatter 5 20|2 2 s2 1 12|2 3 s3 1 03|3 2 rainR 3 22|3 3 winter 5 23|4 0 shield 5 20|4 1 critd 5 21|4 2 boss 3 32',
    bolt: '0 1 3|0 0 dmg:0 5 P|0 1 cdr:1 3 P|0 3 dmg:2 5 P|1 1 shockD 3 01|1 3 cdr:2 3 03|2 0 s1 1 00|2 1 s2 1 11|2 2 strikes 2 21|3 0 crit 5 20|3 3 s3 1 13|4 0 stormR 3 30|4 1 boss 5 21|4 3 coreR 3 33',
}]);
// 舊天賦的效果用代號讀點數，會撞到同名的新格子（例如 haste），所以進化天賦的局一律讀不到。
let growStarting = false;
const tlBeforeGrow = tl, growPoint = tl;
tl = (b, k) => growStarting || G && G.grow ? 0 : tlBeforeGrow(b, k);
// 這個流派的某種屬性，從一轉到最後一轉一共加了多少。i 是第幾招（-1 是整個流派）。
function growSum(b, stat, i = -1) {
  if (!G || !G.grow) return 0;
  let v = 0;
  for (let t = 0; t < GROW_TIERS.length && t <= G.P.job; t++) for (const n of GROW_NODES[growTreeId(b, t)]?.nodes || []) if (n.stat === stat && n.skill === i) v += growPoint(growTreeId(b, t), n.id) * GROW_STATS[stat][1];
  return v;
}
const growAny = stat => Object.keys(GROW_TREES[heroClass()]?.[0] || {}).reduce((v, b) => v + growSum(b, stat), 0);
