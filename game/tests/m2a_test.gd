extends SceneTree
## M2a 驗收測試：劍士三流派 9 張技能卡、6 張通用被動卡、護盾、牽引與擊退、
## 第 1 關的六種敵人與彈幕、生成節奏、精英怪、升級才選技能與三選一的卡池。
##
## 執行方式（在專案資料夾下）：
##   <Godot console 執行檔> --headless --path . -s res://tests/m2a_test.gd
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


## 把場上的敵人與彈幕直接拿掉，不算擊殺、不掉東西。
func _clear_field(main: Node) -> void:
	var enemies: EnemyManager = main.enemies
	for enemy in enemies.enemies:
		enemy.visible = false
	enemies.enemies.clear()
	main.projectiles.player_shots.clear()
	main.projectiles.enemy_shots.clear()


## 把這一局持有的卡片換成指定的幾張（都是普通品階），並把生命與護盾補滿。
func _set_cards(main: Node, cards: Array) -> void:
	for id: String in main.skills.keys():
		main.skills[id].queue_free()
	main.skills.clear()
	main.whirl = null
	var loadout: Loadout = main.loadout
	loadout.clear()
	var player: Player = main.player
	player.refresh_cards(loadout)
	for id: String in cards:
		main.acquire_card(id)
	player.hp = player.stats.max_hp()
	player.shield = player.stats.shield()
	player.invulnerable_time = 0.0
	# 等舊的技能節點真的被移除。
	await _frames(2)


## 生一隻站著不動、打不死的靶子。
func _dummy(main: Node, offset: Vector2, kind: String = "mossball") -> Enemy:
	var enemy: Enemy = main.enemies.spawn_at(main.player.position + offset, kind)
	enemy.speed = 0.0
	enemy.hp = 99999.0
	enemy.max_hp = 99999.0
	enemy.damage = 0.0
	return enemy


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_NO_FOCUS, true)
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_MOUSE_PASSTHROUGH, true)

	# 這份測試不測天賦：讓所有卡片不受天賦限制。天賦對卡池的限制在 m3_test 驗。
	set_meta("unlock_all_cards", true)
	_test_card_data()
	_test_loadout()
	_test_card_stats()
	_test_spawn_table()
	await _test_game()

	print("共 %d 項檢查，失敗 %d 項" % [_checks, _failures])
	quit(_failures)


# ---------------------------------------------------------------- 純計算

func _test_card_data() -> void:
	_check("技能卡共 9 張、被動卡共 6 張", CardData.SWORDSMAN_CARDS.size() == 9 and CardData.PASSIVE_CARDS.size() == 6)
	var complete := true
	for id: String in CardData.CARDS:
		var info := CardData.info(id)
		if not (info.has("name") and info.has("school") and info.has("role") and info.has("icon")):
			complete = false
		if CardData.describe(id) == "" or not CardData.UPGRADES.has(id):
			complete = false
		if info.has("needs") and CardData.role(info["needs"]) != "main":
			complete = false
	_check("每張卡的資料、說明與強化項目都齊全，輔助與強化卡都指向一張主攻卡", complete)

	_check("品階：亂數 0 是普通", CardData.roll_tier(0.0) == 0)
	_check("品階：亂數 0.549 是普通", CardData.roll_tier(0.549) == 0)
	_check("品階：亂數 0.55 是優良", CardData.roll_tier(0.55) == 1)
	_check("品階：亂數 0.80 是精良", CardData.roll_tier(0.80) == 2)
	_check("品階：亂數 0.92 是稀有", CardData.roll_tier(0.92) == 3)
	_check("品階：亂數 0.975 是史詩", CardData.roll_tier(0.975) == 4)
	_check("品階：亂數 0.9951 是傳說", CardData.roll_tier(0.9951) == 5)
	var chance_total := 0.0
	for chance in CardData.TIER_CHANCE:
		chance_total += chance
	_check("六種品階的機率合計 100%", _near(chance_total, 100.0))

	_check("強化幅度隨品階變大：傷害在普通是 20%、優良 25%、史詩 40%", _near(CardData.upgrade_value("whirl_slash", "damage", 0), 0.20) and _near(CardData.upgrade_value("whirl_slash", "damage", 1), 0.25) and _near(CardData.upgrade_value("whirl_slash", "damage", 4), 0.40))
	_check("冷卻縮減在普通是 6%、史詩 12%", _near(CardData.upgrade_value("basic", "cooldown", 0), 0.06) and _near(CardData.upgrade_value("basic", "cooldown", 4), 0.12))
	_check("數量型的強化不乘倍率：普通 +1，史詩 +2", _near(CardData.upgrade_value("sword_wave", "count", 0), 1.0) and _near(CardData.upgrade_value("sword_wave", "count", 3), 1.0) and _near(CardData.upgrade_value("sword_wave", "count", 4), 2.0))
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var one_line := true
	for tier in 5:
		if CardData.roll_upgrade("basic", tier, rng).size() != 1:
			one_line = false
	_check("普通到史詩一次強化一項", one_line)
	var legend := CardData.roll_upgrade("basic", 5, rng)
	_check("傳說一次給不重複的兩項，每項是普通的 1.5 倍", legend.size() == 2 and legend[0]["key"] != legend[1]["key"] and _near(legend[0]["value"], CardData.UPGRADES["basic"][legend[0]["key"]] * 1.5))
	_check("只有一種強化項目的卡，傳說也只給一項", CardData.roll_upgrade("iron_wall", 5, rng).size() == 1)
	var keys_seen := {}
	for i in 200:
		keys_seen[CardData.roll_upgrade("sword_wave", 0, rng)[0]["key"]] = true
	_check("劍氣斬的四種強化項目都抽得到", keys_seen.size() == 4 and keys_seen.has("count"), str(keys_seen.keys()))
	_check("強化在卡片上的文字", CardData.line_text("basic", "damage", 0.25) == "+25% 傷害" and CardData.line_text("sword_wave", "count", 1.0) == "+1 道劍氣" and CardData.line_text("sharpen", "boost", 0.5) == "+5% 所有傷害" and CardData.line_text("iron_wall", "shield", 8.0) == "+8 護盾", CardData.line_text("basic", "damage", 0.25))

func _test_loadout() -> void:
	var loadout := Loadout.new()
	_check("空的時候可以拿主攻卡", loadout.can_take("whirl_slash") and loadout.can_take("sword_wave") and loadout.can_take("shield_bash"))
	_check("沒有主攻卡時不能拿輔助卡與強化卡", not loadout.can_take("war_cry") and not loadout.can_take("wave_mastery") and not loadout.can_take("iron_wall"))
	loadout.add("whirl_slash")
	_check("有了迴旋斬就能拿旋風流的戰吼與旋風精通", loadout.can_take("war_cry") and loadout.can_take("whirl_mastery"))
	_check("別的流派的輔助卡仍然不能拿", not loadout.can_take("charge") and not loadout.can_take("counter_mastery"))
	_check("已經持有的卡不會再當成新卡出現", not loadout.can_take("whirl_slash"))
	loadout.add("war_cry")
	loadout.add("whirl_mastery")
	loadout.add("sword_wave")
	_check("技能欄 4 格滿了就不能再拿新的技能卡", not loadout.can_take("shield_bash") and not loadout.can_take("charge"))
	_check("技能欄滿了仍然可以拿被動卡", loadout.can_take("sharpen"))
	for id in ["sharpen", "haste", "expand", "swift"]:
		loadout.add(id)
	_check("被動欄 4 格滿了就不能再拿新的被動卡", not loadout.can_take("magnet") and not loadout.can_take("tough"))
	_check("技能卡與被動卡分開計算", loadout.skill_cards().size() == 4 and loadout.passive_cards().size() == 4)
	_check("新卡是 Lv 1，沒有的卡是 Lv 0，普攻天生就是 Lv 1", loadout.level_of("war_cry") == 1 and loadout.level_of("magnet") == 0 and loadout.level_of(CardData.BASIC) == 1)
	_check("普攻不佔技能欄，也不能當新卡拿", not loadout.skill_cards().has(CardData.BASIC) and not loadout.can_take(CardData.BASIC))
	loadout.upgrade("war_cry", [{"key": "cooldown", "value": 0.08}])
	loadout.upgrade("war_cry", [{"key": "cooldown", "value": 0.10}, {"key": "area", "value": 0.15}])
	_check("升級：等級 +1，抽到的強化累積起來", loadout.level_of("war_cry") == 3 and _near(loadout.mod("war_cry", "cooldown"), 0.18) and _near(loadout.mod("war_cry", "area"), 0.15))
	_check("沒抽過的強化項目是 0", _near(loadout.mod("war_cry", "damage"), 0.0) and _near(loadout.mod("magnet", "boost"), 0.0))
	for i in 20:
		loadout.upgrade("war_cry", [{"key": "area", "value": 0.10}])
	_check("等級不會超過上限 Lv 10", loadout.level_of("war_cry") == CardData.MAX_LEVEL and _near(loadout.mod("war_cry", "area"), 0.15 + 0.10 * 7.0), "Lv %d" % loadout.level_of("war_cry"))
	_check("滿級的卡不在可升級的清單裡；普攻在清單裡", not loadout.upgradable().has("war_cry") and loadout.upgradable().has(CardData.BASIC) and loadout.upgradable().size() == 8, str(loadout.upgradable().size()))
	loadout.clear()
	_check("清空之後回到只有 Lv 1 的普攻", loadout.order.is_empty() and loadout.level_of(CardData.BASIC) == 1 and loadout.mods.is_empty())

