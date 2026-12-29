// 狂戰士的進化天賦：血怒流（血與狼）、旋斧流（鋼斧與鐵鍊）、裂地流（岩石與熔岩）。
// 共用零件（swRing、swLive、swEvery、thickest、nearLine…）在 growth_swordsman.js。
addGrowTrees('berserker', [{
  blood: '0 1 2|0 0 area:0 3 P|0 1 dmg:1 5 P|0 2 cdr:2 3 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 2 s3 1 02|1 3 haste 3 12|2 0 s1 1 10|2 2 dmg:2 5 12|3 0 cdr:0 3 20|3 1 area:1 3 11|3 3 hp 3 13|4 1 crit 5 31|4 2 area:2 3 22|4 3 shield 3 33',
  cyclone: '0 2 3|0 0 dmg:0 5 P|0 2 cdr:1 3 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 2 dmg:1 5 02|2 1 critd 5 22|2 2 s2 1 12|2 3 s3 1 03|3 0 area:0 3 10|3 2 count:1 1 22|3 3 crit 5 23|4 0 boss 3 30|4 1 haste 3 21|4 3 dur:2 3 33',
  earth: '0 1 3|0 0 area:0 1 P targets0|0 1 dmg:1 5 P|0 3 crit 5 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 3 s3 1 03|2 0 s1 1 10|2 2 haste 3 23|2 3 dmg:2 5 13|3 1 cdr:1 3 11|3 2 critd 5 22|4 0 cdr:0 3 20|4 1 boss 3 31|4 3 area:2 3 23',
}, {
  blood: '1 2 3|0 1 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 def 3 11|1 1 s1 1 01|1 3 s3 1 03|2 1 bleedD 5 11|2 2 s2 1 02|2 3 guardN 3 13|3 0 hp 3 10|3 1 cdr:0 3 21|3 2 wolfT 3 22|3 3 furyT 3 23|4 0 critd 5 30|4 1 boss 3 31|4 2 crit 5 32',
  cyclone: '0 1 3|0 0 dur:0 3 P|0 1 dmg:1 5 P|0 3 cdr:2 3 P|1 0 s1 1 00|1 1 s2 1 01|1 3 dmg:2 5 03|2 0 chainD 5 10|2 1 splitD 5 11|2 2 critd 5 23|2 3 s3 1 13|3 0 boss 3 20|3 2 crit 5 22|3 3 trackT 3 23|4 1 cdr:1 3 21|4 2 haste 3 32|4 3 trackD 5 33',
  earth: '0 2 3|0 0 cdr:0 3 P|0 2 fistN 1 P|0 3 pulseD 5 P|1 0 s1 1 00|1 2 s2 1 02|1 3 dmg:2 5 03|2 1 crit 5 22|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 lavaD 5 10|3 1 critd 5 21|3 3 dur:2 3 23|4 0 lavaT 3 30|4 1 def 3 31|4 2 stoneT 3 22',
}, {
  blood: '0 1 3|0 0 bleedD 5 P|0 1 wolfN 1 P|0 3 guardN 2 P|1 0 dmg:0 5 00|1 1 dmg:1 5 01|1 3 s3 1 03|2 0 s1 1 10|2 1 s2 1 11|2 3 demonD 5 13|3 0 novaR 3 20|3 1 kingR 3 21|3 2 crit 5 33|3 3 dmg:2 5 23|4 0 boss 5 30|4 2 critd 5 32|4 3 cdr:2 3 33',
  cyclone: '0 2 3|0 0 chainR 3 P|0 2 dmg:1 5 P|0 3 wheelN 1 P|1 0 s1 1 00|1 2 splitD 5 02|1 3 dmg:2 5 03|2 0 stormN 2 10|2 1 boss 5 20|2 2 s2 1 12|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 crit 5 21|3 2 giantR 3 22|3 3 burstR 3 23|4 0 cdr:0 3 30|4 2 critd 5 32',
  earth: '0 1 3|0 0 lavaD 5 P|0 1 stoneT 2 P|0 3 dmg:2 5 P|1 0 dmg:0 5 00|1 1 dmg:1 5 01|1 3 crit 5 03|2 0 s1 1 10|2 1 s2 1 11|2 3 s3 1 13|3 0 eruptR 3 20|3 1 titanR 3 21|3 2 critd 5 33|3 3 volcR 3 23|4 1 boss 5 31|4 3 cdr:2 3 33',
}]);
Object.assign(GROW_STATS, {
  bleedD: ['talent_mastery', 0.1, '%', ['流血傷害', 'Bleed Damage', '出血ダメージ']], novaR: ['talent_reach', 0.1, '%', ['血祭範圍', 'Rite Area', '血祭の範囲']],
  wolfT: ['talent_head_start', 0.4, 's', ['血狼時間', 'Wolf Time', '狼の時間']], wolfN: ['icon_wave_mastery', 1, 'n', ['血狼數量', 'Wolves', '狼の数']], kingR: ['talent_reach', 0.12, '%', ['狼王體型', 'Alpha Size', '狼王の大きさ']],
  furyT: ['talent_head_start', 0.6, 's', ['狂怒時間', 'Fury Time', '狂怒の時間']], guardN: ['talent_shield', 0.15, '%', ['血盾厚度', 'Shield Power', '血盾の厚さ']], demonD: ['talent_mastery', 0.1, '%', ['血魔傷害', 'Demon Damage', '血魔ダメージ']],
  chainD: ['talent_mastery', 0.1, '%', ['鏈斧傷害', 'Chain Damage', '鎖斧ダメージ']], chainR: ['talent_reach', 0.08, '%', ['鏈斧長度', 'Chain Length', '鎖の長さ']], stormN: ['icon_wave_mastery', 2, 'n', ['斧暴數量', 'Storm Axes', '斧嵐の数']],
  splitD: ['talent_mastery', 0.1, '%', ['裂斧傷害', 'Split Damage', '裂斧ダメージ']], giantR: ['talent_reach', 0.12, '%', ['巨斧大小', 'Giant Axe Size', '巨斧の大きさ']],
  trackT: ['talent_head_start', 0.4, 's', ['火軌時間', 'Track Time', '火跡の時間']], trackD: ['talent_mastery', 0.1, '%', ['火軌傷害', 'Track Damage', '火跡ダメージ']], wheelN: ['icon_wave_mastery', 1, 'n', ['斧輪數量', 'Axe Wheels', '斧輪の数']], burstR: ['talent_reach', 0.12, '%', ['爆輪範圍', 'Burst Area', '爆輪の範囲']],
  lavaD: ['talent_mastery', 0.1, '%', ['熔岩傷害', 'Lava Damage', '溶岩ダメージ']], lavaT: ['talent_head_start', 0.4, 's', ['地裂時間', 'Fissure Time', '地割れの時間']], eruptR: ['talent_reach', 0.12, '%', ['噴發範圍', 'Eruption Area', '噴火の範囲']],
  fistN: ['icon_wave_mastery', 1, 'n', ['岩拳數量', 'Fists', '岩拳の数']], stoneT: ['icon_shield_bash', 0.2, 's', ['石化時間', 'Stone Time', '石化時間']], titanR: ['talent_reach', 0.12, '%', ['巨掌範圍', 'Titan Area', '巨掌の範囲']],
  pulseD: ['talent_mastery', 0.1, '%', ['震地傷害', 'Tremor Damage', '地鳴りダメージ']], volcR: ['talent_reach', 0.12, '%', ['火山範圍', 'Volcano Area', '火山の範囲']],
});
GROW_MOVES.berserker = {
  blood: [
    { skill: 'rageslash', art: 'rageslash', base: 1.05, step: 0.826, name: ['血怒斬', 'Rage Slash', '血怒斬'], text: ['掄起斧頭，劈開身前一大片', 'A huge axe swing in front of you', '斧で目の前を大きくなぎ払う'], steps: [
      ['bloodbath', ['浴血', 'Bloodbath', '血浴び'], ['每第 3 刀劈一整圈，生命低於一半時每刀都是', 'Every 3rd swing hits all around; below half HP, every swing does', '3回ごとに周り全部を斬る。HP半分以下なら毎回']],
      [17, ['血潮', 'Blood Tide', '血潮'], ['砍中會流血，流血的敵人倒下會爆開', 'Enemies bleed, and burst when they fall', '斬られた敵は出血し、倒れると破裂する']],
      ['bloodrite', ['血祭', 'Blood Rite', '血祭'], ['每第 5 刀引爆四周的血，並回復生命', 'Every 5th swing erupts blood all around and heals you', '5回ごとに周りの血を爆発させ、HPを回復']]] },
    { skill: 'bloodclaw', art: 18, like: 'bloodlust', cd: 2.6, dmg: 24, base: 1.45, step: 0.806, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['血爪', 'Blood Claw', '血の爪'], text: ['往前抓出三道長長的血痕', 'Tears three long claw marks ahead', '前方に3本の長い爪痕を刻む'], steps: [
      [19, ['撕裂', 'Rend', '引き裂き'], ['再交叉抓一次', 'Claws again across the first', '交差するようにもう一度かく']],
      [20, ['血狼', 'Blood Wolves', '血の狼'], ['血痕變成 2 隻血狼，追著敵人咬', 'The marks become 2 wolves that hunt enemies', '爪痕が2匹の狼になり、敵を追って噛む']],
      [21, ['狼王', 'Alpha Wolf', '狼王'], ['每第 3 次衝出一頭巨狼，撞開整排敵人', 'Every 3rd cast an alpha charges through, throwing enemies aside', '3回ごとに巨大な狼が突進し、敵をはね飛ばす']]] },
    { skill: 'bloodroar', art: 22, like: 'laststand', cd: 5, dmg: 34, base: 1.32, step: 1.01, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['怒吼', 'War Roar', '怒号'], text: ['大吼一聲，震傷並震退四周的敵人', 'A roar that hurts and pushes back everyone around', '雄叫びで周りの敵を傷つけ、押し返す'], steps: [
      [23, ['狂怒', 'Fury', '狂怒'], ['吼完 4 秒內，攻擊速度 +25%', 'Attack speed +25% for 4 seconds', '4秒間、攻撃速度 +25%']],
      [24, ['血盾', 'Blood Shield', '血の盾'], ['震到越多敵人，身上的血盾越厚', 'The more enemies hit, the thicker your shield', '当てた敵が多いほど、血の盾が厚くなる']],
      [25, ['血魔', 'Blood Demon', '血魔'], ['身後站起一尊血魔，掄斧連砸 3 次', 'A blood demon rises and smashes 3 times', '背後に血魔が現れ、斧で3回叩きつける']]] },
  ],
  cyclone: [
    { skill: 'axespin', art: 'axespin', base: 1.04, step: 1.05, name: ['旋風斧', 'Axe Spin', '旋風斧'], text: ['掄著斧頭旋轉 3 秒', 'Spin with your axe for 3 seconds', '斧を振り回して3秒間回転する'], steps: [
      ['endless', ['無盡旋風', 'Endless Spin', '終わらぬ旋風'], ['旋轉時打倒敵人，就能轉更久', 'Every kill keeps you spinning longer', '回転中に敵を倒すほど長く回る']],
      [26, ['鏈斧', 'Chain Axes', '鎖斧'], ['再甩出 3 把鐵鍊斧，打到更外圈', '3 chained axes sweep an outer ring', '鎖つきの斧3本がさらに外側をなぎ払う']],
      [27, ['斧暴', 'Axe Storm', '斧の嵐'], ['轉完把 8 把斧頭甩向四面八方', 'It ends by hurling 8 axes in every direction', '終わりに8本の斧を四方へ投げる']]] },
    { skill: 'throwaxe', art: 'throwaxe', base: 4.07, step: 1.1, name: ['擲斧', 'Axe Throw', '投げ斧'], text: ['丟出斧頭，飛到底再飛回來', 'Throws an axe that flies out and returns', '斧を投げ、飛んで戻ってくる'], steps: [
      [28, ['雙斧', 'Twin Axes', '双斧'], ['左右再各丟一把', 'Throws one more on each side', '左右にもう1本ずつ投げる']],
      [29, ['裂斧', 'Splitting Axe', '裂け斧'], ['飛到底時裂成 3 把，一起飛回來', 'At the far end it splits into 3 that all return', '端で3本に分かれ、まとめて戻る']],
      [30, ['巨斧', 'Colossal Axe', '巨斧'], ['每第 2 次丟出巨大的斧頭，慢慢輾過去', 'Every 2nd throw is a colossal axe that grinds forward', '2回ごとに巨大な斧がゆっくり敵をひき潰す']]] },
    { skill: 'axewheel', free: true, art: 31, like: 'spinM', cd: 5, dmg: 16, base: 0.455, step: 0.993, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['斧輪', 'Axe Wheel', '斧輪'], text: ['放出滾動的斧輪，自己追敵人 4 秒', 'A rolling blade wheel chases enemies for 4 seconds', '転がる斧輪が4秒間、敵を追う'], steps: [
      [32, ['雙輪', 'Twin Wheels', '双輪'], ['一次放出 2 個', 'Releases 2 at once', '一度に2つ放つ']],
      [33, ['火軌', 'Fire Track', '火の跡'], ['滾過的地方留下火', 'Leaves fire wherever it rolls', '転がった跡に火が残る']],
      [34, ['爆輪', 'Wheel Burst', '爆輪'], ['最後炸開，鋼刃四射', 'It ends in a burst of flying steel', '最後に爆発し、鋼の刃が飛び散る']]] },
  ],
  earth: [
    { skill: 'quakeslash', art: 'quakeslash', base: 0.941, step: 0.895, name: ['裂地斬', 'Earth Splitter', '裂地斬'], text: ['往前劈出一條裂地的衝擊波', 'Splits the ground in a long line', '地面を一直線に割る'], steps: [
      ['quakeM', ['三裂', 'Triple Split', '三つ裂き'], ['兩側再各裂出一條', 'Splits one more line on each side', '左右にも1本ずつ割れる']],
      ['cleft', ['地裂', 'Fissure', '地割れ'], ['裂縫湧出熔岩，踩到就燒傷', 'Lava fills the cracks and burns whoever stands there', '割れ目に溶岩が満ち、踏んだ敵を焼く']],
      [35, ['熔岩噴發', 'Lava Eruption', '溶岩噴出'], ['裂縫過一會往上噴出熔岩柱', 'Pillars of lava erupt along the crack', '割れ目から溶岩の柱が噴き上がる']]] },
    { skill: 'rockfist', art: 36, like: 'quakeM', cd: 3.4, dmg: 36, base: 0.881, step: 0.796, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['岩拳', 'Rock Fist', '岩拳'], text: ['敵人最多的地方，從地下轟出一顆岩拳', 'A stone fist punches up under the thickest crowd', '敵が一番多い場所に岩の拳を突き上げる'], steps: [
      [37, ['連環岩拳', 'Fist Barrage', '連続岩拳'], ['往前再連轟 2 拳', '2 more fists follow in a line', '続けて前方へもう2発']],
      [38, ['石化', 'Petrify', '石化'], ['打中的敵人變成石頭，接著碎開', 'Enemies turn to stone, then shatter', '当たった敵は石になり、砕ける']],
      [39, ['泰坦之掌', 'Titan Hands', '巨人の手'], ['每第 3 次，兩隻巨掌把一整群敵人拍扁', 'Every 3rd cast, two giant hands crush a whole crowd', '3回ごとに2つの巨大な手が群れを挟み潰す']]] },
    { skill: 'warbanner', art: 40, like: 'daze', cd: 7, dmg: 18, base: 0.787, step: 0.995, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, dur: 0.5 }, name: ['戰旗', 'War Banner', '戦旗'], text: ['插下戰旗 4 秒，附近的敵人受傷並變慢', 'A banner that hurts and slows nearby enemies for 4 seconds', '4秒間、旗の近くの敵を傷つけて遅くする'], steps: [
      [41, ['震地', 'Tremor', '地鳴り'], ['戰旗每秒震一次地面', 'The banner shakes the ground every second', '旗が1秒ごとに地面を揺らす']],
      ['warfield', ['戰意', 'Battle Spirit', '戦意'], ['站在旗子附近，攻擊速度 +20%、不停回血', 'Near the banner: attack speed +20% and steady healing', '旗の近くで攻撃速度 +20%、HPが回復し続ける']],
      [42, ['火山', 'Volcano', '火山'], ['最後戰旗下面爆出火山，岩漿彈四射', 'It ends in a volcano that throws lava rocks', '最後に火山が噴き、溶岩弾が飛び散る']]] },
  ],
};

