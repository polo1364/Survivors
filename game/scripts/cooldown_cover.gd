class_name CooldownCover
extends Control
## 技能圖示上的冷卻顯示：冷卻中時蓋上一塊深色的扇形，像時鐘一樣順時針掃掉，
## 中間寫出還剩幾秒；冷卻好了就完全不顯示，圖示恢復原本的亮度。

const SHADE := Color(0.10, 0.08, 0.07, 0.74)
const INSET := 4.0
const MIN_TOTAL_FOR_TEXT := 1.5

## 還剩多少比例的冷卻（1 是剛出手，0 是好了）與還剩幾秒。
var ratio := 0.0
var seconds := 0.0

var _label: Label


func _init() -> void:
	name = "Cooldown"
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_anchors_preset(Control.PRESET_FULL_RECT)
	offset_left = INSET
	offset_top = INSET
	offset_right = -INSET
	offset_bottom = -INSET
	# 扇形畫得比格子大，超出格子的部分裁掉，看起來就是填滿方格的時鐘遮罩。
	clip_contents = true
	_label = UiStyle.outlined("", 22, Color.WHITE, 6)
	_label.set_anchors_preset(Control.PRESET_FULL_RECT)
	_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_label)


## 更新冷卻狀態。total 是這一輪冷卻的總長。
func set_cooldown(left: float, total: float) -> void:
	var new_ratio := clampf(left / total, 0.0, 1.0) if total > 0.0 else 0.0
	# 不到 0.05 秒就當成好了，數字才不會閃一下 0.0。
	if left < 0.05:
		new_ratio = 0.0
	if is_equal_approx(new_ratio, ratio):
		return
	ratio = new_ratio
	seconds = left
	# 冷卻很短的技能只畫遮罩，不寫數字，免得數字一直閃。
	_label.text = text_for(left) if ratio > 0.0 and total >= MIN_TOTAL_FOR_TEXT else ""
	queue_redraw()


## 剩餘秒數怎麼寫：1 秒以上寫整數（無條件進位），不到 1 秒寫一位小數。
static func text_for(left: float) -> String:
	return str(ceili(left)) if left >= 1.0 else "%.1f" % left


func _draw() -> void:
	if ratio <= 0.0:
		return
	var center := size / 2.0
	var reach := size.length()
	# 深色的部分從 12 點鐘方向順時針縮小：已經過去的時間先亮出來。
	var start := -PI / 2.0 + TAU * (1.0 - ratio)
	var finish := -PI / 2.0 + TAU
	# 整個扇形用一份三角形清單一次送出，網頁版才不會每片各算一次繪製。
	var steps := maxi(int(ceil(48.0 * ratio)), 1)
	var points := PackedVector2Array([center])
	var indices := PackedInt32Array()
	for step in steps + 1:
		points.append(center + Vector2.from_angle(lerpf(start, finish, float(step) / steps)) * reach)
		if step > 0:
			indices.append_array([0, step, step + 1])
	RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), indices, points, PackedColorArray([SHADE]))
