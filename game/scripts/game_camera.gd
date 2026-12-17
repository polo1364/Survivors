class_name GameCamera
extends Camera2D
## 攝影機：人物永遠在畫面正中央。
## 鏡頭沒有延遲、不會被地圖邊界擋住，也不能用滑鼠拖走；
## 走到地圖邊緣時，畫面會看到地圖外面的深色區域。
## 唯一能調整的是用滑鼠滾輪放大、縮小整個畫面。

const ZOOM_MIN := 0.6
const ZOOM_MAX := 1.8
## 滾輪每一格的縮放倍率。
const ZOOM_STEP := 1.1

## 目標縮放倍率；實際的 zoom 會平滑地追上它。
var target_zoom := 1.0


func _ready() -> void:
	# 確保沒有任何會讓人物偏離中央的設定。
	position_smoothing_enabled = false
	offset = Vector2.ZERO
	position = Vector2.ZERO


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed:
		var button := event as InputEventMouseButton
		if button.button_index == MOUSE_BUTTON_WHEEL_UP:
			zoom_by(ZOOM_STEP)
		elif button.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			zoom_by(1.0 / ZOOM_STEP)


func zoom_by(factor: float) -> void:
	target_zoom = clampf(target_zoom * factor, ZOOM_MIN, ZOOM_MAX)


func _process(delta: float) -> void:
	var wanted := Vector2(target_zoom, target_zoom)
	if not zoom.is_equal_approx(wanted):
		zoom = zoom.lerp(wanted, minf(1.0, delta * 12.0))
