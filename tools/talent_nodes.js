// 路線天賦樹的資料：節點效果的名稱與說明（中｜英｜日），以及 45 個流派三轉各用哪些節點。
// 效果本身寫在 battle_talents.js，兩邊靠節點 id 對應；說明由這裡產生，畫面不另外寫一份。
// 說明裡的 {S}：這棵樹的招式　{C}：放出這一招（光環類是命中、領域類是震盪）　{P}：這個流派的飛行物　{Z}：這個流派留在地面的東西
const NODE_TEXT = {};
`
ring|7:10|環,Ring,環|每次{C}，往四周射出 6 枚{P}|Each {C} fires 6 {P} outward in a ring|{C}のたびに、周囲へ{P}を6つ放つ
fan|10:6|扇,Fan,扇|每次{C}，再往前方扇形射出 3 枚{P}|Each {C} also fires 3 {P} forward in a fan|{C}のたびに、前方へ扇状に{P}を3つ放つ
homing|7:14|追,Seeker,追|每次{C}，多放 2 枚會自己追敵人的{P}|Each {C} releases 2 {P} that chase enemies|{C}のたびに、敵を追う{P}を2つ放つ
back|8:2|返,Rear,返|每次{C}，也往背後射出 2 枚{P}|Each {C} also fires 2 {P} behind you|{C}のたびに、背後へも{P}を2つ放つ
late|13:11|爆,Delay,爆|每次{C}，敵人的位置過一下會再炸一次|After each {C}, the target spot bursts again a moment later|{C}の少し後、敵のいた場所がもう一度爆発する
quake|6:7|震,Quake,震|每次{C}，自己腳下也震開一圈|Each {C} also sends a shock out from your feet|{C}のたびに、足元からも衝撃が広がる
zone|3:11|痕,Trail,痕|每次{C}，在敵人腳下留下{Z}|Each {C} leaves {Z} under the enemy|{C}のたびに、敵の足元に{Z}を残す
gather|10:8|引,Pull,引|每次{C}，把附近的敵人拉到一起|Each {C} drags nearby enemies together|{C}のたびに、近くの敵を一か所に引き寄せる
shove|3:3|推,Shove,推|每次{C}，把貼身的敵人推開|Each {C} pushes back enemies close to you|{C}のたびに、近くの敵を押し返す
dash|1:2|步,Dash,歩|每次{C}，往移動方向衝一小段|Each {C} dashes you a short way in your moving direction|{C}のたびに、移動方向へ短くダッシュする
guard|4:3|護,Guard,護|每次{C}，得到一層小護罩（3 秒一次）|Each {C} gives you a small barrier (every 3 s)|{C}のたびに、小さなバリアを得る（3秒に1回）
sweep|9:11|清,Clear,清|每次{C}，打掉身邊的敵方子彈|Each {C} wipes out enemy shots around you|{C}のたびに、周りの敵弾を消す
orbit|1:8|繞,Orbit,巡|每次{C}，2 枚{P}繞著自己轉一陣子|Each {C} sends 2 {P} circling around you for a while|{C}のたびに、{P}が2つ、しばらく自分の周りを回る
rain|8:12|雨,Rain,雨|每次{C}，附近 2 個敵人頭上落下爆擊|Each {C} also strikes 2 nearby enemies from above|{C}のたびに、近くの敵2体の頭上に爆撃が落ちる
third|2:6|烈,Surge,烈|每第 3 次{C}，在敵人身上引發大爆炸|Every 3rd {C} sets off a big explosion on the enemy|3回目ごとの{C}で、敵に大爆発を起こす
eight|0:11|花,Bloom,華|每第 4 次{C}，朝八個方向射出{P}|Every 4th {C} fires {P} in eight directions|4回目ごとの{C}で、八方向へ{P}を放つ
lance|7:15|貫,Lance,貫|每第 3 次{C}，射出一枚穿過整排敵人的大{P}|Every 3rd {C} fires a large {P} that passes through a whole line|3回目ごとの{C}で、敵の列を貫く大きな{P}を放つ
twice|10:3|疊,Echo,再|每第 4 次{C}，馬上再放一次|Every 4th {C} is cast again at once|4回目ごとに、{C}をすぐにもう一度放つ
gust|5:8|疾,Haste,疾|每次{C}後，跑得更快 2 秒|After each {C} you run faster for 2 s|{C}の後、2秒間足が速くなる
stun|6:2|暈,Stun,眩|{S}打中的敵人會暈一下|Enemies hit by {S} are stunned briefly|{S}が当たった敵は少しの間気絶する
slow|9:6|滯,Slow,滞|{S}打中的敵人會變慢|Enemies hit by {S} are slowed|{S}が当たった敵は動きが遅くなる
vuln|12:8|破,Breach,破|{S}打中的敵人，3 秒內更怕所有攻擊|Enemies hit by {S} take more damage from everything for 3 s|{S}が当たった敵は、3秒間すべての攻撃に弱くなる
split|7:2|裂,Split,裂|{S}打中後，裂出 2 枚小{P}|{S} splits into 2 small {P} when it hits|{S}が当たると、小さな{P}が2つ飛び散る
chain|9:7|連,Link,連|{S}打中後，會波及旁邊 2 個敵人|{S} spreads to 2 more enemies beside the one it hits|{S}が当たると、隣の敵2体にも飛び火する
mark|12:10|印,Mark,印|被{S}打中的敵人會留下印記，再挨 4 下任何攻擊就爆開|{S} marks the enemies it hits; 4 more hits of any kind make the mark explode|{S}が当たった敵に印が付き、どんな攻撃でもあと4回当たると爆発する
burn|13:6|灼,Sear,灼|{S}打中的敵人，會持續受傷 3 秒|Enemies hit by {S} keep taking damage for 3 s|{S}が当たった敵は、3秒間ダメージを受け続ける
execute|5:10|決,Finish,決|{S}直接解決快倒下的敵人，頭目除外|{S} instantly finishes enemies who are nearly down, except bosses|倒れかけの敵を{S}が即座に仕留める。ボスは除く
knock|3:7|退,Knock,退|{S}會把打中的敵人擊退|{S} knocks back the enemies it hits|{S}が当たった敵を吹き飛ばす
critblast|14:11|炸,Crit Burst,炸|{S}爆擊時，在敵人身上炸開|When {S} crits, it explodes on the enemy|{S}が会心になると、敵の上で爆発する
critshot|13:10|銳,Crit Shot,鋭|{S}爆擊時，再補一枚追蹤{P}|When {S} crits, another {P} chases an enemy|{S}が会心になると、敵を追う{P}をもう1つ放つ
kblast|11:9|燼,Ember,燼|被{S}打倒的敵人會爆開|Enemies defeated by {S} explode|{S}で倒した敵が爆発する
kshot|12:4|魂,Soul,魂|被{S}打倒的敵人，會飛出一枚追蹤{P}|Enemies defeated by {S} release a {P} that chases others|{S}で倒した敵から、他の敵を追う{P}が飛び出す
kzone|12:9|跡,Mire,跡|被{S}打倒的敵人，在原地留下{Z}|Enemies defeated by {S} leave {Z} behind|{S}で倒した敵が、その場に{Z}を残す
kheal|2:2|癒,Mend,癒|{S}每打倒 10 個敵人，回復一點生命|Every 10 enemies defeated by {S} heal you a little|{S}で敵を10体倒すたびに、HPが少し回復する
kfast|10:5|促,Quicken,促|{S}打倒敵人後，下一次會更快|After {S} defeats an enemy, the next one comes sooner|{S}で敵を倒すと、次が早くなる
kpull|10:12|聚,Collapse,集|被{S}打倒的敵人，會把旁邊的敵人吸過來|Enemies defeated by {S} suck in the ones beside them|{S}で倒した敵が、隣の敵を吸い寄せる
wide|0:3|廣,Reach,広|{S}的範圍更大|{S} covers a larger area|{S}の範囲が広がる
far|7:4|遠,Far,遠|{S}打得更遠，也多打 2 個敵人|{S} reaches farther and hits 2 more enemies|{S}がより遠くまで届き、さらに敵2体に当たる
more|12:11|增,More,増|{S}一次的數量變多|{S} strikes with more at once|{S}の数が増える
long|10:10|延,Last,延|{S}持續得更久|{S} lasts longer|{S}がより長く続く
pierce|0:6|穿,Pierce,穿|{S}可以多穿過 1 個敵人|{S} passes through 1 more enemy|{S}がさらに敵を1体貫く
heavy|3:15|重,Heavy,重|{S}放得比較慢，但每下更重|{S} comes slower but hits harder|{S}は遅くなるが、一撃が重くなる
quick|2:5|速,Rapid,速|{S}放得更快，但每下比較輕|{S} comes faster but hits lighter|{S}は速くなるが、一撃が軽くなる
strong|6:14|強,Mighty,強|{S}更痛，但自己跑得慢一點|{S} hits harder, but you move a bit slower|{S}が強くなるが、足が少し遅くなる
light|6:3|輕,Nimble,軽|{S}比較輕，但自己跑得更快|{S} hits lighter, but you move faster|{S}は軽くなるが、足が速くなる
storm|9:14|暴,Storm,嵐|奧義：每第 5 次{C}，全場落下 8 發爆擊|Arcana: every 5th {C} calls 8 strikes down across the field|奥義：5回目ごとの{C}で、戦場に8発の爆撃が降る
giant|6:11|巨,Titan,巨|奧義：每第 4 次{C}，射出一枚貫穿全場的巨大{P}|Arcana: every 4th {C} fires a giant {P} across the whole field|奥義：4回目ごとの{C}で、戦場を貫く巨大な{P}を放つ
nova|2:14|崩,Nova,崩|奧義：每第 5 次{C}，放出一圈大震波，震暈敵人|Arcana: every 5th {C} releases a huge shockwave that stuns|奥義：5回目ごとの{C}で、敵を気絶させる大きな衝撃波を放つ
swarm|14:12|群,Swarm,群|奧義：每第 4 次{C}，放出 8 枚追蹤{P}|Arcana: every 4th {C} releases 8 {P} that chase enemies|奥義：4回目ごとの{C}で、敵を追う{P}を8つ放つ
b_shot|0:4|隨,Follow,随|新招：普攻打中敵人時，跟著放出一枚追蹤{P}|New skill: your basic attack sends out a {P} that chases enemies|新技：通常攻撃が当たると、敵を追う{P}を放つ
b_blast|13:5|焰,Spark,焔|每第 4 次普攻，在敵人身上炸開|Every 4th basic attack explodes on the enemy|4回目ごとの通常攻撃が、敵の上で爆発する
b_zone|13:8|刻,Carve,刻|每第 5 次普攻，在地上留下{Z}|Every 5th basic attack leaves {Z} on the ground|5回目ごとの通常攻撃で、地面に{Z}を残す
b_chain|12:5|傳,Relay,伝|普攻會波及旁邊 2 個敵人|Basic attacks spread to 2 enemies beside the target|通常攻撃が隣の敵2体にも飛び火する
b_back|1:10|逆,Reverse,逆|普攻也會往背後射出一枚{P}|Basic attacks also fire a {P} behind you|通常攻撃で、背後にも{P}を1つ放つ
b_gather|3:2|牽,Drag,牽|每第 5 次普攻，把周圍的敵人拉過來|Every 5th basic attack drags nearby enemies in|5回目ごとの通常攻撃で、周囲の敵を引き寄せる
b_ring|1:7|輪,Wheel,輪|每第 6 次普攻，往四周射出 6 枚{P}|Every 6th basic attack fires 6 {P} all around|6回目ごとの通常攻撃で、周囲へ{P}を6つ放つ
b_vuln|5:2|弱,Expose,弱|普攻打中的敵人，3 秒內更怕所有攻擊|Enemies hit by basic attacks take more damage from everything for 3 s|通常攻撃が当たった敵は、3秒間すべての攻撃に弱くなる
b_fast|6:1|催,Tempo,催|每第 4 次普攻，讓所有招式都快一點|Every 4th basic attack brings all your skills a bit closer|4回目ごとの通常攻撃で、全スキルが少し早くなる
b_stun|4:15|擊,Daze,撃|每第 5 次普攻會把敵人打暈|Every 5th basic attack stuns the enemy|5回目ごとの通常攻撃で、敵を気絶させる
k_ring|5:15|散,Scatter,散|每打倒 10 個敵人，往四周射出 8 枚{P}|Every 10 enemies defeated fires 8 {P} all around|敵を10体倒すたびに、周囲へ{P}を8つ放つ
k_quake|2:8|撼,Tremor,撼|每打倒 20 個敵人，放出一圈大震波|Every 20 enemies defeated releases a big shockwave|敵を20体倒すたびに、大きな衝撃波を放つ
k_guard|4:1|壁,Wall,壁|每打倒 12 個敵人，得到一層小護罩|Every 12 enemies defeated gives you a small barrier|敵を12体倒すたびに、小さなバリアを得る
k_dash|2:11|獵,Hunt,狩|每打倒 8 個敵人，往移動方向衝一小段|Every 8 enemies defeated dashes you forward|敵を8体倒すたびに、移動方向へ短くダッシュする
k_heal|2:3|吸,Drain,吸|每打倒 15 個敵人，回復一點生命|Every 15 enemies defeated heals you a little|敵を15体倒すたびに、HPが少し回復する
k_rain|11:15|落,Fall,落|每打倒 12 個敵人，3 個敵人頭上落下爆擊|Every 12 enemies defeated strikes 3 enemies from above|敵を12体倒すたびに、敵3体の頭上に爆撃が落ちる
k_fast|10:11|興,Thrill,興|每打倒 10 個敵人，讓所有招式都快一點|Every 10 enemies defeated brings all your skills closer|敵を10体倒すたびに、全スキルが少し早くなる
k_magnet|8:8|收,Harvest,収|每打倒 40 個敵人，把全場的經驗和金幣吸過來|Every 40 enemies defeated pulls in all EXP and gold on the field|敵を40体倒すたびに、戦場の経験値とゴールドを引き寄せる
k_zone|5:5|殘,Remnant,残|每打倒 5 個敵人，最後一個在原地留下{Z}|Every 5th enemy defeated leaves {Z} behind|5体目ごとに倒した敵が、その場に{Z}を残す
h_push|4:2|彈,Repel,弾|受傷時，把周圍的敵人震開（3 秒一次）|When hurt, throw back the enemies around you (every 3 s)|傷を受けると、周囲の敵を弾き飛ばす（3秒に1回）
h_ring|3:10|棘,Thorn,棘|受傷時，往四周射出 8 枚{P}（3 秒一次）|When hurt, fire 8 {P} all around (every 3 s)|傷を受けると、周囲へ{P}を8つ放つ（3秒に1回）
h_run|1:11|避,Escape,避|受傷後，跑得更快 2 秒|After being hurt, run faster for 2 s|傷を受けた後、2秒間足が速くなる
h_zone|12:7|血,Spill,血|受傷時，在腳下留下{Z}（3 秒一次）|When hurt, leave {Z} at your feet (every 3 s)|傷を受けると、足元に{Z}を残す（3秒に1回）
h_safe|5:9|影,Shade,影|受傷後，1 秒內不會再受傷（8 秒一次）|After being hurt, you cannot be hurt again for 1 s (every 8 s)|傷を受けた後、1秒間はダメージを受けない（8秒に1回）
h_stun|6:9|嚇,Startle,驚|受傷時，身邊的敵人會暈一下（5 秒一次）|When hurt, enemies close to you are stunned (every 5 s)|傷を受けると、近くの敵が気絶する（5秒に1回）
crowd|6:10|圍,Besiege,囲|身邊超過 6 個敵人時，每 4 秒震開他們|With more than 6 enemies close, blast them away every 4 s|近くに敵が7体以上いると、4秒ごとに吹き飛ばす
low|0:9|怒,Fury,怒|生命低於四成時，每 3 秒往四周射出{P}|Below 40% HP, fire {P} all around every 3 s|HPが4割を下回ると、3秒ごとに周囲へ{P}を放つ
m_zone|2:12|行,Stride,行|移動時，走過的地方留下{Z}|Moving leaves {Z} along your path|移動すると、通った跡に{Z}を残す
m_shot|7:1|曳,Wake,曳|移動時，不斷往背後射出{P}|While moving, keep firing {P} behind you|移動中、背後へ{P}を放ち続ける
m_dash|3:9|突,Rush,突|持續移動時，每 5 秒往前衝一段|While moving, dash forward every 5 s|移動し続けると、5秒ごとに前へダッシュする
m_sweep|4:9|拂,Brush,払|移動時，每 4 秒打掉身邊的敵方子彈|While moving, wipe out enemy shots around you every 4 s|移動中、4秒ごとに周りの敵弾を消す
m_hunt|7:5|尋,Seek,尋|移動時，每 2 秒放出一枚追蹤{P}|While moving, release a {P} that chases enemies every 2 s|移動中、2秒ごとに敵を追う{P}を放つ
i_guard|4:10|守,Ward,守|站著不動時，每 3 秒得到一層小護罩|While standing still, gain a small barrier every 3 s|立ち止まっていると、3秒ごとに小さなバリアを得る
i_field|10:1|靜,Calm,静|站著不動時，周圍的敵人會變慢|While standing still, enemies around you are slowed|立ち止まっていると、周囲の敵が遅くなる
i_shot|7:3|凝,Focus,凝|站著不動時，每秒射出一枚{P}|While standing still, fire a {P} every second|立ち止まっていると、毎秒{P}を放つ
i_quake|3:5|踏,Stomp,踏|站著不動時，每 3 秒震出一圈|While standing still, send out a shock every 3 s|立ち止まっていると、3秒ごとに衝撃を広げる
t_rain|7:12|降,Descend,降|每 6 秒，附近 3 個敵人頭上落下爆擊|Every 6 s, 3 nearby enemies are struck from above|6秒ごとに、近くの敵3体の頭上に爆撃が落ちる
t_orbit|1:9|旋,Spin,旋|每 8 秒，3 枚{P}繞著自己轉一陣子|Every 8 s, 3 {P} circle around you for a while|8秒ごとに、{P}が3つ、しばらく自分の周りを回る
t_sweep|4:12|淨,Purge,浄|每 7 秒，打掉身邊的敵方子彈|Every 7 s, wipe out enemy shots around you|7秒ごとに、周りの敵弾を消す
t_hunt|7:6|狙,Aim,狙|每 4 秒，朝最強壯的敵人射出一枚大{P}|Every 4 s, fire a large {P} at the toughest enemy|4秒ごとに、最も手強い敵へ大きな{P}を放つ
t_quake|6:12|鳴,Rumble,鳴|每 7 秒，自己腳下震出一圈|Every 7 s, a shock spreads from your feet|7秒ごとに、足元から衝撃が広がる
t_gather|10:7|渦,Vortex,渦|每 7 秒，把周圍的敵人拉成一團|Every 7 s, drag the enemies around you together|7秒ごとに、周囲の敵を一か所に集める
u_storm|9:12|劫,Tempest,災|奧義：每 12 秒，全場落下 10 發爆擊|Arcana: every 12 s, 10 strikes fall across the field|奥義：12秒ごとに、戦場へ10発の爆撃が降る
u_army|5:12|衛,Escort,衛|奧義：3 枚{P}永遠繞著自己轉|Arcana: 3 {P} circle around you forever|奥義：{P}が3つ、ずっと自分の周りを回り続ける
u_spree|11:2|戮,Rampage,屠|奧義：每打倒 50 個敵人，放出一圈巨大震波，震暈敵人|Arcana: every 50 enemies defeated releases an enormous stunning shockwave|奥義：敵を50体倒すたびに、敵を気絶させる巨大な衝撃波を放つ
u_time|9:5|凍,Freeze,凍|奧義：每 14 秒，讓周圍的敵人停住 1.5 秒|Arcana: every 14 s, freeze the enemies around you for 1.5 s|奥義：14秒ごとに、周囲の敵を1.5秒止める
u_echo|10:15|幻,Mirage,幻|奧義：每第 8 次普攻，朝八個方向射出大{P}|Arcana: every 8th basic attack fires large {P} in eight directions|奥義：8回目ごとの通常攻撃で、八方向へ大きな{P}を放つ
u_blink|1:14|閃,Flash,閃|奧義：每 6 秒往移動方向長衝一段，沿路全部砍到|Arcana: every 6 s, make a long dash that cuts everything on its path|奥義：6秒ごとに移動方向へ長くダッシュし、道中の敵をすべて斬る
extra|0:12|魄,Undying,魄|奧義：每一局一次，受到致命傷時不會倒下，回復 40% 生命|Arcana: once per run, a fatal blow leaves you standing with 40% HP|奥義：1戦に1回、致命傷を受けても倒れず、HPが40%回復する
`.trim().split('\n').forEach(l => {
  const [id, icon, names, ...text] = l.split('|'); NODE_TEXT[id] = { icon: 'fx:' + icon, names: names.split(','), text };
});

