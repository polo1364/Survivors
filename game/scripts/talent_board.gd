class_name TalentBoard
extends Control
## 路線天賦樹的畫面：三個流派的樹並排，下面是選到的節點與目前路線。
## 點一下節點看說明，再點一下（或按「學習」）就學會；二選一的節點在下面選。

signal changed

const DARK := Color("#1d2f3a")
const GOLD := Color("#ffd454")
const LIVE := Color("#6fe08a")
const OFF := Color("#56666f")
const KINDS := {"s":"新招","c":"改變技能","o":"二選一","u":"奧義"}

var save: SaveStore
var job := ""
var tier := 0
## 樹 id → 那一棵樹的畫布
var trees := {}
var chosen_branch := ""
var chosen := ""
var hovered := ""
var advice := false

var _strip: Control
var _route: Control
var _tags := {}


func _init() -> void:
	custom_minimum_size = Vector2(1080,592)


## 建出某個職業某一轉的三棵樹。
func open(store: SaveStore, new_job: String, new_tier: int) -> void:
	save = store
	job = new_job
	tier = new_tier
	for child in get_children():
		remove_child(child)
		child.queue_free()
	trees = {}
	_tags = {}
	choose("","")
	var x := 0.0
	for id: String in TalentTrees.ids(job,tier):
		var data := TalentTrees.tree(id)
		var board := plate(self,Rect2(x,0,352,482),DARK,11)
		x += 364
		plate(board,Rect2(3,3,346,36),data.color,8,0)
		picture(board,data.get("icon",data.nodes[0].icon),Rect2(10,5,31,31))
		text(board,data.name,Rect2(48,5,216,31),20,Color.WHITE)
		var tag := plate(board,Rect2(276,7,66,26),UiStyle.PAPER,7,2)
		_tags[id] = text(tag,"",Rect2(0,0,66,26),16,UiStyle.TEXT,true)
		text(board,"◀ "+tr(data.left),Rect2(12,46,150,22),14,Color("#b9d2dc"))
		text(board,tr(data.right)+" ▶",Rect2(190,46,150,22),14,Color("#b9d2dc")).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		var canvas := Control.new()
		canvas.size = Vector2(352,482)
		canvas.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		board.add_child(canvas)
		canvas.draw.connect(_draw_tree.bind(canvas,id))
		canvas.gui_input.connect(_input_tree.bind(canvas,id))
		canvas.mouse_exited.connect(func():
			hovered = ""
			canvas.queue_redraw())
		trees[id] = canvas
	_strip = plate(self,Rect2(0,492,704,100),Color("#fffaf0"),11)
	_route = plate(self,Rect2(716,492,364,100),UiStyle.STICKER,11)


static func at(n: Dictionary) -> Vector2:
	return Vector2(176+n.x*68,66+n.y*61)


func plate(parent: Control, r: Rect2, bg: Color, radius := 10, width := 3, edge := UiStyle.INK) -> Panel:
	var p := Panel.new()
	p.add_theme_stylebox_override("panel",UiStyle.box(bg,radius,width,edge))
	p.position = r.position
	p.size = r.size
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(p)
	return p


## 一段文字；只有一行時字太長會自動縮小。
func text(parent: Control, value: String, r: Rect2, points: int, tint := UiStyle.TEXT, center := false, lines := 1) -> Label:
	var words := tr(value)
	var font: Font = UiStyle.BOLD
	while points>10 and font.get_multiline_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,r.size.x if lines>1 else -1.0,points).x>r.size.x: points -= 1
	while points>11 and lines>1 and font.get_multiline_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,r.size.x,points).y>r.size.y: points -= 1
	var l := UiStyle.label(words,points,tint)
	l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	l.add_theme_font_override("font",font)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	if center: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.custom_minimum_size = Vector2(r.size.x,0)
	l.autowrap_mode = TextServer.AUTOWRAP_OFF if lines==1 else TextServer.AUTOWRAP_WORD_SMART
	parent.add_child(l)
	l.position = r.position
	l.size = r.size
	return l


func picture(parent: Control, icon: String, r: Rect2) -> void:
	var t := TextureRect.new()
	t.texture = SpriteLibrary.texture(icon)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(t)
	t.position = r.position
	t.size = r.size


func button(parent: Control, label: String, r: Rect2, points: int, tint: Color, action: Callable, off := false) -> Button:
	var b := UiStyle.button(label,points,tint)
	b.disabled = off
	b.pressed.connect(action)
	parent.add_child(b)
	b.position = r.position
	b.size = r.size
	return b


