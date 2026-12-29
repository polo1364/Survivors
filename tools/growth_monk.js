// 武僧的進化天賦：連拳流（拳影、升龍與虎靈）、氣功流（氣蓮與遊龍）、震腳流（佛掌與巨石）。
// 共用零件（swRing、swLive、swEvery、thickest、nearLine…）在 growth_swordsman.js；bzChase 在 growth_berserker.js。
addGrowTrees('monk', [{
  fist: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 1 cdr:1 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 crit 5 23|2 3 cdr:2 3 13|3 0 cdr:0 3 10|3 1 area:1 3 21|3 2 critd 5 22|4 0 area:0 3 30|4 1 haste 3 31|4 3 area:2 3 23',
  qi: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 3 cdr:2 3 03|2 0 s1 1 10|2 1 cdr:1 3 11|2 3 s3 1 13|3 0 crit 5 20|3 1 area:1 3 21|3 2 critd 5 31|3 3 dur:2 3 23|4 1 haste 3 31|4 2 hp 3 32|4 3 def 3 33',
  tremor: '0 1 2|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 2 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 cdr:1 3 11|2 2 cdr:2 3 12|2 3 crit 5 22|3 0 area:0 3 20|3 1 area:1 3 21|3 3 critd 5 23|4 1 hp 3 31|4 3 haste 3 33',
}, {
  fist: '0 1 3|0 0 mPhan 5 P|0 1 mSpin 5 P|0 3 mTiger 5 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 3 dmg:2 5 03|2 0 s1 1 10|2 1 dmg:1 5 11|2 3 s3 1 13|3 0 mInch 3 20|3 1 mTwist 3 21|3 2 critd 5 31|3 3 mRip 5 23|4 1 cdr:1 3 31|4 2 boss 3 32|4 3 cdr:2 3 33',
  qi: '0 1 2|0 0 mPop 3 P|0 1 mPetal 2 P|0 2 mDrake 5 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 dmg:1 5 11|2 2 dmg:2 5 12|2 3 critd 5 22|3 0 mOrb 5 20|3 1 mPure 3 21|3 3 boss 3 23|4 1 cdr:1 3 31|4 3 crit 5 33',
  tremor: '0 2 3|0 0 mWave 3 P|0 2 mPush 3 P|0 3 mShard 2 P|1 0 s1 1 00|1 2 dmg:1 5 02|1 3 s3 1 03|2 0 dmg:0 5 10|2 1 critd 5 20|2 2 s2 1 12|3 1 boss 3 21|3 2 mPalm 5 22|3 3 dmg:2 5 13|4 0 mCrack 2 20|4 2 cdr:1 3 32|4 3 mHop 2 33',
}, {
  fist: '0 1 2|0 0 mInch 3 P|0 1 mTwist 3 P|0 2 mRip 5 P|1 0 mFlur 3 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 mRise 3 11|2 2 mRoar 3 12|2 3 boss 3 22|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 3 crit 5 23|4 1 cdr:1 3 31|4 3 critd 5 33',
  qi: '0 2 3|0 0 mOrb 5 P|0 2 mPure 3 P|0 3 mTrail 3 P|1 0 s1 1 00|1 2 mBloom 3 02|1 3 s3 1 03|2 0 mBeam 5 10|2 1 boss 3 20|2 2 s2 1 12|3 1 crit 5 21|3 2 dmg:1 5 22|3 3 mCore 3 13|4 0 dmg:0 5 20|4 2 cdr:1 3 32|4 3 dmg:2 5 33',
  tremor: '0 2 3|0 0 mCrack 2 P|0 2 mPalm 5 P|0 3 mHop 2 P|1 0 mRock 3 00|1 2 s2 1 02|1 3 mMeteor 3 03|2 0 s1 1 10|2 2 mBuddha 3 12|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 boss 3 32|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 cdr:0 3 30|4 1 crit 5 31|4 2 cdr:1 3 32',
}]);
Object.assign(GROW_STATS, {
  mPhan: ['talent_mastery', 0.1, '%', ['拳影傷害', 'Phantom Damage', '拳影ダメージ']], mInch: ['talent_reach', 0.12, '%', ['寸勁距離', 'Punch Reach', '寸勁の距離']], mFlur: ['talent_head_start', 0.25, 's', ['百裂時間', 'Flurry Time', '百裂の時間']],
  mSpin: ['talent_mastery', 0.1, '%', ['迴旋傷害', 'Spin Damage', '回し蹴りダメージ']], mTwist: ['talent_head_start', 0.4, 's', ['龍捲時間', 'Whirlwind Time', '竜巻の時間']], mRise: ['talent_reach', 0.12, '%', ['升龍範圍', 'Rising Dragon Area', '昇龍の範囲']],
  mTiger: ['talent_mastery', 0.1, '%', ['側虎傷害', 'Tiger Damage', '側虎ダメージ']], mRip: ['talent_mastery', 0.1, '%', ['撕裂傷害', 'Rend Damage', '裂傷ダメージ']], mRoar: ['talent_reach', 0.12, '%', ['虎嘯範圍', 'Tiger Roar Area', '虎の咆哮の範囲']],
  mPop: ['talent_reach', 0.12, '%', ['氣爆範圍', 'Chi Burst Area', '気爆の範囲']], mOrb: ['talent_mastery', 0.1, '%', ['氣團傷害', 'Chi Orb Damage', '気団ダメージ']], mBeam: ['talent_mastery', 0.1, '%', ['氣功砲傷害', 'Chi Cannon Damage', '気功砲ダメージ']],
  mPetal: ['icon_wave_mastery', 2, 'n', ['花瓣數量', 'Petals', '花びらの数']], mPure: ['talent_shield', 0.15, '%', ['淨化回復', 'Purify Healing', '浄化の回復']], mBloom: ['talent_reach', 0.12, '%', ['千葉範圍', 'Great Lotus Area', '千葉蓮の範囲']],
  mDrake: ['talent_mastery', 0.1, '%', ['遊龍傷害', 'Dragon Damage', '遊龍ダメージ']], mTrail: ['talent_head_start', 0.4, 's', ['龍息時間', 'Breath Time', '龍の息の時間']], mCore: ['talent_reach', 0.12, '%', ['歸元範圍', 'Return Burst Area', '帰元の範囲']],
  mWave: ['talent_head_start', 0.5, 's', ['震波時間', 'Tremor Time', '震波の時間']], mCrack: ['icon_wave_mastery', 1, 'n', ['裂縫數量', 'Fissures', '地割れの数']], mRock: ['talent_reach', 0.12, '%', ['石筍範圍', 'Rock Spike Area', '石筍の範囲']],
  mPush: ['talent_reach', 0.12, '%', ['推山範圍', 'Push Area', '推山の範囲']], mPalm: ['talent_mastery', 0.1, '%', ['副掌傷害', 'Palm Damage', '副掌ダメージ']], mBuddha: ['talent_reach', 0.12, '%', ['神掌範圍', 'Divine Palm Area', '神掌の範囲']],
  mShard: ['icon_wave_mastery', 2, 'n', ['碎石數量', 'Stone Shards', '石片の数']], mHop: ['icon_wave_mastery', 1, 'n', ['彈跳次數', 'Bounces', '跳ねる回数']], mMeteor: ['talent_reach', 0.12, '%', ['隕石範圍', 'Meteor Area', '隕石の範囲']],
});
GROW_MOVES.monk = {
  fist: [
    { skill: 'combo', art: 'combo', base: 1.72, step: 0.895, name: ['連環拳', 'Combo Punch', '連環拳'], text: ['對身前的敵人快速出拳', 'Rapid punches at enemies in front', '前方の敵に素早く拳を打つ'], steps: [
      [17, ['拳影', 'Phantom Fists', '拳影'], ['每第 2 拳，打出一道貫穿怪群的拳影', 'Every 2nd punch sends a phantom fist through the crowd', '2発ごとに群れを貫く拳影を放つ']],
      ['inch', ['寸勁', 'Inch Punch', '寸勁'], ['每第 6 拳蓄滿寸勁，打穿一整排並擊退', 'Every 6th punch blasts through a whole row and knocks it back', '6発ごとに寸勁で一列を打ち抜き、吹き飛ばす']],
      ['hundred', ['百裂', 'Hundred Fists', '百裂'], ['每 6 秒爆發 1.5 秒，拳頭往四面八方亂打', 'Every 6 seconds, fists fly in every direction for 1.5 seconds', '6秒ごとに1.5秒間、四方へ拳を連打する']]] },
    { skill: 'risekick', art: 18, like: 'comboM', cd: 2.4, dmg: 30, base: 1.58, step: 0.76, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['升空踢', 'Rising Kick', '昇り蹴り'], text: ['往上踢出一道弧形氣浪，把敵人踢開', 'Kicks up an arc of wind that launches enemies back', '弧を描く風を蹴り上げ、敵を吹き飛ばす'], steps: [
      [19, ['迴旋踢', 'Spinning Kick', '回し蹴り'], ['接著再轉身踢一整圈', 'Follows with a full spinning kick', '続けて一回転の蹴りを放つ']],
      [20, ['龍捲腿', 'Whirlwind Legs', '竜巻脚'], ['踢出一道龍捲風，捲著敵人往前走', 'Kicks out a whirlwind that carries enemies along', '敵を巻き込んで進む竜巻を蹴り出す']],
      [21, ['升龍', 'Rising Dragon', '昇龍'], ['每第 3 次，火龍從地面衝上天', 'Every 3rd cast a fire dragon bursts from the ground', '3回ごとに火の龍が地面から天へ昇る']]] },
    { skill: 'tigerclaw', free: true, art: 22, like: 'inch', cd: 3, dmg: 34, base: 0.529, step: 1.08, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['虎爪', 'Tiger Claw', '虎爪'], text: ['放出虎靈往前撲，抓傷一整排敵人', 'A tiger spirit pounces ahead and claws a whole row', '虎の霊が前へ飛びかかり、一列を引き裂く'], steps: [
      [23, ['三虎', 'Three Tigers', '三虎'], ['左右再各撲出一隻', 'One more pounces on each side', '左右からも1頭ずつ飛びかかる']],
      [24, ['撕裂', 'Rend', '引き裂き'], ['被抓到的敵人 3 秒內持續流血', 'Clawed enemies bleed for 3 seconds', '引き裂かれた敵は3秒間出血する']],
      [25, ['虎嘯', 'Tiger Roar', '虎の咆哮'], ['每第 3 次，虎嘯震暈四周的敵人', 'Every 3rd cast a roar stuns everyone around', '3回ごとに咆哮で周りの敵を気絶させる']]] },
  ],
  qi: [
    { skill: 'qiball', art: 'qiball', base: 1.58, step: 0.97, name: ['氣功彈', 'Chi Blast', '気功弾'], text: ['往敵人打出一顆會穿透的氣彈', 'Fires a piercing ball of chi', '貫通する気の弾を放つ'], steps: [
      ['qiM', ['氣爆', 'Chi Burst', '気爆'], ['氣功彈每打中一個敵人就炸開', 'Explodes on every enemy it hits', '敵に当たるたびに弾ける']],
      ['gather', ['蓄氣', 'Gathered Chi', '蓄気'], ['每第 3 發，再推出一顆緩慢的巨大氣團', 'Every 3rd shot also pushes out a huge slow orb', '3発ごとに、ゆっくり進む巨大な気団も放つ']],
      ['qicannon', ['氣功砲', 'Chi Cannon', '気功砲'], ['每第 5 發，射出貫穿全場的光束', 'Every 5th shot fires a beam across the field', '5発ごとに戦場を貫く光線を放つ']]] },
    { skill: 'qilotus', art: 26, like: 'gather', cd: 5, dmg: 16, base: 0.821, step: 0.935, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['氣蓮', 'Chi Lotus', '気蓮'], text: ['腳下綻放氣蓮 4 秒，灼傷踩上來的敵人', 'A lotus blooms at your feet for 4 seconds, hurting enemies on it', '足元に4秒間の気蓮が咲き、踏んだ敵を傷つける'], steps: [
      [27, ['飛瓣', 'Flying Petals', '舞う花びら'], ['蓮花不停往外射出花瓣', 'The lotus keeps shooting petals outward', '蓮が花びらを外へ放ち続ける']],
      [28, ['淨化', 'Purify', '浄化'], ['站在蓮花上會回血、凝出氣盾，還會消掉子彈', 'Standing on it heals you, builds a chi shield and erases shots', '蓮の上でHPが回復し、気の盾が張られ、弾も消える']],
      [29, ['千葉蓮', 'Thousand-Petal Lotus', '千葉蓮'], ['凋謝時綻放成巨蓮，炸開一大圈', 'It ends by bursting into a giant lotus', '最後に巨大な蓮となって弾ける']]] },
    { skill: 'qidragon', free: true, art: 30, like: 'qiM', cd: 5.5, dmg: 18, base: 0.356, step: 0.996, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['遊龍', 'Chi Dragon', '遊龍'], text: ['放出氣龍，自己追著敵人咬 3.5 秒', 'A chi dragon hunts enemies for 3.5 seconds', '気の龍が3.5秒間、敵を追って噛みつく'], steps: [
      [31, ['雙龍', 'Twin Dragons', '双龍'], ['再多一條氣龍', 'A second dragon joins', '気の龍がもう1匹増える']],
      [32, ['龍息', 'Dragon Breath', '龍の息'], ['氣龍飛過的地方留下青色火焰', 'Leaves blue flames where it flies', '飛んだ跡に青い炎が残る']],
      [33, ['歸元', 'Return to Origin', '帰元'], ['消失前捲起敵人，再猛烈爆開', 'Before fading it gathers enemies and explodes', '消える前に敵を巻き込み、激しく弾ける']]] },
  ],
  tremor: [
    { skill: 'stomp', art: 'stomp', base: 2.75, step: 0.667, name: ['震腳', 'Stomp', '震脚'], text: ['重踏地面，震開四周的敵人', 'Stomps the ground and knocks back everyone around', '地面を踏み、周りの敵を吹き飛ばす'], steps: [
      ['stompM', ['震波', 'Tremor', '震波'], ['地面繼續震動 2.5 秒', 'The ground keeps shaking for 2.5 seconds', '地面が2.5秒間揺れ続ける']],
      ['rumble', ['裂地', 'Fissures', '地割れ'], ['往 4 個方向裂開，沿路竄出石筍', 'The ground splits 4 ways and spikes burst out', '4方向に地が割れ、石筍が突き出す']],
      [34, ['石筍陣', 'Ring of Spikes', '石筍の陣'], ['每第 3 次，外圈竄起一整圈石筍，撞暈敵人', 'Every 3rd cast raises a ring of spikes that stuns', '3回ごとに外側へ石筍の輪が突き出し、気絶させる']]] },
    { skill: 'goldpalm', free: true, art: 35, like: 'vajra', cd: 3.8, dmg: 36, base: 0.509, step: 1.02, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['金剛掌', 'Golden Palm', '金剛掌'], text: ['推出一隻金色巨掌，把敵人一路推走', 'A giant golden palm pushes enemies away', '黄金の巨大な掌が敵を押し流す'], steps: [
      [36, ['推山', 'Move Mountains', '推山'], ['巨掌推到底時猛烈爆開', 'The palm explodes at the end of its path', '巨大な掌が端まで進むと激しく弾ける']],
      [37, ['雙掌', 'Twin Palms', '双掌'], ['背後也同時推出一掌', 'Pushes another palm behind you', '背後にも同時に掌を放つ']],
      [38, ['如來神掌', 'Divine Palm', '如来神掌'], ['每第 3 次，天上壓下特大的神掌', 'Every 3rd cast a colossal palm crashes from the sky', '3回ごとに天から特大の掌が落ちる']]] },
    { skill: 'rollstone', free: true, art: 39, like: 'stompM', cd: 3, dmg: 28, base: 0.826, step: 0.792, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['踢石', 'Boulder Kick', '岩蹴り'], text: ['踢出一顆巨石，輾過一整排敵人', 'Kicks a boulder that rolls over a whole row', '巨石を蹴り、一列の敵をひき潰す'], steps: [
      [40, ['碎石', 'Shatter', '砕石'], ['巨石停下時碎成 6 塊飛散', 'It shatters into 6 flying pieces', '止まると6つに砕けて飛び散る']],
      [41, ['彈石', 'Bouncing Boulder', '跳ね岩'], ['巨石會在敵人之間彈跳 3 次', 'It bounces between enemies 3 times', '敵の間を3回跳ね回る']],
      [42, ['隕石', 'Meteor', '隕石'], ['每第 3 次，天上砸下一顆火隕石', 'Every 3rd cast calls down a burning meteor', '3回ごとに燃える隕石が落ちる']]] },
  ],
};

