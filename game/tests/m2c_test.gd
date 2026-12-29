extends SceneTree
## 頭目與城鎮的驗收測試：第 1 關的兩個小頭目與首領（出場、招式、預警、過關），
## 以及城鎮地圖（NPC、說話、出發去打怪、打完回城鎮）。
##
## 執行方式（在專案資料夾下）：
##   <Godot console 執行檔> --headless --path . -s res://tests/m2c_test.gd
## 不加 --headless 並在最後加上「-- <資料夾路徑>」，會另外存畫面截圖。
## 結束碼 = 失敗的項目數，0 代表全部通過。

var _failures := 0
var _checks := 0


func _initialize() -> void:
	_run()


func _check(label: String, passed: bool, detail: String = "") -> void:
	_checks += 1
	if not passed:
		_failures += 1
	print("%s %s%s" % ["通過" if passed else "失敗", label, ("  ｜ " + detail) if detail != "" else ""])


func _near(a: float, b: float, tolerance: float = 0.001) -> bool:
	return absf(a - b) <= tolerance


func _frames(count: int) -> void:
	for i in count:
		await physics_frame


func _press_key(keycode: Key) -> void:
	for pressed in [true, false]:
		var event := InputEventKey.new()
		event.keycode = keycode
		event.physical_keycode = keycode
		event.pressed = pressed
		Input.parse_input_event(event)
		await process_frame
		await process_frame


func _clear_field(main: Node) -> void:
	var enemies: EnemyManager = main.enemies
	for enemy in enemies.enemies:
		enemy.visible = false
	enemies.enemies.clear()
	main.projectiles.player_shots.clear()
	main.projectiles.enemy_shots.clear()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_NO_FOCUS, true)
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_MOUSE_PASSTHROUGH, true)

	_test_data()
	# 等一幀，讓自動載入的存檔節點先準備好。
	await process_frame
	_test_save()
	await _test_bosses()
	await _test_town()

	print("共 %d 項檢查，失敗 %d 項" % [_checks, _failures])
	quit(_failures)


func _test_data() -> void:
	var tick: Dictionary = GameData.BOSSES["tick_king"]
	var tree: Dictionary = GameData.BOSSES["spore_tree"]
	var horn: Dictionary = GameData.BOSSES["horn_king"]
	_check("小頭目生命 3,000、首領生命 12,000", _near(tick["hp"], 3000.0) and _near(tree["hp"], 3000.0) and _near(horn["hp"], 12000.0))
	_check("頭目的接觸傷害都是 20", _near(tick["damage"], 20.0) and _near(tree["damage"], 20.0) and _near(horn["damage"], 20.0))
	_check("巨蜱王：移速 70，每 6 秒衝撞，預警 1 秒、速度 450、衝 1 秒、傷害 25", _near(tick["speed"], 70.0) and tick["moves"]["dash"] == {"interval": 6.0, "windup": 1.0, "speed": 450.0, "time": 1.0, "damage": 25.0})
	_check("孢子母樹：移速 45，每 4 秒 12 發孢子彈（彈速 160、傷害 10），每 8 秒長 3 隻孢子蕈", _near(tree["speed"], 45.0) and tree["moves"]["ring"] == {"interval": 4.0, "count": 12, "speed": 160.0, "damage": 10.0} and tree["moves"]["sprout"] == {"interval": 8.0, "count": 3})
	_check("蝕角獸王：移速 90，衝撞（6 秒、預警 1 秒、速度 500、0.8 秒、傷害 30）與踏地（9 秒、預警 1.2 秒、半徑 220、傷害 35）", _near(horn["speed"], 90.0) and horn["moves"]["dash"] == {"interval": 6.0, "windup": 1.0, "speed": 500.0, "time": 0.8, "damage": 30.0} and horn["moves"]["stomp"] == {"interval": 9.0, "windup": 1.2, "radius": 220.0, "damage": 35.0})
	var schedule := GameData.STAGE_1_SCHEDULE
	_check("出場順序：3:00 巨蜱王、6:00 孢子母樹、10:00 蝕角獸王", schedule.size() == 3 and _near(schedule[0]["time"], 180.0) and schedule[0]["kind"] == "tick_king" and _near(schedule[1]["time"], 360.0) and schedule[1]["kind"] == "spore_tree" and _near(schedule[2]["time"], 600.0) and schedule[2]["kind"] == "horn_king")


# ---------------------------------------------------------------- 存檔與結算

