// 死靈的進化天賦：亡靈流（幽魂與墓碑）、骨矛流（地骨刺與骷髏環）、屍爆流（蟲群與大鍋）。
// 共用零件在 growth_swordsman.js；growToss、addRunner 在 growth_ranger.js；自己追敵的 bzChase 在 growth_berserker.js。
addGrowTrees('necro', [{
  undead: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 2 cdr:1 3 02|1 3 s3 1 03|2 0 cdr:0 3 10|2 1 crit 5 20|2 2 s2 1 12|3 1 critd 5 21|3 2 count:1 2 22|3 3 cdr:2 3 13|4 0 haste 3 20|4 2 hp 3 32|4 3 area:2 3 33',
  bone: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 2 s2 1 02|1 3 cdr:2 3 03|2 0 s1 1 10|2 2 cdr:1 3 12|2 3 s3 1 13|3 0 critd 5 20|3 1 crit 5 32|3 2 area:1 3 22|3 3 dur:2 3 23|4 0 def 3 30|4 1 hp 3 31|4 2 haste 3 32',
  plague: '1 2 3|0 1 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 1 s1 1 01|1 2 s2 1 02|1 3 cdr:2 3 03|2 0 crit 5 21|2 1 cdr:0 3 11|2 2 cdr:1 3 12|2 3 s3 1 13|3 0 critd 5 20|3 2 dur:1 3 22|3 3 area:2 3 23|4 0 haste 3 30|4 2 hp 3 32',
}, {
  undead: '0 2 3|0 0 nMore 2 P|0 2 nWail 3 P|0 3 nGrave 2 P|1 0 dmg:0 5 00|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 s1 1 10|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 nBlast 3 20|3 1 critd 5 32|3 2 nPossess 5 22|3 3 nRise 3 23|4 0 cdr:0 3 30|4 1 boss 3 31|4 2 cdr:1 3 32',
  bone: '1 2 3|0 1 nSpur 5 P|0 2 nFork 5 P|0 3 nBite 5 P|1 1 s1 1 01|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 critd 5 21|2 1 dmg:0 5 11|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 boss 3 20|3 2 nCage 3 22|3 3 nChip 2 23|4 0 crit 5 30|4 2 cdr:1 3 32',
  plague: '0 1 3|0 0 nChain 3 P|0 1 nSwarm 3 P|0 3 nBubble 2 P|1 0 s1 1 00|1 1 dmg:1 5 01|1 3 s3 1 03|2 1 s2 1 11|2 2 critd 5 23|2 3 dmg:2 5 13|3 0 dmg:0 5 10|3 1 nEgg 5 21|3 2 boss 3 22|4 0 nFrag 2 30|4 1 cdr:1 3 31|4 3 nRust 3 23',
}, {
  undead: '1 2 3|0 1 nBlast 3 P|0 2 nPossess 5 P|0 3 nRise 3 P|1 1 s1 1 01|1 2 s2 1 02|1 3 nRider 2 03|2 0 boss 3 21|2 1 nGiant 5 11|2 2 nShip 5 12|2 3 s3 1 13|3 0 crit 5 20|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 critd 5 30|4 2 cdr:1 3 32',
  bone: '0 1 3|0 0 nFan 2 P|0 1 nCage 3 P|0 3 nChip 2 P|1 0 s1 1 00|1 1 nDragon 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 boss 3 23|2 3 nKing 5 13|3 0 nRain 2 10|3 1 dmg:1 5 21|3 2 crit 5 22|4 0 dmg:0 5 30|4 1 cdr:1 3 31|4 3 dmg:2 5 23',
  plague: '0 1 3|0 0 nFrag 2 P|0 1 nEgg 5 P|0 3 nRust 3 P|1 0 nPlague 3 00|1 1 s2 1 01|1 3 nTide 3 03|2 0 s1 1 10|2 1 nLocust 2 11|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 2 boss 3 31|3 3 dmg:2 5 23|4 1 cdr:1 3 31|4 2 crit 5 32|4 3 cdr:2 3 33',
}]);
Object.assign(GROW_STATS, {
  nMore: ['icon_wave_mastery', 1, 'n', ['僕從上限', 'Max Minions', '従者の上限']], nBlast: ['talent_reach', 0.12, '%', ['殉爆範圍', 'Last Blast Area', '殉爆の範囲']], nGiant: ['talent_mastery', 0.1, '%', ['巨兵傷害', 'Giant Damage', '巨兵ダメージ']],
  nWail: ['talent_reach', 0.12, '%', ['尖嘯範圍', 'Wail Area', '叫びの範囲']], nPossess: ['talent_mastery', 0.1, '%', ['附身傷害', 'Dive Damage', '憑依ダメージ']], nShip: ['talent_mastery', 0.1, '%', ['幽靈船傷害', 'Ship Damage', '幽霊船ダメージ']],
  nGrave: ['icon_wave_mastery', 1, 'n', ['墓碑數量', 'Tombstones', '墓石の数']], nRise: ['talent_head_start', 0.5, 's', ['亡者時間', 'Risen Time', '亡者の時間']], nRider: ['icon_wave_mastery', 1, 'n', ['騎兵數量', 'Riders', '騎兵の数']],
  nSpur: ['talent_mastery', 0.1, '%', ['骨刺傷害', 'Spur Damage', '骨棘ダメージ']], nFan: ['icon_wave_mastery', 1, 'n', ['扇矛數量', 'Extra Spears', '扇矛の数']], nRain: ['icon_wave_mastery', 2, 'n', ['骨雨數量', 'Rain Spears', '骨の雨の数']],
  nFork: ['talent_mastery', 0.1, '%', ['分岔傷害', 'Fork Damage', '分岐ダメージ']], nCage: ['icon_shield_bash', 0.2, 's', ['骨牢時間', 'Cage Time', '骨牢の時間']], nDragon: ['talent_reach', 0.12, '%', ['骨龍範圍', 'Dragon Area', '骨竜の範囲']],
  nBite: ['talent_mastery', 0.1, '%', ['咬擊傷害', 'Bite Damage', '噛みつきダメージ']], nChip: ['icon_wave_mastery', 1, 'n', ['碎骨數量', 'Bone Chips', '砕骨の数']], nKing: ['talent_mastery', 0.1, '%', ['骷髏王傷害', 'King Damage', '髑髏王ダメージ']],
  nChain: ['talent_affinity', 0.04, '%', ['連爆機率', 'Chain Chance', '連爆の確率']], nFrag: ['icon_wave_mastery', 1, 'n', ['骨片數量', 'Bone Shards', '骨片の数']], nPlague: ['talent_head_start', 0.5, 's', ['毒池時間', 'Pool Time', '毒沼の時間']],
  nSwarm: ['talent_head_start', 0.5, 's', ['蟲群時間', 'Swarm Time', '蟲群の時間']], nEgg: ['talent_mastery', 0.1, '%', ['幼蟲傷害', 'Hatch Damage', '幼虫ダメージ']], nLocust: ['icon_wave_mastery', 1, 'n', ['蝗群數量', 'Locust Swarms', '蝗の群れの数']],
  nBubble: ['icon_wave_mastery', 1, 'n', ['毒泡數量', 'Poison Bubbles', '毒泡の数']], nRust: ['talent_affinity', 0.03, '%', ['腐蝕加深', 'Corrosion Power', '腐食の強化']], nTide: ['talent_reach', 0.12, '%', ['毒潮範圍', 'Tide Area', '毒潮の範囲']],
});
GROW_MOVES.necro = {
  undead: [
    { skill: 'raise', art: 'raise', base: 1.67, step: 0.87, name: ['喚靈', 'Raise Dead', '喚霊'], text: ['召喚骷髏僕從替你打架，存在 15 秒', 'Raises a skeleton that fights for you for 15 seconds', '骸骨の従者を呼び、15秒間戦わせる'], steps: [
      ['legion', ['亡靈軍勢', 'Undead Legion', '亡霊の軍勢'], ['每次多召喚 1 隻，上限也多 2 隻', 'Raises 1 more each time, and 2 more can fight at once', '一度に1体多く呼び、上限も2体増える']],
      [41, ['殉爆', 'Last Blast', '殉爆'], ['僕從消失時炸開綠火，燒傷一片敵人', 'Minions explode in green fire when they vanish', '従者は消える時、緑の炎で爆発する']],
      ['giant', ['骸骨巨兵', 'Bone Giant', '骸骨の巨兵'], ['每第 4 次，召喚出一隻骸骨巨兵', 'Every 4th cast raises a bone giant', '4回ごとに骸骨の巨兵を呼び出す']]] },
    { skill: 'ghostwisp', free: true, art: 17, like: 'legion', cd: 5, dmg: 12, base: 0.341, step: 1.33, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['幽魂', 'Ghosts', '幽魂'], text: ['放出 3 隻幽魂，追著敵人穿來穿去 4 秒', 'Three ghosts chase and pass through enemies for 4 seconds', '3体の幽魂が4秒間敵を追い、すり抜けて傷つける'], steps: [
      [18, ['尖嘯', 'Wail', '叫び'], ['幽魂定時尖叫，震傷並拖慢周圍敵人', 'Ghosts wail now and then, hurting and slowing enemies nearby', '幽魂が時々叫び、周りの敵を傷つけて遅くする']],
      [19, ['附身', 'Possession', '憑依'], ['消失前鑽進敵人身體炸開', 'They dive into enemies and explode at the end', '消える前に敵に入り込み、爆発する']],
      [20, ['幽靈船', 'Ghost Ship', '幽霊船'], ['每第 3 次，一艘幽靈船橫衝過去', 'Every 3rd cast a ghost ship sails through', '3回ごとに幽霊船が突き進む']]] },
    { skill: 'gravestone', free: true, art: 21, like: 'undeadM', cd: 5.2, dmg: 12, base: 0.391, step: 1.24, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['墓碑', 'Tombstone', '墓石'], text: ['立起墓碑 4 秒，地下伸出枯手抓傷、拖慢敵人', 'A tombstone for 4 seconds: hands from below claw and slow enemies', '4秒間の墓石。地面から手が伸び、敵を引っかいて遅くする'], steps: [
      [22, ['墓園', 'Graveyard', '墓地'], ['一次立起 3 座', 'Raises three at once', '一度に3基立てる']],
      [23, ['爬出', 'Rise Up', '這い出し'], ['每次都會爬出一隻骷髏，替你打 6 秒', 'A skeleton climbs out and fights for 6 seconds', '骸骨が1体這い出し、6秒間戦う']],
      [24, ['亡者行軍', 'Dead March', '亡者の行軍'], ['每第 2 次，一排骸骨騎兵衝過去', 'Every 2nd cast a line of skeleton riders charges', '2回ごとに骸骨の騎兵が一列で突撃する']]] },
  ],
  bone: [
    { skill: 'bonespear', art: 'bonespear', base: 1.22, step: 0.984, name: ['骨矛', 'Bone Spear', '骨の矛'], text: ['射出骨矛，貫穿一整條線', 'A bone spear that pierces everything in line', '一直線の敵をすべて貫く骨の矛'], steps: [
      ['bonespur', ['骨刺', 'Bone Spurs', '骨棘'], ['每刺穿一個敵人，就濺出骨刺傷到旁邊', 'Each enemy pierced splashes spurs onto others', '貫くたびに骨の棘が飛び、周りも傷つける']],
      ['boneM', ['扇矛', 'Spear Fan', '扇矛'], ['每第 2 次，多射 2 支成扇形', 'Every 2nd cast adds 2 more spears in a fan', '2回ごとに扇状に2本多く放つ']],
      ['bonestorm', ['骨之雨', 'Bone Rain', '骨の雨'], ['每第 3 次，怪堆上空落下 8 支骨矛', 'Every 3rd cast rains 8 spears on a crowd', '3回ごとに群れの上へ8本の骨矛が降る']]] },
    { skill: 'bonespine', free: true, art: 25, like: 'bonespur', cd: 2.8, dmg: 22, base: 0.374, step: 1.46, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['地骨刺', 'Bone Spikes', '地骨棘'], text: ['骨刺沿著地面一路冒出來，刺向敵人', 'Bone spikes erupt in a line toward the enemy', '骨の棘が地面を走り、敵を突き刺す'], steps: [
      [26, ['三岔', 'Three Paths', '三つ又'], ['左右再各冒出一排', 'Adds one more line on each side', '左右にも1列ずつ生える']],
      [27, ['骨牢', 'Bone Cage', '骨の牢'], ['終點升起骨牢，關住敵人 1 秒', 'A bone cage at the end holds enemies for 1 second', '終点に骨の牢が立ち、敵を1秒閉じ込める']],
      [28, ['骨龍', 'Bone Dragon', '骨竜'], ['每第 3 次，骨龍破土而出，噴出綠火', 'Every 3rd cast a bone dragon rises and breathes green fire', '3回ごとに骨竜が現れ、緑の炎を吐く']]] },
    { skill: 'skullorbit', free: true, art: 29, like: 'boneM', cd: 9, dmg: 11, base: 0.675, step: 1.24, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['骷髏環', 'Skull Ring', '髑髏の輪'], text: ['3 顆燃燒的骷髏頭繞著你轉 5 秒', 'Three burning skulls circle you for 5 seconds', '燃える髑髏が3つ、5秒間周りを回る'], steps: [
      [30, ['咬擊', 'Skull Bite', '噛みつき'], ['定時飛出一顆骷髏頭，追著敵人咬', 'Now and then a skull flies out to bite enemies', '時々髑髏が飛び出し、敵を追って噛みつく']],
      [31, ['骨盾', 'Bone Guard', '骨の盾'], ['會擋下敵人的子彈，並甩出碎骨', 'The ring blocks enemy shots and flings bone chips', '敵の弾を防ぎ、骨のかけらを飛ばす']],
      [32, ['骷髏王', 'Skull King', '髑髏王'], ['每第 2 次，巨大的骷髏王壓向敵人', 'Every 2nd cast a giant Skull King crashes down', '2回ごとに巨大な髑髏王が敵を押しつぶす']]] },
  ],
  plague: [
    { skill: 'corpse', art: 'corpse', base: 2.05, step: 1.14, name: ['屍爆', 'Corpse Burst', '屍爆'], text: ['射出骨片；打倒的敵人有機會爆炸', 'Fires bone shards; defeated enemies may explode', '骨片を放つ。倒した敵は爆発することがある'], steps: [
      ['chainblast', ['連環爆', 'Chain Burst', '連鎖爆'], ['爆炸機率多 25%', 'Explosion chance +25%', '爆発する確率 +25%']],
      ['corpseM', ['碎骨', 'Shrapnel', '砕骨'], ['每次爆炸向四周射出 6 片骨片', 'Each explosion fires 6 bone shards', '爆発のたびに骨片を6つ放つ']],
      ['pestburst', ['瘟疫爆', 'Plague Burst', '疫病爆'], ['爆炸的地方留下毒池 3 秒', 'Explosions leave a poison pool for 3 seconds', '爆発した場所に3秒間毒沼が残る']]] },
    { skill: 'bugswarm', free: true, art: 33, like: 'chainblast', cd: 5.4, dmg: 9, base: 0.395, step: 1.41, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['蟲群', 'Insect Swarm', '蟲の群れ'], text: ['放出一團毒蟲，追著敵人啃咬 4 秒', 'A swarm chases and gnaws enemies for 4 seconds', '毒蟲の群れが4秒間敵を追って噛む'], steps: [
      [34, ['分群', 'Split Swarm', '分かれ群れ'], ['一次放出兩團', 'Releases two swarms', '一度に2つ放つ']],
      [35, ['產卵', 'Hatching', '産卵'], ['蟲子打倒敵人時，會孵出一小團新的', 'Enemies killed by insects hatch a small new swarm', '蟲が敵を倒すと、小さな群れが新しく生まれる']],
      [36, ['蝗災', 'Locust Plague', '蝗害'], ['每第 3 次，一整排蝗群掃過戰場', 'Every 3rd cast a wall of locusts sweeps the field', '3回ごとに蝗の大群が戦場を横切る']]] },
    { skill: 'witchpot', free: true, art: 37, like: 'corpseM', cd: 5.6, dmg: 12, base: 0.394, step: 1.57, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['毒湯大鍋', 'Witch Cauldron', '毒の大釜'], text: ['架起大鍋 4 秒，滾出毒湯燙傷周圍的敵人', 'A cauldron for 4 seconds, boiling over onto enemies nearby', '4秒間大釜を置き、あふれる毒で周りの敵を焼く'], steps: [
      [38, ['沸騰', 'Boiling Over', '沸騰'], ['不停往外噴出毒泡，落地爆開', 'Keeps throwing poison bubbles that burst', '毒の泡を次々と飛ばし、落ちると弾ける']],
      [39, ['腐蝕', 'Corrosion', '腐食'], ['被燙到的敵人 3 秒內多受 15% 傷害', 'Scalded enemies take 15% more damage for 3 seconds', '焼かれた敵は3秒間、受けるダメージ +15%']],
      [40, ['毒潮', 'Poison Tide', '毒潮'], ['每第 2 次，大鍋最後翻倒，湧出一大圈毒潮', 'Every 2nd cauldron tips over in a great wave of poison', '2回ごとに大釜が倒れ、大きな毒の波が広がる']]] },
  ],
};

