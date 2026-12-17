class_name CounterMastery
extends SkillBase
## 反擊精通：劍士鐵壁流的強化卡。護盾被打破時，對周圍的敵人造成傷害（docs/skills.md）。
## 不會自己出手，只在玩家發出「護盾被打破」的訊號時觸發。

const BASE_DAMAGE := 30.0
const RADIUS := 120.0
const BURST_TIME := 0.3

var _pending := false
var _burst_left := 0.0


func _init() -> void:
	card_id = "counter_mastery"
	base_damage = BASE_DAMAGE
	plays_attack = false


func _ready() -> void:
	player.shield_broken.connect(_on_shield_broken)


func radius() -> float:
	return scaled(RADIUS)


## 護盾是在敵人管理器走訪敵人的途中被打破的，這時不能直接殺敵人，
## 先記下來，輪到自己這一幀再反擊。
func _on_shield_broken() -> void:
	_pending = true


func _tick(delta: float) -> void:
	if _burst_left > 0.0:
		_burst_left -= delta
		queue_redraw()
	if _pending:
		_pending = false
		if not player.is_dead:
			cast()


func _do_cast() -> int:
	_burst_left = BURST_TIME
	queue_redraw()
	var targets := enemies.get_in_radius(player.global_position, radius())
	for enemy in targets:
		hit(enemy)
	return targets.size()


func _draw() -> void:
	if _burst_left <= 0.0:
		return
	var progress := 1.0 - _burst_left / BURST_TIME
	SkillFx.battle_frame(self, card_id, progress, Vector2.ZERO, radius() * 2.32)
