extends SceneTree
## --headless --fixed-fps 60 --path . -s res://tests/stages_test.gd
## 顯示模式可在 -- 後加截圖資料夾。只讀寫獨立測試檔。
var failures := 0
var checks := 0
var seen := {}
var moves := {}
var save: SaveStore
var m: Node
var manager: EnemyManager


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error(label)


func shot(label: String) -> void:
	await process_frame
	await process_frame
	if OS.get_cmdline_user_args().is_empty() or DisplayServer.get_name()=="headless": return
	await RenderingServer.frame_post_draw
	var file := OS.get_cmdline_user_args()[0].path_join(label+".png")
	check(root.get_texture().get_image().save_png(file)==OK,file)


func run() -> void:
	save = root.get_node("SaveData")
	save.path = "user://stage_campaign_test.json"
	save.reset()
	# 本測試直接操作 EnemyManager。避免城鎮發放進階裝備後改走 AdvancedBattle。
	save.inventory.starters[save.selected_job] = true
	set_meta("basic_attack_off",true)
	check(save.stage_open(1) and not save.stage_open(2) and not save.stage_open(7),"初始解鎖")
	for number in range(1,7):
		change_scene_to_file("res://scenes/town.tscn")
		await scene_changed
		var town := current_scene
		town.talk_to(town.npcs[0])
		for i in number-1: town.select_destination(1)
		check(town.destination_index==number-1,"選關")
		if number==1:
			town.depart(5)
			await process_frame
			check(current_scene==town,"未解鎖不能出發")
		if number in [1,6]: await shot("town%d"%number)
		town.depart(number-1)
		await scene_changed
		m = current_scene
		manager = m.enemies
		manager.set_physics_process(false)
		manager.spawning_enabled = false
		manager.rng.seed = 1900+number
		m.player.invulnerable_time = 9999
		m.pickups.set_physics_process(false)
		var stage := manager.stage
		check_waves(stage)
		check(stage.number==number and m.get_node("Ground").texture_file==stage.ground,"目的地")
		check(manager.schedule.size()==3 and stage.countdown(0,true)==stage.boss_time,"時間表")
		check(stage.available(0)==[stage.kinds[0]] and stage.available(stage.boss_time*0.8).size()==6,"生成進度")
		for i in 6:
			var e := manager.spawn_at(Vector2.from_angle(i*TAU/6)*242,stage.kinds[i])
			verify_enemy(e,i)
			if e.kind=="growth": e.position = Vector2(100,-105)
			e.special_left = 0
		if number in [3,4]:
			manager.enemies[0].position = manager.enemies[5].position+Vector2(60,0)
			manager.enemies[0].hp *= 0.5
		var elite := manager._spawn_elite()
		check(elite.kind in stage.kinds and elite.is_elite,"精英")
		manager._physics_process(0.016)
		if number==2:
			var drill := manager.enemies[5]
			check(drill.burrowed and not manager.get_in_radius(drill.position,100).has(drill),"鑽地不能鎖定")
			manager.events.tick(1.0)
			check(not drill.burrowed and drill.position.distance_to(m.player.position)<90,"鑽出")
		if number==3:
			check(manager.enemies[0].haste_left>0 or manager.enemies[4].haste_left>0,"共鳴加速")
			manager.elapsed = 12
			var before: Vector2 = m.player.position
			manager._physics_process(0.1)
			check(before!=m.player.position,"強風")
		if number==4:
			check(manager.enemies[0].hp>manager.enemies[0].max_hp*0.5,"輸血回復")
		if number==6:
			manager.elapsed = 5
			manager._physics_process(0.016)
			check(manager.enemies[0].haste_left>0,"心跳加速")
		manager._explode(manager.enemies[4])
		if number in [2,5]: check(not m.projectiles.enemy_shots.is_empty(),"爆裂彈")
		if number==4: check(manager.events.zones.any(func(z):return z.kind=="酸液"),"酸液")
		if number==5:
			manager.damage_enemy(manager.enemies[4],1e8,false)
			check(manager.events.zones.any(func(z):return z.kind=="骨刺"),"骨刺")
		for index in 3:
			await boss_test(number,index)
		check(m.cleared and m.game_over and number in save.cleared_stages,"過關")
		check(save.load_file() and number in save.cleared_stages,"讀回通關紀錄")
		if number<6: check(save.stage_open(number+1),"解鎖下一關")
		print("stage ",number," ",stage.title," cleared")
		paused = false
	check(seen.size()==54,"6 × 9 種敵人")
	check(moves.size()==25,"五關各四招及第一關五招")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save.path))
	print("checks ",checks," failures ",failures," enemies ",seen.size()," moves ",moves.size())
	quit(failures)


