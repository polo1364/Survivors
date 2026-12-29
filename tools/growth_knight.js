// 重騎士的進化天賦：荊棘流（尖刺與藤蔓）、震地流（巨鎚與城牆）、衝鋒流（長槍與幽靈騎兵）。
// 共用零件（swRing、swLive、swEvery、thickest、nearLine…）在 growth_swordsman.js。
addGrowTrees('knight', [{
  thorns: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 2 area:1 3 02|1 3 s3 1 03|2 0 area:0 3 10|2 1 crit 5 20|2 2 s2 1 12|3 1 def 3 21|3 2 cdr:1 3 22|3 3 cdr:2 3 13|4 0 cdr:0 3 20|4 2 hp 3 32|4 3 area:2 3 33',
  seism: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 2 s2 1 02|1 3 area:2 3 03|2 0 s1 1 10|2 2 area:1 3 12|2 3 s3 1 13|3 0 area:0 3 20|3 1 crit 5 32|3 2 cdr:1 3 22|3 3 cdr:2 3 23|4 0 def 3 30|4 1 hp 3 31|4 2 haste 3 32',
  lancer: '1 2 3|0 1 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 1 s1 1 01|1 2 s2 1 02|1 3 cdr:2 3 03|2 0 haste 3 21|2 1 area:0 3 11|2 2 cdr:1 3 12|2 3 s3 1 13|3 0 crit 5 20|3 2 area:1 3 22|3 3 ridersN 1 23|4 0 hp 3 30|4 2 def 3 32',
}, {
  thorns: '0 2 3|0 0 volleyN 2 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 dmg:0 5 00|1 2 s2 1 02|1 3 bindT 3 03|2 0 s1 1 10|2 2 cageT 3 12|2 3 s3 1 13|3 0 area:0 3 20|3 1 critd 5 32|3 2 area:1 3 22|3 3 area:2 3 23|4 0 cdr:0 3 30|4 1 hp 3 31|4 2 cdr:1 3 32',
  seism: '1 2 3|0 1 pillarT 3 P|0 2 hammersN 1 P|0 3 wallT 3 P|1 1 s1 1 01|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 critd 5 21|2 1 dmg:0 5 11|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 haste 3 20|3 2 stakeT 3 22|3 3 area:2 3 23|4 0 crit 5 30|4 2 cdr:1 3 32',
  lancer: '0 1 3|0 0 printT 3 P|0 1 dmg:1 5 P|0 3 ridersN 1 P|1 0 s1 1 00|1 1 lanceD 5 01|1 3 s3 1 03|2 1 s2 1 11|2 2 crit 5 23|2 3 dragT 3 13|3 0 dmg:0 5 10|3 1 area:1 3 21|3 2 critd 5 22|4 0 area:0 3 30|4 1 cdr:1 3 31|4 3 dmg:2 5 23',
}, {
  thorns: '1 2 3|0 1 bushR 3 P|0 2 thornR 3 P|0 3 flowerT 3 P|1 1 s1 1 01|1 2 s2 1 02|1 3 flowerD 5 03|2 0 boss 3 21|2 1 spiteR 3 11|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 critd 5 20|3 2 cageT 3 22|3 3 dmg:2 5 23|4 0 crit 5 30|4 2 cdr:1 3 32',
  seism: '0 1 3|0 0 rockN 2 P|0 1 stakeT 3 P|0 3 towerD 5 P|1 0 s1 1 00|1 1 colossR 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 boss 3 23|2 3 rubbleN 2 13|3 0 dmg:0 5 10|3 1 dmg:1 5 21|3 2 crit 5 22|4 0 pillarT 3 30|4 1 cdr:1 3 31|4 3 dmg:2 5 23',
  lancer: '0 1 3|0 0 stompR 3 P|0 1 lanceD 5 P|0 3 dragT 3 P|1 0 ramR 3 00|1 1 s2 1 01|1 3 floodD 5 03|2 0 s1 1 10|2 1 spearN 2 11|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 2 boss 3 31|3 3 dmg:2 5 23|4 1 cdr:1 3 31|4 2 critd 5 32|4 3 cdr:2 3 33',
}]);
Object.assign(GROW_STATS, {
  volleyN: ['icon_wave_mastery', 2, 'n', ['尖刺數量', 'Thorns', 'トゲの数']], bushR: ['talent_reach', 0.1, '%', ['荊棘叢範圍', 'Bramble Area', '茨の範囲']], spiteR: ['talent_reach', 0.12, '%', ['怒刺範圍', 'Spite Area', '怒棘の範囲']],
  cageT: ['talent_head_start', 0.4, 's', ['棘籠時間', 'Cage Time', '棘の檻の時間']], thornR: ['talent_reach', 0.12, '%', ['巨棘範圍', 'Great Thorn Area', '巨棘の範囲']],
  bindT: ['icon_shield_bash', 0.2, 's', ['纏繞時間', 'Bind Time', '絡みつく時間']], flowerT: ['talent_head_start', 0.6, 's', ['食人花時間', 'Flower Time', '人食い花の時間']], flowerD: ['talent_mastery', 0.1, '%', ['食人花傷害', 'Flower Damage', '人食い花ダメージ']],
  pillarT: ['icon_shield_bash', 0.2, 's', ['石柱暈眩', 'Pillar Stun', '石柱の気絶']], rockN: ['icon_wave_mastery', 2, 'n', ['落石數量', 'Boulders', '落石の数']],
  hammersN: ['icon_wave_mastery', 1, 'n', ['巨鎚數量', 'Hammers', '大槌の数']], stakeT: ['talent_head_start', 0.5, 's', ['共鳴時間', 'Resonance Time', '共鳴の時間']], colossR: ['talent_reach', 0.12, '%', ['泰坦鎚範圍', 'Titan Area', '巨人の槌の範囲']],
  wallT: ['talent_head_start', 0.5, 's', ['城牆時間', 'Wall Time', '城壁の時間']], towerD: ['talent_mastery', 0.1, '%', ['箭塔傷害', 'Tower Damage', '矢塔ダメージ']], rubbleN: ['icon_wave_mastery', 1, 'n', ['滾石數量', 'Rolling Rocks', '転がる岩の数']],
  printT: ['talent_head_start', 0.4, 's', ['蹄火時間', 'Hoof Fire Time', '蹄火の時間']], stompR: ['talent_reach', 0.12, '%', ['踐踏範圍', 'Trample Area', '踏みつけ範囲']], ramR: ['talent_reach', 0.1, '%', ['槍陣大小', 'Wedge Size', '槍陣の大きさ']],
  lanceD: ['talent_mastery', 0.1, '%', ['飛槍傷害', 'Flying Lance Damage', '飛槍ダメージ']], spearN: ['icon_wave_mastery', 2, 'n', ['槍雨數量', 'Falling Lances', '槍の雨の数']],
  ridersN: ['icon_wave_mastery', 1, 'n', ['騎兵數量', 'Riders', '騎兵の数']], dragT: ['talent_head_start', 0.15, 's', ['拖行時間', 'Drag Time', '引きずる時間']], floodD: ['talent_mastery', 0.1, '%', ['洪流傷害', 'Stampede Damage', '鉄騎ダメージ']],
});
EVO_COUNT.cavalry = 2;   // 增員：一次多 2 名騎兵
GROW_MOVES.knight = {
  thorns: [
    { skill: 'thornmail', art: 'thornmail', dmg: 20, base: 1.36, step: 0.861, name: ['荊棘甲', 'Thornmail', '茨の鎧'], text: ['碰到你的敵人會被刺傷，生命越多刺得越痛', 'Enemies touching you are pricked; more max HP, more damage', '触れた敵を刺す。最大HPが高いほど痛い'], steps: [
      ['thornM', ['飛刺', 'Thorn Volley', '飛び棘'], ['每 1.6 秒往四面八方射出尖刺', 'Shoots thorns in every direction every 1.6 seconds', '1.6秒ごとに四方へトゲを飛ばす']],
      [17, ['荊棘叢', 'Brambles', '茨の茂み'], ['腳下長出跟著你的荊棘叢，踩到會受傷、變慢', 'A bramble patch follows you, hurting and slowing enemies', '足元の茨がついてきて、敵を傷つけて遅くする']],
      ['spite', ['怒刺', 'Spite', '怒棘'], ['每 4 秒爆開一大圈巨刺，被打會更快爆', 'Huge thorns burst every 4 seconds, sooner when you are hit', '4秒ごとに巨大なトゲが弾ける。攻撃されると早まる']]] },
    { skill: 'spikering', art: 'spikering', dmg: 40, base: 1.63, step: 0.953, name: ['鋼棘陣', 'Steel Spikes', '鋼棘陣'], text: ['腳下刺出一圈鋼棘，把敵人頂開', 'A ring of steel spikes stabs up and shoves enemies away', '足元から鋼のトゲが突き出し、敵を押し返す'], steps: [
      [18, ['雙重棘陣', 'Double Ring', '二重棘陣'], ['外面再刺出更大的一圈', 'A second, larger ring follows', '外側にもう一回り大きく突き出す']],
      [19, ['棘籠', 'Spike Cage', '棘の檻'], ['鋼棘留下 3 秒，外面的敵人進不來', 'The spikes stay 3 seconds and keep enemies out', 'トゲが3秒残り、外の敵を入れない']],
      [20, ['擎天巨棘', 'Great Thorn', '天突く巨棘'], ['每第 2 次，怪堆裡竄出一根巨棘', 'Every 2nd cast, a colossal thorn erupts under a crowd', '2回ごとに群れの中から巨大なトゲが突き出る']]] },
    { skill: 'vinewhip', art: 21, like: 'taunt', cd: 2.8, dmg: 26, base: 2.29, step: 0.84, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['荊棘鞭', 'Thorn Whip', '茨の鞭'], text: ['甩出荊棘長鞭，把敵人勾到身邊', 'Lashes a long vine and drags enemies to you', '茨の長い鞭で敵を引き寄せる'], steps: [
      [22, ['雙鞭', 'Twin Whips', '双鞭'], ['背後也同時甩出一鞭', 'Lashes behind you as well', '背後にも同時に振るう']],
      [23, ['纏繞', 'Entangle', '絡みつき'], ['被打中的敵人被藤蔓綁住，持續受傷', 'Struck enemies are bound by vines and keep taking damage', '当たった敵を蔓で縛り、傷つけ続ける']],
      [24, ['食人花', 'Man-Eater', '人食い花'], ['種下一朵食人花，一直咬附近的敵人', 'Plants a flower that keeps biting nearby enemies', '人食い花を植え、近くの敵を噛み続ける']]] },
  ],
  seism: [
    { skill: 'earthquake', art: 'earthquake', base: 1.64, step: 0.745, name: ['大地震擊', 'Earthquake', '大地震撃'], text: ['重踏地面，震傷四周的敵人', 'Stomps the ground and hurts everyone around', '地面を踏み鳴らし、周りの敵を傷つける'], steps: [
      ['aftershock', ['餘震', 'Aftershock', '余震'], ['過一會再震一次，範圍更大', 'A second, wider quake follows', '少し後に、より広くもう一度揺れる']],
      [25, ['石林', 'Stone Pillars', '石林'], ['外圈竄起 8 根石柱，把敵人撞暈', '8 pillars rise around the edge and stun enemies', '外側に8本の石柱が突き出し、敵を気絶させる']],
      [26, ['落石', 'Rockfall', '落石'], ['震完從天上砸下一堆巨石', 'Boulders rain down after the quake', '揺れた後、空から巨岩が降る']]] },
    { skill: 'skyhammer', art: 'fallhammer', like: 'fallhammer', cd: 4.4, dmg: 54, base: 1.64, step: 0.745, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['天降巨鎚', 'Sky Hammer', '天降る大槌'], text: ['敵人最多的地方，從天上砸下巨鎚', 'A giant hammer drops on the thickest crowd', '敵が一番多い場所に大槌を落とす'], steps: [
      [27, ['連環鎚', 'Hammer Chain', '連続大槌'], ['接著再砸 2 把，各找不同的敵人', '2 more hammers fall on other enemies', '続けて2本、別の敵に落ちる']],
      [28, ['共鳴', 'Resonance', '共鳴'], ['巨鎚插在地上 3 秒，不停震動', 'The hammer stays planted 3 seconds and keeps pulsing', '大槌が3秒間突き立ち、震え続ける']],
      [29, ['泰坦巨鎚', 'Titan Hammer', '巨人の大槌'], ['每第 3 次砸下特大的巨鎚，震暈一大片', 'Every 3rd cast drops a titanic hammer that stuns a huge area', '3回ごとに特大の槌が落ち、広範囲を気絶させる']]] },
    { skill: 'stonewall', free: 0, art: 30, like: 'heavystep', cd: 5.5, dmg: 34, base: 2.38, step: 0.987, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['城牆', 'Castle Wall', '城壁'], text: ['身前升起城牆 3.5 秒，擋住敵人和子彈', 'Raises a wall for 3.5 seconds that blocks enemies and shots', '3.5秒間、敵と弾を防ぐ城壁を立てる'], steps: [
      [31, ['推進', 'Advance', '前進'], ['城牆往前推，把敵人一路推開', 'The wall marches forward, shoving enemies along', '城壁が前へ進み、敵を押していく']],
      [32, ['箭塔', 'Arrow Tower', '矢塔'], ['城牆上的箭塔不停射箭', 'A tower on the wall keeps shooting arrows', '城壁の塔が矢を撃ち続ける']],
      [33, ['崩城', 'Wall Collapse', '崩城'], ['最後城牆崩塌，巨石往前滾', 'It ends by collapsing into rolling boulders', '最後に崩れ、巨石が前へ転がる']]] },
  ],
  lancer: [
    { skill: 'ironhoof', art: 'ironhoof', base: 1.58, step: 0.84, name: ['鐵蹄', 'Iron Hoof', '鉄蹄'], text: ['移動時撞傷並撞開敵人', 'Ram and push enemies while you move', '移動中、敵にぶつかって押しのける'], steps: [
      [34, ['蹄火', 'Hoof Fire', '蹄火'], ['跑過的地方留下藍火蹄印', 'Leaves burning blue hoofprints behind you', '走った跡に青い炎の蹄跡が残る']],
      ['trample', ['踐踏', 'Trample', '踏みつけ'], ['每撞 8 下，就重踏一次地面', 'Every 8 hits, a heavy stomp shakes the ground', '8回ぶつかるごとに地面を強く踏む']],
      [35, ['破陣槍尖', 'Lance Wedge', '破陣の槍先'], ['跑 1.5 秒後身前凝成槍尖，撞飛一切還能擋子彈', 'After 1.5 seconds of running, a wedge rams everything and blocks shots', '1.5秒走ると槍先の光が現れ、すべてをはね飛ばし弾も防ぐ']]] },
    { skill: 'lancethrust', art: 36, like: 'chargeM', cd: 1.8, dmg: 34, base: 1.69, step: 0.84, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['長槍突刺', 'Lance Thrust', '長槍突き'], text: ['往前刺出一條長長的直線', 'Stabs a long straight line ahead', '前方へまっすぐ長く突く'], steps: [
      [37, ['三連刺', 'Triple Thrust', '三段突き'], ['左右再各刺一下', 'Stabs once more to each side', '左右にも一突きずつ']],
      [38, ['飛槍', 'Flying Lance', '飛槍'], ['槍飛出去，貫穿一整排敵人', 'The lance flies out and pierces a whole row', '槍が飛び、一列の敵を貫く']],
      [39, ['槍雨', 'Lance Rain', '槍の雨'], ['每第 3 次，天上落下一陣長槍', 'Every 3rd cast, lances rain from the sky', '3回ごとに空から長槍が降り注ぐ']]] },
    { skill: 'cavalry', free: true, art: 40, like: 'gallop', cd: 6, dmg: 40, base: 0.628, step: 1.15, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['騎兵衝鋒', 'Cavalry Charge', '騎兵突撃'], text: ['召來 3 名幽靈騎兵，橫越戰場衝過去', '3 ghost riders charge across the field', '3騎の幽霊騎兵が戦場を駆け抜ける'], steps: [
      [41, ['夾擊', 'Pincer', '挟み撃ち'], ['另一邊也衝來一隊', 'Another squad charges from the other side', '反対側からも一隊が突撃する']],
      [42, ['拖行', 'Drag', '引きずり'], ['撞到的敵人被一路拖著走', 'Enemies hit are dragged along', 'ぶつかった敵を引きずっていく']],
      [43, ['鐵騎洪流', 'Stampede', '鉄騎の奔流'], ['後面再衝來 2 波騎兵', '2 more waves of riders follow', '続けて2波の騎兵が押し寄せる']]] },
  ],
};

