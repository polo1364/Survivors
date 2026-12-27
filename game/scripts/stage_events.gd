class_name StageEvents
extends Node2D
## 第二至六關共用的場地狀態。預警與傷害讀取相同的區域、方向及時間。
const DANGER := Color("#ff5356")
const EDGE := Color("#ffe2ab")
const SAFE := Color("#47ffe0")
const STRIKE := Color("#ffb341")

class Zone:
	var kind: String
	var center: Vector2
	var end: Vector2
	var radius: float
	var age: float
	var warning: float
	var duration: float
	var damage: float
	var source: Enemy
	var serial: int
	var triggered := false

	func valid() -> bool:
		return source == null or (not source.dying and source.spawn_serial==serial)

	func reach() -> float:
		var t := clampf(age/duration,0,1)
		match kind:
			"聲波","血環": return lerpf(40,radius,t)
			"骨籠": return lerpf(radius,36,t)
		return radius

var manager: EnemyManager
var zones: Array[Zone] = []
var parts: Array[Dictionary] = []
var wind := Vector2.ZERO
var pulse := 0.0
var last_beat := 0
var player: Player:
	get: return manager.player
var target: Vector2:
	get: return player.global_position


func _ready() -> void:
	z_index = -4


func inside(point: Vector2) -> Vector2:
	return point.clamp(manager.bounds.position,manager.bounds.end)


func zone(kind: String, center: Vector2, radius: float, warning: float, duration: float, damage: float, source: Enemy = null, end := Vector2.ZERO) -> Zone:
	var z := Zone.new()
	z.kind = kind
	z.center = center
	z.end = end
	z.radius = radius
	z.age = -warning
	z.warning = warning
	z.duration = duration
	z.damage = damage*manager.stage.damage_scale
	z.source = source
	if source:
		z.serial = source.spawn_serial
	zones.append(z)
	queue_redraw()
	return z


func tick(delta: float) -> void:
	if player.is_dead: return
	var time := manager.elapsed
	if manager.stage.number==3:
		wind = Vector2.from_angle(floorf(time/14)*2.4)*98 if fmod(time,14)>=11 else Vector2.ZERO
		player.position = inside(target+wind*delta)
		queue_redraw()
	elif manager.stage.number==6:
		var beat := floori(time/5)
		if beat>last_beat:
			last_beat = beat
			pulse = 0.85
			for e in manager.enemies: e.haste_left = maxf(e.haste_left,pulse)
		pulse = maxf(pulse-delta,0)
		queue_redraw()
	if not zones.is_empty(): queue_redraw()
	for i in range(zones.size()-1,-1,-1):
		var z := zones[i]
		if not z.valid():
			zones.remove_at(i)
			continue
		z.age += delta
		if z.age<0: continue
		if not z.triggered:
			z.triggered = true
			activate(z)
		apply_zone(z,delta)
		if z.age>=z.duration:
			zones.remove_at(i)
	merge_parts(delta)


func spawned(e: Enemy) -> void:
	e.special_left = manager.rng.randf_range(1.5,3.5)
	if e.kind=="growth": emerge(e)


func emerge(e: Enemy) -> void:
	e.position = inside(target+Vector2.from_angle(manager.rng.randf()*TAU)*manager.rng.randf_range(145,330))
	e.special_left = 1.2
	e.modulate.a = 0.3
	zone("冒出",e.position,50,0.75,0.2,0,e)


