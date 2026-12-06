// 後綴合成的配方表（2026-12-04）。由 docs/後綴合成表.md 產生；鍵是兩個後綴的代號照字母排好後用 + 接起來。
// 效果本體在本檔下半部，以新後綴的名字為準（fz('蒸爆')）。
const FUSE = {
  'blaze+blaze': { name: '煉獄', text: '燃燒可以疊 2 層，燃燒時間 3 秒變 5 秒' },
  'frost+frost': { name: '凍結', text: '緩速中的敵人再被緩速時，凍住 1 秒（同一隻 3 秒一次）' },
  'thunder+thunder': { name: '雷暴', text: '跳電從 2 隻變 4 隻，被跳到的敵人可以再觸發一次跳電（只連一層）' },
  'execute+execute': { name: '斷罪', text: '處決的門檻從 30% 提高到 45%' },
  'hunter+hunter': { name: '屠王', text: '對小頭目與首領的傷害再 +10%；擊殺牠們後 10 秒內傷害 +15%' },
  'combo+combo': { name: '亂舞', text: '連擊加成的那一下打中後，接下來 2 次命中傷害 +25%' },
  'recoil+recoil': { name: '地裂', text: '反震範圍加倍，並造成最大生命 30% 的傷害' },
  'unyield+unyield': { name: '鋼骨', text: '不屈的門檻從 50% 提高到 65%；門檻以下每少 10% 生命，減傷再 +2%' },
  'guard+guard': { name: '聖域', text: '護盾存在時，受到的傷害 −10%；護盾量 +50%' },
  'revive+revive': { name: '輪迴', text: '甦生每場可以觸發 2 次，第二次回復量減半' },
  'gale+gale': { name: '颶風', text: '加速可以疊 2 層；加速期間每擊殺 10 隻，持續時間 +1 秒（最多 +4 秒）' },
  'sidestep+sidestep': { name: '殘影', text: '迴避後的增傷時間 3 秒變 6 秒，並讓身邊的敵人愣住 1 秒' },
  'scavenge+scavenge': { name: '引力', text: '拾取範圍再 +20%；每 15 秒自動吸一次全畫面經驗球' },
  'stride+stride': { name: '潮汐', text: '站著不動時也有一半的回復；回復溢出的部分轉成護盾（上限 10%）' },
  'greed+greed': { name: '聚寶', text: '這一場每撿 100 金幣，傷害 +1%（上限 15%）' },
  'learned+learned': { name: '宗師', text: '每升 5 級，多一次免費重抽卡片的機會' },
  'charge+charge': { name: '過載', text: '冷卻再 −3%；每放 10 次技能，下一次技能傷害 +40%' },
  'lucky+lucky': { name: '天選', text: '品階提高的機率再 +5%；提高時有 10% 機率一次跳兩階' },
  'blaze+frost': { name: '蒸爆', text: '敵人同時著火又被緩速時，受到的傷害 +15%' },
  'blaze+thunder': { name: '野火', text: '著火的敵人死亡時，火焰跳到附近 2 隻敵人身上' },
  'blaze+execute': { name: '焚盡', text: '敵人生命低於門檻時，燃燒傷害加倍' },
  'blaze+hunter': { name: '熔甲', text: '著火的頭目受到的傷害 +12%' },
  'blaze+combo': { name: '爆燃', text: '連擊加成的那一下必定點燃，而且這次燃燒的傷害 +30%' },
  'frost+thunder': { name: '冰暴', text: '被跳電打到的敵人也會緩速；跳電打緩速中的敵人傷害加倍' },
  'execute+frost': { name: '碎冰', text: '緩速中的敵人生命低於門檻時，傷害再 +15%' },
  'frost+hunter': { name: '冰獄', text: '緩速對小頭目與首領不再減半' },
  'combo+frost': { name: '霜擊', text: '連擊加成的那一下必定緩速，緩速時間 2 秒變 4 秒' },
  'execute+thunder': { name: '裁雷', text: '跳電打生命低於門檻的敵人，傷害加倍' },
  'hunter+thunder': { name: '引雷', text: '打頭目時跳電機率 10% 變 20%，跳電會再打回原目標一次' },
  'combo+thunder': { name: '連鎖', text: '連擊加成的那一下必定跳電，而且跳 4 隻' },
  'execute+hunter': { name: '斬首', text: '頭目生命低於門檻時，傷害再 +20%' },
  'combo+execute': { name: '終結', text: '連擊加成的那一下，直接擊殺生命低於門檻的普通敵人' },
  'combo+hunter': { name: '破軍', text: '打頭目時，連擊所需的命中次數減半' },
  'recoil+unyield': { name: '怒濤', text: '生命低於門檻時，反震的冷卻 4 秒變 2 秒、範圍 +50%' },
  'guard+recoil': { name: '震盾', text: '護盾被打破時，震退並暈眩身邊的敵人（不佔反震的冷卻）' },
  'recoil+revive': { name: '涅槃', text: '甦生觸發時，放出兩倍範圍的震退與暈眩，並造成最大生命 100% 的傷害' },
  'guard+unyield': { name: '堡壘', text: '生命低於門檻時，守護的冷卻 20 秒變 10 秒' },
  'revive+unyield': { name: '背水', text: '甦生觸發後，這一場剩下的時間傷害 +15%、受到的傷害 −15%' },
  'guard+revive': { name: '護命', text: '甦生觸發時無敵 2 秒，並得到 20% 的護盾' },
  'gale+sidestep': { name: '旋風', text: '迴避成功也會觸發疾風的加速' },
  'gale+scavenge': { name: '磁暴', text: '觸發加速時，把畫面上所有經驗球吸過來' },
  'gale+stride': { name: '奔流', text: '加速期間，生命回復變 3 倍' },
  'scavenge+sidestep': { name: '順手', text: '迴避成功時，吸一次 3 倍拾取範圍內的經驗球' },
  'sidestep+stride': { name: '游刃', text: '移動中迴避率 +6%' },
  'scavenge+stride': { name: '採集', text: '每撿 20 顆經驗球，回復 2% 生命' },
  'greed+learned': { name: '富學', text: '每撿 1 金幣，得到 1 點經驗' },
  'charge+greed': { name: '金律', text: '每撿 50 金幣，所有技能冷卻 −0.5 秒' },
  'greed+lucky': { name: '財運', text: '寶箱的價格 −25%' },
  'charge+learned': { name: '頓悟', text: '每次升級後 10 秒內，技能冷卻 −20%' },
  'learned+lucky': { name: '慧眼', text: '升級選卡時，有 25% 機率多一張可以選' },
  'charge+lucky': { name: '靈光', text: '施放技能有 8% 機率不進冷卻' },
  'blaze+recoil': { name: '烈震', text: '反震同時點燃被震到的敵人' },
  'blaze+unyield': { name: '餘燼', text: '自己生命低於門檻時，點燃機率 20% 變 40%' },
  'blaze+guard': { name: '炎盾', text: '護盾存在時，靠近你的敵人會著火' },
  'blaze+revive': { name: '浴火', text: '甦生觸發時，點燃畫面上所有敵人' },
  'frost+recoil': { name: '霜震', text: '反震同時讓被震到的敵人緩速' },
  'frost+unyield': { name: '凜冬', text: '自己生命低於門檻時，身邊的敵人持續緩速' },
  'frost+guard': { name: '冰甲', text: '護盾擋下攻擊時，身邊的敵人被緩速' },
  'frost+revive': { name: '冰封', text: '甦生觸發時，凍住畫面上所有敵人 3 秒（小頭目與首領 1 秒）' },
  'recoil+thunder': { name: '雷震', text: '反震時，對每隻被震到的敵人落一道雷' },
  'thunder+unyield': { name: '怒雷', text: '自己生命低於門檻時，跳電機率 10% 變 20%' },
  'guard+thunder': { name: '電網', text: '護盾被打破時，對附近 6 隻敵人放電' },
  'revive+thunder': { name: '天罰', text: '甦生觸發時，對畫面上所有敵人落雷' },
  'execute+recoil': { name: '追擊', text: '被反震暈眩的敵人視為低生命，吃得到處決加成' },
  'execute+unyield': { name: '死鬥', text: '自己生命低於門檻時，處決加成加倍' },
  'execute+guard': { name: '斬獲', text: '每擊殺 25 隻敵人，守護的冷卻 −1 秒' },
  'execute+revive': { name: '奪命', text: '甦生觸發後 8 秒內，所有敵人都視為低生命' },
  'hunter+recoil': { name: '撼王', text: '反震對小頭目與首領也有效，暈眩時間減半' },
  'hunter+unyield': { name: '抗壓', text: '場上有小頭目或首領時，受到的傷害 −12%' },
  'guard+hunter': { name: '戰利', text: '擊殺頭目時，立刻得到一次守護的護盾（不佔冷卻）' },
  'hunter+revive': { name: '宿敵', text: '甦生觸發後，對小頭目與首領的傷害 +25%，直到這場結束' },
  'combo+recoil': { name: '回敬', text: '反震觸發後，下一次命中直接得到連擊加成' },
  'combo+unyield': { name: '狂攻', text: '自己生命低於門檻時，連擊所需的命中次數 −3' },
  'combo+guard': { name: '攻守', text: '連擊加成的那一下命中時，得到 2% 的護盾' },
  'combo+revive': { name: '再起', text: '甦生觸發後 6 秒內，每次命中都有連擊加成' },
  'blaze+gale': { name: '燎原', text: '加速期間，走過的地方留下 2 秒的火痕，踩到的敵人著火' },
  'blaze+sidestep': { name: '火舞', text: '迴避成功時，點燃身邊的敵人' },
  'blaze+scavenge': { name: '薪火', text: '著火而死的敵人，經驗球直接飛向你' },
  'blaze+stride': { name: '暖流', text: '身邊每有 1 隻著火的敵人，每秒多回復 0.5 生命（上限 5）' },
  'frost+gale': { name: '霜行', text: '加速期間，身邊的敵人被緩速' },
  'frost+sidestep': { name: '冰影', text: '迴避成功時，身邊的敵人被凍住 1 秒' },
  'frost+scavenge': { name: '凝露', text: '緩速中死亡的敵人，經驗球價值 +30%' },
  'frost+stride': { name: '冰徑', text: '移動時留下 2 秒的冰面，踩上去的敵人緩速' },
  'gale+thunder': { name: '雷行', text: '加速期間，每秒對附近 1 隻敵人落雷' },
  'sidestep+thunder': { name: '電閃', text: '迴避成功時，對最近的 3 隻敵人落雷' },
  'scavenge+thunder': { name: '導電', text: '每撿 15 顆經驗球，對附近敵人放一次跳電' },
  'stride+thunder': { name: '靜電', text: '連續移動 3 秒後，下一次命中必定跳電' },
  'execute+gale': { name: '追獵', text: '用處決加成打死的敵人，算 2 次疾風的擊殺數' },
  'execute+sidestep': { name: '反殺', text: '迴避後的增傷期間，處決的門檻從 30% 提高到 45%' },
  'execute+scavenge': { name: '收割', text: '對拾取範圍內的敵人，處決加成再 +10%' },
  'execute+stride': { name: '飲血', text: '擊殺敵人回復 0.3% 生命（每秒最多 1.5%）' },
  'gale+hunter': { name: '逐王', text: '場上有小頭目或首領時，移動速度 +12%' },
  'hunter+sidestep': { name: '周旋', text: '場上有小頭目或首領時迴避攻擊，增傷效果加倍' },
  'hunter+scavenge': { name: '戰果', text: '頭目掉的經驗球與掉落物直接飛向你' },
  'hunter+stride': { name: '纏鬥', text: '場上有小頭目或首領時，踏浪的回復加倍' },
  'combo+gale': { name: '疾擊', text: '加速期間，連擊所需的命中次數減半' },
  'combo+sidestep': { name: '借勢', text: '迴避成功後，下一次命中直接得到連擊加成' },
  'combo+scavenge': { name: '拾勢', text: '每撿 5 顆經驗球，連擊計數 +1' },
  'combo+stride': { name: '步伐', text: '移動中的命中，算 2 次連擊計數' },
  'blaze+greed': { name: '熔金', text: '著火而死的敵人，有 20% 機率多掉 1 枚金幣' },
  'blaze+learned': { name: '淬鍊', text: '著火而死的敵人，給的經驗 +15%' },
  'blaze+charge': { name: '引燃', text: '每放一次技能，下一次命中必定點燃' },
  'blaze+lucky': { name: '鑄火', text: '著火而死的精英，掉落裝備的升階機率 +10%' },
  'frost+greed': { name: '冰藏', text: '緩速中死亡的敵人，有 15% 機率多掉 1 枚金幣' },
  'frost+learned': { name: '靜思', text: '身邊每有 1 隻緩速的敵人，經驗 +1%（上限 10%）' },
  'charge+frost': { name: '寒流', text: '命中緩速中的敵人，有 15% 機率讓隨機一個技能冷卻 −0.3 秒' },
  'frost+lucky': { name: '霜華', text: '緩速有 15% 機率直接凍住 1 秒' },
  'greed+thunder': { name: '雷金', text: '被跳電擊殺的敵人必掉金幣' },
  'learned+thunder': { name: '啟示', text: '每次升級時，對畫面上所有敵人落雷一次' },
  'charge+thunder': { name: '充電', text: '每次跳電，隨機一個技能冷卻 −0.2 秒' },
  'lucky+thunder': { name: '驚雷', text: '跳電有 20% 機率造成 3 倍傷害' },
  'execute+greed': { name: '懸賞', text: '擊殺頭目額外掉金幣：精英 5、小頭目 15、首領 40' },
  'execute+learned': { name: '解剖', text: '這一場每擊殺 100 隻敵人，處決加成 +1%（上限 15%）' },
  'charge+execute': { name: '速決', text: '擊殺敵人有 5% 機率讓隨機一個技能冷卻 −0.5 秒' },
  'execute+lucky': { name: '一閃', text: '對生命低於門檻的敵人，暴擊率 +15%' },
  'greed+hunter': { name: '重賞', text: '身上每有 100 金幣，對頭目的傷害 +2%（上限 20%）' },
  'hunter+learned': { name: '討伐', text: '頭目給的經驗 +50%' },
  'charge+hunter': { name: '備戰', text: '小頭目或首領出現時，所有技能冷卻立刻歸零' },
  'hunter+lucky': { name: '尋寶', text: '頭目掉的裝備，升階機率加倍' },
  'combo+greed': { name: '連財', text: '連擊加成的那一下擊殺的敵人，必掉 1 枚金幣' },
  'combo+learned': { name: '熟練', text: '每升 10 級，連擊所需的命中次數 −1（最低 5 次）' },
  'charge+combo': { name: '節拍', text: '連擊每觸發一次，所有技能冷卻 −0.3 秒' },
  'combo+lucky': { name: '僥倖', text: '每次命中有 4% 機率直接觸發連擊加成' },
  'gale+recoil': { name: '衝撞', text: '加速期間，撞到的敵人會被震退' },
  'recoil+sidestep': { name: '借力', text: '迴避成功也會觸發反震（共用冷卻）' },
  'recoil+scavenge': { name: '波及', text: '拾荒加多少拾取範圍，反震的範圍就加多少' },
  'recoil+stride': { name: '回浪', text: '反震每震到 1 隻敵人，回復 1% 生命（一次最多 8%）' },
  'gale+unyield': { name: '脫困', text: '生命掉到門檻以下時，立刻觸發一次加速（冷卻 20 秒）' },
  'sidestep+unyield': { name: '險中求', text: '生命低於門檻時，迴避率 +10%' },
  'scavenge+unyield': { name: '急救', text: '生命低於門檻時，每撿 1 顆經驗球回復 0.5% 生命' },
  'stride+unyield': { name: '韌性', text: '生命低於門檻時，踏浪的回復加倍' },
  'gale+guard': { name: '輕盾', text: '護盾存在時，移動速度 +10%' },
  'guard+sidestep': { name: '虛實', text: '迴避成功讓守護的冷卻 −2 秒' },
  'guard+scavenge': { name: '聚盾', text: '每撿 20 顆經驗球，得到 3% 的護盾' },
  'guard+stride': { name: '水幕', text: '護盾存在時，踏浪的回復加倍' },
  'gale+revive': { name: '逃生', text: '甦生觸發後，移動速度 +30%，持續 10 秒' },
  'revive+sidestep': { name: '幻身', text: '甦生觸發後 10 秒內，迴避率 +30%' },
  'revive+scavenge': { name: '回收', text: '甦生觸發時，吸全畫面的經驗球與掉落物' },
  'revive+stride': { name: '泉湧', text: '甦生觸發後 10 秒內，每秒回復 3% 生命' },
  'greed+recoil': { name: '震財', text: '被反震到的敵人 8 秒內死亡，有 30% 機率多掉 1 枚金幣' },
  'learned+recoil': { name: '借鑑', text: '反震每震到 1 隻敵人，得到 2 點經驗' },
  'charge+recoil': { name: '餘震', text: '反震觸發時，所有技能冷卻 −1 秒' },
  'lucky+recoil': { name: '重震', text: '反震有 25% 機率不進冷卻' },
  'greed+unyield': { name: '賭命', text: '生命低於門檻時，金幣 +25%' },
  'learned+unyield': { name: '磨礪', text: '生命低於門檻時，經驗 +10%' },
  'charge+unyield': { name: '急智', text: '生命低於門檻時，技能冷卻再 −10%' },
  'lucky+unyield': { name: '絕處', text: '生命低於門檻時，受到的攻擊有 12% 機率完全無效' },
  'greed+guard': { name: '金盾', text: '每撿 50 金幣，得到 3% 的護盾' },
  'guard+learned': { name: '啟蒙', text: '每次升級，得到 15% 的護盾' },
  'charge+guard': { name: '充盾', text: '守護的冷卻也吃技能冷卻縮減，並再 −4 秒' },
  'guard+lucky': { name: '厚賜', text: '守護有 25% 機率給雙倍護盾' },
  'greed+revive': { name: '贖命', text: '甦生用過後，下一次倒下時自動花 300 金幣再站起來（每場一次，錢不夠就不觸發）' },
  'learned+revive': { name: '歷劫', text: '甦生觸發後立刻升 1 級' },
  'charge+revive': { name: '重整', text: '甦生觸發時，所有技能冷卻歸零' },
  'lucky+revive': { name: '天佑', text: '甦生用過後，之後每次致命傷有 15% 機率免死' },
  'gale+greed': { name: '淘金', text: '加速期間，金幣 +40%' },
  'gale+learned': { name: '遊學', text: '加速期間，經驗 +20%' },
  'charge+gale': { name: '迅捷', text: '加速期間，技能冷卻再 −15%' },
  'gale+lucky': { name: '順風', text: '觸發加速時，有 30% 機率持續時間加倍' },
  'greed+sidestep': { name: '妙手', text: '迴避成功時，得到 5 金幣（冷卻 3 秒）' },
  'learned+sidestep': { name: '看破', text: '迴避成功時，得到 5 點經驗' },
  'charge+sidestep': { name: '反應', text: '迴避成功時，所有技能冷卻 −0.5 秒' },
  'lucky+sidestep': { name: '好運', text: '迴避率 +4%' },
  'greed+scavenge': { name: '斂財', text: '每撿 25 顆經驗球，得到 1 金幣' },
  'learned+scavenge': { name: '精讀', text: '拾荒每加 10% 拾取範圍，經驗 +0.5%' },
  'charge+scavenge': { name: '汲能', text: '每撿 15 顆經驗球，隨機一個技能冷卻 −0.5 秒' },
  'lucky+scavenge': { name: '撿漏', text: '撿經驗球有 4% 機率變成大顆的（價值 5 倍）' },
  'greed+stride': { name: '行商', text: '每走 1000 距離，得到 3 金幣' },
  'learned+stride': { name: '行路', text: '每走 1000 距離，得到 10 點經驗' },
  'charge+stride': { name: '流轉', text: '移動中，技能冷卻再 −6%' },
  'lucky+stride': { name: '福澤', text: '踏浪的回復有 10% 機率跳成 5 倍' },
};
// ---------- 後綴合成：城鎮這一邊的規則（2026-12-04）----------
// 主裝備出一個後綴、材料出一個後綴，合成表上的新後綴。裝備上記在那個後綴自己身上：{ id, p, fz: 新後綴的名字, fz2: 材料那個後綴的代號 }。
// 主裝備原本的後綴效果照舊；材料那個後綴也帶過來，但只算最低值（gearBonus 裡處理）。一件裝備只能合成成功一次。
const FUSE_RATE = [0, 0, 0, 0.30, 0.50, 0.70], FUSE_SAME = 0.15, FUSE_FAIL = 0.05, FUSE_MAX = 0.90, FUSE_STONES = 3;
function fuseOf(a, b) { return FUSE[[a, b].sort().join('+')]; }
function itemFused(it) { return itemAffixes(it).some(a => a.fz); }
function fuseCost(it) { return 200 * it.tier; }
function fuseRate(main, a, mat, b) { return Math.min(FUSE_MAX, (FUSE_RATE[mat.q] || 0) + (a === b ? FUSE_SAME : 0) + FUSE_FAIL * (main.fzFail || 0)); }
function fuseItem(main, ai, mat, mi) {
  const A = itemAffixes(main)[ai], B = mat && itemAffixes(mat)[mi];
  if (!A || !B || mat === main) return '還沒選好';
  if (itemFused(main)) return '這件已經合成過了';
  if (slotOf(mat.uid)) return '穿在身上的不能當材料';
  if (SAVE.gold < fuseCost(main)) return '金幣不夠';
  if (SAVE.stones < FUSE_STONES) return '精煉石不夠';
  const rate = fuseRate(main, A.id, mat, B.id);
  SAVE.gold -= fuseCost(main); SAVE.stones -= FUSE_STONES; eatItem(mat);
  if (Math.random() < rate) { A.fz = fuseOf(A.id, B.id).name; A.fz2 = B.id; delete main.fzFail; return 'ok'; }
  main.fzFail = (main.fzFail || 0) + 1;
  return 'fail';
}
// 被當成材料吃掉：插著的卡片退回卡片匣，不給金幣也不給精煉石。
function eatItem(it) {
  for (const c of it.cards) SAVE.cards[c] = (SAVE.cards[c] || 0) + 1;
  SAVE.bag.splice(SAVE.bag.indexOf(it), 1);
}
// ---------- 共鳴精煉（2026-12-04）----------
// 精煉時可以放進最多 3 件裝備當材料，材料和主裝備越像，共鳴越高、成功率加得越多。
// 每件材料：品階 +0／1／3／5／8／8%、同部位 +4%、每有一條相同的詞條 +3%（最多 3 條）、階級不低於主裝備 +3%。
// 合計最多 +40%，成功率最高 95%；共鳴到 25% 以上時，失敗不會退級。原本就 100% 的那幾級不需要材料。
const RESO_Q = [0, 1, 3, 5, 8, 8], RESO_SAME = 4, RESO_LINE = 3, RESO_TIER = 3, RESO_CAP = 0.40, RESO_SAFE = 0.25, RESO_RATE = 0.95, RESO_SLOTS = 3;
function resoParts(main, m) {
  const keys = new Set(main.lines.map(l => l.k)), seen = new Set();
  for (const l of m.lines) if (keys.has(l.k)) seen.add(l.k);
  return { q: RESO_Q[m.q] || 0, same: BASE_BY_ID[m.base].type === BASE_BY_ID[main.base].type ? RESO_SAME : 0, lines: Math.min(3, seen.size) * RESO_LINE, tier: m.tier >= main.tier ? RESO_TIER : 0 };
}
function resoOf(main, m) { const p = resoParts(main, m); return (p.q + p.same + p.lines + p.tier) / 100; }
function feedOk(main, m) { return !!m && m !== main && !slotOf(m.uid); }
function feedList(main, uids) { const out = []; for (const u of uids || []) { const m = findItem(u); if (feedOk(main, m) && !out.includes(m) && out.length < RESO_SLOTS) out.push(m); } return out; }
function resoSum(main, uids) { return Math.min(RESO_CAP, feedList(main, uids).reduce((a, m) => a + resoOf(main, m), 0)); }
function refineRate(it, uids) { const b = REFINE_RATE[it.refine]; return b >= 1 ? 1 : Math.min(RESO_RATE, b + resoSum(it, uids)); }
// 自動放材料：只挑沒精煉、沒插卡、沒合成、精良以下、沒穿在身上的，共鳴高的先放。
function feedAuto(main) {
  return SAVE.bag.filter(m => feedOk(main, m) && !m.refine && !m.cards.length && m.q <= 2 && !itemFused(m))
    .map(m => ({ m, v: resoOf(main, m) })).filter(o => o.v > 0).sort((a, b) => b.v - a.v || a.m.q - b.m.q).slice(0, RESO_SLOTS).map(o => o.m.uid);
}

