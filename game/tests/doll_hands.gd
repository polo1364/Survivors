extends SceneTree
## Check sub-frame grip alignment and skill origins on the rendered rig.
## Optional output folder after -- stores the equipment review sheets.
class Probe extends HeroMotion:
	var wrists := []
	var points := []
	var grips := []
	var strike := true

	func part(c: CanvasItem, cell: int, tx: Transform2D, rect: Rect2, dark := false) -> void:
		if cell==2: wrists.append(tx*Vector2(3,48))
		super.part(c,cell,tx,rect,dark)

	func gear(c: CanvasItem, slot: int, tx: Transform2D, rect: Rect2) -> void:
		grips.append(tx.origin)
		var tip: Array = tips[slot]
		points.append(tx*(rect.position+Vector2(tip[0],tip[1])*rect.size/256.0))
		super.gear(c,slot,tx,rect)

	func cast_frame(c: CanvasItem, action: String, step: int, feet: Vector2, size: float, flip: bool, tint: Color) -> void:
		var hand: Array = cast[action][step]
		wrists.append(Vector2(hand[0],hand[1]))
		if shield or cast.has("pair") or cast.has("bow"): wrists.append(Vector2(hand[3],hand[4]))
		strike = step==3
		super.cast_frame(c,action,step,feet,size,flip,tint)

	func cast_item(c: CanvasItem, art: Texture2D, tx: Transform2D, rect: Rect2, cut := 0.0) -> void:
		grips.append(tx.origin)
		if art!=shield:
			var tip: Array = tips[0 if tips.has(0) else 1]
			points.append(tx*(rect.position+Vector2(tip[0],tip[1])*rect.size/256.0))
		super.cast_item(c,art,tx,rect,cut)

	func draw_shield(c: CanvasItem, wrist: Vector2, action: String, n: int) -> void:
		if shield: grips.append(guard_transform(wrist,action,n).origin)
		super.draw_shield(c,wrist,action,n)


var rig := Probe.new()
var surface := Node2D.new()
var errors := 0
var checks := 0
var mirrored := false


func _initialize() -> void:
	run.call_deferred()


func paint() -> void:
	for i in 20:
		rig.wrists.clear()
		rig.points.clear()
		rig.grips.clear()
		var t := i/60.0
		rig.draw(surface,"attack",t,Vector2(144+i%5*288,170+i/5*216),0.56,mirrored)
		var tip := rig.timed_attack_point(t,false)
		var ok := false
		for p: Vector2 in rig.points:
			if p.distance_to(tip)<0.02: ok = true
		if rig.kind=="bow":
			ok = rig.wrists.has(rig.draw_hand) or rig.wrists.any(func(w: Vector2): return w.distance_to(rig.draw_hand)<0.02)
		# The slash sits on the strike frame of whole-body art.
		if rig.cast and not rig.strike: ok = true
		if rig.shield and (not rig.cast or rig.strike) and rig.wrists.back().distance_to(rig.timed_attack_point(t,true))>0.02: ok = false
		for point: Vector2 in rig.grips:
			if not rig.wrists.has(point): ok = false
		if not ok:
			if errors<4: push_error(str(rig.main_key," ",i," ",tip," ",rig.points))
			errors+=1
		checks+=1


func run() -> void:
	var args := OS.get_cmdline_user_args()
	var dir := args[0] if args.size() else ""
	if dir!="": DirAccess.make_dir_recursive_absolute(dir)
	var pane := SubViewport.new()
	pane.size = Vector2i(1440,864)
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(surface)
	surface.draw.connect(paint)
	var list := []
	for base in LegacyIds.GEAR:
		var guard: bool = LootData.BASE[LegacyIds.GEAR[base][0]].slot=="盾牌"
		if not guard and not Advancement.data.weaponTypes.has(base): continue
		for rank in (3 if LegacyIds.RANKS.has(base) else 1):
			var item := LegacySave.equipment({"base":base,"rank":rank+1,"q":0})
			var sword := LegacySave.equipment({"base":"iron_sword","q":0})
			var spear := LegacySave.equipment({"base":"spear","q":0})
			var mace := LegacySave.equipment({"base":"mace","q":0})
			var main := spear if base=="bastion_lance_shield" else mace if base=="dawn_hammer_shield" else sword
			# 套裝的盾只有該職業能裝，配同一套的武器。
			for set_data: Dictionary in Advancement.data.classSets.values():
				if set_data.pieces.any(func(piece: Array): return piece[0]==base):
					main = LegacySave.equipment({"base":set_data.pieces[0][0],"q":0})
			list.append([main if guard else item,item if guard else {}])
	for pair in [["dagger","stiletto"],["shuriken","sickle"],["dagger","shuriken"]]:
		list.append([LegacySave.equipment({"base":pair[0],"q":0}),LegacySave.equipment({"base":pair[1],"rank":3,"q":0})])
	var records := []
	var weapons := {}
	var shields := {}
	for pair in list:
		var bag := Inventory.new()
		bag.gear["main"] = pair[0]
		bag.gear["off"] = pair[1]
		var found := false
		for job in Jobs.IDS:
			if not bag.equip(job,"main","武器"): continue
			if not pair[1].is_empty() and not bag.equip(job,"off","盾牌"): continue
			rig.setup(Jobs.IDS.find(job),2,"f" if records.size()%2 else "m",bag)
			found = true
			break
		if not found:
			push_error(str("No rig for ",pair[0].legacy_base,pair[1].get("legacy_base")))
			errors+=1
			continue
		weapons[rig.main_key] = true
		if rig.shield:
			shields[rig.shield.resource_path] = true
			if not rig.shield.resource_path.contains("/guards/"): errors+=1
		var names := [LootData.base_name(pair[0])]
		if not pair[1].is_empty(): names.append(LootData.base_name(pair[1]))
		records.append([names,rig.kind,rig.shield!=null])
		for flip in [false,true]:
			mirrored = flip
			surface.queue_redraw()
			await RenderingServer.frame_post_draw
			if dir!="" and not flip:
				var image := pane.get_texture().get_image()
				if image.save_webp(dir.path_join(str(records.size())+".webp"),true,0.92)!=OK: errors+=1
	if dir!="":
		var f := FileAccess.open(dir.path_join("items.json"),FileAccess.WRITE)
		f.store_string(JSON.stringify(records))
		f.close()
	print(weapons.size()," weapons / ",shields.size()," guards / ",checks," poses / ",errors," errors")
	quit(1 if errors or weapons.size()!=Advancement.data.grips.size() or shields.size()!=26 else 0)