// ---- 荊棘流 ----
// 荊棘甲、鋼棘陣原本看最大生命，照樣吃進化的倍率。
const rawBeforeGrow = knRaw;
knRaw = function (e, v, id, extra) { return rawBeforeGrow(e, G.grow && (id === 'thornmail' || id === 'spikering') ? v * BASE_DMG[id] / GROW_DMG[id] : v, id, extra); };
const hurtBeforeThorn = hurtPlayer;
hurtPlayer = function (a, m) {
  const P = G?.P, was = P && P.hp + P.shield + P.extraShield, r = hurtBeforeThorn(a, m);
  if (G?.grow && knIs() && was > P.hp + P.shield + P.extraShield && grown('thornmail', 3)) { const T = treeState(); T.spiteT = (T.spiteT ?? 4) - 0.6; }
  return r;
};
const bushArea = () => 95 * swArea('thornmail') * (1 + swUp('thorns', 'bushR'));
function tickThornmail(dt) {
  if (!G.skills.thornmail) return;
  const T = treeState(), P = G.P, v = BASE_DMG.thornmail;
  if (grown('thornmail', 1) && nearest(280) && swEvery(T, 'volleyT', 1.6, dt)) { const n = 8 + swUp('thorns', 'volleyN'), a0 = Math.random() * TAU; for (let i = 0; i < n; i++) treeShot('g_thornspike', P.x, P.y, a0 + i / n * TAU, { id: 'thornmail', dmg: v * 0.8, left: 270, speed: 430, w: 24, max: 3, size: 46 }); SFX.play('thorn'); }
  if (grown('thornmail', 2) && swEvery(T, 'bushT', 0.5, dt)) for (const e of foesNear(bushArea())) { growHit(e, v * 0.3, 'thornmail'); knSlow(e, 0.65, 0.7); }
  if (grown('thornmail', 3)) {
    T.spiteT = (T.spiteT ?? 4) - dt;
    if (T.spiteT <= 0 && nearest(220)) { T.spiteT = 4; const R = 170 * swArea('thornmail') * (1 + swUp('thorns', 'spiteR')); swRing(P.x, P.y, R, v * 2.4, 'thornmail'); art('thornburst', P.x, P.y - 4, R * 2, 0.5); SFX.play('thorn'); shake(4); }
  }
}
function spikesAfter(k) {
  const s = G.skills.spikering, v = BASE_DMG.spikering, { x, y, r } = k; if (!s) return;
  art('spikeburst', x, y - 2, r * 2.05, 0.5);
  if (grown('spikering', 1)) later(0.22, () => { swRing(x, y, r * 1.55, v * 0.8, 'spikering'); art('spikeburst', x, y - 2, r * 3, 0.5); SFX.play('spikes'); });
  if (grown('spikering', 2)) growList('cages').push({ x, y, r, t: 0, dur: 3 + swUp('thorns', 'cageT'), tick: 0.3 });
  if (grown('spikering', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) later(0.35, () => {
    const c = thickest(330, 90) || nearest(330); if (!c) return;
    const R = 95 * swArea('spikering') * (1 + swUp('thorns', 'thornR')); swRing(c.x, c.y, R, v * 2.4, 'spikering', e => stunEnemy(e, 0.8)); art('thorntower', c.x, c.y + 20, 240, 0.7, { stand: true }); shake(5); SFX.play('impact');
  });
}
function castWhip() {
  const s = G.skills.vinewhip, P = G.P, len = 235 * swArea('vinewhip'), e = nearest(len), v = BASE_DMG.vinewhip;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x);
  const lash = (ang, main) => {
    const x2 = P.x + Math.cos(ang) * len, y2 = P.y + Math.sin(ang) * len;
    for (const o of [...G.enemies]) if (!o.dead && !o.under && nearLine(o, P.x, P.y, x2, y2) <= 24 * swArea('vinewhip') + o.r) {
      if (main) hitEnemy(o, v, 'vinewhip'); else growHit(o, v * 0.7, 'vinewhip');
      if (o.dead) continue; pullTo(o, P.x + Math.cos(ang) * 34, P.y + Math.sin(ang) * 34, 0.35);
      if (grown('vinewhip', 2)) { const sec = 0.9 + swUp('thorns', 'bindT'); stunEnemy(o, sec); o.knBind = G.t + sec; for (let i = 1; i <= Math.round(sec / 0.3); i++) later(i * 0.3, () => { if (!o.dead) growHit(o, v * 0.16, 'vinewhip'); }); }
    }
    art('vinewhip', P.x + Math.cos(ang) * len * 0.5, P.y - 12 + Math.sin(ang) * len * 0.5, len * 1.1, 0.45, { rot: ang, flipY: Math.cos(ang) < 0 });
  };
  lash(a, true); if (grown('vinewhip', 1)) lash(a + Math.PI, false);
  if (grown('vinewhip', 3)) { const F = growList('flowers'); if (F.length < 2) F.push({ x: P.x + Math.cos(a) * 90, y: P.y + Math.sin(a) * 90, t: 0, dur: 5 + swUp('thorns', 'flowerT'), tick: 0.6 }); }
  SFX.play('gust'); s.cd = cooldown('vinewhip'); faceTo(e);
}
function tickThornThings(dt) {
  const T = treeState();
  if (G.skills.spikering) swLive(T, 'cages', dt, c => {
    const hit = swEvery(c, 'tick', 0.5, dt);
    for (const e of [...G.enemies]) { if (e.dead || e.under) continue; const d = farOf(e, c.x, c.y); if (Math.abs(d - c.r) > 22 + e.r) continue; if (d > c.r - 6 && !e.rank) { const k = 170 * dt / (d || 1); e.x += (e.x - c.x) * k; e.y += (e.y - c.y) * k; } if (hit) growHit(e, BASE_DMG.spikering * 0.3, 'spikering'); }
  });
  if (G.skills.vinewhip) swLive(T, 'flowers', dt, f => {
    if (!swEvery(f, 'tick', 0.7, dt)) return;
    const e = nearestTo(f.x, f.y, 135); if (!e) return;
    f.bite = G.t; f.face = e.x < f.x; swRing(e.x, e.y, 58 * G.st.area, BASE_DMG.vinewhip * 0.6 * (1 + swUp('thorns', 'flowerD')), 'vinewhip'); SFX.play('hit');
  });
}

