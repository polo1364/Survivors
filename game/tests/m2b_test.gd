extends SceneTree
## godot --headless --fixed-fps 60 --path . -s res://tests/m2b_test.gd
## 有畫面時可在 -- 後指定截圖目錄，存下寶箱、道具三選一與 HUD。
var checks := 0
var failed := 0
var main: Node
var player: Player
var drops: PickupManager


func _initialize() -> void:
	_run.call_deferred()


func check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		print("失敗 ", label)
		failed += 1


func frames(count: int = 3) -> void:
	for i in count:
		await process_frame


func key(code: Key) -> void:
	for pressed in [true, false]:
		var event := InputEventKey.new()
		event.keycode = code
		event.pressed = pressed
		root.push_input(event)


func click(control: Control) -> void:
	var pos := control.get_global_rect().get_center()
	var motion := InputEventMouseMotion.new()
	motion.position = pos
	# 控制項座標已經在 viewport 內，無畫面模式也不需要再做視窗縮放。
	root.push_input(motion, true)
	for pressed in [true, false]:
		var event := InputEventMouseButton.new()
		event.position = pos
		event.button_index = MOUSE_BUTTON_LEFT
		event.pressed = pressed
		root.push_input(event, true)


func shot(label: String) -> void:
	var args := OS.get_cmdline_user_args()
	if args.is_empty() or DisplayServer.get_name() == "headless":
		return
	await frames(4)
	await RenderingServer.frame_post_draw
	check(root.get_texture().get_image().save_png(args[0].path_join(label + ".png")) == OK, label)


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_NO_FOCUS, true)
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_MOUSE_PASSTHROUGH, true)
	set_meta("basic_attack_off", true)
	main = load("res://scenes/main.tscn").instantiate()
	main.seed_value = 127
	root.add_child(main)
	current_scene = main
	main.enemies.spawning_enabled = false
	player = main.player
	drops = main.pickups
	await frames()
	test_items()
	test_combat()
	await test_chests()
	await test_drops()
	await test_save()
	test_normal_drops()
	await frames()
	print("M2b 共 %d 項檢查，失敗 %d 項" % [checks, failed])
	quit(1 if failed else 0)


func test_items() -> void:
	var expected := {
		"longsword": ["phys_damage", 0.06], "staff": ["magic_damage", 0.06],
		"lens": ["crit_rate", 0.03], "blade": ["crit_damage", 0.15],
		"gloves": ["attack_speed", 0.05], "spellbook": ["cast_speed", 0.05],
		"orb": ["max_hp", 20.0], "regen_ring": ["hp_regen", 0.3],
		"plate": ["defense", 4.0], "robe": ["magic_defense", 4.0],
		"cloak": ["dodge_rate", 0.02], "crest": ["shield", 15.0],
		"fang": ["lifesteal", 0.01], "coin": ["drop_rate", 0.06],
		"boots": ["move_speed_bonus", 0.03],
	}
	check(RunItems.DATA.size() == 15, "15 件道具")
	for id: String in expected:
		var p := Player.new()
		p.setup(GameData.SWORDSMAN, main.rng)
		var items := RunItems.new()
		var stat: String = expected[id][0]
		var before: float = p.stats.call(stat)
		items.take(id, p)
		check(is_equal_approx(p.stats.call(stat) - before, expected[id][1]), id + " 普通效果")
		check(SpriteLibrary.texture(RunItems.icon(id)) != null, id + " 圖示")
		for i in 6:
			items.take(id, p)
		check(items.tiers[id] == 5 and is_equal_approx(p.stats.call(stat) - before, expected[id][1] * 6), id + " 傳說上限")
		check(is_equal_approx(p.hp, p.stats.max_hp()) and p.shield == p.stats.shield(), id + " 補足上限差額")
		p.free()
	var full := RunItems.new()
	var owner := Player.new()
	owner.setup(GameData.SWORDSMAN, main.rng)
	for id: String in expected.keys().slice(0, 6):
		full.take(id, owner)
	full.take("boots", owner)
	check(full.tiers.size() == 6 and not full.tiers.has("boots"), "滿六格不能再拿新道具")
	for choice in full.choices(main.rng):
		check(full.tiers.has(choice.id) and choice.tier == 1, "滿格只抽已有道具")
	for id: String in full.tiers.keys().slice(0, 5):
		for i in 5:
			full.take(id, owner)
	var options := full.choices(main.rng)
	check(options[0].id == "spellbook" and options[1].type == "heal" and options[2].type == "heal", "不足三件用回復補足")
	owner.free()


