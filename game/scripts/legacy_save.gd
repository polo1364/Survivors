class_name LegacySave
extends RefCounted
## 舊版原文另存，角色以原文雜湊分開。重複匯入不會覆蓋已繼續遊玩的角色。
const LIMIT := 16777216
const TALENTS := {"mastery":"main","specA":"spec_a","support":"support","specB":"spec_b",
	"expand":"reach","affinity":"affinity","enhance":"boost","specA2":"spec_a2",
	"haste":"speed","headstart":"head_start","specB2":"spec_b2","bmastery":"mastery","ultimate":"ultimate"}


static func number(v: Variant, cap := 2147483647) -> int:
	if typeof(v) not in [TYPE_INT,TYPE_FLOAT] or not is_finite(v): return 0
	return clampi(int(v),0,cap)


static func parse(text: String) -> Dictionary:
	if text.length()>LIMIT: return {}
	var data: Variant = JSON.parse_string(text.trim_prefix("\ufeff"))
	if not data is Dictionary: return {}
	var slots := {}
	if data.has("cls"): data = {"tag":"rpg-survivors-backup","v":1,"saves":{"0":text}}
	if data.get("tag")!="rpg-survivors-backup" or data.get("v",1)!=1 or not data.get("saves") is Dictionary: return {}
	for key in data.saves:
		if key.length()!=1 or not key.is_valid_int() or int(key)>8: return {}
		var raw: Variant = data.saves[key]
		if not raw is String: return {}
		var d: Variant = JSON.parse_string(raw)
		if not d is Dictionary or not LegacyIds.JOBS.has(d.get("cls")) or d.get("v",1)!=1: return {}
		for k in ["alloc","talents","perm","cards","pets","equipped"]:
			if not d.get(k,{}) is Dictionary: return {}
		if not d.get("bag",[]) is Array or d.get("bag",[]).size()>1000: return {}
		for g in d.get("bag",[]):
			if not g is Dictionary or not LegacyIds.GEAR.has(g.get("base")): return {}
			if not g.get("cards",[]) is Array or not g.get("lines",[]) is Array: return {}
		var profile := convert_profile(d)
		profile.legacy.slot = int(key)
		profile.legacy.id = key+"-"+raw.sha256_text().left(20)
		var raw_run: Variant = data.runs.get(key) if data.get("runs") is Dictionary else null
		if raw_run is String and raw_run!="":
			var parsed := JSON.new()
			if parsed.parse(raw_run)==OK and parsed.data is Dictionary and parsed.data.get("v")==1:
				var run: Dictionary = parsed.data
				if not run.get("P") is Dictionary or not run.get("enemies") is Array or not run.get("skills") is Dictionary: return {}
				if typeof(run.get("t")) not in [TYPE_INT,TYPE_FLOAT] or run.t<0 or run.t>1e7: return {}
				if typeof(run.get("stage")) not in [TYPE_INT,TYPE_FLOAT] or run.stage!=number(run.stage,5) or run.enemies.size()>5000: return {}
				var hands: Dictionary = profile.inventory.worn.get(profile.selected_job,{})
				for hand in ["weapon","shield"]:
					var slot: String = "武器" if hand=="weapon" else "盾牌"
					if (number(d.get("equipped",{}).get(hand))>0)!=hands.has(slot): run.rebuildGear = true
				profile.legacy.run = run
				profile.legacy.id += "-"+raw_run.sha256_text().left(16)
		if not profile.legacy.has("run"): profile.legacy.id += "-v2"
		slots[key] = profile
	return slots


