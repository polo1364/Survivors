class_name TalentTrees
extends RefCounted
## 路線天賦樹：每個節點 1 點，每一點都改變技能的打法。每個職業每一轉三棵樹。
## 樹的 id 是流派加轉數：whirl（一轉）、whirl2（二轉）、whirl3（三轉）。
## 劍士一轉寫在這裡（戰鬥效果在 tools/battle_talents.js）；其他的樹來自 tools/talent_nodes.js 與 battle_nodes.js，
## 經由 locales/advancement.json 的 talents 進來。節點 id 兩邊要一致。
## 節點：欄（-2 到 2）、排（0 到 6）、形狀（s 新招、c 改變技能、o 二選一、u 奧義）、圖示、名稱、說明，
## needs 是另外一定要先學會的節點（有一個就行）。同一格的兩個節點是二選一。

## 每一排要先在這個流派投入幾點。
const GATE := [0,0,0,4,4,8,12]
## 上一排的哪一格通到下一排的哪一格：[欄, 排, 欄, 排]。
const LINKS := [[0,0,-1,1],[0,0,1,1],[-1,1,-2,2],[-1,1,0,2],[1,1,0,2],[1,1,2,2],[-2,2,-2,3],[-2,2,-1,3],[0,2,-1,3],[0,2,1,3],[2,2,1,3],[2,2,2,3],[-2,3,-2,4],[-1,3,-2,4],[-1,3,0,4],[1,3,0,4],[1,3,2,4],[2,3,2,4],[-2,4,-2,5],[-2,4,-1,5],[0,4,-1,5],[0,4,1,5],[2,4,1,5],[2,4,2,5],[-2,5,-1,6],[-1,5,-1,6],[1,5,1,6],[2,5,1,6]]
## 自動排的樹：第幾個節點在哪一格 [欄, 排]。順序同 tools/talent_nodes.js 的 TREE_POS。
const SPOTS := [[0,0],[-1,1],[1,1],[-2,2],[0,2],[2,2],[-2,3],[-1,3],[1,3],[2,3],[-2,4],[0,4],[0,4],[2,4],[-2,5],[-1,5],[1,5],[2,5],[-1,6],[1,6]]
const DATA := {
	"whirl":{"color":Color("#2f9a7a"),"left":"聚怪爆發","right":"衝刺遊走","solo":"每打倒 20 個敵人，自動放一次大迴旋","nodes":[
		{"id":"root","x":0,"y":0,"kind":"s","icon":"fx:0:1","name":"迴旋斬","text":"學會新招：開局就會迴旋斬，繞著自己揮砍一圈"},
		{"id":"pull","x":-1,"y":1,"kind":"c","icon":"fx:6:5","name":"吸旋","text":"迴旋斬會把附近的敵人往身邊拉"},
		{"id":"step","x":1,"y":1,"kind":"c","icon":"fx:1:2","name":"踏風","text":"轉完後，往移動的方向衝一小段"},
		{"id":"cry","x":-2,"y":2,"kind":"s","icon":"fx:0:2","name":"戰吼","text":"學會新招：開局就會戰吼，把周圍的敵人拉到身邊，不佔技能欄"},
		{"id":"twin","x":0,"y":2,"kind":"c","icon":"fx:13:2","name":"雙旋","text":"轉完再反方向多轉一圈，傷害是一半"},
		{"id":"dashes","x":2,"y":2,"kind":"c","icon":"fx:5:8","name":"連踏","text":"衝完馬上再衝一次"},
		{"id":"shock","x":-2,"y":3,"kind":"c","icon":"fx:6:9","name":"震吼","text":"被戰吼拉來的敵人會暈 1.2 秒"},
		{"id":"windwall","x":-1,"y":3,"kind":"c","icon":"fx:9:11","name":"風牆","text":"旋轉時會打掉飛過來的子彈"},
		{"id":"after","x":1,"y":3,"kind":"c","icon":"fx:5:7","name":"殘影","text":"衝過的地方留下風刃，繼續傷害敵人","needs":["step"]},
		{"id":"chase","x":2,"y":3,"kind":"c","icon":"fx:2:5","name":"追風","text":"每打倒 8 個敵人，就多衝一次"},
		{"id":"crywhirl","x":-2,"y":4,"kind":"c","icon":"fx:3:6","name":"吼旋","text":"戰吼把敵人拉過來後，自動放一次迴旋斬","needs":["cry"]},
		{"id":"big","x":0,"y":4,"kind":"o","icon":"fx:0:3","name":"大旋","text":"迴旋斬大一圈也更痛，但冷卻變長"},
		{"id":"fast","x":0,"y":4,"kind":"o","icon":"fx:1:9","name":"快旋","text":"迴旋斬小一圈，但一次連轉兩下"},
		{"id":"windstep","x":2,"y":4,"kind":"c","icon":"fx:1:11","name":"風步","text":"衝刺時不會受傷"},
		{"id":"eye","x":-2,"y":5,"kind":"c","icon":"fx:0:14","name":"風眼","text":"迴旋斬結束後，原地留下一道小龍捲"},
		{"id":"blast","x":-1,"y":5,"kind":"c","icon":"fx:2:14","name":"聚爆","text":"被拉過來的敵人，倒下時會爆開","needs":["pull","cry"]},
		{"id":"blades","x":1,"y":5,"kind":"c","icon":"fx:1:8","name":"飛刃","text":"每次迴旋斬，往四周甩出 6 道風刃"},
		{"id":"slash","x":2,"y":5,"kind":"c","icon":"fx:1:1","name":"順斬","text":"衝刺穿過敵人時，自動砍一刀"},
		{"id":"hurricane","x":-1,"y":6,"kind":"u","icon":"fx:0:10","name":"颶風斬","text":"奧義：迴旋斬變成持續 1 秒的旋風，不佔技能欄"},
		{"id":"rush","x":1,"y":6,"kind":"u","icon":"fx:2:4","name":"千里行","text":"奧義：衝得更遠，而且一路旋轉，沿路全部砍到","needs":["step"]},
	]},
	"wave":{"color":Color("#3d8ce6"),"left":"滿天劍氣","right":"一劍重擊","solo":"每放 5 次劍氣斬，朝四周放出一圈劍氣","nodes":[
		{"id":"root","x":0,"y":0,"kind":"s","icon":"fx:0:4","name":"劍氣斬","text":"學會新招：開局就會劍氣斬，朝最近的敵人放出劍氣"},
		{"id":"double","x":-1,"y":1,"kind":"c","icon":"fx:1:10","name":"雙氣","text":"一次多放一道劍氣，每道稍微輕一點"},
		{"id":"charge","x":1,"y":1,"kind":"s","icon":"fx:0:5","name":"蓄力","text":"學會新招：開局就會蓄力，下一發劍氣斬必定爆擊，不佔技能欄"},
		{"id":"fan","x":-2,"y":2,"kind":"c","icon":"fx:1:12","name":"扇斬","text":"再多一道劍氣，而且變成扇形散開"},
		{"id":"pierce","x":0,"y":2,"kind":"c","icon":"fx:0:6","name":"穿透","text":"每道劍氣可以多穿過 2 個敵人"},
		{"id":"giant","x":2,"y":2,"kind":"c","icon":"fx:13:14","name":"巨刃","text":"蓄力更快，而且那一發變成巨大的劍氣，穿過更多敵人"},
		{"id":"bounce","x":-2,"y":3,"kind":"c","icon":"fx:8:10","name":"轉折","text":"劍氣打中後，會轉向下一個敵人，最多兩次"},
		{"id":"split","x":-1,"y":3,"kind":"c","icon":"fx:7:2","name":"分裂","text":"劍氣打中後，裂出兩道小劍氣"},
		{"id":"scar","x":1,"y":3,"kind":"c","icon":"fx:13:8","name":"斬痕","text":"劍氣飛過的地面留下劍痕，繼續傷害敵人"},
		{"id":"sunder","x":2,"y":3,"kind":"c","icon":"fx:12:8","name":"破甲","text":"被巨刃打中的敵人，4 秒內多受 20% 傷害","needs":["giant"]},
		{"id":"echo","x":-2,"y":4,"kind":"c","icon":"fx:1:3","name":"追影","text":"普攻也會放出一道小劍氣"},
		{"id":"rapid","x":0,"y":4,"kind":"o","icon":"fx:13:1","name":"速射","text":"劍氣斬變成三連發，每發傷害較低"},
		{"id":"heavy","x":0,"y":4,"kind":"o","icon":"fx:7:15","name":"重射","text":"正前方的劍氣合成一發，又寬又遠"},
		{"id":"quake","x":2,"y":4,"kind":"c","icon":"fx:2:12","name":"裂地","text":"劍氣飛到盡頭時會炸開"},
		{"id":"chain","x":-2,"y":5,"kind":"c","icon":"fx:9:7","name":"連鎖","text":"劍氣爆擊時，立刻再放一道"},
		{"id":"homing","x":-1,"y":5,"kind":"c","icon":"fx:7:14","name":"追蹤","text":"所有劍氣都會自己追敵人"},
		{"id":"focus","x":1,"y":5,"kind":"c","icon":"fx:1:5","name":"凝劍","text":"站著不動，下一發劍氣會越來越大"},
		{"id":"execute","x":2,"y":5,"kind":"c","icon":"fx:5:10","name":"處決","text":"劍氣直接斬殺快倒下的敵人，頭目除外"},
		{"id":"cross","x":-1,"y":6,"kind":"u","icon":"fx:0:11","name":"十字劍氣","text":"奧義：劍氣斬同時朝四個方向各放一道，不佔技能欄"},
		{"id":"sky","x":1,"y":6,"kind":"u","icon":"fx:6:11","name":"開天","text":"奧義：每第 4 次劍氣斬，變成貫穿全場的一劍"},
	]},
	"wall":{"color":Color("#c98a1e"),"left":"反擊防守","right":"衝撞開路","solo":"每擋下 5 次攻擊，放出一圈大震波","nodes":[
		{"id":"root","x":0,"y":0,"kind":"s","icon":"fx:0:7","name":"盾擊","text":"學會新招：開局就會盾擊，並得到一層薄護盾"},
		{"id":"wall","x":-1,"y":1,"kind":"s","icon":"fx:0:8","name":"鐵壁","text":"學會新招：開局就有鐵壁，護盾更厚，不佔技能欄"},
		{"id":"dashbash","x":1,"y":1,"kind":"c","icon":"fx:3:9","name":"衝撞","text":"盾擊時會往敵人衝一段"},
		{"id":"recoil","x":-2,"y":2,"kind":"c","icon":"fx:3:3","name":"反震","text":"護盾擋下攻擊時，把身邊的敵人彈開"},
		{"id":"ring","x":0,"y":2,"kind":"c","icon":"fx:3:4","name":"震地","text":"盾擊改成震一整圈，背後的敵人也打得到"},
		{"id":"push","x":2,"y":2,"kind":"c","icon":"fx:3:7","name":"推牆","text":"盾擊更寬，把一整排敵人推得更遠"},
		{"id":"shatter","x":-2,"y":3,"kind":"c","icon":"fx:0:9","name":"碎盾","text":"護盾被打破時會炸開"},
		{"id":"riposte","x":-1,"y":3,"kind":"c","icon":"fx:4:2","name":"借力","text":"護盾擋下攻擊後，立刻盾擊一次"},
		{"id":"crack","x":1,"y":3,"kind":"c","icon":"fx:2:9","name":"地裂","text":"盾擊過的地面會裂開，再炸一次"},
		{"id":"stun","x":2,"y":3,"kind":"c","icon":"fx:6:2","name":"暈擊","text":"被盾擊打中的敵人會暈一下"},
		{"id":"shieldwall","x":-2,"y":4,"kind":"c","icon":"fx:4:3","name":"盾牆","text":"有護盾時，擋掉前方飛來的子彈"},
		{"id":"slam","x":0,"y":4,"kind":"o","icon":"fx:3:15","name":"重震","text":"盾擊更大更痛，但冷卻變長"},
		{"id":"jab","x":0,"y":4,"kind":"o","icon":"fx:6:1","name":"快擊","text":"盾擊變輕，但連打兩下"},
		{"id":"throw","x":2,"y":4,"kind":"c","icon":"fx:4:4","name":"飛盾","text":"盾擊時把盾牌丟出去，再飛回來"},
		{"id":"reflect","x":-2,"y":5,"kind":"c","icon":"fx:3:16","name":"反射","text":"擋下的子彈會彈回去打敵人","needs":["shieldwall"]},
		{"id":"ward","x":-1,"y":5,"kind":"c","icon":"fx:4:10","name":"守陣","text":"站著不動時，每 2 秒張開一層小護罩"},
		{"id":"aftershock","x":1,"y":5,"kind":"c","icon":"fx:6:12","name":"餘震","text":"盾擊之後，地面再晃兩次"},
		{"id":"ricochet","x":2,"y":5,"kind":"c","icon":"fx:4:6","name":"彈盾","text":"飛盾會在敵人之間彈跳","needs":["throw"]},
		{"id":"will","x":-1,"y":6,"kind":"u","icon":"fx:0:12","name":"鋼鐵意志","text":"奧義：有護盾時防禦更高，護盾破了 3 秒後回復一半，不佔技能欄"},
		{"id":"collapse","x":1,"y":6,"kind":"u","icon":"fx:3:12","name":"天崩","text":"奧義：每第 3 次盾擊，砸出一圈大震波"},
	]},
}
## 劍士一轉的混合獎勵。
const MIXES := {
	"whirl+wave":"每次迴旋斬結束，往敵人放出一道劍氣",
	"whirl+wall":"迴旋斬打中 3 個以上敵人時，補一層護盾",
	"wave+wall":"每次盾擊，同時放出一道劍氣",
}
## 劍士一轉的推薦配點：依序點這些節點，點數不夠就點到哪算哪。其他的樹由 recommended() 自動排。
const RECOMMENDED := {
	"whirl":"whirl:root pull cry twin shock crywhirl windwall big eye blast step after dashes chase hurricane;wave:root double fan pierce split",
	"wave":"wave:root double pierce fan bounce split scar echo rapid homing chain charge cross giant quake execute focus sunder;wall:root wall recoil shatter",
	"wall":"wall:root wall ring recoil shatter crack riposte slam aftershock dashbash throw ricochet collapse push stun shieldwall reflect;whirl:root pull twin",
	"whirl+wave":"whirl:root pull step twin after windwall fast dashes blades windstep;wave:root double pierce fan split bounce scar echo rapid homing",
	"whirl+wall":"whirl:root pull twin cry windwall shock crywhirl fast eye;wall:root wall recoil ring crack shatter riposte shieldwall jab reflect;whirl:blast",
	"wave+wall":"wave:root double pierce fan split bounce scar echo rapid homing;wall:root wall recoil ring shatter crack riposte shieldwall jab reflect",
}


