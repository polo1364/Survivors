class_name AdvancedBattle
extends Node2D
## Godot owns input, presentation and the single character save. BattleLink owns the live simulation.
var save: SaveStore
var player: Player
var stage: StageData
var link := BattleLink.new()
var aura := BattleEffects.new()
var objects := Node2D.new()
var gems := Node2D.new()
var gem_shapes: Array[PackedVector2Array] = []
var gem_colors: Array[PackedColorArray] = []
var gem_indices := PackedInt32Array()
var loot_art := {}
var hits := Node2D.new()
var pet := Sprite2D.new()
var under := BattleEffects.new()
var above := BattleEffects.new()
var front := BattleEffects.new()
var flash := ColorRect.new()
var state := {}
var mobs: Array[Enemy] = []
var crowd := Node2D.new()
var walk_bands: Array[Node2D] = []
var band_starts := PackedInt32Array()
var walk_atlas: Array[int] = []
var walk_sheet: ImageTexture
var walk_textures := {}
var walk_rows := []
var walk_kinds := []
var layer := CanvasLayer.new()
var journal := preload("res://scripts/battle_hud.gd").new()
var banner := UiStyle.outlined("",22,UiStyle.STICKER)
var menu := ColorRect.new()
var paused := false
var dealing := false
var first_tick_frame := -1
var web_ticks := 0
var web_tick_dt := 0.0
var previous_textures := {}
var job := 0
var sheets := {}
var skill_icons := {}
var hues := {}
var settled := false
var result_card: ResultCard
var banishing := false
var picks := VBoxContainer.new()   # 隨機選卡時，在技能欄上方跳出這次拿到什麼
var choices: Array[UpgradeCard] = []
var card_center := CenterContainer.new()
var card_level := UiStyle.outlined("",41,Color.WHITE,5)
var card_heading := UiStyle.outlined("",21,UiStyle.PAPER,4)
var card_hint := UiStyle.outlined("",16,UiStyle.PAPER,4)
var card_strip := HBoxContainer.new()
var card_row := HBoxContainer.new()
var card_buttons := HBoxContainer.new()
var card_fades: Array[Tween] = []
var selected := 0


func _ready() -> void:
	if OS.has_feature("web"):
		# Battle-only drops and choice icons should not accumulate across trips.
		previous_textures = SpriteLibrary._textures
		SpriteLibrary._textures = previous_textures.duplicate()
	save = get_node("/root/SaveData")
	player = get_parent().player
	job = player.job_index
	get_node("/root/Sounds").prepare(job)
	# A single hit can drop several items and open a deal in the same frame.
	for item in ["magnet","gold","chest","rage","haste"]:
		SpriteLibrary.texture(RunItems.icon(item))
	for file in ResourceLoader.list_directory("res://assets/sprites/battle/"):
		if file.begins_with("item_") and file.ends_with(".webp"):
			SpriteLibrary.texture("battle/"+file)
	# Load only this job's atlases before the first cast, shared across layers.
	for slot in 17:
		sheets[slot] = SkillFx.sheet(job,slot)
		skill_icons[slot] = SpriteLibrary.texture("fx:%d:%d"%[job,slot])
		hues[slot] = Color(SkillFx.info(job,slot).color)
	# 進化天賦的招有自己的圖示（17 以後），沒有對應的特效圖集。
	for branch: Dictionary in (TalentGrowth.branches(Jobs.IDS[job]) if TalentGrowth.on(Jobs.IDS[job]) else []):
		for s: Dictionary in branch.skills:
			for art: Dictionary in [s]+s.steps:
				if not skill_icons.has(int(art.slot)): skill_icons[int(art.slot)] = SpriteLibrary.texture("fx:%d:%d"%[job,int(art.slot)])
	for surface in [under,aura,above,front]:
		surface.sheets = sheets
	player.snapshot_control = true
	player.show_status = false
	player.advanced = Advancement.rank(save)>0
	y_sort_enabled = true
	crowd.z_index = -1
	crowd.draw.connect(draw_crowd_shadows)
	add_child(crowd)
	objects.z_index = -2
	objects.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	objects.draw.connect(draw_objects)
	add_child(objects)
	gems.show_behind_parent = true
	gems.draw.connect(draw_gems)
	objects.add_child(gems)
	# Put combat art above enemies but below the equipped character.
	player.z_index = 6
	aura.z_as_relative = false
	aura.z_index = 3
	hits.z_index = 5
	hits.draw.connect(draw_hits)
	add_child(hits)
	pet.show_behind_parent = true
	player.add_child(pet)
	player.add_child(aura)
	aura.hero = player
	aura.font = banner.get_theme_font("font")
	under.z_index = -4
	above.z_index = 4
	front.z_index = 7   # 轉到角色前面的盾板
	for surface in [under,above,front]:
		surface.hero = player
		surface.font = banner.get_theme_font("font")
		add_child(surface)
	layer.layer = 6
	add_child(layer)
	flash.mouse_filter = Control.MOUSE_FILTER_IGNORE
	flash.set_anchors_preset(Control.PRESET_FULL_RECT)
	layer.add_child(flash)
	journal.battle = self
	layer.add_child(journal)
	banner.set_anchors_preset(Control.PRESET_CENTER_TOP)
	banner.offset_top = 142
	banner.offset_left = -270
	banner.custom_minimum_size.x = 540
	banner.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	layer.add_child(banner)
	picks.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM)
	picks.offset_bottom = -104
	picks.grow_horizontal = Control.GROW_DIRECTION_BOTH
	picks.grow_vertical = Control.GROW_DIRECTION_BEGIN
	picks.mouse_filter = Control.MOUSE_FILTER_IGNORE
	picks.add_theme_constant_override("separation",6)
	layer.add_child(picks)
	menu.color = Color("#0a100ce0")
	menu.set_anchors_preset(Control.PRESET_FULL_RECT)
	menu.hide()
	layer.add_child(menu)
	prepare_cards()
	var edge := SafeArea.new()
	layer.add_child(edge)
	journal.sound_button.reparent(edge,false)
	journal.music_button.reparent(edge,false)
	step(Advancement.request(save))
	save.pending_trial = ""


