extends SceneTree
## Steam 版成就：判定、跨角色合計、只增不減、重開後保留、itch 版不啟用。

var failures := 0


func check(label: String, passed: bool) -> void:
	if not passed: failures += 1
	print("通過 " if passed else "失敗 ",label)


func hero(file: String, job: String) -> SaveStore:
	var save := SaveStore.new()
	save.path = "user://"+file
	save.selected_job = job
	save.jobs[job] = {"level":1,"exp":0.0}
	return save


func _initialize() -> void: go.call_deferred()


func go() -> void:
	check("一般版本不啟用",Achievements.current==null)
	Achievements.battle({"kills":99999,"won":true})
	var ids := {}
	for row in Achievements.LIST: ids[row[0]] = true
	check("id 不重複，圖都讀得到",ids.size()==Achievements.LIST.size() and Achievements.LIST.all(func(row): return Achievements.icon(row[3])!=null))
	var a := Achievements.new()
	a.path = "user://achievements-test.json"
	if FileAccess.file_exists(a.path): DirAccess.remove_absolute(a.path)
	root.add_child(a)
	Achievements.current = a
	var one := hero("hero-ach1.json","swordsman")
	Achievements.note(one)
	check("新角色一個都沒有",a.done.is_empty())
	one.cleared_stages = [1,2]
	one.total_kills = 6000
	one.legacy = {"ranks":{"swordsman":1},"star":"leo"}
	Achievements.note(one)
	check("通關、二轉、星座",["STAGE_1","STAGE_2","RANK_2","STARS_1"].all(func(id): return a.done.has(id)) and a.done.size()==4)
	var two := hero("hero-ach2.json","mage")
	two.total_kills = 4000
	two.records = {"mage":{"1":6}}
	two.cleared_stages = [1]
	Achievements.note(two)
	check("擊殺跨角色合計",a.done.has("KILLS_10K"))
	check("濃度達標時較低的一起給",a.done.has("BLIGHT_3") and a.done.has("BLIGHT_6") and not a.done.has("BLIGHT_9"))
	check("兩種職業還不夠三種",a.best.jobs==2 and not a.done.has("JOBS_3"))
	Achievements.note(two)
	check("重複存檔不會重算",a.best.kills==10000)
	two.uid = "second"
	Achievements.note(two)
	check("補上角色編號不會重複算",a.best.kills==10000)
	var three := hero("hero-ach2.json","mage")
	three.uid = "third"
	three.total_kills = 500
	Achievements.note(three)
	check("同一格重開新角色會接著加",a.best.kills==10500)
	three.free()
	one.legacy.star = ""
	Achievements.note(one)
	check("放棄星座不會倒退",a.best.stars==1)
	Achievements.battle({"kills":3200,"won":true,"hp":5,"max":100})
	check("單場擊殺與殘血通關",a.done.has("RUN_KILLS_3K") and a.done.has("CLOSE_CALL"))
	Achievements.battle({"kills":1,"won":false,"hp":0,"max":100})
	check("單場紀錄取最高",a.best.run_kills==3200)
	var pet: String = LootData.PETS.keys()[0]
	one.inventory.pets[pet] = 0
	one.inventory.evolution[pet] = 2
	for id in LootData.CARDS: one.inventory.cards[id] = 1
	one.etch = 1
	Achievements.note(one)
	check("寵物、進化、卡片、蝕刻",["PETS_1","PET_EVOLVED","CARDS_18","CARDS_54","ETCH_1"].all(func(id): return a.done.has(id)))
	check("卡片與寵物的總數對得上",LootData.CARDS.size()==54 and LootData.PETS.size()==24 and Advancement.data.stars.size()==20 and Jobs.IDS.size()==15)
	var b := Achievements.new()
	b.path = a.path
	check("重開後還在",b.load_file() and b.done.size()==a.done.size() and int(b.best.kills)==10500)
	b.unlock()
	check("重開後不會再跳一次",b.waiting.is_empty())
	check("通知一次一則",a.box!=null and a.waiting.size()>0)
	b.free(); one.free(); two.free()
	DirAccess.remove_absolute(a.path)
	a.queue_free()
	await process_frame
	print("失敗 ",failures," 項")
	quit(failures)
