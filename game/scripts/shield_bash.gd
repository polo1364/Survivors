class_name ShieldBash
extends SkillBase
## 盾擊：劍士鐵壁流的主攻卡。朝最近的敵人扇形盾擊，造成傷害並擊退（docs/skills.md）。

const BASE_DAMAGE := 20.0
const BASE_COOLDOWN := 2.5
const RADIUS := 100.0
const ANGLE := PI / 2.0
const SWING_TIME := 0.24

var _swing_left := 0.0
var _swing_direction := Vector2.RIGHT


func _init() -> void:
	card_id = "shield_bash"
	base_damage = BASE_DAMAGE
	base_cooldown = BASE_COOLDOWN


func radius() -> float:
	return scaled(RADIUS)


func _tick(delta: float) -> void:
	if _swing_left > 0.0:
		_swing_left -= delta
		queue_redraw()


## 出手距離（扇形的半徑）內有敵人就出手，不管敵人在哪個方向。
func can_cast() -> bool:
	return enemies.any_in_radius(player.global_position, radius())


func _do_cast() -> int:
	var origin := player.global_position
	var target := enemies.nearest_in_radius(origin, radius())
	if target == null:
		return 0
	# 扇形朝著最近的敵人。
	var toward := (target.position - origin).normalized()
	_swing_direction = toward if toward != Vector2.ZERO else player.last_move_direction
	_swing_left = SWING_TIME
	queue_redraw()
	var targets := enemies.get_in_fan(origin, _swing_direction, radius(), ANGLE)
	for enemy in targets:
		hit(enemy)
		if not enemy.dying:
			var away := (enemy.position - origin).normalized()
			enemy.knock_back(away if away != Vector2.ZERO else _swing_direction, 1.0 + mod("knockback"))
	return targets.size()


func _draw() -> void:
	if _swing_left <= 0.0:
		return
	var progress := 1.0 - _swing_left / SWING_TIME
	SkillFx.battle_frame(self, card_id, progress, _swing_direction * radius() * 0.41, radius() * 1.44, _swing_direction.angle())