// ---- 血怒流 ----
const bzMelee = id => BZ_SLASH_R * swArea(id);
function ragesAfter(ang) {
  const s = G.skills.rageslash, P = G.P, r = bzMelee('rageslash'), v = BASE_DMG.rageslash; s.k = (s.k || 0) + 1;
  if (grown('rageslash', 1) && (s.k % 3 === 0 || bzFrac() < 0.5)) later(0.1, () => { const R = r * 1.1; swRing(G.P.x, G.P.y, R, v * 0.75, 'rageslash', bleed); art('bloodring', G.P.x, G.P.y - 4, R * 2.1, 0.34, { gap: 0.1 }); });
  if (grown('rageslash', 2)) for (const e of foesNear(r)) if (angleDiff(Math.atan2(e.y - P.y, e.x - P.x), ang) <= 1.22) bleed(e);
  if (grown('rageslash', 3) && s.k % 5 === 0) later(0.15, () => {
    const R = 190 * swArea('rageslash') * (1 + swUp('blood', 'novaR')), { x, y } = G.P;
    swRing(x, y, R, v * 1.8, 'rageslash', bleed); art('bloodnova', x, y - 4, R * 2, 0.5); shake(5); SFX.play('bloodrite');
    G.P.hp = Math.min(G.st.maxHp, G.P.hp + G.st.maxHp * 0.03);
  });
}
const bleed = e => { if (grown('rageslash', 2) && !e.dead) { e.bzBleed = 3; if (!(e.bzBleedTick > 0)) e.bzBleedTick = 0.5; } };
function tickBleed(dt) {
  if (!grown('rageslash', 2)) return;
  const v = BASE_DMG.rageslash * 0.14 * (1 + swUp('blood', 'bleedD'));
  for (const e of [...G.enemies]) if (!e.dead && !e.under && e.bzBleed > 0) { e.bzBleed -= dt; if (swEvery(e, 'bzBleedTick', 0.5, dt)) growHit(e, v, 'rageslash'); }
}
function castClaw() {
  const s = G.skills.bloodclaw, P = G.P, k = swArea('bloodclaw'), wolf = grown('bloodclaw', 2), e = nearest(wolf ? 330 : 200 * k), v = BASE_DMG.bloodclaw;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), len = 210 * k, w = 55 * k;
  const claw = (ang, run) => { const x2 = G.P.x + Math.cos(ang) * len, y2 = G.P.y + Math.sin(ang) * len; for (const o of [...G.enemies]) if (!o.dead && !o.under && nearLine(o, G.P.x, G.P.y, x2, y2) <= w + o.r) run(o); art('claw', G.P.x + Math.cos(ang) * len * 0.55, G.P.y - 10 + Math.sin(ang) * len * 0.55, len * 1.05, 0.32, { rot: ang + (Math.cos(ang) < 0 ? -0.6 : 0.6), flipY: Math.cos(ang) < 0 }); };
  claw(a, o => hitEnemy(o, v, 'bloodclaw'));
  if (grown('bloodclaw', 1)) later(0.2, () => { claw(a + 0.55, o => growHit(o, v * 0.35, 'bloodclaw')); claw(a - 0.55, o => growHit(o, v * 0.35, 'bloodclaw')); });
  if (wolf) for (let i = 0, n = 2 + swUp('blood', 'wolfN'); i < n; i++) growList('wolves').push({ x: P.x, y: P.y, ang: a + (i - (n - 1) / 2) * 1.1, t: 0, dur: 2.4 + swUp('blood', 'wolfT'), hit: new Map() });
  if (grown('bloodclaw', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) { growList('kings').push({ x: P.x - Math.cos(a) * 60, y: P.y - Math.sin(a) * 60, ang: a, t: 0, dur: 1.5, h: 78 * G.st.area * (1 + swUp('blood', 'kingR')), hit: new Set() }); SFX.play('roar'); shake(4); }
  SFX.play('cleave'); s.cd = cooldown('bloodclaw'); faceTo(e);
}
// 會自己追敵人跑的東西（血狼、斧輪）：剛打過的先放過，換下一隻；sp＝速度、gap＝同一隻隔多久再打。
function bzChase(w, dt, sp, r, gap, hit) {
  const P = G.P; let to = null, d0 = 1e9;
  for (const e of G.enemies) if (!e.dead && !e.under && G.t - (w.hit.get(e) ?? -9) > 0.8 && farOf(e, P.x, P.y) < 300) { const d = farOf(e, w.x, w.y); if (d < d0) { d0 = d; to = e; } }
  to = to || P; let d = Math.atan2(to.y - w.y, to.x - w.x) - w.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
  w.ang += clamp(d, -5 * dt, 5 * dt); w.x += Math.cos(w.ang) * sp * dt; w.y += Math.sin(w.ang) * sp * dt;
  for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, w.x, w.y) <= r + e.r && G.t - (w.hit.get(e) ?? -9) >= gap) { w.hit.set(e, G.t); hit(e); }
}
function tickKings(dt) {
  if (!G.skills.bloodclaw) return;
  swLive(treeState(), 'wolves', dt, w => bzChase(w, dt, 290, 28, 0.6, e => growHit(e, BASE_DMG.bloodclaw * 0.26, 'bloodclaw')));
  swLive(treeState(), 'kings', dt, k => {
    k.x += Math.cos(k.ang) * 400 * dt; k.y += Math.sin(k.ang) * 400 * dt;
    for (const e of G.enemies) if (!e.dead && !e.under && !k.hit.has(e) && farOf(e, k.x, k.y) <= k.h + e.r) { k.hit.add(e); growHit(e, BASE_DMG.bloodclaw * 1.9, 'bloodclaw'); if (!e.dead) pushAway(e, k.x, k.y, 60); }
  });
}
function castRoar() {
  const s = G.skills.bloodroar, P = G.P, r = 150 * swArea('bloodroar'), v = BASE_DMG.bloodroar, T = treeState();
  if (!nearest(r)) return;
  const near = foesNear(r);
  for (const e of near) { hitEnemy(e, v, 'bloodroar'); if (!e.dead) pushAway(e, P.x, P.y, 45); }
  art('roar', P.x, P.y - 4, r * 2.1, 0.45); SFX.play('roar'); shake(3);
  if (grown('bloodroar', 1)) T.furyT = 4 + swUp('blood', 'furyT');
  if (grown('bloodroar', 2)) P.extraShield = Math.max(P.extraShield || 0, Math.min(0.25, 0.04 + 0.012 * near.length) * G.st.maxHp * (1 + swUp('blood', 'guardN')));
  if (grown('bloodroar', 3)) for (let i = 0; i < 3; i++) later(0.35 + i * 0.6, () => {
    const c = thickest(230, 80) || nearest(260), a = c ? Math.atan2(c.y - G.P.y, c.x - G.P.x) : 0, d = c ? Math.min(150, farOf(c, G.P.x, G.P.y)) : 90, x = G.P.x + Math.cos(a) * d, y = G.P.y + Math.sin(a) * d;
    art('demon', x, y + 14, 215, 0.55, { stand: true });
    later(0.28, () => { const R = 105 * swArea('bloodroar'); swRing(x, y, R, v * 0.4 * (1 + swUp('blood', 'demonD')), 'bloodroar', e => stunEnemy(e, 0.4)); art('bloodnova', x, y, R * 1.9, 0.36); shake(5); SFX.play('impact'); });
  });
  s.cd = cooldown('bloodroar');
}

