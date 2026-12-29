extends SceneTree
## Run with --fixed-fps 60 after building dist/battle.cjs.
## Optional arguments after -- are class keys for a subset run.

func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://art-test-%d.json"%Time.get_ticks_usec()
	var seen := {}
	var filters := OS.get_cmdline_user_args()
	for job in Jobs.IDS.size():
		var id: String = Jobs.IDS[job]
		var key := Advancement.cls(id)
		if not filters.is_empty() and not filters.has(key): continue
		for gender in ["m","f"]:
			for tier in 3:
				save.selected_job = id
				save.legacy = {"gender":gender,"ranks":{id:tier},"id":"art-test"}
				var expected := "res://assets/sprites/heroes/%s_%s%d.png"%[key,gender,tier+1]
				var body := expected.replace("/heroes/","/parts/")
				if HeroMotion.CAST.has("%s_%s%d"%[key,gender,tier+1]): body = expected.replace("/heroes/","/cast/").replace(".png",".webp")
				var creator := preload("res://scripts/character_create.gd").new()
				root.add_child(creator)
				creator.job = job
				creator.gender = gender
				creator.open(save)
				creator.preview_rank(tier)
				var icon := creator.hero_icon(job,tier,gender) as AtlasTexture
				var ok := icon.region==Rect2(0,0,256,256) and icon.atlas.resource_path==expected
				ok = ok and creator.art.model.parts.resource_path==body and icon.atlas.get_size()==Vector2(1024,256)
				creator.queue_free()
				change_scene_to_file("res://scenes/main.tscn")
				await scene_changed
				await physics_frame
				var battle := current_scene.get_node("AdvancedBattle") as AdvancedBattle
				var player := current_scene.get_node("Player") as Player
				if not ok or not battle or not player or battle.state.get("mode") not in ["play","cards"] or player.job_art.atlas.resource_path!=expected or player.model.parts.resource_path!=body or seen.has(expected):
					push_error("Incorrect preview or battle art: "+expected)
					quit(1)
					return
				seen[expected] = true
				await process_frame
		print("Hero art ",key," ",seen.size())
	if seen.size()!=(Jobs.IDS.size() if filters.is_empty() else filters.size())*6:
		quit(1)
		return
	print("Verified ",seen.size()," distinct preview and combat sheets")
	quit()
