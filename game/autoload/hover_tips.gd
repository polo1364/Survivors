extends CanvasLayer
## One non-interactive tooltip above the current screen. Targets supply plain text.
const WIDTH := 374
const HOLD_MS := 400
var target: Control
var pinned := false
var pressed_at := -1
var origin := Vector2.ZERO
var touch_until := 0
var outline := Panel.new()
var sheet := PanelContainer.new()
var rows := VBoxContainer.new()
var last := []
var check_at := 0


func _ready() -> void:
	layer = 99
	process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(outline)
	outline.mouse_filter = Control.MOUSE_FILTER_IGNORE
	outline.add_theme_stylebox_override("panel",UiStyle.box(Color.TRANSPARENT,9,3,UiStyle.AMBER))
	outline.hide()
	add_child(sheet)
	sheet.add_theme_stylebox_override("panel",UiStyle.box(Color("#fff8e5"),12,3,UiStyle.INK,6))
	rows.custom_minimum_size.x = WIDTH
	rows.add_theme_constant_override("separation",3)
	sheet.add_child(rows)
	UiStyle.ignore_mouse(sheet)
	sheet.hide()


func dismiss() -> void:
	target = null
	pinned = false
	last = []
	outline.hide()
	sheet.hide()


func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		touch_until = Time.get_ticks_msec()+850
		if event.pressed:
			dismiss()
			origin = event.position
			pressed_at = Time.get_ticks_msec()
		else:
			pressed_at = -1
	elif event is InputEventScreenDrag and event.position.distance_to(origin)>12:
		pressed_at = -1
	elif event is InputEventMouseButton and event.pressed and (not pinned or Time.get_ticks_msec()>touch_until):
		dismiss()
	elif event is InputEventKey and event.pressed:
		dismiss()


func _process(_dt: float) -> void:
	var now := Time.get_ticks_msec()
	if pinned:
		if not is_instance_valid(target) or not target.is_visible_in_tree():
			dismiss()
		elif target.has_meta("hud_slot") and target.get_parent().battle.menu.visible:
			dismiss()
		return
	if Gamepad.quiet():
		if sheet.visible: dismiss()
		return
	var held := pressed_at>=0 and now-pressed_at>=HOLD_MS
	if not held and (pressed_at>=0 or now<touch_until): return
	var node := get_viewport().gui_get_hovered_control()
	while node and not node.has_meta("hint_sheet"): node = node.get_parent_control()
	if not node:
		if sheet.visible: dismiss()
		return
	if held:
		pressed_at = -1
		pinned = true
		# Reset the pending click without consuming later taps.
		if node is TalentTree: node.pending_node = ""
		var button := get_viewport().gui_get_hovered_control() as BaseButton
		if button and not button.disabled:
			button.disabled = true
			button.disabled = false
	if node==target and now<check_at: return
	check_at = now+130
	target = node
	var source: Variant = node.get_meta("hint_sheet")
	var data: Array = source.call() if source is Callable else source
	if data.is_empty():
		dismiss()
		return
	if data!=last:
		last = data
		build(data)
	position_sheet()


func position_sheet() -> void:
	var view := get_viewport().get_visible_rect().size
	var r := target.get_global_rect()
	outline.visible = not target is TalentTree and not target.has_meta("hud_slot")
	outline.position = r.position-Vector2(3,3)
	outline.size = r.size+Vector2(6,6)
	sheet.reset_size()
	sheet.scale = Vector2.ONE*minf(1.0,(view.y-24)/sheet.size.y)
	var extent := sheet.size*sheet.scale
	var x := r.get_center().x-extent.x/2
	var y := r.position.y-extent.y-13
	if target.has_meta("selection_slot"):
		x = 12 if r.get_center().x<view.x/2 else view.x-extent.x-14
		y = (view.y-extent.y)/2
	elif target.has_meta("hint_left"):
		# 直排的選項：放左邊，不蓋住上下的選項。
		x = r.position.x-extent.x-15
		y = r.end.y-extent.y
	elif target.has_meta("hint_over") and is_instance_valid(target.get_meta("hint_over")):
		var area: Rect2 = target.get_meta("hint_over").get_global_rect()
		x = area.get_center().x-extent.x/2
		y = area.position.y
	elif target.has_meta("hud_slot"):
		if extent.y<view.y-160:
			x = r.end.x+15 if r.get_center().x>=view.x/2 else r.position.x-extent.x-15
			y = view.y-146-extent.y
		else:
			# Tall translated tooltips must clear both the hero and the hovered slot.
			x = view.x-extent.x-14 if r.get_center().x<view.x/2 else 12
			y = (view.y-extent.y)/2
	elif y<10:
		y = r.end.y+13
		if y+extent.y>view.y-12:
			x = r.end.x+15 if r.get_center().x<view.x/2 else r.position.x-extent.x-15
			y = r.get_center().y-extent.y/2
	sheet.position = Vector2(clampf(x,10,view.x-extent.x-12),clampf(y,10,view.y-extent.y-12)).round()
	sheet.show()


