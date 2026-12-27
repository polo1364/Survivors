class_name Pickup
extends Node2D
## 地上掉落物與寶箱。移動與拾取由 PickupManager 處理。

const KIND_EXP := "exp"
const KIND_POTION := "potion"
const LOOT := "permanent"
var loot := {}
const GOLD := "gold"
const MAGNET := "magnet"
const RAGE := "rage"
const HASTE := "haste"
const GUARD := "guard"
const CHEST := "chest"
const ELITE_DROPS := [MAGNET, RAGE, HASTE, GUARD]

var kind := KIND_EXP
var value := 1
## 已經進入拾取範圍、正在被吸向玩家。
var attracted := false
var free_chest := false
var declined := false


func _draw() -> void:
	if kind == LOOT:
		var color := UiStyle.STICKER if loot.type=="gear" else UiStyle.EXP_FILL
		draw_rect(Rect2(-19,-19,38,38),UiStyle.SLATE)
		draw_rect(Rect2(-19,-19,38,38),color,false,2)
		draw_texture_rect(LootData.icon(loot),Rect2(-18,-18,36,36),false)
		return
	if kind == CHEST:
		draw_set_transform(Vector2(0,14),0,Vector2(1,0.45))
		draw_circle(Vector2.ZERO,22,Color(15/255.0,25/255.0,10/255.0,0.35),true,-1.0,true)
		draw_set_transform(Vector2.ZERO)
		SpriteLibrary.draw_icon(self, RunItems.icon(kind), 44)
		return
	if kind != KIND_EXP and kind != KIND_POTION:
		SpriteLibrary.draw_icon(self, RunItems.icon(kind), 23 if kind == GOLD else 32)
		return
	# 有圖片就畫圖片，沒有才畫佔位圖形。
	if kind == KIND_POTION:
		draw_circle(Vector2.ZERO, 18.0, Color(UiStyle.HP_FILL, 0.24), true, -1.0, true)
		draw_arc(Vector2.ZERO, 16.0, 0, TAU, 24, UiStyle.PAPER, 1.5, true)
		if SpriteLibrary.draw_icon(self, "pickup_potion.png", 30.0):
			return
	elif SpriteLibrary.draw_icon(self, "pickup_exp_gem.png", 22.0):
		return

	if kind == KIND_POTION:
		draw_circle(Vector2.ZERO, 8.0, Color(0.25, 0.05, 0.08), true, -1.0, true)
		draw_circle(Vector2.ZERO, 6.0, Color(0.95, 0.25, 0.35), true, -1.0, true)
		draw_rect(Rect2(-2.0, -11.0, 4.0, 5.0), Color(0.9, 0.9, 0.8))
	else:
		var points := PackedVector2Array([Vector2(0, -6), Vector2(5, 0), Vector2(0, 6), Vector2(-5, 0)])
		UiStyle.smooth_polygon(self, points, Color(0.3, 0.85, 1.0))
		draw_polyline(points + PackedVector2Array([points[0]]), Color(0.05, 0.25, 0.45), 1.5, true)