// ---- 旋斧流 ----
const chainLong = () => BZ_SPIN_R * swArea('axespin') * 1.75 * (1 + swUp('cyclone', 'chainR'));
function bzTickSpin(dt, was) {
  const s = G.skills.axespin, T = treeState(), P = G.P, on = G.bzSpin > 0, v = BASE_DMG.axespin;
  if (!s) return;
  if (on && grown('axespin', 2) && swEvery(T, 'chainTick', 0.3, dt)) { const r = BZ_SPIN_R * swArea('axespin') * 0.8, R = chainLong(); for (const e of foesNear(R)) if (farOf(e, P.x, P.y) > r - e.r) growHit(e, v * 0.35 * (1 + swUp('cyclone', 'chainD')), 'axespin'); }
  if (!on && was.spin > 0 && grown('axespin', 3)) { const n = 8 + swUp('cyclone', 'stormN'); for (let i = 0; i < n; i++) treeShot('g_axe', P.x, P.y, i / n * TAU, { id: 'axespin', dmg: v * 2.6, left: 380, speed: 440, w: 46, max: 6, size: 66, spin: true }); art('axeblast', P.x, P.y - 6, 170, 0.4); SFX.play('impact'); shake(4); }
}
// 飛出去再飛回來的斧頭（擲斧多出來的那幾把）。
const addAxe = (x, y, ang, k, o = {}) => growList('axes').push({ x, y, ang, k, t: 0, dur: 4, out: 400, back: false, hit: new Map(), ...o });
// 往外飛到底（out 用完）再飛回來；sp＝速度、r＝碰撞半徑、gap＝同一個敵人隔多久再打。
function flyBack(a, dt, sp, r, gap, hit) {
  const P = G.P, go = sp * dt;
  if (!a.back) { a.x += Math.cos(a.ang) * go; a.y += Math.sin(a.ang) * go; if ((a.out -= go) <= 0) a.back = true; }
  else { const dx = P.x - a.x, dy = P.y - 20 - a.y, d = Math.hypot(dx, dy); if (d < 24) { a.gone = true; return; } a.x += dx / d * go * 1.1; a.y += dy / d * go * 1.1; }
  for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, a.x, a.y) <= r + e.r && G.t - (a.hit.get(e) ?? -9) >= gap) { a.hit.set(e, G.t); hit(e); }
}
function castThrowMore() {
  const s = G.skills.throwaxe, fresh = G.bzaxes.filter(a => !a.seen); if (!fresh.length) return;
  for (const a of fresh) a.seen = true;
  const a = fresh[0], P = G.P;
  if (grown('throwaxe', 1)) for (const d of [-0.5, 0.5]) addAxe(P.x, P.y - 20, a.ang + d, 0.5);
  if (grown('throwaxe', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) { growList('giants').push({ x: P.x, y: P.y, ang: a.ang, t: 0, dur: 2.4, r: 74 * G.st.area * (1 + swUp('cyclone', 'giantR')), tick: 0.05 }); shake(4); SFX.play('whirl'); }
}
function tickAxes(dt) {
  const T = treeState(), v = BASE_DMG.throwaxe;
  if (!G.skills.throwaxe) return;
  if (grown('throwaxe', 2)) for (const a of G.bzaxes) if (a.back && !a.split) { a.split = true; for (const d of [-1, 1]) addAxe(a.x - Math.sin(a.ang) * d * 95, a.y + Math.cos(a.ang) * d * 95, a.ang, 0.9 * (1 + swUp('cyclone', 'splitD')), { back: true }); art('axeblast', a.x, a.y, 110, 0.3); }
  swLive(T, 'axes', dt, a => {
    flyBack(a, dt, 520, 34, 0.2, e => growHit(e, v * a.k, 'throwaxe'));
  });
  swLive(T, 'giants', dt, g => { g.x += Math.cos(g.ang) * 170 * dt; g.y += Math.sin(g.ang) * 170 * dt; if (swEvery(g, 'tick', 0.25, dt)) swRing(g.x, g.y, g.r, v * 0.9, 'throwaxe'); });
}
function castWheel() {
  const s = G.skills.axewheel, P = G.P, e = nearest(360);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), n = (grown('axewheel', 1) ? 2 : 1) + swUp('cyclone', 'wheelN');
  for (let i = 0; i < n; i++) growList('wheels').push({ x: P.x, y: P.y, ang: a + (i - (n - 1) / 2) * 1.2, t: 0, dur: 4 + (s.b.dur || 0), hit: new Map() });
  SFX.play('whirl'); s.cd = cooldown('axewheel'); faceTo(e);
}
function tickWheels(dt) {
  if (!G.skills.axewheel) return;
  const v = BASE_DMG.axewheel;
  swLive(treeState(), 'wheels', dt, w => {
    bzChase(w, dt, 270, 34, 0.45, e => growHit(e, v, 'axewheel'));
    if (grown('axewheel', 2) && swEvery(w, 'fire', 0.18, dt)) growZone('fire', w.x, w.y, v * 0.12 * (1 + swUp('cyclone', 'trackD')), 'axewheel', { r: 40, dur: 1.6 + swUp('cyclone', 'trackT'), trail: true });
    if (w.t < w.dur || !grown('axewheel', 3)) return;
    const R = 115 * G.st.area * (1 + swUp('cyclone', 'burstR')); swRing(w.x, w.y, R, v * 3, 'axewheel'); art('axeblast', w.x, w.y - 6, R * 1.9, 0.45); SFX.play('impact'); shake(4);
  });
}