func _test_card_stats() -> void:
	var stats := CharacterStats.new(GameData.SWORDSMAN["attrs"])
	stats.add_bonus(GameData.SWORDSMAN["trait"])
	var loadout := Loadout.new()
	for id in CardData.PASSIVE_CARDS:
		loadout.add(id)
	loadout.add("iron_wall")
	stats.set_card_bonuses(loadout.stat_bonuses())
	_check("鋒銳：物理傷害與魔法傷害各 +10%", _near(stats.phys_damage(), 0.38) and _near(stats.magic_damage(), 0.25), "%.3f／%.3f" % [stats.phys_damage(), stats.magic_damage()])
	_check("迅捷：攻擊速度與吟唱速度各 +8%", _near(stats.attack_speed(), 0.13) and _near(stats.cast_speed(), 0.10))
	_check("擴張：技能範圍 +8%", _near(stats.area(), 0.08))
	_check("疾步：移動速度 +6%", _near(stats.move_speed_bonus(), 0.06))
	_check("磁石：拾取範圍 +20%", _near(stats.pickup_range_bonus(), 0.20))
	_check("堅韌：最大生命 +10%、每秒回復 +0.2", _near(stats.max_hp(), 143.0) and _near(stats.hp_regen(), 0.75), "%.1f／%.2f" % [stats.max_hp(), stats.hp_regen()])
	_check("鐵壁：護盾 +20", _near(stats.shield(), 20.0))

	loadout.upgrade("sharpen", [{"key": "boost", "value": 0.5}])
	loadout.upgrade("tough", [{"key": "boost", "value": 1.0}])
	loadout.upgrade("iron_wall", [{"key": "shield", "value": 8.0}])
	stats.set_card_bonuses(loadout.stat_bonuses())
	_check("鋒銳升一級（普通）：再 +5%，共 +15%", _near(stats.phys_damage(), 0.43), str(stats.phys_damage()))
	_check("堅韌升一級（史詩，兩倍）：再 +10%，共 +20%，回復共 +0.4", _near(stats.max_hp(), 156.0) and _near(stats.hp_regen(), 0.95), "%.1f／%.2f" % [stats.max_hp(), stats.hp_regen()])
	_check("鐵壁升一級：護盾再 +8，共 28", _near(stats.shield(), 28.0), str(stats.shield()))
	stats.set_card_bonuses([])
	_check("卡片拿掉之後加成跟著消失", _near(stats.max_hp(), 130.0) and _near(stats.phys_damage(), 0.28) and _near(stats.shield(), 0.0))


func _test_spawn_table() -> void:
	_check("進度 0%：只有苔蘚球", GameData.spawn_kinds(0.0) == ["mossball"])
	_check("進度 10%：加入鬃毛跳蚤", GameData.spawn_kinds(60.0) == ["mossball", "flea"])
	_check("進度 25%：加入蛻皮蟲與脹氣蟲", GameData.spawn_kinds(150.0) == ["mossball", "flea", "molter", "bloater"])
	_check("進度 45%：加入甲殼蜱", GameData.spawn_kinds(270.0).has("tick") and not GameData.spawn_kinds(270.0).has("sporecap"))
	_check("進度 65%：加入孢子蕈，六種到齊", GameData.spawn_kinds(390.0).size() == 6 and GameData.spawn_kinds(390.0).has("sporecap"))
	_check("小王的倒數：開局 3:00，過了第一隻之後算到第二隻，兩隻都過了就沒有", _near(GameData.time_to_miniboss(0.0), 180.0) and _near(GameData.time_to_miniboss(200.0), 160.0) and _near(GameData.time_to_miniboss(400.0), -1.0))
	_check("首領的倒數：開局 10:00，出場後沒有", _near(GameData.time_to_boss(0.0), 600.0) and _near(GameData.time_to_boss(599.0), 1.0) and _near(GameData.time_to_boss(600.0), -1.0))
	_check("蛻皮幼蟲不會自己生成", not GameData.spawn_kinds(599.0).has("molter_larva"))

	var table := {"mossball": [10.0, 60.0, 5.0, 1], "flea": [6.0, 130.0, 4.0, 1], "tick": [80.0, 50.0, 12.0, 5],
		"sporecap": [20.0, 70.0, 10.0, 3], "bloater": [15.0, 90.0, 15.0, 2], "molter": [25.0, 80.0, 8.0, 2]}
	var matches := true
	for kind: String in table:
		var def: Dictionary = GameData.ENEMIES[kind]
		var row: Array = table[kind]
		if not (_near(def["hp"], row[0]) and _near(def["speed"], row[1]) and _near(def["damage"], row[2]) and def["exp"] == row[3]):
			matches = false
	_check("六種敵人的生命、速度、傷害、經驗符合 GDD §6.1 的表", matches)


# ---------------------------------------------------------------- 實際跑一局

