extends SceneTree
## Compare all of the stored obstacle bases with their native player/chest/enemy clearances.
var checks := 0
var failures := 0


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error(label)


func run() -> void:
	var save: SaveStore = root.get_node("SaveData")
	save.reset()
	change_scene_to_file("res://scenes/main.tscn")
	await scene_changed
	var player: Player = current_scene.player
	var terrain := player.terrain
	var count := 0
	var closest := Rect2(Vector2(9999,9999),Vector2.ONE)
	for list in terrain.solids.values():
		for base: Rect2 in list:
			count += 1
			if base.position.length()<closest.position.length(): closest = base
			for r in [12.0,30.0,8.4]:
				var pos := terrain.chest_position(base.position) if r==30 else terrain.resolve(base.position,r,Vector2.ZERO,2)
				if r==30: check(maxf(absf(pos.x),absf(pos.y))<=3176,"chest inside")
				check(((pos-base.position)/(base.size+Vector2.ONE*r)).length()>=0.9999,"solid %s r=%s"%[base,r])
	check(count==265,"base count")
	for i in range(1,7):
		for def in terrain.layout.props.values():
			var path: String = def.file if i==1 else def.file.replace("map_","map%d_"%i)
			check(SpriteLibrary.texture("battle/"+path)!=null,path)
		for name in terrain.layout.decals.values():
			var path: String = name if i==1 else name.replace("map_","map%d_"%i)
			check(SpriteLibrary.texture("battle/"+path)!=null,path)
	for name in StageEvents.ART.values()+["scale_shadow","pillar","bonepost","needle","shard","mistbolt","boneshard","blightshot"]:
		check(SpriteLibrary.texture("battle/fx_"+name+".webp")!=null,name)
	var chest: Pickup = current_scene.pickups.spawn_chest(closest.position,true)
	check(chest.position.distance_to(closest.position)>30,"chest clearance")
	player.position = closest.position
	player.set_move_target(closest.position)
	terrain.move_player(player,Vector2.RIGHT,0.016)
	check(player.move_target==null and player.position.distance_to(closest.position)>12,"invalid click cancelled")
	player.position = Vector2.ZERO
	var manager: EnemyManager = current_scene.enemies
	manager.spawning_enabled = false
	var mob := manager.spawn_at(closest.position,"mossball")
	var boss := manager.spawn_at(closest.position,"horn_king")
	manager._physics_process(0.0)
	check(mob.position.distance_to(closest.position)>8,"enemy blocked")
	check(boss.position.is_equal_approx(closest.position),"boss crosses props")
	print("terrain checks ",checks," failures ",failures)
	quit(1 if failures else 0)