// ---- 震地流 ----
const quakeBeforeGrow = knQuake;
knQuake = function (x, y, ratio) {
  const hit = quakeBeforeGrow(x, y, ratio); if (!G.grow || ratio !== 1) return hit;
  const r = knQuakeR(), v = BASE_DMG.earthquake;
  if (grown('earthquake', 1)) later(0.7, () => { swRing(x, y, r * 1.2, v * 0.5, 'earthquake'); art('hammerfall', x, y, r * 2, 0.45); SFX.play('quake'); shake(3); });
  if (grown('earthquake', 2)) for (let i = 0; i < 8; i++) later(0.25 + i * 0.03, () => { const a = i / 8 * TAU + 0.2, px = x + Math.cos(a) * r * 0.92, py = y + Math.sin(a) * r * 0.8; swRing(px, py, 46 * G.st.area, v * 0.4, 'earthquake', e => stunEnemy(e, 0.5 + swUp('seism', 'pillarT'))); art('pillar', px, py + 12, 125, 0.65, { stand: true }); });
  if (grown('earthquake', 3)) for (let i = 0, n = 6 + swUp('seism', 'rockN'); i < n; i++) later(0.6 + i * 0.14, () => { const o = shuffled(foesNear(r * 1.5))[0]; if (!o) return; const px = o.x, py = o.y; art('boulderfall', px, py + 14, 150, 0.6, { stand: true }); later(0.25, () => { swRing(px, py, 60 * G.st.area, v * 0.55, 'earthquake'); SFX.play('quake'); }); });
  return hit;
};
function hammerDown(x, y, R, size, run) { art('greathammer', x, y, size, 0.3); later(0.28, () => { run(); art('hammerfall', x, y, R * 2.2, 0.45); SFX.play('impact'); }); }
function castSkyhammer() {
  const s = G.skills.skyhammer, e = thickest(330, 90) || nearest(330), v = BASE_DMG.skyhammer, R = 88 * swArea('skyhammer');
  if (!e) return;
  const drop = (x, y, main) => hammerDown(x, y, R, 150, () => {
    for (const o of [...G.enemies]) if (!o.dead && !o.under && farOf(o, x, y) <= R + o.r) { if (main) hitEnemy(o, v, 'skyhammer'); else growHit(o, v * 0.6, 'skyhammer'); }
    shake(main ? 4 : 2); if (grown('skyhammer', 2)) growList('stakes').push({ x, y, r: R * 1.1, t: 0, dur: 3 + swUp('seism', 'stakeT'), tick: 0.6, k: main ? 1 : 0.5 });
  });
  drop(e.x, e.y, true);
  if (grown('skyhammer', 1)) shuffled(foesNear(330).filter(o => farOf(o, e.x, e.y) > 60)).slice(0, 2 + swUp('seism', 'hammersN')).forEach((o, i) => later(0.22 * (i + 1), () => drop(o.x, o.y, false)));
  if (grown('skyhammer', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.7, () => { const c = thickest(330, 140) || e, x = c.x, y = c.y, B = 170 * swArea('skyhammer') * (1 + swUp('seism', 'colossR')); hammerDown(x, y, B, 270, () => { swRing(x, y, B, v * 2.2, 'skyhammer', o => stunEnemy(o, 1)); shake(8); }); });
  s.cd = cooldown('skyhammer'); faceTo(e);
}
function castWall() {
  const s = G.skills.stonewall, P = G.P, e = nearest(300), v = BASE_DMG.stonewall, half = 96 * swArea('stonewall');
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), w = { x: P.x + Math.cos(a) * 92, y: P.y + Math.sin(a) * 92, ang: a, half, t: 0, dur: 3.5 + swUp('seism', 'wallT'), tick: 0.5, shot: 0.4 };
  growList('walls').push(w);
  const [x1, y1, x2, y2] = wallEnds(w); for (const o of shuffled(G.enemies)) if (!o.dead && !o.under && nearLine(o, x1, y1, x2, y2) <= 46 + o.r) hitEnemy(o, v, 'stonewall');
  SFX.play('quake'); shake(3); s.cd = cooldown('stonewall'); faceTo(e);
}
const wallEnds = w => { const c = Math.cos(w.ang), s = Math.sin(w.ang); return [w.x - s * w.half, w.y + c * w.half, w.x + s * w.half, w.y - c * w.half]; };
function tickSeismThings(dt) {
  const T = treeState();
  if (G.skills.skyhammer) swLive(T, 'stakes', dt, k => { if (swEvery(k, 'tick', 0.75, dt)) { swRing(k.x, k.y, k.r, BASE_DMG.skyhammer * 0.17 * k.k, 'skyhammer'); art('hammerfall', k.x, k.y, k.r * 1.8, 0.35); } });
  if (!G.skills.stonewall) return;
  const v = BASE_DMG.stonewall;
  swLive(T, 'walls', dt, w => {
    const c = Math.cos(w.ang), n = Math.sin(w.ang), go = grown('stonewall', 1) ? 75 * dt : 0; w.x += c * go; w.y += n * go;
    const ends = wallEnds(w), hit = swEvery(w, 'tick', 0.5, dt);
    for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, ...ends) <= 22 + e.r) { if (!e.rank) { const side = (e.x - w.x) * c + (e.y - w.y) * n > -8 ? 1 : -1; e.x += c * side * 190 * dt; e.y += n * side * 190 * dt; } if (hit) growHit(e, v * 0.3, 'stonewall'); }
    for (const b of G.shots) if (b.left > 0 && nearLine(b, ...ends) < 26) { b.left = 0; addParts(b.x, b.y, 5, '#cfc6b4', 160, 0.3, 4); }
    if (grown('stonewall', 2) && swEvery(w, 'shot', 0.35, dt)) { const e = shuffled(G.enemies.filter(o => !o.dead && !o.under && farOf(o, w.x, w.y) < 340))[0]; if (e) treeShot('g_arrow', w.x, w.y - 40, Math.atan2(e.y - w.y + 40, e.x - w.x), { id: 'stonewall', dmg: v * 0.45 * (1 + swUp('seism', 'towerD')), left: 400, speed: 640, w: 22, max: 2, size: 44 }); }
    if (w.t < w.dur || !grown('stonewall', 3)) return;
    for (let i = 0, m = 5 + swUp('seism', 'rubbleN'); i < m; i++) { const o = (i / (m - 1) - 0.5) * 2 * w.half; treeShot('g_boulder', w.x - n * o, w.y + c * o, w.ang + o / w.half * 0.35, { id: 'stonewall', dmg: v * 1.1, left: 380, speed: 330, w: 50, max: 12, size: 62, spin: true }); }
    SFX.play('impact'); shake(4);
  });
}

