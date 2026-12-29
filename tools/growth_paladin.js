// 聖騎士的進化天賦：聖盾流（聖光與羽翼）、聖錘流（飛錘與聖鏈）、聖域流（聖殿、光柱與聖鐘）。
// 共用零件（swRing、swLive、swEvery、thickest、nearLine…）在 growth_swordsman.js，飛出去再飛回來的 flyBack 在 growth_berserker.js。
addGrowTrees('paladin', [{
  radiant: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 1 cdr:1 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 shield 3 23|2 3 cdr:2 3 13|3 0 cdr:0 3 10|3 1 count:1 2 21|3 2 crit 5 22|4 0 area:0 3 30|4 1 hp 3 31|4 3 area:2 3 23',
  verdict: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 3 cdr:2 3 03|2 0 s1 1 10|2 1 cdr:1 3 11|2 3 s3 1 13|3 0 crit 5 20|3 1 critd 5 21|3 2 haste 3 31|3 3 boss 3 23|4 1 hp 3 31|4 2 def 3 32|4 3 shield 3 33',
  sanct: '0 1 2|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 2 dmg:2 5 P|1 0 area:0 3 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 area:1 3 11|2 2 area:2 3 12|2 3 haste 3 22|3 0 dur:0 3 20|3 1 cdr:1 3 21|3 3 crit 5 23|4 1 def 3 31|4 3 hp 3 33',
}, {
  radiant: '0 1 3|0 0 glowR 3 P|0 1 dmg:1 5 P|0 3 dur:2 3 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 3 dmg:2 5 03|2 0 s1 1 10|2 1 quillD 5 11|2 3 s3 1 13|3 0 mendV 3 20|3 1 count:1 2 21|3 2 crit 5 31|3 3 count:2 2 23|4 1 cdr:1 3 31|4 2 shield 3 32|4 3 cdr:2 3 33',
  verdict: '0 1 2|0 0 twinD 5 P|0 1 crossD 5 P|0 2 linkN 2 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 dmg:1 5 11|2 2 dmg:2 5 12|2 3 critd 5 22|3 0 spinN 1 20|3 1 cdr:1 3 21|3 3 boss 3 23|4 1 haste 3 31|4 3 crit 5 33',
  sanct: '0 2 3|0 0 refugeV 3 P|0 2 smiteN 1 P|0 3 tollT 3 P|1 0 s1 1 00|1 2 dmg:1 5 02|1 3 s3 1 03|2 0 dmg:0 5 10|2 1 crit 5 20|2 2 s2 1 12|3 1 critd 5 21|3 2 area:1 3 22|3 3 dmg:2 5 13|4 0 dur:0 3 20|4 2 cdr:1 3 32|4 3 tollN 1 33',
}, {
  radiant: '0 1 2|0 0 mendV 3 P|0 1 quillD 5 P|0 2 rayD 5 P|1 0 novaK 3 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 seraphR 3 11|2 2 crestR 3 12|2 3 boss 3 22|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 3 critd 5 23|4 1 cdr:1 3 31|4 3 crit 5 33',
  verdict: '0 2 3|0 0 spinN 1 P|0 2 pathD 5 P|0 3 chainT 3 P|1 0 s1 1 00|1 2 splitN 2 02|1 3 s3 1 03|2 0 zapR 3 10|2 1 boss 3 20|2 2 s2 1 12|3 1 crit 5 21|3 2 dmg:1 5 22|3 3 scaleR 3 13|4 0 dmg:0 5 20|4 2 cdr:1 3 32|4 3 dmg:2 5 33',
  sanct: '0 2 3|0 0 landR 3 P|0 2 beamT 3 P|0 3 bellV 3 P|1 0 templeD 5 00|1 2 s2 1 02|1 3 slamR 3 03|2 0 s1 1 10|2 2 gateN 3 12|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 boss 3 32|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 cdr:0 3 30|4 1 critd 5 31|4 2 cdr:1 3 32',
}]);
Object.assign(GROW_STATS, {
  glowR: ['talent_reach', 0.1, '%', ['餘暉範圍', 'Afterglow Area', '残光の範囲']], mendV: ['talent_shield', 0.15, '%', ['光盾厚度', 'Light Shield', '光盾の厚さ']], novaK: ['talent_reach', 0.1, '%', ['新星範圍', 'Nova Area', '新星の範囲']],
  quillD: ['talent_mastery', 0.1, '%', ['光羽傷害', 'Quill Damage', '光羽ダメージ']], seraphR: ['talent_reach', 0.12, '%', ['熾天使範圍', 'Seraph Area', '熾天使の範囲']],
  rayD: ['talent_mastery', 0.1, '%', ['聖光彈傷害', 'Ray Damage', '光弾ダメージ']], crestR: ['talent_reach', 0.12, '%', ['聖徽爆炸範圍', 'Crest Burst Area', '聖紋の爆発範囲']],
  twinD: ['talent_mastery', 0.1, '%', ['側錘傷害', 'Side Hammer Damage', '側面の槌ダメージ']], spinN: ['icon_wave_mastery', 1, 'n', ['環繞數量', 'Circling Hammers', '周回の数']], zapR: ['talent_reach', 0.12, '%', ['聖雷範圍', 'Lightning Area', '聖雷の範囲']],
  crossD: ['talent_mastery', 0.1, '%', ['十字傷害', 'Cross Damage', '十字ダメージ']], pathD: ['talent_mastery', 0.1, '%', ['光路傷害', 'Path Damage', '光の道ダメージ']], splitN: ['icon_wave_mastery', 1, 'n', ['分裂數量', 'Split Hammers', '分裂の数']],
  linkN: ['icon_wave_mastery', 1, 'n', ['鎖鏈目標', 'Chain Targets', '鎖の対象数']], chainT: ['icon_shield_bash', 0.2, 's', ['束縛時間', 'Chain Time', '束縛時間']], scaleR: ['talent_reach', 0.12, '%', ['審判範圍', 'Judgement Area', '審判の範囲']],
  refugeV: ['talent_shield', 0.15, '%', ['庇護厚度', 'Refuge Shield', '庇護の厚さ']], landR: ['talent_reach', 0.08, '%', ['領域大小', 'Domain Size', '領域の広さ']], templeD: ['talent_mastery', 0.1, '%', ['聖殿傷害', 'Temple Damage', '聖殿ダメージ']],
  smiteN: ['icon_wave_mastery', 1, 'n', ['光柱數量', 'Pillars', '光柱の数']], beamT: ['talent_head_start', 0.4, 's', ['巡行時間', 'Roaming Time', '巡行時間']], gateN: ['icon_wave_mastery', 2, 'n', ['天門光柱', 'Gate Pillars', '天門の光柱']],
  tollN: ['icon_wave_mastery', 1, 'n', ['鐘響次數', 'Tolls', '鐘の回数']], tollT: ['icon_shield_bash', 0.15, 's', ['震暈時間', 'Toll Stun', '鐘の気絶']], bellV: ['talent_affinity', 0.03, '%', ['破防加深', 'Weaken Power', '弱体の強化']], slamR: ['talent_reach', 0.12, '%', ['巨鐘範圍', 'Great Bell Area', '大鐘の範囲']],
});
Object.assign(HIT_NAMED, { holychain: 4 });
EVO_COUNT.lightwing = 2;   // 增員：一次多 2 片光羽
GROW_MOVES.paladin = {
  radiant: [
    { skill: 'holyshock', art: 'holyshock', base: 1.23, step: 1.02, name: ['聖光衝擊', 'Holy Shock', '聖光衝撃'], text: ['往四周震出聖光，身上有護盾時更痛', 'Light bursts around you; stronger while shielded', '周囲へ聖光を放つ。シールド中は強くなる'], steps: [
      [17, ['餘暉', 'Afterglow', '残光'], ['過一會原地再震一次，範圍更大', 'A second, wider burst follows in the same spot', '少し後、同じ場所でより広くもう一度']],
      ['prayer', ['聖盾回復', 'Mending Light', '癒しの光盾'], ['每震到一個敵人，光盾就厚一點', 'Each enemy hit thickens your light shield', '敵に当てるたび、光の盾が厚くなる']],
      ['holynova', ['聖光新星', 'Holy Nova', '聖光新星'], ['每第 3 次爆出巨大的星芒', 'Every 3rd cast bursts into a giant star', '3回ごとに巨大な星の光が弾ける']]] },
    { skill: 'lightwing', free: true, art: 18, like: 'shieldM', cd: 2.4, dmg: 17, base: 0.852, step: 1.02, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['光翼', 'Wings of Light', '光の翼'], text: ['往前射出一扇 5 片光羽', 'Fires a fan of 5 feathers of light', '前方へ光の羽を5枚放つ'], steps: [
      [19, ['雙翼', 'Both Wings', '双翼'], ['背後也射出一扇', 'Fires a second fan behind you', '背後にも同じように放つ']],
      [20, ['爆羽', 'Bursting Quill', '爆ぜる羽'], ['光羽插在敵人身上，過一會爆開', 'Feathers stick to enemies, then burst', '羽が敵に刺さり、少し後に弾ける']],
      [21, ['熾天使', 'Seraph', '熾天使'], ['每第 3 次，熾天使降臨揮劍', 'Every 3rd cast, a seraph descends and swings its sword', '3回ごとに熾天使が降臨し、剣を振るう']]] },
    { skill: 'holycrest', free: true, art: 22, like: 'prayer', cd: 6.5, dmg: 16, base: 0.353, step: 1.29, ups: { dmg: 0.2, cdr: 0.05, count: 1, dur: 0.5 }, name: ['聖徽', 'Holy Crests', '聖紋'], text: ['3 面聖徽繞著你轉 4 秒，撞傷敵人', '3 crests circle you for 4 seconds, hurting enemies', '3つの聖紋が4秒間周りを回り、敵を傷つける'], steps: [
      [23, ['擋彈', 'Warding Crests', '弾よけ'], ['聖徽會打掉子彈', 'Crests destroy enemy shots', '聖紋が敵の弾を消す']],
      [24, ['聖光彈', 'Radiant Bolts', '光弾'], ['聖徽一邊轉一邊射出光彈', 'Crests shoot bolts of light as they circle', '回りながら光の弾を撃つ']],
      [25, ['聖徽爆散', 'Crest Burst', '聖紋爆散'], ['最後往外飛出去，各自爆炸', 'They end by flying outward and exploding', '最後に外へ飛び、それぞれ爆発する']]] },
  ],
  verdict: [
    { skill: 'judgehammer', art: 'judgehammer', base: 0.888, step: 1.06, name: ['審判之錘', 'Judgement Hammer', '審判の槌'], text: ['丟出戰錘，飛到底再飛回來', 'Throws a hammer that flies out and returns', '槌を投げ、飛んで戻ってくる'], steps: [
      ['twinhammer', ['三錘', 'Triple Hammer', '三つの槌'], ['左右再各丟一把', 'Throws one more on each side', '左右にもう1本ずつ投げる']],
      ['spinhammer', ['旋轉聖錘', 'Circling Hammers', '回る聖槌'], ['飛回來後繞著你轉 3 秒', 'Returning hammers circle you for 3 seconds', '戻った後、3秒間周りを回る']],
      [26, ['聖雷', 'Holy Lightning', '聖雷'], ['戰錘飛到底時，引來一道聖雷', 'Calls down holy lightning at the far end', '端まで飛ぶと、聖なる雷を呼ぶ']]] },
    { skill: 'heavenhammer', art: 'heavenhammer', base: 1.83, step: 1.01, name: ['天罰之錘', "Heaven's Hammer", '天罰の槌'], text: ['丟出巨大光錘，穿過敵人後爆炸', 'A giant hammer passes through enemies, then explodes', '巨大な光の槌が敵を貫き、最後に爆発する'], steps: [
      [27, ['十字爆', 'Cross Burst', '十字爆発'], ['爆炸變成巨大的十字聖光', 'The blast becomes a giant cross of light', '爆発が巨大な十字の光になる']],
      [28, ['光路', 'Path of Light', '光の道'], ['飛過的路上落下一排光柱', 'Pillars of light strike along its path', '通った道に光柱が次々と落ちる']],
      [29, ['萬錘', 'Hammer Storm', '万の槌'], ['爆炸後分裂成 6 把小錘飛散', 'Splits into 6 small hammers', '爆発後、6本の小さな槌に分かれて飛び散る']]] },
    { skill: 'holychain', art: 30, like: 'hammerM', cd: 4, dmg: 26, base: 2.1, step: 1.01, ups: { dmg: 0.2, cdr: 0.05 }, name: ['聖鏈', 'Holy Chain', '聖鎖'], text: ['光鏈一個接一個，鎖住 4 個敵人', 'A chain of light binds 4 enemies in a row', '光の鎖が次々と4体の敵を縛る'], steps: [
      [31, ['長鏈', 'Long Chain', '長い鎖'], ['再多鎖住 4 個敵人', 'Binds 4 more enemies', 'さらに4体を縛る']],
      [32, ['收鏈', 'Reel In', '引き締め'], ['光鏈收緊，把他們拉成一團', 'The chain tightens and drags them together', '鎖が締まり、敵を一か所に集める']],
      [33, ['最終審判', 'Final Judgement', '最後の審判'], ['每第 3 次，審判天秤降下重擊', 'Every 3rd cast, the scales of judgement strike', '3回ごとに審判の天秤が降り、強打する']]] },
  ],
  sanct: [
    { skill: 'sanctum', art: 'sanctum', base: 4.36, step: 0.972, name: ['聖域', 'Sanctum', '聖域'], text: ['腳下展開聖域 6 秒，裡面的敵人持續受傷', 'Holy ground for 6 seconds that hurts enemies inside', '足元に6秒間の聖域。中の敵を傷つけ続ける'], steps: [
      ['refuge', ['庇護', 'Refuge', '庇護'], ['站在聖域裡會回血，光盾也越來越厚', 'Standing inside heals you and builds a light shield', '中にいるとHPが回復し、光の盾が厚くなる']],
      ['holyland', ['神聖領域', 'Holy Domain', '神聖領域'], ['聖域變大，還會跟著你走', 'The sanctum grows and follows you', '聖域が広がり、ついてくる']],
      [34, ['聖殿', 'Temple', '聖殿'], ['升起 6 根聖柱，不停落下光柱，最後爆成十字', '6 columns rise, light keeps striking, then a cross bursts', '6本の聖柱が立ち、光柱が降り続け、最後に十字に弾ける']]] },
    { skill: 'smite', art: 'smite', base: 0.948, step: 0.89, name: ['聖裁', 'Smite', '聖裁'], text: ['一道光柱落在敵人身上', 'A pillar of light strikes an enemy', '敵に光の柱を落とす'], steps: [
      [35, ['三重聖裁', 'Triple Smite', '三重の聖裁'], ['再打 2 道，各找不同的敵人', '2 more pillars strike other enemies', 'さらに2本、別の敵に落ちる']],
      [36, ['巡行光柱', 'Roaming Pillar', '巡る光柱'], ['光柱不會消失，自己追著敵人走', 'The pillar stays and walks toward enemies', '光柱が残り、敵を追って動く']],
      [37, ['天門', "Heaven's Gate", '天の門'], ['每第 3 次打開天門，落下一大片光柱', "Every 3rd cast opens heaven's gate and pillars pour down", '3回ごとに天の門が開き、光柱が降り注ぐ']]] },
    { skill: 'holybell', art: 38, like: 'sanctM', cd: 6.2, dmg: 22, base: 1.4, step: 0.839, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['聖鐘', 'Holy Bell', '聖なる鐘'], text: ['頭上的聖鐘敲 3 下，每下都震傷四周', 'A bell above you tolls 3 times, hurting those around', '頭上の鐘が3回鳴り、周りの敵を傷つける'], steps: [
      [39, ['震耳', 'Deafening Toll', '轟く鐘'], ['每一下都把敵人震暈', 'Every toll stuns', '鳴るたびに敵を気絶させる']],
      [40, ['破防鐘聲', 'Weakening Toll', '守り崩しの鐘'], ['被震到的敵人，受到的傷害提高 15%', 'Enemies hit take 15% more damage', '当たった敵の受けるダメージ +15%']],
      [41, ['巨鐘', 'Great Bell', '大鐘'], ['敲完後，巨鐘砸進怪堆', 'It ends with a colossal bell crashing into a crowd', '鳴り終わると、巨大な鐘が群れに落ちる']]] },
  ],
};

