extends SceneTree
## M1 耐久測試：讓遊戲自己跑到指定的遊戲時間，升級時自動選卡，
## 用來抓執行期錯誤，並取得升級速度、擊殺數、每幀耗時等實際數據。
##
## 執行方式（在專案資料夾下，加 --fixed-fps 才會全速跑而不是等實際時間）：
##   <Godot console 執行檔> --headless --fixed-fps 60 --path . -s res://tests/m1_soak.gd
## 可在最後加上「-- <秒數>」指定每個情境跑多久，預設 600 秒。

const MOVE_ACTIONS: Array[String] = ["move_right", "move_down", "move_left", "move_up"]


func _initialize() -> void:
	_run()


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	var duration := 600.0
	if args.size() > 0:
		duration = float(args[0])

	await _scenario("站著不動", false, duration)
	await _scenario("繞圈移動", true, duration)
	quit(0)


func _scenario(label: String, moving: bool, duration: float) -> void:
	paused = false
	var packed: PackedScene = load("res://scenes/main.tscn")
	var main: Node = packed.instantiate()
	main.seed_value = 7
	main.starting_card = "whirl_slash"
	root.add_child(main)
	current_scene = main
	await physics_frame

	print("=== 情境：%s（目標 %d 秒）===" % [label, int(duration)])
	var next_report := 60.0
	var frames := 0
	var max_enemies := 0
	var max_pickups := 0
	var current_action := ""
	var started_usec := Time.get_ticks_usec()

	while main.elapsed < duration and not main.game_over:
		if main.nearby_chest != null:
			main.leave_chest()
		# 升級面板開著就選卡：優先選迴旋斬升階，否則選第一張。
		while main.hud.is_level_up_open():
			var pick := 0
			for index in main.current_choices.size():
				if main.current_choices[index].get("card", "") == "whirl_slash":
					pick = index
			main.choose(pick)

		if moving:
			var wanted: String = MOVE_ACTIONS[int(main.elapsed / 2.0) % MOVE_ACTIONS.size()]
			if wanted != current_action:
				if current_action != "":
					Input.action_release(current_action)
				Input.action_press(wanted)
				current_action = wanted

		await physics_frame
		frames += 1
		max_enemies = maxi(max_enemies, main.enemies.enemies.size())
		max_pickups = maxi(max_pickups, main.pickups.pickups.size())

		if main.elapsed >= next_report:
			print("  %d 分鐘：等級 %d、擊殺 %d、生命 %d／%d、同屏敵人 %d、迴旋斬〔%s〕" % [
					int(next_report / 60.0), main.level, main.kills,
					ceili(main.player.hp), roundi(main.player.stats.max_hp()),
					main.enemies.enemies.size(), "Lv %d" % main.loadout.level_of("whirl_slash")])
			next_report += 60.0

	if current_action != "":
		Input.action_release(current_action)

	var wall_ms := (Time.get_ticks_usec() - started_usec) / 1000.0
	var outcome := "死亡" if main.game_over else "存活到時間結束"
	print("  結果：%s，遊戲時間 %.0f 秒，等級 %d，擊殺 %d" % [outcome, main.elapsed, main.level, main.kills])
	print("  屬性：%s" % str(main.player.stats.attrs))
	print("  同屏敵人最多 %d，地上拾取物最多 %d" % [max_enemies, max_pickups])
	print("  共 %d 幀，實際耗時 %.1f 秒，平均每幀 %.3f 毫秒（無畫面）" % [frames, wall_ms / 1000.0, wall_ms / maxf(frames, 1)])

	paused = false
	main.queue_free()
	await process_frame
	await process_frame
