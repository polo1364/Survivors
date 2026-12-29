// 盜賊的進化天賦：鉤刃流（飛索與鋸輪）、陷阱流（火藥桶與鐵蒺藜）、財寶流（骰子與寶箱怪）。
// 丟出去才炸的 growToss、地上的火 addFire、一路衝過去的 addRunner 在 growth_ranger.js。
addGrowTrees('thief', [{
  hook: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 1 cdr:1 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 crit 5 23|2 3 cdr:2 3 13|3 0 cdr:0 3 10|3 1 area:1 3 21|3 2 critd 5 22|4 0 area:0 3 30|4 1 haste 3 31|4 3 area:2 3 23',
  trap: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 3 cdr:2 3 03|2 0 s1 1 10|2 1 cdr:1 3 11|2 3 s3 1 13|3 0 area:0 3 20|3 1 area:1 3 21|3 2 crit 5 31|3 3 area:2 3 23|4 1 critd 5 31|4 2 haste 3 32|4 3 hp 3 33',
  loot: '0 1 2|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 2 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 cdr:1 3 11|2 2 cdr:2 3 12|2 3 crit 5 22|3 0 haste 3 20|3 1 area:1 3 21|3 3 critd 5 23|4 1 def 3 31|4 3 hp 3 33',
}, {
  hook: '0 1 3|0 0 tBack 5 P|0 1 tTrip 3 P|0 3 tTwin 5 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 3 dmg:2 5 03|2 0 s1 1 10|2 1 dmg:1 5 11|2 3 s3 1 13|3 0 tChain 2 20|3 1 tLine 5 21|3 2 critd 5 31|3 3 tSpark 3 23|4 1 cdr:1 3 31|4 2 boss 3 32|4 3 cdr:2 3 33',
  trap: '0 1 2|0 0 tBait 3 P|0 1 tOil 3 P|0 2 tCut 5 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 dmg:1 5 11|2 2 dmg:2 5 12|2 3 critd 5 22|3 0 tLink 5 20|3 1 tKeg 2 21|3 3 boss 3 23|4 1 cdr:1 3 31|4 3 crit 5 33',
  loot: '0 2 3|0 0 tLoot 2 P|0 2 tDie 5 P|0 3 tSpit 5 P|1 0 s1 1 00|1 2 dmg:1 5 02|1 3 s3 1 03|2 0 dmg:0 5 10|2 1 critd 5 20|2 2 s2 1 12|3 1 boss 3 21|3 2 tLuck 3 22|3 3 dmg:2 5 13|4 0 tScat 2 20|4 2 cdr:1 3 32|4 3 tGulp 3 33',
}, {
  hook: '0 1 2|0 0 tChain 2 P|0 1 tLine 5 P|0 2 tSpark 3 P|1 0 tRing 2 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 tFlail 3 11|2 2 tSaw 5 12|2 3 boss 3 22|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 3 crit 5 23|4 1 cdr:1 3 31|4 3 critd 5 33',
  trap: '0 2 3|0 0 tLink 5 P|0 2 tKeg 2 P|0 3 tSpike 5 P|1 0 s1 1 00|1 2 tPile 3 02|1 3 s3 1 03|2 0 tBomb 2 10|2 1 boss 3 20|2 2 s2 1 12|3 1 crit 5 21|3 2 dmg:1 5 22|3 3 tFloor 3 13|4 0 dmg:0 5 20|4 2 cdr:1 3 32|4 3 dmg:2 5 33',
  loot: '0 2 3|0 0 tScat 2 P|0 2 tLuck 3 P|0 3 tGulp 3 P|1 0 tGold 2 00|1 2 s2 1 02|1 3 tBoss 5 03|2 0 s1 1 10|2 2 tBigDie 3 12|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 boss 3 32|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 cdr:0 3 30|4 1 crit 5 31|4 2 cdr:1 3 32',
}]);
Object.assign(GROW_STATS, {
  tBack: ['talent_mastery', 0.1, '%', ['回鉤傷害', 'Return Damage', '戻り鉤ダメージ']], tChain: ['icon_wave_mastery', 1, 'n', ['連鉤次數', 'Chain Hooks', '連鎖の回数']], tRing: ['icon_wave_mastery', 4, 'n', ['鉤刃數量', 'Storm Hooks', '鉤刃の数']],
  tTrip: ['icon_shield_bash', 0.2, 's', ['絆倒時間', 'Trip Time', '転倒時間']], tLine: ['talent_mastery', 0.1, '%', ['側索傷害', 'Rope Damage', '側索ダメージ']], tFlail: ['talent_reach', 0.12, '%', ['甩鎖範圍', 'Whirl Area', '振り回し範囲']],
  tTwin: ['talent_mastery', 0.1, '%', ['副輪傷害', 'Twin Damage', '副輪ダメージ']], tSpark: ['talent_reach', 0.12, '%', ['火花範圍', 'Spark Area', '火花の範囲']], tSaw: ['talent_mastery', 0.1, '%', ['巨輪傷害', 'Saw Damage', '巨輪ダメージ']],
  tBait: ['talent_reach', 0.12, '%', ['誘餌範圍', 'Bait Area', '餌の範囲']], tLink: ['talent_mastery', 0.1, '%', ['引爆傷害', 'Blast Damage', '連鎖爆発ダメージ']], tBomb: ['icon_wave_mastery', 1, 'n', ['炸彈數量', 'Bombs', '爆弾の数']],
  tOil: ['talent_head_start', 0.5, 's', ['火油時間', 'Oil Fire Time', '油火の時間']], tKeg: ['icon_wave_mastery', 1, 'n', ['小桶數量', 'Small Kegs', '小樽の数']], tPile: ['talent_reach', 0.12, '%', ['火藥庫範圍', 'Stockpile Area', '火薬庫の範囲']],
  tCut: ['talent_mastery', 0.1, '%', ['流血傷害', 'Bleed Damage', '出血ダメージ']], tSpike: ['talent_mastery', 0.1, '%', ['彈刺傷害', 'Spike Damage', '跳ね棘ダメージ']], tFloor: ['talent_reach', 0.12, '%', ['地刃範圍', 'Blade Area', '地刃の範囲']],
  tLoot: ['icon_wave_mastery', 1, 'n', ['噴金數量', 'Burst Coins', '飛び散る金貨']], tScat: ['icon_wave_mastery', 2, 'n', ['散財數量', 'Scatter Coins', '散財の枚数']], tGold: ['icon_wave_mastery', 3, 'n', ['金雨數量', 'Rain Coins', '黄金の雨の数']],
  tDie: ['talent_mastery', 0.1, '%', ['第二顆傷害', '2nd Die Power', '2個目ダメージ']], tLuck: ['talent_reach', 0.12, '%', ['大獎範圍', 'Jackpot Area', '大当たりの範囲']], tBigDie: ['talent_reach', 0.12, '%', ['巨骰範圍', 'Giant Die Area', '巨大サイコロの範囲']],
  tSpit: ['talent_mastery', 0.1, '%', ['吐金傷害', 'Spit Damage', '金吐きダメージ']], tGulp: ['talent_reach', 0.12, '%', ['吞噬範圍', 'Gulp Area', '丸呑み範囲']], tBoss: ['talent_mastery', 0.1, '%', ['寶箱王傷害', 'King Damage', '宝箱王ダメージ']],
});
GROW_MOVES.thief = {
  hook: [
    { skill: 'hooksweep', art: 'hooksweep', base: 1.26, step: 1.13, name: ['鉤刃掃', 'Hook Sweep', '鉤刃払い'], text: ['朝最近的敵人甩出 3 道鉤刃，穿過敵人', 'Flings 3 piercing hooks at the nearest enemy', '一番近い敵へ貫通する鉤刃を3本放つ'], steps: [
      ['backhook', ['回鉤', 'Backhook', '戻り鉤'], ['鉤刃拉回來時，沿路再割一次', 'Hooks cut again on the way back', '鉤刃が戻る時、もう一度斬る']],
      ['chainhook', ['連環鉤', 'Chain Hook', '連鎖鉤'], ['打中後彈向旁邊 3 個敵人', 'On hit it jumps to 3 nearby enemies', '当たると近くの3体へ跳ねる']],
      ['hookstorm', ['千鉤', 'Hook Storm', '千鉤'], ['每第 4 次，向四周甩出一整圈鉤刃', 'Every 4th cast flings hooks in every direction', '4回ごとに全方向へ鉤刃を放つ']]] },
    { skill: 'grapple', free: true, art: 17, like: 'backhook', cd: 3, dmg: 26, base: 0.421, step: 1.34, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['飛索', 'Grapple', '飛び縄'], text: ['射出飛索，把整條線的敵人拖回來', 'Fires a grapple that drags a whole line of enemies to you', '縄を放ち、一列の敵を引き寄せる'], steps: [
      [18, ['絆倒', 'Trip', '転倒'], ['被拖來的敵人會跌倒 0.7 秒', 'Dragged enemies are stunned for 0.7 seconds', '引き寄せた敵が0.7秒転ぶ']],
      [19, ['三索', 'Triple Grapple', '三本縄'], ['左右再各射出一條飛索', 'Fires one more grapple on each side', '左右にも1本ずつ縄を放つ']],
      [20, ['甩鎖', 'Chain Whirl', '鎖回し'], ['每第 2 次，抓著鎖鏈狠甩兩整圈', 'Every 2nd cast swings the chain around you twice', '2回ごとに鎖を2周振り回す']]] },
    { skill: 'yoyoblade', free: true, art: 21, like: 'hookM', cd: 2.8, dmg: 12, base: 0.379, step: 1.29, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['鋸輪', 'Saw Yoyo', 'のこぎり輪'], text: ['甩出鋸輪，停在怪堆磨 1.2 秒再收回', 'A saw yoyo grinds in the crowd for 1.2 seconds, then returns', 'のこぎり輪が1.2秒敵を削り、手元に戻る'], steps: [
      [22, ['雙輪', 'Twin Wheels', '双輪'], ['一次甩出兩個鋸輪', 'Throws two at once', '一度に2つ放つ']],
      [23, ['火花', 'Sparks', '火花'], ['磨的時候噴出火花，燙傷旁邊的敵人', 'Grinding throws sparks that burn enemies nearby', '削る時に火花が散り、周りの敵も焼く']],
      [24, ['巨輪', 'Giant Saw', '巨輪'], ['每第 3 次，巨大鋸輪一路輾過去', 'Every 3rd cast a giant saw rolls across the field', '3回ごとに巨大なのこぎり輪が駆け抜ける']]] },
  ],
  trap: [
    { skill: 'beartrap', art: 'beartrap', base: 2.26, step: 0.841, name: ['捕獸夾', 'Bear Trap', 'トラバサミ'], text: ['在腳下放夾子，夾住踩到的敵人', 'Drops traps that snap on whoever steps in', '足元に罠を置き、踏んだ敵を捕らえる'], steps: [
      ['bait', ['誘餌', 'Bait', '誘い餌'], ['夾子會一直把旁邊的敵人引過來', 'Traps keep luring nearby enemies in', '罠が周りの敵を誘い寄せ続ける']],
      ['chaintrap', ['連環爆', 'Chain Blast', '連鎖爆発'], ['夾子夾住敵人就爆炸，其他夾子也跟著炸', 'Traps explode when they snap, setting off all the others', '罠が作動すると爆発し、他の罠も誘爆する']],
      ['blasttrap', ['爆破', 'Demolition', '爆破'], ['每放第 3 個，往怪堆丟出 3 顆炸彈', 'Every 3rd trap also throws 3 bombs at a crowd', '3つ置くごとに、群れへ爆弾を3つ投げる']]] },
    { skill: 'powderkeg', free: true, art: 25, like: 'trapM', cd: 3.6, dmg: 30, base: 0.63, step: 0.967, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['火藥桶', 'Powder Keg', '火薬樽'], text: ['把火藥桶滾向怪堆，滾到就炸', 'Rolls a keg into the crowd and blows it up', '火薬樽を群れへ転がして爆発させる'], steps: [
      [26, ['火油', 'Oil Trail', '火の油'], ['滾過的地方留下燃燒的火油', 'Leaves burning oil where it rolls', '転がった跡に燃える油が残る']],
      [27, ['連桶', 'Keg Cluster', '連なる樽'], ['爆炸時再噴出 3 個小火藥桶', 'The blast throws out 3 small kegs', '爆発で小さな樽が3つ飛び出す']],
      [28, ['火藥庫', 'Stockpile', '火薬庫'], ['每第 3 次，天上砸下一整堆火藥桶', 'Every 3rd cast drops a whole pile of kegs', '3回ごとに樽の山が空から落ちる']]] },
    { skill: 'caltrops', art: 29, like: 'bait', cd: 4.8, dmg: 9, base: 0.54, step: 0.967, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['鐵蒺藜', 'Caltrops', '撒菱'], text: ['在身邊撒一地尖刺 4 秒，踩到會受傷變慢', 'Scatters spikes for 4 seconds that hurt and slow enemies', '周りに4秒間トゲを撒き、踏んだ敵を傷つけ遅くする'], steps: [
      [30, ['割傷', 'Laceration', '裂傷'], ['踩到的敵人離開後還會流血 3 秒', 'Enemies bleed for 3 seconds after stepping on them', '踏んだ敵は3秒間出血する']],
      [31, ['彈刺', 'Spring Spikes', '跳ね棘'], ['每 1.3 秒從地面彈起一排鐵刺', 'Every 1.3 seconds spikes spring up from the ground', '1.3秒ごとに地面から鉄の棘が跳ね上がる']],
      [32, ['地刃', 'Floor Blades', '地刃'], ['每第 2 次，腳下轉出一圈刀輪跟著你走', 'Every 2nd cast a ring of blades spins and follows you', '2回ごとに刃の輪が足元で回り、ついてくる']]] },
  ],
  loot: [
    { skill: 'coinshot', art: 'coinshot', base: 2.66, step: 1.02, name: ['金幣彈', 'Coin Shot', '金貨弾'], text: ['彈出一枚金幣，可以打穿敵人', 'Flicks a piercing coin at the nearest enemy', '貫通する金貨を弾き飛ばす'], steps: [
      ['plunder', ['噴金', 'Coin Burst', '金貨散り'], ['打倒的敵人會噴出 3 枚金幣彈', 'Defeated enemies burst into 3 flying coins', '倒した敵から金貨弾が3枚飛び出す']],
      ['coinM', ['散財', 'Scatter', '散財'], ['每第 3 次，往八方彈出金幣', 'Every 3rd shot scatters coins in 8 directions', '3回ごとに八方へ金貨を放つ']],
      ['goldrain', ['黃金雨', 'Golden Rain', '黄金の雨'], ['每第 5 次，怪堆上空落下黃金雨', 'Every 5th shot rains gold on a crowd', '5回ごとに群れの上へ黄金の雨が降る']]] },
    { skill: 'dicethrow', free: true, art: 33, like: 'coinM', cd: 3, dmg: 20, base: 0.452, step: 1.12, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['骰子', 'Lucky Dice', 'サイコロ'], text: ['往怪堆丟骰子，骰到幾點就炸幾次', 'Throws a die that explodes once per pip', '群れにサイコロを投げ、出た目の数だけ爆発する'], steps: [
      [34, ['雙骰', 'Double Dice', '二つ振り'], ['一次丟兩顆', 'Throws two dice', '一度に2つ投げる']],
      [35, ['好手氣', 'Lucky Hand', '幸運の手'], ['最少 3 點；骰到 6 還會噴出黃金噴泉', 'Never below 3, and a 6 erupts in a fountain of gold', '最低でも3。6が出ると黄金の噴水が湧く']],
      [36, ['巨骰', 'Giant Die', '巨大サイコロ'], ['每第 3 次，一顆巨骰砸下來震暈敵人', 'Every 3rd cast a giant die crashes down and stuns', '3回ごとに巨大なサイコロが落ち、敵を気絶させる']]] },
    { skill: 'mimicbox', free: true, art: 37, like: 'plunder', cd: 6, dmg: 15, base: 0.452, step: 1.16, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['寶箱怪', 'Mimic', 'ミミック'], text: ['丟出寶箱怪，自己追著敵人咬 4 秒', 'Throws a mimic that chases and bites enemies for 4 seconds', 'ミミックを放ち、4秒間敵を追って噛みつく'], steps: [
      [38, ['吐金', 'Coin Spit', '金吐き'], ['邊咬邊往外吐金幣', 'Spits coins while it bites', '噛みながら金貨を吐き出す']],
      [39, ['吞噬', 'Gulp', '丸呑み'], ['會把旁邊的敵人吸到嘴邊', 'Sucks nearby enemies toward its mouth', '周りの敵を口元へ吸い寄せる']],
      [40, ['寶箱王', 'Mimic King', '宝箱王'], ['每第 2 次，丟出的是巨大的寶箱王', 'Every 2nd cast throws a giant Mimic King', '2回ごとに巨大な宝箱王を放つ']]] },
  ],
};

