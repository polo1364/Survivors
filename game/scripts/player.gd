class_name Player
extends CharacterBody2D
## 玩家：八方向移動、生命與回復、受擊判定（迴避、防禦、無敵時間），
## 並依狀態播放待機、移動、攻擊、受擊、死亡的動作（docs/art.md）。

signal died
signal was_hit(damage: float)
signal dodged
## 護盾從有變成 0 的那一刻發出。
signal shield_broken

const BODY_RADIUS := 14.0
## 站姿在畫面上顯示的高度，以及腳底相對於角色位置的偏移。
const SPRITE_HEIGHT := 64.0
const FEET_Y := 22.0
const HURT_TINT := Color(1.0, 0.55, 0.55)

# 沒有圖片時用的佔位圖形顏色。
const BODY_COLOR := Color(0.35, 0.7, 1.0)
const OUTLINE_COLOR := Color(0.05, 0.1, 0.2)

## 職業的基礎移動速度（像素／秒）。
var job_index := 0
var advanced := false
var job_art: AtlasTexture
var model := HeroMotion.new()
const MODEL_SCALE := 0.38


func attack_origin(guard := false) -> Vector2:
	var tip := model.timed_attack_point(anim.time,guard)*MODEL_SCALE
	if facing_left: tip.x = -tip.x
	return position+Vector2(0,8.0 if terrain else FEET_Y)+tip

var combat: JobCombat
var effects: SkillFx
var base_move_speed := 200.0
var stats := CharacterStats.new(GameData.SWORDSMAN["attrs"])
var hp := 0.0
## 剩餘的無敵時間；大於 0 時不會受擊。
var invulnerable_time := 0.0
var is_dead := false
## 要不要畫腳下的血條與護盾條；城鎮裡不需要。
var show_status := true
## 目前的護盾量；上限是 stats.shield()（GDD §3.4）。
var shield := 0.0
## 藥劑護盾先消耗，不參與一般護盾的回復。
var guard_shield := 0.0
var rage_left := 0.0
var haste_left := 0.0
const POTION_DURATION := 20.0
const GUARD_AMOUNT := 50.0
var _combat_time := 0.0
var _drained := 0.0
var _heals: Array[Vector2] = []
## 距離上一次受到傷害過了幾秒；夠久之後護盾才開始回復。
var since_damage := 0.0
## 最後一次移動的方向，「身前」的技能用它決定朝哪裡；開局還沒移動時朝右。
var last_move_direction := Vector2.RIGHT
var rng := RandomNumberGenerator.new()

var anim := AnimState.new("swordsman", "idle")
var facing_left := false
## 可以活動的範圍；由 main.gd 依地圖大小設定，預設是不限制。
var bounds := Rect2(-1.0e9, -1.0e9, 2.0e9, 2.0e9)

## 用滑鼠左鍵指定的目的地（世界座標）；沒有指定時是 null。
var move_target: Variant = null

var _attack_left := 0.0
var _hurt_left := 0.0
var pad: TouchPad
var _mouse_held := false
var _marker: MoveMarker


## 滑鼠指定的目的地上畫的小圈。
class MoveMarker extends Node2D:
	const COLOR := Color(1.0, 0.86, 0.3, 0.9)

	func _draw() -> void:
		draw_arc(Vector2.ZERO, 12.0, 0.0, TAU, 28, COLOR, 3.0, true)
		draw_circle(Vector2.ZERO, 3.0, COLOR, true, -1.0, true)


func _ready() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 0
	add_child(layer)
	pad = TouchPad.new()
	pad.player = self
	layer.add_child(pad)
	if hp <= 0.0:
		hp = stats.max_hp()

	# 目的地的標記固定在地上，不跟著角色移動。
	_marker = MoveMarker.new()
	_marker.top_level = true
	_marker.z_index = -1
	_marker.visible = false
	add_child(_marker)


