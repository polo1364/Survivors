extends SceneTree
## 屬性配點與天賦的驗收測試（GDD §7.7、§7.8）：
## 配點的費用與上限、天賦的門檻與前置、天賦決定卡池、兩者帶進戰鬥後的數值，
## 以及城鎮裡的配點畫面與天賦畫面。
##
## 執行方式（在專案資料夾下）：
##   <Godot console 執行檔> --headless --path . -s res://tests/m3_test.gd
## 不加 --headless 並在最後加上「-- <資料夾路徑>」，會另外存畫面截圖。
## 結束碼 = 失敗的項目數，0 代表全部通過。

const JOB := "swordsman"
const UNIT_SAVE := "user://save_unit_test.json"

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


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_NO_FOCUS, true)
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_MOUSE_PASSTHROUGH, true)
	await process_frame

	_test_attr_points()
	_test_talent_rules()
	_test_talent_effects()
	await _test_in_battle()
	await _test_panels()

	DirAccess.remove_absolute(ProjectSettings.globalize_path(UNIT_SAVE))
	print("共 %d 項檢查，失敗 %d 項" % [_checks, _failures])
	quit(_failures)


func _new_save() -> SaveStore:
	var save := SaveStore.new()
	save.path = UNIT_SAVE
	return save


## 一直點到點不動為止，回傳這個分支最後投入幾點。
func _max_out(save: SaveStore, branch_id: String) -> int:
	var progressed := true
	while progressed:
		progressed = false
		for node in TalentData.NODES:
			while save.learn_talent(JOB, branch_id, node["id"]):
				progressed = true
	return TalentData.branch_points(save.talent_levels(JOB), branch_id)


# ---------------------------------------------------------------- 屬性配點

func _test_attr_points() -> void:
	_check("越高越貴：0～9 點每點 1，10～19 每點 2，20～29 每點 3", SaveStore.attr_cost(0) == 1 and SaveStore.attr_cost(9) == 1 and SaveStore.attr_cost(10) == 2 and SaveStore.attr_cost(19) == 2 and SaveStore.attr_cost(20) == 3 and SaveStore.attr_cost(29) == 3)
	_check("單一屬性最多 30 點", SaveStore.attr_cost(30) == -1)
	_check("點到 10 要 10 點、點到 20 要 30 點、點滿 30 要 60 點", SaveStore.attr_total_cost(10) == 10 and SaveStore.attr_total_cost(20) == 30 and SaveStore.attr_total_cost(30) == 60)

	var save := _new_save()
	_check("全新的角色有 10 點屬性點", save.attr_points() == 10 and save.attr_points_left(JOB) == 10)
	var all_added := true
	for i in 10:
		if not save.add_attr_point(JOB, "strength"):
			all_added = false
	_check("10 點全部投入力量", all_added and save.allocated(JOB, "strength") == 10 and save.attr_points_left(JOB) == 0)
	_check("點數用完就不能再加", not save.add_attr_point(JOB, "strength") and not save.add_attr_point(JOB, "luck"))
	_check("可以拿回一點", save.remove_attr_point(JOB, "strength") and save.allocated(JOB, "strength") == 9 and save.attr_points_left(JOB) == 1)
	_check("沒有投入的屬性不能再減", not save.remove_attr_point(JOB, "luck"))
	save.add_attr_point(JOB, "luck")
	_check("每個職業的配點各自獨立", save.allocated("ranger", "strength") == 0 and save.attr_points_left("ranger") == 10)
	save.reset_attrs(JOB)
	_check("重置後屬性點全部退回", save.attr_points_left(JOB) == 10 and save.allocated(JOB, "strength") == 0 and save.allocated(JOB, "luck") == 0)

	save.base_level = 11
	for i in 11:
		save.add_attr_point(JOB, "agility")
	_check("基礎 Lv 11 有 30 點；第 11 點要花 2 點", save.attr_points() == 30 and save.allocated(JOB, "agility") == 11 and save.attr_points_left(JOB) == 18, "剩 %d" % save.attr_points_left(JOB))
	save.remove_attr_point(JOB, "agility")
	_check("拿回第 11 點時退還 2 點", save.attr_points_left(JOB) == 20)

	save.reset_attrs(JOB)
	save.base_level = 50
	for i in 40:
		save.add_attr_point(JOB, "strength")
	_check("基礎 Lv 50 共 108 點；單項點滿 30 用掉 60 點就不能再加", save.attr_points() == 108 and save.allocated(JOB, "strength") == 30 and save.attr_points_left(JOB) == 48)
	for i in 40:
		save.add_attr_point(JOB, "constitution")
	_check("剩下的 48 點不夠把第二項也點滿", save.allocated(JOB, "constitution") == 26 and save.attr_points_left(JOB) == 0, "體質 %d，剩 %d" % [save.allocated(JOB, "constitution"), save.attr_points_left(JOB)])

	var reloaded := _new_save()
	_check("配點會存檔，重新讀檔還在", reloaded.load_file() and reloaded.allocated(JOB, "strength") == 30 and reloaded.allocated(JOB, "constitution") == 26 and typeof(reloaded.allocations[JOB]["strength"]) == TYPE_INT)
	save.free()
	reloaded.free()