static var _cache := {}
static var _cache_lang := ""


## 某個職業某一轉的三棵樹。
static func ids(job: String, tier: int) -> Array:
	var out := []
	for i in 3: out.append(LegacyIds.JOBS[Advancement.cls(job)][i+1]+("" if tier==0 else str(tier+1)))
	return out


static func tier_of(tree_id: String) -> int:
	return 1 if tree_id.ends_with("2") else 2 if tree_id.ends_with("3") else 0


static func solo_at(tier: int) -> int:
	return int(Advancement.data.talents.solo[tier])


static func mix_at(tier: int) -> int:
	return int(Advancement.data.talents.mix[tier])


static func exists(tree_id: String) -> bool:
	return DATA.has(tree_id) or Advancement.data.talents.trees.has(tree_id)


## 一棵樹的內容：name、color、left、right、solo、nodes。文字已經是現在的語言。
static func tree(tree_id: String) -> Dictionary:
	var lang := TranslationServer.get_locale().left(2)
	if lang!=_cache_lang:
		_cache = {}
		_cache_lang = lang
	if not _cache.has(tree_id): _cache[tree_id] = _hand_made(tree_id) if DATA.has(tree_id) else _laid(tree_id)
	return _cache[tree_id]


static func _hand_made(tree_id: String) -> Dictionary:
	var out: Dictionary = DATA[tree_id].duplicate()
	for branch: Dictionary in Jobs.BRANCHES.swordsman:
		if branch.id==tree_id: out.name = branch.name
	return out


