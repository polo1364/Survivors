class_name ProfilePanel
extends "res://scripts/paper_page.gd"

signal create_requested(slot: int)
signal play_requested
const PAPER := Color("#f5eed0")
const INK := Color("#282018")
const GREEN := Color("#406d2d")
const MUTED := Color("#73634d")
const NO_SAVE := "還沒有角色。換電腦請在原本的電腦按「匯出進度」，再到這裡按「匯入進度」。舊版的進度請按「讀取舊版」。"
const NO_LEGACY := "這裡找不到舊版存檔。如果有匯出備份，請按「匯入進度」。"
const HINT := "點空位建立角色，再點已選角色直接開始。"
const EXPORTED := "已匯出。把檔案帶到另一台電腦，在這個畫面按「匯入進度」。"
const COUNT := 9
var files: Array[String] = []
var selected := 0
var cards: Array[Button] = []
var status: Label
var erase: Button
var create: Button
var play: Button
var chooser: FileDialog
var callback: JavaScriptObject
var confirming := false


func open(save: SaveStore, new_game := false) -> void:
	store = save
	show()
	refresh()
	if new_game and files.has("") and files.size()==COUNT:
		select(files.find(""))
	elif not new_game and not store.has_save():
		status.text = NO_SAVE


# Only use paths enumerated locally. Old saves without slot numbers fill gaps.
func scan() -> void:
	files.resize(COUNT)
	files.fill("")
	var pending: Array[String] = []
	var paths := [store.path] if store.path==SaveStore.TEST_SAVE_PATH else [SaveStore.SAVE_PATH]
	if store.path!=SaveStore.TEST_SAVE_PATH:
		var names := DirAccess.get_files_at("user://")
		names.sort()
		for file in names:
			if file.begins_with("hero-") and file.ends_with(".json"):
				paths.append("user://"+file)
	for path: String in paths:
		if not FileAccess.file_exists(path): continue
		var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
		if not data is Dictionary: continue
		var slot := -1
		if data.get("legacy") is Dictionary: slot = int(data.legacy.get("slot",-1))
		if slot>=0 and slot<COUNT and files[slot]=="":
			files[slot] = path
		else:
			pending.append(path)
	for path in pending:
		var gap := files.find("")
		if gap<0:
			gap = files.size()
			files.resize(gap+COUNT)
			for i in range(gap,files.size()): files[i] = ""
		files[gap] = path


func refresh(message := "") -> void:
	scan()
	selected = maxi(0,files.find(store.path))
	if not store.has_save():
		for i in files.size():
			if files[i]!="":
				selected = i
				break
	render()
	if message!="": status.text = message


func box(parent: Control, bounds: Rect2, shade: Color, radius := 9, border := 2, shadow := 0) -> void:
	var p := Panel.new()
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.position = bounds.position
	p.size = bounds.size
	p.add_theme_stylebox_override("panel",UiStyle.box(shade,radius,border,INK,shadow))
	parent.add_child(p)


func line(parent: Control, value: String, bounds: Rect2, font_size: int, tint := INK, center := false) -> Label:
	var l := UiStyle.label(value,font_size,tint)
	l.position = bounds.position
	l.size = bounds.size
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	if center: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	parent.add_child(l)
	return l


func render() -> void:
	if board:
		remove_child(board)
		board.queue_free()
	board = Panel.new()
	board.add_theme_stylebox_override("panel",UiStyle.box(PAPER,10,3,INK,5))
	board.size = Vector2(1080,696)
	add_child(board)
	board.set_anchors_and_offsets_preset(Control.PRESET_CENTER,Control.PRESET_MODE_KEEP_SIZE)
	box(board,Rect2(0,0,1080,57),GREEN)
	line(board,"角色選擇",Rect2(22,0,198,56),23,Color.WHITE)
	line(board,"最多 9 個角色，進度各自分開存",Rect2(225,0,332,56),15,PAPER)
	var x := 562
	for option in [["匯出進度",export_all],["匯入進度",choose],["讀取舊版",read_local],["還原備份",restore_backups]]:
		button(option[0],Rect2(x,7,124,40),option[1]).add_theme_font_size_override("font_size",15)
		x += 128
	cards.clear()
	for i in COUNT:
		var index := selected/COUNT*COUNT+i
		var card := Button.new()
		card.focus_mode = Control.FOCUS_NONE
		card.flat = true
		card.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		card.position = Vector2(22+i%3*349,74+i/3*183)
		card.size = Vector2(338,170)
		for state in ["normal","hover","pressed","hover_pressed"]:
			card.add_theme_stylebox_override(state,StyleBoxEmpty.new())
		card.draw.connect(draw_card.bind(card,index))
		card.pressed.connect(activate.bind(index))
		board.add_child(card)
		cards.append(card)
		if files[index]=="":
			line(card,"+",Rect2(0,49,338,43),36,MUTED,true)
			line(card,"空位",Rect2(0,95,338,26),15,MUTED,true)
		else:
			preview(card,files[index])
	box(board,Rect2(0,626,1080,70),Color("#e3d7ad"))
	erase = button("刪除角色",Rect2(20,637,155,46),ask_delete)
	status = line(board,HINT,Rect2(187,631,428,58),14,MUTED)
	status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	if files.size()>COUNT:
		status.size.x = 285
		button("%d / %d  ›"%[selected/COUNT+1,files.size()/COUNT],Rect2(482,637,128,46),next_page)
	button("返回（Esc）",Rect2(620,637,142,46),back)
	create = button("建立角色" if LocaleText.lang=="zh" else "建立新角",Rect2(771,637,141,46),activate_selected)
	play = button("開始遊戲",Rect2(921,637,139,46),activate_selected)
	for action in [erase,create,play]:
		action.add_theme_color_override("font_disabled_color",MUTED)
	select(selected)


