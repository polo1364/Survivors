// 遊俠的進化天賦：連射流（裂羽與風行）、狙擊流（獵鷹與爆破箭）、箭雨流（種子箭與圍獵陣）。
// 共用零件（swRing、swLive、swEvery、thickest、nearLine…）在 growth_swordsman.js；飛出去再回來的 flyBack 在 growth_berserker.js。
addGrowTrees('ranger', [{
  volley: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 2 cdr:1 3 02|1 3 s3 1 03|2 0 cdr:0 3 10|2 1 crit 5 20|2 2 s2 1 12|3 1 critd 5 21|3 2 count:1 2 22|3 3 cdr:2 3 13|4 0 count:0 2 20|4 2 haste 3 32|4 3 count:2 2 33',
  snipe: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 2 s2 1 02|1 3 cdr:2 3 03|2 0 s1 1 10|2 2 cdr:1 3 12|2 3 s3 1 13|3 0 critd 5 20|3 1 crit 5 32|3 2 area:1 3 22|3 3 area:2 3 23|4 0 def 3 30|4 1 hp 3 31|4 2 haste 3 32',
  rain: '1 2 3|0 1 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 1 s1 1 01|1 2 s2 1 02|1 3 cdr:2 3 03|2 0 crit 5 21|2 1 cdr:0 3 11|2 2 cdr:1 3 12|2 3 s3 1 13|3 0 critd 5 20|3 2 dur:1 3 22|3 3 area:2 3 23|4 0 haste 3 30|4 2 hp 3 32',
}, {
  volley: '0 2 3|0 0 rSide 5 P|0 2 rSplit 2 P|0 3 rHaste 3 P|1 0 dmg:0 5 00|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 s1 1 10|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 rWind 2 20|3 1 critd 5 32|3 2 rBack 5 22|3 3 rBlade 5 23|4 0 cdr:0 3 30|4 1 boss 3 31|4 2 cdr:1 3 32',
  snipe: '1 2 3|0 1 rTurn 5 P|0 2 rCut 3 P|0 3 rBomb 2 P|1 1 s1 1 01|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 critd 5 21|2 1 dmg:0 5 11|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 boss 3 20|3 2 rEye 3 22|3 3 rDraw 3 23|4 0 crit 5 30|4 2 cdr:1 3 32',
  rain: '0 1 3|0 0 rFire 3 P|0 1 rPlant 2 P|0 3 rShrink 5 P|1 0 s1 1 00|1 1 dmg:1 5 01|1 3 s3 1 03|2 1 s2 1 11|2 2 critd 5 23|2 3 dmg:2 5 13|3 0 dmg:0 5 10|3 1 rSpore 3 21|3 2 boss 3 22|4 0 rStorm 2 30|4 1 cdr:1 3 31|4 3 rNet 3 23',
}, {
  volley: '1 2 3|0 1 rWind 2 P|0 2 rBack 5 P|0 3 rBlade 5 P|1 1 s1 1 01|1 2 s2 1 02|1 3 rStag 5 03|2 0 boss 3 21|2 1 rRing 2 11|2 2 rBurst 3 12|2 3 s3 1 13|3 0 crit 5 20|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 critd 5 30|4 2 cdr:1 3 32',
  snipe: '0 1 3|0 0 rHeart 3 P|0 1 rEye 3 P|0 3 rDraw 3 P|1 0 s1 1 00|1 1 rKing 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 boss 3 23|2 3 rPhoe 5 13|3 0 rSky 5 10|3 1 dmg:1 5 21|3 2 crit 5 22|4 0 dmg:0 5 30|4 1 cdr:1 3 31|4 3 dmg:2 5 23',
  rain: '0 1 3|0 0 rStorm 2 P|0 1 rSpore 3 P|0 3 rNet 3 P|1 0 rStar 2 00|1 1 s2 1 01|1 3 rCore 3 03|2 0 s1 1 10|2 1 rTree 3 11|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 2 boss 3 31|3 3 dmg:2 5 23|4 1 cdr:1 3 31|4 2 crit 5 32|4 3 cdr:2 3 33',
}]);
Object.assign(GROW_STATS, {
  rSide: ['talent_mastery', 0.1, '%', ['散射傷害', 'Spread Damage', '散射ダメージ']], rWind: ['icon_wave_mastery', 1, 'n', ['追風箭數量', 'Wind Arrows', '追風矢の数']], rRing: ['icon_wave_mastery', 4, 'n', ['箭幕數量', 'Barrage Arrows', '矢幕の数']],
  rSplit: ['icon_wave_mastery', 1, 'n', ['分裂數量', 'Split Feathers', '分裂の数']], rBack: ['talent_mastery', 0.1, '%', ['回羽傷害', 'Return Damage', '戻り羽ダメージ']], rBurst: ['talent_reach', 0.12, '%', ['千羽範圍', 'Storm Area', '千羽の範囲']],
  rHaste: ['talent_affinity', 0.04, '%', ['疾風攻速', 'Gale Attack Speed', '疾風の攻撃速度']], rBlade: ['talent_mastery', 0.1, '%', ['風刃傷害', 'Blade Damage', '風刃ダメージ']], rStag: ['talent_mastery', 0.1, '%', ['風鹿傷害', 'Stag Damage', '風鹿ダメージ']],
  rTurn: ['talent_mastery', 0.1, '%', ['回馬箭傷害', 'Turnback Damage', '返し矢ダメージ']], rHeart: ['talent_reach', 0.12, '%', ['穿心範圍', 'Heartshot Area', '穿心の範囲']], rSky: ['talent_mastery', 0.1, '%', ['穹光傷害', 'Beam Damage', '穹光ダメージ']],
  rCut: ['talent_reach', 0.12, '%', ['風切範圍', 'Wing Slash Area', '風切りの範囲']], rEye: ['talent_affinity', 0.03, '%', ['獵標加深', 'Prey Mark Power', '獲物の印の強化']], rKing: ['talent_reach', 0.12, '%', ['鷹王範圍', 'Eagle King Area', '鷹王の範囲']],
  rBomb: ['icon_wave_mastery', 1, 'n', ['小炸彈數量', 'Small Bombs', '小型爆弾の数']], rDraw: ['talent_reach', 0.12, '%', ['吸引範圍', 'Pull Area', '引き寄せ範囲']], rPhoe: ['talent_mastery', 0.1, '%', ['鳳凰傷害', 'Phoenix Damage', '鳳凰ダメージ']],
  rFire: ['talent_head_start', 0.5, 's', ['火焰時間', 'Flame Time', '炎の時間']], rStorm: ['icon_wave_mastery', 1, 'n', ['箭雨波數', 'Extra Waves', '矢の雨の波数']], rStar: ['icon_wave_mastery', 2, 'n', ['星隕數量', 'Extra Stars', '星の数']],
  rPlant: ['icon_wave_mastery', 1, 'n', ['花的數量', 'Flowers', '花の数']], rSpore: ['talent_reach', 0.12, '%', ['孢子範圍', 'Spore Area', '胞子の範囲']], rTree: ['talent_reach', 0.12, '%', ['巨木範圍', 'Tree Area', '巨木の範囲']],
  rShrink: ['talent_mastery', 0.1, '%', ['收攏傷害', 'Closing Damage', '包囲ダメージ']], rNet: ['icon_shield_bash', 0.2, 's', ['獵網定身', 'Net Hold', '網の拘束時間']], rCore: ['talent_reach', 0.12, '%', ['歸心範圍', 'Final Area', '帰心の範囲']],
});
GROW_MOVES.ranger = {
  volley: [
    { skill: 'volley', art: 'volley', base: 0.859, step: 1.1, name: ['連射', 'Rapid Shot', '連射'], text: ['朝最近的敵人快速射箭，可穿透', 'Quickly fires piercing arrows at the nearest enemy', '一番近い敵へ貫通する矢を素早く放つ'], steps: [
      ['multi', ['散射', 'Spread Shot', '散射'], ['每第 2 次，往兩側再多射 4 箭', 'Every 2nd shot fires 4 more arrows to the sides', '2回ごとに左右へさらに4本放つ']],
      ['windarrow', ['追風箭', 'Wind Arrow', '追風矢'], ['每次連射再放 1 支會自己追敵人的風箭', 'Each shot also releases an arrow that hunts enemies', '毎回、敵を追う風の矢も1本放つ']],
      ['barrage', ['箭幕', 'Barrage', '矢幕'], ['每第 5 次，向四周射出一整圈箭', 'Every 5th shot fires a full ring of arrows', '5回ごとに全方向へ矢を放つ']]] },
    { skill: 'splitarrow', free: true, art: 17, like: 'multi', cd: 1.7, dmg: 18, base: 1.29, step: 1.05, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['裂羽箭', 'Splinter Arrow', '裂羽の矢'], text: ['射中敵人後，箭會裂成 3 片羽刃飛散', 'On hit the arrow splits into 3 feather blades', '当たると矢が3枚の羽の刃に裂ける'], steps: [
      [18, ['再分裂', 'Double Split', '再分裂'], ['羽刃打中敵人時會再裂一次', 'Feather blades split once more on hit', '羽の刃が当たると、もう一度裂ける']],
      [19, ['回羽', 'Feather Return', '戻り羽'], ['羽刃飛完會收回手上，沿路再割一次', 'Feathers fly back to you, cutting again', '羽の刃が手元へ戻り、途中の敵をまた斬る']],
      [20, ['千羽', 'Feather Storm', '千羽'], ['每第 3 次，身邊炸開一大圈羽毛', 'Every 3rd cast bursts a storm of feathers around you', '3回ごとに周囲へ無数の羽が弾ける']]] },
    { skill: 'windstep', free: true, art: 21, like: 'volleyM', cd: 1.6, dmg: 15, base: 0.578, step: 0.999, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['風行箭', 'Windstep Shot', '風歩の矢'], text: ['自動射 2 個敵人；移動時射得更快', 'Shoots 2 enemies; fires much faster while moving', '2体を自動で射る。移動中は連射が速くなる'], steps: [
      [22, ['疾風', 'Gale', '疾風'], ['射完 2 秒內，攻擊速度提高 15%', 'Attack speed +15% for 2 seconds after firing', '射った後2秒間、攻撃速度 +15%']],
      [23, ['風刃', 'Wind Blades', '風刃'], ['同時往左右斬出兩道風刃', 'Also cuts a wind blade to each side', '同時に左右へ風の刃を放つ']],
      [24, ['風鹿', 'Wind Stag', '風鹿'], ['每第 4 次，召喚風鹿往前衝撞', 'Every 4th cast a wind stag charges ahead', '4回ごとに風の鹿が前へ突進する']]] },
  ],
  snipe: [
    { skill: 'snipe', art: 'snipe', base: 1.42, step: 1.01, name: ['貫穿箭', 'Piercing Arrow', '貫通の矢'], text: ['射出一支貫穿整條線的重箭', 'A heavy arrow that pierces everything in line', '一直線上の敵をすべて貫く重い矢'], steps: [
      [40, ['回馬箭', 'Turnback Arrow', '返し矢'], ['箭飛到底會折回來，再貫穿一次', 'The arrow turns back and pierces again', '矢が折り返し、もう一度貫く']],
      ['heartshot', ['穿心', 'Heartshot', '穿心'], ['每射穿一個敵人就炸開，越後面越痛', 'Bursts on each enemy pierced, growing stronger each time', '貫くたびに弾け、後の敵ほど大ダメージ']],
      ['skyshot', ['穹光矢', 'Sky Arrow', '穹光の矢'], ['每第 3 次，射出貫穿全場的光束', 'Every 3rd cast fires a beam across the field', '3回ごとに戦場を貫く光を放つ']]] },
    { skill: 'falconhunt', art: 25, like: 'eagle', cd: 3.8, dmg: 34, base: 0.473, step: 0.961, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['獵鷹', 'Hunting Hawk', '鷹狩り'], text: ['獵鷹先撲最強的敵人，連續俯衝 3 個', 'A hawk dives on 3 enemies, strongest first', '鷹が強い敵から順に3体へ急降下する'], steps: [
      [26, ['風切', 'Wing Slash', '風切り'], ['每次俯衝都捲起風刃，連旁邊一起割', 'Each dive whips up blades that cut everyone nearby', '急降下のたびに風が巻き起こり、周りも斬る']],
      ['eagle', ['獵標', 'Prey Mark', '獲物の印'], ['被抓過的敵人 4 秒內多受 15% 傷害', 'Clawed enemies take 15% more damage for 4 seconds', '爪を受けた敵は4秒間、受けるダメージ +15%']],
      [27, ['鷹王', 'Eagle King', '鷹王'], ['每第 2 次，巨鷹降臨，拍翅震暈一大片', 'Every 2nd cast a giant eagle lands and stuns a wide area', '2回ごとに巨大な鷹が舞い降り、広範囲を気絶させる']]] },
    { skill: 'bombarrow', free: true, art: 28, like: 'snipeM', cd: 3.2, dmg: 28, base: 0.434, step: 1.1, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['爆破箭', 'Bomb Arrow', '爆破の矢'], text: ['箭插在敵人身上，稍後炸傷一片', 'Sticks to an enemy, then blows up everyone around', '敵に刺さり、少し後に周りごと爆発する'], steps: [
      [29, ['連爆', 'Cluster Bombs', '連爆'], ['爆炸時再噴出 4 顆小炸彈', 'The blast throws out 4 small bombs', '爆発で小さな爆弾を4つばらまく']],
      [30, ['引力', 'Gravity Fuse', '引力'], ['爆炸前先把周圍的敵人吸過來', 'Drags enemies in before it explodes', '爆発の前に周りの敵を引き寄せる']],
      [31, ['鳳凰', 'Phoenix', '鳳凰'], ['每第 3 次，放出鳳凰一路燒過去', 'Every 3rd cast a phoenix flies ahead, burning its path', '3回ごとに鳳凰が飛び、通り道を燃やす']]] },
  ],
  rain: [
    { skill: 'rain', art: 'rain', base: 2.27, step: 0.848, name: ['箭雨', 'Arrow Rain', '矢の雨'], text: ['往怪最多的地方射下一陣箭雨', 'Rains arrows on the thickest crowd', '敵が一番多い所に矢の雨を降らせる'], steps: [
      ['ember', ['火箭', 'Fire Arrows', '火矢'], ['箭雨落地後，地面燃燒 3 秒', 'The ground burns for 3 seconds', '落ちた場所が3秒間燃える']],
      ['storm', ['暴風箭雨', 'Arrow Storm', '嵐の矢'], ['再連下 3 波，每波追著怪堆落下', '3 more waves follow the crowd', 'さらに3波、敵の群れを追って降る']],
      ['starfield', ['星隕', 'Falling Stars', '星隕'], ['每第 3 次，天上砸下 6 顆流星', 'Every 3rd cast calls down 6 falling stars', '3回ごとに6つの流星が落ちる']]] },
    { skill: 'seedarrow', free: true, art: 32, like: 'ember', cd: 4.6, dmg: 13, base: 0.905, step: 0.948, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['種子箭', 'Seed Arrow', '種の矢'], text: ['在怪堆種出荊花，射刺 5 秒', 'Plants a thorn flower that shoots for 5 seconds', '敵の群れに茨の花を植え、5秒間トゲを放つ'], steps: [
      [33, ['花叢', 'Flower Patch', '花畑'], ['一次種下 3 朵', 'Plants 3 flowers at once', '一度に3輪植える']],
      [34, ['孢子', 'Spores', '胞子'], ['花會噴出孢子，傷害並拖慢旁邊的敵人', 'Flowers puff spores that hurt and slow enemies', '花が胞子を出し、周りの敵を傷つけて遅くする']],
      [35, ['巨木', 'Great Tree', '巨木'], ['花謝時長成巨木，撞開一大片敵人', 'Flowers end by bursting into a great tree', '花が枯れると巨木になり、周りの敵を吹き飛ばす']]] },
    { skill: 'huntring', art: 36, like: 'rainM', cd: 5.2, dmg: 18, base: 0.498, step: 1.2, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['圍獵陣', 'Hunting Ring', '囲い狩り'], text: ['用箭圍住怪堆 3 秒，裡面的敵人持續受傷', 'Rings a crowd with arrows for 3 seconds, hurting all inside', '敵の群れを3秒間矢で囲み、中の敵を傷つけ続ける'], steps: [
      [37, ['收攏', 'Closing In', '包囲'], ['圈子越縮越小，把敵人趕到中間', 'The ring shrinks and herds enemies to the middle', '輪が縮み、敵を真ん中へ追い込む']],
      [38, ['獵網', 'Hunting Net', '狩りの網'], ['開場先撒網，定住敵人 0.8 秒', 'Opens with a net that holds enemies for 0.8 seconds', '最初に網を投げ、敵を0.8秒止める']],
      [39, ['萬箭歸心', 'Convergence', '万矢帰心'], ['結束時所有的箭一起射向中心', 'All arrows shoot to the centre at the end', '最後にすべての矢が中心へ飛ぶ']]] },
  ],
};

