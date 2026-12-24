extends Control
## 性別與三轉預覽僅影響圖鑑，不修改角色存檔。
const Data = preload("res://scripts/field_guide_data.gd")
const POSES := ["站姿", "移動", "攻擊", "倒地"]
const WIDTH := 1180
const STAGE := 0
const JOB := 1
const PET := 2
const CARD := 5

var gender := "m"
var final_rank := false
var _sex := UiStyle.button("",16)
var _rank := UiStyle.button("",16)
var category := 0
var page := 0
var selected := 0
var pose := 0
var _tabs: Array[Button] = []
var _tiles: Array[Button] = []
var _background := TextureRect.new()
var _shade := ColorRect.new()
var _scene_view := false
var _fx := UiStyle.button("技能特效　F", 17, UiStyle.MOSS)
var _toggle := UiStyle.button("", 17, UiStyle.MOSS)
var _layout := Control.new()
var _heading := UiStyle.outlined("", 29, UiStyle.STICKER)
var _grid := GridContainer.new()
var _art := TextureRect.new()
var _animated := HeroView.new()
var _name_label := UiStyle.outlined("", 29, UiStyle.STICKER)
var _kind := UiStyle.label("", 18, UiStyle.MOSS)
var _description := UiStyle.label("", 17, UiStyle.PAPER)
var _actions := HBoxContainer.new()


func _ready() -> void:
	set_anchors_preset(PRESET_FULL_RECT)
	_background.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_background.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_background.set_anchors_preset(PRESET_FULL_RECT)
	add_child(_background)
	_shade.set_anchors_preset(PRESET_FULL_RECT)
	add_child(_shade)

	add_child(_layout)
	_layout.set_anchors_preset(PRESET_CENTER)
	_layout.position = (size - Vector2(WIDTH, 650)) / 2
	_layout.size = Vector2(WIDTH, 650)
	_put(UiStyle.outlined("遠征圖鑑", 34, UiStyle.STICKER), 0, 0, 190, 52)
	for i in Data.TABS.size():
		var tab := UiStyle.button(Data.TABS[i], 19)
		tab.pressed.connect(browse.bind(i, 0))
		_put(tab, 202 + i * 126, 3, 114, 46)
		UiStyle.fit(tab, 114, 19)
		_tabs.append(tab)
	var back := UiStyle.button("返回　Esc", 17, UiStyle.MOSS)
	back.pressed.connect(close)
	_put(back, 1036, 3, 144, 46)

	var panel := Panel.new()
	panel.add_theme_stylebox_override("panel", UiStyle.box(UiStyle.SLATE, 20, 3, UiStyle.STICKER, 6))
	_put(panel, 0, 80, 376, 520)
	_art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_put(_art, 58, 96, 260, 260)
	_layout.add_child(_animated)
	_animated.position = Vector2(169,341)
	_put(_name_label, 12, 356, 352, 44)
	_put(_kind, 14, 402, 348, 30)
	_description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if LocaleText.lang=="en" else TextServer.AUTOWRAP_ARBITRARY
	_put(_description, 26, 440, 324, 82)
	for label in [_name_label, _kind, _description, _heading]:
		label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_actions.alignment = BoxContainer.ALIGNMENT_CENTER
	_actions.add_theme_constant_override("separation", 8)
	_put(_actions, 12, 536, 352, 42)

	_put(_heading, 490, 76, 610, 50)
	for direction in [-1, 1]:
		var arrow := UiStyle.button("‹" if direction < 0 else "›", 28, UiStyle.AMBER)
		arrow.pressed.connect(turn.bind(direction))
		_put(arrow, 414 if direction < 0 else 1124, 80, 56, 42)
	_grid.add_theme_constant_override("h_separation", 12)
	_grid.add_theme_constant_override("v_separation", 12)
	_put(_grid, 414, 144, 766, 456)
	gender = Jobs.saved_gender(self)
	_sex.pressed.connect(switch_art.bind(false))
	_rank.pressed.connect(switch_art.bind(true))
	_put(_sex,12,102,60,42)
	_put(_rank,277,102,87,42)
	_fx.pressed.connect(_show_fx)
	_put(_fx, 506, 609, 176, 42)
	_toggle.pressed.connect(_toggle_view)
	_put(_toggle, 506, 609, 176, 42)
	_put(UiStyle.outlined("城鎮按 J 選職業，職業 Lv 20 後按 R 轉職", 16, UiStyle.PAPER), 0, 620, 516, 28)
	_put(UiStyle.outlined("← → 翻頁　　Tab 切換分類　　點選圖片查看詳情", 16), 794, 620, 390, 28)
	browse(0, 0)


