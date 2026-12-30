class_name GrowthBoard
extends Control
## 進化天賦的畫面：一次看一轉，三個流派的天賦樹並排，最上面一排是前置。
## 滑鼠移到格子上，旁邊會出現說明卡，並亮出要走的路線；左鍵加點、右鍵收回。
## 手機第一下看說明，再點同一格才加點；也可以按下面的按鈕。

signal changed

const DARK := Color("#14222b")
const GOLD := Color("#ffd454")
const LIVE := Color("#58d47c")
const SHUT := Color("#4d6070")
const FAINT := Color("#aebbc2")
## 每一欄的中心、第一排格子的中心、每一排的距離。
const COL := [44.0,132.0,220.0,308.0]
const TOP := 149.0
const GAP := 82.0
## 進化的格子比加屬性的大。
const BIG := 54.0
const SMALL := 44.0
const TREE := Vector2(352,534)
const CARD := 336.0
## 還不能點的圖示變成灰色。
const DIM := "shader_type canvas_item; void fragment() { vec4 c = texture(TEXTURE,UV); COLOR = vec4(vec3(dot(c.rgb,vec3(0.3,0.59,0.11)))*0.7,c.a); }"

var save: SaveStore
var job := ""
var tier := 0
## 選中的格子 [流派, 節點]。
var chosen := ["",""]
## 正在顯示說明卡的格子；沒有卡片時是空的。
var hot := ["",""]
## 節點鍵 → 按鈕
var cells := {}
var card: Panel
var foot: Control
## 流派 → {lines, arrows}
var _trees := {}
var _dim: ShaderMaterial
var _building := false
var _entered := 0
## 按下去的時候說明卡是不是已經開著。
var _known := true
var _touch := false


func _init() -> void:
	custom_minimum_size = Vector2(1080,592)
	_dim = ShaderMaterial.new()
	_dim.shader = Shader.new()
	_dim.shader.code = DIM


func open(store: SaveStore, new_job: String, new_tier: int) -> void:
	if job!=new_job or tier!=new_tier: chosen = ["",""]
	hot = ["",""]
	save = store
	job = new_job
	tier = new_tier
	refresh()


func refresh() -> void:
	_building = true
	for child in get_children():
		remove_child(child)
		child.queue_free()
	_building = false
	cells = {}
	_trees = {}
	card = null
	foot = null
	var x := 0.0
	for b: Dictionary in TalentGrowth.branches(job):
		if chosen[0]=="": chosen = [b.branch,b.pages[tier].nodes[0].id]
		_tree(b,x)
		x += 364
	_detail()
	if hot[0]!="": show_card(hot[0],hot[1])


## 點在空的地方就把說明卡收起來。
func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed: hide_card()


## 一棵樹：標題、前置、連線、節點。
func _tree(b: Dictionary, x: float) -> void:
	var tint := Color(b.color)
	var levels := save.talent_levels(job)
	var board := plate(self,Rect2(Vector2(x,0),TREE),tint.lerp(DARK,0.86),14)
	plate(board,Rect2(3,3,346,38),tint.lerp(DARK,0.18),11,0)
	label(board,tr(b.name),Rect2(16,3,190,38),22,Color.WHITE)
	var used := TalentGrowth.tree_spent(levels,b.branch,tier)
	label(board,tr("已投入 %d 點")%used,Rect2(206,3,130,38),16,GOLD if used>0 else Color("#dbe5ea")).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	var page: Dictionary = b.pages[tier]
	plate(board,Rect2(3,44,346,66),Color(0,0,0,0.28),0,0)
	var lines := Control.new()
	lines.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lines.size = TREE
	board.add_child(lines)
	for i in 3:
		var from: Dictionary = b.skills[i] if tier==0 else b.skills[i].steps[tier-1]
		var ready := tier==0 or levels.has(TalentGrowth.key(b.branch,tier-1,"s%d"%(i+1)))
		var cx: float = COL[page.pre[i]]
		var art := picture(board,TalentGrowth.skill_icon(job,from.slot),Rect2(cx-20,47,40,40))
		if not ready: art.material = _dim
		_name(board,TalentGrowth.pick(from.name),Vector2(cx,88),Color.WHITE if ready else FAINT)
	var arrows := []
	for n: Dictionary in page.nodes: _node(board,b,n,arrows)
	_trees[b.branch] = {"lines":lines,"arrows":arrows}
	lines.draw.connect(_wires.bind(b.branch))


