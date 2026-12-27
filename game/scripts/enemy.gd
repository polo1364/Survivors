class_name Enemy
extends Node2D
## 單一敵人的資料、動作與外觀。移動、碰撞、生成都由 EnemyManager 統一處理。

const FLASH_TIME := 0.12
## 站姿在畫面上顯示的高度相對於碰撞半徑的倍數。
const HEIGHT_PER_RADIUS := 4.8
const ELITE_RING := Color(1.0, 0.78, 0.25, 0.85)

## 種類（GameData.ENEMIES 的鍵）與行為。
var stage_art: Texture2D
var trial_sprite := ""
static var _shadow: GradientTexture2D


static func shadow_texture() -> Texture2D:
	if not _shadow:
		_shadow = GradientTexture2D.new()
		_shadow.width = 96
		_shadow.height = 96
		_shadow.fill = GradientTexture2D.FILL_RADIAL
		_shadow.fill_from = Vector2(0.5,0.5)
		_shadow.fill_to = Vector2(1,0.5)
		_shadow.gradient = Gradient.new()
		_shadow.gradient.offsets = PackedFloat32Array([0.94,1.0])
		_shadow.gradient.colors = PackedColorArray([Color.WHITE,Color(1,1,1,0)])
	return _shadow
var special_left := 0.0
var haste_left := 0.0
var burrowed := false
var move_name := ""
var dash_repeats := 0
var trail_left := 0.0
var kind := "mossball"
var behavior := "chase"
var archetype := "swarm"
var is_elite := false
## normal 一般、miniboss 小頭目、boss 首領。
var rank := "normal"
var display_name := ""

## 頭目的招式：資料、各招距離下一次還有幾秒、目前在做什麼。
## boss_state：idle 平常、dash_windup 衝撞預警、dash 衝撞中、stomp_windup 踏地預警。
var moves := {}
var move_timers := {}
var boss_state := "idle"
var state_left := 0.0
var state_total := 0.0
var active_move := {}
var dash_direction := Vector2.RIGHT
var hp := 10.0
var max_hp := 10.0
var blight_time := 0.0
var blight_dps := 0.0
var slow := 0.0
var slow_left := 0.0
var root_left := 0.0
var vulnerable := 0.0
var vulnerable_left := 0.0
var spawn_serial := 0
var speed := 60.0
var damage := 5.0
var exp_value := 1
var radius := 10.0
var body_color := Color(0.45, 0.66, 0.36)
## 死亡時分裂成哪一種敵人；空字串代表不分裂。
var splits_into := ""

## 射擊型：距離下一發還有幾秒。
var shoot_left := 0.0
## 自爆型：膨脹還剩幾秒；小於 0 代表還沒開始膨脹。
var fuse_left := -1.0

## 被牽引或擊退時的位移：剩餘時間、速度；牽引另外記目標點。
var push_left := 0.0
var push_velocity := Vector2.ZERO
var pull_left := 0.0
var pull_target := Vector2.ZERO

var anim := AnimState.new("mossball", "move")
var facing_left := false
## 已經死亡、正在播死亡動作；這段時間不再有碰撞與傷害。
var dying := false
# EnemyManager owns these effects. AdvancedBattle supplies its own world-space commands.
var meadow_fx := false
var sprouting := 0.0
const MEADOW_DEATH := {"mossball":0,"flea":1,"tick":2,"sporecap":3,"bloater":24,"molter":18,"molter_larva":19,"tick_king":20,"spore_tree":21,"horn_king":22}
const MEADOW_ATTACK := {"mossball":26,"flea":27,"tick":28,"sporecap":23,"molter":5,"molter_larva":6}

var _flash_left := 0.0
var _flash_color := Color.WHITE
## 沒有圖片時，死亡後淡出用的計時。
var _fade := 0.0


## 套用某一種敵人的資料。elite 為真時是精英怪。
func setup(enemy_kind: String, elapsed: float, elite: bool = false, definition: Dictionary = {}) -> void:
	spawn_serial += 1
	sprouting = 0.0
	blight_time = 0.0
	blight_dps = 0.0
	slow_left = 0
	root_left = 0
	vulnerable_left = 0
	slow = 0
	vulnerable = 0
	var def := GameData.enemy_def(enemy_kind) if definition.is_empty() else definition
	stage_art = SpriteLibrary.texture(def.art) if def.has("art") else null
	special_left = 0.0
	haste_left = 0.0
	burrowed = false
	move_name = ""
	dash_repeats = 0
	trail_left = 0.0
	scale = Vector2.ONE
	modulate = Color.WHITE
	kind = enemy_kind
	behavior = def["behavior"]
	archetype = def.get("archetype", "boss")
	is_elite = elite
	rank = def.get("rank", "normal")
	display_name = def["name"]
	# 小頭目與首領的生命不隨時間成長。
	max_hp = def["hp"] if is_boss() else CombatMath.enemy_hp(def["hp"], elapsed)
	moves = def.get("moves", {})
	move_timers = {}
	for move: String in moves:
		move_timers[move] = moves[move]["interval"]
	boss_state = "idle"
	state_left = 0.0
	active_move = {}
	speed = def["speed"]
	damage = def["damage"]
	exp_value = def["exp"]
	radius = def["radius"]
	body_color = def["color"]
	splits_into = def.get("splits_into", "")
	if elite:
		max_hp *= GameData.ELITE_HP_MULT
		radius *= GameData.ELITE_SIZE_MULT
		damage *= GameData.ELITE_DAMAGE_MULT
		exp_value *= GameData.ELITE_EXP_MULT
	hp = max_hp
	shoot_left = GameData.SHOOTER_INTERVAL
	fuse_left = -1.0
	push_left = 0.0
	pull_left = 0.0
	anim.character = def["sprite"]


