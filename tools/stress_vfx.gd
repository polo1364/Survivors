extends SceneTree
## Run with -s after generating tmp/vfx-live/combat.cjs. No normal save is used.
func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var dir := ProjectSettings.globalize_path("res://../tmp/vfx-live/")
	var save: SaveStore = root.get_node("SaveData")
	save.path = dir+"test-save.json"
	save.base_level = 50
	var args := OS.get_cmdline_user_args()
	var tag := args[0]
	var csv := PackedStringArray(["case,frame,exchange_us,update_us,render_us,total_us,mobs,commands"])
	var jobs := [0,9,6,4,8,14,10,12,13,1,2,3,5,7,11]
	for n in jobs.size():
		if args.size()>1 and str(n+1) not in args: continue
		var key: String = Jobs.IDS[jobs[n]]
		save.selected_job = key
		save.destination = n%6+1 if n<6 else 1 if n<9 else [3,3,4,5,5,6][n-9]
		save.pending_trial = ["leo","gemini","orion"][n-6] if n>=6 and n<9 else ""
		save.legacy = {"gender":"m","ranks":{key:2},"id":"bench"}
		BattleLink.standby = OS.execute_with_pipe("node.exe",PackedStringArray([dir+"combat.cjs","--warm"]))
		await create_timer(0.45).timeout
		change_scene_to_file("res://scenes/main.tscn")
		await scene_changed
		var battle := current_scene.get_node("AdvancedBattle") as AdvancedBattle
		battle.set_physics_process(false)
		await RenderingServer.frame_post_draw
		var times := []
		var slow := 0
		var peak := 0
		for frame in 180:
			var start := Time.get_ticks_usec()
			var s := battle.link.exchange({"dt":1.0/60,"x":cos(frame*0.06)*0.14,"y":sin(frame*0.06)*0.14})
			var middle := Time.get_ticks_usec()
			if s.get("mode")!="play" or int(s.stage)!=save.destination or (n>=6 and n<9 and not s.has("trial")):
				push_error(str(key,frame,s.get("error",s.get("mode")),s.get("where")))
				quit(1)
				return
			battle.state = s
			battle.draw_state(1.0/60)
			var drawn := Time.get_ticks_usec()
			await RenderingServer.frame_post_draw
			var end := Time.get_ticks_usec()
			var count: int = s.mobs.size()+battle.walk_rows.size()
			peak = maxi(peak,count)
			var commands: int = s.visuals.ground.size()+s.visuals.above.size()+s.visuals.hero.size()
			csv.append("%s,%d,%d,%d,%d,%d,%d,%d"%[key,frame,middle-start,drawn-middle,end-drawn,end-start,count,commands])
			times.append(end-start)
			if end-start>16667: slow+=1
			if frame==70: root.get_texture().get_image().save_png(dir+tag+key+".png")
		times.sort()
		print(key," peak ",peak," p95 ",times[170]," max ",times[-1]," slow ",slow)
		var file := FileAccess.open(dir+tag+".csv",FileAccess.WRITE)
		file.store_string("\n".join(csv))
		file.close()
	quit()