func _test_game() -> void:
	var packed: PackedScene = load("res://scenes/main.tscn")
	var main: Node = packed.instantiate()
	main.seed_value = 2024
	root.add_child(main)
	current_scene = main
	await _frames(3)

	var player: Player = main.player
	var enemies: EnemyManager = main.enemies
	var projectiles: ProjectileManager = main.projectiles
	var loadout: Loadout = main.loadout
	var hud: Hud = main.hud
	# 普攻另外在 _test_basic_attack 驗；其他段落先關掉，免得它把靶子打死。
	main.basic.set_physics_process(false)
	# 這份測試不測迴避的運氣：把迴避率壓到 0 以下，每一下都會確實命中。
	player.stats.bonus["dodge_rate"] = -1.0

	# --- 進地圖只有普攻，升級才選技能 ---
	_check("進地圖不會跳出選擇，直接開始", not paused and not hud.is_level_up_open() and main.elapsed > 0.0)
	_check("一開始只有普攻，沒有任何技能", loadout.order.is_empty() and main.skills.is_empty() and loadout.level_of(CardData.BASIC) == 1)
	enemies.spawning_enabled = false
	_clear_field(main)
	var guaranteed := true
	for round_index in 200:
		var has_main := false
		var choices: Array[Dictionary] = main.build_choices()
		for choice in choices:
			if choice["type"] == "new_card" and CardData.SWORDSMAN_MAINS.has(choice["card"]):
				has_main = true
		if not has_main or choices.size() != 3:
			guaranteed = false
	_check("還沒有技能時，連抽 200 次，每次三個選項裡都至少有一張主攻卡", guaranteed)
	main.add_exp(GameData.exp_to_next(1))
	_check("升到 2 級才跳出三選一，標題是「升級！」", paused and hud.is_level_up_open() and main.level == 2 and hud._level_title.text == "升級！", hud._level_title.text)
	await _maybe_screenshot("1_first_level_up")
	var first: Array[Dictionary] = [main._new_card_choice("sword_wave")]
	main.current_choices = first
	main.choose(0)
	_check("選了劍氣斬：取得這張卡、關閉面板、繼續遊戲", loadout.has("sword_wave") and not hud.is_level_up_open() and not paused and main.pending_level_ups == 0)
	_check("新取得的卡是 Lv 1", loadout.level_of("sword_wave") == 1)
	var relaxed := 0
	for round_index in 100:
		var any_main := false
		for choice: Dictionary in main.build_choices():
			if choice["type"] == "new_card" and CardData.SWORDSMAN_MAINS.has(choice["card"]):
				any_main = true
		if not any_main:
			relaxed += 1
	_check("有了技能之後就不再保證出現主攻卡", relaxed > 0, "100 次裡有 %d 次沒有主攻卡" % relaxed)
	enemies.spawning_enabled = false
	_clear_field(main)
	await _frames(2)

	# --- 劍氣斬 ---
	var wave: SwordWave = main.skills["sword_wave"]
	_check("劍氣斬每下傷害符合公式（14 × 1.28）", _near(wave.damage_per_hit(false), 17.92), str(wave.damage_per_hit(false)))
	await _frames(90)
	_check("射程內沒有敵人時不放劍氣", wave.cast_count == 0 and projectiles.player_shots.is_empty())
	var far := _dummy(main, Vector2(450, 0))
	await _frames(90)
	_check("敵人在射程 400 之外時不出手", wave.cast_count == 0, "施放 %d 次" % wave.cast_count)
	far.position = player.position + Vector2(300, 0)
	await _frames(3)
	_check("敵人進入射程就放出一道劍氣", wave.cast_count == 1 and projectiles.player_shots.size() == 1, "施放 %d 次，飛行物 %d 個" % [wave.cast_count, projectiles.player_shots.size()])
	var shot: ProjectileManager.PlayerShot = projectiles.player_shots[0]
	_check("劍氣朝敵人的方向飛，速度 500、寬 30", shot.direction.is_equal_approx(Vector2.RIGHT) and _near(shot.speed, 500.0) and _near(shot.width, 30.0))
	await _frames(40)
	_check("劍氣打中了敵人", far.hp < 99999.0, "敵人生命 %.1f" % far.hp)
	_check("本局傷害有記到劍氣斬", wave.total_damage > 17.0, str(wave.total_damage))

	# 不穿透：一前一後兩個敵人，只打到前面那個。
	_clear_field(main)
	wave.set_physics_process(false)
	var front := _dummy(main, Vector2(150, 0))
	var back := _dummy(main, Vector2(260, 0))
	wave.cast()
	await _frames(60)
	_check("劍氣預設不穿透：打到第一個敵人就消失", front.hp < 99999.0 and _near(back.hp, 99999.0) and projectiles.player_shots.is_empty(), "前 %.1f 後 %.1f" % [front.hp, back.hp])

	# 劍氣精通：穿透，射程 +30%。
	main.acquire_card("wave_mastery")
	_check("劍氣精通：射程 400 → 520", _near(wave.attack_range(), 520.0), str(wave.attack_range()))
	front.hp = 99999.0
	wave.cast()
	await _frames(70)
	_check("劍氣精通：劍氣穿透所有敵人", front.hp < 99999.0 and back.hp < 99999.0, "前 %.1f 後 %.1f" % [front.hp, back.hp])
	main.upgrade_card("wave_mastery", [{"key": "range", "value": 0.10}])
	_check("劍氣精通升一級抽到射程 +10%：520 → 560", _near(wave.attack_range(), 560.0) and loadout.level_of("wave_mastery") == 2, str(wave.attack_range()))

	# 蓄力：每 6 秒讓下一發必定爆擊。
	_clear_field(main)
	main.acquire_card("charge")
	wave.set_physics_process(true)
	await _frames(300)
	_check("蓄力：5 秒時還沒蓄好", not wave.charged)
	await _frames(70)
	_check("蓄力：6 秒後蓄好了", wave.charged)
	wave.set_physics_process(false)
	var crit_target := _dummy(main, Vector2(120, 0))
	wave.cast()
	_check("蓄好之後放出的劍氣必定爆擊", projectiles.player_shots.size() == 1 and projectiles.player_shots[0].forced_crit)
	_check("放出之後重新開始蓄力", not wave.charged)
	await _frames(30)
	_check("必定爆擊的那一下造成 2 倍傷害", _near(99999.0 - crit_target.hp, 35.84, 0.01), "扣 %.2f" % (99999.0 - crit_target.hp))

	# 劍氣斬自己的強化：傷害、冷卻、數量
	main.upgrade_card("sword_wave", [{"key": "damage", "value": 0.25}])
	_check("劍氣斬升級抽到 +25% 傷害：17.92 → 22.4", _near(wave.damage_per_hit(false), 22.4) and wave.level == 2, str(wave.damage_per_hit(false)))
	var wave_cooldown := wave.cooldown_time()
	main.upgrade_card("sword_wave", [{"key": "cooldown", "value": 0.12}])
	_check("抽到 +12% 冷卻縮減：冷卻變成 88%", _near(wave.cooldown_time(), wave_cooldown * 0.88), "%.3f → %.3f" % [wave_cooldown, wave.cooldown_time()])
	main.upgrade_card("sword_wave", [{"key": "count", "value": 1.0}])
	projectiles.player_shots.clear()
	wave.cast()
	_check("抽到 +1 道劍氣：一次放出兩道，並排朝同一個方向", projectiles.player_shots.size() == 2 and projectiles.player_shots[0].direction.is_equal_approx(projectiles.player_shots[1].direction) and _near(projectiles.player_shots[0].position.distance_to(projectiles.player_shots[1].position), 22.5, 0.1), "飛行物 %d 個" % projectiles.player_shots.size())
	main.upgrade_card("charge", [{"key": "cooldown", "value": 0.08}, {"key": "power", "value": 0.20}])
	_check("蓄力升級：蓄力時間 6 → 5.52 秒", _near(wave.charge_interval(), 5.52), str(wave.charge_interval()))
	wave.charged = true
	projectiles.player_shots.clear()
	wave.cast()
	_check("蓄力升級：蓄好的那一發多 20% 傷害", _near(projectiles.player_shots[0].conditional, 0.20) and _near(wave.damage_per_hit(true, 0.20), 22.4 * 1.2 * 2.0), str(wave.damage_per_hit(true, 0.20)))
	projectiles.player_shots.clear()

	# --- 迴旋斬、旋風精通、擴張 ---
	_clear_field(main)
	await _set_cards(main, ["whirl_slash"])
	var whirl: WhirlSlash = main.whirl
	_check("迴旋斬半徑 90", _near(whirl.radius(), 90.0))
	main.acquire_card("whirl_mastery")
	_check("旋風精通：半徑 +30%", _near(whirl.radius(), 117.0), str(whirl.radius()))
	main.acquire_card("expand")
	_check("再加上擴張：半徑再 ×1.08", _near(whirl.radius(), 126.36), str(whirl.radius()))
	main.upgrade_card("whirl_slash", [{"key": "area", "value": 0.10}])
	_check("迴旋斬升級抽到 +10% 範圍：半徑再 ×1.1", _near(whirl.radius(), 138.996, 0.01), str(whirl.radius()))
	main.upgrade_card("whirl_mastery", [{"key": "radius", "value": 0.10}])
	_check("旋風精通升級：半徑加成 30% → 40%", _near(whirl.radius(), 90.0 * 1.4 * 1.08 * 1.1, 0.01), str(whirl.radius()))
	main.upgrade_card("expand", [{"key": "boost", "value": 0.5}])
	_check("擴張升級：技能範圍 8% → 12%", _near(player.stats.area(), 0.12), str(player.stats.area()))
	whirl.set_physics_process(false)
	var edge := _dummy(main, Vector2(120, 0))
	whirl.cast()
	_check("半徑變大後打得到原本打不到的敵人", edge.hp < 99999.0)

	# --- 戰吼：牽引 ---
	_clear_field(main)
	await _set_cards(main, ["whirl_slash", "war_cry"])
	main.whirl.set_physics_process(false)
	var cry: WarCry = main.skills["war_cry"]
	_check("戰吼每 8 秒一次", _near(cry.cooldown_time(), 8.0))
	await _frames(30)
	_check("周圍沒有敵人時戰吼不發動", cry.cast_count == 0)
	var pulled := _dummy(main, Vector2(180, 0))
	var outside := _dummy(main, Vector2(0, 260))
	await _frames(3)
	_check("半徑 200 內有敵人時戰吼發動", cry.cast_count == 1, "發動 %d 次" % cry.cast_count)
	await _frames(12)
	var midway := pulled.position.distance_to(player.position)
	_check("牽引速度是每秒 300", _near(180.0 - midway, 300.0 * 14.0 / 60.0, 12.0), "0.23 秒拉近 %.1f" % (180.0 - midway))
	await _frames(40)
	_check("被牽引的敵人停在距離 40 的地方", _near(pulled.position.distance_to(player.position), 40.0, 1.5), "距離 %.1f" % pulled.position.distance_to(player.position))
	_check("半徑外的敵人沒有被拉動", _near(outside.position.distance_to(player.position), 260.0, 0.5), "距離 %.1f" % outside.position.distance_to(player.position))
	_check("戰吼不造成傷害", _near(pulled.hp, 99999.0))
	main.upgrade_card("war_cry", [{"key": "cooldown", "value": 0.16}])
	_check("戰吼升級抽到史詩的 +16% 冷卻縮減：間隔 6.72 秒", _near(cry.cooldown_time(), 6.72), str(cry.cooldown_time()))

	# --- 盾擊：身前扇形與擊退 ---
	_clear_field(main)
	await _set_cards(main, ["shield_bash"])
	var bash: ShieldBash = main.skills["shield_bash"]
	player.last_move_direction = Vector2.RIGHT
	_check("盾擊每下傷害符合公式（20 × 1.28）", _near(bash.damage_per_hit(false), 25.6), str(bash.damage_per_hit(false)))
	await _frames(30)
	_check("出手距離內沒有敵人時盾擊不出手", bash.cast_count == 0, "施放 %d 次" % bash.cast_count)
	var behind := _dummy(main, Vector2(-60, 0))
	await _frames(3)
	_check("敵人在背後也會出手：盾擊朝最近的敵人", bash.cast_count == 1 and behind.hp < 99999.0, "施放 %d 次" % bash.cast_count)
	_check("扇形朝著那個敵人的方向", bash._swing_direction.is_equal_approx(Vector2.LEFT), str(bash._swing_direction))
	await _frames(15)
	main.upgrade_card("shield_bash", [{"key": "knockback", "value": 0.25}])
	_check("盾擊升級抽到 +25% 擊退距離（下一次生效）", _near(bash.mod("knockback"), 0.25))
	_check("被打中的敵人沿著遠離玩家的方向被擊退 80 像素", _near(behind.position.x - player.position.x, -140.0, 3.0), "現在在 %.1f" % (behind.position.x - player.position.x))

	_clear_field(main)
	bash.set_physics_process(false)
	var ahead := _dummy(main, Vector2(60, 0))
	var beside := _dummy(main, Vector2(0, 95))
	var far_back := _dummy(main, Vector2(-90, 0))
	bash.cast()
	_check("有好幾個敵人時，扇形朝最近的那一個", bash._swing_direction.is_equal_approx(Vector2.RIGHT), str(bash._swing_direction))
	_check("只打到扇形裡的敵人，側面與背後的沒事", ahead.hp < 99999.0 and _near(beside.hp, 99999.0) and _near(far_back.hp, 99999.0))
	await _frames(15)
	_check("沒被打中的敵人留在原地", _near(far_back.position.x - player.position.x, -90.0, 0.5))
	bash.set_physics_process(true)
	# 最後一次移動的方向仍然會記下來（之後「朝移動方向」的技能會用到）。
	Input.action_press("move_up")
	await _frames(3)
	Input.action_release("move_up")
	_check("移動之後，記下的移動方向跟著改變", player.last_move_direction.is_equal_approx(Vector2.UP), str(player.last_move_direction))

	# --- 鐵壁與護盾 ---
	_clear_field(main)
	await _set_cards(main, ["shield_bash", "iron_wall", "counter_mastery"])
	bash = main.skills["shield_bash"]
	bash.set_physics_process(false)
	var counter: CounterMastery = main.skills["counter_mastery"]
	_check("鐵壁：護盾上限 20，取得時直接補滿", _near(player.stats.shield(), 20.0) and _near(player.shield, 20.0), "%.1f／%.1f" % [player.shield, player.stats.shield()])
	var hp_full := player.hp
	var first_hit := CombatMath.damage_after_defense(10.0, player.stats.defense())
	player.try_hit_with_roll(10.0, "physical", 0.99)
	_check("受到的傷害先扣護盾，生命不變", _near(player.shield, 20.0 - first_hit) and _near(player.hp, hp_full), "護盾 %.2f，生命 %.1f" % [player.shield, player.hp])
	_check("護盾還沒破時不觸發反擊", counter.cast_count == 0)

	player.invulnerable_time = 0.0
	player.stats.bonus["dodge_rate"] = 1.0
	var shield_before := player.shield
	_check("迴避成功", player.try_hit_with_roll(10.0, "physical", 0.1) == "dodged")
	_check("迴避成功不消耗護盾", _near(player.shield, shield_before))
	player.stats.bonus["dodge_rate"] = -1.0

	var bystander := _dummy(main, Vector2(100, 0))
	var far_bystander := _dummy(main, Vector2(0, 200))
	player.invulnerable_time = 0.0
	var second_hit := CombatMath.damage_after_defense(30.0, player.stats.defense())
	player.try_hit_with_roll(30.0, "physical", 0.99)
	_check("護盾不夠時，剩下的傷害扣生命", _near(player.shield, 0.0) and _near(hp_full - player.hp, second_hit - shield_before, 0.01), "生命少了 %.2f" % (hp_full - player.hp))
	await _frames(2)
	_check("護盾被打破：反擊精通發動一次", counter.cast_count == 1, "發動 %d 次" % counter.cast_count)
	var counter_damage := 99999.0 - bystander.hp
	_check("反擊對半徑 120 內的敵人造成 30 × 1.28 的傷害（或爆擊的兩倍）", _near(counter_damage, 38.4, 0.01) or _near(counter_damage, 76.8, 0.01), "扣 %.2f" % counter_damage)
	_check("半徑外的敵人不受反擊影響", _near(far_bystander.hp, 99999.0))
	_check("反擊的傷害記在反擊精通名下", counter.total_damage > 38.0)

	# 護盾回復：5 秒沒受傷後，每秒回復上限的 20%。
	_clear_field(main)
	await _frames(280)
	_check("受傷後不到 5 秒，護盾不回復", _near(player.shield, 0.0), str(player.shield))
	await _frames(80)
	_check("超過 5 秒後開始回復，每秒回復上限的 20%", player.shield > 3.0 and player.shield < 5.5, "過了 6 秒，護盾 %.2f" % player.shield)
	await _frames(300)
	_check("護盾回滿之後不會超過上限", _near(player.shield, 20.0), str(player.shield))
	main.upgrade_card("iron_wall", [{"key": "shield", "value": 8.0}])
	_check("鐵壁升一級：護盾上限 28，目前的護盾補上差額", _near(player.stats.shield(), 28.0) and _near(player.shield, 28.0), "%.1f／%.1f" % [player.shield, player.stats.shield()])

	# --- 被動卡的實際效果 ---
	await _set_cards(main, ["whirl_slash"])
	main.whirl.set_physics_process(false)
	var base_hp := player.stats.max_hp()
	player.hp = 50.0
	main.acquire_card("tough")
	_check("堅韌：最大生命 +10%，目前生命補上差額", _near(player.stats.max_hp(), base_hp * 1.1) and _near(player.hp, 50.0 + base_hp * 0.1), "%.1f／%.1f" % [player.hp, player.stats.max_hp()])

	main.pickups.spawn_exp(player.position + Vector2(68, 0), 1)
	await _frames(30)
	_check("沒有磁石時，68 像素外的寶石不會被吸過來", main.pickups.pickups.size() == 1)
	main.acquire_card("magnet")
	await _frames(30)
	_check("磁石：拾取範圍變成 72，寶石被吸過來撿走", main.pickups.pickups.is_empty() and main.experience == 1, "地上 %d 個，經驗 %d" % [main.pickups.pickups.size(), main.experience])

	main.acquire_card("swift")
	var walk_from := player.position
	Input.action_press("move_right")
	await _frames(60)
	Input.action_release("move_right")
	_check("疾步：移動速度 200 → 212", _near(player.position.x - walk_from.x, 212.0, 4.0), "一秒走了 %.1f" % (player.position.x - walk_from.x))
	await _frames(2)

	main.acquire_card("haste")
	_check("迅捷：迴旋斬的冷卻變短", _near(main.whirl.cooldown_time(), 1.5 / 1.13), str(main.whirl.cooldown_time()))
	_check("被動欄滿 4 格後不能再拿新的被動卡", not loadout.can_take("sharpen") and not loadout.can_take("expand") and loadout.passive_cards().size() == 4)

	await _test_enemies(main)
	await _test_choices(main)
	await _test_basic_attack(main)
	await _test_upgrades_apply(main)
	await _test_tooltips(main)
	await _test_hud(main)


