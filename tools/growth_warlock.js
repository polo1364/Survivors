// 咒術師的進化天賦：瘟疫流（巫毒娃娃與飛符）、怨靈流（鬼燈籠與鬼鏡）、毒沼流（毒蟾蜍與毒雨）。
// 共用零件在 growth_swordsman.js；addFire、addRunner 在 growth_ranger.js；自己追敵的 bzChase 在 growth_berserker.js；levelAng 在 growth_chrono.js。
addGrowTrees('warlock', [{
  hex: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 1 cdr:1 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 crit 5 23|2 3 cdr:2 3 13|3 0 cdr:0 3 10|3 1 area:1 3 21|3 2 critd 5 22|4 0 dur:0 3 30|4 1 haste 3 31|4 3 count:2 2 23',
  wraith: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 3 cdr:2 3 03|2 0 s1 1 10|2 1 cdr:1 3 11|2 3 s3 1 13|3 0 area:0 3 20|3 1 dur:1 3 21|3 2 crit 5 31|3 3 dur:2 3 23|4 1 critd 5 31|4 2 haste 3 32|4 3 hp 3 33',
  bog: '0 1 2|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 2 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 cdr:1 3 11|2 2 cdr:2 3 12|2 3 crit 5 22|3 0 area:0 3 20|3 1 dur:1 3 21|3 3 critd 5 23|4 1 hp 3 31|4 3 haste 3 33',
}, {
  hex: '0 1 3|0 0 wlJump 2 P|0 1 wlPin 5 P|0 3 wlLink 2 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 3 dmg:2 5 03|2 0 s1 1 10|2 1 dmg:1 5 11|2 3 s3 1 13|3 0 wlPop 3 20|3 1 wlNeed 2 21|3 2 critd 5 31|3 3 wlBind 3 23|4 1 cdr:1 3 31|4 2 boss 3 32|4 3 cdr:2 3 33',
  wraith: '0 1 2|0 0 wlMini 5 P|0 1 wlWisp 2 P|0 2 wlBeam 5 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 dmg:1 5 11|2 2 dmg:2 5 12|2 3 critd 5 22|3 0 wlThru 2 20|3 1 wlLure 3 21|3 3 boss 3 23|4 1 cdr:1 3 31|4 3 crit 5 33',
  bog: '0 2 3|0 0 wlMud 3 P|0 2 wlLick 5 P|0 3 wlPool 3 P|1 0 s1 1 00|1 2 dmg:1 5 02|1 3 s3 1 03|2 0 dmg:0 5 10|2 1 critd 5 20|2 2 s2 1 12|3 1 boss 3 21|3 2 wlFrog 2 22|3 3 dmg:2 5 13|4 0 wlRot 3 20|4 2 cdr:1 3 32|4 3 wlCloud 5 33',
}, {
  hex: '0 1 2|0 0 wlPop 3 P|0 1 wlNeed 2 P|0 2 wlBind 3 P|1 0 wlEye 5 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 wlIdol 5 11|2 2 wlPaper 3 12|2 3 boss 3 22|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 3 crit 5 23|4 1 cdr:1 3 31|4 3 critd 5 33',
  wraith: '0 2 3|0 0 wlThru 2 P|0 2 wlLure 3 P|0 3 wlShard 2 P|1 0 s1 1 00|1 2 wlDemon 5 02|1 3 s3 1 03|2 0 wlOni 5 10|2 1 boss 3 20|2 2 s2 1 12|3 1 crit 5 21|3 2 dmg:1 5 22|3 3 wlHand 3 13|4 0 dmg:0 5 20|4 2 cdr:1 3 32|4 3 dmg:2 5 33',
  bog: '0 2 3|0 0 wlRot 3 P|0 2 wlFrog 2 P|0 3 wlCloud 5 P|1 0 wlCroc 5 00|1 2 s2 1 02|1 3 wlFlood 5 03|2 0 s1 1 10|2 2 wlKing 5 12|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 boss 3 32|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 cdr:0 3 30|4 1 crit 5 31|4 2 cdr:1 3 32',
}]);
Object.assign(GROW_STATS, {
  wlJump: ['icon_wave_mastery', 1, 'n', ['傳染人數', 'Spread Targets', '感染の数']], wlPop: ['talent_reach', 0.12, '%', ['咒爆範圍', 'Burst Area', '呪爆の範囲']], wlEye: ['talent_mastery', 0.1, '%', ['邪眼傷害', 'Eye Damage', '邪眼ダメージ']],
  wlPin: ['icon_shield_bash', 0.1, 's', ['釘住時間', 'Pin Time', '縫い止め時間']], wlNeed: ['icon_wave_mastery', 2, 'n', ['飛針數量', 'Needles', '飛針の数']], wlIdol: ['talent_mastery', 0.1, '%', ['巨偶傷害', 'Idol Damage', '巨大人形ダメージ']],
  wlLink: ['icon_wave_mastery', 1, 'n', ['連符數量', 'Linked Charms', '連符の数']], wlBind: ['icon_shield_bash', 0.2, 's', ['定身時間', 'Bind Time', '金縛りの時間']], wlPaper: ['talent_head_start', 0.5, 's', ['符陣時間', 'Storm Time', '符陣の時間']],
  wlMini: ['talent_mastery', 0.1, '%', ['分魂傷害', 'Split Damage', '分霊ダメージ']], wlThru: ['icon_wave_mastery', 1, 'n', ['穿魂次數', 'Extra Hits', '貫霊の回数']], wlOni: ['talent_mastery', 0.1, '%', ['厲鬼傷害', 'Fiend Damage', '悪霊ダメージ']],
  wlWisp: ['icon_wave_mastery', 1, 'n', ['鬼火數量', 'Ghost Fires', '鬼火の数']], wlLure: ['talent_reach', 0.12, '%', ['勾魂範圍', 'Lure Area', '魂寄せの範囲']], wlDemon: ['talent_mastery', 0.1, '%', ['燈妖傷害', 'Demon Damage', '提灯妖ダメージ']],
  wlBeam: ['talent_mastery', 0.1, '%', ['幽光傷害', 'Beam Damage', '幽光ダメージ']], wlShard: ['icon_wave_mastery', 2, 'n', ['碎鏡數量', 'Mirror Shards', '破片の数']], wlHand: ['talent_reach', 0.12, '%', ['鬼手範圍', 'Hand Area', '鬼の手の範囲']],
  wlMud: ['talent_reach', 0.12, '%', ['泥淖範圍', 'Quagmire Area', '泥濘の範囲']], wlRot: ['talent_affinity', 0.03, '%', ['潰爛加深', 'Fester Power', '腐乱の強化']], wlCroc: ['talent_mastery', 0.1, '%', ['巨鱷傷害', 'Croc Damage', '巨大ワニダメージ']],
  wlLick: ['talent_mastery', 0.1, '%', ['長舌傷害', 'Tongue Damage', '長い舌ダメージ']], wlFrog: ['icon_wave_mastery', 1, 'n', ['小蛙數量', 'Froglets', '子蛙の数']], wlKing: ['talent_mastery', 0.1, '%', ['蛙王傷害', 'King Damage', '蛙王ダメージ']],
  wlPool: ['talent_head_start', 0.5, 's', ['積水時間', 'Puddle Time', '水たまり時間']], wlCloud: ['talent_mastery', 0.1, '%', ['雙雲傷害', 'Cloud Damage', '双雲ダメージ']], wlFlood: ['talent_mastery', 0.1, '%', ['泥流傷害', 'Flood Damage', '泥流ダメージ']],
});
GROW_MOVES.warlock = {
  hex: [
    { skill: 'curse', art: 'curse', base: 0.764, step: 0.809, name: ['詛咒', 'Curse', '呪い'], text: ['詛咒附近的敵人，5 秒內持續受傷', 'Curses nearby enemies, hurting them for 5 seconds', '近くの敵を呪い、5秒間傷つけ続ける'], steps: [
      ['contagion', ['蔓延', 'Contagion', '蔓延'], ['中咒的敵人倒下時，再多傳給 2 個敵人', 'When a cursed enemy falls, the curse jumps to 2 more', '呪われた敵が倒れると、さらに2体へ広がる']],
      ['hexM', ['咒爆', 'Hex Burst', '呪爆'], ['中咒的敵人倒下時會爆開', 'Cursed enemies explode when they fall', '呪われた敵は倒れる時に爆発する']],
      [41, ['邪眼', 'Evil Eye', '邪眼'], ['每第 4 次，怪堆上空睜開邪眼，看到的全部中咒', 'Every 4th cast an evil eye opens and curses all it sees', '4回ごとに群れの上で邪眼が開き、見た敵をすべて呪う']]] },
    { skill: 'voodoo', free: true, art: 17, like: 'hexM', cd: 5.6, dmg: 14, base: 0.425, step: 1.38, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['巫毒娃娃', 'Voodoo Doll', '呪いの人形'], text: ['放下娃娃 4 秒，針一扎，周圍的敵人都會痛', 'A doll for 4 seconds: each pin hurts every enemy around it', '4秒間人形を置く。針が刺さるたび周りの敵が傷つく'], steps: [
      [18, ['釘魂', 'Soul Pin', '魂縫い'], ['扎針時把敵人釘在原地一下', 'Each pin also nails enemies in place for a moment', '針が刺さるたび、敵を一瞬縫い止める']],
      [19, ['飛針', 'Needle Burst', '飛び針'], ['娃娃最後炸開，向四周射出 10 根針', 'The doll bursts at the end and shoots 10 needles', '最後に人形が弾け、周りに針を10本飛ばす']],
      [20, ['巨偶', 'Giant Idol', '巨大人形'], ['每第 2 次，巨大的娃娃從天上壓下來', 'Every 2nd cast a giant doll crashes down', '2回ごとに巨大な人形が空から落ちる']]] },
    { skill: 'papercharm', free: true, art: 21, like: 'curse', cd: 2.8, dmg: 20, base: 0.362, step: 1.38, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['飛符', 'Flying Charms', '飛び札'], text: ['丟出 3 張咒符貼在敵人身上，隨後爆開', 'Three charms stick to enemies, then explode', '3枚の札が敵に貼り付き、少しして爆発する'], steps: [
      [22, ['連符', 'Linked Charms', '連符'], ['爆開後，再飛出 2 張貼到旁邊的敵人', 'Each blast sends 2 more charms to others nearby', '爆発すると、さらに2枚が近くの敵へ飛ぶ']],
      [23, ['定身符', 'Binding Charm', '金縛り札'], ['被貼到的敵人動不了', 'Enemies with a charm cannot move', '札を貼られた敵は動けない']],
      [24, ['百符陣', 'Charm Storm', '百符陣'], ['每第 3 次，滿天咒符繞著你飛 3 秒', 'Every 3rd cast a storm of charms circles you for 3 seconds', '3回ごとに無数の札が3秒間周りを舞う']]] },
  ],
  wraith: [
    { skill: 'wraithbolt', art: 'wraithbolt', base: 1.61, step: 0.795, name: ['怨靈彈', 'Wraith Bolt', '怨霊弾'], text: ['放出怨靈，自己追著敵人撞上去炸開', 'A wraith that hunts an enemy and bursts on it', '怨霊が敵を追いかけ、ぶつかって弾ける'], steps: [
      ['grudge', ['分魂', 'Split Souls', '分霊'], ['炸開後分出 2 個小怨靈，去追別的敵人', 'Each burst splits into 2 small wraiths that hunt others', '弾けると小さな怨霊が2体生まれ、別の敵を追う']],
      ['wraithM', ['穿魂', 'Soul Pierce', '貫霊'], ['撞到敵人不會消失，再多追 2 個', 'It does not vanish, and hunts 2 more enemies', '当たっても消えず、さらに2体を追う']],
      [42, ['厲鬼', 'Vengeful Fiend', '悪霊'], ['每第 4 次，放出巨大的厲鬼到處撕咬', 'Every 4th cast unleashes a giant fiend that mauls enemies', '4回ごとに巨大な悪霊が敵を食い荒らす']]] },
    { skill: 'ghostlamp', free: true, art: 25, like: 'hundredghost', cd: 8, dmg: 12, base: 0.491, step: 1.33, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['鬼燈籠', 'Ghost Lantern', '鬼提灯'], text: ['燈籠飄向敵人，5 秒內用鬼火燒傷身邊的一切', 'A lantern drifts to enemies and burns all near it for 5 seconds', '提灯が敵へ漂い、5秒間鬼火で周りを焼く'], steps: [
      [26, ['鬼火', 'Ghost Fire', '鬼火'], ['不停向四周甩出鬼火', 'Keeps flinging ghost fires all around', '周りへ鬼火を次々と飛ばす']],
      [27, ['勾魂', 'Soul Lure', '魂寄せ'], ['敵人會被燈光勾過去，走得很慢', 'Its light draws enemies in and slows them', '灯りが敵を引き寄せ、足を遅くする']],
      [28, ['燈籠妖', 'Lantern Demon', '提灯お化け'], ['每第 2 次，燈籠妖現身，噴出一大片藍火', 'Every 2nd cast a lantern demon breathes a sea of blue fire', '2回ごとに提灯お化けが現れ、青い炎を吐く']]] },
    { skill: 'ghostmirror', free: true, art: 29, like: 'grudge', cd: 7, dmg: 16, base: 0.793, step: 1.28, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['鬼鏡', 'Ghost Mirror', '鬼鏡'], text: ['立起鬼鏡 4 秒，不停射出貫穿一整條線的幽光', 'A mirror for 4 seconds that fires piercing beams', '4秒間鏡が立ち、一直線を貫く幽光を放つ'], steps: [
      [30, ['雙鏡', 'Twin Mirrors', '双鏡'], ['另一邊再立起一面', 'A second mirror stands on the other side', '反対側にもう1枚立つ']],
      [31, ['碎鏡', 'Shattered Mirror', '砕け鏡'], ['消失時碎裂，碎片向四周飛射', 'It shatters at the end, sending shards everywhere', '消える時に砕け、破片が周りへ飛ぶ']],
      [32, ['鏡中鬼手', 'Hand Beyond', '鏡の鬼の手'], ['每第 2 次，巨大的鬼手抓住怪堆，一把捏碎', 'Every 2nd cast a giant ghost hand crushes a crowd', '2回ごとに巨大な鬼の手が群れを握りつぶす']]] },
  ],
  bog: [
    { skill: 'mire', free: true, art: 'mire', base: 1.08, step: 1.19, name: ['毒沼', 'Poison Bog', '毒沼'], text: ['在怪堆腳下放出毒沼 5 秒，踩到就受傷', 'A bog under a crowd that hurts for 5 seconds', '群れの足元に5秒間毒沼を作る'], steps: [
      ['mireM', ['泥淖', 'Quagmire', '泥濘'], ['敵人會陷進沼中央，走不太動', 'Enemies sink toward the middle and can barely move', '敵は沼の中心へ沈み、ほとんど進めない']],
      ['fester', ['潰爛', 'Fester', '腐乱'], ['沼裡的敵人多受 15% 傷害', 'Enemies in the bog take 15% more damage', '沼の中の敵は受けるダメージ +15%']],
      [43, ['巨鱷', 'Bog Crocodile', '沼の巨大ワニ'], ['每第 2 次，巨鱷從沼裡撲出來咬', 'Every 2nd bog a giant crocodile lunges out', '2回ごとに沼から巨大なワニが飛び出して噛みつく']]] },
    { skill: 'toad', free: true, art: 33, like: 'mireM', cd: 8, dmg: 22, base: 0.409, step: 1.25, ups: { dmg: 0.2, cdr: 0.05, dur: 0.8 }, name: ['毒蟾蜍', 'Poison Toad', '毒ガマ'], text: ['叫出大蟾蜍 5 秒，一直跳進怪堆裡砸', 'A big toad hops onto crowds for 5 seconds', '大きなガマが5秒間、群れへ跳んで押しつぶす'], steps: [
      [34, ['長舌', 'Long Tongue', '長い舌'], ['落地後吐出長舌，把遠處的敵人捲過來', 'After landing, its tongue yanks in a distant enemy', '着地すると長い舌で遠くの敵を巻き取る']],
      [35, ['小蛙', 'Froglets', '子蛙'], ['每次落地蹦出 2 隻小蛙，跳開後爆掉', 'Each landing drops 2 froglets that hop off and burst', '着地のたびに子蛙が2匹跳ね、弾ける']],
      [36, ['蛙王', 'Toad King', '蛙王'], ['每第 2 次，超大的蛙王從天上砸下來', 'Every 2nd cast the huge Toad King lands on a crowd', '2回ごとに巨大な蛙王が空から落ちる']]] },
    { skill: 'poisonrain', free: true, art: 37, like: 'rotmire', cd: 6.4, dmg: 9, base: 0.465, step: 1.23, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['毒雨', 'Poison Rain', '毒の雨'], text: ['毒雲追著怪堆，下 4 秒毒雨', 'A cloud follows crowds and rains poison for 4 seconds', '毒の雲が群れを追い、4秒間毒の雨を降らせる'], steps: [
      [38, ['積水', 'Puddles', '毒だまり'], ['下過雨的地方留下毒水窪', 'Leaves poison puddles where it rained', '雨の降った場所に毒の水たまりが残る']],
      [39, ['雙雲', 'Twin Clouds', '双雲'], ['一次飄出兩朵', 'Two clouds at once', '一度に2つの雲が出る']],
      [40, ['泥石流', 'Mudslide', '土石流'], ['每第 3 次，毒泥巨浪橫掃過去', 'Every 3rd cast a wave of poison mud sweeps through', '3回ごとに毒の泥の大波が押し流す']]] },
  ],
};

