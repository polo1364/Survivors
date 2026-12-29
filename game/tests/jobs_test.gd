extends SceneTree
## --headless --fixed-fps 60 -s res://tests/jobs_test.gd
var failed := 0
var count := 0
var atlases := 0


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool,label: String) -> void:
	count += 1
	if not ok:
		failed += 1
		push_error(label)


func shot(label: String) -> void:
	if OS.get_cmdline_user_args().is_empty() or DisplayServer.get_name()=="headless": return
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(OS.get_cmdline_user_args()[0].path_join(label+".png"))


func check_branches(store: SaveStore) -> void:
	for job in Jobs.IDS:
		store.jobs[job] = {"level":50,"exp":0.0}
		for branch in Jobs.BRANCHES[job]:
			store.talents[job] = {}
			for node in TalentData.NODES: store.talents[job][TalentData.key(branch.id,node.id)] = node.max
			var deck := Loadout.new()
			deck.job = job
			deck.lock_cards = true
			deck.talent_levels = store.talent_levels(job)
			check(TalentData.branch_points(deck.talent_levels,branch.id)==41,branch.id)
			check(not deck.can_take(branch.ultimate),"奧義需要轉職")
			deck.advanced = true
			check(not deck.can_take(branch.ultimate),"奧義需要主攻")
			for role in ["main","support","boost","ultimate"]:
				check(deck.can_take(branch[role]),branch[role])
				deck.add(branch[role])
			for other in Jobs.BRANCHES[job]:
				if other.id!=branch.id and deck.can_take(other.main): deck.add(other.main)
			check(deck.skill_cards().size()==5,"五格上限")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(store.path))


func run() -> void:
	var store: SaveStore = root.get_node("SaveData")
	store.path = "user://jobs_test_temp.json"
	store.from_dict({})
	check(store.selected_job=="swordsman","舊存檔")
	change_scene_to_file("res://scenes/town.tscn")
	await scene_changed
	var town := current_scene
	for i in 15:
		town.open_panel("jobs")
		town._panels.jobs.inspect(i)
		if i==9: await shot("picker")
		town._panels.jobs.chosen.emit(i)
		check(town.player.job_index==i and store.selected_job==Jobs.IDS[i],"城鎮選角")
		town.open_panel("talent")
		check(town._panels.talent.job==Jobs.IDS[i] and (TalentGrowth.on(Jobs.IDS[i]) or TalentTrees.ids(Jobs.IDS[i],0).size()==3),"天賦")
		town.close_panel()
		town.open_panel("character")
		town.close_panel()
		await process_frame
	var loaded := SaveStore.new()
	loaded.path = store.path
	check(loaded.load_file() and loaded.selected_job==Jobs.IDS[14],"存檔")
	loaded.free()
	DirAccess.remove_absolute(ProjectSettings.globalize_path(store.path))
	check_branches(store)
	store.reset()
	for i in 15:
		store.selected_job = Jobs.IDS[i]
		change_scene_to_file("res://scenes/main.tscn")
		await scene_changed
		var m := current_scene
		m.rng.seed = 800+i
		m.loot_rng.seed = 400+i
		var p: Player = m.player
		var c: JobCombat = p.combat
		var l: Loadout = m.loadout
		m.enemies.spawning_enabled = false
		p.invulnerable_time = 9999
		check(p.job_index==i and not p.advanced and m.job_id==Jobs.IDS[i],"進場")
		var picks: Array = m.build_choices()
		check(picks.any(func(x):return Jobs.cards(i,true).has(x.get("card",""))),"首抽")
		for j in 10:
			var e: Enemy = m.enemies.spawn_at(p.position+Vector2.from_angle(j*0.63)*(40+j*10))
			e.speed = 0
			e.hp = 999999
			e.max_hp = e.hp
			e.damage = 0
		for f in 25: await physics_frame
		check(m.basic.total_damage>0,"普攻 %d" % i)
		# 先確認三個原始主攻，再取得會取代其表現的奧義。
		for main_id in Jobs.cards(i,true):
			m.acquire_card(main_id)
			m.skills[main_id].cast()
		for f in 10: await physics_frame
		for branch in Jobs.BRANCHES[m.job_id]:
			check(not l.can_take(branch.ultimate),"一轉奧義限制")
			for role in ["support","boost","ultimate"]:
				l.talent_levels[TalentData.key(branch.id,role)] = 1
			for role in ["main","support","boost","ultimate"]:
				var id: String = branch[role]
				check(not CardData.roll_upgrade(id,5,m.rng).is_empty(),id)
		m.level = 9
		m.add_exp(GameData.exp_to_next(9))
		check(p.advanced and paused and m.promotion_pending and m.hud._skill_slots.size()==5,"二轉")
		if i==9: await shot("promotion")
		m.choose(0)
		check(m.current_choices.size()==3 and l.can_take(Jobs.card(i,10)),"二轉後三選一")
		m.choose(0)
		check(not paused and l.has(Jobs.card(i,1)),"保留技能")
		# 壓力測試同時持有全流派，正式抽卡仍受五格限制。
		for id in Jobs.cards(i): m.acquire_card(id)
		if i==0:
			m.skills.counter_mastery.cast()
		for id in Jobs.cards(i):
			CardInfo.lines(id,m)
		m.basic.cast()
		for s: SkillBase in m.skills.values():
			s.cast_count = 3
			s.cast()
		if i==8:
			m.enemies.enemies[0].position = p.position
		c.distance = 160
		for f in 110:
			if f==8 and i in [0,7,9,14]: await shot("battle%d" % i)
			await physics_frame
		for id in Jobs.cards(i,true):
			var s: SkillBase = m.skills[id]
			check(s.cast_count>0 and s.total_damage>0,"%s 傷害 %.2f" % [id,s.total_damage])
		if DisplayServer.get_name()!="headless":
			var seen := c.textures.duplicate()
			if i==0: seen.merge(SkillFx._battle)
			atlases += seen.size()
			for slot in 14:
				check(seen.has(slot),"缺少實戰圖集 %d_%d" % [i,slot])
		var before := store.job_exp(m.job_id)
		m.kills = 4
		m._settle()
		check(store.job_exp(m.job_id)>before,"結算 "+m.job_id)
		print("checked ",Jobs.IDS[i])
	DirAccess.remove_absolute(ProjectSettings.globalize_path(store.path))
	print("battle atlases ",atlases)
	print("jobs checks ",count," failures ",failed)
	quit(1 if failed else 0)
