extends SceneTree
## Offscreen regression run. Every visual in every slot on all 90 rigs.
## Four actions are drawn by the production renderer, one row per loadout.
# Keep the full extended lance inside its tile in both directions.
const CELL := 160
const FEET := Vector2(CELL/2,100)
const ROWS := 10
var body_pairs := false
var weapon_pairs := false
var samples: Array[int] = []
var slots := []
var rigs: Array[HeroMotion] = []
var pane := SubViewport.new()
var surface := Node2D.new()
var errors := 0
var rendered := 0
var mirrored := false
var checked_grips := {}
var face_probes: Array[Vector2i] = []
var reference: Image
var eye_checks := 0
var combinations := 0
var proof := Image.create_empty(CELL*12,CELL*8,false,Image.FORMAT_RGBA8)


func _initialize() -> void:
	run.call_deferred()


func fail(reason: String) -> void:
	errors += 1
	if errors<12: push_error(reason)


func add(g: Dictionary) -> void:
	var index := LootData.SLOTS.find(LootData.BASE[g.id].slot)
	slots[index].append(g)
	if index==0 and g.has("legacy_base"): slots[1].append(g)
	if index==8: slots[9].append(g)


func paint() -> void:
	for row in rigs.size():
		var rig := rigs[row]
		var col := 0
		for action in ["idle","move","attack","death"]:
			for n in HeroMotion.POSES[action].size():
				rig.frame(surface,action,n,Vector2(col,row)*CELL+FEET,0.25,mirrored)
				col += 1


# Over F47 each pair of armour, footwear, accessory and head slots
# spans every pair of indices. Rotate weapon choices across the 90 looks.
func body_index(sample: int, slot: int, look: int) -> int:
	var x := sample%47
	var y := sample/47
	var size: int = slots[slot].size()
	if slot<2: return (x+(slot+1)*y+look*47)%size
	return ((x+slot*y+look*slot*slot)%47)%size


func prepare(job: int, tier: int, gender: String, start: int, count: int, look: int) -> void:
	rigs.clear()
	for row in mini(ROWS,count-start):
		var bag := Inventory.new()
		for i in slots.size():
			var list: Array = slots[i]
			# Orthogonal array over prime 149. Each band visits every item.
			# Any two columns have different slopes, so across the 180 bands
			# all pairs occur, including empty slots, before modulo reduction.
			var band := 2*look+(start+row)/149
			var idx := ((start+row+i*band)%149)%list.size()
			# Cross every main/off-hand pair explicitly, distributed across 90 looks.
			if start+row>=298 and i<2:
				var pair := look*(count-298)+start+row-298
				idx = pair%slots[0].size() if i==0 else (pair/slots[0].size())%slots[1].size()
			if body_pairs: idx = body_index(samples[start+row],i,look)
			if weapon_pairs:
				# Each look visits every main and off-hand. For fixed weapon
				# index, consecutive looks enumerate each other slot.
				idx = (start+row)%list.size() if i<2 else (look+(start+row)*i)%list.size()
			var g: Dictionary = list[idx]
			if g.is_empty(): continue
			var uid := str(i)
			bag.gear[uid] = g
			if not bag.can_equip(Jobs.IDS[job],uid,LootData.SLOTS[i]): continue
			if not bag.equip(Jobs.IDS[job],uid,LootData.SLOTS[i]): fail("cannot equip "+str(g))
		var rig := HeroMotion.new()
		rig.setup(job,tier,gender,bag)
		var expected := 0
		for uid in bag.worn.get(Jobs.IDS[job],{}).values():
			if LootData.BASE[bag.gear[uid].id].slot==LootData.SLOTS[0]:
				expected += 1
				if not rig.wear.has(int(uid)): fail("missing weapon "+str(uid))
		if rig.wear.size()!=expected: fail("non-weapon overlay "+str(rig.items))
		for index in rig.grip:
			var g: Array = rig.grip[index]
			if g[3]<=0 or not Rect2(0,0,256,256).has_point(Vector2(g[0],g[1])): fail("grip "+str(g))
			var weapon: Texture2D = rig.wear[index]
			if not checked_grips.has(weapon):
				var pixels := weapon.get_image()
				if pixels.is_compressed(): pixels.decompress()
				if pixels.get_pixel(int(g[0]),int(g[1])).a<0.5: fail("empty grip "+weapon.resource_path)
				checked_grips[weapon] = true
		rigs.append(rig)


# Compare the eye centre with an unobstructed render of the same pose.
func locate_eyes(rig: HeroMotion) -> void:
	face_probes.clear()
	for action in ["idle","move","attack","death"]:
		for n in HeroMotion.POSES[action].size():
			var shooting: bool = action=="attack" and rig.kind=="bow"
			var p: Array = HeroMotion.ARCHERY[n] if shooting else rig.pose_data(action,n)
			var y: float = -65+p[1]
			if action=="death" and n>=4: y = [-42,-46,-55,-53][n-4]
			var body := Transform2D(rig.body_lean(action,n),Vector2(p[0],y))
			var head := body*Transform2D(deg_to_rad(p[3]),Vector2(-7 if shooting else (-6 if rig.kind in HeroMotion.STRIKES or rig.kind in HeroMotion.SINGLE else 4),-100))
			var eye := (head*rig.eyes)*Vector2(-0.25 if mirrored else 0.25,0.25)
			face_probes.append(Vector2i((FEET+eye).floor()))


