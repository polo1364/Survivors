extends SceneTree
## Godot --headless --path . -s res://tests/field_guide_test.gd
const Data = preload("res://scripts/field_guide_data.gd")
var failures := 0
var checked := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	checked += 1
	if not ok:
		failures += 1
		push_error(label)


func _key(key: Key) -> void:
	var event := InputEventKey.new()
	event.keycode = key
	event.pressed = true
	root.push_input(event)
	await process_frame
	await process_frame


func _run() -> void:
	change_scene_to_file("res://scenes/title.tscn")
	await scene_changed
	await _key(KEY_G)
	if current_scene == null or current_scene.name != "FieldGuide":
		push_error("G 沒有開啟圖鑑")
		quit(1)
		return
	var guide := current_scene
	await _key(KEY_LEFT)
	_check(guide.page == 5, "上一頁應循環到第六關")
	await _key(KEY_V)
	_check(guide._scene_view, "場景預覽")
	await _key(KEY_TAB)
	_check(guide.category == 1 and not guide._scene_view, "切換分類應離開場景預覽")
	var counts := [54, 34, 24, 24, 24, 42]
	for tab in Data.TABS.size():
		var names := {}
		for page in Data.PAGES[tab].size():
			guide.browse(tab, page)
			await process_frame
			var entries: Array = Data.PAGES[tab][page][2]
			_check(guide._background.texture != null, "缺少地面")
			_check(guide._tiles.size() == entries.size(), "格數不符")
			_check(root.get_visible_rect().encloses(guide._grid.get_global_rect()), "格子超出畫面")
			for i in entries.size():
				var entry: Array = entries[i]
				names[entry[0]] = true
				guide.inspect_entry(i)
				_check(guide._name_label.text.begins_with(entry[0]), entry[0])
				var frames := 4 if tab < 2 else (2 if tab == 2 else 1)
				for frame in frames:
					guide.show_pose(frame)
					var art: Texture2D = guide._art.texture
					_check(art != null, entry[1])
					if art == null: continue
					var image := art.get_image()
					var rect := image.get_used_rect()
					_check(rect.get_area() > 500 and image.get_pixel(0, 0).a < 0.05, entry[1])
					if tab < 2:
						var baseline := 248 if entry[1].begins_with("npc_") else 233
						if tab==0: baseline += 3 if i>=6 else 7   # 怪物的深色描邊比腳底多出來的厚度（tools/outline_mobs.py）
						# 角色圖有幾格的腳底高 1 像素，畫面上看不出來。
						_check(image.get_size() == Vector2i(256, 256) and absi(rect.end.y - baseline) <= 1, entry[1])
		_check(names.size() == counts[tab], Data.TABS[tab] + "數量不符")
	guide.browse(1,1)
	guide.switch_art(true)
	for sex in 2:
		for i in Jobs.IDS.size():
			guide.inspect_entry(i)
			var expected := Jobs.portrait(i,true,guide.gender,true)
			_check(guide._art.texture.atlas == expected.atlas, "三轉圖鑑 %d"%i)
			_check(guide._name_label.text == guide.hero_tiers(i)[2], "三轉職稱 %d"%i)
		guide.switch_art(false)
	await _key(KEY_ESCAPE)
	_check(current_scene != null and current_scene.scene_file_path == "res://scenes/title.tscn", "Esc 回到標題")
	print("圖鑑檢查 %d 項，失敗 %d 項" % [checked, failures])
	quit(1 if failures else 0)
