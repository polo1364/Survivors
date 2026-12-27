class_name TalentTree
extends Control
## 一個分支的天賦樹：7 排、5 欄的格子，節點是有圖示的方塊，右下角的小牌寫等級，
## 有前置關係的節點之間畫箭頭，每一排左邊寫出要先在這個分支投入幾點。
## 整棵樹自己畫，滑鼠移到節點上或點節點時通知外面的 TalentPanel。

signal node_hovered(node_id: String)
signal node_clicked(node_id: String)

const CELL := Vector2(62.0, 56.0)
const NODE_SIZE := 44.0
## 左邊留給「門檻點數」的寬度，以及上下的留白。
const GUTTER := 30.0
const PAD_TOP := 6.0
const PAD_BOTTOM := 10.0
const PAD_RIGHT := 6.0

# 節點外框與底色：依狀態區分。
const FRAME_MAXED := UiStyle.MOSS_DARK
const FRAME_LEARNED := Color(0.88, 0.52, 0.10)
const FRAME_OPEN := UiStyle.INK
const FRAME_BLOCKED := Color(0.46, 0.42, 0.37)
const FRAME_ULTIMATE := Color(0.80, 0.62, 0.12)
const FILL_MAXED := Color("#a3efcf")
const FILL_LEARNED := Color(1.0, 0.88, 0.62)
const FILL_OPEN := UiStyle.PAPER
const FILL_BLOCKED := Color(0.78, 0.74, 0.67)
const ICON_DIM := Color(0.55, 0.55, 0.55, 0.75)
const LINE_ON := UiStyle.MOSS_DARK
const LINE_OFF := Color(0.60, 0.56, 0.50)
const ROW_LINE := Color(UiStyle.INK, 0.22)

var branch := {}
## 已學的等級（「分支:節點」→ 等級）與剩餘的天賦點；由 TalentPanel 更新。
var levels := {}
var points_left := 0
var hovered := ""
var pending_node := ""


func _init() -> void:
	custom_minimum_size = Vector2(
			GUTTER + CELL.x * TalentData.TREE_COLUMNS + PAD_RIGHT,
			PAD_TOP + CELL.y * TalentData.TREE_ROWS + PAD_BOTTOM)
	mouse_filter = Control.MOUSE_FILTER_STOP
	mouse_exited.connect(_on_mouse_exited)


func setup(branch_def: Dictionary) -> void:
	branch = branch_def
	queue_redraw()


func update_state(new_levels: Dictionary, new_points_left: int) -> void:
	levels = new_levels
	points_left = new_points_left
	queue_redraw()


## 一個節點在這棵樹裡佔的範圍。
func node_rect(node: Dictionary) -> Rect2:
	var cell_origin := Vector2(GUTTER + CELL.x * node["col"], PAD_TOP + CELL.y * (node["row"] - 1))
	return Rect2(cell_origin + (CELL - Vector2(NODE_SIZE, NODE_SIZE)) / 2.0, Vector2(NODE_SIZE, NODE_SIZE))


## 這個位置上是哪一個節點；沒有就回傳空字串。
func node_at(point: Vector2) -> String:
	for node in TalentData.NODES:
		if node_rect(node).grow(3.0).has_point(point):
			return node["id"]
	return ""


## 節點的狀態：maxed 點滿、learned 點過還能再點、open 可以點、blocked 還不能點、locked 尚未開放。
func node_state(node: Dictionary) -> String:
	if node.get("locked", false):
		return "locked"
	var current := TalentData.level(levels, branch["id"], node["id"])
	if current >= node["max"]:
		return "maxed"
	var can_learn := TalentData.blocked_reason(levels, points_left, branch["id"], node["id"]) == ""
	if current > 0:
		return "learned" if can_learn else "learned_blocked"
	return "open" if can_learn else "blocked"


func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		_set_hovered(node_at(event.position))
	elif event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT:
		var node_id := node_at(event.position)
		if event.pressed:
			pending_node = node_id
			_set_hovered(node_id)
		elif pending_node!="" and pending_node==node_id:
			node_clicked.emit(node_id)
			pending_node = ""
		accept_event()


func _set_hovered(node_id: String) -> void:
	if node_id == hovered:
		return
	hovered = node_id
	queue_redraw()
	if node_id != "":
		node_hovered.emit(node_id)


func _on_mouse_exited() -> void:
	if hovered != "":
		hovered = ""
		queue_redraw()


