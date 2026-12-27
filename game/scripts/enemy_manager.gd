class_name EnemyManager
extends Node2D
## 統一管理所有敵人：生成、各種原型的行為、互相推開、回收、接觸傷害（GDD §6.1、§6.2、§6.4）。
## 敵人不使用物理引擎，用距離判定加空間分格，數量多時比較省。

signal loot_source(enemy: Enemy)
signal enemy_killed(position: Vector2, exp_value: int)
signal normal_killed(position: Vector2)
signal elite_killed(position: Vector2)
signal boss_spawned(enemy: Enemy)
signal boss_killed(enemy: Enemy)

const CELL_SIZE := 32.0
const SPAWN_RING_MIN := 750.0
const SPAWN_RING_MAX := 850.0
const RECYCLE_DISTANCE := 1200.0
const SPAWN_CHECK_INTERVAL := 1.0
# 被打中時乘在圖片上的顏色；大於 1 會讓圖片變亮。
const HIT_FLASH := Color(1.7, 1.7, 1.7)
const CRIT_FLASH := Color(2.0, 1.7, 0.5)
const BLAST_TIME := 0.25
const _NO_ENEMIES: Array[Enemy] = []

var stage := StageData.new()
var events: StageEvents
var player: Player
var rng: RandomNumberGenerator
var projectiles: ProjectileManager
## 這一局已經過的秒數，用來決定生成數量與敵人生命；由 main.gd 每幀更新。
var elapsed := 0.0
## 關掉後不再自動補敵人，也不出精英怪（測試用）。
var blight := false
var blight_tick := 0.0
var spawning_enabled := true
## 敵人可以出現的範圍；由 main.gd 依地圖大小設定，預設是不限制。
var bounds := Rect2(-1.0e9, -1.0e9, 2.0e9, 2.0e9)
## 活著的敵人。
var enemies: Array[Enemy] = []
## 已經死亡、還在播死亡動作的敵人。
var dying: Array[Enemy] = []
## 下一隻精英怪出場的時間。
var next_elite_time := GameData.ELITE_FIRST_TIME
## 這一局出過幾隻精英怪。
var elites_spawned := 0
## 這一關頭目的出場表，以及下一個要出場的是第幾個。
var schedule: Array[Dictionary] = GameData.STAGE_1_SCHEDULE
var next_boss_index := 0
## 首領出場了：之後不再補一般敵人與精英怪（GDD §6.2）。
var boss_arrived := false
var _pool: Array[Enemy] = []
var _spawn_timer := 0.0
## 正在播的爆炸圈：每個是 [位置, 半徑, 剩餘時間]。
var _blasts: Array[Array] = []


func _ready() -> void:
	if stage.number>1:
		events = StageEvents.new()
		events.manager = self
		add_child(events)


