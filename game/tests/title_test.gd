extends SceneTree
## 開場畫面的驗收測試：四個選項、鍵盤選取、新遊戲（有進度時要先確認）、
## 讀取進度、設定（全螢幕）、從城鎮回標題。
##
## 執行方式（在專案資料夾下）：
##   <Godot console 執行檔> --headless --path . -s res://tests/title_test.gd
## 不加 --headless 並在最後加上「-- <資料夾路徑>」，會另外存畫面截圖。
## 結束碼 = 失敗的項目數，0 代表全部通過。

const JOB := "swordsman"

var _failures := 0
var _checks := 0


func _initialize() -> void:
	_run()


func _check(label: String, passed: bool, detail: String = "") -> void:
	_checks += 1
	if not passed:
		_failures += 1
	print("%s %s%s" % ["通過" if passed else "失敗", label, ("  ｜ " + detail) if detail != "" else ""])


func _frames(count: int) -> void:
	for i in count:
		await physics_frame


func _press_key(keycode: Key) -> void:
	for pressed in [true, false]:
		var event := InputEventKey.new()
		event.keycode = keycode
		event.physical_keycode = keycode
		event.pressed = pressed
		Input.parse_input_event(event)
		await process_frame
		await process_frame


func _open_title() -> Node:
	change_scene_to_file("res://scenes/title.tscn")
	await process_frame
	await _frames(3)
	return current_scene


