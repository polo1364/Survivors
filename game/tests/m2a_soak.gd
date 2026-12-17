extends SceneTree
## M2a 耐久測試：三個流派各跑一局到指定的遊戲時間，升級時自動選卡，
## 用來抓執行期錯誤，並取得升級速度、擊殺數、各技能傷害、每幀耗時等實際數據。
##
## 執行方式（在專案資料夾下，加 --fixed-fps 才會全速跑而不是等實際時間）：
##   <Godot console 執行檔> --headless --fixed-fps 60 --path . -s res://tests/m2a_soak.gd
## 可在最後加上「-- <秒數>」指定每個情境跑多久，預設 600 秒。

const MOVE_ACTIONS: Array[String] = ["move_right", "move_down", "move_left", "move_up"]


func _initialize() -> void:
	_run()


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	var duration := 600.0
	if args.size() > 0:
		duration = float(args[0])

	await _scenario("旋風流，站著不動", "whirl_slash", false, duration)
	await _scenario("劍氣流，繞圈移動", "sword_wave", true, duration)
	await _scenario("鐵壁流，繞圈移動", "shield_bash", true, duration)
	quit(0)


## 這個情境偏好的主攻卡：出現在選項裡就先拿它。
var _preferred := ""


## 自動選卡：偏好的主攻卡最優先，其次是任何卡片（新卡或升級），都沒有才選第一張。
func _pick(main: Node) -> int:
	for index in main.current_choices.size():
		if main.current_choices[index].get("card", "") == _preferred and main.current_choices[index]["type"] == "new_card":
			return index
	for index in main.current_choices.size():
		var type: String = main.current_choices[index]["type"]
		if type == "new_card" or type == "card_up":
			return index
	return 0


func _scenario(label: String, starting_card: String, moving: bool, duration: float) -> void:
	paused = false
	var packed: PackedScene = load("res://scenes/main.tscn")
	var main: Node = packed.instantiate()
	main.seed_value = 7
	# 和真正的遊戲一樣：進地圖只有普攻，升級時才選技能。
	_preferred = starting_card
	root.add_child(main)
	current_scene = main
	await physics_frame

	print("=== 情境：%s（目標 %d 秒）===" % [label, int(duration)])
	var next_report := 60.0
	var frames := 0
	var max_enemies := 0
	var max_shots := 0
	var kinds_seen := {}
	var current_action := ""
	var started_usec := Time.get_ticks_usec()

	while main.elapsed < duration and not main.game_over:
		if main.nearby_chest != null:
			main.leave_chest()
		while main.hud.is_level_up_open():
			main.choose(_pick(main))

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
		max_shots = maxi(max_shots, main.projectiles.enemy_shots.size() + main.projectiles.player_shots.size())

		if main.elapsed >= next_report:
			for enemy in main.enemies.enemies:
				kinds_seen[enemy.kind] = true
			print("  %d 分鐘：等級 %d、擊殺 %d、生命 %d／%d、護盾 %d、同屏敵人 %d、精英 %d 隻" % [
					int(next_report / 60.0), main.level, main.kills,
					ceili(main.player.hp), roundi(main.player.stats.max_hp()), ceili(main.player.shield),
					main.enemies.enemies.size(), main.enemies.elites_spawned])
			next_report += 60.0

	if current_action != "":
		Input.action_release(current_action)

	var wall_ms := (Time.get_ticks_usec() - started_usec) / 1000.0
	var outcome := "死亡" if main.game_over else "存活到時間結束"
	print("  結果：%s，遊戲時間 %.0f 秒，等級 %d，擊殺 %d" % [outcome, main.elapsed, main.level, main.kills])
	var cards := PackedStringArray(["普攻 Lv %d" % main.loadout.level_of(CardData.BASIC)])
	for id: String in main.loadout.order:
		cards.append("%s Lv %d" % [CardData.info(id)["name"], main.loadout.level_of(id)])
	print("  卡片：%s" % "、".join(cards))
	print("  傷害：%s" % main.hud._damage_text().replace("\n", "；"))
	print("  出現過的敵人：%s" % str(kinds_seen.keys()))
	print("  同屏敵人最多 %d，同時飛行物最多 %d" % [max_enemies, max_shots])
	print("  共 %d 幀，實際耗時 %.1f 秒，平均每幀 %.3f 毫秒（無畫面）" % [frames, wall_ms / 1000.0, wall_ms / maxf(frames, 1)])

	paused = false
	main.queue_free()
	await process_frame
	await process_frame