## 三種語言寫在一起的一組字，挑現在的語言。
static func _pick(words: Array) -> String:
	return words[{"en":1,"ja":2}.get(_cache_lang,0)]


static func _say(zh: String, en: String, ja: String) -> String:
	return _pick([zh,en,ja])


static func _word(value: String) -> String:
	return TranslationServer.translate(value)


static func _laid(tree_id: String) -> Dictionary:
	var all: Dictionary = Advancement.data.talents
	var d: Dictionary = all.trees[tree_id]
	var skill := _say("普攻","basic attack","通常攻撃") if d.tier==1.0 else _say("「%s」","%s","「%s」")%_word(d.skill)
	# 光環類的招沒有「放一次」，改算命中；領域展開時每秒震盪一次。
	var pulse: bool = d.tier!=1.0 and (d.field or not d.cast)
	var cast := skill if not pulse else skill+_say("震盪"," pulse","の波動") if d.field else skill+_say("命中"," hit","の命中")
	var shot := _pick(all.art[d.art])
	var floor_name := _pick(all.floor[d.floor])
	var nodes := []
	for i: int in d.nodes.size():
		var id: String = d.nodes[i]
		var spot: Array = SPOTS[i]
		var n := {"id":id,"x":spot[0],"y":spot[1],"kind":"s" if i==0 or id=="sup" else "o" if i in [11,12] else "u" if i>=18 else "c"}
		if id in ["main","sup","ult","saint"]:
			var title: String = d[{"main":"skill","saint":"skill"}.get(id,id)]
			n.icon = d.icons[id]
			n.name = _word(title)
			var free := id!="main"
			n.text = _say("奧義：" if id=="ult" else "學會新招：","Arcana: " if id=="ult" else "New skill: ","奥義：" if id=="ult" else "新技：")+_word(d.desc[id])
			if i==0 and pulse: n.text += _say("。展開時每秒震盪一次，傷害裡面的敵人",". Pulses every second, damaging enemies inside","。展開中は毎秒波動が起き、中の敵を傷つける") if d.field else _say("。「命中」最快 2 秒算一次",". \"Hits\" count once every 2 s at most","。「命中」は最短2秒に1回")
			if free: n.text += _say("。不佔技能欄",". Takes no skill slot","。スキル枠を使わない")
		else:
			var t: Dictionary = all.text[id]
			n.icon = "fx:%d:0"%d.job if id=="b_shot" else t.icon
			n.name = _say("%s%s","%s %s","%s%s")%[_pick(d.names),_pick(t.names)]
			n.text = _pick(t.text).format({"S":skill,"C":cast,"P":shot,"Z":floor_name})
			if _cache_lang=="en": n.text = n.text.left(1).to_upper()+n.text.substr(1)
		nodes.append(n)
	var solo: String = [
		_say("每打倒 20 個敵人，往四周射出一大圈{P}","Every 20 enemies defeated fires a big ring of {P}","敵を20体倒すたびに、周囲へ大量の{P}を放つ"),
		_say("每打倒 30 個敵人，附近 6 個敵人頭上落下爆擊","Every 30 enemies defeated strikes 6 nearby enemies from above","敵を30体倒すたびに、近くの敵6体の頭上に爆撃が落ちる"),
		_say("每打倒 25 個敵人，連續引發三次大爆炸","Every 25 enemies defeated sets off three big explosions","敵を25体倒すたびに、大爆発が3回続けて起こる")][int(d.tier)].format({"P":shot})
	return {"name":d.name,"color":Color(d.color),"left":_pick(all.paths[d.left]),"right":_pick(all.paths[d.right]),"solo":solo,"nodes":nodes,"skill":cast,"shot":shot,"icon":nodes[0].icon if d.tier!=1.0 else _laid_icon(tree_id)}


