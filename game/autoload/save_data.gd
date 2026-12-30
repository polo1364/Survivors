class_name SaveStore
extends Node
## 跨局保留的進度與存檔（GDD §7.7、§7.9）。以 SaveData 的名字自動載入。
## 目前保存：金幣、基礎等級、各職業的職業等級、通關的關卡、累計統計。
## 每一局結束時依表現結算一次經驗，結算完自動存檔。

const SAVE_PATH := "user://save.json"
## 用測試腳本（-s）執行時改用這個檔，而且每次從全新的進度開始，不會動到真正的存檔。
const TEST_SAVE_PATH := "user://save_test.json"

const MAX_LEVEL := 75
## 一轉天賦最多用幾點；再往上的職業等級換成二轉、三轉的天賦點。
const BASE_TALENT_POINTS := 20
## 一開始就有的屬性點，以及基礎等級每升一級再給幾點。
const START_ATTR_POINTS := 10
const ATTR_POINTS_PER_LEVEL := 2
## 結算經驗的算法：每擊殺一隻、每存活一分鐘各給多少。
const EXP_PER_KILL := 0.2
const EXP_PER_MINUTE := 20.0
## 一場的職業經驗超過這個數，多的只算一成（滿級後換蝕刻的不在此限）。
const JOB_EXP_FULL := 1000.0
const JOB_EXP_OVER := 0.1
## 蝕刻的加成到這一級為止，之後只有等級繼續往上。
const ETCH_BONUS_CAP := 100

var pending_trial := "" # Session only. Trial rewards never enter the expedition save.
var legacy := {}
var path := SAVE_PATH
var base_level := 1
var base_exp := 0.0
## 職業 id → {"level": 等級, "exp": 目前累積的經驗}。
## 本次出發的目的地，重試沿用，讀檔後回城重選。
var destination := 1
var selected_job := "swordsman"
var jobs := {}
## 屬性配點：職業 id → {屬性: 投入幾點}。每個職業各有一套。
var allocations := {}
## 天賦：職業 id → {"分支:節點": 等級}。
var talents := {}
## 單一屬性最多投入幾點。
const ATTR_ALLOC_CAP := 30
## 已經通關的關卡編號。
var cleared_stages: Array = []
var total_runs := 0
var total_kills := 0
var inventory := Inventory.new()
var gold := 0
var best_time := 0.0
## 職業 id → {關卡編號（字串）: 通過的最高難度，0 是平常}。這項紀錄加入前的通關只留在 cleared_stages。
var records := {}
## 職業滿級後多出來的職業經驗換成蝕刻等級，整個角色共用。
var etch := 0
var etch_exp := 0.0
## 還沒領的自選部位傳說裝備。
var etch_gear := 0
## 換電腦搬進度用，見 SaveTransfer。
var uid := ""
var mark := ""
var synced := ""


func _ready() -> void:
	# 用 -s 執行測試腳本時，主迴圈本身掛著那支腳本；正常執行遊戲時沒有。
	# （引擎自己的命令列參數不會出現在 OS.get_cmdline_args() 裡，所以不能用參數判斷。）
	if Engine.get_main_loop().get_script() != null:
		path = TEST_SAVE_PATH
		reset()
	else:
		if FileAccess.file_exists("user://active.txt"):
			var hero := FileAccess.get_file_as_string("user://active.txt")
			if hero==hero.get_file() and hero.begins_with("hero-") and hero.ends_with(".json") and FileAccess.file_exists("user://"+hero):
				path = "user://"+hero
		if not load_file(): recover()


## 使用中的存檔不見或讀不懂時，改用最近一份讀得懂的角色存檔。都沒有就維持原狀。
func recover() -> bool:
	if path==TEST_SAVE_PATH: return false
	var original := path
	var files := [SAVE_PATH]
	for file in DirAccess.get_files_at("user://"):
		if file.begins_with("hero-") and file.ends_with(".json"): files.append("user://"+file)
	files = files.filter(func(file): return file!=original and FileAccess.file_exists(file))
	files.sort_custom(func(a,b): return FileAccess.get_modified_time(a)>FileAccess.get_modified_time(b))
	for file: String in files:
		if JSON.parse_string(FileAccess.get_file_as_string(file)) is Dictionary and switch_profile(file): return true
	return false