func update_enemy(e: Enemy, delta: float) -> void:
	e.haste_left = maxf(0,e.haste_left-delta)
	if wind!=Vector2.ZERO:
		e.position += wind*delta
	if e.archetype!="special": return
	e.special_left -= delta
	if e.special_left>0: return
	match e.kind:
		"scale_drill":
			e.special_left = 6
			e.burrowed = true
			e.queue_redraw()
			var point := inside(target+Vector2.from_angle(manager.rng.randf()*TAU)*82)
			zone("鑽出",point,52,0.9,0.22,10,e)
		"echo_moth","transfuser":
			e.special_left = 3.0
			var heals := e.kind=="transfuser"
			for ally in manager.get_in_radius(e.position,146):
				if ally==e or ally.is_boss(): continue
				if heals:
					ally.hp = minf(ally.hp+ally.max_hp*0.08,ally.max_hp)
					ally.flash(SAFE)
				else:
					ally.haste_left = 2.0
			zone("治療" if heals else "共鳴",e.position,146,0,0.5,0,e)
		"growth":
			e.special_left = 0.3
			if e.position.distance_to(target)<165:
				e.special_left = 2.7
				e.play_action("attack")
				zone("揮擊",e.position,161,0.65,0.24,11,e,target)
		_: e.special_left = 60


func explosion(e: Enemy, radius: float) -> void:
	match e.kind:
		"crystal_bomb","bone_bomb":
			scatter(e.position,8 if e.kind=="crystal_bomb" else 12,e.damage*0.45,185)
		"gas_bag":
			if target.distance_to(e.position)<=radius+Player.BODY_RADIUS:
				player.position = inside(target+e.position.direction_to(target)*110)
		"pustule": zone("酸液",e.position,radius,0,3.5,6)


func killed(e: Enemy) -> void:
	if e.kind=="bone_crab":
		zone("骨刺",e.position,42,0.15,2,8)
	if e.rank=="boss":
		zones.clear()
		queue_redraw()


func trail(e: Enemy, delta: float) -> void:
	e.trail_left -= delta
	if e.trail_left<=0:
		e.trail_left = 0.09
		zone("骨刺",inside(e.position),37,0.15,2.5,11)


func cast(e: Enemy, move: String) -> void:
	var at := e.position
	var dir := at.direction_to(target)
	if dir==Vector2.ZERO: dir = Vector2.RIGHT
	e.move_name = move
	e.enter_state("casting",1.2)
	match move:
		"甩尾","吐息":
			zone(move,at,250 if move=="甩尾" else 420,1.15,0.28,26,e,at+dir)
		"晶簇","落鱗","毒霧","骨雨":
			var count := 14 if move=="骨雨" else 6
			for i in count:
				var point := target if i==0 else inside(target+Vector2.from_angle(i*2.4)*manager.rng.randf_range(85,330))
				var wait := 1.0+0.17*i if move=="骨雨" else 1.35
				zone(move,point,68 if move=="骨雨" else 86,wait,4 if move=="毒霧" else 0.3,9 if move=="毒霧" else 23,e)
		"連續撲擊","橫衝":
			e.dash_repeats = 2 if move=="連續撲擊" else 0
			e.dash_direction = dir if e.dash_repeats else Vector2.RIGHT * (1 if dir.x>=0 else -1)
			var data := {"speed":530.0,"time":0.56 if e.dash_repeats else 1.15,"damage":26*manager.stage.damage_scale}
			e.enter_state("dash_windup",0.9,data)
		"聲波","血環":
			for i in 3: zone(move,at,490,0.8+i*0.92,2.0,17,e)
		"吸氣","牽引爆發":
			e.enter_state("casting",2.25)
			zone("吸氣",at,440,0.65,1.35,0,e)
			if move=="牽引爆發":
				zone("爆發",at,128,2.1,0.32,32,e)
		"分裂":
			e.enter_state("casting",4.6)
			zone(move,at,120,0.8,0.25,0,e)
		"針刺":
			var side := dir.orthogonal()*310
			zone(move,target-side,38,1.05,0.27,24,e,target+side)
		"赤潮":
			var travel := Vector2.RIGHT if dir.x>=0 else Vector2.LEFT
			zone(move,target-travel*315,47,1.25,2.65,28,e,target+travel*315)
		"召喚":
			zone(move,at,160,0.95,0.3,0,e)
		"骨柱":
			var points: Array[Vector2] = []
			for i in 5:
				points.append(inside(target+Vector2.from_angle(i*TAU/5)*188))
			for i in 5: zone(move,points[i],11,1.5,3,16,e,points[(i+2)%5])
		"骨籠":
			zone(move,target,250,1.4,2.8,24,e)
		"蝕潮":
			for i in 3: zone(move,target,420,1.05+i*0.85,0.22,15,e,Vector2.from_angle(i*0.23))
		"心跳":
			var safe := inside(target+dir*165)
			if safe.distance_to(target)<100: safe = inside(target-dir*165)
			zone(move,safe,92,2.6,0.32,39,e)


