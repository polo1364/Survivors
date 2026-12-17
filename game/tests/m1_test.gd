extends SceneTree
## M1 驗收測試：數值公式、機率判定、經驗曲線，以及一局的主要流程
## （擊殺、拾取、升級三選一、受擊、死亡、重來、暫停）。
##
## 執行方式（在專案資料夾下）：
##   <Godot console 執行檔> --headless --path . -s res://tests/m1_test.gd
## 若不加 --headless 並在最後加上「-- <資料夾路徑>」，會另外存三張畫面截圖。
## 結束碼 = 失敗的項目數，0 代表全部通過。

var _failures := 0
var _checks := 0


## 每一幀量一次「人物離畫面正中央多遠」，記下最大的那一次。
class CenterProbe extends Node:
	var camera: Camera2D
	var target: Node2D
	var worst := 0.0
	var samples := 0

	func _process(_delta: float) -> void:
		worst = maxf(worst, camera.get_screen_center_position().distance_to(target.global_position))
		samples += 1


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


## 人物離畫面正中央有多遠（像素）。
func _off_center(camera: Camera2D, player: Node2D) -> float:
	return camera.get_screen_center_position().distance_to(player.global_position)


## 送出滑鼠按鍵或滾輪事件。
func _mouse_button(button: MouseButton, pressed: bool) -> void:
	var event := InputEventMouseButton.new()
	event.button_index = button
	event.pressed = pressed
	event.position = Vector2(640, 360)
	Input.parse_input_event(event)
	await process_frame
	await process_frame


## 送出滑鼠移動事件，relative 是這次移動了多少。
func _mouse_motion(relative: Vector2) -> void:
	var event := InputEventMouseMotion.new()
	event.relative = relative
	event.position = Vector2(640, 360)
	Input.parse_input_event(event)
	await process_frame
	await process_frame


## 送出一個真正的按鍵事件，走和玩家按鍵盤相同的輸入流程。
func _press_key(keycode: Key) -> void:
	var event := InputEventKey.new()
	event.keycode = keycode
	event.physical_keycode = keycode
	event.pressed = true
	Input.parse_input_event(event)
	await process_frame
	await process_frame
	# 一定要放開，否則方向鍵會一直被當成按著。
	var release := InputEventKey.new()
	release.keycode = keycode
	release.physical_keycode = keycode
	release.pressed = false
	Input.parse_input_event(release)
	await process_frame
	await process_frame


## 把場上的敵人直接拿掉，不算擊殺、不掉東西（測試用）。
func _remove_enemies(enemies: EnemyManager) -> void:
	for enemy in enemies.enemies:
		enemy.visible = false
	enemies.enemies.clear()


## 把這一局持有的卡片還原成只有普通品階的迴旋斬（測試用），
## 後面的檢查才不會被抽到的其他卡片影響。
func _only_whirl(main: Node) -> void:
	for id: String in main.skills.keys():
		if id != "whirl_slash":
			main.skills[id].queue_free()
			main.skills.erase(id)
	var loadout: Loadout = main.loadout
	loadout.clear()
	loadout.add("whirl_slash")
	var player: Player = main.player
	var hp_before := player.hp
	player.refresh_cards(loadout)
	player.hp = minf(hp_before, player.stats.max_hp())
	player.shield = 0.0


func _run() -> void:
	# 這份測試只驗 M1 的內容：一進地圖就帶著迴旋斬（重來之後也一樣）。
	# 這份測試不測天賦：讓所有卡片不受天賦限制。天賦對卡池的限制在 m3_test 驗。
	set_meta("unlock_all_cards", true)
	set_meta("starting_card", "whirl_slash")
	# 普攻是 M2a 之後才加的，另外在 m2a_test 驗；這裡關掉，才不會搶走迴旋斬的擊殺。
	set_meta("basic_attack_off", true)
	# 用實際視窗跑的時候，讓視窗不搶焦點、滑鼠也直接穿過去，
	# 否則使用者正在用電腦時，真實的滑鼠與鍵盤輸入會跑進測試裡。
	if DisplayServer.get_name() != "headless":
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_NO_FOCUS, true)
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_MOUSE_PASSTHROUGH, true)

	_test_stats()
	_test_formulas()
	_test_probability()
	_test_progression()
	_test_animation()
	await _test_game_flow()

	print("共 %d 項檢查，失敗 %d 項" % [_checks, _failures])
	quit(_failures)