func _physics_process(delta: float) -> void:
	if blight:
		blight_tick -= delta
		if blight_tick<=0:
			blight_tick += 0.5
			for e: Enemy in enemies.duplicate():
				if e.blight_time>0 and not e.dying:
					damage_enemy(e,e.blight_dps*0.5,false,true)
					e.blight_time -= 0.5
	if events:
		events.tick(delta)
	if spawning_enabled:
		# 時間到了就讓頭目出場。
		while next_boss_index < schedule.size() and elapsed >= schedule[next_boss_index]["time"]:
			spawn_boss(schedule[next_boss_index]["kind"])
			next_boss_index += 1
		if not boss_arrived:
			_spawn_timer -= delta
			if _spawn_timer <= 0.0:
				_spawn_timer = SPAWN_CHECK_INTERVAL
				_fill_to_target()
			if elapsed >= next_elite_time:
				next_elite_time += GameData.ELITE_INTERVAL
				_spawn_elite()

	# 把敵人依位置放進格子，推開彼此時只需要看鄰近的格子。
	var grid := {}
	for enemy in enemies:
		var key := _cell_of(enemy.position)
		if grid.has(key):
			grid[key].append(enemy)
		else:
			var bucket: Array[Enemy] = [enemy]
			grid[key] = bucket

	var player_pos := player.global_position
	# 這一幀要爆炸的自爆型；迴圈跑完才處理，避免邊走訪邊改動敵人清單。
	var exploding: Array[Enemy] = []
	for enemy in enemies:
		var to_player := player_pos - enemy.position
		var distance := to_player.length()

		# 被甩得太遠就放回外圍一圈，保留目前生命。不會移動的敵人留在原地。
		if distance > RECYCLE_DISTANCE and (enemy.speed > 0.0 or enemy.behavior=="anchored") and enemy.boss_state=="idle":
			enemy.position = _ring_position()
			if enemy.behavior=="anchored" and events: events.emerge(enemy)
			continue

		enemy.set_facing(to_player.x < 0.0)
		enemy.slow_left -= delta
		enemy.root_left -= delta
		enemy.vulnerable_left -= delta
		if enemy.slow_left <= 0:
			enemy.slow = 0
		if enemy.vulnerable_left <= 0:
			enemy.vulnerable = 0
		var normal_speed := enemy.speed
		if events:
			events.update_enemy(enemy,delta)
			if enemy.haste_left>0:
				enemy.speed *= 1.45
		enemy.speed *= 0.0 if enemy.root_left > 0 else 1.0 - enemy.slow
		if enemy.burrowed:
			enemy.speed = normal_speed
			enemy.update_visual(delta)
			continue
		if not enemy.apply_forced_motion(delta):
			match enemy.behavior:
				"shooter":
					_update_shooter(enemy, to_player, distance, delta)
				"bomber":
					if _update_bomber(enemy, to_player, distance, delta):
						exploding.append(enemy)
				"boss":
					_update_boss(enemy, to_player, distance, delta)
				_:
					if distance > 0.001:
						enemy.position += to_player / distance * enemy.speed * delta

		enemy.speed = normal_speed
		# 頭目不會被小怪擠開。
		if not enemy.is_boss() and enemy.behavior!="anchored":
			_push_apart(enemy, grid)
		enemy.position = enemy.position.clamp(bounds.position, bounds.end)
		if player.terrain and not enemy.is_boss():
			enemy.position = player.terrain.resolve(enemy.position,enemy.radius*0.7,to_player.normalized()).clamp(Vector2.ONE*-3198,Vector2.ONE*3198)
		enemy.update_visual(delta)

		# 追逐型與頭目的身體接觸會造成傷害；射擊型與自爆型不會。
		if (enemy.behavior == "chase" or enemy.behavior == "boss") and enemy.position.distance_to(player_pos) < enemy.radius + Player.BODY_RADIUS:
			# 玩家在無敵時間內時這次不算，其餘情況（打中或被閃過）都播撲擊動作。
			if player.try_hit(enemy.contact_damage(), "physical") != "invulnerable" and enemy.boss_state == "idle":
				enemy.play_action("attack")

	for enemy in exploding:
		_explode(enemy)

	# 死亡動作播完才把敵人收回物件池。
	for index in range(dying.size() - 1, -1, -1):
		var corpse := dying[index]
		corpse.update_visual(delta)
		if corpse.death_finished():
			dying.remove_at(index)
			corpse.visible = false
			_pool.append(corpse)

	if not _blasts.is_empty():
		for index in range(_blasts.size() - 1, -1, -1):
			_blasts[index][2] -= delta
			if _blasts[index][2] <= 0.0:
				_blasts.remove_at(index)
		queue_redraw()


## 小頭目與首領：平常追著玩家，招式的時間到了就依序預警、出招（docs/stages.md）。
func _update_boss(enemy: Enemy, to_player: Vector2, distance: float, delta: float) -> void:
	match enemy.boss_state:
		"dash_windup":
			enemy.state_left -= delta
			if enemy.state_left <= 0.0:
				enemy.enter_state("dash", enemy.active_move["time"])
		"dash":
			enemy.position += enemy.dash_direction * enemy.active_move["speed"] * delta
			if enemy.kind=="crab_empress": events.trail(enemy,delta)
			enemy.state_left -= delta
			if enemy.state_left <= 0.0:
				if enemy.dash_repeats>0:
					enemy.dash_repeats -= 1
					enemy.dash_direction = enemy.position.direction_to(player.global_position)
					enemy.enter_state("dash_windup",0.55)
				else:
					enemy.enter_state("idle", 0.0)
		"casting":
			enemy.state_left -= delta
			if enemy.state_left<=0:
				enemy.enter_state("idle",0)
		"stomp_windup":
			enemy.state_left -= delta
			if enemy.state_left <= 0.0:
				_stomp(enemy)
				enemy.enter_state("idle", 0.0)
		_:
			for move: String in enemy.move_timers:
				enemy.move_timers[move] -= delta
			# 一次只出一招；同時到時間的話，下一招等這一招結束。
			for move: String in enemy.move_timers:
				if enemy.move_timers[move] <= 0.0:
					enemy.move_timers[move] = enemy.moves[move]["interval"]
					_start_move(enemy, move, to_player, distance)
					return
			if enemy.speed > 0.0 and distance > 0.001:
				enemy.position += to_player / distance * enemy.speed * delta