# ---------------------------------------------------------------- 六種敵人

func _test_enemies(main: Node) -> void:
	var player: Player = main.player
	var enemies: EnemyManager = main.enemies
	var projectiles: ProjectileManager = main.projectiles
	_clear_field(main)
	await _set_cards(main, ["whirl_slash"])
	main.whirl.set_physics_process(false)

	# 疾行型
	var flea := enemies.spawn_at(player.position + Vector2(500, 0), "flea")
	await _frames(30)
	_check("鬃毛跳蚤以每秒 130 的速度衝過來", _near(500.0 - flea.position.distance_to(player.position), 65.0, 3.0), "半秒靠近 %.1f" % (500.0 - flea.position.distance_to(player.position)))
	_check("鬃毛跳蚤生命 6", _near(flea.max_hp, CombatMath.enemy_hp(6.0, enemies.elapsed), 0.05), str(flea.max_hp))

	# 重裝型
	var tick := enemies.spawn_at(player.position + Vector2(0, 500), "tick")
	_check("甲殼蜱生命 80、接觸傷害 12、經驗 5", _near(tick.max_hp, CombatMath.enemy_hp(80.0, enemies.elapsed), 0.5) and _near(tick.damage, 12.0) and tick.exp_value == 5)
	_clear_field(main)

	# 射擊型
	var spore := enemies.spawn_at(player.position + Vector2(520, 0), "sporecap")
	await _frames(60)
	_check("孢子蕈還沒走到位之前不射擊", projectiles.enemy_shots.is_empty())
	await _frames(170)
	_check("孢子蕈停在距玩家 300 像素處", _near(spore.position.distance_to(player.position), 300.0, 1.0), "距離 %.1f" % spore.position.distance_to(player.position))
	var waited := 0
	while projectiles.enemy_shots.is_empty() and waited < 200:
		await physics_frame
		waited += 1
	_check("孢子蕈到位後 2.5 秒內射出彈幕", projectiles.enemy_shots.size() == 1, "等了 %d 幀" % waited)
	var bullet: ProjectileManager.EnemyShot = projectiles.enemy_shots[0]
	_check("彈幕朝玩家飛，彈速 180", _near(bullet.velocity.length(), 180.0) and bullet.velocity.x < 0.0, str(bullet.velocity))
	player.hp = player.stats.max_hp()
	player.invulnerable_time = 0.0
	var hp_before := player.hp
	waited = 0
	while projectiles.enemy_shots.has(bullet) and waited < 150:
		await physics_frame
		waited += 1
	var magic_hit := CombatMath.damage_after_defense(10.0, player.stats.magic_defense())
	_check("彈幕打中玩家後消失，造成的是看魔法防禦的魔法傷害", _near(hp_before - player.hp, magic_hit, 0.3), "扣 %.2f（應為 %.2f）" % [hp_before - player.hp, magic_hit])
	# 兩發之間的間隔。
	var shots_before := 0
	var first_at := -1
	var second_at := -1
	for frame in 400:
		await physics_frame
		var count := projectiles.enemy_shots.size()
		if count > shots_before:
			if first_at < 0:
				first_at = frame
			elif second_at < 0:
				second_at = frame
		shots_before = count
	_check("孢子蕈每 2.5 秒射一發", first_at >= 0 and second_at >= 0 and absi((second_at - first_at) - 150) <= 2, "兩發相隔 %d 幀" % (second_at - first_at))
	_clear_field(main)

	# 射擊型本體不造成接觸傷害
	var hugging := enemies.spawn_at(player.position + Vector2(5, 0), "sporecap")
	hugging.shoot_left = 999.0
	player.hp = player.stats.max_hp()
	player.invulnerable_time = 0.0
	await _frames(60)
	_check("孢子蕈貼在身上也不會造成接觸傷害", _near(player.hp, player.stats.max_hp()), "%.1f／%.1f" % [player.hp, player.stats.max_hp()])
	_clear_field(main)

	# 自爆型
	var kills_before: int = main.kills
	var bloater := enemies.spawn_at(player.position + Vector2(200, 0), "bloater")
	waited = 0
	while bloater.fuse_left < 0.0 and waited < 200:
		await physics_frame
		waited += 1
	_check("脹氣蟲靠近到 60 像素內就停下來開始膨脹", _near(bloater.position.distance_to(player.position), 60.0, 2.0), "距離 %.1f" % bloater.position.distance_to(player.position))
	var stop_position := bloater.position
	player.hp = player.stats.max_hp()
	player.invulnerable_time = 0.0
	await _frames(50)
	_check("膨脹期間留在原地，還沒爆炸", bloater.position.is_equal_approx(stop_position) and enemies.enemies.has(bloater) and _near(player.hp, player.stats.max_hp()))
	await _frames(14)
	var blast_hit := CombatMath.damage_after_defense(15.0, player.stats.defense())
	_check("膨脹 1 秒後爆炸，對半徑 70 內的玩家造成物理傷害", _near(player.stats.max_hp() - player.hp, blast_hit, 0.2), "扣 %.2f（應為 %.2f）" % [player.stats.max_hp() - player.hp, blast_hit])
	_check("爆炸後脹氣蟲消失，不算擊殺也不掉經驗", not enemies.enemies.has(bloater) and main.kills == kills_before and main.pickups.pickups.is_empty())

	# 膨脹中被打死就不會爆炸
	await _frames(40)
	var defused := enemies.spawn_at(player.position + Vector2(50, 0), "bloater")
	await _frames(10)
	_check("另一隻脹氣蟲也開始膨脹", defused.fuse_left >= 0.0)
	enemies.damage_enemy(defused, 9999.0, false)
	player.hp = player.stats.max_hp()
	player.invulnerable_time = 0.0
	await _frames(80)
	_check("膨脹中被打死的脹氣蟲不會爆炸", _near(player.hp, player.stats.max_hp()) and main.kills == kills_before + 1)
	# 玩家走開就炸不到
	var dodged_blast := enemies.spawn_at(player.position + Vector2(55, 0), "bloater")
	await _frames(5)
	player.position += Vector2(-200, 0)
	player.hp = player.stats.max_hp()
	await _frames(70)
	_check("膨脹期間走出爆炸範圍就不會受傷", not enemies.enemies.has(dodged_blast) and _near(player.hp, player.stats.max_hp()))
	_clear_field(main)
	for pickup in main.pickups.pickups.duplicate():
		pickup.visible = false
	main.pickups.pickups.clear()

	# 特殊型：蛻皮蟲分裂
	kills_before = main.kills
	var molter := enemies.spawn_at(player.position + Vector2(300, 0), "molter")
	molter.speed = 0.0
	var parent_hp := molter.max_hp
	enemies.damage_enemy(molter, 9999.0, false)
	var larvae: Array[Enemy] = []
	for enemy in enemies.enemies:
		if enemy.kind == "molter_larva":
			larvae.append(enemy)
	_check("蛻皮蟲死亡時分裂成兩隻蛻皮幼蟲", larvae.size() == 2 and enemies.enemies.size() == 2, "幼蟲 %d 隻" % larvae.size())
	_check("幼蟲的生命是本體的 40%", larvae.size() == 2 and _near(larvae[0].hp, parent_hp * 0.4, 0.01) and _near(larvae[1].hp, parent_hp * 0.4, 0.01))
	for larva in larvae:
		larva.speed = 0.0
		enemies.damage_enemy(larva, 9999.0, false)
	_check("幼蟲不會再分裂", enemies.enemies.is_empty())
	_check("本體與兩隻幼蟲都算擊殺", main.kills == kills_before + 3, "擊殺 +%d" % (main.kills - kills_before))
	_check("幼蟲不給經驗：地上只有本體掉的那一顆寶石", main.pickups.pickups.size() == 1, "地上 %d 顆" % main.pickups.pickups.size())
	await _frames(40)

	# 擊退與牽引對各種敵人都有效（精英怪也是）
	# 精英怪
	_clear_field(main)
	var normal := enemies.spawn_at(player.position + Vector2(400, 0), "tick")
	var elite := enemies.spawn_at(player.position + Vector2(-400, 0), "tick", true)
	_check("精英怪生命是該種敵人的 15 倍", _near(elite.max_hp, normal.max_hp * 15.0, 0.01), "%.0f／%.0f" % [elite.max_hp, normal.max_hp])
	_check("精英怪體型 ×1.8、接觸傷害 ×1.5", _near(elite.radius, normal.radius * 1.8) and _near(elite.damage, normal.damage * 1.5))
	_check("精英怪有標記，經驗比較多", elite.is_elite and not normal.is_elite and elite.exp_value > normal.exp_value)
	_check("精英怪頭上有血條，一般敵人沒有", elite.shows_hp_bar() and not normal.shows_hp_bar())
	elite.hp = elite.max_hp * 0.6
	await _frames(2)
	await _maybe_screenshot("8_elite_hp_bar")
	elite.knock_back(Vector2.LEFT)
	var elite_x := elite.position.x
	elite.speed = 0.0
	await _frames(14)
	_check("精英怪會被擊退", _near(elite_x - elite.position.x, 80.0, 3.0), "退了 %.1f" % (elite_x - elite.position.x))
	_clear_field(main)

	# 回收
	var lost := enemies.spawn_at(player.position + Vector2(1500, 0), "flea")
	var lost_hp := lost.hp - 1.0
	lost.hp = lost_hp
	await _frames(2)
	var lost_distance := lost.position.distance_to(player.position)
	_check("被甩開超過 1200 像素的敵人重新放回外圍一圈，生命保留", lost_distance < 860.0 and lost_distance > 730.0 and _near(lost.hp, lost_hp), "距離 %.0f" % lost_distance)
	_clear_field(main)

	# 精英怪的出場時間
	enemies.spawning_enabled = true
	main.elapsed = 80.0
	await _frames(70)
	var elite_count := 0
	for enemy in enemies.enemies:
		if enemy.is_elite:
			elite_count += 1
	_check("1:30 之前沒有精英怪", elite_count == 0 and enemies.elites_spawned == 0)
	main.elapsed = 89.9
	await _frames(20)
	elite_count = 0
	for enemy in enemies.enemies:
		if enemy.is_elite:
			elite_count += 1
	_check("1:30 出現第一隻精英怪", elite_count == 1 and enemies.elites_spawned == 1, "場上 %d 隻" % elite_count)
	_check("下一隻排在 3:00", _near(enemies.next_elite_time, 180.0), str(enemies.next_elite_time))

	# 生成節奏：後期六種都會出現，重裝型與射擊型各自不超過 15%
	enemies.spawning_enabled = false
	_clear_field(main)
	enemies.next_elite_time = 1.0e9
	enemies.next_boss_index = 99
	main.elapsed = 550.0
	player.invulnerable_time = 9999.0
	enemies.spawning_enabled = true
	await _frames(70)
	enemies.spawning_enabled = false
	var by_kind := {}
	for enemy in enemies.enemies:
		by_kind[enemy.kind] = by_kind.get(enemy.kind, 0) + 1
	_check("進度 90% 時補到 250 隻", enemies.enemies.size() == 250, str(enemies.enemies.size()))
	_check("六種敵人都出現了", by_kind.size() == 6 and not by_kind.has("molter_larva"), str(by_kind))
	_check("甲殼蜱與孢子蕈各自不超過場上數量的 15%", by_kind.get("tick", 0) <= 37 and by_kind.get("sporecap", 0) <= 37, "甲殼蜱 %d、孢子蕈 %d" % [by_kind.get("tick", 0), by_kind.get("sporecap", 0)])
	_check("後期生成的敵人生命隨時間成長", _near(enemies.enemies[0].max_hp, CombatMath.enemy_hp(GameData.ENEMIES[enemies.enemies[0].kind]["hp"], enemies.enemies[0].max_hp * 0.0 + 550.0), 2.0), str(enemies.enemies[0].max_hp))
	await _maybe_screenshot("2_six_enemies_far")
	# 把牠們搬到玩家附近拍一張，看得到各種敵人的樣子。
	var ring := 0
	for enemy in enemies.enemies:
		enemy.position = player.position + Vector2.from_angle(ring * 0.4) * (110.0 + (ring % 9) * 28.0)
		ring += 1
	await _frames(20)
	await _maybe_screenshot("3_six_enemies_near")
	_clear_field(main)
	main.elapsed = 30.0
	player.invulnerable_time = 0.0
	player.hp = player.stats.max_hp()
	await _frames(2)