## 劍士的六項屬性換算出的戰鬥數值（GDD §3.1、§3.2）。
func _test_stats() -> void:
	var stats := CharacterStats.new(GameData.SWORDSMAN["attrs"])
	stats.add_bonus(GameData.SWORDSMAN["trait"])

	_check("劍士最大生命 130", _near(stats.max_hp(), 130.0), str(stats.max_hp()))
	_check("劍士每秒回復 0.55", _near(stats.hp_regen(), 0.55), str(stats.hp_regen()))
	_check("劍士防禦 9", _near(stats.defense(), 9.0), str(stats.defense()))
	_check("劍士魔法防禦 2", _near(stats.magic_defense(), 2.0), str(stats.magic_defense()))
	_check("劍士爆擊率 5%", _near(stats.crit_rate(), 0.05), str(stats.crit_rate()))
	_check("劍士爆擊傷害 200%", _near(stats.crit_damage(), 2.0), str(stats.crit_damage()))
	_check("劍士攻擊速度 +5%", _near(stats.attack_speed(), 0.05), str(stats.attack_speed()))
	_check("劍士吟唱速度 +2%", _near(stats.cast_speed(), 0.02), str(stats.cast_speed()))
	_check("劍士迴避率 5%", _near(stats.dodge_rate(), 0.05), str(stats.dodge_rate()))
	_check("劍士掉落率 +10%", _near(stats.drop_rate(), 0.10), str(stats.drop_rate()))
	_check("劍士物理傷害 +28%（力量 18% 加特性 10%）", _near(stats.phys_damage(), 0.28), str(stats.phys_damage()))
	_check("劍士魔法傷害 +15%（智力 4%、精神 1%、特性 10%）", _near(stats.magic_damage(), 0.15), str(stats.magic_damage()))

	# 各項上限。
	var capped := CharacterStats.new({"agility": 500, "intelligence": 500, "luck": 500})
	capped.add_bonus({"crit_damage": 10.0, "lifesteal": 1.0})
	_check("爆擊率上限 60%", _near(capped.crit_rate(), 0.60))
	_check("爆擊傷害上限 400%", _near(capped.crit_damage(), 4.0))
	_check("攻擊速度上限 +200%", _near(capped.attack_speed(), 2.0))
	_check("吟唱速度上限 +200%", _near(capped.cast_speed(), 2.0))
	_check("迴避率上限 40%", _near(capped.dodge_rate(), 0.40))
	_check("掉落率上限 +150%", _near(capped.drop_rate(), 1.50))
	_check("吸血上限 10%", _near(capped.lifesteal(), 0.10))


## 傷害、防禦、冷卻的公式（GDD §3.1、§4.3）。
func _test_formulas() -> void:
	var normal := CombatMath.skill_damage(12.0, 1.0, 0.28)
	_check("迴旋斬普通品階每下 15.36", _near(normal, 15.36), str(normal))

	var crit := CombatMath.skill_damage(12.0, 1.0, 0.28, 0.0, 0.0, 0.0, true, 2.0)
	_check("爆擊時傷害兩倍 30.72", _near(crit, 30.72), str(crit))

	var uncommon := CombatMath.skill_damage(12.0, GameData.SKILL_TIER_MULT[1], 0.28)
	_check("優良品階每下 18.432", _near(uncommon, 18.432), str(uncommon))

	var legendary := CombatMath.skill_damage(12.0, GameData.SKILL_TIER_MULT[5], 0.28)
	_check("傳說品階每下 38.4", _near(legendary, 38.4), str(legendary))

	var zones := CombatMath.skill_damage(10.0, 1.0, 0.5, 0.2, 0.1, 0.3)
	_check("不同乘區相乘：10 × 1.5 × 1.2 × 1.1 × 1.3 = 25.74", _near(zones, 25.74), str(zones))

	var vulnerable_cap := CombatMath.skill_damage(10.0, 1.0, 0.0, 0.0, 0.0, 0.9)
	_check("易傷上限 50%", _near(vulnerable_cap, 15.0), str(vulnerable_cap))

	var taken := CombatMath.damage_after_defense(5.0, 9.0)
	_check("防禦 9 時受到 5 傷害剩 4.237", _near(taken, 5.0 * 50.0 / 59.0), str(taken))
	_check("防禦 50 時傷害減半", _near(CombatMath.damage_after_defense(10.0, 50.0), 5.0))
	_check("防禦 0 時不減傷", _near(CombatMath.damage_after_defense(10.0, 0.0), 10.0))

	var cooldown := CombatMath.cooldown(1.5, 0.05)
	_check("攻擊速度 +5% 時迴旋斬冷卻 1.4286 秒", _near(cooldown, 1.5 / 1.05), str(cooldown))
	_check("攻擊速度 +100% 時冷卻減半", _near(CombatMath.cooldown(1.5, 1.0), 0.75))

	_check("敵人開場生命 10", _near(CombatMath.enemy_hp(10.0, 0.0), 10.0))
	_check("敵人 5 分鐘時生命 16", _near(CombatMath.enemy_hp(10.0, 300.0), 16.0))


## 機率判定：指定亂數值時結果固定；用固定種子抽樣時頻率接近設定值。
func _test_probability() -> void:
	_check("亂數 0.049 低於 5% → 成功", CombatMath.is_success(0.05, 0.049))
	_check("亂數 0.05 不低於 5% → 失敗", not CombatMath.is_success(0.05, 0.05))
	_check("機率 0 永遠失敗", not CombatMath.is_success(0.0, 0.0))

	var rng := RandomNumberGenerator.new()
	rng.seed = 20261124
	var crits := 0
	for i in 20000:
		if CombatMath.is_success(0.05, rng.randf()):
			crits += 1
	var rate := crits / 20000.0
	_check("固定種子抽 20000 次，5% 爆擊率的實際頻率在 4.5% 到 5.5%", rate > 0.045 and rate < 0.055, "%.4f" % rate)