func test_combat() -> void:
	var spell := SkillBase.new()
	spell.player = player
	spell.loadout = main.loadout
	spell.card_id = CardData.BASIC
	spell.base_damage = 10
	spell.is_magic = true
	var cooldown := spell.cooldown_time()
	var damage := spell.damage_per_hit(false)
	var items := RunItems.new()
	items.take("staff", player)
	items.take("spellbook", player)
	check(spell.cooldown_time() < cooldown and spell.damage_per_hit(false) > damage, "魔法傷害與吟唱")
	spell.free()
	items.take("fang", player)
	player.hp = 20
	var enemy: Enemy = main.enemies.spawn_at(Vector2(500, 0))
	enemy.hp = 2.0
	main.basic.hit(enemy)
	check(is_equal_approx(player.hp, 20.02), "吸血排除溢出傷害")
	player.lifesteal(10000)
	player.lifesteal(10000)
	check(is_equal_approx(player.hp, 20 + player.stats.max_hp() * 0.1), "每秒吸血上限")
	player._tick_effects(1.01)
	var before := player.hp
	player.lifesteal(100)
	check(is_equal_approx(player.hp, before + 1.0), "吸血額度恢復")
	player.heal(1000)


func test_chests() -> void:
	var chest := drops.spawn_chest(player.position, false)
	await frames()
	check(paused and main.nearby_chest == chest and main.hud._open_button.disabled, "金幣不足")
	main.open_chest()
	check(drops.chests.has(chest) and main.items.gold == 0, "不能透支")
	key(KEY_ESCAPE)
	await frames()
	check(not paused and chest.declined and drops.chests.has(chest), "離開不重複觸發")
	player.position.x += 90
	drops.spawn_drop(player.position, Pickup.GOLD)
	await frames()
	check(main.items.gold == 1 and not chest.declined, "撿到一金幣")
	main.items.gold = 30
	player.position = chest.position
	await frames(12)
	await shot("chest")
	key(KEY_SPACE)
	check(paused and main.choosing_item and main.current_choices.size() == 3, "空白鍵開啟")
	main.open_chest()
	check(main.items.gold == 20 and main.items.cost() == 15, "首次只扣 10，下次 15")
	var choices: Array = main.current_choices
	check(choices[0].id != choices[1].id and choices[1].id != choices[2].id and choices[0].id != choices[2].id, "三選一不重複")
	await shot("choices")
	key(KEY_1)
	await frames()
	check(main.items.tiers.has(choices[0].id) and not paused and main.pending_level_ups == 0, "選道具不扣升級次數")
	var free := drops.spawn_chest(player.position, true)
	drops.spawn_exp(player.position, GameData.exp_to_next(main.level))
	await frames()
	check(paused and main.nearby_chest == null and main.pending_level_ups == 1, "同時碰到寶箱與升級時先升級")
	main.choose(0)
	await frames()
	check(main.nearby_chest == free and not main.hud._open_button.disabled, "升級後再開寶箱")
	click(main.hud._open_button)
	await frames()
	check(main.choosing_item and main.nearby_chest == null, "滑鼠開箱")
	click(main.hud._cards[1])
	await frames()
	check(main.items.gold == 20 and main.items.cost() == 15 and not paused, "免費箱不影響費用")
	check(not main.choosing_item and player.move_target == null, "選擇道具不觸發移動")
	drops.spawn_chest(player.position, false)
	await frames()
	main.open_chest()
	main.choose(2)
	check(main.items.gold == 5 and main.items.cost() == 20, "第二次扣 15，下次 20")
	main.hud.update_tooltip(main.hud._item_slots[0].get_global_rect().get_center())
	check(main.hud._tooltip_title.text == choices[0].title, "持有道具的提示")
	var oldest := drops.spawn_chest(Vector2(150, 0), false)
	var bonus := drops.spawn_chest(Vector2(-150, 0), true)
	for i in 3:
		drops.spawn_chest(Vector2(180 + i * 60, 100), false)
	check(drops.chests.size() == 4 and not drops.chests.has(oldest) and drops.chests.has(bonus), "只淘汰最舊付費箱")