func preview(card: Button, path: String) -> void:
	var hero := SaveStore.new()
	hero.path = path
	if not hero.load_file():
		hero.free()
		return
	var info := hero.legacy
	var job := hero.selected_job
	var gender := str(info.get("gender","m"))
	var tier := clampi(int(info.get("ranks",{}).get(job,0)),0,2)
	box(card,Rect2(10,10,144,150),Color("#bfe2ed"),7)
	box(card,Rect2(12,97,140,61),Color("#92bf62"),4,0)
	var art := HeroView.new()
	art.position = Vector2(82,151)
	art.configure(Jobs.IDS.find(job),tier,gender,110,hero.inventory)
	card.add_child(art)
	if path==store.path:
		box(card,Rect2(8,7,99,25),GREEN,7)
		line(card,"上次遊玩",Rect2(8,7,99,25),13,Color.WHITE,true)
	box(card,Rect2(164,34,164,104),PAPER,10,3,3)
	var title := tr(Advancement.title(job,info))
	var nickname := line(card,"",Rect2(174,43,144,29),19)
	nickname.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	nickname.text = LocaleText.hero_name(info.get("name",title))
	nickname.add_theme_font_override("font",UiStyle.BOLD)
	line(card,title+" · "+tr("女" if gender=="f" else "男"),Rect2(174,74,146,24),14)
	line(card,tr("基礎 Lv %d · 職業 Lv %d")%[hero.base_level,hero.job_level(job)],Rect2(174,102,148,23),13,MUTED)
	if info.has("run"):
		line(card,"▶ %02d:%02d"%[int(info.run.get("t",0))/60,int(info.run.get("t",0))%60],Rect2(175,139,143,24),14,GREEN)
	hero.free()


func draw_card(card: Button, index: int) -> void:
	var bounds := Rect2(Vector2.ZERO,card.size)
	if index==selected: card.draw_style_box(UiStyle.box(Color("#6da640"),14,0),bounds.grow(5))
	var fill := Color("#fffbd1") if index==selected or card.is_hovered() else PAPER
	var empty := files[index]==""
	card.draw_style_box(UiStyle.box(fill,9,0 if empty else 3,INK),bounds)
	if empty:
		for y in [1,169]: card.draw_dashed_line(Vector2(8,y),Vector2(330,y),INK,2.5,6)
		for x in [1,337]: card.draw_dashed_line(Vector2(x,8),Vector2(x,162),INK,2.5,6)
		for i in 4:
			card.draw_arc([Vector2(330,162),Vector2(8,162),Vector2(8,8),Vector2(330,8)][i],7,i*PI/2,(i+1)*PI/2,9,INK,2.5,true)


func select(index: int) -> void:
	confirming = false
	selected = index
	for card in cards: card.queue_redraw()
	var empty := files[index]==""
	create.disabled = not empty or files.size()>COUNT
	play.disabled = empty
	erase.disabled = empty
	erase.text = "刪除角色"
	status.text = HINT
	UiStyle.tint_button(erase,PAPER)
	UiStyle.tint_button(play,Color("#ffe345"))
	UiStyle.tint_button(create,PAPER if create.disabled else Color("#ffe345"))


func activate_selected() -> void:
	activate(selected)


func activate(index: int) -> void:
	if confirming or (index!=selected and files[index]!=""):
		select(index)
		return
	select(index)
	if files[index]=="":
		if not create.disabled:
			scan()
			if files[index]=="" and files.size()==COUNT: create_requested.emit(index)
			else: refresh()
	elif (files[index]==store.path and store.load_file()) or (files[index]!=store.path and store.switch_profile(files[index])):
		play_requested.emit()
	else: status.text = "讀取失敗"


func next_page() -> void:
	selected = (selected/COUNT+1)*COUNT%files.size()
	render()


func back() -> void:
	if confirming: select(selected)
	else: closed.emit()