func _put(node: Control, x: int, y: int, w: int, h: int) -> void:
	node.position = Vector2(x, y)
	node.size = Vector2(w, h)
	_layout.add_child(node)


func close() -> void:
	get_tree().change_scene_to_file("res://scenes/title.tscn")


func turn(step: int) -> void:
	browse(category, posmod(page + step, Data.PAGES[category].size()))


func _toggle_view() -> void:
	var previous := selected
	var previous_pose := pose
	_scene_view = not _scene_view
	browse(category, page)
	inspect_entry(previous)
	show_pose(previous_pose)


func switch_art(rank: bool) -> void:
	var previous := selected
	var action := pose
	if rank: final_rank = not final_rank
	else: gender = "f" if gender=="m" else "m"
	browse(category,page)
	inspect_entry(previous)
	show_pose(action)


func _show_fx() -> void:
	var preview := preload("res://scripts/fx_showcase.gd").new()
	preview.job = selected
	preview.advanced = page == 1
	preview.gender = gender
	preview.final_rank = final_rank
	_layout.hide()
	preview.tree_exited.connect(_layout.show)
	add_child(preview)


func _input(event: InputEvent) -> void:
	if not _layout.visible:
		return
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	match event.keycode:
		KEY_ESCAPE:
			close()
		KEY_LEFT:
			turn(-1)
		KEY_RIGHT:
			turn(1)
		KEY_F:
			if _fx.visible:
				_show_fx()
		KEY_V:
			if category == STAGE:
				_toggle_view()
		KEY_TAB:
			browse(posmod(category + (-1 if event.shift_pressed else 1), Data.TABS.size()), 0)
		_:
			return
	if is_inside_tree():
		get_viewport().set_input_as_handled()


func browse(tab: int, index: int) -> void:
	category = tab
	page = index
	if category!=JOB or page!=1: final_rank = false
	_sex.visible = category==JOB and page<2
	_rank.visible = category==JOB and page==1
	_sex.text = "女" if gender=="f" else "男"
	_rank.text = "二轉" if final_rank else "三轉"
	_scene_view = _scene_view and category == STAGE
	_fx.visible = category == JOB and page < 2
	_toggle.visible = category == STAGE
	_toggle.text = "返回列表　V" if _scene_view else "場景預覽　V"
	_shade.color = Color("#06172950") if _scene_view else Color("#0617299c")
	var pages: Array = Data.PAGES[category]
	var current: Array = pages[page]
	var entries: Array = current[2]
	_heading.text = "%s     %d / %d" % [tr("三轉") if final_rank else current[0], page + 1, pages.size()]
	var floor_id: int = current[1]
	var file := "town_ground.png" if floor_id == 0 else "ground_grass.png"
	if floor_id > 1:
		file = "codex/floor%d.png" % floor_id
	# 圖鑑只持有目前頁面的圖，離開後釋放，不佔用戰鬥的常駐快取。
	_background.texture = load(SpriteLibrary.SPRITE_DIR + file)
	for i in _tabs.size():
		UiStyle.tint_button(_tabs[i], UiStyle.AMBER if i == category else UiStyle.PAPER)
	for child in _grid.get_children() + _actions.get_children():
		child.free()
	_tiles.clear()
	_grid.columns = 4
	if entries.size() == 4:
		_grid.columns = 2
	elif entries.size() == 9:
		_grid.columns = 3
	elif entries.size() > 12:
		_grid.columns = 5
	var width := floori(778.0 / _grid.columns) - 12
	var height := 222 if entries.size() <= 7 else 144
	for i in entries.size():
		var entry: Array = entries[i]
		var tile := Button.new() if _scene_view else UiStyle.button("", 16, UiStyle.PAPER, Vector2(width, height))
		tile.pressed.connect(inspect_entry.bind(i))
		if _scene_view:
			tile.focus_mode = FOCUS_NONE
			tile.custom_minimum_size = Vector2(width, height)
			tile.flat = true
			tile.add_theme_stylebox_override("hover", UiStyle.box(Color(UiStyle.INK, 0.28), 12, 1, UiStyle.STICKER))
		elif category == CARD:
			var landscape := TextureRect.new()
			landscape.texture = _background.texture
			landscape.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			landscape.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
			landscape.modulate = Color(0.58, 0.63, 0.72)
			landscape.position = Vector2(10, 10)
			landscape.size = Vector2(width - 20, height - 54)
			landscape.mouse_filter = MOUSE_FILTER_IGNORE
			tile.add_child(landscape)
		var icon := TextureRect.new()
		icon.texture = _picture(entry[1], 0, i)
		icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		icon.position = Vector2(6, 6)
		icon.size = Vector2(width - 12, height - 44)
		if _scene_view:
			var side := 86 if i < 6 else (146 if i == 8 else 116)
			icon.position = Vector2((width - side) / 2.0, height - side - 28)
			icon.size = Vector2(side, side)
		icon.mouse_filter = MOUSE_FILTER_IGNORE
		tile.add_child(icon)
		var caption := UiStyle.outlined(entry[0], 18) if _scene_view else UiStyle.label(hero_tiers(i)[2] if final_rank else entry[0], 17)
		caption.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		caption.position = Vector2(0, height - 37)
		caption.size = Vector2(width, 28)
		tile.add_child(caption)
		_grid.add_child(tile)
		_tiles.append(tile)
	if _scene_view:
		_grid.move_child(_tiles[6], 3)
		_grid.move_child(_tiles[8], 4)
		_grid.move_child(_tiles[7], 5)
	var options: Array = []
	if category == JOB and page == 2:
		options = ["待機 1", "待機 2", "待機 3", "待機 4"]
	elif category in [STAGE, JOB]:
		options = POSES
	elif category == PET:
		options = ["寵物", "寵物蛋"]
	for i in options.size():
		var action := UiStyle.button(options[i], 16, UiStyle.PAPER, Vector2(75, 38))
		action.pressed.connect(show_pose.bind(i))
		_actions.add_child(action)
	pose = 0
	inspect_entry(8 if category == STAGE else 0)