## 節點外框：新招與奧義是圓角方形、改變技能是圓形、二選一是八角形。
static func outline(kind: String, r: float) -> PackedVector2Array:
	var pts := PackedVector2Array()
	var w := minf(9,r*0.3)
	if kind=="o":
		for i in 8: pts.append(Vector2.from_angle(PI/8+i*TAU/8)*r*1.06)
	elif kind=="c":
		for i in 48: pts.append(Vector2.from_angle(i*TAU/48)*r)
	else:
		for q in 4:
			for i in 7: pts.append(Vector2(r-w,r-w)*[Vector2(1,1),Vector2(-1,1),Vector2(-1,-1),Vector2(1,-1)][q]+Vector2.from_angle(q*PI/2+i*PI/12)*w)
	return pts


func refresh() -> void:
	for branch in trees:
		(_tags[branch] as Label).text = tr("%d 點")%TalentTrees.points(save.talent_levels(job),branch)
		trees[branch].queue_redraw()
	for box in [_strip,_route]:
		for child in box.get_children(): child.queue_free()
	var now := TalentTrees.route(save.talent_levels(job),job,tier)
	var names := PackedStringArray()
	for part: String in now[0]: names.append(tr(part))
	text(_route,"目前路線",Rect2(14,8,84,24),14,UiStyle.TEXT_SOFT)
	text(_route,"還沒決定" if names.is_empty() else "＋".join(names),Rect2(100,4,250,32),20)
	var note: String = tr("專一：一派點滿 %d 點。混合：兩派各點滿 %d 點。")%[TalentTrees.solo_at(tier),TalentTrees.mix_at(tier)] if names.is_empty() else tr(now[1]) if now[2] else tr("滿 %d 點：%s")%[TalentTrees.solo_at(tier),tr(now[1])]
	text(_route,note,Rect2(14,38,336,56),16,Color("#1d5c33") if now[2] else UiStyle.TEXT_SOFT,false,3)
	var refund := save.talent_refund.has(job)
	if advice: _show_advice()
	elif chosen=="":
		text(_strip,"點數已全部退回" if refund else "點一下節點看說明",Rect2(20,10,664,34),22)
		text(_strip,"天賦樹改版了，每個節點都會改變技能。請重新點一次，隨時可以免費重置。" if refund else "再點一下就學會。三個流派可以專一，也可以混合；隨時可以免費重置。",Rect2(20,46,664,44),17,UiStyle.TEXT_SOFT,false,2)
	else: _show_node()


func _show_node() -> void:
	var levels := save.talent_levels(job)
	var n := TalentTrees.node(chosen_branch,chosen)
	var rival := TalentTrees.rival(chosen_branch,n)
	if not rival.is_empty():
		var pair: Array = TalentTrees.tree(chosen_branch).nodes.filter(func(o): return o.x==n.x and o.y==n.y)
		for i in 2:
			var o: Dictionary = pair[i]
			var card := plate(_strip,Rect2(8+i*346,8,342,84),UiStyle.PAPER,9,2)
			plate(card,Rect2(8,10,48,48),Color("#e7f0ea"),8,3,UiStyle.MOSS_DARK)
			picture(card,o.icon,Rect2(12,14,40,40))
			text(card,o.name,Rect2(66,3,178,28),19)
			var why := save.talent_blocked(job,chosen_branch,o.id)
			var got := TalentTrees.has(levels,chosen_branch,o.id)
			text(card,o.text,Rect2(66,31,182,50),15,UiStyle.TEXT,false,3)
			if got: _taken(card,o.id,Rect2(254,24,80,36))
			else: button(card,"選這招",Rect2(254,24,80,36),15,UiStyle.AMBER,learn.bind(o.id),why!="")
		return
	plate(_strip,Rect2(12,14,72,72),Color("#e7f0ea"),10,3,UiStyle.MOSS_DARK)
	picture(_strip,n.icon,Rect2(18,20,60,60))
	var title := text(_strip,n.name,Rect2(98,8,230,34),23)
	var wide := UiStyle.BOLD.get_string_size(title.text,HORIZONTAL_ALIGNMENT_LEFT,-1,title.get_theme_font_size("font_size")).x
	text(_strip,KINDS[n.kind],Rect2(98+wide+14,12,120,28),15,UiStyle.TEXT_SOFT)
	var reason := save.talent_blocked(job,chosen_branch,chosen)
	var learned := TalentTrees.has(levels,chosen_branch,chosen)
	text(_strip,n.text,Rect2(98,42,462,50),17,UiStyle.TEXT,false,2)
	if learned: _taken(_strip,chosen,Rect2(572,28,116,44))
	elif reason=="": button(_strip,"學習",Rect2(572,28,116,44),18,UiStyle.AMBER,learn.bind(chosen))
	else: text(_strip,_reason(reason,n),Rect2(566,14,128,72),15,Color("#a01921"),true,3)