func _center(n: Dictionary) -> Vector2:
	return Vector2(COL[n.c],TOP+n.r*GAP)


func _half(n: Dictionary) -> float:
	return (BIG if n.step>=0 else SMALL)/2


func _node(board: Control, b: Dictionary, n: Dictionary, arrows: Array) -> void:
	var lv := TalentGrowth.level(save.talent_levels(job),b.branch,tier,n.id)
	var full := lv>=int(n.max)
	var why := save.talent_blocked(job,TalentGrowth.tree_id(b.branch,tier),n.id)
	var open_now := why==""
	var at := _center(n)
	var half := _half(n)
	var up := TalentGrowth.parent(job,b.branch,tier,n)
	arrows.append([n,up,GOLD if lv>0 else LIVE if open_now else SHUT])
	var tint := GOLD if full else LIVE if lv>0 or open_now else SHUT
	var cell := Button.new()
	var big: bool = n.step>=0
	for state in ["normal","hover","pressed","focus"]:
		var back := Color("#4a3c14") if full else Color("#1d3b35") if lv>0 or open_now else Color("#1a2731")
		var face := UiStyle.box(back.lightened(0.18) if state=="hover" else back,13 if big else 9,4 if big else 3,Color.WHITE if state in ["hover","focus"] else tint)
		cell.add_theme_stylebox_override(state,face)
	cell.position = at-Vector2(half,half)
	cell.size = Vector2(half*2,half*2)
	cell.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	cell.mouse_entered.connect(func(): show_card(b.branch,n.id))
	cell.focus_entered.connect(func(): show_card(b.branch,n.id))
	cell.mouse_exited.connect(func():   # 重畫時舊格子消失不算離開；手機放開手指也不收卡片
		if not _touch and not _building and cells.get(TalentGrowth.key(b.branch,tier,n.id))==cell: hide_card())
	cell.gui_input.connect(func(e: InputEvent):
		if e is InputEventKey or e is InputEventJoypadButton: _known = true
		if not e is InputEventMouseButton or not e.pressed: return
		_touch = e.device==InputEvent.DEVICE_ID_EMULATION
		# 手機碰到的同時才跳出卡片，這一下只看說明。
		_known = hot==[b.branch,n.id] and Time.get_ticks_msec()-_entered>60
		if e.button_index==MOUSE_BUTTON_RIGHT:
			chosen = [b.branch,n.id]
			take_back())
	cell.pressed.connect(func(): if _known: press(b.branch,n.id))
	board.add_child(cell)
	cells[TalentGrowth.key(b.branch,tier,n.id)] = cell
	if chosen==[b.branch,n.id]: cell.set_meta("pad_first",true)
	var pad := 5.0 if big else 6.0
	var art := picture(cell,TalentGrowth.icon(job,b.branch,tier,n),Rect2(pad,pad,half*2-pad*2,half*2-pad*2))
	if lv==0 and not open_now: art.material = _dim
	if int(n.max)>1:
		var tag := plate(cell,Rect2(half*2-23,half*2-15,34,18),DARK,6,0)
		label(tag,"%d/%d"%[lv,n.max],Rect2(0,0,34,18),13,GOLD if full else Color("#8ff0ae") if lv>0 or open_now else Color("#9fb0b9"),true)
	var words := TalentGrowth.title(job,b.branch,tier,n) if big else TalentGrowth.pick(Advancement.data.growth.stats[n.stat][3])
	_name(board,words,at+Vector2(0,half+1),GOLD if full else Color.WHITE if lv>0 or open_now else FAINT)