func scatter(pos: Vector2, count: int, damage: float, speed: float) -> void:
	if not manager.projectiles: return
	for i in count:
		manager.projectiles.add_enemy_shot(pos,pos+Vector2.from_angle(i*TAU/count),damage,speed)


func activate(z: Zone) -> void:
	match z.kind:
		"鑽出","冒出":
			z.source.burrowed = false
			z.source.position = z.center
			z.source.modulate.a = 1.0
			z.source.play_action("attack")
		"蝕潮":
			if not manager.projectiles: return
			for i in 18:
				var radial := z.end.rotated(i*TAU/18)
				var shot := manager.projectiles.add_enemy_shot(z.center+radial*z.radius,z.center,z.damage,191)
				shot.range_left = z.radius*2
		"吐息":
			if not manager.projectiles: return
			for i in range(-4,5):
				var dir := z.center.direction_to(z.end).rotated(i*0.17)
				manager.projectiles.add_enemy_shot(z.center,z.center+dir,z.damage,285)
		"分裂","召喚":
			var split := z.kind=="分裂"
			var count := 4 if split else 12
			if split:
				z.source.scale = Vector2.ONE*0.53
				z.source.modulate.a = 0.55
			for i in count:
				var spawn := inside(z.center+Vector2.from_angle(i*TAU/count)*z.radius)
				var unit := manager.spawn_at(spawn,"clot_giant" if split else "red_cell")
				if split:
					unit.speed = 98
					unit.exp_value = 0
					unit.radius = 12
					parts.append({"unit":unit,"serial":unit.spawn_serial,"owner":z.source,"owner_id":z.serial,"left":3.4})


func merge_parts(delta: float) -> void:
	for i in range(parts.size()-1,-1,-1):
		var piece := parts[i]
		var unit: Enemy = piece.unit
		var boss: Enemy = piece.owner
		piece.left -= delta
		var alive: bool = not unit.dying and unit.spawn_serial==piece.serial
		var valid: bool = not boss.dying and boss.spawn_serial==piece.owner_id
		if valid and piece.left<1.25 and alive:
			unit.position = unit.position.move_toward(boss.position,delta*475)
		if valid and piece.left>0: continue
		parts.remove_at(i)
		if valid:
			boss.scale = Vector2.ONE
			boss.modulate = Color.WHITE
			if not alive: manager.damage_enemy(boss,boss.max_hp*0.04,false)
		if alive:
			manager.enemies.erase(unit)
			unit.start_death()
			manager.dying.append(unit)


func lane(z: Zone) -> PackedVector2Array:
	if z.kind=="赤潮":
		var p := z.center.lerp(z.end,clampf(z.age/z.duration,0,1))
		return PackedVector2Array([p-Vector2(0,378),p+Vector2(0,378)])
	return PackedVector2Array([z.center,z.end])


func half_angle(kind: String) -> float:
	return 1.35 if kind=="甩尾" else 0.74


func apply_zone(z: Zone, delta: float) -> void:
	var distance := z.center.distance_to(target)
	var hit := distance<=z.radius+Player.BODY_RADIUS
	match z.kind:
		"吸氣":
			if distance<=z.radius:
				player.position = inside(target.move_toward(z.center,delta*150))
			return
		"蝕潮","吐息": return
		"心跳": hit = distance>z.radius
		"聲波","血環","骨籠": hit = absf(distance-z.reach())<=12+Player.BODY_RADIUS
		"甩尾","揮擊":
			hit = hit and absf((z.end-z.center).angle_to(target-z.center))<=half_angle(z.kind)
		"赤潮","針刺","骨柱":
			var line := lane(z)
			hit = Geometry2D.get_closest_point_to_segment(target,line[0],line[1]).distance_to(target)<=z.radius+Player.BODY_RADIUS
	if hit and z.damage>0:
		player.try_hit(z.damage,"magic" if z.kind in ["毒霧","血環","心跳","酸液","聲波"] else "physical")