# ---------------------------------------------------------------- 三選一的卡池

## 連抽很多次，回傳出現過的新卡（卡片 id → 出現次數）。
func _draw_new_cards(main: Node, rounds: int) -> Dictionary:
	var seen := {}
	for round_index in rounds:
		var choices: Array[Dictionary] = main.build_choices()
		for choice in choices:
			if choice["type"] == "new_card":
				seen[choice["card"]] = seen.get(choice["card"], 0) + 1
	return seen


func _test_choices(main: Node) -> void:
	var loadout: Loadout = main.loadout

	await _set_cards(main, ["whirl_slash"])
	var seen := _draw_new_cards(main, 300)
	_check("持有迴旋斬時，抽得到戰吼與旋風精通", seen.has("war_cry") and seen.has("whirl_mastery"))
	_check("也抽得到另外兩個流派的主攻卡", seen.has("sword_wave") and seen.has("shield_bash"))
	_check("抽不到沒有主攻卡的流派的輔助卡與強化卡", not seen.has("charge") and not seen.has("wave_mastery") and not seen.has("iron_wall") and not seen.has("counter_mastery"), str(seen.keys()))
	var all_passives := true
	for id in CardData.PASSIVE_CARDS:
		if not seen.has(id):
			all_passives = false
	_check("六張通用被動卡都抽得到", all_passives)
	_check("已經持有的卡不會當成新卡出現", not seen.has("whirl_slash"))

	await _set_cards(main, ["sword_wave"])
	seen = _draw_new_cards(main, 300)
	_check("持有劍氣斬時，抽得到蓄力與劍氣精通", seen.has("charge") and seen.has("wave_mastery"))
	await _set_cards(main, ["shield_bash"])
	seen = _draw_new_cards(main, 300)
	_check("持有盾擊時，抽得到鐵壁與反擊精通", seen.has("iron_wall") and seen.has("counter_mastery"))

	# 選項的格式、不重複、品階分布
	await _set_cards(main, ["whirl_slash"])
	var well_formed := true
	var tier_counts := [0, 0, 0, 0, 0, 0]
	var up_seen := false
	var basic_seen := false
	var two_lines_seen := false
	for round_index in 600:
		var choices: Array[Dictionary] = main.build_choices()
		var ids := {}
		for choice in choices:
			ids[choice["id"]] = true
			for key in ["id", "type", "tier", "title", "category", "subtitle", "icon", "is_new", "desc", "weight"]:
				if not choice.has(key):
					well_formed = false
			match choice["type"]:
				"new_card":
					# 新卡沒有品階，一律以 Lv 1 取得。
					if not choice["is_new"] or choice["tier"] != -1 or choice["level"] != 1:
						well_formed = false
				"card_up":
					up_seen = true
					tier_counts[choice["tier"]] += 1
					if choice["card"] == CardData.BASIC:
						basic_seen = true
					var lines: Array = choice["lines"]
					if lines.size() == 2:
						two_lines_seen = true
						if choice["tier"] != CardData.LEGEND_TIER:
							well_formed = false
					if lines.is_empty() or choice["desc"] == "" or choice["level"] != loadout.level_of(choice["card"]) + 1:
						well_formed = false
					if choice["category"] != GameData.TIER_NAMES[choice["tier"]]:
						well_formed = false
				"scroll":
					pass
				_:
					well_formed = false
		if choices.size() != 3 or ids.size() != 3:
			well_formed = false
	_check("連抽 600 次：每次 3 個不重複的選項，欄位齊全", well_formed)
	_check("已持有的卡與普攻都會以升級的形式出現", up_seen and basic_seen)
	_check("升級選項的品階以普通最多、越高階越少", tier_counts[0] > tier_counts[1] and tier_counts[1] > tier_counts[2] and tier_counts[2] > tier_counts[4], str(tier_counts))
	_check("傳說的升級一次給兩項（抽到 %d 次傳說）" % tier_counts[5], tier_counts[5] == 0 or two_lines_seen)
	# 選新卡與升階
	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	var forced: Array[Dictionary] = [main._new_card_choice("war_cry")]
	main.current_choices = forced
	main.choose(0)
	_check("選了新卡戰吼：以 Lv 1 取得，並開始運作", loadout.level_of("war_cry") == 1 and main.skills.has("war_cry") and not paused)

	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	var epic_lines: Array[Dictionary] = [{"key": "damage", "value": 0.40, "text": "+40% 傷害"}]
	var epic: Array[Dictionary] = [main._upgrade_choice("whirl_slash", 4, epic_lines)]
	_check("升級選項寫出品階、等級與這次的強化", epic[0]["category"] == "史詩" and epic[0]["subtitle"] == "Lv 1 → Lv 2" and epic[0]["desc"] == "+40% 傷害", "%s｜%s｜%s" % [epic[0]["category"], epic[0]["subtitle"], epic[0]["desc"]])
	main.current_choices = epic
	main.choose(0)
	_check("選了史詩的迴旋斬升級：升到 Lv 2，每下傷害 +40%", loadout.level_of("whirl_slash") == 2 and _near(main.whirl.damage_per_hit(false), 15.36 * 1.4), str(main.whirl.damage_per_hit(false)))

	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	var basic_lines: Array[Dictionary] = [{"key": "crit", "value": 0.05, "text": "+5% 爆擊率"}]
	var basic_up: Array[Dictionary] = [main._upgrade_choice(CardData.BASIC, 0, basic_lines)]
	main.current_choices = basic_up
	main.choose(0)
	_check("選了普攻的升級：普攻升到 Lv 2", loadout.level_of(CardData.BASIC) == 2 and _near(main.basic.mod("crit"), 0.05))
	# 技能欄滿了之後不再出現新的技能卡
	await _set_cards(main, ["whirl_slash", "war_cry", "whirl_mastery", "sword_wave"])
	seen = _draw_new_cards(main, 200)
	var skill_offered := false
	for id in CardData.SWORDSMAN_CARDS:
		if seen.has(id):
			skill_offered = true
	_check("技能欄 4 格滿了之後，不再出現新的技能卡", not skill_offered, str(seen.keys()))

	# 全部滿格、全部傳說：只剩卷軸與回復
	for id in ["sharpen", "haste", "expand", "swift"]:
		main.acquire_card(id)
	for id: String in loadout.levels.keys():
		loadout.levels[id] = CardData.MAX_LEVEL
	var only_basic := true
	var heal_seen := false
	for round_index in 60:
		var choices: Array[Dictionary] = main.build_choices()
		if choices.size() != 3:
			only_basic = false
		for choice in choices:
			if choice["type"] == "heal":
				heal_seen = true
			elif choice["type"] != "scroll":
				only_basic = false
	_check("所有欄位已滿、普攻與每張卡都滿級時，只剩屬性卷軸與回復生命", only_basic and heal_seen)
	var player: Player = main.player
	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	# 升級本身會補一點生命，所以升完級再把生命設成 10。
	player.hp = 10.0
	var heal_index := -1
	for attempt in 40:
		for index in main.current_choices.size():
			if main.current_choices[index]["type"] == "heal":
				heal_index = index
		if heal_index >= 0:
			break
		main.current_choices = main.build_choices()
	main.choose(heal_index)
	_check("選了回復：回復 30% 最大生命", heal_index >= 0 and _near(player.hp, 10.0 + player.stats.max_hp() * 0.3, 0.5), "生命 %.1f" % player.hp)