func _name(parent: Control, words: String, at: Vector2, tint: Color) -> void:
	words = words.left(1).to_upper()+words.substr(1)
	# 英文、日文的名字太長時分成兩行，不要縮到看不清楚。
	var long := UiStyle.BOLD.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,13).x>86
	var l := label(parent,words,Rect2(at.x-43,at.y-(3 if long else 0),86,34 if long else 18),13 if long else 15,tint,true,2 if long else 1)
	if long: l.add_theme_constant_override("line_spacing",-8)
	l.z_index = 1   # 不要被下面那一格蓋住
	l.add_theme_color_override("font_outline_color",DARK)
	l.add_theme_constant_override("outline_size",5)


## 一路往上的格子。
func _route(branch: String, id: String) -> Array:
	var out := []
	var n := TalentGrowth.node(job,branch,tier,id)
	while not n.is_empty():
		out.append(n.id)
		n = TalentGrowth.parent(job,branch,tier,n)
	return out


## 連線；說明卡開著的那一格，一路上來的線是白色。
func _wires(branch: String) -> void:
	var lines: Control = _trees[branch].lines
	var route := _route(branch,hot[1]) if hot[0]==branch else []
	for pass_on in [false,true]:
		for a in _trees[branch].arrows:
			var n: Dictionary = a[0]
			var up: Dictionary = a[1]
			var on: bool = n.id in route
			if on!=pass_on: continue
			var at := _center(n)
			var half := _half(n)
			var pts: PackedVector2Array
			if up.is_empty(): pts = [Vector2(at.x,107),at-Vector2(0,half+2)]
			elif up.c==n.c: pts = [_center(up)+Vector2(0,_half(up)+18),at-Vector2(0,half+2)]
			else:
				var side := signf(n.c-up.c)
				var from := _center(up)
				if up.r==n.r: pts = [from+Vector2((_half(up)+1)*side,0),at-Vector2((half+2)*side,0)]
				else: pts = [from+Vector2(0,_half(up)+18),Vector2(from.x,at.y),at-Vector2((half+2)*side,0)]
			var tint: Color = Color.WHITE if on else a[2]
			lines.draw_polyline(pts,DARK,8)
			lines.draw_polyline(pts,tint,4)
			var tip := pts[-1]
			var way := (tip-pts[-2]).normalized()
			var wide := way.orthogonal()*6
			lines.draw_colored_polygon(PackedVector2Array([tip-way*8+wide,tip-way*8-wide,tip+way]),tint)


func hide_card() -> void:
	if card: card.queue_free()
	card = null
	hot = ["",""]
	for k in _trees: _trees[k].lines.queue_redraw()