// ---- 共用：丟出去、落地才炸的東西（盜賊也用） ----
function growToss(img, x0, y0, x, y, dur, o) { const L = growList('tossed'); if (L.length < 40) L.push({ img, x0, y0, x, y, t: 0, dur, size: 40, high: 60, ...o }); }
const tickToss = dt => { for (const b of [...growList('tossed')]) { b.t += dt; if (b.t >= b.dur) { b.gone = true; if (G.skills[b.id]) b.land(b.x, b.y); } } treeState().tossed = treeState().tossed.filter(b => !b.gone); };
const drawToss = T => { for (const b of T.tossed || []) { const k = clamp(b.t / b.dur, 0, 1); if (b.t >= 0) growOne(b.img, b.x0 + (b.x - b.x0) * k, b.y0 + (b.y - b.y0) * k - Math.sin(k * Math.PI) * b.high, b.size, { rot: b.still ? 0 : k * 9 }); } };
// 地上的火：每 0.5 秒燒一次。
const addFire = (id, x, y, r, v, dur) => { const L = growList('groundfires'); if (L.length < 30) L.push({ id, x, y, r, v, t: 0, dur, tick: 0.25 }); };
const tickBurns = dt => swLive(treeState(), 'groundfires', dt, f => { if (G.skills[f.id] && swEvery(f, 'tick', 0.5, dt)) swRing(f.x, f.y, f.r, f.v, f.id); });
// 一路衝過去的靈獸，碰到的敵人各傷一次。
const addRunner = (key, id, x, y, ang, o) => growList('runners').push({ key, id, x, y, ang, t: 0, dur: 0.95, sp: 460, r: 54, push: 40, hit: new Set(), ...o });
const tickRunners = dt => swLive(treeState(), 'runners', dt, k => {
  k.x += Math.cos(k.ang) * k.sp * dt; k.y += Math.sin(k.ang) * k.sp * dt; if (k.trail) k.trail(k, dt);
  for (const e of G.enemies) if (!e.dead && !e.under && !k.hit.has(e) && farOf(e, k.x, k.y) <= k.r + e.r) { k.hit.add(e); growHit(e, k.v, k.id); if (!e.dead && k.push) pushAway(e, k.x, k.y, k.push); }
});