# ---------------------------------------------------------------- 普攻與冷卻顯示

func _test_basic_attack(main: Node) -> void:
	var player: Player = main.player
	var hud: Hud = main.hud
	var basic: BasicAttack = main.basic
	_clear_field(main)
	await _set_cards(main, ["sword_wave"])
	main.skills["sword_wave"].set_physics_process(false)
	basic._cooldown_left = 0.0
	basic.set_physics_process(true)

	_check("普攻不佔技能欄，也不在持有的卡片裡", main.loadout.skill_cards() == ["sword_wave"] and not main.skills.values().has(basic))
	_check("普攻每下傷害符合公式（6 × 1.28）", _near(basic.damage_per_hit(false), 7.68), str(basic.damage_per_hit(false)))
	var casts := basic.cast_count
	await _frames(60)
	_check("出手距離內沒有敵人時普攻不空揮", basic.cast_count == casts)
	var target := _dummy(main, Vector2(120, 0))
	await _frames(60)
	_check("敵人在出手距離 70 之外時普攻不出手", basic.cast_count == casts and _near(target.hp, 99999.0))
	target.position = player.position + Vector2(-50, 0)
	await _frames(3)
	_check("敵人一進入出手距離，普攻自動出手", basic.cast_count == casts + 1 and target.hp < 99999.0, "出手 %d 次" % (basic.cast_count - casts))
	_check("普攻朝著最近的敵人揮", basic._swing_direction.is_equal_approx(Vector2.LEFT), str(basic._swing_direction))
	_check("普攻出手時播放攻擊動作", player.anim.action == "attack", player.anim.action)
	_check("普攻的冷卻是 0.8 秒，吃攻擊速度", _near(basic.cooldown_total(), 0.8 / (1.0 + player.stats.attack_speed())), str(basic.cooldown_total()))
	await process_frame
	var basic_cover: CooldownCover = hud._basic_slot.get_node("Cooldown")
	_check("普攻的格子在冷卻中顯示遮罩", basic_cover.ratio > 0.5, "比例 %.2f" % basic_cover.ratio)
	_check("冷卻很短的普攻不寫秒數", basic_cover._label.text == "", basic_cover._label.text)
	await _frames(100)
	_check("敵人留在出手距離內時，普攻照冷卻時間持續出手", basic.cast_count == casts + 3, "出手 %d 次" % (basic.cast_count - casts))
	_check("本局傷害有列出普攻", hud._damage_text().contains("普攻"), hud._damage_text().replace("\n", "／"))

	# 技能的冷卻遮罩與秒數
	basic.set_physics_process(false)
	_check("剩 7.2 秒寫成 8，剩 0.44 秒寫成 0.4", CooldownCover.text_for(7.2) == "8" and CooldownCover.text_for(0.44) == "0.4")
	main.acquire_card("war_cry")
	main.acquire_card("charge")
	await _frames(3)
	await process_frame
	var cry: WarCry = main.skills["war_cry"]
	var cry_cover: CooldownCover = hud._skill_slots[1].get_node("Cooldown")
	_check("戰吼發動後，它的格子顯示冷卻遮罩與剩餘秒數", cry.cast_count == 1 and cry_cover.ratio > 0.9 and cry_cover._label.text == "8", "比例 %.2f，文字 %s" % [cry_cover.ratio, cry_cover._label.text])
	_check("還沒出手的技能沒有遮罩", (hud._skill_slots[0].get_node("Cooldown") as CooldownCover).ratio <= 0.0)
	_check("不會自己出手的卡（蓄力）與空格都沒有遮罩", (hud._skill_slots[2].get_node("Cooldown") as CooldownCover).ratio <= 0.0 and (hud._skill_slots[3].get_node("Cooldown") as CooldownCover).ratio <= 0.0)
	await _maybe_screenshot("6_cooldowns")
	await _frames(240)
	await process_frame
	_check("遮罩隨時間縮小，秒數跟著倒數", cry_cover.ratio > 0.3 and cry_cover.ratio < 0.6 and cry_cover._label.text == "4", "比例 %.2f，文字 %s" % [cry_cover.ratio, cry_cover._label.text])
	# 普攻的升級
	main.upgrade_card(CardData.BASIC, [{"key": "damage", "value": 0.20}, {"key": "cooldown", "value": 0.06}])
	_check("普攻升級：傷害 +20%、冷卻縮減 6%", basic.level == 2 and _near(basic.damage_per_hit(false), 7.68 * 1.2) and _near(basic.cooldown_time(), 0.8 / (1.0 + player.stats.attack_speed()) * 0.94), "%.3f／%.3f" % [basic.damage_per_hit(false), basic.cooldown_time()])
	basic.total_damage = 0.0
	_clear_field(main)