// ---- 瘟疫流 ----
// 這一招這一格剛放出去了嗎（冷卻突然變長）。
const justCast = id => { const s = G.skills[id]; if (!s) return false; const on = s.cd > (s.cdWas ?? 0) + 0.05; s.cdWas = s.cd; return on; };
const tickBaseBeforeGrow = wlTickBase;
wlTickBase = function () { return tickBaseBeforeGrow() * (G.grow ? BASE_DMG.curse / WL_CURSE : 1); };
const wlKillBefore = CLS_HOOK.warlock.kill;
CLS_HOOK.warlock.kill = function (e) {
  const c = G.grow && G.skills.curse && wlCursed(e) ? e.wlC : null, n = c && c.n; wlKillBefore.call(this, e); if (!c) return; const T = treeState(), { x, y } = e;
  if (grown('curse', 1)) { const seen = new Set(); for (let i = 0, m = 2 + swUp('hex', 'wlJump'); i < m; i++) { const o = nearestTo(x, y, 210 * G.st.area, seen); if (!o) break; seen.add(o); wlCurse(o, 'curse', n); if (G.wlpops.length < 40) G.wlpops.push({ spread: true, x1: x, y1: y, x2: o.x, y2: o.y, t: 0 }); } }
  if (grown('curse', 2) && !T.hexing && growRate('hexPop', 20)) later(0.1, () => { T.hexing = true; const R = 68 * G.st.area * (1 + swUp('hex', 'wlPop')); swRing(x, y, R, BASE_DMG.curse * 2.4, 'curse'); T.hexing = false; art('hexburst', x, y - 10, R * 2.1, 0.4, { gap: 0.04 }); if (growReady('hexSnd', 0.12)) SFX.play('hexburst'); });
};
function tickEvilEye() {
  const s = G.skills.curse, v = BASE_DMG.curse; if (!s || !justCast('curse')) return; s.k = (s.k || 0) + 1;
  if (!grown('curse', 3) || s.k % 4) return; const c = thickest(360, 130) || nearest(360); if (!c) return; const { x, y } = c;
  art('evileye', x, y - 54, 210, 1.05); later(0.42, () => { const R = 145 * G.st.area; swRing(x, y, R, v * 6 * (1 + swUp('hex', 'wlEye')), 'curse', o => wlCurse(o, 'curse', 2)); art('hexburst', x, y - 6, R * 1.8, 0.45); SFX.play('hexburst'); shake(5); });
}
function castDoll() {
  const s = G.skills.voodoo, v = BASE_DMG.voodoo, e = thickest(320, 100) || nearest(320);
  if (!e) return;
  growList('dolls').push({ x: e.x, y: e.y, r: 105 * swArea('voodoo'), t: 0, dur: 4, jab: 0.35, at: -9 });
  if (grown('voodoo', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) later(0.5, () => { const c = thickest(330, 140) || nearest(330); if (!c) return; const { x, y } = c; art('doll', x, y + 30, 190, 0.36); later(0.35, () => { const R = 140 * swArea('voodoo'); swRing(x, y, R, v * 4.5 * (1 + swUp('hex', 'wlIdol')), 'voodoo', o => stunEnemy(o, 0.7)); growList('idols').push({ x, y: y + 34, t: 0, dur: 0.65 }); art('hexburst', x, y, R * 2, 0.45); SFX.play('quake'); shake(7); }); });
  SFX.play('curse'); s.cd = cooldown('voodoo'); faceTo(e);
}
function tickDolls(dt) {
  const v = BASE_DMG.voodoo; for (const b of treeState().idols || []) b.t += dt; if (treeState().idols) treeState().idols = treeState().idols.filter(b => b.t < b.dur);
  if (!G.skills.voodoo) return;
  swLive(treeState(), 'dolls', dt, d => {
    if (swEvery(d, 'jab', 0.6, dt)) { d.at = G.t; swRing(d.x, d.y, d.r, v, 'voodoo', e => { addParts(e.x, e.y - (e.h || 40) * 0.5, 2, '#d8a8ff', 90, 0.25, 4); if (grown('voodoo', 1)) stunEnemy(e, 0.25 + swUp('hex', 'wlPin')); }); if (growReady('pinSnd', 0.3)) SFX.play('stab'); }
    if (d.t < d.dur) return; art('hexburst', d.x, d.y - 14, 120, 0.35);
    if (grown('voodoo', 2)) for (let i = 0, n = 10 + swUp('hex', 'wlNeed'); i < n; i++) treeShot('g_needle', d.x, d.y, i / n * TAU, { id: 'voodoo', dmg: v * 1.1, left: 260, speed: 560, w: 22, max: 4, size: 56 });
  });
}
const addCharm = (e, x, y, k, child) => { const L = growList('charms'); if (L.length < 30) { L.push({ e, x0: x, y0: y, x, y, k, child, t: 0, dur: 0.95 }); e.charmAt = G.t; } };
function castCharms() {
  const s = G.skills.papercharm, P = G.P, foes = shuffled(foesNear(340));
  if (!foes.length) return;
  const n = 3 + (s.b.count || 0); for (let i = 0; i < Math.min(n, foes.length); i++) addCharm(foes[i], P.x, P.y - 24, 1);
  if (grown('papercharm', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) treeState().papers = { t: 0, dur: 3 + swUp('hex', 'wlPaper'), r: 135 * G.st.area, tick: 0.2 };
  SFX.play('talisman'); s.cd = cooldown('papercharm'); faceTo(foes[0]);
}
function tickCharms(dt) {
  const T = treeState(), P = G.P, v = BASE_DMG.papercharm; if (!G.skills.papercharm) return;
  swLive(T, 'charms', dt, c => {
    const e = c.e, k = Math.min(1, c.t / 0.22); if (!e.dead) { c.tx = e.x; c.ty = e.y - (e.h || 44) * 0.55; } c.x = c.x0 + ((c.tx ?? c.x0) - c.x0) * k; c.y = c.y0 + ((c.ty ?? c.y0) - c.y0) * k; c.ang = Math.atan2((c.ty ?? c.y0) - c.y0, (c.tx ?? c.x0) - c.x0);
    if (k === 1 && !c.on) { c.on = true; if (grown('papercharm', 2) && !e.dead) stunEnemy(e, 0.75 + swUp('hex', 'wlBind')); }
    if (c.t < c.dur) return; const R = 60 * G.st.area * (c.child ? 0.8 : 1), x = c.x, y = c.y + 20; swRing(x, y, R, v * c.k, 'papercharm'); art('hexburst', x, y - 14, R * 2.1, 0.36, { gap: 0.03 }); if (growReady('charmSnd', 0.1)) SFX.play('hexburst');
    if (grown('papercharm', 1) && !c.child) { const seen = new Set([e]); for (let i = 0, m = 2 + swUp('hex', 'wlLink'); i < m; i++) { const o = nearestTo(x, y, 190, seen); if (!o) break; seen.add(o); addCharm(o, x, y - 20, 0.5, true); } }
  });
  const o = T.papers; if (!o) return; if ((o.t += dt) >= o.dur) { T.papers = null; return; } if (swEvery(o, 'tick', 0.3, dt)) swRing(P.x, P.y, o.r, v * 0.5, 'papercharm');
}

// ---- 怨靈流 ----
const boltBeforeGrow = wlBolt;
wlBolt = function (...a) { boltBeforeGrow(...a); if (G.grow && G.skills.wraithbolt && a[3] !== 'mini' && grown('wraithbolt', 2)) G.wlbolts.at(-1).hits += 2 + swUp('wraith', 'wlThru'); };
const boltHitBeforeGrow = wlBoltHit;
wlBoltHit = function (b, e) {
  boltHitBeforeGrow(b, e); if (!G.grow || b.kind === 'mini' || !G.skills.wraithbolt) return; const v = BASE_DMG.wraithbolt;
  art('bluefire', e.x, e.y - 14, 105 * swArea('wraithbolt'), 0.34, { gap: 0.04 });
  if (grown('wraithbolt', 1)) for (const d of [-1.2, 1.2]) G.wlbolts.push({ x: e.x, y: e.y - 10, ang: b.ang + d, kind: 'mini', target: null, hits: 1, t: 0, life: 2, hit: new Set([e]), v: 380, base: v * 0.4 * (1 + swUp('wraith', 'wlMini')), id: 'wraithbolt' });
};
function tickFiend(dt) {
  const s = G.skills.wraithbolt, P = G.P, v = BASE_DMG.wraithbolt; if (!s) return;
  if (justCast('wraithbolt') && (s.k = (s.k || 0) + 1) % 4 === 0 && grown('wraithbolt', 3)) { const e = nearest(400); growList('fiends').push({ x: P.x, y: P.y, ang: e ? Math.atan2(e.y - P.y, e.x - P.x) : 0, t: 0, dur: 3, hit: new Map() }); SFX.play('ghostgate'); shake(3); }
  swLive(treeState(), 'fiends', dt, f => bzChase(f, dt, 260, 48, 0.45, e => { growHit(e, v * 0.9 * (1 + swUp('wraith', 'wlOni')), 'wraithbolt'); if (growReady('fiendSnd', 0.3)) SFX.play('wraith'); }));
}
// 先挑離主角遠一點的敵人，才不會整個疊在主角身上。
const awayFoe = (x, y) => { const P = G.P, L = foesNear(320).filter(e => farOf(e, P.x, P.y) > 85); return L.length ? L.reduce((a, b) => farOf(b, x, y) < farOf(a, x, y) ? b : a) : nearestTo(x, y, 400); };
function castLamp() {
  const s = G.skills.ghostlamp, P = G.P, e = nearest(360);
  if (!e) return;
  s.k = (s.k || 0) + 1; growList('lamps').push({ x: P.x, y: P.y, t: 0, dur: 5 + (s.b.dur || 0), tick: 0.3, wisp: 0.6, lure: 0.2 });
  if (grown('ghostlamp', 3) && s.k % 2 === 0) later(0.7, () => { const P = G.P, c = thickest(330, 120) || nearest(330); if (!c) return; const a = Math.atan2(c.y - P.y, c.x - P.x); growList('lampdemons').push({ x: P.x + Math.cos(a) * 46, y: P.y + Math.sin(a) * 46, ang: a, t: 0, dur: 1.7, tick: 0.3 }); SFX.play('roar'); shake(4); });
  SFX.play('ghostgate'); s.cd = cooldown('ghostlamp'); faceTo(e);
}
function tickLamps(dt) {
  const T = treeState(), v = BASE_DMG.ghostlamp; if (!G.skills.ghostlamp) return;
  swLive(T, 'lamps', dt, l => {
    const e = awayFoe(l.x, l.y); if (e && farOf(e, l.x, l.y) > 20) { const a = Math.atan2(e.y - l.y, e.x - l.x); l.x += Math.cos(a) * 95 * dt; l.y += Math.sin(a) * 95 * dt; }
    if (swEvery(l, 'tick', 0.45, dt)) swRing(l.x, l.y, 92 * G.st.area, v * 0.8, 'ghostlamp');
    if (grown('ghostlamp', 1) && swEvery(l, 'wisp', 0.75, dt)) for (let i = 0, n = 3 + swUp('wraith', 'wlWisp'); i < n; i++) treeShot('g_wflame', l.x, l.y, l.t * 1.7 + i / n * TAU, { id: 'ghostlamp', dmg: v * 0.8, left: 230, speed: 330, w: 24, max: 2, size: 38, up: true });
    if (grown('ghostlamp', 2) && swEvery(l, 'lure', 0.35, dt)) { const R = 170 * G.st.area * (1 + swUp('wraith', 'wlLure')); for (const o of G.enemies) if (!o.dead && !o.under && farOf(o, l.x, l.y) < R) { wlSlow(o, 0.5, 0.5); pullTo(o, l.x, l.y, 0.35); } }
  });
  swLive(T, 'lampdemons', dt, d => {
    if (d.t < 0.25 || !swEvery(d, 'tick', 0.2, dt)) return; const L = 270 * G.st.area;
    for (const e of [...G.enemies]) { const dx = e.x - d.x, dy = e.y - d.y, r = Math.hypot(dx, dy); if (e.dead || e.under || r > L + e.r || r > 40 && angleDiff(Math.atan2(dy, dx), d.ang) > 0.62) continue; growHit(e, v * 1.1 * (1 + swUp('wraith', 'wlDemon')), 'ghostlamp'); }
    for (const [q, o] of [[0.34, 0], [0.62, 0.22], [0.62, -0.22], [0.92, 0.36], [0.92, -0.02], [0.92, -0.4]]) art('bluefire', d.x + Math.cos(d.ang + o) * L * q, d.y + Math.sin(d.ang + o) * L * q - 10, 62 + q * 66, 0.3); if (growReady('lampSnd', 0.4)) SFX.play('fireboom');
  });
}
function castMirror() {
  const s = G.skills.ghostmirror, P = G.P, v = BASE_DMG.ghostmirror, e = nearest(360);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x) + 1.1, dur = 4 + (s.b.dur || 0); for (const d of grown('ghostmirror', 1) ? [0, Math.PI] : [0]) growList('mirrors').push({ x: P.x + Math.cos(a + d) * 72, y: P.y + Math.sin(a + d) * 62, k: d ? 1 + swUp('wraith', 'wlBeam') : 1, t: 0, dur, shot: d ? 0.55 : 0.25 });
  if (grown('ghostmirror', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) later(0.6, () => { const c = thickest(330, 140) || nearest(330); if (!c) return; const { x, y } = c, R = 130 * G.st.area * (1 + swUp('wraith', 'wlHand')); art('ghosthand', x, y + 40, 240, 1.05, { stand: true }); for (const o of G.enemies) if (!o.dead && !o.under && farOf(o, x, y) < R * 1.4) pullTo(o, x, y, 0.5); later(0.55, () => { swRing(x, y, R, v * 5, 'ghostmirror', o => stunEnemy(o, 0.6)); art('bluefire', x, y - 8, R * 1.7, 0.45); SFX.play('riftboom'); shake(7); }); });
  SFX.play('wraith'); s.cd = cooldown('ghostmirror'); faceTo(e);
}
function tickMirrors(dt) {
  const T = treeState(), v = BASE_DMG.ghostmirror; for (const g of T.glints || []) g.t += dt; if (T.glints) T.glints = T.glints.filter(g => g.t < g.dur);
  if (!G.skills.ghostmirror) return;
  swLive(T, 'mirrors', dt, m => {
    if (swEvery(m, 'shot', 0.62, dt)) { const e = nearestTo(m.x, m.y, 360); if (!e) m.shot = 0.15; else { const L = 390, a = Math.atan2(e.y - m.y, e.x - m.x), x = m.x + Math.cos(a) * L, y = m.y + Math.sin(a) * L; for (const o of [...G.enemies]) if (!o.dead && !o.under && nearLine(o, m.x, m.y, x, y) <= 20 * G.st.area + o.r) growHit(o, v * m.k, 'ghostmirror'); growList('glints').push({ x: m.x, y: m.y - 30, ang: a, len: L, t: 0, dur: 0.28 }); if (growReady('mirSnd', 0.2)) SFX.play('beam'); } }
    if (m.t < m.dur) return; art('bluefire', m.x, m.y - 24, 110, 0.35);
    if (grown('ghostmirror', 2)) for (let i = 0, n = 10 + swUp('wraith', 'wlShard'); i < n; i++) treeShot('g_glass', m.x, m.y, i / n * TAU, { id: 'ghostmirror', dmg: v * 0.9, left: 270, speed: 520, w: 24, max: 4, size: 48 });
  });
}

// ---- 毒沼流 ----
function tickBog(dt) {
  const s = G.skills.mire, v = BASE_DMG.mire; if (!s) return;
  if (grown('mire', 1)) for (const m of G.wlmires) if (swEvery(m, 'sink', 0.3, dt)) for (const o of wlNear(m.x, m.y, m.r * (1.15 + swUp('bog', 'wlMud')))) { wlSlow(o, 0.45, 0.5); pullTo(o, m.x, m.y, 0.25); }
  if (grown('mire', 2)) for (const m of G.wlmires) for (const o of wlNear(m.x, m.y, m.r)) wlVuln(o, 0.15 + swUp('bog', 'wlRot'), 0.5);
  if (justCast('mire') && (s.k = (s.k || 0) + 1) % 2 === 0 && grown('mire', 3)) { const m = G.wlmires.at(-1); if (!m) return; const { x, y } = m; later(0.7, () => { art('croc', x, y + 40, 250, 0.95, { stand: true }); later(0.36, () => { const R = 125 * swArea('mire'); swRing(x, y, R, v * 7 * (1 + swUp('bog', 'wlCroc')), 'mire', o => stunEnemy(o, 0.7)); art('mudsplash', x, y, R * 2, 0.45); SFX.play('trap'); shake(6); }); }); }
}
function castToad() {
  const s = G.skills.toad, P = G.P, v = BASE_DMG.toad, e = nearest(360);
  if (!e) return;
  growList('toads').push({ x: P.x, y: P.y, x0: P.x, y0: P.y, x1: P.x, y1: P.y, t: 0, dur: 5 + (s.b.dur || 0), c: 0.75, face: e.x < P.x ? -1 : 1 });
  if (grown('toad', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) later(0.6, () => { const c = thickest(330, 140) || nearest(330); if (!c) return; const { x, y } = c; growList('toadkings').push({ x, y, t: 0, dur: 1.15 }); later(0.36, () => { const R = 145 * G.st.area; swRing(x, y, R, v * 3.4 * (1 + swUp('bog', 'wlKing')), 'toad', o => stunEnemy(o, 0.8)); art('mudsplash', x, y, R * 2.1, 0.5); SFX.play('quake'); shake(8); }); });
  SFX.play('summon'); s.cd = cooldown('toad'); faceTo(e);
}
function tickToads(dt) {
  const T = treeState(), v = BASE_DMG.toad; for (const k of T.toadkings || []) k.t += dt; if (T.toadkings) T.toadkings = T.toadkings.filter(k => k.t < k.dur); for (const k of T.licks || []) k.t += dt; if (T.licks) T.licks = T.licks.filter(k => k.t < k.dur);
  if (!G.skills.toad) return;
  swLive(T, 'toads', dt, f => {   // c：這一跳的進度；0～0.45 秒在空中，之後在地上休息
    f.c += dt; if (f.c >= 0.8) { const far = shuffled(foesNear(300)).find(o => farOf(o, G.P.x, G.P.y) > 85), e = far || nearestTo(f.x, f.y, 320); if (e) { f.c = 0; f.x0 = f.x; f.y0 = f.y; const d = farOf(e, f.x, f.y), k = Math.min(1, 210 / (d || 1)); f.x1 = f.x + (e.x - f.x) * k; f.y1 = f.y + (e.y - f.y) * k; f.face = f.x1 < f.x0 ? -1 : 1; f.air = true; } else f.c = 0.6; }
    const k = Math.min(1, f.c / 0.45); if (f.air) { f.x = f.x0 + (f.x1 - f.x0) * k; f.y = f.y0 + (f.y1 - f.y0) * k; } if (k < 1 || !f.air) return; f.air = false;
    const R = 74 * G.st.area; swRing(f.x, f.y, R, v, 'toad'); art('mudsplash', f.x, f.y, R * 2, 0.36); if (growReady('toadSnd', 0.3)) SFX.play('mire'); shake(1.5);
    if (grown('toad', 1)) { const o = foesNear(420).filter(o => { const d = farOf(o, f.x, f.y); return d > 90 && d < 280; }).sort((a, b) => b.hp - a.hp)[0]; if (o) { growList('licks').push({ x: f.x, y: f.y - 26, x1: o.x, y1: o.y - 20, t: 0, dur: 0.3 }); growHit(o, v * 1.6 * (1 + swUp('bog', 'wlLick')), 'toad'); pullTo(o, f.x, f.y, 0.5); f.face = o.x < f.x ? -1 : 1; } }
    if (grown('toad', 2)) for (let i = 0, n = 2 + swUp('bog', 'wlFrog'); i < n; i++) { const a = Math.random() * TAU; growList('froglets').push({ x0: f.x, y0: f.y, x: f.x, y: f.y, x1: f.x + Math.cos(a) * 100, y1: f.y + Math.sin(a) * 84, t: 0, dur: 0.55 }); }
  });
  swLive(T, 'froglets', dt, q => { const k = Math.min(1, q.t / q.dur); q.x = q.x0 + (q.x1 - q.x0) * k; q.y = q.y0 + (q.y1 - q.y0) * k; if (k === 1) { swRing(q.x, q.y, 50 * G.st.area, v * 0.45, 'toad'); art('mudsplash', q.x, q.y, 100 * G.st.area, 0.32); } });
}
function castRain() {
  const s = G.skills.poisonrain, P = G.P, v = BASE_DMG.poisonrain, e = thickest(340, 95) || nearest(340);
  if (!e) return;
  growList('clouds').push({ x: e.x, y: e.y, k: 1, t: 0, dur: 4, tick: 0.3, drip: 0.5 }); if (grown('poisonrain', 2)) { const o = foesNear(340).sort((a, b) => farOf(b, e.x, e.y) - farOf(a, e.x, e.y))[0] || e; growList('clouds').push({ x: o.x, y: o.y, k: 1 + swUp('bog', 'wlCloud'), far: true, t: 0, dur: 4, tick: 0.45, drip: 0.7 }); }
  if (grown('poisonrain', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) { const a = Math.atan2(e.y - P.y, e.x - P.x), n = 5; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 66; addRunner('mudwave', 'poisonrain', P.x - Math.cos(a) * 150 - Math.sin(a) * o, P.y - Math.sin(a) * 150 + Math.cos(a) * o, a, { v: v * 7 * (1 + swUp('bog', 'wlFlood')), sp: 380, dur: 1.35, r: 46, push: 60, size: 128 }); } SFX.play('mire'); shake(5); }
  SFX.play('mire'); s.cd = cooldown('poisonrain'); faceTo(e);
}
const tickRains = dt => G.skills.poisonrain && swLive(treeState(), 'clouds', dt, c => {
  const v = BASE_DMG.poisonrain, e = nearestTo(c.x, c.y, 300); if (e) { const d = farOf(e, c.x, c.y); if (d > 12) { c.x += (e.x - c.x) / d * 85 * dt; c.y += (e.y - c.y) / d * 85 * dt; } }
  const R = 88 * swArea('poisonrain'); if (swEvery(c, 'tick', 0.4, dt)) swRing(c.x, c.y, R, v * c.k, 'poisonrain');
  if (grown('poisonrain', 1) && swEvery(c, 'drip', 0.9, dt)) addFire('poisonrain', c.x, c.y, R * 0.7, v * 0.45, 2.2 + swUp('bog', 'wlPool'));
});

GROW_HOOK.warlock = {
  before() {},
  after(dt) {
    const S = G.skills;
    if (S.voodoo?.cd <= 0) castDoll();
    if (S.papercharm?.cd <= 0) castCharms();
    if (S.ghostlamp?.cd <= 0) castLamp();
    if (S.ghostmirror?.cd <= 0) castMirror();
    if (S.toad?.cd <= 0) castToad();
    if (S.poisonrain?.cd <= 0) castRain();
    tickEvilEye(); tickDolls(dt); tickCharms(dt); tickFiend(dt); tickLamps(dt); tickMirrors(dt); tickBog(dt); tickToads(dt); tickRains(dt); tickBurns(dt); tickRunners(dt);
  },
};
// 一端固定在 x、y，往 ang 的方向拉長的東西（光束、舌頭、電弧）。
function growBar(name, x, y, ang, len, high, alpha = 1, layer = ctx.output) { const [i, w, h] = growArtNow().one[name]; if (alpha > 0) layer.push(['cell', turned(x, y, ang, 1, 1), Math.min(1, alpha), 8, [0, -high / 2, len, high], [i * 224 + (224 - w) / 2, 2016 + (224 - h) / 2, w, h], -1]); }
GROW_ART.warlock = {
  sheet: { evileye: [0, 0.755, .5], hexburst: [1, 0.84, .5], raincloud: [2, 0.885], fiend: [3, 0.872, .5], lamp: [4, 0.919, .5], lampdemon: [5, 0.919], bluefire: [6, 0.833, .5], ghosthand: [7, 0.922], frog: [8, 0.818], croc: [9, 0.895], mudsplash: [10, 0.789, .5], mudwave: [11, 0.855, .5] },
  one: { charm: [0, 218, 81], needle: [1, 218, 59], mirror: [2, 165, 218], glass: [3, 218, 109], doll: [4, 195, 218], wflame: [5, 139, 218], tongue: [6, 218, 67], beam: [7, 218, 44], puddle: [8, 218, 116] },
  max: { hexburst: 330, bluefire: 260, mudsplash: 340, croc: 250, ghosthand: 240 }, upright: ['wflame'],
  draw(T, P, now) {
    const fade = (o, a = 5, b = 3) => Math.min(1, o.t * a, (o.dur - o.t) * b), loop = (o, n = 10) => Math.floor((now + (o.x || 0)) * n) % 6;
    for (const f of T.groundfires || []) growOne('puddle', f.x, f.y + 4, f.r * 2, { floor: true, alpha: fade(f, 5, 2) * 0.85 });
    for (const d of T.dolls || []) { const h = clamp((now - d.at) / 0.3, 0, 1); growOne('doll', d.x, d.y + 20, 92 * Math.min(1, d.t * 6), { stand: true, rot: Math.sin(h * Math.PI * 3) * 0.13 * (1 - h), alpha: Math.min(1, (d.dur - d.t) * 7) }); for (let i = 0; i < 3; i++) { const a = [-0.5, Math.PI + 0.5, -Math.PI / 2][i], q = 26 + (1 - Math.abs(Math.cos(Math.min(1, h * 1.2) * Math.PI / 2))) * 26; growOne('needle', d.x + Math.cos(a) * q, d.y - 26 + Math.sin(a) * q, 44, { rot: a + Math.PI, alpha: fade(d, 6, 7) }); } }
    for (const b of T.idols || []) growOne('doll', b.x, b.y, 190, { stand: true, alpha: Math.min(1, (b.dur - b.t) * 5) });
    if (T.papers) { const o = T.papers, al = fade(o, 4, 3); for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const a = (r ? -1 : 1) * o.t * 3.2 + i / 8 * TAU, q = o.r * (r ? 0.58 : 0.95); growOne('charm', P.x + Math.cos(a) * q, P.y - 14 + Math.sin(a) * q * 0.86, 66, { rot: a + (r ? -1 : 1) * Math.PI / 2, alpha: al }); } }
    for (const m of T.mirrors || []) growOne('mirror', m.x, m.y + 18 + Math.sin(now * 3 + m.x) * 3, 104 * Math.min(1, m.t * 6), { stand: true, alpha: Math.min(1, (m.dur - m.t) * 7) });
    for (const g of T.glints || []) growBar('beam', g.x, g.y, g.ang, g.len, 38 * (1 - g.t / g.dur * 0.6), Math.min(1, (g.dur - g.t) * 9));
    for (const l of T.lamps || []) { growCell('lamp', loop(l, 9), l.x, l.y - 44 + Math.sin(now * 3) * 4, 118, { alpha: fade(l, 6, 5) }); for (let i = 0; i < 5; i++) { const a = now * 2.4 + i / 5 * TAU, r = 84 * G.st.area; growOne('wflame', l.x + Math.cos(a) * r, l.y + Math.sin(a) * r * 0.8, 40, { alpha: fade(l, 6, 5) }); } }
    for (const d of T.lampdemons || []) growCell('lampdemon', Math.floor(now * 11) % 6, d.x, d.y + 34, 176 * Math.min(1, d.t * 5), { stand: true, flip: Math.cos(d.ang) < 0, alpha: Math.min(1, (d.dur - d.t) * 5) });
    for (const f of T.fiends || []) growCell('fiend', loop(f, 11), f.x, f.y - 24, 158, { rot: levelAng(f.ang), flipY: Math.cos(f.ang) < 0, alpha: fade(f, 6, 4) * 0.94 });
    for (const c of T.charms || []) growOne('charm', c.x, c.y, 60, { rot: c.on ? Math.PI / 2 + Math.sin(now * 40) * (c.t > 0.65 ? 0.16 : 0) : c.ang });
    const frogAt = f => f.air ? 1 + Math.min(3, Math.floor(f.c / 0.45 * 4)) : f.c < 0.55 ? 5 : 0;
    for (const f of T.toads || []) { const k = f.air ? Math.min(1, f.c / 0.45) : 1; growCell('frog', frogAt(f), f.x, f.y + 20 - Math.sin(k * Math.PI) * 70, 138, { stand: true, flip: f.face < 0, alpha: fade(f, 6, 5) }); }
    for (const q of T.froglets || []) { const k = q.t / q.dur; growCell('frog', 1 + Math.min(3, Math.floor(k * 4)), q.x, q.y + 8 - Math.sin(k * Math.PI) * 46, 50, { stand: true, flip: q.x1 < q.x0 }); }
    for (const l of T.licks || []) { const k = Math.sin(l.t / l.dur * Math.PI), dx = l.x1 - l.x, dy = l.y1 - l.y; growBar('tongue', l.x, l.y, Math.atan2(dy, dx), Math.hypot(dx, dy) * k, 17); }
    for (const k of T.toadkings || []) growCell('frog', k.t < 0.36 ? 3 : 5, k.x, k.y + 44 - Math.max(0, 1 - k.t / 0.36) * 330, 250, { stand: true, alpha: Math.min(1, k.t * 12, (k.dur - k.t) * 5) });
    for (const c of T.clouds || []) growCell('raincloud', Math.floor(now * 9 + c.x) % 3, c.x, c.y + 26, 200, { stand: true, alpha: fade(c, 5, 4) * 0.93 });
    for (const k of T.runners || []) growCell(k.key, Math.floor(now * 13) % 6, k.x, k.y - 20, k.size, { rot: levelAng(k.ang), flipY: Math.cos(k.ang) < 0, alpha: fade(k, 8, 5) });
  },
};
