class_name TalentPanel
extends ColorRect
## 城鎮的「天賦」畫面（GDD §7.8）：三個分支各一棵天賦樹並排。
## 滑鼠移到節點上看說明，點一下就投入 1 點；可以隨時免費重置。

var save: SaveStore
var job := ""

var _points: Label
var _reset: Button
## 一轉、二轉、三轉的分頁按鈕，旁邊寫還剩幾點。
var _tier_tabs: Array[Button] = []
## 目前看的是哪一轉：0 是一轉。
var tier := 0
## 一轉的三棵樹、說明與圖例。
var _basic: VBoxContainer
var _late: LaterTalents
var _detail: Label
## 分支 id → 那一棵樹
var _trees := {}
## 分支 id → 標題右邊「已投入／上限」的標籤
var _branch_labels := {}
## 目前顯示說明的節點。
var _shown_branch := ""
var _shown_node := ""


func _init() -> void:
	name = "TalentPanel"
	color = UiStyle.OVERLAY
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	visible = false


## 打開畫面。第一次打開時才依職業把天賦樹建出來。
func open(save_store: SaveStore, job_id: String) -> void:
	save = save_store
	if job != job_id or _trees.is_empty():
		job = job_id
		_build()
	# 先看還有點數沒用的那一轉；都用完就看目前這一轉。
	tier = Advancement.rank(save)
	for i in 3:
		if left_in(i)>0:
			tier = i
			break
	show_tier(tier)
	visible = true


func show_tier(new_tier: int) -> void:
	tier = new_tier
	if tier>0: _late.open(save,tier)
	refresh()


## 某一轉還沒用掉、而且現在就能投入的點數。
func left_in(which: int) -> int:
	if which>Advancement.rank(save): return 0
	return Advancement.remaining(save,which) if which else save.talent_points_left(job)


