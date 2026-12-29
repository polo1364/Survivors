class_name GrowthBoard
extends Control
## 進化天賦的畫面：一次看一轉，三個流派的天賦樹並排，最上面一排是前置。
## 點一格，下面會寫說明；再點同一格（或按「學習」）就加一級。

signal changed

const DARK := Color("#14222b")
const GOLD := Color("#ffd454")
const LIVE := Color("#58d47c")
const OFF := Color("#8b989f")
## 每一欄的中心、每一排的上緣、格子大小。
const COL := [44.0,132.0,220.0,308.0]
const ROW := 112.0
const STEP := 73.0
const CELL := 42.0
const TREE := Vector2(352,476)
## 還不能點的圖示變成灰色。
const DIM := "shader_type canvas_item; void fragment() { vec4 c = texture(TEXTURE,UV); COLOR = vec4(vec3(dot(c.rgb,vec3(0.3,0.59,0.11)))*0.7,c.a); }"

var save: SaveStore
var job := ""
var tier := 0
## 選中的格子 [流派, 節點]。
var chosen := ["",""]
## 節點鍵 → 按鈕
var cells := {}
var _dim: ShaderMaterial


func _init() -> void:
	custom_minimum_size = Vector2(1080,592)
	_dim = ShaderMaterial.new()
	_dim.shader = Shader.new()
	_dim.shader.code = DIM


func open(store: SaveStore, new_job: String, new_tier: int) -> void:
	if job!=new_job or tier!=new_tier: chosen = ["",""]
	save = store
	job = new_job
	tier = new_tier
	refresh()


func refresh() -> void:
	for child in get_children():
		remove_child(child)
		child.queue_free()
	cells = {}
	var x := 0.0
	for b: Dictionary in TalentGrowth.branches(job):
		if chosen[0]=="": chosen = [b.branch,b.pages[tier].nodes[0].id]
		_tree(b,x)
		x += 364
	_detail()


## 一棵樹：標題、前置、箭頭、節點。
func _tree(b: Dictionary, x: float) -> void:
	var tint := Color(b.color)
	var levels := save.talent_levels(job)
	var board := plate(self,Rect2(Vector2(x,0),TREE),tint.lerp(DARK,0.72),11)
	plate(board,Rect2(3,3,346,32),tint.lerp(DARK,0.25),8,0)
	label(board,tr(b.name),Rect2(14,3,130,32),19,Color.WHITE)
	label(board,tr("基本招") if tier==0 else tr("前置：%s進化")%tr(TalentGrowth.TIER_NAMES[tier-1]),Rect2(144,3,150,32),14,Color("#cfdbe0"),true)
	label(board,str(TalentGrowth.tree_spent(levels,b.branch,tier)),Rect2(296,3,42,32),19,GOLD,true)
	var band := ColorRect.new()
	band.color = Color(DARK,0.55)
	band.position = Vector2(3,35)
	band.size = Vector2(346,57)
	band.mouse_filter = Control.MOUSE_FILTER_IGNORE
	board.add_child(band)
	var page: Dictionary = b.pages[tier]
	for i in 3:
		var from: Dictionary = b.skills[i] if tier==0 else b.skills[i].steps[tier-1]
		var ready := tier==0 or levels.has(TalentGrowth.key(b.branch,tier-1,"s%d"%(i+1)))
		var cx: float = COL[page.pre[i]]
		var art := picture(board,TalentGrowth.skill_icon(job,from.slot),Rect2(cx-17,38,34,34))
		if not ready: art.material = _dim
		_name(board,TalentGrowth.pick(from.name),Vector2(cx,72),Color.WHITE if ready else Color("#a9b6bd"))
	var lines := Control.new()
	lines.mouse_filter = Control.MOUSE_FILTER_IGNORE
	board.add_child(lines)
	var arrows := []
	for n: Dictionary in page.nodes: _node(board,b,n,arrows)
	lines.draw.connect(func(): 
		for a in arrows: _arrow(lines,a[0],a[1],a[2],a[3] if a.size()>3 else Vector2.INF))


