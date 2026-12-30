extends Control
## 開場畫面：主視覺上疊著遊戲名稱與四個選項——新遊戲、讀取進度、設定、離開（GDD §8）。
## 鍵盤上下選、空白鍵確認，也可以用滑鼠點。

const TOWN_SCENE := "res://scenes/town.tscn"
const BACKGROUND_FILE := "title_background.png"
## Steam 版用另一個名稱（project.godot 的 config/name.steam）。
static var GAME_NAME: String = ProjectSettings.get_setting_with_override("application/config/name")
const TAGLINE := "巨獸背上的冒險"
const ITEMS: Array[Dictionary] = [
	{"id": "new", "text": "新遊戲"},
	{"id": "load", "text": "讀取進度"},
	{"id": "settings", "text": "設定"},
	{"id": "quit", "text": "離開"},
]
const BUTTON_SIZE := Vector2(280, 54)

## 目前選到第幾個選項。
var selected := 0
var panel_open := ""

var _buttons: Array[Button] = []
var _save_note: Label
var creator := preload("res://scripts/character_create.gd").new()
var _profiles := ProfilePanel.new()
var _settings: Control
var _fullscreen_button: Button


func _ready() -> void:
	BattleLink.prepare()
	get_tree().paused = false
	GameSettings.ensure_loaded()
	get_node("/root/Music").want("town")
	set_anchors_preset(Control.PRESET_FULL_RECT)
	_build()
	# 有存檔時預設停在「讀取進度」，沒有就停在「新遊戲」。
	select(1 if has_save() else 0)
	if get_tree().root.has_meta("profiles"):
		get_tree().root.remove_meta("profiles")
		open_panel("profiles")


func _save_store() -> SaveStore:
	return get_node_or_null("/root/SaveData")


func has_save() -> bool:
	var save := _save_store()
	return save != null and (save.has_save() or save.recover())


# ---------------------------------------------------------------- 建立畫面

