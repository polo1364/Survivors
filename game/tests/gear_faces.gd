extends "res://tests/gear_render.gd"
## Face attachments share one head transform through all actions.
## Bake every three-slot stack in head space, comparing exposed eye pixels
## against the unadorned head for that look. Eyewear must also remain hidden.
const TILE := 64
var hats: Array[HeroMotion] = []
var middle: Array[HeroMotion] = []
var lower: Array[HeroMotion] = []
var band := 0

func options(slot: int,look: int) -> Array[HeroMotion]:
	var result: Array[HeroMotion] = []
	for item in slots[slot]:
		var bag := Inventory.new()
		if not item.is_empty():
			bag.gear["a"] = item
			if not bag.equip(Jobs.IDS[look/6],"a",LootData.SLOTS[slot]): fail("equip")
		var rig := HeroMotion.new()
		rig.setup(look/6,(look/2)%3,"mf"[look%2],bag)
		if not rig.wear.is_empty(): fail("headgear changed appearance")
		result.append(rig)
	return result

func attach(rig: HeroMotion,slot: int,choice: HeroMotion) -> void:
	if choice.wear.has(slot):
		rig.wear[slot] = choice.wear[slot]
		rig.items[slot] = choice.items[slot]
	else:
		rig.wear.erase(slot)
		rig.items.erase(slot)

func paint() -> void:
	for x in hats.size():
		var rig := hats[x]
		attach(rig,4,lower[band])
		rig.ink = Color.WHITE
		for y in middle.size():
			attach(rig,3,middle[y])
			rig.base = Transform2D(0,Vector2.ONE*0.22,0,Vector2(TILE*x+32,TILE*y+41))
			rig.face(surface,Transform2D.IDENTITY)
	surface.draw_set_transform(Vector2.ZERO)

func run() -> void:
	for slot in LootData.SLOTS: slots.append([{}])
	for key in LegacyIds.GEAR:
		for rank in (3 if LegacyIds.RANKS.has(key) else 1):
			add(LegacySave.equipment({"base":key,"q":0,"rank":rank+1}))
	for id in LootData.BASE: add({"type":"gear","id":id})
	pane.size = Vector2i(TILE*slots[2].size(),TILE*slots[3].size())
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	surface.draw.connect(paint)
	for look in 90:
		hats = options(2,look)
		middle = options(3,look)
		lower = options(4,look)
		var eye := Vector2i((Vector2(32,41)+hats[0].eyes*0.22).floor())
		var ref := Color.TRANSPARENT
		for i in lower.size():
			band = i
			surface.queue_redraw()
			await RenderingServer.frame_post_draw
			var img := pane.get_texture().get_image()
			if not img or img.is_empty(): quit(1); return
			if i==0: ref = img.get_pixelv(eye)
			if look==0 and i==3: img.save_png(OS.get_cmdline_user_args()[0])
			for y in middle.size():
				for x in hats.size():
					combinations += 1
					if ref.a<0.98: continue
					var actual := img.get_pixelv(eye+Vector2i(x,y)*TILE)
					eye_checks += 1
					if absf(actual.r-ref.r)+absf(actual.g-ref.g)+absf(actual.b-ref.b)>0.08:
						fail("eye "+str([look,x,y,i]))
		if look%6==5: print(look+1," looks ",combinations," stacks ",eye_checks," probes ",errors," errors")
	quit(1 if errors else 0)
