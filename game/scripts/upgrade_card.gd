class_name UpgradeCard
extends Control
## 戰鬥中升級、開寶箱時選的卡片。由上往下讀：品階 → 圖示與名稱 → 這張卡做什麼 → 一次最多打幾隻 → 能和手上哪些卡搭配 → 按哪個鍵。
## 文字一律靠左、不歪斜；選到的卡往上浮、外框變黃。

signal chosen
signal hovered

const SIZE := Vector2(296,392)
const PICKED := Color("#ffe342")
const VALUE := Color("#2f6f1e")
const COST := Color("#a63a28")

var _body := Control.new()
var _button := Button.new()
var _styles := {}
var _band := Panel.new()
var _shine := TextureRect.new()
var _band_label := UiStyle.outlined("",18,Color.WHITE,5)
var _kind := UiStyle.outlined("",14,Color.WHITE,4)
var _icon := UiStyle.icon_slot(66,14,UiStyle.PAPER,3,3)
var _name := UiStyle.label("",22)
var _subtitle := UiStyle.label("",15,UiStyle.TEXT_SOFT)
var _desc := UiStyle.label("",18)
var _rows := VBoxContainer.new()
var _more := UiStyle.label("",15,UiStyle.TEXT_SOFT)
var _hits := UiStyle.label("",16,Color.WHITE)
var _combos := HBoxContainer.new()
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

	_icon.position = Vector2(18,50)
	_body.add_child(_icon)
	_place(_name,Rect2(96,48,186,46),true)
	_place(_subtitle,Rect2(96,94,186,24),false)
	_name.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_subtitle.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	var rule := ColorRect.new()
	rule.color = Color(UiStyle.INK,0.25)
	rule.position = Vector2(18,126)
	rule.size = Vector2(SIZE.x-36,2)
	_body.add_child(rule)

	var text := VBoxContainer.new()
	text.position = Vector2(18,132)
	text.size = Vector2(SIZE.x-36,162)
	text.add_theme_constant_override("separation",6)
	_body.add_child(text)
	_rows.add_theme_constant_override("separation",0)
	text.add_child(_rows)
	for l: Label in [_desc,_more]:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size.x = text.size.x
		text.add_child(l)

	_place(_hits,Rect2(18,298,SIZE.x-36,30),true)
	_hits.add_theme_stylebox_override("normal",UiStyle.box(UiStyle.MOSS_DARK,8,2,UiStyle.INK))
	_hits.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_hits.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS

	_combos.position = Vector2(18,298)
	_combos.size = Vector2(SIZE.x-36,32)
	_combos.add_theme_constant_override("separation",4)
	_body.add_child(_combos)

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
	_more.add_theme_color_override("font_color",COST if choice.get("cost",false) else UiStyle.TEXT_SOFT)
	_hits.text = choice.hits
	_hits.visible = _hits.text!=""
	_show_combos(choice.get("combos",[]))
	# 命中隻數和搭配條各佔一行，搭配條在下面。
	var room := 198.0-36.0*(int(_hits.visible)+int(_combos.visible))
	_hits.position.y = 262.0 if _combos.visible else 298.0
	_pick_label.text = "%d   %s"%[index+1,tr("選這張")]
	_fit(_name,[22,19,16],50)
	_fit_line(_subtitle,[15,14,13,12],184)
	var used := _fit_line(_band_label,[18,16,14],180)
	_kind.position.x = 30+used
	_kind.size.x = SIZE.x-48-used
	_fit_line(_kind,[14,13,12,11],_kind.size.x-4)
	# 「名稱 +數字」排成一列一列，名稱靠左、數字靠右；其他說明照一般文字放，縮到放得下為止。
	var effects := _effects(choice.desc)
	_desc.visible = effects.is_empty()
	_rows.visible = not effects.is_empty()
	if effects.is_empty():
		for point in [20,18,17,16,15,14,13,12,11]:
			_desc.add_theme_font_size_override("font_size",point)
			_more.add_theme_font_size_override("font_size",clampi(point-3,12,16))
			if _height(_desc)+(_height(_more)+6 if _more.visible else 0.0)<=room: break
	else:
		_more.add_theme_font_size_override("font_size",16 if choice.get("cost",false) else 14)
		_show_rows(effects,room-(_height(_more)+6 if _more.visible else 0.0))
	UiStyle.set_icon(_icon,choice.icon,str(choice.title).left(1),choice.texture)
	var slot := _icon.get_theme_stylebox("panel") as StyleBoxFlat
	slot.bg_color = Color("#fff6df") if str(choice.icon).begins_with("fx:") else UiStyle.PAPER.lerp(color,0.3)
	if _tween: _tween.kill()
	_body.position = Vector2.ZERO
	_selected = false
	_apply_frame()


