class_name Hud
extends CanvasLayer
## 局內介面（GDD §8）：
##   左上  頭像、職業與等級的牌子、生命條、經驗條
##   上方  計時與擊殺數
##   右上  本局傷害統計、小地圖
##   下方  道具欄、技能欄與被動欄
##   以及升級三選一、暫停、結算三個面板。
## 外觀見 UiStyle：紙張底、粗墨色外框、硬陰影的貼紙感。
## 介面在遊戲暫停時仍要運作，所以整層設為「暫停時照常處理」。

const SKILL_SLOTS := Loadout.SKILL_SLOTS
const PASSIVE_SLOTS := Loadout.PASSIVE_SLOTS
const ITEM_SLOTS := RunItems.SLOTS
const MINI_MAP_SIZE := 150.0

var main: Node
var _mini_map: MiniMap

var _name_label: Label
var _level_label: Label
var _hp_bar: ProgressBar
var _hp_label: Label
var _exp_bar: ProgressBar
var _exp_label: Label
var _time_label: Label
var _kills_label: Label
var _damage_label: Label
var _skill_slots: Array[Panel] = []
var _passive_slots: Array[Panel] = []
var portrait: HeroView
var _basic_slot: Panel
var _item_slots: Array[Panel] = []
var _buffs: Label
var _chest_panel: Control
var _chest_stats: Label
var _open_button: Button
## 滑鼠移到技能、被動卡或道具格上時跳出來的說明。
var _tooltip: PanelContainer
var _tooltip_title: Label
var _tooltip_subtitle: Label
var _tooltip_body: Label
## 滑鼠目前指著哪一張卡；"item" 是道具格，"" 是沒有指著任何東西。
var hovered_card := ""
## 測試或截圖時可以指定一個畫面位置，代替真正的滑鼠位置；平常是 null。
var tooltip_point_override: Variant = null
var touch_slot := -1
var touch_point := Vector2.ZERO
var touch_time := 0
var _miniboss_label: Label
var _boss_panel: Control
var _boss_name: Label
var _boss_bar: ProgressBar
var _clear_panel: Control
var _clear_stats: Label
var _boss_label: Label
var _shield_fill: ColorRect
var _reroll: Button
var _level_title: Label

var _overlay: ColorRect
var _pause_panel: Control
var _level_panel: Control
var _over_panel: Control
var _over_stats: Label
var _level_tag: Label
var _strip_label: Label
var _strip_slots: Array[Panel] = []
var _choice_hint: Label
var _cards: Array[ChoiceCard] = []
var _level_up_open := false
## 三選一面板目前選到第幾張卡（從 0 算起）。
var selected_index := 0
## 面板打開後經過了幾幀；太少時不接受空白鍵確認。
var _open_frames := 0
const CONFIRM_DELAY_FRAMES := 10


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS

	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)

	_build_vignette(root)
	_build_character_block(root)
	_build_top_center(root)
	_build_top_right(root)
	_build_bottom_bars(root)
	var pause := UiStyle.button("Ⅱ",24,UiStyle.STICKER,Vector2(68,52))
	pause.position = Vector2(24,111)
	pause.pressed.connect(main.toggle_pause)
	root.add_child(pause)

	_overlay = ColorRect.new()
	_overlay.color = UiStyle.OVERLAY
	_overlay.set_anchors_preset(Control.PRESET_FULL_RECT)
	_overlay.visible = false
	root.add_child(_overlay)

	_pause_panel = _build_dialog(root, "暫停", "按 Esc 繼續")
	_build_chest(root)
	_level_panel = _build_level_panel(root)
	_over_panel = _build_dialog(root, "你倒下了", "空白鍵回城鎮　　R 再打一次")
	_over_stats = _over_panel.find_child("Stats", true, false)
	_clear_panel = _build_dialog(root, "過關！", "空白鍵回城鎮　　R 再打一次")
	_clear_stats = _clear_panel.find_child("Stats", true, false)
	_build_tooltip(root)
	for panel in [_pause_panel,_over_panel,_clear_panel]:
		var row := HBoxContainer.new()
		row.alignment = BoxContainer.ALIGNMENT_CENTER
		panel.find_child("Stats",true,false).get_parent().add_child(row)
		var action := UiStyle.button("繼續" if panel==_pause_panel else "再打一次",18,UiStyle.MOSS,Vector2(150,48))
		action.pressed.connect(main.toggle_pause if panel==_pause_panel else main.restart)
		row.add_child(action)
		if panel!=_pause_panel:
			var back := UiStyle.button("回城鎮",18,UiStyle.AMBER,Vector2(150,48))
			back.pressed.connect(main.return_to_town)
			row.add_child(back)


func _notification(what: int) -> void:
	if what in [NOTIFICATION_APPLICATION_FOCUS_OUT,NOTIFICATION_APPLICATION_PAUSED] and main and is_inside_tree() and not get_tree().paused and Engine.get_main_loop().get_script()==null:
		main.toggle_pause()


# ---------------------------------------------------------------- 建立各區塊