## 二轉的樹用這個流派一轉主攻的圖示當標誌。
static func _laid_icon(tree_id: String) -> String:
	return tree(tree_id.left(-1)).nodes[0].icon


## 兩派混合的獎勵說明；a 排在 b 前面。
static func mix_text(a: String, b: String) -> String:
	if MIXES.has(a+"+"+b): return MIXES[a+"+"+b]
	if tier_of(a)==1:
		return _say("每第 5 次普攻，再放出會追敵人的%s和%s","Every 5th basic attack also releases %s and %s that chase enemies","5回目ごとの通常攻撃で、敵を追う%sと%sを放つ")%[tree(a).shot,tree(b).shot]
	return _say("每次%s，再放出一枚會追敵人的%s","Each %s also releases %s that chase enemies","%sのたびに、敵を追う%sも放つ")%[tree(a).skill,tree(b).shot]


## 六組推薦配點的樹：三個專一、三個混合。
static func recipes(job: String, tier: int) -> Array:
	var t := ids(job,tier)
	return [[t[0]],[t[1]],[t[2]],[t[0],t[1]],[t[0],t[2]],[t[1],t[2]]]


## 一組推薦配點，最多用掉 budget 點。
static func recommended(recipe: Array, budget: int) -> Dictionary:
	var out := {}
	var hand: Variant = RECOMMENDED.get("+".join(recipe))
	if hand!=null:
		for part: String in str(hand).split(";"):
			var branch := part.get_slice(":",0)
			for n: String in part.get_slice(":",1).split(" "):
				if blocked(out,budget-out.size(),branch,n)=="": learn(out,branch,n)
		return out
	if recipe.size()==2:
		_fill(out,recipe[0],ceili(budget/2.0))
		_fill(out,recipe[1],budget-out.size())
		return out
	_fill(out,recipe[0],budget)
	# 一派點滿還有剩，放到下一派。
	for i in 3:
		var base: String = recipe[0].rstrip("23")
		for cls: String in LegacyIds.JOBS:
			var row: Array = LegacyIds.JOBS[cls]
			if base in row.slice(1): _fill(out,row[1+(row.find(base)+i)%3]+recipe[0].substr(base.length()),budget-out.size())
	return out