// ---- 裂地流 ----
function quakeAfter(c) {
  const v = BASE_DMG.quakeslash, all = [c];
  if (grown('quakeslash', 1)) for (const d of [-0.4, 0.4]) { freely(() => bzLine(c.x, c.y, c.ang + d, c.len, c.w, v * 0.45, 'quakeslash')); const k = G.bzcracks.at(-1); k.seen = true; all.push(k); }
  for (const k of all) {
    const c1 = Math.cos(k.ang), s1 = Math.sin(k.ang), side = k !== c;
    if (grown('quakeslash', 2)) growList('rifts').push({ x: k.x, y: k.y, ang: k.ang, len: k.len, x2: k.x + c1 * k.len, y2: k.y + s1 * k.len, w: k.w, t: 0, dur: 2.6 + swUp('earth', 'lavaT'), tick: 0.4, k: side ? 0.5 : 1 });
    if (grown('quakeslash', 3)) for (const [i, f] of (side ? [0.7] : [0.3, 0.6, 0.9]).entries()) later(0.55 + i * 0.13, () => { const x = k.x + c1 * k.len * f, y = k.y + s1 * k.len * f, R = 62 * swArea('quakeslash') * (1 + swUp('earth', 'eruptR')); swRing(x, y, R, v * 0.8, 'quakeslash'); art('lava', x, y + 12, 170, 0.5, { stand: true }); SFX.play('fireboom'); });
  }
}
function bzTickRifts(dt) {
  if (!G.skills.quakeslash) return;
  swLive(treeState(), 'rifts', dt, k => { if (swEvery(k, 'tick', 0.5, dt)) for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, k.x, k.y, k.x2, k.y2) <= k.w / 2 + e.r) growHit(e, BASE_DMG.quakeslash * 0.12 * k.k * (1 + swUp('earth', 'lavaD')), 'quakeslash'); });
}
function castFist() {
  const s = G.skills.rockfist, P = G.P, e = thickest(300, 75) || nearest(320), v = BASE_DMG.rockfist, r = 72 * swArea('rockfist');
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), x0 = e.x, y0 = e.y;
  const stone = o => { if (!grown('rockfist', 2)) return; const sec = 0.9 + swUp('earth', 'stoneT'); stunEnemy(o, sec); o.bzStone = G.t + sec; later(sec, () => { if (!o.dead) { growHit(o, v * 0.4, 'rockfist'); art('pulse', o.x, o.y, 80, 0.3, { gap: 0.04 }); } }); };
  const punch = (x, y, main, k) => { for (const o of [...G.enemies]) if (!o.dead && !o.under && farOf(o, x, y) <= r + o.r) { if (main) hitEnemy(o, v, 'rockfist'); else growHit(o, v * k, 'rockfist'); if (!o.dead) stone(o); } art('fist', x, y + 14, 150, 0.5, { stand: true }); SFX.play('quake'); shake(3); };
  punch(x0, y0, true);
  if (grown('rockfist', 1)) for (let i = 1; i <= 2 + swUp('earth', 'fistN'); i++) later(i * 0.16, () => punch(x0 + Math.cos(a) * 85 * i, y0 + Math.sin(a) * 85 * i, false, 0.6));
  if (grown('rockfist', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.3, () => {
    const c = thickest(300, 120) || e, x = c.x, y = c.y, R = 125 * swArea('rockfist') * (1 + swUp('earth', 'titanR'));
    art('titan', x, y + 26, 260, 0.75, { stand: true }); for (const o of G.enemies) if (!o.dead && farOf(o, x, y) < R * 1.2 + o.r) pullTo(o, x, y, 0.35);
    later(0.4, () => { swRing(x, y, R, v * 2.1, 'rockfist', stone); shake(7); SFX.play('impact'); });
  });
  s.cd = cooldown('rockfist'); faceTo(e);
}
function castBanner() {
  const s = G.skills.warbanner, P = G.P, e = nearest(240), T = treeState();
  if (!e || T.flag) return;
  T.flag = { x: P.x + (e.x < P.x ? -40 : 40), y: P.y, t: 0, dur: 4 + (s.b.dur || 0), r: 140 * swArea('warbanner'), tick: 0.15, pulse: 0.5 };
  SFX.play('quake'); shake(2); s.cd = cooldown('warbanner');
}
function tickBanner(dt) {
  const T = treeState(), f = T.flag, P = G.P, v = BASE_DMG.warbanner;
  if (!f || !G.skills.warbanner) return;
  f.t += dt; const inside = () => G.enemies.filter(e => !e.dead && !e.under && farOf(e, f.x, f.y) <= f.r + e.r);
  if (swEvery(f, 'tick', 0.5, dt)) for (const e of shuffled(inside())) { hitEnemy(e, v, 'warbanner'); bzSlow(e, 0.65, 0.7); }
  if (grown('warbanner', 1) && swEvery(f, 'pulse', 1, dt)) { swRing(f.x, f.y, f.r, v * 0.5 * (1 + swUp('earth', 'pulseD')), 'warbanner'); art('pulse', f.x, f.y, f.r * 2, 0.5, { floor: true }); SFX.play('quake'); }
  f.near = grown('warbanner', 2) && farOf(P, f.x, f.y) <= f.r + 30;
  if (f.near && P.hp < G.st.maxHp) P.hp = Math.min(G.st.maxHp, P.hp + G.st.maxHp * 0.012 * dt);
  if (f.t < f.dur) return;
  T.flag = null;
  if (!grown('warbanner', 3)) return;
  const { x, y } = f, R = f.r * 1.1 * (1 + swUp('earth', 'volcR'));
  art('volcano', x, y + 20, 230, 0.9, { stand: true });
  later(0.3, () => { swRing(x, y, R, v * 3.4, 'warbanner', e => stunEnemy(e, 0.5)); shake(7); SFX.play('impact'); for (let i = 0; i < 8; i++) treeShot('g_lavarock', x, y, i / 8 * TAU + 0.2, { id: 'warbanner', dmg: v * 1.4, left: 300, speed: 360, w: 34, max: 3, size: 54 }); });
}