// ---- 連射流、貫穿箭 ----
const arrowBeforeGrow = rgShoot;
rgShoot = function (ang, o) {
  arrowBeforeGrow(ang, o); if (!G.grow || o.id !== 'volley' && o.id !== 'snipe') return;
  const T = treeState(), s = G.skills[o.id], P = G.P, v = BASE_DMG[o.id], at = o.id + 'At';
  if (o.id === 'snipe') { const L = o.range, { x, y } = P; if (grown('snipe', 1)) later(L / 980 + 0.05, () => treeShot('g_arrow', x + Math.cos(ang) * L, y + Math.sin(ang) * L, ang + Math.PI, { id: 'snipe', dmg: v * 0.6 * (1 + swUp('snipe', 'rTurn')), left: L, speed: 900, w: 30, max: 14, size: 92 })); }
  if (T[at] === G.t) return; T[at] = G.t; const k = s.k = (s.k || 0) + 1;
  if (o.id === 'snipe') {
    if (grown('snipe', 3) && k % 3 === 0) later(0.2, () => { const x = G.P.x, y = G.P.y, L = 900, w = 80 * swArea('snipe'); for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, x, y, x + Math.cos(ang) * L, y + Math.sin(ang) * L) <= w / 2 + e.r) growHit(e, v * 1.9 * (1 + swUp('snipe', 'rSky')), 'snipe'); G.rbeams.push({ x, y: y - 18, ang, w, len: L, t: 0 }); SFX.play('skyshot'); shake(5); });
    return;
  }
  const shot = (a, dmg, more) => treeShot('g_arrow', P.x, P.y, a, { id: 'volley', dmg: v * dmg, left: 360, speed: 700, w: 22, max: 3, size: 58, ...more });
  if (grown('volley', 1) && k % 2 === 0) for (const d of [-0.5, -0.26, 0.26, 0.5]) shot(ang + d, 0.75 * (1 + swUp('volley', 'rSide')));
  if (grown('volley', 2)) for (let i = 0, n = 1 + swUp('volley', 'rWind'); i < n; i++) treeShot('g_windcut', P.x, P.y, ang + (i % 2 ? 1.3 : -1.3), { id: 'volley', dmg: v * 0.9, left: 640, speed: 430, w: 26, max: 4, size: 54, homing: true });
  if (grown('volley', 3) && k % 5 === 0) { const n = 16 + swUp('volley', 'rRing'); for (let i = 0; i < n; i++) shot(ang + i / n * TAU, 1, { max: 4 }); SFX.play('bowheavy'); }
};
function tickHeart() {
  const T = treeState(); if (!G.skills.snipe || !grown('snipe', 2)) return;
  for (const a of new Set([...G.arrows.filter(a => a.id === 'snipe'), ...(T.heartWas || [])])) { let i = a.heart || 0; for (const e of [...a.hit].slice(i)) { const R = 48 * swArea('snipe') * (1 + swUp('snipe', 'rHeart')); swRing(e.x, e.y, R, BASE_DMG.snipe * Math.min(0.9, 0.25 + 0.1 * i++), 'snipe'); art('windburst', e.x, e.y - 12, R * 2.1, 0.3, { gap: 0.04 }); } a.heart = a.hit.size; }
  T.heartWas = G.arrows.filter(a => a.id === 'snipe');
}
function castSplit() {
  const s = G.skills.splitarrow, P = G.P, e = nearest(360), v = BASE_DMG.splitarrow;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), n = 1 + (s.b.count || 0);
  for (let i = 0; i < n; i++) growList('quills').push({ x: P.x, y: P.y, ang: a + (i - (n - 1) / 2) * 0.24, gen: 0, v, left: 380, t: 0, dur: 3, hit: new Set() });
  if (grown('splitarrow', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.25, () => { const { x, y } = G.P, R = 135 * G.st.area * (1 + swUp('volley', 'rBurst')); swRing(x, y, R, v * 1.6, 'splitarrow'); art('featherburst', x, y - 4, R * 2.1, 0.5); for (let i = 0; i < 12; i++) treeShot('g_feather', x, y, i / 12 * TAU, { id: 'splitarrow', dmg: v * 0.4, left: 300, speed: 520, w: 24, max: 3, size: 44 }); SFX.play('gust'); shake(3); });
  SFX.play('bow'); s.cd = cooldown('splitarrow'); faceTo(e);
}
function tickSplit(dt) {
  const T = treeState(); if (!G.skills.splitarrow) return; const last = grown('splitarrow', 1) ? 2 : 1, born = [];
  swLive(T, 'quills', dt, q => {
    const go = (q.gen ? 480 : 640) * dt; q.x += Math.cos(q.ang) * go; q.y += Math.sin(q.ang) * go; q.left -= go; let e = null;
    for (const o of G.enemies) if (!o.dead && !o.under && !q.hit.has(o) && farOf(o, q.x, q.y) <= 15 + o.r) { e = o; break; }
    if (e) { growHit(e, q.v, 'splitarrow'); if (q.gen < last) { const n = 3 + swUp('volley', 'rSplit'); for (let i = 0; i < n; i++) born.push({ x: q.x, y: q.y, ang: q.ang + (i - (n - 1) / 2) * (q.gen ? 0.9 : 0.55), gen: q.gen + 1, v: q.v * 0.55, left: 190, t: 0, dur: 2, hit: new Set([e]) }); } }
    if (!e && q.left > 0) return;
    q.gone = true; if (q.gen && grown('splitarrow', 2) && growList('backs').length < 26) growList('backs').push({ x: q.x, y: q.y, ang: q.ang, back: true, out: 0, v: q.v, t: 0, dur: 3, hit: new Map() });
  });
  if (born.length) T.quills.push(...born.slice(0, Math.max(0, 70 - T.quills.length)));
  swLive(T, 'backs', dt, b => flyBack(b, dt, 520, 16, 9, e => growHit(e, b.v * 0.6 * (1 + swUp('volley', 'rBack')), 'splitarrow')));
}
function castWindstep() {
  const s = G.skills.windstep, P = G.P, v = BASE_DMG.windstep, foes = foesNear(360).sort((a, b) => farOf(a, P.x, P.y) - farOf(b, P.x, P.y));
  if (!foes.length) return;
  const n = 2 + (s.b.count || 0), a0 = Math.atan2(foes[0].y - P.y, foes[0].x - P.x);
  for (let i = 0; i < n; i++) { const e = foes[i % foes.length]; treeShot('g_arrow', P.x, P.y, Math.atan2(e.y - P.y, e.x - P.x) + (i >= foes.length ? 0.15 * i : 0), { id: 'windstep', dmg: v, left: 400, speed: 720, w: 22, max: 2, size: 62 }); }
  if (grown('windstep', 1)) treeState().gustT = 2;
  if (grown('windstep', 2)) for (const d of [-Math.PI / 2, Math.PI / 2]) treeShot('g_windcut', P.x, P.y, a0 + d, { id: 'windstep', dmg: v * 0.9 * (1 + swUp('volley', 'rBlade')), left: 260, speed: 420, w: 40, max: 8, size: 92 });
  if (grown('windstep', 3) && (s.k = (s.k || 0) + 1) % 4 === 0) { addRunner('stag', 'windstep', P.x, P.y, a0, { v: v * 4.2 * (1 + swUp('volley', 'rStag')) }); SFX.play('gust'); shake(3); }
  SFX.play('bow'); s.cd = cooldown('windstep'); faceTo(foes[0]);
}