## 在一棵樹上由上往下點，最多 amount 點；奧義點得到就先拿。
static func _fill(levels: Dictionary, tree_id: String, amount: int) -> void:
	for i in amount:
		var next := ""
		for n: Dictionary in tree(tree_id).nodes:
			if blocked(levels,1,tree_id,n.id)!="" or has_rival(levels,tree_id,n): continue
			if next=="" or n.kind=="u": next = n.id
		if next=="": return
		learn(levels,tree_id,next)


static func has_rival(levels: Dictionary, tree_id: String, n: Dictionary) -> bool:
	var other := rival(tree_id,n)
	return not other.is_empty() and has(levels,tree_id,other.id)


static func node(branch: String, id: String) -> Dictionary:
	for n: Dictionary in tree(branch).nodes:
		if n.id==id: return n
	return {}


static func has(levels: Dictionary, branch: String, id: String) -> bool:
	return int(levels.get(branch+":"+id,0))>0


static func points(levels: Dictionary, branch: String) -> int:
	var total := 0
	for n: Dictionary in tree(branch).nodes: total += int(has(levels,branch,n.id))
	return total


## 同一格的另一個選項；沒有就回傳空字典。
static func rival(branch: String, n: Dictionary) -> Dictionary:
	for o: Dictionary in tree(branch).nodes:
		if o.id!=n.id and o.x==n.x and o.y==n.y: return o
	return {}