func _exit_tree() -> void:
	if OS.has_feature("web"):
		SpriteLibrary._textures = previous_textures
		BattleEffects.filtered.clear()
		var page := JavaScriptBridge.get_interface("window")
		if page.rpgEndBattle!=null: page.rpgEndBattle()
	link.close()


func _physics_process(dt: float) -> void:
	if paused or state.get("mode")!="play": return
	# Time spent loading or deciding on a card is not combat time.
	if first_tick_frame < 0:
		first_tick_frame = Engine.get_process_frames()
	elif first_tick_frame == Engine.get_process_frames():
		return
	if OS.has_feature("web"):
		web_ticks += 1
		web_tick_dt = dt
	else:
		advance_battle(dt,1)


# Web can run several physics ticks before one draw. Only transfer and apply
# the final scene, while the battle engine still simulates each fixed tick.
func _process(_delta: float) -> void:
	if web_ticks==0: return
	var ticks := web_ticks
	web_ticks = 0
	if not paused and state.get("mode")=="play":
		advance_battle(web_tick_dt,ticks)


func advance_battle(dt: float, ticks: int) -> void:
	var axis := Input.get_vector("move_left","move_right","move_up","move_down")
	if not player.pad.axis.is_zero_approx(): axis = player.pad.axis
	if axis.is_zero_approx(): axis = Gamepad.dpad()
	var request := {"dt":dt*journal.speed,"mergeDrops":journal.merge,"minQ":journal.quality,"x":axis.x,"y":axis.y}
	if ticks>1: request.ticks = ticks
	if player.move_target!=null:
		if player._mouse_held and Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT): player.set_move_target(player.get_global_mouse_position())
		request.target = {"x":player.move_target.x,"y":player.move_target.y}
		if not axis.is_zero_approx() or player.position.distance_to(player.move_target)<6: player.clear_move_target()
	step(request)


func _notification(what: int) -> void:
	if what in [NOTIFICATION_APPLICATION_PAUSED,NOTIFICATION_APPLICATION_FOCUS_OUT,NOTIFICATION_WM_CLOSE_REQUEST] and not paused and state.get("mode")=="play":
		toggle()


func toggle() -> void:
	if state.get("mode")!="play": return
	paused = not paused
	if paused: step({"save":true})
	else: menu.hide()


func _input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo: return
	if event.keycode==KEY_M: journal.toggle_sound()
	if result_card!=null:
		if event.keycode in [KEY_SPACE,KEY_ENTER]: result_card.leave.emit()
		return
	if event.keycode==KEY_ESCAPE: toggle()
	if dealing or state.get("mode")!="cards": return
	match event.keycode:
		KEY_1,KEY_2,KEY_3,KEY_4: pick_card(event.keycode-KEY_1)
		KEY_LEFT,KEY_A: highlight(selected-1)
		KEY_RIGHT,KEY_D: highlight(selected+1)
		KEY_ENTER,KEY_SPACE: pick_card(selected)
		KEY_Q:
			if state.levelPick and not banishing: step({"action":"skip"})
		KEY_R:
			if state.rerolls>0: step({"action":"reroll"})
		KEY_X:
			if state.levelPick and state.banishes>0: toggle_banish()
		KEY_E:
			if not state.startPick and not banishing: step({auto_key():true})
		KEY_ESCAPE:
			if banishing: toggle_banish()


func highlight(index: int) -> void:
	if choices.is_empty(): return
	selected = posmod(index,choices.size())
	for i in choices.size(): choices[i].set_selected(i==selected)