## 畫面四周的暗角，讓視線集中在中央。
func _build_vignette(root: Control) -> void:
	var gradient := Gradient.new()
	gradient.offsets = PackedFloat32Array([0.0, 0.55, 1.0])
	gradient.colors = PackedColorArray([Color(0, 0, 0, 0), Color(0, 0, 0, 0), Color(0.02, 0.04, 0.0, 0.6)])
	var texture := GradientTexture2D.new()
	texture.gradient = gradient
	texture.fill = GradientTexture2D.FILL_RADIAL
	texture.fill_from = Vector2(0.5, 0.5)
	texture.fill_to = Vector2(1.0, 1.0)
	texture.width = 256
	texture.height = 256

	var vignette := TextureRect.new()
	vignette.texture = texture
	vignette.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	vignette.stretch_mode = TextureRect.STRETCH_SCALE
	vignette.set_anchors_preset(Control.PRESET_FULL_RECT)
	vignette.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(vignette)


## 左上角：歪歪的頭像框、職業與等級的小牌子、生命條、經驗條。各元件分開擺，不包在同一塊面板裡。
func _build_character_block(root: Control) -> void:
	var holder := Control.new()
	holder.position = Vector2(16, 14)
	holder.size = Vector2(420, 100)
	root.add_child(holder)

	var frame := Panel.new()
	frame.size = Vector2(88, 88)
	frame.pivot_offset = Vector2(44, 44)
	frame.rotation = -0.05
	var frame_color := UiStyle.MOSS_DARK
	frame.add_theme_stylebox_override("panel", UiStyle.box(frame_color, 16, 4, UiStyle.STICKER, 5))
	holder.add_child(frame)

	# 底板保留圓角，角色以完整圖格置中。
	var face := Panel.new()
	face.position = Vector2(4, 4)
	face.size = Vector2(80, 80)
	face.add_theme_stylebox_override("panel", UiStyle.box(frame_color, 12, 0))
	frame.add_child(face)

	portrait = HeroView.new()
	portrait.model = main.player.model
	portrait.factor = 0.29
	portrait.position = Vector2(37,72)
	face.add_child(portrait)

	var tags := HBoxContainer.new()
	tags.position = Vector2(104, 0)
	tags.add_theme_constant_override("separation", 8)
	holder.add_child(tags)

	var name_tag := UiStyle.panel(UiStyle.MOSS, 8, 3)
	tags.add_child(name_tag)
	_name_label = UiStyle.outlined("", 17)
	name_tag.add_child(_pad(_name_label, 12, 0))

	var level_tag := UiStyle.panel(UiStyle.AMBER, 8, 3)
	tags.add_child(level_tag)
	_level_label = UiStyle.outlined("Lv 1", 17)
	level_tag.add_child(_pad(_level_label, 10, 0))

	_hp_bar = UiStyle.bar(UiStyle.HP_FILL, 26.0)
	_hp_bar.position = Vector2(104, 40)
	_hp_bar.size = Vector2(296, 26)
	holder.add_child(_hp_bar)
	_hp_label = UiStyle.outlined("", 15, Color.WHITE, 5)
	_hp_label.set_anchors_preset(Control.PRESET_FULL_RECT)
	_hp_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_hp_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	# 護盾：疊在生命條上緣的一條藍色細條，沒有護盾時不顯示。
	_shield_fill = ColorRect.new()
	_shield_fill.color = Color(0.45, 0.78, 1.0)
	_shield_fill.position = Vector2(4, 4)
	_shield_fill.size = Vector2(0, 5)
	_shield_fill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_hp_bar.add_child(_shield_fill)
	_hp_bar.add_child(_hp_label)

	_exp_bar = UiStyle.bar(UiStyle.EXP_FILL, 14.0)
	_exp_bar.position = Vector2(104, 76)
	_exp_bar.size = Vector2(224, 14)
	holder.add_child(_exp_bar)

	_exp_label = UiStyle.outlined("", 14, Color.WHITE, 5)
	_exp_label.position = Vector2(334, 71)
	_exp_label.size = Vector2(66, 22)
	_exp_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	holder.add_child(_exp_label)
	_buffs = UiStyle.outlined("", 16, UiStyle.STICKER, 5)
	_buffs.position = Vector2(0, 100)
	holder.add_child(_buffs)

	UiStyle.ignore_mouse(holder)


func _build_top_center(root: Control) -> void:
	var column := VBoxContainer.new()
	column.set_anchors_preset(Control.PRESET_CENTER_TOP)
	column.grow_horizontal = Control.GROW_DIRECTION_BOTH
	column.offset_top = 14
	column.add_theme_constant_override("separation", 8)
	root.add_child(column)

	var timer_row := CenterContainer.new()
	column.add_child(timer_row)
	var timer_board := UiStyle.panel(UiStyle.SLATE, 10, 5, 4)
	timer_row.add_child(timer_board)
	_time_label = UiStyle.label("00:00", 32, UiStyle.STICKER)
	timer_board.add_child(_pad(_time_label, 22, 0))

	var stat_row := CenterContainer.new()
	column.add_child(stat_row)
	var kills_board := UiStyle.panel(UiStyle.SLATE, 8, 0, 3)
	stat_row.add_child(kills_board)
	_kills_label = UiStyle.label("擊殺 0", 16, Color.WHITE)
	kills_board.add_child(_pad(_kills_label, 14, 1))

	# 頭目的血條：小頭目或首領在場時才顯示，名字在上、血條在下。
	_boss_panel = VBoxContainer.new()
	_boss_panel.add_theme_constant_override("separation", 2)
	_boss_panel.visible = false
	column.add_child(_boss_panel)
	_boss_name = UiStyle.outlined("", 20, UiStyle.STICKER, 6)
	_boss_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_boss_panel.add_child(_boss_name)
	_boss_bar = UiStyle.bar(UiStyle.HP_FILL, 18.0)
	_boss_bar.custom_minimum_size = Vector2(440, 18)
	_boss_panel.add_child(_boss_bar)

	UiStyle.ignore_mouse(column)


