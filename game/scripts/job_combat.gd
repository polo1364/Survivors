class_name JobCombat
extends Node2D
## 一局共用的職業事件。所有時間依物理幀推進，暫停或換場時不會留下計時器。
var player: Player
var enemies: EnemyManager
var loadout: Loadout
var items: RunItems
var rng: RandomNumberGenerator
var basic: SkillBase
var active: Dictionary[int,JobSkill] = {}
var learned := {}
var job := 0
var clock := 0.0
var distance := 0.0
var moving := 0.0
var kills := 0
var combo := 0
var last_hit := -10.0
var next_crit := false
var pending_magic := false
var pending_phys := false
var low_shield := false
var shield_break := -10.0
var reflected := 0.0
var shield_damage := 0.0
var burst_time := 0.0
var spin_until := 0.0
var spin_limit := 0.0
var next_spin := 0.0
var next_flash := 0.0
var charged := false
var exploding := false
var ticking_dot := false
var timers := {}
var dots: Array[Dictionary] = []
var shots: Array[Dictionary] = []
var visuals: Array[Dictionary] = []
var tasks: Array[Dictionary] = []
var allies: Array[Dictionary] = []
var traps: Array[Dictionary] = []
var frost := {}
var textures: Dictionary[int,Texture2D] = {}
var origin: Vector2:
	get: return player.global_position


func setup(p: Player, manager: EnemyManager, cards: Loadout, inventory: RunItems, random: RandomNumberGenerator) -> void:
	player = p
	enemies = manager
	loadout = cards
	items = inventory
	rng = random
	job = p.job_index
	z_index = 1
	player.z_index = 2
	modulate.a = 0.82
	p.was_hit.connect(_hurt)
	p.shield_broken.connect(_broken)
	enemies.enemy_killed.connect(_kill)
	if job == 4:
		p.stats.add_bonus({"shield":p.stats.max_hp()*0.2})
		p.shield = p.stats.shield()


func basic_icon() -> String:
	if job == 0 and not player.advanced:
		return BasicAttack.ICON_FILE
	return "fx:%d:%d" % [job,13 if player.advanced else 0]


func promote() -> void:
	match job:
		0: player.stats.add_bonus({"phys_damage":0.1,"magic_damage":0.1,"attack_speed":0.1,"area":0.1})
		4:
			player.stats.add_bonus({"shield":player.stats.max_hp()*0.15})
			player.shield = player.stats.shield()
		9: player.stats.add_bonus({"area":0.15})
	player.queue_redraw()
	fx(13,origin,210,0,0.6)


func has_card(label: String) -> bool:
	return learned.has(label)


func learn(id: String) -> void:
	var info := CardData.info(id)
	learned[info.name] = id
	if not Jobs.CARDS.has(id):
		return
	if info.role != "main":
		fx(info.slot,origin,158)
		player.effects.emit(id,origin)
	var power := 1.0 + loadout.talent_bonus(id,"effect")
	match info.name:
		"嗜血": player.stats.add_bonus({"lifesteal":0.02*power})
		"疾馳","疾走": player.stats.add_bonus({"move_speed":0.1*power})
		"聖盾精通":
			player.stats.add_bonus({"shield":25.0*power})
			player.shield += 25.0*power
		"弱點": player.stats.add_bonus({"crit_damage":0.2*power})
		"連拳精通","連射精通": player.stats.add_bonus({"attack_speed":0.15*power})
		"搜刮": player.stats.add_bonus({"drop_rate":0.2*power})
		"急速": player.stats.add_bonus({"cast_speed":0.15*power})


func fx(slot: int, point: Vector2, width: float, angle := 0.0, duration := 0.34) -> void:
	if visuals.size() >= 48:
		visuals.pop_front()
	visuals.append({"slot":slot,"pos":point,"width":width,"angle":angle,"start":clock,"duration":duration})
	queue_redraw()


func draw_fx(slot: int, point: Vector2, width: float, age: float, angle := 0.0) -> void:
	if not textures.has(slot):
		textures[slot] = SkillFx.sheet(job,slot)
	SkillFx.frame(self,textures[slot],Color(SkillFx.JOBS[job][slot].color),age,point,width,angle)