func switch_profile(file: String) -> bool:
	if file!=SAVE_PATH and not (file.begins_with("user://hero-") and file=="user://"+file.get_file() and file.ends_with(".json")): return false
	var previous := path
	path = file
	if file!=SAVE_PATH and not load_file():
		path = previous
		load_file()
		return false
	if file==SAVE_PATH: load_file()
	var active := FileAccess.open("user://active.txt",FileAccess.WRITE)
	if active: active.store_string(path.get_file())
	return active!=null


## 有沒有存檔可以讀。
func has_save() -> bool:
	return FileAccess.file_exists(path)


## 開始新遊戲：清掉所有進度，並立刻寫成一份全新的存檔。
func new_game() -> void:
	reset()
	save_file()


func stage_open(number: int) -> bool:
	return number>=1 and number<=StageData.TITLES.size() and (number==1 or cleared_stages.has(number-1) or cleared_stages.has(number))


## 回到全新的進度（不寫檔）。
func reset() -> void:
	pending_trial = ""
	legacy = {}
	inventory = Inventory.new()
	destination = 1
	base_level = 1
	base_exp = 0.0
	selected_job = "swordsman"
	jobs = {}
	allocations = {}
	talents = {}
	talent_refund = {}
	cleared_stages = []
	total_runs = 0
	total_kills = 0
	gold = 0
	best_time = 0.0
	records = {}
	etch = 0
	etch_exp = 0.0
	etch_gear = 0
	uid = ""
	mark = ""
	synced = ""


## 基礎等級從 level 升到下一級需要多少經驗。
static func base_exp_needed(level: int) -> float:
	return 100.0 * level


## 職業等級從 level 升到下一級需要多少經驗。二轉、三轉以後每級要得更多。
static func job_exp_needed(level: int) -> float:
	return (40.0 if level < 20 else 50.0 if level < 50 else 60.0) * level


## 一局結束時依表現給多少經驗（基礎經驗與職業經驗數量相同）。
static func run_exp(kills: int, seconds: float) -> float:
	return kills * EXP_PER_KILL + seconds / 60.0 * EXP_PER_MINUTE


## 一場能拿到的職業經驗。強的時候一場能清掉上萬隻，不壓的話打一場就二轉。
static func run_job_exp(level: int, gained: float) -> float:
	if level >= MAX_LEVEL or gained <= JOB_EXP_FULL: return gained
	return roundf(JOB_EXP_FULL + (gained - JOB_EXP_FULL) * JOB_EXP_OVER)


## 蝕刻從 level 升到下一級需要多少職業經驗。
static func etch_exp_needed(level: int) -> float:
	return 3000.0 + 100.0 * mini(level, ETCH_BONUS_CAP)


## 蝕刻的加成。只給收集方面的能力，不給傷害，職業之間的強弱才不會被拉開。
static func etch_bonus(level: int) -> Dictionary:
	var steps := clampi(level, 0, ETCH_BONUS_CAP)
	return {"drop": steps * 0.0025, "gold": steps * 0.005, "pickup": steps * 0.005}


## 加成到頂以後，升到這一級的獎勵；每 10 級多一件自選部位的傳說裝備。
static func etch_reward(level: int) -> Dictionary:
	if level <= ETCH_BONUS_CAP: return {"gold": 0, "stones": 0, "gear": 0}
	if level % 10 == 5: return {"gold": 5000, "stones": 15, "gear": 0}
	return {"gold": 2000, "stones": 5, "gear": 1 if level % 10 == 0 else 0}


## 某個職業在某一關通過的最高難度；沒有紀錄是 -1。
func best_tier(job: String, stage: int) -> int:
	return int(records.get(job, {}).get(str(stage), -1))


## 第一次通過第 tier 級難度的獎勵。跳著打也會補上中間還沒領的。
func first_clear_reward(job: String, stage: int, tier: int) -> Dictionary:
	var reward := {"gold": 0, "stones": 0}
	for step in range(best_tier(job, stage) + 1, tier + 1):
		reward.gold += 200 * (step + 1)
		reward.stones += step + 1
	return reward


func job_level(job: String) -> int:
	return jobs.get(job, {}).get("level", 1)


func job_exp(job: String) -> float:
	return jobs.get(job, {}).get("exp", 0.0)


