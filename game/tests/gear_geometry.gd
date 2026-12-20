extends "res://tests/gear_render.gd"
# Capture the production drawing transforms. Body/arm geometry is independent
# of job, head art and sex. Only head attachments depend on the eye landmark.
class Probe extends HeroMotion:
	var hands := {}
	var wrists := []
	var bounds := Rect2()
	var masks := {}
	var layer := []
	func part(_c: CanvasItem, cell: int, _tx: Transform2D, _rect: Rect2, _dark := false) -> void:
		layer.append(-cell)
		if cell==2: wrists.append(_tx*Vector2(3,48))
	func face(_c: CanvasItem, _head: Transform2D) -> void:
		layer.append(-4)
	func weapon(c: CanvasItem, slot: int, hand: Vector2, degrees: float, depth := 1.0) -> void:
		if not grip.has(slot): return
		hands[slot] = hand
		super.weapon(c,slot,hand,degrees,depth)
	func gear(_c: CanvasItem, slot: int, tx: Transform2D, rect: Rect2) -> void:
		if not wear.has(slot): return
		layer.append(slot)
		var tex: Texture2D = wear[slot]
		if not masks.has(tex):
			var image := tex.get_image()
			if image.is_compressed(): image.decompress()
			var mask := BitMap.new()
			mask.create_from_image_alpha(image,0.02)
			var points := PackedVector2Array()
			for polygon in mask.opaque_to_polygons(Rect2i(Vector2i.ZERO,image.get_size()),0.5):
				points.append_array(polygon)
			masks[tex] = Geometry2D.convex_hull(points)
		var hull: PackedVector2Array = masks[tex]
		var world := tx*Transform2D(0,rect.size/tex.get_size(),0,rect.position)
		var poly := world*hull
		for pt in poly: bounds = bounds.expand(pt)


var probe := Probe.new()
var frames := 0
var finished := false
var panel := Rect2(InventoryPanel.PREVIEW_FEET,Vector2.ZERO)

func run() -> void:
	for slot in LootData.SLOTS: slots.append([{}])
	for key in LegacyIds.GEAR:
		for rank in (3 if LegacyIds.RANKS.has(key) else 1):
			add(LegacySave.equipment({"base":key,"q":0,"rank":rank+1}))
	for id in LootData.BASE: add({"type":"gear","id":id})
	pane.free()
	root.add_child(surface)
	surface.draw.connect(check,CONNECT_ONE_SHOT)
	await RenderingServer.frame_post_draw
	quit(0 if finished and errors==0 else 1)

func equip(indices: Array, job := 0, tier := 0, gender := "m") -> void:
	var bag := Inventory.new()
	for i in indices.size():
		var g: Dictionary = slots[i][indices[i]]
		if g.is_empty(): continue
		bag.gear[str(i)] = g
		if not bag.can_equip(Jobs.IDS[job],str(i),LootData.SLOTS[i]): continue
		if not bag.equip(Jobs.IDS[job],str(i),LootData.SLOTS[i]): fail("equip "+str(g))
	probe.setup(job,tier,gender,bag)

func check() -> void:
	# All choices of weapon and shield share the pose table across all looks.
	for job in Jobs.IDS.size():
		var bag := Inventory.new()
		for main in slots[0].size():
			bag.gear["0"] = slots[0][main]
			bag.worn.clear()
			if main and not bag.equip(Jobs.IDS[job],"0","武器"): continue
			for off in slots[1].size():
				bag.gear["1"] = slots[1][off]
				if off and not bag.can_equip(Jobs.IDS[job],"1","盾牌"): continue
				equip([main,off],job)
				for action in HeroMotion.POSES:
					for n in HeroMotion.POSES[action].size():
						pose(action,n)
	print("weapon pairs ",frames/30," frames ",frames," errors ",errors)
	# Boots, armour, cape and belt move with the body. Wrist jewellery
	# follows the near arm, which can vary by main type and off-hand class.
	var types := {}
	for i in slots[0].size():
		equip([i])
		types[probe.kind] = i
	var hands := {}
	for i in slots[1].size():
		equip([0,i])
		hands[int(probe.wear.has(1))+int(probe.grip.has(1))] = i
	for main in types.values():
		for off in hands.values():
			for i in slots[8].size():
				equip([main,off,0,0,0,i%slots[5].size(),i%slots[6].size(),i%slots[7].size(),i,i])
				for action in HeroMotion.POSES:
					for n in HeroMotion.POSES[action].size():
						pose(action,n)
	print("body frames incl pairs ",frames," errors ",errors)
	for look in 90:
		for i in slots[2].size():
			equip([0,0,i,i%slots[3].size(),i%slots[4].size()],look/6,(look/2)%3,"mf"[look%2])
			if not probe.wear.is_empty(): fail("head overlay "+str(probe.items))
	print("panel ",panel)
	finished = true

func pose(action: String,n: int) -> void:
	probe.hands.clear()
	probe.wrists.clear()
	probe.bounds = Rect2()
	probe.layer.clear()
	probe.frame(surface,action,n,Vector2.ZERO,1)
	var order := probe.layer
	for slot in probe.wear:
		if not order.has(slot): fail("undrawn "+str(probe.items))
	if order[-1]!=-4 or order.find(5)>order.rfind(-2) or order.find(1)>order.rfind(-2):
		fail("layer order "+str(order))
	if probe.wear.has(1):
		var gap := 34
		if probe.wrists.back().distance_to(probe.wrists.front())<gap-0.01:
			fail("wrist collision "+str([action,n,probe.items]))
	for h in probe.hands.values():
		if not probe.wrists.has(h): fail("detached grip "+str([action,n,probe.items]))
	check_bounds(probe.bounds,action,n)
	frames += 1

func check_bounds(bounds: Rect2,action: String,n: int) -> void:
	# Score starts at y=231. The weapon toggle begins at x=334.
	if action in ["idle","attack"]:
		var k := InventoryPanel.PREVIEW_HEIGHT/224.0
		var box := Rect2(InventoryPanel.PREVIEW_FEET+bounds.position*k,bounds.size*k)
		panel = panel.merge(box)
		if not Rect2(4,4,326,224).encloses(box):
			fail("panel overflow "+str([action,n,bounds,probe.items]))
	if not Rect2(-240,-396,480,504).encloses(bounds):
		fail("battle tile overflow "+str([action,n,bounds,probe.items]))