## 右上角：本局傷害的深色板子，以及最右邊的小地圖。
func _build_top_right(root: Control) -> void:
	var row := HBoxContainer.new()
	row.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	row.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	row.offset_top = 14
	row.offset_right = -18
	row.add_theme_constant_override("separation", 14)
	row.alignment = BoxContainer.ALIGNMENT_END
	root.add_child(row)

	# 傷害板靠上對齊，不跟著小地圖拉高。
	var board_holder := VBoxContainer.new()
	row.add_child(board_holder)
	var board := UiStyle.panel(UiStyle.SLATE, 10, 4, 3)
	board.custom_minimum_size = Vector2(230, 0)
	board_holder.add_child(board)

	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 2)
	board.add_child(_pad(column, 14, 8))
	column.add_child(UiStyle.label("本局傷害", 16, UiStyle.AMBER))
	_damage_label = UiStyle.label("", 16, Color(0.93, 0.93, 0.88))
	column.add_child(_damage_label)

	# 小地圖：上面是關卡名稱的牌子，下面是地圖。
	var map_column := VBoxContainer.new()
	map_column.add_theme_constant_override("separation", 6)
	row.add_child(map_column)

	var name_row := CenterContainer.new()
	map_column.add_child(name_row)
	var name_tag := UiStyle.panel(UiStyle.MOSS, 8, 3)
	name_row.add_child(name_tag)
	name_tag.add_child(_pad(UiStyle.outlined(main.stage.title, 15, Color.WHITE, 5), 10, 0))

	var map_frame := UiStyle.panel(UiStyle.INK, 8, 5, 4)
	map_column.add_child(map_frame)
	_mini_map = MiniMap.new()
	_mini_map.main = main
	_mini_map.custom_minimum_size = Vector2(MINI_MAP_SIZE, MINI_MAP_SIZE)
	map_frame.add_child(_mini_map)

	# 小地圖下方：距離小頭目與首領出場還有多久。
	var timer_board := UiStyle.panel(UiStyle.SLATE, 8, 0, 3)
	map_column.add_child(timer_board)
	var timer_rows := VBoxContainer.new()
	timer_rows.add_theme_constant_override("separation", 0)
	timer_board.add_child(_pad(timer_rows, 12, 5))
	_miniboss_label = _add_countdown_row(timer_rows, "小王", UiStyle.AMBER)
	_boss_label = _add_countdown_row(timer_rows, "首領", UiStyle.HP_FILL.lightened(0.25))

	UiStyle.ignore_mouse(row)


## 倒數的一列：左邊是名稱，右邊是剩餘時間。回傳右邊的那個標籤。
func _add_countdown_row(parent: Control, title: String, color: Color) -> Label:
	var row := HBoxContainer.new()
	parent.add_child(row)
	row.add_child(UiStyle.label(title, 16, color))
	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(spacer)
	var value := UiStyle.label("", 16, Color(0.93, 0.93, 0.88))
	row.add_child(value)
	return value


## 倒數的文字：還沒到寫剩餘時間，已經出場了寫「已出現」。
func countdown_text(seconds_left: float) -> String:
	if seconds_left < 0.0:
		return "已出現"
	return _format_time(ceilf(seconds_left))


func _build_bottom_bars(root: Control) -> void:
	var column := VBoxContainer.new()
	column.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	column.grow_horizontal = Control.GROW_DIRECTION_BOTH
	column.grow_vertical = Control.GROW_DIRECTION_BEGIN
	column.offset_bottom = -20
	column.add_theme_constant_override("separation", 12)
	root.add_child(column)

	# 道具欄的邊框表示品階。
	var item_center := CenterContainer.new()
	column.add_child(item_center)
	var item_row := HBoxContainer.new()
	item_row.add_theme_constant_override("separation", 8)
	item_center.add_child(item_row)
	for index in ITEM_SLOTS:
		var slot := UiStyle.icon_slot(38, 8, Color(UiStyle.INK, 0.68), 2)
		UiStyle.set_icon(slot, "", "+")
		(slot.get_node("Fallback") as Label).add_theme_color_override("font_color", Color(1, 1, 1, 0.45))
		item_row.add_child(slot)
		_item_slots.append(slot)

	# 技能欄：每一格都是獨立的方塊，不包在同一塊底板裡。
	var skill_center := CenterContainer.new()
	column.add_child(skill_center)
	var skill_row := HBoxContainer.new()
	skill_row.add_theme_constant_override("separation", 14)
	skill_center.add_child(skill_row)
	# 普攻：排在最左邊、琥珀色底的一格，和技能之間用一條墨線隔開。
	_basic_slot = UiStyle.icon_slot(64, 12, UiStyle.AMBER.lerp(UiStyle.PAPER, 0.45), 4, 4)
	UiStyle.set_icon(_basic_slot, main.player.combat.basic_icon(), "普")
	_basic_slot.add_child(CooldownCover.new())
	_add_tier_dot(_basic_slot, 64)
	skill_row.add_child(_basic_slot)
	var divider_holder := CenterContainer.new()
	skill_row.add_child(divider_holder)
	var divider := ColorRect.new()
	divider.color = Color(UiStyle.INK, 0.75)
	divider.custom_minimum_size = Vector2(4, 44)
	divider_holder.add_child(divider)

	for index in SKILL_SLOTS:
		var slot := UiStyle.icon_slot(64, 12, UiStyle.PAPER, 4, 4)
		slot.add_child(CooldownCover.new())
		_add_tier_dot(slot, 64)
		skill_row.add_child(slot)
		_skill_slots.append(slot)

	# 被動欄：接在技能欄右邊，格子小一號。
	var gap := Control.new()
	gap.custom_minimum_size = Vector2(10, 0)
	skill_row.add_child(gap)
	for index in PASSIVE_SLOTS:
		var holder := CenterContainer.new()
		skill_row.add_child(holder)
		var slot := UiStyle.icon_slot(44, 10, UiStyle.PAPER_DARK, 3, 3)
		_add_tier_dot(slot, 44)
		holder.add_child(slot)
		_passive_slots.append(slot)

	UiStyle.ignore_mouse(column)