func _test_save() -> void:
	var live: SaveStore = root.get_node("SaveData")
	_check("用測試腳本執行時改用測試用的存檔，從全新的進度開始", live.path == SaveStore.TEST_SAVE_PATH and live.base_level == 1 and live.total_runs == 0, live.path)

	_check("結算經驗 = 擊殺 × 0.2 + 存活分鐘 × 20", _near(SaveStore.run_exp(100, 300.0), 120.0) and _near(SaveStore.run_exp(0, 0.0), 0.0))
	_check("基礎等級升級要 100 × 等級，職業等級要 40 × 等級", _near(SaveStore.base_exp_needed(3), 300.0) and _near(SaveStore.job_exp_needed(3), 120.0))

	var save := SaveStore.new()
	save.path = "user://m2c_unit_test.json"
	_check("全新的進度：基礎 Lv 1、職業 Lv 1、屬性點 10、天賦點 1", save.base_level == 1 and save.job_level("swordsman") == 1 and save.attr_points() == 10 and save.talent_points("swordsman") == 1)
	var result := save.settle_run("swordsman", 500, 600.0, 1, true)
	_check("擊殺 500、存活 10 分鐘：獲得 300 經驗", _near(result["exp"], 300.0), str(result["exp"]))
	_check("基礎等級 1 → 3（100 + 200 剛好用完）", save.base_level == 3 and _near(save.base_exp, 0.0) and result["base_before"] == 1 and result["base_after"] == 3, "Lv %d，剩 %.0f" % [save.base_level, save.base_exp])
	_check("職業等級 1 → 4（40 + 80 + 120，剩 60）", save.job_level("swordsman") == 4 and _near(save.job_exp("swordsman"), 60.0), "Lv %d，剩 %.0f" % [save.job_level("swordsman"), save.job_exp("swordsman")])
	_check("基礎等級升 2 級得到 4 點屬性點，職業等級升 3 級得到 3 點天賦點", result["attr_points_gained"] == 4 and result["talent_points_gained"] == 3 and save.attr_points() == 14 and save.talent_points("swordsman") == 4)
	_check("記下通關的關卡與統計", save.cleared_stages == [1] and save.total_runs == 1 and save.total_kills == 500 and _near(save.best_time, 600.0))
	_check("別的職業的職業等級不受影響", save.job_level("ranger") == 1)

	var reloaded := SaveStore.new()
	reloaded.path = save.path
	_check("結算後自動存檔，重新讀檔進度都還在", reloaded.load_file() and reloaded.base_level == 3 and reloaded.job_level("swordsman") == 4 and _near(reloaded.job_exp("swordsman"), 60.0) and reloaded.cleared_stages == [1] and reloaded.total_kills == 500)
	var file := FileAccess.open(save.path, FileAccess.WRITE)
	file.store_string("這不是存檔")
	file.close()
	_check("存檔壞掉時不會當掉，改用全新的進度", not reloaded.load_file() and reloaded.base_level == 1)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save.path))

	# 一場清掉上萬隻也不會直接二轉；三轉、75 級也要慢慢來。滿級後換蝕刻照舊全拿。
	_check("一場 1000 以內的職業經驗全拿，超過的算一成", _near(SaveStore.run_job_exp(1, 900.0), 900.0) and _near(SaveStore.run_job_exp(60, 8464.0), 1746.0) and _near(SaveStore.run_job_exp(75, 8464.0), 8464.0))
	_check("級距：20 級前 40、50 級前 50、之後 60", _near(SaveStore.job_exp_needed(19), 760.0) and _near(SaveStore.job_exp_needed(20), 1000.0) and _near(SaveStore.job_exp_needed(50), 3000.0))
	save.reset()
	var fights := 0
	var at := {}
	while save.job_level("mage") < 75 and fights < 999:
		save.settle_run("mage", 10724, 1500.0, 1, false, 0, [], 3.2)
		fights += 1
		for goal in [20, 50, 75]:
			if not at.has(goal) and save.job_level("mage") >= goal: at[goal] = fights
	_check("每場都清上萬隻：二轉 5 場、三轉 34 場、75 級 88 場", at == {20: 5, 50: 34, 75: 88}, str(at))
	# 每隻角色各自一份存檔：一隻練到滿，另一隻還是從頭。
	var other := SaveStore.new()
	other.path = "user://m2c_other_test.json"
	_check("每隻角色獨立計算", save.job_level("mage") == 75 and other.job_level("mage") == 1 and other.base_level == 1)
	other.free()
	save.reset()
	save.settle_run("swordsman", 0, 60.0 * 100000.0, 1, false)
	_check("等級上限 75，滿級後經驗不再累積", save.base_level == 75 and save.job_level("swordsman") == 75 and _near(save.base_exp, 0.0), "Lv %d" % save.base_level)
	_check("沒過關就不會記成通關", save.cleared_stages.is_empty())
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save.path))
	save.free()
	reloaded.free()


