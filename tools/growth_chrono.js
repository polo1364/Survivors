// 時空法師的進化天賦：停滯流（時鐘指針與沙漏）、加速流（齒輪與機械梟）、裂隙流（晶隕與虛空觸手）。
// 共用零件在 growth_swordsman.js；丟出去才落地的 growToss、一路衝過去的 addRunner 在 growth_ranger.js；自己追敵的 bzChase 在 growth_berserker.js。
addGrowTrees('chrono', [{
  stasis: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 1 cdr:1 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 crit 5 23|2 3 cdr:2 3 13|3 0 cdr:0 3 10|3 1 area:1 3 21|3 2 critd 5 22|4 0 area:0 3 30|4 1 haste 3 31|4 3 area:2 3 23',
  accel: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 3 cdr:2 3 03|2 0 s1 1 10|2 1 cdr:1 3 11|2 3 s3 1 13|3 0 crit 5 20|3 1 count:1 2 21|3 2 critd 5 31|3 3 dur:2 3 23|4 1 haste 3 31|4 2 hp 3 32|4 3 def 3 33',
  rift: '0 1 2|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 2 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 cdr:1 3 11|2 2 cdr:2 3 12|2 3 crit 5 22|3 0 area:0 3 20|3 1 count:1 2 21|3 3 critd 5 23|4 1 hp 3 31|4 3 haste 3 33',
}, {
  stasis: '0 1 3|0 0 cHold 3 P|0 1 cBack 5 P|0 3 cSink 3 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 3 dmg:2 5 03|2 0 s1 1 10|2 1 dmg:1 5 11|2 3 s3 1 13|3 0 cBreak 5 20|3 1 cChime 3 21|3 2 critd 5 31|3 3 cFlip 5 23|4 1 cdr:1 3 31|4 2 boss 3 32|4 3 cdr:2 3 33',
  accel: '0 1 2|0 0 cFan 2 P|0 1 cTooth 2 P|0 2 cOwl 5 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 dmg:1 5 11|2 2 dmg:2 5 12|2 3 critd 5 22|3 0 cEcho 3 20|3 1 cGrind 3 21|3 3 boss 3 23|4 1 cdr:1 3 31|4 3 crit 5 33',
  rift: '0 2 3|0 0 cPull 3 P|0 2 cShard 2 P|0 3 cArms 2 P|1 0 s1 1 00|1 2 dmg:1 5 02|1 3 s3 1 03|2 0 dmg:0 5 10|2 1 critd 5 20|2 2 s2 1 12|3 1 boss 3 21|3 2 cCrys 3 22|3 3 dmg:2 5 13|4 0 cAfter 5 20|4 2 cdr:1 3 32|4 3 cWrap 5 33',
}, {
  stasis: '0 1 2|0 0 cBreak 5 P|0 1 cChime 3 P|0 2 cFlip 5 P|1 0 cJail 2 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 cTower 5 11|2 2 cStorm 3 12|2 3 boss 3 22|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 3 crit 5 23|4 1 cdr:1 3 31|4 3 critd 5 33',
  accel: '0 2 3|0 0 cEcho 3 P|0 2 cGrind 3 P|0 3 cHoot 3 P|1 0 s1 1 00|1 2 cTrain 5 02|1 3 s3 1 03|2 0 cRay 5 10|2 1 boss 3 20|2 2 s2 1 12|3 1 crit 5 21|3 2 dmg:1 5 22|3 3 cFlock 2 13|4 0 dmg:0 5 20|4 2 cdr:1 3 32|4 3 dmg:2 5 33',
  rift: '0 2 3|0 0 cAfter 5 P|0 2 cCrys 3 P|0 3 cWrap 5 P|1 0 cHole 3 00|1 2 s2 1 02|1 3 cMaw 3 03|2 0 s1 1 10|2 2 cPlanet 3 12|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 boss 3 32|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 cdr:0 3 30|4 1 crit 5 31|4 2 cdr:1 3 32',
}]);
Object.assign(GROW_STATS, {
  cHold: ['icon_shield_bash', 0.2, 's', ['凍結時間', 'Freeze Time', '凍結時間']], cBreak: ['talent_mastery', 0.1, '%', ['碎時傷害', 'Shatter Damage', '砕時ダメージ']], cJail: ['icon_wave_mastery', 1, 'n', ['牢籠數量', 'Time Cages', '時の牢の数']],
  cBack: ['talent_mastery', 0.1, '%', ['分針傷害', '2nd Hand Damage', '分針ダメージ']], cChime: ['talent_reach', 0.12, '%', ['鐘聲範圍', 'Chime Area', '鐘の音の範囲']], cTower: ['talent_mastery', 0.1, '%', ['鐘樓傷害', 'Tower Damage', '時計塔ダメージ']],
  cSink: ['talent_reach', 0.12, '%', ['流沙範圍', 'Quicksand Area', '流砂の範囲']], cFlip: ['talent_mastery', 0.1, '%', ['翻轉傷害', 'Flip Damage', '反転ダメージ']], cStorm: ['talent_head_start', 0.5, 's', ['沙暴時間', 'Sandstorm Time', '砂嵐の時間']],
  cFan: ['icon_wave_mastery', 1, 'n', ['齊射數量', 'Volley Bolts', '斉射の数']], cEcho: ['talent_reach', 0.12, '%', ['殘響範圍', 'Echo Area', '残響の範囲']], cRay: ['talent_mastery', 0.1, '%', ['洪流傷害', 'Torrent Damage', '奔流ダメージ']],
  cTooth: ['icon_wave_mastery', 1, 'n', ['小齒輪數量', 'Small Gears', '小歯車の数']], cGrind: ['talent_head_start', 0.5, 's', ['咬合時間', 'Grind Time', '噛み合い時間']], cTrain: ['talent_mastery', 0.1, '%', ['列車傷害', 'Train Damage', '列車ダメージ']],
  cOwl: ['talent_mastery', 0.1, '%', ['機械梟傷害', 'Owl Damage', '機械梟ダメージ']], cHoot: ['talent_reach', 0.12, '%', ['報時範圍', 'Hoot Area', '時報の範囲']], cFlock: ['icon_wave_mastery', 2, 'n', ['梟群數量', 'Flock Size', '梟の群れの数']],
  cPull: ['talent_reach', 0.12, '%', ['引力範圍', 'Gravity Area', '引力の範囲']], cAfter: ['talent_mastery', 0.1, '%', ['餘震傷害', 'Quake Damage', '余震ダメージ']], cHole: ['talent_head_start', 0.3, 's', ['黑洞時間', 'Black Hole Time', 'ブラックホール時間']],
  cShard: ['icon_wave_mastery', 1, 'n', ['碎晶數量', 'Crystal Shards', '砕晶の数']], cCrys: ['talent_head_start', 0.5, 's', ['晶簇時間', 'Crystal Time', '晶簇の時間']], cPlanet: ['talent_reach', 0.12, '%', ['星球範圍', 'Planet Area', '惑星の範囲']],
  cArms: ['icon_wave_mastery', 1, 'n', ['觸手數量', 'Tentacles', '触手の数']], cWrap: ['icon_shield_bash', 0.1, 's', ['纏繞時間', 'Bind Time', '巻きつき時間']], cMaw: ['talent_reach', 0.12, '%', ['巨口範圍', 'Maw Area', '大口の範囲']],
});
GROW_MOVES.chrono = {
  stasis: [
    { skill: 'stopfield', art: 'stopfield', base: 1.78, step: 1.1, name: ['時停場', 'Time Field', '時停の場'], text: ['在怪堆展開時停場 4 秒，裡面的敵人變慢並持續受傷', 'Opens a 4-second field that slows and hurts enemies inside', '敵の群れに4秒間の場を張り、中の敵を遅くして傷つける'], steps: [
      ['freezeT', ['時間凍結', 'Time Freeze', '時間凍結'], ['展開的瞬間，凍住裡面的敵人 1 秒', 'Freezes everyone inside for 1 second when it opens', '張った瞬間、中の敵を1秒凍らせる']],
      ['stillness', ['碎時', 'Time Shatter', '砕時'], ['消失時整個場碎裂，炸傷裡面的敵人', 'The field shatters at the end, hurting all inside', '消える時に場が砕け、中の敵を傷つける']],
      ['timeprison', ['時之牢', 'Time Prison', '時の牢'], ['每第 2 次，把 6 個敵人關進冰牢，1.2 秒後爆開', 'Every 2nd cast cages 6 enemies, bursting after 1.2 seconds', '2回ごとに6体を氷の牢に閉じ込め、1.2秒後に爆発']]] },
    { skill: 'clockhand', free: true, art: 17, like: 'stasisM', cd: 3.6, dmg: 26, base: 0.29, step: 1.43, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['時鐘指針', 'Clock Hand', '時計の針'], text: ['巨大的指針繞著你掃一整圈', 'A giant clock hand sweeps a full circle around you', '巨大な針が周りをぐるりと一周なぎ払う'], steps: [
      [18, ['雙針', 'Twin Hands', '双針'], ['再加一支反方向轉的分針', 'Adds a second hand sweeping the other way', '逆向きに回る分針も加わる']],
      [19, ['整點鐘聲', 'Striking Hour', '時の鐘'], ['掃完敲響大鐘，震退周圍的敵人', 'A bell rings at the end, knocking enemies back', '払い終わると鐘が鳴り、周りの敵を押し返す']],
      [20, ['大鐘樓', 'Great Clock Tower', '大時計塔'], ['每第 3 次，一座大鐘樓從天砸下，震暈敵人', 'Every 3rd cast a clock tower crashes down and stuns', '3回ごとに大時計塔が落ち、敵を気絶させる']]] },
    { skill: 'hourglass', free: true, art: 21, like: 'stillness', cd: 4.6, dmg: 12, base: 0.204, step: 1.41, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['沙漏', 'Hourglass', '砂時計'], text: ['放下大沙漏 3 秒，流沙拖慢並磨傷敵人，漏完時炸開', 'Drops an hourglass for 3 seconds: sand slows and grinds, then bursts', '3秒間の砂時計。砂が敵を遅くして削り、最後に弾ける'], steps: [
      [22, ['流沙', 'Quicksand', '流砂'], ['會把周圍的敵人吸向沙漏', 'Sucks nearby enemies toward the hourglass', '周りの敵を砂時計へ吸い寄せる']],
      [23, ['翻轉', 'Flip', '反転'], ['漏完後自己翻過來，再流一次', 'Turns itself over and runs once more', '砂が尽きるとひっくり返り、もう一度流れる']],
      [24, ['沙龍捲', 'Sand Tornado', '砂の竜巻'], ['每第 2 次，放出沙龍捲追著敵人跑', 'Every 2nd cast a sand tornado chases enemies', '2回ごとに砂の竜巻が敵を追いかける']]] },
  ],
  accel: [
    { skill: 'timebolt', art: 'timebolt', base: 2.32, step: 0.898, name: ['時光彈', 'Time Bolt', '時光弾'], text: ['快速射出時光彈打最近的敵人', 'Rapidly fires time bolts at the nearest enemy', '一番近い敵へ時光弾を素早く放つ'], steps: [
      ['accelM', ['齊射', 'Time Volley', '斉射'], ['每第 3 次，同時多射 3 發', 'Every 3rd shot fires 3 more bolts at once', '3回ごとに同時に3発多く放つ']],
      ['quicken', ['殘響', 'Echo', '残響'], ['打中的地方 0.4 秒後再爆一次', 'Hits burst again 0.4 seconds later', '当たった場所が0.4秒後にもう一度弾ける']],
      ['timebeam', ['時光洪流', 'Time Torrent', '時光の奔流'], ['每第 8 次，放出一道持續 1.6 秒、會轉向的光束', 'Every 8th shot fires a turning beam for 1.6 seconds', '8回ごとに1.6秒間、敵を追う光線を放つ']]] },
    { skill: 'gearblade', free: true, art: 25, like: 'quicken', cd: 2.4, dmg: 20, base: 0.779, step: 0.854, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['飛旋齒輪', 'Flying Gear', '飛び歯車'], text: ['丟出齒輪，在敵人之間連彈 5 次', 'Throws a gear that bounces between enemies 5 times', '歯車を投げ、敵の間を5回跳ね回る'], steps: [
      [26, ['崩齒', 'Broken Teeth', '欠け歯'], ['每彈一次，噴出 2 片小齒輪', 'Each bounce throws off 2 small gears', '跳ねるたびに小さな歯車が2つ飛び散る']],
      [27, ['咬合', 'Meshing Gears', '噛み合い'], ['最後一下停在原地，再磨 1.5 秒', 'Stays on the last target, grinding for 1.5 seconds', '最後の敵の所に留まり、1.5秒削り続ける']],
      [28, ['時光列車', 'Time Train', '時光列車'], ['每第 3 次，黃金列車從你身邊衝過去', 'Every 3rd cast a golden train charges past you', '3回ごとに黄金の列車が駆け抜ける']]] },
    { skill: 'clockowl', free: true, art: 29, like: 'accelM', cd: 9, dmg: 13, base: 1.54, step: 0.872, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['機械梟', 'Clockwork Owl', '機械の梟'], text: ['召喚機械梟跟著你 5 秒，自動射擊敵人', 'A clockwork owl follows you for 5 seconds and shoots enemies', '機械の梟が5秒間ついてきて、敵を撃つ'], steps: [
      [30, ['雙梟', 'Twin Owls', '双梟'], ['一次召喚兩隻', 'Summons two owls', '一度に2羽呼び出す']],
      [31, ['報時', 'Hoot', '時報'], ['每 2 秒鳴叫，音波震傷並拖慢一群敵人', 'Hoots every 2 seconds, hurting and slowing a crowd', '2秒ごとに鳴き、音波で敵の群れを傷つけて遅くする']],
      [32, ['梟群', 'Owl Flock', '梟の群れ'], ['每第 2 次，一大群機械梟向四周飛出', 'Every 2nd cast a flock of owls bursts out all around', '2回ごとに機械の梟の群れが四方へ飛び出す']]] },
  ],
  rift: [
    { skill: 'riftgate', art: 'riftgate', base: 2.94, step: 0.872, name: ['時空裂隙', 'Time Rift', '時空の裂け目'], text: ['在怪最多的地方打開裂隙，1.5 秒後爆發', 'Opens a rift in the crowd that bursts after 1.5 seconds', '敵の群れに裂け目を開き、1.5秒後に爆発させる'], steps: [
      ['gravity', ['引力', 'Gravity', '引力'], ['爆發前一直把周圍的敵人拉進來', 'Keeps dragging enemies in before it bursts', '爆発するまで周りの敵を引き込み続ける']],
      ['riftM', ['餘震', 'Aftershock', '余震'], ['爆發後 0.6 秒，同一個地方再爆一次', 'Bursts again in the same spot 0.6 seconds later', '爆発の0.6秒後、同じ場所でもう一度爆発する']],
      ['blackhole', ['黑洞', 'Black Hole', 'ブラックホール'], ['每第 3 次，爆發處留下黑洞 2 秒，不停吸怪並磨傷', 'Every 3rd rift leaves a black hole for 2 seconds', '3回ごとに2秒間のブラックホールが残り、敵を吸い込んで削る']]] },
    { skill: 'crystalfall', free: true, art: 33, like: 'riftM', cd: 3.4, dmg: 20, base: 0.337, step: 1.29, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['晶隕', 'Crystal Meteor', '晶隕'], text: ['從天上砸下 3 顆紫晶隕石', 'Drops 3 violet crystal meteors', '空から3つの紫晶の隕石を落とす'], steps: [
      [34, ['碎晶', 'Splintering', '砕晶'], ['落地彈出 2 顆小晶石，再炸一次', 'Each throws out 2 smaller crystals that burst again', '落ちると小さな晶石が2つ跳ね、また弾ける']],
      [35, ['晶簇', 'Crystal Cluster', '晶簇'], ['落點長出水晶 2.5 秒，刺傷並拖慢敵人', 'Crystals grow there for 2.5 seconds, hurting and slowing', '落ちた所に2.5秒間水晶が生え、敵を刺して遅くする']],
      [36, ['星球墜落', 'Falling Planet', '惑星落下'], ['每第 3 次，一整顆星球砸下來', 'Every 3rd cast a whole planet comes crashing down', '3回ごとに惑星がまるごと落ちてくる']]] },
    { skill: 'voidarm', free: true, art: 37, like: 'gravity', cd: 5, dmg: 13, base: 0.326, step: 1.32, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['虛空觸手', 'Void Tentacle', '虚空の触手'], text: ['裂縫裡伸出觸手，抽打周圍的敵人 4 秒', 'A tentacle rises from a rift and lashes out for 4 seconds', '裂け目から触手が伸び、4秒間周りの敵を打つ'], steps: [
      [38, ['群觸', 'Many Arms', '群れる触手'], ['一次伸出 3 根', 'Three tentacles rise at once', '一度に3本伸びる']],
      [39, ['纏繞', 'Bind', '巻きつき'], ['抽到的敵人被纏住 0.3 秒，拖向裂縫', 'Struck enemies are held for 0.3 seconds and dragged in', '打たれた敵を0.3秒縛り、裂け目へ引きずる']],
      [40, ['深淵巨口', 'Abyssal Maw', '深淵の大口'], ['每第 2 次，地面張開巨口，一口咬下', 'Every 2nd cast a giant maw opens and bites down', '2回ごとに地面から大口が開き、噛みつく']]] },
  ],
};