# Keep the card controls in the tree so successive levels only replace their data.
func prepare_cards() -> void:
	menu.add_child(card_center)
	menu.visibility_changed.connect(show_audio_buttons)
	card_center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation",10)
	card_center.add_child(column)
	card_level.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	card_heading.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	column.add_child(card_level)
	column.add_child(card_heading)
	card_strip.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	card_strip.alignment = BoxContainer.ALIGNMENT_CENTER
	card_strip.add_theme_constant_override("separation",8)
	column.add_child(card_strip)
	var spacing := Control.new()
	spacing.custom_minimum_size.y = 8
	column.add_child(spacing)
	column.add_child(card_row)
	card_row.alignment = BoxContainer.ALIGNMENT_CENTER
	card_row.add_theme_constant_override("separation",22)
	for i in 3: add_card()
	card_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	card_hint.custom_minimum_size.y = 40
	card_hint.vertical_alignment = VERTICAL_ALIGNMENT_BOTTOM
	column.add_child(card_hint)
	card_buttons.alignment = BoxContainer.ALIGNMENT_CENTER
	card_buttons.add_theme_constant_override("separation",16)
	column.add_child(card_buttons)


func add_card() -> void:
	var index := card_row.get_child_count()
	var card := UpgradeCard.new()
	card.chosen.connect(pick_card.bind(index))
	card.hovered.connect(highlight.bind(index))
	card_row.add_child(card)


func deal(title: String) -> void:
	card_heading.text = tr("選一張卡片" if title=="選擇卡片" else "點一張卡，這一局不再出現" if title=="排除" else title)
	if title=="選擇卡片" and state.choices.any(func(row: Array): return row[5]=="突破"):
		card_heading.text = tr("技能突破！選一種新打法" if state.levelPick else "道具突破！選一種新效果")
	card_hint.text = tr("十字鍵選卡片，按 %s 確認")%Gamepad.key("A","") if Gamepad.on() else "" if DisplayServer.is_touchscreen_available() else tr("按 %s 直接選，或用 ← → 移動、空白鍵確認")%" ".join(range(1,state.choices.size()+1).map(func(n: int): return str(n)))
	card_level.visible = state.levelPick
	card_strip.visible = state.levelPick
	if state.levelPick:
		card_level.text = tr("升到 Lv %d！")%state.level
		var count: int = journal.data.bar.size()
		if card_strip.get_child_count()!=count+1:
			for child in card_strip.get_children():
				card_strip.remove_child(child)
				child.queue_free()
			for index in count:
				var icon := TextureRect.new()
				icon.mouse_filter = Control.MOUSE_FILTER_STOP
				icon.set_meta("hint_sheet",journal.skill_hint.bind(index))
				icon.set_meta("selection_slot",true)
				icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
				icon.custom_minimum_size = Vector2(44,44)
				card_strip.add_child(icon)
			card_strip.add_child(UiStyle.outlined(tr("技能欄")+" %d/4"%(count-1),17,UiStyle.PAPER,3))
		for index in count:
			card_strip.get_child(index).texture = journal.bar_icon(journal.data.bar[index])
	for tween in card_fades: tween.kill()
	card_fades.clear()
	# A fused suffix can deal a fourth card, and a nearly maxed build fewer than three.
	while card_row.get_child_count()<state.choices.size(): add_card()
	for i in card_row.get_child_count(): card_row.get_child(i).visible = i<state.choices.size()
	for i in state.choices.size():
		var data: Array = state.choices[i]
		var card := card_row.get_child(i) as UpgradeCard
		var tags := PackedStringArray()
		for k in [9,10]:
			if data[k]!="": tags.append(tr(data[k]))
		var desc := card_text(data[2])
		var more := card_text(data[3])
		var hits := ""
		if data[12].size()==3:
			var was := int(data[12][1])
			var now := int(data[12][2])
			hits = tr("一次最多打 %d 隻")%now if was in [0,now] else tr("一次最多打 %d → %d 隻")%[was,now]
			if data[12][0]!="": hits = tr(data[12][0])+"  "+hits
		var combos := []
		if data.size()>13:
			for row: Array in data[13]:
				var slot := int(row[0])
				var words := card_text(row[2])
				if slot==-2: words = tr("搭配中：%s" if row[3] else "還缺：%s")%words
				combos.append({"texture":skill_icons.get(slot) if slot>=0 else SpriteLibrary.texture("battle/"+str(row[1])),"text":words,"on":row[3]})
		var file := str(data[7])
		var icon := "battle/"+file if not file.is_empty() and file==file.get_file() else ""
		if data.size()>11 and int(data[11]) in range(17):
			icon = "fx:%d:%d"%[job,int(data[11])]
		var color := Color.from_string(data[6],UiStyle.MOSS) if str(data[6]).begins_with("#") else UiStyle.MOSS
		card.setup(i,{"category":tr(data[5]),"tags":" · ".join(tags),"title":card_text(data[0]),"subtitle":tr(data[1]),"desc":desc,"more":more,"cost":str(data[3]).begins_with("代價"),"hits":hits,"combos":combos,
			"icon":icon,"texture":skill_icons.get(int(data[11])) if data.size()>11 else null,
			"color":Color("#4f8a2c") if data[8] else color,"ultimate":str(data[6]).begins_with("linear-gradient")})
		if banishing and not data[4]: card.modulate.a = 0.45
		choices.append(card)
		card.modulate.a = 0
		var fade := card.create_tween()
		card_fades.append(fade)
		fade.tween_property(card,"modulate:a",0.45 if banishing and not data[4] else 1.0,0.18).set_delay(i*0.07)
	highlight(0)