func _draw() -> void:
	for v in visuals:
		var age: float = (clock-v.start)/v.duration
		if v.has("from"):
			if age<0: continue
			var d: Vector2 = v.pos-v.from
			var normal := d.orthogonal().normalized()*minf(d.length()*0.14,17)
			var path := PackedVector2Array([v.from,v.from+d*0.32+normal,v.from+d*0.45-normal,v.from+d*0.7+normal*.6,v.pos])
			draw_polyline(path,Color(0.38,0.32,1,1-age),8,true)
			draw_polyline(path,Color(0.8,1,1,1-age),3,true)
			SkillFx.burst_frame(self,45,v.pos,54,age,0,1-age)
		elif v.has("explosion"):
			SkillFx.burst_frame(self,13 if v.slot==10 else 30,v.pos,v.width,age,0,1-age)
		else:
			draw_fx(v.slot,v.pos,v.width,age,v.angle)
	for shot in shots:
		var slot: int = 0 if job==14 and shot.size<=42 else shot.slot
		var tint := Color(SkillFx.JOBS[job][shot.slot].color)
		var at: Vector2 = shot.pos
		if shot.from_hand and player.anim.action=="attack" and clock-shot.start<0.08:
			at = player.attack_origin().lerp(at,(clock-shot.start)/0.08)
		draw_line(at-shot.dir*16,at,tint,3,true)
		draw_circle(at,3,Color.WHITE,true,-1.0,true)
		var rotation_offset := 1.14 if job==9 and slot==10 else 0.0
		draw_fx(slot,at,shot.size,fmod((clock-shot.start)*3.5,1.0),shot.dir.angle()+rotation_offset)
	for unit in allies:
		draw_fx(unit.slot,unit.pos,110 if unit.slot==10 else 82,0.45+0.18*sin(clock*6))
	for trap in traps:
		draw_fx(trap.slot,trap.pos,66,0.48+0.16*sin(clock*4))
	if job == 1 and active.has(7):
		for pos in orbit():
			draw_fx(7,pos,57,0.48,(pos-origin).angle())
	if job == 14 and active.has(7):
		for pos in drones():
			draw_fx(7,pos,64,0.5+0.13*sin(clock*5))


func later(delay: float, action: Callable) -> void:
	if tasks.size() < 256:
		tasks.append({"time":clock+delay,"action":action})


func every(key: String, interval: float) -> bool:
	if not timers.has(key):
		timers[key] = clock + interval
	if clock < timers[key]:
		return false
	timers[key] = clock + interval
	return true


func _physics_process(delta: float) -> void:
	if player.is_dead:
		return
	clock += delta
	moving = moving+delta if player.velocity.length_squared()>0 else 0.0
	distance += player.velocity.length()*delta
	if not visuals.is_empty() or not shots.is_empty() or not traps.is_empty() or not allies.is_empty() or (job in [1,14] and active.has(7)):
		queue_redraw()
	for i in range(visuals.size()-1,-1,-1):
		if clock-visuals[i].start >= visuals[i].duration:
			visuals.remove_at(i)
	for i in range(tasks.size()-1,-1,-1):
		if clock >= tasks[i].time:
			var task: Dictionary = tasks.pop_at(i)
			task.action.call()
	_traits()
	_tick_dots()
	_tick_shots(delta)
	_tick_units(delta)


func force_crit(enemy: Enemy) -> bool:
	if job != 5:
		return false
	var result := next_crit or enemy.hp >= enemy.max_hp
	next_crit = false
	return result


func on_hit(skill: SkillBase, enemy: Enemy, crit: bool) -> float:
	var bonus := 0.0
	match job:
		1:
			combo = mini(combo+1,15 if player.advanced else 10)
			if crit and skill.display_name()=="居合" and has_card("一閃") and clock>=next_flash:
				next_flash = clock+8
				skill.reset_cast = true
				fx(11,enemy.position,170)
		2: bonus = (1.0-player.hp/player.stats.max_hp())*0.75
		7:
			if moving > 0:
				bonus += 0.3 if player.advanced else 0.15
			if has_card("鷹眼"):
				bonus += minf(origin.distance_to(enemy.position)/400,1)*0.3
		9:
			if has_card("冰霜精通") and (enemy.root_left>0 or enemy.slow>0):
				bonus += 0.2
		12:
			if skill.display_name() != "詛咒" and not ticking_dot and rng.randf()<0.1:
				dot(skill,enemy,"詛咒",3,3)
		13:
			var magic := skill.is_magic
			if last_hit + 2 < clock:
				pending_magic = false
				pending_phys = false
			if (pending_magic if magic else pending_phys):
				bonus += 0.25 if has_card("共鳴") else 0.2
			if player.advanced:
				pending_magic = pending_magic or not magic
				pending_phys = pending_phys or magic
			else:
				pending_magic = not magic
				pending_phys = magic
	last_hit = clock
	return bonus


func _hurt(amount: float) -> void:
	if job == 3:
		reflected += amount
		shield_damage += amount


func _broken() -> void:
	shield_break = clock
	if job == 4:
		later(0.0,_holy_burst)


func _holy_burst() -> void:
	area(basic,origin,125,24,1)
	if player.advanced:
		player.heal(player.stats.max_hp()*0.06)