// 有正反面的東西（列車、船、騎兵）斜著衝時只微微傾斜，不會整個豎起來。
const levelAng = a => { const t = Math.asin(Math.sin(a)) * 0.35; return Math.cos(a) < 0 ? Math.PI - t : t; };
// 時空法師和死靈有自己的爆炸圖，新天賦就不再畫舊的那圈細線。
const ringBeforeGrow = addRing;
addRing = function (x, y, r0, r1, dur, color, width, follow) { if (!G.grow || follow || !['chrono', 'necro', 'warlock', 'spellblade', 'engineer'].includes(heroClass()) || dur > 0.45) ringBeforeGrow(x, y, r0, r1, dur, color, width, follow); };
// ---- 停滯流 ----
const chSlowed = (e, k, t) => { e.slowK = Math.min(e.slowT > 0 && e.slowK || 1, k); e.slowT = Math.max(e.slowT || 0, t); };
const fieldBeforeGrow = chField;
chField = function (e, s) {
  fieldBeforeGrow(e, s); if (!G.grow) return; const f = G.chfields.at(-1), v = BASE_DMG.stopfield, k = s.k = (s.k || 0) + 1, inside = G.enemies.filter(o => !o.dead && !o.under && farOf(o, f.x, f.y) <= f.r + o.r);
  if (grown('stopfield', 1)) { for (const o of inside) stunEnemy(o, 1 + swUp('stasis', 'cHold')); art('clockface', f.x, f.y, f.r * 2, 0.6, { floor: true }); }
  if (grown('stopfield', 3) && k % 2 === 0) {
    const list = inside.sort((a, b) => !!b.rank - !!a.rank || b.hp - a.hp).slice(0, 6 + swUp('stasis', 'cJail'));
    for (const o of list) { stunEnemy(o, 1.2); growList('jails').push({ e: o, x: o.x, y: o.y, h: o.h || 50, t: 0, dur: 1.2 }); }
    later(1.2, () => { for (const j of list) { swRing(j.x, j.y, 46, v * 3, 'stopfield'); art('voidburst', j.x, j.y - 14, 110, 0.35); } SFX.play('impact'); });
  }
};
function tickStop(dt) {
  const T = treeState(), v = BASE_DMG.stopfield; if (!G.skills.stopfield) return;
  if (grown('stopfield', 2)) for (const f of T.fieldWas || []) if (f.t >= f.dur && !f.broke) { f.broke = true; swRing(f.x, f.y, f.r, v * 5 * (1 + swUp('stasis', 'cBreak')), 'stopfield'); art('chime', f.x, f.y, f.r * 2.1, 0.4); SFX.play('impact'); shake(2); }
  T.fieldWas = [...G.chfields]; for (const j of T.jails || []) { j.t += dt; if (!j.e.dead) { j.x = j.e.x; j.y = j.e.y; } } if (T.jails) T.jails = T.jails.filter(j => j.t < j.dur);
}
function castHand() {
  const s = G.skills.clockhand, v = BASE_DMG.clockhand, L = 165 * swArea('clockhand'), e = nearest(L * 1.1);
  if (!e) return;
  const a = Math.atan2(e.y - G.P.y, e.x - G.P.x) - 0.6, go = (k, dir, len) => growList('hands').push({ a0: a, dir, k, len, t: 0, dur: 0.95, hit: new Set() }); go(1, 1, L); if (grown('clockhand', 1)) go(0.65 * (1 + swUp('stasis', 'cBack')), -1, L * 0.8);
  treeState().dial = { r: L, t: 0, dur: 1.15 };
  if (grown('clockhand', 2)) later(0.95, () => { const { x, y } = G.P, R = 135 * swArea('clockhand') * (1 + swUp('stasis', 'cChime')); swRing(x, y, R, v * 0.8, 'clockhand', e => pushAway(e, x, y, 50)); art('chime', x, y - 4, R * 2.1, 0.45); SFX.play('holy'); shake(3); });
  if (grown('clockhand', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.6, () => { const c = thickest(330, 140) || nearest(330); if (!c) return; const { x, y } = c; art('tower', x, y + 26, 230, 0.36, { stand: true }); later(0.35, () => { const R = 140 * swArea('clockhand'); swRing(x, y, R, v * 3.2 * (1 + swUp('stasis', 'cTower')), 'clockhand', o => stunEnemy(o, 0.9)); growList('towers').push({ x, y: y + 26, t: 0, dur: 0.7 }); art('chime', x, y, R * 2.1, 0.5); SFX.play('quake'); shake(7); }); });
  SFX.play('timestop'); s.cd = cooldown('clockhand'); faceTo(e);
}
function tickHands(dt) {
  const T = treeState(), P = G.P, v = BASE_DMG.clockhand; if (T.dial && (T.dial.t += dt) >= T.dial.dur) T.dial = null; for (const b of T.towers || []) b.t += dt; if (T.towers) T.towers = T.towers.filter(b => b.t < b.dur);
  if (!G.skills.clockhand) return;
  swLive(T, 'hands', dt, h => { h.ang = h.a0 + h.dir * Math.min(1, h.t / 0.9) * TAU; const x = P.x + Math.cos(h.ang) * h.len, y = P.y + Math.sin(h.ang) * h.len; for (const e of G.enemies) if (!e.dead && !e.under && !h.hit.has(e) && nearLine(e, P.x, P.y, x, y) <= 16 + e.r) { h.hit.add(e); growHit(e, v * h.k, 'clockhand'); } });
}
function castGlass() {
  const s = G.skills.hourglass, e = thickest(320, 95) || nearest(320);
  if (!e) return;
  growList('glasses').push({ x: e.x, y: e.y, r: 95 * swArea('hourglass'), k: 1, t: 0, dur: 3, tick: 0.3, left: grown('hourglass', 2) ? 1 : 0 });
  if (grown('hourglass', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) { growList('twisters').push({ x: G.P.x, y: G.P.y, ang: Math.atan2(e.y - G.P.y, e.x - G.P.x), t: 0, dur: 4 + swUp('stasis', 'cStorm'), hit: new Map() }); SFX.play('gust'); }
  SFX.play('timestop'); s.cd = cooldown('hourglass'); faceTo(e);
}
function tickGlass(dt) {
  const T = treeState(), v = BASE_DMG.hourglass; if (!G.skills.hourglass) return;
  swLive(T, 'glasses', dt, g => {
    if (swEvery(g, 'tick', 0.45, dt)) { swRing(g.x, g.y, g.r, v * 0.5 * g.k, 'hourglass', e => chSlowed(e, 0.55, 0.6)); if (grown('hourglass', 1)) { const R = 150 * swArea('hourglass') * (1 + swUp('stasis', 'cSink')); for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, g.x, g.y) < R) pullTo(e, g.x, g.y, 0.4); } }
    if (g.t < g.dur) return;
    swRing(g.x, g.y, g.r, v * 2.4 * g.k, 'hourglass'); art('chime', g.x, g.y - 6, g.r * 2.1, 0.45); SFX.play('impact'); shake(2);
    if (g.left-- > 0) { g.t = 0; g.dur = 2.4; g.k = 0.8 * (1 + swUp('stasis', 'cFlip')); g.turn = G.t; }
  });
  swLive(T, 'twisters', dt, w => bzChase(w, dt, 170, 48, 0.4, e => growHit(e, v * 1.1, 'hourglass')));
}