## 經驗曲線與生成節奏（GDD §5、§6.4）。
func _test_progression() -> void:
	_check("1 級升 2 級需 10 經驗", GameData.exp_to_next(1) == 10)
	_check("2 級升 3 級需 17 經驗", GameData.exp_to_next(2) == 17)
	var total := 0
	for level in range(1, 10):
		total += GameData.exp_to_next(level)
	_check("1 級升到 10 級合計 410 經驗", total == 410, str(total))

	_check("開場同屏目標 15", GameData.spawn_target(0.0) == 15)
	_check("進度 10% 同屏目標 40", GameData.spawn_target(60.0) == 40)
	_check("進度 50% 同屏目標 120", GameData.spawn_target(300.0) == 120)
	_check("首領時間之後同屏目標 250", GameData.spawn_target(700.0) == 250)


## 動畫圖集與播放邏輯（docs/art.md）。
func _test_animation() -> void:
	# 每張圖集都要存在，而且大小等於「格數 × 256」乘 256。
	var all_sheets_ok := true
	var detail := ""
	for character: String in SpriteLibrary.ANIMS:
		for action: String in SpriteLibrary.ANIMS[character]:
			var info: Dictionary = SpriteLibrary.ANIMS[character][action]
			var sheet := SpriteLibrary.texture(info["file"])
			if sheet == null:
				all_sheets_ok = false
				detail += " 缺 %s" % info["file"]
			elif sheet.get_width() != info["frames"] * SpriteLibrary.CELL or sheet.get_height() != SpriteLibrary.CELL:
				all_sheets_ok = false
				detail += " %s 是 %dx%d" % [info["file"], sheet.get_width(), sheet.get_height()]
	_check("劍士與苔蘚球的 9 張動畫圖集都存在且格數正確", all_sheets_ok, detail)
	_check("寶石、藥水、地面的圖都存在",
			SpriteLibrary.texture("pickup_exp_gem.png") != null
			and SpriteLibrary.texture("pickup_potion.png") != null
			and SpriteLibrary.texture("ground_grass.png") != null)

	var loop := AnimState.new("swordsman", "move")
	loop.advance(0.15)
	_check("移動動作每秒 10 格：0.15 秒時在第 2 格", loop.frame() == 1, str(loop.frame()))
	loop.advance(0.5)
	_check("循環動作播完會從頭開始", loop.frame() == 0 and not loop.finished(), str(loop.frame()))

	var once := AnimState.new("swordsman", "attack")
	_check("攻擊動作一輪 0.333 秒", _near(once.duration(), 4.0 / 12.0))
	once.advance(0.2)
	_check("不循環的動作播到一半還沒結束", once.frame() == 2 and not once.finished(), str(once.frame()))
	once.advance(1.0)
	_check("不循環的動作播完停在最後一格", once.frame() == 3 and once.finished(), str(once.frame()))
	once.play("attack")
	_check("同一個動作不會自己重播", once.finished())
	once.play("attack", true)
	_check("指定重播時從第一格開始", once.frame() == 0 and not once.finished())

	# 朝左與朝右要畫在同一個位置，只有圖左右翻面。
	var facing_right := SpriteLibrary.frame_rect(22.0, 64.0, false)
	var facing_left := SpriteLibrary.frame_rect(22.0, 64.0, true)
	_check("朝左與朝右的圖畫在同一個位置", facing_left.position.is_equal_approx(facing_right.position), "%s 對 %s" % [facing_left.position, facing_right.position])
	_check("朝左時只把寬度變成負的來翻面", _near(facing_left.size.x, -facing_right.size.x) and _near(facing_left.size.y, facing_right.size.y))
	_check("圖以角色的位置為中心左右對稱", _near(facing_right.position.x, -facing_right.size.x / 2.0), str(facing_right))


