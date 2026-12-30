class_name AttrPanel
extends ColorRect
## 城鎮的「數值」畫面，由左到右：三種等級、屬性配點（GDD §7.7）、目前的能力。
## 每項屬性可以用 + 與 − 調整；投入越多，再加一點越貴；可以隨時免費重置。

const CARD := Color("#fff8e4")
const SIDE := 218.0
## 推薦星號：在米色底上看得清楚的深橘色。
const STAR := Color("#c9641a")

var save: SaveStore
var job := ""
## 這個職業本身的屬性（配點是加在這上面）。
var base_attrs := {}

var _gender := UiStyle.button("",16,UiStyle.PAPER_DARK)
var _points := UiStyle.label("",22,UiStyle.MOSS_DARK)
var _advice := UiStyle.label("",15,STAR)
## 等級名稱 → {"level": Label, "bar": ProgressBar, "exp": Label, "gain": Label}
var _levels := {}
var _claim := UiStyle.button("",16,UiStyle.AMBER)
var _picker: ColorRect
## 紀錄與能力：名稱 → 右邊的數字
var _values := {}
## 屬性 → {"star", "total", "parts", "cost": Label, "minus", "plus", "batch": Button}
var _rows := {}


func _init() -> void:
	name = "AttrPanel"
	color = UiStyle.OVERLAY
	set_anchors_preset(Control.PRESET_FULL_RECT)
	# 整層擋住滑鼠，點面板外面不會讓角色走動。
	mouse_filter = Control.MOUSE_FILTER_STOP
	visible = false

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(center)
	var board := UiStyle.panel(UiStyle.PAPER, 14, 9, 4)
	center.add_child(board)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 12)
	board.add_child(padded(column,20,14))
	column.add_child(UiStyle.character_tabs("character"))
	var layout := HBoxContainer.new()
	layout.add_theme_constant_override("separation",16)
	column.add_child(layout)

	# 左：等級與紀錄。
	var left := side(layout)
	level_block(left,"基礎等級")
	level_block(left,"職業等級")
	var etching := level_block(left,"蝕刻等級")
	etching.set_meta("hint_sheet",["蝕刻等級","職業等級滿 75 之後，職業經驗會改為累積蝕刻等級。每一級給一點掉落率、金幣和拾取範圍，加成到 100 級為止。之後每升一級領金幣和精煉石，每 10 級再送一件自己選部位的傳說裝備。"])
	_claim.pressed.connect(open_picker)
	etching.add_child(_claim)
	var spacer := Control.new()
	spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left.add_child(spacer)
	for title in ["出戰次數","累計擊殺"]: value_line(left,title)
	_gender.pressed.connect(change_gender)
	left.add_child(_gender)

	# 中：屬性配點。
	var middle := VBoxContainer.new()
	middle.add_theme_constant_override("separation",7)
	layout.add_child(middle)
	var points_row := HBoxContainer.new()
	points_row.add_theme_constant_override("separation",8)
	middle.add_child(points_row)
	_points.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	points_row.add_child(_points)
	var reset_button := UiStyle.button("重置配點", 16, UiStyle.PAPER_DARK)
	reset_button.pressed.connect(reset)
	points_row.add_child(reset_button)
	var back := UiStyle.button("返回",16,UiStyle.AMBER)
	back.pressed.connect(func(): get_tree().current_scene.close_panel())
	points_row.add_child(back)
	middle.add_child(_advice)
	for label: Label in [_points,_advice]: label.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	for attr in GameData.ATTRS: attr_row(middle,attr)

	# 右：配點、裝備、天賦全部算進去之後的能力。
	var right := side(layout)
	value_line(right,"裝備分數")
	for group in [["攻擊",["物理傷害","魔法傷害","爆擊率","爆擊傷害","攻擊速度","吟唱速度"]],
			["生存",["最大生命","每秒生命回復","防禦","魔法防禦","閃避率","護盾","吸血"]],
			["收集",["掉落率","金幣","拾取範圍"]]]:
		right.add_child(UiStyle.label(group[0],18,UiStyle.MOSS_DARK))
		for title in group[1]: value_line(right,title)


