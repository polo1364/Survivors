extends SceneTree
## Godot --headless --path . -s res://tests/endgame_test.gd
## 難度通關紀錄、首通獎勵、蝕刻等級，以及舊存檔沒有這些欄位時的讀取。請用獨立的 APPDATA 執行。
var bad := 0


func check(ok: bool, what: String) -> void:
	if ok: return
	bad += 1
	print("失敗：",what)


func _initialize() -> void:
	run.call_deferred()


func reload(data: Dictionary) -> SaveStore:
	var save := SaveStore.new()
	save.path = "user://endgame-old.json"
	save.from_dict(JSON.parse_string(JSON.stringify(data)))
	return save


func run() -> void:
	create_timer(100,true,false,true).timeout.connect(func(): quit(99))
	var save: SaveStore = root.get_node("SaveData")
	save.reset()
	save.path = "user://endgame-fixture.json"
	var job := "swordsman"

	# 首通：平常、直接跳到第 4 級、同級再過、較低級、沒過關、別的關卡。
	var first := save.settle_run(job,0,60,1,true)
	check(first.record=={"gold":200,"stones":1,"tier":0} and save.gold==520 and save.inventory.stone_count()==1,"平常首通")
	var jump := save.settle_run(job,0,0,1,true,0,[],1.0,4)
	check(jump.record.gold==200*14 and jump.record.stones==14 and save.best_tier(job,1)==4,"跳級補領")
	for tier in [4,2]: check(not save.settle_run(job,0,0,1,true,0,[],1.0,tier).has("record"),"不重複領")
	check(not save.settle_run(job,0,0,1,false,0,[],1.0,9).has("record") and save.best_tier(job,1)==4,"沒過關不記")
	check(save.best_tier(job,2)==-1 and save.best_tier("mage",1)==-1,"各關各職業分開")

	# 蝕刻：滿級前不累積；升滿那一局多的接著算；滿級後全部進蝕刻。
	check(save.etch==0 and save.etch_exp==0,"滿級前沒有蝕刻")
	save.jobs[job] = {"level":74,"exp":2900.0}
	var over := save.settle_run(job,5000,0,2,false)
	check(save.job_level(job)==75 and over.etch_exp==940 and save.etch_exp==940,"升滿後多的經驗")
	var big := save.settle_run(job,35000,0,2,false)
	check(save.etch==2 and save.etch_exp==940+7000-3000-3100 and big.etch_before==0 and big.etch_after==2,"一次升兩級")
	check(SaveStore.etch_bonus(100)==SaveStore.etch_bonus(999) and SaveStore.etch_bonus(100)=={"drop":0.25,"gold":0.5,"pickup":0.5} and SaveStore.etch_bonus(50).gold==0.25 and SaveStore.etch_bonus(0).drop==0,"加成上限")

	# 存讀一致；JSON 的小數要轉回整數。
	var again := reload(save.to_dict())
	check(JSON.stringify(again.to_dict())==JSON.stringify(save.to_dict()) and again.best_tier(job,1)==4,"存讀一致")
	check(SaveTransfer.valid(JSON.parse_string(JSON.stringify(save.to_dict()))),"可以匯出匯入")
	again.free()

	# 100 級以後：固定經驗、每級獎勵、每 10 級一件自選傳說裝備。
	check(SaveStore.etch_exp_needed(99)==12900 and SaveStore.etch_exp_needed(100)==13000 and SaveStore.etch_exp_needed(500)==13000,"固定經驗")
	save.etch = 99
	save.etch_exp = 12899
	var cap := save.settle_run(job,5,0,2,false)
	check(save.etch==100 and not cap.has("etch_reward"),"100 級以前沒有獎勵")
	var gold := save.gold
	var stone := save.inventory.stone_count()
	save.etch_exp = 0
	var ten := save.settle_run(job,650000,0,2,false)
	check(save.etch==110 and ten.etch_reward=={"gold":23000,"stones":60,"gear":1} and save.gold==gold+23000 and save.inventory.stone_count()==stone+60 and save.etch_gear==1,"升十級的獎勵")
	check(reload(save.to_dict()).etch_gear==1,"領取次數存得下來")

	# 每個職業、每個部位都領得到能穿的裝備。
	for id: String in Jobs.IDS:
		save.selected_job = id
		var shield: bool = Advancement.data.classGear[Advancement.cls(id)].shield
		for slot: String in LootData.SLOTS.slice(0,9):
			save.etch_gear = 1
			save.inventory.worn.erase(id)
			var got := save.claim_etch_gear(slot)
			if slot=="盾牌" and not shield:
				check(got.is_empty() and save.etch_gear==1,"不能用盾的職業 "+id)
				continue
			check(not got.is_empty() and save.etch_gear==0 and got.q==5 and LootData.BASE[got.id].slot==slot and Advancement.blocked(save,got)=="" and save.inventory.valid_gear(got.duplicate(true)),"%s %s"%[id,slot])
	check(save.claim_etch_gear("武器").is_empty(),"沒有次數不能領")
	save.selected_job = job
	save.etch_gear = 1
	var filler: Dictionary = save.inventory.gear.values()[0]
	while save.inventory.gear.size()<Inventory.CAP: save.inventory.receive_gear(filler.duplicate(true))
	check(save.claim_etch_gear("武器").is_empty() and save.etch_gear==1,"背包滿不扣次數")

	# 舊存檔：沒有新欄位，職業 75 級，過了六關。
	var old := save.to_dict()
	for key in ["records","etch","etch_exp","etch_gear"]: old.erase(key)
	old.cleared_stages = [1,2,3,4,5,6]
	var store := reload(old)
	check(store.etch==0 and store.etch_gear==0 and store.records.is_empty() and store.job_level(job)==75 and store.gold==save.gold and store.stage_open(6),"舊存檔")
	check(store.settle_run(job,0,600,6,true,0,[],1.0,3).record.tier==3 and store.etch_exp==200,"舊存檔接著玩")
	store.free()
	old.records = {"swordsman":{"1":99,"9":3,"2":"x"},"nobody":{"1":1},"mage":5}
	old.etch = -4
	old.etch_exp = "x"
	store = reload(old)
	check(store.records=={"swordsman":{"1":9}} and store.etch==0 and store.etch_exp==0,"壞掉的欄位")
	store.free()

	# 送進戰鬥的數值，不能改到存檔裡的永久強化。
	save.etch = 100
	save.legacy = {"name":"測試","perm":{"attack":1,"hp":0,"speed":0,"pickup":2,"fortune":0,"reroll":0}}
	var sent := Advancement.request(save)
	check(is_equal_approx(sent.profile.perm.pickup*0.08,0.66) and is_equal_approx(sent.profile.perm.fortune*0.08,0.5) and is_equal_approx(sent.extra.stats.drop,0.25),"戰鬥加成")
	check(save.legacy.perm.pickup==2,"存檔的永久強化不變")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save.path))
	print("endgame ", "ok" if bad==0 else "%d 項失敗"%bad)
	root.get_node("Sounds").quit_game() if bad==0 else quit(1)
