class_name Inventory
extends RefCounted
## 同件裝備可跨職業共用。保存穩定編號，分解不會讓其餘配置錯位。
const CAP := 200
var gear := {}
var worn := {}
var cards := {}
var pets := {}
var evolution := {}
var active := ""
var stones := {}
var reserve: Array = []
var serial := 0
var starters := {}


func snapshot() -> Dictionary:
	return {"gear":gear,"worn":worn,"cards":cards,"pets":pets,"active":active,
		"evolution":evolution,"stones":stones,"reserve":reserve,"starters":starters}


func restore(data: Variant) -> void:
	if not data is Dictionary: return
	if data.get("starters") is Dictionary:
		for job in Jobs.IDS:
			if data.starters.get(job)==true: starters[job] = true
	for pair in [[cards,LootData.CARDS,"cards"],[pets,LootData.PETS,"pets"],[evolution,LootData.PETS,"evolution"],[stones,LootData.STONES+["通用"],"stones"]]:
		var counts: Variant = data.get(pair[2])
		if not counts is Dictionary: continue
		for key in counts:
			if key in pair[1] and typeof(counts[key]) in [TYPE_INT,TYPE_FLOAT]:
				pair[0][key] = maxi(0,int(counts[key]))
	# 精煉石現在只有一種。以前分解得到的低、中、高階石換成同樣數量的通用石。
	for id in LootData.STONES:
		if stones.has(id):
			stones["通用"] = stones.get("通用",0)+stones[id]
			stones.erase(id)
	if pets.has(data.get("active")): active = data.active
	var items: Variant = data.get("gear")
	if items is Dictionary:
		for uid in items:
			if not uid is String or not uid.is_valid_int() or not valid_gear(items[uid]): continue
			gear[uid] = items[uid]
			serial = maxi(serial,uid.to_int())
	if data.get("reserve") is Array:
		for g in data.reserve:
			if valid_gear(g): reserve.append(g)
	if data.get("worn") is Dictionary:
		for job in data.worn:
			if not data.worn[job] is Dictionary: continue
			# 主手先穿，副手才不會被當成主手。
			var slots: Array = data.worn[job].keys()
			if slots.has("武器"):
				slots.erase("武器")
				slots.push_front("武器")
			for slot in slots:
				var uid: Variant = data.worn[job][slot]
				if job is String and slot is String and gear.has(uid): equip(job,uid,slot)
			if job is String: fix_hands(job)


# 舊存檔優先沿用已穿戴的武器或背包內的同款初始武器。
func equip_starter(job: String) -> bool:
	if job not in Jobs.IDS: return false
	if starters.has(job): return true
	if worn.get(job,{}).has("武器"):
		starters[job] = true
		return true
	var base: String = Advancement.data.jobs[Advancement.cls(job)].starter
	for uid in gear:
		if gear[uid].get("legacy_base")==base and worn.get(job,{}).get("盾牌")!=uid:
			if equip(job,uid,"武器"):
				starters[job] = true
				return true
	if gear.size()>=CAP or not LegacyIds.GEAR.has(base): return false
	var item := LegacySave.equipment({"base":base,"q":0,"tier":1,"roll":1,"slots":0})
	receive([item],0)
	if not equip(job,str(serial),"武器"):
		gear.erase(str(serial))
		serial -= 1
		return false
	starters[job] = true
	return true


