extends SceneTree
## Render the captured combat stream on a real graphics device, not a headless dummy.
func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var args := OS.get_cmdline_user_args()
	var stream := FileAccess.open(args[0],FileAccess.READ)
	var output := FileAccess.open(args[1],FileAccess.WRITE)
	var vp := SubViewport.new()
	vp.size = Vector2i(480,270)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(vp)
	var bg := ColorRect.new()
	bg.size = vp.size
	bg.color = Color("#142337")
	vp.add_child(bg)
	var fx := BattleEffects.new()
	fx.hero = Player.new()
	root.add_child(fx.hero)
	vp.add_child(fx)
	var count := 0
	var job := ""
	while stream.get_position()<stream.get_length():
		var frame: Array = JSON.parse_string(stream.get_line())
		if job!=str(frame[0]):
			job = str(frame[0])
			fx.hero.job_art = Jobs.portrait(Jobs.IDS.find(LegacyIds.JOBS[job][0]),true)
		fx.position = Vector2(240-frame[1],135-frame[2])
		fx.present(frame[3])
		await RenderingServer.frame_post_draw
		var result := vp.get_texture().get_image()
		if not result:
			push_error("A hardware or software graphics renderer is required.")
			quit(1)
			return
		result.convert(Image.FORMAT_RGBA8)
		output.store_buffer(result.get_data())
		count += 1
		if count%630==0: print("Compared stream render ",count)
	output.close()
	print("Rendered ",count)
	quit()