static func padded(inner: Control, x: int, y: int) -> MarginContainer:
	var margin := MarginContainer.new()
	margin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for edge in ["left","right"]: margin.add_theme_constant_override("margin_"+edge,x)
	for edge in ["top","bottom"]: margin.add_theme_constant_override("margin_"+edge,y)
	margin.add_child(inner)
	return margin


## 左右兩側的淺色底板，回傳裡面的直欄。
func side(parent: Control) -> VBoxContainer:
	var plate := UiStyle.panel(CARD,10,0,2)
	parent.add_child(plate)
	var column := VBoxContainer.new()
	column.custom_minimum_size.x = SIDE
	column.add_theme_constant_override("separation",3)
	plate.add_child(padded(column,12,10))
	return column


func text(parent: Control, font_size: int, color := UiStyle.INK) -> Label:
	var label := UiStyle.label("",font_size,color)
	label.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	parent.add_child(label)
	return label


## 名稱靠左、數字靠右的一行。
func value_line(parent: Control, title: String) -> void:
	var row := HBoxContainer.new()
	parent.add_child(row)
	var label := UiStyle.label(title,16,UiStyle.TEXT_SOFT)
	label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(label)
	_values[title] = text(row,17)


## 一種等級：名稱、等級、經驗條，以及升級會得到什麼。
func level_block(parent: Control, title: String) -> Control:
	var block := VBoxContainer.new()
	block.add_theme_constant_override("separation",2)
	parent.add_child(block)
	var head := HBoxContainer.new()
	head.mouse_filter = Control.MOUSE_FILTER_IGNORE
	block.add_child(head)
	var label := UiStyle.label(title,18,UiStyle.MOSS_DARK)
	label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(label)
	var level := text(head,22)
	var bar := UiStyle.bar(UiStyle.EXP_FILL,16)
	bar.step = 0.0
	block.add_child(bar)
	var progress := text(block,14,UiStyle.TEXT_SOFT)
	progress.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	var gain := text(block,15)
	gain.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	gain.custom_minimum_size = Vector2(SIDE,0)
	block.add_child(padded(Control.new(),0,3))
	_levels[title] = {"level":level,"bar":bar,"exp":progress,"gain":gain}
	return block


func attr_row(parent: Control, attr: String) -> void:
	var card := UiStyle.panel(CARD,9,0,2)
	parent.add_child(card)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation",8)
	row.set_meta("hint_sheet",attribute_hint.bind(attr))
	card.add_child(padded(row,10,5))
	var star := UiStyle.label("",22,STAR)
	star.custom_minimum_size.x = 24
	row.add_child(star)
	var blocks: Array[VBoxContainer] = []
	for width in [182,186]:
		var block := VBoxContainer.new()
		block.mouse_filter = Control.MOUSE_FILTER_IGNORE
		block.alignment = BoxContainer.ALIGNMENT_CENTER
		block.custom_minimum_size.x = width
		block.add_theme_constant_override("separation",-3)
		row.add_child(block)
		blocks.append(block)
	blocks[0].add_child(UiStyle.label(GameData.ATTR_NAMES[attr],20))
	blocks[0].add_child(UiStyle.label(GameData.ATTR_HINTS[attr],13,UiStyle.TEXT_SOFT))
	var total := text(blocks[1],26)
	var parts := text(blocks[1],13,UiStyle.TEXT_SOFT)
	var minus := UiStyle.button("−",20,UiStyle.PAPER_DARK,Vector2(38,34))
	minus.pressed.connect(remove.bind(attr))
	var plus := UiStyle.button("+",20,UiStyle.AMBER,Vector2(38,34))
	plus.pressed.connect(add.bind(attr))
	plus.set_meta("pad_first",true)
	var batch := UiStyle.button("+5",16,UiStyle.PAPER_DARK,Vector2(44,34))
	batch.pressed.connect(add_five.bind(attr))
	for button: Button in [minus,plus,batch]:
		button.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		row.add_child(button)
	var cost := text(row,15,UiStyle.TEXT_SOFT)
	cost.custom_minimum_size.x = 58
	_rows[attr] = {"star":star,"total":total,"parts":parts,"cost":cost,"minus":minus,"plus":plus,"batch":batch}