# ---------------------------------------------------------------- 天賦的規則

func _test_talent_rules() -> void:
	_check("每個分支 13 個節點，最高等級合計 41", TalentData.NODES.size() == 13 and _max_total() == 41)
	_check("劍士有三個分支，對應三個流派的三張卡", TalentData.branches(JOB).size() == 3 and TalentData.card_slot(JOB, "war_cry") == {"branch": "whirl", "role": "support"} and TalentData.card_slot(JOB, "counter_mastery") == {"branch": "wall", "role": "boost"} and TalentData.card_slot(JOB, "sharpen").is_empty())
	_check("每一排的門檻多 3 點", TalentData.row_threshold(1) == 0 and TalentData.row_threshold(2) == 3 and TalentData.row_threshold(7) == 18)

	var save := _new_save()
	_check("職業 Lv 1 有 1 點天賦點", save.talent_points(JOB) == 1 and save.talent_points_left(JOB) == 1)
	_check("第 2 排的節點要先在這個分支投入 3 點", TalentData.blocked_reason(save.talent_levels(JOB), 1, "whirl", "support") == "這個分支要先投入 3 點", TalentData.blocked_reason(save.talent_levels(JOB), 1, "whirl", "support"))
	_check("點第 1 排的主攻熟練", save.learn_talent(JOB, "whirl", "main") and TalentData.level(save.talent_levels(JOB), "whirl", "main") == 1 and save.talent_points_left(JOB) == 0)
	_check("天賦點用完就不能再點", not save.learn_talent(JOB, "whirl", "main") and TalentData.blocked_reason(save.talent_levels(JOB), 0, "whirl", "main") == "天賦點不夠")

	save.jobs[JOB] = {"level": 50, "exp": 0.0}
	save.reset_talents(JOB)
	_check("重置後天賦點全部退回；職業 Lv 50 一轉共 20 點", save.talent_points_left(JOB) == 20 and TalentData.spent(save.talent_levels(JOB)) == 0)
	for i in 5:
		save.learn_talent(JOB, "whirl", "spec_a")
	_check("投入 5 點之後，還要有前置節點才能點輔助技能", TalentData.blocked_reason(save.talent_levels(JOB), 45, "whirl", "support") == "需要先把「主攻熟練」點到 1 級", TalentData.blocked_reason(save.talent_levels(JOB), 45, "whirl", "support"))
	save.learn_talent(JOB, "whirl", "main")
	_check("前置與門檻都達到就可以點", save.learn_talent(JOB, "whirl", "support"))
	_check("別的分支投入的點數不算在這個分支的門檻裡", TalentData.blocked_reason(save.talent_levels(JOB), 40, "wave", "support") == "這個分支要先投入 3 點")
	_check("節點有最高等級", save.learn_talent(JOB, "whirl", "support") and save.learn_talent(JOB, "whirl", "support") and not save.learn_talent(JOB, "whirl", "support") and TalentData.blocked_reason(save.talent_levels(JOB), 40, "whirl", "support") == "已經點滿")
	_check("專長甲進階要先把專長甲點到 5 級", TalentData.blocked_reason({"whirl:main": 5, "whirl:spec_a": 4, "whirl:spec_b": 3, "whirl:support": 3}, 10, "whirl", "spec_a2") == "需要先把「專長甲」點到 5 級")
	_check("投入 18 點且已學強化可選奧義", TalentData.blocked_reason({"whirl:main": 5, "whirl:spec_a": 5, "whirl:support": 3, "whirl:reach": 3, "whirl:boost": 2}, 10, "whirl", "ultimate") == "")

	var whirl_points := _max_out(save, "whirl")
	_check("一轉只有 20 點，全投一個分支會剛好用完", whirl_points == 20 and save.talent_points_left(JOB) == 0, "投入 %d，剩 %d" % [whirl_points, save.talent_points_left(JOB)])

	var reloaded := _new_save()
	_check("天賦會存檔，重新讀檔還在", reloaded.load_file() and reloaded.talent_levels(JOB) == save.talent_levels(JOB) and typeof(reloaded.talents[JOB]["whirl:main"]) == TYPE_INT)
	save.free()
	reloaded.free()