## 從物件池拿出來重新使用時，把外觀狀態歸零。
func reset_visual(start_time: float = 0.0) -> void:
	dying = false
	_flash_left = 0.0
	_fade = 0.0
	anim.play("move", true)
	# 起始時間錯開，整群敵人才不會同步彈跳。
	anim.time = start_time
	anim.advance(0.0)
	queue_redraw()


func is_boss() -> bool:
	return rank != "normal"


## 身體碰到玩家時造成多少傷害。頭目衝撞中用衝撞的傷害。
func contact_damage() -> float:
	if boss_state == "dash":
		return active_move["damage"]
	return damage


## 進入某個招式的某個階段。
func enter_state(state: String, seconds: float, move: Dictionary = {}) -> void:
	boss_state = state
	state_left = seconds
	state_total = seconds
	if not move.is_empty():
		active_move = move
	queue_redraw()


## 被打中時亮一下。一般命中偏白，爆擊偏黃。
func flash(color: Color) -> void:
	_flash_color = color
	_flash_left = FLASH_TIME
	queue_redraw()


## 播放一次性的動作（受擊、攻擊），播完自動回到移動。
func play_action(action: String) -> void:
	if dying:
		return
	anim.play(action, true)
	queue_redraw()


func start_death() -> void:
	dying = true
	boss_state = "idle"
	_fade = 0.0
	anim.play("death", true)
	queue_redraw()


func death_finished() -> bool:
	if not dying:
		return false
	# 沒有圖片的敵人用 0.3 秒淡出代替死亡動作。
	if not SpriteLibrary.has_anim(anim.character, "death"):
		return _fade >= 0.3
	return anim.finished()


func set_facing(left: bool) -> void:
	if left != facing_left:
		facing_left = left
		queue_redraw()


## 擊退：沿著 direction 推開固定的距離；distance_scale 是距離的倍率。
func knock_back(direction: Vector2, distance_scale: float = 1.0) -> void:
	# 小頭目與首領不受擊退影響。
	if is_boss() or behavior=="anchored":
		return
	push_velocity = direction * (GameData.KNOCKBACK_DISTANCE * distance_scale / GameData.KNOCKBACK_TIME)
	push_left = GameData.KNOCKBACK_TIME
	pull_left = 0.0


## 牽引：拉向 target，拉到夠近或時間到為止。
func pull_to(target: Vector2) -> void:
	# 小頭目與首領不受牽引影響。
	if is_boss() or behavior=="anchored":
		return
	pull_target = target
	pull_left = GameData.PULL_MAX_TIME
	push_left = 0.0


## 處理牽引與擊退的位移。這一幀有被外力移動時回傳 true，呼叫端就不再讓牠自己走。
func apply_forced_motion(delta: float) -> bool:
	if push_left > 0.0:
		# 最後一幀只走剩下的時間，總距離才會剛好是設定的值。
		var step_time := minf(delta, push_left)
		push_left -= delta
		position += push_velocity * step_time
		return true
	if pull_left > 0.0:
		pull_left -= delta
		var to_target := pull_target - position
		var distance := to_target.length()
		if distance <= GameData.PULL_STOP_DISTANCE:
			pull_left = 0.0
		else:
			var step := minf(GameData.PULL_SPEED * delta, distance - GameData.PULL_STOP_DISTANCE)
			position += to_target / distance * step
		return true
	return false


## 每幀推進動作與閃光；畫面有變化時才重畫。
func update_visual(delta: float) -> void:
	var redraw := anim.advance(delta)
	if meadow_fx and (anim.action!="move" or sprouting>0):
		sprouting = maxf(0, sprouting-delta)
		redraw = true
	if not dying and anim.action != "move" and anim.finished():
		anim.play("move")
		redraw = true
	if _flash_left > 0.0:
		_flash_left -= delta
		if _flash_left <= 0.0:
			redraw = true
	if dying and not SpriteLibrary.has_anim(anim.character, "death"):
		_fade += delta
		redraw = true
	# 膨脹中的自爆型每一幀都在變大；頭目的預警也是每一幀在變。
	if (fuse_left >= 0.0 or boss_state != "idle") and not dying:
		redraw = true
	if redraw:
		queue_redraw()