func _build() -> void:
	# 底圖：主視覺鋪滿整個畫面；圖還沒畫好時用深綠色的底。
	var backdrop := ColorRect.new()
	backdrop.color = Color(0.10, 0.16, 0.13)
	backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(backdrop)
	var picture := TextureRect.new()
	picture.texture = SpriteLibrary.texture(BACKGROUND_FILE)
	picture.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	picture.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	picture.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(picture)

	# 左邊由深到透明的漸層，讓疊在上面的標題與選項看得清楚。
	var gradient := Gradient.new()
	gradient.offsets = PackedFloat32Array([0.0, 0.42, 0.62])
	gradient.colors = PackedColorArray([Color(0.025, 0.07, 0.15, 0.93), Color(0.025, 0.07, 0.15, 0.3), Color(0.025, 0.07, 0.15, 0.0)])
	var shade_texture := GradientTexture2D.new()
	shade_texture.gradient = gradient
	shade_texture.width = 256
	shade_texture.height = 8
	var shade := TextureRect.new()
	shade.texture = shade_texture
	shade.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	shade.stretch_mode = TextureRect.STRETCH_SCALE
	shade.set_anchors_preset(Control.PRESET_FULL_RECT)
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(shade)

	var edge := SafeArea.new()
	add_child(edge)
	var column := VBoxContainer.new()
	column.set_anchors_preset(Control.PRESET_LEFT_WIDE)
	column.offset_left = 84
	column.offset_right = 84 + 420
	column.alignment = BoxContainer.ALIGNMENT_CENTER
	column.add_theme_constant_override("separation", 12)
	edge.add_child(column)

	var lettering := SystemFont.new()
	lettering.font_names = PackedStringArray(["Georgia", "Cambria", "serif"])
	lettering.font_weight = 700
	var title := UiStyle.outlined(GAME_NAME, 54 if GAME_NAME.length() < 16 else 48, UiStyle.STICKER, 10)
	title.add_theme_font_override("font", lettering)
	title.add_theme_color_override("font_shadow_color", Color("#884126"))
	title.add_theme_constant_override("shadow_offset_y", 4)
	column.add_child(title)
	var tag_row := HBoxContainer.new()
	column.add_child(tag_row)
	var tag := UiStyle.panel(UiStyle.MOSS_DARK, 8, 4)
	tag_row.add_child(tag)
	tag.add_child(_margin(UiStyle.outlined(TAGLINE, 20, UiStyle.PAPER, 4), 25, 4))
	var gap := Control.new()
	gap.custom_minimum_size = Vector2(0, 26)
	column.add_child(gap)

	for index in ITEMS.size():
		var row := HBoxContainer.new()
		column.add_child(row)
		var button := UiStyle.button(ITEMS[index]["text"], 26, UiStyle.PAPER, BUTTON_SIZE)
		button.pressed.connect(activate.bind(index))
		button.mouse_entered.connect(select.bind(index))
		row.add_child(button)
		button.draw.connect(_draw_selection.bind(button, index))
		_buttons.append(button)

	_save_note = UiStyle.outlined("", 16, Color(0.95, 0.93, 0.86), 5)
	column.add_child(_save_note)

	var hint := UiStyle.outlined("上下鍵選擇　空白鍵確認　也可以用滑鼠點", 15, Color(0.95, 0.93, 0.86), 5)
	if DisplayServer.is_touchscreen_available(): hint.text = "點擊選項開始遊戲"
	hint.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	hint.grow_vertical = Control.GROW_DIRECTION_BEGIN
	hint.offset_left = 84
	hint.offset_bottom = -22
	edge.add_child(hint)

	var guide := UiStyle.button("遠征圖鑑　G", 18, UiStyle.STICKER)
	guide.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	guide.offset_left = -202
	guide.offset_top = -74
	guide.offset_right = -34
	guide.offset_bottom = -24
	guide.pressed.connect(_open_guide)
	edge.add_child(guide)

	var controls := HBoxContainer.new()
	controls.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	controls.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	controls.offset_right = -24
	controls.offset_top = 18
	controls.add_theme_constant_override("separation",8)
	edge.add_child(controls)
	for lang in ["zh","en","ja"]:
		var btn := UiStyle.button({"zh":"繁中","en":"English","ja":"日本語"}[lang],17,UiStyle.STICKER if LocaleText.lang==lang else UiStyle.PAPER,Vector2(92,46))
		btn.pressed.connect(func():
			LocaleText.choose(lang)
			get_tree().reload_current_scene())
		controls.add_child(btn)
	var profiles := UiStyle.button("角色選擇",18,UiStyle.MOSS,Vector2(146,46))
	profiles.pressed.connect(open_panel.bind("profiles"))
	controls.add_child(profiles)
	add_child(_profiles)
	_profiles.closed.connect(close_panel)
	_profiles.create_requested.connect(start_new_game)
	_profiles.play_requested.connect(continue_game)
	_settings = _build_settings()
	add_child(creator)
	creator.closed.connect(return_to_slots)
	_refresh_load_state()


func _open_guide() -> void:
	get_tree().change_scene_to_file("res://scenes/field_guide.tscn")


func _draw_selection(button: Button, index: int) -> void:
	if selected != index:
		return
	for x in [22.0, button.size.x - 22.0]:
		var p := Vector2(x, button.size.y * 0.5)
		UiStyle.smooth_polygon(button, PackedVector2Array([p + Vector2.UP * 10, p + Vector2.RIGHT * 6, p + Vector2.DOWN * 10, p + Vector2.LEFT * 6]), UiStyle.INK)
		button.draw_circle(p, 2.5, UiStyle.STICKER, true, -1.0, true)


func _margin(content: Control, horizontal: int, vertical: int) -> MarginContainer:
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", horizontal)
	margin.add_theme_constant_override("margin_right", horizontal)
	margin.add_theme_constant_override("margin_top", vertical)
	margin.add_theme_constant_override("margin_bottom", vertical)
	margin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	margin.add_child(content)
	return margin


