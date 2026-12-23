extends SceneTree
## Godot --headless --path . -s res://tests/card_deal_test.gd （先建置 dist/battle.cjs）
## 選卡張數不是 3 張、鍵盤選第 4 張，以及視窗縮放後的難度提示位置。
var failures := 0


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool, label: String) -> void:
	if not ok: failures += 1
	print("通過 " if ok else "失敗 ",label)


func open_battle(save: SaveStore) -> AdvancedBattle:
	change_scene_to_file("res://scenes/main.tscn")
	await scene_changed
	await process_frame
	return current_scene.get_node("AdvancedBattle")


func run() -> void:
	create_timer(50,true,false,true).timeout.connect(func(): quit(99))
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://card-deal-fixture.json"
	save.reset()
	save.legacy["name"] = "test"
	var battle: AdvancedBattle = await open_battle(save)
	battle.step({"save":true})
	var saved: Dictionary = battle.state.run.duplicate(true)
	var deal := [{"type":"new","id":"bash"},{"type":"pnew","id":"swift"},{"type":"scroll","id":"constitution"},{"type":"pnew","id":"rend"}]
	for count in [4,2,3]:
		var next := saved.duplicate(true)
		next.pending = 1
		next.chestPick = false
		next.pendingCards = deal.slice(0,count)
		save.legacy.run = next
		battle = await open_battle(save)
		check(battle.state.mode=="cards" and battle.choices.size()==count,"續玩保留 %d 張卡"%count)
		var shown := battle.card_row.get_children().filter(func(card): return card.visible).size()
		check(shown==count,"畫面顯示 %d 張卡"%count)
		check(battle.choices[0].is_selected(),"第一張預設選取")
		if count==4:
			await process_frame
			var bounds := battle.card_row.get_global_rect()
			check(bounds.position.x>=0 and bounds.end.x<=root.get_visible_rect().size.x,"四張卡都在畫面內")
			# 同一個選卡畫面從 4 張變成 2 張時，不能留下舊卡。
			var all: Array = battle.state.choices
			battle.state.choices = all.slice(0,2)
			battle.display("選擇卡片",[],[])
			check(battle.card_row.get_children().filter(func(card): return card.visible).size()==2,"改發 2 張時藏起舊卡")
			battle.state.choices = all
			battle.display("選擇卡片",[],[])
			var key := InputEventKey.new()
			key.keycode = KEY_4
			key.pressed = true
			battle._input(key)
			check(battle.state.mode=="play" and battle.state.run.passives.has("rend"),"按 4 取得第 4 張卡")
	var hud := battle.journal
	var tip: Control
	for child in hud.get_children():
		if child is Control and child.has_meta("hint_sheet") and child.position.y==62: tip = child
	for size in [Vector2i(1800,720),Vector2i(1280,720)]:
		root.size = size
		for i in 3: await process_frame
		check(is_equal_approx(tip.position.x,hud.size.x/2-117) and tip.position.y==62 and tip.size==Vector2(106,34),"視窗 %s 的難度提示對齊"%size)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save.path))
	print("選卡測試失敗 ",failures)
	quit(failures)