## 說明卡：這一格是什麼、現在和下一級多少、還差什麼條件。
func show_card(branch: String, id: String) -> void:
	if card: card.queue_free()
	if hot!=[branch,id]: _entered = Time.get_ticks_msec()
	hot = [branch,id]
	if chosen!=[branch,id]:
		chosen = [branch,id]
		_detail()
	for k in _trees: _trees[k].lines.queue_redraw()
	var b := TalentGrowth.branch_of(job,branch)
	var n := TalentGrowth.node(job,branch,tier,id)
	var lv := TalentGrowth.level(save.talent_levels(job),branch,tier,id)
	var why := save.talent_blocked(job,TalentGrowth.tree_id(branch,tier),id)
	var full := lv>=int(n.max)
	card = plate(self,Rect2(0,0,CARD,100),UiStyle.PAPER,14)
	card.z_index = 5
	card.mouse_filter = Control.MOUSE_FILTER_STOP   # 蓋住的格子不會被誤點
	plate(card,Rect2(3,3,CARD-6,34),Color(b.color).lerp(DARK,0.18),11,0)
	label(card,tr("進化") if n.step>=0 else tr("屬性天賦"),Rect2(16,3,120,34),17,Color.WHITE)
	label(card,tr("已點滿") if full else "%d / %d"%[lv,n.max],Rect2(CARD-136,3,120,34),17,GOLD).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	var y := 48.0
	if n.step>=0:
		var old: Dictionary = b.skills[n.step] if tier==0 else b.skills[n.step].steps[tier-1]
		var i := 0
		for it in [old,b.skills[n.step].steps[tier]]:
			var x := 40.0+i*160
			plate(card,Rect2(x,y,96,70),DARK,11,3)
			picture(card,TalentGrowth.skill_icon(job,it.slot),Rect2(x+18,y+5,60,60))
			label(card,TalentGrowth.pick(it.name),Rect2(x-32,y+72,160,28),19 if i else 16,UiStyle.TEXT if i else UiStyle.TEXT_SOFT,true)
			i += 1
		var arrow := Control.new()
		arrow.mouse_filter = Control.MOUSE_FILTER_IGNORE
		card.add_child(arrow)
		arrow.draw.connect(func():
			arrow.draw_line(Vector2(150,y+35),Vector2(174,y+35),UiStyle.INK,7)
			arrow.draw_colored_polygon(PackedVector2Array([Vector2(172,y+22),Vector2(172,y+48),Vector2(188,y+35)]),UiStyle.INK))
		y += 108
		y += _para(TalentGrowth.pick(b.skills[n.step].steps[tier].text),y,19,UiStyle.TEXT)
	else:
		plate(card,Rect2(16,y,60,60),DARK,11,3)
		picture(card,TalentGrowth.icon(job,branch,tier,n),Rect2(24,y+8,44,44))
		label(card,TalentGrowth.title(job,branch,tier,n),Rect2(88,y+2,CARD-104,30),21,UiStyle.TEXT)
		label(card,tr("每級 %s")%TalentGrowth.amount(n,1),Rect2(88,y+32,CARD-104,24),16,UiStyle.TEXT_SOFT)
		y += 70
		var half := (CARD-40)/2
		for i in 2:
			if i==1 and full: break
			var wide := CARD-32 if full else half
			var box := plate(card,Rect2(16+i*(half+8),y,wide,54),Color("#fffaf0") if i==0 else Color("#d9f3d6"),9,2)
			label(box,tr("現在") if i==0 else tr("下一級"),Rect2(0,3,wide,20),15,UiStyle.TEXT_SOFT,true)
			label(box,tr("沒有加成") if i==0 and lv==0 else TalentGrowth.amount(n,lv+i),Rect2(0,22,wide,28),17 if i==0 and lv==0 else 22,UiStyle.TEXT if i==0 else Color("#1f7a3a"),true)
		y += 62
	if why!="" and not full:
		var note := tr("%s的點數用完了")%tr(TalentGrowth.TIER_NAMES[tier]) if why=="天賦點不夠" else tr(why)
		y += _para(note,y,17,Color("#b0352f"))
	var act := []
	if why=="": act.append(tr("按 %s 加點")%Gamepad.key("A","") if Gamepad.on() else tr("再點一下加點") if _touch else tr("左鍵加點"))
	if lv>0 and not _touch: act.append(tr("按 %s 收回")%Gamepad.key("X","") if Gamepad.on() else tr("右鍵收回"))
	if not act.is_empty(): y += _para("　".join(act),y,16,UiStyle.TEXT_SOFT)
	card.size = Vector2(CARD,y+8)
	var cell: Button = cells[TalentGrowth.key(branch,tier,id)]
	var at := cell.position+(cell.get_parent() as Control).position
	var tree := (cell.get_parent() as Control).position.x
	var x2 := tree+358 if tree+358+CARD<=1080 else tree-CARD-6   # 放在這棵樹外面，路線才看得到
	card.position = Vector2(x2,clampf(at.y+cell.size.y/2-card.size.y/2,0,TREE.y-card.size.y))


## 一段會換行的字，回傳用掉的高度。
func _para(words: String, y: float, points: int, tint: Color) -> float:
	var tall := UiStyle.BOLD.get_multiline_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,304,points).y
	label(card,words,Rect2(16,y,304,tall),points,tint,false,4)
	return tall+8


