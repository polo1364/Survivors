class_name ClassSets
extends RefCounted
## 職業套裝。件數、效果和文字都來自戰鬥規則（tools/class_sets.js），這裡只算目前的強度。


## 這個職業的套裝；沒有就是空的。job 是新版的職業代號。
static func for_job(job: String) -> Dictionary:
	for set_data: Dictionary in Advancement.data.classSets.values():
		if set_data.cls==Advancement.cls(job): return set_data
	return {}


static func of(g: Dictionary) -> Dictionary:
	if Advancement.data.bases.get(g.get("legacy_base",""),{}).get("cls","")=="": return {}
	for set_data: Dictionary in Advancement.data.classSets.values():
		for piece: Array in set_data.pieces:
			if piece[0]==g.get("legacy_base",""): return set_data
	return {}


static func level_factor(level: int) -> float:
	return 0.5+0.5*(clampi(level,1,75)-1)/74.0


## 裝備本身的數值倍率，跟著關卡和那個職業現在的等級走。
static func power(g: Dictionary, level := 0) -> float:
	var set_data := of(g)
	if set_data.is_empty(): return 1.0
	if level==0:
		var save := (Engine.get_main_loop() as SceneTree).root.get_node_or_null("SaveData") as SaveStore
		level = save.job_level(LegacyIds.JOBS[set_data.cls][0]) if save else 1
	return (1+0.03*(g.stage-1))*(1+0.15*(2*level_factor(level)-1))


## 身上穿了哪幾件：代號 → 關卡。同一件穿兩個只算一次，取關卡高的。
static func worn(save: SaveStore, job: String) -> Dictionary:
	var result := {}
	var own := for_job(job)
	for uid in save.inventory.worn.get(job,{}).values():
		var g: Dictionary = save.inventory.gear[uid]
		if not own.is_empty() and of(g)==own: result[g.legacy_base] = maxi(result.get(g.legacy_base,0),g.stage)
	return result


## 效果強度：身上套裝的平均關卡 × 職業等級。
static func strength(stages: Array, level: int) -> float:
	var sum := 0.0
	for stage in stages: sum += stage
	return 0.0 if stages.is_empty() else (0.4+0.1*sum/stages.size())*level_factor(level)


static func effect_text(effect: Array, factor: float) -> String:
	var parts: PackedStringArray = effect[2].split("@")
	var text := parts[0]
	for i in effect[3].size():
		var value: float = effect[3][i]*factor
		text += (str(roundi(value)) if effect[3][i]>=100 else String.num(value,1).trim_suffix(".0"))+parts[i+1]
	return (Engine.get_main_loop() as SceneTree).root.tr(text)


## 目前生效、會直接加在數值上的部分。
static func stats(save: SaveStore, job: String) -> Dictionary:
	var own := for_job(job)
	var pieces := worn(save,job)
	var result := {}
	if own.is_empty(): return result
	var factor := strength(pieces.values(),save.job_level(job))
	for effect: Array in own.effects:
		if pieces.size()<int(effect[0]): continue
		for key: String in effect[4]: LegacySave.add_stat(result,key,effect[4][key]*factor)
	return result


## 某一個按比例的加成目前是多少（例如 gold）。
static func rate(save: SaveStore, job: String, key: String) -> float:
	var pieces := worn(save,job)
	for effect: Array in for_job(job).get("effects",[]):
		if effect.size()>5 and pieces.size()>=int(effect[0]) and effect[5].has(key):
			return effect[5][key]*strength(pieces.values(),save.job_level(job))
	return 0.0


## 按比例加的部分（防禦、護盾、最大生命、範圍），等其他數值都算好再套。
static func apply_rates(stats_now: CharacterStats, save: SaveStore, job: String) -> void:
	var own := for_job(job)
	var pieces := worn(save,job)
	var factor := strength(pieces.values(),save.job_level(job))
	for effect: Array in own.get("effects",[]):
		if effect.size()<6 or pieces.size()<int(effect[0]): continue
		for key: String in effect[5]:
			var rate: float = effect[5][key]*factor
			match key:
				"maxHp": stats_now.add_bonus({"max_hp_percent":(1+stats_now.bonus["max_hp_percent"])*rate})
				"def": stats_now.add_bonus({"defense":stats_now.defense()*rate})
				"shieldMax": stats_now.add_bonus({"shield":stats_now.shield()*rate})
				"area": stats_now.add_bonus({"area":rate})


## 背包裡已經有的部位，給掉落優先補缺的那幾件。
static func owned(save: SaveStore) -> Array:
	var result := []
	for g: Dictionary in save.inventory.gear.values()+save.inventory.reserve:
		if not of(g).is_empty() and not result.has(g.legacy_base): result.append(g.legacy_base)
	return result
