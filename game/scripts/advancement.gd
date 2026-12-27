class_name Advancement
extends RefCounted

static var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://locales/advancement.json"))
const SLOTS := ["weapon","shield","head1","head2","head3","armor","cloak","shoes","acc1","acc2"]


static func cls(job: String) -> String:
	for id in LegacyIds.JOBS:
		if LegacyIds.JOBS[id][0]==job: return id
	return "swordsman"


static func rank(save: SaveStore) -> int:
	return int(save.legacy.get("ranks",{}).get(save.selected_job,0))


## 現在的職業不能穿這件裝備的原因；可以穿就回傳空字串。左手能不能放武器由 Inventory 決定。
static func blocked(save: SaveStore, g: Dictionary) -> String:
	var name := cls(save.selected_job)
	var base: Dictionary = data.bases.get(g.get("legacy_base",""),{})
	var slot: String = LootData.BASE[g.id].slot
	var rule: Dictionary = data.classGear[name]
	var fits: bool = base.get("cls","") in ["",name]
	if slot=="武器": fits = fits and Inventory.weapon_type(g) in rule.weapons
	elif slot=="盾牌": fits = fits and rule.shield
	if not fits: return "這個職業不能用"
	var tier := maxi(2 if base.get("saint",false) else 0,int(g.get("rank",1))-1)
	if tier>rank(save): return ["二轉後才能用","三轉後才能用"][tier-1]
	if slot=="盾牌" and save.inventory.main_type(save.selected_job) in data.twoHand: return "拿著雙手武器時不能拿盾牌"
	return ""


static func cost(save: SaveStore) -> Array:
	var tier := rank(save)
	if tier>=2: return []
	var req: Dictionary = data.jobs[cls(save.selected_job)]["job"+str(tier+2)]
	return [int(req.needJobLv),1 if tier==0 else 4,int(req.needScore)]


static func promote(save: SaveStore) -> bool:
	if not can_promote(save): return false
	save.legacy.get_or_add("ranks",{})[save.selected_job] = rank(save)+1
	return save.save_file()


static func tier_points(job_level: int, tier: int) -> int:
	return clampi(job_level-[0,20,50][tier],0,[20,30,25][tier])


## 重置某一轉的天賦，點數全部退回。免費。
static func reset_tier(save: SaveStore, tier: int) -> void:
	for id in data.jobs[cls(save.selected_job)].branches: save.legacy.get("advanced",{}).erase(id+str(tier+1))
	save.save_file()


## 還沒用掉、而且現在就點得下去的天賦點（二轉、三轉）。
static func unspent(save: SaveStore) -> int:
	var total := 0
	for tier in range(1,rank(save)+1): total += remaining(save,tier)
	return total


static func can_promote(save: SaveStore) -> bool:
	var need := cost(save)
	return not need.is_empty() and save.job_level(save.selected_job)>=need[0] and save.cleared_stages.has(need[1]) and save.inventory.score(save.selected_job)>=need[2]


static func remaining(save: SaveStore, tier: int) -> int:
	var points := tier_points(save.job_level(save.selected_job),tier)
	var talents: Dictionary = save.legacy.get("advanced",{})
	for id in data.jobs[cls(save.selected_job)].branches:
		for lv in talents.get(id+str(tier+1),{}).values(): points -= int(lv)
	return maxi(0,points)


static func learn(save: SaveStore, branch: String, node: Dictionary, commit := true) -> bool:
	var tree: Dictionary = data.trees[branch]
	if not tree.base in data.jobs[cls(save.selected_job)].branches or rank(save)<tree.tier or remaining(save,tree.tier)<=0: return false
	var levels: Dictionary = save.legacy.get_or_add("advanced",{}).get_or_add(branch,{})
	var spent := 0
	for lv in levels.values(): spent += int(lv)
	if spent<5*node.row or levels.get(node.key,0)>=node.max: return false
	if not commit: return true
	levels[node.key] = int(levels.get(node.key,0))+1
	return save.save_file()


