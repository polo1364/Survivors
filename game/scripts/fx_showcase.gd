extends Control
## 純美術預覽，不建立戰鬥物件，也不修改玩家資料。
const Data = preload("res://scripts/field_guide_data.gd")
const DURATION := 0.6
var job := 0
var advanced := false
var gender := ""
var final_rank := false
var slot := 0
var elapsed := 0.0
var speed := 1.0
var paused := false
var _hero := HeroMotion.new()
var _sheet: Texture2D
var _title := UiStyle.outlined("", 31, UiStyle.STICKER)
var _subtitle := UiStyle.outlined("", 20)
var _count := UiStyle.outlined("", 17, UiStyle.MOSS)
var _buttons: Array[Button] = []
var _play := UiStyle.button("暫停", 18, UiStyle.MOSS)
var _slow := UiStyle.button("慢放", 18)
var _layout := Control.new()
var _stage := Control.new()


func _put(node: Control, x: int, y: int, w: int, h: int) -> void:
	node.position = Vector2(x,y)
	node.size = Vector2(w,h)
	_layout.add_child(node)


func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var shade := ColorRect.new()
	shade.color = Color("#061427ef")
	add_child(shade)
	shade.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	add_child(_layout)
	_layout.set_anchors_preset(PRESET_CENTER)
	_layout.position = (size - Vector2(1160, 620)) / 2
	_layout.size = Vector2(1160,620)
	_put(_title, 0, 3, 720, 48)
	_put(_subtitle, 20, 86, 660, 38)
	_put(_count, 550, 490, 145, 30)
	var back := UiStyle.button("返回　Esc", 17, UiStyle.MOSS)
	back.pressed.connect(queue_free)
	_put(back, 1010, 3, 150, 46)
	for step in [-1,1]:
		var arrow := UiStyle.button("上個職業" if step < 0 else "下個職業", 17)
		arrow.pressed.connect(turn.bind(step))
		_put(arrow, 734 if step < 0 else 870, 3, 124, 46)
	_stage.draw.connect(_paint)
	_put(_stage, 0, 126, 698, 360)
	_stage.show_behind_parent = true
	for i in 16:
		var button := UiStyle.button("", 17)
		button.pressed.connect(choose.bind(i))
		_buttons.append(button)
		if i == 0:
			_put(button, 734, 85, 426, 54)
		else:
			_put(button, 734 + (i-1)%3 * 146, 154 + floori((i-1)/3.0) * 78, 134, 65)
	_play.pressed.connect(toggle_play)
	_slow.pressed.connect(toggle_speed)
	_put(_play, 0, 558, 140, 48)
	_put(_slow, 154, 558, 140, 48)
	for step in [-1,1]:
		var button := UiStyle.button("上一格" if step < 0 else "下一格", 18)
		button.pressed.connect(scrub.bind(step))
		_put(button, 308 if step < 0 else 462, 558, 140, 48)
	_put(UiStyle.outlined("空白鍵 暫停　　← → 逐格　　純美術預覽", 17), 734, 562, 426, 40)
	turn(0)


func turn(step: int) -> void:
	var index := posmod(job + int(advanced) * 15 + step, 30)
	advanced = index >= 15
	if not advanced: final_rank = false
	if gender.is_empty(): gender = Jobs.saved_gender(self)
	job = index % 15
	var entry: Array = Data.PAGES[1][int(advanced)][2][job]
	_title.text = "%s　·　%s 技能特效" % [entry[0], "二轉" if advanced else "一轉"]
	if final_rank:
		var tiers: Array = Advancement.data.jobs[Advancement.cls(Jobs.IDS[job])].tiers
		_title.text = "%s　·　%s 技能特效" % [tiers[2],"三轉"]
	_hero.setup(job,2 if final_rank else int(advanced),gender,null,true)
	for i in _buttons.size():
		_buttons[i].text = SkillFx.info(job,i+1 if i>=13 else i).name
		_buttons[i].visible = i<10 or (i<13 and advanced) or final_rank
	choose(0)


func choose(index: int) -> void:
	slot = 13 if index == 0 and advanced else index+1 if index>=13 else index
	var info: Dictionary = SkillFx.info(job,slot)
	_sheet = SkillFx.sheet(job, slot)
	_subtitle.text = "%s　 /　%s" % [info.name, info.group]
	_subtitle.add_theme_color_override("font_color", Color(info.color).lerp(Color.WHITE,0.42))
	for i in _buttons.size():
		var base := UiStyle.MOSS if i >= 10 else UiStyle.PAPER
		UiStyle.tint_button(_buttons[i], UiStyle.AMBER if i == index else base)
		UiStyle.fit(_buttons[i], 134 if i else 426, 17)
	elapsed = 0
	paused = false
	_play.text = "暫停"
	_stage.queue_redraw()