func _draw() -> void:
	var time := manager.elapsed
	if manager.stage.number==3 and fmod(time,14)>10:
		var dir := Vector2.from_angle(floorf(time/14)*2.4)
		for i in 38:
			var start := target+Vector2(fposmod(i*197+dir.x*time*385,1600)-800,fposmod(i*329+dir.y*time*385,960)-480)
			draw_line(start,start+dir*62,Color(0.77,1,1,0.42),2,true)
			draw_line(start+dir*62,start+dir.rotated(0.12)*53,Color(0.8,1,1,0.5),2,true)
	if manager.stage.number==6 and (pulse>0 or fmod(time,5)>4):
		var r := 85.0+(0.85-pulse)*410 if pulse>0 else 80.0*(5-fmod(time,5))+25
		draw_arc(target,r,0,TAU,96,Color(1,0.23,0.34,0.44),4,true)
	for z in zones:
		if z.valid(): draw_zone(z)


const ART := {"心跳":"safezone","毒霧":"gaspool","酸液":"acidpool","落鱗":"scalefall","骨刺":"bonespikes",
	"晶簇":"crystal","吸氣":"inhale","蝕潮":"blightpool","治療":"healring","血池":"bloodpool","骨雨":"needlefall"}


func draw_zone(z: Zone) -> void:
	var warm := z.age<0
	var t := clampf(1+z.age/maxf(z.warning,0.01),0,1) if warm else z.age/z.duration
	var color := DANGER if warm else STRIKE
	var fill := Color(color,0.12+0.16*t if warm else 0.38)
	var p := z.center
	var r := z.reach()
	if ART.has(z.kind):
		var art: String = "scale_shadow" if warm and z.kind=="落鱗" else ART[z.kind]
		SpriteLibrary.draw_effect(self,"battle/fx_"+art+".webp",p,r*2.12,-t*TAU if z.kind=="吸氣" else 0.0,Color(1,1,1,0.34+0.4*t if warm else 0.85))
	match z.kind:
		"心跳":
			draw_rect(Rect2(target-Vector2(1600,1000),Vector2(3200,2000)),Color(1,0.03,0.19,0.16 if warm else 0.46))
			draw_circle(p,r,Color(SAFE,0.47),true,-1.0,true)
			draw_arc(p,r,0,TAU,72,SAFE,6,true)
			draw_arc(p,r+9,-PI/2,-PI/2+TAU*t,80,EDGE,4,true)
			var label := "安全區" if p.distance_to(target)<=r else "進入綠色安全區"
			var pos := p-Vector2(110,r+20)
			draw_string_outline(ThemeDB.fallback_font,pos,label,HORIZONTAL_ALIGNMENT_CENTER,220,23,6,UiStyle.INK)
			draw_string(ThemeDB.fallback_font,pos,label,HORIZONTAL_ALIGNMENT_CENTER,220,23,SAFE)
			if p.distance_to(target)>r:
				var dir := target.direction_to(p)
				var tip := target+dir*76
				draw_polyline(PackedVector2Array([tip-dir.rotated(0.55)*22,tip,tip-dir.rotated(-0.55)*22]),SAFE,7,true)
		"赤潮","針刺","骨柱":
			var points := lane(z)
			draw_line(points[0],points[1],fill,r*2,true)
			var offset := points[0].direction_to(points[1]).orthogonal()*r
			for sign_ in [-1,1]:
				draw_line(points[0]+offset*sign_,points[1]+offset*sign_,color,3,true)
			if z.kind=="赤潮":
				for i in 10:
					var tip := points[0]+Vector2(0,i*75+40)
					var dir := p.direction_to(z.end)
					draw_polyline(PackedVector2Array([tip-dir.rotated(0.5)*28,tip,tip-dir.rotated(-0.5)*28]),EDGE,4,true)
			elif z.kind=="骨柱":
				SpriteLibrary.draw_effect(self,"battle/fx_pillar.webp",p-Vector2(0,28),86)
			else:
				for i in 12: shard(points[0].lerp(points[1],i/11.0),15 if warm else 51,EDGE)
		"聲波","血環","骨籠":
			if z.kind=="聲波": color = Color("#63e3ff")
			if z.kind=="血環": color = Color("#ff305d")
			draw_arc(p,r,0,TAU,86,Color(color,0.48),24,true)
			draw_arc(p,r,0,TAU,86,EDGE,3,true)
			if z.kind=="骨籠":
				for i in 20: SpriteLibrary.draw_effect(self,"battle/fx_bonepost.webp",p+Vector2.from_angle(i*TAU/20)*r-Vector2(0,16),48)
		"吐息","甩尾","揮擊":
			var direction := (z.end-p).angle()
			var a := half_angle(z.kind)
			var fan := PackedVector2Array([p])
			for i in 33: fan.append(p+Vector2.from_angle(direction-a+2*a*i/32)*r)
			UiStyle.smooth_polygon(self, fan,fill)
			fan.append(p)
			draw_polyline(fan,color,3,true)
			draw_arc(p,r*t,direction-a,direction+a,40,EDGE,3,true)
		"吸氣","蝕潮":
			draw_arc(p,r,0,TAU,80,color,3,true)
			for i in 18:
				var dir := Vector2.from_angle(i*TAU/18+z.end.angle())
				var tip := p+dir*r*(1-fmod(t*2,1))
				draw_line(tip,tip+dir*30,EDGE,3,true)
		"共鳴","治療":
			draw_arc(p,r*t,0,TAU,48,Color(SAFE,1-t),4,true)
		_:
			if z.kind in ["毒霧","酸液"]: color = Color("#b1e84b")
			if z.kind=="晶簇": color = Color("#eb7dff")
			draw_circle(p,r,Color(color,fill.a),true,-1.0,true)
			draw_arc(p,r,0,TAU,48,color,3,true)
			if warm: draw_arc(p,r*t,0,TAU,40,EDGE,2,true)
			if z.kind=="落鱗":
				var h := r*(0.5 if warm else 0.86)
				var plate := PackedVector2Array([p+Vector2(-h,-h*0.44),p+Vector2(0,-h),p+Vector2(h,-h*0.44),p+Vector2(h*0.7,h*0.46),p+Vector2(0,h),p+Vector2(-h*0.7,h*0.46)])
				UiStyle.smooth_polygon(self, plate,Color("#ffb24690"))
				plate.append(plate[0])
				draw_polyline(plate,EDGE,3,true)
				draw_line(p+Vector2.UP*h,p+Vector2.DOWN*h,EDGE,2,true)
			elif z.kind in ["骨雨","骨刺","晶簇"]:
				for i in 5:
					var spot := p+Vector2.from_angle(i*TAU/5)*r*0.54
					shard(spot,14+t*12 if warm else 46,EDGE)
			elif z.kind in ["毒霧","酸液"]:
				for i in 8:
					var spot := p+Vector2.from_angle(i*TAU/8+t)*r*0.65
					draw_circle(spot,8+5*sin(t*12+i),Color(color,0.65),true,-1.0,true)


func shard(p: Vector2, height: float, color: Color) -> void:
	var left := p+Vector2(-height*0.23,4)
	var top := p+Vector2(height*0.17,-height)
	var right := p+Vector2(height*0.23,4)
	UiStyle.smooth_polygon(self, PackedVector2Array([left,top,right]),color)
	draw_line(top,p,color.darkened(0.35),2,true)
