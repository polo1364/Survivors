class_name StarBurst
extends Control
## 星爆形的貼紙，用來標示「新」。自己畫多邊形，不依賴圖片。

const POINTS := 10
const INNER_RATIO := 0.70

var fill := UiStyle.STICKER


func _draw() -> void:
	var center := size / 2.0
	var outer := minf(size.x, size.y) / 2.0
	var shape := PackedVector2Array()
	for index in POINTS * 2:
		var radius := outer if index % 2 == 0 else outer * INNER_RATIO
		shape.append(center + Vector2.from_angle(index * PI / POINTS - PI / 2.0) * radius)

	# 硬陰影、填色、外框。
	var shadow := PackedVector2Array()
	for point in shape:
		shadow.append(point + Vector2(3, 3))
	UiStyle.smooth_polygon(self, shadow, Color(UiStyle.INK.r, UiStyle.INK.g, UiStyle.INK.b, 0.6))
	UiStyle.smooth_polygon(self, shape, fill)
	shape.append(shape[0])
	draw_polyline(shape, UiStyle.INK, 3.0, true)
