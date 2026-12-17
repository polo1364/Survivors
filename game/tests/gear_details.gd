extends "res://tests/gear_render.gd"
const SIDE := 336
const FEET := Vector2(148,252)
const SCALE := 0.65
var clip := "idle"
var start_frame := 0
var gear_ids := [
	["saint_blade","buckler","helm","earring","straw","plate_armor","thick_cloak","iron_greaves","ruby_ring","moonstone_ring"],
	["bow","","wizard_hat","goggles","mask","silk_robe","wool_scarf","sandals","moonstone_ring","ruby_ring"],
	["oak_staff","","headband","hairpin","straw","plate_armor","night_cloak","cloth_shoes","clover_necklace","war_band"],
	["dagger","dagger","helm","earring","mask","plate_armor","mage_mantle","hunter_boots","hero_badge","swift_charm"]
]

func paint() -> void:
	for row in rigs.size():
		var rig := rigs[row]
		for column in 4:
			var pos := Vector2(SIDE*column,SIDE*row)+FEET
			if clip!="death":
				surface.draw_line(pos-Vector2(110,0),pos+Vector2(110,0),Color("#b59f7e"),1)
			rig.frame(surface,clip,start_frame+column,pos,SCALE,row%2==1)

func run() -> void:
	var dir := OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(dir)
	pane.size = Vector2i(SIDE*4,SIDE*4)
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	surface.draw.connect(paint)
	for row in gear_ids.size():
		var job := [0,7,9,5][row] as int
		var bag := Inventory.new()
		for i in 10:
			var item: String = gear_ids[row][i]
			if item=="": continue
			if item not in LegacyIds.GEAR:
				fail(item)
				continue
			var g := LegacySave.equipment({"base":item,"q":0,"rank":1})
			bag.gear[str(i)] = g
			if not bag.equip(Jobs.IDS[job],str(i),LootData.SLOTS[i]): fail(item)
		var rig := HeroMotion.new()
		rig.setup(job,row%3,"mf"[row%2],bag)
		rigs.append(rig)
	for action in HeroMotion.POSES:
		clip = action
		for n in [0,HeroMotion.POSES[action].size()-4]:
			start_frame = n
			surface.queue_redraw()
			await RenderingServer.frame_post_draw
			var image := pane.get_texture().get_image()
			if image.is_empty(): quit(1); return
			image.save_png(dir.path_join("%s%d.png"%[action,n]))
	await check_nodes(dir)
	print("detail ",errors," errors")
	quit(1 if errors else 0)


# Render through the UI and battle entry points with the same inventory.
func check_nodes(dir: String) -> void:
	pane.size = Vector2i(3*540,2*320)
	surface.visible = false
	var avatars: Array[HeroView] = []
	var players: Array[Player] = []
	for i in 6:
		var pos := Vector2(i%3*540,i/3*320)
		var view := HeroView.new()
		view.position = pos+Vector2(166,220)
		pane.add_child(view)
		view.set_process(false)
		avatars.append(view)
		var player := Player.new()
		player.position = pos+Vector2(425,220-Player.FEET_Y)
		player.show_status = false
		player.snapshot_control = true
		pane.add_child(player)
		player.set_physics_process(false)
		players.append(player)
	var pairs := 0
	for job in Jobs.IDS.size():
		for i in 6:
			var bag := Inventory.new()
			var loadout: Array = gear_ids[(job+i)%gear_ids.size()].duplicate()
			var cls := Advancement.cls(Jobs.IDS[job])
			var rule: Dictionary = Advancement.data.classGear[cls]
			loadout[0] = Advancement.data.jobs[cls].starter
			var two: bool = Advancement.data.weaponTypes[loadout[0]] in Advancement.data.twoHand
			loadout[1] = loadout[0] if rule.has("dual") else ("buckler" if rule.shield and not two else "")
			for slot in 10:
				var item: String = loadout[slot]
				if item=="": continue
				var rank := 1+i/2 if LegacyIds.RANKS.has(item) else 1
				bag.gear[str(slot)] = LegacySave.equipment({"base":item,"q":0,"rank":rank})
				if not bag.equip(Jobs.IDS[job],str(slot),LootData.SLOTS[slot]): fail(item)
			avatars[i].configure(job,i/2,"mf"[i%2],InventoryPanel.PREVIEW_HEIGHT,bag)
			var p := players[i]
			p.job_index = job
			p.appearance = "mf"[i%2]
			p.facing_left = i%2==1
			p.set_rank_art(i/2,bag)
			var model := avatars[i].model
			var expected := 2 if rule.has("dual") else 1
			if bag.worn[Jobs.IDS[job]].size()!=(9 if loadout[1]=="" else 10): fail("lost equipment")
			if model.parts!=p.model.parts or model.wear.size()!=expected or model.wear!=p.model.wear or model.grip!=p.model.grip:
				fail("UI/battle model mismatch "+str([job,i]))
		for action in HeroMotion.POSES:
			for n in HeroMotion.POSES[action].size():
				for i in 6:
					avatars[i].action = action
					avatars[i].last = n
					avatars[i].queue_redraw()
					var p := players[i]
					p.anim.action = action
					p.anim.time = (n+0.1)/HeroMotion.RATE[action]
					p.is_dead = action=="death"
					p.queue_redraw()
				await RenderingServer.frame_post_draw
				var pic := pane.get_texture().get_image()
				if pic==null or pic.is_empty(): fail("no capture"); return
				if action=="attack" and n==4: pic.save_png(dir.path_join(Jobs.IDS[job]+".png"))
				for i in 6:
					var pos := Vector2i(i%3*540,i/3*320)
					for region in [Rect2i(pos,Vector2i(330,320)),Rect2i(pos+Vector2i(330,0),Vector2i(210,320))]:
						var bounds := pic.get_region(region).get_used_rect()
						if bounds.size.y<20 or not Rect2i(Vector2i.ONE,region.size-Vector2i(2,2)).encloses(bounds):
							fail("cropped or empty "+str([job,i,action,n,bounds]))
					pairs += 1
		print(Jobs.IDS[job]," ",pairs," UI/battle pairs ",errors," errors")
