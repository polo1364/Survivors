class_name SkillFx
extends Node2D
## 共用逐格圖集與世界座標的短命粒子。圖鑑直接指定時間，戰鬥由物理時鐘推進。
const JOBS = preload("res://scripts/skill_fx_data.gd").JOBS
const FRAMES := 12
const LIMIT := 40
const LIFE := 0.38
static var _halo: GradientTexture2D
static var _battle: Dictionary[int, Texture2D] = {}

class Burst:
	var origin: Vector2
	var color: Color
	var age := 0.0
	var impact := false
	var strength := 1.0
	var buff := ""

var caster: Player
var bursts: Array[Burst] = []


# Shared atlas with tools/battle_canvas.js. Each row contains two 12-frame sequences.
static func burst_frame(canvas: CanvasItem, sequence: int, pos: Vector2, width: float, age: float, angle := 0.0, alpha := 1.0) -> void:
	var frame_index := clampi(int(age * 12), 0, 11) + (sequence % 2) * 12
	var source := Rect2(frame_index * 128, floori(sequence / 2.0) * 128, 128, 128)
	canvas.draw_set_transform(pos, angle)
	canvas.draw_texture_rect_region(preload("res://assets/sprites/battle/meadow_fx.png"), Rect2(-width/2,-width/2,width,width), source, Color(1,1,1,alpha))
	canvas.draw_set_transform(Vector2.ZERO)


static func sheet(job: int, slot: int) -> Texture2D:
	return load("res://assets/skill_fx/%d_%d.png" % [job, slot])


static func info(job: int, slot: int) -> Dictionary:
	if slot<14: return JOBS[job][slot]
	var branch := slot-14
	var card: Dictionary = Advancement.data.skillArt[Advancement.cls(Jobs.IDS[job])][branch]
	var mode := "self" if branch==2 else "target" if branch==1 else "area"
	if card.id in ["windarrow","skyshot","timebeam","throwaxe","railgun"]: mode = "travel"
	if card.id in ["fangdance","danku","starfist","aurora"]: mode = "melee"
	return {"name":card.name,"group":"三轉 · "+str(card.role),"color":JOBS[job][10+branch].color,"mode":mode}


static func slot_for(id: String) -> int:
	if Jobs.CARDS.has(id):
		return Jobs.CARDS[id].slot
	return 0 if id == CardData.BASIC else CardData.SWORDSMAN_CARDS.find(id) + 1


static func battle_frame(canvas: CanvasItem, id: String, t: float, center: Vector2, size: float, angle := 0.0, tint := Color.WHITE) -> void:
	var slot := slot_for(id)
	if id == "basic" and canvas is SkillBase and canvas.player.advanced:
		slot = 13
	if not _battle.has(slot):
		_battle[slot] = sheet(0, slot)
	frame(canvas, _battle[slot], Color(JOBS[0][slot].color), t, center, size, angle, tint)


static func halo(canvas: CanvasItem, center: Vector2, size: float, color: Color) -> void:
	if _halo == null:
		_halo = GradientTexture2D.new()
		_halo.gradient = Gradient.new()
		_halo.gradient.offsets = PackedFloat32Array([0, 0.42, 1])
		_halo.gradient.colors = PackedColorArray([Color.WHITE, Color(1,1,1,0.4), Color(1,1,1,0)])
		_halo.fill = GradientTexture2D.FILL_RADIAL
		_halo.fill_from = Vector2(0.5, 0.5)
		_halo.fill_to = Vector2(1, 0.5)
	canvas.draw_texture_rect(_halo, Rect2(center - Vector2.ONE * size * 0.5, Vector2.ONE * size), false, color)


static func frame(canvas: CanvasItem, atlas: Texture2D, color: Color, t: float, center: Vector2, size: float, angle := 0.0, tint := Color.WHITE) -> void:
	var index := clampi(int(t * FRAMES), 0, FRAMES - 1)
	var src := Rect2((index % 4) * 192, floori(index / 4.0) * 192, 192, 192)
	var pulse := sin(PI * t)
	halo(canvas, center, size * (0.74 + pulse * 0.58), Color(color, pulse * 0.23 * tint.a))
	canvas.draw_set_transform(center, angle)
	canvas.draw_texture_rect_region(atlas, Rect2(Vector2.ONE * -size * 0.5, Vector2.ONE * size), src, tint)
	canvas.draw_set_transform(Vector2.ZERO)


func buff(id: String) -> void:
	if id in ["charge", "iron_wall", "whirl_mastery", "wave_mastery"]:
		emit(id, caster.global_position)
		bursts.back().buff = id


func emit(id: String, point: Vector2, impact := false, crit := false) -> void:
	if bursts.size() >= LIMIT:
		# 優先回收短暫火花，避免範圍技命中整群敵人時沖掉被動逐格動畫。
		var index := 0
		while index < bursts.size() and not bursts[index].buff.is_empty():
			index += 1
		bursts.remove_at(index if index < LIMIT else 0)
	var b := Burst.new()
	var slot := slot_for(id)
	var job := caster.job_index if caster else 0
	b.origin = to_local(point)
	b.color = UiStyle.STICKER if crit else Color(JOBS[job][slot].color)
	b.impact = impact
	b.strength = 1.45 if crit else 1.0
	bursts.append(b)
	queue_redraw()


func _physics_process(delta: float) -> void:
	if bursts.is_empty():
		return
	for i in range(bursts.size() - 1, -1, -1):
		bursts[i].age += delta
		if bursts[i].age >= LIFE:
			bursts.remove_at(i)
	queue_redraw()


func _draw() -> void:
	for b in bursts:
		if not b.buff.is_empty():
			battle_frame(self, b.buff, b.age / LIFE, to_local(caster.global_position), 142)
		particles(self, b.origin, b.color, b.age, b.impact, b.strength)


static func particles(canvas: CanvasItem, pos: Vector2, color: Color, age: float, impact: bool, strength: float, limit := 13) -> void:
	if age < 0 or age >= LIFE:
		return
	var t := age / LIFE
	var fade := 1.0 - t
	var force := strength * (1.0 if impact else 0.8)
	var hot := Color(color.lerp(Color.WHITE, 0.65), fade)
	halo(canvas, pos, (68.0 + 54.0 * t) * force, Color(color, fade * fade * (0.83 if impact else 0.37)))
	for j in mini(limit,13 if impact else 9):
		var dir := Vector2.from_angle(j * 2.4 + pos.x * 0.11)
		var p := pos + dir * (3.0 + t * (2.0 - t) * (22 + j * 13 % 36)) * force
		if impact and j % 2 == 0:
			p.y += (46 * t * t - 24 * t) * force
			var edge := dir.rotated(t * 7) * (5.8 * force * fade)
			var side := edge.orthogonal() * 0.52
			# The fading diamond is always a convex quad. Submit it directly even
			# when its last subpixel frame is too small for polygon triangulation.
			var ink := Color(color.darkened(0.35), fade)
			canvas.draw_primitive(PackedVector2Array([p + edge, p - side, p - edge, p + side]),
				PackedColorArray([ink, ink, ink, ink]), PackedVector2Array())
			canvas.draw_line(p + edge, p + side, hot, 1.5 * force, true)
		else:
			canvas.draw_line(p, p + dir * 15.0 * fade * force, hot, 2.6 * force * fade, true)