## 不能點的原因裡夾著節點名稱與數字，翻譯時拆開。
func _reason(reason: String, n: Dictionary) -> String:
	if reason.begins_with("這個流派"): return tr("這個流派要先投入 %d 點")%TalentTrees.GATE[n.y]
	if reason.begins_with("需要先"):
		return tr("需要先學會「%s」")%tr("」或「").join(n.needs.map(func(id): return tr(TalentTrees.node(chosen_branch,id).name)))
	return reason


## 學會的節點：後面沒有別的節點靠它撐著時，可以單獨收回。
func _taken(parent: Control, id: String, r: Rect2) -> void:
	var free := TalentTrees.can_drop(save.talent_levels(job),chosen_branch,id)
	button(parent,"收回" if free else "已學會",r,17 if r.size.x>100 else 15,UiStyle.PAPER_DARK if free else UiStyle.MOSS,drop.bind(id),not free)


func learn(id: String) -> void:
	save.learn_talent(job,chosen_branch,id)
	save.talent_refund.erase(job)
	chosen = id
	changed.emit()


func drop(id: String) -> void:
	if not TalentTrees.can_drop(save.talent_levels(job),chosen_branch,id): return
	save.talents[job].erase(chosen_branch+":"+id)
	save.save_file()
	changed.emit()


func choose(branch: String, id: String) -> void:
	chosen_branch = branch
	chosen = id
	advice = false


func show_advice() -> void:
	advice = not advice
	refresh()


## 六組推薦配點，按下去直接換掉目前這一組配置。
func _show_advice() -> void:
	text(_strip,"選一條路線，會直接換掉目前這一組配置",Rect2(14,4,676,24),15,UiStyle.TEXT_SOFT)
	var i := 0
	for recipe: Array in TalentTrees.recipes(job,tier):
		var names := PackedStringArray()
		for id: String in recipe: names.append(tr(TalentTrees.tree(id).name))
		button(_strip,"＋".join(names),Rect2(10+(i%3)*229,30+(i/3)*33,225,30),15,UiStyle.PAPER_DARK,apply.bind(recipe),locked())
		i += 1


func locked() -> bool:
	return tier>Advancement.rank(save)


func apply(recipe: Array) -> void:
	save.reset_talents(job,tier)
	save.talents.get_or_add(job,{}).merge(TalentTrees.recommended(recipe,save.talent_points_left(job,tier)))
	save.talent_refund.erase(job)
	save.save_file()
	choose("","")
	changed.emit()


func node_at(branch: String, point: Vector2) -> String:
	for n: Dictionary in TalentTrees.tree(branch).nodes:
		if point.distance_to(at(n))<=29: return n.id
	return ""


## 這一格現在要顯示哪個節點：二選一已經選了就顯示選到的那個。
func _face(branch: String, id: String) -> String:
	var other := TalentTrees.rival(branch,TalentTrees.node(branch,id))
	return other.id if not other.is_empty() and TalentTrees.has(save.talent_levels(job),branch,other.id) else id


func _input_tree(event: InputEvent, canvas: Control, branch: String) -> void:
	if event is InputEventMouseMotion:
		var over := node_at(branch,event.position)
		if over==hovered: return
		hovered = over
		canvas.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if over!="" else Control.CURSOR_ARROW
		canvas.queue_redraw()
	elif event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT and event.pressed:
		var id := node_at(branch,event.position)
		if id=="": return
		id = _face(branch,id)
		var again := chosen_branch==branch and chosen==id and not advice
		choose(branch,id)
		if again and TalentTrees.rival(branch,TalentTrees.node(branch,id)).is_empty() and not TalentTrees.has(save.talent_levels(job),branch,id): learn(id)
		else: refresh()


