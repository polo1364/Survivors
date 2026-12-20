class_name HeroView
extends Node2D
## Presentation clock only. Never drives skill cooldowns or collision.
var model := HeroMotion.new()
var action := "idle"
var elapsed := 0.0
var last := -1
var factor := 1.0
var pose_time := 0.0


func configure(job: int, tier: int, gender: String, height: float, bag: Inventory = null, demo := false) -> void:
	model.setup(job,tier,gender,bag,demo)
	factor = height/224.0
	last = -1
	queue_redraw()


func _process(dt: float) -> void:
	if not is_visible_in_tree() or not model.parts: return
	elapsed += dt
	var duration: float = HeroMotion.POSES[action].size()/HeroMotion.RATE[action]
	var time := fmod(elapsed,duration+(0.64 if action in ["attack","death"] else 0.0))
	var next := HeroMotion.index(action,time)
	if action=="attack" and time>=duration: next = -2
	if last!=next or int(time*60)!=int(pose_time*60):
		pose_time = time
		last = next
		queue_redraw()


func _draw() -> void:
	if not model.parts: return
	if last==-2: model.draw(self,"idle",elapsed,Vector2.ZERO,factor)
	elif last>=0 and HeroMotion.index(action,pose_time)==last:
		model.draw(self,action,pose_time,Vector2.ZERO,factor)
	else: model.frame(self,action,maxi(0,last),Vector2.ZERO,factor)