// 每種打法：依序想要的節點，最後面 | 之後是奧義。
const PATHS = {}, PATH_NAMES = {};
`
multi 連發,Barrage,連射 more fan homing split critshot ring back kshot twice eight chain | swarm giant
blast 爆破,Explosion,爆破 late kblast critblast mark third rain quake wide far chain kpull | storm nova
ground 地面,Ground,地面 zone long kzone burn slow wide far late rain gather kpull | storm nova
control 控場,Control,制圧 gather stun slow vuln kpull shove knock zone quake third | nova storm
hunt 收割,Harvest,刈取り execute kfast vuln kshot critshot mark chain lance burn kheal | giant swarm
roam 遊走,Roaming,遊撃 dash gust back ring sweep kfast orbit kshot homing kheal | swarm giant
guard 防守,Defense,防御 guard sweep shove kheal orbit quake knock slow stun ring | nova storm
heavy 重擊,Heavy blows,重撃 third lance critblast pierce wide far knock vuln stun quake mark | giant nova
b 普攻強化,Basic attacks,通常攻撃 b_blast b_chain b_back b_vuln b_ring b_fast b_zone b_gather b_stun t_hunt | u_echo u_storm
k 連殺,Killing spree,連続撃破 k_ring k_fast k_zone k_rain k_quake k_heal k_magnet k_dash k_guard b_vuln | u_spree u_echo
h 承傷反擊,Taking hits,被弾反撃 h_push h_ring h_stun h_zone h_safe low crowd k_guard k_heal h_run | u_time u_spree
m 遊走,On the move,遊撃 m_zone m_shot m_dash h_run m_hunt m_sweep k_dash h_safe t_orbit k_magnet | u_blink u_army
i 站定,Standing firm,不動 i_guard i_shot i_field i_quake t_hunt crowd t_rain h_push t_sweep low | u_army u_time
t 定時發動,Timed bursts,時限発動 t_rain t_orbit t_gather t_quake t_hunt t_sweep k_rain b_gather b_zone m_hunt | u_storm u_time
`.trim().split('\n').forEach(l => {
  const [head, ends] = l.split(' | '), parts = head.split(' '), key = parts.shift(), names = head.match(/^\S+ ([^,]+),([^,]+),(\S+)/);
  PATH_NAMES[key] = names.slice(1); PATHS[key] = { ids: head.slice(names[0].length + 1).split(' '), ends: ends.split(' ') };
});