// ---- 亡靈流 ----
const neSlowed = (e, k, t) => { e.slowK = Math.min(e.slowT > 0 && e.slowK || 1, k); e.slowT = Math.max(e.slowT || 0, t); };
const greenBoom = (x, y, r, v, id, each) => { swRing(x, y, r, v, id, each); art('greenblast', x, y - 10, r * 2.1, 0.4); };
const capBeforeGrow = ncCap;
ncCap = function () { return capBeforeGrow() + (G.grow && grown('raise', 1) ? 2 + swUp('undead', 'nMore') : 0) + (G.grow && grown('gravestone', 2) ? 2 : 0); };
const minionBeforeGrow = ncMinDmg;
ncMinDmg = function (m) { return minionBeforeGrow(m) * (G.grow && m.big ? 1 + swUp('undead', 'nGiant') : 1); };
const summonBeforeGrow = ncSummon;
ncSummon = function (x, y, kind) {
  summonBeforeGrow(x, y, kind); if (!G.grow || kind !== 'raise' || treeState().climb) return; const s = G.skills.raise; if (!s) return; s.k = (s.k || 0) + 1;
  if (grown('raise', 3) && s.k % 4 === 0) { const m = G.ncmin.at(-1); m.big = true; }
  if (grown('raise', 1)) summonBeforeGrow(x + 30, y, 'raise');
};
function tickMinions() {
  const T = treeState(); if (!G.skills.raise) return;
  if (grown('raise', 2)) for (const m of T.minWas || []) if (!G.ncmin.includes(m) && !m.climb) { greenBoom(m.x, m.y, (m.big ? 105 : 72) * G.st.area * (1 + swUp('undead', 'nBlast')), BASE_DMG.raise * (m.big ? 6 : 3), 'raise'); SFX.play('corpseboom'); }
  T.minWas = [...G.ncmin];
}
function castGhosts() {
  const s = G.skills.ghostwisp, P = G.P, v = BASE_DMG.ghostwisp, e = nearest(340);
  if (!e) return;
  const n = 3 + (s.b.count || 0), a = Math.atan2(e.y - P.y, e.x - P.x); for (let i = 0; i < n; i++) growList('ghosts').push({ x: P.x, y: P.y, ang: a + (i - (n - 1) / 2) * 0.8, t: 0, dur: 4, hit: new Map(), wail: 0.8 + i * 0.35 });
  if (grown('ghostwisp', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) { addRunner('ship', 'ghostwisp', P.x - Math.cos(a) * 140, P.y - Math.sin(a) * 140, a, { v: v * 6 * (1 + swUp('undead', 'nShip')), sp: 380, dur: 1.4, r: 88, push: 50, size: 215 }); SFX.play('march'); shake(4); }
  SFX.play('summon'); s.cd = cooldown('ghostwisp'); faceTo(e);
}
function tickGhosts(dt) {
  const v = BASE_DMG.ghostwisp; if (!G.skills.ghostwisp) return;
  swLive(treeState(), 'ghosts', dt, g => {
    bzChase(g, dt, 250, 20, 0.5, e => growHit(e, v, 'ghostwisp'));
    if (grown('ghostwisp', 1) && swEvery(g, 'wail', 1.3, dt)) { const R = 66 * G.st.area * (1 + swUp('undead', 'nWail')); swRing(g.x, g.y, R, v * 0.6, 'ghostwisp', e => neSlowed(e, 0.55, 1)); art('wave', g.x, g.y - 6, R * 2, 0.35, { alpha: 0.75 }); }
    if (g.t >= g.dur && grown('ghostwisp', 2)) { const e = nearestTo(g.x, g.y, 160) || g; greenBoom(e.x, e.y, 70 * G.st.area, v * 1.8 * (1 + swUp('undead', 'nPossess')), 'ghostwisp'); SFX.play('corpseboom'); }
  });
}
function castGrave() {
  const s = G.skills.gravestone, P = G.P, v = BASE_DMG.gravestone, e = thickest(320, 90) || nearest(320);
  if (!e) return;
  const n = grown('gravestone', 1) ? 3 + swUp('undead', 'nGrave') : 1, a0 = Math.random() * TAU, M = growList('graves'), T = treeState();
  for (let i = 0; i < n && M.length < 12; i++) { const a = a0 + i / n * TAU, d = n > 1 ? 82 : 0; M.push({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d * 0.8, k: i ? 0.55 : 1, r: 80 * swArea('gravestone'), t: -0.08 * i, dur: 4, tick: 0.2, hand: 0.1 }); }
  if (grown('gravestone', 2)) { T.climb = true; ncSummon(e.x, e.y, 'raise'); T.climb = false; const m = G.ncmin.at(-1); if (m) { m.life = 6 + swUp('undead', 'nRise'); m.id = 'basic'; m.climb = true; } }
  if (grown('gravestone', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) { const a = Math.atan2(e.y - P.y, e.x - P.x), m = 3 + swUp('undead', 'nRider'); for (let i = 0; i < m; i++) { const d = (i - (m - 1) / 2) * 74; addRunner('rider', 'gravestone', P.x - Math.cos(a) * 110 - Math.sin(a) * d, P.y - Math.sin(a) * 110 + Math.cos(a) * d, a, { v: v * 3, sp: 500, dur: 1.05, r: 42, push: 50, size: 130 }); } SFX.play('march'); shake(4); }
  SFX.play('bonespike'); s.cd = cooldown('gravestone'); faceTo(e);
}
const tickGraves = dt => G.skills.gravestone && swLive(treeState(), 'graves', dt, g => { if (g.t <= 0) return; if (swEvery(g, 'tick', 0.45, dt)) swRing(g.x, g.y, g.r, BASE_DMG.gravestone * 0.6 * g.k, 'gravestone', e => neSlowed(e, 0.55, 0.6)); if (swEvery(g, 'hand', 0.9, dt)) for (const d of [-1, 1]) art('hands', g.x + d * g.r * 0.55, g.y + 16 + d * 8, 78, 0.7, { stand: true }); });

// ---- 骨矛流 ----
const spearBeforeGrow = ncSpear;
ncSpear = function (x, y, ang, child, mult) {
  spearBeforeGrow(x, y, ang, child, mult); if (!G.grow || child) return; const s = G.skills.bonespear, v = BASE_DMG.bonespear, k = s.k = (s.k || 0) + 1;
  if (grown('bonespear', 2) && k % 2 === 0) for (let i = 0, n = 2 + swUp('bone', 'nFan'); i < n; i++) spearBeforeGrow(x, y, ang + (i % 2 ? -1 : 1) * 0.2 * (1 + (i >> 1)), true, 0.7);
  if (grown('bonespear', 3) && k % 3 === 0) { const c = thickest(360, 100) || nearest(360); if (!c) return; const cx = c.x, cy = c.y; for (let i = 0, n = 8 + swUp('bone', 'nRain'); i < n; i++) later(0.2 + i * 0.07, () => { const q = Math.random() * TAU, d = Math.sqrt(Math.random()) * 95, X = cx + Math.cos(q) * d, Y = cy + Math.sin(q) * d * 0.85; art('spearfall', X, Y, 100, 0.24); later(0.23, () => { swRing(X, Y, 52 * G.st.area, v * 0.7, 'bonespear'); art('spikes', X, Y + 10, 80, 0.35, { stand: true }); }); }); SFX.play('bonerain'); }
};
function tickSpears() {
  const T = treeState(); if (!G.skills.bonespear || !grown('bonespear', 1)) return; const live = G.ncshots.filter(a => a.kind === 'spear');
  for (const a of new Set([...live, ...(T.spearWas || [])])) { const all = [...a.hit]; for (const e of all.slice(a.spur || 0)) { swRing(e.x, e.y, 56 * G.st.area, a.base * 0.3 * (1 + swUp('bone', 'nSpur')), 'bonespear'); art('spikes', e.x, e.y + 12, 78, 0.35, { stand: true, gap: 0.05 }); } a.spur = all.length; } T.spearWas = live;
}
function castSpine() {
  const s = G.skills.bonespine, P = G.P, v = BASE_DMG.bonespine, e = thickest(320, 70) || nearest(320);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), x0 = P.x, y0 = P.y, r = 42 * swArea('bonespine');
  const row = (ang, k) => { const hit = new Set(); for (let i = 0; i < 6; i++) later(i * 0.055, () => { const x = x0 + Math.cos(ang) * (52 + i * 50), y = y0 + Math.sin(ang) * (52 + i * 50); for (const o of [...G.enemies]) if (!o.dead && !o.under && !hit.has(o) && farOf(o, x, y) <= r + o.r) { hit.add(o); growHit(o, v * k, 'bonespine'); } art('spikes', x, y + 14, 88 * swArea('bonespine'), 0.45, { stand: true }); }); };
  row(a, 1); if (grown('bonespine', 1)) for (const d of [-0.42, 0.42]) row(a + d, 0.6 * (1 + swUp('bone', 'nFork')));
  if (grown('bonespine', 2)) { const x = e.x, y = e.y; later(0.35, () => { swRing(x, y, 74 * swArea('bonespine'), v * 0.9, 'bonespine', o => { stunEnemy(o, 1 + swUp('bone', 'nCage')); pullTo(o, x, y, 0.2); }); growList('ribs').push({ x, y, t: 0, dur: 1 + swUp('bone', 'nCage') }); SFX.play('trap'); }); }
  if (grown('bonespine', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.6, () => { const c = thickest(330, 140) || nearest(330); if (!c) return; const { x, y } = c, R = 135 * swArea('bonespine') * (1 + swUp('bone', 'nDragon')); art('dragon', x, y + 34, 260, 1.25, { stand: true }); later(0.3, () => { swRing(x, y, R, v * 1.3, 'bonespine', o => pushAway(o, x, y, 30)); SFX.play('quake'); shake(6); }); later(0.65, () => { greenBoom(x, y + 10, R, v * 1.8, 'bonespine'); SFX.play('corpseboom'); shake(5); }); });
  SFX.play('bonespike'); s.cd = cooldown('bonespine'); faceTo(e); shake(2);
}
function castSkulls() {
  const s = G.skills.skullorbit, v = BASE_DMG.skullorbit;
  if (!nearest(240)) return;
  treeState().skulls = { n: 3, r: 84 * G.st.area, t: 0, dur: 5 + (s.b.dur || 0), hit: new Map(), bite: 0.5, chip: 0.6 };
  if (grown('skullorbit', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) later(0.5, () => { const c = thickest(330, 140) || nearest(330); if (!c) return; const { x, y } = c; art('king', x, y - 6, 150, 0.38); later(0.37, () => { const R = 140 * G.st.area; swRing(x, y, R, v * 6 * (1 + swUp('bone', 'nKing')), 'skullorbit', o => stunEnemy(o, 0.7)); growList('kingskull').push({ x, y: y - 6, t: 0, dur: 0.55 }); art('greenblast', x, y - 6, R * 1.6, 0.5); SFX.play('corpseboom'); shake(7); }); });
  SFX.play('summon'); s.cd = cooldown('skullorbit');
}
const skullAt = (o, i) => { const a = o.t * 3.4 + i / o.n * TAU; return { x: G.P.x + Math.cos(a) * o.r, y: G.P.y + Math.sin(a) * o.r * 0.9, a: a + Math.PI / 2 }; };
function tickSkulls(dt) {
  const T = treeState(), o = T.skulls, v = BASE_DMG.skullorbit; for (const k of T.kingskull || []) k.t += dt; if (T.kingskull) T.kingskull = T.kingskull.filter(k => k.t < k.dur);
  if (!G.skills.skullorbit) return;
  swLive(T, 'biters', dt, b => bzChase(b, dt, 420, 20, 0.45, e => growHit(e, v * 1.3 * (1 + swUp('bone', 'nBite')), 'skullorbit')));
  if (!o) return; if ((o.t += dt) >= o.dur) { T.skulls = null; return; }
  const guard = grown('skullorbit', 2);
  for (let i = 0; i < o.n; i++) { const q = skullAt(o, i); for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, q.x, q.y) <= 26 + e.r && G.t - (o.hit.get(e) ?? -9) >= 0.4) { o.hit.set(e, G.t); growHit(e, v, 'skullorbit'); } if (guard) for (const b of G.shots) if (b.left > 0 && farOf(b, q.x, q.y) < 34) { b.left = 0; addParts(b.x, b.y, 5, '#efe6cc', 120, 0.3, 4); } }
  if (grown('skullorbit', 1) && swEvery(o, 'bite', 0.9, dt)) { const q = skullAt(o, Math.floor(o.t) % o.n), e = nearestTo(q.x, q.y, 300); if (e) growList('biters').push({ x: q.x, y: q.y, ang: Math.atan2(e.y - q.y, e.x - q.x), t: 0, dur: 1.3, hit: new Map() }); }
  if (guard && swEvery(o, 'chip', 0.8, dt)) { const n = 3 + swUp('bone', 'nChip'); for (let i = 0; i < n; i++) { const q = skullAt(o, i % o.n), a = Math.atan2(q.y - G.P.y, q.x - G.P.x) + (i >= o.n ? 0.5 : 0); treeShot('g_splinter', q.x, q.y, a, { id: 'skullorbit', dmg: v * 0.6, left: 220, speed: 480, w: 22, max: 3, size: 40 }); } }
}

// ---- 屍爆流 ----
const neKillBefore = CLS_HOOK.necro.kill;
CLS_HOOK.necro.kill = function (e) { neKillBefore.call(this, e); if (G.grow && G.skills.corpse && grown('corpse', 1) && Math.random() < 0.25 + swUp('plague', 'nChain')) ncQueueBoom(e.x, e.y); };
const boomBeforeGrow = ncBoom;
ncBoom = function (b) {
  boomBeforeGrow(b); if (!G.grow || !G.skills.corpse) return; const v = BASE_DMG.corpse, { x, y } = b;
  art('greenblast', x, y - 10, 120 * swArea('corpse'), 0.4, { gap: 0.04 });
  if (grown('corpse', 2)) for (let i = 0, n = 6 + swUp('plague', 'nFrag'); i < n; i++) treeShot('g_splinter', x, y, i / n * TAU + x, { id: 'corpse', dmg: v * 0.5, left: 170, speed: 480, w: 20, max: 2, size: 38 });
  if (grown('corpse', 3) && growList('slimes').length < 8) growList('slimes').push({ x, y, r: 62 * swArea('corpse'), t: 0, dur: 3 + swUp('plague', 'nPlague'), tick: 0.2 });
};
const tickSlimes = dt => G.skills.corpse && swLive(treeState(), 'slimes', dt, p => { if (swEvery(p, 'tick', 0.5, dt)) swRing(p.x, p.y, p.r, BASE_DMG.corpse * 0.35, 'corpse'); });
const addSwarm = (x, y, ang, k, dur) => { const L = growList('swarms'); if (L.length < 9) L.push({ x, y, ang, k, t: 0, dur, hit: new Map() }); };
function castSwarm() {
  const s = G.skills.bugswarm, P = G.P, v = BASE_DMG.bugswarm, e = nearest(340);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), d = 4 + (s.b.dur || 0) + swUp('plague', 'nSwarm'); if (grown('bugswarm', 1)) for (const q of [-0.7, 0.7]) addSwarm(P.x, P.y, a + q, 1, d); else addSwarm(P.x, P.y, a, 1, d);
  if (grown('bugswarm', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) { const n = 5 + swUp('plague', 'nLocust'); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 62; addRunner('swarm', 'bugswarm', P.x - Math.cos(a) * 160 - Math.sin(a) * o, P.y - Math.sin(a) * 160 + Math.cos(a) * o, a, { v: v * 3.6, sp: 370, dur: 1.4, r: 42, push: 0, size: 118 }); } SFX.play('summon'); shake(3); }
  SFX.play('summon'); s.cd = cooldown('bugswarm'); faceTo(e);
}
const tickSwarms = dt => G.skills.bugswarm && swLive(treeState(), 'swarms', dt, w => bzChase(w, dt, 210, 38 * (w.k < 1 ? 0.8 : 1), 0.35, e => { growHit(e, BASE_DMG.bugswarm * w.k, 'bugswarm'); if (e.dead && grown('bugswarm', 2) && w.k === 1) addSwarm(e.x, e.y, Math.random() * TAU, 0.6 * (1 + swUp('plague', 'nEgg')) * 0.999, 2.4); }));
function castPot() {
  const s = G.skills.witchpot, e = thickest(310, 95) || nearest(310);
  if (!e) return;
  s.k = (s.k || 0) + 1; growList('pots').push({ x: e.x, y: e.y, r: 98 * swArea('witchpot'), t: 0, dur: 4, tick: 0.3, pop: 0.5, tip: grown('witchpot', 3) && s.k % 2 === 0 });
  SFX.play('summon'); s.cd = cooldown('witchpot'); faceTo(e);
}
const rust = e => { if (grown('witchpot', 2)) { e.vuln = Math.max(e.vulnT > 0 && e.vuln || 0, 0.15 + swUp('plague', 'nRust')); e.vulnT = Math.max(e.vulnT || 0, 3); } };
function tickPots(dt) {
  const v = BASE_DMG.witchpot; if (!G.skills.witchpot) return;
  swLive(treeState(), 'pots', dt, p => {
    if (swEvery(p, 'tick', 0.45, dt)) swRing(p.x, p.y, p.r, v * 0.65, 'witchpot', rust);
    if (grown('witchpot', 1) && swEvery(p, 'pop', 0.8, dt)) for (let i = 0, n = 2 + swUp('plague', 'nBubble'); i < n; i++) { const a = p.t * 2 + i / n * TAU, d = p.r * 1.05; growToss('bubble', p.x, p.y - 34, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.85, 0.5, { id: 'witchpot', size: 36, high: 50, still: true, land: (x, y) => greenBoom(x, y, 50 * swArea('witchpot'), v * 0.7, 'witchpot', rust) }); }
    if (p.t >= p.dur && p.tip) { const R = 165 * swArea('witchpot') * (1 + swUp('plague', 'nTide')); swRing(p.x, p.y, R, v * 4, 'witchpot', e => { rust(e); pushAway(e, p.x, p.y, 50); }); art('wave', p.x, p.y, R * 2.1, 0.6); SFX.play('corpseboom'); shake(5); }
  });
}