func _draw_tree(c: Control, branch: String) -> void:
	var levels := save.talent_levels(job)
	var spent := TalentTrees.points(levels,branch)
	var nodes: Array = TalentTrees.tree(branch).nodes
	var got := {}
	var open := {}
	for n: Dictionary in nodes:
		var cell := Vector2i(n.x,n.y)
		if TalentTrees.has(levels,branch,n.id): got[cell] = n
		if save.talent_blocked(job,branch,n.id)=="": open[cell] = true
	var font: Font = UiStyle.BOLD
	for row in [3,5,6]:
		if spent>=TalentTrees.GATE[row]: continue
		var y: float = 66+row*61-23
		c.draw_dashed_line(Vector2(10,y),Vector2(342,y),Color(1,1,1,0.28),2,7,true,true)
	for e in TalentTrees.LINKS:
		var a := Vector2i(e[0],e[1])
		var b := Vector2i(e[2],e[3])
		var lit := got.has(a) and got.has(b)
		var can := got.has(a) and open.has(b)
		var from := Vector2(176+a.x*68,66+a.y*61)
		var to := Vector2(176+b.x*68,66+b.y*61)
		c.draw_line(from,to,Color(0,0,0,0.6),8,true)
		c.draw_line(from,to,GOLD if lit else LIVE if can else OFF,4.5 if lit or can else 2.5,true)
	for n: Dictionary in nodes:
		var cell := Vector2i(n.x,n.y)
		var rival := TalentTrees.rival(branch,n)
		var mine: bool = got.has(cell) and got[cell].id==n.id
		if not rival.is_empty() and not mine and (got.has(cell) or nodes.find(n)>nodes.find(rival)): continue
		var r := 21.0 if n.kind=="u" else 17.0 if n.kind=="c" else 19.0
		var on := mine or open.has(cell)
		var tint: Color = GOLD if mine else LIVE if open.has(cell) else OFF
		c.draw_set_transform(at(n))
		if chosen_branch==branch and not advice and chosen in [n.id,rival.get("id","-")]: UiStyle.smooth_polygon(c,outline(n.kind,r+7),Color.WHITE)
		elif hovered in [n.id,rival.get("id","-")]: UiStyle.smooth_polygon(c,outline(n.kind,r+6),Color("#8fb3c2"))
		UiStyle.smooth_polygon(c,outline(n.kind,r+4),Color("#0d161c"))
		UiStyle.smooth_polygon(c,outline(n.kind,r+2.5),tint)
		UiStyle.smooth_polygon(c,outline(n.kind,r-0.5),Color("#f3ecd9") if on else Color("#7f8a90"))
		var shade := Color.WHITE if on else Color(0.55,0.58,0.62,0.75)
		var k := r*0.86
		if not rival.is_empty() and not mine:
			c.draw_texture_rect(SpriteLibrary.texture(n.icon),Rect2(-18,-9,18,18),false,shade)
			c.draw_texture_rect(SpriteLibrary.texture(rival.icon),Rect2(0,-9,18,18),false,shade)
			c.draw_line(Vector2(0,-r+1),Vector2(0,r-1),Color("#0d161c"),2,true)
		else: c.draw_texture_rect(SpriteLibrary.texture(n.icon),Rect2(-k,-k,k*2,k*2),false,shade)
		c.draw_set_transform(Vector2.ZERO)
		var words := tr(n.name) if rival.is_empty() or mine else tr(n.name)+"／"+tr(rival.name)
		var room := 66.0 if rival.is_empty() or mine else 124.0
		var points := 13
		while points>9 and font.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,points).x>room: points -= 1
		var spot := at(n)+Vector2(-font.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,points).x/2,33 if n.kind!="u" else 36)
		c.draw_string_outline(font,spot,words,HORIZONTAL_ALIGNMENT_LEFT,-1,points,5,Color("#0d161c"))
		c.draw_string(font,spot,words,HORIZONTAL_ALIGNMENT_LEFT,-1,points,GOLD if mine else Color.WHITE if open.has(cell) else Color("#9fadb4"))
	for row in [3,5,6]:
		if spent>=TalentTrees.GATE[row]: continue
		var words := tr("滿 %d 點")%TalentTrees.GATE[row]
		var room := 66.0 if row!=6 else 56.0
		var points := 12
		while points>9 and font.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,points).x>room: points -= 1
		c.draw_string(font,Vector2(176-room/2 if row!=6 else 290.0,66+row*61+(5 if row!=6 else -6)),words,HORIZONTAL_ALIGNMENT_CENTER,room,points,Color("#d8e2e6"))