// ---- 狙擊流 ----
function castFalcon() {
  const s = G.skills.falconhunt, P = G.P, foes = foesNear(340).sort((a, b) => !!b.rank - !!a.rank || b.hp - a.hp);
  if (!foes.length) return;
  growList('hawks').push({ x: P.x - 40, y: P.y - 90, ang: 0, left: hitShown('falconhunt'), to: foes[0], seen: new Set(), t: 0, dur: 4 });
  if (grown('falconhunt', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) later(0.5, () => { const c = thickest(330, 140) || nearest(330); if (!c) return; const { x, y } = c, R = 150 * swArea('falconhunt') * (1 + swUp('snipe', 'rKing')); growList('kinghawk').push({ x, y, t: 0, dur: 1.1 }); for (const t of [0.35, 0.75]) later(t, () => { swRing(x, y, R, BASE_DMG.falconhunt * 1.3, 'falconhunt', e => { stunEnemy(e, 0.6); pushAway(e, x, y, 30); }); art('windburst', x, y, R * 2.1, 0.45); SFX.play('gust'); shake(5); }); });
  SFX.play('gust'); s.cd = cooldown('falconhunt'); faceTo(foes[0]);
}
function tickFalcon(dt) {
  const T = treeState(), v = BASE_DMG.falconhunt; for (const k of T.kinghawk || []) k.t += dt; if (T.kinghawk) T.kinghawk = T.kinghawk.filter(k => k.t < k.dur);
  if (!G.skills.falconhunt) return;
  swLive(T, 'hawks', dt, h => {
    if (h.to?.dead) h.to = nearestTo(h.x, h.y, 360, h.seen); if (!h.to || h.left <= 0) { h.x += 420 * dt * Math.cos(h.ang); h.y -= 300 * dt; h.dur = Math.min(h.dur, h.t + 0.35); if (h.left > 0) h.left = 0; return; }
    const e = h.to, d = farOf(e, h.x, h.y), go = 620 * dt; h.ang = Math.atan2(e.y - h.y, e.x - h.x);
    if (d > go + 6) { h.x += Math.cos(h.ang) * go; h.y += Math.sin(h.ang) * go; return; }
    h.x = e.x; h.y = e.y; const { x, y } = e, R = 46 * swArea('falconhunt'); hitFresh('falconhunt'); hitEnemy(e, v, 'falconhunt');
    if (!e.dead && grown('falconhunt', 2)) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, 0.15 + swUp('snipe', 'rEye')); e.vulnT = Math.max(e.vulnT || 0, 4); e.rgPrey = G.t + 4; }
    if (grown('falconhunt', 1)) { const B = 74 * swArea('falconhunt') * (1 + swUp('snipe', 'rCut')); swRing(x, y, B, v * 0.6, 'falconhunt', o => o !== e && grown('falconhunt', 2) && (o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, 0.15 + swUp('snipe', 'rEye')), o.vulnT = Math.max(o.vulnT || 0, 4))); art('windburst', x, y - 8, B * 2.1, 0.35); } else swRing(x, y, R, v * 0.25, 'falconhunt');
    SFX.play('stab'); h.seen.add(e); h.left--; h.to = nearestTo(x, y, 300, h.seen);
  });
}
function castBombArrow() {
  const s = G.skills.bombarrow, P = G.P, e = thickest(360, 85) || nearest(360);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x); growList('sticks').push({ e, x0: P.x, y0: P.y - 14, x: e.x, y: e.y, ang: a, t: 0, dur: 1.05, tick: 0.3 });
  if (grown('bombarrow', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.4, () => { const v = BASE_DMG.bombarrow * (1 + swUp('snipe', 'rPhoe')); addRunner('phoenix', 'bombarrow', G.P.x - Math.cos(a) * 80, G.P.y - Math.sin(a) * 80, a, { v: v * 2.4, dur: 1.1, sp: 440, r: 64, push: 0, trail: (k, dt) => swEvery(k, 'fire', 0.14, dt) && addFire('bombarrow', k.x, k.y, 44 * G.st.area, v * 0.22, 1.8) }); SFX.play('fire'); shake(4); });
  SFX.play('bowheavy'); s.cd = cooldown('bombarrow'); faceTo(e);
}
function tickBombArrow(dt) {
  const v = BASE_DMG.bombarrow; if (!G.skills.bombarrow) return;
  swLive(treeState(), 'sticks', dt, b => {
    if (!b.e.dead) { b.x = b.e.x; b.y = b.e.y; }
    if (b.t > 0.25 && grown('bombarrow', 2) && swEvery(b, 'tick', 0.25, dt)) { const R = 135 * swArea('bombarrow') * (1 + swUp('snipe', 'rDraw')); for (const o of G.enemies) if (!o.dead && !o.under && o !== b.e && farOf(o, b.x, b.y) < R) pullTo(o, b.x, b.y, 0.3); }
    if (b.t < b.dur) return;
    const { x, y } = b, R = 82 * swArea('bombarrow'); let first = true;
    for (const o of G.enemies) if (!o.dead && !o.under && farOf(o, x, y) <= R + o.r) { if (first) { hitFresh('bombarrow'); first = false; } growHit(o, v * (grown('bombarrow', 2) ? 1.15 : 1), 'bombarrow'); }
    art('fireburst', x, y - 10, R * 2.2, 0.45); SFX.play('blast'); shake(3);
    if (grown('bombarrow', 1)) for (let i = 0, n = 4 + swUp('snipe', 'rBomb'); i < n; i++) { const q = i / n * TAU + 0.5, d = 85; growToss('bombtip', x, y, x + Math.cos(q) * d, y + Math.sin(q) * d * 0.85, 0.4 + i * 0.05, { id: 'bombarrow', size: 38, land: (x, y) => { const B = 52 * swArea('bombarrow'); swRing(x, y, B, v * 0.5, 'bombarrow'); art('fireburst', x, y - 8, B * 2.1, 0.35); SFX.play('blast'); } }); }
  });
}

