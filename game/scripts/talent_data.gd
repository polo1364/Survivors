class_name TalentData
## 天賦的資料與規則（GDD §7.8、docs/talents.md）。
## 每個職業有 3 個分支，對應它的 3 個流派；每個分支用同一副 13 個節點的骨架。
## 「已學的等級」一律用一個字典表示：鍵是「分支 id:節點 id」，值是等級。

## 每一排要先在本分支投入多少點才能點：第 1 排 0 點，之後每排多 3 點。
## 一轉只有 20 點，每排 5 點的話走不到第 7 排的奧義。
const POINTS_PER_ROW := 3

## 13 個節點的骨架。req 是前置節點與需要的等級；locked 的節點還沒開放，不能點。
## row（第幾排，1 到 7）與 col（第幾欄，0 到 4）決定節點在天賦樹上的位置；
## 有前置關係的節點排在同一欄或相鄰的欄，連線才不會穿過別的節點。
const NODES: Array[Dictionary] = [
	{"id": "main", "col": 1, "name": "主攻熟練", "row": 1, "max": 5, "text": "主攻卡傷害 +4%"},
	{"id": "spec_a", "col": 3, "name": "專長甲", "row": 1, "max": 5, "text": ""},
	{"id": "support", "col": 2, "name": "輔助技能", "row": 2, "max": 3, "text": "解鎖輔助卡；輔助卡效果 +5%", "req": {"main": 1}},
	{"id": "spec_b", "col": 0, "name": "專長乙", "row": 2, "max": 3, "text": ""},
	{"id": "reach", "col": 1, "name": "主攻擴展", "row": 3, "max": 3, "text": "主攻卡的範圍與射程 +5%", "req": {"main": 3}},
	{"id": "affinity", "col": 4, "name": "流派親和", "row": 3, "max": 2, "text": "這個流派的卡在三選一出現的機會 +15%"},
	{"id": "boost", "col": 2, "name": "強化技能", "row": 4, "max": 3, "text": "解鎖強化卡；強化卡效果 +5%", "req": {"support": 1}},
	{"id": "spec_a2", "col": 3, "name": "專長甲進階", "row": 4, "max": 3, "text": "", "req": {"spec_a": 5}},
	{"id": "speed", "col": 1, "name": "主攻疾速", "row": 5, "max": 3, "text": "主攻卡的冷卻 −4%", "req": {"reach": 1}},
	{"id": "head_start", "col": 4, "name": "高階起手", "row": 5, "max": 2, "text": "首次取得這個流派的卡時，20% 機率直接是 Lv 2", "req": {"affinity": 1}},
	{"id": "spec_b2", "col": 0, "name": "專長乙進階", "row": 6, "max": 3, "text": "", "req": {"spec_b": 3}},
	{"id": "mastery", "col": 1, "name": "流派精通", "row": 6, "max": 5, "text": "這個流派所有卡的傷害與效果 +2%", "req": {"boost": 1}},
	{"id": "ultimate", "col": 2, "name": "奧義", "row": 7, "max": 1, "text": "二轉後可取得奧義卡", "req": {"boost": 1}},
]

## 各職業的分支：對應的三張卡，以及專長甲、專長乙加哪一項數值、每級加多少。
const BRANCHES := Jobs.BRANCHES

const MAIN_DAMAGE_PER_LEVEL := 0.04
const CARD_EFFECT_PER_LEVEL := 0.05
const REACH_PER_LEVEL := 0.05
const SPEED_PER_LEVEL := 0.04
const AFFINITY_PER_LEVEL := 0.15
const HEAD_START_PER_LEVEL := 0.20
const MASTERY_PER_LEVEL := 0.02


static func branches(job: String) -> Array:
	return BRANCHES.get(job, [])


static func node_def(node_id: String) -> Dictionary:
	for node in NODES:
		if node["id"] == node_id:
			return node
	return {}


static func key(branch_id: String, node_id: String) -> String:
	return branch_id + ":" + node_id


static func level(levels: Dictionary, branch_id: String, node_id: String) -> int:
	return levels.get(key(branch_id, node_id), 0)


## 一個節點每級的說明文字。專長的四個節點依分支不同。
static func node_text(branch: Dictionary, node: Dictionary) -> String:
	match node["id"]:
		"ultimate":
			var info: Dictionary = Jobs.CARDS[branch.ultimate]
			return "%s｜二轉後解鎖。\n%s" % [info.name, info.desc]
		"spec_a", "spec_a2":
			return branch["spec_a"]["text"]
		"spec_b", "spec_b2":
			return branch["spec_b"]["text"]
	return node["text"]


## 某個分支已經投入幾點。
static func branch_points(levels: Dictionary, branch_id: String) -> int:
	var total := 0
	for node in NODES:
		total += level(levels, branch_id, node["id"])
	return total


## 全部已經用掉幾點。
static func spent(levels: Dictionary) -> int:
	var total := 0
	for node_key: String in levels:
		total += levels[node_key]
	return total


static func row_threshold(row: int) -> int:
	return (row - 1) * POINTS_PER_ROW