func label(value: String, pt: int, tint: Color, width: int) -> Label:
	var l := UiStyle.label("",pt,tint)
	l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	l.text = LocaleText.current.tip_text(value) if LocaleText.current else value
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size.x = width
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	return l


func build(data: Array) -> void:
	for child in rows.get_children():
		rows.remove_child(child)
		child.queue_free()
	var body_text := str(data[1])
	var dense := body_text.count("\n")>=12 or "\n卡槽   3 /" in body_text or "\n卡槽   4 /" in body_text
	var width := 488 if dense else WIDTH
	rows.custom_minimum_size.x = width
	rows.add_theme_constant_override("separation",1 if dense else 3)
	var head := PanelContainer.new()
	var color: Color = data[3] if data.size()>3 and data[3] is Color else UiStyle.MOSS_DARK
	if color.get_luminance()>0.22: color = color.darkened(0.48)
	head.add_theme_stylebox_override("panel",UiStyle.box(color,8,0))
	rows.add_child(head)
	var line := HBoxContainer.new()
	line.add_theme_constant_override("separation",10)
	head.add_child(line)
	var margin := Control.new()
	margin.custom_minimum_size = Vector2(4,56)
	line.add_child(margin)
	var art: Texture2D = data[2] if data.size()>2 else null
	if art:
		var icon := TextureRect.new()
		icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		icon.texture = art
		var frame := PanelContainer.new()
		frame.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		var backdrop := Color("#22304a") if data.size()>4 and data[4] else UiStyle.PAPER
		frame.add_theme_stylebox_override("panel",UiStyle.box(backdrop,9,2,UiStyle.INK))
		icon.custom_minimum_size = Vector2(42,42)
		frame.add_child(icon)
		line.add_child(frame)
	line.add_child(label(data[0],20,UiStyle.STICKER if art and color.get_luminance()<0.14 else Color.WHITE,width-(84 if art else 30)))
	for raw in str(data[1]).split("\n",false):
		var row := PanelContainer.new()
		var parts := raw.split("   ",false,1)
		var section := raw.begins_with("◆")
		var special := raw.begins_with("★")
		var fill := Color("#ffe7a5") if section else Color("#f0e4fa") if special else Color("#e1f1e8") if parts.size()==2 else Color.TRANSPARENT
		var style := UiStyle.box(fill,4,0)
		style.content_margin_left = 14
		style.content_margin_right = 14
		style.content_margin_top = 1 if dense else 3
		style.content_margin_bottom = 1 if dense else 3
		row.add_theme_stylebox_override("panel",style)
		rows.add_child(row)
		if parts.size()==2 and not special:
			var pair := HBoxContainer.new()
			row.add_child(pair)
			var left := 222 if dense and parts[1].begins_with("精煉") else 155
			pair.add_child(label(parts[0],16,Color("#10574e"),left))
			var value := label(parts[1],16,Color("#914000"),width-left-35)
			value.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
			value.add_theme_font_override("font",UiStyle.BOLD)
			pair.add_child(value)
		else:
			var tint := Color("#72400a") if section else Color("#682290") if special else UiStyle.INK
			var body := label(raw,16,tint,width-28)
			if section or special: body.add_theme_font_override("font",UiStyle.BOLD)
			row.add_child(body)
	var spacer := Control.new()
	spacer.custom_minimum_size.y = 5
	rows.add_child(spacer)
	UiStyle.ignore_mouse(sheet)