func _max_total() -> int:
	var total := 0
	for node in TalentData.NODES:
		total += node["max"]
	return total


# ---------------------------------------------------------------- 天賦的效果

func _test_talent_effects() -> void:
	var none := {}
	_check("主攻卡天生可用，輔助卡與強化卡要點了技能節點才解鎖", TalentData.card_unlocked(JOB, none, "whirl_slash") and TalentData.card_unlocked(JOB, none, "shield_bash") and not TalentData.card_unlocked(JOB, none, "war_cry") and not TalentData.card_unlocked(JOB, none, "wave_mastery"))
	_check("被動卡與普攻不受天賦限制", TalentData.card_unlocked(JOB, none, "sharpen") and TalentData.card_unlocked(JOB, none, CardData.BASIC))
	var some := {"whirl:support": 1, "wall:boost": 2}
	_check("點了輔助技能就解鎖那個流派的輔助卡，別的流派不受影響", TalentData.card_unlocked(JOB, some, "war_cry") and not TalentData.card_unlocked(JOB, some, "whirl_mastery") and not TalentData.card_unlocked(JOB, some, "charge") and TalentData.card_unlocked(JOB, some, "counter_mastery"))

	var full := {"whirl:main": 5, "whirl:spec_a": 5, "whirl:support": 3, "whirl:spec_b": 3, "whirl:reach": 3, "whirl:affinity": 2, "whirl:boost": 3, "whirl:spec_a2": 3, "whirl:speed": 3, "whirl:head_start": 2, "whirl:spec_b2": 3, "whirl:mastery": 5}
	_check("主攻熟練 5 級 +20% 傷害，流派精通 5 級再 +10%", _near(TalentData.card_bonus(JOB, full, "whirl_slash", "damage"), 0.30))
	_check("輔助技能 3 級 +15% 效果，流派精通再 +10%", _near(TalentData.card_bonus(JOB, full, "war_cry", "effect"), 0.25))
	_check("強化技能 3 級 +15% 效果，流派精通再 +10%", _near(TalentData.card_bonus(JOB, full, "whirl_mastery", "effect"), 0.25))
	_check("主攻擴展 3 級：主攻卡範圍 +15%；主攻疾速 3 級：冷卻 −12%", _near(TalentData.card_bonus(JOB, full, "whirl_slash", "reach"), 0.15) and _near(TalentData.card_bonus(JOB, full, "whirl_slash", "cooldown"), 0.12))
	_check("擴展與疾速只作用在主攻卡", _near(TalentData.card_bonus(JOB, full, "war_cry", "reach"), 0.0) and _near(TalentData.card_bonus(JOB, full, "war_cry", "cooldown"), 0.0))
	_check("只對自己流派的卡有效", _near(TalentData.card_bonus(JOB, full, "sword_wave", "damage"), 0.0) and _near(TalentData.card_bonus(JOB, full, "sharpen", "damage"), 0.0))
	_check("流派親和 2 級：這個流派的卡出現機會 ×1.3", _near(TalentData.weight_scale(JOB, full, "war_cry"), 1.3) and _near(TalentData.weight_scale(JOB, full, "sword_wave"), 1.0))
	_check("高階起手 2 級：40% 機率首次取得就是 Lv 2", _near(TalentData.head_start_chance(JOB, full, "whirl_slash"), 0.4) and _near(TalentData.head_start_chance(JOB, full, "shield_bash"), 0.0))
	var stats := TalentData.stat_bonus(JOB, full)
	_check("專長甲 5 級加進階 3 級：攻擊速度 +16%；專長乙 3 級加進階 3 級：最大生命 +60", _near(stats.get("attack_speed", 0.0), 0.16) and _near(stats.get("max_hp", 0.0), 60.0), str(stats))
	var mixed := TalentData.stat_bonus(JOB, {"wave:spec_a": 3, "wave:spec_b": 2, "wall:spec_a": 4, "wall:spec_b": 1})
	_check("劍氣流的專長是爆擊率與爆擊傷害，鐵壁流是護盾與防禦", _near(mixed["crit_rate"], 0.03) and _near(mixed["crit_damage"], 0.08) and _near(mixed["shield"], 24.0) and _near(mixed["defense"], 2.0), str(mixed))

	var loadout := Loadout.new()
	loadout.job = JOB
	loadout.talent_levels = {"wall:support": 2, "wall:mastery": 5}
	loadout.add("shield_bash")
	loadout.add("iron_wall")
	_check("鐵壁的護盾吃輔助技能與流派精通的效果加成：20 × 1.2", _near(loadout.stat_bonuses()[0]["shield"], 24.0), str(loadout.stat_bonuses()))
	loadout.lock_cards = true
	_check("卡池受天賦限制時：點了的拿得到，沒點的拿不到", not loadout.can_take("counter_mastery") and loadout.can_take("sword_wave") and loadout.can_take("sharpen"))
	loadout.talent_levels["wall:boost"] = 1
	_check("點了強化技能之後就拿得到強化卡", loadout.can_take("counter_mastery"))