static func active(save: SaveStore) -> bool:
	for factor in difficulty(save).values():
		if float(factor)>1: return true
	if save.pending_trial!="" or save.legacy.get("star","")!="" or save.legacy.has("run") or rank(save)>0 or save.legacy.has("id"): return true
	for uid in save.inventory.worn.get(save.selected_job,{}).values():
		var g: Dictionary = save.inventory.gear[uid]
		if g.has("legacy_base") or not g.get("afx",[]).is_empty(): return true
		for card in g.cards:
			if card!="heart_blight" and data.cards.has(LegacyIds.CARDS.find_key(card)): return true
	return false


static func difficulty(save: SaveStore) -> Dictionary:
	return save.legacy.get("diffs",{}).get(str(save.destination-1),save.legacy.get("diff",{}) if save.destination==1 else {})


static func request(save: SaveStore) -> Dictionary:
	var job := save.selected_job
	var name := cls(job)
	var bag := save.inventory
	var tal: Dictionary = save.legacy.get("advanced",{}).duplicate(true)
	for i in 3:
		var tree := {}
		for key in LegacySave.TALENTS:
			var level: int = save.talent_levels(job).get(TalentData.key(Jobs.BRANCHES[job][i].id,LegacySave.TALENTS[key]),0)
			if level: tree[key] = level
		tal[LegacyIds.JOBS[name][i+1]] = tree
	var profile := {"cls":name,"job2":rank(save)>0,"job3":rank(save)==2,"talents":tal,"baseLv":save.base_level,
		"jobLv":save.job_level(job),"alloc":save.allocations.get(job,{}),"bag":[],"equipped":{},"star":save.legacy.get("star",""),
		"perm":save.legacy.get("perm",{"attack":0,"speed":0,"hp":0,"pickup":0,"fortune":0,"reroll":0}),"diff":difficulty(save),"gender":save.legacy.get("gender","m")}
	var extra := {"stats":{},"attrs":{},"cards":[],"gear":[]}
	var worn: Dictionary = bag.worn.get(job,{})
	var bonuses := {}
	var seen := {}
	for slot in worn:
		var g: Dictionary = bag.gear[worn[slot]]
		var cards := []
		for card in g.cards:
			var id: Variant = LegacyIds.CARDS.find_key(card)
			if id!=null: cards.append(id)
		if g.has("legacy_base"):
			var uid := int(worn[slot])
			profile.bag.append({"base":g.legacy_base,"rank":g.rank,"roll":g.roll,"tier":g.stage,"q":g.q,"prefix":g.prefix,
				"prefixV":g.prefix_value,"uid":uid,"cards":cards,"refine":g.plus,"lines":g.legacy_lines,"afx":g.get("afx",[])})
			profile.equipped[SLOTS[LootData.SLOTS.find(slot)]] = uid
		else:
			bag._add(bonuses,LootData.gear_stats(g,slot=="盾牌"))
			for card in g.cards:
				seen[card] = seen.get(card,0)+1
				if seen[card]<=3: bag._add(bonuses,LootData.CARDS[card].stats)
			extra.cards.append_array(cards)
			extra.gear.append({"q":g.q,"afx":g.get("afx",[])})
	if bag.active!="":
		var pet: Variant = LegacyIds.PETS.find_key(bag.active)
		if pet!=null:
			profile.pet = pet
			profile.pets = {pet:{"aff":bag.pets[bag.active],"evo":bag.evolution.get(bag.active,0)}}
		else: bag._add(bonuses,LootData.PETS[bag.active].stats,bag.pet_factor(bag.active))
	for key in bonuses:
		var stat: Variant = LegacyIds.STAT.find_key(key)
		if stat!=null: extra.stats[stat] = bonuses[key]
		elif key in GameData.ATTRS: extra.attrs[key] = bonuses[key]
	# 蝕刻：拾取範圍與金幣換算成永久強化的階數，一起進戰鬥。
	var etched := SaveStore.etch_bonus(save.etch)
	extra.stats.drop = extra.stats.get("drop",0.0)+etched.drop
	profile.perm = profile.perm.duplicate()
	profile.perm.pickup = float(profile.perm.get("pickup",0))+etched.pickup/0.08
	profile.perm.fortune = float(profile.perm.get("fortune",0))+etched.gold/0.08
	return {"trial":save.pending_trial,"profile":profile,"run":save.legacy.get("run"),"extra":extra,"stage":save.destination,
		"sets":ClassSets.owned(save)}