func valid_gear(g: Variant) -> bool:
	if not g is Dictionary or g.get("type")!="gear" or not LootData.BASE.has(g.get("id")): return false
	for key in ["stage","q","plus"]:
		if not typeof(g.get(key)) in [TYPE_FLOAT,TYPE_INT]: return false
		g[key] = int(g[key])
	if g.stage<1 or g.stage>6 or g.q<0 or g.q>5 or g.plus<0 or g.plus>10: return false
	if g.get("prefix")!="" and not g.get("prefix") in GameData.ATTRS: return false
	if g.get("extra")!="" and not RunItems.DATA.has(g.get("extra")): return false
	if g.has("legacy_base"):
		if not LegacyIds.GEAR.has(g.legacy_base) or not g.get("legacy_lines") is Array: return false
		for key in ["rank","slots","prefix_value","roll"]:
			if typeof(g.get(key)) not in [TYPE_FLOAT,TYPE_INT]: return false
		if g.rank<1 or g.rank>3 or g.slots<0 or g.slots>4: return false
		for line in g.legacy_lines:
			if not line is Dictionary or not line.get("k") is String or typeof(line.get("v")) not in [TYPE_FLOAT,TYPE_INT]: return false
	elif (g.q>0)!=(g.prefix!="") or (g.q>=3)!=(g.extra!=""): return false
	if g.extra==LootData.BASE[g.id].item: return false
	# Only a real true counts as locked; older saves have no such key.
	if typeof(g.get("lock"))!=TYPE_BOOL or not g.lock: g.erase("lock")
	if not g.get("cards") is Array or g.cards.size()>LootData.sockets(g): return false
	for id in g.cards:
		if not LootData.CARDS.has(id) or g.cards.count(id)>1: return false
	return true


func receive(drops: Array, seconds: float) -> Dictionary:
	var result := {"gear":0,"card":0,"egg":0,"stone":0,"gold":0,"overflow":0,"names":[]}
	if active!="": pets[active] += floori(seconds/60.0)
	for d in drops:
		result[d.type] += d.get("count",1)
		result.names.append(LootData.title(d))
		match d.type:
			"gear":
				if gear.size()>=CAP:
					reserve.append(d)
					result.overflow += 1
				else:
					receive_gear(d)
			"card": cards[d.id] = cards.get(d.id,0)+1
			"stone": stones["通用"] = stones.get("通用",0)+d.count
			"egg":
				if pets.has(d.id): result.gold += 200
				else: pets[d.id] = 0
	return result


static func weapon_type(g: Dictionary) -> String:
	if g.is_empty(): return ""
	return Advancement.data.weaponTypes.get(g.get("legacy_base",g.id),"")


func main_type(job: String) -> String:
	return weapon_type(gear.get(worn.get(job,{}).get("武器",""),{}))


func can_equip(job: String, uid: String, slot: String) -> bool:
	return gear.has(uid) and fits(job,gear[uid],slot)


func fits(job: String, g: Dictionary, slot: String) -> bool:
	if not job in Jobs.IDS: return false
	var cls := Advancement.cls(job)
	var rule: Dictionary = Advancement.data.classGear[cls]
	var base: Dictionary = Advancement.data.bases.get(g.get("legacy_base",""),{})
	if base.get("cls","") not in ["",cls]: return false
	var origin: String = LootData.BASE[g.id].slot
	if slot=="武器": return origin==slot and weapon_type(g) in rule.weapons
	if slot=="盾牌":
		if main_type(job) in Advancement.data.twoHand: return false
		if origin==slot: return rule.shield
		return origin=="武器" and rule.has("dual") and weapon_type(g)==rule.dual
	return origin==slot or (slot=="飾品Ⅱ" and origin=="飾品")


func fix_hands(job: String) -> void:
	var slots: Dictionary = worn.get(job,{})
	var off: String = slots.get("盾牌","")
	if off=="": return
	if not can_equip(job,off,"盾牌"): slots.erase("盾牌")
	elif not slots.has("武器") and weapon_type(gear[off])!="":
		slots.erase("盾牌")
		slots["武器"] = off


func equip(job: String, uid: String, slot: String) -> bool:
	if not can_equip(job,uid,slot): return false
	if not worn.has(job): worn[job] = {}
	var old: Variant = worn[job].find_key(uid)
	if old!=null: worn[job].erase(old)
	worn[job][slot] = uid
	fix_hands(job)
	return true