## 在圖示格右上角加一顆小圓牌，上面寫這張卡的等級。
func _add_tier_dot(slot: Panel, slot_size: float) -> void:
	var dot := Panel.new()
	dot.name = "Dot"
	dot.size = Vector2(24, 24)
	dot.position = Vector2(slot_size - 15, -9)
	dot.add_theme_stylebox_override("panel", UiStyle.box(UiStyle.AMBER, 12, 3))
	dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var number := UiStyle.label("1", 14)
	number.name = "Num"
	number.set_anchors_preset(Control.PRESET_FULL_RECT)
	number.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	number.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	number.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dot.add_child(number)
	slot.add_child(dot)


## 畫面正中央的對話框：苔綠色的標題、統計文字、操作提示。
func _build_dialog(root: Control, title: String, hint: String) -> Control:
	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	center.visible = false
	root.add_child(center)

	var board := UiStyle.panel(UiStyle.PAPER, 14, 9, 4)
	board.custom_minimum_size = Vector2(400, 0)
	center.add_child(board)

	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 0)
	board.add_child(column)

	var header := PanelContainer.new()
	var header_style := UiStyle.box(UiStyle.MOSS, 0, 0)
	header_style.corner_radius_top_left = 10
	header_style.corner_radius_top_right = 10
	header_style.border_width_bottom = 4
	header_style.border_color = UiStyle.INK
	header.add_theme_stylebox_override("panel", header_style)
	column.add_child(header)
	var title_label := UiStyle.outlined(title, 32, Color.WHITE, 8)
	title_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	header.add_child(_pad(title_label, 24, 8))

	var body := VBoxContainer.new()
	body.add_theme_constant_override("separation", 14)
	column.add_child(_pad(body, 28, 22))

	var stats := UiStyle.label("", 24)
	stats.name = "Stats"
	stats.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	stats.visible = false
	body.add_child(stats)

	var hint_label := UiStyle.label(hint, 19, UiStyle.TEXT_SOFT)
	hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	body.add_child(hint_label)

	UiStyle.ignore_mouse(center)
	return center


func _build_chest(root: Control) -> void:
	_chest_panel = _build_dialog(root, "發現寶箱", "空白鍵開啟　　Esc 離開")
	_chest_stats = _chest_panel.find_child("Stats", true, false)
	_chest_stats.visible = true
	var body := _chest_stats.get_parent()
	var picture := TextureRect.new()
	picture.texture = SpriteLibrary.texture(RunItems.icon("chest"))
	picture.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	picture.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	picture.custom_minimum_size.y = 100
	body.add_child(picture)
	body.move_child(picture, 0)
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 16)
	body.add_child(row)
	_open_button = UiStyle.button("開啟", 20, UiStyle.AMBER, Vector2(144, 46))
	_open_button.pressed.connect(main.open_chest)
	row.add_child(_open_button)
	var leave := UiStyle.button("離開", 20, UiStyle.PAPER, Vector2(144, 46))
	leave.pressed.connect(main.leave_chest)
	row.add_child(leave)


func show_chest(price: int, gold: int) -> void:
	_open_button.disabled = gold < price
	_open_button.text = "金幣不足" if gold < price else "開啟"
	var cost := "免費開啟" if price == 0 else "開啟費用　%d 金幣" % price
	_chest_stats.text = "%s\n本局持有　%d 金幣" % [cost, gold]
	_chest_panel.visible = true
	_overlay.visible = true
	_open_frames = 0


func hide_chest() -> void:
	_chest_panel.visible = false
	_overlay.visible = false


func refresh_items() -> void:
	var ids: Array = main.items.tiers.keys()
	for i in ids.size():
		var id: String = ids[i]
		var slot := _item_slots[i]
		var color := UiStyle.tier_color(main.items.tiers[id])
		slot.add_theme_stylebox_override("panel", UiStyle.box(UiStyle.PAPER, 8, 3, color, 3))
		UiStyle.set_icon(slot, RunItems.icon(id))


