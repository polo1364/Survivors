extends "res://tests/gear_render.gd"
## A complete loadout and its weapons and shield alone must have identical pixels.
## Each non-weapon slot visits every option on each of the 90 looks.
func run() -> void:
	for slot in LootData.SLOTS: slots.append([{}])
	for key in LegacyIds.GEAR:
		for rank in (3 if LegacyIds.RANKS.has(key) else 1):
			add(LegacySave.equipment({"base":key,"q":0,"rank":rank+1}))
	for id in LootData.BASE: add({"type":"gear","id":id})
	pane.size = Vector2i(CELL*30,CELL*ROWS)
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	surface.draw.connect(paint)
	var samples := 0
	for look in 90:
		var job: String = Jobs.IDS[look/6]
		var only := OS.get_cmdline_user_args()
		if only.size() and Advancement.cls(job) not in only: continue
		var count := 0
		for i in range(2,10): count = maxi(count,slots[i].size())
		for start in range(0,count,ROWS):
			var dressed: Array[HeroMotion] = []
			var controls: Array[HeroMotion] = []
			for k in range(start,mini(count,start+ROWS)):
				var bag := Inventory.new()
				for i in 10:
					var idx: int = k%slots[i].size()
					if i==0: idx = (k+look)%slots[i].size()
					if i==1: idx = (k+look*3)%slots[i].size()
					var g: Dictionary = slots[i][idx]
					if g.is_empty(): continue
					bag.gear[str(i)] = g
					if not bag.can_equip(job,str(i),LootData.SLOTS[i]): continue
					if not bag.equip(job,str(i),LootData.SLOTS[i]): fail("equip "+str(i))
				var full := HeroMotion.new()
				full.setup(look/6,(look/2)%3,"mf"[look%2],bag)
				dressed.append(full)
				for uid in bag.worn.get(job,{}).values():
					if int(uid)>=2:
						bag.worn[job].erase(LootData.SLOTS[int(uid)])
				var control := HeroMotion.new()
				control.setup(look/6,(look/2)%3,"mf"[look%2],bag)
				controls.append(control)
			for flip in [false,true]:
				mirrored = flip
				# Compare identical viewport coordinates to avoid raster rounding.
				rigs = dressed
				surface.queue_redraw()
				await RenderingServer.frame_post_draw
				var ref := pane.get_texture().get_image()
				rigs = controls
				surface.queue_redraw()
				await RenderingServer.frame_post_draw
				var atlas := pane.get_texture().get_image()
				if not atlas or atlas.is_empty(): quit(1); return
				for row in rigs.size():
					var a := ref.get_region(Rect2i(0,row*CELL,CELL*30,CELL))
					var b := atlas.get_region(Rect2i(0,row*CELL,CELL*30,CELL))
					if a.get_used_rect().size.x<CELL*29 or a.get_data()!=b.get_data():
						fail("non-weapon pixels "+str([look,start,row,flip]))
					samples += 30
		if look%6==5: print(job," ",samples," comparisons ",errors," errors")
	quit(1 if errors else 0)
