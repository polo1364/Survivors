extends SceneTree
## 寶箱隨機選卡：按住滑鼠一路撿寶箱，角色不能停下來，畫面也不能頓。
var errors := 0


func _initialize() -> void:
	go.call_deferred()


func check(ok: bool, what: String) -> void:
	print("OK   " if ok else "FAIL ",what)
	if not ok: errors += 1


func battle() -> AdvancedBattle:
	change_scene_to_file("res://scenes/main.tscn")
	await scene_changed
	return current_scene.get_node("AdvancedBattle")


func go() -> void:
	create_timer(55,true,false,true).timeout.connect(func(): quit(99))
	root.unfocusable = true
	var save: SaveStore = root.get_node("SaveData")
	save.reset()
	save.path = "user://auto_chest_test.json"
	save.base_level = 60
	save.selected_job = "swordsman"
	save.jobs.swordsman = {"level":75,"exp":0.0}
	save.legacy = {"name":"Hero","gender":"m","slot":0,"ranks":{"swordsman":2}}
	var b := await battle()
	b.set_physics_process(false)
	if b.state.mode=="cards": b.step({"action":"pick","index":0})
	b.step({"autoLevel":true,"autoChest":true,"save":true})
	var run: Dictionary = b.state.run.duplicate(true)
	run.chests = range(12).map(func(i): return {"x":run.P.x+150+i*120,"y":run.P.y,"free":true,"ignored":false,"t":0})
	save.legacy.run = run
	b = await battle()
	b.set_physics_process(false)
	for i in 5: await process_frame
	check(b.state.autoChest,"接續這一局，寶箱隨機還開著")
	var far := Vector2(b.state.x+4000,b.state.y)
	b.player.set_move_target(far)
	b.player._mouse_held = true
	var opened := 0
	var stops := 0
	var plain := []
	var busy := []
	for i in 420:
		var x: float = b.state.x
		var from := Time.get_ticks_usec()
		var request := {"dt":1.0/60,"x":0,"y":0}
		if b.player.move_target!=null: request.target = {"x":b.player.move_target.x,"y":b.player.move_target.y}
		b.step(request)
		var cost := (Time.get_ticks_usec()-from)/1000.0
		await process_frame
		if b.state.has("picked") and b.state.picked.size()>0: 
			opened += 1
			busy.append(cost)
		else: plain.append(cost)
		if b.player.move_target==null: 
			stops += 1
			b.player.set_move_target(far)
			b.player._mouse_held = true
		if opened>=12: break
	plain.sort()
	busy.sort()
	print("自動選了 %d 次；停下 %d 次；平常一格 %.1f ms、撿箱那格 中位 %.1f 最久 %.1f ms"%[opened,stops,plain[plain.size()/2],busy[busy.size()/2] if busy else 0.0,busy[-1] if busy else 0.0])
	check(opened>=8,"有撿到寶箱")
	check(stops==0,"撿寶箱時角色不會停下來")
	print("錯誤 ",errors)
	root.get_node("Sounds").quit_game() if errors==0 else quit(1)