## 有沒有一條已經點過的路通到這一格。
static func linked(levels: Dictionary, branch: String, n: Dictionary) -> bool:
	if n.y==0: return true
	for link in LINKS:
		if link[2]!=n.x or link[3]!=n.y: continue
		for o: Dictionary in tree(branch).nodes:
			if o.x==link[0] and o.y==link[1] and has(levels,branch,o.id): return true
	return false


## 不能點的原因；可以點就回傳空字串。二選一已經選了另一邊時可以直接換，不用多花點數。
static func blocked(levels: Dictionary, left: int, branch: String, id: String) -> String:
	var n := node(branch,id)
	if n.is_empty(): return "沒有這個節點"
	if has(levels,branch,id): return "已學會"
	var other := rival(branch,n)
	if not other.is_empty() and has(levels,branch,other.id): return ""
	if points(levels,branch)<GATE[n.y]: return "這個流派要先投入 %d 點"%GATE[n.y]
	if not linked(levels,branch,n): return "要先點上一排相連的節點"
	if n.has("needs"):
		var ok := false
		var names := []
		for need: String in n.needs:
			ok = ok or has(levels,branch,need)
			names.append(node(branch,need).name)
		if not ok: return "需要先學會「%s」"%"」或「".join(names)
	if left<=0: return "天賦點不夠"
	return ""