func _start_move(enemy: Enemy, move: String, to_player: Vector2, distance: float) -> void:
	var data: Dictionary = enemy.moves[move]
	enemy.play_action("attack")
	if events and stage.definitions.has(enemy.kind):
		events.cast(enemy,move)
		return
	match move:
		"dash":
			# 方向在預警開始時就定下來，玩家看到路線後可以走開。
			enemy.dash_direction = to_player / distance if distance > 0.001 else Vector2.RIGHT
			enemy.enter_state("dash_windup", data["windup"], data)
		"stomp":
			enemy.enter_state("stomp_windup", data["windup"], data)
		"ring":
			if projectiles != null:
				var count: int = data["count"]
				for index in count:
					var direction := Vector2.from_angle(TAU * index / count)
					projectiles.add_enemy_shot(enemy.position, enemy.position + direction, data["damage"], data["speed"]).ring = true
		"sprout":
			var count: int = data["count"]
			for index in count:
				var offset := Vector2.from_angle(rng.randf() * TAU) * (enemy.radius + GameData.TREE_SPROUT_DISTANCE)
				spawn_at((enemy.position + offset).clamp(bounds.position, bounds.end), "sporecap").sprouting = 0.5


## 踏地：震波範圍內的玩家受到物理傷害。
func _stomp(enemy: Enemy) -> void:
	var reach: float = enemy.active_move["radius"]
	_blasts.append([enemy.position, reach, BLAST_TIME, 7])
	if enemy.position.distance_to(player.global_position) <= reach + Player.BODY_RADIUS:
		player.try_hit(enemy.active_move["damage"], "physical")
	queue_redraw()


## 讓一個小頭目或首領出場。孢子母樹出現在玩家前方；其餘的從畫面外走進來。
func spawn_boss(kind: String) -> Enemy:
	var pos := _ring_position()
	if kind == "spore_tree":
		pos = (player.global_position + player.last_move_direction * GameData.TREE_SPAWN_DISTANCE).clamp(bounds.position, bounds.end)
	var boss := spawn_at(pos, kind)
	if boss.rank == "boss":
		boss_arrived = true
	boss_spawned.emit(boss)
	return boss


## 場上還活著的小頭目或首領；沒有就回傳 null。介面的頭目血條用。
func current_boss() -> Enemy:
	var first: Enemy
	for enemy in enemies:
		if enemy.rank=="boss": return enemy
		if enemy.is_boss() and not first: first = enemy
	return first


## 射擊型：走到距玩家 300 像素處停下，每 2.5 秒朝玩家當下位置射一發。
func _update_shooter(enemy: Enemy, to_player: Vector2, distance: float, delta: float) -> void:
	if distance > GameData.SHOOTER_STOP_DISTANCE:
		enemy.position += to_player / distance * minf(enemy.speed * delta, distance - GameData.SHOOTER_STOP_DISTANCE)
		# 還沒走到位就不射，但一到位很快就會射出第一發。
		if distance > GameData.SHOOTER_STOP_DISTANCE + 60.0:
			return
	enemy.shoot_left -= delta
	if enemy.shoot_left <= 0.0:
		enemy.shoot_left = GameData.SHOOTER_INTERVAL
		enemy.play_action("attack")
		if projectiles != null:
			projectiles.add_enemy_shot(enemy.position, player.global_position, enemy.damage)


## 自爆型：靠近到 60 像素內就停下膨脹，1 秒後爆炸。該爆炸時回傳 true。
func _update_bomber(enemy: Enemy, to_player: Vector2, distance: float, delta: float) -> bool:
	if enemy.fuse_left < 0.0:
		if distance <= GameData.BOMBER_TRIGGER_DISTANCE:
			enemy.fuse_left = GameData.BOMBER_FUSE_TIME
			if enemy.kind=="pulse":
				enemy.fuse_left = 5.0-fmod(elapsed,5.0)
				if enemy.fuse_left<0.6: enemy.fuse_left += 5.0
		elif distance > 0.001:
			enemy.position += to_player / distance * enemy.speed * delta
		return false
	enemy.fuse_left -= delta
	return enemy.fuse_left <= 0.0


