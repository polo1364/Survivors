extends "res://tests/gear_render.gd"
## Render every permitted primary and matching dual rank through actual nodes.
const W := 560
const H := 300
const WIDE := W+W-330
const COLUMNS := 4
const BATCH := 20
var views: Array[HeroView] = []
var players: Array[Player] = []
var count := 0
var shields := 0
var doubles := 0
var dir := ""
var variants := {}
var saved := {}
var inspect_shields := false
var sheet_list: FileAccess
var transforms := {}


class GuardProbe extends HeroMotion:
	var palm: Vector2
	var shoulder: Vector2
	var guard: Transform2D
	var blade: Transform2D
	var skull: Transform2D

	func part(c: CanvasItem, cell: int, tx: Transform2D, rect: Rect2, dark := false) -> void:
		if cell==2 and not dark:
			palm = tx*Vector2(3,48)
			shoulder = tx.origin
		super.part(c,cell,tx,rect,dark)

	func gear(c: CanvasItem, slot: int, tx: Transform2D, rect: Rect2) -> void:
		blade = tx*Transform2D(0,rect.size/256.0,0,rect.position)
		super.gear(c,slot,tx,rect)

	func face(c: CanvasItem, head: Transform2D) -> void:
		skull = head*Transform2D(0,Vector2(128,117)/192.0,0,Vector2(-64,-59))
		super.face(c,head)

	func draw_shield(c: CanvasItem, wrist: Vector2, action: String, n: int) -> void:
		guard = guard_transform(wrist,action,n)
		super.draw_shield(c,wrist,action,n)

	func matrix(t: Transform2D) -> Array:
		return [t.x.x,t.y.x,t.origin.x,t.x.y,t.y.y,t.origin.y]


func options(job: String, tier: int) -> Array:
	var list := []
	var bag := Inventory.new()
	for key in LegacyIds.GEAR:
		if not Advancement.data.weaponTypes.has(key) and LootData.BASE[LegacyIds.GEAR[key][0]].slot!="盾牌": continue
		var info: Dictionary = Advancement.data.bases[key]
		if info.saint and tier<2: continue
		for rank in (tier+1 if LegacyIds.RANKS.has(key) else 1):
			var id := str(bag.gear.size()+1)
			bag.gear[id] = LegacySave.equipment({"base":key,"rank":rank+1,"q":0})
	for key in LootData.BASE:
		if LootData.BASE[key].slot=="盾牌": bag.gear[key] = {"id":key}
	for id in bag.gear:
		bag.worn.clear()
		if not bag.equip(job,id,"武器"): continue
		list.append([bag.gear[id],{}])
		for other in bag.gear:
			if bag.can_equip(job,other,"盾牌"): list.append([bag.gear[id],bag.gear[other]])
	return list


func run() -> void:
	dir = OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(dir)
	var flags := OS.get_cmdline_user_args()
	inspect_shields = flags.has("shields")
	if inspect_shields: sheet_list = FileAccess.open(dir.path_join("sheets.tsv"),FileAccess.WRITE)
	pane.size = Vector2i(W*COLUMNS,H*(BATCH/COLUMNS))
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	for i in BATCH:
		var pos := Vector2(i%COLUMNS*W,i/COLUMNS*H)
		var ui := HeroView.new()
		if inspect_shields: ui.model = GuardProbe.new()
		ui.position = pos+Vector2(143,247)
		pane.add_child(ui)
		ui.set_process(false)
		views.append(ui)
		var p := Player.new()
		if inspect_shields: p.model = GuardProbe.new()
		p.position = pos+Vector2(444,226-Player.FEET_Y)
		p.show_status = false
		p.snapshot_control = true
		pane.add_child(p)
		p.set_physics_process(false)
		players.append(p)
	for job in Jobs.IDS:
		var args := OS.get_cmdline_user_args()
		if args.size()>(2 if inspect_shields else 1) and not flags.has("sample") and job not in args: continue
		var rows := []
		for tier in 3:
			for pair in options(job,tier):
				if inspect_shields and (pair[1].is_empty() or LootData.BASE[pair[1].id].slot!="盾牌"): continue
				if args.has("dual") and Inventory.weapon_type(pair[1])=="": continue
				for gender in ["m","f"]: rows.append([tier,gender,pair])
		if inspect_shields and flags.has("sample") and rows.size()>0:
			rows = [rows[0],rows[rows.size()/2],rows[-1]]
		for start in range(0,rows.size(),BATCH):
			await batch(job,rows.slice(start,start+BATCH))
		print(job," ",rows.size()," loadouts ",count," poses ",errors," errors")
	if inspect_shields:
		sheet_list.close()
		var log_file := FileAccess.open(dir.path_join("layers.json"),FileAccess.WRITE)
		log_file.store_string(JSON.stringify(transforms))
		log_file.close()
	print(variants.size()," variants, ",count," UI and battle poses, ",errors," errors")
	print(shields," shield pairs, ",doubles," dual pairs")
	quit(1 if errors or (OS.get_cmdline_user_args().size()==1 and variants.size()!=Advancement.data.grips.size()) else 0)