func _kill(pos: Vector2, _xp: int) -> void:
	kills += 1
	match job:
		2:
			if spin_until>clock and has_card("無盡旋風"):
				spin_until = minf(spin_limit,spin_until+0.2)
		5: next_crit = player.advanced
		6:
			player.heal(1.5)
			if kills%12==0 and has_card("聚氣"):
				charged = true
			if player.advanced and kills%10==0:
				later(0,func(): area(basic,origin,150,32,7))
		8:
			if has_card("黃金雨") and kills%30==0:
				radial(active[7],8,1.0,12)
		10:
			if has_card("時間加速") and kills%20==0:
				burst_time = clock+5
				fx(11,origin,174)
		11:
			if rng.randf()<0.12:
				summon(pos,basic,1,10)
			if active.has(7) and rng.randf() < (0.5 if has_card("連環屍爆") and exploding else 0.3):
				later(0.04,corpse.bind(pos))


func corpse(pos: Vector2) -> void:
	exploding = true
	var skill := active[7]
	for e in area(skill,pos,75 if has_card("屍爆精通") else 60,20,12 if has_card("瘟疫爆") else 7):
		if has_card("瘟疫爆") and not e.dying:
			dot(skill,e,"中毒",8,4)
	exploding = false


func gold_pickup() -> void:
	if job != 8:
		return
	if has_card("財寶精通"):
		radial(active[7],4,1,7)
	if player.advanced and rng.randf()<0.25:
		area(basic,origin,100,12,7)


func _traits() -> void:
	var bonus := player.stats.job_bonus
	match job:
		0:
			if has_card("鋼鐵意志"):
				bonus.defense = 20 if player.shield>0 else 0
				if shield_break>=0 and clock-shield_break>=3:
					player.shield = maxf(player.shield,player.stats.shield()*0.5)
					shield_break = -10
					fx(12,origin,170)
		1:
			if clock-last_hit>2:
				combo = 0
			bonus.attack_speed = combo*0.035
			bonus.move_speed = 0.1 if has_card("踏步") and combo>0 else 0
			if has_card("劍雨") and every("blades",10):
				for pos in orbit():
					fire(active[7],pos,aim(pos),400,3,99,10+2,true)
		2:
			var low := player.hp<player.stats.max_hp()*0.3
			bonus.attack_speed = 0.2 if low and has_card("背水") else 0
			bonus.lifesteal = (0.05 if player.advanced and player.hp<player.stats.max_hp()*0.5 else 0.0)+(0.03 if low and has_card("浴血") else 0.0)
			bonus.move_speed = 0.15 if spin_until>clock and has_card("狂奔") else 0
			if spin_until>clock and clock>=next_spin:
				next_spin += 0.3
				area(active[4],origin,100,5,11 if has_card("無盡旋風") else 4)
		3:
			if reflected>0:
				reflected = 0
				for e in area(basic,origin,92,player.stats.max_hp()*0.05,1,true):
					if player.advanced:
						e.knock_back(origin.direction_to(e.position))
			if has_card("怒刺") and shield_damage>=player.stats.max_hp()*0.2:
				shield_damage -= player.stats.max_hp()*0.2
				area(active[1],origin,135,player.stats.max_hp()*0.15,10,true)
			if has_card("挑釁") and every("pull",8):
				pull(origin,220)
				fx(2,origin,460)
		4:
			if low_shield and player.shield>=player.stats.shield() and has_card("聖光新星"):
				area(active[1],origin,140,player.shield,10)
			low_shield = player.shield<player.stats.shield()
		6:
			bonus.defense = 15 if burst_time>clock else 0
			bonus.attack_speed = 1.0 if has_card("百裂") and clock>=8 and fmod(clock,8)<2 else 0
		7:
			if has_card("箭幕") and every("arrows",6):
				radial(active[1],12,0.5,10)
		10:
			bonus.cast_speed = 0.5 if burst_time>clock else 0
			if every("time",6):
				fx(1,origin,380)
				for e in enemies.get_in_radius(origin,170):
					if player.advanced: root(e,1.2)
					else: slow(e,0.4,2)
		12:
			if has_card("百鬼") and every("spirits",10):
				radial(active[4],6,1,11)
		14:
			if every("turret",9):
				summon(origin,basic,1,8)
			if has_card("地雷") and every("mine",4):
				trap_at(active[4],5,4)


func slow(e: Enemy, ratio: float, seconds: float) -> void:
	e.slow = maxf(e.slow,ratio)
	e.slow_left = maxf(e.slow_left,seconds)


func root(e: Enemy, seconds: float) -> void:
	e.root_left = maxf(e.root_left,seconds)


func weaken(e: Enemy, ratio: float, seconds: float) -> void:
	e.vulnerable = maxf(e.vulnerable,ratio)
	e.vulnerable_left = maxf(e.vulnerable_left,seconds)


func pull(pos: Vector2, radius: float) -> void:
	for e in enemies.get_in_radius(pos,radius):
		e.pull_to(pos)