// ---- 衝鋒流 ----
const hoofBeforeGrow = knHoof;
knHoof = function (o, big) {
  hoofBeforeGrow(o, big); if (!G.grow || !grown('ironhoof', 2)) return;
  const T = treeState(); if ((T.hoofs = (T.hoofs || 0) + 1) % 8) return;
  const P = G.P, R = 115 * swArea('ironhoof') * (1 + swUp('lancer', 'stompR')); swRing(P.x, P.y, R, BASE_DMG.ironhoof * 1.5, 'ironhoof', e => stunEnemy(e, 0.5)); addRing(P.x, P.y, 10, R, 0.35, '#8ab0d8', 8); SFX.play('quake'); shake(3);
};
const wedgeOn = () => G.skills.ironhoof && grown('ironhoof', 3) && G.knMoveT >= 1.5;
function tickHoof(dt) {
  const T = treeState(), P = G.P, v = BASE_DMG.ironhoof;
  if (!G.skills.ironhoof) return;
  if (grown('ironhoof', 1) && P.moving && swEvery(T, 'printT', 0.17, dt)) growList('prints').push({ x: P.x, y: P.y, t: 0, dur: 1.8 + swUp('lancer', 'printT'), tick: 0.1 });
  swLive(T, 'prints', dt, p => { if (swEvery(p, 'tick', 0.5, dt)) swRing(p.x, p.y, 34 * G.st.area, v * 0.22, 'ironhoof'); });
  if (!wedgeOn()) return;
  T.ramA = Math.atan2(G.knVy, G.knVx); const R = 66 * swArea('ironhoof') * (1 + swUp('lancer', 'ramR')), x = P.x + Math.cos(T.ramA) * 44, y = P.y + Math.sin(T.ramA) * 44;
  for (const b of G.shots) if (b.left > 0 && farOf(b, x, y) < R) b.left = 0;
  if (swEvery(T, 'ramT', 0.3, dt)) swRing(x, y, R, v * 1.1, 'ironhoof', e => pushAway(e, P.x, P.y, 70));
}
function castThrust() {
  const s = G.skills.lancethrust, P = G.P, len = 240 * swArea('lancethrust'), e = nearest(len), v = BASE_DMG.lancethrust;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x);
  const stab = (ang, main) => { const x2 = G.P.x + Math.cos(ang) * len, y2 = G.P.y + Math.sin(ang) * len; for (const o of [...G.enemies]) if (!o.dead && !o.under && nearLine(o, G.P.x, G.P.y, x2, y2) <= 20 + o.r) { if (main) hitEnemy(o, v, 'lancethrust'); else growHit(o, v * 0.5, 'lancethrust'); } growList('thrusts').push({ ang, len, t: 0, dur: 0.24 }); SFX.play('lance'); };
  stab(a, true);
  if (grown('lancethrust', 1)) [-0.4, 0.4].forEach((d, i) => later(0.1 + i * 0.1, () => stab(a + d, false)));
  if (grown('lancethrust', 2)) later(0.16, () => treeShot('g_lance', G.P.x, G.P.y, a, { id: 'lancethrust', dmg: v * 0.6 * (1 + swUp('lancer', 'lanceD')), left: 500, speed: 640, w: 42, max: 99, size: 130 }));
  if (grown('lancethrust', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) for (let i = 0, n = 8 + swUp('lancer', 'spearN'); i < n; i++) later(0.3 + i * 0.08, () => { const o = shuffled(foesNear(320))[0]; if (!o) return; const { x, y } = o; art('skylance', x, y, 130, 0.26); later(0.22, () => { swRing(x, y, 54 * G.st.area, v * 0.7, 'lancethrust'); addParts(x, y, 6, '#bfe0ff', 200, 0.3, 4); }); });
  s.cd = cooldown('lancethrust'); faceTo(e);
}
function castCavalry() {
  const s = G.skills.cavalry, P = G.P, e = thickest(330, 110) || nearest(330);
  if (!e) return;
  const dir = e.x < P.x ? -1 : 1, y0 = (e.y + P.y) / 2, n = 3 + (s.b.count || 0) + swUp('lancer', 'ridersN');
  const squad = (d, k) => { for (let i = 0; i < n; i++) growList('riders').push({ x: G.P.x - d * (330 + (i % 2) * 46), y: y0 + (i - (n - 1) / 2) * 58, dir: d, k, t: 0, dur: 1.75, hit: new Set() }); SFX.play('hoof'); shake(2); };
  squad(dir, 1);
  if (grown('cavalry', 1)) later(0.45, () => squad(-dir, 0.6));
  if (grown('cavalry', 3)) for (const t of [0.95, 1.9]) later(t, () => squad(dir, 0.7 * (1 + swUp('lancer', 'floodD'))));
  s.cd = cooldown('cavalry'); faceTo(e);
}
function tickLancerThings(dt) {
  const T = treeState();
  for (const t of T.thrusts || []) t.t += dt; if (T.thrusts) T.thrusts = T.thrusts.filter(t => t.t < t.dur);
  if (G.skills.cavalry) swLive(T, 'riders', dt, r => {
    r.x += r.dir * 430 * dt;
    for (const e of G.enemies) if (!e.dead && !e.under && !r.hit.has(e) && farOf(e, r.x, r.y) <= 34 + e.r) {
      r.hit.add(e); growHit(e, BASE_DMG.cavalry * r.k, 'cavalry'); if (e.dead || e.rank) continue;
      if (grown('cavalry', 2)) { const sec = 0.4 + swUp('lancer', 'dragT'); e.pull = null; e.kb = { vx: r.dir * 330, vy: 0, t: sec }; stunEnemy(e, sec); } else pushAway(e, r.x, r.y, 26);
    }
  });
}