## 目前總共有多少屬性點（用掉的也算）。
func attr_points() -> int:
	return START_ATTR_POINTS + ATTR_POINTS_PER_LEVEL * (base_level - 1)


## 某個職業總共有多少一轉天賦點：職業等級的前 20 級每級 1 點。
func talent_points(job: String) -> int:
	return tier_total(job,0) if TalentGrowth.on(job) else mini(BASE_TALENT_POINTS,job_level(job))


## 某個職業某一轉總共有幾點天賦點（不管轉職了沒）。
func tier_total(job: String, tier: int) -> int:
	return TalentGrowth.points(job_level(job),tier) if TalentGrowth.on(job) else Advancement.tier_points(job_level(job),tier)


## 目前這一轉為止能用的天賦點總數（含二轉、三轉的天賦）。
func all_talent_points(job: String) -> int:
	var total := talent_points(job)
	var tier := int(legacy.get("ranks",{}).get(job,0))
	for t in range(1,tier+1): total += tier_total(job,t)
	return total


# ---------------------------------------------------------------- 屬性配點

## 某項屬性已經投入 current 點時，再加 1 點要花多少屬性點（越高越貴）；到上限了回傳 -1。
static func attr_cost(current: int) -> int:
	if current >= ATTR_ALLOC_CAP:
		return -1
	return current / 10 + 1


## 把一項屬性從 0 點到 points 一共要花多少屬性點。
static func attr_total_cost(points: int) -> int:
	var total := 0
	for index in points:
		total += attr_cost(index)
	return total


func allocated(job: String, attr: String) -> int:
	return allocations.get(job, {}).get(attr, 0)


func attr_points_spent(job: String) -> int:
	var total := 0
	var plan: Dictionary = allocations.get(job, {})
	for attr: String in plan:
		total += attr_total_cost(plan[attr])
	return total


func attr_points_left(job: String) -> int:
	return attr_points() - attr_points_spent(job)


## 在一項屬性上再投入 1 點。點數不夠或到上限就不動，回傳 false。
func add_attr_point(job: String, attr: String) -> bool:
	var cost := attr_cost(allocated(job, attr))
	if cost < 0 or cost > attr_points_left(job):
		return false
	if not allocations.has(job):
		allocations[job] = {}
	allocations[job][attr] = allocated(job, attr) + 1
	save_file()
	return true


## 從一項屬性上拿回 1 點（退還當初花的屬性點）。
func remove_attr_point(job: String, attr: String) -> bool:
	if allocated(job, attr) <= 0:
		return false
	allocations[job][attr] -= 1
	save_file()
	return true


## 重置這個職業的配點，屬性點全部退回。免費。
func reset_attrs(job: String) -> void:
	allocations[job] = {}
	save_file()


# ---------------------------------------------------------------- 天賦

func talent_levels(job: String) -> Dictionary:
	return talents.get(job, {})


func talent_points_left(job: String, tier := 0) -> int:
	var used := TalentGrowth.spent(talent_levels(job),tier) if TalentGrowth.on(job) else TalentTrees.spent(talent_levels(job),tier)
	return tier_total(job,tier)-used


## 學會一個天賦節點；tree_id 見 TalentTrees。條件不符就不動，回傳 false。
func learn_talent(job: String, tree_id: String, node_id: String) -> bool:
	if talent_blocked(job,tree_id,node_id)!="": return false
	if TalentGrowth.on(job):
		var mine: Dictionary = talents.get_or_add(job,{})
		mine[tree_id+":"+node_id] = int(mine.get(tree_id+":"+node_id,0))+1
	else: TalentTrees.learn(talents.get_or_add(job,{}),tree_id,node_id)
	save_file()
	return true


## 收回進化天賦的一級；靠它開啟的一起收回。回傳一共退了幾點。
func drop_talent(job: String, branch: String, tier: int, id: String) -> int:
	var before := talent_levels(job)
	var after := TalentGrowth.drop(before,job,branch,tier,id)
	talents[job] = after
	save_file()
	return before.values().reduce(func(a,b): return a+int(b),0)-after.values().reduce(func(a,b): return a+int(b),0)