func _node(board: Control, b: Dictionary, n: Dictionary, arrows: Array) -> void:
	var lv := TalentGrowth.level(save.talent_levels(job),b.branch,tier,n.id)
	var full := lv>=int(n.max)
	var why := save.talent_blocked(job,TalentGrowth.tree_id(b.branch,tier),n.id)
	var tint := GOLD if full else LIVE if lv>0 or why=="" else OFF
	var at := Vector2(COL[n.c],ROW+n.r*STEP)
	var up := TalentGrowth.parent(job,b.branch,tier,n)
	var line := GOLD if lv>0 else LIVE if why=="" else OFF
	if up.is_empty(): arrows.append([Vector2(at.x,93),at+Vector2(0,-1),line])
	elif up.c==n.c: arrows.append([Vector2(at.x,ROW+up.r*STEP+59),at+Vector2(0,-1),line])
	else:
		var side := signf(n.c-up.c)
		var bend := Vector2(COL[up.c],at.y+21)   # 斜下方的格子：先往下再轉彎
		if up.r<n.r: arrows.append([bend,at+Vector2(-22*side,21),line,Vector2(bend.x,ROW+up.r*STEP+59)])
		else: arrows.append([bend+Vector2(21*side,0),at+Vector2(-22*side,21),line])
	var cell := Button.new()
	var picked: bool = chosen==[b.branch,n.id]
	for state in ["normal","hover","pressed","focus"]:
		var face := UiStyle.box(Color("#1b2a34") if state!="hover" else Color("#2d4350"),8,3,Color.WHITE if picked or state=="focus" else tint)
		if picked: face.set_expand_margin_all(3)
		cell.add_theme_stylebox_override(state,face)
	cell.position = at+Vector2(-CELL/2,0)
	cell.size = Vector2(CELL,CELL)
	cell.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	cell.pressed.connect(press.bind(b.branch,n.id))
	board.add_child(cell)
	cells[TalentGrowth.key(b.branch,tier,n.id)] = cell
	var art := picture(cell,TalentGrowth.icon(job,b.branch,tier,n),Rect2(3,3,36,36) if n.step>=0 else Rect2(6,6,30,30))
	if lv==0 and why!="": art.material = _dim
	var tag := plate(cell,Rect2(25,30,30,16),DARK,5,0)
	label(tag,"%d/%d"%[lv,n.max],Rect2(0,0,30,16),12,tint if tint!=OFF else Color("#b8c4cb"),true)
	var words := TalentGrowth.title(job,b.branch,tier,n)
	if n.step<0 and UiStyle.BOLD.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,12).x>86: words = TalentGrowth.pick(Advancement.data.growth.stats[n.stat][3])
	_name(board,words.left(1).to_upper()+words.substr(1),at+Vector2(0,CELL+1),Color.WHITE if tint!=OFF else Color("#c3ced4"))


## 格子下面的名字。
func _name(parent: Control, words: String, at: Vector2, tint: Color) -> void:
	var l := label(parent,words,Rect2(at.x-43,at.y,86,16),13,tint,true)
	l.add_theme_color_override("font_outline_color",DARK)
	l.add_theme_constant_override("outline_size",4)


func _arrow(on: Control, a: Vector2, b: Vector2, tint: Color, start := Vector2.INF) -> void:
	var way := (b-a).normalized()
	var side := way.orthogonal()
	var neck := b-way*9
	for part in [[3.0,DARK],[0.0,tint]]:
		var grow: float = part[0]
		if start!=Vector2.INF: on.draw_line(start,a+Vector2(0,2.5+grow*0.7),part[1],5+grow*1.4)
		on.draw_line(a,neck,part[1],5+grow*1.4)
		on.draw_colored_polygon(PackedVector2Array([neck+side*(8+grow)-way*grow*0.5,neck-side*(8+grow)-way*grow*0.5,b+way*grow*0.6]),part[1])


## 下面的說明欄：選中的那一格是什麼、幾級、還差什麼條件。
func _detail() -> void:
	var branch: String = chosen[0]
	var n := TalentGrowth.node(job,branch,tier,chosen[1])
	var b := TalentGrowth.branch_of(job,branch)
	var lv := TalentGrowth.level(save.talent_levels(job),branch,tier,n.id)
	var why := save.talent_blocked(job,TalentGrowth.tree_id(branch,tier),n.id)
	var bar := plate(self,Rect2(0,484,1080,108),UiStyle.PAPER,11)
	picture(bar,TalentGrowth.icon(job,branch,tier,n),Rect2(18,20,68,68))
	var title := label(bar,TalentGrowth.title(job,branch,tier,n),Rect2(104,9,300,30),22,UiStyle.TEXT)
	var wide := title.get_theme_font("font").get_string_size(title.text,HORIZONTAL_ALIGNMENT_LEFT,-1,title.get_theme_font_size("font_size")).x
	label(bar,"%d / %d"%[lv,n.max],Rect2(118+wide,9,70,30),18,Color("#9a6410"))
	var words := ""
	if n.step>=0:
		var old: Dictionary = b.skills[n.step] if tier==0 else b.skills[n.step].steps[tier-1]
		words = tr("「%s」進化：%s")%[TalentGrowth.pick(old.name),TalentGrowth.pick(b.skills[n.step].steps[tier].text)]
	else:
		var who := TalentGrowth.title(job,branch,tier,n) if n.skill>=0 else "%s %s"%[tr(b.name),TalentGrowth.title(job,branch,tier,n)]
		words = who+" "+TalentGrowth.amount(n,maxi(1,lv))
		if lv>0 and lv<int(n.max): words += "　"+tr("（下一級 %s）")%TalentGrowth.amount(n,lv+1)
	label(bar,words,Rect2(104,40,640,30),17,UiStyle.TEXT)
	var note := "" if why in ["","已點滿"] else tr("%s的點數用完了")%tr(TalentGrowth.TIER_NAMES[tier]) if why=="天賦點不夠" else tr(why)
	if save.talent_refund.has(job): note = tr("天賦改版，點數已全部退回")
	label(bar,note if note!="" else tr("已點滿") if why=="已點滿" else tr("再點一次同一格也能加點"),Rect2(104,72,640,26),16,Color("#b0352f") if note!="" else UiStyle.TEXT_SOFT)
	_act(bar,"收回",Rect2(756,30,92,48),take_back,lv>0,UiStyle.PAPER_DARK)
	_act(bar,"學習",Rect2(856,30,102,48),learn.bind(1),why=="",UiStyle.AMBER)
	_act(bar,"點滿",Rect2(966,30,92,48),learn.bind(99),why=="" and int(n.max)-lv>1,UiStyle.PAPER_DARK)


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


func press(branch: String, id: String) -> void:
	if chosen==[branch,id]:
		learn(1)
		return
	chosen = [branch,id]
	refresh()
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
