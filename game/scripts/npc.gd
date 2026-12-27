class_name Npc
extends Node2D
## 城鎮裡的 NPC：站在原地播待機動作，頭上有名牌。玩家走近後可以按空白鍵和他說話。

const SPRITE_HEIGHT := 64.0
const FEET_Y := 22.0
const BODY_COLOR := Color(0.55, 0.70, 0.45)

var npc_id := ""
var display_name := ""
## 和他說話會做什麼。expedition：選關卡出發；talk：閒聊。
var action := ""
## 閒聊時說的話（action 是 talk 的 NPC 才有）。
var lines: Array = []
var anim := AnimState.new("", "idle")
var facing_left := false

var _tag: PanelContainer
var _highlighted := false


## data 的欄位：id、name、sprite、action、pos。
func setup(data: Dictionary) -> void:
	npc_id = data["id"]
	display_name = data["name"]
	action = data["action"]
	lines = data.get("lines", [])
	anim = AnimState.new(data["sprite"], "idle")
	position = data["pos"]
	name = "Npc" + npc_id.to_pascal_case()

	# 頭上的名牌：紙張底、墨色外框的小牌子。
	_tag = UiStyle.panel(UiStyle.PAPER, 8, 2, 3)
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 8)
	margin.add_theme_constant_override("margin_right", 8)
	margin.add_child(UiStyle.label(display_name, 14))
	_tag.add_child(margin)
	add_child(_tag)
	_place_tag.call_deferred()


func _place_tag() -> void:
	_tag.position = Vector2(-_tag.size.x / 2.0, FEET_Y - SPRITE_HEIGHT - 34.0)


## 玩家在旁邊、可以說話時，名牌變成琥珀色。
func set_highlighted(on: bool) -> void:
	if on == _highlighted:
		return
	_highlighted = on
	(_tag.get_theme_stylebox("panel") as StyleBoxFlat).bg_color = UiStyle.AMBER if on else UiStyle.PAPER


## 轉向某個位置（玩家走近時看著玩家）。
func face(target: Vector2) -> void:
	var left := target.x < global_position.x
	if left != facing_left:
		facing_left = left
		queue_redraw()


func _process(delta: float) -> void:
	if anim.advance(delta):
		queue_redraw()


func _draw() -> void:
	draw_set_transform(Vector2(0.0, FEET_Y), 0.0, Vector2(1.0, 0.4))
	draw_circle(Vector2.ZERO, 18.0, Color(0.0, 0.0, 0.0, 0.28), true, -1.0, true)
	draw_set_transform(Vector2.ZERO)
	if SpriteLibrary.draw_frame(self, anim.character, anim.action, anim.frame(), FEET_Y, SPRITE_HEIGHT, facing_left):
		return
	# 圖片還沒做好時的佔位圖形。
	draw_circle(Vector2(0.0, -4.0), 18.0, BODY_COLOR.darkened(0.55), true, -1.0, true)
	draw_circle(Vector2(0.0, -4.0), 16.0, BODY_COLOR, true, -1.0, true)