func check_waves(stage: StageData) -> void:
	var wave := EnemyManager.new()
	wave.stage = stage
	wave.schedule = stage.schedule
	wave.player = manager.player
	wave.projectiles = manager.projectiles
	wave.bounds = manager.bounds
	wave.rng = RandomNumberGenerator.new()
	wave.rng.seed = 2026
	m.add_child(wave)
	wave.set_physics_process(false)
	wave.next_elite_time = 9999
	wave.next_boss_index = 2
	var kinds := {}
	for fraction in [0.0,0.11,0.26,0.46,0.66,0.86]:
		wave.elapsed = stage.boss_time*fraction
		wave._spawn_timer = 0
		wave._physics_process(0.016)
		var count := GameData.spawn_target(wave.elapsed,stage.boss_time)
		check(wave.enemies.size()==count,"波次數量")
		var allowed := stage.available(wave.elapsed)
		var counts := {}
		for e in wave.enemies:
			kinds[e.kind] = true
			counts[e.archetype] = counts.get(e.archetype,0)+1
		check(kinds.keys().all(func(k):return k in allowed),"波次種類")
		for key in ["heavy","shooter"]:
			check(counts.get(key,0)<=int(count*GameData.CAPPED_ARCHETYPE_SHARE),"波次比例 "+key)
	check(kinds.size()==6,"六種小怪自然生成")
	wave.elapsed = stage.boss_time
	wave._spawn_timer = 0
	wave.next_elite_time = 0
	wave._physics_process(0.016)
	check(wave.boss_arrived and wave.elites_spawned==0,"出王不生精英")
	for i in 3: wave.damage_enemy(wave.enemies[0],1e9,false)
	var left := wave.enemies.size()
	wave._physics_process(0.016)
	check(wave.enemies.size()==left,"出王後不補怪")
	wave.free()
	m.player.position = Vector2.ZERO


func verify_enemy(e: Enemy, index: int) -> void:
	var stage := manager.stage
	var entry: Array = StageData.PAGES[stage.number-1][2][index]
	check(e.display_name==entry[0],entry[0])
	seen[e.kind] = true
	if stage.number>1:
		check(e.stage_art!=null and e.stage_art.get_size()==Vector2(1024,256),e.kind+" 圖片")
	var base := GameData.enemy_def(StageData.BASE[index])
	check(is_equal_approx(e.damage,base.damage*stage.damage_scale),"傷害 "+e.kind)
	check(is_equal_approx(e.max_hp,base.hp*StageData.HP[stage.number-1]),"生命 "+e.kind)


func boss_test(number: int, index: int) -> void:
	var entry := manager.schedule[index]
	manager.elapsed = entry.time
	m.elapsed = entry.time
	manager.spawning_enabled = true
	manager._spawn_timer = 1
	manager.next_elite_time = 9999
	manager._physics_process(0.016)
	manager.spawning_enabled = false
	var boss := manager.current_boss()
	check(boss!=null and boss.kind==entry.kind,"頭目出場")
	if not boss: return
	verify_enemy(boss,6+index)
	check(manager.boss_arrived==(index==2),"最終首領停止補怪")
	for move in boss.moves:
		moves[boss.kind+move] = true
		boss.position = Vector2(200,-35)
		m.player.position = Vector2.ZERO
		for other in boss.moves: boss.move_timers[other] = 99
		boss.move_timers[move] = 0
		manager._physics_process(0.016)
		if number>1:
			check(boss.boss_state!="idle","招式 "+move)
		for f in 55:
			manager._physics_process(0.016)
		await shot("stage%d_%s"%[number,move])
		check(m.hud._boss_name.text.contains(boss.display_name),"首領條")
		if move=="心跳":
			var events := manager.events
			var z: StageEvents.Zone = events.zones.filter(func(a):return a.kind=="心跳")[0]
			m.player.stats.bonus.dodge_rate = -1
			m.player.invulnerable_time = 0
			events.zones.clear()
			events.zones.append(z)
			m.player.position = z.center+Vector2(160,0)
			var hp: float = m.player.hp
			events.tick(0.016)
			check(z.age<0 and m.player.hp==hp,"預警不傷人")
			m.player.position = z.center
			events.tick(-z.age+0.01)
			check(m.player.hp==hp,"安全區")
			m.player.position += Vector2(160,0)
			m.player.stats.bonus.max_hp += 500
			m.player.hp += 500
			events.tick(0.016)
			check(m.player.hp<hp+500,"安全區外傷害")
			m.player.invulnerable_time = 9999
		for f in 251: manager._physics_process(0.016)
		check(boss.boss_state=="idle","出招後恢復 "+move)
	var chest_count: int = m.pickups.chests.size()
	boss.hp = 1
	m.basic.hit(boss)
	if index<2:
		check(not m.cleared and m.pickups.chests.size()==chest_count+1,"小王寶箱")
	else:
		check(m.cleared and manager.boss_arrived,"擊殺最終首領")