func test_drops() -> void:
	var enemies: EnemyManager = main.enemies
	var elite := enemies.spawn_at(Vector2(-240, 120), "tick", true)
	enemies.damage_enemy(elite, elite.hp, false)
	check(drops.chests.back().free_chest and drops.pickups.back().kind in Pickup.ELITE_DROPS, "精英掉免費箱和額外拾取物")
	var boss := enemies.spawn_boss("tick_king")
	enemies.damage_enemy(boss, boss.hp, false)
	check(drops.chests.size() == 6 and drops.chests.back().free_chest, "小頭目掉免費箱")
	drops.spawn_exp(Vector2(1000, 0), 1)
	var gem := drops.pickups.back() as Pickup
	drops.spawn_potion(Vector2(1000, 50))
	var potion := drops.pickups.back() as Pickup
	drops.spawn_drop(player.position, Pickup.MAGNET)
	await frames()
	check(gem.attracted and not potion.attracted, "磁鐵只吸經驗")
	var attack := player.stats.attack_speed()
	var cast := player.stats.cast_speed()
	var speed := player.stats.move_speed_bonus()
	for kind in [Pickup.RAGE, Pickup.HASTE, Pickup.GUARD]:
		drops.spawn_drop(player.position, kind)
	await frames()
	player._tick_effects(10.0)
	player.apply_potion(Pickup.RAGE)
	player.apply_potion(Pickup.GUARD)
	check(is_equal_approx(player.stats.attack_speed(), attack + 0.3) and is_equal_approx(player.stats.cast_speed(), cast + 0.3), "狂暴只刷新")
	check(is_equal_approx(player.stats.move_speed_bonus(), speed + 0.3), "疾風")
	check(player.guard_shield == 50, "額外盾不可疊加")
	await shot("loot")
	player._tick_effects(10.1)
	check(player.haste_left == 0 and player.rage_left > 9 and is_equal_approx(player.stats.move_speed_bonus(), speed), "藥劑分別計時")
	player._tick_effects(10.0)
	check(is_equal_approx(player.stats.attack_speed(), attack) and is_equal_approx(player.stats.cast_speed(), cast), "狂暴到期")
	var hp := player.hp
	player.try_hit_with_roll(10, "physical", 1.0)
	var left := player.guard_shield
	player._physics_process(8.0)
	check(left < 50 and player.guard_shield == left and player.hp == hp, "藥劑盾先扣且不再生")
	for id: String in RunItems.DATA:
		for tier in 6:
			main.items.take(id, player)
	drops.spawn_chest(player.position, true)
	await frames()
	main.open_chest()
	player.hp = 1
	main.choose(0)
	check(is_equal_approx(player.hp, 1 + player.stats.max_hp() * 0.3) and main.pending_level_ups == 0, "全傳說寶箱回復 30% 生命")


func test_save() -> void:
	var save: SaveStore = root.get_node("SaveData")
	check(save.path == SaveStore.TEST_SAVE_PATH, "測試存檔隔離")
	save.from_dict({"version": 1})
	check(save.gold == 0, "相容舊存檔")
	main.elapsed = 125
	main.cleared = true
	main._settle()
	main._settle()
	check(save.gold == 545 and main.settlement.gold == 345 and main.settlement.record.gold == 200, "結算僅一次，含餘額、兩分鐘及過關金幣")
	var reloaded := SaveStore.new()
	reloaded.path = SaveStore.TEST_SAVE_PATH
	check(reloaded.load_file() and reloaded.gold == 545, "重新讀取金幣")
	reloaded.free()
	main.restart()
	await scene_changed
	check(current_scene.items.gold == 0 and current_scene.items.tiers.is_empty() and current_scene.items.cost() == 10, "重開重設局內金幣、道具與費用")
	check(save.gold == 545 and current_scene.player.guard_shield == 0.0, "重開保留局外金幣、清除藥劑")
	save.reset()
	check(save.gold == 0, "新遊戲金幣歸零")


## 用相同亂數序列對照一般敵人掉落，涵蓋低機率磁鐵與掉落率上限。
func test_normal_drops() -> void:
	var battle := current_scene
	var loot: PickupManager = battle.pickups
	battle.player.stats.bonus["drop_rate"] = 2.0
	var rolls := RandomNumberGenerator.new()
	rolls.seed = 20261216
	battle.loot_rng.seed = rolls.seed
	var coins := 0
	var magnets := 0
	var chests := 0
	for i in 4000:
		if rolls.randf() < 0.25:
			coins += 1
		if rolls.randf() < 0.00125:
			magnets += 1
		if rolls.randf() < 0.0125:
			chests += 1
		if i == 0:
			var enemy: Enemy = battle.enemies.spawn_at(Vector2(500, 0))
			battle.enemies.damage_enemy(enemy, enemy.hp, false)
		else:
			battle._on_normal_killed(Vector2(500, 0))
	var found_coins := 0
	var found_magnets := 0
	for pickup in loot.pickups:
		if pickup.kind == Pickup.GOLD:
			found_coins += pickup.value
		if pickup.kind == Pickup.MAGNET:
			found_magnets += 1
	check(found_coins == coins and coins > 0, "一般敵人金幣與掉落率上限")
	check(found_magnets == magnets and magnets > 0, "一般敵人磁鐵掉落")
	check(loot.chests.size() == 3 and chests > 3, "一般敵人寶箱掉落與上限")
