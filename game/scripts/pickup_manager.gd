class_name PickupManager
extends Node2D
## 一般掉落物吸向玩家，寶箱留在原地，進入範圍時詢問是否開啟（GDD §5、§6.3）。

signal loot_collected(drop: Dictionary)
signal collected(kind: String, value: int)
signal chest_reached(chest: Pickup)

const COLLECT_DISTANCE := 16.0
const CHEST_DISTANCE := 40.0
const MAX_PAID_CHESTS := 3
## 地上經驗寶石的數量上限；超過時新掉落的經驗併入既有的寶石，避免節點無限增加。
const MAX_EXP_GEMS := 400

var player: Player
var rng: RandomNumberGenerator
var pickups: Array[Pickup] = []
var chests: Array[Pickup] = []

var _pool: Array[Pickup] = []
var _exp_gem_count := 0


func _physics_process(delta: float) -> void:
	var player_pos := player.global_position
	# 被動卡「磁石」會加大拾取範圍。
	var pickup_range := GameData.PICKUP_RANGE * (1.0 + player.stats.pickup_range_bonus())
	var range_sq := pickup_range * pickup_range

	# 由後往前走，方便在迴圈中移除。
	for index in range(pickups.size() - 1, -1, -1):
		var pickup := pickups[index]
		var to_player := player_pos - pickup.position
		var distance_sq := to_player.length_squared()

		if not pickup.attracted and distance_sq <= range_sq:
			pickup.attracted = true

		if pickup.attracted:
			var distance := sqrt(distance_sq)
			var step := GameData.PICKUP_PULL_SPEED * delta
			if distance <= COLLECT_DISTANCE or distance <= step:
				_collect(index)
				continue
			pickup.position += to_player / distance * step

	# 寶石先處理完，避免同一幀搶走升級面板。離開後要走出範圍才能再次詢問。
	if get_tree().paused or player.is_dead:
		return
	for chest in chests:
		var distance := player_pos.distance_to(chest.position)
		if distance > CHEST_DISTANCE + 8.0:
			chest.declined = false
		elif distance <= CHEST_DISTANCE and not chest.declined:
			chest_reached.emit(chest)
			break


func attract_exp() -> void:
	for pickup in pickups:
		if pickup.kind == Pickup.KIND_EXP:
			pickup.attracted = true


func spawn_chest(pos: Vector2, is_free: bool) -> Pickup:
	if not is_free:
		var paid := chests.filter(func(c: Pickup) -> bool: return not c.free_chest)
		if paid.size() >= MAX_PAID_CHESTS:
			remove_chest(paid[0])
	var chest := Pickup.new()
	chest.kind = Pickup.CHEST
	chest.free_chest = is_free
	chest.position = player.terrain.chest_position(pos) if player and player.terrain else pos
	chest.z_index = 1
	add_child(chest)
	chests.append(chest)
	return chest


func remove_chest(chest: Pickup) -> void:
	chests.erase(chest)
	chest.queue_free()


func spawn_loot(pos: Vector2, drop: Dictionary) -> void:
	_spawn(pos,Pickup.LOOT,1).loot = drop


func spawn_drop(pos: Vector2, kind: String) -> void:
	_spawn(pos, kind, 1)


func spawn_exp(pos: Vector2, amount: int) -> void:
	if _exp_gem_count >= MAX_EXP_GEMS:
		# 把離玩家最遠的那顆寶石搬到新的掉落點，並把這次的經驗加上去。
		# 這樣寶石數量不會增加、經驗不會流失，而且會往玩家這邊集中。
		var player_pos := player.global_position
		var farthest: Pickup = null
		var farthest_sq := -1.0
		for other in pickups:
			if other.kind != Pickup.KIND_EXP or other.attracted:
				continue
			var distance_sq := other.position.distance_squared_to(player_pos)
			if distance_sq > farthest_sq:
				farthest_sq = distance_sq
				farthest = other
		if farthest != null:
			farthest.value += amount
			farthest.position = pos
			return
	_spawn(pos, Pickup.KIND_EXP, amount)
	_exp_gem_count += 1


func spawn_potion(pos: Vector2) -> void:
	_spawn(pos, Pickup.KIND_POTION, 1)


func _spawn(pos: Vector2, kind: String, value: int) -> Pickup:
	var pickup: Pickup
	if _pool.is_empty():
		pickup = Pickup.new()
		add_child(pickup)
	else:
		pickup = _pool.pop_back()
		pickup.visible = true
	pickup.kind = kind
	pickup.value = value
	pickup.attracted = false
	pickup.position = pos
	pickup.queue_redraw()
	pickups.append(pickup)
	return pickup


func _collect(index: int) -> void:
	var pickup := pickups[index]
	pickups.remove_at(index)
	pickup.visible = false
	_pool.append(pickup)
	if pickup.kind == Pickup.KIND_EXP:
		_exp_gem_count -= 1
	if pickup.kind==Pickup.LOOT:
		loot_collected.emit(pickup.loot)
		pickup.loot = {}
	else:
		collected.emit(pickup.kind, pickup.value)