static func learn(levels: Dictionary, branch: String, id: String) -> void:
	var other := rival(branch,node(branch,id))
	if not other.is_empty(): levels.erase(branch+":"+other.id)
	levels[branch+":"+id] = 1


## 這一點能不能單獨收回：收回後，剩下的節點都還要點得成。
static func can_drop(levels: Dictionary, branch: String, id: String) -> bool:
	if not has(levels,branch,id): return false
	var rest := levels.duplicate()
	rest.erase(branch+":"+id)
	return valid(rest,branch)


## 從頭一點一點重點一次，看這組配點是不是走得出來。
static func valid(levels: Dictionary, branch: String) -> bool:
	return points(rebuilt(levels,[99,99,99],[branch]),branch)==points(levels,branch)


## 只留下合規則的節點，超過點數或走不到的收回。budgets 是一、二、三轉各有幾點。
static func rebuilt(levels: Dictionary, budgets: Array, trees: Array) -> Dictionary:
	var out := {}
	for branch: String in trees:
		var tier := tier_of(branch)
		var again := true
		while again:
			again = false
			for n: Dictionary in tree(branch).nodes:
				if not has(levels,branch,n.id) or has(out,branch,n.id) or has_rival(out,branch,n): continue
				if blocked(out,int(budgets[tier])-spent(out,tier),branch,n.id)=="":
					learn(out,branch,n.id)
					again = true
	return out


## 某一轉已經用掉幾點。
static func spent(levels: Dictionary, tier: int) -> int:
	var total := 0
	for key: String in levels: total += int(tier_of(key.get_slice(":",0))==tier)
	return total


## 目前路線的名稱與獎勵：[名稱, 說明, 生效了沒]。
static func route(levels: Dictionary, job: String, tier: int) -> Array:
	var order := []
	for id: String in ids(job,tier):
		if points(levels,id)>0: order.append([points(levels,id),id])
	order.sort_custom(func(a,b): return a[0]>b[0])
	if order.is_empty(): return [[],"",false]
	var first: Dictionary = tree(order[0][1])
	if order[0][0]>=solo_at(tier): return [[first.name],first.solo,true]
	if order.size()>1 and order[1][0]>=mix_at(tier):
		var pair := ids(job,tier).filter(func(id): return id in [order[0][1],order[1][1]])
		return [[tree(pair[0]).name,tree(pair[1]).name],mix_text(pair[0],pair[1]),true]
	return [[first.name],first.solo,false]