## 不能學的原因；可以學就回傳空字串。
func talent_blocked(job: String, tree_id: String, node_id: String) -> String:
	var tier: int = TalentGrowth.split(tree_id)[1]
	if tier>int(legacy.get("ranks",{}).get(job,0)): return "轉職後才能投入"
	if TalentGrowth.on(job): return TalentGrowth.blocked(talent_levels(job),talent_points_left(job,tier),job,TalentGrowth.split(tree_id)[0],tier,node_id)
	return TalentTrees.blocked(talent_levels(job),talent_points_left(job,tier),tree_id,node_id)


## 讀檔時退回了改版前天賦點的職業，天賦頁要說明一次。
var talent_refund := {}


## 只留下現在還有效的節點。改版前的節點已經不存在：點數全部退回，讓玩家重新點一次。
func trim_talents(job: String) -> void:
	var levels := talent_levels(job)
	if TalentGrowth.on(job):
		if TalentGrowth.outdated(levels,job): talent_refund[job] = true
		talents[job] = TalentGrowth.rebuilt(levels,range(TalentGrowth.tiers(job)).map(func(t): return tier_total(job,t) if t<=int(legacy.get("ranks",{}).get(job,0)) else 0),job)
		return
	for node_key: String in levels:
		var parts := node_key.split(":")
		if parts.size()!=2 or not TalentTrees.exists(parts[0]) or TalentTrees.node(parts[0],parts[1]).is_empty(): talent_refund[job] = true
	var budgets := []
	var trees := []
	for tier in 3:
		budgets.append(Advancement.tier_points(job_level(job),tier) if tier<=int(legacy.get("ranks",{}).get(job,0)) else 0)
		trees.append_array(TalentTrees.ids(job,tier))
	talents[job] = TalentTrees.rebuilt(levels,budgets,trees)


## 天賦配置：每個職業三組，換組不用花錢。
func talent_set(job: String) -> int:
	return clampi(int(_talent_sets(job).at),0,2)


func use_talent_set(job: String, index: int) -> void:
	var kept := _talent_sets(job)
	if index==talent_set(job): return
	kept.sets[talent_set(job)] = talent_levels(job).duplicate()
	kept.at = index
	talents[job] = {}
	for node_key: String in kept.sets[index]: talents[job][node_key] = int(kept.sets[index][node_key])
	trim_talents(job)
	legacy.get_or_add("talent_sets",{})[job] = kept
	save_file()


func _talent_sets(job: String) -> Dictionary:
	var all: Variant = legacy.get("talent_sets")
	var kept: Variant = all.get(job) if all is Dictionary else null
	if kept is Dictionary and kept.get("sets") is Array and kept.sets.size()==3 and kept.sets.all(func(v): return v is Dictionary) and kept.has("at"): return kept
	return {"at":0,"sets":[{},{},{}]}


## 重置這個職業某一轉的天賦，天賦點全部退回。免費。
func reset_talents(job: String, tier := 0) -> void:
	if TalentGrowth.on(job):
		var kept := talent_levels(job).duplicate()
		for k: String in kept.keys():
			if TalentGrowth.split(k.get_slice(":",0))[1]==tier: kept.erase(k)
		talents[job] = TalentGrowth.rebuilt(kept,range(TalentGrowth.tiers(job)).map(func(_t): return 999),job)
		save_file()
		return
	for node_key: String in talent_levels(job).keys():
		if TalentTrees.tier_of(node_key.get_slice(":",0))==tier: talents[job].erase(node_key)
	save_file()


## 把經驗加上去並處理升級。回傳 [新的等級, 剩下的經驗, 用不到的經驗]。滿級之後經驗不再累積，多的放在第三格。
static func _gain(level: int, current: float, amount: float, needed: Callable, cap := MAX_LEVEL) -> Array:
	current += amount
	while level < cap and current >= needed.call(level):
		current -= needed.call(level)
		level += 1
	if level >= cap:
		return [level, 0.0, current]
	return [level, current, 0.0]


