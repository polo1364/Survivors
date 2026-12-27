extends SceneTree
## godot --headless --fixed-fps 60 --path . -s res://tests/loot_test.gd
var failures := 0
var checks := 0
var save: SaveStore
var rng := RandomNumberGenerator.new()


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


func tables() -> void:
	var enemy := Enemy.new()
	var cards := {}
	var pets := {}
	for stage in range(1,7):
		var data := StageData.new(stage)
		for i in 9:
			var id := data.kinds[i]
			enemy.setup(id,0,false,data.definition(id))
			var forced := LootData.roll(stage,enemy,20000,rng)
			var types := {}
			for drop in forced:
				types[drop.type] = drop
				check(LootData.icon(drop)!=null,"圖示 "+drop.id)
			check(types.gear.stage==stage and types.stone.id==LootData.stone_id(stage),"裝備和材料階級")
			if i in [6,7]:
				check(types.size()==2 and types.stone.count==1,"小王只掉裝備和石")
				continue
			check(types.card.id==id,"對應卡片 "+id)
			cards[id] = true
			check(types.has("egg")==LootData.PETS.has(id),"蛋來源 "+id)
			if types.has("egg"):
				pets[id] = true
				check(types.egg.id==id and LootData.icon({"type":"pet","id":id})!=null,"寵物 "+id)
			if i==8:
				var guaranteed := LootData.roll(stage,enemy,0,rng)
				check(guaranteed[0].q>=2 and guaranteed[1].count==3,"首領保底")
			else:
				check(LootData.roll(stage,enemy,0,rng).is_empty(),"一般無保底")
				enemy.is_elite = true
				check(LootData.roll(stage,enemy,0,rng).size()==1,"精英保底石")
	enemy.free()
	check(cards.size()==42 and pets.size()==24,"卡片與蛋涵蓋")
	var bag := Inventory.new()
	for base in LootData.BASE:
		for q in 6:
			var g := LootData.make_gear(base,6,q,rng)
			check(LootData.icon(g)!=null and bag.valid_gear(g),"裝備 "+base)
			check(LootData.gear_stats(g).size()==1+int(q>0)+int(q>=3),"詞條")
			bag.receive([g],0)
			var slot: String = LootData.BASE[base].slot
			var owner: String = {"oak_staff":"mage","bow":"ranger"}.get(base,"swordsman")
			check(bag.equip(owner,str(bag.serial),slot),"穿戴 "+base)
			bag.apply(owner,CharacterStats.new())
	check(bag.equip("swordsman","143","飾品Ⅱ") and bag.worn.swordsman.size()==10,"十部位")
	for id in cards:
		bag.receive([{"type":"card","id":id}],0)
		check(bag.socket("144",id),"插卡 "+id)
		var stats := CharacterStats.new()
		bag.apply("swordsman",stats)
		check(bag.unsocket("144",id),"拆卡 "+id)
	for id in pets:
		bag.receive([{"type":"egg","id":id}],0)
		bag.active = id
		bag.apply("mage",CharacterStats.new())
		check(bag.pet_level(id)==1 and bag.receive([{"type":"egg","id":id}],18000).gold==200 and bag.pet_level(id)==5,"親密度與重複蛋")
	for uid in bag.worn.swordsman.values().slice(0,4):
		bag.receive([{"type":"card","id":"mossball"}],0)
		check(bag.socket(uid,"mossball"),"重複卡")
	var bare := Inventory.new()
	bare.restore(bag.snapshot().duplicate(true))
	for uid in bare.gear: bare.gear[uid].cards.clear()
	check(is_equal_approx(bag.bonuses("swordsman").max_hp-bare.bonuses("swordsman").max_hp,45),"三張上限")
	check(not bag.in_use("1") and bag.dismantle("144")==0,"穿戴保護")
	var vault := Inventory.new()
	for n in 2: vault.receive([LegacySave.equipment({"base":Advancement.data.jobs[Advancement.cls("swordsman")].starter,"q":0,"tier":1,"roll":1.0})],0)
	vault.set_lock("1",true)
	check(vault.dismantle("1")==0 and vault.gear.has("1"),"上鎖後不能單件分解")
	check(vault.junk("swordsman",[0,1,2,3,4,5],false,false).gear==["2"],"大量分解跳過上鎖的")
	var copy := Inventory.new()
	copy.restore(JSON.parse_string(JSON.stringify(vault.snapshot())))
	check(copy.locked("1") and not copy.locked("2"),"鎖定跟著存檔，沒有這個欄位的當作沒上鎖")
	copy.set_lock("1",false)
	check(copy.dismantle("1")>0,"解鎖後可以分解")
	bag.stones["高階"] = 20
	for i in 10: check(bag.refine("144",500,0)==50*(i+1),"精煉成本")
	check(bag.refine("144",500,0)==0 and bag.gear["144"].plus==10,"精煉上限")
	bag.gear["144"].plus = 5
	bag.refine("144",500,0.99)
	bag.refine("144",500,0.99)
	check(bag.gear["144"].plus==4,"精煉失敗保底")
	for i in 57: bag.receive([LootData.make_gear("bow",1,0,rng)],0)
	check(bag.reserve.size()==1 and bag.gear.size()==200,"滿包暫存")
	check(bag.dismantle("1")==60 and bag.gear.size()==200 and bag.reserve.is_empty(),"分解補入")


