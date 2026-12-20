class_name ChoiceCard
extends Control
## 三選一用的卡片，造型像一張貼紙：紙張底、粗墨色外框、硬陰影。
## 上方是品階或類別的色帶，中間是微微歪斜的圖示框，下緣凸出一顆鍵帽標示要按哪個鍵，
## 第一次出現的卡片右上角貼一顆「新」的星爆貼紙。滑鼠移上去時卡片會翹起來。

signal chosen
signal hovered

const CARD_SIZE := Vector2(270, 350)
const BAND_HEIGHT := 42.0

var dimensions := CARD_SIZE
var _body: Control
var _button: Button
var _band: Panel
var _ribbon: TextureRect
var _band_label: Label
var icon_holder: Control
var _icon: Panel
var _tags: Label
var _name: Label
var _subtitle: Label
var _desc: Label
var _key_label: Label
var _sticker: Control
var _styles := {}
var _tween: Tween
## 每張卡片翹起來的方向不同，看起來比較隨性。
var _tilt := 0.02
var _selected := false


func _init() -> void:
	custom_minimum_size = CARD_SIZE


func _ready() -> void:
	# 所有看得到的東西都放在 _body 裡，動畫只動它，不去動被版面容器管理的卡片本身。
	_body = Control.new()
	_body.set_anchors_preset(Control.PRESET_FULL_RECT)
	_body.pivot_offset = dimensions / 2.0
	add_child(_body)

	_button = Button.new()
	_button.set_anchors_preset(Control.PRESET_FULL_RECT)
	_button.focus_mode = Control.FOCUS_NONE
	for state: String in ["normal", "hover", "pressed"]:
		var style := UiStyle.box(UiStyle.PAPER, 14, 4, UiStyle.INK, 7)
		_styles[state] = style
		_button.add_theme_stylebox_override(state, style)
	_styles["hover"].bg_color = Color(1.0, 0.98, 0.90)
	_styles["hover"].shadow_offset = Vector2(11, 11)
	_styles["pressed"].bg_color = UiStyle.PAPER_DARK
	_styles["pressed"].shadow_offset = Vector2(3, 3)
	_button.pressed.connect(func() -> void: chosen.emit())
	# 滑鼠移上來時只通知外面，由介面決定哪一張是「目前選到的」，
	# 這樣滑鼠和鍵盤的選取才會是同一個。
	_button.mouse_entered.connect(func() -> void: hovered.emit())
	_body.add_child(_button)

	# 上方的色帶：顏色代表品階，文字是品階名或類別。
	_band = Panel.new()
	_band.position = Vector2(4, 4)
	_band.size = Vector2(dimensions.x - 8, BAND_HEIGHT)
	var band_style := UiStyle.box(UiStyle.NO_TIER, 0, 0)
	band_style.corner_radius_top_left = 10
	band_style.corner_radius_top_right = 10
	band_style.border_width_bottom = 4
	band_style.border_color = UiStyle.INK
	_band.add_theme_stylebox_override("panel", band_style)
	_body.add_child(_band)
	_band_label = UiStyle.outlined("", 20)
	_band_label.set_anchors_preset(Control.PRESET_FULL_RECT)
	_band_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_band_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_band.add_child(_band_label)

	var content := VBoxContainer.new()
	content.set_anchors_preset(Control.PRESET_FULL_RECT)
	content.offset_left = 18
	content.offset_right = -18
	content.offset_top = BAND_HEIGHT + (5 if dimensions!=CARD_SIZE else 18)
	content.offset_bottom = -26
	content.add_theme_constant_override("separation", 4)
	_body.add_child(content)

	# 微微歪斜的圖示框。
	_tags = UiStyle.label("",14,UiStyle.TEXT_SOFT)
	_tags.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_tags.visible = false
	content.add_child(_tags)
	icon_holder = Control.new()
	icon_holder.custom_minimum_size = Vector2(0, 104)
	content.add_child(icon_holder)
	_icon = UiStyle.icon_slot(92, 16, Color(0.86, 0.92, 0.80), 4, 4)
	_icon.position = Vector2((dimensions.x - 36 - 92) / 2.0, 4)
	_icon.pivot_offset = Vector2(46, 46)
	_icon.rotation = -0.07
	icon_holder.add_child(_icon)

	_name = UiStyle.label("", 25)
	_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	content.add_child(_name)

	_subtitle = UiStyle.label("", 16, UiStyle.TEXT_SOFT)
	_subtitle.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	content.add_child(_subtitle)

	# 一小段粗線當分隔。
	var rule_row := CenterContainer.new()
	rule_row.custom_minimum_size = Vector2(0, 16)
	content.add_child(rule_row)
	var rule := ColorRect.new()
	rule.color = UiStyle.MOSS_DARK
	rule.custom_minimum_size = Vector2(104, 2)
	rule_row.add_child(rule)

	_desc = UiStyle.label("", 18)
	_desc.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_desc.autowrap_mode = TextServer.AUTOWRAP_ARBITRARY
	_desc.custom_minimum_size = Vector2(dimensions.x - 36, 0)
	content.add_child(_desc)

	# 下緣凸出的鍵帽，標示鍵盤要按哪個數字。
	var keycap := Panel.new()
	keycap.size = Vector2(44, 36)
	keycap.position = Vector2((dimensions.x - 44) / 2.0, dimensions.y - 20)
	keycap.add_theme_stylebox_override("panel", UiStyle.box(UiStyle.SLATE, 8, 3, UiStyle.AMBER, 4))
	_body.add_child(keycap)
	_key_label = UiStyle.label("", 20, UiStyle.STICKER)
	_key_label.set_anchors_preset(Control.PRESET_FULL_RECT)
	_key_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_key_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	keycap.add_child(_key_label)

	# 「新」的星爆貼紙，貼在右上角、超出卡片一點。
	var sticker := StarBurst.new()
	sticker.size = Vector2(62, 62)
	sticker.position = Vector2(dimensions.x - 44, -22)
	sticker.pivot_offset = Vector2(31, 31)
	sticker.rotation = 0.2
	_body.add_child(sticker)
	var sticker_text := UiStyle.label("新", 22)
	sticker_text.set_anchors_preset(Control.PRESET_FULL_RECT)
	sticker_text.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sticker_text.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	sticker.add_child(sticker_text)
	_sticker = sticker

	# 除了按鈕本身，其餘裝飾都不攔截滑鼠。
	for child in _body.get_children():
		if child != _button:
			UiStyle.ignore_mouse(child)


