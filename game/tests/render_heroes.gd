extends SceneTree
## Render the same paper doll and grip data used in combat into 30-frame review sheets.
var failed := false
var rig := HeroMotion.new()
var cell := 400
var pane := SubViewport.new()
var surface := Node2D.new()


func _initialize() -> void:
	run.call_deferred()


func paint() -> void:
	var i := 0
	for action in ["idle","move","attack","death"]:
		for n in HeroMotion.POSES[action].size():
			var pos := Vector2(i%6*cell+184,(i/6)*cell+316)
			rig.frame(surface,action,n,pos,0.80)
			i += 1


func run() -> void:
	var args := OS.get_cmdline_user_args()
	if args.is_empty():
		quit(1)
		return
	var dir := args[0]
	DirAccess.make_dir_recursive_absolute(dir)
	pane.size = Vector2i(cell*6,cell*5)
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	surface.draw.connect(paint)
	var count := 0
	var gear_test := args.has("equipment")
	for job in Jobs.IDS.size():
		var cls := Advancement.cls(Jobs.IDS[job])
		if args.size()>1 and not args.has(cls): continue
		for tier in 3:
			for gender in ["m","f"]:
				if gear_test:
					var bag := Inventory.new()
					var items := ["iron_sword","buckler","leather_cap","goggles","mask","plate_armor","thick_cloak","travel_boots","ruby_ring","moonstone_ring"]
					if tier==1: items = ["oak_staff","rune_shield","saint_crown","earring","fang_mask","saint_plate","saint_mantle","swift_boots","moonstone_ring","ruby_ring"]
					if tier==2: items = ["katana","dagger"]
					items[0] = Advancement.data.jobs[cls].starter
					var rule: Dictionary = Advancement.data.classGear[cls]
					items[1] = items[0] if rule.has("dual") else "buckler"
					for i in items.size():
						var gear := LegacySave.equipment({"base":items[i],"q":0,"rank":1,"tier":1,"roll":1})
						bag.receive([gear],0)
						if i==1 and (not rule.shield or bag.main_type(Jobs.IDS[job]) in Advancement.data.twoHand): continue
						if not bag.equip(Jobs.IDS[job],str(bag.serial),LootData.SLOTS[i]):
							failed = true
							push_error(items[i])
					rig.setup(job,tier,gender,bag)
				else:
					rig.setup(job,tier,gender,null,true)
				surface.queue_redraw()
				await RenderingServer.frame_post_draw
				var image := pane.get_texture().get_image()
				var name := "%s_%s%d"%[cls,gender,tier+1]
				if not image or image.is_empty():
					quit(1)
					return
				var seen := {}
				for i in 30:
					var pose := image.get_region(Rect2i(i%6*cell,i/6*cell,cell,cell))
					var rect := pose.get_used_rect()
					if not Rect2i(1,1,cell-2,cell-2).encloses(rect) or not rect.has_area():
						failed = true
						push_error(str(name," cell ",i,": ",rect))
					seen[hash(pose.get_data())] = true
				if seen.size()!=30:
					failed = true
					push_error(str(name,": ",seen.size()," unique frames"))
				if image.save_png(dir.path_join(name+".png"))!=OK:
					quit(1)
					return
				count += 1
		print("Rendered ",count)
	quit(1 if failed or not count else 0)