# ---------------------------------------------------------------- 帶進戰鬥

## 開一局，回傳主場景。
func _start_battle() -> Node:
	var main: Node = (load("res://scenes/main.tscn") as PackedScene).instantiate()
	main.seed_value = 31
	root.add_child(main)
	current_scene = main
	await _frames(3)
	main.enemies.spawning_enabled = false
	return main


func _end_battle(main: Node) -> void:
	paused = false
	main.queue_free()
	await process_frame
	await process_frame


## 連抽很多次，回傳出現過的新卡。
func _draw_new_cards(main: Node, rounds: int) -> Dictionary:
	var seen := {}
	for round_index in rounds:
		for choice: Dictionary in main.build_choices():
			if choice["type"] == "new_card":
				seen[choice["card"]] = true
	return seen


func _test_in_battle() -> void:
	var live: SaveStore = root.get_node("SaveData")
	set_meta("starting_card", "whirl_slash")

	# --- 全新的角色：只抽得到主攻卡與被動卡 ---
	live.reset()
	var main: Node = await _start_battle()
	var player: Player = main.player
	_check("沒有配點與天賦時，戰鬥數值和原本一樣", player.stats.attrs["strength"] == 9 and _near(player.stats.max_hp(), 130.0) and _near(main.whirl.damage_per_hit(false), 15.36))
	var seen := _draw_new_cards(main, 300)
	_check("全新的角色抽不到任何輔助卡與強化卡", not seen.has("war_cry") and not seen.has("whirl_mastery") and not seen.has("charge") and not seen.has("wave_mastery") and not seen.has("iron_wall") and not seen.has("counter_mastery"), str(seen.keys()))
	_check("但抽得到另外兩張主攻卡與六張被動卡", seen.has("sword_wave") and seen.has("shield_bash") and seen.size() == 8, str(seen.keys()))
	await _end_battle(main)

	# --- 有配點、點了一部分天賦 ---
	live.reset()
	live.base_level = 20
	live.jobs[JOB] = {"level": 50, "exp": 0.0}
	for i in 10:
		live.add_attr_point(JOB, "strength")
	for i in 5:
		live.add_attr_point(JOB, "constitution")
	for i in 5:
		live.learn_talent(JOB, "whirl", "main")
		live.learn_talent(JOB, "whirl", "spec_a")
	for i in 3:
		live.learn_talent(JOB, "whirl", "spec_b")
	live.learn_talent(JOB, "whirl", "support")
	main = await _start_battle()
	player = main.player
	_check("配點加在屬性上：力量 9 + 10、體質 7 + 5", player.stats.attrs["strength"] == 19 and player.stats.attrs["constitution"] == 12)
	_check("最大生命 = 60 + 體質 12 × 10 + 專長乙 30，開局滿血", _near(player.stats.max_hp(), 210.0) and _near(player.hp, 210.0), "%.0f／%.0f" % [player.hp, player.stats.max_hp()])
	_check("專長甲 5 級：攻擊速度 +10%", _near(player.stats.attack_speed(), 0.15), str(player.stats.attack_speed()))
	_check("迴旋斬傷害 = 12 × (1 + 力量 38% + 特性 10%) × (1 + 主攻熟練 20%)", _near(main.whirl.damage_per_hit(false), 12.0 * 1.48 * 1.2), str(main.whirl.damage_per_hit(false)))
	seen = _draw_new_cards(main, 300)
	_check("點了輔助技能：抽得到戰吼；沒點強化技能：抽不到旋風精通", seen.has("war_cry") and not seen.has("whirl_mastery"), str(seen.keys()))
	_check("別的流派沒點天賦，仍然只有主攻卡", seen.has("sword_wave") and not seen.has("charge") and not seen.has("iron_wall"))
	# 這一局中途改天賦不影響這一局。
	live.learn_talent(JOB, "whirl", "boost")
	_check("進地圖之後才點的天賦，這一局不會生效", not main.loadout.can_take("whirl_mastery"))
	await _end_battle(main)

	# --- 把旋風流點滿 ---
	for node in TalentData.NODES: live.talents[JOB]["whirl:" + node["id"]] = node["max"]
	main = await _start_battle()
	player = main.player
	var whirl: WhirlSlash = main.whirl
	_check("主攻擴展 3 級：迴旋斬半徑 90 × 1.15", _near(whirl.radius(), 103.5), str(whirl.radius()))
	_check("主攻疾速 3 級：迴旋斬冷卻再 × 0.88", _near(whirl.cooldown_time(), 1.5 / (1.0 + player.stats.attack_speed()) * 0.88), str(whirl.cooldown_time()))
	_check("主攻熟練與流派精通：迴旋斬傷害 +30%", _near(whirl.damage_per_hit(false), 12.0 * (1.0 + player.stats.phys_damage()) * 1.3), str(whirl.damage_per_hit(false)))
	main.acquire_card("whirl_mastery")
	_check("旋風精通的半徑加成吃強化技能與流派精通：30% × 1.25", _near(whirl.radius(), 90.0 * (1.0 + 0.30 * 1.25) * 1.15), str(whirl.radius()))
	main.acquire_card("war_cry")
	_check("戰吼的半徑吃輔助技能與流派精通：200 × 1.25", _near(main.skills["war_cry"].radius(), 250.0), str(main.skills["war_cry"].radius()))
	seen = _draw_new_cards(main, 100)
	var weights := {}
	for round_index in 200:
		for choice: Dictionary in main.build_choices():
			if choice.has("card"):
				weights[choice["card"]] = choice["weight"]
	_check("流派親和 2 級：旋風流的卡權重 1.3，其他卡 1.0", _near(weights.get("whirl_slash", 0.0), 1.3) and _near(weights.get("sword_wave", 1.0), 1.0) and _near(weights.get(CardData.BASIC, 0.0), 1.0), str(weights))
	await _end_battle(main)

	# 高階起手：連續開很多局，升級時選同一張新卡，有一部分會直接是 Lv 2。
	remove_meta("starting_card")
	var head_starts := 0
	for attempt in 40:
		main = (load("res://scenes/main.tscn") as PackedScene).instantiate()
		main.seed_value = 100 + attempt
		root.add_child(main)
		current_scene = main
		await _frames(2)
		main.enemies.spawning_enabled = false
		main.add_exp(GameData.exp_to_next(1))
		var pick: Array[Dictionary] = [main._new_card_choice("whirl_slash")]
		main.current_choices = pick
		main.choose(0)
		if main.loadout.level_of("whirl_slash") == 2:
			head_starts += 1
			if main.loadout.mods.get("whirl_slash", {}).is_empty():
				head_starts = -999
		await _end_battle(main)
	_check("高階起手 2 級：40 局裡大約四成第一次拿到的迴旋斬直接是 Lv 2，而且附了一項強化", head_starts >= 8 and head_starts <= 26, "%d 局" % head_starts)
	live.reset()


