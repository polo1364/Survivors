extends SceneTree

func _initialize() -> void: run.call_deferred()

func piece(id: String, tier: int) -> Dictionary:
	return LegacySave.equipment({"base":id,"q":2,"tier":tier,"roll":1,"refine":0,"rank":1,"lines":[],"afx":[]})

func wear_set(save: SaveStore, job: String, name: String, tier: int) -> void:
	save.selected_job = job
	for row: Array in Advancement.data.classSets[name].pieces:
		var uid := str(save.inventory.gear.size()+1)
		save.inventory.receive([piece(row[0],tier)],0)
		assert(Advancement.blocked(save,save.inventory.gear[uid])=="",row[0])
		var slot: String = LootData.BASE[save.inventory.gear[uid].id].slot
		if slot=="飾品" and save.inventory.worn.get(job,{}).has("飾品"): slot = "飾品Ⅱ"
		if slot=="武器" and save.inventory.worn.get(job,{}).has("武器"): slot = "盾牌"
		assert(save.inventory.equip(job,uid,slot),row[0])

func run() -> void:
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://class-sets-fixture.json"
	save.inventory = Inventory.new()
	save.base_level = 75
	for d: Dictionary in Advancement.data.classSets.values():
		for row: Array in d.pieces:
			assert(LegacyIds.GEAR[row[0]].size()==3 and LegacyIds.GEAR[row[0]][1]==row[1],row[0])
			assert(ResourceLoader.exists("res://assets/sprites/legacy/equip_%s.webp"%row[0]),row[0])
	var link := BattleLink.new()
	for row in [["swordsman","lion","swordsman",10],["sword_saint","frost","bladesaint",9],
			["heavy_knight","rock","knight",10],["paladin","dawn","paladin",10],["berserker","wolf","berserker",9],["fighter","tiger","monk",9],
			["assassin","spider","assassin",10],["thief","fox","thief",10],["ranger","hawk","ranger",9],["engineer","gear","engineer",9],
			["mage","nova","mage",10],["chronomancer","sands","chrono",10],["necromancer","skull","necro",9],["warlock","crow","warlock",9],["spellblade","gemini","spellblade",9]]:
		var job: String = row[0]
		save.jobs[job] = {"level":1,"exp":0.0}
		wear_set(save,job,row[1],1)
		var worn := ClassSets.worn(save,job)
		assert(worn.size()==row[3])
		assert(is_equal_approx(ClassSets.strength(worn.values(),1),0.25))
		assert(is_equal_approx(ClassSets.strength([6,6],75),1.0))
		var first: Dictionary = save.inventory.gear[save.inventory.worn[job]["武器"]]
		var low: Dictionary = LootData.gear_stats(first)
		save.jobs[job].level = 75
		var high: Dictionary = LootData.gear_stats(first)
		for key in low: assert(high[key]>low[key]*1.1,key)
		# 戰鬥規則算出來的強度要和畫面上的一樣。
		var request := Advancement.request(save)
		assert(request.sets.size()>=row[3])
		request.stage = 1
		var state := link.exchange(request)
		assert(not state.has("error"),str(state.get("error")))
		var cset: Dictionary = state.run.gear.cset
		assert(cset.id==row[1] and cset.n==row[3])
		assert(is_equal_approx(cset.k,ClassSets.strength(worn.values(),75)))
		# 按比例加的效果，數值頁也要看得到。
		var plain := CharacterStats.new({"constitution":5})
		plain.add_bonus({"max_hp":100,"defense":20,"shield":50})
		var with_set := CharacterStats.new({"constitution":5})
		with_set.add_bonus({"max_hp":100,"defense":20,"shield":50})
		ClassSets.apply_rates(with_set,save,job)
		var factor: float = cset.k
		match row[1]:
			"lion": assert(is_equal_approx(with_set.area(),0.15*factor))
			"rock": assert(is_equal_approx(with_set.defense(),plain.defense()*(1+0.15*factor)))
			"dawn": assert(is_equal_approx(with_set.shield(),plain.shield()*(1+0.15*factor)))
			"wolf": assert(is_equal_approx(with_set.max_hp(),plain.max_hp()*(1+0.10*factor)))
		# 別的職業不能穿，大量分解也不會動到。
		var other := "swordsman" if job=="mage" else "mage"
		save.selected_job = other
		assert(Advancement.blocked(save,first)!="")
		assert(not save.inventory.fits(other,first,"武器"))
	save.inventory.receive([piece("lion_crown",3)],0)
	assert(save.inventory.junk("mage",[0,1,2,3,4,5],false,false).gear.is_empty())
	assert(ClassSets.owned(save).size()==142)
	# 存檔再讀回來不會掉東西。
	assert(save.save_file() and save.load_file())
	assert(ClassSets.worn(save,"swordsman").size()==10)
	link.close()
	print("職業套裝檢查通過")
	root.get_node("Sounds").quit_game()