# ---------------------------------------------------------------- 頭目
func _test_bosses() -> void:
	set_meta("starting_card", "whirl_slash")
	set_meta("basic_attack_off", true)
	var main: Node = (load("res://scenes/main.tscn") as PackedScene).instantiate()
	main.seed_value = 77
	root.add_child(main)
	current_scene = main
	await _frames(3)

	var player: Player = main.player
	var enemies: EnemyManager = main.enemies
	var projectiles: ProjectileManager = main.projectiles
	var hud: Hud = main.hud
	enemies.spawning_enabled = false
	main.whirl.set_physics_process(false)
	player.stats.bonus["dodge_rate"] = -1.0
	_clear_field(main)

	# --- 出場時間 ---
	main.elapsed = 170.0
	enemies.spawning_enabled = true
	await _frames(20)
	_check("3:00 之前沒有頭目", enemies.current_boss() == null and enemies.next_boss_index == 0)
	main.elapsed = 179.95
	await _frames(10)
	var tick: Enemy = enemies.current_boss()
	_check("3:00 巨蜱王出場", tick != null and tick.kind == "tick_king" and enemies.next_boss_index == 1, tick.kind if tick != null else "沒有")
	enemies.spawning_enabled = false
	for enemy in enemies.enemies.duplicate():
		if enemy != tick:
			enemy.visible = false
			enemies.enemies.erase(enemy)
	_check("小頭目的生命不隨時間成長", _near(tick.max_hp, 3000.0) and _near(tick.hp, 3000.0), str(tick.max_hp))
	_check("小頭目從畫面外那一圈走進來", tick.position.distance_to(player.position) > 700.0, "%.0f" % tick.position.distance_to(player.position))
	_check("小頭目出場不會停止生成一般敵人", not enemies.boss_arrived)
	_check("小頭目頭上有血條", tick.is_boss() and tick.rank == "miniboss" and tick.shows_hp_bar())
	await process_frame
	_check("畫面上方出現頭目的名字與血條", hud._boss_panel.visible and hud._boss_name.text == "小王　巨蜱王" and _near(hud._boss_bar.max_value, 3000.0), hud._boss_name.text)
	_check("倒數顯示下一個小王的時間", hud._miniboss_label.text == "03:00", hud._miniboss_label.text)

	# --- 不受牽引與擊退 ---
	tick.move_timers["dash"] = 999.0
	tick.position = player.position + Vector2(500, 0)
	tick.knock_back(Vector2.RIGHT)
	tick.pull_to(player.position)
	_check("小頭目不受牽引與擊退影響", tick.push_left <= 0.0 and tick.pull_left <= 0.0)
	await _frames(30)
	_check("巨蜱王以每秒 70 追著玩家", _near(500.0 - tick.position.distance_to(player.position), 35.0, 2.0), "半秒靠近 %.1f" % (500.0 - tick.position.distance_to(player.position)))

	# --- 衝撞：預警、路線固定、可以走開 ---
	tick.position = player.position + Vector2(300, 0)
	tick.move_timers["dash"] = 0.01
	await _frames(2)
	_check("時間到了先進入預警", tick.boss_state == "dash_windup" and _near(tick.state_total, 1.0), tick.boss_state)
	_check("衝撞的方向在預警開始時就定下來，朝著玩家", tick.dash_direction.is_equal_approx(Vector2.LEFT), str(tick.dash_direction))
	var windup_position := tick.position
	await _frames(40)
	_check("預警期間留在原地", tick.boss_state == "dash_windup" and tick.position.is_equal_approx(windup_position))
	await _maybe_screenshot("1_dash_warning")
	# 玩家往旁邊走開。
	player.position += Vector2(0, 300)
	player.hp = player.stats.max_hp()
	player.invulnerable_time = 0.0
	await _frames(25)
	_check("預警 1 秒後開始衝", tick.boss_state == "dash", tick.boss_state)
	await _frames(45)
	_check("衝撞中不會轉彎追人", tick.boss_state == "dash" and _near(tick.position.y, windup_position.y, 0.5), "偏 %.1f" % (tick.position.y - windup_position.y))
	await _frames(17)
	_check("以每秒 450 直線衝 1 秒後停下", tick.boss_state == "idle" and _near(windup_position.x - tick.position.x, 450.0, 14.0), "衝了 %.0f，偏 %.1f" % [windup_position.x - tick.position.x, tick.position.y - windup_position.y])
	_check("走出路線的玩家沒有受傷", _near(player.hp, player.stats.max_hp()))

	# 站在路線上會被撞到。
	tick.move_timers["dash"] = 0.01
	tick.position = player.position + Vector2(260, 0)
	player.hp = player.stats.max_hp()
	player.invulnerable_time = 0.0
	await _frames(100)
	var dash_hit := CombatMath.damage_after_defense(25.0, player.stats.defense())
	_check("站在路線上被衝撞打中，受到 25 的物理傷害", _near(player.stats.max_hp() - player.hp, dash_hit, 0.6), "扣 %.2f（應為 %.2f）" % [player.stats.max_hp() - player.hp, dash_hit])

	# 平常的身體接觸是 20。
	tick.move_timers["dash"] = 999.0
	await _frames(40)
	tick.position = player.position + Vector2(10, 0)
	player.hp = player.stats.max_hp()
	player.invulnerable_time = 0.0
	await _frames(2)
	_check("平常被頭目碰到是 20 的物理傷害", _near(player.stats.max_hp() - player.hp, CombatMath.damage_after_defense(20.0, player.stats.defense()), 0.1), "扣 %.2f" % (player.stats.max_hp() - player.hp))

	# 打倒小頭目
	var kills_before: int = main.kills
	# 讓牠死在遠處，掉的經驗才不會馬上被撿起來、跳出升級面板。
	tick.position = player.position + Vector2(600, 0)
	enemies.damage_enemy(tick, 99999.0, false)
	var gems: Array = main.pickups.pickups.filter(func(p: Pickup): return p.kind == Pickup.KIND_EXP)
	_check("小頭目掉 50 經驗", gems.size() == 1 and gems[0].value == 50)
	var stones: Array = main.pickups.pickups.filter(func(p: Pickup): return p.kind == Pickup.LOOT and p.loot.type == "stone")
	_check("小頭目掉一顆低階精煉石", stones.size() == 1 and stones[0].loot.id == "低階" and stones[0].loot.count == 1)
	await process_frame
	await process_frame
	_check("打倒小頭目：算擊殺、掉經驗，但還沒過關", main.kills == kills_before + 1 and not main.cleared and not main.game_over)
	_check("頭目倒下後，畫面上方的血條消失", not hud._boss_panel.visible)
	_clear_field(main)
	for pickup in main.pickups.pickups.duplicate():
		pickup.visible = false
	main.pickups.pickups.clear()

	# --- 孢子母樹 ---
	player.last_move_direction = Vector2.RIGHT
	player.invulnerable_time = 9999.0
	var tree := enemies.spawn_boss("spore_tree")
	tree.move_timers = {"ring": 999.0, "sprout": 999.0}
	_check("孢子母樹出現在玩家前方 400 像素處", tree.position.is_equal_approx(player.position + Vector2(400, 0)), str(tree.position - player.position))
	var tree_position := tree.position
	await _frames(60)
	_check("孢子母樹 1 秒內朝玩家走約 45 像素", _near(tree_position.x - tree.position.x, 45.0, 2.0), str(tree_position - tree.position))
	tree.move_timers["ring"] = 0.01
	await _frames(2)
	_check("孢子環：一次向四周噴出 12 發孢子彈", projectiles.enemy_shots.size() == 12, str(projectiles.enemy_shots.size()))
	var even := projectiles.enemy_shots.size() == 12
	var directions := {}
	for shot in projectiles.enemy_shots:
		if not _near(shot.velocity.length(), 160.0, 0.01) or not _near(shot.damage, 10.0):
			even = false
		directions[roundi(rad_to_deg(shot.velocity.angle()))] = true
	_check("每發彈速 160、傷害 10，十二個方向平均分開", even and directions.size() == 12, str(directions.keys()))
	_check("下一次孢子環排在 4 秒後", _near(tree.move_timers["ring"], 4.0, 0.05), str(tree.move_timers["ring"]))
	await _maybe_screenshot("2_spore_ring")
	projectiles.enemy_shots.clear()
	tree.move_timers["ring"] = 999.0
	tree.move_timers["sprout"] = 0.01
	await _frames(2)
	var sprouts := 0
	var close := true
	for enemy in enemies.enemies:
		if enemy.kind == "sporecap":
			sprouts += 1
			if enemy.position.distance_to(tree.position) > 160.0:
				close = false
	_check("每 8 秒在身邊長出 3 隻孢子蕈", sprouts == 3 and close and _near(tree.move_timers["sprout"], 8.0, 0.05), "%d 隻" % sprouts)
	player.position += Vector2(-1500, 0)
	await _frames(3)
	_check("玩家走遠了，孢子母樹會回到玩家附近", tree.position.distance_to(player.position) < 1200.0, str(tree.position.distance_to(player.position)))
	_clear_field(main)

	# --- 蝕角獸王 ---
	var horn := enemies.spawn_boss("horn_king")
	horn.move_timers = {"dash": 999.0, "stomp": 999.0}
	_check("首領生命 12,000", horn.rank == "boss" and _near(horn.max_hp, 12000.0))
	_check("首領出場後記下「不再補敵人」", enemies.boss_arrived)
	enemies.next_boss_index = 99
	enemies.spawning_enabled = true
	main.elapsed = 620.0
	await _frames(130)
	enemies.spawning_enabled = false
	_check("首領出場後不再生成一般敵人與精英怪", enemies.enemies.size() == 1 and enemies.enemies[0] == horn, "場上 %d 隻" % enemies.enemies.size())
	await process_frame
	_check("首領的血條寫「首領」", hud._boss_name.text == "首領　蝕角獸王", hud._boss_name.text)
	_check("倒數顯示都已出現", hud._miniboss_label.text == "已出現" and hud._boss_label.text == "已出現")

	# 踏地
	player.invulnerable_time = 0.0
	player.hp = player.stats.max_hp()
	horn.position = player.position + Vector2(150, 0)
	horn.speed = 0.0
	horn.move_timers["stomp"] = 0.01
	await _frames(2)
	_check("踏地先預警 1.2 秒", horn.boss_state == "stomp_windup" and _near(horn.state_total, 1.2), horn.boss_state)
	await _frames(40)
	await _maybe_screenshot("3_stomp_warning")
	_check("預警期間還沒造成傷害", _near(player.hp, player.stats.max_hp()))
	await _frames(34)
	var stomp_hit := CombatMath.damage_after_defense(35.0, player.stats.defense())
	_check("預警結束時，半徑 220 內的玩家受到 35 的物理傷害", horn.boss_state == "idle" and _near(player.stats.max_hp() - player.hp, stomp_hit, 0.5), "扣 %.2f（應為 %.2f）" % [player.stats.max_hp() - player.hp, stomp_hit])
	horn.position = player.position + Vector2(300, 0)
	horn.move_timers["stomp"] = 0.01
	player.hp = player.stats.max_hp()
	player.invulnerable_time = 0.0
	await _frames(80)
	_check("站在震波範圍外不會受傷", _near(player.hp, player.stats.max_hp()), "%.1f" % player.hp)
	# 衝撞
	horn.move_timers["stomp"] = 999.0
	horn.move_timers["dash"] = 0.01
	var horn_start := horn.position
	player.position += Vector2(0, 400)
	await _frames(2)
	_check("首領的衝撞也是先預警", horn.boss_state == "dash_windup")
	await _frames(62 + 50)
	_check("首領以每秒 500 衝 0.8 秒", horn.boss_state == "idle" and _near(horn_start.distance_to(horn.position), 400.0, 12.0), "衝了 %.0f" % horn_start.distance_to(horn.position))
	# 兩招同時到時間：一次只出一招。
	horn.move_timers = {"dash": 0.01, "stomp": 0.01}
	await _frames(2)
	_check("兩招同時到時間時一次只出一招，另一招等著", horn.boss_state != "idle" and (horn.move_timers["dash"] <= 0.02 or horn.move_timers["stomp"] <= 0.02))
	horn.enter_state("idle", 0.0)
	horn.move_timers = {"dash": 999.0, "stomp": 999.0}

	# --- 過關 ---
	player.invulnerable_time = 0.0
	enemies.damage_enemy(horn, 99999.0, false)
	_check("打倒首領就過關", main.cleared and main.game_over)
	var live_save: SaveStore = root.get_node("SaveData")
	_check("過關的當下就結算地圖外的等級", not main.settlement.is_empty() and _near(main.settlement["exp"], roundf(SaveStore.run_exp(main.kills, main.elapsed)), 0.01) and live_save.total_runs == 1 and live_save.cleared_stages == [1], str(main.settlement))
	main._settle()
	_check("同一局只結算一次", live_save.total_runs == 1)
	_check("過關後玩家不會再受傷", player.try_hit(50.0, "physical") == "invulnerable")
	await _frames(30)
	_check("首領倒下的動作播放期間還沒暫停", not paused)
	await _frames(80)
	_check("之後暫停並顯示過關畫面", paused and hud._clear_panel.visible and not hud._over_panel.visible)
	_check("過關畫面寫出通關時間、等級與擊殺", hud._clear_stats.text.contains("通關時間") and hud._clear_stats.text.contains("擊殺"), hud._clear_stats.text.replace("\n", "／"))
	_check("過關畫面寫出獲得的經驗與地圖外的等級", hud._clear_stats.text.contains("獲得經驗") and hud._clear_stats.text.contains("基礎等級") and hud._clear_stats.text.contains("職業等級"), hud._clear_stats.text.replace("\n", "／"))
	await _maybe_screenshot("4_stage_clear")

	# 空白鍵回城鎮
	await _press_key(KEY_SPACE)
	await process_frame
	await _frames(3)
	_check("過關畫面按空白鍵回到城鎮", current_scene != null and current_scene.name == "Town" and not paused, str(current_scene.name) if current_scene != null else "沒有場景")
	remove_meta("starting_card")
	remove_meta("basic_attack_off")


