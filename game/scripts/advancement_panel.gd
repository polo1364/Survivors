class_name AdvancementPanel
extends ColorRect

signal closed
var save: SaveStore
var tier := 1
var branch := 0
var board: Panel


func _init() -> void:
	color = UiStyle.OVERLAY
	set_anchors_preset(PRESET_FULL_RECT)
	hide()


func open(store: SaveStore) -> void:
	save = store
	tier = maxi(1,Advancement.rank(save))
	branch = 0
	refresh()


func button(text: String, rect: Rect2, action: Callable, bg := UiStyle.PAPER_DARK) -> Button:
	var b := UiStyle.button(text,17,bg,rect.size)
	b.position = rect.position
	b.pressed.connect(action)
	board.add_child(b)
	return b


func label(text: String, x: int, y: int, font := 18, tint := UiStyle.INK) -> void:
	var l := UiStyle.label(text,font,tint)
	l.position = Vector2(x,y)
	board.add_child(l)


func select(t: int, b: int) -> void:
	tier = t
	branch = b
	refresh()


func promote() -> void:
	if Advancement.promote(save): open(save)


func invest(id: String, node: Dictionary) -> void:
	if Advancement.learn(save,id,node): refresh()


func refresh() -> void:
	if board:
		board.hide()
		board.queue_free()
	board = Panel.new()
	board.add_theme_stylebox_override("panel",UiStyle.box(UiStyle.PAPER,16,5,UiStyle.INK,8))
	add_child(board)
	board.size = Vector2(1100,636)
	board.position = (size-board.size)*0.5
	var job := save.selected_job
	var info: Dictionary = Advancement.data.jobs[Advancement.cls(job)]
	var rank := Advancement.rank(save)
	var index := Jobs.IDS.find(job)
	var gender := Jobs.saved_gender(self)
	var portrait := HeroView.new()
	portrait.configure(index,rank,gender,52,save.inventory)
	portrait.position = Vector2(55,65)
	board.add_child(portrait)
	label(tr(info.tiers[rank])+"   Lv %d    ·    "%save.job_level(job)+tr("裝備分數")+" %d"%save.inventory.score(job),94,23,24)
	button("關閉",Rect2(951,18,120,46),closed.emit,UiStyle.MOSS)
	var need := Advancement.cost(save)
	if not need.is_empty():
		label("%s    Lv %d / %d     %s %d  %s     %s %d / %d"%[tr("職業"),save.job_level(job),need[0],tr("通關"),need[1],"✓" if save.cleared_stages.has(need[1]) else "—",tr("裝備分數"),save.inventory.score(job),need[2]],30,83)
		var b := button(tr("轉職")+" · "+tr(info.tiers[rank+1]),Rect2(742,73,329,48),promote,UiStyle.AMBER)
		b.icon = Jobs.portrait(index,true,gender,rank==1)
		b.add_theme_constant_override("icon_max_width",38)
		b.disabled = save.job_level(job)<need[0] or save.inventory.score(job)<need[2] or not save.cleared_stages.has(need[1])
	else: label("三轉已完成",30,83,20,UiStyle.MOSS_DARK)
	for i in [1,2]:
		button(["二轉","三轉"][i-1],Rect2(30+118*(i-1),140,109,48),select.bind(i,branch),UiStyle.AMBER if tier==i else UiStyle.PAPER_DARK)
	for i in 3:
		var name: String = Advancement.data.trees[info.branches[i]+str(tier+1)].name
		button(name,Rect2(280+197*i,140,187,48),select.bind(tier,i),UiStyle.MOSS if branch==i else UiStyle.PAPER_DARK)
	label(tr("天賦點")+"  %d"%Advancement.remaining(save,tier),895,150)
	var id: String = info.branches[branch]+str(tier+1)
	var tree: Dictionary = Advancement.data.trees[id]
	var levels: Dictionary = save.legacy.get("advanced",{}).get(id,{})
	var spent := 0
	for amount in levels.values(): spent += int(amount)
	for i: int in tree.nodes.size():
		var node: Dictionary = tree.nodes[i]
		var col := i%2
		var x := 30+525*col
		var y := 210+102*(i/2)
		var text := "%s   %d / %d   ·   %d+"%[tr(node.name),levels.get(node.key,0),node.max,5*node.row]
		var b := button(text,Rect2(x,y,510,43),invest.bind(id,node),UiStyle.MOSS)
		b.disabled = not Advancement.learn(save,id,node,false)
		var desc := UiStyle.label(node.per,15,UiStyle.INK)
		desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		desc.custom_minimum_size.x = 504
		board.add_child(desc)
		desc.position = Vector2(x+3,y+46)
		var status := "可以投入"
		if Advancement.rank(save)<tier: status = "尚未轉職"
		elif levels.get(node.key,0)>=node.max: status = "已滿級"
		elif spent<5*node.row: status = "尚需投入 %d 點"%(5*node.row-spent)
		elif b.disabled: status = "天賦點不足"
		desc.mouse_filter = Control.MOUSE_FILTER_STOP
		for part in [b,desc]:
			part.set_meta("hint_sheet",[node.name,"%s   %d / %d\n%s\n◆ %s"%[tree.name,levels.get(node.key,0),node.max,node.per,status]])