# ---------------------------------------------------------------- 升級真的有套用

## 走真正的選卡流程：升級、在三選一裡選「這張卡升一級並加上 lines」。
func _take_upgrade(main: Node, card: String, tier: int, lines: Array[Dictionary]) -> void:
	# 此組測試固定檢查一轉數值，避免累積模擬升級跨過二轉。轉職另見 jobs_test。
	main.level = 2
	main.experience = 0
	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	var forced: Array[Dictionary] = [main._upgrade_choice(card, tier, lines)]
	main.current_choices = forced
	main.choose(0)


## 「範圍」與「數量」的強化不只是數字變了，而是真的多打到原本打不到的敵人。
func _test_upgrades_apply(main: Node) -> void:
	var player: Player = main.player
	var projectiles: ProjectileManager = main.projectiles
	var basic: BasicAttack = main.basic
	basic.set_physics_process(false)
	# 這一段要算準傷害，所以把爆擊關掉。
	player.stats.bonus["crit_rate"] = -1.0
	var area_up: Array[Dictionary] = [{"key": "area", "value": 0.20, "text": "+20% 範圍"}]

	# --- 迴旋斬的範圍 ---
	_clear_field(main)
	await _set_cards(main, ["whirl_slash"])
	main.whirl.set_physics_process(false)
	var whirl_target := _dummy(main, Vector2(105, 0))
	main.whirl.cast()
	_check("迴旋斬原本打不到 105 像素外的敵人", _near(whirl_target.hp, 99999.0))
	await _take_upgrade(main, "whirl_slash", 0, area_up)
	_check("選了「+20% 範圍」：迴旋斬升到 Lv 2，半徑 90 → 108", main.loadout.level_of("whirl_slash") == 2 and _near(main.whirl.radius(), 108.0), str(main.whirl.radius()))
	main.whirl.cast()
	_check("範圍變大後真的打得到那個敵人", whirl_target.hp < 99999.0, "生命 %.1f" % whirl_target.hp)
	main.whirl.set_physics_process(true)
	main.whirl._cooldown_left = 0.0
	whirl_target.hp = 99999.0
	await _frames(3)
	_check("自動出手時也用新的範圍判斷要不要出手", whirl_target.hp < 99999.0)

	# --- 劍氣斬的數量 ---
	_clear_field(main)
	await _set_cards(main, ["sword_wave"])
	var wave: SwordWave = main.skills["sword_wave"]
	wave.set_physics_process(false)
	var wave_target := _dummy(main, Vector2(150, 0))
	wave.cast()
	await _frames(40)
	_check("劍氣斬原本一次一道：敵人受到一下的傷害", _near(99999.0 - wave_target.hp, 17.92, 0.01), "扣 %.2f" % (99999.0 - wave_target.hp))
	var count_up: Array[Dictionary] = [{"key": "count", "value": 1.0, "text": "+1 道劍氣"}]
	await _take_upgrade(main, "sword_wave", 0, count_up)
	wave_target.hp = 99999.0
	wave.cast()
	_check("選了「+1 道劍氣」：一次放出兩道", projectiles.player_shots.size() == 2 and wave.shot_count() == 2, "%d 道" % projectiles.player_shots.size())
	await _frames(40)
	_check("兩道都是真的劍氣，都會造成傷害", _near(99999.0 - wave_target.hp, 35.84, 0.01), "扣 %.2f" % (99999.0 - wave_target.hp))
	await _take_upgrade(main, "sword_wave", 4, [{"key": "count", "value": 2.0, "text": "+2 道劍氣"}] as Array[Dictionary])
	projectiles.player_shots.clear()
	wave.cast()
	_check("史詩的「+2 道劍氣」再疊上去：一次四道，並排成一列", projectiles.player_shots.size() == 4 and projectiles.player_shots[0].direction.is_equal_approx(projectiles.player_shots[3].direction) and _near(projectiles.player_shots[0].position.distance_to(projectiles.player_shots[3].position), 67.5, 0.1), "%d 道" % projectiles.player_shots.size())
	projectiles.player_shots.clear()
	wave_target.hp = 99999.0
	wave.set_physics_process(true)
	wave._cooldown_left = 0.0
	await _frames(3)
	_check("自動出手時也是四道", wave.cast_count >= 4 and projectiles.player_shots.size() == 4, "%d 道" % projectiles.player_shots.size())
	projectiles.player_shots.clear()

	# --- 劍氣斬的射程 ---
	_clear_field(main)
	wave.set_physics_process(true)
	wave._cooldown_left = 0.0
	var casts := wave.cast_count
	var far_target := _dummy(main, Vector2(440, 0))
	await _frames(20)
	_check("射程 400：440 像素外的敵人不會讓劍氣斬出手", wave.cast_count == casts)
	await _take_upgrade(main, "sword_wave", 0, [{"key": "range", "value": 0.20, "text": "+20% 射程"}] as Array[Dictionary])
	wave._cooldown_left = 0.0
	await _frames(80)
	_check("選了「+20% 射程」：射程 480，會出手；四道並排，遠處的單一目標也打得到", wave.cast_count > casts and far_target.hp < 99999.0, "出手 %d 次" % (wave.cast_count - casts))

	# --- 盾擊的範圍 ---
	_clear_field(main)
	await _set_cards(main, ["shield_bash"])
	var bash: ShieldBash = main.skills["shield_bash"]
	bash.set_physics_process(false)
	var bash_target := _dummy(main, Vector2(115, 0))
	bash.cast()
	_check("盾擊原本打不到 115 像素外的敵人", _near(bash_target.hp, 99999.0))
	await _take_upgrade(main, "shield_bash", 0, area_up)
	bash.cast()
	_check("選了「+20% 範圍」：盾擊半徑 100 → 120，打得到了", _near(bash.radius(), 120.0) and bash_target.hp < 99999.0)

	# --- 普攻的範圍 ---
	_clear_field(main)
	var basic_target := _dummy(main, Vector2(-85, 0))
	basic.cast()
	_check("普攻原本打不到 85 像素外的敵人", _near(basic_target.hp, 99999.0))
	await _take_upgrade(main, CardData.BASIC, 0, area_up)
	basic.cast()
	_check("選了「+20% 範圍」：普攻半徑 70 → 84，打得到了", _near(basic.radius(), 84.0) and basic_target.hp < 99999.0)

	# --- 戰吼的範圍 ---
	_clear_field(main)
	await _set_cards(main, ["whirl_slash", "war_cry"])
	main.whirl.set_physics_process(false)
	var cry: WarCry = main.skills["war_cry"]
	cry.set_physics_process(false)
	var cry_target := _dummy(main, Vector2(0, 225))
	cry.cast()
	_check("戰吼原本拉不到 225 像素外的敵人", cry_target.pull_left <= 0.0)
	await _take_upgrade(main, "war_cry", 0, area_up)
	cry.cast()
	await _frames(50)
	_check("選了「+20% 範圍」：戰吼半徑 200 → 240，把那個敵人拉過來了", _near(cry.radius(), 240.0) and cry_target.position.distance_to(player.position) < 60.0, "距離 %.0f" % cry_target.position.distance_to(player.position))

	# --- 傳說一次兩項：兩項都要套用 ---
	_clear_field(main)
	await _set_cards(main, ["whirl_slash"])
	await _take_upgrade(main, "whirl_slash", 5, [{"key": "area", "value": 0.15, "text": "+15% 範圍"}, {"key": "damage", "value": 0.30, "text": "+30% 傷害"}] as Array[Dictionary])
	_check("傳說的兩項強化都套用：半徑 +15%、傷害 +30%", _near(main.whirl.radius(), 103.5) and _near(main.whirl.damage_per_hit(false), 15.36 * 1.3), "%.1f／%.2f" % [main.whirl.radius(), main.whirl.damage_per_hit(false)])
	await _take_upgrade(main, "whirl_slash", 0, [{"key": "area", "value": 0.10, "text": "+10% 範圍"}] as Array[Dictionary])
	_check("同一項再抽到會累加：範圍 15% + 10% = 25%", _near(main.whirl.radius(), 112.5), str(main.whirl.radius()))
	# 被動卡「擴張」升級後，所有技能的範圍一起變大。
	main.acquire_card("expand")
	await _take_upgrade(main, "expand", 0, [{"key": "boost", "value": 0.5, "text": "+4% 技能範圍"}] as Array[Dictionary])
	_check("被動卡「擴張」升級後，迴旋斬與普攻的範圍一起變大", _near(main.whirl.radius(), 112.5 * 1.12) and _near(basic.radius(), 70.0 * 1.12), "%.2f／%.2f" % [main.whirl.radius(), basic.radius()])

	player.stats.bonus["crit_rate"] = 0.0
	basic.total_damage = 0.0
	_clear_field(main)


# ---------------------------------------------------------------- 滑鼠提示

## 滑鼠移到某一格的正中央。
func _hover(hud: Hud, slot: Control) -> String:
	hud.update_tooltip(slot.get_global_rect().get_center())
	return hud._tooltip_body.text


