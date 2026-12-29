class_name TalentPanel
extends ColorRect
## 城鎮的「天賦」畫面（GDD §7.8）：一轉、二轉、三轉各三棵路線天賦樹，可以隨時免費重置。
## 樹本身畫在 TalentBoard；這裡只有上面那一排按鈕。

var save: SaveStore
var job := ""
## 目前看的是哪一轉：0 是一轉。
var tier := 0

var _points: Label
var _reset: Button
## 一轉、二轉、三轉的分頁按鈕，旁邊寫還剩幾點。
var _tier_tabs: Array[Button] = []
var _board: TalentBoard
## 進化天賦的畫面（目前是法師）；其他職業用上面那個。
var _growth: GrowthBoard
## 三組配置。
var _set_buttons: Array[Button] = []
var _advice: Button


func _init() -> void:
	name = "TalentPanel"
	color = UiStyle.OVERLAY
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	visible = false
	_build()


func open(save_store: SaveStore, job_id: String) -> void:
	save = save_store
	job = job_id
	_growth.visible = TalentGrowth.on(job)
	_board.visible = not _growth.visible
	# 先看還有點數沒用的那一轉；都用完就看目前這一轉。
	tier = Advancement.rank(save)
	for i in pages():
		if left_in(i)>0:
			tier = i
			break
	show_tier(tier)
	visible = true


func show_tier(new_tier: int) -> void:
	tier = new_tier
	if TalentGrowth.on(job): _growth.open(save,job,tier)
	else: _board.open(save,job,tier)
	refresh()


## 這個職業的天賦有幾頁（一轉一頁）。
func pages() -> int:
	return TalentGrowth.tiers(job) if TalentGrowth.on(job) else 3


## 某一轉還沒用掉、而且現在就能投入的點數。
func left_in(which: int) -> int:
	return 0 if which>Advancement.rank(save) else save.talent_points_left(job,which)


func _build() -> void:
	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(center)
	var board := UiStyle.panel(UiStyle.PAPER, 14, 9, 4)
	center.add_child(board)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 7)
	board.add_child(_margin(column, 20, 12))
	column.add_child(UiStyle.character_tabs("talent"))

	# 標題列固定 1080 寬，英文、日文字比較長也不會把畫面撐開。
	var header := Control.new()
	header.custom_minimum_size = Vector2(1080,38)
	column.add_child(header)
	var x := 0.0
	for i in Advancement.data.growth.tiers.size(): _tier_tabs.append(_add(header,"",x,112,show_tier.bind(i)))
	x = 354
	_points = UiStyle.label("", 18)
	_points.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	_points.position = Vector2(x+2,0)
	_points.size = Vector2(202,38)
	_points.clip_text = true
	_points.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_points.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	header.add_child(_points)
	x = 562
	for i in 3:
		_set_buttons.append(_add(header,"配置 %d"%(i+1),x,74,use_set.bind(i)))
		x += 79
	_advice = _add(header,"推薦配點",x+4,106,func(): _board.show_advice())
	_reset = _add(header,"重置",x+115,82,reset)
	_add(header,"返回",x+202,80,func(): get_tree().current_scene.close_panel(),UiStyle.AMBER)

	_board = TalentBoard.new()
	column.add_child(_board)
	_board.changed.connect(refresh)
	_growth = GrowthBoard.new()
	column.add_child(_growth)
	_growth.changed.connect(refresh)


func _add(parent: Control, label: String, x: float, width: float, action: Callable, tint := UiStyle.PAPER_DARK) -> Button:
	var b := UiStyle.button("",16,tint)
	b.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	b.clip_text = true
	b.pressed.connect(action)
	b.set_meta("words",label)
	parent.add_child(b)
	b.position = Vector2(x,0)
	b.size = Vector2(width,38)
	return b


## 文字太長就把字縮小到放得進去。
func _fit(c: Control, words: String, points: int) -> void:
	c.text = words
	while points>10 and UiStyle.BOLD.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,points).x>c.size.x-(30 if c is Button else 0): points -= 1
	c.add_theme_font_size_override("font_size",points)


func _margin(content: Control, horizontal: int, vertical: int) -> MarginContainer:
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", horizontal)
	margin.add_theme_constant_override("margin_right", horizontal)
	margin.add_theme_constant_override("margin_top", vertical)
	margin.add_theme_constant_override("margin_bottom", vertical)
	margin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	margin.add_child(content)
	return margin


## 學會一個節點。條件不符時不動，說明欄會寫原因。
func learn(tree_id: String, node_id: String) -> bool:
	var learned := save.learn_talent(job, tree_id, node_id)
	_board.choose(tree_id,node_id)
	refresh()
	return learned


func use_set(index: int) -> void:
	save.use_talent_set(job,index)
	if TalentGrowth.on(job): _growth.refresh()
	else: _board.choose("","")
	refresh()


func reset() -> void:
	save.reset_talents(job,tier)
	if TalentGrowth.on(job): _growth.refresh()
	else: _board.choose("","")
	refresh()


func refresh() -> void:
	var grows := TalentGrowth.on(job)
	_advice.visible = not grows
	var total := save.tier_total(job,tier)
	var locked := tier>Advancement.rank(save)
	for i in _tier_tabs.size():
		_tier_tabs[i].visible = i<pages()
		_tier_tabs[i].position.x = i*354.0/pages()
		_tier_tabs[i].size.x = 354.0/pages()-6
		if i>=pages(): continue
		var amount := left_in(i)
		_fit(_tier_tabs[i],tr(TalentGrowth.TIER_NAMES[i])+("  +%d"%amount if amount>0 else ""),17)
		UiStyle.tint_button(_tier_tabs[i],UiStyle.AMBER if i==tier else UiStyle.STICKER if amount>0 else UiStyle.PAPER_DARK)
	for i in 3:
		_fit(_set_buttons[i],tr(_set_buttons[i].get_meta("words")),15)
		UiStyle.tint_button(_set_buttons[i],UiStyle.AMBER if i==save.talent_set(job) else UiStyle.PAPER_DARK)
	for b: Button in _reset.get_parent().find_children("*","Button",false,false):
		if not b in _tier_tabs and not b in _set_buttons: _fit(b,tr(b.get_meta("words")),16)
	if locked: _fit(_points,tr("轉職後可投入 %d 點")%total if total>0 else tr("轉職後才能投入"),18)
	else: _fit(_points,tr("剩 %d 點　／　共 %d 點")%[left_in(tier),total],18)
	if grows:
		_reset.disabled = TalentGrowth.spent(save.talent_levels(job),tier)==0
		return
	_advice.disabled = locked
	_reset.disabled = TalentTrees.spent(save.talent_levels(job),tier)==0
	_board.save = save
	_board.refresh()