## 畫面中央的面板：半透明的底擋住後面的選單，中間一塊紙張板子。回傳整層與板子裡的直欄。
func _build_board(title: String) -> Array:
	var overlay := ColorRect.new()
	overlay.color = UiStyle.OVERLAY
	overlay.set_anchors_preset(Control.PRESET_FULL_RECT)
	overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	overlay.visible = false
	add_child(overlay)
	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	overlay.add_child(center)
	var board := UiStyle.panel(UiStyle.PAPER, 14, 9, 4)
	board.custom_minimum_size = Vector2(480, 0)
	center.add_child(board)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 14)
	board.add_child(_margin(column, 30, 22))
	var tag_row := CenterContainer.new()
	column.add_child(tag_row)
	var tag := UiStyle.panel(UiStyle.MOSS_DARK, 8, 4)
	tag_row.add_child(tag)
	tag.add_child(_margin(UiStyle.outlined(title, 24, Color.WHITE, 6), 20, 2))
	return [overlay, column]


func _build_settings() -> Control:
	var parts := _build_board("設定")
	var column: VBoxContainer = parts[1]
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 16)
	column.add_child(row)
	var title := UiStyle.label("全螢幕", 22)
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	row.add_child(title)
	_fullscreen_button = UiStyle.button("", 20, UiStyle.PAPER_DARK, Vector2(120, 44))
	_fullscreen_button.pressed.connect(toggle_fullscreen)
	row.add_child(_fullscreen_button)
	var sound := UiStyle.button("",18,UiStyle.PAPER_DARK,Vector2(210,44))
	var update_sound := func(): sound.text = "音效：開" if GameSettings.sound else "音效：關"
	sound.pressed.connect(func():
		get_node("/root/Sounds").toggle()
		update_sound.call())
	update_sound.call()
	var music := UiStyle.button("",18,UiStyle.PAPER_DARK,Vector2(210,44))
	var update_music := func(): music.text = "音樂：開" if GameSettings.music else "音樂：關"
	music.pressed.connect(func():
		get_node("/root/Music").toggle()
		update_music.call())
	update_music.call()
	var sounds := HBoxContainer.new()
	sounds.add_theme_constant_override("separation",16)
	sound.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	music.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sounds.add_child(music)
	sounds.add_child(sound)
	column.add_child(sounds)
	var close_row := CenterContainer.new()
	column.add_child(close_row)
	var close := UiStyle.button("關閉（Esc）", 20, UiStyle.PAPER_DARK, Vector2(170, 46))
	close.pressed.connect(close_panel)
	close_row.add_child(close)
	var hint := UiStyle.label("空白鍵切換全螢幕", 15, UiStyle.TEXT_SOFT)
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	column.add_child(hint)
	_refresh_settings()
	return parts[0]


# ---------------------------------------------------------------- 選單

## 有存檔時在選單下面寫出那份進度的概要。沒有存檔也能按「讀取進度」，舊版玩家要從那裡搬存檔。
func _refresh_load_state() -> void:
	var save := _save_store()
	var available := has_save()
	_save_note.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_INHERIT
	if available:
		_save_note.text = "目前的進度：基礎 Lv %d　%s Lv %d　出戰 %d 次" % [save.base_level, Advancement.title(save.selected_job,save.legacy), save.job_level(save.selected_job), save.total_runs]
		if not save.legacy.is_empty():
			_save_note.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
			_save_note.text = LocaleText.hero_name(save.legacy.get("name",""))+"\n"+tr(_save_note.text)
			if save.legacy.has("run"): _save_note.text += "   ▶ %02d:%02d"%[int(save.legacy.run.get("t",0))/60,int(save.legacy.run.get("t",0))%60]
	else:
		_save_note.text = "還沒有存檔。舊版的進度可以從「讀取進度」搬過來。"