static func convert_profile(d: Dictionary) -> Dictionary:
	var ids: Array = LegacyIds.JOBS[d.cls]
	var job: String = ids[0]
	var attrs := {}
	for key in GameData.ATTRS: attrs[key] = number(d.get("alloc",{}).get(key),30)
	var levels := {}
	for i in 3:
		var branch: Variant = d.get("talents",{}).get(ids[i+1],{})
		if not branch is Dictionary: continue
		for old in TALENTS:
			var node: String = TALENTS[old]
			var level := number(branch.get(old),TalentData.node_def(node).max)
			if level: levels[TalentData.key(Jobs.BRANCHES[job][i].id,node)] = level
	var advanced := {}
	for id in d.get("talents",{}):
		if not Advancement.data.trees.has(id) or not d.talents[id] is Dictionary: continue
		advanced[id] = {}
		for node in Advancement.data.trees[id].nodes:
			var lv := number(d.talents[id].get(node.key),node.max)
			if lv>0: advanced[id][node.key] = lv
	var cleared := []
	for i in range(1,7):
		if d.get("cleared"+("" if i==1 else str(i)))==true: cleared.append(i)
	var perm := {}
	for key in ["attack","hp","speed","pickup","fortune","reroll"]:
		var n := number(d.get("perm",{}).get(key),10)
		if not d.has("permV"):
			n = [0,1,2,3,5,7][mini(n,5)] if key=="reroll" else ceili(mini(n,5)*(4.0/3.0 if key in ["attack","speed"] else 1.25))
		perm[key] = n
	var bag := Inventory.new()
	for key in d.get("cards",{}):
		if key in LegacyIds.CARDS: bag.cards[LegacyIds.CARDS[key]] = number(d.cards[key])
	var evo := {}
	for key in d.get("pets",{}):
		if key not in LegacyIds.PETS: continue
		var pet: Variant = d.pets[key]
		var id: String = LegacyIds.PETS[key]
		bag.pets[id] = number(pet.get("aff") if pet is Dictionary else pet)
		if pet is Dictionary: evo[id] = number(pet.get("evo"),2)
	bag.evolution = evo
	var active: String = LegacyIds.PETS.get(d.get("pet"),"")
	if bag.pets.has(active): bag.active = active
	bag.stones["通用"] = number(d.get("stones"))
	for item in d.get("bag",[]):
		var g := equipment(item)
		for old in item.get("cards",[]):
			if old not in LegacyIds.CARDS: continue
			var id: String = LegacyIds.CARDS[old]
			if id in g.cards or g.cards.size()>=g.slots:
				bag.cards[id] = bag.cards.get(id,0)+1
			else: g.cards.append(id)
		bag.receive([g],0)
		if not bag.reserve.is_empty(): continue
		var uid := number(item.get("uid"))
		if uid<=0: continue
		for slot in d.get("equipped",{}):
			if number(d.equipped[slot])==uid:
				bag.equip(job,str(bag.serial),{"acc2":"飾品Ⅱ","shield":"盾牌"}.get(slot,LootData.BASE[g.id].slot))
	bag.fix_hands(job)
	return {"version":1,"selected_job":job,"gold":number(d.get("gold")),
		"base_level":maxi(1,number(d.get("baseLv"),75)),"base_exp":number(d.get("baseExp")),
		"jobs":{job:{"level":maxi(1,number(d.get("jobLv"),75)),"exp":number(d.get("jobExp"))}},
		"allocations":{job:attrs},"talents":{job:levels},"cleared_stages":cleared,
		"total_runs":number(d.get("runs")),"total_kills":number(d.get("kills")),"best_time":number(d.get("best")),
		"inventory":bag.snapshot(),"legacy":{"name":str(d.get("name","")).strip_edges().left(20),"perm":perm,
		"advanced":advanced,"ranks":{job:2 if d.get("job3")==true else 1 if d.get("job2")==true else 0},
		"diffs":clean_difficulties(d.get("diffs")),"shop":shop_history(d.get("shop")),
		"star":d.get("star","") if d.get("star") is String else "","diff":d.get("diff",{}) if d.get("diff") is Dictionary else {},
		"gender":"f" if d.get("gender")=="f" else "m","job2":d.get("job2")==true,"job3":d.get("job3")==true}}


static func clean_difficulties(raw: Variant) -> Dictionary:
	var out := {}
	if not raw is Dictionary: return out
	for i in 6:
		var values: Variant = raw.get(str(i))
		if not values is Dictionary: continue
		var settings := {}
		for key in Advancement.data.difficulty:
			var v: Variant = values.get(key)
			if v is int or v is float: settings[key] = clampf(v,1,20)
		out[str(i)] = settings
	return out


static func shop_history(raw: Variant) -> Dictionary:
	if not raw is Dictionary or not raw.get("bought") is Array: return {}
	var bought := []
	for slot in raw.bought:
		if (slot is int or slot is float) and slot>=0 and slot<8 and not bought.has(int(slot)): bought.append(int(slot))
	return {"id":number(raw.get("id")),"tier":number(raw.get("tier"),6),"bought":bought}


