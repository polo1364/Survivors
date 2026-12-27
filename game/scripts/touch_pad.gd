class_name TouchPad
extends Control
## 在世界上按下才接管手勢，保留 Godot 的按鈕點擊和清單捲動。
var fingers := {}
var start := Vector2.ZERO
var axis := Vector2.ZERO
var pinch := 0.0
var pressed_at := 0
var dragged := false
var player: Player


func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	set_anchors_preset(PRESET_FULL_RECT)


func cancel() -> void:
	fingers.clear()
	axis = Vector2.ZERO
	pinch = 0
	queue_redraw()


func _notification(what: int) -> void:
	if what in [NOTIFICATION_PAUSED,NOTIFICATION_APPLICATION_FOCUS_OUT,NOTIFICATION_APPLICATION_PAUSED]:
		cancel()


func _unhandled_input(event: InputEvent) -> void:
	if not event is InputEventScreenTouch or not event.pressed or not player.is_physics_processing() or player.is_dead: return
	fingers[event.index] = event.position
	if fingers.size()==1:
		start = event.position
		pressed_at = Time.get_ticks_msec()
		dragged = false
		player.clear_move_target()
	elif fingers.size()==2:
		var camera := get_viewport().get_camera_2d() as GameCamera
		if camera: pinch = span()/camera.target_zoom
		axis = Vector2.ZERO
		dragged = true
	queue_redraw()


func span() -> float:
	var points := fingers.values()
	return points[0].distance_to(points[1])


func _input(event: InputEvent) -> void:
	if fingers.is_empty(): return
	if not player.is_physics_processing() or player.is_dead:
		cancel()
		return
	if event is InputEventScreenDrag and fingers.has(event.index):
		fingers[event.index] = event.position
		if fingers.size()==2 and pinch>0:
			var camera := get_viewport().get_camera_2d() as GameCamera
			if camera: camera.target_zoom = clampf(span()/pinch,GameCamera.ZOOM_MIN,GameCamera.ZOOM_MAX)
		elif fingers.size()==1 and pinch==0:
			var offset: Vector2 = event.position-start
			axis = (offset/84.0).limit_length() if offset.length()>12 else Vector2.ZERO
			dragged = dragged or not axis.is_zero_approx()
		queue_redraw()
	elif event is InputEventScreenTouch and not event.pressed and fingers.has(event.index):
		fingers.erase(event.index)
		if not dragged and not event.canceled and Time.get_ticks_msec()-pressed_at<350:
			player.set_move_target(player.get_canvas_transform().affine_inverse()*event.position)
		if fingers.is_empty(): cancel()
		else: queue_redraw()


func _draw() -> void:
	if fingers.size()!=1 or pinch>0 or not dragged: return
	draw_circle(start,86,Color(UiStyle.INK,0.42),true,-1.0,true)
	draw_arc(start,84,0,TAU,48,Color(UiStyle.PAPER,0.72),3,true)
	draw_circle(start+axis*68,29,Color(UiStyle.MOSS,0.9),true,-1.0,true)
	draw_arc(start+axis*68,29,0,TAU,32,UiStyle.PAPER,3,true)
