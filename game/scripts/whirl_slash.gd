class_name WhirlSlash
extends SkillBase
## 迴旋斬：劍士旋風流的主攻卡。以玩家為中心環形揮砍（docs/skills.md）。
## 強化卡「旋風精通」會加大半徑。

const CARD_NAME := "迴旋斬"
const ICON_FILE := "fx:0:1"
const BASE_DAMAGE := 12.0
const BASE_COOLDOWN := 1.5
const RADIUS := 90.0
## 普通品階、沒有任何加成時的出手距離。迴旋斬是環形技能，出手距離就是它的半徑。
const ATTACK_RANGE := RADIUS
const MASTERY_RADIUS_BONUS := 0.30
const SWING_TIME := 0.24

var _swing_left := 0.0


func _init() -> void:
	card_id = "whirl_slash"
	base_damage = BASE_DAMAGE
	base_cooldown = BASE_COOLDOWN


## 目前的半徑：旋風精通與「技能範圍」加成都算進去。
func radius() -> float:
	var mastery := 0.0
	if loadout.has("whirl_mastery"):
		mastery = (MASTERY_RADIUS_BONUS + loadout.mod("whirl_mastery", "radius")) * (1.0 + loadout.talent_bonus("whirl_mastery", "effect"))
	return scaled(RADIUS * (1.0 + mastery))


func _tick(delta: float) -> void:
	if _swing_left > 0.0:
		_swing_left -= delta
		queue_redraw()


func can_cast() -> bool:
	return enemies.any_in_radius(player.global_position, radius())


func _do_cast() -> int:
	if loadout.has("swordsman_10"):
		for i in 3:
			player.combat.later((i+1)*0.25,_hurricane)
		return _hurricane()
	_swing_left = SWING_TIME
	queue_redraw()
	var targets := enemies.get_in_radius(player.global_position, radius())
	for enemy in targets:
		hit(enemy)
	return targets.size()


func _draw() -> void:
	if _swing_left <= 0.0:
		return
	var progress := 1.0 - _swing_left / SWING_TIME
	SkillFx.battle_frame(self, card_id, progress, Vector2.ZERO, radius() * 2.35)


func _hurricane() -> int:
	var targets := enemies.get_in_radius(player.position,radius())
	player.combat.fx(10,player.position,radius()*2.4,0,0.28)
	for enemy in targets:
		hit(enemy,false,0,0.5)
	return targets.size()
