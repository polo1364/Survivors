class_name UpgradeCard
extends Control
## 戰鬥中升級、開寶箱時選的卡片。由上往下讀：品階 → 圖示與名稱 → 這張卡做什麼 → 一次最多打幾隻 → 按哪個鍵。
## 文字一律靠左、不歪斜；選到的卡往上浮、外框變黃。

signal chosen
signal hovered

const SIZE := Vector2(296,392)
const PICKED := Color("#ffe342")

var _body := Control.new()
var _button := Button.new()
var _styles := {}
var _band := Panel.new()
var _shine := TextureRect.new()
var _band_label := UiStyle.outlined("",18,Color.WHITE,5)
var _kind := UiStyle.outlined("",14,Color.WHITE,4)
var _icon := UiStyle.icon_slot(76,14,UiStyle.PAPER,3,3)
var _name := UiStyle.label("",22)
var _subtitle := UiStyle.label("",15,UiStyle.TEXT_SOFT)
var _desc := UiStyle.label("",18)
var _more := UiStyle.label("",15,UiStyle.TEXT_SOFT)
var _hits := UiStyle.label("",16,Color.WHITE)
var _pick := Panel.new()
var _pick_label := UiStyle.label("",20)
var _selected := false
var _tween: Tween


func _init() -> void:
	custom_minimum_size = SIZE
	_body.size = SIZE
	add_child(_body)
	_button.size = SIZE
	_button.focus_mode = Control.FOCUS_NONE
	for state: String in ["normal","hover","pressed"]:
		_styles[state] = UiStyle.box(UiStyle.PAPER,14,4,UiStyle.INK,6)
		_button.add_theme_stylebox_override(state,_styles[state])
	_styles.hover.bg_color = Color("#fffaf0")
	_styles.pressed.bg_color = UiStyle.PAPER_DARK
	_button.pressed.connect(func() -> void: chosen.emit())
	# 滑鼠移上來只通知外面，由戰鬥畫面決定選到哪一張，滑鼠和鍵盤才會是同一個選取。
	_button.mouse_entered.connect(func() -> void: hovered.emit())
	_body.add_child(_button)

	_band.position = Vector2(4,4)
	_band.size = Vector2(SIZE.x-8,38)
	_band.clip_children = CanvasItem.CLIP_CHILDREN_AND_DRAW
	_body.add_child(_band)
	var gradient := Gradient.new()
	gradient.colors = PackedColorArray([Color("#b0352f"),Color("#f28524"),Color("#ffd23a"),Color("#f28524"),Color("#b0352f")])
	gradient.offsets = PackedFloat32Array([0,0.25,0.5,0.75,1])
	var strip := GradientTexture1D.new()
	strip.gradient = gradient
	_shine.texture = strip
	_shine.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_shine.size = _band.size
	_band.add_child(_shine)
	_place(_band_label,Rect2(18,4,130,38),true)
	_place(_kind,Rect2(140,4,140,38),true)
	_kind.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	for l: Label in [_band_label,_kind]: l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS

	_icon.position = Vector2(18,54)
	_body.add_child(_icon)
	_place(_name,Rect2(106,52,176,56),true)
	_place(_subtitle,Rect2(106,108,176,24),false)
	_name.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_subtitle.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	var rule := ColorRect.new()
	rule.color = Color(UiStyle.INK,0.25)
	rule.position = Vector2(18,142)
	rule.size = Vector2(SIZE.x-36,2)
	_body.add_child(rule)

	var text := VBoxContainer.new()
	text.position = Vector2(18,152)
	text.size = Vector2(SIZE.x-36,142)
	text.add_theme_constant_override("separation",6)
	_body.add_child(text)
	for l: Label in [_desc,_more]:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size.x = text.size.x
		text.add_child(l)

	_place(_hits,Rect2(18,298,SIZE.x-36,30),true)
	_hits.add_theme_stylebox_override("normal",UiStyle.box(UiStyle.MOSS_DARK,8,2,UiStyle.INK))
	_hits.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_hits.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS

	_pick.position = Vector2(18,338)
	_pick.size = Vector2(SIZE.x-36,40)
	_body.add_child(_pick)
	_place(_pick_label,Rect2(18,338,SIZE.x-36,40),true)
	_pick_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	for child in _body.get_children():
		if child!=_button: UiStyle.ignore_mouse(child)
	_apply_frame()


