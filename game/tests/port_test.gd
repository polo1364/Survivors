extends SceneTree
## 使用生成的舊版備份，從不修改正式存檔。
var failures := 0
var checks := 0


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool, message: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error(message)


func run() -> void:
	check(UiStyle.stat_hint("crit",0.03*0.85)=="爆擊率   +2.6%","hover percent rounding")
	check(UiStyle.stat_hint("atk",17.5)=="攻擊力   +18","hover integer rounding")
	var old := {"v":1,"cls":"bladesaint","gold":740,"baseLv":24,"jobLv":13,"baseExp":11,"jobExp":9,
		"name":"Hero","cleared":true,"cleared2":true,"cleared3":true,"cleared4":true,"cleared5":true,"cleared6":true,
		"runs":10,"kills":400,"best":600,"stones":20,"perm":{"attack":4,"reroll":3},"permV":2,
		"bag":[],"equipped":{"weapon":1},"talents":{"rapid":{"mastery":5}},"alloc":{"luck":5},
		"cards":{},"pets":{},"pet":"heart"}
	# Equip the class starter explicitly, independent of dictionary ordering.
	var bases := LegacyIds.GEAR.keys()
	bases.erase("katana")
	bases.push_front("katana")
	for base in bases:
		var item := {"uid":old.bag.size()+1,"base":base,"q":4,"tier":5,"rank":3,"refine":6,"slots":4,
			"lines":[{"k":"haste","v":0.05},{"k":"attr:luck","v":2}],"cards":["mossball","tick_king","horn_king","right_heart"]}
		old.bag.append(item)
	for card in LegacyIds.CARDS: old.cards[card] = 2
	for pet in LegacyIds.PETS: old.pets[pet] = {"aff":95,"evo":1}
	var backup := {"tag":"rpg-survivors-backup","v":1,"saves":{},"runs":{"0":"{}"}}
	for i in 9:
		backup.saves[str(i)] = JSON.stringify(old)
	var text := JSON.stringify(backup)
	var slots := LegacySave.parse(text)
	check(slots.size()==9,"9 slots")
	var save := SaveStore.new()
	save.from_dict(slots["0"])
	var bag := save.inventory
	check(bag.gear.size()==200 and bag.reserve.size()==LegacyIds.GEAR.size()-200 and bag.cards.size()==54 and bag.pets.size()==24,"inventory")
	check(bag.active=="heart_blight" and bag.pet_factor(bag.active)==6,"pet evolution")
	check(save.cleared_stages.size()==6 and save.gold==740 and save.total_kills==400,"stats")
	check(save.selected_job=="sword_saint" and save.job_level("sword_saint")==13,"class")
	check(save.allocated("sword_saint","luck")==5 and save.talent_levels("sword_saint").is_empty() and save.talent_points_left("sword_saint")==13 and save.talent_refund.has("sword_saint"),"points")
	check(bag.worn.get("sword_saint",{}).get("武器")=="1","equipped")
	for g in bag.gear.values():
		check(LootData.icon(g)!=null,g.legacy_base)
		check(LootData.gear_stats(g).get("luck")==2 and g.cards.size()==4,g.legacy_base)
		check(not LootData.title(g).is_empty(),g.legacy_base)
	for job in LegacyIds.JOBS:
		check(LegacySave.convert_profile({"cls":job}).selected_job in Jobs.IDS,job)
	for card in bag.cards:
		check(LootData.icon({"type":"card","id":card})!=null and bag.cards[card]==2,card)
	check(bag.refine("1",1000,0)==350 and bag.stones["通用"]==19,"stone")
	check(LegacySave.parse("{}").is_empty() and LegacySave.parse('{"cls":"unknown"}').is_empty(),"bad data")
	var dir := "user://migration-test-"+str(Time.get_ticks_usec())
	DirAccess.make_dir_absolute(dir)
	var files := LegacySave.install(text,dir)
	check(files.size()==9,"write")
	if files.size()==9:
		save.path = files[0]
		check(save.load_file() and save.inventory.gear.size()==200 and save.inventory.reserve.size()==LegacyIds.GEAR.size()-200,"load")
		save.gold = 2
		save.save_file()
		check(LegacySave.install(text,dir)==files and save.load_file() and save.gold==2,"no overwrite")
		for f in DirAccess.get_files_at(dir): DirAccess.remove_absolute(dir.path_join(f))
		DirAccess.remove_absolute(dir)
	save.free()
	for lang in ["en","ja"]:
		LocaleText.set_language(lang)
		check(TranslationServer.translate("新遊戲")!="新遊戲","menu "+lang)
		check(TranslationServer.translate("金幣 456").ends_with("456"),"value "+lang)
	LocaleText.set_language("zh")
	print("port checks ",checks," failures ",failures)
	quit(failures)
