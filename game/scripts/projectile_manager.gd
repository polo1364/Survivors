class_name ProjectileManager
extends Node2D
## 統一管理所有飛行物：玩家的劍氣，以及敵人的彈幕（GDD §4.5、§6.1）。
## 和敵人一樣不用物理引擎，每一幀用距離判定。

const ENEMY_SHOT_COLOR := Color(0.86, 0.48, 0.95)
const ENEMY_SHOT_CORE := Color(1.0, 0.9, 1.0)


## 玩家放出的直線飛行物。
class PlayerShot extends RefCounted:
	var position := Vector2.ZERO
	var direction := Vector2.RIGHT
	var age := 0.0
	var speed := 500.0
	## 還能飛多遠。
	var range_left := 400.0
	var width := 30.0
	## 為真時穿過所有敵人；否則打到第一個就消失。
	var pierce := false
	## 為真時每一下都必定爆擊。
	var forced_crit := false
	## 這一發額外的條件增傷（蓄力強化過的那一發）。
	var conditional := 0.0
	var color := Color.WHITE
	## 打中敵人時要通知的技能。
	var skill: SkillBase
	## 已經打過的敵人，穿透時同一個敵人只算一次。
	var hit := {}


## 敵人射出的彈幕。
class EnemyShot extends RefCounted:
	var position := Vector2.ZERO
	var velocity := Vector2.ZERO
	var damage := 10.0
	var radius := 7.0
	var range_left := 900.0
	var ring := false


var player: Player
var enemies: EnemyManager
var player_shots: Array[PlayerShot] = []
var enemy_shots: Array[EnemyShot] = []


func add_player_shot(shot: PlayerShot) -> void:
	player_shots.append(shot)


func add_enemy_shot(from: Vector2, target: Vector2, damage: float, speed: float = GameData.SHOOTER_SHOT_SPEED) -> EnemyShot:
	var shot := EnemyShot.new()
	shot.position = from
	var direction := (target - from).normalized()
	if direction == Vector2.ZERO:
		direction = Vector2.RIGHT
	shot.velocity = direction * speed
	shot.damage = damage
	shot.radius = GameData.SHOOTER_SHOT_RADIUS
	shot.range_left = GameData.SHOOTER_SHOT_RANGE
	enemy_shots.append(shot)
	return shot


func _physics_process(delta: float) -> void:
	if player_shots.is_empty() and enemy_shots.is_empty():
		return

	for index in range(player_shots.size() - 1, -1, -1):
		var shot := player_shots[index]
		shot.age += delta
		var step := shot.speed * delta
		shot.position += shot.direction * step
		shot.range_left -= step
		var spent := shot.range_left <= 0.0
		for enemy in enemies.get_in_radius(shot.position, shot.width / 2.0):
			if shot.hit.has(enemy):
				continue
			shot.hit[enemy] = true
			shot.skill.hit(enemy, shot.forced_crit, shot.conditional)
			if not shot.pierce:
				spent = true
				break
		if spent:
			player_shots.remove_at(index)

	var player_pos := player.global_position
	for index in range(enemy_shots.size() - 1, -1, -1):
		var shot := enemy_shots[index]
		var move := shot.velocity * delta
		shot.position += move
		shot.range_left -= move.length()
		var spent := shot.range_left <= 0.0
		if not player.is_dead and shot.position.distance_to(player_pos) < shot.radius + Player.BODY_RADIUS:
			# 彈幕是魔法傷害。玩家在無敵時間內時彈幕直接穿過去。
			if player.try_hit(shot.damage, "magic") != "invulnerable":
				spent = true
		if spent:
			enemy_shots.remove_at(index)

	queue_redraw()


func _draw() -> void:
	for shot in player_shots:
		# 劍氣：飛行時循環播放，蓄力的那一發偏金色。
		var wave_tint := Color(1.25, 1.1, 0.55) if shot.forced_crit else Color.WHITE
		var phase := fmod(shot.age * 3.0, 1.0)
		SkillFx.battle_frame(self, "sword_wave", phase, shot.position, shot.width * 3.6, shot.direction.angle(), wave_tint)
	var stage_number := enemies.stage.number if enemies else 1
	var color: Color = [ENEMY_SHOT_COLOR,Color("#ffb435"),Color("#50e2ff"),Color("#ff517a"),Color("#ffc760"),Color("#ff3564")][stage_number-1]
	for shot in enemy_shots:
		if stage_number==1:
			SkillFx.burst_frame(self,16 if shot.ring else 8,shot.position,shot.radius*3.6,fposmod(shot.range_left/90.0,1.0),shot.velocity.angle())
			continue
		var tail := shot.velocity.normalized() * shot.radius
		draw_line(shot.position - tail * 2.8, shot.position, Color(color, 0.48), shot.radius, true)
		draw_circle(shot.position, shot.radius + 2.0, Color(0.15, 0.05, 0.2, 0.8), true, -1.0, true)
		draw_circle(shot.position, shot.radius, color, true, -1.0, true)
		draw_circle(shot.position, shot.radius * 0.45, ENEMY_SHOT_CORE, true, -1.0, true)
		var file: String = ["needle","shard","mistbolt","bloodpool","boneshard","blightshot"][stage_number-1]
		SpriteLibrary.draw_effect(self,"battle/fx_"+file+".webp",shot.position,shot.radius*6,shot.velocity.angle())
