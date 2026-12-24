extends Control
signal chosen(index: int)
signal closed
var selected := 0
var tiles: Array[Button] = []
var heading := UiStyle.outlined("",28,UiStyle.STICKER)
var detail := UiStyle.label("",18,UiStyle.PAPER)
var layout := Control.new()


func put(node: Control, x: int, y: int, w: int, h: int) -> void:
	node.position = Vector2(x,y)
	node.size = Vector2(w,h)
	layout.add_child(node)


func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var bg := ColorRect.new()
	bg.color = UiStyle.OVERLAY
	add_child(bg)
	bg.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	add_child(layout)
	layout.set_anchors_preset(PRESET_CENTER)
	layout.position = (size - Vector2(1120,560))/2
	var panel := Panel.new()
	panel.add_theme_stylebox_override("panel",UiStyle.box(UiStyle.SLATE,22,3,UiStyle.STICKER))
	put(panel,0,0,1120,560)
	put(UiStyle.outlined("選擇職業",30),30,18,300,46)
	put(UiStyle.outlined("職業 Lv 20 後可以轉職",18,UiStyle.MOSS),420,25,290,38)
	for i in Jobs.LIST.size():
		var tile := UiStyle.button("",16)
		put(tile,28+i%5*139,80+floori(i/5.0)*151,127,138)
		tiles.append(tile)
		tile.pressed.connect(inspect.bind(i))
		var art := TextureRect.new()
		art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		art.texture = Jobs.portrait(i,false,Jobs.saved_gender(self))
		art.position = Vector2(14,4)
		art.size = Vector2(99,99)
		art.mouse_filter = MOUSE_FILTER_IGNORE
		tile.add_child(art)
		var label := UiStyle.label(Jobs.LIST[i].name,17)
		label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		label.position = Vector2(0,99)
		label.size = Vector2(127,30)
		label.mouse_filter = MOUSE_FILTER_IGNORE
		tile.add_child(label)
	put(heading,750,22,350,54)
	detail.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if LocaleText.lang=="en" else TextServer.AUTOWRAP_ARBITRARY
	put(detail,750,88,337,365)
	var confirm := UiStyle.button("使用職業",20,UiStyle.MOSS)
	confirm.pressed.connect(func(): chosen.emit(selected))
	put(confirm,750,473,177,54)
	var cancel := UiStyle.button("取消　Esc",17)
	cancel.pressed.connect(closed.emit)
	put(cancel,942,473,145,54)


func inspect(index: int) -> void:
	selected = index
	var data: Dictionary = Jobs.LIST[index]
	heading.text = data.name + "  →  " + data.title
	var points := 28
	while points>16 and UiStyle.BOLD.get_string_size(tr(heading.text),HORIZONTAL_ALIGNMENT_LEFT,-1,points).x>340: points -= 1
	heading.add_theme_font_size_override("font_size",points)
	var names := PackedStringArray()
	for branch in Jobs.BRANCHES[data.id]:
		names.append(branch.main)
	for i in 3:
		names[i] = CardData.info(names[i]).name
	detail.text = "生命 %d　移速 %d\n%s\n\n%s\n\n二轉特性\n%s" % [60+data.attrs.constitution*10,data.move_speed,"  /  ".join(names),data.desc,data.advanced]
	for i in tiles.size():
		UiStyle.tint_button(tiles[i],UiStyle.AMBER if i == index else UiStyle.PAPER)