## 填入第 index 個選項的內容。choice 的欄位見 main.gd 的 build_choices。
func setup(index: int, choice: Dictionary) -> void:
	var tier: int = choice.get("tier", -1)
	var color: Color = choice.get("color",UiStyle.tier_color(tier))

	_key_label.text = str(index + 1)
	_band_label.text = choice.get("category", "")
	(_band.get_theme_stylebox("panel") as StyleBoxFlat).bg_color = color
	_sticker.visible = choice.get("is_new", false)
	_name.text = choice.get("title", "")
	_subtitle.text = choice.get("subtitle", "")
	_desc.text = choice.get("desc", "")
	_tags.text = choice.get("tags","")
	_tags.visible = _tags.text!=""
	if dimensions!=CARD_SIZE:
		_tags.add_theme_font_size_override("font_size",12 if _tags.text.length()>19 else 14)
	var compact := _desc.text.length() > 28 or _desc.text.count("\n")>1 or dimensions!=CARD_SIZE and _desc.text.contains("\n")
	if dimensions!=CARD_SIZE:
		compact = true
		_subtitle.add_theme_font_size_override("font_size",14)
		_sticker.position = Vector2(dimensions.x-32,20)
		_sticker.scale = Vector2.ONE*0.82
		_name.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_name.add_theme_font_size_override("font_size",21)
		_band_label.add_theme_font_size_override("font_size",15 if _band_label.text.length()>23 else 18)
		_subtitle.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_desc.custom_minimum_size.x = dimensions.x-36
		if _ribbon: _ribbon.visible = choice.get("ultimate",false)
		elif choice.get("ultimate",false):
			var strip := GradientTexture1D.new()
			var gradient := Gradient.new()
			gradient.colors = PackedColorArray([Color("#b0352f"),Color("#f28524"),Color("#ffd23a"),Color("#f28524"),Color("#b0352f")])
			gradient.offsets = PackedFloat32Array([0,0.25,0.5,0.75,1])
			strip.gradient = gradient
			var ribbon := TextureRect.new()
			_ribbon = ribbon
			ribbon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			ribbon.texture = strip
			ribbon.position = Vector2(6,3)
			ribbon.size = _band.size-Vector2(12,7)
			ribbon.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_band.add_child(ribbon)
			_band.move_child(ribbon,0)
	_desc.add_theme_font_size_override("font_size",13 if _desc.text.length()>75 or _desc.text.count("\n")>=3 else 15 if compact else 18)
	icon_holder.custom_minimum_size.y = 74 if compact else 104
	_icon.scale = Vector2.ONE * (0.7 if compact else 1.0)
	_icon.position.y = -10 if compact else 4

	UiStyle.set_icon(_icon, choice.get("icon", ""), String(choice.get("title", "？")).left(1), choice.get("texture"))
	if choice.get("type","") == "promote":
		(_icon.get_node("Picture") as TextureRect).texture = Jobs.portrait(choice.job,true,Jobs.saved_gender(self))
	(_icon.get_theme_stylebox("panel") as StyleBoxFlat).bg_color = Color("#102238") if str(choice.get("icon","")).begins_with("fx:") else UiStyle.PAPER.lerp(color, 0.35)
	(_icon.get_theme_stylebox("panel") as StyleBoxFlat).border_color = color.darkened(0.36)

	_tilt = 0.022 if index % 2 == 0 else -0.022
	if _tween != null:
		_tween.kill()
	_body.rotation = 0.0
	_body.position = Vector2.ZERO
	_selected = false
	_apply_frame()


## 設定這張卡是不是「目前選到的」。選到的卡會翹起來，外框變成琥珀色並加粗。
func set_selected(selected: bool) -> void:
	if selected == _selected:
		return
	_selected = selected
	_apply_frame()
	_lift(selected)


func is_selected() -> bool:
	return _selected


func _apply_frame() -> void:
	for state: String in _styles:
		var style: StyleBoxFlat = _styles[state]
		style.border_color = Color("#ffe342") if _selected else UiStyle.INK
		style.set_border_width_all(7 if _selected else 4)


## 卡片往上翹起來一點，或放回去。
func _lift(up: bool) -> void:
	if _tween != null:
		_tween.kill()
	_tween = create_tween().set_parallel(true)
	_tween.tween_property(_body, "position", Vector2(0, -10) if up else Vector2.ZERO, 0.09)
	_tween.tween_property(_body, "rotation", _tilt if up else 0.0, 0.09)