func hero_tiers(index: int) -> Array:
	return Advancement.data.jobs[Advancement.cls(Jobs.IDS[index])].tiers


func inspect_entry(index: int) -> void:
	selected = index
	var entry: Array = Data.PAGES[category][page][2][selected]
	_name_label.text = hero_tiers(index)[2] if final_rank else entry[0]
	_kind.text = " → ".join(hero_tiers(index).slice(1)) if final_rank else entry[2]
	_description.text = entry[3]
	for i in _tiles.size():
		if _scene_view:
			var caption := _tiles[i].get_child(1) as Label
			caption.add_theme_color_override("font_color", UiStyle.STICKER if i == index else Color.WHITE)
		else:
			UiStyle.tint_button(_tiles[i], UiStyle.AMBER if i == index else UiStyle.PAPER)
	show_pose(pose)


func show_pose(index: int) -> void:
	pose = index
	var entry: Array = Data.PAGES[category][page][2][selected]
	if category == PET:
		_name_label.text = entry[0] + ("蛋" if pose == 1 else "")
	_art.texture = _picture(entry[1], pose, selected)
	_animated.visible = category==JOB and page<2
	_art.visible = not _animated.visible
	if _animated.visible:
		_animated.action = ["idle","move","attack","death"][pose]
		_animated.elapsed = 0
		_animated.configure(selected,2 if final_rank else page,gender,183,null,true)
	if _scene_view:
		for i in _tiles.size():
			var icon := _tiles[i].get_child(0) as TextureRect
			icon.texture = _picture(Data.PAGES[category][page][2][i][1], pose)
	for i in _actions.get_child_count():
		UiStyle.tint_button(_actions.get_child(i), UiStyle.MOSS if i == index else UiStyle.PAPER)


func _picture(file: String, frame: int, index := 0) -> Texture2D:
	if category==JOB and page<2:
		var hero := Jobs.portrait(index,page==1,gender,final_rank)
		hero.region = Rect2(frame*256,0,256,256)
		return hero
	if category == PET and frame == 1:
		file = file.replace("codex/pet_", "codex/egg_")
	var texture := load(SpriteLibrary.SPRITE_DIR + file + ".png") as Texture2D
	if texture == null or texture.get_width() == texture.get_height():
		return texture
	var region := AtlasTexture.new()
	region.atlas = texture
	region.region = Rect2(frame * SpriteLibrary.CELL, 0, SpriteLibrary.CELL, SpriteLibrary.CELL)
	return region