// ---------- 後綴合成：戰鬥裡的效果 ----------
// 進地圖時 gearBonus 把身上合成過的後綴整理成 G.gear.fz（新後綴的名字 → true）。fz('蒸爆') 問有沒有這一條。
// 計時與計數都放在 afxT() 那一包裡（fzT 補上自己要的欄位）。這裡自己造成的傷害一律走 afxDamage。
const FZ_NONE = {};
function fzOn() { return !!(G && G.gear && G.gear.fzOn); }
function fz(n) { return !!((G && G.gear && G.gear.fz) || FZ_NONE)[n]; }
function fzT() {
  const T = afxT(); if (T.fzInit) return T;
  return Object.assign(T, { fzInit: true, dance: 0, kingT: 0, over: 0, overN: 0, doom: 0, rise: 0, flee: 0, phantom: 0, spring: 0, epi: 0, sideBoss: 0, escCd: 0, thiefCd: 0, comboNext: false, igniteNext: false, still: 0, staticOk: false,
    galeN: 0, galeExt: 0, galeK: 0, blood: 0, cnt: {}, dist: 0, sec: 0, pulse: 0, trailT: 0, ram: 0, grav: 15, trail: [], shPrev: 0, shHad: false, lv: 0, boss: null, cdPrev: {}, expOwed: 0, lvOwed: 0, re2: false, re3: false,
    warm: 0, calm: 0, strideLuck: 1, spKey: 0, luckE: null, noteT: {} });
}
function fzNote(text, color) { const T = fzT(), P = G.P; if (G.t - (T.noteT[text] || -9) < 1.5) return; T.noteT[text] = G.t; G.nums.push({ x: P.x, y: P.y - 84, text, color: color || '#ffe680', t: 0, loot: true }); }
function fzCount(key, add, per) { const c = fzT().cnt; c[key] = (c[key] || 0) + add; const n = Math.floor(c[key] / per); c[key] -= n * per; return n; }
function fzHeal(frac) { const P = G.P; P.hp = Math.min(G.st.maxHp, P.hp + G.st.maxHp * frac); }
function fzShield(frac, cap) { const P = G.P, mx = G.st.maxHp; P.extraShield = Math.max(P.extraShield, Math.min(mx * (cap || 0.3), P.extraShield + mx * frac)); }
function fzCdAll(x) { for (const id in G.skills) { const s = G.skills[id]; if (s && s.cd > 0) s.cd = Math.max(0, s.cd - x); } }
function fzCdOne(x) { const ids = Object.keys(G.skills).filter(id => id !== 'basic' && G.skills[id] && G.skills[id].cd > 0.1); if (ids.length) { const s = G.skills[ids[Math.floor(Math.random() * ids.length)]]; s.cd = Math.max(0, s.cd - x); } }
function fzNear(x, y, r, max, fn) { let n = 0; for (const e of G.enemies) { if (n >= max) break; if (e.dead || e.under || Math.hypot(e.x - x, e.y - y) > r + e.r) continue; n++; fn(e); } return n; }
function fzNearest(r) { const P = G.P; for (const e of G.enemies) if (!e.dead && !e.under && Math.hypot(e.x - P.x, e.y - P.y) <= r + e.r) return e; return null; }
function fzAvg() { return G.fzAvg || 20; }
// 落雷、放電：最近平均一下命中的 150%。
function fzBolt(e) { if (e.dead || e.under) return; const cy = e.y - e.h * 0.5; addBolt(e.x + rand(-30, 30), cy - 240, e.x, cy); addParts(e.x, cy, 5, '#e6d6ff', 240, 0.3, 3); afxDamage(e, fzAvg() * 1.5); }
function fzFire(e) { afxIgnite(e, fzAvg() * (afx('blaze') || AFFIX.blaze.v[0])); }
function fzLowTh() { return fz('斷罪') || (fz('反殺') && afxT().side > 0) ? 0.45 : AFFIX_LOW_HP; }
function fzForceLow(e) { return afxT().doom > 0 || (e.fzStunT > G.t && fz('追擊')); }
function fzUnyTh() { return fz('鋼骨') ? 0.65 : AFFIX_UNYIELD_HP; }
function fzSelfLow() { return G.P.hp < G.st.maxHp * fzUnyTh(); }
function fzUnyMore() { return fz('鋼骨') ? 0.02 * Math.max(0, Math.floor((fzUnyTh() - G.P.hp / G.st.maxHp) * 10)) : 0; }
function fzProc(kind, e) {
  if (!fzOn()) return 1;
  if (kind === 'thunder') return (fz('引雷') && (e.elite || e.rank) ? 2 : 1) * (fz('怒雷') && fzSelfLow() ? 2 : 1);
  return fz('餘燼') && fzSelfLow() ? 2 : 1;
}

