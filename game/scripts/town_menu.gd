extends "res://scripts/paper_page.gd"

func open(save: SaveStore, tab := 0) -> void:
	store = save
	show()
	paper("選單","進度會自動存檔")
	for i in 4:
		button(["選單","設定","操作","說明"][i],Rect2(25+i*165,100,154,53),open.bind(save,i),tab==i)
	panel(Rect2(26,174,1068,151),Color("#fffaf0"))
	var job := save.selected_job
	panel(Rect2(41,185,130,130),UiStyle.STICKER,65)
	var avatar := HeroView.new()
	avatar.configure(Jobs.IDS.find(job),Advancement.rank(save),Jobs.saved_gender(self),98,save.inventory)
	avatar.position = Vector2(109,296)
	board.add_child(avatar)
	label(LocaleText.hero_name(save.legacy.get("name",""))+"  ·  "+tr(Advancement.title(job,save.legacy)),188,202,845,26)
	# 名字是玩家自己取的，不能拿去翻譯。
	board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	label("基礎 Lv %d     職業 Lv %d     裝備分數 %d     金幣 %d"%[save.base_level,save.job_level(job),save.inventory.score(job),save.gold],188,260,880)
	match tab:
		0:
			label("出戰 %d 次     累計擊殺 %d     最長存活 %02d:%02d"%[save.total_runs,save.total_kills,int(save.best_time)/60,int(save.best_time)%60],38,342,1030,18)
			button("繼續",Rect2(30,391,1060,54),closed.emit,true)
			button("切換角色",Rect2(30,457,1060,54),home.bind(true))
			button("回標題畫面",Rect2(30,523,1060,54),home.bind(false))
		1:
			button("全螢幕",Rect2(42,370,264,62),fullscreen,GameSettings.fullscreen)
			for i in 3:
				var code: String = ["zh","en","ja"][i]
				button(["繁體中文","English","日本語"][i],Rect2(42+i*310,465,292,60),language.bind(code),LocaleText.lang==code)
		2: label("WASD　移動　　1 / 2 / 3　選擇卡片　　Esc　暫停\nE　裝備　　B　背包　　K　卡片　　C　數值　　T　天賦\n點擊地面移動　　點擊 NPC 說話　　雙指縮放",56,375,986,21)
		3: label("擊殺敵人後靠近撿取裝備。\n擊敗首領必得精良以上裝備。\n撿到的蛋在遠征結算時就會孵化。",56,375,986,22)
	button("關閉  Esc",Rect2(891,610,194,54),closed.emit)


func fullscreen() -> void:
	GameSettings.set_fullscreen(not GameSettings.fullscreen)
	open(store,1)


func language(code: String) -> void:
	LocaleText.choose(code)
	open(store,1)


func home(profiles: bool) -> void:
	if profiles: get_tree().root.set_meta("profiles",true)
	get_tree().change_scene_to_file("res://scenes/title.tscn")