func area(s: SkillBase, pos: Vector2, radius: float, damage: float, slot: int, fixed := false) -> Array[Enemy]:
	var reach := s.scaled(radius)
	var targets := enemies.get_in_radius(pos,reach)
	fx(slot,pos,reach*2.3)
	if job==9 and slot in [1,10]: visuals.back().explosion = true
	for e in targets:
		s.hit(e,false,0,damage/s.base_damage,0,fixed)
	return targets


func dot(s: SkillBase, e: Enemy, label: String, damage: float, duration: int) -> void:
	if e.dying: return
	var cap := 1
	if label=="中毒" and has_card("毒刃精通"): cap = 2
	if label=="詛咒":
		if player.advanced: cap = 4
		if has_card("災厄"): weaken(e,0.2,duration)
	for d in dots:
		if d.e==e and d.serial==e.spawn_serial and d.label==label:
			d.stacks = mini(cap,d.stacks+1)
			d.left = duration
			if damage>d.damage:
				d.damage = damage
				d.skill = s
			return
	dots.append({"e":e,"serial":e.spawn_serial,"skill":s,"label":label,"left":duration,"damage":damage,"stacks":1,"time":clock+1})


func _tick_dots() -> void:
	for i in range(dots.size()-1,-1,-1):
		var d := dots[i]
		var e: Enemy = d.e
		if not is_instance_valid(e) or e.spawn_serial!=d.serial:
			dots.remove_at(i)
			continue
		var s: SkillBase = d.skill
		if not e.dying and clock>=d.time:
			d.time += 1
			d.left -= 1
			ticking_dot = true
			var original_magic := s.is_magic
			if job==13 and d.label=="燃燒": s.is_magic = true
			s.hit(e,false,0,d.damage*d.stacks/s.base_damage)
			s.is_magic = original_magic
			ticking_dot = false
			var effect_slot := 1 if d.label=="詛咒" else 5 if job==5 else 6 if job==13 else 12 if job==11 else 2
			fx(effect_slot,e.position,72)
			if d.label=="中毒" and has_card("劇毒"):
				d.damage *= 1.2
		if e.dying or d.left<=0:
			dots.remove_at(i)
			if not e.dying: continue
			if d.label=="詛咒":
				var target := enemies.nearest_in_radius(e.position,230 if player.advanced else 125)
				if target: dot(s,target,"詛咒",d.damage,5)
				if has_card("瘟疫精通"): area(active[1],e.position,60,12,3)
			elif d.label=="中毒" and has_card("毒霧"):
				field(s,e.position,66,4,5,3,1)


func field(s: SkillBase, pos: Vector2, r: float, damage: float, slot: int, count: int, interval := 0.5) -> void:
	if job==4 and has_card("神聖領域"): pos = origin
	var magic := s.is_magic
	if job==13 and slot==8: s.is_magic = false
	var targets := area(s,pos,r,damage,slot)
	s.is_magic = magic
	match job:
		4:
			if has_card("庇護") and origin.distance_to(pos)<=s.scaled(r):
				player.heal(player.stats.max_hp()*0.01*interval)
			if has_card("聖域精通"):
				for e in targets: slow(e,0.2,0.6)
		10:
			for e in targets:
				slow(e,0.5,0.6)
				if has_card("凝滯") and count<=2: root(e,0.8)
		12:
			for e in targets:
				if has_card("潰爛"): weaken(e,0.15,0.6)
				if has_card("毒沼精通"): slow(e,0.2,0.6)
	if count>1:
		later(interval,field.bind(s,pos,r,damage,slot,count-1,interval))
	elif job==13 and slot==12:
		area(s,pos,r,16,12)


func nearest(pos: Vector2, r: float, excluded: Array) -> Enemy:
	var result: Enemy
	for e in enemies.get_in_radius(pos,r):
		var dist := pos.distance_to(e.position)
		if dist <= r and not excluded.has(e):
			result = e
			r = dist
	return result


## 最多採樣八個落點，避免對整群敵人做兩兩比較。
func cluster(reach: float, fallback: Vector2) -> Vector2:
	var candidates := enemies.get_in_radius(origin,reach)
	var best := fallback
	var hits := enemies.get_in_radius(best,85).size()
	for i in mini(8,candidates.size()):
		var pos := candidates[i].position
		var count := enemies.get_in_radius(pos,85).size()
		if count > hits:
			best = pos
			hits = count
	return best


func aim(pos: Vector2) -> Vector2:
	var target := enemies.nearest_in_radius(pos,600)
	return pos.direction_to(target.position) if target and target.position!=pos else Vector2.RIGHT


func orbit() -> Array[Vector2]:
	var points: Array[Vector2] = []
	var count := 2+int(has_card("劍陣"))
	var rate := 1.2 if has_card("劍舞精通") else 1.0
	for i in count:
		points.append(origin+Vector2.from_angle(clock*rate*3.4+i*TAU/count)*active[7].scaled(84*rate))
	return points


func orbit_hit_ready() -> bool:
	for pos in orbit():
		if enemies.any_in_radius(pos,33): return true
	return false