// ---- 每一步與畫面 ----
const killBeforeRage = killEnemy;
killEnemy = function (e, byPlayer) {
  const live = !e.dead; killBeforeRage(e, byPlayer);
  if (!live || !e.dead || !byPlayer || !G.grow || !bzIs()) return;
  // 旋轉時打倒敵人：多轉 0.25 秒，一次最多多轉 3 秒。
  if (G.bzSpin > 0 && G.bzSpinExt < 3 && grown('axespin', 1)) { const add = Math.min(0.25, 3 - G.bzSpinExt); G.bzSpin += add; G.bzSpinExt += add; }
  if (e.bzBleed > 0 && G.skills.rageslash) { const { x, y } = e; later(0.08, () => { swRing(x, y, 70 * G.st.area, BASE_DMG.rageslash * 0.45 * (1 + swUp('blood', 'bleedD')), 'rageslash'); art('bloodnova', x, y, 110, 0.34, { gap: 0.07 }); }); }
};
GROW_HOOK.berserker = {
  before() { return { spin: G.bzSpin }; },
  after(dt) {
    const S = G.skills, T = treeState();
    for (const f of G.fx) if (f.dur === 0.22 && f.file === 'fx_slash.webp' && !f.seen) { f.seen = true; if (S.rageslash) ragesAfter(f.rot); }
    for (const c of G.bzcracks.filter(c => !c.seen)) { c.seen = true; quakeAfter(c); }
    castThrowMore();
    if (S.bloodclaw?.cd <= 0) castClaw();
    if (S.bloodroar?.cd <= 0) castRoar();
    if (S.axewheel?.cd <= 0) castWheel();
    if (S.rockfist?.cd <= 0) castFist();
    if (S.warbanner?.cd <= 0) castBanner();
    bzTickSpin(dt, { spin: T.spinWas || 0 }); T.spinWas = G.bzSpin;
    tickBleed(dt); tickKings(dt); tickAxes(dt); tickWheels(dt); bzTickRifts(dt); tickBanner(dt);
    if (T.furyT > 0) T.furyT -= dt;
    // 狂怒、戰意的攻擊速度：有變才重算。
    const k = (T.furyT > 0 ? 0.25 : 0) + (T.flag?.near ? 0.2 : 0); if (k !== (T.hasteK || 0)) { T.hasteK = k; recalc(); }
  },
};
GROW_ART.berserker = {
  sheet: { bloodnova: [0, .71, .5], claw: [1, .82, .5], wolf: [2, .7, .5], roar: [3, .67, .5], demon: [4, .94], bloodring: [5, .79, .5], axeblast: [6, .9, .5], lava: [7, .83], fist: [8, .88], titan: [9, .86], volcano: [10, .84], pulse: [11, .8, .5] },
  one: { axe: [0, 218, 218], giantaxe: [1, 218, 218], chainaxe: [2, 218, 107], wheel: [3, 210, 218], banner: [4, 124, 218], lavarock: [5, 218, 108], bleed: [6, 181, 218], bloodwave: [7, 150, 218], stone: [8, 218, 218] },
  max: { bloodnova: 330, roar: 320, bloodring: 320, claw: 260, titan: 270, volcano: 240, pulse: 300 },
  upright: ['wolf'], hide: ['bzaxes'],
  draw(T, P, now) {
    for (const k of T.rifts || []) prop('crack', (k.x + k.x2) / 2, (k.y + k.y2) / 2 + 8, k.len, { rot: k.ang, floor: true, grow: Math.min(1, k.t / 0.15), alpha: Math.min(1, (k.dur - k.t) * 2) * 0.95, slot: 4 });
    if (T.flag) { const f = T.flag, a = Math.min(1, f.t * 5, (f.dur - f.t) * 4); growCell('pulse', 3, f.x, f.y, Math.min(290, f.r * 1.9), { floor: true, alpha: a * 0.35 }); growOne('banner', f.x, f.y + 8, 140, { stand: true, alpha: a }); }
    let drops = 0; for (const e of G.enemies) if (!e.dead && e.bzBleed > 0 && drops++ < 8) growOne('bleed', e.x, e.y - (e.h || e.r * 2) - 6, 20, { alpha: Math.min(1, e.bzBleed * 2) });
    let stones = 0; for (const e of G.enemies) if (!e.dead && e.bzStone > now && stones++ < 12) growOne('stone', e.x, e.y - e.r * 0.6, clamp(e.r * 2.2, 36, 90), { alpha: 0.9 });
    if (G.bzSpin > 0 && grown('axespin', 2)) { const R = chainLong(); for (let i = 0; i < 3; i++) { const a = now * 9 + i / 3 * TAU; growOne('chainaxe', P.x + Math.cos(a) * R * 0.62, P.y - 14 + Math.sin(a) * R * 0.62 * 0.86, R * 0.8, { rot: Math.atan2(Math.sin(a) * 0.86, Math.cos(a)) }); } }
    for (const a of [...(G.bzaxes || []), ...(T.axes || [])]) growOne('axe', a.x, a.y, 74, { rot: now * 16 });
    for (const g of T.giants || []) growOne('giantaxe', g.x, g.y - 20, Math.min(230, g.r * 2.3), { rot: now * 9, alpha: Math.min(1, g.t * 6, (g.dur - g.t) * 4) });
    for (const w of T.wheels || []) growOne('wheel', w.x, w.y - 18, 76, { rot: now * 14 * (Math.cos(w.ang) < 0 ? -1 : 1), alpha: Math.min(1, w.t * 6, (w.dur - w.t) * 5) });
    for (const w of T.wolves || []) growCell('wolf', Math.floor((now + w.ang) * 12) % 6, w.x, w.y - 16, 104, { rot: w.ang, flipY: Math.cos(w.ang) < 0, alpha: Math.min(1, w.t * 6, (w.dur - w.t) * 5) });
    for (const k of T.kings || []) growCell('wolf', Math.floor(now * 12) % 6, k.x, k.y - 24, Math.min(230, k.h * 2.6), { rot: k.ang, flipY: Math.cos(k.ang) < 0, alpha: Math.min(1, k.t * 6, (k.dur - k.t) * 5) });
  },
};