## 現在能不能把這個節點再點一級。可以的話回傳空字串，不行的話回傳原因。
static func blocked_reason(levels: Dictionary, points_left: int, branch_id: String, node_id: String) -> String:
	var node := node_def(node_id)
	if node.is_empty():
		return "沒有這個節點"
	if node.get("locked", false):
		return "尚未開放"
	if level(levels, branch_id, node_id) >= node["max"]:
		return "已經點滿"
	if points_left <= 0:
		return "天賦點不夠"
	var need := row_threshold(node["row"])
	if branch_points(levels, branch_id) < need:
		return "這個分支要先投入 %d 點" % need
	var requirements: Dictionary = node.get("req", {})
	for required: String in requirements:
		if level(levels, branch_id, required) < requirements[required]:
			return "需要先把「%s」點到 %d 級" % [node_def(required)["name"], requirements[required]]
	return ""


## 這張卡屬於哪個分支、是那個分支的主攻、輔助還是強化。不屬於任何分支時回傳空字典。
static func card_slot(job: String, card: String) -> Dictionary:
	for branch: Dictionary in branches(job):
		for role in ["main", "support", "boost", "ultimate"]:
			if branch[role] == card:
				return {"branch": branch["id"], "role": role}
	return {}


## 這張卡現在能不能在局內出現。主攻卡天生可用；輔助卡與強化卡要先點對應的技能節點。
static func card_unlocked(job: String, levels: Dictionary, card: String) -> bool:
	var slot := card_slot(job, card)
	if slot.is_empty() or slot["role"] == "main":
		return true
	return level(levels, slot["branch"], slot["role"]) >= 1


## 天賦給某一張卡的加成。what 可以是：
##   damage   傷害（主攻卡：主攻熟練；全部的卡：流派精通）
##   effect   效果（輔助卡與強化卡：對應的技能節點；全部的卡：流派精通）
##   reach    範圍與射程（主攻卡：主攻擴展）
##   cooldown 冷卻縮短的比例（主攻卡：主攻疾速）
static func card_bonus(job: String, levels: Dictionary, card: String, what: String) -> float:
	var slot := card_slot(job, card)
	if slot.is_empty():
		return 0.0
	var branch_id: String = slot["branch"]
	var role: String = slot["role"]
	var mastery := MASTERY_PER_LEVEL * level(levels, branch_id, "mastery")
	match what:
		"damage":
			if role == "main":
				return MAIN_DAMAGE_PER_LEVEL * level(levels, branch_id, "main") + mastery
			return CARD_EFFECT_PER_LEVEL * level(levels, branch_id, role) + mastery
		"effect":
			if role == "main":
				return mastery
			return CARD_EFFECT_PER_LEVEL * level(levels, branch_id, role) + mastery
		"reach":
			return REACH_PER_LEVEL * level(levels, branch_id, "reach") if role == "main" else 0.0
		"cooldown":
			return SPEED_PER_LEVEL * level(levels, branch_id, "speed") if role == "main" else 0.0
	return 0.0


## 三選一時，這張卡的權重要乘上多少（流派親和）。
static func weight_scale(job: String, levels: Dictionary, card: String) -> float:
	var slot := card_slot(job, card)
	if slot.is_empty():
		return 1.0
	return 1.0 + AFFINITY_PER_LEVEL * level(levels, slot["branch"], "affinity")


## 首次取得這張卡時直接是 Lv 2 的機率（高階起手）。
static func head_start_chance(job: String, levels: Dictionary, card: String) -> float:
	var slot := card_slot(job, card)
	if slot.is_empty():
		return 0.0
	return HEAD_START_PER_LEVEL * level(levels, slot["branch"], "head_start")


## 專長甲、專長乙與它們的進階節點加在戰鬥數值上的量。隨時有效，不管這一局拿了哪些卡。
static func stat_bonus(job: String, levels: Dictionary) -> Dictionary:
	var result := {}
	for branch: Dictionary in branches(job):
		for spec in ["spec_a", "spec_b"]:
			var count := level(levels, branch["id"], spec) + level(levels, branch["id"], spec + "2")
			if count > 0:
				var stat: String = branch[spec]["stat"]
				result[stat] = result.get(stat, 0.0) + branch[spec]["value"] * count
	return result


## 樹的大小：幾欄、幾排。
const TREE_COLUMNS := 5
const TREE_ROWS := 7

## 專長節點的圖示：依加的是哪一項戰鬥數值。
const STAT_ICONS := {
	"attack_speed": "talent_attack_speed.png",
	"max_hp": "talent_max_hp.png",
	"crit_rate": "talent_crit_rate.png",
	"crit_damage": "talent_crit_damage.png",
	"shield": "talent_shield.png",
	"defense": "talent_defense.png",
}
const NODE_ICONS := {
	"reach": "talent_reach.png",
	"affinity": "talent_affinity.png",
	"speed": "talent_speed.png",
	"head_start": "talent_head_start.png",
	"mastery": "talent_mastery.png",
	"ultimate": "talent_ultimate.png",
}


## 一個節點在天賦樹上用哪一張圖示。技能節點用那張卡自己的圖示。
static func node_icon(branch: Dictionary, node_id: String) -> String:
	match node_id:
		"main", "support", "boost":
			return CardData.info(branch[node_id])["icon"]
		"spec_a", "spec_a2":
			return STAT_ICONS.get(branch["spec_a"]["stat"],CardData.info(branch["main"]).icon)
		"spec_b", "spec_b2":
			return STAT_ICONS.get(branch["spec_b"]["stat"],CardData.info(branch["main"]).icon)
	return NODE_ICONS.get(node_id, "")


## 一個分支最多能投入幾點（還沒開放的節點不算）。
static func branch_capacity() -> int:
	var total := 0
	for node in NODES:
		if not node.get("locked", false):
			total += node["max"]
	return total
