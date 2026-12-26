extends SceneTree
## 結算卡：勝利、倒下、撤退、試煉都要能顯示，內容放得進 1280×720，按空白鍵只回城鎮一次。


func _initialize() -> void:
	go.call_deferred()


func go() -> void:
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://result-card-test-%d.json"%Time.get_ticks_usec()
	save.selected_job = "swordsman"
	save.legacy = {"name":"test","gender":"m","slot":0}
	change_scene_to_file("res://scenes/main.tscn")
	await scene_changed
	var battle: AdvancedBattle = current_scene.get_node("AdvancedBattle")
	battle.paused = true
	var gear := []
	for i in 20: gear.append({"type":"gear","id":"iron_sword","legacy_base":"saint_blade","rank":1,"q":4,"stage":1,"roll":1.0,"plus":0,"prefix":"","lines":[],"cards":[]})
	var loot := {"gear":20,"card":0,"egg":0,"stone":7,"gold":200,"overflow":3,"names":[]}
	var summary := {"gold":123456,"exp":98765.0,"loot":loot,"base_before":9,"base_after":10,"job_before":9,"job_after":10,"attr_points_gained":3,"talent_points_gained":1,
		"etch_exp":900.0,"etch_before":0,"etch_after":1,"etch_progress":[12345.0,13000.0],"etch_reward":{"gold":22000,"stones":60,"gear":1},"record":{"gold":11000,"stones":55,"tier":9},"pet":{"name":"小苔蘚球","bond":12,"before":1,"after":2}}
	battle.journal.data.skills = []
	for i in 7: battle.journal.data.skills.append(["普攻",1/7.0])
	battle.state.merge({"t":3725.0,"kills":12345.0},true)
	var stone := {"type":"stone","id":"通用","count":7}
	for mode in ["won","dead","leave","trial"]:
		battle.state.won = mode=="won"
		battle.player.is_dead = mode=="dead"
		battle.show_result({} if mode=="trial" else summary,[] if mode=="trial" else gear+[stone])
		for i in 3: await process_frame
		var card := battle.result_card
		assert(card.size.y>200 and card.size.y<=720 and card.size.x<=ResultCard.WIDTH+1,"%s %s"%[mode,card.size])
		assert(card.is_visible_in_tree())
	assert(ResultCard.grouped(1234567)=="1,234,567" and ResultCard.grouped(999)=="999")
	battle.settled = true
	var key := InputEventKey.new()
	key.keycode = KEY_SPACE
	key.pressed = true
	battle._input(key)
	battle._input(key)
	await scene_changed
	assert(current_scene.scene_file_path.contains("town"),current_scene.scene_file_path)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save.path))
	print("result card ok")
	root.get_node("Sounds").quit_game()