func _build() -> void:
	for child in get_children():
		child.queue_free()
	_trees = {}
	_branch_labels = {}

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

	# 標題列：三轉的分頁、剩餘點數、重置。
	var header := HBoxContainer.new()
	header.add_theme_constant_override("separation", 8)
	column.add_child(header)
	_tier_tabs = []
	for i in 3:
		var tab := UiStyle.button("",17,UiStyle.PAPER_DARK,Vector2(120,36))
		tab.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
		tab.pressed.connect(show_tier.bind(i))
		header.add_child(tab)
		_tier_tabs.append(tab)
	_points = UiStyle.label("", 20)
	_points.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_points.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_points.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	header.add_child(_points)
	_reset = UiStyle.button("重置天賦", 16, UiStyle.PAPER_DARK)
	_reset.pressed.connect(reset)
	header.add_child(_reset)
	var back := UiStyle.button("返回",16,UiStyle.AMBER)
	back.pressed.connect(func(): get_tree().current_scene.close_panel())
	header.add_child(back)

	_basic = VBoxContainer.new()
	_basic.add_theme_constant_override("separation", 7)
	column.add_child(_basic)
	_late = LaterTalents.new()
	_late.custom_minimum_size = Vector2(1080,577)
	_late.changed.connect(refresh)
	column.add_child(_late)

	# 三棵樹並排，每一棵是一塊獨立的板子：上面是分支的名稱與說明，下面是樹。
	var branch_row := HBoxContainer.new()
	branch_row.add_theme_constant_override("separation", 12)
	_basic.add_child(branch_row)
	for branch: Dictionary in TalentData.branches(job):
		var branch_id: String = branch["id"]
		var card := UiStyle.panel(UiStyle.PAPER_DARK, 10, 0, 3)
		branch_row.add_child(card)
		var card_column := VBoxContainer.new()
		card_column.add_theme_constant_override("separation", 0)
		card.add_child(card_column)

		# 分支的色帶：流派主攻卡的圖示、名稱、已投入的點數。
		var band := PanelContainer.new()
		var band_style := UiStyle.box(UiStyle.MOSS_DARK, 0, 0)
		band_style.corner_radius_top_left = 7
		band_style.corner_radius_top_right = 7
		band.add_theme_stylebox_override("panel", band_style)
		card_column.add_child(band)
		var band_row := HBoxContainer.new()
		band_row.add_theme_constant_override("separation", 8)
		band.add_child(_margin(band_row, 10, 5))
		var emblem := TextureRect.new()
		emblem.texture = SpriteLibrary.texture(CardData.info(branch["main"])["icon"])
		emblem.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		emblem.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		emblem.custom_minimum_size = Vector2(28, 28)
		band_row.add_child(emblem)
		var title := UiStyle.label(branch["name"], 19, Color.WHITE)
		title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		band_row.add_child(title)
		band_row.set_meta("hint_sheet",[branch.name,branch.desc])
		var count_tag := UiStyle.panel(UiStyle.AMBER, 8, 0, 2)
		band_row.add_child(count_tag)
		var count := UiStyle.label("", 14)
		count_tag.add_child(_margin(count, 8, 0))
		_branch_labels[branch_id] = count

		var desc := UiStyle.label(branch["desc"], 14, UiStyle.TEXT_SOFT)
		card_column.add_child(_margin(desc, 10, 4))

		var tree := TalentTree.new()
		tree.setup(branch)
		tree.set_meta("hint_sheet",talent_hint.bind(tree,branch_id))
		tree.node_hovered.connect(show_detail.bind(branch_id))
		tree.node_clicked.connect(_on_node_clicked.bind(branch_id))
		card_column.add_child(tree)
		_trees[branch_id] = tree

	var detail_board := UiStyle.panel(UiStyle.PAPER_DARK, 8, 0, 2)
	detail_board.custom_minimum_size = Vector2(0, 58)
	_basic.add_child(detail_board)
	_detail = UiStyle.label("把滑鼠移到節點上看說明，點一下投入 1 點。", 16)
	detail_board.add_child(_margin(_detail, 12, 4))

	# 最下面：圖例，以及怎麼關閉。
	var legend := HBoxContainer.new()
	legend.add_theme_constant_override("separation", 16)
	_basic.add_child(legend)
	for item: Array in [[TalentTree.FILL_MAXED, TalentTree.FRAME_MAXED, "已點滿"], [TalentTree.FILL_LEARNED, TalentTree.FRAME_LEARNED, "已投入"], [TalentTree.FILL_OPEN, TalentTree.FRAME_OPEN, "可以點"], [TalentTree.FILL_BLOCKED, TalentTree.FRAME_BLOCKED, "還不能點"], [TalentTree.FILL_BLOCKED, TalentTree.FRAME_ULTIMATE, "奧義"]]:
		var entry := HBoxContainer.new()
		entry.add_theme_constant_override("separation", 5)
		legend.add_child(entry)
		var swatch := Panel.new()
		swatch.custom_minimum_size = Vector2(16, 16)
		swatch.add_theme_stylebox_override("panel", UiStyle.box(item[0], 4, 3, item[1]))
		entry.add_child(swatch)
		entry.add_child(UiStyle.label(item[2], 14, UiStyle.TEXT_SOFT))
	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	legend.add_child(spacer)
	legend.add_child(UiStyle.label("左邊的數字：這一排要先在分支投入幾點　　T 或 Esc 關閉", 14, UiStyle.TEXT_SOFT))


func _margin(content: Control, horizontal: int, vertical: int) -> MarginContainer:
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", horizontal)
	margin.add_theme_constant_override("margin_right", horizontal)
	margin.add_theme_constant_override("margin_top", vertical)
	margin.add_theme_constant_override("margin_bottom", vertical)
	margin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	margin.add_child(content)
	return margin


func _on_node_clicked(node_id: String, branch_id: String) -> void:
	learn(branch_id, node_id)


## 在一個節點上投入 1 點。條件不符時不動，說明欄會寫原因。
func learn(branch_id: String, node_id: String) -> bool:
	var learned := save.learn_talent(job, branch_id, node_id)
	_shown_branch = branch_id
	_shown_node = node_id
	refresh()
	return learned


func reset() -> void:
	if tier==0: save.reset_talents(job)
	else:
		Advancement.reset_tier(save,tier)
		_late.refresh()
	refresh()