## 滑鼠左鍵：點一下走到那個位置，按住不放則一直朝游標走。
## 點在介面的按鈕上不會傳到這裡，所以選卡片時不會誤觸移動。
func _unhandled_input(event: InputEvent) -> void:
	if is_dead or not (event is InputEventMouseButton):
		return
	var button := event as InputEventMouseButton
	if button.device==-1 or button.button_index != MOUSE_BUTTON_LEFT:
		return
	_mouse_held = button.pressed
	if button.pressed:
		set_move_target(get_global_mouse_position())


## 指定要走去的位置；超出地圖的部分會被拉回地圖裡。
func set_move_target(world_position: Vector2) -> void:
	var target := world_position.clamp(bounds.position, bounds.end)
	move_target = target
	_marker.global_position = target
	_marker.visible = true


func clear_move_target() -> void:
	move_target = null
	_mouse_held = false
	_marker.visible = false


## 套用職業資料。rng 由外部提供，方便用固定種子重現結果。
func setup(class_def: Dictionary, shared_rng: RandomNumberGenerator) -> void:
	job_index = Jobs.IDS.find(class_def.get("id","swordsman"))
	refresh_art()
	stats = CharacterStats.new(class_def["attrs"])
	stats.add_bonus(class_def["trait"])
	base_move_speed = class_def["move_speed"]
	rng = shared_rng
	hp = stats.max_hp()


## 持有的卡片有變動時呼叫：重算卡片給的加成。
## 最大生命或護盾上限變高時，目前的量也補上同樣的差額。
func refresh_cards(loadout: Loadout) -> void:
	var hp_before := stats.max_hp()
	var shield_before := stats.shield()
	stats.set_card_bonuses(loadout.stat_bonuses())
	hp = clampf(hp + maxf(stats.max_hp() - hp_before, 0.0), 0.0, stats.max_hp())
	shield = clampf(shield + maxf(stats.shield() - shield_before, 0.0), 0.0, stats.shield())
	queue_redraw()


func apply_potion(kind: String) -> void:
	match kind:
		Pickup.RAGE:
			rage_left = POTION_DURATION
			stats.potion_bonus["attack_speed"] = 0.3
			stats.potion_bonus["cast_speed"] = 0.3
		Pickup.HASTE:
			haste_left = POTION_DURATION
			stats.potion_bonus["move_speed"] = 0.3
		Pickup.GUARD:
			guard_shield = GUARD_AMOUNT


func _tick_effects(delta: float) -> void:
	_combat_time += delta
	while not _heals.is_empty() and _heals[0].x <= _combat_time:
		_drained = maxf(0.0, _drained - _heals.pop_front().y)
	if rage_left > 0.0:
		rage_left = maxf(0.0, rage_left - delta)
		if rage_left == 0.0:
			stats.potion_bonus.erase("attack_speed")
			stats.potion_bonus.erase("cast_speed")
	if haste_left > 0.0:
		haste_left = maxf(0.0, haste_left - delta)
		if haste_left == 0.0:
			stats.potion_bonus.erase("move_speed")


## 只記錄過去一秒實際補回的生命，同一幀命中多個敵人也共用上限。
func lifesteal(dealt: float) -> void:
	if is_dead or dealt <= 0.0 or stats.lifesteal() <= 0.0:
		return
	var cap := stats.max_hp()
	var amount := minf(dealt * stats.lifesteal(), minf(cap - hp, cap * 0.1 - _drained))
	if amount > 0.0:
		hp += amount
		_drained += amount
		_heals.append(Vector2(_combat_time + 1.0, amount))


var snapshot_control := false
var appearance := ""
var terrain: BattleTerrain


func refresh_art() -> void:
	var store := get_node_or_null("/root/SaveData") as SaveStore if is_inside_tree() else null
	var rank := Advancement.rank(store) if store else 0
	appearance = store.legacy.get("gender","m") if store else "m"
	set_rank_art(rank,store.inventory if store else null)


func set_rank_art(rank: int, bag: Inventory) -> void:
	job_art = Jobs.portrait(job_index,rank>0,appearance,rank==2)
	model.setup(job_index,rank,appearance,bag)
	queue_redraw()