// 跳電：從 e 跳到附近 n0 隻，各造成 v × 雷鳴的數值。depth 是第幾層（雷暴只再連一層）。
function afxChain(e, v, n0, depth) {
  const T = afxT(), cy = e.y - e.h * 0.5, pow = afx('thunder') || AFFIX.thunder.v[0];
  let n = 0;
  for (const o of G.enemies) {   // 陣列大致照離自己的距離排過，這裡只挑離被打的那隻夠近的
    if (n >= n0) break;
    if (o === e || o.dead || o.under || Math.hypot(o.x - e.x, o.y - e.y) > 180) continue;
    n++; addBolt(e.x, cy, o.x, o.y - o.h * 0.5); addParts(o.x, o.y - o.h * 0.5, 6, '#e6d6ff', 240, 0.3, 3);
    let m = 1;
    if (fz('冰暴') && o.afFrostT > 0) m *= 2;
    if (fz('裁雷') && o.hp < o.maxHp * fzLowTh()) m *= 2;
    if (fz('驚雷') && Math.random() < 0.2) m *= 3;
    afxDamage(o, v * pow * m);
    if (o.dead) { if (fz('雷金')) addGold(o.x, o.y); }
    else { if (fz('冰暴')) afxChill(o); if (!depth && fz('雷暴') && Math.random() < AFFIX_PROC.thunder) afxChain(o, v, 2, 1); }
  }
  if (!n) return;
  addParts(e.x, cy, 6, AFFIX.thunder.color, 260, 0.3, 4); if (G.t - T.zap > 0.12) { T.zap = G.t; SFX.play('pew'); }
  if (fz('引雷') && (e.elite || e.rank) && !e.dead && e.hp > v * pow) afxDamage(e, v * pow);   // 打回原目標；不讓這一下收掉牠，免得和外面那次擊殺撞在一起
  if (fz('充電')) fzCdOne(0.2);
}
// 點燃：AFFIX_BURN_TIME 秒內每秒 dps。煉獄可以疊到 2 層、時間多 2 秒。
function afxIgnite(e, dps) {
  if (e.dead || e.under || !(dps > 0)) return;
  const cy = e.y - e.h * 0.5, on = e.afBurnT > 0, deep = fz('煉獄');
  e.afBurnDps = Math.max(on ? e.afBurnDps : 0, dps);
  if (!on) { e.afBurnTick = 0.5; e.afBurnN = 1; addRing(e.x, cy, 6, 38, 0.3, AFFIX.blaze.color, 5); addParts(e.x, cy, 10, '#ffb347', 220, 0.45, 5); }
  else if (deep) e.afBurnN = 2;
  e.afBurnT = AFFIX_BURN_TIME + (deep ? 2 : 0);
}
function fzBurnMult(e) { return (e.afBurnN || 1) * (fz('焚盡') && e.hp < e.maxHp * fzLowTh() ? 2 : 1); }
// 緩速：t 秒。凍結（再被緩速就凍住）、霜華（機率凍住）；同一隻 3 秒內只會被凍一次。
function afxChill(e, t) {
  if (e.dead || e.under) return;
  const k = afx('frost') || AFFIX.frost.v[0], was = e.afFrostT > 0, cy = e.y - e.h * 0.5; t = t || AFFIX_FROST_TIME;
  if (!was) { addRing(e.x, cy, 8, 42, 0.35, AFFIX.frost.color, 4); addParts(e.x, cy, 8, '#dff4ff', 180, 0.5, 4); }
  e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, 1 - k); e.slowT = Math.max(e.slowT || 0, t); e.afFrostT = Math.max(e.afFrostT || 0, t);
  if (!e.rank && !(e.fzIceT > G.t) && ((was && fz('凍結')) || (fz('霜華') && Math.random() < 0.15))) { e.fzIceT = G.t + 3; stunEnemy(e, 1); addRing(e.x, cy, 30, 10, 0.3, '#e8f8ff', 5); }
}
// 連擊：數命中次數。回傳這一下有沒有加成。
function fzCombo(e, n) {
  if (!fzOn()) { G.afxHits = (G.afxHits || 0) + 1; if (G.afxHits <= n) return false; G.afxHits = 0; return true; }
  const T = fzT(), P = G.P;
  if (T.rise > 0) return true;
  if (T.comboNext) { T.comboNext = false; return true; }
  if (fz('僥倖') && Math.random() < 0.04) return true;
  if (fz('狂攻') && fzSelfLow()) n -= 3;
  if (fz('熟練')) n = Math.max(Math.min(n, 5), n - Math.floor(P.level / 10));
  n = Math.max(2, n);
  G.afxHits = (G.afxHits || 0) + ((fz('破軍') && (e.elite || e.rank)) || (fz('疾擊') && T.gale > 0) || (fz('步伐') && P.moving) ? 2 : 1);
  if (G.afxHits <= n) return false;
  G.afxHits = 0; return true;
}
// 這一下的傷害倍率（接在 afxHitMult 後面，所以 e.afLow 已經算好了）。
function fzHitMult(e, d, id) {
  if (!fzOn()) return 1;
  const T = fzT(), boss = e.elite || e.rank, burn = e.afBurnT > 0, cold = e.afFrostT > 0, low = e.afLow;
  let m = 1;
  if (burn && cold && fz('蒸爆')) m += 0.15;
  if (burn && boss && fz('熔甲')) m += 0.12;
  if (cold && low && fz('碎冰')) m += 0.15;
  if (boss && low && fz('斬首')) m += 0.20;
  if (fz('屠王')) m += (e.rank ? 0.10 : 0) + (T.kingT > 0 ? 0.15 : 0);
  if (T.dance > 0) { T.dance--; m += 0.25; }
  if (fz('聚寶')) m += Math.min(0.15, 0.01 * Math.floor((G.fzGold || 0) / 100));
  if (T.over > 0 && id !== 'basic' && id !== 'talent') { if (!T.overId) { T.overId = id; T.over = 0.3; } if (T.overId === id) m += 0.40; }   // 過載：只加在下一次放的那一招上
  if (G.afxReborn) m += (fz('背水') ? 0.15 : 0) + (e.rank && fz('宿敵') ? 0.25 : 0);
  if (low && fz('收割') && Math.hypot(e.x - G.P.x, e.y - G.P.y) <= G.st.pickup + e.r) m += 0.10;
  if (boss && fz('重賞')) m += Math.min(0.20, 0.02 * Math.floor(G.gold / 100));
  if (low && fz('解剖')) m += Math.min(0.15, 0.01 * Math.floor(G.kills / 100));
  if (low && fz('死鬥') && fzSelfLow()) m += afx('execute');
  if (T.sideBoss > 0 && T.side > 0) m += afx('sidestep');
  if (low && !d.crit && fz('一閃') && Math.random() < 0.15) { d.crit = true; m *= G.st.critDmg; }
  return m;
}
function fzAfterHit(e, d, combo) {
  G.fzAvg = G.fzAvg ? G.fzAvg * 0.92 + d.v * 0.08 : d.v;
  if (!fzOn()) return;
  const T = fzT(), dead = e.hp <= 0, cy = e.y - e.h * 0.5;
  if (combo) {
    if (fz('亂舞')) T.dance = 2;
    if (fz('連鎖')) afxChain(e, d.v, 4, 1);
    if (fz('攻守')) fzShield(0.02);
    if (fz('節拍')) fzCdAll(0.3);
    if (dead) { if (fz('連財')) e.fzCoin = true; }
    else {
      if (fz('爆燃')) afxIgnite(e, d.v * (afx('blaze') || AFFIX.blaze.v[0]) * 1.3);
      if (fz('霜擊')) afxChill(e, AFFIX_FROST_TIME * 2);
      if (fz('終結') && !e.elite && !e.rank && e.hp < e.maxHp * fzLowTh()) { e.hp = 0; if (fz('連財')) e.fzCoin = true; addRing(e.x, cy, 50, 6, 0.25, AFFIX.execute.color, 7); addParts(e.x, cy, 12, '#fff', 320, 0.35, 4); }
    }
  }
  if (T.igniteNext && e.hp > 0) { T.igniteNext = false; fzFire(e); }
  if (T.staticOk) { T.staticOk = false; T.still = 0; afxChain(e, d.v, fz('雷暴') ? 4 : 2, 0); }
  if (e.afFrostT > 0 && fz('寒流') && Math.random() < 0.15) fzCdOne(0.3);
}
// 受傷前的倍率（不屈之外的）。
// 絕處：這一下攻擊完全無效（不扣血、不打斷護盾回充、不觸發受傷時的效果）。
function fzVoid() { if (fz('絕處') && fzSelfLow() && Math.random() < 0.12) { fzNote('絕處', AFFIX.unyield.color); return true; } return false; }
function fzHurtMult() {
  if (!fzOn()) return 1;
  const T = fzT(), P = G.P; let m = 1;
  T.shHad = P.extraShield > 0;
  if (T.shHad && fz('聖域')) m *= 0.90;
  if (G.boss && fz('抗壓')) m *= 0.88;
  if (G.afxReborn && fz('背水')) m *= 0.85;
  return m;
}
// 反震：震退加暈眩。o.free＝不佔冷卻；o.big＝範圍倍率；o.dmg＝另外造成的傷害。
function afxRecoil(o) {
  o = o || {};
  const P = G.P, st = G.st, T = fzT(), low = fzSelfLow(), stun = afx('recoil') || AFFIX.recoil.v[0];
  if (!o.free) T.recoilCd = fz('重震') && Math.random() < 0.25 ? 0 : AFFIX_RECOIL_CD * (fz('怒濤') && low ? 0.5 : 1);
  const r = Math.min(600, AFFIX_RECOIL_R * (fz('地裂') ? 2 : 1) * (fz('怒濤') && low ? 1.5 : 1) * (fz('波及') ? 1 + afx('scavenge') : 1) * (o.big || 1));
  const dmg = (fz('地裂') ? st.maxHp * 0.3 : 0) + (o.dmg || 0);
  addRing(P.x, P.y - 10, 16, r, 0.32, AFFIX.recoil.color, 9); addRing(P.x, P.y - 10, 10, r * 0.75, 0.32, '#e8ffd8', 4); addRing(P.x, P.y - 10, 6, r * 0.5, 0.26, '#3f7d1e', 3);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + rand(-0.12, 0.12); G.parts.push({ x: P.x + Math.cos(a) * 22, y: P.y - 10 + Math.sin(a) * 22, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, color: i % 2 ? '#e8ffd8' : AFFIX.recoil.color, dur: 0.28, size: 5, t: 0 }); }
  let n = 0;
  for (const e of G.enemies.slice()) {
    if (e.dead || e.under || (e.rank && !fz('撼王'))) continue;
    const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
    if (d > r + e.r) continue;
    n++;
    if (e.rank) e.stun = Math.max(e.stun || 0, stun * 0.5);
    else { const k = d > 1 ? 1 / d : 0; e.kb = { vx: dx * k * AFFIX_RECOIL_KNOCK / 0.2, vy: dy * k * AFFIX_RECOIL_KNOCK / 0.2, t: 0.2 }; e.pull = null; stunEnemy(e, stun); }
    e.fzStunT = G.t + stun; e.fzRecoilT = G.t + 8;
    addParts(e.x, e.y - e.h * 0.5, 3, '#e8ffd8', 140, 0.25, 3);
    if (fz('烈震')) fzFire(e);
    if (fz('霜震')) afxChill(e);
    if (fz('雷震')) fzBolt(e);
    if (dmg) afxDamage(e, dmg);
  }
  if (n) { if (fz('借鑑')) T.expOwed += 2 * n; if (fz('回浪')) fzHeal(Math.min(0.08, 0.01 * n)); }
  if (fz('餘震')) fzCdAll(1);
  if (fz('回敬')) T.comboNext = true;
  shake(3); SFX.play('stomp');
}
// 守護：護盾。free＝不佔冷卻（戰利）。
function afxGuard(free) {
  const P = G.P, st = G.st, T = afxT(), v = afx('guard') || AFFIX.guard.v[0];
  if (!free) T.guardCd = Math.max(2, (AFFIX_GUARD_CD - (fz('充盾') ? 4 : 0)) * (fz('充盾') ? 1 - afx('charge') : 1) * (fz('堡壘') && fzSelfLow() ? 0.5 : 1));
  const twice = fz('厚賜') && Math.random() < 0.25;
  P.extraShield = Math.max(P.extraShield, st.maxHp * v * (fz('聖域') ? 1.5 : 1) * (twice ? 2 : 1));
  addRing(P.x, P.y - 20, 70, 30, 0.4, AFFIX.guard.color, 8, true); addRing(P.x, P.y - 20, 30, 56, 0.5, '#fff', 3, true); addParts(P.x, P.y - 24, 12, AFFIX.guard.color, 200, 0.5, 4);
  G.nums.push({ x: P.x, y: P.y - 84, text: twice ? '守護 ×2' : '守護', color: AFFIX.guard.color, t: 0, loot: true }); SFX.play('holy');
}
// 受傷後（還活著）。
function fzHurt() {
  if (!fzOn()) return;
  const T = fzT(), P = G.P;
  if (T.shHad && fz('冰甲')) fzNear(P.x, P.y, 120, 99, e => afxChill(e));
  if (fz('脫困') && T.escCd <= 0 && fzSelfLow()) { T.escCd = 20; afxGale(); }
}
// 疾風：加速。颶風可以疊 2 層、順風有機率時間加倍、磁暴吸經驗球。
function afxGale() {
  const P = G.P, T = fzT(), was = T.gale > 0, n0 = was ? T.galeN || 1 : 0, n = fz('颶風') ? Math.min(2, n0 + 1) : 1;
  T.gale = AFFIX_GALE_TIME * (fz('順風') && Math.random() < 0.3 ? 2 : 1); T.galeN = n; T.galeExt = 0; T.galeK = 0;
  if (!was || n !== n0) { recalc(); addRing(P.x, P.y - 10, 20, 90, 0.4, AFFIX.gale.color, 5, true); addParts(P.x, P.y - 10, 10, '#e8ffd8', 240, 0.4, 4); }
  if (fz('磁暴')) { for (const g of G.gems) g.pull = true; addRing(P.x, P.y - 10, 420, 30, 0.45, AFFIX.scavenge.color, 4); }
}
function fzDodge() {
  if (!fzOn()) return 0;
  const T = fzT();
  return (fz('好運') ? 0.04 : 0) + (fz('游刃') && G.P.moving ? 0.06 : 0) + (fz('險中求') && fzSelfLow() ? 0.10 : 0) + (T.phantom > 0 ? 0.30 : 0);
}
function fzDodged() {
  if (!fzOn()) return;
  const T = fzT(), P = G.P;
  if (fz('旋風')) afxGale();
  if (fz('順手')) { const r = G.st.pickup * 3; for (const g of G.gems) if (Math.hypot(g.x - P.x, g.y - P.y) <= r) g.pull = true; }
  if (fz('火舞')) fzNear(P.x, P.y, 120, 99, fzFire);
  if (fz('冰影')) fzNear(P.x, P.y, 100, 99, e => { afxChill(e); stunEnemy(e, 1); });
  if (fz('電閃')) fzNear(P.x, P.y, 300, 3, fzBolt);
  if (fz('殘影')) fzNear(P.x, P.y, 130, 99, e => stunEnemy(e, 1));
  if (fz('周旋') && G.boss) T.sideBoss = AFFIX_SIDE_TIME * (fz('殘影') ? 2 : 1);
  if (fz('借勢')) T.comboNext = true;
  if (fz('借力') && T.recoilCd <= 0) afxRecoil();
  if (fz('虛實')) T.guardCd -= 2;
  if (fz('妙手') && T.thiefCd <= 0) { T.thiefCd = 3; G.gold += 5; fzNote('妙手 +5', AFFIX.greed.color); }
  if (fz('看破')) T.expOwed += 5;
  if (fz('反應')) fzCdAll(0.5);
}
// 生命歸零時問：這次站起來回復量的倍率。0＝站不起來；-1＝天佑（只留一口氣，不觸發「甦生觸發時」的效果）。
function fzReviveKind() {
  const T = fzT();
  if (!G.afxReborn) { G.afxReborn = true; return 1; }
  if (fz('輪迴') && !T.re2) { T.re2 = true; return 0.5; }
  if (fz('贖命') && !T.re3 && G.gold >= 300) { T.re3 = true; G.gold -= 300; fzNote('贖命 −300', AFFIX.greed.color); return 1; }
  if (fz('天佑') && Math.random() < 0.15) return -1;
  return 0;
}
function fzRevived() {
  if (!fzOn()) return;
  const T = fzT(), P = G.P, st = G.st, all = fn => fzNear(P.x, P.y, 800, 80, fn);
  if (fz('涅槃')) afxRecoil({ free: true, big: 2, dmg: st.maxHp });
  if (fz('護命')) fzShield(0.2, 1);
  if (fz('浴火')) all(fzFire);
  if (fz('冰封')) all(e => { afxChill(e, 3); if (e.rank) e.stun = Math.max(e.stun || 0, 1); else stunEnemy(e, 3); });
  if (fz('天罰')) all(fzBolt);
  if (fz('奪命')) T.doom = 8;
  if (fz('再起')) T.rise = 6;
  if (fz('逃生')) T.flee = 10;
  if (fz('幻身')) T.phantom = 10;
  if (fz('泉湧')) T.spring = 10;
  if (fz('回收')) { for (const g of G.gems) g.pull = true; for (const g of G.golds) g.pull = true; for (const l of G.loot) l.pull = true; }
  if (fz('歷劫')) T.lvOwed++;
  if (fz('重整')) for (const id in G.skills) if (G.skills[id] && G.skills[id].cd > 0) G.skills[id].cd = 0;
}
// 擊殺：放在掉經驗球之後、掉戰利品之前。
function fzKill(e) {
  if (!fzOn()) return;
  const T = fzT(), boss = e.elite || e.rank, burn = e.afBurnT > 0, cold = e.afFrostT > 0;
  T.luckE = e;
  if (T.gale > 0 && fz('颶風') && T.galeExt < 4 && ++T.galeK >= 10) { T.galeK = 0; T.galeExt++; T.gale += 1; }
  if (e.rank && fz('屠王')) T.kingT = 10;
  if (boss && fz('戰利')) afxGuard(true);
  if (fz('斬獲') && fzCount('guardK', 1, 25)) T.guardCd -= 1;
  if (fz('飲血') && T.blood > 0) { const h = Math.min(T.blood, 0.003); T.blood -= h; fzHeal(h); }
  if (fz('速決') && Math.random() < 0.05) fzCdOne(0.5);
  if (burn) {
    if (fz('野火')) fzNear(e.x, e.y, 160, 2, o => afxIgnite(o, e.afBurnDps));
    if (fz('薪火')) for (const g of G.gems) if (!g.pull && Math.abs(g.x - e.x) < 50 && Math.abs(g.y - e.y) < 50) g.pull = true;
    if (fz('熔金') && Math.random() < 0.20) addGold(e.x, e.y);
    if (fz('淬鍊') && e.exp > 0) dropGem(e.x, e.y, e.exp * 0.15);
  }
  if (cold) {
    if (fz('凝露') && e.exp > 0) dropGem(e.x, e.y, e.exp * 0.30);
    if (fz('冰藏') && Math.random() < 0.15) addGold(e.x, e.y);
  }
  if (e.fzCoin) addGold(e.x, e.y);
  if (e.fzRecoilT > G.t && fz('震財') && Math.random() < 0.30) addGold(e.x, e.y);
  if (boss) {
    if (fz('懸賞')) G.golds.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), v: e.rank === 'boss' ? 40 : e.rank ? 15 : 5, pull: false });
    if (fz('討伐') && e.exp > 0) dropGem(e.x, e.y, e.exp * 0.5);
  }
}
// 擊殺的最後（戰利品都掉完了）。
function fzKillEnd(e) {
  if (!fzOn()) return;
  fzT().luckE = null;
  if ((e.elite || e.rank) && fz('戰果')) {
    for (const l of G.loot) if (Math.hypot(l.x - e.x, l.y - e.y) < 90) l.pull = true;
    for (const g of G.gems) if (Math.hypot(g.x - e.x, g.y - e.y) < 60) g.pull = true;
    for (const g of G.golds) if (Math.hypot(g.x - e.x, g.y - e.y) < 60) g.pull = true;
  }
}
// 掉落裝備品階提高一階的機率（幸運星加上合成的）。
function fzLuck() {
  let v = afx('lucky'); if (!fzOn()) return v;
  const e = fzT().luckE;
  if (fz('天選')) v += 0.05;
  if (e && e.elite && e.afBurnT > 0 && fz('鑄火')) v += 0.10;
  if (e && (e.elite || e.rank) && fz('尋寶')) v *= 2;
  return v;
}
// 撿到一顆經驗球：回傳多給的經驗。
function fzGem(exp) {
  if (!fzOn()) return 0;
  let more = 0;
  if (fz('採集') && fzCount('g1', 1, 20)) fzHeal(0.02);
  if (fz('導電') && fzCount('g2', 1, 15)) { const e = fzNearest(260); if (e) { afxChain(e, fzAvg(), 2, 0); afxDamage(e, fzAvg() * (afx('thunder') || AFFIX.thunder.v[0])); } }
  if (fz('拾勢') && fzCount('g3', 1, 5)) G.afxHits = (G.afxHits || 0) + 1;
  if (fz('急救') && fzSelfLow()) fzHeal(0.005);
  if (fz('聚盾') && fzCount('g4', 1, 20)) fzShield(0.03);
  if (fz('斂財') && fzCount('g5', 1, 25)) G.gold += 1;
  if (fz('汲能') && fzCount('g6', 1, 15)) fzCdOne(0.5);
  if (fz('撿漏') && Math.random() < 0.04) { more += exp * 4; fzNote('撿漏 ×5', AFFIX.lucky.color); }
  return more;
}
function fzExp() {
  if (!fzOn()) return 0;
  const T = fzT();
  return (T.gale > 0 && fz('遊學') ? 0.20 : 0) + (fz('磨礪') && fzSelfLow() ? 0.10 : 0) + (fz('靜思') ? T.calm : 0) + (fz('精讀') ? afx('scavenge') * 0.05 : 0);
}
function fzGoldMult() { return !fzOn() ? 0 : (fzT().gale > 0 && fz('淘金') ? 0.40 : 0) + (fz('賭命') && fzSelfLow() ? 0.25 : 0); }
function fzGold(gv) {
  if (!fzOn()) return;
  G.fzGold = (G.fzGold || 0) + gv;
  if (fz('富學')) fzT().expOwed += gv;
  if (fz('金律')) { const n = fzCount('c1', gv, 50); if (n) fzCdAll(0.5 * n); }
  if (fz('金盾')) { const n = fzCount('c2', gv, 50); if (n) fzShield(0.03 * n); }
}
// 這一格欠著要給的經驗（反震借鑑、看破、富學、行路、歷劫）：和撿到的經驗球一起在 update 的最後才給，免得半路跳出選卡。
function fzOwed() {
  if (!fzOn()) return 0;
  const T = fzT(); let v = T.expOwed; T.expOwed = 0;
  if (T.lvOwed > 0) { T.lvOwed--; v += expToNext(G.P.level); }
  return v;
}
function fzSpeed() {
  if (!fzOn()) return 0;
  const T = fzT();
  return (G.P.extraShield > 0 && fz('輕盾') ? 0.10 : 0) + (G.boss && fz('逐王') ? 0.12 : 0) + (T.flee > 0 ? 0.30 : 0);
}
function fzGaleMult() { return fzOn() ? fzT().galeN || 1 : 1; }
function fzCdMult() {
  if (!fzOn()) return 1;
  const T = fzT();
  return (fz('過載') ? 0.97 : 1) * (T.epi > 0 ? 0.80 : 1) * (fz('急智') && fzSelfLow() ? 0.90 : 1) * (T.gale > 0 && fz('迅捷') ? 0.85 : 1) * (G.P.moving && fz('流轉') ? 0.94 : 1);
}
// 踏浪：移動中每秒回復。潮汐（站著也有一半、溢出轉護盾）、韌性、水幕、纏鬥、福澤、暖流。
function fzStride(dt) {
  const v0 = afx('stride'); if (!v0) return;
  const P = G.P, st = G.st, T = afxT(), on = fzOn(), tide = on && fz('潮汐'), k = P.moving ? 1 : tide ? 0.5 : 0;
  if (!k) return;
  let v = v0 * k;
  if (on) v = v * (fz('韌性') && fzSelfLow() ? 2 : 1) * (P.extraShield > 0 && fz('水幕') ? 2 : 1) * (G.boss && fz('纏鬥') ? 2 : 1) * (T.strideLuck || 1) + (fz('暖流') ? T.warm || 0 : 0);
  const room = Math.max(0, st.maxHp - P.hp), h = v * dt;
  if (room > 0) { P.hp += Math.min(room, h); if (T.step <= 0) { T.step = 0.45; G.parts.push({ x: P.x + rand(-10, 10), y: P.y - 4, vx: rand(-20, 20), vy: -70, color: AFFIX.stride.color, dur: 0.6, size: 4, t: 0 }); } }
  if (tide && h > room) P.extraShield = Math.max(P.extraShield, Math.min(st.maxHp * 0.1, P.extraShield + h - room));
}
function fzCast(id, s) {
  const T = fzT();
  if (fz('靈光') && Math.random() < 0.08) { s.cd = 0; fzNote('靈光', AFFIX.charge.color); }
  if (fz('引燃')) T.igniteNext = true;
  if (fz('過載') && ++T.overN >= 10) { T.overN = 0; T.over = 10; T.overId = null; fzNote('過載', AFFIX.charge.color); }
}
function fzTick(dt) {
  if (!fzOn()) return;
  const T = fzT(), P = G.P, st = G.st, low = fzSelfLow();
  for (const k of ['kingT', 'over', 'doom', 'rise', 'flee', 'phantom', 'spring', 'epi', 'sideBoss', 'escCd', 'thiefCd']) if (T[k] > 0) T[k] -= dt;
  // 會改到移動速度的狀態一變就重算。
  const key = (P.extraShield > 0 ? 1 : 0) + (G.boss ? 2 : 0) + (T.flee > 0 ? 4 : 0);
  if (key !== T.spKey) { T.spKey = key; recalc(); }
  // 護盾被打破。
  if (T.shPrev > 0 && P.extraShield <= 0) {
    if (fz('震盾')) afxRecoil({ free: true });
    if (fz('電網')) fzNear(P.x, P.y, 280, 6, fzBolt);
  }
  T.shPrev = P.extraShield;
  // 升級。
  if (!T.lv) T.lv = P.level;
  if (P.level > T.lv) {
    const n5 = Math.floor(P.level / 5) - Math.floor(T.lv / 5); T.lv = P.level;
    if (fz('頓悟')) T.epi = 10;
    if (fz('啟示')) fzNear(P.x, P.y, 800, 80, fzBolt);
    if (fz('啟蒙')) fzShield(0.15, 1);
    if (n5 > 0 && fz('宗師')) { G.rerolls += n5; fzNote('宗師：重抽 +' + n5, AFFIX.learned.color); }
  }
  // 小頭目或首領出現。
  if (G.boss !== T.boss) { if (G.boss && fz('備戰')) { for (const id in G.skills) if (G.skills[id] && G.skills[id].cd > 0) G.skills[id].cd = 0; fzNote('備戰', AFFIX.charge.color); } T.boss = G.boss; }
  // 放了技能：冷卻從低的數字跳回高的數字。
  for (const id in G.skills) {
    const s = G.skills[id]; if (!s || !(s.cd >= 0)) continue;
    if (id !== 'basic' && s.cd > (T.cdPrev[id] || 0) + 0.05) fzCast(id, s);
    T.cdPrev[id] = s.cd;
  }
  // 每秒一次。
  T.sec -= dt;
  if (T.sec <= 0) {
    T.sec += 1; T.blood = 0.015; T.strideLuck = fz('福澤') && Math.random() < 0.10 ? 5 : 1;
    if (T.gale > 0 && fz('雷行')) { const e = fzNearest(320); if (e) fzBolt(e); }
  }
  // 每半秒一次。
  T.pulse -= dt;
  if (T.pulse <= 0) {
    T.pulse += 0.5;
    if (P.extraShield > 0 && fz('炎盾')) fzNear(P.x, P.y, 100, 99, fzFire);
    if (low && fz('凜冬')) fzNear(P.x, P.y, 140, 99, e => afxChill(e));
    if (T.gale > 0 && fz('霜行')) fzNear(P.x, P.y, 120, 99, e => afxChill(e));
    if (fz('暖流')) { let n = 0; fzNear(P.x, P.y, 260, 99, e => { if (e.afBurnT > 0) n++; }); T.warm = Math.min(5, 0.5 * n); }
    if (fz('靜思')) { let n = 0; fzNear(P.x, P.y, 300, 99, e => { if (e.afFrostT > 0) n++; }); T.calm = Math.min(0.10, 0.01 * n); }
  }
  // 燎原的火痕、冰徑的冰面：走過的地方留下一串點，各留 2 秒。
  const fire = T.gale > 0 && P.moving && fz('燎原'), ice = P.moving && fz('冰徑');
  T.trailT -= dt;
  if (T.trailT <= 0) {
    T.trailT = 0.2;
    if (fire || ice) T.trail.push({ x: P.x, y: P.y, t: 2, fire, ice });
    for (const p of T.trail) {
      p.t -= 0.2;
      G.parts.push({ x: p.x + rand(-12, 12), y: p.y - rand(0, 10), vx: rand(-10, 10), vy: p.fire ? -60 : -10, color: p.fire ? (Math.random() < 0.5 ? AFFIX.blaze.color : '#ffd23a') : '#cfeeff', dur: 0.4, size: p.fire ? 4 : 3, t: 0 });
      fzNear(p.x, p.y, 26, 99, e => { if (p.fire) fzFire(e); if (p.ice) afxChill(e); });
    }
    T.trail = T.trail.filter(p => p.t > 0);
  }
  T.ram -= dt;
  if (T.gale > 0 && T.ram <= 0 && fz('衝撞')) {
    T.ram = 0.2;
    fzNear(P.x, P.y, 36, 99, e => { if (e.rank) return; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; e.kb = { vx: dx / d * 420, vy: dy / d * 420, t: 0.18 }; e.pull = null; });
  }
  if (fz('引力')) { T.grav -= dt; if (T.grav <= 0) { T.grav = 15; for (const g of G.gems) g.pull = true; addRing(P.x, P.y - 10, 420, 30, 0.45, AFFIX.scavenge.color, 4); } }
  if (fz('靜電')) {
    if (P.moving) { T.still += dt; if (T.still >= 3 && !T.staticOk) { T.staticOk = true; addRing(P.x, P.y - 20, 40, 16, 0.3, AFFIX.thunder.color, 4, true); } }
    else if (!T.staticOk) T.still = 0;
  }
  if (P.moving && (fz('行商') || fz('行路'))) {
    T.dist += st.speed * dt;
    while (T.dist >= 1000) { T.dist -= 1000; if (fz('行商')) { G.gold += 3; fzNote('行商 +3', AFFIX.greed.color); } if (fz('行路')) T.expOwed += 10; }
  }
  if (T.gale > 0 && fz('奔流')) P.hp = Math.min(st.maxHp, P.hp + st.regen * 2 * dt);
  if (T.spring > 0) P.hp = Math.min(st.maxHp, P.hp + st.maxHp * 0.03 * dt);
}