## 自爆：範圍內的玩家受到物理傷害，自己消失。不算玩家擊殺，也不掉東西。
func _explode(enemy: Enemy) -> void:
	if enemy.dying:
		return
	var blast_radius := GameData.BOMBER_BLAST_RADIUS * (GameData.ELITE_SIZE_MULT if enemy.is_elite else 1.0)
	_blasts.append([enemy.position, blast_radius, BLAST_TIME, 4])
	if enemy.position.distance_to(player.global_position) <= blast_radius + Player.BODY_RADIUS:
		player.try_hit(enemy.damage, "physical")
	if events: events.explosion(enemy,blast_radius)
	enemies.erase(enemy)
	if enemy.blight_time>0:
		var closest: Enemy
		var radius := 150.0
		for other in enemies:
			var distance := other.position.distance_to(enemy.position)
			if distance<radius and other.blight_time<=0 and not other.burrowed:
				closest = other
				radius = distance
		if closest:
			closest.blight_dps = enemy.blight_dps
			closest.blight_time = 4.0
	enemy.fuse_left = -1.0
	enemy.start_death()
	dying.append(enemy)
	queue_redraw()


func _push_apart(enemy: Enemy, grid: Dictionary) -> void:
	var key := _cell_of(enemy.position)
	for offset_x in range(-1, 2):
		for offset_y in range(-1, 2):
			var others: Array[Enemy] = grid.get(key + Vector2i(offset_x, offset_y), _NO_ENEMIES)
			for other in others:
				if other == enemy or other.burrowed:
					continue
				var diff := enemy.position - other.position
				var min_distance := enemy.radius + other.radius
				var distance_sq := diff.length_squared()
				if distance_sq < min_distance * min_distance and distance_sq > 0.0001:
					var distance := sqrt(distance_sq)
					enemy.position += diff / distance * (min_distance - distance) * 0.5


func _cell_of(pos: Vector2) -> Vector2i:
	return Vector2i(floori(pos.x / CELL_SIZE), floori(pos.y / CELL_SIZE))


## 在玩家周圍的環上挑一個生成位置，而且要落在地圖裡面。
## 玩家靠近邊緣或角落時，環的一部分在地圖外，所以多試幾次；都不行才把點夾回地圖邊緣。
func _ring_position() -> Vector2:
	var candidate := Vector2.ZERO
	for attempt in 24:
		var angle := rng.randf() * TAU
		var distance := rng.randf_range(SPAWN_RING_MIN, SPAWN_RING_MAX)
		candidate = player.global_position + Vector2.from_angle(angle) * distance
		if bounds.has_point(candidate):
			return candidate
	return candidate.clamp(bounds.position, bounds.end)


## 補到目標數量。從當下可以出現的種類裡等機率選；重裝型與射擊型各自有數量上限。
func _fill_to_target() -> void:
	var target := GameData.spawn_target(elapsed,stage.boss_time)
	if enemies.size() >= target:
		return
	var kinds := stage.available(elapsed)
	var counts := {}
	for enemy in enemies:
		counts[enemy.archetype] = counts.get(enemy.archetype, 0) + 1
	var cap := maxi(int(target * GameData.CAPPED_ARCHETYPE_SHARE), 1)
	while enemies.size() < target:
		var kind := _pick_kind(kinds, counts, cap)
		var enemy := spawn_at(_ring_position(), kind)
		counts[enemy.archetype] = counts.get(enemy.archetype, 0) + 1


func _pick_kind(kinds: Array[String], counts: Dictionary, cap: int) -> String:
	var allowed: Array[String] = []
	for kind in kinds:
		var archetype: String = stage.definition(kind)["archetype"]
		if (archetype == "heavy" or archetype == "shooter") and counts.get(archetype, 0) >= cap:
			continue
		allowed.append(kind)
	if allowed.is_empty():
		return kinds[0]
	return allowed[rng.randi_range(0, allowed.size() - 1)]


## 精英怪：從當時已經出現過的種類中隨機選一種（GDD §6.2）。
func _spawn_elite() -> Enemy:
	var kinds := stage.available(elapsed)
	var kind := kinds[rng.randi_range(0, kinds.size() - 1)]
	elites_spawned += 1
	return spawn_at(_ring_position(), kind, true)


## 在指定位置生成一隻敵人。不指定種類時使用該關的群聚型。
func spawn_at(pos: Vector2, kind: String = "", elite: bool = false) -> Enemy:
	if kind.is_empty(): kind = stage.kinds[0]
	var enemy: Enemy
	if _pool.is_empty():
		enemy = Enemy.new()
		add_child(enemy)
	else:
		enemy = _pool.pop_back()
		enemy.visible = true

	enemy.setup(kind, elapsed, elite,stage.definition(kind))
	enemy.meadow_fx = stage.number==1 and Enemy.MEADOW_DEATH.has(kind)
	enemy.position = pos
	enemy.reset_visual(rng.randf())
	if events: events.spawned(enemy)
	enemies.append(enemy)
	return enemy