func _build_level_panel(root: Control) -> Control:
	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	center.visible = false
	center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(center)

	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 8)
	column.mouse_filter = Control.MOUSE_FILTER_IGNORE
	center.add_child(column)

	_level_title = UiStyle.outlined("升級！", 44, UiStyle.STICKER, 10)
	_level_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	column.add_child(_level_title)

	# 等級的牌子，以及目前持有的技能。
	var info_row := CenterContainer.new()
	column.add_child(info_row)
	var info := HBoxContainer.new()
	info.add_theme_constant_override("separation", 12)
	info_row.add_child(info)

	var level_tag := UiStyle.panel(UiStyle.AMBER, 8, 3)
	info.add_child(level_tag)
	_level_tag = UiStyle.outlined("", 18)
	_level_tag.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	level_tag.add_child(_pad(_level_tag, 14, 4))

	var strip := UiStyle.panel(UiStyle.SLATE, 10, 0, 3)
	info.add_child(strip)
	_reroll = UiStyle.button("",17,UiStyle.AMBER,Vector2(130,42))
	_reroll.pressed.connect(func():
		if main.rerolls>0 and not main.choosing_item and not main.promotion_pending:
			main.rerolls -= 1
			main._open_level_up())
	info.add_child(_reroll)
	var strip_box := HBoxContainer.new()
	strip_box.add_theme_constant_override("separation", 8)
	strip.add_child(_pad(strip_box, 12, 6))
	_strip_label = UiStyle.label("", 16, Color.WHITE)
	_strip_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	strip_box.add_child(_strip_label)
	for index in maxi(ITEM_SLOTS, SKILL_SLOTS):
		var slot := UiStyle.icon_slot(36, 8, UiStyle.PAPER, 3)
		strip_box.add_child(slot)
		_strip_slots.append(slot)

	# 卡片上方有凸出去的貼紙，下方有凸出去的鍵帽，上下各留一點空間。
	var gap_above := Control.new()
	gap_above.custom_minimum_size = Vector2(0, 18)
	column.add_child(gap_above)

	var card_row := HBoxContainer.new()
	card_row.alignment = BoxContainer.ALIGNMENT_CENTER
	card_row.add_theme_constant_override("separation", 34)
	card_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	column.add_child(card_row)
	for index in 3:
		var card := ChoiceCard.new()
		card.chosen.connect(func() -> void: main.choose(index))
		card.hovered.connect(func() -> void: _select_card(index))
		card_row.add_child(card)
		_cards.append(card)

	var gap_below := Control.new()
	gap_below.custom_minimum_size = Vector2(0, 22)
	column.add_child(gap_below)

	var hint := UiStyle.outlined("", 17, Color(0.95, 0.94, 0.88), 5)
	_choice_hint = hint
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	column.add_child(hint)

	for child in column.get_children():
		if child != card_row:
			UiStyle.ignore_mouse(child)
	_reroll.mouse_filter = Control.MOUSE_FILTER_STOP
	return center


## 在一個節點外面包一層留白。
func _pad(content: Control, horizontal: int, vertical: int) -> MarginContainer:
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", horizontal)
	margin.add_theme_constant_override("margin_right", horizontal)
	margin.add_theme_constant_override("margin_top", vertical)
	margin.add_theme_constant_override("margin_bottom", vertical)
	margin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	margin.add_child(content)
	return margin


# ---------------------------------------------------------------- 每幀更新

func _process(_delta: float) -> void:
	if main == null:
		return
	if _level_up_open or _chest_panel.visible:
		_open_frames += 1
	var player: Player = main.player
	var max_hp := player.stats.max_hp()
	var exp_needed: int = GameData.exp_to_next(main.level)

	_name_label.text = Jobs.LIST[main.job_index]["title" if player.advanced else "name"]
	_level_label.text = "Lv %d" % main.level
	_hp_bar.max_value = max_hp
	_hp_bar.value = player.hp
	var shield_cap := player.stats.shield() + (Player.GUARD_AMOUNT if player.guard_shield > 0.0 else 0.0)
	var shield := player.shield + player.guard_shield
	if shield_cap > 0.0:
		_hp_label.text = "%d / %d　盾 %d" % [ceili(player.hp), roundi(max_hp), ceili(shield)]
	else:
		_hp_label.text = "%d / %d" % [ceili(player.hp), roundi(max_hp)]
	_shield_fill.visible = shield_cap > 0.0
	_shield_fill.size.x = (_hp_bar.size.x - 8.0) * clampf(shield / maxf(shield_cap, 1.0), 0.0, 1.0)
	_exp_bar.max_value = exp_needed
	_exp_bar.value = main.experience
	_exp_label.text = "%.1f%%" % (100.0 * main.experience / exp_needed)
	_time_label.text = _format_time(main.elapsed)
	_kills_label.text = "擊殺 %s　金幣 %d" % [_format_number(main.kills), main.items.gold]
	var effects := PackedStringArray()
	if player.rage_left > 0.0:
		effects.append("狂暴 %d 秒" % ceili(player.rage_left))
	if player.haste_left > 0.0:
		effects.append("疾風 %d 秒" % ceili(player.haste_left))
	if player.guard_shield > 0.0:
		effects.append("守護 %d" % ceili(player.guard_shield))
	_buffs.text = "　".join(effects)

	_damage_label.text = _damage_text()
	_miniboss_label.text = countdown_text(main.stage.countdown(main.elapsed,false))
	_boss_label.text = countdown_text(main.stage.countdown(main.elapsed,true))

	var boss: Enemy = main.enemies.current_boss()
	_boss_panel.visible = boss != null
	if boss != null:
		_boss_name.text = ("首領　" if boss.rank == "boss" else "小王　") + boss.display_name
		if boss.boss_state!="idle" and not boss.move_name.is_empty():
			_boss_name.text += "　·　"+boss.move_name
		_boss_bar.max_value = boss.max_hp
		_boss_bar.value = maxf(boss.hp, 0.0)
	_refresh_slots(_skill_slots, main.loadout.skill_cards())
	_refresh_slots(_passive_slots, main.loadout.passive_cards())
	_refresh_cooldowns()
	if touch_slot>=0:
		update_tooltip(touch_point if Time.get_ticks_msec()-touch_time>=340 else Vector2(-1,-1))
	elif tooltip_point_override!=null or not DisplayServer.is_touchscreen_available():
		update_tooltip(tooltip_point_override if tooltip_point_override != null else get_viewport().get_mouse_position())
	else:
		_tooltip.visible = false