## 載入主場景，實際跑一局的主要流程。
func _test_game_flow() -> void:
	var packed: PackedScene = load("res://scenes/main.tscn")
	var main: Node = packed.instantiate()
	main.seed_value = 42
	root.add_child(main)
	current_scene = main
	await _frames(3)

	var player: Player = main.player
	var enemies: EnemyManager = main.enemies
	var whirl: WhirlSlash = main.whirl

	_check("開局生成了 15 隻敵人", enemies.enemies.size() == 15, str(enemies.enemies.size()))
	var nearest := 99999.0
	var farthest := 0.0
	for enemy in enemies.enemies:
		var distance := enemy.position.distance_to(player.position)
		nearest = minf(nearest, distance)
		farthest = maxf(farthest, distance)
	_check("敵人生成在距玩家 750 到 850 像素的環上（容許已走近幾步）", nearest > 740.0 and farthest <= 850.0, "%.0f ~ %.0f" % [nearest, farthest])

	# --- 擊殺、掉落、拾取 ---
	enemies.spawning_enabled = false
	await _frames(60)
	_check("出手距離內沒有敵人時不會空揮", whirl.cast_count == 0 and player.anim.action == "idle", "施放 %d 次，動作 %s" % [whirl.cast_count, player.anim.action])
	var target := enemies.spawn_at(player.position + Vector2(50, 0))
	_check("迴旋斬每下傷害符合公式", _near(whirl.damage_per_hit(false), 15.36), str(whirl.damage_per_hit(false)))
	await _frames(8)
	_check("敵人一進入出手距離就出手", whirl.cast_count == 1, "施放 %d 次" % whirl.cast_count)
	_check("迴旋斬打死了身邊的敵人", not enemies.enemies.has(target) and main.kills == 1, "擊殺 %d" % main.kills)
	_check("死掉的敵人留在場上播死亡動作", target.dying and enemies.dying.has(target) and target.anim.action == "death", target.anim.action)
	await _frames(45)
	_check("經驗寶石被吸過來並撿起", main.experience == 1 and main.pickups.pickups.is_empty(), "經驗 %d，地上 %d 個" % [main.experience, main.pickups.pickups.size()])
	_check("死亡動作播完後敵人被收走", enemies.dying.is_empty() and not target.visible)
	_check("敵人死光之後不再出手", whirl.cast_count == 1, "施放 %d 次" % whirl.cast_count)

	# 出手距離是 90，加上敵人自己的半徑 10：站在 150 遠的敵人打不到，就不該出手。
	var far := enemies.spawn_at(player.position + Vector2(150, 0))
	far.speed = 0.0
	far.hp = 9999.0
	await _frames(110)
	_check("敵人在出手距離外時，冷卻好了也不出手", whirl.cast_count == 1, "施放 %d 次" % whirl.cast_count)
	far.position = player.position + Vector2(95, 0)
	await _frames(4)
	_check("敵人一走進出手距離，馬上出手", whirl.cast_count == 2, "施放 %d 次" % whirl.cast_count)
	await _frames(100)
	_check("敵人留在出手距離內時，照冷卻時間持續出手", whirl.cast_count == 3, "施放 %d 次" % whirl.cast_count)
	_remove_enemies(enemies)

	# --- 玩家與敵人的動作 ---
	whirl.set_physics_process(false)
	whirl.cast()
	_check("施放迴旋斬時播放攻擊動作", player.anim.action == "attack", player.anim.action)
	await _frames(30)
	_check("攻擊動作播完後回到待機", player.anim.action == "idle", player.anim.action)
	Input.action_press("move_left")
	await _frames(4)
	_check("往左移動時播放移動動作並面向左", player.anim.action == "move" and player.facing_left, player.anim.action)
	Input.action_release("move_left")
	Input.action_press("move_right")
	await _frames(4)
	_check("往右移動時面向右", player.anim.action == "move" and not player.facing_left, player.anim.action)
	Input.action_release("move_right")
	await _frames(3)

	var tough := enemies.spawn_at(player.position + Vector2(70, 0))
	tough.hp = 9999.0
	tough.speed = 0.0  # 讓牠留在原地，才不會走過來變成撲擊動作
	whirl.cast()
	_check("被打中但沒死的敵人播放受擊動作", tough.anim.action == "hurt" and not tough.dying, tough.anim.action)
	await _frames(20)
	_check("受擊動作播完後回到移動", tough.anim.action == "move", tough.anim.action)
	enemies.damage_enemy(tough, 99999.0, false)
	await _frames(45)
	whirl.set_physics_process(true)

	# --- 敵人會追逐玩家 ---
	var chaser := enemies.spawn_at(player.position + Vector2(400, 0))
	var before := chaser.position.distance_to(player.position)
	await _frames(30)
	var after := chaser.position.distance_to(player.position)
	_check("敵人以每秒 60 像素追逐玩家", _near(before - after, 30.0, 2.0), "半秒靠近 %.1f" % (before - after))
	enemies.damage_enemy(chaser, 9999.0, false)
	await _frames(2)

	# --- 升級三選一 ---
	var kills_before: int = main.kills
	var max_hp_before_level := player.stats.max_hp()
	player.hp = 60.0
	main.add_exp(GameData.exp_to_next(1) - main.experience)  # 補到剛好升級
	_check("升級時最大生命 +5，目前生命也補上 5", _near(player.stats.max_hp(), max_hp_before_level + 5.0) and _near(player.hp, 65.0, 0.1), "%.1f／%.1f" % [player.hp, player.stats.max_hp()])
	_check("經驗滿了升到 2 級", main.level == 2, "等級 %d" % main.level)
	_check("升級時遊戲暫停並打開三選一", paused and main.hud.is_level_up_open())
	_check("三選一有 3 個選項", main.current_choices.size() == 3, str(main.current_choices.size()))
	var ids := {}
	for choice in main.current_choices:
		ids[choice["id"]] = true
	_check("3 個選項不重複", ids.size() == 3)

	var picked: Dictionary = main.current_choices[0]
	var attr_before := 0
	if picked["type"] == "scroll":
		attr_before = player.stats.attrs[picked["attr"]]
	main.choose(0)
	if picked["type"] == "scroll":
		_check("選了卷軸，%s +3" % GameData.ATTR_NAMES[picked["attr"]], player.stats.attrs[picked["attr"]] == attr_before + 3)
	else:
		_check("選了卡片，持有這張卡而且等級和卡面一致", main.loadout.level_of(picked["card"]) == picked["level"], "%s Lv %d" % [picked["card"], main.loadout.level_of(picked["card"])])
	_check("選完後關閉面板並繼續遊戲", not paused and not main.hud.is_level_up_open())
	_check("擊殺數沒有被升級影響", main.kills >= kills_before)

	# 連升多級時，三選一要依序出現。
	main.add_exp(GameData.exp_to_next(2) + GameData.exp_to_next(3))
	_check("一次升兩級，待選次數為 2", main.pending_level_ups == 2 and main.level == 4, "待選 %d，等級 %d" % [main.pending_level_ups, main.level])
	main.choose(0)
	_check("選完第一個後面板仍開著", main.hud.is_level_up_open() and paused)
	main.choose(0)
	_check("選完第二個後才繼續遊戲", not main.hud.is_level_up_open() and not paused)

	# 每一次三選一都要湊得出 3 個不重複的選項，包含迴旋斬已經傳說的情況。
	var always_three := true
	for round_index in 40:
		if round_index == 20:
			main.loadout.levels["whirl_slash"] = CardData.MAX_LEVEL
		var choices: Array[Dictionary] = main.build_choices()
		var seen := {}
		for choice in choices:
			seen[choice["id"]] = true
			if choice["type"] == "card_up" and choice["card"] == "whirl_slash" and main.loadout.level_of("whirl_slash") == CardData.MAX_LEVEL:
				always_three = false
		if choices.size() != 3 or seen.size() != 3:
			always_three = false
	_check("連抽 40 次，每次都有 3 個不重複的選項，滿級後不再出現升級", always_three)
	_only_whirl(main)
	await _frames(2)

	# --- 屬性卷軸加體質時補上生命 ---
	var max_hp_before := player.stats.max_hp()
	player.hp = 50.0
	player.add_attr("constitution", 3)
	_check("體質 +3：最大生命 +30", _near(player.stats.max_hp(), max_hp_before + 30.0), "%.1f → %.1f" % [max_hp_before, player.stats.max_hp()])
	_check("體質 +3：目前生命也補上 30", _near(player.hp, 80.0), str(player.hp))

	# --- 受擊：防禦、無敵時間、迴避 ---
	player.invulnerable_time = 0.0
	var hp_before := player.hp
	var defense := player.stats.defense()
	var result := player.try_hit_with_roll(5.0, "physical", 0.99)
	_check("沒閃過時受到傷害", result == "hit")
	_check("受擊時播放受擊動作", player.anim.action == "hurt", player.anim.action)
	_check("受到的傷害經過防禦減免", _near(hp_before - player.hp, CombatMath.damage_after_defense(5.0, defense)), "扣 %.3f" % (hp_before - player.hp))
	_check("受擊後進入 0.5 秒無敵", _near(player.invulnerable_time, 0.5))
	_check("無敵時間內不會再受擊", player.try_hit_with_roll(5.0, "physical", 0.99) == "invulnerable")

	player.invulnerable_time = 0.0
	hp_before = player.hp
	result = player.try_hit_with_roll(5.0, "physical", 0.0)
	_check("亂數低於迴避率時閃過", result == "dodged" and _near(player.hp, hp_before))
	_check("閃過之後同樣進入 0.5 秒無敵", _near(player.invulnerable_time, 0.5))

	player.invulnerable_time = 0.0
	hp_before = player.hp
	player.try_hit_with_roll(10.0, "magic", 0.99)
	_check("魔法傷害改看魔法防禦", _near(hp_before - player.hp, CombatMath.damage_after_defense(10.0, player.stats.magic_defense())), "扣 %.3f" % (hp_before - player.hp))

	# 無敵時間會隨時間結束，敵人貼身時真的會扣血。
	player.invulnerable_time = 0.0
	player.hp = player.stats.max_hp()
	for i in 6:
		enemies.spawn_at(player.position + Vector2.from_angle(i * TAU / 6.0) * 20.0)
	whirl.set_physics_process(false)
	await _frames(150)
	_check("被敵人貼身 2.5 秒會扣血", player.hp < player.stats.max_hp() - 1.0, "生命 %.1f / %.1f" % [player.hp, player.stats.max_hp()])
	whirl.set_physics_process(true)

	# --- 暫停 ---
	main.toggle_pause()
	_check("按下暫停後遊戲暫停", paused)
	var elapsed_before: float = main.elapsed
	await _frames(20)
	_check("暫停期間時間不前進", _near(main.elapsed, elapsed_before))
	main.toggle_pause()
	_check("再按一次繼續", not paused)

	# --- 地圖邊界 ---
	var map_rect: Rect2 = main.map_rect
	var home := player.position
	var limit_x: float = map_rect.end.x - GameData.MAP_EDGE_MARGIN
	player.position = Vector2(limit_x - 20.0, 0.0)
	Input.action_press("move_right")
	await _frames(40)
	Input.action_release("move_right")
	_check("玩家走不出地圖的右邊界", player.position.x <= limit_x + 0.01 and player.position.x > limit_x - 1.0, "%.1f（邊界 %.1f）" % [player.position.x, limit_x])

	player.position = map_rect.end - Vector2(60, 60)
	var all_inside := true
	var nearest_spawn := 99999.0
	for i in 300:
		var spot: Vector2 = enemies._ring_position()
		if not enemies.bounds.has_point(spot):
			all_inside = false
		nearest_spawn = minf(nearest_spawn, spot.distance_to(player.position))
	_check("玩家在地圖角落時，敵人的生成點仍然都在地圖內", all_inside)
	_check("而且生成點仍然在畫面外的那一圈", nearest_spawn >= EnemyManager.SPAWN_RING_MIN - 0.5, "最近 %.0f" % nearest_spawn)
	player.position = home
	await _frames(2)

	# --- 縮放，以及人物永遠在畫面正中央 ---
	var camera: GameCamera = main.camera

	await _mouse_button(MOUSE_BUTTON_WHEEL_UP, true)
	_check("滾輪往上滾一格，畫面放大", _near(camera.target_zoom, GameCamera.ZOOM_STEP), str(camera.target_zoom))
	for i in 30:
		await _mouse_button(MOUSE_BUTTON_WHEEL_UP, true)
	_check("放大有上限", _near(camera.target_zoom, GameCamera.ZOOM_MAX), str(camera.target_zoom))
	for i in 60:
		await _mouse_button(MOUSE_BUTTON_WHEEL_DOWN, true)
	_check("縮小有下限", _near(camera.target_zoom, GameCamera.ZOOM_MIN), str(camera.target_zoom))
	for i in 60:
		await process_frame
	_check("實際的畫面縮放會平滑地追上目標", _near(camera.zoom.x, GameCamera.ZOOM_MIN, 0.01), str(camera.zoom.x))
	_check("縮放之後人物仍然在畫面正中央", _off_center(camera, player) < 0.5, "偏離 %.2f" % _off_center(camera, player))
	camera.target_zoom = 1.0
	camera.zoom = Vector2.ONE

	await process_frame
	_check("站著不動時人物在畫面正中央", _off_center(camera, player) < 0.5, "偏離 %.2f" % _off_center(camera, player))

	# 移動中每一幀都檢查，取偏離最大的那一次。
	Input.action_press("move_right")
	Input.action_press("move_down")
	# 探針排在場景樹的最後面，每一幀等攝影機更新完才量，量到的就是玩家實際看到的畫面。
	var probe := CenterProbe.new()
	probe.camera = camera
	probe.target = player
	root.add_child(probe)
	await _frames(40)
	var worst := probe.worst
	var samples := probe.samples
	probe.queue_free()
	Input.action_release("move_right")
	Input.action_release("move_down")
	_check("移動中確實量了很多幀", samples >= 30, str(samples))
	_check("移動中人物一直在畫面正中央，鏡頭沒有延遲", worst < 0.5, "最大偏離 %.2f" % worst)

	player.position = map_rect.position + Vector2(40, 40)
	await _frames(2)
	await process_frame
	_check("走到地圖左上角時人物仍然在畫面正中央", _off_center(camera, player) < 0.5, "偏離 %.2f" % _off_center(camera, player))
	player.position = map_rect.end - Vector2(40, 40)
	await _frames(2)
	await process_frame
	_check("走到地圖右下角時人物仍然在畫面正中央", _off_center(camera, player) < 0.5, "偏離 %.2f" % _off_center(camera, player))
	player.position = home
	await _frames(2)

	await _mouse_button(MOUSE_BUTTON_RIGHT, true)
	await _mouse_motion(Vector2(120, 80))
	await _mouse_button(MOUSE_BUTTON_RIGHT, false)
	_check("按住右鍵拖曳滑鼠不會把鏡頭從人物身上拉走", camera.offset == Vector2.ZERO and _off_center(camera, player) < 0.5, "偏離 %.2f" % _off_center(camera, player))

	# --- 滑鼠左鍵移動 ---
	_remove_enemies(enemies)
	await _frames(2)
	var walk_from := player.position
	var walk_to := walk_from + Vector2(120, -90)
	player.set_move_target(walk_to)
	await _frames(4)
	_check("指定目的地後角色朝那裡走，並播放移動動作", player.anim.action == "move" and player.position.distance_to(walk_from) > 5.0, player.anim.action)
	_check("目的地上有標記", player._marker.visible and player._marker.global_position.is_equal_approx(walk_to))
	await _frames(70)
	_check("走到目的地後停下", player.position.distance_to(walk_to) < 4.0 and player.move_target == null and player.anim.action == "idle", "距離 %.1f，動作 %s" % [player.position.distance_to(walk_to), player.anim.action])
	_check("到達後目的地的標記消失", not player._marker.visible)

	player.set_move_target(player.position + Vector2(-2000, 0))
	await _frames(4)
	_check("目的地在左邊時角色面向左", player.facing_left)
	Input.action_press("move_right")
	await _frames(4)
	_check("按鍵盤方向鍵會取消滑鼠指定的目的地", player.move_target == null and not player.facing_left)
	Input.action_release("move_right")
	await _frames(2)

	player.set_move_target(map_rect.end + Vector2(5000, 5000))
	_check("目的地超出地圖時會被拉回地圖內", (player.move_target as Vector2).is_equal_approx(player.bounds.end), str(player.move_target))
	player.clear_move_target()

	await _mouse_button(MOUSE_BUTTON_LEFT, true)
	_check("真的按下滑鼠左鍵會指定目的地", player.move_target != null)
	await _mouse_button(MOUSE_BUTTON_LEFT, false)
	player.clear_move_target()
	await _mouse_button(MOUSE_BUTTON_RIGHT, true)
	_check("滑鼠右鍵沒有任何作用", player.move_target == null and main.camera.offset == Vector2.ZERO)
	await _mouse_button(MOUSE_BUTTON_RIGHT, false)
	player.position = home
	await _frames(2)

	# --- 小地圖 ---
	var mini_map: MiniMap = main.hud._mini_map
	_check("介面上有小地圖", mini_map != null and mini_map.size.x > 100.0, str(mini_map.size if mini_map != null else Vector2.ZERO))
	_check("地圖正中央對應到小地圖正中央", mini_map.to_map(map_rect.get_center()).is_equal_approx(mini_map.size / 2.0))
	_check("地圖左上角對應到小地圖左上角", mini_map.to_map(map_rect.position).is_equal_approx(Vector2.ZERO))

	# --- 實際的按鍵事件 ---
	await _press_key(KEY_ESCAPE)
	_check("按 Esc 鍵會暫停", paused)
	await _press_key(KEY_ESCAPE)
	_check("再按 Esc 鍵會繼續", not paused)

	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	_check("準備測按鍵選卡：面板已打開", main.hud.is_level_up_open())
	var second: Dictionary = main.current_choices[1]
	var second_attr_before := 0
	if second["type"] == "scroll":
		second_attr_before = player.stats.attrs[second["attr"]]
	await _press_key(KEY_2)
	_check("按數字鍵 2 選了第二張卡並關閉面板", not main.hud.is_level_up_open() and not paused)
	if second["type"] == "scroll":
		_check("按鍵選的確實是第二張卡", player.stats.attrs[second["attr"]] == second_attr_before + 3)
	else:
		_check("按鍵選的確實是第二張卡", main.loadout.level_of(second["card"]) == second["level"])

	# --- 左右鍵選卡片、空白鍵確認 ---
	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	var hud: Hud = main.hud
	_check("面板打開時預設選到第一張", hud.selected_index == 0 and hud._cards[0].is_selected() and not hud._cards[1].is_selected())
	await _press_key(KEY_SPACE)
	_check("面板剛打開的瞬間按空白鍵不會誤選", hud.is_level_up_open())
	await _press_key(KEY_RIGHT)
	_check("按右鍵選到第二張", hud.selected_index == 1 and hud._cards[1].is_selected() and not hud._cards[0].is_selected(), str(hud.selected_index))
	await _press_key(KEY_RIGHT)
	await _press_key(KEY_RIGHT)
	_check("在最後一張再按右鍵會繞回第一張", hud.selected_index == 0, str(hud.selected_index))
	await _press_key(KEY_LEFT)
	_check("在第一張按左鍵會繞到最後一張", hud.selected_index == 2, str(hud.selected_index))
	await _press_key(KEY_A)
	_check("A 鍵和左鍵一樣", hud.selected_index == 1, str(hud.selected_index))
	_check("選卡片時角色沒有跟著移動", paused and Input.get_vector("move_left", "move_right", "move_up", "move_down") == Vector2.ZERO)
	for i in 12:
		await process_frame
	var by_space: Dictionary = main.current_choices[1]
	var by_space_attr_before := 0
	if by_space["type"] == "scroll":
		by_space_attr_before = player.stats.attrs[by_space["attr"]]
	await _press_key(KEY_SPACE)
	_check("按空白鍵確認後面板關閉", not hud.is_level_up_open() and not paused)
	if by_space["type"] == "scroll":
		_check("空白鍵選到的確實是目前選取的那張卡", player.stats.attrs[by_space["attr"]] == by_space_attr_before + 3)
	else:
		_check("空白鍵選到的確實是目前選取的那張卡", main.loadout.level_of(by_space["card"]) == by_space["level"])
	_only_whirl(main)
	await _frames(2)

	await _maybe_screenshots(main)

	# --- 死亡與重來 ---
	player.invulnerable_time = 0.0
	player.hp = 1.0
	player.try_hit_with_roll(100.0, "physical", 0.99)
	_check("生命歸零時遊戲結束", main.game_over and player.is_dead)
	_check("倒下時播放死亡動作", player.anim.action == "death", player.anim.action)
	main.add_exp(1000)
	_check("結束後不再獲得經驗或彈出升級", not main.hud.is_level_up_open())
	await _press_key(KEY_SPACE)
	_check("倒下的動作播放期間按空白鍵不會重來", current_scene == main and main.game_over)
	await _frames(30)
	_check("死亡動作播放期間還沒暫停", not paused)
	await _frames(45)
	_check("死亡動作播完後暫停並顯示結算", paused and main.hud._over_panel.visible)
	_check("死亡動作停在最後一格", player.anim.frame() == 5, str(player.anim.frame()))

	await _maybe_screenshot("3_game_over")

	await _press_key(KEY_R)
	await process_frame
	await _frames(3)
	var fresh: Node = current_scene
	_check("重來後是全新的一局", fresh != null and fresh != main and not fresh.game_over and fresh.level == 1 and fresh.kills == 0)
	_check("重來後遊戲沒有停在暫停", not paused)
	if fresh != null and fresh != main:
		_check("重來後玩家滿血", _near(fresh.player.hp, fresh.player.stats.max_hp()))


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


