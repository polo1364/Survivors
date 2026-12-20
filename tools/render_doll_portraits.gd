extends SceneTree
## Export the four Jobs.portrait cells from the same joint rig as combat.
## Run after importing parts, with an output directory after --.
var rig := HeroMotion.new()
var surface := Node2D.new()


func _initialize() -> void:
	run.call_deferred()


func paint() -> void:
	var i := 0
	for action in ["idle","move","attack","death"]:
		rig.frame(surface,action,[0,0,4,7][i],Vector2(256+i*512,384),1.0)
		i += 1


func run() -> void:
	var dir := OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(dir)
	var pane := SubViewport.new()
	pane.size = Vector2i(2048,512)
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	surface.draw.connect(paint)
	var count := 0
	for job in Jobs.IDS.size():
		var cls := Advancement.cls(Jobs.IDS[job])
		for tier in 3:
			for sex in ["m","f"]:
				rig.setup(job,tier,sex,null,true)
				surface.queue_redraw()
				await RenderingServer.frame_post_draw
				var image := pane.get_texture().get_image()
				var result := Image.create(1024,256,false,Image.FORMAT_RGBA8)
				for i in 4:
					var tile := image.get_region(Rect2i(i*512,0,512,512))
					var rect := tile.get_used_rect()
					if not rect.has_area() or not Rect2i(1,1,510,510).encloses(rect):
						push_error(str(cls,tier,sex,i,rect))
						quit(1)
						return
					tile = tile.get_region(rect)
					var scale := minf(236.0/rect.size.x,222.0/rect.size.y)
					tile.resize(roundi(rect.size.x*scale),roundi(rect.size.y*scale),Image.INTERPOLATE_LANCZOS)
					result.blit_rect(tile,Rect2i(Vector2i.ZERO,tile.get_size()),Vector2i(i*256+128-tile.get_width()/2,233-tile.get_height()))
				var file := "%s_%s%d.png"%[cls,sex,tier+1]
				if result.save_png(dir.path_join(file))!=OK:
					quit(1)
					return
				count += 1
	print("Portraits ",count)
	quit()