## 頭上要不要顯示血條：精英怪、小頭目與首領才有，一般敵人沒有。
func shows_hp_bar() -> bool:
	return (is_elite or is_boss()) and not dying


## 自爆型膨脹到多大（1 是原本大小）。
func _swell() -> float:
	if fuse_left < 0.0 or dying:
		return 1.0
	return 1.0 + 0.6 * (1.0 - minf(fuse_left / GameData.BOMBER_FUSE_TIME,1.0))


func _draw() -> void:
	var swell := _swell()
	if burrowed:
		draw_arc(Vector2.ZERO,radius,0,TAU,20,Color(0.94,0.71,0.32,0.55),2,true)
		return
	if not dying:
		draw_set_transform(Vector2(0.0, radius*0.5), 0.0, Vector2(1.0, 0.45))
		draw_texture_rect(shadow_texture(),Rect2(-radius*1.2,-radius*1.2,radius*2.4,radius*2.4),false,Color(15/255.0,25/255.0,10/255.0,0.35))
		if is_elite:
			# 精英怪腳下有一圈金色的光環。
			draw_arc(Vector2.ZERO, radius * 1.5, 0.0, TAU, 32, ELITE_RING, 4.0, true)
		draw_set_transform(Vector2.ZERO)

	if not dying and boss_state != "idle":
		_draw_warning()
	if shows_hp_bar():
		_draw_hp_bar()

	var tint := _flash_color if _flash_left > 0.0 else Color.WHITE
	if _flash_left <= 0.0 and not dying:
		if blight_time>0:
			tint = Color(1.4,0.6,1.5)
		elif root_left > 0:
			tint = Color(0.45,0.87,1.5)
		elif slow_left > 0:
			tint = Color(0.75,0.94,1.3)
		elif vulnerable_left > 0:
			tint = Color(1.3,0.78,1.1)
	if swell > 1.0:
		# 快爆炸時越來越紅，提醒玩家走開。
		tint = tint.lerp(Color(1.6, 0.5, 0.4), swell - 1.0)
	if trial_sprite!="":
		# Their attack sheet has a flare painted on: lean forward in the walking pose instead.
		var striking := not dying and anim.action=="attack"
		var pose := "death" if dying else "move"
		var tex := SpriteLibrary.texture("battle/"+trial_sprite+"_"+pose+".webp")
		if tex:
			var frame := 1 if striking else mini(anim.frame(),int(tex.get_width()/256)-1)
			draw_set_transform(Vector2.ZERO,0,Vector2(-1 if facing_left else 1,1))
			draw_texture_rect_region(tex,Rect2(-54.5 if striking else -62.5,radius*0.5-101.5,125,125),Rect2(frame*256,0,256,256),tint)
			draw_set_transform(Vector2.ZERO)
			return
	if stage_art:
		var pose := 3 if dying else 2 if anim.action=="attack" or boss_state!="idle" else 1 if anim.action=="move" and speed>0 and anim.frame()%2==1 else 0
		var size := radius * HEIGHT_PER_RADIUS * swell
		var bob := sin(anim.frame()*PI*0.5)*size*0.025 if anim.action=="move" and speed>0 else 0.0
		if dying:
			tint.a = clampf(1.0-anim.time/maxf(anim.duration(),0.01),0,1)
		if haste_left>0:
			tint = tint.lerp(Color(1.4,1.1,0.72,tint.a),0.4)
		draw_set_transform(Vector2(0,radius*0.5+bob),0,Vector2(-1 if facing_left else 1,1))
		draw_texture_rect_region(stage_art,Rect2(-size*0.5,-size*0.91,size,size),Rect2(pose*256,0,256,256),tint)
		draw_set_transform(Vector2.ZERO)
		return
	if SpriteLibrary.draw_frame(self, anim.character, anim.action, anim.frame(), radius*0.5, radius * HEIGHT_PER_RADIUS * swell, facing_left, tint):
		if meadow_fx: _draw_meadow()
		return

	# 圖片不存在時畫佔位圖形；死亡時逐漸變淡。
	var color := body_color
	if _flash_left > 0.0:
		color = Color(1.0, 1.0, 0.9)
	elif swell > 1.0:
		color = body_color.lerp(Color(1.0, 0.3, 0.2), (swell - 1.0) / 0.6)
	var alpha := clampf(1.0 - _fade / 0.3, 0.0, 1.0) if dying else 1.0
	var outline := body_color.darkened(0.55)
	outline.a = alpha
	color.a = alpha
	draw_circle(Vector2.ZERO, radius * swell, outline, true, -1.0, true)
	draw_circle(Vector2.ZERO, radius * swell - 2.0, color, true, -1.0, true)