func drones() -> Array[Vector2]:
	var points: Array[Vector2] = []
	var count := 1+int(has_card("編隊"))+2*int(has_card("蜂群"))
	for i in count:
		points.append(origin+Vector2.from_angle(clock*1.2+i*TAU/count)*62)
	return points


func trap_at(s: SkillBase, slot: int, limit: int) -> void:
	if traps.size()>=limit: traps.pop_front()
	traps.append({"pos":origin,"skill":s,"slot":slot,"time":clock+3})


func summon(pos: Vector2, s: SkillBase, slot: int, life: float) -> void:
	var cap := 2 if player.advanced else 1
	if job==11:
		cap = 3+int(has_card("亡靈軍勢"))+2*int(player.advanced)
	elif has_card("彈藥補給"):
		life += 2
	if allies.size()>=cap:
		var removed: Dictionary = allies.pop_front()
		if job==11 and player.advanced:
			later(0,area.bind(removed.skill,removed.pos,72,16,7))
	allies.append({"pos":pos,"skill":s,"slot":slot,"end":clock+life,"time":clock})


func _tick_units(delta: float) -> void:
	var trigger := false
	for t in traps:
		if has_card("誘餌") and t.time<=clock:
			t.time = clock+3
			pull(t.pos,100)
		if enemies.any_in_radius(t.pos,24): trigger = true
	if trigger:
		for i in range(traps.size()-1,-1,-1):
			var t := traps[i]
			if not has_card("連環陷阱") and not enemies.any_in_radius(t.pos,24): continue
			traps.remove_at(i)
			var radius := 60 if job==14 or has_card("陷阱精通") else 24
			for e in area(t.skill,t.pos,radius,25,11 if has_card("連環陷阱") else t.slot):
				if job==8: root(e,1.5)
			if has_card("炸彈精通"): field(t.skill,t.pos,60,4,6,3,1)
	for i in range(allies.size()-1,-1,-1):
		var unit := allies[i]
		if unit.end<=clock:
			allies.remove_at(i)
			if job==11 and player.advanced: area(unit.skill,unit.pos,72,16,7)
			continue
		var target := enemies.nearest_in_radius(unit.pos,500)
		if job==11:
			var destination := target.position if target else origin
			unit.pos = unit.pos.move_toward(destination,delta*190)
		if target and unit.time<=clock:
			var s: SkillBase = unit.skill
			if job==11:
				if unit.pos.distance_to(target.position)>52: continue
				unit.time = clock+0.65
				s.hit(target,false,0,(24.0 if unit.slot==10 else 8.0)/s.base_damage*(1.25 if has_card("亡靈精通") else 1.0))
				fx(unit.slot,target.position,82)
			else:
				unit.time = clock+(0.25 if has_card("砲塔精通") else 0.3)
				fire(s,unit.pos,aim(unit.pos),500,4.0/s.base_damage,0,unit.slot,false,34)


func radial(s: SkillBase, count: int, mult: float, slot: int) -> void:
	for i in count:
		fire(s,origin,Vector2.from_angle(i*TAU/count),460,mult,0,slot)


func fire(s: SkillBase, pos: Vector2, dir: Vector2, reach: float, mult: float, pierce: int, slot: int, returns := false, size := 84.0, secondary := false) -> void:
	if shots.size()>=128: return
	if job==7 and player.advanced: pierce += 1
	var speed := 270 if job==12 and slot!=0 else 760 if job in [7,10,14] else 520
	shots.append({"from_hand":pos.distance_to(origin)<8,"s":s,"pos":pos,"dir":dir,"left":reach,"mult":mult,"pierce":pierce,"slot":slot,"size":size,"returning":false,"back":returns,"hit":[],"start":clock,"speed":speed,"secondary":secondary,"magic":s.is_magic})


func _tick_shots(delta: float) -> void:
	for i in range(shots.size()-1,-1,-1):
		var q := shots[i]
		if q.returning:
			q.dir = q.pos.direction_to(origin)
		elif job==12 and q.s.display_name()=="怨靈彈":
			var target := nearest(q.pos,470,q.hit)
			if target: q.dir = q.pos.direction_to(target.position)
		var step: float = minf(q.left,q.speed*delta)
		q.pos += q.dir*step
		q.left -= step
		var spent := false
		for e in enemies.get_in_radius(q.pos,maxf(9,q.size*0.14)):
			if e in q.hit or e.dying: continue
			q.hit.append(e)
			impact(q,e)
			if q.pierce<=0:
				spent = true
				break
			q.pierce -= 1
		if not spent and q.left>0 and not (q.returning and q.pos.distance_to(origin)<16): continue
		if q.back and not q.returning:
			q.returning = true
			q.hit.clear()
			q.left = 850
			q.mult *= 0.5 if job==8 else 1.5 if has_card("聖錘精通") else 1.0
		else:
			if q.returning and has_card("旋轉聖錘"):
				for j in 10: later(j*0.3,hammer.bind(q.s,j))
			shots.remove_at(i)