// ---- 聖盾流 ----
// 光盾：最多疊到最大生命的 cap。
const lightShield = (add, cap) => { const P = G.P, m = G.st.maxHp * cap; if ((P.extraShield || 0) < m) P.extraShield = Math.min(m, (P.extraShield || 0) + G.st.maxHp * add); };
const shockBeforeGrow = plShock;
plShock = function (x, y, ratio) {
  const hit = shockBeforeGrow(x, y, ratio); if (!G.grow) return hit;
  const s = G.skills.holyshock, r = PL_SHOCK_R * swArea('holyshock'), v = BASE_DMG.holyshock; art('shockring', x, y - 4, r * 2.1, 0.4);
  if (grown('holyshock', 1)) later(0.7, () => { const R = r * 1.25 * (1 + swUp('radiant', 'glowR')); swRing(x, y, R, v * 0.6, 'holyshock'); art('shockring', x, y - 4, R * 2.1, 0.4); SFX.play('holynova'); });
  if (grown('holyshock', 2)) { const k = 1 + swUp('radiant', 'mendV'); lightShield(0.008 * Math.min(10, foesNear(r).length) * k, 0.12 * k); }
  if (grown('holyshock', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.3, () => { const R = 200 * swArea('holyshock') * (1 + swUp('radiant', 'novaK')); swRing(G.P.x, G.P.y, R, v * 1.9, 'holyshock'); art('starburst', G.P.x, G.P.y - 8, R * 1.8, 0.5); SFX.play('holynova'); shake(5); });
  return hit;
};
function castLightwing() {
  const s = G.skills.lightwing, P = G.P, e = nearest(320), v = BASE_DMG.lightwing;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), n = 5 + (s.b.count || 0);
  const fan = (a0, k) => { for (let i = 0; i < n; i++) { treeShot('g_feather', P.x, P.y, a0 + (i / (n - 1) - 0.5) * 1.1, { id: 'lightwing', dmg: v * k * 0.6, left: 360, speed: 500, w: 24, max: 12, size: 66 }); const t = treeState().shots.at(-1); if (t && grown('lightwing', 2)) growList('plumes').push(t); } };
  fan(a, 1); if (grown('lightwing', 1)) fan(a + Math.PI, 0.7);
  if (grown('lightwing', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) {
    art('seraph', P.x, P.y - 34, 230, 1); later(0.6, () => { const R = 185 * swArea('lightwing') * (1 + swUp('radiant', 'seraphR')), { x, y } = G.P; swRing(x, y, R, v * 3, 'lightwing'); art('shockring', x, y - 4, R * 2, 0.4); art('featherburst', x, y - 12, R * 1.6, 0.5); SFX.play('smite'); shake(5); });
  }
  SFX.play('gust'); s.cd = cooldown('lightwing'); faceTo(e);
}
function tickPlumes() {
  const T = treeState(); if (!T.plumes?.length) return;
  for (const s of T.plumes) if (s.hit.size > (s.seen || 0)) {
    for (const e of [...s.hit].slice(s.seen || 0)) if (!(e.plQuill > G.t)) { e.plQuill = G.t + 0.7; later(0.7, () => { const { x, y } = e; swRing(x, y, 46 * G.st.area, BASE_DMG.lightwing * 0.4 * (1 + swUp('radiant', 'quillD')), 'lightwing'); art('featherburst', x, y - 10, 90, 0.35, { gap: 0.05 }); }); }
    s.seen = s.hit.size;
  }
  T.plumes = T.plumes.filter(s => s.left > 0);
}
function castCrest() {
  const s = G.skills.holycrest, T = treeState();
  if (!nearest(230)) return;
  T.orbits.push(T.crest = { kind: 'g_crest', still: true, n: 3 + (s.b.count || 0), r: 82 * swArea('holycrest'), t: 0, dur: 4 + (s.b.dur || 0), dmg: BASE_DMG.holycrest, id: 'holycrest', hit: new Map(), size: 48 });
  SFX.play('holy'); s.cd = cooldown('holycrest');
}
const orbitAt = (o, i) => { const a = o.t * 3.6 + i * TAU / o.n; return [G.P.x + Math.cos(a) * o.r, G.P.y - 10 + Math.sin(a) * o.r, a]; };
function tickCrest(dt) {
  const T = treeState(), o = T.crest, v = BASE_DMG.holycrest; if (!o || !G.skills.holycrest) return;
  if (o.t >= o.dur) {
    T.crest = null; if (!grown('holycrest', 3)) return;
    for (let i = 0; i < o.n; i++) { const a = orbitAt(o, i)[2], R = 88 * swArea('holycrest') * (1 + swUp('radiant', 'crestR')); treeShot('g_crest', G.P.x + Math.cos(a) * o.r, G.P.y + Math.sin(a) * o.r, a, { id: 'holycrest', dmg: v, left: 85, speed: 420, w: 30, max: 9, size: 52 }); later(0.2, () => { const x = G.P.x + Math.cos(a) * (o.r + 85), y = G.P.y + Math.sin(a) * (o.r + 85); swRing(x, y, R, v * 2.6, 'holycrest'); art('starburst', x, y - 8, R * 2, 0.4); SFX.play('holynova'); }); }
    shake(4); return;
  }
  if (grown('holycrest', 1)) blockShots(o);
  if (grown('holycrest', 2) && swEvery(o, 'ray', 0.7, dt)) for (let i = 0; i < o.n; i++) { const [x, y] = orbitAt(o, i), e = nearestTo(x, y, 260); if (e) treeShot('g_ray', x, y, Math.atan2(e.y - y, e.x - x), { id: 'holycrest', dmg: v * 0.8 * (1 + swUp('radiant', 'rayD')), left: 320, speed: 600, w: 22, max: 4, size: 50 }); }
}

// ---- 聖錘流 ----
const throwBeforeGrow = plThrow;
plThrow = function (ang, main, mult) {
  throwBeforeGrow(ang, main, mult); if (!G.grow || !main || !grown('judgehammer', 1)) return;
  for (const d of [-0.45, 0.45]) growList('hams').push({ x: G.P.x, y: G.P.y - 20, ang: ang + d, k: 0.55 * (1 + swUp('verdict', 'twinD')), t: 0, dur: 4, out: PL_HAMMER_OUT, back: false, hit: new Map() });
};
function tickHammers(dt) {
  const T = treeState(), P = G.P, v = BASE_DMG.judgehammer;
  if (!G.skills.judgehammer) return;
  swLive(T, 'hams', dt, h => flyBack(h, dt, 560, 32, 0.35, e => growHit(e, v * h.k, 'judgehammer')));
  for (const h of G.plhammers) {
    if (h.back && !h.zap) { h.zap = true; if (grown('judgehammer', 3)) { const R = 92 * swArea('judgehammer') * (1 + swUp('verdict', 'zapR')); swRing(h.x, h.y + 20, R, v * 2, 'judgehammer', e => stunEnemy(e, 0.4)); art('holybolt', h.x, h.y + 34, 230, 0.4, { stand: true }); SFX.play('smite'); shake(3); } }
    if (h.back && !h.caught && farOf(h, P.x, P.y - 20) < 40) { h.caught = true; if (grown('judgehammer', 2)) { T.orbits = T.orbits.filter(o => o.kind !== 'g_hammer'); T.orbits.push({ kind: 'g_hammer', n: 3 + swUp('verdict', 'spinN'), r: 74, t: 0, dur: 3, dmg: v * 0.45, id: 'judgehammer', hit: new Map(), size: 58 }); } }
  }
}
function tickBigHammer() {
  const T = treeState(), v = BASE_DMG.heavenhammer, big = growList('bigs');
  if (!G.skills.heavenhammer) return;
  for (const b of G.plbig) if (!b.seen) { b.seen = true; b.left = Math.min(b.left, 290); b.next = b.left - 70; big.push(b); }
  for (const b of big) {
    if (grown('heavenhammer', 2) && b.left < b.next && b.left > 20) { b.next -= 85; const { x, y } = b; later(0.12, () => { swRing(x, y + 16, 56 * G.st.area, v * 0.55 * (1 + swUp('verdict', 'pathD')), 'heavenhammer'); art('lightpillar', x, y + 32, 165, 0.45, { stand: true }); }); }
    if (!b.done) continue;
    const x = b.x, y = b.y + 20; SFX.play('holynova');
    if (grown('heavenhammer', 1)) { for (const e of [...G.enemies]) if (!e.dead && !e.under && (nearLine(e, x - 180, y, x + 180, y) <= 34 + e.r || nearLine(e, x, y - 150, x, y + 150) <= 34 + e.r)) growHit(e, v * 1.1 * (1 + swUp('verdict', 'crossD')), 'heavenhammer'); art('lightcross', x, y, 330, 0.5); shake(4); } else art('starburst', x, y - 8, 200, 0.4);
    if (grown('heavenhammer', 3)) { const n = 6 + swUp('verdict', 'splitN'); for (let i = 0; i < n; i++) treeShot('g_hammer', x, y, i / n * TAU + 0.3, { id: 'heavenhammer', dmg: v * 0.8, left: 270, speed: 430, w: 40, max: 6, size: 62, spin: true }); }
  }
  T.bigs = big.filter(b => !b.done);
}
function castChain() {
  const s = G.skills.holychain, P = G.P, v = BASE_DMG.holychain, first = nearest(300);
  if (!first) return;
  const main = hitShown('holychain'), n = main + (grown('holychain', 1) ? 4 : 0) + swUp('verdict', 'linkN'), list = [first], skip = new Set(list), sec = 1.3 + swUp('verdict', 'chainT');
  // 盡量挑隔開一點的，光鏈才拉得出來；都擠在一起時就鎖旁邊的。
  while (list.length < n) { const a = list.at(-1), far = foesNear(330).filter(e => !skip.has(e) && farOf(e, a.x, a.y) < 200 && list.every(o => farOf(o, e.x, e.y) > 48)), o = far.sort((p, q) => farOf(p, a.x, a.y) - farOf(q, a.x, a.y))[0] || nearestTo(a.x, a.y, 190, skip); if (!o) break; list.push(o); skip.add(o); }
  list.forEach((e, i) => { if (i < main) hitEnemy(e, v, 'holychain'); else growHit(e, v, 'holychain'); if (!e.dead) stunEnemy(e, sec * 0.7); });
  const cx = list.reduce((a, e) => a + e.x, 0) / list.length, cy = list.reduce((a, e) => a + e.y, 0) / list.length;
  growList('links').push({ list, at: list.map(e => ({ x: e.x, y: e.y })), t: 0, dur: sec, tick: 0.35 });
  if (grown('holychain', 2)) for (const e of list) pullTo(e, cx, cy, 0.45);
  if (grown('holychain', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) { art('scales', cx, cy + 26, 230, 0.95, { stand: true }); later(0.65, () => { const R = 145 * G.st.area * (1 + swUp('verdict', 'scaleR')); swRing(cx, cy, R, v * 2.4, 'holychain'); art('starburst', cx, cy - 6, R * 1.9, 0.45); SFX.play('smite'); shake(6); }); }
  SFX.play('holy'); s.cd = cooldown('holychain'); faceTo(first);
}

// ---- 聖域流 ----
const dropPillar = (x, y, R, v, id, size = 165) => { swRing(x, y, R, v, id); art('lightpillar', x, y + 14, size, 0.45, { stand: true }); };
function tickSanctum(dt) {
  const P = G.P, v = BASE_DMG.sanctum; if (!G.skills.sanctum) return;
  for (const z of G.plzones) {
    if (!z.seen) { z.seen = true; z.beat = 0.6; if (grown('sanctum', 2)) { z.follow = true; z.r *= 1.2 * (1 + swUp('sanct', 'landR')); } growList('temples').push(z); }
    if (grown('sanctum', 1) && farOf(P, z.x, z.y) <= z.r) { const k = 1 + swUp('sanct', 'refugeV'); plHeal(G.st.maxHp * 0.012 * dt); lightShield(0.02 * k * dt, 0.12 * k); }
    if (grown('sanctum', 3) && swEvery(z, 'beat', 0.8, dt)) { const e = shuffled(G.enemies.filter(o => !o.dead && !o.under && farOf(o, z.x, z.y) <= z.r + o.r))[0]; if (e) { dropPillar(e.x, e.y, 58 * G.st.area, v * 1.1 * (1 + swUp('sanct', 'templeD')), 'sanctum'); SFX.play('smite'); } }
  }
  const T = treeState(); if (!T.temples?.length) return;
  for (const z of T.temples) if (z.done && grown('sanctum', 3)) { swRing(z.x, z.y, z.r * 1.25, v * 2.8 * (1 + swUp('sanct', 'templeD')), 'sanctum'); art('lightcross', z.x, z.y, z.r * 2.4, 0.55); SFX.play('holynova'); shake(5); }
  T.temples = T.temples.filter(z => !z.done);
}
const pillarBeforeGrow = plPillar;
plPillar = function (x, y, r, base, id, extra) {
  const hit = pillarBeforeGrow(x, y, r, base, id, extra); if (!G.grow) return hit;
  art('lightpillar', x, y + 16, 185, 0.45, { stand: true }); if (id !== 'smite' || !growReady('smite', 0.3)) return hit;
  const s = G.skills.smite, v = BASE_DMG.smite;
  if (grown('smite', 1)) shuffled(foesNear(380).filter(o => farOf(o, x, y) > 50)).slice(0, 2 + swUp('sanct', 'smiteN')).forEach((o, i) => later(0.12 * (i + 1), () => dropPillar(o.x, o.y, r * 0.85, v * 0.55, 'smite')));
  if (grown('smite', 2)) growList('beams').push({ x, y, t: 0, dur: 2.6 + swUp('sanct', 'beamT'), tick: 0.3 });
  if (grown('smite', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) {
    const c = thickest(330, 160) || nearest(330) || { x, y }, cx = c.x, cy = c.y; growList('gates').push({ x: cx, y: cy, t: 0, dur: 1.8 });
    for (let i = 0, n = 10 + swUp('sanct', 'gateN'); i < n; i++) later(0.35 + i * 0.1, () => { const o = shuffled(G.enemies.filter(e => !e.dead && !e.under && farOf(e, cx, cy) < 190))[0], a = Math.random() * TAU, d = Math.random() * 150; dropPillar(o ? o.x : cx + Math.cos(a) * d, o ? o.y : cy + Math.sin(a) * d, 56 * G.st.area, v * 0.4, 'smite', 140); });
    SFX.play('smite'); shake(3);
  }
  return hit;
};
function castBell() {
  const s = G.skills.holybell, T = treeState();
  if (T.bell || !nearest(200)) return;
  T.bell = { t: 0, left: 3 + swUp('sanct', 'tollN'), next: 0.35 }; s.cd = cooldown('holybell');
}
function tickBell(dt) {
  const T = treeState(), b = T.bell, P = G.P, v = BASE_DMG.holybell; if (!b || !G.skills.holybell) return;
  b.t += dt; if (b.t < b.next) return;
  if (b.left > 0) {
    b.left--; b.next += 0.65; const R = 165 * swArea('holybell');
    for (const e of shuffled(foesNear(R))) { hitEnemy(e, v, 'holybell'); if (e.dead) continue; if (grown('holybell', 1)) stunEnemy(e, 0.35 + swUp('sanct', 'tollT')); if (grown('holybell', 2)) { growHit(e, v * 0.5, 'holybell'); plVuln(e, 0.15 + swUp('sanct', 'bellV'), 3); } }
    art('bellwave', P.x, P.y - 4, R * 2.05, 0.5); SFX.play('holynova'); shake(2); return;
  }
  T.bell = null; if (!grown('holybell', 3)) return;
  const c = thickest(320, 130) || nearest(320); if (!c) return;
  const { x, y } = c, R = 145 * swArea('holybell') * (1 + swUp('sanct', 'slamR')); art('bellslam', x, y + 26, 260, 0.8, { stand: true });
  later(0.3, () => { swRing(x, y, R, v * 3.6, 'holybell', e => stunEnemy(e, 0.7)); art('bellwave', x, y, R * 2.1, 0.5); SFX.play('impact'); shake(7); });
}

GROW_HOOK.paladin = {
  before() {},
  after(dt) {
    const S = G.skills, T = treeState();
    if (S.lightwing?.cd <= 0) castLightwing();
    if (S.holycrest?.cd <= 0) castCrest();
    if (S.holychain?.cd <= 0) castChain();
    if (S.holybell?.cd <= 0) castBell();
    tickPlumes(); tickCrest(dt); tickHammers(dt); tickBigHammer(); tickSanctum(dt); tickBell(dt);
    if (S.holychain) swLive(T, 'links', dt, l => { if (swEvery(l, 'tick', 0.4, dt)) for (const e of l.list) if (!e.dead) growHit(e, BASE_DMG.holychain * 0.2, 'holychain'); });
    if (S.smite) swLive(T, 'beams', dt, b => { const e = nearestTo(b.x, b.y, 300); if (e) { const d = farOf(e, b.x, b.y) || 1, k = Math.min(d, 120 * dt) / d; b.x += (e.x - b.x) * k; b.y += (e.y - b.y) * k; } if (swEvery(b, 'tick', 0.35, dt)) swRing(b.x, b.y, 58 * swArea('smite'), BASE_DMG.smite * 0.2, 'smite'); });
    for (const g of T.gates || []) g.t += dt; if (T.gates) T.gates = T.gates.filter(g => g.t < g.dur);
  },
};
GROW_ART.paladin = {
  sheet: { shockring: [0, 0.701, .5], starburst: [1, 0.818, .5], seraph: [2, 0.868, .5], holybolt: [3, 0.909], lightcross: [4, 0.769, .5], lightpillar: [5, 0.87], scales: [6, 0.834], gate: [7, 0.855, .5], bell: [8, 0.834, .5], bellslam: [9, 0.968], bellwave: [10, 0.711, .5], featherburst: [11, 0.855, .5] },
  one: { feather: [0, 218, 78], crest: [1, 216, 218], hammer: [2, 218, 206], bighammer: [3, 218, 215], chain: [4, 218, 43], ray: [5, 218, 59], mark: [6, 180, 218], column: [7, 127, 218], halo: [8, 218, 89] },
  max: { shockring: 330, starburst: 330, seraph: 250, lightcross: 330, bellwave: 330, bellslam: 270, featherburst: 260 },
  hide: ['plhammers', 'plbig', 'plpillars'],
  draw(T, P, now) {
    for (const z of T.temples || []) if (grown('sanctum', 3)) { const a = Math.min(1, z.t * 4, (z.dur - z.t) * 4); for (const i of [4, 5, 3, 0, 2, 1]) { const b = i / 6 * TAU; growOne('column', z.x + Math.cos(b) * z.r * 0.95, z.y + Math.sin(b) * z.r * 0.72 + 12, 92, { stand: true, alpha: a }); } }
    for (const l of T.links || []) { const spots = l.list.map((e, i) => e.dead ? l.at[i] : (l.at[i] = { x: e.x, y: e.y }));   // 打死了，光鏈也留在原地
      let a = P; for (const b of spots) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); for (let i = 0, m = Math.max(1, Math.round(d / 58)); i < m && d < 330; i++) { const q = (i + 0.5) / m; growOne('chain', a.x + dx * q, a.y + dy * q - 14, 74, { rot: Math.atan2(dy, dx), alpha: Math.min(1, l.t * 8, (l.dur - l.t) * 4) }); } a = b; } for (const b of spots.slice(0, 10)) growOne('mark', b.x, b.y - 16, 34); }
    for (const b of T.beams || []) growCell('lightpillar', 2 + Math.floor(now * 8) % 2, b.x, b.y + 16, 160, { stand: true, alpha: Math.min(1, b.t * 5, (b.dur - b.t) * 4) });
    for (const g of T.gates || []) growCell('gate', g.t < 0.12 ? 0 : g.t < 0.25 ? 1 : g.dur - g.t < 0.12 ? 5 : g.dur - g.t < 0.25 ? 4 : 2 + Math.floor(now * 5) % 2, g.x, g.y - 135, 200);
    if (T.bell) { const b = T.bell; growCell('bell', Math.floor(b.t * 9) % 6, P.x, P.y - 96, 110, { alpha: Math.min(1, b.t * 6) }); }
    for (const h of [...G.plhammers, ...(T.hams || [])]) growOne('hammer', h.x, h.y, 64, { rot: now * 14 });
    for (const b of T.bigs || []) growOne('bighammer', b.x, b.y, 150, { rot: now * 9 });
  },
};