# 一張卡可以有好幾行強化，翻譯要一行一行查。
func card_text(text: String) -> String:
	if LocaleText.current==null: return text
	return "\n".join(Array(text.split("\n")).map(LocaleText.current.tip_text))


func pick_card(index: int) -> void:
	if dealing or state.get("mode")!="cards" or index>=state.choices.size() or (banishing and not state.choices[index][4]): return
	var action := "banish" if banishing else "pick"
	banishing = false
	step({"action":action,"index":index})


func toggle_banish() -> void:
	banishing = not banishing
	step({})


func step(request: Dictionary) -> void:
	if settled: return
	if not request.is_empty(): banishing = false
	var result := link.exchange(request)
	if result.has("error"):
		paused = true
		state = {"mode":"error"}
		push_error(str(result))
		display("無法載入戰局",["回標題畫面"],[home])
		return
	for cue in result.get("priorAudio",[]):
		get_node("/root/Sounds").combat(cue,job)
	get_node("/root/Sounds").combat(result,job)
	if result.has("finale"): get_node("/root/Music").want("boss" if result.finale else "stage")
	if result.mode=="cards" and state.get("mode")!="cards":
		get_node("/root/Sounds").play("levelup" if result.levelPick or result.startPick else "chest")
	if state.get("mode")=="cards" and result.mode=="play": first_tick_frame = -1
	state = result
	if stage==null:
		stage = StageData.new(int(state.stage))
		get_parent().get_node("Ground").texture_file = "battle/"+state.ground if state.has("trial") else stage.ground
		player.terrain.visible = not state.has("trial")
		if player.terrain.visible:
			player.terrain.prepare(Vector2(state.x,state.y),player.get_node("Camera2D").zoom)
			player.terrain.scenery_changed.connect(update_walk_bands)
		for kind in stage.kinds:
			var def := stage.definition(kind)
			if def.has("art"):
				SpriteLibrary.texture(def.art)
			else:
				for anim in SpriteLibrary.ANIMS[def.sprite].values():
					SpriteLibrary.texture(anim.file)
		prepare_walk_sheet()
		for file in ["pickup_potion.png"]+["chest","gold","magnet","rage","haste","guard"].map(RunItems.icon): SpriteLibrary.sticker(file)
	if state.has("run"):
		save.legacy.run = state.run
		if not save.save_file():
			paused = true
			display("存檔失敗",["繼續"],[toggle])
			return
	draw_state(request.get("dt",0.0)*result.get("ticks",1))
	if state.has("picked"): show_picks(state.picked)
	if state.mode=="over":
		if player.is_dead:
			paused = true
			await get_tree().create_timer(0.6,false).timeout
			if not is_inside_tree() or settled: return
		finish()
	elif state.mode=="cards":
		# The simulation is already stopped. Present the hit before laying out the deal.
		if request.has("dt"):
			dealing = true
			await RenderingServer.frame_post_draw
			await get_tree().process_frame
			dealing = false
		var options := []
		var actions := []
		if state.rerolls>0:
			options.append(tr("重抽")+" (%s) ×%d"%[Gamepad.key("X","R"),state.rerolls])
			actions.append(step.bind({"action":"reroll"}))
		if state.levelPick:
			if state.banishes>0:
				options.append("取消" if banishing else tr("排除")+" (%s) ×%d"%[Gamepad.key("Y","X"),state.banishes])
				actions.append(toggle_banish)
			options.append(tr("跳過")+" (%s) · HP +10%%"%Gamepad.key("LB","Q"))
			actions.append(step.bind({"action":"skip"}))
		if not state.startPick and not banishing:
			options.append(tr("之後升級都隨機" if state.levelPick else "之後寶箱都隨機")+" (%s)"%Gamepad.key("RB","E"))
			actions.append(step.bind({auto_key():true}))
		display("排除" if banishing else "選擇卡片" if state.levelPick else "選一招開局，點過天賦的招升級時會優先出現" if state.startPick else "寶箱獎勵",options,actions)
	elif paused and state.has("trial"):
		display("暫停",["繼續",auto_label("autoLevel"),auto_label("autoChest"),"撤退回城鎮"],[toggle,toggle_auto.bind("autoLevel"),toggle_auto.bind("autoChest"),step.bind({"action":"leave"})])
	elif paused:
		display("暫停",["繼續",auto_label("autoLevel"),auto_label("autoChest"),"儲存並回標題","撤退回城鎮"],[toggle,toggle_auto.bind("autoLevel"),toggle_auto.bind("autoChest"),home,step.bind({"action":"leave"})])
	else: menu.hide()


# 升級和寶箱的隨機選卡各自開關。
func auto_key() -> String:
	return "autoLevel" if state.levelPick else "autoChest"


func auto_label(key: String) -> String:
	if key=="autoLevel": return "升級隨機選卡：開" if state[key] else "升級隨機選卡：關"
	return "寶箱隨機選卡：開" if state[key] else "寶箱隨機選卡：關"