func socket(uid: String, id: String) -> bool:
	if not gear.has(uid) or cards.get(id,0)<1: return false
	var g: Dictionary = gear[uid]
	if g.cards.size()>=LootData.sockets(g) or id in g.cards: return false
	g.cards.append(id)
	cards[id] -= 1
	return true


func unsocket(uid: String, id: String) -> bool:
	if not gear.has(uid) or not gear[uid].cards.has(id): return false
	gear[uid].cards.erase(id)
	cards[id] = cards.get(id,0)+1
	return true


func in_use(uid: String) -> bool:
	for slots in worn.values():
		if slots.values().has(uid): return true
	return false


func locked(uid: String) -> bool:
	return gear.has(uid) and gear[uid].has("lock")


func set_lock(uid: String, on: bool) -> void:
	if not gear.has(uid): return
	if on: gear[uid].lock = true
	else: gear[uid].erase("lock")


func dismantle(uid: String) -> int:
	if not gear.has(uid) or in_use(uid) or locked(uid): return 0
	var g: Dictionary = gear[uid]
	for id in g.cards.duplicate(): unsocket(uid,id)
	if g.q>=3:
		stones["通用"] = stones.get("通用",0)+1
	gear.erase(uid)
	if not reserve.is_empty(): receive_gear(reserve.pop_front())
	return LootData.SELL[g.q]*g.stage


## 大量分解要處理哪些：qualities 是選到的品階；keep_better 留下比身上好的；
## tier 是轉職次數，空的部位要留現在就穿得上的；keep_special 留下精煉過、插了卡或有特殊效果的。穿戴中和上鎖的一律不動，暫存的也一起算。
func junk(job: String, qualities: Array, keep_better: bool, keep_special: bool, tier := 2) -> Dictionary:
	var result := {"gear":[],"reserve":[],"gold":0,"stones":0}
	var used := {}
	for slots: Dictionary in worn.values():
		for uid in slots.values(): used[uid] = true
	var keep := {}
	if keep_better:
		var free := []
		for uid in gear:
			if not used.has(uid): free.append(gear[uid])
		free.append_array(reserve)
		for slot: String in LootData.SLOTS:
			var now: String = worn.get(job,{}).get(slot,"")
			var best := -1
			var score := LootData.score(gear[now]) if now!="" else -1
			for i in free.size():
				if not fits(job,free[i],slot): continue
				var value := LootData.score(free[i])
				# 空的部位只留最好的一件，不然整個背包都算「比較好」。
				if now!="" and value>score: keep[i] = true
				elif now=="" and value>score and int(free[i].get("rank",1))<=tier+1:
					score = value
					best = i
			if best>=0: keep[best] = true
	var index := 0
	for uid in gear:
		if used.has(uid): continue
		if _is_junk(gear[uid],qualities,keep_special) and not keep.has(index):
			result.gear.append(uid)
			_worth(result,gear[uid])
		index += 1
	for i in reserve.size():
		if _is_junk(reserve[i],qualities,keep_special) and not keep.has(index):
			result.reserve.append(i)
			_worth(result,reserve[i])
		index += 1
	return result


func _is_junk(g: Dictionary, qualities: Array, keep_special: bool) -> bool:
	# 上鎖的和職業套裝，大量分解一律留下。
	if g.has("lock") or not ClassSets.of(g).is_empty(): return false
	return g.q in qualities and not (keep_special and (g.plus>0 or not g.cards.is_empty() or not g.get("afx",[]).is_empty()))


func _worth(result: Dictionary, g: Dictionary) -> void:
	result.gold += LootData.SELL[g.q]*g.stage
	if g.q>=3: result.stones += 1