func _draw_meadow() -> void:
	var point := Vector2(0,-radius*2)
	var t := clampf(anim.time/maxf(anim.duration(),0.01),0,1)
	if dying:
		SkillFx.burst_frame(self,MEADOW_DEATH[kind],point,7*radius,t,0,1-t)
		return
	if is_elite:
		SkillFx.burst_frame(self,46,point-Vector2(0,radius*2.6),radius*1.6,t)
	if sprouting>0:
		SkillFx.burst_frame(self,10,point,82,1-sprouting*2,0,sprouting*2)
	if fuse_left>=0:
		var reach := GameData.BOMBER_BLAST_RADIUS*(GameData.ELITE_SIZE_MULT if is_elite else 1.0)
		draw_arc(Vector2.ZERO,reach,-PI/2,TAU-PI/2,48,Color("#eb592f"),3,true)
		draw_arc(Vector2.ZERO,reach,-PI/2,TAU*(1-fuse_left/GameData.BOMBER_FUSE_TIME)-PI/2,48,Color("#ffeb87"),3,true)
	elif boss_state=="dash":
		SkillFx.burst_frame(self,29 if kind=="horn_king" else 44,dash_direction*radius,radius*3,t,dash_direction.angle())
	elif anim.action=="attack" and MEADOW_ATTACK.has(kind):
		SkillFx.burst_frame(self,MEADOW_ATTACK[kind],point,5*radius,t,PI if facing_left else 0.0,1-t)
	elif anim.action=="hurt":
		SkillFx.burst_frame(self,31+MEADOW_DEATH.keys().find(kind),point,radius*4,t,0,1-t)


## 頭上的血條：深色底、墨色外框，紅色的部分是剩下的生命。
func _draw_hp_bar() -> void:
	var bar_size := Vector2(maxf(radius * 2.8, 40.0), 6.0)
	var bar_pos := Vector2(-bar_size.x / 2.0, radius - radius * HEIGHT_PER_RADIUS * 1.02 - 14.0)
	var ratio := clampf(hp / maxf(max_hp, 1.0), 0.0, 1.0)
	draw_rect(Rect2(bar_pos - Vector2(2.0, 2.0), bar_size + Vector2(4.0, 4.0)), UiStyle.INK)
	draw_rect(Rect2(bar_pos, bar_size), UiStyle.BAR_BACK)
	draw_rect(Rect2(bar_pos, Vector2(bar_size.x * ratio, bar_size.y)), UiStyle.HP_FILL)


## 頭目招式的預警：衝撞畫出一條會衝過去的路線，踏地畫出震波的範圍。
## 預警期間顏色越來越濃，玩家看得出還剩多久。
func _draw_warning() -> void:
	var progress := 1.0 - state_left / maxf(state_total, 0.01)
	match boss_state:
		"dash_windup":
			var length: float = active_move["speed"] * active_move["time"] + radius
			var side := dash_direction.orthogonal() * radius
			var far := dash_direction * length
			var lane := PackedVector2Array([side, side + far, -side + far, -side])
			draw_colored_polygon(lane, Color(0.95, 0.25, 0.2, 0.12 + 0.28 * progress))
			draw_polyline(PackedVector2Array([side, side + far, -side + far, -side]), Color(1.0, 0.45, 0.3, 0.9), 2.0, true)
			for i in 5:
				var tip := far * ((i + progress) / 5.0)
				var back := tip - dash_direction * radius * 0.4
				if meadow_fx and kind=="horn_king":
					for sign_ in [-1,1]:
						draw_polyline(PackedVector2Array([back+side*sign_*.7,back+side*sign_*.25,tip+side*sign_*.15]),Color("#ffcc73"),4,true)
				else:
					draw_polyline(PackedVector2Array([back + side * 0.55, tip, back - side * 0.55]), Color(1, 0.88, 0.52, 0.85), 3, true)
		"stomp_windup":
			var reach: float = active_move["radius"]
			draw_arc(Vector2.ZERO, reach * progress, 0, TAU, 64, Color(1, 0.88, 0.52), 2, true)
			for i in 12:
				var edge := Vector2.from_angle(TAU * i / 12.0) * reach
				draw_line(edge * 0.91, edge, Color(1, 0.88, 0.52), 3, true)
			draw_circle(Vector2.ZERO, reach * progress, Color(0.95, 0.25, 0.2, 0.30), true, -1.0, true)
			draw_arc(Vector2.ZERO, reach, 0.0, TAU, 64, Color(1.0, 0.45, 0.3, 0.9), 3.0, true)