func _physics_process(delta: float) -> void:
	if snapshot_control and not is_dead: return
	if is_dead:
		# 倒下之後只播死亡動作。
		velocity = Vector2.ZERO
		if move_target != null:
			clear_move_target()
		if anim.time < 0.6 or not anim.finished():
			anim.advance(delta)
			queue_redraw()
		return

	_tick_effects(delta)
	var speed := base_move_speed * (1.0 + stats.move_speed_bonus())
	# get_vector 會把斜向輸入的長度限制在 1，斜走不會比較快。
	var direction := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	if direction.is_zero_approx() and pad: direction = pad.axis
	if direction != Vector2.ZERO:
		# 鍵盤優先：一按方向鍵就取消滑鼠指定的目的地。
		if move_target != null or _mouse_held:
			clear_move_target()
	else:
		if _mouse_held:
			if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
				set_move_target(get_global_mouse_position())
			else:
				_mouse_held = false
		if move_target != null:
			var to_target: Vector2 = (move_target as Vector2) - position
			if to_target.length() <= maxf(speed * delta, 2.0):
				# 到了。按住左鍵時游標就在腳下，留在原地等游標移開。
				if not _mouse_held:
					clear_move_target()
			else:
				direction = to_target.normalized()
	velocity = direction * speed
	move_and_slide()
	# 不能走出地圖。
	position = position.clamp(bounds.position, bounds.end)
	if terrain: terrain.move_player(self,direction,delta)

	hp = minf(hp + stats.hp_regen() * delta, stats.max_hp())
	# 護盾：一段時間沒受傷之後，每秒回復上限的一部分。
	since_damage += delta
	var shield_cap := stats.shield()
	if shield_cap > 0.0 and shield < shield_cap and since_damage >= GameData.SHIELD_REGEN_DELAY - (0.5 if combat and combat.has_card("祈禱") else 0.0):
		shield = minf(shield + shield_cap * GameData.SHIELD_REGEN_RATE * delta, shield_cap)
	invulnerable_time = maxf(invulnerable_time - delta, 0.0)
	_attack_left = maxf(_attack_left - delta, 0.0)
	_hurt_left = maxf(_hurt_left - delta, 0.0)

	if direction != Vector2.ZERO:
		last_move_direction = direction.normalized()
	if direction.x < -0.01:
		facing_left = true
	elif direction.x > 0.01:
		facing_left = false

	# 動作的優先順序：受擊 > 攻擊 > 移動 > 待機。
	if _hurt_left > 0.0:
		anim.play("hurt")
	elif _attack_left > 0.0:
		anim.play("attack")
	elif direction != Vector2.ZERO:
		anim.play("move")
	else:
		anim.play("idle")
	anim.advance(delta)
	queue_redraw()


## 主攻技能施放時呼叫，播放一次攻擊動作。
func play_attack() -> void:
	if is_dead:
		return
	anim.play("attack", true)
	_attack_left = anim.duration()


## 受到一次攻擊。回傳 "invulnerable"、"dodged" 或 "hit"。
func try_hit(raw_damage: float, damage_type: String = "physical") -> String:
	return try_hit_with_roll(raw_damage, damage_type, rng.randf())


## 和 try_hit 相同，但迴避判定用的亂數由呼叫端指定（測試用）。
func try_hit_with_roll(raw_damage: float, damage_type: String, dodge_roll: float) -> String:
	if is_dead or invulnerable_time > 0.0:
		return "invulnerable"

	# 不論有沒有閃過，都進入無敵時間，避免貼身的敵人下一瞬間再判定一次。
	invulnerable_time = GameData.INVULNERABLE_TIME
	queue_redraw()

	if CombatMath.is_success(stats.dodge_rate(), dodge_roll):
		dodged.emit()
		return "dodged"

	var defense := stats.magic_defense() if damage_type == "magic" else stats.defense()
	var damage := CombatMath.damage_after_defense(raw_damage, defense)
	since_damage = 0.0
	# 減傷後的傷害先扣護盾，護盾不夠才扣生命。
	var extra := minf(guard_shield, damage)
	guard_shield -= extra
	var absorbed := minf(shield, damage - extra)
	shield -= absorbed
	if extra + absorbed > 0.0 and shield + guard_shield <= 0.0:
		shield_broken.emit()
	hp -= damage - extra - absorbed
	was_hit.emit(damage)
	if hp <= 0.0:
		hp = 0.0
		is_dead = true
		anim.play("death", true)
		died.emit()
	else:
		anim.play("hurt", true)
		_hurt_left = anim.duration()
	return "hit"