// ---- 鉤刃流 ----
const hookBeforeGrow = thHook;
thHook = function (ang, o) {
  if (!G.grow || o.id !== 'hooksweep') return hookBeforeGrow(ang, o);
  const T = treeState(), s = G.skills.hooksweep, first = T.hookAt !== G.t;
  if (first) { const e = nearest(340); T.hookAt = G.t; T.hookTurn = e ? Math.atan2(e.y - G.P.y, e.x - G.P.x) - G.thDir : 0; if (e) faceTo(e); }   // 瞄準最近的敵人，不必一直往前走
  hookBeforeGrow(ang += T.hookTurn, o); if (!first) return; s.k = (s.k || 0) + 1;
  if (grown('hooksweep', 3) && s.k % 4 === 0) { const n = 14 + swUp('hook', 'tRing'); for (let i = 0; i < n; i++) growList('ringhooks').push({ x: G.P.x, y: G.P.y - 14, ang: ang + i / n * TAU, out: o.range * 0.85, t: 0, dur: 3, hit: new Map() }); SFX.play('hookstorm'); shake(2); }
};
function tickHooks(dt) {
  const T = treeState(), v = BASE_DMG.hooksweep; if (!G.skills.hooksweep) return;
  for (const h of G.thhooks) if (h.id === 'hooksweep') {
    if (grown('hooksweep', 1) && !h.out) { h.gb ??= new Set(); for (const e of G.enemies) if (!e.dead && !e.under && !h.gb.has(e) && farOf(e, h.x, h.y) <= 18 + e.r) { h.gb.add(e); growHit(e, v * 0.6 * (1 + swUp('hook', 'tBack')), 'hooksweep'); } }
    if (grown('hooksweep', 2) && !h.gc && h.hitOut.size) { h.gc = true; let a = [...h.hitOut][0]; const seen = new Set(h.hitOut); for (let i = 0, n = 3 + swUp('hook', 'tChain'); i < n; i++) { const o = nearestTo(a.x, a.y, 190, seen); if (!o) break; seen.add(o); G.thlines.push({ x1: a.x, y1: a.y, x2: o.x, y2: o.y, t: 0 }); a = { x: o.x, y: o.y }; growHit(o, v * 0.7, 'hooksweep'); } }
  }
  swLive(T, 'ringhooks', dt, h => flyBack(h, dt, 620, 18, 0.25, e => growHit(e, v * 0.7, 'hooksweep')));
}
function castGrapple() {
  const s = G.skills.grapple, P = G.P, foes = foesNear(330);
  if (!foes.length) return;
  const e = thickest(330, 80) || foes[0], a = Math.atan2(e.y - P.y, e.x - P.x), L = 320 * swArea('grapple'), v = BASE_DMG.grapple;
  const go = (ang, k) => growList('graps').push({ ang, len: L, k, t: 0, dur: 0.55, got: false }); go(a, 1); if (grown('grapple', 2)) for (const d of [-0.5, 0.5]) go(a + d, 0.65 * (1 + swUp('hook', 'tLine')));
  if (grown('grapple', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) for (const t of [0.6, 0.95]) later(t, () => { const R = 145 * swArea('grapple') * (1 + swUp('hook', 'tFlail')); swRing(G.P.x, G.P.y, R, v * 1.1, 'grapple', e => pushAway(e, G.P.x, G.P.y, 20)); art('chainwhirl', G.P.x, G.P.y - 6, R * 2.1, 0.4); SFX.play('hookstorm'); shake(3); });
  SFX.play('hook'); s.cd = cooldown('grapple'); faceTo(e);
}
function tickGrapple(dt) {
  const v = BASE_DMG.grapple; if (!G.skills.grapple) return;
  swLive(treeState(), 'graps', dt, g => {
    if (g.got || g.t < 0.18) return; g.got = true; const P = G.P, c = Math.cos(g.ang), n = Math.sin(g.ang);
    for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, P.x, P.y, P.x + c * g.len, P.y + n * g.len) <= 30 + e.r) { growHit(e, v * g.k, 'grapple'); if (e.dead) continue; pullTo(e, P.x + c * 60, P.y + n * 60, 0.35); if (grown('grapple', 1)) stunEnemy(e, 0.7 + swUp('hook', 'tTrip')); }
    SFX.play('trap'); shake(2);
  });
}
function castYoyo() {
  const s = G.skills.yoyoblade, P = G.P, e = thickest(300, 80) || nearest(300), v = BASE_DMG.yoyoblade;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), d = Math.min(240, farOf(e, P.x, P.y)); growList('yoyos').push({ x: P.x, y: P.y, ang: a, out: d, k: 1, t: 0, dur: 4, hold: 1.2, tick: 0.1, spark: 0.3 });
  if (grown('yoyoblade', 1)) growList('yoyos').push({ x: P.x, y: P.y, ang: a + 0.9, out: Math.max(110, d * 0.85), k: 0.7 * (1 + swUp('hook', 'tTwin')), t: 0, dur: 4, hold: 1.2, tick: 0.2, spark: 0.4 });
  if (grown('yoyoblade', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.3, () => { addRunner('sawyoyo', 'yoyoblade', G.P.x, G.P.y, a, { v: v * 5 * (1 + swUp('hook', 'tSaw')), sp: 380, dur: 1.15, r: 66, push: 20 }); SFX.play('hookstorm'); shake(4); });
  SFX.play('hook'); s.cd = cooldown('yoyoblade'); faceTo(e);
}
function tickYoyo(dt) {
  const v = BASE_DMG.yoyoblade, P = G.P; if (!G.skills.yoyoblade) return;
  swLive(treeState(), 'yoyos', dt, y => {
    if (y.out > 0) { const go = 520 * dt; y.x += Math.cos(y.ang) * go; y.y += Math.sin(y.ang) * go; y.out -= go; }
    else if (y.hold > 0) { y.hold -= dt; if (grown('yoyoblade', 2) && swEvery(y, 'spark', 0.35, dt)) { const R = 78 * swArea('yoyoblade') * (1 + swUp('hook', 'tSpark')); swRing(y.x, y.y, R, v * 0.6 * y.k, 'yoyoblade'); art('sparkburst', y.x, y.y - 10, R * 1.8, 0.3); } }
    else { const d = farOf(y, P.x, P.y), go = 560 * dt; if (d < 24) { y.gone = true; return; } y.x += (P.x - y.x) / d * go; y.y += (P.y - y.y) / d * go; }
    if (swEvery(y, 'tick', 0.22, dt)) swRing(y.x, y.y, 40 * swArea('yoyoblade'), v * 0.62 * y.k, 'yoyoblade');
  });
}

