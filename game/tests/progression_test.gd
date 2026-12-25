extends SceneTree
## 成長系統：等級、天賦、轉職、強化、寵物，以及舊存檔讀進來之後的換算。
var bad := 0


func check(ok: bool, what: String) -> void:
	if ok: return
	bad += 1
	print("失敗：",what)


func _initialize() -> void:
	run.call_deferred()


func load_old(data: Dictionary) -> SaveStore:
	var save := SaveStore.new()
	save.path = "user://progression-old.json"
	save.from_dict(JSON.parse_string(JSON.stringify(data)))
	return save


func run() -> void:
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://progression-fixture.json"
	save.reset()
	# 每個職業的每個分支，20 點都要走得到奧義。
	for job: String in Jobs.IDS:
		save.jobs[job] = {"level":20,"exp":0.0}
		for branch: Dictionary in TalentData.branches(job):
			save.reset_talents(job)
			for id in ["main","spec_a","support","reach","boost"]:
				for i in TalentData.node_def(id).max: save.learn_talent(job,branch.id,id)
			check(save.learn_talent(job,branch.id,"ultimate"),"%s %s 點不到奧義"%[job,branch.id])
			check(save.talent_points_left(job)==0,"20 點剛好用完")

	# 舊存檔：轉職前投了 50 點、職業經驗照每級 80 存、三種精煉石、親密度早就滿了。
	var levels := {}
	for node in TalentData.NODES: levels["whirl:"+node.id] = node.max
	levels["wave:main"] = 5
	levels["wave:spec_a"] = 4
	var old := {"version":1,"selected_job":"swordsman","base_level":50,"base_exp":0,"gold":9000,
		"jobs":{"swordsman":{"level":50,"exp":0},"ranger":{"level":12,"exp":900}},
		"talents":{"swordsman":levels,"ranger":{"volley:main":2}},"cleared_stages":[1,2],
		"inventory":{"stones":{"低階":2,"中階":3,"高階":4,"通用":5},"pets":{"flea":420,"mossball":10},"active":"flea"}}
	var store := load_old(old)
	var kept := store.talent_levels("swordsman")
	check(store.talent_points_left("swordsman")==0 and TalentData.spent(kept)==20,"超過的點收回到 20 點")
	check(kept.get("whirl:ultimate",0)==1 and kept.get("whirl:boost",0)==3 and kept.get("whirl:support",0)==3,"主修分支留下技能節點")
	check(not kept.has("wave:main"),"先收回副修")
	check(store.job_level("ranger")==13 and store.job_exp("ranger")==420,"存夠的職業經驗直接升級")
	check(store.base_level==50 and store.job_level("swordsman")==50 and store.gold==9000,"等級與金幣不變")
	check(store.inventory.stones=={"通用":14} and store.inventory.stone_count()==14,"精煉石合併不短少")
	check(store.inventory.pets.flea==420 and store.inventory.active=="flea","親密度保留")
	var again := load_old(store.to_dict())
	check(JSON.stringify(again.to_dict())==JSON.stringify(store.to_dict()),"再存再讀不會又變動")
	var rows := store.settle_run("swordsman",0,3600*20,2,false)
	check(store.base_level>50 and store.job_level("swordsman")>50 and rows.talent_points_gained==0,"50 級之後繼續升級")

	# 雙持：副手換到剩一把時要自動回到主手；先存副手的檔案也不能少一把。
	var hands := Inventory.new()
	var dice := RandomNumberGenerator.new()
	hands.receive([LootData.make_gear("dagger",1,0,dice),LootData.make_gear("dagger",1,0,dice)],0)
	check(hands.equip("assassin","1","武器") and hands.equip("assassin","2","盾牌"),"雙持")
	var swapped := hands.snapshot().duplicate(true)
	swapped.worn.assassin = {"盾牌":"2","武器":"1"}
	var kept_hands := Inventory.new()
	kept_hands.restore(swapped)
	check(kept_hands.worn.assassin.get("武器")=="1" and kept_hands.worn.assassin.get("盾牌")=="2","讀檔後雙持還在")
	hands.worn.assassin = {"武器":"1"}
	hands.equip("assassin","1","盾牌")
	check(hands.worn.assassin.get("武器")=="1" and not hands.worn.assassin.has("盾牌"),"主手不會空著")

	# 寵物進化：滿級才行、花金幣、加成不倒退、最多兩次。
	var bag := store.inventory
	check(bag.evolve_blocked("mossball",99999)=="親密度還沒滿" and bag.evolve("mossball",99999)==0,"親密度不夠")
	check(bag.evolve_blocked("flea",1499)=="金幣不夠","金幣不夠")
	var before := bag.pet_factor("flea")
	check(bag.evolve("flea",1500)==1500 and bag.pets.flea==0 and bag.pet_factor("flea")>=before,"第一次進化")
	bag.pets.flea = 300
	before = bag.pet_factor("flea")
	check(bag.evolve("flea",6000)==6000 and bag.pet_factor("flea")>=before,"第二次進化")
	bag.pets.flea = 300
	check(bag.evolve("flea",99999)==0,"完全體不能再進化")
	check(load_old(store.to_dict()).inventory.evolution.flea==2,"進化會存檔")

	# 轉職之後：點數、重置、結算顯示。
	save.reset()
	save.jobs.swordsman = {"level":24,"exp":0.0}
	check(save.talent_points("swordsman")==20 and not Advancement.can_promote(save),"轉職前也是 20 點")
	save.legacy.ranks = {"swordsman":1}
	check(Advancement.unspent(save)==4,"二轉天賦點")
	check(Advancement.learn(save,"whirl2",Advancement.data.trees.whirl2.nodes[0]) and Advancement.unspent(save)==3,"投入二轉天賦")
	Advancement.reset_tier(save,1)
	check(Advancement.unspent(save)==4,"重置二轉天賦")
	check(save.settle_run("swordsman",0,3600,1,false).talent_points_gained==1,"結算算進二轉的點數")

	# 真的面板：寵物進化按鈕、城鎮按鈕上的點數。
	save.gold = 1600
	save.inventory.receive([{"type":"egg","id":"flea"}],0)
	save.inventory.pets.flea = 300
	change_scene_to_file("res://scenes/town.tscn")
	await scene_changed
	var town := current_scene
	# 三轉的天賦都在天賦頁投入與重置。
	var kept_job: Dictionary = save.jobs.swordsman
	var kept_legacy := save.legacy.duplicate(true)
	save.jobs.swordsman = {"level":75,"exp":0.0}
	var page: TalentPanel = town._panels.talent
	for n in 3:
		save.legacy.ranks = {"swordsman":n}
		save.legacy.advanced = {}
		town.refresh_marks()
		check(town._buttons.talent.find_child("Count",true,false).text==str([20,50,75][n]),"天賦按鈕上是全部的點數")
		town.open_panel("talent")
		for t in [1,2]:
			page._tier_tabs[t].pressed.emit()
			check(page._late.visible and not page._basic.visible and page._points.text.contains(str([0,30,25][t])),"看得到第 %d 轉的點數"%(t+1))
			page._late.invest(page._late.tree_id(0),Advancement.data.trees[page._late.tree_id(0)].nodes[0])
			check(page.left_in(t)==([0,29,24][t] if n>=t else 0) and page._reset.disabled==(n<t),"轉職後才能投入")
			page.reset()
			check(page.left_in(t)==([0,30,25][t] if n>=t else 0),"只重置這一轉")
		for language in ["en","ja","zh"]:
			LocaleText.set_language(language)
			for t in 3:
				page.show_tier(t)
				await process_frame
				await process_frame
				check(page._points.get_parent().get_combined_minimum_size().x<=1080,language+" 標題列撐寬了天賦頁")
		page.show_tier(0)
		town.open_panel("advance")
		town._panels.advance.show_tier(2)
		town._panels.advance.open_talents()
		check(town.panel_open=="talent" and page.tier==2,"轉職頁按前往天賦")
		town.close_panel()
	save.jobs.swordsman = kept_job
	save.legacy = kept_legacy
	town.refresh_marks()
	var mark: Control = town._buttons.advance.find_child("Mark",true,false)
	check(mark.visible==Advancement.can_promote(save),"可以轉職時才標記轉職按鈕")
	town.open_panel("keeper")
	var keeper: Control = town._panels.keeper
	keeper.select("flea")
	keeper.evolve()
	check(save.gold==100 and save.inventory.evolution.flea==1,"面板進化")
	town.close_panel()
	town.open_panel("character")
	check(town._panels.character.base_attrs.strength==int(Jobs.LIST[0].attrs.strength)+4,"角色頁算進轉職屬性")
	for file in ["progression-fixture.json"]: DirAccess.remove_absolute(ProjectSettings.globalize_path("user://"+file))
	print("progression ok" if bad==0 else "progression 失敗 %d 項"%bad)
	quit(bad)
