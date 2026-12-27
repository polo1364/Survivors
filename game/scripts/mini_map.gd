class_name MiniMap
extends Control
## 小地圖：把整張地圖縮小畫出來，標出玩家、敵人、回復藥水的位置，
## 以及目前畫面看得到的範圍。

const GROUND_COLOR := Color("#163e49")
const ENEMY_COLOR := Color(1.0, 0.36, 0.28)
const POTION_COLOR := Color(1.0, 0.75, 0.85)
const VIEW_COLOR := Color(1.0, 1.0, 1.0, 0.85)
const PLAYER_COLOR := Color(1.0, 0.95, 0.45)

var main: Node


func _ready() -> void:
	clip_contents = true
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func _process(_delta: float) -> void:
	queue_redraw()


## 把世界座標換成小地圖上的座標。
func to_map(world: Vector2) -> Vector2:
	var rect: Rect2 = main.map_rect
	return (world - rect.position) / rect.size * size


func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), GROUND_COLOR)
	for i in range(1, 6):
		var pos := size * i / 6.0
		draw_line(Vector2(pos.x, 0), Vector2(pos.x, size.y), Color(UiStyle.MOSS, 0.22))
		draw_line(Vector2(0, pos.y), Vector2(size.x, pos.y), Color(UiStyle.MOSS, 0.22))
	if main == null:
		return

	for chest: Pickup in main.pickups.chests:
		var marker := Rect2(to_map(chest.position) - Vector2(3, 3), Vector2(6, 6))
		draw_rect(marker.grow(1), UiStyle.INK)
		draw_rect(marker, UiStyle.MOSS if chest.free_chest else UiStyle.AMBER)
	for pickup: Pickup in main.pickups.pickups:
		if pickup.kind == Pickup.KIND_POTION:
			draw_circle(to_map(pickup.position), 2.5, POTION_COLOR, true, -1.0, true)

	for enemy: Enemy in main.enemies.enemies:
		if enemy.is_boss():
			# 頭目在小地圖上是一顆比較大的紅點。
			draw_circle(to_map(enemy.position), 5.0, UiStyle.INK, true, -1.0, true)
			draw_circle(to_map(enemy.position), 3.5, UiStyle.HP_FILL, true, -1.0, true)
		else:
			draw_rect(Rect2(to_map(enemy.position) - Vector2.ONE, Vector2(2.0, 2.0)), ENEMY_COLOR)

	# 目前畫面看得到的範圍。
	var camera: Camera2D = main.player.get_node("Camera2D")
	var view_size := get_viewport().get_visible_rect().size / camera.zoom
	var view_top_left := camera.get_screen_center_position() - view_size / 2.0
	var view_rect := Rect2(to_map(view_top_left), view_size / (main.map_rect as Rect2).size * size)
	draw_rect(view_rect, VIEW_COLOR, false, 1.5)

	var player_pos := to_map(main.player.position)
	draw_arc(player_pos, 7, 0, TAU, 24, PLAYER_COLOR, 1.0, true)
	draw_circle(player_pos, 4.5, UiStyle.INK, true, -1.0, true)
	draw_circle(player_pos, 3.0, PLAYER_COLOR, true, -1.0, true)
