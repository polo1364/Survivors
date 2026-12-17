class_name WarCry
extends SkillBase
## 戰吼：劍士旋風流的輔助卡。每隔一段時間把周圍的敵人牽引到身邊（docs/skills.md）。
## 沒有傷害；間隔不吃攻擊速度，只吃這張卡自己抽到的冷卻縮減。

const INTERVAL := 8.0
const RADIUS := 200.0
const RING_TIME := 0.35

var _ring_left := 0.0


func _init() -> void:
	card_id = "war_cry"
	base_cooldown = INTERVAL
	plays_attack = false


func radius() -> float:
	return scaled(RADIUS) * (1.0 + talent("effect"))


func cooldown_time() -> float:
	return INTERVAL * cooldown_factor()


func _tick(delta: float) -> void:
	if _ring_left > 0.0:
		_ring_left -= delta
		queue_redraw()


func can_cast() -> bool:
	return enemies.any_in_radius(player.global_position, radius())


func _do_cast() -> int:
	_ring_left = RING_TIME
	queue_redraw()
	var targets := enemies.get_in_radius(player.global_position, radius())
	for enemy in targets:
		enemy.pull_to(player.global_position)
	return targets.size()


func _draw() -> void:
	if _ring_left <= 0.0:
		return
	var progress := 1.0 - _ring_left / RING_TIME
	SkillFx.battle_frame(self, card_id, progress, Vector2.ZERO, radius() * 2.1)