func _refresh_settings() -> void:
	_fullscreen_button.text = "開" if GameSettings.fullscreen else "關"
	UiStyle.tint_button(_fullscreen_button, UiStyle.AMBER if GameSettings.fullscreen else UiStyle.PAPER_DARK)


## 選到第 index 個選項（不能按的會跳過不選）。
func select(index: int) -> void:
	if index < 0 or index >= _buttons.size() or _buttons[index].disabled:
		return
	selected = index
	for button_index in _buttons.size():
		UiStyle.tint_button(_buttons[button_index], UiStyle.AMBER if button_index == selected else UiStyle.PAPER)


## 往上（-1）或往下（+1）移動選取，跳過不能按的選項，到頭會繞回去。
func move_selection(step: int) -> void:
	var index := selected
	for attempt in _buttons.size():
		index = posmod(index + step, _buttons.size())
		if not _buttons[index].disabled:
			select(index)
			return


## 執行第 index 個選項。
func activate(index: int) -> void:
	if panel_open != "" or index < 0 or index >= ITEMS.size() or _buttons[index].disabled:
		return
	select(index)
	match ITEMS[index]["id"]:
		"new", "load":
			open_panel("profiles",index==0)
		"settings":
			open_panel("settings")
		"quit":
			get_node("/root/Sounds").quit_game()


func open_panel(id: String, new_game := false) -> void:
	close_panel()
	panel_open = id
	if id=="profiles": _profiles.open(_save_store(),new_game)
	else: _settings.show()


func close_panel() -> void:
	panel_open = ""
	creator.hide()
	_profiles.hide()
	_settings.hide()
	_refresh_load_state()
	if _buttons[selected].disabled: select(0)


func return_to_slots() -> void:
	creator.hide()
	panel_open = "profiles"
	_profiles.show()


func start_new_game(slot: int) -> void:
	_profiles.hide()
	panel_open = "create"
	creator.open(_save_store(),slot)


## 帶著現有的進度進城鎮。
func continue_game() -> void:
	var save := _save_store()
	if not save or not save.load_file(): return
	get_tree().change_scene_to_file("res://scenes/main.tscn" if save.legacy.has("run") else TOWN_SCENE)


func toggle_fullscreen() -> void:
	GameSettings.set_fullscreen(not GameSettings.fullscreen)
	_refresh_settings()


func _input(event: InputEvent) -> void:
	if not (event is InputEventKey) or not event.pressed or event.echo:
		return
	var key: Key = event.keycode
	var confirm := key == KEY_SPACE or key == KEY_ENTER or key == KEY_KP_ENTER
	match panel_open:
		"create":
			if key==KEY_ESCAPE: return_to_slots()
			elif key==KEY_ENTER or key==KEY_KP_ENTER: creator.create_hero()
		"profiles":
			if key==KEY_ESCAPE: _profiles.back()
			elif confirm: _profiles.activate_selected()
			elif key==KEY_TAB: _profiles.next_page()
			elif key in [KEY_LEFT,KEY_RIGHT,KEY_UP,KEY_DOWN]:
				var step: int = {KEY_LEFT:-1,KEY_RIGHT:1,KEY_UP:-3,KEY_DOWN:3}[key]
				var i := _profiles.selected
				_profiles.select(i/9*9+posmod(i+step,9))
		"settings":
			if key == KEY_ESCAPE:
				close_panel()
			elif confirm:
				toggle_fullscreen()
		_:
			if key == KEY_G:
				_open_guide()
			elif key == KEY_UP or key == KEY_W:
				move_selection(-1)
			elif key == KEY_DOWN or key == KEY_S:
				move_selection(1)
			elif confirm:
				activate(selected)
	# 按下去如果換了場景，這個節點已經不在場景樹上，就不用再標記了。
	if is_inside_tree():
		get_viewport().set_input_as_handled()