func toggle_auto(key: String) -> void:
	step({key:not state[key],"save":true})


# 隨機選到的卡：圖示、名字、升到幾級，兩秒多就消失，最多留三張。
func show_picks(list: Array) -> void:
	get_node("/root/Sounds").play("levelup")
	for data: Array in list:
		while picks.get_child_count()>=3:
			var old := picks.get_child(0)
			picks.remove_child(old)
			old.queue_free()
		var note := UiStyle.panel(UiStyle.PAPER,12,3)
		note.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		note.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation",10)
		note.add_child(row)
		var icon := TextureRect.new()
		icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		icon.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		icon.custom_minimum_size = Vector2(34,34)
		icon.texture = skill_icons.get(int(data[3])) if data[3]>=0 else SpriteLibrary.texture("battle/"+str(data[2])) if data[2]!="" else null
		row.add_child(icon)
		row.add_child(UiStyle.label(card_text(data[0]),18,UiStyle.INK))
		if data[1]!="": row.add_child(UiStyle.label(tr(data[1]),16,UiStyle.TEXT_SOFT))
		picks.add_child(note)
		var fade := note.create_tween()
		fade.tween_interval(2.2)
		fade.tween_property(note,"modulate:a",0.0,0.3)
		fade.tween_callback(note.queue_free)


func home() -> void:
	get_tree().change_scene_to_file("res://scenes/title.tscn")


func display(title: String, options: Array, actions: Array) -> void:
	player.pad.cancel()
	player.clear_move_target()
	for child in menu.get_children():
		if child==card_center: continue
		menu.remove_child(child)
		child.queue_free()
	card_center.visible = state.mode=="cards"
	choices.clear()
	var controls: Container
	if card_center.visible:
		deal(title)
		controls = card_buttons
		for child in controls.get_children():
			controls.remove_child(child)
			child.queue_free()
	else:
		var center := CenterContainer.new()
		center.set_anchors_preset(Control.PRESET_FULL_RECT)
		menu.add_child(center)
		var board := UiStyle.panel(UiStyle.PAPER,16,7)
		center.add_child(board)
		controls = VBoxContainer.new()
		controls.add_theme_constant_override("separation",10)
		board.add_child(controls)
		var heading := UiStyle.label(title,24,UiStyle.INK)
		heading.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		controls.add_child(heading)
	for i in options.size():
		var b := UiStyle.button(options[i],19,UiStyle.PAPER if state.mode=="cards" else UiStyle.MOSS if i==0 else UiStyle.PAPER_DARK,Vector2(232 if state.mode=="cards" else 420,48))
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		b.pressed.connect(actions[i])
		controls.add_child(b)
	menu.show()
	show_audio_buttons()


## 選卡時下面那排按鈕會壓到音效和音樂，先收起來，選完再出現。
func show_audio_buttons() -> void:
	var free: bool = not (menu.visible and card_center.visible and card_buttons.get_child_count()>0)
	journal.sound_button.visible = free
	journal.music_button.visible = free


func finish() -> void:
	settled = true
	if state.has("trial"):
		if state.won:
			save.legacy.star = state.trial
			if not save.save_file():
				display("存檔失敗",["重試"],[finish])
				return
		show_result({},[])
		return
	var drops := []
	for item in state.got.equips:
		if item is Dictionary and LegacyIds.GEAR.has(item.get("base")):
			drops.append(LegacySave.equipment(item))
	for id in state.got.cards:
		if LegacyIds.CARDS.has(id): drops.append({"type":"card","id":LegacyIds.CARDS[id]})
	for id in state.got.eggs:
		if LegacyIds.PETS.has(id): drops.append({"type":"egg","id":LegacyIds.PETS[id]})
	if state.got.stones>0: drops.append({"type":"stone","id":"通用","count":int(state.got.stones)})
	save.legacy.erase("run")
	Achievements.battle(state)
	var summary := save.settle_run(save.selected_job,int(state.kills),state.t,int(state.stage),state.won,int(state.gold),drops,state.expRate,int(state.get("tier",0)))
	if not summary.saved:
		display("存檔失敗",["重試"],[retry_save])
		return
	show_result(summary,drops)


func show_result(summary: Dictionary, drops: Array) -> void:
	player.pad.cancel()
	player.clear_move_target()
	for child in menu.get_children():
		if child==card_center: continue
		menu.remove_child(child)
		child.queue_free()
	card_center.hide()
	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	menu.add_child(center)
	result_card = ResultCard.new()
	var outcome := "通關" if state.won else "你倒下了" if player.is_dead else "撤退"
	# 試煉時間到也算失敗，不一定是倒下。
	if state.has("trial"): outcome = "試煉通過" if state.won else "試煉失敗"
	result_card.setup(self,outcome,summary,drops)
	result_card.retry.connect(retry_trial,CONNECT_ONE_SHOT)
	result_card.leave.connect(get_parent().return_to_town,CONNECT_ONE_SHOT)
	center.add_child(result_card)
	menu.show()
	result_card.modulate.a = 0
	create_tween().tween_property(result_card,"modulate:a",1.0,0.2)


