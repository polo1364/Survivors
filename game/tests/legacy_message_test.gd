extends SceneTree
## Godot --headless --path . -s res://tests/legacy_message_test.gd
## 讀取舊版：沒有舊存檔、讀取失敗、成功匯入，三種情況要給不同提示。
var failures := 0


func _initialize() -> void:
	run.call_deferred()


func check(ok: bool, label: String) -> void:
	if not ok: failures += 1
	print("通過 " if ok else "失敗 ",label)


func run() -> void:
	create_timer(30,true,false,true).timeout.connect(func(): quit(99))
	var save: SaveStore = root.get_node("SaveData")
	var panel = load("res://scripts/profile_panel.gd").new()
	root.add_child(panel)
	panel.open(save)
	panel.import_browser('{"tag":"rpg-survivors-backup","v":1,"saves":{},"runs":{}}')
	check(panel.status.text==panel.NO_LEGACY,"沒有舊存檔")
	for blocked in ["{}","","壞掉"]:
		panel.import_browser(blocked)
		check(panel.status.text=="讀取失敗","讀取失敗："+blocked)
	panel.import_browser('{"tag":"rpg-survivors-backup","v":1,"saves":{"0":"{}"}}')
	check(panel.status.text.begins_with("匯入失敗"),"存檔內容損壞")
	panel.status.text = panel.NO_LEGACY
	for lang in ["zh","en","ja"]:
		LocaleText.set_language(lang)
		await process_frame
		await process_frame
		var shown: String = panel.status.tr(panel.NO_LEGACY)
		check((shown==panel.NO_LEGACY)==(lang=="zh"),lang+"："+shown)
		check(shown.contains(panel.status.tr("匯入 JSON")),lang+" 按鈕名稱與提示一致")
		check(panel.status.get_line_count()*panel.status.get_line_height()<=58,lang+" 提示放得下")
	LocaleText.set_language("zh")
	print("失敗 %d 項"%failures)
	quit(failures)
