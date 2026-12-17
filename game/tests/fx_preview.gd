extends SceneTree
## 技能特效預覽：把劍士的六種特效各放一次並存成截圖，用來檢查美術圖的大小與方向。
## 需要有畫面才能截圖：
##   <Godot console 執行檔> --path . -s res://tests/fx_preview.gd -- <存截圖的資料夾>

func _initialize() -> void:
	_run()


func _frames(count: int) -> void:
	for i in count:
		await physics_frame


func _shot(dir: String, file_name: String) -> void:
	await process_frame
	await RenderingServer.frame_post_draw
	var path := dir.path_join(file_name + ".png")
	print("截圖：%s（錯誤碼 %d）" % [path, root.get_texture().get_image().save_png(path)])


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	if args.is_empty() or DisplayServer.get_name() == "headless":
		print("請用有畫面的模式執行，並在 -- 後面給存截圖的資料夾")
		quit(1)
		return
	DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_NO_FOCUS, true)
	DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_MOUSE_PASSTHROUGH, true)
	set_meta("starting_card", "whirl_slash")
	set_meta("unlock_all_cards", true)
	set_meta("basic_attack_off", true)

	var main: Node = (load("res://scenes/main.tscn") as PackedScene).instantiate()
	main.seed_value = 5
	root.add_child(main)
	current_scene = main
	await _frames(26)
	main.enemies.spawning_enabled = false
	for enemy: Enemy in main.enemies.enemies:
		enemy.visible = false
	main.enemies.enemies.clear()
	var player: Player = main.player
	player.invulnerable_time = 999.0
	for id in ["war_cry", "sword_wave", "shield_bash"]:
		main.acquire_card(id)
	main.loadout.order.erase("war_cry")
	main.loadout.levels.erase("war_cry")
	main.acquire_card("counter_mastery")
	for id: String in main.skills:
		(main.skills[id] as SkillBase).set_physics_process(false)

	# 靶子：站著不動、打不死。
	var offsets := [Vector2(60, 0), Vector2(-70, 30), Vector2(0, -75), Vector2(40, 60), Vector2(160, -20), Vector2(240, 10)]
	for offset: Vector2 in offsets:
		var dummy: Enemy = main.enemies.spawn_at(player.position + offset)
		dummy.speed = 0.0
		dummy.hp = 99999.0
		dummy.damage = 0.0
	await _frames(2)

	var names := {"whirl_slash": "1_whirl", "shield_bash": "2_bash", "counter_mastery": "3_counter", "sword_wave": "5_wave"}
	for id: String in names:
		var skill: SkillBase = main.skills[id]
		skill.cast()
		skill._tick(0.0)
		if id == "sword_wave":
			# 等待截圖時不再前進，避免低幀率下劍氣已命中消失。
			main.projectiles.set_physics_process(false)
			main.projectiles._physics_process(0.045)
		else:
			skill._tick(0.105)
		await _shot(args[0], names[id])
		if id == "sword_wave":
			main.projectiles.set_physics_process(true)
		# 讓這一招的特效播完，才不會疊在下一張截圖上。
		skill._tick(1.0)
		await _frames(26)
		main.projectiles.player_shots.clear()
		main.projectiles.queue_redraw()

	# 戰吼與普攻沒有掛在這一局的技能表裡，另外建出來放。
	var cry := WarCry.new()
	var basic: BasicAttack = main.basic
	for skill: SkillBase in [cry]:
		skill.player = player
		skill.enemies = main.enemies
		skill.projectiles = main.projectiles
		skill.loadout = main.loadout
		skill.rng = main.rng
		player.add_child(skill)
		skill.set_physics_process(false)
	cry.cast()
	cry._tick(0.105)
	await _shot(args[0], "4_cry")
	cry._tick(1.0)
	await _frames(26)
	basic.cast()
	basic._tick(0.1)
	await _shot(args[0], "6_basic")
	quit(0)