func retry_trial() -> void:
	save.pending_trial = state.trial
	get_tree().change_scene_to_file("res://scenes/main.tscn")


func retry_save() -> void:
	if save.save_file(): get_parent().return_to_town()


func draw_state(dt: float) -> void:
	# Dense packs should not hide ground warnings. Keep the hero and shots in front.
	var dense: bool = state.mobs.size()+(state.crowd[1].size() if state.has("crowd") else 0)>=100
	under.dense = dense
	aura.dense = dense
	above.dense = dense
	under.z_index = 2 if dense else -4
	under.modulate.a = 0.84 if dense else 1.0
	aura.modulate.a = 0.72 if dense else 1.0
	under.present(state.visuals.ground)
	above.present(state.visuals.above)
	front.present(state.visuals.get("front",[]))
	flash.color = Color(1,0.97,0.86,clampf(state.visuals.flash,0,0.14))
	var shake: float = state.visuals.shake
	player.get_node("Camera2D").offset = Vector2(randf_range(-shake,shake),randf_range(-shake,shake)) if shake>0 else Vector2.ZERO
	if not state.hasTarget and player.move_target!=null: player.clear_move_target()
	player.position = Vector2(state.x,state.y)
	aura.position = -player.position
	aura.present(state.visuals.hero)
	pet.visible = state.pet!=null and save.inventory.active!=""
	if pet.visible:
		pet.position = Vector2(state.pet.x,state.pet.y)
		pet.texture = LootData.icon({"type":"pet","id":save.inventory.active})
		# 進化一次大一圈。
		pet.scale = Vector2(44,44)*(1+0.16*save.inventory.evolution.get(save.inventory.active,0))/pet.texture.get_size() if pet.texture else Vector2.ONE
	player.facing_left = state.face<0
	player.is_dead = state.pose=="death"
	player.modulate = Color(1.6,0.76,0.76) if state.pose=="hurt" else Color(1,1,1,0.78 if state.blink else 1.0)
	var pose: String = state.pose
	var elapsed: float = state.get("attackTime",0.0)
	# Some independent skill timers fire without resetting the basic attack.
	if pose in ["idle","move"]:
		for motion in state.get("motion",[]):
			if SkillFx.info(job,int(motion[0])).mode in ["melee","travel","target"]:
				pose = "attack"
				elapsed = motion[1]/3.0
				break
	player.anim.play(pose)
	player.anim.advance(dt)
	if pose=="attack": player.anim.time = elapsed
	player.queue_redraw()
	journal.update_state(state)
	banner.text = tr(str(state.banner))
	if state.has("trial"):
		banner.text = LocaleText.objective(state.objective)
	walk_rows = []
	if state.has("crowd"):
		walk_rows = state.crowd[1]
		walk_kinds = state.crowd[0]
		for key in walk_kinds:
			if walk_textures.has(key): continue
			var kind: String = LegacyIds.CARDS.get("molter" if key=="molter_larva" else key,stage.kinds[0])
			if not kind in stage.kinds: kind = stage.kinds[0]
			walk_textures[key] = clampi(stage.kinds.find(kind),0,5)
	crowd.queue_redraw()
	update_walk_bands()
	for i in maxi(mobs.size(),state.mobs.size()):
		if i>=state.mobs.size():
			mobs[i].hide()
			continue
		var row: Array = state.mobs[i]
		var star: String = row[0] if row[0] in ["star_lion","star_twin","star_hunter"] else ""
		var kind: String = LegacyIds.CARDS.get("molter" if row[0]=="molter_larva" else row[0],stage.kinds[0])
		if not kind in stage.kinds: kind = stage.kinds[0]
		if star!="": kind = stage.kinds[6]
		if i>=mobs.size():
			var fresh := Enemy.new()
			add_child(fresh)
			mobs.append(fresh)
			fresh.hide()
		var enemy := mobs[i]
		var changed := not enemy.visible or enemy.kind!=kind or enemy.trial_sprite!=star or enemy.is_elite!=bool(row[5])
		if changed:
			enemy.trial_sprite = star
			enemy.setup(kind,state.t,bool(row[5]),stage.definition(kind))
			enemy.show()
		enemy.position = Vector2(row[1],row[2])
		# Movement only changes the transform. Retain the draw list between sprite frames.
		var action: String = row[6]
		var key := enemy.anim.character
		var actions: Dictionary = SpriteLibrary.ANIMS[key]
		if not actions.has(action): action = "move"
		var info: Dictionary = actions[action]
		var frame := int(float(row[7])*float(info.fps))
		frame = frame%int(info.frames) if info.loop else mini(frame,int(info.frames)-1)
		var redraw: bool = (changed or enemy.anim.action!=action or enemy.anim.frame()!=frame
			or enemy.facing_left!=row[8] or enemy.burrowed!=row[9] or enemy.radius!=row[12]
			or enemy.hp!=row[3] or enemy.max_hp!=row[4] or enemy.dying or row[6]=="death"
			or row[10]>=0 or enemy.fuse_left>=0)
		enemy.modulate = Color(1.6,1.3,1.1) if row[11] and row[6]!="death" else Color.WHITE
		if not redraw: continue
		enemy.hp = row[3]
		enemy.max_hp = row[4]
		enemy.facing_left = row[8]
		enemy.burrowed = row[9]
		enemy.radius = row[12]
		enemy.dying = row[6]=="death"
		enemy.fuse_left = maxf(0,GameData.BOMBER_FUSE_TIME-row[10]) if row[10]>=0 else -1
		enemy.anim.play(action,true)
		enemy.anim.advance(row[7])
		enemy.queue_redraw()
	gems.queue_redraw()
	objects.queue_redraw()
	hits.queue_redraw()