const ART = {   // 飛行物的名字
  wave: ['劍氣', 'sword waves', '剣気'], arrow: ['箭', 'arrows', '矢'], wind: ['風箭', 'wind arrows', '風の矢'], heavy: ['重箭', 'heavy arrows', '重い矢'], fire: ['火球', 'fireballs', '火球'], shard2: ['冰晶', 'crystals', '結晶'],
  orbt: ['氣彈', 'energy orbs', '気弾'], orbg: ['光彈', 'light orbs', '光弾'], dagger: ['飛刀', 'knives', '飛刀'], katana: ['飛劍', 'flying swords', '飛剣'], axe: ['飛斧', 'axes', '飛斧'], spear: ['骨矛', 'bone spears', '骨の槍'],
  shard: ['骨片', 'bone shards', '骨片'], hammer: ['光錘', 'hammers', '光の槌'], glove: ['拳影', 'phantom fists', '拳影'], spike: ['鋼刺', 'steel spikes', '鋼の棘'], wisp: ['小怨靈', 'wisps', '小さな怨霊'], hook: ['鉤刃', 'hooks', '鉤刃'],
  coin: ['金幣', 'coins', 'コイン'], bullet: ['子彈', 'bullets', '弾丸'], teal: ['魔刃', 'magic blades', '魔刃'], crimson: ['赤刃', 'crimson blades', '赤刃'],
};
const FLOOR = {   // 留在地面的東西
  scar: ['劍痕', 'a cut', '斬り跡'], crack: ['裂痕', 'a crack', '亀裂'], poison: ['毒霧', 'poison mist', '毒霧'], swamp: ['毒沼', 'a poison bog', '毒沼'], holy: ['聖光', 'holy light', '聖なる光'], clock: ['時陣', 'a time ring', '時の陣'],
  hole: ['裂隙', 'a rift', '裂け目'], frost: ['寒霜', 'frost', '霜'], fire: ['火焰', 'flames', '炎'], tornado: ['小龍捲', 'a small tornado', '小さな竜巻'],
};
// 流派：飛行物 爆炸顏色 地面 ｜ 一轉 名字(中/英/日) 左 右 中 ｜ 二轉 … ｜ 三轉 …　中間是二選一的兩個，t1 的左右會各讓一格給輔助技與奧義。
const SCHOOLS = {};
`
whirl tornado:wave teal tornado | - | 風,Gale,風 b m | 嵐,Squall,嵐 ground roam
wave wave ice scar | - | 劍,Blade,剣 b k | 穹,Heaven,穹 multi heavy
wall wave holy crack | - | 盾,Shield,盾 h i | 壘,Bastion,塁 control guard
volley arrow ice scar | 羽,Feather,羽 multi roam | 翎,Quill,翎 b m | 翔,Soar,翔 multi hunt
snipe heavy ice scar | 弦,String,弦 heavy hunt | 鷹,Eagle,鷹 i b | 穹,Zenith,穹 heavy blast
rain arrow fire fire | 雨,Shower,雨 ground blast | 雲,Cloud,雲 t k | 星,Star,星 control guard
fire fire fire fire | 火,Fire,火 blast ground | 炎,Blaze,炎 k t | 陽,Sun,陽 multi blast
frost shard2 ice frost | 冰,Ice,氷 control guard | 霜,Rime,霜 h i | 雪,Snow,雪 ground control
bolt orbt violet scar | 雷,Thunder,雷 multi hunt | 電,Volt,電 b m | 霆,Storm,霆 hunt heavy
kill dagger blood scar | 刺,Stab,刺 hunt roam | 刃,Edge,刃 b k | 殺,Slayer,殺 hunt multi
venom dagger poison poison | 毒,Venom,毒 ground hunt | 蝕,Blight,蝕 t h | 牙,Fang,牙 multi ground
shade dagger violet scar | 影,Shadow,影 roam multi | 幻,Phantom,幻 m k | 夜,Night,夜 guard hunt
rapid katana ice scar | 刃,Blade,刃 multi roam | 疾,Swift,疾 b k | 千,Myriad,千 multi control
iaido katana blood scar | 居,Draw,居 heavy hunt | 拔,Unsheathe,抜 i b | 斷,Sever,断 heavy ground
sworddance katana ice scar | 舞,Dance,舞 multi guard | 繚,Whirl,繚 t m | 陣,Array,陣 control roam
stasis shard2 teal clock | 時,Time,時 control ground | 靜,Hush,静 i t | 止,Halt,止 blast control
accel shard2 holy clock | 光,Light,光 multi roam | 陰,Moment,陰 b m | 瞬,Instant,瞬 heavy hunt
rift orbt violet hole | 隙,Rift,隙 blast control | 虛,Void,虚 k h | 淵,Abyss,淵 ground control
blood axe blood crack | 血,Blood,血 hunt heavy | 赤,Crimson,赤 h k | 祭,Rite,祭 blast guard
cyclone axe fire tornado | 旋,Spin,旋 roam control | 狂,Mad,狂 m b | 斧,Axe,斧 multi roam
earth axe earth crack | 岩,Rock,岩 ground heavy | 碎,Crush,砕 t i | 戰,War,戦 control hunt
undead wisp poison poison | 屍,Corpse,屍 multi blast | 冥,Nether,冥 k t | 軍,Legion,軍 heavy control
bone spear earth crack | 骨,Bone,骨 heavy multi | 骸,Skeleton,骸 b i | 髓,Marrow,髄 blast ground
plague shard poison poison | 腐,Rot,腐 blast hunt | 朽,Decay,朽 k h | 葬,Burial,葬 ground guard
radiant orbg holy holy | 輝,Radiant,輝 guard blast | 耀,Glory,耀 h i | 曜,Dawn,曜 blast control
verdict hammer holy holy | 鎚,Hammer,鎚 heavy control | 審,Judge,審 b t | 罰,Penance,罰 heavy multi
sanct orbg holy holy | 聖,Holy,聖 ground guard | 淨,Pure,浄 i k | 佑,Bless,佑 guard control
fist glove fire crack | 拳,Fist,拳 multi heavy | 迅,Quick,迅 b m | 流,Meteor,流 roam hunt
qi orbt teal crack | 氣,Qi,気 heavy blast | 真,True,真 t b | 海,Sea,海 ground control
tremor glove earth crack | 震,Quake,震 control ground | 剛,Adamant,剛 h i | 鬥,Battle,闘 guard heavy
thorns spike earth crack | 荊,Bramble,荊 guard multi | 鐵,Iron,鉄 h k | 鋼,Steel,鋼 control blast
seism spike earth crack | 岳,Peak,岳 control heavy | 崩,Crumble,崩 t i | 隕,Impact,隕 blast heavy
lancer spike ice crack | 騎,Rider,騎 roam heavy | 馳,Gallop,馳 m b | 列,Phalanx,列 guard roam
hex wisp poison poison | 咒,Curse,呪 hunt ground | 疫,Plague,疫 k t | 疾,Pest,疾 blast hunt
wraith wisp soul poison | 靈,Spirit,霊 multi hunt | 冤,Grudge,冤 b m | 鬼,Ghost,鬼 multi control
bog wisp poison swamp | 沼,Bog,沼 ground control | 泥,Mud,泥 h t | 穢,Taint,穢 ground hunt
hook hook violet scar | 鉤,Hook,鉤 multi roam | 索,Cable,索 b k | 鎖,Shackle,鎖 multi control
trap dagger fire crack | 陷,Snare,罠 control blast | 詭,Trick,詭 i m | 機,Gadget,機 blast ground
loot coin holy scar | 金,Gold,金 hunt multi | 賭,Gamble,賭 k b | 煙,Smoke,煙 roam guard
turret bullet fire fire | 砲,Turret,砲 multi blast | 塞,Fortress,塞 i t | 軌,Rail,軌 heavy hunt
bomb bullet fire fire | 彈,Bomb,弾 blast ground | 藥,Powder,薬 t h | 轟,Boom,轟 ground heavy
wing bullet ice scar | 翼,Wing,翼 hunt roam | 僚,Wingman,僚 m b | 力,Force,力 guard multi
mblade teal violet scar | 魔,Arcane,魔 heavy multi | 雙,Twin,双 b k | 極,Aurora,極 heavy hunt
enchant crimson fire fire | 元,Element,元 blast ground | 素,Prime,素 t b | 象,Tempest,象 control ground
gsword katana violet crack | 墓,Tomb,墓 blast control | 塚,Grave,塚 k i | 紋,Rune,紋 guard ground
`.trim().split('\n').forEach(l => {
  const [head, ...tiers] = l.split(' | '), [id, art, ramp, floor] = head.split(' ');
  SCHOOLS[id] = { art: art.split(':').pop(), ramp, floor, tiers: tiers.map(t => { if (t === '-') return null; const [names, left, right] = t.split(' '); return { names: names.split(','), left, right }; }) };
});

