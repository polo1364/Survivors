extends SceneTree
## Godot --headless --path . -s res://tests/english_text_test.gd
## 關卡名稱整組翻譯、英文說明整字換行且放得下、鐵匠名牌不被左上按鈕擋住。
const Data = preload("res://scripts/field_guide_data.gd")
var failures := 0


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool, label: String) -> void:
	if not ok: failures += 1
	print("通過 " if ok else "失敗 ",label)


func scan(value: Variant, left: Dictionary) -> void:
	if value is Dictionary:
		for key in value: scan(value[key],left)
	elif value is Array:
		for item in value: scan(item,left)
	elif value is String:
		for line: String in value.split("\n"):
			if RegEx.create_from_string("[一-龥]").search(tr(line.replace("@","5"))): left[line] = true


func run() -> void:
	create_timer(50,true,false,true).timeout.connect(func(): quit(99))
	root.size = Vector2i(1280,720)
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://english-text-fixture.json"
	save.reset()
	for row in [["en","Stage 1","Stages 1–3","Drops in Stages 5 and 6 · 12%"],["ja","ステージ1","ステージ1～3","ステージ5・6でドロップ · 12%"],["zh","第 1 關","第 1 至 3 關","第 5、6 關掉落 · 12%"]]:
		LocaleText.set_language(row[0])
		check([tr("第 1 關"),tr("第 1 至 3 關"),tr("第 5、6 關掉落 · 12%")]==row.slice(1),row[0]+" 關卡名稱")
		var shown := [tr("脊城"),tr("時停"),tr("時緩"),tr("首領　蝕角獸王　出現！"),tr("蝕角獸王狂暴了！"),tr("牡羊座升到第 2 階")]
		print(shown)
		check(shown[0]=={"en":"Spinehold","ja":"脊城","zh":"脊城"}[row[0]] and shown[1]=={"en":"Time Stop","ja":"時間停止","zh":"時停"}[row[0]],row[0]+" 城鎮名與時停")
		if row[0]=="en": check(shown.all(func(line: String): return RegEx.create_from_string("[一-龥]").search(line)==null),"en 戰鬥訊息沒有殘留中文")
		if row[0]=="ja": check(not "".join(shown).contains("狂暴了") and not "".join(shown).contains("升到第"),"ja 戰鬥訊息沒有殘留中文")
		change_scene_to_file("res://scenes/field_guide.tscn")
		await scene_changed
		await process_frame
		var label: Label = current_scene._description
		var fits := true
		for tab in Data.TABS.size():
			for page in Data.PAGES[tab].size():
				current_scene.browse(tab,page)
				for i in Data.PAGES[tab][page][2].size():
					current_scene.inspect_entry(i)
					fits = fits and label.get_line_count()*label.get_line_height()<=82
		check(fits,row[0]+" 圖鑑說明放得下")
		var picker = load("res://scripts/job_picker.gd").new()
		root.add_child(picker)
		await process_frame
		fits = true
		for i in Jobs.LIST.size():
			picker.inspect(i)
			fits = fits and picker.detail.get_line_count()*picker.detail.get_line_height()<=365
		check(fits,row[0]+" 職業說明放得下")
		check((picker.detail.autowrap_mode==TextServer.AUTOWRAP_WORD_SMART)==(row[0]=="en"),row[0]+" 換行方式")
		picker.free()
		var creator = load("res://scripts/character_create.gd").new()
		root.add_child(creator)
		creator.open(save)
		await process_frame
		fits = true
		var tiles := 0
		for child in creator.board.get_children():
			if child is Button and child.has_meta("hint_sheet"):
				tiles += 1
				var points: int = child.get_theme_font_size("font_size")
				fits = fits and child.size==Vector2(82,83) and UiStyle.BOLD.get_string_size(tr(child.text),HORIZONTAL_ALIGNMENT_LEFT,-1,points).x<=75
		check(fits and tiles==Jobs.LIST.size(),row[0]+" 建立角色的職業名稱放得下")
		creator.free()
		change_scene_to_file("res://scenes/town.tscn")
		await scene_changed
		for i in 30: await process_frame
		var tag: Control = current_scene.npcs[1]._tag
		var bounds: Rect2 = tag.get_global_transform_with_canvas()*Rect2(Vector2.ZERO,tag.size)
		var clear := true
		for key in ["gear","pet","advance"]:
			clear = clear and not bounds.intersects(current_scene._buttons[key].get_global_rect())
		check(clear,row[0]+" 鐵匠名牌沒被擋住 "+str(bounds))
	# 規則資料裡的每一行說明，英文版都不能剩中文。
	LocaleText.set_language("en")
	var left := {}
	# 天賦樹的資料是三種語言並列，畫面文字由 talent_test.gd 檢查。
	var rules := Advancement.data.duplicate()
	rules.erase("talents")
	rules.erase("growth")
	scan(rules,left)
	check(left.is_empty(),"en 規則說明沒有殘留中文 "+str(left.keys().slice(0,5)))
	LocaleText.release()
	check(LocaleText.current==null,"離開前收走翻譯")
	LocaleText.set_language("zh")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save.path))
	print("失敗 %d 項"%failures)
	quit(failures)