## 結算一局：加經驗、記錄通關與統計，然後存檔。
## 回傳這次結算的內容，給結算畫面顯示。
func settle_run(job: String, kills: int, seconds: float, stage: int, cleared: bool, unspent: int = 0, drops: Array = [], exp_rate := 1.0, tier := 0) -> Dictionary:
	var gained := run_exp(kills, seconds)*exp_rate
	gained = roundf(gained)
	var gold_gained := maxi(0, unspent) + maxi(0, floori(seconds / 60.0)) * 20 + (300 if cleared else 0)
	var pet := inventory.active
	var pet_before := inventory.pet_level(pet)
	var loot := inventory.receive(drops,seconds)
	gold_gained += int(loot.gold)
	gold += gold_gained
	var result := {
		"gold": gold_gained,
		"loot": loot,
		"exp": gained,
		"base_before": base_level,
		"job_before": job_level(job),
		"attr_points_before": attr_points(),
	}
	var talents_before := all_talent_points(job)
	var base_after := _gain(base_level, base_exp, gained, base_exp_needed)
	base_level = base_after[0]
	base_exp = base_after[1]
	result.job_exp = run_job_exp(job_level(job), gained)
	var job_after := _gain(job_level(job), job_exp(job), result.job_exp, job_exp_needed)
	jobs[job] = {"level": job_after[0], "exp": job_after[1]}
	var prize := {"gold": 0, "stones": 0, "gear": 0}
	result["etch_before"] = etch
	result["etch_exp"] = job_after[2]
	etch_exp += job_after[2]
	while etch_exp >= etch_exp_needed(etch):
		etch_exp -= etch_exp_needed(etch)
		etch += 1
		var step := etch_reward(etch)
		for key: String in step: prize[key] += step[key]
	result["etch_after"] = etch
	if prize.gold > 0:
		gold += prize.gold
		inventory.stones["通用"] = inventory.stones.get("通用", 0) + prize.stones
		etch_gear += prize.gear
		result.etch_reward = prize
	result["etch_progress"] = [etch_exp, etch_exp_needed(etch)]

	if cleared and tier > best_tier(job, stage):
		var reward := first_clear_reward(job, stage, tier)
		gold += reward.gold
		inventory.stones["通用"] = inventory.stones.get("通用", 0) + reward.stones
		reward.tier = tier
		result.record = reward
		records.get_or_add(job, {})[str(stage)] = tier
	if cleared and not cleared_stages.has(stage):
		cleared_stages.append(stage)
	total_runs += 1
	total_kills += kills
	best_time = maxf(best_time, seconds)

	result["base_after"] = base_level
	result["job_after"] = job_level(job)
	result["attr_points_gained"] = attr_points() - int(result["attr_points_before"])
	result["talent_points_gained"] = all_talent_points(job) - talents_before
	if pet!="":
		result.pet = {"name":LootData.pet_name(pet,inventory.evolution.get(pet,0)),"bond":floori(seconds/60.0),"before":pet_before,"after":inventory.pet_level(pet)}
	result.saved = save_file()
	return result


## 用掉一次領取機會，換一件指定部位的傳說裝備放進背包。沒領成就回傳空的，次數不會少。
func claim_etch_gear(slot: String) -> Dictionary:
	if etch_gear <= 0 or inventory.gear.size() >= Inventory.CAP: return {}
	var request := Advancement.request(self)
	request.prize = Advancement.SLOTS[LootData.SLOTS.find(slot)].replace("acc1", "acc")
	for i in 5: request.profile["cleared" if i == 0 else "cleared" + str(i + 1)] = stage_open(i + 2)
	var link := BattleLink.new()
	var item: Variant = link.exchange(request).get("item")
	link.close()
	if not item is Dictionary or not LegacyIds.GEAR.has(item.get("base")): return {}
	var g := LegacySave.equipment(item)
	inventory.receive_gear(g)
	etch_gear -= 1
	if save_file(): return g
	inventory.gear.erase(str(inventory.serial))
	inventory.serial -= 1
	etch_gear += 1
	return {}


func to_dict() -> Dictionary:
	return {
		"version": 1,
		"inventory": inventory.snapshot(),
		"legacy":legacy,
		"base_level": base_level,
		"base_exp": base_exp,
		"selected_job": selected_job,
		"jobs": jobs,
		"allocations": allocations,
		"talents": talents,
		"cleared_stages": cleared_stages,
		"total_runs": total_runs,
		"total_kills": total_kills,
		"gold": gold,
		"best_time": best_time,
		"records": records,
		"etch": etch,
		"etch_exp": etch_exp,
		"etch_gear": etch_gear,
		"uid": uid,
		"mark": mark,
		"synced": synced,
	}


