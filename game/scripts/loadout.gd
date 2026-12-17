class_name Loadout
extends RefCounted
## 這一局目前持有的卡片、各自的等級，以及升級時累積的強化（GDD §4）。
## 技能欄放職業技能卡（主攻、輔助、強化），被動欄放通用被動卡；普攻天生就有，不佔欄位。

const SKILL_SLOTS := 4
const PASSIVE_SLOTS := 4

var advanced := false
## 卡片 id → 等級。普攻一開始就是 Lv 1。
var levels := {CardData.BASIC: 1}
## 卡片 id → {強化項目: 累積的量}。
var mods := {}
## 這一局用的職業與局外點好的天賦（「分支:節點」→ 等級）。由 main.gd 在開局時設定。
var job := ""
var talent_levels := {}
## 為真時，輔助卡與強化卡要先在天賦點了對應的節點才拿得到（GDD §7.8）。
var lock_cards := false
## 取得的先後順序，介面依這個順序顯示。不含普攻。
var order: Array[String] = []


## 回到開局的狀態：只有 Lv 1 的普攻。
func clear() -> void:
	levels = {CardData.BASIC: 1}
	mods = {}
	advanced = false
	order.clear()


func has(id: String) -> bool:
	return levels.has(id)


## 沒有這張卡時回傳 0。
func level_of(id: String) -> int:
	return levels.get(id, 0)


## 這張卡某個強化項目累積了多少；沒有就是 0。
func mod(id: String, key: String) -> float:
	return mods.get(id, {}).get(key, 0.0)


## 取得一張新卡（Lv 1）。已經有的話不變。
func add(id: String) -> void:
	if levels.has(id):
		return
	levels[id] = 1
	order.append(id)


## 升一級，並把這次抽到的強化加上去。lines 的格式見 CardData.roll_upgrade。
func upgrade(id: String, lines: Array) -> void:
	if not levels.has(id) or levels[id] >= CardData.MAX_LEVEL:
		return
	levels[id] += 1
	if not mods.has(id):
		mods[id] = {}
	for line: Dictionary in lines:
		mods[id][line["key"]] = mods[id].get(line["key"], 0.0) + line["value"]


func skill_cards() -> Array[String]:
	var result: Array[String] = []
	for id in order:
		if not CardData.is_passive(id):
			result.append(id)
	return result


func passive_cards() -> Array[String]:
	var result: Array[String] = []
	for id in order:
		if CardData.is_passive(id):
			result.append(id)
	return result


## 現在能不能拿這張新卡：還沒有、對應的欄位還有空格、需要的主攻卡已經有了。
func can_take(id: String) -> bool:
	if has(id) or id == CardData.BASIC:
		return false
	var info := CardData.info(id)
	if info["role"] == "passive":
		return passive_cards().size() < PASSIVE_SLOTS
	if skill_cards().size() >= SKILL_SLOTS + int(advanced):
		return false
	if not job.is_empty() and Jobs.IDS.has(job) and TalentData.card_slot(job,id).is_empty():
		return false
	if info.role == "ultimate" and not advanced:
		return false
	if lock_cards and not TalentData.card_unlocked(job, talent_levels, id):
		return false
	return not info.has("needs") or has(info["needs"])


## 天賦給某一張卡的加成；what 見 TalentData.card_bonus。
func talent_bonus(id: String, what: String) -> float:
	return TalentData.card_bonus(job, talent_levels, id, what)


## 還沒滿級、可以升級的卡：普攻排第一，其餘依取得順序。
func upgradable() -> Array[String]:
	var result: Array[String] = []
	if levels[CardData.BASIC] < CardData.MAX_LEVEL:
		result.append(CardData.BASIC)
	for id in order:
		if levels[id] < CardData.MAX_LEVEL:
			result.append(id)
	return result


## 所有持有的卡加在戰鬥數值上的量。
func stat_bonuses() -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	for id in order:
		var bonus := CardData.stat_bonus(id, mods.get(id, {}))
		# 鐵壁的護盾量吃天賦「輔助技能」與「流派精通」的效果加成。
		if bonus.has("shield"):
			bonus["shield"] *= 1.0 + talent_bonus(id, "effect")
		if not bonus.is_empty():
			result.append(bonus)
	return result


func link_bonus(id: String) -> float:
	var total := 0.0
	for other in mods:
		if Jobs.CARDS.has(other) and Jobs.CARDS[other].get("needs","") == id:
			total += mod(other,"link")
	return total
