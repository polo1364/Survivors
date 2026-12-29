extends SceneTree

func _initialize():
	run.call_deferred()

func run():
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://advanced-fixture.json"
	save.jobs.swordsman = {"level":50,"exp":0}
	save.gold = 5000
	save.inventory.stones["通用"] = 12
	assert(not Advancement.promote(save))
	var items := []
	for id in ["iron_sword","buckler","plate_armor","katana"]:
		var item := LegacySave.equipment({"base":id,"q":5,"tier":6,"roll":1,"refine":6,"afx":[{"id":"blaze","p":0.8}]})
		items.append(item)
	save.inventory.receive(items,0)
	assert(save.inventory.equip("swordsman","1","武器"))
	assert(save.inventory.equip("swordsman","2","盾牌"))
	assert(save.inventory.equip("swordsman","3","護甲"))
	save.cleared_stages = [1]
	assert(Advancement.promote(save))
	assert(not Advancement.promote(save))
	save.cleared_stages.append(4)
	assert(Advancement.promote(save))
	assert(not Advancement.promote(save))
	assert(save.talent_points_left("swordsman",2)==Advancement.tier_points(save.job_level("swordsman"),2))
	save.jobs.swordsman.level = 75
	assert(save.talent_points_left("swordsman",2)==25)
	# 劍士是進化天賦：三轉要先有一、二轉點出的進化。
	save.talents.swordsman = {"whirl:dmg0":5,"whirl:s1":1,"whirl2:spinT":3,"whirl2:s1":1}
	var nodes: Array = TalentGrowth.branches("swordsman")[0].pages[2].nodes.filter(func(n): return n.step<0)
	assert(not save.learn_talent("swordsman","whirl3",nodes[-1].id))
	assert(save.learn_talent("swordsman","whirl3",nodes[0].id))
	assert(save.talent_points_left("swordsman",2)==24)
	assert(Advancement.fuse(save,"1",0,"4",0,0)=="合成成功")
	assert(save.inventory.gear["1"].afx[0].fz=="煉獄" and save.inventory.stones["通用"]==9)
	assert(save.save_file() and save.load_file())
	var link := BattleLink.new()
	var state := link.exchange(Advancement.request(save))
	assert(state.run.gear.fz.has("煉獄") and state.run.P.job==2 and state.run.tal.whirl3[nodes[0].id]==1)
	assert(state.has("run"))
	if state.mode=="cards": state = link.exchange({"action":"pick","index":0})   # 開局先選一招
	for i in 80: state = link.exchange({"dt":0.1,"x":1})
	print(state.t," ",state.x)
	state = link.exchange({"save":true})
	link.close()
	var old := {"cls":"swordsman","v":1,"job2":true,"job3":true,"jobLv":75}
	var backup := {"tag":"rpg-survivors-backup","v":1,"saves":{"2":JSON.stringify(old)},"runs":{"2":JSON.stringify(state.run)}}
	var converted := LegacySave.parse(JSON.stringify(backup))
	assert(converted["2"].legacy.run.kills==state.kills)
	save.legacy.run = converted["2"].legacy.run
	save.save_file()
	change_scene_to_file("res://scenes/main.tscn")
	await scene_changed
	for i in 40: await physics_frame
	var battle: AdvancedBattle = current_scene.get_node("AdvancedBattle")
	assert(battle.state.t>=7)
	# Promoted jobs use art slot 13 for their basic attack.
	assert(battle.journal.data.bar[0][0]==13)
	var sword: Dictionary = save.inventory.gear["1"]
	var original_slots: int = sword.slots
	sword.slots = 4
	for card in ["guard_captain","left_heart","flayer","blight_heart"]:
		sword.cards.append(LegacyIds.CARDS[card])
		if sword.cards.size()>=3:
			var hint: String = battle.journal.skill_hint(0)[1]
			assert(hint.ends_with("\n".join(UiStyle.socket_lines(sword))))
			assert(hint.contains("爆擊率 +3%【剝鱗】"))
	sword.cards.clear()
	sword.slots = original_slots
	battle.toggle()
	assert(battle.paused)
	battle.step({"action":"leave"})
	battle.step({"action":"leave"})
	assert(not save.legacy.has("run") and save.total_runs==1)
	assert(save.load_file() and save.total_runs==1)
	change_scene_to_file("res://scenes/town.tscn")
	await scene_changed
	current_scene.open_panel("advance")
	await process_frame
	current_scene.close_panel()
	save.gold = 1000000
	save.base_level = 10
	current_scene.open_panel("keeper")
	await process_frame
	var book = current_scene._panels.keeper
	for stage in Advancement.data.stages:
		for key in stage.pets: book.select(LegacyIds.PETS[key])
	current_scene.close_panel()
	current_scene.open_panel("smith")
	book.hammer()
	assert(save.gold==999500 and save.legacy.perm.attack==1)
	current_scene.close_panel()
	current_scene.open_panel("elder")
	book.select("4")
	current_scene.close_panel()
	current_scene.talk_to(current_scene.npcs[4])
	await process_frame
	var journal = current_scene._panels.merchant
	assert(journal.stock.items.size()==8)
	var money := save.gold
	journal.buy(-1,1)
	assert(save.gold==money-150)
	journal.select("0")
	journal.buy(0,1)
	assert(save.gold<money-150)
	money = save.gold
	journal.buy(0,1)
	assert(save.gold==money)
	current_scene.close_panel()
	current_scene.talk_to(current_scene.npcs[5])
	await process_frame
	assert(journal.visible)
	journal.start_trial()
	await scene_changed
	await process_frame
	battle = current_scene.get_node("AdvancedBattle")
	assert(battle.state.has("trial"))
	for i in 15:
		if battle.state.mode!="cards": break
		assert(battle.choices.size()==(4 if i==0 else 3))   # 第一次是開局選招，多一格隨機
		battle.pick_card(0)
	assert(battle.state.mode=="play")
	battle.step({"action":"leave"})
	assert(save.gold==money and save.total_runs==1 and not save.legacy.has("run"))
	print("advanced integration ok")
	root.get_node("Sounds").quit_game()