func from_dict(data: Dictionary) -> void:
	reset()
	inventory.restore(data.get("inventory"))
	if data.get("legacy") is Dictionary: legacy = data.legacy
	base_level = clampi(int(data.get("base_level", 1)), 1, 75)
	base_exp = float(data.get("base_exp", 0.0))
	if Jobs.IDS.has(data.get("selected_job")):
		selected_job = data.selected_job
	if legacy.get("run") is Dictionary and data.get("inventory") is Dictionary:
		var saved: Variant = data.inventory.get("worn")
		if saved is Dictionary and saved.get(selected_job) is Dictionary:
			for hand in ["武器","盾牌"]:
				if saved[selected_job].get(hand)!=inventory.worn.get(selected_job,{}).get(hand):
					legacy.run.rebuildGear = true
	var saved_jobs: Dictionary = data.get("jobs", {})
	for job: String in saved_jobs:
		var entry: Dictionary = saved_jobs[job]
		# 以前每級要的職業經驗比較多，已經存夠的在這裡直接升級。
		var grown := _gain(clampi(int(entry.get("level", 1)), 1, MAX_LEVEL), float(entry.get("exp", 0.0)), 0.0, job_exp_needed)
		jobs[job] = {"level": grown[0], "exp": grown[1]}
	# JSON 讀回來的數字都是小數，這裡轉回整數。
	var saved_allocations: Dictionary = data.get("allocations", {})
	for job: String in saved_allocations:
		allocations[job] = {}
		for attr: String in saved_allocations[job]:
			allocations[job][attr] = clampi(int(saved_allocations[job][attr]), 0, ATTR_ALLOC_CAP)
	var saved_talents: Dictionary = data.get("talents", {})
	for job: String in saved_talents:
		talents[job] = {}
		for node_key: String in saved_talents[job]:
			talents[job][node_key] = int(saved_talents[job][node_key])
		trim_talents(job)
	# 改版前二轉、三轉的天賦記在另一個地方，一樣退回。
	for id: String in legacy.get("advanced",{}):
		if not Advancement.data.trees.has(id) or legacy.advanced[id].is_empty(): continue
		for row: Array in LegacyIds.JOBS.values():
			if Advancement.data.trees[id].base in row.slice(1): talent_refund[row[0]] = true
	legacy.erase("advanced")
	for stage in data.get("cleared_stages", []):
		cleared_stages.append(int(stage))
	total_runs = int(data.get("total_runs", 0))
	total_kills = int(data.get("total_kills", 0))
	gold = maxi(0, int(data.get("gold", 0)))
	best_time = float(data.get("best_time", 0.0))
	var saved_records: Variant = data.get("records")
	if saved_records is Dictionary:
		for job in saved_records:
			if not Jobs.IDS.has(job) or not saved_records[job] is Dictionary: continue
			for number in StageData.TITLES.size():
				var tier: Variant = saved_records[job].get(str(number + 1))
				if tier is float or tier is int:
					records.get_or_add(job, {})[str(number + 1)] = clampi(int(tier), 0, Advancement.data.rewards.size() - 1)
	etch = LegacySave.number(data.get("etch"))
	etch_gear = LegacySave.number(data.get("etch_gear"))
	etch_exp = clampf(LegacySave.number(data.get("etch_exp")), 0.0, etch_exp_needed(etch) - 1)
	uid = str(data.get("uid", ""))
	mark = str(data.get("mark", ""))
	synced = str(data.get("synced", ""))


func save_file() -> bool:
	mark = str(maxi(int(Time.get_unix_time_from_system()*1000000), mark.to_int()+1))
	if uid == "": uid = "%s-%08x" % [mark, randi()]
	var file := FileAccess.open(path+".tmp", FileAccess.WRITE)
	if file == null:
		push_warning("存檔寫不進去：%s" % path)
		return false
	file.store_string(JSON.stringify(to_dict()))
	file.flush()
	var ok := file.get_error()==OK
	file.close()
	if not ok or DirAccess.rename_absolute(path+".tmp",path)!=OK: return false
	Achievements.note(self)
	return true


## 讀檔。檔案不存在或內容壞掉時，維持全新的進度。
func load_file() -> bool:
	reset()
	if not FileAccess.file_exists(path):
		return false
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if typeof(parsed) != TYPE_DICTIONARY:
		push_warning("存檔讀不懂，改用全新的進度：%s" % path)
		return false
	from_dict(parsed)
	return true