// ---- 陷阱流 ----
const placeBeforeGrow = thPlaceTrap;
thPlaceTrap = function (x, y) {
  placeBeforeGrow(x, y); if (!G.grow) return; const s = G.skills.beartrap, v = BASE_DMG.beartrap;
  if (!grown('beartrap', 3) || (s.k = (s.k || 0) + 1) % 3) return;
  const c = thickest(340, 110) || nearest(340); if (!c) return; const n = 3 + swUp('trap', 'tBomb');
  for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.random(); growToss('bomb', x, y - 14, c.x + Math.cos(a) * 55, c.y + Math.sin(a) * 42, 0.5 + i * 0.1, { id: 'beartrap', size: 44, land: (x, y) => { const R = 92 * swArea('beartrap'); swRing(x, y, R, v * 0.85, 'beartrap'); art('powderblast', x, y - 14, R * 2, 0.45); SFX.play('blast'); shake(3); } }); }
};
const trapBeforeGrow = thTrapGo;
thTrapGo = function (t, first) {
  const was = t.done; trapBeforeGrow(t, first); if (!G.grow || was || !t.done || !first || !grown('beartrap', 2)) return;
  [t, ...G.thtraps.filter(o => !o.done && o !== t)].forEach((o, i) => { o.done = true; const { x, y } = o; later(0.05 + 0.1 * i, () => { const R = 86 * swArea('beartrap'); swRing(x, y, R, BASE_DMG.beartrap * 0.75 * (1 + swUp('trap', 'tLink')), 'beartrap'); art('powderblast', x, y - 12, R * 1.9, 0.4); SFX.play('blast'); }); });
};
function tickBait(dt) {
  if (!G.skills.beartrap || !grown('beartrap', 1)) return;
  for (const t of G.thtraps) if (!t.done && swEvery(t, 'lure', 0.7, dt)) { const R = 135 * swArea('beartrap') * (1 + swUp('trap', 'tBait')); for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, t.x, t.y) < R) pullTo(e, t.x, t.y, 0.4); swRing(t.x, t.y, R, BASE_DMG.beartrap * 0.07, 'beartrap'); }
}
const kegBoom = (x, y, k, R) => { const r = R * swArea('powderkeg'); swRing(x, y, r, BASE_DMG.powderkeg * k, 'powderkeg'); art('powderblast', x, y - 14, r * 2.1, 0.5); SFX.play('blast'); shake(k > 1 ? 7 : 3); };
function castKeg() {
  const s = G.skills.powderkeg, P = G.P, e = thickest(340, 95) || nearest(340);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x); growList('kegs').push({ x: P.x, y: P.y, ang: a, left: Math.max(60, farOf(e, P.x, P.y)), t: 0, dur: 2, fire: 0.05 });
  if (grown('powderkeg', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.7, () => { const c = thickest(340, 150) || nearest(340); if (!c) return; const { x, y } = c; art('kegpile', x, y + 10, 160, 0.4); later(0.4, () => kegBoom(x, y, 2.3, 155 * (1 + swUp('trap', 'tPile')))); });
  SFX.play('cointoss'); s.cd = cooldown('powderkeg'); faceTo(e);
}
function tickKegs(dt) {
  if (!G.skills.powderkeg) return;
  swLive(treeState(), 'kegs', dt, b => {
    const go = 330 * dt; b.x += Math.cos(b.ang) * go; b.y += Math.sin(b.ang) * go; b.left -= go;
    if (grown('powderkeg', 1) && swEvery(b, 'fire', 0.16, dt)) addFire('powderkeg', b.x, b.y, 46 * G.st.area, BASE_DMG.powderkeg * 0.16, 2.2 + swUp('trap', 'tOil'));
    if (b.left > 0) return;
    b.gone = true; kegBoom(b.x, b.y, 1, 92);
    if (grown('powderkeg', 2)) for (let i = 0, n = 3 + swUp('trap', 'tKeg'); i < n; i++) { const q = i / n * TAU + b.ang; growToss('bomb', b.x, b.y - 10, b.x + Math.cos(q) * 105, b.y + Math.sin(q) * 85, 0.45 + i * 0.06, { id: 'powderkeg', size: 44, land: (x, y) => kegBoom(x, y, 0.55, 66) }); }
  });
}
function castCaltrops() {
  const s = G.skills.caltrops, P = G.P, R = 120 * swArea('caltrops');
  if (!nearest(R * 1.2)) return;
  for (const o of shuffled(foesNear(R))) hitEnemy(o, BASE_DMG.caltrops, 'caltrops');
  growList('thorns2').push({ x: P.x, y: P.y, r: R, t: 0, dur: 4, tick: 0.4, up: 0.7, seed: Math.random() * TAU });
  if (grown('caltrops', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) growList('floors').push({ r: 115 * swArea('caltrops') * (1 + swUp('trap', 'tFloor')), t: 0, dur: 3.2, tick: 0.1 });
  SFX.play('trap'); s.cd = cooldown('caltrops');
}
function tickCaltrops(dt) {
  const T = treeState(), v = BASE_DMG.caltrops, P = G.P; if (!G.skills.caltrops) return;
  swLive(T, 'thorns2', dt, z => {
    if (swEvery(z, 'tick', 0.45, dt)) swRing(z.x, z.y, z.r, v * 0.5, 'caltrops', e => { e.slowK = Math.min(e.slowT > 0 && e.slowK || 1, 0.6); e.slowT = Math.max(e.slowT || 0, 0.6); if (grown('caltrops', 1)) { e.thCut = G.t + 3; e.thCutN ??= 0.5; } });
    if (grown('caltrops', 2) && swEvery(z, 'up', 1.3, dt)) { swRing(z.x, z.y, z.r, v * 1.8 * (1 + swUp('trap', 'tSpike')), 'caltrops', e => stunEnemy(e, 0.2)); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + z.t, d = z.r * 0.62; art('ironspikes', z.x + Math.cos(a) * d, z.y + Math.sin(a) * d * 0.85 + 12, 92, 0.4, { stand: true }); } SFX.play('trap'); }
  });
  if (grown('caltrops', 1)) for (const e of G.enemies) if (!e.dead && e.thCut > G.t && (e.thCutN -= dt) <= 0) { e.thCutN = 0.5; growHit(e, v * 0.42 * (1 + swUp('trap', 'tCut')), 'caltrops'); }
  swLive(T, 'floors', dt, f => { if (swEvery(f, 'tick', 0.3, dt)) swRing(P.x, P.y, f.r, v * 0.75, 'caltrops'); });
}