## 每一行都是「名稱 +數字」才算效果列；回傳 [[名稱, 數字], …]，不是就回傳空的。
static func _effects(text: String) -> Array:
	var pattern := RegEx.create_from_string("^([^0-9，。、,.（(]+?) ?([+−][0-9.]+%?(?: ?秒|s)?)$")
	var rows := []
	for line in text.split("\n"):
		var found := pattern.search(line)
		if not found: return []
		rows.append([found.get_string(1),found.get_string(2)])
	return rows


func _show_rows(effects: Array, room: float) -> void:
	for child in _rows.get_children():
		_rows.remove_child(child)
		child.queue_free()
	var high := minf(38,floorf(room/effects.size()))
	var width := SIZE.x-36
	for i in effects.size():
		var row := Panel.new()
		row.custom_minimum_size = Vector2(width,high)
		row.add_theme_stylebox_override("panel",StyleBoxEmpty.new())
		var value := UiStyle.label(effects[i][1],22 if high>=30 else 20,VALUE)
		value.size = Vector2(width,high)
		value.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		value.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		row.add_child(value)
		var used := _fit_line(value,[22 if high>=30 else 20],width)
		var title := UiStyle.label(effects[i][0],19)
		title.size = Vector2(width-used-12,high)
		title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		title.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		row.add_child(title)
		_fit_line(title,[19,18,17,16,15,14,13,12,11],width-used-12)
		UiStyle.ignore_mouse(row)
		_rows.add_child(row)


## 搭配條：湊齊的是黃色，還缺一件的是灰色。最多並排兩個，剩下的寫 +幾。
func _show_combos(list: Array) -> void:
	for child in _combos.get_children():
		_combos.remove_child(child)
		child.queue_free()
	_combos.visible = not list.is_empty()
	var shown := mini(list.size(),2)
	var width := (SIZE.x-36-4*(shown-1)-(26 if list.size()>2 else 0))/maxi(1,shown)
	for i in shown:
		var combo: Dictionary = list[i]
		var chip := Panel.new()
		chip.custom_minimum_size = Vector2(width,32)
		chip.add_theme_stylebox_override("panel",UiStyle.box(Color("#ffe9a8") if combo.on else Color("#e6dac0"),8,0))
		var picture := TextureRect.new()
		picture.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		picture.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		picture.texture = combo.texture
		picture.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		picture.position = Vector2(4,4)
		picture.size = Vector2(24,24)
		if not combo.on: picture.modulate.a = 0.55
		chip.add_child(picture)
		var l := UiStyle.label(combo.text,15)
		l.position = Vector2(32,0)
		l.size = Vector2(width-36,32)
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		chip.add_child(l)
		_fit_line(l,[15,14,13,12,11,10],width-36)
		UiStyle.ignore_mouse(chip)
		_combos.add_child(chip)
	if list.size()>2:
		var rest := UiStyle.label("+%d"%(list.size()-2),14)
		rest.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		UiStyle.ignore_mouse(rest)
		_combos.add_child(rest)


func _fit(l: Label, points: Array, height: float) -> void:
	for point in points:
		l.add_theme_font_size_override("font_size",point)
		if _height(l)<=height: return


func _height(l: Label) -> float:
	var width: float = SIZE.x-36 if l!=_name else 186.0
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