func hammer(s: SkillBase, index: int) -> void:
	area(s,origin+Vector2.from_angle(index*1.4)*82,47,15,11)


func impact(q: Dictionary, e: Enemy) -> void:
	var s: SkillBase = q.s
	var label := s.display_name()
	var pos := e.position
	var mult: float = q.mult
	match label:
		"火球":
			var r := 70.0*(1.25 if has_card("火焰精通") else 1.0)*mult
			for target in area(s,pos,r,18*mult,10 if mult>1 else 1):
				if has_card("燃燒"): dot(s,target,"燃燒",5,3)
			return
		"怨靈彈":
			area(s,pos,50,14*mult,4)
			if not q.secondary and has_card("怨念"):
				for side in [-1,1]: fire(s,pos,q.dir.rotated(side*0.6),250,0.3,0,5,false,50,true)
			return
		"貫穿箭":
			if has_card("穿心"): q.mult = minf(2.5,q.mult+0.15)
		"魔刃波":
			var old := s.is_magic
			s.is_magic = q.magic
			if has_card("雙屬魔刃"):
				s.hit(e,false,0,0.7)
				s.is_magic = not s.is_magic
				mult = 0.7
			s.hit(e,false,0,mult)
			s.is_magic = old
			return
	s.hit(e,false,0,mult,0.25 if label=="貫穿箭" and has_card("狙擊精通") else 0.0)
	match label:
		"氣功彈":
			if has_card("氣功精通"): area(s,pos,50,5.6*mult,6)
		"裂地斬":
			if has_card("震懾"): slow(e,0.3,2)
		"鉤刃掃":
			if has_card("連環鉤") and q.hit.size()<3:
				var next := nearest(pos,170,q.hit)
				if next:
					q.dir = pos.direction_to(next.position)
					q.left += 170
					q.pierce += 1
		"骨矛":
			if not q.secondary:
				if has_card("骨刺"):
					for side in [-1,1]: fire(s,pos,q.dir.rotated(side*PI/2),140,0.3,0,5,false,48,true)
				if has_card("骨牢") and q.hit.size()==1:
					root(e,1)
					fire(s,pos,q.dir,300,1,99,11,false,70,true)
		"浮游砲":
			if has_card("蜂群"): weaken(e,0.1,2)
		"機槍塔":
			if q.slot==10: area(s,pos,54,5,10)