# The simulation sends walkers in foot-Y order. Split only at scenery bases so
# the normal Y sort can place a tall prop between two groups of walkers.
# One texture for the six ordinary walk cycles, still sorted by feet and scenery.
func prepare_walk_sheet() -> void:
	var sheet := Image.create(1536,1536,false,Image.FORMAT_RGBA8)
	for i in 6:
		var def := stage.definition(stage.kinds[i])
		var file: String = def.art if def.has("art") else SpriteLibrary.anim_info(def.sprite,"move").file
		var image := SpriteLibrary.texture(file).get_image()
		if image.is_compressed(): image.decompress()
		image.convert(Image.FORMAT_RGBA8)
		sheet.blit_rect(image,Rect2i(0,0,1024,256),Vector2i(0,256*i))
		if stage.number==1:
			var hurt := SpriteLibrary.texture(SpriteLibrary.anim_info(def.sprite,"hurt").file).get_image()
			if hurt.is_compressed(): hurt.decompress()
			hurt.convert(Image.FORMAT_RGBA8)
			sheet.blit_rect(hurt,Rect2i(0,0,512,256),Vector2i(1024,256*i))
	walk_sheet = ImageTexture.create_from_image(sheet)


func update_walk_bands() -> void:
	walk_atlas.clear()
	for key in walk_kinds: walk_atlas.append(walk_textures[key])
	var bases := PackedFloat32Array()
	if player.terrain.visible and not walk_rows.is_empty():
		for prop in player.terrain.tall_art:
			if prop.visible: bases.append(prop.position.y)
	bases.sort()
	band_starts.clear()
	var next := 0
	for i in walk_rows.size():
		var y := float(walk_rows[i][1])/16.0
		if i>0 and (next==bases.size() or y<bases[next]): continue
		while next<bases.size() and y>=bases[next]: next += 1
		var index := band_starts.size()
		if index==walk_bands.size():
			var layer := Node2D.new()
			layer.draw.connect(draw_walk_band.bind(index))
			walk_bands.append(layer)
			add_child(layer)
		band_starts.append(i)
		walk_bands[index].position.y = y
		walk_bands[index].show()
		walk_bands[index].queue_redraw()
	for i in range(band_starts.size(),walk_bands.size()): walk_bands[i].hide()
	band_starts.append(walk_rows.size())


func draw_crowd_shadows() -> void:
	if walk_rows.size()>=300: return
	var shade := Enemy.shadow_texture()
	for row in walk_rows:
		var p := Vector2(row[0],row[1])/16.0
		var r: float = row[3]
		crowd.draw_texture_rect(shade,Rect2(p.x-r*1.2,p.y-r*0.04,r*2.4,r*1.08),false,Color(15/255.0,25/255.0,10/255.0,0.35))


func draw_walk_band(index: int) -> void:
	if index+1>=band_starts.size(): return
	var layer := walk_bands[index]
	for i in range(band_starts[index],band_starts[index+1]):
		var row: Array = walk_rows[i]
		var p := Vector2(row[0],row[1])/16.0-layer.position
		var code := int(row[2])
		var special := row.size()>4
		var frame := code%4
		var flip := (code&4)!=0
		var r: float = row[3]
		var size := r*Enemy.HEIGHT_PER_RADIUS
		var rect: Rect2
		if stage.number==1:
			if special: frame += 4
			rect = SpriteLibrary.frame_rect(r*0.5,size,flip)
		else:
			var bob := 0.0 if special else sin(frame*PI*0.5)*size*0.025
			rect = Rect2(-size*0.5,r*0.5+bob-size*0.91,-size if flip else size,size)
			if special: frame = 2 if frame==2 else 0
			else: frame %= 2
		rect.position += p
		layer.draw_texture_rect_region(walk_sheet,rect,Rect2(frame*256,walk_atlas[code/8]*256,256,256),Color(1.6,1.3,1.1) if special and row[4] else Color.WHITE)


func point(o: Array) -> Vector2:
	return Vector2(o[0],o[1])