// ---- 加速流 ----
const echoAt = (x, y) => { const R = 46 * G.st.area * (1 + swUp('accel', 'cEcho')); later(0.4, () => { swRing(x, y, R, BASE_DMG.timebolt * 0.4, 'timebolt'); art('chime', x, y - 10, R * 2, 0.3, { gap: 0.06 }); }); };
function tickBolts(dt) {
  const T = treeState(), s = G.skills.timebolt, v = BASE_DMG.timebolt, P = G.P; if (!s) return;
  if (s.n !== s.was) {
    const fired = s.was !== undefined || s.n > 0; s.was = s.n; const e = nearest(380), a = e ? Math.atan2(e.y - P.y, e.x - P.x) : 0;
    if (fired && e && grown('timebolt', 1) && s.n % 3 === 0) for (let i = 0, n = 3 + swUp('accel', 'cFan'); i < n; i++) treeShot('g_bolt', P.x, P.y, a + (i % 2 ? -1 : 1) * 0.17 * (1 + (i >> 1)), { id: 'timebolt', dmg: v * 0.8, left: 400, speed: 720, w: 22, max: 2, size: 56 });
    if (fired && e && grown('timebolt', 3) && s.n % 8 === 0 && !G.chbeam) { G.chbeam = { ang: a, t: 0, dur: 1.6, tick: 9, mine: 0 }; SFX.play('beam'); shake(3); }
  }
  if (grown('timebolt', 2)) { const live = G.chorbs.filter(a => a.id === 'timebolt'); for (const a of new Set([...live, ...(T.boltWas || [])])) { const all = [...a.hit]; for (const e of all.slice(a.rang || 0)) echoAt(e.x, e.y); a.rang = all.length; } T.boltWas = live; }
  const b = G.chbeam; if (b && b.mine !== undefined) { b.tick = 9; if (swEvery(b, 'mine', 0.2, dt)) { const c = Math.cos(b.ang), n = Math.sin(b.ang); for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, P.x, P.y, P.x + c * 420, P.y + n * 420) <= 24 + e.r) growHit(e, v * 0.75 * (1 + swUp('accel', 'cRay')), 'timebolt'); } }
}
function castGear() {
  const s = G.skills.gearblade, P = G.P, e = nearest(340);
  if (!e) return;
  const n = 1 + (s.b.count || 0), near = foesNear(340).sort((a, b) => farOf(a, P.x, P.y) - farOf(b, P.x, P.y)); for (let i = 0; i < n; i++) growList('gears').push({ x: P.x, y: P.y, to: near[i % near.length], left: 5, seen: new Set(), t: 0, dur: 6 });
  if (grown('gearblade', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) { const a = Math.atan2(e.y - P.y, e.x - P.x); later(0.35, () => { addRunner('train', 'gearblade', G.P.x - Math.cos(a) * 130, G.P.y - Math.sin(a) * 130, a, { v: BASE_DMG.gearblade * 4 * (1 + swUp('accel', 'cTrain')), sp: 560, dur: 1.05, r: 74, push: 60, size: 205 }); SFX.play('march'); shake(5); }); }
  SFX.play('hook'); s.cd = cooldown('gearblade'); faceTo(e);
}
function tickGears(dt) {
  const v = BASE_DMG.gearblade; if (!G.skills.gearblade) return;
  swLive(treeState(), 'gears', dt, g => {
    if (g.stay) { if (swEvery(g, 'tick', 0.25, dt)) swRing(g.x, g.y, 50 * G.st.area, v * 0.35, 'gearblade'); return; }
    if (!g.to || g.to.dead) g.to = nearestTo(g.x, g.y, 260, g.seen); if (!g.to) { g.gone = true; return; }
    const e = g.to, d = farOf(e, g.x, g.y), go = 600 * dt; if (d > go + 8) { g.x += (e.x - g.x) / d * go; g.y += (e.y - g.y) / d * go; return; }
    g.x = e.x; g.y = e.y; g.seen.add(e); growHit(e, v, 'gearblade'); g.left--; if (growReady('gearSnd', 0.12)) SFX.play('stab');
    if (grown('gearblade', 1)) for (let i = 0, n = 2 + swUp('accel', 'cTooth'); i < n; i++) treeShot('g_smallgear', g.x, g.y, g.t * 7 + i / n * TAU, { id: 'gearblade', dmg: v * 0.4, left: 190, speed: 420, w: 22, max: 3, size: 34, spin: true });
    g.to = g.left > 0 && nearestTo(g.x, g.y, 240, g.seen); if (g.to) return;
    if (grown('gearblade', 2)) { g.stay = true; g.t = 0; g.dur = 1.5 + swUp('accel', 'cGrind'); g.tick = 0.1; } else g.gone = true;
  });
}
function castOwl() {
  const s = G.skills.clockowl, P = G.P;
  if (!nearest(380)) return;
  const n = grown('clockowl', 1) ? 2 : 1; treeState().owls = Array.from({ length: n }, (_, i) => ({ i, x: P.x, y: P.y, t: 0, dur: 5 + (s.b.dur || 0), shot: 0.3 + i * 0.25, hoot: 1 + i * 0.7, face: 1 }));
  if (grown('clockowl', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) for (let i = 0, m = 10 + swUp('accel', 'cFlock'); i < m; i++) addRunner('owl', 'clockowl', P.x, P.y, i / m * TAU, { v: BASE_DMG.clockowl * 2.4, sp: 330, dur: 1.05, r: 34, push: 16, size: 74 });
  SFX.play('summon'); s.cd = cooldown('clockowl');
}
function tickOwls(dt) {
  const P = G.P, v = BASE_DMG.clockowl * (1 + swUp('accel', 'cOwl')); if (!G.skills.clockowl) return;
  swLive(treeState(), 'owls', dt, o => {
    const a = o.t * 1.3 + o.i * Math.PI, tx = P.x + Math.cos(a) * 58, ty = P.y - 40 + Math.sin(a) * 26; o.x += (tx - o.x) * Math.min(1, dt * 7); o.y += (ty - o.y) * Math.min(1, dt * 7);
    const e = nearestTo(o.x, o.y + 40, 360); if (e) o.face = e.x < o.x ? -1 : 1;
    if (e && swEvery(o, 'shot', 0.42, dt)) { treeShot('g_bolt', o.x, o.y + 18, Math.atan2(e.y - o.y - 18, e.x - o.x), { id: 'clockowl', dmg: v, left: 380, speed: 620, w: 22, max: 2, size: 46 }); if (growReady('owlSnd', 0.3)) SFX.play('timebolt'); }
    if (grown('clockowl', 2) && swEvery(o, 'hoot', 2, dt)) { const c = thickest(320, 85); if (c) { const R = 85 * G.st.area * (1 + swUp('accel', 'cHoot')); swRing(c.x, c.y, R, v * 1.5, 'clockowl', q => chSlowed(q, 0.55, 1.5)); art('chime', c.x, c.y - 6, R * 2.1, 0.45); SFX.play('holy'); } }
  });
}

// ---- 裂隙流 ----
function tickGates(dt) {
  const T = treeState(), s = G.skills.riftgate, v = BASE_DMG.riftgate; if (!s) return; const wide = swArea('riftgate');
  for (const r of new Set([...G.chrifts, ...(T.gateWas || [])])) {
    if (!r.no) r.no = s.k = (s.k || 0) + 1;
    if (!r.done) { if (grown('riftgate', 1) && swEvery(r, 'draw', 0.25, dt)) { const R = 180 * wide * (1 + swUp('rift', 'cPull')); for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, r.x, r.y) < R) pullTo(e, r.x, r.y, 0.3); if (r.t > 0.2) swRing(r.x, r.y, R, v * 0.05, 'riftgate'); } continue; }
    if (r.after) continue; r.after = true; const { x, y } = r;
    art('voidburst', x, y - 8, r.r * 2, 0.45);
    if (grown('riftgate', 2)) later(0.6, () => { swRing(x, y, r.r, v * 0.55 * (1 + swUp('rift', 'cAfter')), 'riftgate'); art('voidburst', x, y - 8, r.r * 2, 0.45); SFX.play('riftboom'); shake(3); });
    if (grown('riftgate', 3) && r.no % 3 === 0) { growList('holes').push({ x, y, t: 0, dur: 2 + swUp('rift', 'cHole'), tick: 0.1 }); SFX.play('rift'); }
  }
  T.gateWas = [...G.chrifts];
  swLive(T, 'holes', dt, h => {
    if (swEvery(h, 'tick', 0.25, dt)) { swRing(h.x, h.y, 105 * wide, v * 0.3, 'riftgate'); for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, h.x, h.y) < 240 * (1 + s.b.area)) pullTo(e, h.x, h.y, 0.3); }
    if (h.t >= h.dur) { const R = 130 * wide; swRing(h.x, h.y, R, v * 1.4, 'riftgate'); art('voidburst', h.x, h.y - 8, R * 2.1, 0.5); SFX.play('riftboom'); shake(5); }
  });
}
function castCrystal() {
  const s = G.skills.crystalfall, v = BASE_DMG.crystalfall, foes = shuffled(foesNear(350));
  if (!foes.length) return;
  const boom = (x, y, R, k) => { swRing(x, y, R * G.st.area, v * k, 'crystalfall'); art('voidburst', x, y - 8, R * 2.1 * G.st.area, 0.4); SFX.play('impact'); shake(1.5); };
  const c = thickest(350, 80), n = 3 + (s.b.count || 0);
  for (let i = 0; i < n; i++) later(i * 0.14, () => { const e = i || !c || c.dead ? foes[i % foes.length] : c, x = e.x, y = e.y; art('meteor', x, y, 118, 0.3); later(0.29, () => {
    boom(x, y, 66, 1);
    if (grown('crystalfall', 1)) for (let q = 0, m = 2 + swUp('rift', 'cShard'); q < m; q++) { const a = Math.random() * TAU; growToss('meteor', x, y, x + Math.cos(a) * 80, y + Math.sin(a) * 66, 0.36, { id: 'crystalfall', size: 48, high: 46, land: (x, y) => boom(x, y, 44, 0.45) }); }
    if (grown('crystalfall', 2) && growList('crystals').length < 9) growList('crystals').push({ x, y, t: 0, dur: 2.5 + swUp('rift', 'cCrys'), tick: 0.3 });
  }); });
  if (grown('crystalfall', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.6, () => { const c = thickest(340, 150) || nearest(340); if (!c) return; const { x, y } = c; art('planet', x, y - 30, 220, 0.42); later(0.41, () => { const R = 165 * G.st.area * (1 + swUp('rift', 'cPlanet')); swRing(x, y, R, v * 3.6, 'crystalfall', e => stunEnemy(e, 0.5)); art('voidburst', x, y - 8, R * 2.1, 0.6); SFX.play('riftboom'); shake(9); }); });
  SFX.play('rift'); s.cd = cooldown('crystalfall'); faceTo(foes[0]);
}
const tickCrystals = dt => G.skills.crystalfall && swLive(treeState(), 'crystals', dt, c => { if (swEvery(c, 'tick', 0.5, dt)) swRing(c.x, c.y, 58 * G.st.area, BASE_DMG.crystalfall * 0.22, 'crystalfall', e => chSlowed(e, 0.6, 0.7)); });
function castArms() {
  const s = G.skills.voidarm, v = BASE_DMG.voidarm, e = thickest(320, 90) || nearest(320);
  if (!e) return;
  const n = grown('voidarm', 1) ? 3 + swUp('rift', 'cArms') : 1, a0 = Math.random() * TAU, M = growList('arms'); for (let i = 0; i < n && M.length < 12; i++) { const a = a0 + i / n * TAU, d = n > 1 ? 74 : 0; M.push({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d * 0.8, k: i ? 0.55 : 1, t: -0.07 * i, dur: 4 + (s.b.dur || 0), tick: 0.3 }); }
  if (grown('voidarm', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) later(0.8, () => { const c = thickest(330, 130) || nearest(330); if (!c) return; const { x, y } = c, R = 135 * G.st.area * (1 + swUp('rift', 'cMaw')); for (const o of G.enemies) if (!o.dead && !o.under && farOf(o, x, y) < R * 1.4) pullTo(o, x, y, 0.45); art('maw', x, y + 34, 240, 1, { stand: true }); later(0.55, () => { swRing(x, y, R, v * 5, 'voidarm', o => stunEnemy(o, 0.6)); SFX.play('trap'); shake(7); }); });
  SFX.play('rift'); s.cd = cooldown('voidarm'); faceTo(e);
}
const tickArms = dt => G.skills.voidarm && swLive(treeState(), 'arms', dt, a => { if (a.t > 0 && swEvery(a, 'tick', 0.55, dt)) { swRing(a.x, a.y, 84 * G.st.area, BASE_DMG.voidarm * a.k, 'voidarm', e => { if (grown('voidarm', 2)) { stunEnemy(e, 0.3 + swUp('rift', 'cWrap')); pullTo(e, a.x, a.y, 0.25); } }); if (growReady('armSnd', 0.4)) SFX.play('hook'); } });

GROW_HOOK.chrono = {
  before() {},
  after(dt) {
    const S = G.skills;
    if (S.clockhand?.cd <= 0) castHand();
    if (S.hourglass?.cd <= 0) castGlass();
    if (S.gearblade?.cd <= 0) castGear();
    if (S.clockowl?.cd <= 0) castOwl();
    if (S.crystalfall?.cd <= 0) castCrystal();
    if (S.voidarm?.cd <= 0) castArms();
    tickStop(dt); tickHands(dt); tickGlass(dt); tickBolts(dt); tickGears(dt); tickOwls(dt); tickGates(dt); tickCrystals(dt); tickArms(dt); tickToss(dt); tickRunners(dt);
  },
};
GROW_ART.chrono = {
  sheet: { clockface: [0, 0.823, .5], chime: [1, 0.758, .5], glass: [2, 0.882], twister: [3, 0.89], gear: [4, 0.841, .5], train: [5, 0.875, .5], owl: [6, 0.834, .5], crystals: [7, 0.811], voidburst: [8, 0.811, .5], hole: [9, 0.814, .5], arm: [10, 0.892], maw: [11, 0.814] },
  one: { hand1: [0, 218, 104], hand2: [1, 218, 87], smallgear: [2, 218, 212], tower: [3, 109, 218], meteor: [4, 88, 218], planet: [5, 218, 157], bolt: [6, 218, 89], cage: [7, 169, 218], gate: [8, 218, 107] },
  max: { clockface: 340, chime: 330, voidburst: 340, maw: 250 },
  draw(T, P, now) {
    const fade = (o, a = 5, b = 3) => Math.min(1, o.t * a, (o.dur - o.t) * b), loop = (o, n = 10) => Math.floor((now + (o.x || 0)) * n) % 6;
    if (T.dial) growCell('clockface', T.dial.t < 0.1 ? 0 : T.dial.t < 0.2 ? 1 : T.dial.dur - T.dial.t < 0.12 ? 4 : 2, P.x, P.y, Math.min(340, T.dial.r * 2.05), { floor: true, alpha: 0.85 });
    for (const h of T.holes || []) growCell('hole', loop(h, 14), h.x, h.y - 4, 225 * (1 + (G.skills.riftgate?.b.area || 0)) * Math.min(1, h.t * 5), { alpha: fade(h, 9, 5) });
    for (const h of T.hands || []) if (h.ang !== undefined) for (const [d, al] of [[0.34, 0.25], [0.17, 0.5], [0, 1]]) { const a = h.ang - h.dir * d; if (h.t > d * 0.15) growOne(h.dir > 0 ? 'hand1' : 'hand2', P.x + Math.cos(a) * h.len * 0.52, P.y - 12 + Math.sin(a) * h.len * 0.52, h.len, { rot: a, alpha: al * fade(h, 9, 8) }); }
    for (const b of T.towers || []) growOne('tower', b.x, b.y, 230, { stand: true, alpha: Math.min(1, (b.dur - b.t) * 4) });
    for (const g of T.glasses || []) { const up = g.turn ? clamp((now - g.turn) / 0.3, 0, 1) : 1; growCell('glass', loop(g, 8), g.x, g.y + 18 - Math.sin(up * Math.PI) * 26, 116 * Math.min(1, g.t * 6 + (g.turn ? 1 : 0)), { stand: true, alpha: Math.min(1, (g.dur - g.t) * 6) }); }
    for (const w of T.twisters || []) growCell('twister', loop(w, 14), w.x, w.y + 20, 150, { stand: true, alpha: fade(w) * 0.92 });
    for (const j of T.jails || []) growOne('cage', j.x, j.y + 10, Math.max(66, j.h * 1.35), { stand: true, alpha: fade(j, 9, 9) });
    for (const g of T.gears || []) growCell('gear', Math.floor(now * 22) % 6, g.x, g.y - 12, g.stay ? 104 : 66, { alpha: Math.min(1, (g.dur - g.t) * 6) });
    for (const c of T.crystals || []) growCell('crystals', c.t < 0.1 ? 0 : c.t < 0.2 ? 1 : c.dur - c.t < 0.15 ? 4 : 2 + Math.floor(now * 3 + c.x) % 2, c.x, c.y + 12, 104, { stand: true, alpha: Math.min(1, (c.dur - c.t) * 5) });
    for (const a of T.arms || []) if (a.t > 0) growCell('arm', loop(a, 10), a.x, a.y + 14, (a.k === 1 ? 136 : 104) * Math.min(1, a.t * 5), { stand: true, alpha: Math.min(1, (a.dur - a.t) * 5) });
    for (const k of T.runners || []) growCell(k.key, Math.floor(now * 13) % 6, k.x, k.y - 20, k.size, { rot: levelAng(k.ang), flipY: Math.cos(k.ang) < 0, alpha: fade(k, 8, 5) });
    for (const o of T.owls || []) growCell('owl', Math.floor(now * 12 + o.i * 3) % 6, o.x, o.y, 64, { flip: o.face < 0, alpha: fade(o, 5, 4) });
    drawToss(T);
  },
};