func _remove(path: String) -> void:
	if FileAccess.file_exists(path):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(path))


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_NO_FOCUS, true)
		DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_MOUSE_PASSTHROUGH, true)
	await process_frame
	var live: SaveStore = root.get_node("SaveData")
	_check("測試用的是測試存檔與測試設定檔，不會動到真正的", live.path == SaveStore.TEST_SAVE_PATH and GameSettings.path() == GameSettings.TEST_PATH, "%s｜%s" % [live.path, GameSettings.path()])
	_check("遊戲從開場畫面開始", ProjectSettings.get_setting("application/run/main_scene") == "res://scenes/title.tscn")

	# --- 沒有存檔 ---
	_remove(live.path)
	_remove(GameSettings.path())
	live.reset()
	var title: Node = await _open_title()
	_check("開場畫面有四個選項：新遊戲、讀取進度、設定、離開", title._buttons.size() == 4 and title._buttons[0].text == "新遊戲" and title._buttons[1].text == "讀取進度" and title._buttons[2].text == "設定" and title._buttons[3].text == "離開")
	_check("沒有存檔時「讀取進度」仍可按，並告訴舊版玩家去哪裡搬進度", not title._buttons[1].disabled and title._save_note.text.begins_with("還沒有存檔") and not title.has_save())
	_check("沒有存檔時預設選在「新遊戲」", title.selected == 0)
	await _press_key(KEY_DOWN)
	_check("按下鍵選到「讀取進度」", title.selected == 1, str(title.selected))
	await _press_key(KEY_SPACE)
	_check("沒有存檔時打開角色選擇，提示舊版進度怎麼搬", title.panel_open == "profiles" and title._profiles.status.text == title._profiles.NO_SAVE)
	await _press_key(KEY_ESCAPE)
	await _press_key(KEY_DOWN)
	await _press_key(KEY_DOWN)
	await _press_key(KEY_DOWN)
	_check("在最後一個再往下會繞回第一個", title.selected == 0, str(title.selected))
	await _press_key(KEY_UP)
	_check("在第一個往上會繞到最後一個", title.selected == 3, str(title.selected))
	title.continue_game()
	await _frames(2)
	_check("沒有存檔時硬要讀取也不會進遊戲", current_scene == title)
	await _maybe_screenshot("1_title_no_save")

	# --- 設定 ---
	await _press_key(KEY_UP)
	await _press_key(KEY_SPACE)
	_check("選「設定」按空白鍵打開設定", title.panel_open == "settings" and title._settings.visible and title._fullscreen_button.text == "關")
	title.toggle_fullscreen()
	_check("切換全螢幕：設定變成開，並存檔", GameSettings.fullscreen and title._fullscreen_button.text == "開" and FileAccess.file_exists(GameSettings.path()))
	var saved: Variant = JSON.parse_string(FileAccess.get_file_as_string(GameSettings.path()))
	_check("設定檔裡記著全螢幕是開的", typeof(saved) == TYPE_DICTIONARY and saved.get("fullscreen", false) == true)
	await _maybe_screenshot("2_title_settings")
	title.toggle_fullscreen()
	_check("再切一次變回關", not GameSettings.fullscreen and title._fullscreen_button.text == "關")
	await _press_key(KEY_DOWN)
	_check("面板開著時上下鍵不會動到後面的選單", title.selected == 2)
	await _press_key(KEY_ESCAPE)
	_check("按 Esc 關閉設定", title.panel_open == "" and not title._settings.visible)

	# --- 新遊戲（先選空位）---
	title.select(0)
	await _press_key(KEY_SPACE)
	_check("選擇角色有九格",title._profiles.cards.size()==9 and title._profiles.play.disabled)
	await _press_key(KEY_ENTER)
	_check("新遊戲開啟角色建立",title.creator.visible)
	await _press_key(KEY_ENTER)
	await process_frame
	await _frames(4)
	_check("沒有進度時建立角色後進城鎮，並建立一份全新的存檔", current_scene != null and current_scene.name == "Town" and live.has_save() and live.base_level == 1, str(current_scene.name) if current_scene != null else "沒有場景")

	# --- 從城鎮回標題 ---
	var town: Node = current_scene
	await _press_key(KEY_ESCAPE)
	_check("城鎮的選單打開了", town.panel_open == "menu")
	await _press_key(KEY_B)
	await process_frame
	await _frames(4)
	_check("在城鎮的選單按 B 回到開場畫面", current_scene != null and current_scene.name == "Title", str(current_scene.name) if current_scene != null else "沒有場景")

	# --- 有進度 ---
	live.base_level = 7
	live.jobs[JOB] = {"level": 4, "exp": 12.0}
	live.total_runs = 9
	live.add_attr_point(JOB, "strength")
	live.save_file()
	title = await _open_title()
	_check("有存檔時「讀取進度」可以按，預設就選在它上面", not title._buttons[1].disabled and title.selected == 1)
	_check("選單下面寫出那份進度的概要", title._save_note.text == "無名劍士\n目前的進度：基礎 Lv 7　劍士 Lv 4　出戰 9 次", title._save_note.text)
	await _maybe_screenshot("3_title_with_save")

	title.activate(0)
	_check("新遊戲選空位",title._profiles.selected==1 and title._profiles.create.disabled==false)
	await _press_key(KEY_LEFT)
	_check("舊角色不可覆寫",title._profiles.create.disabled and not title._profiles.play.disabled)
	title._profiles.ask_delete()
	await _press_key(KEY_ESCAPE)
	_check("取消刪除仍保留進度",live.has_save() and live.base_level==7 and not title._profiles.confirming)
	await _maybe_screenshot("4_title_slots")
	await _press_key(KEY_ESCAPE)
	_check("按 Esc 取消，進度還在", title.panel_open == "" and live.base_level == 7 and live.allocated(JOB, "strength") == 1)

	# 讀取進度
	live.reset()
	title.activate(1)
	await _press_key(KEY_ENTER)
	await process_frame
	await _frames(4)
	_check("選「讀取進度」：把存檔讀回來並進城鎮", current_scene != null and current_scene.name == "Town" and live.base_level == 7 and live.job_level(JOB) == 4 and live.allocated(JOB, "strength") == 1, "基礎 Lv %d" % live.base_level)

	# 確認前保留原進度
	title = await _open_title()
	title.activate(0)
	await _press_key(KEY_ENTER)
	_check("開始建立角色時保留進度",title.creator.visible and live.base_level==7)
	live.path = "user://creation-test.json"
	_remove(live.path)
	await _press_key(KEY_ENTER)
	await process_frame
	await _frames(4)
	_check("另建角色後進城鎮", current_scene != null and current_scene.name == "Town" and live.base_level == 1 and live.total_runs == 0 and live.allocated(JOB, "strength") == 0)
	var reloaded := SaveStore.new()
	reloaded.path = live.path
	_check("存檔也跟著變成全新的", reloaded.load_file() and reloaded.base_level == 1 and reloaded.total_runs == 0)
	reloaded.free()
	_remove(live.path)
	live.path = SaveStore.TEST_SAVE_PATH

	_remove(GameSettings.path())
	live.reset()
	print("共 %d 項檢查，失敗 %d 項" % [_checks, _failures])
	quit(_failures)


func _screenshot_dir() -> String:
	var args := OS.get_cmdline_user_args()
	if args.size() == 0 or DisplayServer.get_name() == "headless":
		return ""
	return args[0]


func _maybe_screenshot(file_name: String) -> void:
	var dir := _screenshot_dir()
	if dir == "":
		return
	for i in 4:
		await process_frame
	await RenderingServer.frame_post_draw
	var path := dir.path_join(file_name + ".png")
	var error := root.get_texture().get_image().save_png(path)
	print("截圖：%s（錯誤碼 %d）" % [path, error])