# One draw call per gem is slow in the compatibility renderer. Submit every gem
# as a dark diamond with four lit facets in a single triangle list per frame.
# Three sizes by worth; the small ones are dimmed so they never outshine the fight.
func draw_gems() -> void:
	var count: int = state.gems.size()
	if count==0: return
	if gem_shapes.is_empty():
		var rim := [Vector2(0,-10),Vector2(8,0),Vector2(0,10),Vector2(-8,0)]
		var facets := [Color("#4fc3ff"),Color("#1b7fd6"),Color("#2f9ff0"),Color("#c4f1ff")]
		for tier in 3:
			var shape := PackedVector2Array()
			var paint := PackedColorArray()
			for i in 8:
				var scale: float = [0.62,0.82,1.1][tier]*(1.0 if i<4 else 0.74)
				shape.append_array([Vector2.ZERO,rim[i%4]*scale,rim[(i+1)%4]*scale])
				var hue: Color = UiStyle.INK if i<4 else facets[i-4].lerp(Color("#3d6f8f"),[0.45,0.2,0.0][tier])
				hue.a = [0.7,0.88,1.0][tier]
				for k in 3: paint.append(hue)
			gem_shapes.append(shape)
			gem_colors.append(paint)
	var points := PackedVector2Array()
	var colors := PackedColorArray()
	for o in state.gems:
		points.append_array(Transform2D(0,point(o))*gem_shapes[int(o[2])])
		colors.append_array(gem_colors[int(o[2])])
	while gem_indices.size()<points.size(): gem_indices.append(gem_indices.size())
	RenderingServer.canvas_item_add_triangle_array(gems.get_canvas_item(),gem_indices.slice(0,points.size()),points,colors)


func draw_objects() -> void:
	if not state.has("mobs"): return
	for key in ["goldDrops","drops","chests","loot"]:
		for o in state[key]:
			match key:
				"chests": draw_ground_icon(point(o),RunItems.icon("chest"),46)
				"goldDrops": draw_ground_icon(point(o),RunItems.icon("gold"),22)
				"drops": draw_ground_icon(point(o),"pickup_potion.png" if o[2]=="heal" else RunItems.icon("haste" if o[2]=="gale" else str(o[2])),30)
				"loot": draw_loot(o)


# A soft contact shadow and a thin dark outline lift pickups off the grass.
func draw_ground_icon(pos: Vector2, file: String, size: float) -> void:
	draw_ground_texture(pos,SpriteLibrary.sticker(file),size)


func draw_ground_texture(pos: Vector2, art: Texture2D, size: float) -> void:
	objects.draw_texture_rect(Enemy.shadow_texture(),Rect2(pos+Vector2(-size*0.45,size*0.3),Vector2(size*0.9,size*0.34)),false,Color(15/255.0,25/255.0,10/255.0,0.45))
	objects.draw_texture_rect(art,Rect2(pos-Vector2.ONE*size*0.5,Vector2.ONE*size),false)


# Permanent loot shows its own picture. Outline each one once, on its first drop.
func draw_loot(o: Array) -> void:
	var id := str(o[3])
	var key := "loot:%s:%s"%[o[2],id]
	if not loot_art.has(key):
		var item := {}
		match str(o[2]):
			"equip": item = {"type":"gear","id":id,"legacy_base":id,"rank":1}
			"card": item = {"type":"card","id":LegacyIds.CARDS.get(id,id)}
			"egg": item = {"type":"egg","id":LegacyIds.PETS.get(id,id)}
			_: item = {"type":"stone","id":LootData.STONES[1]}
		loot_art[key] = SpriteLibrary.outline(key,LootData.icon(item))
	draw_ground_texture(point(o),loot_art[key],36)


func draw_hits() -> void:
	var crowded: bool = state.fx.size()>6 or walk_rows.size()+state.mobs.size()>=100
	for o in state.fx:
		var slot := clampi(int(o[5]),0,16)
		var hue: Color = hues[slot]
		var cast: bool = o.size()>6 and o[6]
		var pos := player.position-Vector2(0,22) if cast else point(o)
		var size := clampf(o[3],40,460)
		var age := clampf(o[2],0,1)
		if cast: size *= 0.8*(0.82 if crowded else 1.0)
		elif crowded: size *= 0.73
		var alpha := 0.74 if crowded else 0.92
		# Moves draw themselves at their real position (BattleEffects). Only the preview of a freshly
		# learned skill replays its picture; hits throw a few square bits.
		if not (cast and o.size()>9 and o[9]):
			if not cast: BattleEffects.burst(hits,pos,[hue.lerp(Color.WHITE,0.7),hue,hue.darkened(0.45)],age*1.6,28,4 if crowded else 9)
			elif SkillFx.info(job,slot).mode=="self": BattleEffects.burst(hits,pos,[hue.lerp(Color.WHITE,0.7),hue,hue.darkened(0.45)],age,46,10)
			continue
		# Fields open on the ground by themselves (BattleEffects.field_command).
		if slot!=16: SkillFx.frame(hits,sheets[slot],hue,age,pos,size,o[4],Color(1,1,1,alpha))
		SkillFx.particles(hits,pos,hue,age*SkillFx.LIFE,not cast,0.8,2 if crowded else 8)