func ask_delete() -> void:
	if files[selected]=="": return
	if not confirming:
		confirming = true
		status.text = "確定刪除選取的角色？按返回取消。"
		erase.text = "確認刪除"
		UiStyle.tint_button(erase,Color("#ff9981"))
		return
	var path := files[selected]
	var archive := "user://deleted-%d-"%int(Time.get_unix_time_from_system()*1000000)+path.get_file()
	if DirAccess.rename_absolute(path,archive)!=OK:
		status.text = "存檔失敗"
		return
	if path==store.path:
		files[selected] = ""
		var next := SaveStore.SAVE_PATH
		for other in files:
			if other!="":
				next = other
				break
		store.switch_profile(next)
	refresh()


func export_all() -> void:
	scan()
	var text := SaveTransfer.bundle(files)
	# 舊存檔剛補上編號，使用中的角色要重新讀一次。
	if store.has_save(): store.load_file()
	if text=="":
		status.text = "還沒有角色可以匯出"
		return
	var date := Time.get_date_dict_from_system()
	var file_name := "rpg-survivors-%04d%02d%02d.json"%[date.year,date.month,date.day]
	if OS.has_feature("web"):
		JavaScriptBridge.download_buffer(text.to_utf8_buffer(),file_name,"application/json")
		status.text = EXPORTED
		return
	var picker := FileDialog.new()
	picker.file_mode = FileDialog.FILE_MODE_SAVE_FILE
	picker.access = FileDialog.ACCESS_FILESYSTEM
	picker.use_native_dialog = true
	picker.add_filter("*.json","JSON")
	picker.current_file = file_name
	picker.file_selected.connect(func(path: String):
		status.text = EXPORTED if SaveTransfer.write(path if path.ends_with(".json") else path+".json",text) else "存檔失敗")
	picker.visibility_changed.connect(func(): if not picker.visible: picker.queue_free())
	add_child(picker)
	picker.popup_centered_ratio(0.75)


func import_text(text: String) -> void:
	if SaveTransfer.is_bundle(text):
		var done := SaveTransfer.install(text)
		if store.has_save(): store.load_file()
		if done.is_empty(): refresh("讀取失敗")
		elif done.added+done.updated==0: refresh("這些角色已經是最新的進度")
		else: refresh(tr("新增 %d 個角色，更新 %d 個角色，請點選角色")%[done.added,done.updated])
		return
	var paths := LegacySave.install(text)
	var message := "匯入失敗，請選擇舊版匯出的備份" if paths.is_empty() else "已匯入 %d 個角色，請點選角色"%paths.size()
	refresh(message)


func import_file(file: String) -> void:
	var input := FileAccess.open(file,FileAccess.READ)
	if not input or input.get_length()>LegacySave.LIMIT:
		status.text = "讀取失敗"
		return
	import_text(input.get_as_text())


func choose() -> void:
	if OS.has_feature("web"):
		callback = JavaScriptBridge.create_callback(func(args): import_text(str(args[0])))
		JavaScriptBridge.get_interface("window").pickLegacy(callback)
		return
	if not chooser:
		chooser = FileDialog.new()
		chooser.file_mode = FileDialog.FILE_MODE_OPEN_FILE
		chooser.access = FileDialog.ACCESS_FILESYSTEM
		chooser.use_native_dialog = true
		chooser.add_filter("*.json","JSON")
		chooser.file_selected.connect(import_file)
		add_child(chooser)
	chooser.popup_centered_ratio(0.75)


func import_exe() -> String:
	return OS.get_executable_path().get_base_dir().path_join("save-import/RPG Survivors.exe")


# An empty list means nothing to transfer. The bridge returns no list when storage is blocked.
func import_browser(text: String) -> void:
	var data: Variant = JSON.parse_string(text)
	if not data is Dictionary or not data.get("saves") is Dictionary: status.text = "讀取失敗"
	elif data.saves.is_empty(): status.text = NO_LEGACY
	else: import_text(text)


func read_local() -> void:
	if OS.has_feature("web"):
		import_browser(str(JavaScriptBridge.get_interface("window").legacyBackup()))
	elif FileAccess.file_exists(import_exe()):
		status.text = "讀取中…"
		var pid := OS.create_process(import_exe(),["--legacy-backup"])
		if pid<0:
			status.text = "讀取失敗"
			return
		for i in 100:
			await get_tree().create_timer(0.15).timeout
			if not OS.is_process_running(pid):
				match OS.get_process_exit_code(pid):
					0: import_file(OS.get_data_dir().path_join("RPG Survivors/rpgs-transfer.json"))
					2: status.text = NO_LEGACY # desktop/main.js: no characters saved
					_: status.text = "讀取失敗"
				return
		status.text = "讀取失敗"
	else: choose()


func restore_backups() -> void:
	var count := 0
	for file in DirAccess.get_files_at("user://"):
		if not file.begins_with("backup-") or not file.ends_with(".json"): continue
		var raw := FileAccess.get_file_as_string("user://"+file)
		if file=="backup-"+raw.sha256_text()+".json": count += LegacySave.install(raw).size()
	var message := "已匯入 %d 個角色，請點選角色"%count if count else "找不到備份"
	refresh(message)