## 打開畫面。class_def 是這個職業的資料（GameData.SWORDSMAN 這一類）。
func open(save_store: SaveStore, job_id: String, class_def: Dictionary) -> void:
	close_picker()
	save = save_store
	job = job_id
	# 轉職加的屬性也算在職業基礎裡。
	base_attrs = class_def["attrs"].duplicate()
	var info: Dictionary = Advancement.data.jobs[Advancement.cls(job)]
	for tier in int(save.legacy.get("ranks",{}).get(job,0)):
		var gained: Dictionary = info["job"+str(tier+2)].attrs
		for attr: String in gained: base_attrs[attr] = int(base_attrs.get(attr,0))+int(gained[attr])
	refresh()
	visible = true


func add(attr: String) -> void:
	if save.add_attr_point(job, attr):
		refresh()


func remove(attr: String) -> void:
	if save.remove_attr_point(job, attr):
		refresh()


func reset() -> void:
	save.reset_attrs(job)
	refresh()


func add_five(attr: String) -> void:
	for i in 5:
		if not save.add_attr_point(job,attr): break
	refresh()


func change_gender() -> void:
	var old: String = save.legacy.get("gender","m")
	save.legacy.gender = "m" if old=="f" else "f"
	if not save.save_file(): save.legacy.gender = old
	get_tree().current_scene.player.setup(Jobs.LIST[Jobs.IDS.find(job)],get_tree().current_scene.rng)
	refresh()


func attribute_hint(attr: String) -> Array:
	var invested := save.allocated(job,attr)
	var base := int(base_attrs.get(attr,0))
	var gear := int(save.inventory.bonuses(job).get(attr,0))
	var lines := PackedStringArray()
	match recommend(job).get(attr,0):
		1: lines.append("◆ 這個職業的主推薦")
		2: lines.append("◆ 這個職業的推薦")
	lines.append("職業基礎   %d"%base)
	lines.append("裝備   +%d"%gear)
	lines.append("已投入   %d / 30"%invested)
	if invested<30: lines.append("下一點   %d"%SaveStore.attr_cost(invested))
	lines.append("前 10 點每點花 1、第 11～20 點花 2、第 21～30 點花 3。")
	lines.append("◆ 每 1 點給你")
	var stats := CharacterStats.new(base_attrs)
	for method in ["phys_damage","magic_damage","max_hp","hp_regen","defense","magic_defense","attack_speed","cast_speed","crit_rate","dodge_rate","drop_rate"]:
		var before: float = stats.call(method)
		stats.add_attr(attr,1)
		var delta: float = stats.call(method)-before
		stats.add_attr(attr,-1)
		if delta>0: lines.append(LootData.describe({method:delta}).replace(" +","   +"))
	return [tr(GameData.ATTR_NAMES[attr])+"   "+str(base+gear+invested),"\n".join(lines),SpriteLibrary.texture("battle/icon_scroll_"+attr+".webp")]


## 推薦配點：看職業本身的屬性，最高的是主推薦（1），第二高的是推薦（2），並列就都算。
## 不算轉職加的屬性，推薦才不會中途改變。
static func recommend(job_id: String) -> Dictionary:
	var own: Dictionary = Jobs.LIST[Jobs.IDS.find(job_id)].attrs
	var best: int = own.values().max()
	var second := 0
	for value: int in own.values():
		if value<best: second = maxi(second,value)
	var found := {}
	for attr: String in own:
		if own[attr]==best: found[attr] = 1
		elif own[attr]==second: found[attr] = 2
	return found