## 圓形範圍內有沒有活著的敵人。技能用它判斷要不要出手。
func any_in_radius(center: Vector2, radius: float) -> bool:
	for enemy in enemies:
		if enemy.burrowed: continue
		var reach := radius + enemy.radius
		if enemy.position.distance_squared_to(center) <= reach * reach:
			return true
	return false


## 回傳圓形範圍內活著的敵人。
func get_in_radius(center: Vector2, radius: float) -> Array[Enemy]:
	var result: Array[Enemy] = []
	for enemy in enemies:
		if enemy.burrowed: continue
		var reach := radius + enemy.radius
		if enemy.position.distance_squared_to(center) <= reach * reach:
			result.append(enemy)
	return result


## 圓形範圍內離中心最近的敵人；沒有就回傳 null。
func nearest_in_radius(center: Vector2, radius: float) -> Enemy:
	var best: Enemy = null
	var best_distance := INF
	for enemy in enemies:
		if enemy.burrowed: continue
		var distance := enemy.position.distance_to(center) - enemy.radius
		if distance <= radius and distance < best_distance:
			best_distance = distance
			best = enemy
	return best


## 回傳扇形範圍內活著的敵人。direction 是扇形的中線，angle 是整個扇形的角度（弧度）。
func get_in_fan(center: Vector2, direction: Vector2, radius: float, angle: float) -> Array[Enemy]:
	var result: Array[Enemy] = []
	var half := angle / 2.0
	for enemy in enemies:
		if enemy.burrowed: continue
		var offset := enemy.position - center
		var distance := offset.length()
		if distance > radius + enemy.radius:
			continue
		# 貼在身上的敵人一律算在扇形內；其餘的把敵人自己的半徑換算成角度的寬限。
		if distance <= enemy.radius + 1.0:
			result.append(enemy)
			continue
		var slack := asin(minf(enemy.radius / distance, 1.0))
		if absf(direction.angle_to(offset)) <= half + slack:
			result.append(enemy)
	return result


func damage_enemy(enemy: Enemy, amount: float, is_crit: bool, periodic := false) -> void:
	if enemy.dying:
		return
	if blight and not periodic and rng.randf()<0.15:
		enemy.blight_dps = maxf(enemy.blight_dps if enemy.blight_time>0 else 0.0,amount*0.3)
		enemy.blight_time = 4.0
	enemy.hp -= amount
	enemy.flash(CRIT_FLASH if is_crit else HIT_FLASH)
	if enemy.hp <= 0.0:
		_kill(enemy)
	else:
		enemy.play_action("hurt")


## 敵人死亡：立刻不再有碰撞與傷害，並掉落戰利品；外觀留在場上播完死亡動作。
func _kill(enemy: Enemy) -> void:
	if events: events.killed(enemy)
	enemies.erase(enemy)
	enemy.fuse_left = -1.0
	enemy.start_death()
	dying.append(enemy)
	enemy_killed.emit(enemy.position, enemy.exp_value)
	if enemy.exp_value>0: loot_source.emit(enemy)
	if enemy.is_elite:
		elite_killed.emit(enemy.position)
	elif not enemy.is_boss() and enemy.exp_value > 0:
		normal_killed.emit(enemy.position)
	if enemy.is_boss():
		boss_killed.emit(enemy)

	# 蛻皮蟲：死亡時分裂成兩隻幼蟲，生命是本體最大生命的 40%。
	if enemy.splits_into != "":
		for index in GameData.SPLIT_COUNT:
			var side := -1.0 if index == 0 else 1.0
			var larva := spawn_at(enemy.position + Vector2(side * enemy.radius, 0.0), enemy.splits_into)
			larva.max_hp = enemy.max_hp * GameData.SPLIT_HP_RATIO
			larva.hp = larva.max_hp


func _draw() -> void:
	for blast in _blasts:
		var progress: float = 1.0 - blast[2] / BLAST_TIME
		var blast_radius: float = blast[1]
		if stage.number==1:
			SkillFx.burst_frame(self,blast[3],blast[0],blast_radius*2,progress,0,1-progress)
			continue
		for i in 12:
			var ray := Vector2.from_angle(TAU * i / 12.0) * blast_radius
			var start := ray * (0.25 + progress * 0.7)
			draw_line(blast[0] + start, blast[0] + start + ray * (0.25 - progress * 0.2), Color(UiStyle.STICKER, 1.0 - progress), 3.0, true)
		draw_circle(blast[0], blast_radius * (0.5 + 0.5 * progress), Color(1.0, 0.55, 0.2, 0.45 * (1.0 - progress)), true, -1.0, true)
		draw_arc(blast[0], blast_radius, 0.0, TAU, 40, Color(1.0, 0.85, 0.4, 1.0 - progress), 4.0, true)
