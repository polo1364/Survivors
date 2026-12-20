extends "res://tests/gear_render.gd"
## All skins are checked off-line. Only rangers may equip bows in play.
const BOWS := ["bow","bow","bow","longbow","longbow","longbow","sky_bow"]
var view := 0
var look := 0
class BowProbe extends HeroMotion:
	var wrists := []
	var grip_pos := Vector2.ZERO
	var anchors := []
	func part(c: CanvasItem, cell: int, tx: Transform2D, rect: Rect2, dark := false) -> void:
		if cell==2: wrists.append(base*tx*Vector2(3,48))
		super.part(c,cell,tx,rect,dark)

	func gear(c: CanvasItem, slot: int, tx: Transform2D, rect: Rect2) -> void:
		var g: Array = grip[slot]
		var guide: Array = BOW_STRING[main_key]
		var src := base*tx*Transform2D(0,rect.size/256,0,rect.position)
		grip_pos = src*Vector2(g[0],g[1])
		anchors = [src*Vector2(guide[0][0],guide[0][1]),src*Vector2(guide[1][0],guide[1][1])]
		super.gear(c,slot,tx,rect)

var sampled := {}
var checks := 0

func paint() -> void:
	for i in rigs.size():
		var model := rigs[i] as BowProbe
		var scale_factor := [InventoryPanel.PREVIEW_HEIGHT/224.0,0.38,0.38][view] as float
		for n in 8:
			var pos := Vector2(94+n*290,198+i*220)
			model.wrists.clear()
			model.frame(surface,"attack",n,pos,scale_factor,view==2)
			if model.wrists[1].distance_to(model.grip_pos)>0.01: fail("wrist to grip")
			if model.wrists[2].distance_to(model.base*model.draw_hand)>0.01: fail("drawing wrist")
			if model.anchors[0].distance_to(model.base*model.top_tip)>0.01: fail("upper tip")
			if model.anchors[1].distance_to(model.base*model.bottom_tip)>0.01: fail("lower tip")
			var palm := Vector2(HeroMotion.ARCHERY[n][4],HeroMotion.ARCHERY[n][5])
			if n<=4 and not model.nock.is_equal_approx(model.draw_hand): fail("nock")
			if n==4 and palm.x-model.nock.x<71: fail("draw")
			if n==5 and model.draw_hand.x>=model.nock.x: fail("release")
			if not (model.top_tip.y<model.nock.y and model.nock.y<model.bottom_tip.y): fail("string")
			if not model.nock.is_finite(): fail("invalid arm")
			checks += 1

func run() -> void:
	var dir := OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(dir)
	pane.transparent_bg = true
	pane.size = Vector2i(290*8,220*7)
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	surface.draw.connect(paint)
	for j in 90:
		look = j
		rigs.clear()
		for i in 7:
			var model := BowProbe.new()
			model.setup(j/6,j%6/2,"mf"[j%2])
			model.arm(0,BOWS[i],i%3+1)
			if not sampled.has(model.main_key):
				var pixels: Image = model.wear[0].get_image()
				if pixels.is_compressed(): pixels.decompress()
				var guide: Array = HeroMotion.BOW_STRING[model.main_key]
				var g: Array = model.grip[0]
				for pt in [Vector2i(g[0],g[1]),Vector2i(guide[0][0],guide[0][1]),Vector2i(guide[1][0],guide[1][1])]:
					if pixels.get_pixelv(pt).a<0.5: fail("empty anchor "+model.main_key)
				sampled[model.main_key] = true
			rigs.append(model)
		for v in 3:
			view = v
			surface.queue_redraw()
			await RenderingServer.frame_post_draw
			var image := pane.get_texture().get_image()
			if image.is_empty(): quit(1); return
			if j>=42 and j<48 and v==0: image.save_png(dir.path_join("ranger%d.png"%(j-42)))
			for i in 7:
				for n in 8:
					var tile := image.get_region(Rect2i(n*290,i*220,290,220))
					var bounds := tile.get_used_rect()
					if bounds.size.y<50 or not Rect2i(1,1,288,218).encloses(bounds):
						fail("clipped "+str([j,v,i,n,bounds]))
	print(checks," rendered archery poses, ",errors," errors")
	quit(1 if errors or checks!=15120 else 0)