## 顯示某個節點的說明。訊號傳來的參數順序是（節點, 分支）。
func talent_hint(tree: TalentTree, branch_id: String) -> Array:
	var id := tree.hovered
	if id=="": return []
	return [node_title(_branch(branch_id),TalentData.node_def(id)),detail_text(branch_id,id)]


func show_detail(node_id: String, branch_id: String) -> void:
	_shown_branch = branch_id
	_shown_node = node_id
	_detail.text = detail_text(branch_id, node_id)


## 節點的名稱。專長的四個節點直接寫出加的是哪一項數值，比「專長甲」好懂。
func node_title(branch: Dictionary, node: Dictionary) -> String:
	if node.id == "ultimate":
		return CardData.info(branch.ultimate).name
	match node["id"]:
		"spec_a", "spec_b":
			return "專長"
		"spec_a2", "spec_b2":
			return "專長進階"
	return node["name"]


## 某個節點目前的等級寫法，例如「2/5」。
func node_label(branch_id: String, node_id: String) -> String:
	return "%d/%d" % [TalentData.level(save.talent_levels(job), branch_id, node_id), TalentData.node_def(node_id)["max"]]


## 說明欄的文字：節點名稱、每級的效果、對應的卡、現在能不能點。
func detail_text(branch_id: String, node_id: String) -> String:
	var node := TalentData.node_def(node_id)
	var branch := _branch(branch_id)
	var levels := save.talent_levels(job)
	var current := TalentData.level(levels, branch_id, node_id)
	var text := "%s・%s　%d／%d　　每級：%s" % [branch["name"], node_title(branch, node), current, node["max"], TalentData.node_text(branch, node)]
	match node_id:
		"main":
			text += "（%s）" % CardData.info(branch["main"])["name"]
		"support":
			text += "（%s）" % CardData.info(branch["support"])["name"]
		"boost":
			text += "（%s）" % CardData.info(branch["boost"])["name"]
	var reason := TalentData.blocked_reason(levels, save.talent_points_left(job), branch_id, node_id)
	if node_id=="ultimate":
		return "%s・%s　%d／%d　　二轉後解鎖　　%s\n%s" % [branch["name"], node_title(branch, node), current, node["max"], "可以投入" if reason=="" else reason, CardData.info(branch.ultimate).desc]
	text += "\n" + ("可以投入" if reason == "" else reason)
	return text


func _branch(branch_id: String) -> Dictionary:
	for branch: Dictionary in TalentData.branches(job):
		if branch["id"] == branch_id:
			return branch
	return {}


func refresh() -> void:
	var levels := save.talent_levels(job)
	var left := save.talent_points_left(job)
	_basic.visible = tier==0
	_late.visible = tier>0
	for i in 3:
		var amount := left_in(i)
		_tier_tabs[i].text = tr(["一轉","二轉","三轉"][i])+("　"+tr("剩 %d 點")%amount if amount>0 else "")
		UiStyle.tint_button(_tier_tabs[i],UiStyle.AMBER if i==tier else UiStyle.STICKER if amount>0 else UiStyle.PAPER_DARK)
	var total := Advancement.tier_points(save.job_level(job),tier)
	var locked := tier>Advancement.rank(save)
	_points.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED if locked else Node.AUTO_TRANSLATE_MODE_INHERIT
	if locked: _points.text = tr("轉職後可投入 %d 點")%total if total>0 else tr("轉職後才能投入")
	else: _points.text = "天賦點　剩 %d　／　共 %d" % [left_in(tier), total]
	_reset.disabled = tier>0 and (locked or _late.total_spent()==0)
	for branch: Dictionary in TalentData.branches(job):
		var branch_id: String = branch["id"]
		(_branch_labels[branch_id] as Label).text = "%d / %d" % [TalentData.branch_points(levels, branch_id), TalentData.branch_capacity()]
		(_trees[branch_id] as TalentTree).update_state(levels, left)
	if _shown_node != "":
		_detail.text = detail_text(_shown_branch, _shown_node)
