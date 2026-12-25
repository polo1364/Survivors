class_name LaterTalents
extends "res://scripts/paper_page.gd"
## 天賦畫面裡二轉、三轉的內容：上面選流派，下面是那個流派的天賦。

signal changed

const LOCKED := Color("#ddd3bd")
const DONE := Color("#cfe6c4")

var tier := 1
var branch := 0


func _init() -> void:
	super()
	color = Color.TRANSPARENT


func open(save: SaveStore, new_tier: int) -> void:
	store = save
	tier = new_tier
	branch = 0
	# 先看投入最多的那個流派。
	for i in 3:
		if spent(i)>spent(branch): branch = i
	refresh()


func tree_id(index: int) -> String:
	return Advancement.data.jobs[Advancement.cls(store.selected_job)].branches[index]+str(tier+1)


func spent(index: int) -> int:
	var total := 0
	for amount in store.legacy.get("advanced",{}).get(tree_id(index),{}).values(): total += int(amount)
	return total


func total_spent() -> int:
	return spent(0)+spent(1)+spent(2)


func select(index: int) -> void:
	branch = index
	refresh()


func invest(id: String, node: Dictionary) -> void:
	Advancement.learn(store,id,node)
	refresh()
	changed.emit()


func refresh() -> void:
	if board:
		remove_child(board)
		board.queue_free()
	board = Control.new()
	board.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	add_child(board)
	for i in 3:
		var name := tr(Advancement.data.trees[tree_id(i)].name)
		button(name+("   %d"%spent(i) if spent(i) else ""),Rect2(i*364,0,352,44),select.bind(i),i==branch).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	var tree: Dictionary = Advancement.data.trees[tree_id(branch)]
	var levels: Dictionary = store.legacy.get("advanced",{}).get(tree_id(branch),{})
	for i: int in tree.nodes.size(): talent_card(tree,tree.nodes[i],levels,Rect2((i%2)*546,58+(i/2)*129,534,119))


func talent_card(tree: Dictionary, node: Dictionary, levels: Dictionary, rect: Rect2) -> void:
	var level := int(levels.get(node.key,0))
	var open_now := Advancement.learn(store,tree_id(branch),node,false)
	var short := 5*int(node.row)-spent(branch)
	var status := "可以投入"
	if Advancement.rank(store)<tier: status = "尚未轉職"
	elif level>=node.max: status = "已滿級"
	elif short>0: status = "再投 %d 點解鎖"%short
	elif not open_now: status = "天賦點不足"
	var b := button("",rect,invest.bind(tree_id(branch),node))
	b.disabled = not open_now
	b.add_theme_stylebox_override("disabled",UiStyle.box(DONE if level>=node.max else UiStyle.PAPER if level else LOCKED,10,3,UiStyle.INK))
	b.set_meta("hint_sheet",[node.name,"%s   %d / %d\n%s\n◆ %s"%[tree.name,level,node.max,node.per,status]])
	var first := b.get_index()+1
	var at := rect.position
	picture(SpriteLibrary.texture("advance/"+node.icon),at+Vector2(16,22),74)
	if not open_now and level==0: board.get_child(-1).modulate = Color(1,1,1,0.55)
	one_line(node.name,Rect2(at+Vector2(106,8),Vector2(280,30)),20)
	label("%d / %d"%[level,node.max],int(at.x)+396,int(at.y)+9,76,19,UiStyle.MOSS_DARK if level else UiStyle.TEXT_SOFT)
	(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	label(node.per,int(at.x)+106,int(at.y)+40,414,15)
	if open_now:
		panel(Rect2(at+Vector2(482,9),Vector2(38,30)),UiStyle.AMBER,8)
		caption("＋",Rect2(at+Vector2(482,9),Vector2(38,30)),20)
	elif short>0 and Advancement.rank(store)>=tier:
		one_line(status,Rect2(at+Vector2(106,88),Vector2(410,22)),14,Color("#a01921"))
	for part in board.get_children().slice(first): part.mouse_filter = Control.MOUSE_FILTER_IGNORE