const TREE_POS = [[0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-2, 3], [-1, 3], [1, 3], [2, 3], [-2, 4], [0, 4], [0, 4], [2, 4], [-2, 5], [-1, 5], [1, 5], [2, 5], [-1, 6], [1, 6]];
const TREE_LEFT = [1, 3, 6, 7, 10, 14, 15], TREE_RIGHT = [2, 5, 8, 9, 13, 16, 17];
// 排出一棵樹：左右兩邊輪流從各自的打法裡挑，同一個流派別轉用過的盡量不再用。
// info：{main,sup,ult,saint} 技能 id；can(node) 這一招能不能用這個節點。回傳 20 個節點 id（依 TREE_POS）。
function layTree(tier, plan, info, can, used) {
  const out = Array(20), field = tier === 2 && info.field, L = PATHS[plan.left], R = PATHS[plan.right];
  out[0] = tier === 0 ? 'main' : tier === 1 ? 'b_shot' : 'saint';
  if (tier === 0) { out[2] = 'sup'; out[18] = 'ult'; }
  const taken = new Set(out.filter(Boolean)), free = id => !taken.has(id) && can(id);
  const put = (i, list) => {
    if (out[i]) return;
    const id = list.find(k => free(k) && !used.has(k)) || list.find(free);
    if (!id) throw Error('節點不夠：' + plan.names[0] + ' ' + i);
    out[i] = id; taken.add(id);
  };
  const spare = tier === 1 ? 't_rain b_vuln k_heal m_hunt h_run i_shot t_orbit k_ring b_chain m_zone'.split(' ') : 'mark burn vuln slow orbit kshot homing ring sweep guard kheal gust zone rain chain'.split(' ');
  put(19, tier === 2 && info.revive ? ['extra'] : R.ends); put(18, L.ends);
  // 二選一放一對取捨
  const pair = tier === 1 ? ['i_shot', 'm_hunt'].every(free) && ![plan.left, plan.right].some(p => p === 'i' || p === 'm') ? ['i_shot', 'm_hunt'] : ['b_blast', 'b_ring'].every(free) && ![plan.left, plan.right].includes('b') ? ['b_blast', 'b_ring'] : ['k_guard', 'k_fast']
    : can('heavy') && !field ? (tier === 0 ? ['heavy', 'quick'] : ['strong', 'light']) : ['strong', 'light'];
  out[11] = pair[0]; out[12] = pair[1]; pair.forEach(p => taken.add(p));
  for (let n = 0; n < 7; n++) { put(TREE_LEFT[n], [...L.ids, ...spare]); put(TREE_RIGHT[n], [...R.ids, ...spare]); }
  put(4, [...(tier === 1 ? ['b_chain', 'k_heal', 't_rain'] : ['chain', 'vuln', 'burn']), ...spare]);
  out.forEach(id => used.add(id));
  return out;
}
if (typeof module !== 'undefined' && typeof G === 'undefined') module.exports = { NODE_TEXT, PATH_NAMES, PATHS, SCHOOLS, ART, FLOOR, TREE_POS, layTree };