static func equipment(item: Dictionary) -> Dictionary:
	var base: String = LegacyIds.GEAR[item.base][0]
	var q := number(item.get("q"),5)
	var lines := []
	for line in item.get("lines",[]):
		if not line is Dictionary or not line.get("k") is String or typeof(line.get("v")) not in [TYPE_FLOAT,TYPE_INT]: continue
		if line.k in LegacyIds.VALUES or line.k.trim_prefix("attr:") in GameData.ATTRS:
			lines.append({"k":line.k,"v":clampf(line.v,0,1000),"p":clampf(line.p,0,1) if typeof(line.get("p")) in [TYPE_INT,TYPE_FLOAT] else 0.0})
	var affixes := []
	if item.get("afx") is Array:
		for a in item.afx:
			if not a is Dictionary: continue
			var id: Variant = "recoil" if a.get("id")=="thorns" else a.get("id")
			if not Advancement.data.affixes.has(id): continue
			var affix := {"id":id,"p":clampf(a.p,0,1) if typeof(a.get("p")) in [TYPE_FLOAT,TYPE_INT] else 0.0}
			if Advancement.data.affixes.has(a.get("fz2")):
				var pair := [id,a.fz2]
				pair.sort()
				var combo: Dictionary = Advancement.data.fusions.get("+".join(pair),{})
				if combo.has("name") and combo.name==a.get("fz"):
					affix.fz = combo.name
					affix.fz2 = a.fz2
			affixes.append(affix)
	var prefix: String = item.prefix if item.get("prefix") is String and item.prefix in GameData.ATTRS else ""
	var roll: float = clampf(item.roll,0.1,3) if typeof(item.get("roll")) in [TYPE_FLOAT,TYPE_INT] else 1.0
	return {"type":"gear","id":base,"legacy_base":item.base,"legacy_lines":lines,"afx":affixes,"fzFail":number(item.get("fzFail"),100),
		"rank":maxi(1,number(item.get("rank"),3)) if LegacyIds.RANKS.has(item.base) else 1,
		"roll":roll,"slots":number(item.get("slots",LootData.SOCKETS[q]),4),"prefix_value":number(item.get("prefixV",LootData.PREFIX[q]),30),
		"stage":maxi(1,number(item.get("tier"),6)),"q":q,"plus":number(item.get("refine"),10),
		"prefix":prefix,"extra":"","cards":[]}


static func write_new(path: String, text: String) -> bool:
	if FileAccess.file_exists(path): return FileAccess.get_file_as_string(path)==text
	var file := FileAccess.open(path+".tmp",FileAccess.WRITE)
	if not file: return false
	file.store_string(text)
	file.close()
	if FileAccess.get_file_as_string(path+".tmp")!=text: return false
	return DirAccess.rename_absolute(path+".tmp",path)==OK


static func install(text: String, directory := "user://") -> Array:
	var profiles := parse(text)
	if profiles.is_empty(): return []
	var backup := directory.path_join("backup-"+text.sha256_text()+".json")
	if not write_new(backup,text): return []
	var paths := []
	for profile in profiles.values():
		var file := directory.path_join("hero-"+profile.legacy.id+".json")
		if not FileAccess.file_exists(file) and not write_new(file,JSON.stringify(profile)): return []
		paths.append(file)
	return paths


static func add_stat(result: Dictionary, key: String, amount: float) -> void:
	if key=="atk": amount *= 0.0025
	var targets: Array = [LegacyIds.STAT.get(key,key.trim_prefix("attr:"))]
	if key in ["atk","dmg"]: targets = ["phys_damage","magic_damage"]
	if key=="haste": targets = ["attack_speed","cast_speed"]
	for stat in targets:
		if stat in GameData.ATTRS or stat in LegacyIds.STAT.values():
			result[stat] = result.get(stat,0.0)+amount


static func gear_stats(g: Dictionary, offhand := false) -> Dictionary:
	var item: Array = LegacyIds.GEAR[g.legacy_base]
	var weapon: bool = LootData.BASE[g.id].slot=="武器"
	var saint := item.size()==4
	var has_trait: bool = weapon and item[2] not in ["atk","dmg"]
	var stat: String = "atk" if weapon else item[2]
	var rank: float = [1.0,1.15,1.3][int(g.rank)-1]
	var mult: float = (1+0.2*(g.stage-1))*LootData.MULT[g.q]*rank
	var power := ClassSets.power(g)
	var factor := power*(1.3 if saint else 1.0)*(0.8 if has_trait else 1.0)
	if offhand and weapon: factor *= Advancement.data.offhandAtk
	if g.legacy_base in ["oak_staff","crystal_staff","star_staff"]: factor *= 1.25
	var result := {}
	add_stat(result,stat,LegacyIds.VALUES[stat]*mult*g.roll*factor*(1+g.plus*0.05))
	if g.prefix!="": add_stat(result,g.prefix,g.prefix_value)
	var lines: Array = []
	for line in g.legacy_lines:
		if line.k.begins_with("attr:"): add_stat(result,line.k,line.v)
		else: lines.append(line)
	if has_trait: lines.append({"k":item[2],"v":LegacyIds.VALUES[item[2]]*0.4*mult*power})
	if saint: lines.append({"k":item[3],"v":LegacyIds.VALUES[item[3]]*0.6*mult})
	for i in lines.size():
		var hits := floori(float(g.plus)/lines.size())+int(g.plus%lines.size()>i)
		add_stat(result,lines[i].k,lines[i].v*(1+hits*0.1))
	return result