// ---- 箭雨流 ----
const rainBeforeGrow = rgRain;
rgRain = function (x, y, r, echo) {
  rainBeforeGrow(x, y, r, echo); if (!G.grow || echo) return;
  const s = G.skills.rain, v = BASE_DMG.rain, k = s.k = (s.k || 0) + 1, fire = (x, y, k) => { if (grown('rain', 1)) addFire('rain', x, y, r * 0.9, v * 0.3 * k, 3 + swUp('rain', 'rFire')); };
  art('arrowhail', x, y + 10, r * 1.9, 0.75, { stand: true }); later(RG_RAIN_DELAY, () => fire(x, y, 1));
  if (grown('rain', 2)) for (let i = 0, n = 3 + swUp('rain', 'rStorm'); i < n; i++) later(0.75 + i * 0.4, () => { const c = thickest(RG_RAIN_AIM, r); if (!c) return; const { x, y } = c; art('arrowhail', x, y + 10, r * 1.9, 0.6, { stand: true }); later(0.2, () => { swRing(x, y, r, v * 0.55, 'rain'); fire(x, y, 0.5); SFX.play('arrowrain'); }); });
  if (grown('rain', 3) && k % 3 === 0) for (let i = 0, n = 6 + swUp('rain', 'rStar'); i < n; i++) later(0.7 + i * 0.12, () => { const e = shuffled(foesNear(380))[0], q = Math.random() * TAU, X = e ? e.x : x + Math.cos(q) * r, Y = e ? e.y : y + Math.sin(q) * r; art('fallstar', X, Y, 120, 0.28); later(0.27, () => { const B = 66 * G.st.area; swRing(X, Y, B, v * 1.7, 'rain'); art('starfall', X, Y - 8, B * 2.1, 0.4); SFX.play('impact'); shake(2); }); });
};
function castSeed() {
  const s = G.skills.seedarrow, P = G.P, e = thickest(340, 110) || nearest(340);
  if (!e) return;
  const n = grown('seedarrow', 1) ? 3 + swUp('rain', 'rPlant') : 1, a0 = Math.random() * TAU, M = growList('plants');
  for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, d = n > 1 ? 72 : 0; if (M.length < 12) M.push({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d * 0.8, t: -0.06 * i, dur: 5 + (s.b.dur || 0), k: i ? 0.55 : 1, tick: 0.3, puff: 0.6 }); }
  SFX.play('bow'); s.cd = cooldown('seedarrow'); faceTo(e);
}
function tickPlants(dt) {
  const v = BASE_DMG.seedarrow; if (!G.skills.seedarrow) return;
  swLive(treeState(), 'plants', dt, p => {
    if (swEvery(p, 'tick', 0.5, dt)) { const e = nearestTo(p.x, p.y, 250); if (e) treeShot('g_thorn', p.x, p.y - 20, Math.atan2(e.y - p.y + 6, e.x - p.x), { id: 'seedarrow', dmg: v * p.k, left: 280, speed: 460, w: 24, max: 2, size: 42 }); }
    if (grown('seedarrow', 2) && swEvery(p, 'puff', 1.1, dt)) { const R = 78 * G.st.area * (1 + swUp('rain', 'rSpore')); swRing(p.x, p.y, R, v * 0.7 * p.k, 'seedarrow', e => { e.slowK = Math.min(e.slowT > 0 && e.slowK || 1, 0.6); e.slowT = Math.max(e.slowT || 0, 1.2); }); art('spores', p.x, p.y + 2, R * (p.k === 1 ? 1.7 : 1.25), 0.8, { floor: true, alpha: 0.6 }); }
    if (p.t >= p.dur && grown('seedarrow', 3)) { const R = 105 * G.st.area * (1 + swUp('rain', 'rTree')); swRing(p.x, p.y, R, v * 4 * p.k, 'seedarrow', e => { pushAway(e, p.x, p.y, 60); stunEnemy(e, 0.4); }); art('greattree', p.x, p.y + 18, p.k === 1 ? 230 : 135, 0.8, { stand: true }); SFX.play('quake'); shake(3); }
  });
}
function castRing() {
  const s = G.skills.huntring, v = BASE_DMG.huntring, e = thickest(340, 120) || nearest(340);
  if (!e) return;
  const { x, y } = e, R = 125 * swArea('huntring'); for (const o of shuffled(foesNear(500))) if (farOf(o, x, y) <= R + o.r) hitEnemy(o, v, 'huntring');
  if (grown('huntring', 2)) { for (const o of G.enemies) if (!o.dead && !o.under && farOf(o, x, y) <= R + o.r) stunEnemy(o, 0.8 + swUp('rain', 'rNet')); growList('nets').push({ x, y, r: R, t: 0, dur: 1.1 }); }
  growList('pens').push({ x, y, r0: R, r: R, t: 0, dur: 3, tick: 0.4 }); SFX.play('arrowrain'); s.cd = cooldown('huntring'); faceTo(e);
}
function tickPens(dt) {
  const T = treeState(), v = BASE_DMG.huntring; for (const n of T.nets || []) n.t += dt; if (T.nets) T.nets = T.nets.filter(n => n.t < n.dur);
  if (!G.skills.huntring) return;
  swLive(T, 'pens', dt, p => {
    const close = grown('huntring', 1); if (close) p.r = p.r0 * (1 - 0.55 * Math.min(1, p.t / p.dur));
    for (const e of G.enemies) if (!e.dead && !e.under && !e.rank) { const d = farOf(e, p.x, p.y); if (d < p.r + 34 && d > p.r - 12 && d > 20) { e.x += (p.x - e.x) / d * 130 * dt; e.y += (p.y - e.y) / d * 130 * dt; } }
    if (swEvery(p, 'tick', 0.5, dt)) swRing(p.x, p.y, p.r + 14, v * 0.3 * (close ? 1.25 + swUp('rain', 'rShrink') : 1), 'huntring');
    if (p.t < p.dur || !grown('huntring', 3)) return;
    const { x, y } = p, B = Math.max(80, p.r) * (1 + swUp('rain', 'rCore')); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; growList('dives').push({ x: x + Math.cos(a) * p.r, y: y + Math.sin(a) * p.r * 0.86, x2: x, y2: y, ang: Math.atan2(-Math.sin(a), -Math.cos(a)), t: 0, dur: 0.2 }); }
    later(0.18, () => { swRing(x, y, B, v * 3, 'huntring'); art('featherburst', x, y - 6, B * 2, 0.45); SFX.play('impact'); shake(4); });
  });
}