func refresh() -> void:
	var picks := recommend(job)
	_advice.text = tr("★ 最適合這個職業　　☆ 也適合")
	_gender.text = "外觀：女" if save.legacy.get("gender")=="f" else "外觀：男"
	var stats := CharacterStats.new(base_attrs)
	for attr in GameData.ATTRS: stats.add_attr(attr,save.allocated(job,attr))
	stats.add_bonus(TalentData.stat_bonus(job,save.talent_levels(job)))
	save.inventory.apply(job,stats)
	# 鐵匠的永久強化。
	var perm: Dictionary = save.legacy.get("perm",{})
	var power := 0.03*int(perm.get("attack",0))
	stats.add_bonus({"phys_damage":power,"magic_damage":power,"max_hp_percent":0.04*int(perm.get("hp",0)),"move_speed":0.015*int(perm.get("speed",0))})
	stats.add_bonus(ClassSets.stats(save,job))
	ClassSets.apply_rates(stats,save,job)
	var values := {"出戰次數":ResultCard.grouped(save.total_runs),"累計擊殺":ResultCard.grouped(save.total_kills),"裝備分數":ResultCard.grouped(save.inventory.score(job))}
	for pair in [["物理傷害",stats.phys_damage()],["魔法傷害",stats.magic_damage()],["攻擊速度",stats.attack_speed()],["吟唱速度",stats.cast_speed()]]:
		values[pair[0]] = "+"+number(pair[1]*100)+"%"
	for pair in [["爆擊率",stats.crit_rate()],["爆擊傷害",stats.crit_damage()],["閃避率",stats.dodge_rate()],["吸血",stats.lifesteal()]]:
		values[pair[0]] = number(pair[1]*100)+"%"
	for pair in [["最大生命",stats.max_hp()],["每秒生命回復",stats.hp_regen()],["防禦",stats.defense()],["魔法防禦",stats.magic_defense()],["護盾",stats.shield()]]:
		values[pair[0]] = number(pair[1])
	var etched := SaveStore.etch_bonus(save.etch)
	stats.add_bonus({"drop_rate":etched.drop})
	for pair in [["掉落率",stats.drop_rate()],["金幣",0.08*int(perm.get("fortune",0))+etched.gold+ClassSets.rate(save,job,"gold")],["拾取範圍",0.08*int(perm.get("pickup",0))+etched.pickup]]:
		values[pair[0]] = "+"+number(pair[1]*100)+"%"
	for title: String in values: _values[title].text = values[title]

	var full := save.job_level(job)>=SaveStore.MAX_LEVEL
	show_level("基礎等級",save.base_level,save.base_exp,SaveStore.base_exp_needed(save.base_level),tr("每升 1 級：屬性點 +2"),save.base_level>=SaveStore.MAX_LEVEL)
	show_level("職業等級",save.job_level(job),save.job_exp(job),SaveStore.job_exp_needed(save.job_level(job)),tr("每升 1 級：天賦點 +1"),full)
	var etch_text := tr("職業等級滿 75 後開始累積")
	if full or save.etch>0:
		etch_text = tr("每升 1 級：掉落率 +0.25%，金幣與拾取範圍 +0.5%") if save.etch<SaveStore.ETCH_BONUS_CAP else tr("加成已滿")
	if save.etch>=SaveStore.ETCH_BONUS_CAP:
		var next := SaveStore.etch_reward(save.etch+1)
		etch_text += "\n"+tr("下一級：金幣 %s、精煉石 %d")%[ResultCard.grouped(next.gold),next.stones]
		etch_text += "\n"+tr("傳說裝備：Lv %d")%((floori(save.etch/10.0)+1)*10)
	_claim.visible = save.etch_gear>0
	_claim.text = tr("領取傳說裝備 ×%d")%save.etch_gear
	show_level("蝕刻等級",save.etch,save.etch_exp,SaveStore.etch_exp_needed(save.etch),etch_text)

	var left := save.attr_points_left(job)
	_points.text = tr("還有 %d 點可以分配")%left if left>0 else tr("屬性點已全部分配")
	var bonuses := save.inventory.bonuses(job)
	for attr: String in _rows:
		var row: Dictionary = _rows[attr]
		(row["star"] as Label).text = ["","★","☆"][picks.get(attr,0)]
		var invested := save.allocated(job, attr)
		var cost := SaveStore.attr_cost(invested)
		var base := int(base_attrs.get(attr,0))
		var gear := int(bonuses.get(attr,0))
		(row["total"] as Label).text = str(base+invested+gear)
		(row["parts"] as Label).text = tr("職業 %d + 配點 %d + 裝備 %d")%[base,invested,gear]
		(row["cost"] as Label).text = tr("已滿") if cost < 0 else tr("花 %d 點")%cost
		(row["plus"] as Button).disabled = cost < 0 or cost > left
		(row["batch"] as Button).disabled = row["plus"].disabled
		(row["minus"] as Button).disabled = invested <= 0