func _place(l: Label, rect: Rect2, middle: bool) -> void:
	l.position = rect.position
	l.size = rect.size
	if middle: l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_body.add_child(l)


func setup(index: int, choice: Dictionary) -> void:
	var color: Color = choice.color
	var band := UiStyle.box(color,0,0)
	band.corner_radius_top_left = 10
	band.corner_radius_top_right = 10
	_band.add_theme_stylebox_override("panel",band)
	_shine.visible = choice.ultimate
	_band_label.text = choice.category
	_kind.text = choice.tags
	_name.text = choice.title
	_subtitle.text = choice.subtitle
	_desc.text = choice.desc
	_more.text = choice.more
	_more.visible = _more.text!=""
	_hits.text = choice.hits
	_hits.visible = _hits.text!=""
	_pick_label.text = "%d   %s"%[index+1,tr("選這張")]
	_fit(_name,[22,19,16],64)
	_fit_line(_subtitle,[15,14,13,12],174)
	var used := _fit_line(_band_label,[18,16,14],180)
	_kind.position.x = 30+used
	_kind.size.x = SIZE.x-48-used
	_fit_line(_kind,[14,13,12,11],_kind.size.x-4)
	# 短的升級效果放大；長的說明縮到放得下為止。
	for point in [22,20,18,16,15,14,13,12,11]:
		_desc.add_theme_font_size_override("font_size",point)
		_more.add_theme_font_size_override("font_size",clampi(point-3,12,16))
		if _height(_desc)+(_height(_more)+6 if _more.visible else 0.0)<=(142.0 if _hits.visible else 178.0): break
	UiStyle.set_icon(_icon,choice.icon,str(choice.title).left(1),choice.texture)
	var slot := _icon.get_theme_stylebox("panel") as StyleBoxFlat
	slot.bg_color = Color("#102238") if str(choice.icon).begins_with("fx:") else UiStyle.PAPER.lerp(color,0.3)
	if _tween: _tween.kill()
	_body.position = Vector2.ZERO
	_selected = false
	_apply_frame()


func _fit(l: Label, points: Array, height: float) -> void:
	for point in points:
		l.add_theme_font_size_override("font_size",point)
		if _height(l)<=height: return


func _height(l: Label) -> float:
	var width: float = SIZE.x-36 if l!=_name else 176.0
	var font := l.get_theme_font("font")
	var point := l.get_theme_font_size("font_size")
	var height := font.get_multiline_string_size(tr(l.text),HORIZONTAL_ALIGNMENT_LEFT,width,point,-1,TextServer.BREAK_MANDATORY|TextServer.BREAK_WORD_BOUND|TextServer.BREAK_ADAPTIVE).y
	return height+roundf(height/font.get_height(point))*l.get_theme_constant("line_spacing")


## 只有一行的字：縮小到寬度放得下，並回傳用掉的寬度。
func _fit_line(l: Label, points: Array, width: float) -> float:
	var used := 0.0
	for point in points:
		l.add_theme_font_size_override("font_size",point)
		used = l.get_theme_font("font").get_string_size(tr(l.text),HORIZONTAL_ALIGNMENT_LEFT,-1,point).x
		if used<=width: break
	return used


func set_selected(selected: bool) -> void:
	if selected==_selected: return
	_selected = selected
	_apply_frame()
	if _tween: _tween.kill()
	_tween = create_tween()
	_tween.tween_property(_body,"position",Vector2(0,-8) if selected else Vector2.ZERO,0.09)


func is_selected() -> bool:
	return _selected


func _apply_frame() -> void:
	for state: String in _styles:
		_styles[state].border_color = PICKED if _selected else UiStyle.INK
	_pick.add_theme_stylebox_override("panel",UiStyle.box(UiStyle.AMBER if _selected else Color("#fffaf0"),10,3,UiStyle.INK,2))