# ---------------------------------------------------------------- 滑鼠提示

## 說明框：紙張底的小板子，標題、流派與定位、目前的效果。排在所有面板的上面。
func _build_tooltip(root: Control) -> void:
	_tooltip = UiStyle.panel(UiStyle.SLATE, 10, 5, 4)
	_tooltip.visible = false
	_tooltip.z_index = 20
	root.add_child(_tooltip)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 2)
	_tooltip.add_child(_pad(column, 14, 8))
	_tooltip_title = UiStyle.label("", 20, UiStyle.STICKER)
	column.add_child(_tooltip_title)
	_tooltip_subtitle = UiStyle.label("", 14, UiStyle.MOSS)
	column.add_child(_tooltip_subtitle)
	_tooltip_body = UiStyle.label("", 16, UiStyle.PAPER)
	column.add_child(_tooltip_body)
	UiStyle.ignore_mouse(_tooltip)


## 畫面上這個位置是哪一張卡。空的技能格與被動格不算；道具格回傳 "item"。
func card_at(point: Vector2) -> String:
	if _basic_slot.get_global_rect().has_point(point):
		return CardData.BASIC
	var skill_cards: Array[String] = main.loadout.skill_cards()
	var found := _card_in_slots(_skill_slots, skill_cards, point)
	if found == "":
		found = _card_in_slots(_passive_slots, main.loadout.passive_cards(), point)
	# 升級面板上方那一排小圖示也可以看說明，選卡時方便比較。
	if found == "" and _level_up_open and not main.choosing_item:
		found = _card_in_slots(_strip_slots, skill_cards, point)
	if found == "":
		var slots := _strip_slots if main.choosing_item else _item_slots
		for i in slots.size():
			if slots[i].get_global_rect().has_point(point):
				return "item:" + main.items.tiers.keys()[i] if i < main.items.tiers.size() else "item"
	return found


func _card_in_slots(slots: Array[Panel], cards: Array[String], point: Vector2) -> String:
	for index in mini(slots.size(), cards.size()):
		if slots[index].is_visible_in_tree() and slots[index].get_global_rect().has_point(point):
			return cards[index]
	return ""


## 依滑鼠的位置顯示或收起說明框。每一幀呼叫一次，數字會跟著目前的狀態更新。
func update_tooltip(point: Vector2) -> void:
	hovered_card = card_at(point)
	if hovered_card == "":
		_tooltip.visible = false
		return
	if hovered_card == "item":
		_tooltip_title.text = "道具格"
		_tooltip_subtitle.text = "空的"
		_tooltip_body.text = "開啟寶箱取得道具，重複選取可升階"
	elif hovered_card.begins_with("item:"):
		var id := hovered_card.trim_prefix("item:")
		var tier: int = main.items.tiers[id]
		_tooltip_title.text = RunItems.DATA[id].name
		_tooltip_subtitle.text = "局內道具　" + GameData.TIER_NAMES[tier]
		_tooltip_body.text = RunItems.describe(id, tier)
	else:
		_tooltip_title.text = CardInfo.title(hovered_card, main.loadout)
		_tooltip_subtitle.text = _name_label.text + "｜普攻" if hovered_card == "basic" else CardInfo.subtitle(hovered_card)
		_tooltip_body.text = "\n".join(CardInfo.lines(hovered_card, main))
	_tooltip.visible = true
	_tooltip.reset_size()
	# 預設擺在滑鼠上方；太靠近畫面上緣就改擺下方，左右不超出畫面。
	var screen := get_viewport().get_visible_rect().size
	var box := _tooltip.size
	var x := clampf(point.x - box.x / 2.0, 8.0, maxf(screen.x - box.x - 8.0, 8.0))
	var y := point.y - box.y - 20.0
	if y < 8.0:
		y = point.y + 26.0
	_tooltip.position = Vector2(x, y)


## 技能欄的冷卻遮罩：普攻與每一張會自己出手的技能卡各自顯示還剩多久。
func _refresh_cooldowns() -> void:
	var basic: SkillBase = main.basic
	(_basic_slot.get_node("Dot/Num") as Label).text = str(main.loadout.level_of(CardData.BASIC))
	(_basic_slot.get_node("Cooldown") as CooldownCover).set_cooldown(basic.cooldown_left(), basic.cooldown_total())
	var cards: Array[String] = main.loadout.skill_cards()
	for index in _skill_slots.size():
		var cover: CooldownCover = _skill_slots[index].get_node("Cooldown")
		var skill: SkillBase = main.skills.get(cards[index]) if index < cards.size() else null
		if skill == null:
			cover.set_cooldown(0.0, 0.0)
		else:
			cover.set_cooldown(skill.cooldown_left(), skill.cooldown_total())


