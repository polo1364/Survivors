extends SceneTree
## Godot --headless --path . -s res://tests/transfer_test.gd
## 大量分解，以及用檔案把進度搬到另一台電腦。請用獨立的 APPDATA 執行，會寫入 hero-*.json。
var failures := 0


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool, label: String) -> void:
	if not ok: failures += 1
	print("通過 " if ok else "失敗 ",label)


func item(q: int, base := "iron_sword", more := {}) -> Dictionary:
	var raw := {"base":base,"q":q,"tier":1,"roll":1,"slots":2,"prefix":"strength" if q else "","prefixV":1}
	raw.merge(more,true)
	return LegacySave.equipment(raw)


func names() -> Array:
	return SaveTransfer.hero_files()


func wipe() -> void:
	for file in DirAccess.get_files_at("user://"):
		if file.begins_with("hero-") or file.begins_with("replaced-") or file=="save.json": DirAccess.remove_absolute("user://"+file)


func hero(path: String) -> SaveStore:
	var s := SaveStore.new()
	s.path = path
	s.load_file()
	return s


func bulk() -> void:
	var bag := Inventory.new()
	var rng := RandomNumberGenerator.new()
	rng.seed = 3
	var bases := ["iron_sword","leather_cap","oak_staff"].filter(func(b): return LegacyIds.GEAR.has(b))
	var drops := []
	for i in 653: drops.append(item(rng.randi_range(0,5),bases[i%bases.size()],{"refine":3} if i%50==7 else {}))
	bag.receive(drops,0)
	check(bag.gear.size()==200 and bag.reserve.size()==453,"背包 200 件、暫存 453 件")
	var card: String = LootData.CARDS.keys()[0]
	var carded: String = bag.gear.keys().filter(func(uid): return bag.gear[uid].q==2 and LootData.sockets(bag.gear[uid])>0)[0]
	bag.cards[card] = 1
	bag.socket(carded,card)
	bag.equip("swordsman",bag.gear.keys().filter(func(uid): return bag.can_equip("swordsman",uid,"武器") and bag.gear[uid].q==1)[0],"武器")
	var worn: String = bag.worn.swordsman["武器"]
	var score := LootData.score(bag.gear[worn])
	var safe := bag.junk("swordsman",[0,1,2,3,4,5],true,true)
	check(worn not in safe.gear and carded not in safe.gear,"穿戴中、插卡的留下")
	check(safe.gear.all(func(uid): return bag.gear[uid].plus==0 and not (bag.can_equip("swordsman",uid,"武器") and LootData.score(bag.gear[uid])>score)),"比較好的、精煉過的留下")
	check(bag.junk("swordsman",[],true,true).gear.is_empty(),"沒選品階就不分解")
	var all := bag.junk("swordsman",[0,1,2,3,4,5],false,false)
	check(all.gear.size()+all.reserve.size()==652,"全部選就只剩穿戴中的")
	# 跟一件一件分解的結果要一樣。
	var one := Inventory.new()
	one.restore(JSON.parse_string(JSON.stringify(bag.snapshot())))
	var gold := 0
	while one.gear.size()>1:
		for uid in one.gear.keys():
			if not one.in_use(uid): gold += one.dismantle(uid)
	var start := Time.get_ticks_msec()
	check(bag.dismantle_all(all)==gold and bag.stones==one.stones and bag.cards==one.cards,"金幣、精煉石、卡片跟逐件分解一樣")
	check(Time.get_ticks_msec()-start<200 and bag.gear.keys()==[worn] and bag.reserve.is_empty(),"背包和暫存都清完")
	bag.receive(drops.slice(0,300),0)
	var some := bag.junk("swordsman",[0,1],false,false)
	bag.dismantle_all(some)
	check(bag.gear.size()==mini(200,301-some.gear.size()-some.reserve.size()),"分解後暫存自動補進背包")
	check(bag.gear.values().all(func(g): return bag.valid_gear(g)),"留下的裝備都正常")


func transfer() -> void:
	wipe()
	check(SaveTransfer.bundle([])=="" ,"沒有角色就沒有檔案")
	# 甲電腦：一個沒有編號的舊存檔、一個新角色。
	var a := SaveStore.new()
	a.legacy = {"name":"小鹿","slot":0}
	a.selected_job = "engineer"
	a.base_level = 20
	a.gold = 500
	a.inventory.receive([item(4),item(5)],0)
	var old := a.to_dict()
	for key in ["uid","mark","synced"]: old.erase(key)
	SaveTransfer.write("user://save.json",JSON.stringify(old))
	var b := SaveStore.new()
	b.path = "user://hero-new-1.json"
	b.legacy = {"name":"二號","slot":1}
	b.save_file()
	var file := SaveTransfer.bundle(names())
	var computer_a := {}
	for f in names(): computer_a[f] = FileAccess.get_file_as_string(f)
	check(SaveTransfer.is_bundle(file) and not SaveTransfer.is_bundle('{"tag":"rpg-survivors-backup"}'),"認得匯出檔")
	check(SaveTransfer.install(file)=={"added":0,"updated":0,"same":2},"同一台再匯入不會多出角色")
	# 乙電腦：空的。
	wipe()
	check(SaveTransfer.install(file)=={"added":2,"updated":0,"same":0},"新電腦多出兩個角色")
	var moved: Array = names().map(hero).filter(func(h): return h.legacy.name=="小鹿")
	check(moved.size()==1 and moved[0].base_level==20 and moved[0].gold==500 and moved[0].inventory.gear.size()==2 and moved[0].selected_job=="engineer","等級、金幣、裝備、職業都在")
	check(SaveTransfer.install(file).same==2,"重複匯入不會重複")
	moved[0].gold = 900
	moved[0].save_file()
	check(SaveTransfer.install(file).updated==0 and hero(moved[0].path).gold==900,"舊檔不會蓋掉新進度")
	var back := SaveTransfer.bundle([moved[0].path])
	# 回到甲電腦：沒再玩過，直接接續。
	wipe()
	for f in computer_a: SaveTransfer.write(f,computer_a[f])
	check(SaveTransfer.install(back)=={"added":0,"updated":1,"same":0} and hero("user://save.json").gold==900 and names().size()==2,"帶回來直接更新原本的角色")
	check(Array(DirAccess.get_files_at("user://")).any(func(f): return f.begins_with("replaced-")),"更新前的進度有留底")
	# 甲電腦也玩過：兩份都留著。
	wipe()
	for f in computer_a: SaveTransfer.write(f,computer_a[f])
	var home := hero("user://save.json")
	home.gold = 777
	home.save_file()
	check(SaveTransfer.install(back).added==1 and hero("user://save.json").gold==777 and names().size()==3,"兩邊都玩過就各留一份")
	check(SaveTransfer.install(back).same==1 and names().size()==3,"再匯入一次也不會變多")
	var before := names().map(func(f): return FileAccess.get_file_as_string(f))
	for bad in ["","{}",file.left(500),file.replace('"jobs":{','"jobs":{"x":3,'),file.replace('"engineer"','"nobody"'),'{"tag":"rpg-survivors-save","v":1,"heroes":[3]}']:
		check(SaveTransfer.install(bad).is_empty() and names().map(func(f): return FileAccess.get_file_as_string(f))==before,"壞檔不會動到存檔")
	wipe()


func run() -> void:
	create_timer(50,true,false,true).timeout.connect(func(): quit(99))
	bulk()
	transfer()
	print("失敗 %d 項"%failures)
	quit(failures)