GROW_HOOK.ranger = {
  before() {},
  after(dt) {
    const S = G.skills, T = treeState();
    if (S.windstep && G.P.moving) S.windstep.cd -= dt * 0.8;
    const k = S.windstep && (T.gustT = (T.gustT || 0) - dt) > 0 && grown('windstep', 1) ? 0.15 + swUp('volley', 'rHaste') : 0; if (k !== (T.hasteK || 0)) { T.hasteK = k; recalc(); }
    if (S.splitarrow?.cd <= 0) castSplit();
    if (S.windstep?.cd <= 0) castWindstep();
    if (S.falconhunt?.cd <= 0) castFalcon();
    if (S.bombarrow?.cd <= 0) castBombArrow();
    if (S.seedarrow?.cd <= 0) castSeed();
    if (S.huntring?.cd <= 0) castRing();
    for (const n of T.dives || []) n.t += dt; if (T.dives) T.dives = T.dives.filter(n => n.t < n.dur);
    tickHeart(); tickSplit(dt); tickFalcon(dt); tickBombArrow(dt); tickPlants(dt); tickPens(dt); tickToss(dt); tickBurns(dt); tickRunners(dt);
  },
};
GROW_ART.ranger = {
  sheet: { featherburst: [0, 0.902, .5], stag: [1, 0.811, .5], hawk: [2, 0.812, .5], phoenix: [3, 0.757, .5], fireburst: [4, 0.824, .5], windburst: [5, 0.758, .5], thornflower: [6, 0.926], greattree: [7, 0.867], starfall: [8, 0.74, .5], arrowhail: [9, 0.912], net: [10, 0.758, .5], spores: [11, 0.792, .5] },
  one: { feather: [0, 218, 68], arrow: [1, 218, 81], stuck: [2, 107, 218], bombtip: [3, 218, 122], thorn: [4, 218, 97], fallstar: [5, 107, 218], prey: [6, 217, 218], flame: [7, 187, 218], windcut: [8, 205, 218] },
  max: { featherburst: 330, windburst: 330, greattree: 240, arrowhail: 230, starfall: 200 },
  upright: ['bombtip'],
  draw(T, P, now) {
    const fade = (o, a = 5, b = 3) => Math.min(1, o.t * a, (o.dur - o.t) * b);
    for (const n of T.nets || []) growCell('net', n.t < 0.1 ? 0 : n.t < 0.2 ? 1 : n.dur - n.t < 0.2 ? 4 : 2 + Math.floor(now * 4) % 2, n.x, n.y, Math.min(300, n.r * 2.1), { floor: true, alpha: 0.9 });
    let m = 0; for (const f of T.groundfires || []) if (m++ < 24) for (let i = 0; i < (f.r > 60 ? 4 : 2); i++) { const a = i * 1.57 + f.x, d = f.r * 0.52; growOne('flame', f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.7 + 10, 36 + 4 * Math.sin(now * 13 + i + f.x), { stand: true, alpha: fade(f, 6, 2.5) * 0.85 }); }
    for (const p of T.pens || []) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = Math.min(1, p.t * 6); growOne('stuck', p.x + Math.cos(a) * p.r, p.y + Math.sin(a) * p.r * 0.86 - (1 - k) * 80, 56, { stand: true, alpha: Math.min(1, k * 2, (p.dur - p.t) * 5) }); }
    for (const p of T.plants || []) if (p.t > 0) { const g = Math.min(1, p.t * 4); growCell('thornflower', Math.floor((now + p.x) * 7) % 6, p.x, p.y + 10, (p.k === 1 ? 104 : 84) * g, { stand: true, alpha: Math.min(1, (p.dur - p.t) * 4) }); }
    for (const q of T.quills || []) growOne(q.gen ? 'feather' : 'arrow', q.x, q.y - 14, q.gen ? 44 : 66, { rot: q.ang });
    for (const b of T.backs || []) growOne('feather', b.x, b.y, 42, { rot: Math.atan2(P.y - 20 - b.y, P.x - b.x) });
    for (const d of T.dives || []) { const k = d.t / d.dur; growOne('arrow', d.x + (d.x2 - d.x) * k, d.y + (d.y2 - d.y) * k - 12, 66, { rot: d.ang }); }
    for (const k of T.runners || []) growCell(k.key, Math.floor(now * 13) % 6, k.x, k.y - 20, k.key === 'phoenix' ? 215 : 175, { rot: k.ang, flipY: Math.cos(k.ang) < 0, alpha: fade(k, 8, 5) });
    for (const h of T.hawks || []) growCell('hawk', Math.floor(now * 14) % 6, h.x, h.y - 24, 96, { rot: h.ang, flipY: Math.cos(h.ang) < 0, alpha: fade(h, 8, 5) });
    for (const h of T.kinghawk || []) { const k = Math.min(1, h.t * 4); growCell('hawk', Math.floor(now * 9) % 6, h.x, h.y - 50 - (1 - k) * 160, 250, { alpha: fade(h, 6, 5) }); }
    for (const b of T.sticks || []) { const k = Math.min(1, b.t / 0.22), x = b.x0 + (b.x - b.x0) * k, y = b.y0 + (b.y - 16 - b.y0) * k; growOne('bombtip', x, y, 60 + (b.t > 0.6 && Math.floor(b.t * 14) % 2 ? 10 : 0), { rot: b.ang, flipY: Math.cos(b.ang) < 0 }); }
    drawToss(T);
    let n = 0; for (const e of G.enemies) if (!e.dead && e.rgPrey > now && n++ < 10) growOne('prey', e.x, e.y - (e.h || 40) * 0.9 - 6, 30, { alpha: 0.95 });
  },
};