func _test_tooltips(main: Node) -> void:
	var hud: Hud = main.hud
	var player: Player = main.player
	_clear_field(main)
	await _set_cards(main, ["whirl_slash", "sword_wave", "shield_bash", "iron_wall"])
	main.acquire_card("sharpen")
	for id: String in main.skills:
		(main.skills[id] as SkillBase).set_physics_process(false)
	await process_frame
	await process_frame

	hud.update_tooltip(Vector2(640, 300))
	_check("滑鼠不在任何格子上時沒有說明框", not hud._tooltip.visible and hud.hovered_card == "")

	# 普攻
	var text := _hover(hud, hud._basic_slot)
	_check("滑鼠指到普攻：跳出說明框，標題是名稱與等級", hud._tooltip.visible and hud.hovered_card == CardData.BASIC and hud._tooltip_title.text == "普攻　Lv 1" and hud._tooltip_subtitle.text == "劍士｜普攻", "%s｜%s" % [hud._tooltip_title.text, hud._tooltip_subtitle.text])
	_check("說明寫出目前每下的傷害、爆擊、冷卻與半徑", text.contains("每下傷害 %.1f" % main.basic.damage_per_hit(false)) and text.contains("爆擊 %.1f" % main.basic.damage_per_hit(true)) and text.contains("冷卻 %.2f 秒" % main.basic.cooldown_time()) and text.contains("半徑 70"), text.replace("\n", "／"))
	_check("還沒升級時沒有「已選的強化」", not text.contains("已選的強化"))

	# 技能格：迴旋斬
	text = _hover(hud, hud._skill_slots[0])
	var whirl_damage: float = main.whirl.damage_per_hit(false)
	_check("指到第一格技能：迴旋斬的傷害與半徑", hud.hovered_card == "whirl_slash" and text.contains("每下傷害 %.1f" % whirl_damage) and text.contains("半徑 90"), text.replace("\n", "／"))
	_check("被動卡「鋒銳」的加成已經算在傷害裡", _near(whirl_damage, 12.0 * 1.38) and text.contains("每下傷害 16.6"), "%.2f" % whirl_damage)

	# 升級三選一選到的強化會反映在說明裡
	await _take_upgrade(main, "whirl_slash", 0, [{"key": "area", "value": 0.10, "text": "+10% 範圍"}] as Array[Dictionary])
	await _take_upgrade(main, "whirl_slash", 4, [{"key": "damage", "value": 0.40, "text": "+40% 傷害"}] as Array[Dictionary])
	text = _hover(hud, hud._skill_slots[0])
	_check("選了 +10% 範圍與 +40% 傷害之後，標題變成 Lv 3", hud._tooltip_title.text == "迴旋斬　Lv 3", hud._tooltip_title.text)
	_check("說明裡的半徑變成 99、傷害變成 1.4 倍", text.contains("半徑 99") and text.contains("每下傷害 %.1f" % (whirl_damage * 1.4)), text.replace("\n", "／"))
	_check("說明裡列出這一局已選的強化", text.contains("已選的強化") and text.contains("+10% 範圍") and text.contains("+40% 傷害"))
	await _take_upgrade(main, "whirl_slash", 0, [{"key": "area", "value": 0.10, "text": "+10% 範圍"}] as Array[Dictionary])
	text = _hover(hud, hud._skill_slots[0])
	_check("同一項再選一次會合併成一行並累加", text.contains("+20% 範圍") and text.count("範圍") == 1 and text.contains("半徑 108"), text.replace("\n", "／"))

	# 劍氣斬：數量
	text = _hover(hud, hud._skill_slots[1])
	_check("劍氣斬的說明寫出射程、道數與寬度", hud.hovered_card == "sword_wave" and text.contains("射程 400") and text.contains("一次 1 道") and text.contains("每道寬 30") and text.contains("打到第一個敵人就消失"), text.replace("\n", "／"))
	await _take_upgrade(main, "sword_wave", 0, [{"key": "count", "value": 1.0, "text": "+1 道劍氣"}] as Array[Dictionary])
	text = _hover(hud, hud._skill_slots[1])
	_check("選了 +1 道劍氣之後，說明變成一次 2 道", text.contains("一次 2 道") and text.contains("+1 道劍氣"), text.replace("\n", "／"))

	# 盾擊、鐵壁
	text = _hover(hud, hud._skill_slots[2])
	_check("盾擊的說明寫出擊退距離", hud.hovered_card == "shield_bash" and text.contains("擊退 80 像素") and text.contains("半徑 100"))
	text = _hover(hud, hud._skill_slots[3])
	_check("鐵壁的說明寫出護盾量與目前的護盾", hud.hovered_card == "iron_wall" and text.contains("護盾 +20") and text.contains("目前護盾 %d／20" % ceili(player.shield)), text.replace("\n", "／"))

	# 被動卡
	text = _hover(hud, hud._passive_slots[0])
	_check("指到被動卡：寫出目前的效果", hud.hovered_card == "sharpen" and hud._tooltip_subtitle.text == "通用｜被動" and text.contains("+10% 所有傷害"), text)
	await _take_upgrade(main, "sharpen", 0, [{"key": "boost", "value": 0.5, "text": "+5% 所有傷害"}] as Array[Dictionary])
	text = _hover(hud, hud._passive_slots[0])
	_check("被動卡升級後效果變成 +15%，並列出已選的強化", text.contains("+15% 所有傷害") and text.contains("已選的強化") and hud._tooltip_title.text == "鋒銳　Lv 2", text.replace("\n", "／"))
	_check("空的被動格沒有說明", _hover(hud, hud._passive_slots[2]) != "" and hud.hovered_card == "" and not hud._tooltip.visible)

	# 道具格
	_hover(hud, hud._item_slots[0])
	_check("指到道具格：說明這一格是空的", hud._tooltip.visible and hud.hovered_card == "item" and hud._tooltip_title.text == "道具格")

	# 說明框的位置
	_hover(hud, hud._skill_slots[0])
	var screen := root.get_visible_rect().size
	var box := Rect2(hud._tooltip.position, hud._tooltip.size)
	_check("說明框整個在畫面裡，而且在格子上方", box.position.x >= 0.0 and box.end.x <= screen.x and box.position.y >= 0.0 and box.end.y <= hud._skill_slots[0].get_global_rect().position.y + 40.0, str(box))
	hud.tooltip_point_override = hud._skill_slots[0].get_global_rect().get_center()
	await _maybe_screenshot("9_tooltip")
	hud.tooltip_point_override = null

	# 升級面板開著時，上方那一排小圖示也看得到說明
	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	await process_frame
	text = _hover(hud, hud._strip_slots[1])
	_check("升級選卡時，指到上方那一排的技能圖示也有說明", hud._tooltip.visible and hud.hovered_card == "sword_wave" and text.contains("一次 2 道"))
	hud.tooltip_point_override = hud._strip_slots[1].get_global_rect().get_center()
	await _maybe_screenshot("10_tooltip_level_up")
	hud.tooltip_point_override = null
	main.choose(0)
	hud.update_tooltip(Vector2(640, 300))
	_clear_field(main)


# ---------------------------------------------------------------- 介面

func _test_hud(main: Node) -> void:
	var hud: Hud = main.hud
	var player: Player = main.player
	_clear_field(main)
	await _set_cards(main, ["sword_wave", "shield_bash", "iron_wall", "counter_mastery"])
	main.acquire_card("sharpen")
	main.upgrade_card("shield_bash", [{"key": "damage", "value": 0.20}])
	main.acquire_card("tough")
	player.last_move_direction = Vector2.RIGHT
	_check("還沒打到東西時顯示「尚未造成傷害」", hud._damage_text() == "尚未造成傷害", hud._damage_text())
	for index in 10:
		_dummy(main, Vector2(60 + index * 4, (index - 5) * 14))
	await _frames(200)
	var text := hud._damage_text()
	_check("本局傷害分別列出每個有傷害的技能", text.contains("劍氣斬") and text.contains("盾擊") and text.contains("%"), text.replace("\n", "／"))
	await process_frame
	_check("技能欄顯示 4 張技能卡", hud._skill_slots.size() == 4 and hud._skill_slots[3].self_modulate == Color.WHITE)
	_check("被動欄有 4 格，顯示 2 張被動卡", hud._passive_slots.size() == 4 and hud._passive_slots[1].self_modulate == Color.WHITE and hud._passive_slots[2].self_modulate != Color.WHITE)
	_check("每一格右上角寫出等級", (hud._skill_slots[0].get_node("Dot/Num") as Label).text == "1" and (hud._skill_slots[1].get_node("Dot/Num") as Label).text == "2" and (hud._basic_slot.get_node("Dot/Num") as Label).text == "1")
	main.elapsed = 45.0
	await process_frame
	await process_frame
	_check("小地圖下方顯示距離小王與首領出場的時間", hud._miniboss_label.text == "02:15" and hud._boss_label.text == "09:15", "%s｜%s" % [hud._miniboss_label.text, hud._boss_label.text])
	_check("時間過了之後不再倒數", hud.countdown_text(-1.0) == "已出現" and hud.countdown_text(0.4) == "00:01")
	_check("有護盾時，生命條上顯示護盾", hud._shield_fill.visible and hud._hp_label.text.contains("盾"), hud._hp_label.text)
	await _maybe_screenshot("4_hud_cards")

	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	_check("升級面板的標題是「升級！」，並顯示技能 4/4", hud._level_title.text == "升級！" and hud._strip_label.text == "技能 4/4", "%s｜%s" % [hud._level_title.text, hud._strip_label.text])
	await _maybe_screenshot("5_level_up")
	# 另外擺出普通、史詩、傳說三種升級卡，拍一張看樣子。
	var demo: Array[Dictionary] = []
	for spec: Array in [[CardData.BASIC, 0], ["sword_wave", 4], ["shield_bash", 5]]:
		demo.append(main._upgrade_choice(spec[0], spec[1], CardData.roll_upgrade(spec[0], spec[1], main.rng)))
	main.current_choices = demo
	hud.show_level_up(demo)
	_check("傳說的升級卡上寫了兩行強化", String(demo[2]["desc"]).count("\n") == 1, demo[2]["desc"].replace("\n", "／"))
	await _maybe_screenshot("7_upgrade_cards")
	main.choose(0)
	_check("整場測試結束時玩家還活著、沒有卡在暫停", not player.is_dead and not paused)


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