## 直接看畫出來的畫面：角色朝右、朝左時，是不是都在畫面正中央。
## 只在有畫面的時候執行（無畫面模式沒有影像可以檢查）。
func _check_facing_on_screen(player: Player) -> void:
	player.facing_left = false
	await _frames(3)
	await RenderingServer.frame_post_draw
	var right_x := _warm_pixels_center_x()
	await _maybe_screenshot("6_facing_right")

	player.facing_left = true
	await _frames(3)
	await RenderingServer.frame_post_draw
	var left_x := _warm_pixels_center_x()
	await _maybe_screenshot("7_facing_left")
	player.facing_left = false

	var middle := root.get_texture().get_width() / 2.0
	_check("畫面上：朝右時角色在畫面正中央", right_x >= 0.0 and absf(right_x - middle) < 12.0, "偏 %.1f 像素" % (right_x - middle))
	_check("畫面上：朝左時角色也在畫面正中央", left_x >= 0.0 and absf(left_x - middle) < 12.0, "偏 %.1f 像素" % (left_x - middle))


## 在畫面中央附近找出偏暖色的像素（角色的頭髮、皮膚、手套；草地與敵人是綠的），
## 回傳它們的水平中心位置。找不到時回傳 -1。
func _warm_pixels_center_x() -> float:
	var image := root.get_texture().get_image()
	var width := image.get_width()
	var height := image.get_height()
	var total := 0.0
	var count := 0
	for y in range(height / 2 - 110, height / 2 + 60):
		for x in range(width / 2 - 170, width / 2 + 170):
			var color := image.get_pixel(x, y)
			if color.r > 0.35 and color.r > color.g * 1.25 and color.r > color.b * 1.15:
				total += x
				count += 1
	return total / count if count > 20 else -1.0