func batch(job: String, rows: Array) -> void:
	var idx := Jobs.IDS.find(job)
	var samples := {}
	var titles := {}
	var attacks := {}
	for i in BATCH:
		views[i].visible = i<rows.size()
		players[i].visible = i<rows.size()
		if i>=rows.size(): continue
		var tier: int = rows[i][0]
		var gender: String = rows[i][1]
		var bag := Inventory.new()
		for slot in 2:
			var item: Dictionary = rows[i][2][slot]
			if item.is_empty(): continue
			bag.gear[str(slot)] = item
			if not bag.equip(job,str(slot),LootData.SLOTS[slot]): fail(str(item))
		views[i].configure(idx,tier,gender,InventoryPanel.PREVIEW_HEIGHT,bag)
		var p := players[i]
		p.job_index = idx
		p.appearance = gender
		p.set_rank_art(tier,bag)
		var rig := views[i].model
		if rig.wear.is_empty() or rig.wear!=p.model.wear or rig.parts!=p.model.parts: fail("model mismatch")
		variants[rig.main_key] = true
		var stamp := rig.main_key
		if not bag.gear.has("1") and (rig.shield or p.model.shield): fail("stale shield")
		if bag.gear.has("1"):
			if LootData.BASE[bag.gear["1"].id].slot=="盾牌":
				shields += 1
				if rig.wear.size()!=1 or not rig.shield or rig.shield!=p.model.shield: fail("shield missing")
				stamp = rig.shield.resource_path.get_file().get_basename()
			else:
				doubles += 1
				if not rig.wear.has(1) or rig.shield or p.model.shield: fail("invalid secondary")
				stamp += "__"+rig.wear[1].resource_path.get_file().get_basename().trim_prefix("wpn_")
		if inspect_shields:
			var key := job+"_%05d"%shields
			sheet_list.store_line("\t".join([key,job,str(tier+1),gender,rig.main_key,stamp]))
			titles[i] = key
			samples[i] = Image.create_empty(WIDE*5,H*6,false,Image.FORMAT_RGBA8)
		elif not saved.has(stamp):
			titles[i] = stamp
			saved[stamp] = true
			samples[i] = Image.create_empty(W*4,H*2,false,Image.FORMAT_RGBA8)
	var step := 0
	for action in HeroMotion.POSES:
		for n in HeroMotion.POSES[action].size():
			for i in rows.size():
				views[i].action = action
				views[i].last = n
				views[i].queue_redraw()
				players[i].anim.action = action
				players[i].anim.time = (n+0.15)/HeroMotion.RATE[action]
				views[i].pose_time = players[i].anim.time
				players[i].is_dead = action=="death"
			for mirror in [false,true]:
				for i in rows.size():
					players[i].facing_left = mirror
					players[i].queue_redraw()
				await RenderingServer.frame_post_draw
				var pic := pane.get_texture().get_image()
				for i in rows.size():
					var pos := Vector2i(i%COLUMNS*W,i/COLUMNS*H)
					for rect in [Rect2i(pos,Vector2i(330,H)),Rect2i(pos+Vector2i(330,0),Vector2i(W-330,H))]:
						if mirror and rect.position==pos: continue
						var tile := pic.get_region(rect)
						if action=="attack":
							var key := [i,rect.position==pos,mirror]
							if not attacks.has(key): attacks[key] = {}
							var digest := hash(tile.get_data())
							# Whole-body frames hold a pose for several ticks.
							if attacks[key].has(digest) and not views[i].model.cast: fail(str(["repeated pose",job,views[i].model.main_key,n]))
							attacks[key][digest] = true
						var bounds := tile.get_used_rect()
						if bounds.size.y<20 or not Rect2i(Vector2i.ONE,rect.size-Vector2i(2,2)).encloses(bounds):
							fail(str([job,views[i].model.main_key,action,n,mirror,rect,bounds]))
						count += 1
					if inspect_shields:
						var ui := views[i].model as GuardProbe
						var battle := players[i].model as GuardProbe
						if not ui.guard.is_equal_approx(battle.guard) or not ui.blade.is_equal_approx(battle.blade) or not ui.skull.is_equal_approx(battle.skull):
							fail("UI/battle mismatch "+titles[i])
						if not ui.palm.is_equal_approx(ui.guard.origin) or ui.palm.distance_to(ui.shoulder)>73:
							fail("detached guard "+titles[i]+" "+action+str(n))
						var key := ui.main_key+":"+str(step)
						if not transforms.has(key):
							transforms[key] = [ui.matrix(ui.guard),ui.matrix(ui.blade),ui.matrix(ui.skull)]
						var dest := Vector2i(step%5*WIDE,step/5*H)
						if not mirror: samples[i].blit_rect(pic,Rect2i(pos,Vector2i(330,H)),dest)
						samples[i].blit_rect(pic,Rect2i(pos+Vector2i(330,0),Vector2i(W-330,H)),dest+Vector2i(W if mirror else 330,0))
					elif action=="attack" and mirror and samples.has(i):
						samples[i].blit_rect(pic,Rect2i(pos,Vector2i(W,H)),Vector2i(n%4*W,n/4*H))
			step += 1
	for i in samples:
		if inspect_shields:
			if samples[i].save_jpg(dir.path_join(titles[i]+".jpg"),0.94)!=OK: fail("sheet write")
			continue
		samples[i].save_png(dir.path_join(titles[i]+".png"))