## 本局傷害：每個會造成傷害的技能一行，附上佔全部傷害的比例。
func _damage_text() -> String:
	var skills: Array[SkillBase] = main.damage_skills()
	var total := 0.0
	for skill in skills:
		total += skill.total_damage
	if total <= 0.0:
		return "尚未造成傷害"
	var lines := PackedStringArray()
	for skill in skills:
		# 還沒造成傷害的技能先不列。
		if skill.total_damage <= 0.0:
			continue
		lines.append("%s　%s（%d%%）" % [skill.display_name(), _format_number(skill.total_damage), roundi(100.0 * skill.total_damage / total)])
	return "\n".join(lines)


## 把持有的卡片畫進一排圖示格，沒用到的格子畫成空格。
func _refresh_slots(slots: Array[Panel], cards: Array[String]) -> void:
	for index in slots.size():
		var slot := slots[index]
		var owned := index < cards.size()
		if owned:
			var info := CardData.info(cards[index])
			UiStyle.set_icon(slot, info["icon"], String(info["name"]).left(1))
		else:
			UiStyle.set_icon(slot, "", "+")
		# 空格畫得淡一點。
		slot.self_modulate = Color.WHITE if owned else Color(1, 1, 1, 0.55)
		var dot: Panel = slot.get_node_or_null("Dot")
		if dot != null:
			dot.visible = owned
			if owned:
				(dot.get_node("Num") as Label).text = str(main.loadout.level_of(cards[index]))


func _format_time(seconds: float) -> String:
	var total := int(seconds)
	return "%02d:%02d" % [total / 60, total % 60]


## 加上千分位逗號。
func _format_number(value: float) -> String:
	var digits := str(int(round(value)))
	var result := ""
	while digits.length() > 3:
		result = "," + digits.right(3) + result
		digits = digits.left(digits.length() - 3)
	return digits + result


# ---------------------------------------------------------------- 輸入與面板

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch and main:
		if event.pressed and not card_at(event.position).is_empty() and not main.game_over:
			touch_slot = event.index
			touch_point = event.position
			touch_time = Time.get_ticks_msec()
			get_viewport().set_input_as_handled()
		elif not event.pressed and event.index==touch_slot:
			touch_slot = -1
	elif event is InputEventScreenDrag and touch_slot==event.index and event.position.distance_to(touch_point)>12:
		touch_slot = -1
	if main == null or not (event is InputEventKey) or not event.pressed or event.echo:
		return
	var key: Key = event.keycode

	if _chest_panel.visible:
		if key == KEY_ESCAPE:
			main.leave_chest()
		elif key in [KEY_SPACE, KEY_ENTER, KEY_KP_ENTER] and _open_frames >= CONFIRM_DELAY_FRAMES:
			main.open_chest()
	elif _level_up_open:
		var count: int = main.current_choices.size()
		if key == KEY_1 or key == KEY_KP_1:
			main.choose(0)
		elif key == KEY_2 or key == KEY_KP_2:
			main.choose(1)
		elif key == KEY_3 or key == KEY_KP_3:
			main.choose(2)
		elif key == KEY_LEFT or key == KEY_A:
			_select_card((selected_index - 1 + count) % count)
		elif key == KEY_RIGHT or key == KEY_D:
			_select_card((selected_index + 1) % count)
		elif key == KEY_SPACE or key == KEY_ENTER or key == KEY_KP_ENTER:
			# 面板剛跳出來的那一瞬間不接受確認，避免手還按著就誤選。
			if _open_frames >= CONFIRM_DELAY_FRAMES:
				main.choose(selected_index)
	elif main.game_over:
		# 結算面板出現之後才接受重來，倒下的動作播放期間不接受。
		if _over_panel.visible or _clear_panel.visible:
			if key == KEY_R:
				main.restart()
			elif key == KEY_SPACE or key == KEY_ENTER or key == KEY_KP_ENTER:
				main.return_to_town()
	elif key == KEY_ESCAPE:
		main.toggle_pause()


## 把第 index 張卡設成目前選到的那一張。
func _select_card(index: int) -> void:
	selected_index = index
	for card_index in _cards.size():
		_cards[card_index].set_selected(card_index == index)


func is_level_up_open() -> bool:
	return _level_up_open


func promote() -> void:
	portrait.queue_redraw()
	UiStyle.set_icon(_basic_slot,main.player.combat.basic_icon(),"普")
	var slot := UiStyle.icon_slot(64,12,UiStyle.PAPER,4,4)
	slot.add_child(CooldownCover.new())
	_add_tier_dot(slot,64)
	var last := _skill_slots.back() as Panel
	last.get_parent().add_child(slot)
	last.get_parent().move_child(slot,last.get_index()+1)
	_skill_slots.append(slot)