GROW_HOOK.necro = {
  before() {},
  after(dt) {
    const S = G.skills;
    if (S.ghostwisp?.cd <= 0) castGhosts();
    if (S.gravestone?.cd <= 0) castGrave();
    if (S.bonespine?.cd <= 0) castSpine();
    if (S.skullorbit?.cd <= 0) castSkulls();
    if (S.bugswarm?.cd <= 0) castSwarm();
    if (S.witchpot?.cd <= 0) castPot();
    for (const r of treeState().ribs || []) r.t += dt; if (treeState().ribs) treeState().ribs = treeState().ribs.filter(r => r.t < r.dur);
    tickMinions(); tickGhosts(dt); tickGraves(dt); tickSpears(); tickSkulls(dt); tickSlimes(dt); tickSwarms(dt); tickPots(dt); tickToss(dt); tickRunners(dt);
  },
};
GROW_ART.necro = {
  sheet: { ghost: [0, 0.716, .5], ship: [1, 0.867, .5], rider: [2, 0.802, .5], hands: [3, 0.831], spikes: [4, 0.831], dragon: [5, 0.841], skull: [6, 0.735, .5], greenblast: [7, 0.806, .5], swarm: [8, 0.801, .5], pot: [9, 0.899], wave: [10, 0.757, .5], slime: [11, 0.696, .5] },
  one: { tomb: [0, 184, 218], spear: [1, 218, 64], spearfall: [2, 59, 218], ribcage: [3, 196, 218], king: [4, 192, 218], splinter: [5, 218, 87], bubble: [6, 218, 217], gflame: [7, 142, 218], bshield: [8, 213, 218] },
  max: { greenblast: 330, wave: 350, dragon: 260 },
  draw(T, P, now) {
    const fade = (o, a = 5, b = 3) => Math.min(1, o.t * a, (o.dur - o.t) * b), loop = (o, n = 10) => Math.floor((now + (o.x || 0)) * n) % 6;
    for (const p of T.slimes || []) growCell('slime', loop(p, 7), p.x, p.y, p.r * 2.2, { floor: true, alpha: fade(p, 6, 2.5) * 0.85 });
    for (const p of T.pots || []) { growCell('slime', loop(p, 7), p.x, p.y + 6, Math.min(230, p.r * 2.1), { floor: true, alpha: fade(p, 4, 4) * 0.85 }); growCell('pot', loop(p, 9), p.x, p.y + 18, 106 * Math.min(1, p.t * 6), { stand: true, alpha: Math.min(1, (p.dur - p.t) * 6) }); }
    for (const g of T.graves || []) if (g.t > 0) growOne('tomb', g.x, g.y + 14 + (1 - Math.min(1, g.t * 6)) * 20, g.k === 1 ? 84 : 66, { stand: true, alpha: fade(g, 7, 5) });
    for (const r of T.ribs || []) growOne('ribcage', r.x, r.y + 26, 132 * Math.min(1, r.t * 9), { stand: true, alpha: Math.min(1, (r.dur - r.t) * 6) });
    if (T.skulls) for (let i = 0; i < T.skulls.n; i++) { const q = skullAt(T.skulls, i); growCell('skull', loop(q, 9), q.x, q.y - 14, 66, { rot: q.a, flipY: Math.cos(q.a) < 0, alpha: fade(T.skulls, 5, 4) }); }
    for (const b of T.biters || []) growCell('skull', loop(b, 12), b.x, b.y - 14, 72, { rot: b.ang, flipY: Math.cos(b.ang) < 0, alpha: fade(b, 9, 6) });
    for (const k of T.kingskull || []) growOne('king', k.x, k.y, 150, { alpha: Math.min(1, (k.dur - k.t) * 5) });
    for (const g of T.ghosts || []) growCell('ghost', loop(g, 10), g.x, g.y - 18, 78, { rot: g.ang, flipY: Math.cos(g.ang) < 0, alpha: fade(g, 6, 5) * 0.92 });
    for (const w of T.swarms || []) growCell('swarm', Math.floor(now * 16 + w.x) % 6, w.x, w.y - 16, w.k === 1 ? 104 : 72, { alpha: fade(w, 6, 5) });
    for (const k of T.runners || []) growCell(k.key, Math.floor(now * 13) % 6, k.x, k.y - 20, k.size, { rot: levelAng(k.ang), flipY: Math.cos(k.ang) < 0, alpha: fade(k, 8, 5) });
    drawToss(T);
  },
};
