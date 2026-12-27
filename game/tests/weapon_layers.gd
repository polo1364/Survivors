extends "res://tests/gear_render.gd"
## Cache each distinct production draw once per pose. A part occupies 90
## tiles (one per look); a held item occupies one. Layer order stays intact.
class Capture extends HeroMotion:
	var draws := []
	var keys := {}
	var order := []
	var textures := []
	var tiles := 0

	func record(cell: int, tx: Transform2D, rect: Rect2, tex: Texture2D = null) -> void:
		var key := [cell,tx,rect,tex]
		if not keys.has(key):
			keys[key] = tiles
			var wrist := tx*Vector2(3,48) if cell==2 else tx.origin
			draws.append([tiles,cell,wrist.x,wrist.y])
			if tex:
				textures.append([tex,tx,rect,cell,main_key if cell==-1 else ""])
				tiles += 1
			else:
				for art in looks: textures.append([art,tx,rect,cell])
				tiles += looks.size()
		order.append(keys[key])

	var looks := []
	func part(_c: CanvasItem, cell: int, tx: Transform2D, rect: Rect2, _dark := false) -> void:
		record(cell,tx,rect)

	func draw_arrow(_c: CanvasItem, _palm: Vector2) -> void:
		pass

	func face(_c: CanvasItem, head: Transform2D) -> void:
		record(0,head,Rect2(-64,-59,128,117))

	func gear(_c: CanvasItem, slot: int, tx: Transform2D, rect: Rect2) -> void:
		if wear.has(slot): record(-1-slot,tx,rect,wear[slot])

const GRID := 12
const PAGE := GRID*GRID
var rig := Capture.new()
var names := ["-"]
var weapons := [null]
var orders := []
var action := ""
var pose := 0
var side := 192
var page := 0
var factor := 0.38

func collect() -> void:
	rig.draws.clear()
	rig.keys.clear()
	rig.textures.clear()
	rig.tiles = 0
	orders.clear()
	# All single weapons, plus exactly the off-hand combinations available
	# to at least one class. Do not feed illegal bows to the dual renderer.
	var bag := Inventory.new()
	for i in range(1,names.size()):
		bag.gear[str(i)] = LegacySave.equipment({"base":weapons[i][0],"q":0,"rank":weapons[i][1]})
	for main in names.size():
		rig.wear.clear()
		rig.grip.clear()
		rig.items.clear()
		rig.kind = ""
		if main: rig.arm(0,weapons[main][0],weapons[main][1])
		rig.order = []
		rig.frame(surface,action,pose,Vector2.ZERO,1)
		orders.append([main,0,rig.order])
		if not main: continue
		var seen := {}
		for job in Jobs.IDS:
			var rule: Dictionary = Advancement.data.classGear[Advancement.cls(job)]
			if not rule.has("dual"): continue
			bag.worn.clear()
			if not bag.equip(job,str(main),"武器"): continue
			for off in range(1,names.size()):
				if seen.has(off) or not bag.can_equip(job,str(off),"盾牌"): continue
				seen[off] = true
				rig.arm(1,weapons[off][0],weapons[off][1])
				rig.order = []
				rig.frame(surface,action,pose,Vector2.ZERO,1)
				orders.append([main,off,rig.order])

func paint() -> void:
	if page==0: collect()
	for k in range(page*PAGE,mini((page+1)*PAGE,rig.tiles)):
		var cmd: Array = rig.textures[k]
		var origin := Vector2(k%GRID*side+side/2,(k%PAGE)/GRID*side+side*2/3)
		var tx := Transform2D(0,Vector2(-factor if mirrored else factor,factor),0,origin)
		surface.draw_set_transform_matrix(tx*cmd[1])
		if cmd[3]<0:
			if cmd[4] in HeroMotion.HANDLE: HeroMotion.draw_handle(surface,cmd[4],Color.WHITE)
			surface.draw_texture_rect(cmd[0],cmd[2],false)
		else: surface.draw_texture_rect_region(cmd[0],cmd[2],HeroMotion.CELLS[cmd[3]])
	surface.draw_set_transform(Vector2.ZERO)

func run() -> void:
	var args := OS.get_cmdline_user_args()
	var dir := args[0]
	DirAccess.make_dir_recursive_absolute(dir)
	for look in 90:
		rig.setup(look/6,(look/2)%3,"mf"[look%2])
		if rig.cast.is_empty(): rig.looks.append(rig.parts)
	rig.cast = {}
	for key in Advancement.data.grips:
		var id := str(key).trim_suffix("_2").trim_suffix("_3")
		if not Advancement.data.grips.has(id): id = key
		var rank := int(key.right(1)) if id!=key else 1
		weapons.append([id,rank])
		names.append(key)
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	surface.draw.connect(paint)
	for view in ["right","left","ui"]:
		if args.size()>1 and view!=args[1]: continue
		side = 320 if view=="ui" else 192
		factor = InventoryPanel.PREVIEW_HEIGHT/224.0 if view=="ui" else 0.38
		mirrored = view=="left"
		pane.size = Vector2i.ONE*side*GRID
		for a in HeroMotion.POSES:
			action = a
			for n in HeroMotion.POSES[a].size():
				pose = n
				page = 0
				var tag := dir.path_join("%s-%s-%d"%[view,a,n])
				var file := FileAccess.open(tag+".bits",FileAccess.WRITE)
				while page==0 or page*PAGE<rig.tiles:
					surface.queue_redraw()
					await RenderingServer.frame_post_draw
					var image := pane.get_texture().get_image()
					if image.is_empty() or image.get_size()!=pane.size: quit(1); return
					var mask := BitMap.new()
					mask.create_from_image_alpha(image,0.5)
					file.store_buffer(mask.get("data").data)
					page += 1
				file.close()
				var meta := FileAccess.open(tag+".json",FileAccess.WRITE)
				meta.store_string(JSON.stringify([names,rig.draws,orders,rig.tiles]))
				meta.close()
				print(view," ",a," ",n," ",rig.tiles," ",Time.get_ticks_msec())
	quit()
