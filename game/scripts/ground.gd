extends Node2D
## 無限延伸的地面：每幀只畫出攝影機看得到的範圍，
## 所以不論玩家走多遠都有地面，也不需要預先建立地圖。
## 有地面貼圖時平鋪貼圖，相鄰的磚互為鏡像以消除接縫；沒有貼圖時畫棋盤格。

## 地面用哪一張貼圖；城鎮會換成自己的。
var texture_file := "ground_grass.png"
## 乘在貼圖上的顏色。戰鬥地圖把貼圖調暗、降低飽和感，讓站在上面的角色更醒目。
var tint := Color(0.54, 0.66, 0.78)

const CELL_SIZE := 64
const COLOR_A := Color(0.16, 0.22, 0.17)
const COLOR_B := Color(0.19, 0.26, 0.20)

## 地圖外面的顏色，以及地圖邊緣那一圈線的顏色與粗細。
const OUTSIDE_COLOR := Color(0.04, 0.06, 0.05)
const EDGE_COLOR := UiStyle.STICKER
const EDGE_WIDTH := 16.0

## 為真時，地圖範圍外面也照樣鋪地面，不會露出深色的空白（城鎮用）。
## 範圍的邊緣仍然會畫一圈線，讓玩家看得出能走到哪裡。
var fill_outside := false
## 要不要在地圖範圍的邊緣畫一圈線。城鎮改用圍籬當邊界，所以關掉。
var show_edge := true

## 地圖範圍；由 main.gd 設定，預設是無限大（沒有邊界）。
var map_rect := Rect2(-1.0e9, -1.0e9, 2.0e9, 2.0e9)


func _ready() -> void:
	texture_repeat = CanvasItem.TEXTURE_REPEAT_MIRROR


func _process(_delta: float) -> void:
	queue_redraw()


func _draw() -> void:
	var camera := get_viewport().get_camera_2d()
	if camera == null:
		return

	var view_size := get_viewport_rect().size / camera.zoom
	var top_left := camera.get_screen_center_position() - view_size / 2.0

	var area := Rect2(top_left.floor() - Vector2.ONE, view_size.ceil() + Vector2.ONE * 2.0)
	var has_edge := map_rect.size.x < 1.0e8
	var ground := SpriteLibrary.texture(texture_file)
	if ground != null:
		# 只在地圖範圍內鋪草地，地圖外面是一片深色。
		var inside := area if fill_outside else area.intersection(map_rect)
		if has_edge and not fill_outside and not map_rect.encloses(area):
			draw_rect(area, OUTSIDE_COLOR)
		if inside.size.x > 0.0 and inside.size.y > 0.0:
			# 來源範圍直接用世界座標，超出貼圖的部分會自動重複，地面就跟著世界固定不動。
			var source := Rect2(inside.position + ground.get_size() * 0.5, inside.size)
			draw_texture_rect_region(ground, inside, source, tint)
		if has_edge and show_edge:
			draw_rect(map_rect.grow(-EDGE_WIDTH / 2.0), UiStyle.INK, false, EDGE_WIDTH)
			draw_rect(map_rect.grow(-EDGE_WIDTH / 2.0), EDGE_COLOR, false, 3.0)
		return

	var first_col := floori(top_left.x / CELL_SIZE)
	var first_row := floori(top_left.y / CELL_SIZE)
	var cols := ceili(view_size.x / CELL_SIZE) + 1
	var rows := ceili(view_size.y / CELL_SIZE) + 1

	for row in range(first_row, first_row + rows):
		for col in range(first_col, first_col + cols):
			var color := COLOR_A if posmod(row + col, 2) == 0 else COLOR_B
			draw_rect(Rect2(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE), color)
