class_name BasicAttack
extends SkillBase
## 普攻：每個職業天生就有、不佔技能欄也沒有品階的基本攻擊（GDD §4.6）。
## 和技能一樣自動出手：冷卻好了，而且出手距離內有敵人，就朝最近的敵人揮一下。
## 劍士的普攻是朝最近的敵人揮劍，打到面前一小片扇形裡的敵人。

const NAME := "普攻"
const ICON_FILE := "fx:0:0"
const BASE_DAMAGE := 6.0
const BASE_COOLDOWN := 0.8
const RADIUS := 70.0
const ANGLE := PI / 2.0
const SWING_TIME := 0.24

var _swing_left := 0.0
var _swing_direction := Vector2.RIGHT


func _init() -> void:
	card_id = CardData.BASIC
	base_damage = BASE_DAMAGE
	base_cooldown = BASE_COOLDOWN


func display_name() -> String:
	return NAME


func radius() -> float:
	return scaled(RADIUS)


func _tick(delta: float) -> void:
	if _swing_left > 0.0:
		_swing_left -= delta
		queue_redraw()


func can_cast() -> bool:
	return enemies.any_in_radius(player.global_position, radius())


func _do_cast() -> int:
	var origin := player.global_position
	var target := enemies.nearest_in_radius(origin, radius())
	if target == null:
		return 0
	var direction := (target.position - origin).normalized()
	_swing_direction = direction if direction != Vector2.ZERO else Vector2.RIGHT
	_swing_left = SWING_TIME
	queue_redraw()
	var targets := enemies.get_in_fan(origin, _swing_direction, radius(), ANGLE)
	for enemy in targets:
		hit(enemy)
	return targets.size()


func _draw() -> void:
	if _swing_left <= 0.0:
		return
	var progress := 1.0 - _swing_left / SWING_TIME
	SkillFx.battle_frame(self, card_id, progress, _swing_direction * radius() * 0.58, radius() * 1.52, _swing_direction.angle())
