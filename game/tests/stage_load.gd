extends SceneTree
## Run after tools/stress_stages.js. Include worker, transport and scene draw.
func _initialize() -> void:
	run.call_deferred()


func depth_ok(battle: AdvancedBattle) -> bool:
	# A single draw call must never contain walkers on both sides of a tall prop.
	var starts := battle.band_starts
	if starts.is_empty() or starts[-1]!=battle.walk_rows.size(): return false
	for i in starts.size()-1:
		var band := battle.walk_bands[i]
		var first := float(battle.walk_rows[starts[i]][1])/16.0
		var last := float(battle.walk_rows[starts[i+1]-1][1])/16.0
		if not band.visible or band.position.y!=first: return false
		for prop in battle.player.terrain.tall_art:
			if prop.visible and first<prop.position.y and prop.position.y<=last: return false
	return true


func run() -> void:
	var args := OS.get_cmdline_user_args()
	var dir := args[0]
	var tag := args[1]
	var live := args.has("--live")
	var save: SaveStore = root.get_node("SaveData")
	save.path = dir.path_join(tag+"-save.json")
	save.selected_job = "swordsman"
	save.base_level = 50
	var csv := PackedStringArray(["case,frame,exchange_us,draw_us,total_us,mobs"])
	if live: csv[0] = "case,frame,interval_us,mobs"
	for stage in range(1,7):
		for mode in ["swarm","boss"]:
			var key: String = mode+str(stage)
			var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(dir.path_join(key+".json")))
			BattleLink.prepare()
			await create_timer(0.55).timeout
			# The preceding scene can autosave during warm-up.
			save.legacy = {"gender":"m","ranks":{"swordsman":2},"id":"bench","run":data}
			var start := Time.get_ticks_usec()
			change_scene_to_file("res://scenes/main.tscn")
			await scene_changed
			var battle := current_scene.get_node("AdvancedBattle") as AdvancedBattle
			if not live: battle.set_physics_process(false)
			await RenderingServer.frame_post_draw
			var entry := Time.get_ticks_usec()-start
			if live:
				# Let the game drive physics and measure actual post-draw cadence.
				var last := Time.get_ticks_usec()
				for frame in 180:
					await RenderingServer.frame_post_draw
					var now := Time.get_ticks_usec()
					var current := battle.state
					if current.get("mode")!="play" or int(current.stage)!=stage or (mode=="boss" and current.boss==null):
						push_error(str(key,frame,current.get("mode")))
						quit(1)
						return
					csv.append("%s,%d,%d,%d"%[key,frame,now-last,current.mobs.size()+battle.walk_rows.size()])
					last = now
				print(key," entry ms ",entry/1000," fps ",180000000.0/(last-start-entry))
				continue
			var times := []
			var slow := 0
			var delay := 0
			var draw := 0
			var boss_name := ""
			for i in 120:
				start = Time.get_ticks_usec()
				var state := battle.link.exchange({"dt":1.0/60,"x":cos(i*0.05),"y":sin(i*0.05)})
				var middle := Time.get_ticks_usec()
				if state.get("mode")!="play" or int(state.stage)!=stage or (mode=="boss" and state.boss==null):
					push_error(str(key,i,state.get("error",state.get("mode"))))
					quit(1)
					return
				if state.boss!=null: boss_name = state.boss[0]
				battle.state = state
				battle.draw_state(1.0/60)
				await RenderingServer.frame_post_draw
				var end := Time.get_ticks_usec()
				if not depth_ok(battle):
					push_error("Incorrect scenery depth %s frame %s"%[key,i])
					quit(1)
					return
				delay += middle-start
				draw += end-middle
				times.append(end-start)
				if end-start>16667: slow += 1
				csv.append("%s,%d,%d,%d,%d,%d"%[key,i,middle-start,end-middle,end-start,state.mobs.size()+battle.walk_rows.size()])
			root.get_texture().get_image().save_png(dir.path_join(tag+key+".png"))
			times.sort()
			print(key," ",boss_name," entry ms ",entry/1000," avg us ",delay/120,"+",draw/120," p95 ",times[113]," max ",times[-1]," slow ",slow)
	var file := FileAccess.open(dir.path_join(tag+".csv"),FileAccess.WRITE)
	file.store_string("\n".join(csv))
	file.close()
	if live:
		current_scene.queue_free()
		await create_timer(1.0).timeout
	quit()