// ---- 連拳流 ----
function punchAfter(f) {
  const s = G.skills.combo, P = G.P, v = BASE_DMG.combo, k = s.k = (s.k || 0) + 1, a = f.ang;
  art('fistburst', f.x, f.y, 72, 0.22);
  if (grown('combo', 1) && k % 2 === 0) treeShot('g_glove', P.x, P.y, a + (Math.random() - 0.5) * 0.3, { id: 'combo', dmg: v * 0.55 * (1 + swUp('fist', 'mPhan')), left: 340, speed: 480, w: 34, max: 14, size: 78 });
  if (grown('combo', 2) && k % 6 === 0) {
    const L = 230 * swArea('combo') * (1 + swUp('fist', 'mInch')), x2 = P.x + Math.cos(a) * L, y2 = P.y + Math.sin(a) * L;
    for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, P.x, P.y, x2, y2) <= 34 + e.r) { growHit(e, v * 2, 'combo'); if (!e.dead) pushAway(e, P.x, P.y, 60); }
    for (let i = 1; i < 4; i++) later(i * 0.05, () => art('fistburst', P.x + Math.cos(a) * L * i / 3.3, P.y - 14 + Math.sin(a) * L * i / 3.3, 70 + i * 22, 0.3)); SFX.play('impact'); shake(3);
  }
}
function tickFlurry(dt) {
  const T = treeState(), P = G.P; if (!G.skills.combo || !grown('combo', 3)) return;
  T.flurCd = (T.flurCd ?? 3) - dt; if (T.flurCd <= 0 && nearest(170)) { T.flurCd = 6; T.flurT = 1.5 + swUp('fist', 'mFlur'); }
  if (!(T.flurT > 0)) return; T.flurT -= dt;
  if (!swEvery(T, 'flurN', 0.09, dt)) return;
  const e = shuffled(foesNear(190 * swArea('combo')))[0], a = e ? Math.atan2(e.y - P.y, e.x - P.x) : Math.random() * TAU, d = e ? Math.min(150, farOf(e, P.x, P.y)) : 80, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
  swRing(x, y, 48 * G.st.area, BASE_DMG.combo * 0.85, 'combo'); art('fistburst', x, y - 14, 86, 0.24); if (growReady('flurSnd', 0.18)) SFX.play('punch');
}
function castKick() {
  const s = G.skills.risekick, P = G.P, R = 125 * swArea('risekick'), e = nearest(R), v = BASE_DMG.risekick;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), left = Math.cos(a) < 0;
  for (const o of foesNear(R)) if (angleDiff(Math.atan2(o.y - P.y, o.x - P.x), a) < 1.3) { hitEnemy(o, v, 'risekick'); if (!o.dead) pushAway(o, P.x, P.y, 55); }
  art('kickwave', P.x + Math.cos(a) * R * 0.5, P.y - 16 + Math.sin(a) * R * 0.5, R * 1.7, 0.35, { flip: left });
  if (grown('risekick', 1)) later(0.25, () => { const B = R * 1.15; swRing(G.P.x, G.P.y, B, v * 0.65 * (1 + swUp('fist', 'mSpin')), 'risekick', o => pushAway(o, G.P.x, G.P.y, 30)); for (const f of [false, true]) art('kickwave', G.P.x + (f ? -1 : 1) * B * 0.4, G.P.y - 14, B * 1.3, 0.32, { flip: f }); SFX.play('gust'); });
  if (grown('risekick', 2)) growList('gales').push({ x: P.x, y: P.y, ang: a, t: 0, dur: 1.8 + swUp('fist', 'mTwist'), tick: 0.1 });
  if (grown('risekick', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.4, () => { const c = thickest(260, 90) || nearest(260); if (!c) return; const { x, y } = c, B = 115 * swArea('risekick') * (1 + swUp('fist', 'mRise')); art('risedragon', x, y + 22, 260, 0.75, { stand: true }); for (const t of [0.1, 0.35]) later(t, () => swRing(x, y, B, v * 1.3, 'risekick', o => stunEnemy(o, 0.5))); SFX.play('roar'); shake(5); });
  SFX.play('gust'); s.cd = cooldown('risekick'); faceTo(e);
}
function castTiger() {
  const s = G.skills.tigerclaw, P = G.P, e = nearest(290), v = BASE_DMG.tigerclaw;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), go = (d, k) => growList('tigers').push({ x: P.x, y: P.y, ang: a + d, k, t: 0, dur: 0.62, hit: new Set() });
  go(0, 1); if (grown('tigerclaw', 1)) for (const d of [-0.6, 0.6]) go(d, 0.5 * (1 + swUp('fist', 'mTiger')));
  if (grown('tigerclaw', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.4, () => { const R = 180 * swArea('tigerclaw') * (1 + swUp('fist', 'mRoar')); swRing(G.P.x, G.P.y, R, v * 1.6, 'tigerclaw', o => stunEnemy(o, 0.9)); art('tigerroar', G.P.x, G.P.y - 4, R * 2, 0.5); SFX.play('roar'); shake(5); });
  SFX.play('roar'); s.cd = cooldown('tigerclaw'); faceTo(e);
}
function tickFistThings(dt) {
  const T = treeState(), S = G.skills;
  if (S.risekick) swLive(T, 'gales', dt, w => { w.x += Math.cos(w.ang) * 150 * dt; w.y += Math.sin(w.ang) * 150 * dt; if (swEvery(w, 'tick', 0.3, dt)) swRing(w.x, w.y, 62 * swArea('risekick'), BASE_DMG.risekick * 0.3, 'risekick', e => pullTo(e, w.x + Math.cos(w.ang) * 30, w.y + Math.sin(w.ang) * 30, 0.3)); });
  if (!S.tigerclaw) return;
  const v = BASE_DMG.tigerclaw;
  swLive(T, 'tigers', dt, k => { k.x += Math.cos(k.ang) * 520 * dt; k.y += Math.sin(k.ang) * 520 * dt; for (const e of G.enemies) if (!e.dead && !e.under && !k.hit.has(e) && farOf(e, k.x, k.y) <= 46 * swArea('tigerclaw') + e.r) { k.hit.add(e); growHit(e, v * k.k, 'tigerclaw'); if (!e.dead && grown('tigerclaw', 2)) { e.mkRip = G.t + 3; e.mkRipN = 0.4; } } });
  if (grown('tigerclaw', 2)) for (const e of G.enemies) if (!e.dead && e.mkRip > G.t && (e.mkRipN -= dt) <= 0) { e.mkRipN = 0.5; growHit(e, v * 0.16 * (1 + swUp('fist', 'mRip')), 'tigerclaw'); }
}