## 下面一條：怎麼操作，加上手機和手把用的按鈕。
func _detail() -> void:
	if foot:
		foot.hide()
		foot.queue_free()
	foot = Control.new()
	foot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(foot)
	var branch: String = chosen[0]
	var n := TalentGrowth.node(job,branch,tier,chosen[1])
	var lv := TalentGrowth.level(save.talent_levels(job),branch,tier,n.id)
	var why := save.talent_blocked(job,TalentGrowth.tree_id(branch,tier),n.id)
	var x := 4.0
	if save.talent_refund.has(job): label(foot,tr("天賦改版，點數已全部退回"),Rect2(4,552,350,30),17,Color("#b0352f"))
	else:
		for it in [[GOLD,"已點滿"],[LIVE,"可以點"],[SHUT,"還不能點"]]:
			plate(foot,Rect2(x,556,22,22),Color("#1d3b35"),6,3).add_theme_stylebox_override("panel",UiStyle.box(Color("#1a2731"),6,4,it[0]))
			label(foot,tr(it[1]),Rect2(x+30,552,120,30),17,UiStyle.TEXT)
			x += 52+UiStyle.BOLD.get_string_size(tr(it[1]),HORIZONTAL_ALIGNMENT_LEFT,-1,17).x
	label(foot,tr("選中：%s　%d/%d")%[TalentGrowth.title(job,branch,tier,n),lv,n.max],Rect2(356,552,400,30),18,UiStyle.TEXT).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_act(foot,"收回",Rect2(772,543,96,46),take_back,lv>0,UiStyle.PAPER_DARK)
	_act(foot,"學習",Rect2(876,543,100,46),learn.bind(1),why=="",UiStyle.AMBER)
	_act(foot,"點滿",Rect2(984,543,96,46),learn.bind(99),why=="" and int(n.max)-lv>1,UiStyle.PAPER_DARK)


func _act(parent: Control, words: String, r: Rect2, action: Callable, usable: bool, tint: Color) -> void:
	var button := UiStyle.button("",18,tint)
	button.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	button.clip_text = true
	parent.add_child(button)
	button.position = r.position
	button.size = r.size
	button.text = tr(words)
	button.disabled = not usable
	button.pressed.connect(action)


## 還沒選的先看說明；已經在看說明的那一格就加一級。
func press(branch: String, id: String) -> void:
	if hot==[branch,id]:
		learn(1)
		return
	show_card(branch,id)
	_focus()


## 選中的那一格加幾級，點不下去就停。
func learn(times: int) -> void:
	var id := TalentGrowth.tree_id(chosen[0],tier)
	var got := false
	for i in times:
		if not save.learn_talent(job,id,chosen[1]): break
		got = true
	if got: _after()


func take_back() -> void:
	if save.drop_talent(job,chosen[0],tier,chosen[1])>0: _after()


func _after() -> void:
	save.talent_refund.erase(job)
	refresh()
	changed.emit()
	_focus()


func _focus() -> void:
	(cells[TalentGrowth.key(chosen[0],tier,chosen[1])] as Button).grab_focus()


func plate(parent: Control, r: Rect2, bg: Color, radius := 10, width := 3) -> Panel:
	var p := Panel.new()
	p.add_theme_stylebox_override("panel",UiStyle.box(bg,radius,width,UiStyle.INK))
	p.position = r.position
	p.size = r.size
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(p)
	return p


## words 要先翻好；日文再翻一次會把字換掉（穿ち燕→装備ち燕）。
func label(parent: Control, words: String, r: Rect2, points: int, tint: Color, center := false, lines := 1) -> Label:
	var font: Font = UiStyle.BOLD
	while points>10 and lines==1 and font.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,points).x>r.size.x: points -= 1
	while points>9 and lines>1 and font.get_multiline_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,r.size.x,points).y-3*lines>r.size.y: points -= 1
	var l := UiStyle.label(words,points,tint)
	l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	l.add_theme_font_override("font",font)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER if lines==1 else VERTICAL_ALIGNMENT_TOP
	if lines>1: l.add_theme_constant_override("line_spacing",-3)
	if center: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.autowrap_mode = TextServer.AUTOWRAP_OFF if lines==1 else TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size = Vector2(r.size.x,0)
	parent.add_child(l)
	l.position = r.position
	l.size = r.size
	return l


func picture(parent: Control, art: String, r: Rect2) -> TextureRect:
	var t := TextureRect.new()
	t.texture = SpriteLibrary.texture(art)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(t)
	t.position = r.position
	t.size = r.size
	return t
