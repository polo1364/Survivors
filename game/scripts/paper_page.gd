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
func one_line(text: String, rect: Rect2, font: int, tint := UiStyle.INK, least := 12) -> void:
	said(tr(text),rect,font,tint,least)


## 同 one_line，但文字已經翻好。再翻一次會把日文裡的漢字換掉。
func said(words: String, rect: Rect2, font: int, tint := UiStyle.INK, least := 12) -> void:
	while font>least and UiStyle.BOLD.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,font).x>rect.size.x: font -= 1
	caption(words,rect,font,tint)
	var l := board.get_child(-1) as Label
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED


func caption(text: String, bounds: Rect2, point_size: int, ink := UiStyle.INK) -> void:
	var l := UiStyle.label(text,point_size,ink)
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	l.position = bounds.position
	l.size = bounds.size
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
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


func paper(title: String, note := "", face: Texture2D = null, foot := true) -> void:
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
	if note:
		note = tr(note)
		label(note,x,46,920,16,UiStyle.PAPER)
		# 已經翻好了，再翻一次會把日文裡的漢字換掉。
		board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	if foot: panel(Rect2(3,598,1114,79),Color("#f0dbad"),11)


func badge(text: String, x := 795) -> void:
	panel(Rect2(x,20,290,45),UiStyle.STICKER)
	caption(text,Rect2(x+8,20,274,45),17)


## 每一頁的關閉都在右上角同一個位置。
func close_button() -> void:
	UiStyle.tint_button(button("關閉  Esc",Rect2(958,20,136,45),closed.emit),UiStyle.MOSS)


## 有品階色外框的大圖，只拿來看。
func framed(texture: Texture2D, at: Vector2, side: float, frame: Color) -> Button:
	var b := UiStyle.tile(board,at,Vector2.ONE*side,texture,frame,false,func(): pass)
	b.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return b


## 一塊小資訊：上面小字標題，下面大字。
func fact(rect: Rect2, title: String, value: String, tint := UiStyle.INK, fill := UiStyle.PAPER) -> void:
	panel(rect,fill)
	caption(title,Rect2(rect.position+Vector2(6,6),Vector2(rect.size.x-12,24)),15,UiStyle.TEXT_SOFT)
	one_line(value,Rect2(rect.position+Vector2(10,30),Vector2(rect.size.x-20,rect.size.y-38)),21,tint)
	(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER


## 圓角進度條。
func meter(rect: Rect2, amount: float, tint := UiStyle.MOSS) -> void:
	var radius := int(rect.size.y/2)
	for fill in [[1.0,Color("#dcc79a")],[clampf(amount,0,1),tint]]:
		if fill[0]<=0: continue
		var strip := Panel.new()
		strip.add_theme_stylebox_override("panel",UiStyle.box(fill[1],radius,0))
		strip.position = rect.position
		strip.size = Vector2(maxf(rect.size.x*fill[0],rect.size.y),rect.size.y)
		strip.mouse_filter = Control.MOUSE_FILTER_IGNORE
		board.add_child(strip)


static func hero_icon(index: int, tier: int, gender: String) -> Texture2D:
	return Jobs.portrait(index,tier>0,gender,tier==2)
