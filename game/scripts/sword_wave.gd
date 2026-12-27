class_name SwordWave
extends SkillBase
## 劍氣斬：劍士劍氣流的主攻卡。朝最近的敵人放出直線飛行的劍氣（docs/skills.md）。
## 輔助卡「蓄力」每隔一段時間讓下一發必定爆擊；強化卡「劍氣精通」讓劍氣穿透並加長射程。

const BASE_DAMAGE := 14.0
const BASE_COOLDOWN := 1.2
const RANGE := 400.0
const WIDTH := 30.0
const SPEED := 500.0
const MASTERY_RANGE_BONUS := 0.30
const CHARGE_INTERVAL := 6.0
## 多道劍氣並排時，相鄰兩道隔多遠（劍氣寬度的幾倍）。
const LANE_SPACING := 0.75
const CHARGED_COLOR := Color(1.0, 0.85, 0.3)

## 蓄力好了：下一發必定爆擊。
var charged := false
var _charge_left := CHARGE_INTERVAL


func _init() -> void:
	card_id = "sword_wave"
	base_damage = BASE_DAMAGE
	base_cooldown = BASE_COOLDOWN


## 目前的射程。射程不吃「技能範圍」加成，只有劍氣精通會加長。
func attack_range() -> float:
	var bonus := mod("range") + talent("reach")
	if loadout.has("wave_mastery"):
		bonus += (MASTERY_RANGE_BONUS + loadout.mod("wave_mastery", "range")) * (1.0 + loadout.talent_bonus("wave_mastery", "effect"))
	return RANGE * (1.0 + bonus)


## 一次放出幾道劍氣。
func shot_count() -> int:
	return 1 + roundi(mod("count"))


## 蓄力要多久：只吃蓄力這張卡自己抽到的冷卻縮減。
func charge_interval() -> float:
	return CHARGE_INTERVAL * (1.0 - minf(loadout.mod("charge", "cooldown"), CardData.COOLDOWN_CUT_CAP))


func _tick(delta: float) -> void:
	if not loadout.has("charge"):
		charged = false
		return
	if not charged:
		_charge_left -= delta
		if _charge_left <= 0.0:
			charged = true
			if player.effects:
				player.effects.buff("charge")
			queue_redraw()


func can_cast() -> bool:
	return enemies.any_in_radius(player.global_position, attack_range())


func _do_cast() -> int:
	var target := enemies.nearest_in_radius(player.global_position, attack_range())
	if target == null:
		return 0
	var direction := (target.position - player.global_position).normalized()
	if direction == Vector2.ZERO:
		direction = Vector2.RIGHT

	# 多道劍氣並排朝同一個方向飛：打單一目標時中間的幾道一定打得到，
	# 打一群時又能蓋住比較寬的一條路。（如果左右散開，距離一遠就會全部從目標兩旁飛過去。）
	var count := shot_count()
	var side := direction.orthogonal()
	var spacing := scaled(WIDTH) * LANE_SPACING
	for index in count:
		var shot := ProjectileManager.PlayerShot.new()
		shot.position = player.global_position + side * spacing * (index - (count - 1) / 2.0)
		shot.direction = direction
		shot.speed = SPEED
		shot.range_left = attack_range()
		shot.width = scaled(WIDTH)
		shot.pierce = loadout.has("wave_mastery")
		shot.forced_crit = charged
		shot.conditional = loadout.mod("charge", "power") + loadout.talent_bonus("charge", "effect") if charged else 0.0
		shot.color = CHARGED_COLOR if charged else effect_color()
		shot.skill = self
		projectiles.add_player_shot(shot)

	if loadout.has("swordsman_11"):
		player.combat.fx(11,player.position,210)
		for i in range(1,4):
			var extra := ProjectileManager.PlayerShot.new()
			extra.position = player.position
			extra.direction = direction.rotated(PI * 0.5 * i)
			extra.speed = SPEED
			extra.range_left = attack_range()
			extra.width = scaled(WIDTH)
			extra.pierce = loadout.has("wave_mastery")
			extra.forced_crit = charged
			extra.conditional = loadout.mod("charge","power") + loadout.talent_bonus("charge","effect") if charged else 0.0
			extra.skill = self
			projectiles.add_player_shot(extra)
	if charged:
		charged = false
		_charge_left = charge_interval()
		queue_redraw()
	return count


func _draw() -> void:
	# 蓄力好了的時候，在玩家頭上亮一顆小星星。
	if charged:
		draw_circle(Vector2(0.0, -70.0), 6.0, Color(0.1, 0.08, 0.02, 0.9), true, -1.0, true)
		draw_circle(Vector2(0.0, -70.0), 4.0, CHARGED_COLOR, true, -1.0, true)