func heal(amount: float) -> void:
	hp = minf(hp + amount, stats.max_hp())


## 增加屬性。體質提高最大生命時，目前生命補上同樣的量。
func add_attr(attr: String, amount: int) -> void:
	var before := stats.max_hp()
	stats.add_attr(attr, amount)
	hp += stats.max_hp() - before


func _draw() -> void:
	var feet := 8.0 if terrain else FEET_Y
	# 腳下的影子。
	draw_set_transform(Vector2(0.0, feet), 0.0, Vector2(1.0, 0.45))
	draw_circle(Vector2.ZERO, 16.0, Color(15/255.0,25/255.0,10/255.0,0.35), true, -1.0, true)
	if not is_dead:
		draw_arc(Vector2.ZERO, 23, 0, TAU, 40, Color(UiStyle.STICKER, 0.94), 2.5, true)
	draw_set_transform(Vector2.ZERO)

	# 腳下的小血條，不必把視線移到左上角也知道還剩多少生命。
	if not is_dead and show_status:
		var bar_size := Vector2(44.0, 5.0)
		var bar_pos := Vector2(-bar_size.x / 2.0, feet + 8.0)
		var ratio := clampf(hp / maxf(stats.max_hp(), 1.0), 0.0, 1.0)
		draw_rect(Rect2(bar_pos - Vector2.ONE, bar_size + Vector2.ONE * 2.0), Color(0.05, 0.08, 0.12, 0.85))
		draw_rect(Rect2(bar_pos, Vector2(bar_size.x * ratio, bar_size.y)), UiStyle.MOSS)
		# 有護盾時，血條上面多一條細細的藍條。
		if stats.shield() + guard_shield > 0.0:
			var shield_ratio := (shield + guard_shield) / (stats.shield() + (GUARD_AMOUNT if guard_shield > 0.0 else 0.0))
			var shield_pos := bar_pos - Vector2(0.0, 5.0)
			draw_rect(Rect2(shield_pos - Vector2.ONE, Vector2(bar_size.x + 2.0, 5.0)), Color(0.05, 0.08, 0.12, 0.85))
			draw_rect(Rect2(shield_pos, Vector2(bar_size.x * shield_ratio, 3.0)), Color(0.45, 0.78, 1.0))

	if show_status and not is_dead:
		var pointer := PackedVector2Array([Vector2(-8, -59), Vector2(0, -50), Vector2(8, -59)])
		draw_polyline(pointer, UiStyle.INK, 7, true)
		draw_polyline(pointer, UiStyle.STICKER, 4, true)

	var tint := Color.WHITE
	if _hurt_left > 0.0:
		tint = HURT_TINT
	elif invulnerable_time > 0.0 and not is_dead:
		tint.a = 0.82

	if model.parts:
		model.draw(self,anim.action,anim.time,Vector2(0,feet),MODEL_SCALE,facing_left,tint)
		return
	if SpriteLibrary.draw_frame(self, anim.character, anim.action, anim.frame(), feet, SPRITE_HEIGHT, facing_left, tint):
		return

	# 圖片不存在時畫佔位圖形。
	var color := HURT_TINT if _hurt_left > 0.0 else BODY_COLOR
	color.a = tint.a
	draw_circle(Vector2.ZERO, BODY_RADIUS + 2.0, OUTLINE_COLOR, true, -1.0, true)
	draw_circle(Vector2.ZERO, BODY_RADIUS, color, true, -1.0, true)
