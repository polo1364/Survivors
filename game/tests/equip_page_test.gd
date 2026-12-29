extends SceneTree
## 裝備頁：點格子、比較、換上、一鍵穿裝；試算不能動到身上的裝備。
var errors := 0


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool, what: String) -> void:
	print("OK   " if ok else "FAIL ",what)
	if not ok: errors += 1


func click(at: Vector2) -> void:
	for down in [true,false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = at
		e.global_position = at
		root.push_input(e)
	await process_frame


func run() -> void:
	create_timer(60,true,false,true).timeout.connect(func(): quit(99))
	root.unfocusable = true
	var save: SaveStore = root.get_node("SaveData")
	save.reset()
	save.path = "user://equip_page_test.json"
	save.selected_job = "chronomancer"
	save.base_level = 99
	var inv := save.inventory
	inv.equip_starter("chronomancer")
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var keys := LegacyIds.GEAR.keys()
	for i in 90:
		inv.receive([LegacySave.equipment({"base":keys[rng.randi()%keys.size()],"q":rng.randi()%6,"plus":0,"tier":1+rng.randi()%6,"roll":rng.randf_range(0.85,1.15)})],0)
	var page := InventoryPanel.new()
	root.add_child(page)
	page.show()
	page.open(save,"equip")
	await process_frame
	var before: Dictionary = inv.worn.chronomancer.duplicate()
	var held: Dictionary = inv.worn.chronomancer
	var plan := page.upgrades()
	check(held==before,"畫面拿著的那份也沒被改到")
	check(inv.worn.chronomancer==before,"試算不會動到身上的裝備")
	check(not plan.is_empty(),"背包有更好的")
	await click(page.board.position+Vector2(600,120))
	check(page.slot_index==5,"滑鼠點右欄第一格＝護甲")
	await click(page.board.position+Vector2(50,120))
	check(page.slot_index==0,"點在圖示上也選得到武器")
	page.inspect_slot(5)
	var pick := page.compare
	check(pick!="" and inv.can_equip("chronomancer",pick,"護甲"),"預設拿最高分的來比較")
	await click(page.board.position+Vector2(900,560))
	check(inv.worn.chronomancer.get("護甲","")==pick,"按換上就穿上")
	page.unequip(pick)
	check(not inv.worn.chronomancer.has("護甲"),"卸下")
	page.inspect_slot(9)
	var ring := page.compare
	page.swap_in()
	check(inv.worn.chronomancer.get("飾品Ⅱ","")==ring,"第二個飾品格也能換")
	page.auto_wear()
	check(page.upgrades().is_empty(),"一鍵穿裝後沒有更好的")
	var worn: Dictionary = inv.worn.chronomancer.duplicate()
	page.upgrades()
	check(inv.worn.chronomancer==worn,"再試算一次也不會動")
	inv.worn.erase("mage")
	save.selected_job = "mage"
	page.open(save,"equip")
	check(not inv.worn.has("mage"),"沒穿過裝備的職業，打開頁面不會寫進存檔")
	page.queue_free()
	await process_frame
	print("錯誤 ",errors)
	quit(1 if errors else 0)