func run() -> void:
	for slot in LootData.SLOTS: slots.append([{}])
	for key in LegacyIds.GEAR:
		for rank in (3 if LegacyIds.RANKS.has(key) else 1):
			add(LegacySave.equipment({"base":key,"q":0,"rank":rank+1}))
	for id in LootData.BASE: add({"type":"gear","id":id})
	var count := 298 + ceili(float(slots[0].size()*slots[1].size())/90)
	body_pairs = OS.get_cmdline_user_args().has("body")
	weapon_pairs = OS.get_cmdline_user_args().has("weapons")
	if weapon_pairs: count = maxi(slots[0].size(),slots[1].size())
	var carry := OS.get_cmdline_user_args().has("carry")
	for i in slots.size():
		print("slot ",slots[i].size())
		if slots[i].size()>(47 if body_pairs and i>=2 else 149): quit(1); return
	pane.size = Vector2i(CELL*30,CELL*ROWS)
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	surface.draw.connect(paint)
	mirrored = OS.get_cmdline_user_args().has("left")
	var dir := OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(dir)
	proof.fill(Color("#ecddbe"))
	var look := 0
	for job in Jobs.IDS.size():
		for tier in 3:
			for gender in ["m","f"]:
				if body_pairs:
					samples.clear()
					for s in 47*47:
						if carry:
							var item: Dictionary = slots[0][body_index(s,0,look)]
							var id: String = item.get("legacy_base",item.get("id",""))
							if Advancement.data.weaponTypes.get(id,"") not in ["bow","wand","scythe","staff"]: continue
							if body_index(s,1,look)==0: continue
						samples.append(s)
					count = samples.size()
					if count==0:
						look += 1
						continue
				var clear := HeroMotion.new()
				clear.setup(job,tier,gender)
				var archer := HeroMotion.new()
				archer.setup(job,tier,gender)
				archer.arm(0,"bow",1)
				locate_eyes(archer)
				var bow_probes: Array[Vector2i] = face_probes.duplicate()
				var held := HeroMotion.new()
				held.setup(job,tier,gender)
				held.arm(0,"battle_axe",1)
				locate_eyes(held)
				var held_probes: Array[Vector2i] = face_probes.duplicate()
				locate_eyes(clear)
				rigs.assign([clear,archer,held])
				surface.queue_redraw()
				await RenderingServer.frame_post_draw
				reference = pane.get_texture().get_image()
				for start in range(0,count,ROWS):
					prepare(job,tier,gender,start,count,look)
					surface.queue_redraw()
					await RenderingServer.frame_post_draw
					var atlas := pane.get_texture().get_image()
					if not atlas or atlas.is_empty(): quit(1); return
					if look==0 and start==10:
						atlas.save_png(dir.path_join("poses.png"))
					for row in rigs.size():
						combinations += 1
						var bow := rigs[row].kind=="bow"
						var two: bool = rigs[row].kind in HeroMotion.STRIKES or rigs[row].kind in HeroMotion.SINGLE
						var probes := held_probes if two else (bow_probes if bow else face_probes)
						for i in 30:
							var tile := Rect2i(i*CELL,row*CELL,CELL,CELL)
							if probes.size()==30:
								var eye: Vector2i = tile.position+probes[i]
								var ref := reference.get_pixel(eye.x,probes[i].y+(CELL*2 if two else (CELL if bow else 0)))
								if ref.a>0.98:
									eye_checks += 1
									var actual := atlas.get_pixelv(eye)
									if absf(actual.r-ref.r)+absf(actual.g-ref.g)+absf(actual.b-ref.b)>0.08:
										fail("eye obscured "+str([look,start+row,i,rigs[row].items]))
							var bounds := atlas.get_region(tile).get_used_rect()
							if not bounds.has_area() or not Rect2i(1,1,CELL-2,CELL-2).encloses(bounds):
								fail(str(look,"/",start+row,"/",i,": ",bounds," ",rigs[row].items))
							if i==0 and start+row==(look*53+15)%count:
								proof.blend_rect(atlas,tile,Vector2i(look%12,look/12)*CELL)
							rendered += 1
				look += 1
		if body_pairs: print("body look ",look," ",Time.get_ticks_msec())
		print(Jobs.IDS[job]," ",rendered," frames ",errors," errors")
		if OS.get_cmdline_user_args().has("quick"): break
	proof.save_png(dir.path_join("gear-left.png" if mirrored else "gear-grid.png"))
	print(checked_grips.size()," grips, ",eye_checks," eye probes")
	print(combinations," loadouts ",rendered," frames ",errors," errors")
	quit(1 if errors else 0)
