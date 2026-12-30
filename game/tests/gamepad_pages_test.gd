extends SceneTree
## 每一頁都要能只用方向鍵走到所有按鈕，沒有死角；Start 能出發、結算後能回城鎮。

var failures := 0
var pad: Gamepad


func _initialize() -> void: go.call_deferred()


func check(label: String, passed: bool) -> void:
	if not passed: failures += 1
	print("通過 " if passed else "失敗 ",label)


func frames(n: int) -> void:
	for i in n: await process_frame


## 從預設的位置出發，往四個方向一路展開。
func walkable(label: String) -> void:
	await frames(12)
	pad.scan()
	var all := pad.spots.filter(func(s): return pad.reachable(s)).map(func(s): return s.node)
	var from := pad.first()
	check(label+" 有預設選取",from!=null)
	if from==null: return
	var seen := {from:true}
	var line := [from]
	while line.size()>0:
		var node: Control = line.pop_front()
		pad.target = node
		for dir in [Vector2.LEFT,Vector2.RIGHT,Vector2.UP,Vector2.DOWN]:
			var next := pad.next_spot(Gamepad.place(node),dir)
			if next and not seen.has(next):
				seen[next] = true
				line.append(next)
	var lost := all.filter(func(n): return not seen.has(n) and (n is BaseButton or n is LineEdit))
	check("%s 走得到全部 %d 個"%[label,all.size()],lost.is_empty())
	for n in lost: print("    走不到：",n.text if "text" in n else ""," ",Gamepad.place(n))
	pad.target = null


func start_button() -> void:
	pad.focused = true
	pad.press(JOY_BUTTON_START)
	await frames(10)


func go() -> void:
	LocaleText.set_language("zh")
	root.borderless = true
	root.position = Vector2i(-6000,0)
	root.size = Vector2i(1280,720)
	root.unfocusable = true
	create_timer(80,true,false,true).timeout.connect(func():
		print("失敗 逾時")
		quit(9))
	pad = root.get_node("GamepadStart")
	pad.start()
	pad.active = true
	pad.set_process(false)
	var save: SaveStore = root.get_node("SaveData")
	save.reset()
	save.path = "user://pad-pages.json"
	save.base_level = 60
	save.gold = 5000
	save.cleared_stages = [1,2,3,4]
	save.legacy = {"gender":"m","ranks":{"swordsman":2},"id":"shot","name":"Hero"}
	save.jobs.swordsman = {"level":75,"exp":0}
	save.selected_job = "swordsman"
	var rng := RandomNumberGenerator.new()
	var bases: Array = LootData.BASE.keys()
	var drops := []
	for i in 30: drops.append(LootData.make_gear(bases[i%bases.size()],1+i%4,i%6,rng))
	for id in LootData.PETS.keys().slice(0,6): drops.append({"type":"egg","id":id})
	for id in LootData.CARDS.keys().slice(12,20): drops.append({"type":"card","id":id})
	save.inventory.receive(drops,60.0)
	save.save_file()

	change_scene_to_file("res://scenes/title.tscn")
	await scene_changed
	await walkable("標題")
	current_scene.open_panel("settings")
	await walkable("設定")
	current_scene.open_panel("profiles")
	await walkable("角色選擇")
	current_scene.start_new_game(1)
	await walkable("建立角色")
	change_scene_to_file("res://scenes/field_guide.tscn")
	await scene_changed
	await walkable("圖鑑")

	change_scene_to_file("res://scenes/town.tscn")
	await scene_changed
	await walkable("城鎮")
	var town := current_scene
	for id: String in town._panels:
		town.open_panel(id)
		await walkable(id)
		town.close_panel()
	for i in 4:
		town.open_panel("menu")
		town._panels.menu.open(save,i)
		await walkable("選單第 %d 頁"%(i+1))
		town.close_panel()
	town.player.position = Vector2(210,150)
	await frames(15)
	pad.press(JOY_BUTTON_A)
	await walkable("遠征手札")
	await start_button()
	await frames(60)
	check("Start 直接出發",pad.battle()!=null)
	var fight := pad.battle()
	if fight:
		await walkable("選卡")
		fight.pick_card(0)
		await frames(20)
		fight.toggle()
		await walkable("暫停")
		fight.step({"action":"leave"})
		await frames(20)
		await walkable("結算")
		await start_button()
		await frames(40)
		check("結算後 Start 回城鎮",pad.in_town())
	print("失敗 ",failures," 項")
	quit(failures)
