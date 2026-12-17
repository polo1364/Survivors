extends SceneTree
## Pass the JSON produced by tools/test_visuals.js after --.
func _initialize() -> void:
	run.call_deferred()


func select_job(fx: BattleEffects, index: int) -> void:
	# test_visuals iterates the JS catalog, which differs from Jobs.IDS order.
	var key: String = Advancement.data.jobs.keys()[index]
	var job := Jobs.IDS.find(LegacyIds.JOBS[key][0])
	assert(job>=0)
	fx.sheets.clear()
	fx.hero.job_index = job
	fx.hero.job_art = Jobs.portrait(job,true)
	fx.hero.model.setup(job,2,"m")


func run() -> void:
	var file := OS.get_cmdline_user_args()[0]
	var fx := BattleEffects.new()
	var label := Label.new()
	root.add_child(label)
	fx.font = label.get_theme_font("font")
	fx.hero = Player.new()
	root.add_child(fx.hero)
	root.add_child(fx)
	fx.position = Vector2(640,360)
	var count := 0
	if file.ends_with(".jsonl"):
		var stream := FileAccess.open(file,FileAccess.READ)
		var job := -1
		while stream.get_position()<stream.get_length():
			var frame: Array = JSON.parse_string(stream.get_line())
			if job!=int(frame[0]):
				job = int(frame[0])
				select_job(fx,job)
			fx.present(frame[1])
			await process_frame
			count += 1
		assert(count==15*630)
	else:
		var frames: Array = JSON.parse_string(FileAccess.get_file_as_string(file))
		assert(frames.size()==15)
		for i in frames.size():
			select_job(fx,i)
			fx.present(frames[i])
			await process_frame
		count = frames.size()
	await process_frame
	print("Replayed ",count," battle frames")
	quit()