// ---- 氣功流 ----
const shootBeforeGrow = mkShoot;
mkShoot = function (ang, kind) {
  shootBeforeGrow(ang, kind); if (!G.grow || kind !== 'ball') return;
  const s = G.skills.qiball, P = G.P, v = BASE_DMG.qiball, k = s.k = (s.k || 0) + 1;
  if (grown('qiball', 2) && k % 3 === 0) growList('orbs2').push({ x: P.x, y: P.y, ang, r: 58 * G.st.area, t: 0, dur: 2.6, tick: 0.1 });
  if (grown('qiball', 3) && k % 5 === 0) later(0.15, () => { const x = G.P.x, y = G.P.y, L = 520, x2 = x + Math.cos(ang) * L, y2 = y + Math.sin(ang) * L; for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, x, y, x2, y2) <= 34 + e.r) growHit(e, v * 2.6 * (1 + swUp('qi', 'mBeam')), 'qiball'); growList('rays').push({ x, y: y - 18, ang, len: L, t: 0, dur: 0.4 }); SFX.play('beam'); shake(4); });
};
function tickQiball(dt) {
  const T = treeState(), v = BASE_DMG.qiball; for (const r of T.rays || []) r.t += dt; if (T.rays) T.rays = T.rays.filter(r => r.t < r.dur);
  if (!G.skills.qiball) return;
  if (grown('qiball', 1)) for (const b of new Set([...G.mkballs, ...(T.ballsWas || [])])) if (b.hit.size > (b.seen || 0)) { for (const e of [...b.hit].slice(b.seen || 0)) { const R = 52 * G.st.area * (1 + swUp('qi', 'mPop')); swRing(e.x, e.y, R, v * 0.5, 'qiball'); art('chiburst', e.x, e.y - 14, R * 2, 0.32, { gap: 0.04 }); } b.seen = b.hit.size; }
  T.ballsWas = [...G.mkballs];
  swLive(T, 'orbs2', dt, o => { o.x += Math.cos(o.ang) * 130 * dt; o.y += Math.sin(o.ang) * 130 * dt; if (swEvery(o, 'tick', 0.3, dt)) swRing(o.x, o.y, o.r, v * 0.55 * (1 + swUp('qi', 'mOrb')), 'qiball'); });
}
function castLotus() {
  const s = G.skills.qilotus, P = G.P, R = 105 * swArea('qilotus');
  if (!nearest(R * 1.2)) return;
  for (const o of shuffled(foesNear(R))) hitEnemy(o, BASE_DMG.qilotus, 'qilotus');
  growList('lotuses').push({ x: P.x, y: P.y, r: R, t: 0, dur: 4, tick: 0.5, leaf: 0.4 }); SFX.play('holy'); s.cd = cooldown('qilotus');
}
function tickLotus(dt) {
  const v = BASE_DMG.qilotus, P = G.P; if (!G.skills.qilotus) return;
  swLive(treeState(), 'lotuses', dt, z => {
    if (swEvery(z, 'tick', 0.5, dt)) swRing(z.x, z.y, z.r, v * 0.34, 'qilotus');
    if (grown('qilotus', 1) && swEvery(z, 'leaf', 0.7, dt)) for (let i = 0, n = 6 + swUp('qi', 'mPetal'); i < n; i++) treeShot('g_petal', z.x, z.y, z.t * 0.9 + i / n * TAU, { id: 'qilotus', dmg: v * 0.5, left: 260, speed: 380, w: 24, max: 3, size: 46 });
    if (grown('qilotus', 2) && farOf(P, z.x, z.y) <= z.r) { const k = 1 + swUp('qi', 'mPure'); P.hp = Math.min(G.st.maxHp, P.hp + G.st.maxHp * 0.015 * k * dt); lightShield(0.025 * k * dt, 0.1 * k); for (const b of G.shots) if (b.left > 0 && farOf(b, z.x, z.y) < z.r) { b.left = 0; addParts(b.x, b.y, 4, '#a8f0ff', 140, 0.3, 4); } }
    if (z.t >= z.dur && grown('qilotus', 3)) { const R = z.r * 1.6 * (1 + swUp('qi', 'mBloom')); swRing(z.x, z.y, R, v * 3.4, 'qilotus', e => pushAway(e, z.x, z.y, 40)); art('lotus', z.x, z.y, R * 2.1, 0.6); SFX.play('holynova'); shake(5); }
  });
}
function castDragon() {
  const s = G.skills.qidragon, P = G.P, e = nearest(320);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), n = grown('qidragon', 1) ? 2 : 1;
  for (let i = 0; i < n; i++) growList('drakes').push({ x: P.x, y: P.y, ang: a + (n > 1 ? (i ? 0.9 : -0.9) : 0), k: 1 + (n > 1 ? swUp('qi', 'mDrake') : 0), t: 0, dur: 3.5 + (s.b.dur || 0), tick: 0.1, hit: new Map() });
  SFX.play('roar'); s.cd = cooldown('qidragon'); faceTo(e);
}
function tickDrakes(dt) {
  const T = treeState(), v = BASE_DMG.qidragon; if (!G.skills.qidragon) return;
  swLive(T, 'drakes', dt, w => {
    bzChase(w, dt, 330, 34 * G.st.area, 0.5, e => growHit(e, v * w.k, 'qidragon'));
    if (grown('qidragon', 2) && swEvery(w, 'tick', 0.16, dt)) growList('bluefires').push({ x: w.x, y: w.y, t: 0, dur: 1.2 + swUp('qi', 'mTrail'), tick: 0.2 });
    if (w.t >= w.dur && grown('qidragon', 3)) { const { x, y } = w, R = 125 * G.st.area * (1 + swUp('qi', 'mCore')); for (const e of foesNear(500)) if (farOf(e, x, y) < R * 1.2) pullTo(e, x, y, 0.3); later(0.32, () => { swRing(x, y, R, v * 3.2, 'qidragon'); art('chiburst', x, y - 8, R * 2.1, 0.5); SFX.play('holynova'); shake(4); }); }
  });
  swLive(T, 'bluefires', dt, f => { if (swEvery(f, 'tick', 0.45, dt)) swRing(f.x, f.y, 30 * G.st.area, v * 0.22, 'qidragon'); });
}