func show_level_up(choices: Array[Dictionary], title: String = "升級！") -> void:
	_level_up_open = true
	_overlay.visible = true
	_level_panel.visible = true
	_level_tag.text = "戰鬥等級 %d" % main.level
	_level_title.text = title
	_reroll.visible = main.rerolls>0 and not main.choosing_item and not main.promotion_pending
	_reroll.text = "重抽 %d"%main.rerolls
	_choice_hint.text = "空白鍵或點擊角色確認轉職" if choices.size()==1 else "左右鍵選卡片　空白鍵確認　也可以按 1、2、3 或用滑鼠點選"
	if DisplayServer.is_touchscreen_available(): _choice_hint.text = "點擊卡片確認　長按技能查看說明"
	var owned_skills: Array[String] = main.loadout.skill_cards()
	for i in _strip_slots.size():
		_strip_slots[i].visible = i < (ITEM_SLOTS if main.choosing_item else _skill_slots.size())
	if main.choosing_item:
		var ids: Array = main.items.tiers.keys()
		_level_tag.text = "金幣 %d" % main.items.gold
		_strip_label.text = "道具 %d/%d" % [ids.size(), ITEM_SLOTS]
		for i in ITEM_SLOTS:
			_strip_slots[i].self_modulate = Color.WHITE
			UiStyle.set_icon(_strip_slots[i], RunItems.icon(ids[i]) if i < ids.size() else "", "+")
	else:
		_strip_label.text = "技能 %d/%d" % [owned_skills.size(), _skill_slots.size()]
		_refresh_slots(_strip_slots, owned_skills)
	for index in _cards.size():
		var card := _cards[index]
		card.visible = index < choices.size()
		if card.visible:
			card.setup(index, choices[index])
	_open_frames = 0
	_select_card(0)


func hide_level_up() -> void:
	_level_up_open = false
	_overlay.visible = false
	_level_panel.visible = false


func set_pause_visible(is_paused: bool) -> void:
	_overlay.visible = is_paused
	_pause_panel.visible = is_paused


var loot_notice: Label
var notice_tween: Tween


func show_loot(title: String) -> void:
	if not loot_notice:
		loot_notice = UiStyle.outlined("",18,UiStyle.STICKER,4)
		loot_notice.position = Vector2(24,164)
		add_child(loot_notice)
	if notice_tween and notice_tween.is_running():
		notice_tween.kill()
		loot_notice.text = "\n".join(loot_notice.text.split("\n").slice(-3))+"\n＋ "+title
	else:
		loot_notice.text = "＋ "+title
	loot_notice.modulate.a = 1
	notice_tween = create_tween()
	notice_tween.tween_interval(2)
	notice_tween.tween_property(loot_notice,"modulate:a",0.0,0.35)


func show_game_over() -> void:
	if loot_notice: loot_notice.hide()
	_level_up_open = false
	_level_panel.visible = false
	_pause_panel.visible = false
	_overlay.visible = true
	_over_panel.visible = true
	_over_stats.add_theme_font_size_override("font_size",18)
	_over_stats.visible = true
	_over_stats.text = "存活時間　%s\n戰鬥等級　%d\n擊殺　%s" % [_format_time(main.elapsed), main.level, _format_number(main.kills)] + settlement_text()


func show_stage_clear() -> void:
	if loot_notice: loot_notice.hide()
	_level_up_open = false
	_level_panel.visible = false
	_pause_panel.visible = false
	_overlay.visible = true
	_clear_panel.visible = true
	_clear_stats.add_theme_font_size_override("font_size",18)
	_clear_stats.visible = true
	var destination: String = "蝕心已淨化　六關通關" if main.stage.number==6 else "下一關　"+StageData.TITLES[main.stage.number]
	_clear_stats.text = destination+"\n通關時間　%s\n戰鬥等級　%d\n擊殺　%s" % [_format_time(main.elapsed), main.level, _format_number(main.kills)] + settlement_text()


## 結算畫面下半段：這一局換到多少經驗，地圖外的等級有沒有升。
func settlement_text() -> String:
	var result: Dictionary = main.settlement
	if result.is_empty():
		return ""
	var lines := PackedStringArray(["", "獲得經驗　+%d" % roundi(result["exp"])])
	lines.append("帶回金幣　+%d" % result.get("gold", 0))
	var loot: Dictionary = result.get("loot",{})
	if not loot.is_empty() and not loot.names.is_empty():
		lines.append("裝備 %d　卡片 %d　蛋 %d　精煉石 %d"%[loot.gear,loot.card,loot.egg,loot.stone])
		var recent := PackedStringArray(loot.names.slice(-3))
		lines.append("、".join(recent)+(" 等" if loot.names.size()>3 else ""))
		if loot.gold: lines.append("含重複蛋折算 %d 金幣"%loot.gold)
		if loot.overflow: lines.append("背包滿，暫存 %d 件"%loot.overflow)
	var names := PackedStringArray()
	for id: String in main.items.tiers:
		names.append(RunItems.DATA[id].name)
	if not names.is_empty():
		lines.append("本局道具　" + "、".join(names))
	lines.append("基礎等級　%s" % _level_change(result["base_before"], result["base_after"]))
	lines.append("職業等級　%s" % _level_change(result["job_before"], result["job_after"]))
	if result["attr_points_gained"] > 0:
		lines.append("屬性點　+%d" % result["attr_points_gained"])
	if result["talent_points_gained"] > 0:
		lines.append("天賦點　+%d" % result["talent_points_gained"])
	return "\n".join(lines)


func _level_change(before: int, after: int) -> String:
	return "Lv %d" % after if before == after else "Lv %d → Lv %d" % [before, after]