func toggle_play() -> void:
	paused = not paused
	_play.text = "播放" if paused else "暫停"


func toggle_speed() -> void:
	speed = 0.25 if speed == 1.0 else 1.0
	_slow.text = "正常速度" if speed < 1 else "慢放"


func scrub(step: int) -> void:
	if not paused:
		toggle_play()
	var index := mini(11, floori(elapsed / DURATION * 12))
	elapsed = (posmod(index + step, 12) + 0.5) * DURATION / 12
	_stage.queue_redraw()


func _input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed:
		return
	match event.keycode:
		KEY_ESCAPE: queue_free()
		KEY_SPACE:
			if not event.echo:
				toggle_play()
		KEY_LEFT: scrub(-1)
		KEY_RIGHT: scrub(1)
		_: return
	get_viewport().set_input_as_handled()


func _process(delta: float) -> void:
	if not paused:
		elapsed = fmod(elapsed + delta * speed, DURATION + 0.36)
		_stage.queue_redraw()


func _paint() -> void:
	var info: Dictionary = SkillFx.info(job,slot)
	var color := Color(info.color)
	var mode: String = info.mode
	var t := elapsed / DURATION
	var origin := Vector2(146,180)
	var target := Vector2(518,180)
	var pos := origin
	var width := 260.0
	var impact_time := 0.22
	match mode:
		"self", "area":
			origin.x = 344 if mode == "self" else 290
			pos = origin
			width = 342
			target.x = 421
		"summon":
			pos = origin + Vector2(98,-62)
			width = 190
			impact_time = 0.44
		"travel":
			pos = origin.lerp(target, minf(t * 1.28, 1.0))
			if job == 14 and slot == 4:
				pos.y -= sin(PI * minf(t * 1.28, 1.0)) * 82
			impact_time = 0.46
			width = 204
		"target":
			pos = target
			width = 326
		"melee":
			origin.x = 220
			target.x = 422
			pos.x = 363
			width = 310
	# Sky attacks land on the target, not halfway between the caster and the target.
	if job==0 and slot==15 or job==9 and slot==14:
		pos = target - Vector2(0, 92 + 135 * pow(maxf(0.0, 1.0 - 2.0*t), 2))
		width = 222
		impact_time = DURATION * 0.5
	var age := elapsed - impact_time
	var hit := age >= 0 and age < 0.16
	_stage.draw_style_box(UiStyle.box(Color("#10283e"), 22, 2, UiStyle.MOSS), Rect2(0,-54,698,458))
	for j in 7:
		_stage.draw_line(Vector2(16,205+j*22),Vector2(682,205+j*22),Color("#214259"),1)
	for j in 12:
		_stage.draw_line(Vector2(349+(j-5.5)*32,205),Vector2(349+(j-5.5)*59,337),Color("#214259"),1)
	SkillFx.halo(_stage, Vector2(350,180), 540, Color(color,0.14))
	_hero.draw(_stage,"attack" if t<0.74 else "idle",elapsed*0.75,origin+Vector2(0,74),0.65)
	if mode != "self":
		_stage.draw_set_transform(target + Vector2(12 if hit else 0,0))
		SpriteLibrary.draw_frame(_stage,"mossball","hurt" if hit else "move",0,52,94,true)
		_stage.draw_set_transform(Vector2.ZERO)
	if mode == "summon" and elapsed > 0.18 and age < 0:
		var bolt := pos.lerp(target, (elapsed - 0.18) / (impact_time - 0.18))
		SkillFx.halo(_stage, bolt, 62, color)
		_stage.draw_line(bolt - (target-pos).normalized() * 50,bolt,color,5,true)
		_stage.draw_circle(bolt,5,Color.WHITE)
	if t < 1:
		SkillFx.frame(_stage,_sheet,color,t,pos,width)
	SkillFx.particles(_stage,origin,color,elapsed,false,1.8)
	if mode != "self":
		SkillFx.particles(_stage,target,color,age,true,1.95)
	for j in 12:
		_stage.draw_rect(Rect2(22+j*42,373,36,6),color if j <= int(t*12) else UiStyle.BAR_BACK)
	_count.text = "第 %02d / 12 格" % mini(12,int(t*12)+1)