// ---- 震腳流 ----
const stompBeforeGrow = mkStomp;
const rockUp = (x, y, R, v, id, sec, size = 105) => { swRing(x, y, R, v, id, e => sec && stunEnemy(e, sec)); art('rockspike', x, y + 12, size, 0.55, { stand: true }); };
mkStomp = function (ratio) {
  const hit = stompBeforeGrow(ratio); if (!G.grow || ratio !== 1) return hit;
  const s = G.skills.stomp, { x, y } = G.P, r = MK_STOMP_R * swArea('stomp'), v = BASE_DMG.stomp; art('groundbreak', x, y, r * 2, 0.45);
  if (grown('stomp', 1)) growList('tremors').push({ x, y, r, t: 0, dur: 2.5 + swUp('tremor', 'mWave'), tick: 0.5 });
  if (grown('stomp', 2)) { const n = 4 + swUp('tremor', 'mCrack'), a0 = Math.random() * TAU; for (let i = 0; i < n; i++) for (let j = 1; j <= 3; j++) later(0.08 * j, () => { const a = a0 + i / n * TAU, d = r * (0.35 + j * 0.42); rockUp(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, 42 * G.st.area, v * 0.45, 'stomp', 0, 84); }); }
  if (grown('stomp', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) { const n = 10, R = 48 * G.st.area * (1 + swUp('tremor', 'mRock')); for (let i = 0; i < n; i++) later(0.4 + i * 0.025, () => { const a = i / n * TAU; rockUp(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r, R, v * 0.9, 'stomp', 0.8, 120); }); later(0.45, () => { swRing(x, y, r, v * 0.8, 'stomp'); SFX.play('quake'); shake(6); }); }
  return hit;
};
function castPalm() {
  const s = G.skills.goldpalm, P = G.P, e = nearest(290), v = BASE_DMG.goldpalm;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), go = (ang, k) => growList('palms').push({ x: P.x + Math.cos(ang) * 30, y: P.y + Math.sin(ang) * 30, ang, k, t: 0, dur: 0.75, hit: new Set() });
  go(a, 1); if (grown('goldpalm', 2)) go(a + Math.PI, 0.6 * (1 + swUp('tremor', 'mPalm')));
  if (grown('goldpalm', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.5, () => { const c = thickest(330, 140) || nearest(330); if (!c) return; const { x, y } = c, R = 160 * swArea('goldpalm') * (1 + swUp('tremor', 'mBuddha')); art('buddhapalm', x, y + 20, 250, 0.36); later(0.34, () => { swRing(x, y, R, v * 2.3, 'goldpalm', o => stunEnemy(o, 1)); growList('prints2').push({ x, y, t: 0, dur: 1.4, size: Math.min(250, R * 1.6) }); art('groundbreak', x, y, R * 2.1, 0.5); SFX.play('impact'); shake(8); }); });
  SFX.play('gust'); s.cd = cooldown('goldpalm'); faceTo(e);
}
function kickStone(x, y, ang, k, hop) { growList('stones').push({ x, y, ang, k, hop, left: 340, t: 0, dur: 3, hit: new Set() }); }
function castStone() {
  const s = G.skills.rollstone, P = G.P, e = nearest(330), v = BASE_DMG.rollstone;
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), n = 1 + (s.b.count || 0);
  for (let i = 0; i < n; i++) kickStone(P.x, P.y, a + (i - (n - 1) / 2) * 0.35, 1, grown('rollstone', 2) ? 3 + swUp('tremor', 'mHop') : 0);
  if (grown('rollstone', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.4, () => { const c = thickest(330, 120) || nearest(330); if (!c) return; const { x, y } = c; art('boulder', x, y, 120, 0.4); later(0.38, () => { const R = 130 * G.st.area * (1 + swUp('tremor', 'mMeteor')); swRing(x, y, R, v * 2.6, 'rollstone', o => stunEnemy(o, 0.6)); art('groundbreak', x, y, R * 2.1, 0.5); SFX.play('impact'); shake(6); }); });
  SFX.play('stomp'); s.cd = cooldown('rollstone'); faceTo(e);
}
function tickTremorThings(dt) {
  const T = treeState(), S = G.skills;
  if (S.stomp) swLive(T, 'tremors', dt, z => { if (swEvery(z, 'tick', 0.5, dt)) { swRing(z.x, z.y, z.r, BASE_DMG.stomp * 0.24, 'stomp'); const a = Math.random() * TAU, d = z.r * 0.6 * Math.random(); art('groundbreak', z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, z.r, 0.4); } });
  if (T.prints2) { for (const p of T.prints2) p.t += dt; T.prints2 = T.prints2.filter(p => p.t < p.dur); }
  if (S.goldpalm) swLive(T, 'palms', dt, k => {
    const c = Math.cos(k.ang), n = Math.sin(k.ang), go = 360 * dt, R = 58 * swArea('goldpalm'), v = BASE_DMG.goldpalm; k.x += c * go; k.y += n * go;
    for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, k.x, k.y) <= R + e.r) { if (!k.hit.has(e)) { k.hit.add(e); growHit(e, v * k.k, 'goldpalm'); } if (!e.rank && !e.dead) { e.x += c * go * 0.9; e.y += n * go * 0.9; } }
    if (k.t >= k.dur && grown('goldpalm', 1)) { const B = 100 * swArea('goldpalm') * (1 + swUp('tremor', 'mPush')); swRing(k.x, k.y, B, v * k.k, 'goldpalm', e => stunEnemy(e, 0.5)); art('groundbreak', k.x, k.y, B * 2, 0.45); SFX.play('impact'); shake(3); }
  });
  if (S.rollstone) swLive(T, 'stones', dt, b => {
    const go = 330 * dt, v = BASE_DMG.rollstone; b.x += Math.cos(b.ang) * go; b.y += Math.sin(b.ang) * go; b.left -= go;
    for (const e of G.enemies) if (!e.dead && !e.under && !b.hit.has(e) && farOf(e, b.x, b.y) <= 32 + e.r) { b.hit.add(e); growHit(e, v * b.k, 'rollstone'); if (!e.dead) pushAway(e, b.x, b.y, 24); }
    if (b.left > 0) return;
    if (b.hop > 0) { const o = nearestTo(b.x, b.y, 320, b.hit) || nearestTo(b.x, b.y, 320); if (o) { b.hop--; b.k *= 0.8; b.hit = new Set(); b.ang = Math.atan2(o.y - b.y, o.x - b.x); b.left = Math.max(120, farOf(o, b.x, b.y) + 60); return; } }
    b.gone = true; if (grown('rollstone', 1)) { const n = 6 + swUp('tremor', 'mShard'); for (let i = 0; i < n; i++) treeShot('g_boulder', b.x, b.y, i / n * TAU, { id: 'rollstone', dmg: v * 0.5, left: 170, speed: 380, w: 26, max: 3, size: 30, spin: true }); SFX.play('quake'); }
  });
}

