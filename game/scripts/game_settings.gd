class_name GameSettings
## 遊戲的設定（和遊戲進度分開存）。含全螢幕、音效和音樂。
## 存在 user://settings.json；用測試腳本執行時改用另一個檔，不會動到真正的設定。

const PATH := "user://settings.json"
const TEST_PATH := "user://settings_test.json"

static var sound := true
static var music := true
static var fullscreen := false
static var _loaded := false


static func path() -> String:
	return TEST_PATH if Engine.get_main_loop().get_script() != null else PATH


## 讀取設定並套用。整個遊戲只需要做一次，重複呼叫不會重讀。
static func ensure_loaded() -> void:
	if _loaded:
		return
	_loaded = true
	if FileAccess.file_exists(path()):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path()))
		if typeof(parsed) == TYPE_DICTIONARY:
			sound = bool(parsed.get("sound",true))
			# 以前只有音效一個開關，關掉聲音的人不會突然聽到音樂。
			music = bool(parsed.get("music",sound))
			fullscreen = bool(parsed.get("fullscreen", false))
	apply()


static func save() -> void:
	var file := FileAccess.open(path(), FileAccess.WRITE)
	if file != null:
		file.store_string(JSON.stringify({"version": 1, "fullscreen": fullscreen, "sound":sound, "music":music}, "\t"))


## 把設定套用到視窗上。沒有畫面的模式下沒有視窗可以改，直接略過。
static func apply() -> void:
	if DisplayServer.get_name() == "headless":
		return
	var mode := DisplayServer.WINDOW_MODE_FULLSCREEN if fullscreen else DisplayServer.WINDOW_MODE_WINDOWED
	if DisplayServer.window_get_mode() != mode:
		DisplayServer.window_set_mode(mode)


static func set_fullscreen(on: bool) -> void:
	fullscreen = on
	apply()
	save()