static func roll_affixes(g: Dictionary, rng: RandomNumberGenerator) -> void:
	var slot: String = LootData.BASE[g.id].slot
	var pool := "weapon" if slot=="武器" else "guard" if slot in ["盾牌","護甲"] else "move" if slot in ["披肩","鞋子"] else "mind"
	var ids := []
	for id in data.affixes:
		if data.affixes[id].pool==pool: ids.append(id)
	g.afx = []
	for i in (2 if g.q==5 else 1):
		g.afx.append({"id":ids.pop_at(rng.randi_range(0,ids.size()-1)),"p":rng.randf_range(0.4,1.0)})

static func fusion(main: Dictionary, a: Dictionary, mat: Dictionary, b: Dictionary) -> Dictionary:
	var pair := [a.id,b.id]
	pair.sort()
	var recipe: Dictionary = data.fusions["+".join(pair)]
	var chance: int = [0,0,0,30,50,70][mat.q]+(15 if a.id==b.id else 0)+5*int(main.get("fzFail",0))
	return {"recipe":recipe,"chance":mini(90,chance),"cost":200*main.stage}


static func fuse(save: SaveStore, uid: String, ai: int, material: String, bi: int, roll: float) -> String:
	var bag := save.inventory
	if uid==material or not bag.gear.has(uid) or not bag.gear.has(material) or bag.in_use(material) or bag.locked(material): return "無法合成"
	var g: Dictionary = bag.gear[uid]
	var m: Dictionary = bag.gear[material]
	if ai<0 or bi<0 or ai>=g.get("afx",[]).size() or bi>=m.get("afx",[]).size(): return "無法合成"
	for a in g.afx:
		if a.has("fz"): return "已合成"
	var entry := fusion(g,g.afx[ai],m,m.afx[bi])
	var stone := LootData.stone_id(g.stage)
	if save.gold<entry.cost or bag.stones.get("通用",0)+bag.stones.get(stone,0)<3: return "金幣或精煉石不足"
	var used := mini(3,bag.stones.get(stone,0))
	bag.stones[stone] = bag.stones.get(stone,0)-used
	bag.stones["通用"] = bag.stones.get("通用",0)-(3-used)
	save.gold -= int(entry.cost)
	for id in m.cards.duplicate(): bag.unsocket(material,id)
	bag.gear.erase(material)
	if not bag.reserve.is_empty(): bag.receive([bag.reserve.pop_front()],0)
	if roll*100<entry.chance:
		g.afx[ai].fz = entry.recipe.name
		g.afx[ai].fz2 = m.afx[bi].id
		g.erase("fzFail")
		return "合成成功"
	g.fzFail = int(g.get("fzFail",0))+1
	return "合成失敗"


static func title(job: String, legacy: Dictionary) -> String:
	var tier := clampi(legacy.get("ranks",{}).get(job,0),0,2)
	return data.jobs[cls(job)].tiers[tier] if tier else Jobs.LIST[Jobs.IDS.find(job)].name


static func affix_text(a: Dictionary, q: int) -> String:
	var d: Dictionary = data.affixes[a.id]
	var mult := 1.0+0.1*maxi(0,q-3)
	var raw := lerpf(d.v[0],d.v[1],a.p)
	var value := raw/mult if d.get("inv",false) else raw*mult
	if d.get("int",false): value = roundf(value)
	if d.get("dec",false): value = roundf(value*100)/100
	return str(d.template).replace("@%",String.num(roundf(value*1000)/10,1).trim_suffix(".0")+"%").replace("@",String.num(value,2).trim_suffix(".0"))