func _draw() -> void:
	if branch.is_empty():
		return
	var font := get_theme_default_font()
	_draw_rows(font)
	_draw_links()
	for node in TalentData.NODES:
		_draw_node(node, font)


## 每一排上緣的虛線，以及左邊的門檻點數。
func _draw_rows(font: Font) -> void:
	for row in range(2, TalentData.TREE_ROWS + 1):
		var y := PAD_TOP + CELL.y * (row - 1)
		draw_dashed_line(Vector2(GUTTER - 4.0, y), Vector2(size.x - PAD_RIGHT, y), ROW_LINE, 1.5, 5.0)
		var reached := TalentData.branch_points(levels, branch["id"]) >= TalentData.row_threshold(row)
		var color := UiStyle.MOSS_DARK if reached else UiStyle.TEXT_SOFT
		draw_string(font, Vector2(2.0, y + 16.0), str(TalentData.row_threshold(row)), HORIZONTAL_ALIGNMENT_LEFT, GUTTER - 6.0, 13, color)


## 前置節點到這個節點的箭頭。前置條件達到了就變成綠色。
func _draw_links() -> void:
	for node in TalentData.NODES:
		var requirements: Dictionary = node.get("req", {})
		for required: String in requirements:
			var source := node_rect(TalentData.node_def(required))
			var target := node_rect(node)
			var met: bool = TalentData.level(levels, branch["id"], required) >= requirements[required]
			var color := LINE_ON if met else LINE_OFF
			var from := Vector2(source.get_center().x, source.end.y + 1.0)
			var to := Vector2(target.get_center().x, target.position.y - 3.0)
			draw_line(from, to, color, 4.0, true)
			# 箭頭的尖端。
			var direction := (to - from).normalized()
			var side := direction.orthogonal() * 6.0
			UiStyle.smooth_polygon(self, PackedVector2Array([to + direction * 3.0, to - direction * 7.0 + side, to - direction * 7.0 - side]), color)


func _draw_node(node: Dictionary, font: Font) -> void:
	var rect := node_rect(node)
	var state := node_state(node)
	var frame := FRAME_OPEN
	var fill := FILL_OPEN
	var icon_tint := Color.WHITE
	match state:
		"maxed":
			frame = FRAME_MAXED
			fill = FILL_MAXED
		"learned", "learned_blocked":
			frame = FRAME_LEARNED
			fill = FILL_LEARNED
		"blocked":
			frame = FRAME_BLOCKED
			fill = FILL_BLOCKED
			icon_tint = ICON_DIM
		"locked":
			frame = FRAME_ULTIMATE
			fill = FILL_BLOCKED
			icon_tint = ICON_DIM

	var is_hovered: bool = hovered == node["id"]
	# 硬陰影，和遊戲其他介面一致；滑鼠移上去時節點浮起來一點。
	var lift := Vector2(0.0, -2.0) if is_hovered else Vector2.ZERO
	draw_style_box(UiStyle.box(Color(0.13, 0.10, 0.09, 0.35), 9, 0), Rect2(rect.position + Vector2(2.0, 3.0), rect.size))
	draw_style_box(UiStyle.box(fill, 9, 4 if is_hovered else 3, frame), Rect2(rect.position + lift, rect.size))

	var icon := SpriteLibrary.texture(TalentData.node_icon(branch, node["id"]))
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var inner := Rect2(rect.position + lift, rect.size).grow(-6.0)
	if icon != null:
		draw_texture_rect(icon, inner, false, icon_tint)
	else:
		# 圖示還沒畫好時，先寫節點名稱的第一個字。
		draw_string(font, inner.position + Vector2(0.0, 24.0), String(node["name"]).left(1), HORIZONTAL_ALIGNMENT_CENTER, inner.size.x, 20, UiStyle.TEXT_SOFT)

	# 右下角的等級小牌。
	var current := TalentData.level(levels, branch["id"], node["id"])
	var badge := Rect2(rect.end + lift + Vector2(-22.0, -11.0), Vector2(30.0, 16.0))
	var badge_fill := frame if state in ["maxed", "learned", "learned_blocked"] else UiStyle.PAPER
	draw_style_box(UiStyle.box(badge_fill, 6, 2, UiStyle.INK), badge)
	var text_color := Color.WHITE if state in ["maxed", "learned", "learned_blocked"] else UiStyle.INK
	draw_string(font, badge.position + Vector2(0.0, 12.5), "%d/%d" % [current, node["max"]], HORIZONTAL_ALIGNMENT_CENTER, badge.size.x, 11, text_color)
