extends SceneTree
## Godot --headless --path . -s res://tests/services_test.gd
## 商人、寵物管理員、觀星人：買到的穿得上、買過的不會重複賣、存檔失敗不給東西、星座試煉的結算。請用獨立的 APPDATA 執行。
var bad := 0


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool, label: String) -> void:
	if ok: return
	bad += 1
	print("失敗：",label)


func run() -> void:
	create_timer(100,true,false,true).timeout.connect(func(): quit(99))
	var save: SaveStore = root.get_node("SaveData")
	var path := "user://services-fixture.json"
	var shop = load("res://scripts/npc_journal.gd").new()
	root.add_child(shop)
	var bag := InventoryPanel.new()
	root.add_child(bag)
	for n in 6:
		var job: String = Jobs.IDS[n*2]
		save.reset()
		save.path = path
		save.selected_job = job
		save.gold = 9999999
		save.legacy = {"name":"測試","ranks":{job:n%3}}
		for i in range(1,n+1): save.cleared_stages.append(i)
		save.inventory.equip_starter(job)
		shop.open(save,"merchant")
		check(shop.stock.items.size()==8 and int(shop.stock.tier)==n+1,"貨單")
		for i in 8:
			var g := LegacySave.equipment(shop.stock.items[i].item)
			var reason: String = shop.compare(g)[2]
			shop.buy(i,1)
			var uid := str(save.inventory.serial)
			bag.open(save,"gear")
			bag.select(uid)
			bag.wear(LootData.BASE[g.id].slot)
			check((reason=="")==save.inventory.worn[job].values().has(uid),"%s %s：%s"%[job,LootData.title(g),reason])
		var count := save.inventory.gear.size()
		save.load_file()
		shop.open(save,"merchant")
		for i in 8: shop.buy(i,1)
		check(save.inventory.gear.size()==count and shop.stock.bought.size()==8,"重開遊戲後不能再買同一件")

	save.reset()
	save.gold = 99999
	save.legacy = {"name":"測試"}
	shop.open(save,"merchant")
	save.path = "user://沒有這個資料夾/x.json"
	shop.buy(0,1)
	shop.buy(-1,10)
	check(save.gold==99999 and save.inventory.gear.is_empty() and save.inventory.stone_count()==0,"存檔失敗要退錢也收回東西")
	save.path = path

	# 飾品有兩格：和空的或比較差的那一格比。
	var ring := LegacySave.equipment({"base":LegacyIds.GEAR.keys().filter(func(k): return LootData.BASE[LegacyIds.GEAR[k][0]].slot=="飾品")[0],"q":0,"tier":1,"roll":1})
	save.inventory.receive([ring.duplicate(true)],0)
	save.inventory.equip(save.selected_job,"1","飾品")
	check(shop.worn_like(ring).is_empty(),"還有一格飾品是空的")

	# 寵物：進化後換名字，結算會說親密度長了多少。
	save.inventory.receive([{"type":"egg","id":"flea"}],0)
	save.inventory.active = "flea"
	save.inventory.pets.flea = 29
	var row := save.settle_run(save.selected_job,0,125,1,false)
	check(row.pet.before==1 and row.pet.after==2 and row.pet.bond==2,"寵物升級")
	check(LootData.pet_name("flea",0)=="小跳蚤" and LootData.pet_name("flea",1)=="疾跳蚤" and LootData.pet_name("flea",2)=="鬃原跳王","進化後的名字")

	# 觀星人：綁定、放棄、試煉通過與失敗。
	save.base_level = 4
	shop.open(save,"stargazer")
	shop.start_trial()
	check(save.pending_trial=="","等級不夠不能挑戰")
	save.base_level = 5
	for won in [false,true]:
		save.pending_trial = "crux"
		change_scene_to_file("res://scenes/main.tscn")
		await scene_changed
		await process_frame
		var battle = current_scene.get_node("AdvancedBattle")
		check(battle.state.get("trial")=="crux" and save.pending_trial=="","進入試煉")
		battle.state.won = won
		var runs := save.total_runs
		battle.finish()
		check(save.legacy.get("star","")==("crux" if won else "") and save.total_runs==runs,"試煉只決定有沒有綁定")
		check(battle.result_card.find_children("*","Button",true,false).size()==(1 if won else 2),"失敗才有再挑戰")
	shop.open(save,"stargazer")
	shop.release_star()
	check(save.legacy.star=="crux","放棄要按兩次")
	shop.release_star()
	check(save.legacy.star=="","放棄星座")
	LocaleText.set_language("en")
	check(LocaleText.objective("星影 0 / 2　剩 2:59")=="Star Shades 0 / 2　Left 2:59","試煉目標有英文")
	LocaleText.set_language("zh")
	DirAccess.remove_absolute(path)
	print("services ok" if bad==0 else "services 失敗 %d 項"%bad)
	quit(bad)