# ---------------------------------------------------------------- 城鎮

func _test_town() -> void:
	_check("遊戲從開場畫面開始", ProjectSettings.get_setting("application/run/main_scene") == "res://scenes/title.tscn", str(ProjectSettings.get_setting("application/run/main_scene")))
	if current_scene == null or current_scene.name != "Town":
		change_scene_to_file("res://scenes/town.tscn")
		await process_frame
		await _frames(3)
	var town: Node = current_scene
	var player: Player = town.player
	await _frames(3)

	_check("城鎮裡有玩家，站在地圖範圍內", player != null and (town.TOWN_RECT as Rect2).has_point(player.position))
	_check("城鎮裡沒有敵人", town.get_node_or_null("Enemies") == null)
	_check("城鎮裡不顯示腳下的血條", not player.show_status)
	_check("有地標與至少一個 NPC", town.get_node_or_null("Monument") != null and town.npcs.size() >= 1)
	var captain: Npc = town.npcs[0]
	_check("NPC 是遠征隊長，頭上有名牌", captain.display_name == "遠征隊長" and captain.action == "expedition" and captain._tag != null)
	_check("離 NPC 遠的時候沒有說話的提示", town.nearby == null and not town._prompt_panel.visible)
	await _maybe_screenshot("5_town")

	# 在城鎮裡可以走動，而且走不出去。
	var from := player.position
	Input.action_press("move_left")
	await _frames(30)
	Input.action_release("move_left")
	_check("在城鎮裡可以走動", _near(from.x - player.position.x, 100.0, 4.0), "半秒走了 %.1f" % (from.x - player.position.x))
	player.position = (town.TOWN_RECT as Rect2).end - Vector2(60, 60)
	Input.action_press("move_right")
	await _frames(40)
	Input.action_release("move_right")
	_check("城鎮的地面鋪到範圍外面，走到邊緣不會露出黑邊", town.get_node("Ground").get("fill_outside") == true)
	await _maybe_screenshot("8_town_edge")
	_check("走到很遠的地方才會被擋住，不會無止境地走下去", player.position.x <= (town.TOWN_RECT as Rect2).end.x - town.EDGE_MARGIN + 0.01)

	# 離得遠按空白鍵沒有反應。
	await _press_key(KEY_SPACE)
	_check("旁邊沒有人時按空白鍵沒有反應", not town.dialog_open)

	# 走到隊長旁邊。
	player.position = captain.position + Vector2(-50, 10)
	await _frames(3)
	_check("走到 NPC 旁邊：出現說話的提示，名牌變色", town.nearby == captain and town._prompt_panel.visible and town._prompt_label.text == "和遠征隊長說話" and captain._highlighted, town._prompt_label.text)
	_check("NPC 會轉過來看著玩家", captain.facing_left)
	await _maybe_screenshot("6_town_prompt")
	await _press_key(KEY_SPACE)
	_check("按空白鍵開始說話：出現出發的對話框", town.dialog_open and town._dialog.visible and town._dialog_title.text == "遠征隊長")
	_check("說話時提示收起來", not town._prompt_panel.visible)
	var talk_position := player.position
	Input.action_press("move_left")
	await _frames(20)
	Input.action_release("move_left")
	_check("說話時角色不會走動", player.position.is_equal_approx(talk_position))
	await _maybe_screenshot("7_town_dialog")
	await _press_key(KEY_ESCAPE)
	_check("按 Esc 取消，可以繼續走動", not town.dialog_open and not town._dialog.visible and player.is_physics_processing())

	# --- 框線、擺設、圍籬與其他 NPC ---
	_check("城鎮不再畫那一圈框線", town.get_node("Ground").get("show_edge") == false)
	_check("城鎮裡有擺設，沒有圍籬", town.props.size() >= 15 and town.get("fences") == null, "擺設 %d 件" % town.props.size())
	_check("城鎮可以走動的範圍很大（至少 4000 × 3000）", (town.TOWN_RECT as Rect2).size.x >= 4000.0 and (town.TOWN_RECT as Rect2).size.y >= 3000.0, str((town.TOWN_RECT as Rect2).size))
	var inside_town := true
	for prop: Node2D in town.props:
		if not (town.TOWN_RECT as Rect2).has_point(prop.position):
			inside_town = false
	_check("擺設都放在城鎮範圍內", inside_town)
	var crowding := false
	for prop: Node2D in town.props:
		for npc: Npc in town.npcs:
			if prop.position.distance_to(npc.position) < 50.0:
				crowding = true
		if prop.position.distance_to(town.START_POSITION) < 60.0:
			crowding = true
	_check("擺設沒有壓在 NPC 或玩家的出發點上", not crowding)
	_check("城鎮裡有六位 NPC：遠征隊長、鐵匠、寵物管理員、長老、商人、觀星人", town.npcs.size() == 6 and town.npcs[4].npc_id=="merchant" and town.npcs[5].npc_id=="stargazer" and town.npcs[1].display_name == "鐵匠" and town.npcs[2].display_name == "寵物管理員" and town.npcs[3].display_name == "長老")
	var apart := true
	for first: Npc in town.npcs:
		for second: Npc in town.npcs:
			if first != second and first.position.distance_to(second.position) < town.INTERACT_DISTANCE * 2.0:
				apart = false
	_check("NPC 之間隔得夠開，不會同時靠近兩個", apart)

	# 閒聊
	var smith: Npc = town.npcs[1]
	player.position = smith.position + Vector2(50, 10)
	await _frames(3)
	_check("走到鐵匠旁邊出現說話的提示", town.nearby == smith and town._prompt_label.text == "和鐵匠說話", town._prompt_label.text)
	await _press_key(KEY_SPACE)
	_check("按空白鍵和鐵匠說話：下方出現對話框，寫著他的名字與台詞", town.dialog_open and town.dialog_kind == "talk" and town._speech.visible and town._speech_name.text == "鐵匠" and town._speech_text.text.contains("鍛爐"), town._speech_text.text.replace("\n", "／"))
	_check("閒聊時不會跳出出發的對話框", not town._dialog.visible)
	await _maybe_screenshot("10_town_talk")
	await _press_key(KEY_SPACE)
	await _frames(3)
	_check("再按空白鍵結束閒聊，不會出發去別的地圖", not town.dialog_open and not town._speech.visible and current_scene == town)
	town.talk_to(town.npcs[3])
	_check("和長老說話顯示的是長老的台詞", town._speech_name.text == "長老" and town._speech_text.text.contains("嶽"))
	_check("閒聊時用滑鼠點一下也會結束", town._handle_click(Vector2(640, 300)) and not town.dialog_open)
	town.talk_to(town.npcs[2])
	await _press_key(KEY_ESCAPE)
	_check("閒聊時按 Esc 也會結束，不會打開選單", not town.dialog_open and town.panel_open == "")
	player.position = captain.position + Vector2(-50, 10)
	await _frames(3)

	# --- 右上角的按鈕與面板 ---
	_check("右上角有角色、天賦、選單三顆按鈕", town._buttons.has("character") and town._buttons.has("talent") and town._buttons.has("menu"))
	await _press_key(KEY_C)
	_check("按 C 打開角色面板，寫出地圖外的等級與點數", town.panel_open == "character" and town._panels["character"].visible and town._panels["character"]._levels["基礎等級"].level.text == "Lv %d" % root.get_node("SaveData").base_level and town._panels["character"]._points.text.contains("分配"), town._panels["character"]._points.text)
	_check("剛才過關的那一局已經算進去了", root.get_node("SaveData").cleared_stages == [1] and town._panels["character"]._values["出戰次數"].text == "1")
	await _maybe_screenshot("9_character_panel")
	var panel_position := player.position
	Input.action_press("move_left")
	await _frames(15)
	Input.action_release("move_left")
	_check("面板開著時角色不會走動", player.position.is_equal_approx(panel_position))
	await _press_key(KEY_SPACE)
	_check("面板開著時按空白鍵不會跟 NPC 說話", not town.dialog_open)
	await _press_key(KEY_C)
	_check("再按 C 關掉角色面板", town.panel_open == "" and not town._panels["character"].visible and player.is_physics_processing())
	await _press_key(KEY_ESCAPE)
	_check("按 Esc 打開選單", town.panel_open == "menu" and town._panels["menu"].visible)
	await _press_key(KEY_ESCAPE)
	_check("再按 Esc 關掉選單", town.panel_open == "")
	await process_frame
	var button: Control = town._buttons["character"]
	_check("用滑鼠點右上角的按鈕也能打開面板", town._handle_click(button.get_global_rect().get_center()) and town.panel_open == "character")
	_check("再點一次關掉", town._handle_click(button.get_global_rect().get_center()) and town.panel_open == "")

	# --- 用滑鼠左鍵點 NPC ---
	player.position = captain.position + Vector2(-300, 60)
	await _frames(3)
	_check("離遠之後提示消失", town.nearby == null)
	_check("滑鼠點到 NPC 身上找得到是誰，點空地找不到", town.npc_at(captain.position + Vector2(8, -20)) == captain and town.npc_at(captain.position + Vector2(200, 0)) == null)
	town.click_npc(captain)
	_check("點了遠處的 NPC：角色朝他走過去，還沒開始說話", town.walking_to == captain and player.move_target != null and not town.dialog_open)
	await _frames(120)
	_check("走到旁邊就自動開始說話，角色停在 NPC 面前", town.dialog_open and town.walking_to == null and player.position.distance_to(captain.position) <= town.INTERACT_DISTANCE, "距離 %.0f" % player.position.distance_to(captain.position))
	await _press_key(KEY_ESCAPE)
	town.click_npc(captain)
	_check("已經在旁邊時，點 NPC 直接說話", town.dialog_open)
	await _press_key(KEY_ESCAPE)
	# 走到一半改用鍵盤就取消。
	player.position = captain.position + Vector2(-300, 60)
	await _frames(2)
	town.click_npc(captain)
	Input.action_press("move_left")
	await _frames(10)
	Input.action_release("move_left")
	await _frames(60)
	_check("走過去的途中改用鍵盤移動，就不會自動說話", not town.dialog_open and town.walking_to == null)
	# 把一個滑鼠左鍵事件交給城鎮處理：點在 NPC 的畫面位置上。
	# （無畫面模式下，經由 Input 送出的滑鼠座標會被視窗縮放換算掉，所以直接交給城鎮的輸入函式。）
	var click := InputEventMouseButton.new()
	click.button_index = MOUSE_BUTTON_LEFT
	click.pressed = true
	click.position = town.get_canvas_transform() * (captain.position + Vector2(0, -14))
	town._input(click)
	_check("滑鼠左鍵點在 NPC 身上：角色朝他走過去", town.walking_to == captain and player.move_target != null)
	var empty_click := InputEventMouseButton.new()
	empty_click.button_index = MOUSE_BUTTON_LEFT
	empty_click.pressed = true
	empty_click.position = town.get_canvas_transform() * (captain.position + Vector2(250, 200))
	_check("點在空地上不算點到 NPC（照常當成走過去）", not town._handle_click(empty_click.position) and town.walking_to == null)
	town._input(click)
	await _frames(150)
	_check("點了之後走到並打開對話框", town.dialog_open)
	_check("對話框裡的關卡可以用滑鼠點", town._destination_rows.size() == 6 and town._destination_rows[0].get_global_rect().size.x > 100.0)
	await _press_key(KEY_ESCAPE)
	player.position = captain.position + Vector2(-50, 10)
	await _frames(3)

	# 再說一次，這次出發。
	await _press_key(KEY_SPACE)
	_check("再按空白鍵又打開對話框", town.dialog_open)
	await _press_key(KEY_SPACE)
	await process_frame
	await _frames(4)
	var battle: Node = current_scene
	_check("在對話框按空白鍵：出發到打怪的地圖", battle != null and battle.name == "Main", str(battle.name) if battle != null else "沒有場景")
	if battle == null or battle.name != "Main":
		return
	# 進城鎮時配發的起始武器會啟用新版戰鬥。
	var live: SaveStore = root.get_node("SaveData")
	var fight: AdvancedBattle = battle.get_node_or_null("AdvancedBattle")
	_check("出發後使用新版戰鬥", fight != null)
	if fight == null:
		return
	_check("到了之後先選一招開局（三張加一張隨機）", fight.state.mode == "cards" and bool(fight.state.startPick) and fight.choices.size() == 4)
	fight.pick_card(0)
	_check("選好就開始戰鬥", fight.state.mode == "play" and not fight.paused, "%s %s %d" % [fight.state.mode, fight.paused, fight.choices.size()])
	_check("從 0 秒、1 級開始", int(live.legacy.run.P.level) == 1 and fight.state.t < 0.2)

	# 倒下之後回城鎮：用剩一點生命的進度續玩，等敵人打倒。
	fight.step({"save": true})
	live.legacy.run.P.hp = 0.1
	change_scene_to_file("res://scenes/main.tscn")
	await scene_changed
	await process_frame
	fight = current_scene.get_node("AdvancedBattle")
	fight.set_physics_process(false)
	for i in 3000:
		if fight.state.mode == "over":
			break
		if fight.state.mode == "cards":
			await process_frame
			fight.pick_card(0)
		else:
			fight.step({"dt": 0.05})
	_check("生命歸零就倒下", fight.state.mode == "over" and not fight.state.won and fight.player.is_dead, "%.1f 秒" % fight.state.t)
	for i in 120:
		if fight.settled:
			break
		await process_frame
	_check("倒下後顯示結算", fight.settled and fight.menu.visible)
	_check("倒下也會結算，而且不會留下進行中的戰局", live.total_runs == 2 and not live.legacy.has("run"), "出戰 %d 次" % live.total_runs)
	var back: Button
	for child in fight.menu.find_children("*", "Button", true, false):
		if child.text.begins_with("回城鎮") and child.is_visible_in_tree():
			back = child
	_check("結算畫面有「回城鎮」按鈕", back != null)
	if back == null:
		return
	back.pressed.emit()
	await scene_changed
	await _frames(3)
	_check("按「回城鎮」回到城鎮", current_scene != null and current_scene.name == "Town" and not paused, str(current_scene.name) if current_scene != null else "沒有場景")


func _screenshot_dir() -> String:
	var args := OS.get_cmdline_user_args()
	if args.size() == 0 or DisplayServer.get_name() == "headless":
		return ""
	return args[0]


func _maybe_screenshot(file_name: String) -> void:
	var dir := _screenshot_dir()
	if dir == "":
		return
	for i in 4:
		await process_frame
	await RenderingServer.frame_post_draw
	var path := dir.path_join(file_name + ".png")
	var error := root.get_texture().get_image().save_png(path)
	print("截圖：%s（錯誤碼 %d）" % [path, error])