func attack(s: JobSkill) -> int:
	var skill_name := s.display_name()
	var slot := s.slot
	var n := s.cast_count
	var reach := s.radius()
	var target := enemies.nearest_in_radius(origin,reach)
	var pos := target.position if target else origin
	if skill_name in ["箭雨","時停場","時空裂隙","毒沼","榴彈"]:
		pos = cluster(reach,pos)
	var dir := origin.direction_to(pos) if pos!=origin else Vector2.RIGHT
	if slot>0:
		var ultimate := 10+floori((slot-1)/3.0)
		if loadout.has(Jobs.card(job,ultimate)) and not (job==9 and slot==1):
			fx(ultimate,pos,112)
	if job==1 and player.advanced and combo>=15:
		fire(s,origin,dir,350,0.4,3,7)
	match skill_name:
		"普攻":
			var index := 13 if player.advanced else 0
			if s.ranged:
				fire(s,origin,dir,reach,1,0,index)
			else:
				return slash(s,dir,1,index)
		"疾風連斬":
			var count := slash(s,dir,1,slot)
			if has_card("連斬精通") and n%4==0: later(0.12,slash.bind(s,dir,1,3))
			if has_card("殘像斬"): later(0.3,slash.bind(s,dir,0.5,10))
			return count
		"居合":
			fx(slot,origin+dir*reach*0.5,reach,dir.angle())
			for e in enemies.get_in_radius(origin,reach):
				if Geometry2D.get_closest_point_to_segment(e.position,origin,origin+dir*reach).distance_to(e.position)>26+e.radius: continue
				s.hit(e,false,0,1,0.2*clampf((clock-timers.get("draw",0.0))/4,0,1) if has_card("凝神") else 0.0)
				if e.dying and has_card("居合精通"): s.cooldown_scale = 0.8
			timers.draw = clock
		"飛劍":
			var hit := []
			for point in orbit():
				for e in enemies.get_in_radius(point,33):
					if not hit.has(e):
						s.hit(e)
						hit.append(e)
						fx(slot,e.position,103)
		"血怒斬":
			if has_card("浴血") and player.hp<player.stats.max_hp()*0.3:
				area(s,origin,116,16,10)
			else: slash(s,dir,1,slot)
		"旋風斧":
			spin_until = clock+(3.5 if has_card("旋斧精通") else 3.0)
			next_spin = clock
			spin_limit = spin_until+3
		"裂地斬":
			fire(s,origin,dir,reach,1,99,slot)
			if has_card("裂地精通"):
				for side in [-1,1]: fire(s,origin,dir.rotated(side*0.38),reach,0.4,99,9)
			if has_card("地裂"):
				for i in 5: later(0.12*i,field.bind(s,origin+dir*(i+0.5)*reach/5,38,5,12,6))
		"荊棘甲": area(s,origin,60 if has_card("荊棘精通") else 30,player.stats.max_hp()*0.03,1,true)
		"大地震擊":
			var r := 200 if has_card("震地精通") else 160
			for e in area(s,origin,r,22,4):
				if has_card("重踏"): root(e,0.8)
			if has_card("餘震"): later(1,area.bind(s,origin,r,13.2,11))
		"鐵蹄":
			var stomp := moving>=3 and has_card("踐踏")
			for e in area(s,origin,110 if stomp else 43,14 if moving>=2 and has_card("衝鋒精通") else 10,12 if stomp else 7):
				e.knock_back(origin.direction_to(e.position))
				if stomp: root(e,1)
			if stomp: moving = 0
		"聖光衝擊": area(s,origin,110,27 if player.shield>0 else 18,1)
		"審判之錘":
			fire(s,origin,dir,reach,1,99,4,true)
			if has_card("雙錘") and n%3==0: fire(s,origin,dir.rotated(0.18),reach,1,99,5,true)
		"聖域": field(s,origin,120,4,12 if has_card("神聖領域") else 7,12)
		"影襲":
			fx(1,pos,154)
			for e in enemies.get_in_radius(pos,s.scaled(60)):
				s.hit(e,false,0,3 if has_card("致命一擊") and e.hp<0.3*e.max_hp else 1)
				if e.dying and has_card("暗殺精通") and rng.randf()<0.4: s.reset_cast = true
		"毒刃":
			fx(4,origin+dir*50,135,dir.angle())
			for e in enemies.get_in_fan(origin,dir,reach,1.6):
				s.hit(e)
				dot(s,e,"中毒",4,4)
		"殘影":
			distance = 0
			fx(7,origin,120,dir.angle(),1)
			for i in (4 if has_card("影分身") else 1): later(1+i,shadow.bind(s,origin))
		"連環拳":
			var heavy := n%5==0 and has_card("寸勁")
			slash(s,dir,2 if heavy else 1,2 if heavy else 1)
			if heavy and target: target.knock_back(dir)
		"氣功彈":
			var beam := has_card("氣功砲") and n%4==0
			fire(s,origin,dir,reach,3 if beam else 1,99 if beam or charged else 2,11 if beam else 4,false,146 if beam or charged else 80)
			charged = false
		"震腳":
			for e in area(s,origin,180 if has_card("撼地") else 120,18,7):
				e.knock_back(origin.direction_to(e.position))
				if has_card("撼地"): weaken(e,0.2,3)
			if has_card("金剛"): burst_time = clock+2
			if has_card("震腳精通"): field(s,origin,120,4,9,4)
		"連射":
			fire(s,origin,dir,reach,1,1,1)
			if n%3==0 and has_card("多重箭"):
				for side in [-1,1]: fire(s,origin,dir.rotated(side*0.25),reach,1,1,2)
		"貫穿箭": fire(s,origin,dir,reach,1,99,4)
		"箭雨":
			var r := 100 if has_card("箭雨精通") else 80
			if has_card("暴風箭雨"): field(s,pos,r,7.5,12,4)
			else: area(s,pos,r,15,7)
			if has_card("燃燒箭"): field(s,pos,r,4,8,3,1)
		"鉤刃掃":
			if moving>0: dir = player.velocity.normalized()
			var half := 2 if n%3==0 and has_card("鉤刃精通") else 1
			for i in range(-half,half+1): fire(s,origin,dir.rotated(i*0.3),reach,1,99 if has_card("回鉤") else 0,1,has_card("回鉤"))
		"捕獸夾": trap_at(s,4,5)
		"金幣彈": fire(s,origin,dir,reach,1+minf(0.5,floorf(items.gold/100.0)*0.05),1,7)
		"火球":
			var meteor := n%4==0 and has_card("隕石")
			fire(s,origin,dir,reach,2 if meteor else 1,0,10 if meteor else 1,false,150 if meteor else 92)
		"冰霜光環":
			var r := reach*(1.5 if has_card("暴風雪") else 1.0)
			fx(4,origin,r*2.3,0,0.5)
			for e in enemies.get_in_radius(origin,r):
				slow(e,0.3,0.65)
				if has_card("冰封"):
					if not frost.has(e) or frost[e].serial!=e.spawn_serial or clock-frost[e].last>0.65:
						frost[e] = {"serial":e.spawn_serial,"start":clock,"last":clock}
					frost[e].last = clock
					if clock-frost[e].start>=3:
						root(e,1)
						frost[e].start = clock+3
				s.hit(e,false,0,3 if e.root_left>0 and has_card("暴風雪") else 1)
		"連鎖閃電":
			var hit := []
			var previous := origin
			for i in (6 if has_card("雷電精通") else 4):
				if not target: break
				hit.append(target)
				pos = target.position
				s.hit(target)
				if has_card("感電"): weaken(target,0.15,4)
				fx(7,pos,157,0,0.22)
				visuals.back().from = previous
				visuals.back().start += i*0.018
				previous = pos
				target = nearest(pos,150,hit)
			if has_card("雷暴"): area(s,pos,80,20,12)
		"時停場":
			if has_card("時間凍結"):
				for e in enemies.get_in_radius(pos,s.scaled(110)): root(e,2)
			field(s,pos,110,6,1,10 if has_card("停滯精通") else 8)
		"時光彈":
			fire(s,origin,dir,reach,1,0,4)
			if n>1 and (n-1)%10==0 and has_card("加速精通"):
				for a in [-0.35,0.35,0.17]: fire(s,origin,dir.rotated(a),reach,1,0,4)
		"時空裂隙":
			var scale_ := 1.5 if has_card("黑洞") else 1.0
			fx(7,pos,300*scale_,0,1.5)
			if has_card("引力") or has_card("黑洞"):
				for i in 5: later(i*0.3,pull.bind(pos,180*scale_))
				if has_card("黑洞"):
					for e in enemies.get_in_radius(pos,270): weaken(e,0.2,3)
			later(1.5,area.bind(s,pos,130*scale_,40,7))
			if has_card("裂隙精通"): later(3.5,area.bind(s,pos,130*scale_,16,9))
		"喚靈":
			var giant := has_card("骸骨巨兵") and n%5==0
			summon(origin,s,10 if giant else 1,45 if giant else 15)
		"骨矛":
			fire(s,origin,dir,reach,1,99,4)
			if has_card("骨矛精通") and n%3==0:
				for side in [-1,1]: fire(s,origin,dir.rotated(side*0.3),reach,1,99,4)
		"屍爆": fire(s,origin,dir,reach,1,0,7)
		"詛咒":
			var hit := []
			for i in (3 if has_card("蔓延") else 2):
				var e := nearest(origin,reach,hit)
				if e:
					hit.append(e)
					dot(s,e,"詛咒",6,5)
					fx(1,e.position,119)
		"怨靈彈": fire(s,origin,dir,reach,1,int(has_card("怨靈精通")),4)
		"毒沼": field(s,pos,125 if has_card("毒沼精通") else 100,5,7,20 if has_card("腐沼") else 10)
		"魔刃波":
			s.is_magic = n%2==0
			fire(s,origin,dir,reach,1,99 if has_card("魔刃精通") and n%3==0 else 0,1)
		"附魔斬":
			slash(s,dir,1,4)
			element(s,pos)
			if has_card("元素連爆"): later(0.5,element.bind(s,pos))
		"地劍":
			var targets := enemies.get_in_radius(origin,reach)
			for i in mini(targets.size(),4 if has_card("地劍精通") else 3):
				var e: Enemy = targets.pop_at(rng.randi_range(0,targets.size()-1))
				area(s,e.position,50,16,7)
				if has_card("劍痕"): field(s,e.position,50,4,8,4)
				if has_card("劍塚"): field(s,e.position,50,4,12,4,1)
		"機槍塔": summon(origin,s,10 if has_card("重砲") and n%3==0 else 1,10)
		"榴彈":
			area(s,pos,70,20,4)
			if has_card("炸彈精通"): field(s,pos,70,4,6,3,1)
			if has_card("集束彈"):
				for i in 4: later(0.24,area.bind(s,pos+Vector2.from_angle(i*PI/2)*72,55,8,11))
		"浮游砲":
			for point in drones(): fire(s,point,point.direction_to(pos),reach+80,1,int(has_card("無人機精通")),7,false,42)
	return 1


func element(s: SkillBase, pos: Vector2) -> void:
	s.is_magic = true
	for e in area(s,pos,78 if has_card("元素灌注") else 60,8,5):
		if has_card("附魔精通"): dot(s,e,"燃燒",4,3)
	s.is_magic = false


func shadow(s: SkillBase, pos: Vector2) -> void:
	var e := enemies.nearest_in_radius(pos,420)
	if e:
		fx(7,e.position,135)
		s.hit(e)
		if has_card("殘影精通") and rng.randf()<0.25: s.hit(e)


func slash(s: JobSkill, dir: Vector2, mult: float, slot: int) -> int:
	fx(slot,origin+dir*s.radius()*0.55,s.radius()*1.7,dir.angle())
	var targets := enemies.get_in_fan(origin,dir,s.radius(),2.4 if job==2 else 1.8)
	for e in targets: s.hit(e,false,0,mult)
	return targets.size()