## 分解 junk() 挑出來的裝備，卡片退回卡片匣，再把暫存補進背包。回傳得到的金幣。
func dismantle_all(list: Dictionary) -> int:
	var gone: Array = list.reserve.duplicate()
	gone.reverse()
	var items := []
	for i: int in gone:
		items.append(reserve[i])
		reserve.remove_at(i)
	for uid in list.gear:
		items.append(gear[uid])
		gear.erase(uid)
	for g: Dictionary in items:
		for id in g.cards: cards[id] = cards.get(id,0)+1
	if list.stones: stones["通用"] = stones.get("通用",0)+list.stones
	while gear.size()<CAP and not reserve.is_empty(): receive_gear(reserve.pop_front())
	return list.gold


func receive_gear(g: Dictionary) -> void:
	serial += 1
	gear[str(serial)] = g


func refine(uid: String, gold: int, roll: float) -> int:
	if not gear.has(uid): return 0
	var g: Dictionary = gear[uid]
	var stone := LootData.stone_id(g.stage)
	if stones.get(stone,0)<1: stone = "通用"
	var cost: int = (g.plus+1)*50
	if g.plus>=10 or gold<cost or stones.get(stone,0)<1: return 0
	stones[stone] -= 1
	g.plus = g.plus+1 if roll*100<LootData.SUCCESS[g.plus] else maxi(4,g.plus-1)
	return cost


func pet_level(id: String) -> int:
	var level := 0
	for threshold in LootData.BOND:
		if pets.get(id,-1)>=threshold: level += 1
	return level


func stone_count() -> int:
	var total := 0
	for n in stones.values(): total += int(n)
	return total


## 寵物進化：親密度滿級之後花金幣。進化後親密度重新累積，但 1 級的加成就等於進化前的滿級。
func evolve_cost(id: String) -> int:
	var evo: int = evolution.get(id,0)
	return LootData.EVOLVE_COST[evo] if evo<LootData.EVOLVE_COST.size() else 0


## 不能進化的原因；可以的話回傳空字串。
func evolve_blocked(id: String, gold: int) -> String:
	if not pets.has(id): return "尚未取得"
	var cost := evolve_cost(id)
	if cost==0: return "已經是完全體"
	if pet_level(id)<LootData.BOND.size(): return "親密度還沒滿"
	return "金幣不夠" if gold<cost else ""


## 回傳花掉的金幣；不能進化時回傳 0。
func evolve(id: String, gold: int) -> int:
	if evolve_blocked(id,gold)!="": return 0
	var cost := evolve_cost(id)
	evolution[id] = int(evolution.get(id,0))+1
	pets[id] = 0
	return cost


func pet_factor(id: String) -> float:
	var evo := clampi(evolution.get(id,0),0,2)
	return [1.0,5.0,7.0][evo]+(pet_level(id)-1)*(1.0 if evo==0 else 0.5)


func score(job: String) -> int:
	var sum := 0
	for uid in worn.get(job,{}).values(): sum += LootData.score(gear[uid])
	return sum


func bonuses(job: String) -> Dictionary:
	var result := {}
	var used := {}
	var saint := 0
	for uid in worn.get(job,{}).values():
		var g: Dictionary = gear[uid]
		if g.has("legacy_base") and LegacyIds.GEAR[g.legacy_base].size()==4: saint += 1
		_add(result,LootData.gear_stats(g,worn[job].get("盾牌")==uid))
		for id in g.cards:
			used[id] = used.get(id,0)+1
			if used[id]<=3: _add(result,LootData.CARDS[id].stats)
	if saint>=2: _add(result,{"phys_damage":0.08,"magic_damage":0.08})
	if saint>=4: _add(result,{"crit_damage":0.25,"attack_speed":0.08})
	if active!="": _add(result,LootData.PETS[active].stats,pet_factor(active))
	return result


func _add(total: Dictionary, values: Dictionary, factor := 1.0) -> void:
	for key in values: total[key] = total.get(key,0)+values[key]*factor


func apply(job: String, stats: CharacterStats) -> void:
	var values := bonuses(job)
	for attr in GameData.ATTRS:
		if values.has(attr):
			stats.add_attr(attr,values[attr])
			values.erase(attr)
	stats.add_bonus(values)