GROW_HOOK.knight = {
  before() {},
  after(dt) {
    const S = G.skills;
    for (const k of G.knspikes.filter(k => !k.seen)) { k.seen = true; spikesAfter(k); }
    if (S.vinewhip?.cd <= 0) castWhip();
    if (S.skyhammer?.cd <= 0) castSkyhammer();
    if (S.stonewall?.cd <= 0) castWall();
    if (S.lancethrust?.cd <= 0) castThrust();
    if (S.cavalry?.cd <= 0) castCavalry();
    tickThornmail(dt); tickThornThings(dt); tickSeismThings(dt); tickHoof(dt); tickLancerThings(dt);
  },
};
GROW_ART.knight = {
  sheet: { thornburst: [0, 0.855, .5], bramble: [1, 0.725, .5], vinewhip: [2, 0.645, .5], flower: [3, 0.912], spikeburst: [4, 0.716, .5], thorntower: [5, 0.885], pillar: [6, 0.887], hammerfall: [7, 0.753, .5], boulderfall: [8, 0.875], wall: [9, 0.848], rider: [10, 0.824, .5], wedge: [11, 0.804, .5] },
  one: { thornspike: [0, 218, 114], lance: [1, 218, 57], arrow: [2, 218, 65], steelspike: [3, 158, 218], boulder: [4, 217, 218], hoofmark: [5, 212, 218], greathammer: [6, 147, 218], vineknot: [7, 218, 209], skylance: [8, 47, 218] },
  max: { thornburst: 330, spikeburst: 330, hammerfall: 330, thorntower: 250, vinewhip: 280, greathammer: 280 },
  upright: ['lance'], hide: ['knspikes'],
  draw(T, P, now) {
    if (G.skills.thornmail && grown('thornmail', 2)) growCell('bramble', Math.floor(now * 6) % 6, P.x, P.y + 4, Math.min(260, bushArea() * 2), { floor: true, alpha: 0.75 });
    for (const p of T.prints || []) growOne('hoofmark', p.x, p.y + 4, 34, { floor: true, alpha: Math.min(1, (p.dur - p.t) * 2) });
    for (const c of T.cages || []) { const a = Math.min(1, c.t * 6, (c.dur - c.t) * 4), n = Math.min(20, Math.round(c.r / 8)); for (let i = 0; i < n; i++) { const b = i / n * TAU; growOne('steelspike', c.x + Math.cos(b) * c.r, c.y + Math.sin(b) * c.r * 0.8 + 10, 58, { stand: true, alpha: a }); } }
    for (const f of T.flowers || []) { const i = f.t < 0.25 ? 0 : f.dur - f.t < 0.3 ? 5 : now - (f.bite ?? -9) < 0.25 ? 3 : Math.floor(now * 3) % 2 ? 2 : 4; growCell('flower', i, f.x, f.y + 12, 130, { stand: true, flip: f.face }); }
    for (const k of T.stakes || []) growOne('greathammer', k.x, k.y + 8, 120, { stand: true, alpha: Math.min(1, (k.dur - k.t) * 4) });
    for (const w of T.walls || []) {
      const c = Math.cos(w.ang), n = Math.sin(w.ang), i = w.t < 0.12 ? 0 : w.t < 0.24 ? 1 : w.dur - w.t < 0.14 ? 5 : w.dur - w.t < 0.4 ? 4 : 2, m = Math.max(3, Math.round(w.half / 30 * (1 + Math.abs(c)))), S = 84;
      const seg = [...Array(m)].map((_, j) => { const o = (j / (m - 1) - 0.5) * 2 * (w.half - 20); return [w.x - n * o, w.y + c * o]; }).sort((a, b) => a[1] - b[1]);
      for (const [x, y] of seg) growCell('wall', i, x, y + 16, S, { stand: true });
    }
    for (const t of T.thrusts || []) { const k = t.t / t.dur, d = t.len * (0.3 + 0.3 * Math.sin(Math.min(1, k * 1.3) * Math.PI * 0.6)); growOne('lance', P.x + Math.cos(t.ang) * d, P.y - 14 + Math.sin(t.ang) * d, Math.min(230, t.len * 0.8), { rot: t.ang, flipY: Math.cos(t.ang) < 0, alpha: Math.min(1, (1 - k) * 4) }); }
    if (wedgeOn()) { const a = T.ramA || 0; growCell('wedge', Math.floor(now * 14) % 6, P.x + Math.cos(a) * 46, P.y - 12 + Math.sin(a) * 46, 150, { rot: a, flipY: Math.cos(a) < 0, alpha: 0.9 }); }
    for (const r of [...(T.riders || [])].sort((a, b) => a.y - b.y)) growCell('rider', Math.floor((now + r.y) * 12) % 6, r.x, r.y - 26, 132, { flip: r.dir < 0, alpha: Math.min(0.92, r.t * 5, (r.dur - r.t) * 4) });
    let binds = 0; for (const e of G.enemies) if (!e.dead && e.knBind > now && binds++ < 12) growOne('vineknot', e.x, e.y - e.r * 0.5, clamp(e.r * 2.4, 40, 96));
  },
};