GROW_HOOK.monk = {
  before() {},
  after(dt) {
    const S = G.skills;
    if (S.combo) for (const f of G.mkfists.filter(f => !f.seen && f.dur < 0.2)) { f.seen = true; punchAfter(f); }
    if (S.risekick?.cd <= 0) castKick();
    if (S.tigerclaw?.cd <= 0) castTiger();
    if (S.qilotus?.cd <= 0) castLotus();
    if (S.qidragon?.cd <= 0) castDragon();
    if (S.goldpalm?.cd <= 0) castPalm();
    if (S.rollstone?.cd <= 0) castStone();
    tickFlurry(dt); tickFistThings(dt); tickQiball(dt); tickLotus(dt); tickDrakes(dt); tickTremorThings(dt);
  },
};
GROW_ART.monk = {
  sheet: { fistburst: [0, 0.872, .5], kickwave: [1, 0.855, .5], gale: [2, 0.821], risedragon: [3, 0.939], tiger: [4, 0.721, .5], tigerroar: [5, 0.755, .5], lotus: [6, 0.78, .5], drake: [7, 0.655, .5], chiburst: [8, 0.821, .5], palm: [9, 0.828, .5], rockspike: [10, 0.843], groundbreak: [11, 0.721, .5] },
  one: { glove: [0, 218, 154], petal: [1, 218, 113], chiorb: [2, 218, 217], raybit: [3, 218, 71], palmprint: [4, 218, 133], buddhapalm: [5, 144, 218], boulder: [6, 218, 212], clawmark: [7, 218, 203], blueflame: [8, 166, 218] },
  max: { risedragon: 270, tigerroar: 330, lotus: 330, groundbreak: 330, chiburst: 280 },
  upright: ['glove'],
  draw(T, P, now) {
    const fade = (o, a = 5, b = 3) => Math.min(1, o.t * a, (o.dur - o.t) * b);
    for (const z of T.lotuses || []) growCell('lotus', z.t < 0.12 ? 0 : z.t < 0.24 ? 1 : z.t < 0.36 ? 2 : 3, z.x, z.y, Math.min(290, z.r * 2.1), { floor: true, alpha: fade(z) * (0.8 + 0.08 * Math.sin(now * 5)) });
    for (const p of T.prints2 || []) growOne('palmprint', p.x, p.y, p.size, { floor: true, alpha: Math.min(1, (p.dur - p.t) * 1.5) });
    for (const f of T.bluefires || []) growOne('blueflame', f.x, f.y + 8, 38 + 4 * Math.sin(now * 14 + f.x), { stand: true, alpha: fade(f, 8, 3) * 0.9 });
    for (const w of T.gales || []) growCell('gale', Math.floor(now * 14) % 6, w.x, w.y + 14, 150, { stand: true, alpha: fade(w) * 0.92 });
    for (const k of T.tigers || []) growCell('tiger', Math.floor(k.t * 14) % 6, k.x, k.y - 18, k.k === 1 ? 165 : 135, { rot: k.ang, flipY: Math.cos(k.ang) < 0, alpha: fade(k, 10, 6) });
    for (const w of T.drakes || []) growCell('drake', Math.floor(now * 12) % 6, w.x, w.y - 18, 150, { rot: w.ang, flipY: Math.cos(w.ang) < 0, alpha: fade(w) });
    for (const o of T.orbs2 || []) growOne('chiorb', o.x, o.y - 14, o.r * 2.1, { rot: now * 5, alpha: fade(o) * 0.92 });
    for (const r of T.rays || []) { const a = Math.min(1, (r.dur - r.t) * 6); for (let i = 0, n = Math.ceil(r.len / 118); i < n; i++) growOne('raybit', r.x + Math.cos(r.ang) * (i + 0.55) * 118, r.y + Math.sin(r.ang) * (i + 0.55) * 118, 132, { rot: r.ang, alpha: a }); }
    for (const k of T.palms || []) growCell('palm', Math.floor(now * 10) % 6, k.x, k.y - 20, k.k === 1 ? 150 : 125, { rot: k.ang, flipY: Math.cos(k.ang) < 0, alpha: fade(k, 8, 6) });
    for (const b of T.stones || []) growOne('boulder', b.x, b.y - 14, 66, { rot: b.t * 12 * (Math.cos(b.ang) < 0 ? -1 : 1) });
    let n = 0; for (const e of G.enemies) if (!e.dead && e.mkRip > now && n++ < 14) growOne('clawmark', e.x, e.y - e.r * 0.6, clamp(e.r * 1.8, 30, 70), { alpha: 0.85 });
  },
};