## 佈置一個有敵人、有掉落物的畫面來截圖，再截一張升級面板。
func _maybe_screenshots(main: Node) -> void:
	if _screenshot_dir() == "":
		return
	var player: Player = main.player
	var enemies: EnemyManager = main.enemies
	await _check_facing_on_screen(player)
	player.hp = player.stats.max_hp() * 0.6
	player.invulnerable_time = 5.0
	for i in 40:
		var angle: float = main.rng.randf() * TAU
		var distance: float = main.rng.randf_range(60.0, 320.0)
		enemies.spawn_at(player.position + Vector2.from_angle(angle) * distance)
	for i in 12:
		main.pickups.spawn_exp(player.position + Vector2.from_angle(i * 0.52) * (150.0 + i * 12.0), 1)
	main.pickups.spawn_potion(player.position + Vector2(-180, 90))
	main.whirl._cooldown_left = 0.0
	await _frames(4)
	await _maybe_screenshot("1_gameplay")

	main.add_exp(GameData.exp_to_next(main.level) - main.experience)
	await _maybe_screenshot("2_level_up")
	main.choose(0)

	# 畫面縮到最小時的樣子。
	var camera: GameCamera = main.camera
	camera.target_zoom = GameCamera.ZOOM_MIN
	camera.zoom = Vector2(GameCamera.ZOOM_MIN, GameCamera.ZOOM_MIN)
	await _frames(4)
	await _maybe_screenshot("4_zoomed_out")
	camera.target_zoom = 1.0
	camera.zoom = Vector2.ONE

	# 走到地圖左上角附近，看邊界與小地圖。
	var home := player.position
	player.position = (main.map_rect as Rect2).position + Vector2(260, 200)
	camera.reset_smoothing()
	await _frames(4)
	await _maybe_screenshot("5_map_corner")
	player.position = home
	camera.reset_smoothing()
	await _frames(2)
	player.invulnerable_time = 0.0
