extends ColorRect

signal closed
var board: Control
var store: SaveStore

func _init() -> void:
	color = UiStyle.OVERLAY
	set_anchors_preset(Control.PRESET_FULL_RECT)
	hide()


static func portrait(id: String) -> AtlasTexture:
	var face := AtlasTexture.new()
	face.atlas = SpriteLibrary.texture(SpriteLibrary.anim_info("npc_"+id,"idle").file)
	face.region = Rect2(0,0,256,256)
	return face



func button(text: String, bounds: Rect2, action: Callable, active := false, icon: Texture2D = null) -> Button:
	var b := UiStyle.button(text,17,UiStyle.AMBER if active else Color("#fffaf0"))
	# 先開自動換行再設大小，翻譯後的長字才不會把按鈕撐寬。
	b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	b.position = bounds.position
	b.size = bounds.size
	if icon:
		b.icon = icon
		b.add_theme_constant_override("icon_max_width",int(bounds.size.y-10))
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	b.pressed.connect(action)
	board.add_child(b)
	return b


func label(text: String, x: int, y: int, width: int, font := 20, tint := UiStyle.INK) -> void:
	var l := UiStyle.label(text,font,tint)
	l.position = Vector2(x,y)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size.x = width
	board.add_child(l)
	l.size.x = width


## 只有一行的字：放不下就縮小，不換行蓋到下面。
func one_line(text: String, rect: Rect2, font: int, tint := UiStyle.INK) -> void:
	var words := tr(text)
	while font>12 and UiStyle.BOLD.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,font).x>rect.size.x: font -= 1
	caption(words,rect,font,tint)
	var l := board.get_child(-1) as Label
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	# 已經翻好了，再翻一次會把日文裡的漢字換掉。
	l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED


func caption(text: String, bounds: Rect2, point_size: int, ink := UiStyle.INK) -> void:
	var l := UiStyle.label(text,point_size,ink)
	l.position = bounds.position
	l.size = bounds.size
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	board.add_child(l)


func picture(texture: Texture2D, pos: Vector2, side: float) -> void:
	var art := TextureRect.new()
	art.texture = texture
	art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	art.position = pos
	art.size = Vector2.ONE*side
	board.add_child(art)



func panel(rect: Rect2, fill := UiStyle.PAPER_DARK, radius := 10) -> Panel:
	var p := Panel.new()
	p.add_theme_stylebox_override("panel",UiStyle.box(fill,radius,3,UiStyle.INK,3))
	p.position = rect.position
	p.size = rect.size
	board.add_child(p)
	return p


func paper(title: String, note := "", face: Texture2D = null) -> void:
	if board:
		remove_child(board)
		board.queue_free()
	board = Panel.new()
	board.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	board.add_theme_stylebox_override("panel",UiStyle.box(UiStyle.PAPER,18,5,UiStyle.INK,9))
	board.size = Vector2(1120,680)
	add_child(board)
	board.set_anchors_and_offsets_preset(Control.PRESET_CENTER,Control.PRESET_MODE_KEEP_SIZE)
	panel(Rect2(2,2,1116,84),UiStyle.MOSS_DARK,14)
	panel(Rect2(8,78,1104,6),UiStyle.AMBER,2)
	if face:
		panel(Rect2(23,9,64,64),UiStyle.PAPER,32)
		picture(face,Vector2(23,9),64)
	var x := 106 if face else 28
	label(title,x,8 if note else 20,925,28,Color.WHITE)
	if note: label(note,x,46,920,16,UiStyle.PAPER)
	panel(Rect2(3,598,1114,79),Color("#f0dbad"),11)


func badge(text: String) -> void:
	panel(Rect2(795,20,294,45),UiStyle.STICKER)
	label(text,812,29,265,17)


static func hero_icon(index: int, tier: int, gender: String) -> Texture2D:
	return Jobs.portrait(index,tier>0,gender,tier==2)
