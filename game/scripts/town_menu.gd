extends "res://scripts/paper_page.gd"

var tab_now := 0
var tab_count := 4

func open(save: SaveStore, tab := 0) -> void:
	store = save
	show()
	paper("選單","進度會自動存檔",null,false)
	close_button()
	profile()
	var tabs := ["選單","設定","操作","說明"]
	# 成就只有 Steam 版有。
	if Achievements.current: tabs.append("成就")
	tab_now = tab
	tab_count = tabs.size()
	var step := 728.0/tabs.size()
	for i in tabs.size():
		button(tabs[i],Rect2(372+i*step,98,step-6,50),open.bind(save,i),tab==i)
		if i==tab and i>0: board.get_child(-1).set_meta("pad_first",true)
	panel(Rect2(372,160,722,494),Color("#fff8e4"),12)
	match tab:
		0: main_page()
		1: settings()
		2: controls()
		3: tips()
		4: achievements()


## 左邊：現在這個角色。
func profile() -> void:
	var job := store.selected_job
	panel(Rect2(26,98,330,556),Color("#f3dcae"),14)
	var frame := panel(Rect2(42,114,298,220),Color("#fff6d6"),12)
	frame.add_theme_stylebox_override("panel",UiStyle.box(Color("#fff6d6"),12,2,Color("#cb9d52")))
	frame.draw.connect(func():
		frame.draw_set_transform(Vector2(149,200),0,Vector2(1,0.22))
		frame.draw_circle(Vector2.ZERO,66,Color(0,0,0,0.13),true,-1.0,true))
	var avatar := HeroView.new()
	avatar.configure(Jobs.IDS.find(job),Advancement.rank(store),Jobs.saved_gender(self),160,store.inventory)
	avatar.position = Vector2(187,314)
	board.add_child(avatar)
	# 名字是玩家自己取的，不能拿去翻譯。
	caption(LocaleText.hero_name(store.legacy.get("name","")),Rect2(42,342,298,38),25)
	board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	one_line(Advancement.title(job,store.legacy),Rect2(42,380,298,28),18,UiStyle.MOSS_DARK)
	(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var rows := [["基礎等級",str(store.base_level)],["職業等級",str(store.job_level(job))],["裝備分數",str(store.inventory.score(job))],["金幣",str(store.gold)],["精煉石",str(store.inventory.stone_count())]]
	for i in rows.size(): pair(Rect2(42,418+i*45,298,39),rows[i][0],rows[i][1])


## 一列：左邊名稱、右邊數字。
func pair(rect: Rect2, title: String, value: String) -> void:
	var strip := panel(rect,Color("#fff8e4"),8)
	strip.add_theme_stylebox_override("panel",UiStyle.box(Color("#fff8e4"),8,0))
	one_line(title,Rect2(rect.position+Vector2(14,0),Vector2(rect.size.x*0.55,rect.size.y)),16,UiStyle.TEXT_SOFT)
	one_line(value,Rect2(rect.position+Vector2(rect.size.x*0.55,0),Vector2(rect.size.x*0.45-14,rect.size.y)),18)
	(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT


func main_page() -> void:
	one_line("冒險紀錄",Rect2(394,174,680,28),17,UiStyle.TEXT_SOFT)
	fact(Rect2(394,208,216,96),"出戰次數",str(store.total_runs))
	fact(Rect2(625,208,216,96),"累計擊殺",str(store.total_kills))
	fact(Rect2(856,208,216,96),"最長存活","%02d:%02d"%[int(store.best_time)/60,int(store.best_time)%60])
	button("繼續遊戲",Rect2(394,340,678,84),closed.emit,true).add_theme_font_size_override("font_size",26)
	button("切換角色",Rect2(394,444,332,66),home.bind(true)).add_theme_font_size_override("font_size",19)
	button("回標題畫面",Rect2(740,444,332,66),home.bind(false)).add_theme_font_size_override("font_size",19)
	one_line("離開前會自動存檔，可以放心切換。",Rect2(394,528,678,28),16,UiStyle.TEXT_SOFT)


func settings() -> void:
	setting("畫面",180)
	button("全螢幕：開" if GameSettings.fullscreen else "全螢幕：關",Rect2(394,214,332,62),fullscreen,GameSettings.fullscreen)
	setting("聲音",304)
	button("音樂：開" if GameSettings.music else "音樂：關",Rect2(394,338,332,62),toggle_music,GameSettings.music)
	button("音效：開" if GameSettings.sound else "音效：關",Rect2(740,338,332,62),toggle_sound,GameSettings.sound)
	setting("語言",428)
	for i in 3:
		var code: String = ["zh","en","ja"][i]
		button(["繁體中文","English","日本語"][i],Rect2(394+i*231,462,216,62),language.bind(code),LocaleText.lang==code)
		board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED


func setting(title: String, y: int) -> void:
	one_line(title,Rect2(394,y,678,28),18,UiStyle.MOSS_DARK)


## 按鍵畫成鍵帽，左右兩欄。
func controls() -> void:
	if Gamepad.on():
		pad_controls()
		return
	setting("移動與戰鬥",176)
	var moves := [["WASD","移動"],["1  2  3","選擇卡片"],["Esc","暫停"],["M","音效"]]
	var pages := [["E","裝備"],["B","背包"],["K","卡片"],["C","數值"],["T","天賦"],["P","寵物"]]
	for i in moves.size(): keycap(394,212+i*56,96,moves[i])
	one_line("打開頁面",Rect2(742,176,330,28),18,UiStyle.MOSS_DARK)
	for i in pages.size(): keycap(742,212+i*56,54,pages[i])
	setting("滑鼠與觸控",444)
	for i in 3: one_line(["點擊地面移動","點擊 NPC 說話","雙指縮放"][i],Rect2(394,478+i*30,330,28),17)


## 用手把時改列手把的按鍵。
func pad_controls() -> void:
	var rows := [
		["移動與戰鬥",[["左搖桿","移動"],["右搖桿","拉近拉遠"],["START","暫停"],["Y","遊戲速度"],["X","切換小地圖"],["BACK","選畫面上的按鈕"]]],
		["選卡片與選單",[["十字鍵","選擇"],["A","確認"],["B","返回"],["LB","上一頁／跳過"],["RB","下一頁／都隨機"],["X","重抽／收回天賦"],["Y","看說明／排除卡片"]]]]
	for side in 2:
		var x: int = [394,742][side]
		one_line(rows[side][0],Rect2(x,172,330,28),18,UiStyle.MOSS_DARK)
		for i in rows[side][1].size():
			var row: Array = rows[side][1][i]
			var cap: String = Gamepad.current.names.get(row[0],"")
			keycap(x,206+i*50,122,[cap if cap!="" else tr(row[0]),row[1]])
	one_line("城鎮快捷鍵",Rect2(394,520,330,28),18,UiStyle.MOSS_DARK)
	for i in 3: said("%s　%s"%[Gamepad.current.names[["X","Y","BACK"][i]],tr(["背包","天賦","數值"][i])],Rect2(394+i*112,552,108 if i<2 else 210,28),17)


func keycap(x: int, y: int, wide: int, row: Array) -> void:
	panel(Rect2(x,y,wide,42),Color.WHITE,8)
	caption(row[0],Rect2(x,y,wide,42),18)
	board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	one_line(row[1],Rect2(x+wide+16,y,330-wide-20 if Gamepad.on() else 230,42),18)


func tips() -> void:
	var rows := [["item_sword.webp","擊殺敵人後靠近撿取裝備。"],["star_leo.webp","擊敗首領必得精良以上裝備。"],["pet_egg.webp","撿到的蛋在遠征結算時就會孵化。"],["refine_stone.webp","在背包可以精煉、插卡，也可以大量分解。"],["item_tome.webp","轉職後會多一頁天賦，記得去投點。"]]
	for i in rows.size():
		var at := Vector2(394,180+i*92)
		panel(Rect2(at,Vector2(678,80)),UiStyle.PAPER,10)
		var art := SpriteLibrary.texture("battle/"+rows[i][0])
		if rows[i][0]=="pet_egg.webp": art = LootData.icon({"type":"egg","id":"mossball"})
		if rows[i][0]=="refine_stone.webp": art = SpriteLibrary.texture(RunItems.icon("mid_stone"))
		picture(art,at+Vector2(14,10),60)
		one_line(rows[i][1],Rect2(at+Vector2(92,0),Vector2(570,80)),19)


## 一頁十個，達成的在上面標星，沒達成的變灰並顯示進度。
var award_page := 0


func achievements() -> void:
	var all: Array = Achievements.LIST
	var owner_data := Achievements.current
	var pages := ceili(all.size()/10.0)
	award_page = posmod(award_page,pages)
	said(tr("已達成 %d / %d")%[owner_data.done.size(),all.size()],Rect2(394,170,380,40),20,UiStyle.MOSS_DARK)
	button("◀",Rect2(884,170,48,40),turn_awards.bind(-1))
	caption("%d / %d"%[award_page+1,pages],Rect2(936,170,84,40),18)
	button("▶",Rect2(1024,170,48,40),turn_awards.bind(1))
	for i in mini(10,all.size()-award_page*10):
		var row: Array = all[award_page*10+i]
		var got: bool = owner_data.done.has(row[0])
		var at := Vector2(388+i%2*348,220+i/2*85)
		var card := panel(Rect2(at,Vector2(340,78)),UiStyle.PAPER if got else Color("#eadfc6"),10)
		card.add_theme_stylebox_override("panel",UiStyle.box(UiStyle.PAPER if got else Color("#eadfc6"),10,2,UiStyle.AMBER if got else Color("#c9b68c")))
		picture(Achievements.icon(row[3]),at+Vector2(10,13),52)
		if not got: (board.get_child(-1) as TextureRect).modulate = Color(0.35,0.35,0.35,0.55)
		one_line(row[1],Rect2(at+Vector2(72,6),Vector2(258 if got or row[5]<=2 else 150,26)),18,UiStyle.INK if got else UiStyle.TEXT_SOFT)
		label(row[2],int(at.x)+72,int(at.y)+31,258,14,UiStyle.TEXT_SOFT)
		# 英文、日文常要兩行，行距收緊才放得進卡片。
		(board.get_child(-1) as Label).add_theme_constant_override("line_spacing",-3)
		if not got and row[5]>2:
			one_line("%s / %s"%[ResultCard.grouped(owner_data.value(row)),ResultCard.grouped(row[5])],Rect2(at+Vector2(222,6),Vector2(108,26)),14,UiStyle.MOSS_DARK,10)
			(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT


func turn_awards(step: int) -> void:
	award_page += step
	open(store,4)


func toggle_sound() -> void:
	get_node("/root/Sounds").toggle()
	open(store,1)


func toggle_music() -> void:
	get_node("/root/Music").toggle()
	open(store,1)


func fullscreen() -> void:
	GameSettings.set_fullscreen(not GameSettings.fullscreen)
	open(store,1)


func language(code: String) -> void:
	LocaleText.choose(code)
	open(store,1)


func home(profiles: bool) -> void:
	if profiles: get_tree().root.set_meta("profiles",true)
	get_tree().change_scene_to_file("res://scenes/title.tscn")