# ---------------------------------------------------------------- 城鎮的畫面

func _test_panels() -> void:
	var live: SaveStore = root.get_node("SaveData")
	live.reset()
	live.base_level = 6
	live.jobs[JOB] = {"level": 12, "exp": 30.0}
	change_scene_to_file("res://scenes/town.tscn")
	await process_frame
	await _frames(4)
	var town: Node = current_scene

	# --- 配點畫面 ---
	await _press_key(KEY_C)
	var attr_panel: AttrPanel = town._panels["character"]
	_check("按 C 打開角色畫面", town.panel_open == "character" and attr_panel.visible)
	_check("畫面寫出等級與剩餘的屬性點", attr_panel.summary_text().contains("基礎等級 Lv 6") and attr_panel.summary_text().contains("職業等級 Lv 12") and attr_panel._points.text == "屬性點　剩 20　／　共 20", attr_panel._points.text)
	_check("六項屬性各有一列，寫出職業本身的值與投入的點數", attr_panel._rows.size() == 6 and (attr_panel._rows["strength"]["base"].text + "　" + attr_panel._rows["strength"]["invested"].text) == "9　+0", (attr_panel._rows["strength"]["base"].text + "　" + attr_panel._rows["strength"]["invested"].text))
	_check("推薦的屬性標星號：力量主推薦、體質推薦，其他沒有", attr_panel._rows.keys().map(func(a: String) -> String: return attr_panel._rows[a]["star"].text) == ["★","☆","","","",""], attr_panel._advice.text)
	for id: String in Jobs.IDS: _check(id+" 有主推薦與推薦", AttrPanel.recommend(id).values().has(1) and AttrPanel.recommend(id).values().has(2))
	_check("還沒投入時減號不能按", (attr_panel._rows["strength"]["minus"] as Button).disabled and not (attr_panel._rows["strength"]["plus"] as Button).disabled)
	for i in 10:
		(attr_panel._rows["strength"]["plus"] as Button).pressed.emit()
	_check("按 10 次力量的加號：投入 10 點，剩 10 點", live.allocated(JOB, "strength") == 10 and attr_panel._points.text == "屬性點　剩 10　／　共 20" and (attr_panel._rows["strength"]["base"].text + "　" + attr_panel._rows["strength"]["invested"].text) == "9　+10")
	_check("畫面寫出下一點要花 2 點", (attr_panel._rows["strength"]["cost"] as Label).text == "下一點 2", (attr_panel._rows["strength"]["cost"] as Label).text)
	(attr_panel._rows["strength"]["minus"] as Button).pressed.emit()
	_check("按減號拿回一點", live.allocated(JOB, "strength") == 9 and attr_panel._points.text.contains("剩 11"))
	for i in 11:
		(attr_panel._rows["luck"]["plus"] as Button).pressed.emit()
	_check("剩 1 點時，要花 2 點的那一項不能按，只要 1 點的還可以", live.attr_points_left(JOB) == 1 and live.allocated(JOB, "luck") == 10 and (attr_panel._rows["luck"]["plus"] as Button).disabled and not (attr_panel._rows["spirit"]["plus"] as Button).disabled)
	(attr_panel._rows["spirit"]["plus"] as Button).pressed.emit()
	_check("點數用完時所有加號都不能按", live.attr_points_left(JOB) == 0 and (attr_panel._rows["luck"]["plus"] as Button).disabled and (attr_panel._rows["spirit"]["plus"] as Button).disabled, "剩 %d" % live.attr_points_left(JOB))
	await _maybe_screenshot("1_attr_panel")
	attr_panel.reset()
	_check("重置配點：點數全部退回", live.attr_points_left(JOB) == 20 and (attr_panel._rows["luck"]["base"].text + "　" + attr_panel._rows["luck"]["invested"].text) == "5　+0")
	await _press_key(KEY_C)
	_check("再按 C 關閉", town.panel_open == "" and not attr_panel.visible)

	# --- 天賦畫面 ---
	await _press_key(KEY_T)
	var talent_panel: TalentPanel = town._panels["talent"]
	_check("按 T 打開天賦畫面", town.panel_open == "talent" and talent_panel.visible)
	_check("三個分支各一棵天賦樹", talent_panel._trees.size() == 3 and talent_panel._branch_labels.size() == 3)
	var tree: TalentTree = talent_panel._trees["whirl"]
	var overlapping := false
	var inside := true
	for first in TalentData.NODES:
		if not Rect2(Vector2.ZERO, tree.custom_minimum_size).encloses(tree.node_rect(first)):
			inside = false
		if tree.node_at(tree.node_rect(first).get_center()) != first["id"]:
			inside = false
		for second in TalentData.NODES:
			if first != second and tree.node_rect(first).grow(4.0).intersects(tree.node_rect(second)):
				overlapping = true
	_check("13 個節點都排在樹的範圍內、互不重疊，點得到自己", inside and not overlapping)
	var straight := true
	for node in TalentData.NODES:
		for required: String in node.get("req", {}):
			var source := TalentData.node_def(required)
			if source["row"] >= node["row"] or absi(source["col"] - node["col"]) > 1:
				straight = false
	_check("前置節點都在上面、同一欄或隔壁欄，連線不會繞遠路", straight)
	var icons_ready := true
	for branch: Dictionary in TalentData.branches(JOB):
		for node in TalentData.NODES:
			if TalentData.node_icon(branch, node["id"]) == "":
				icons_ready = false
	_check("每個節點都有指定圖示", icons_ready)
	_check("還沒投入時：第 1 排可以點，其他排還不能點，奧義還不能點", tree.node_state(TalentData.node_def("main")) == "open" and tree.node_state(TalentData.node_def("support")) == "blocked" and tree.node_state(TalentData.node_def("ultimate")) == "blocked")
	_check("畫面寫出剩餘的天賦點", talent_panel._points.text == "天賦點　剩 12　／　共 12", talent_panel._points.text)
	(talent_panel._trees["whirl"] as TalentTree).node_clicked.emit("main")
	_check("點一下節點就投入 1 點", TalentData.level(live.talent_levels(JOB), "whirl", "main") == 1 and talent_panel.node_label("whirl", "main") == "1/5" and talent_panel._points.text.contains("剩 11") and tree.node_state(TalentData.node_def("main")) == "learned", talent_panel.node_label("whirl", "main"))
	_check("分支的標題寫出已投入的點數與上限", (talent_panel._branch_labels["whirl"] as Label).text == "1 / 41", (talent_panel._branch_labels["whirl"] as Label).text)
	(talent_panel._trees["whirl"] as TalentTree).node_clicked.emit("boost")
	_check("條件不符的節點點了沒有反應，說明欄寫出原因", TalentData.level(live.talent_levels(JOB), "whirl", "boost") == 0 and talent_panel._detail.text.contains("這個分支要先投入 9 點"), talent_panel._detail.text.replace("\n", "／"))
	(talent_panel._trees["wave"] as TalentTree).node_hovered.emit("support")
	_check("滑鼠移到節點上顯示說明與對應的卡", talent_panel._detail.text.contains("劍氣流・輔助技能") and talent_panel._detail.text.contains("蓄力"), talent_panel._detail.text.replace("\n", "／"))
	(talent_panel._trees["wall"] as TalentTree).node_hovered.emit("ultimate")
	_check("奧義節點顯示二轉條件", talent_panel._detail.text.contains("二轉"))
	for i in 4:
		(talent_panel._trees["whirl"] as TalentTree).node_clicked.emit("main")
	for i in 5:
		(talent_panel._trees["whirl"] as TalentTree).node_clicked.emit("spec_a")
	(talent_panel._trees["whirl"] as TalentTree).node_clicked.emit("support")
	_check("點滿的節點與投入過的節點狀態不同", tree.node_state(TalentData.node_def("main")) == "maxed" and tree.node_state(TalentData.node_def("support")) == "learned")
	# 真的把一個滑鼠左鍵事件交給樹：點在「專長」節點上。
	var click := InputEventMouseButton.new()
	click.button_index = MOUSE_BUTTON_LEFT
	click.pressed = true
	click.position = tree.node_rect(TalentData.node_def("spec_b")).get_center()
	var spec_before := TalentData.level(live.talent_levels(JOB), "whirl", "spec_b")
	tree._gui_input(click)
	_check("只按下還沒放開時不會投入", TalentData.level(live.talent_levels(JOB), "whirl", "spec_b") == spec_before)
	click.pressed = false
	tree._gui_input(click)
	_check("滑鼠左鍵點在節點上會投入 1 點", TalentData.level(live.talent_levels(JOB), "whirl", "spec_b") == spec_before + 1)
	var empty_click := InputEventMouseButton.new()
	empty_click.button_index = MOUSE_BUTTON_LEFT
	empty_click.pressed = true
	empty_click.position = Vector2(2, 2)
	var spent_before := TalentData.spent(live.talent_levels(JOB))
	tree._gui_input(empty_click)
	empty_click.pressed = false
	tree._gui_input(empty_click)
	_check("點在節點之間的空白處沒有反應", TalentData.spent(live.talent_levels(JOB)) == spent_before)
	live.talents[JOB].erase("whirl:spec_b")
	talent_panel.refresh()
	_check("投入夠了之後可以點輔助技能，解鎖戰吼", TalentData.card_unlocked(JOB, live.talent_levels(JOB), "war_cry") and live.talent_points_left(JOB) == 1)
	await _maybe_screenshot("2_talent_panel")
	await _press_key(KEY_SPACE)
	_check("天賦畫面開著時按空白鍵不會出發或說話", not town.dialog_open and town.panel_open == "talent")
	await _press_key(KEY_T)
	_check("再按 T 關閉", town.panel_open == "" and not talent_panel.visible)
	await _press_key(KEY_T)
	talent_panel.reset()
	_check("重置天賦：天賦點全部退回", live.talent_points_left(JOB) == 12 and talent_panel.node_label("whirl", "main") == "0/5")
	await _press_key(KEY_ESCAPE)
	_check("按 Esc 也能關閉天賦畫面", town.panel_open == "")
	await process_frame
	var button: Control = town._buttons["talent"]
	_check("用滑鼠點右上角的「天賦」按鈕也能打開", town._handle_click(button.get_global_rect().get_center()) and town.panel_open == "talent")
	town.close_panel()
	live.reset()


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
