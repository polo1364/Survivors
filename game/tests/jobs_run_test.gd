extends SceneTree
## 真實物理時鐘下的職業冒煙測試。每個職業 12 秒，重複生成近身目標以涵蓋近戰、回收與擊殺觸發。
## Godot --headless --fixed-fps 60 --path . -s res://tests/jobs_run_test.gd
func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var store: SaveStore = root.get_node("SaveData")
	store.path = "user://jobs_run_temp.json"
	var failures := 0
	var directions := ["move_right","move_down","move_left","move_up"]
	for i in Jobs.IDS.size():
		store.selected_job = Jobs.IDS[i]
		change_scene_to_file("res://scenes/main.tscn")
		await scene_changed
		var m := current_scene
		m.rng.seed = 4200+i
		m.loot_rng.seed = 4300+i
		m.player.invulnerable_time = 999
		m.enemies.spawning_enabled = false
		# 預置三主攻、一輔助、一奧義。轉職確認與其他升級仍經正常選卡流程。
		for slot in [1,4,7,2]:
			m.acquire_card(Jobs.card(i,slot))
		m.level = 9
		m.add_exp(GameData.exp_to_next(9))
		m.choose(0)
		m.choose(0)
		if m.loadout.skill_cards().size()<5:
			m.acquire_card(Jobs.card(i,10+i%3))
		for f in 720:
			if f%60==0:
				Input.action_release(directions[posmod(floori(f/60.0)-1,4)])
				Input.action_press(directions[floori(f/60.0)%4])
			if f%30==0:
				for k in 4:
					var e: Enemy = m.enemies.spawn_at(m.player.position+Vector2.from_angle(k*PI/2)*(32+k*28))
					e.hp = 13
					e.max_hp = 13
			if m.nearby_chest: m.leave_chest()
			if m.hud.is_level_up_open(): m.choose(0)
			await physics_frame
		for key in directions: Input.action_release(key)
		if m.kills==0 or m.elapsed<10 or m.player.is_dead or m.loadout.skill_cards().size()>5:
			failures += 1
			push_error(m.job_id)
		print(m.job_id," kills ",m.kills," seconds ",m.elapsed)
		paused = false
	if FileAccess.file_exists(store.path):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(store.path))
	print("run failures ",failures)
	quit(failures)