// ---- 財寶流 ----
const coin = (x, y, a, k, id = 'coinshot') => treeShot('g_coin', x, y, a, { id, dmg: BASE_DMG[id] * k, left: 280, speed: 520, w: 24, max: 3, size: 36, spin: true });
const coinBeforeGrow = thCoin;
thCoin = function (x, y, ang, ratio) {
  coinBeforeGrow(x, y, ang, ratio); if (!G.grow) return; const s = G.skills.coinshot, P = G.P, k = s.k = (s.k || 0) + 1, v = BASE_DMG.coinshot;
  if (grown('coinshot', 2) && k % 3 === 0) for (let i = 0, n = 8 + swUp('loot', 'tScat'); i < n; i++) coin(P.x, P.y, ang + i / n * TAU, 0.75);
  if (grown('coinshot', 3) && k % 5 === 0) { const c = thickest(360, 120) || nearest(360); if (!c) return; const cx = c.x, cy = c.y; for (let i = 0, n = 10 + swUp('loot', 'tGold'); i < n; i++) later(0.2 + i * 0.07, () => { const q = Math.random() * TAU, d = Math.sqrt(Math.random()) * 105, X = cx + Math.cos(q) * d, Y = cy + Math.sin(q) * d * 0.85; art('coin', X, Y, 50, 0.24); later(0.23, () => { swRing(X, Y, 48 * G.st.area, v * 0.6, 'coinshot'); art('coinburst', X, Y - 8, 96, 0.35); }); }); SFX.play('cointoss'); }
};
function tickCoins() {
  const T = treeState(); if (!G.skills.coinshot || !grown('coinshot', 1)) return;
  const pop = e => { if (!e.dead || e.thPop) return; e.thPop = true; const a = Math.random() * TAU; for (let i = 0, n = 3 + swUp('loot', 'tLoot'); i < n; i++) coin(e.x, e.y, a + i / n * TAU, 0.6); art('coinburst', e.x, e.y - 12, 90, 0.35, { gap: 0.05 }); };
  const live = [...G.thcoins, ...T.shots.filter(s => s.kind === 'g_coin' && s.id === 'coinshot')]; for (const c of new Set([...live, ...(T.coinWas || [])])) c.hit.forEach(pop); T.coinWas = live;
}
function dieLand(x, y, k) {
  const v = BASE_DMG.dicethrow, lucky = grown('dicethrow', 2), n = Math.max(lucky ? 3 : 1, 1 + Math.floor(Math.random() * 6)), r = 64 * swArea('dicethrow');
  G.nums.push({ x, y: y - 46, text: String(n), t: 0, own: true }); growList('faces').push({ x, y, t: 0, dur: 0.5 + n * 0.09 });
  for (let i = 0; i < n; i++) later(0.09 * i, () => { const a = i * 2.4, d = i ? 46 : 0, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.85; swRing(X, Y, r, v * 0.62 * k, 'dicethrow'); art('coinburst', X, Y - 10, r * 1.9, 0.35); if (growReady('diceSnd', 0.15)) SFX.play('impact'); });
  if (lucky && n === 6) later(0.6, () => { const R = 135 * swArea('dicethrow') * (1 + swUp('loot', 'tLuck')); swRing(x, y, R, v * 2.2 * k, 'dicethrow'); art('goldfountain', x, y + 18, 230, 0.7, { stand: true }); SFX.play('cointoss'); shake(4); });
}
function castDice() {
  const s = G.skills.dicethrow, P = G.P, e = thickest(330, 90) || nearest(330);
  if (!e) return;
  const go = (e, k, t) => growToss('die6', P.x, P.y - 20, e.x, e.y, t, { id: 'dicethrow', size: 46, high: 80, roll: true, land: (x, y) => dieLand(x, y, k) }); go(e, 1, 0.45);
  if (grown('dicethrow', 1)) go(shuffled(foesNear(330).filter(o => farOf(o, e.x, e.y) > 60))[0] || e, 0.65 * (1 + swUp('loot', 'tDie')), 0.6);
  if (grown('dicethrow', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.8, () => { const c = thickest(330, 140) || nearest(330); if (!c) return; const { x, y } = c; art('die6', x, y + 20, 170, 0.36); later(0.35, () => { const R = 145 * swArea('dicethrow') * (1 + swUp('loot', 'tBigDie')); swRing(x, y, R, BASE_DMG.dicethrow * 2.8, 'dicethrow', o => stunEnemy(o, 0.9)); art('coinburst', x, y - 6, R * 2.1, 0.5); growList('faces').push({ x, y: y + 20, t: 0, dur: 0.6, size: 170 }); SFX.play('impact'); shake(7); }); });
  SFX.play('cointoss'); s.cd = cooldown('dicethrow'); faceTo(e);
}
function castMimic() {
  const s = G.skills.mimicbox, P = G.P, e = thickest(320, 90) || nearest(320);
  if (!e) return;
  const king = grown('mimicbox', 3) && (s.k = (s.k || 0) + 1) % 2 === 0;
  growToss('chestball', P.x, P.y - 20, e.x, e.y, 0.4, { id: 'mimicbox', size: king ? 110 : 60, high: 90, chest: true, land: (x, y) => { growList('chests').push({ x, y, king, k: king ? 1.7 * (1 + swUp('loot', 'tBoss')) : 1, r: (king ? 105 : 66) * G.st.area, t: 0, dur: 4 + (s.b.dur || 0), tick: 0, spit: 0.3, gulp: 0.2 }); if (king) shake(4); SFX.play('trap'); } });
  s.cd = cooldown('mimicbox'); faceTo(e);
}
function tickMimic(dt) {
  const v = BASE_DMG.mimicbox; if (!G.skills.mimicbox) return;
  swLive(treeState(), 'chests', dt, c => {
    const e = nearestTo(c.x, c.y, 380), d = e ? farOf(e, c.x, c.y) : 0; if (d > 26) { c.x += (e.x - c.x) / d * 120 * dt; c.y += (e.y - c.y) / d * 120 * dt; }
    if (swEvery(c, 'tick', 0.45, dt)) { swRing(c.x, c.y, c.r, v * 0.8 * c.k, 'mimicbox'); if (growReady('mimicSnd', 0.6)) SFX.play('trap'); }
    if (grown('mimicbox', 1) && swEvery(c, 'spit', 0.5, dt)) for (let i = 0; i < 3; i++) coin(c.x, c.y - 10, c.t * 2.6 + i / 3 * TAU, 0.55 * (1 + swUp('loot', 'tSpit')), 'mimicbox');
    if (grown('mimicbox', 2) && swEvery(c, 'gulp', 0.8, dt)) { const R = 165 * G.st.area * (1 + swUp('loot', 'tGulp')); for (const o of G.enemies) if (!o.dead && !o.under && farOf(o, c.x, c.y) < R) pullTo(o, c.x, c.y, 0.45); swRing(c.x, c.y, R, v * 0.22, 'mimicbox'); }
  });
}

GROW_HOOK.thief = {
  before() {},
  after(dt) {
    const S = G.skills, T = treeState();
    if (S.grapple?.cd <= 0) castGrapple();
    if (S.yoyoblade?.cd <= 0) castYoyo();
    if (S.powderkeg?.cd <= 0) castKeg();
    if (S.caltrops?.cd <= 0) castCaltrops();
    if (S.dicethrow?.cd <= 0) castDice();
    if (S.mimicbox?.cd <= 0) castMimic();
    for (const f of T.faces || []) f.t += dt; if (T.faces) T.faces = T.faces.filter(f => f.t < f.dur);
    tickHooks(dt); tickGrapple(dt); tickYoyo(dt); tickBait(dt); tickKegs(dt); tickCaltrops(dt); tickCoins(); tickMimic(dt); tickToss(dt); tickBurns(dt); tickRunners(dt);
  },
};
GROW_ART.thief = {
  sheet: { sawyoyo: [0, 0.912, .5], chainwhirl: [1, 0.758, .5], sparkburst: [2, 0.807, .5], keg: [3, 0.824, .5], powderblast: [4, 0.821, .5], oilfire: [5, 0.657, .5], ironspikes: [6, 0.818], floorblade: [7, 0.843, .5], coinburst: [8, 0.843, .5], mimic: [9, 0.868], dietumble: [10, 0.811, .5], goldfountain: [11, 0.882] },
  one: { hookhead: [0, 218, 132], chainbit: [1, 218, 51], coin: [2, 215, 218], caltrop: [3, 207, 218], die6: [4, 206, 218], bomb: [5, 187, 218], kegpile: [6, 218, 182], crown: [7, 218, 168], blood: [8, 217, 218] },
  max: { chainwhirl: 330, powderblast: 320, goldfountain: 240, coinburst: 300 },
  upright: ['hookhead'],
  draw(T, P, now) {
    const fade = (o, a = 5, b = 3) => Math.min(1, o.t * a, (o.dur - o.t) * b);
    const rope = (x1, y1, x2, y2) => { const d = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), n = Math.min(12, Math.floor(d / 46)); for (let i = 0; i < n; i++) growOne('chainbit', x1 + Math.cos(a) * (i + 0.5) * d / n, y1 + Math.sin(a) * (i + 0.5) * d / n, d / n + 4, { rot: a }); };
    for (const f of T.groundfires || []) growCell('oilfire', Math.floor((now + f.x) * 9) % 6, f.x, f.y, f.r * 2.3, { floor: true, alpha: fade(f, 6, 2.5) * 0.9 });
    for (const f of T.floors || []) growCell('floorblade', f.t < 0.1 ? 0 : f.t < 0.2 ? 1 : f.dur - f.t < 0.15 ? 4 : 2 + Math.floor(now * 14) % 2, P.x, P.y, Math.min(300, f.r * 2.1), { floor: true, alpha: 0.95 });
    for (const z of T.thorns2 || []) for (let i = 0; i < 14; i++) { const a = z.seed + i * 2.4, d = z.r * Math.sqrt((i + 0.7) / 14) * Math.min(1, z.t * 5); growOne('caltrop', z.x + Math.cos(a) * d, z.y + Math.sin(a) * d * 0.86, 36, { rot: i % 3 * 0.2 - 0.2, alpha: fade(z, 9, 3) }); }
    for (const g of T.graps || []) { const k = g.t < 0.18 ? g.t / 0.18 : Math.max(0, 1 - (g.t - 0.18) / 0.37), d = g.len * k, x = P.x + Math.cos(g.ang) * d, y = P.y - 14 + Math.sin(g.ang) * d; rope(P.x, P.y - 14, x, y); growOne('hookhead', x, y, 74, { rot: g.ang, flipY: Math.cos(g.ang) < 0 }); }
    for (const h of T.ringhooks || []) growOne('hookhead', h.x, h.y, 62, { rot: h.back ? Math.atan2(h.y - P.y + 20, h.x - P.x) : h.ang, flipY: Math.cos(h.ang) < 0 });
    for (const y of T.yoyos || []) { rope(P.x, P.y - 16, y.x, y.y - 12); growCell('sawyoyo', Math.floor(now * 20) % 6, y.x, y.y - 12, 88); }
    for (const k of T.runners || []) growCell('sawyoyo', Math.floor(now * 18) % 6, k.x, k.y - 26, 190, { alpha: fade(k, 8, 5) });
    for (const b of T.kegs || []) growCell('keg', Math.floor(now * 14) % 6, b.x, b.y - 14, 72, { flip: Math.cos(b.ang) < 0 });
    for (const f of T.faces || []) growOne('die6', f.x, f.y, f.size || 46, { stand: true, alpha: Math.min(1, (f.dur - f.t) * 5) });
    for (const c of T.chests || []) { const s = c.king ? 170 : 92; growCell('mimic', Math.floor((now + c.dur) * 11) % 6, c.x, c.y + 16 - Math.abs(Math.sin(now * 8)) * 8, s, { stand: true, alpha: fade(c, 8, 4) }); if (c.king) growOne('crown', c.x, c.y + 16 - s * 0.7 - Math.abs(Math.sin(now * 8)) * 8, 58, { alpha: fade(c, 8, 4) }); }
    for (const b of T.tossed || []) { const k = clamp(b.t / b.dur, 0, 1), x = b.x0 + (b.x - b.x0) * k, y = b.y0 + (b.y - b.y0) * k - Math.sin(k * Math.PI) * b.high; if (b.roll) growCell('dietumble', Math.floor(now * 16) % 6, x, y, b.size * 1.2); else if (b.chest) growCell('mimic', 0, x, y, b.size, { rot: k * 6.28 }); else growOne(b.img, x, y, b.size, { rot: k * 7 }); }
    let n = 0; for (const e of G.enemies) if (!e.dead && e.thCut > now && n++ < 12) growOne('blood', e.x, e.y - e.r * 0.5, 24, { alpha: 0.85 });
  },
};
