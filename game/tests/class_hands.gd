extends SceneTree
# Independent expectations from docs/職業文字草稿.md, lines 50-88.
const MAIN := {
	"swordsman":"sword dagger mace","sword_saint":"katana sword",
	"berserker":"axe greatsword","heavy_knight":"spear mace","paladin":"mace sword",
	"assassin":"dagger katar","fighter":"knuckle","ranger":"bow dagger",
	"thief":"throwing dagger","mage":"wand staff tome","chronomancer":"wand staff tome",
	"necromancer":"scythe staff","warlock":"talisman tome","spellblade":"runeblade sword",
	"engineer":"gun mace"
}
const SHIELDS := ["swordsman","heavy_knight","paladin","assassin","thief","mage","chronomancer"]
const DUAL := {"assassin":"dagger","thief":"throwing"}
const TWO := ["staff","bow","katana","axe","greatsword","katar","knuckle","scythe"]
var checks := 0
var failures := 0

func check(ok: bool, context: Variant) -> void:
	checks += 1
	if not ok:
		failures += 1
		if failures<12: push_error(str(context))

func _initialize() -> void:
	var bag := Inventory.new()
	for key in LegacyIds.GEAR:
		var g := LegacySave.equipment({"base":key,"q":0})
		if LootData.BASE[g.id].slot in ["武器","盾牌"]: bag.gear[key] = g
	for job in Jobs.IDS:
		var cls := Advancement.cls(job)
		for key in bag.gear:
			bag.worn.clear()
			var g: Dictionary = bag.gear[key]
			var t := Inventory.weapon_type(g)
			var info: Dictionary = Advancement.data.bases[key]
			var allowed: bool = not info.saint or info.cls==cls
			var primary: bool = allowed and t in MAIN[job].split(" ")
			var secondary: bool = allowed and (job in SHIELDS if t=="" else DUAL.get(job)==t)
			check(bag.equip(job,key,"盾牌")==secondary,[job,key,"off"])
			bag.worn.clear()
			check(bag.equip(job,key,"武器")==primary,[job,key,"main"])
			if not primary: continue
			var main := bag.worn.duplicate(true)
			for other in bag.gear:
				if other==key: continue
				var item: Dictionary = Advancement.data.bases[other]
				var type := Inventory.weapon_type(bag.gear[other])
				var ok: bool = t not in TWO and (not item.saint or item.cls==cls)
				ok = ok and (job in SHIELDS if type=="" else DUAL.get(job)==type)
				bag.worn = main.duplicate(true)
				check(bag.equip(job,other,"盾牌")==ok,[job,key,other])
				if not ok: check(bag.worn==main,"rejected changed state")
		check(bag.equip(job,Advancement.data.jobs[cls].starter,"武器"),job)
	for job in ["mage","assassin","ranger","swordsman","thief"]:
		var ids := ["oak_staff","katar","bow","iron_sword","shuriken"]
		var key: String = ids[["mage","assassin","ranger","swordsman","thief"].find(job)]
		for reverse in [false,true]:
			var loaded := Inventory.new()
			var slots := {"盾牌":"2","武器":"1"} if reverse else {"武器":"1","盾牌":"2"}
			loaded.restore({"gear":{"1":bag.gear[key],"2":bag.gear.buckler},"worn":{job:slots}})
			check(loaded.gear.size()==2 and loaded.worn[job].get("武器")=="1",job)
			check(loaded.worn[job].has("盾牌")==(job in ["swordsman","thief"]),job)
	bag.worn.clear()
	check(bag.equip("assassin","dagger","武器") and bag.equip("assassin","stiletto","盾牌"),"dual")
	check(bag.equip("assassin","katar","武器") and not bag.worn.assassin.has("盾牌"),"two hands")
	check(bag.equip("mage","buckler","盾牌") and bag.equip("mage","oak_staff","武器") and not bag.worn.mage.has("盾牌"),"staff")
	var blade := LegacySave.equipment({"base":"dagger","q":0,"lines":[{"k":"crit","v":0.1}]})
	var normal := LootData.gear_stats(blade)
	var half := LootData.gear_stats(blade,true)
	check(is_equal_approx(normal.phys_damage*0.5,half.phys_damage) and normal.crit_rate==half.crit_rate,"offhand bonus")
	print(checks," hand rules, ",failures," errors")
	quit(1 if failures else 0)