## 選要哪個部位的傳說裝備。
func open_picker(got := {}) -> void:
	close_picker()
	_picker = ColorRect.new()
	_picker.color = Color(UiStyle.INK,0.6)
	_picker.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(_picker)
	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	_picker.add_child(center)
	var board := UiStyle.panel(UiStyle.PAPER,14,9,4)
	center.add_child(board)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation",12)
	board.add_child(padded(column,24,18))
	var full := save.inventory.gear.size()>=Inventory.CAP
	if got.is_empty():
		var title := UiStyle.label("選擇傳說裝備的部位",24,UiStyle.MOSS_DARK)
		title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		column.add_child(title)
		var note := UiStyle.label("背包滿了，先整理再來領" if full else "會拿到這個職業能用的裝備，詞條隨機",16,UiStyle.TEXT_SOFT)
		note.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		column.add_child(note)
		var grid := GridContainer.new()
		grid.columns = 3
		grid.add_theme_constant_override("h_separation",10)
		grid.add_theme_constant_override("v_separation",10)
		column.add_child(grid)
		for slot: String in LootData.SLOTS.slice(0,9):
			var pick := UiStyle.button(slot,18,UiStyle.PAPER_DARK,Vector2(170,52))
			pick.disabled = full or slot=="盾牌" and not Advancement.data.classGear[Advancement.cls(job)].shield
			pick.pressed.connect(claim.bind(slot))
			grid.add_child(pick)
	else:
		var title := UiStyle.label("已放進背包",20,UiStyle.MOSS_DARK)
		title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		column.add_child(title)
		var item := Button.new()
		item.custom_minimum_size = Vector2(420,96)
		for state in ["normal","hover","pressed","focus"]: item.add_theme_stylebox_override(state,UiStyle.box(CARD,9,2))
		column.add_child(item)
		UiStyle.gear_hint(item,got)
		var frame := UiStyle.icon_slot(76,10,UiStyle.PAPER.lerp(UiStyle.tier_color(got.q),0.35),3)
		frame.position = Vector2(10,10)
		item.add_child(frame)
		UiStyle.set_icon(frame,"","",LootData.icon(got))
		UiStyle.gear_text(item,got,LootData.title(got),Rect2(98,8,312,50),20)
		var points := text(item,16,UiStyle.TEXT_SOFT)
		points.text = tr("裝備分數")+" %d"%LootData.score(got)
		points.position = Vector2(98,62)
	var actions := HBoxContainer.new()
	actions.alignment = BoxContainer.ALIGNMENT_CENTER
	actions.add_theme_constant_override("separation",12)
	column.add_child(actions)
	if not got.is_empty() and save.etch_gear>0:
		var more := UiStyle.button("",18,UiStyle.AMBER)
		more.text = tr("領取傳說裝備 ×%d")%save.etch_gear
		more.pressed.connect(open_picker)
		actions.add_child(more)
	var done := UiStyle.button("關閉",18,UiStyle.PAPER_DARK)
	done.pressed.connect(close_picker)
	actions.add_child(done)


func close_picker() -> void:
	if is_instance_valid(_picker): _picker.queue_free()
	_picker = null


func claim(slot: String) -> void:
	var got := save.claim_etch_gear(slot)
	if got.is_empty(): return
	refresh()
	open_picker(got)


func show_level(title: String, level: int, own: float, need: float, gain: String, full := false) -> void:
	var block: Dictionary = _levels[title]
	block.level.text = "Lv %d"%level
	block.bar.max_value = need
	block.bar.value = need if full else own
	block.exp.text = tr("已滿級") if full else tr("經驗")+" %s / %s"%[ResultCard.grouped(own),ResultCard.grouped(need)]
	block.gain.text = gain
	block.gain.visible = not full


## 最多一位小數，整數不寫 .0。
static func number(value: float) -> String:
	return String.num(value,1).trim_suffix(".0")
