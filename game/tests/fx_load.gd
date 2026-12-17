extends SceneTree
## Replay test_combinations.js captures through the actual battle scene.
## Pass the capture directory, run with vsync disabled, no FPS cap.
func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var dir := OS.get_cmdline_user_args()[0]
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://load-test-%d.json"%Time.get_ticks_usec()
	var samples := []
	var duplicates := 0
	var peak := 0
	var slow := 0
	var rows := PackedStringArray(["job,frame,fx,draw_us"])
	for id in Jobs.IDS:
		var cls := Advancement.cls(id)
		var stream := FileAccess.open(dir.path_join(cls+".jsonl"),FileAccess.READ)
		var frames := []
		while stream.get_position()<stream.get_length():
			var data: Dictionary = JSON.parse_string(stream.get_line())
			frames.append(data)
		if frames.is_empty(): quit(1); return
		save.inventory = Inventory.new()
		save.selected_job = id
		save.legacy = {"gender":"m","ranks":{id:0},"id":"load-test"}
		change_scene_to_file("res://scenes/main.tscn")
		await scene_changed
		var battle := current_scene.get_node("AdvancedBattle") as AdvancedBattle
		battle.set_physics_process(false)
		await RenderingServer.frame_post_draw
		var max_fx := -1
		var best := 0
		for i in frames.size():
			if frames[i].fx.size()>max_fx:
				max_fx = frames[i].fx.size()
				best = i
		# For a visual A/B comparison, capture the peak frame of the baseline.
		var args := OS.get_cmdline_user_args()
		if args.size()>1 and not args[1].is_empty() and DirAccess.dir_exists_absolute(args[1]):
			var old := FileAccess.open(args[1].path_join(cls+".jsonl"),FileAccess.READ)
			var peak_before := -1
			for i in frames.size():
				var prev: Dictionary = JSON.parse_string(old.get_line())
				if prev.fx.size()>peak_before:
					peak_before = prev.fx.size()
					best = i
		var rank := 0
		for i in frames.size():
			var data: Dictionary = frames[i]
			if rank!=data.rank:
				rank = int(data.rank)
				if data.has("branch"):
					var bag := save.inventory
					var starter: String = Advancement.data.jobs[cls].starter
					bag.gear["1"] = LegacySave.equipment({"base":starter,"q":0,"rank":rank})
					bag.gear["2"] = LegacySave.equipment({"base":"buckler","q":0,"rank":rank})
					bag.gear["3"] = bag.gear["1"].duplicate()
					bag.worn.clear()
					assert(bag.equip(id,"1","武器"))
					if not bag.equip(id,"2","盾牌"): bag.equip(id,"3","盾牌")
				battle.player.set_rank_art(rank-1,save.inventory)
			var seen := {}
			for o in data.fx:
				var key := Vector3i(floori(o[0]/32),floori(o[1]/32),int(o[5]))
				if o.size()>7: key = Vector3i(int(o[7]),0,-1)
				if seen.has(key): duplicates += 1
				seen[key] = true
			peak = maxi(peak,data.fx.size())
			var start := Time.get_ticks_usec()
			battle.state = data
			battle.draw_state(1.0/60.0)
			await RenderingServer.frame_post_draw
			if data.has("branch"):
				var hero := battle.player
				assert(hero.z_index>battle.hits.z_index and hero.z_index>battle.above.z_index)
				assert(hero.model.grip.has(0))
				if hero.anim.action=="attack":
					assert(hero.attack_origin().is_finite())
					if data.pose=="attack": assert(is_equal_approx(hero.anim.time,data.attackTime))
					if HeroMotion.index("attack",hero.anim.time)==4 and data.branch==0 and data.frame<12:
						root.get_texture().get_image().save_png(dir.path_join(cls+str(rank)+".png"))
			var cost := Time.get_ticks_usec()-start
			rows.append("%s,%d,%d,%d"%[cls,i,data.fx.size(),cost])
			samples.append(cost)
			if cost>16667: slow += 1
			if i==best:
				root.get_texture().get_image().save_png(dir.path_join(cls+".png"))
		print(cls," ",frames.size()," max effects ",max_fx)
	samples.sort()
	var file := FileAccess.open(dir.path_join("frames.csv"),FileAccess.WRITE)
	file.store_string("\n".join(rows))
	file.close()
	print("n=",samples.size()," peak=",peak," duplicates=",duplicates," p50/p95/p99 us=",samples[samples.size()/2],"/",samples[int(samples.size()*0.95)],"/",samples[int(samples.size()*0.99)]," slow=",slow)
	quit()