func click(control: Control) -> void:
	await process_frame
	for down in [true,false]:
		var event := InputEventMouseButton.new()
		event.position = control.get_global_rect().get_center()
		event.button_index = MOUSE_BUTTON_LEFT
		event.pressed = down
		root.push_input(event,true)
		await process_frame


func press(panel: InventoryPanel, text: String) -> void:
	for b in panel.board.get_children():
		if b is Button and b.text.begins_with(text):
			await click(b)
			return
	check(false,"缺按鈕 "+text)


func run() -> void:
	create_timer(90,true,false,true).timeout.connect(func(): quit(99))
	rng.seed = 192
	save = root.get_node("SaveData")
	save.path = "user://loot_system_test.json"
	save.from_dict({"gold":1234,"cleared_stages":[1]})
	check(save.gold==1234 and save.inventory.gear.is_empty() and save.stage_open(2),"舊存檔")
	tables()
	set_meta("basic_attack_off",true)
	for number in range(1,7):
		save.destination = number
		change_scene_to_file("res://scenes/main.tscn")
		await scene_changed
		var m := current_scene
		# 找出正常機率下會掉卡片和蛋的首領種子，走真實死亡訊號和結算。
		var boss: Enemy = m.enemies.spawn_boss(m.stage.kinds[8])
		var rate: float = 1.0+m.player.stats.drop_rate()
		for seed_number in 10000:
			rng.seed = seed_number
			if LootData.roll(number,boss,rate,rng).size()==4:
				m.permanent_rng.seed = seed_number
				break
		m.enemies.damage_enemy(boss,1e9,false)
		check(m.cleared and m.settlement.loot.gear==1 and m.settlement.loot.stone==3,"擊殺結算")
		m._settle()
		check(save.inventory.pets.has(boss.kind) and save.inventory.cards.has(boss.kind),"首領卡與蛋直接結算")
		check(save.load_file() and save.inventory.gear.size()==number and save.inventory.gear[str(number)].stage==number,"不重複結算")
		paused = false
	save.reset()
	save.gold = 800
	var bag := save.inventory
	for base in ["bow","wizard_hat","mail","holy_shield","cape","sprint_boots","ruby_ring","iron_sword"]:
		if base in LootData.BASE: bag.receive([LootData.make_gear(base,3,4,rng)],0)
	var uid := str(bag.serial)
	bag.stones["中階"] = 7
	for id in ["heart_blight","horn_king","mossball","scale_reaper","wind_queen","growth","spine_archbishop"]:
		bag.receive([{"type":"card","id":id},{"type":"egg","id":id}],0)
	change_scene_to_file("res://scenes/town.tscn")
	await scene_changed
	var town := current_scene
	town.talk_to(town.npcs[1])
	await click(town._service)
	var panel: InventoryPanel = town._panels.gear
	# 進城鎮時會配發並穿上起始武器，它排在最前面。
	check(panel.visible and panel.selected==bag.worn.swordsman["武器"] and panel.selected!=uid,"鐵匠開背包")
	panel.select(uid)
	await press(panel,"穿戴")
	await press(panel,"精煉")
	check(bag.gear[uid].plus==1 and save.gold==750,"精煉")
	await press(panel,"＋ 插卡")
	await shot("inventory_cards")
	await press(panel,"插入卡片")
	check(bag.gear[uid].cards==["heart_blight"],"插卡")
	await shot("inventory_gear")
	await press(panel,"關閉")
	town.talk_to(town.npcs[2])
	town.open_service()
	await press(panel,"帶牠出戰")
	await shot("inventory_pets")
	check(bag.active=="heart_blight" and bag.score("mage")==0,"出戰與職業隔離")
	check(save.load_file() and save.inventory.score("swordsman")==67,"存檔裝備分數")
	change_scene_to_file("res://scenes/main.tscn")
	await scene_changed
	var battle := current_scene
	check(battle.companion!=null and battle.player.stats.bonus.phys_damage>=0.398,"出戰物理加成")
	check(battle.player.stats.bonus.magic_damage>=0.23,"卡片與寵物魔法加成")
	battle.enemies.spawning_enabled = false
	battle.elapsed = 127
	battle.pickups.set_physics_process(false)
	var mob: Enemy = battle.enemies.spawn_at(Vector2(245,30),"mossball",true)
	for seed_number in 5000:
		rng.seed = seed_number
		var drops := LootData.roll(1,mob,1.0+battle.player.stats.drop_rate(),rng)
		if drops.any(func(d):return d.type=="egg"):
			battle.permanent_rng.seed = seed_number
			break
	battle.enemies.damage_enemy(mob,1e9,false)
	for i in 40: await physics_frame
	await shot("inventory_drops")
	for pickup in battle.pickups.pickups:
		if pickup.kind==Pickup.LOOT: pickup.position = Vector2.ZERO
	battle.pickups.spawn_loot(Vector2.ZERO,{"type":"card","id":"tick"})
	battle.pickups._physics_process(0.016)
	check(battle.collected_loot.size()>=3 and battle.collected_loot.any(func(d):return d.type=="egg"),"精英掉蛋與地上拾取")
	await shot("inventory_battle")
	battle._on_player_died()
	check(battle.settlement.loot.gold==200 and battle.settlement.loot.stone==1,"重複蛋與精英石結算")
	battle.hud.show_game_over()
	await shot("inventory_result")
	check(save.load_file() and save.inventory.cards.tick==1 and save.inventory.pets.heart_blight==2,"死亡保留與親密度")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save.path))
	print("loot checks ",checks," failures ",failures)
	quit(failures)
