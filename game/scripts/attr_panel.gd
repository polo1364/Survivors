class_name AttrPanel
extends ColorRect
## 城鎮的「角色」畫面：上半是地圖外的等級與紀錄，下半是屬性配點（GDD §7.7）。
## 每項屬性可以用 + 與 − 調整；投入越多，再加一點越貴；可以隨時免費重置。

const ROW_HEIGHT := 34.0
## 推薦星號：在米色底上看得清楚的深橘色。
const STAR := Color("#c9641a")

var save: SaveStore
var job := ""
## 這個職業本身的屬性（配點是加在這上面）。
var base_attrs := {}

var _summary: Label
var _radar := Control.new()
var _readout := UiStyle.label("",16)
var _gender := UiStyle.button("",16,UiStyle.PAPER_DARK)
var _points: Label
var _advice := UiStyle.label("",16,STAR)
## 屬性 → {"value": Label, "cost": Label, "minus": Button, "plus": Button}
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
	board.custom_minimum_size = Vector2(620, 0)
	center.add_child(board)
	var margin := MarginContainer.new()
	for side in ["margin_left", "margin_right"]:
		margin.add_theme_constant_override(side, 28)
	for side in ["margin_top", "margin_bottom"]:
		margin.add_theme_constant_override(side, 18)
	board.add_child(margin)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 8)
	var layout := HBoxContainer.new()
	margin.add_child(layout)
	layout.add_theme_constant_override("separation",18)
	_radar.custom_minimum_size = Vector2(230,380)
	_radar.draw.connect(draw_radar)
	layout.add_child(_radar)
	layout.add_child(column)
	_readout.custom_minimum_size.x = 205
	_readout.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	layout.add_child(_readout)
	column.add_child(UiStyle.character_tabs("character"))

	var tag_row := CenterContainer.new()
	column.add_child(tag_row)
	var tag := UiStyle.panel(UiStyle.MOSS, 8, 3)
	tag_row.add_child(tag)
	var tag_margin := MarginContainer.new()
	tag_margin.add_theme_constant_override("margin_left", 20)
	tag_margin.add_theme_constant_override("margin_right", 20)
	tag_margin.add_child(UiStyle.outlined("角色", 24, Color.WHITE, 6))
	tag.add_child(tag_margin)

	_summary = UiStyle.label("", 17)
	_summary.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	column.add_child(_summary)

	var points_row := HBoxContainer.new()
	points_row.add_theme_constant_override("separation", 12)
	column.add_child(points_row)
	_points = UiStyle.label("", 20)
	_points.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	points_row.add_child(_points)
	var reset_button := UiStyle.button("重置配點", 16, UiStyle.PAPER_DARK)
	reset_button.pressed.connect(reset)
	points_row.add_child(reset_button)
	_gender.pressed.connect(change_gender)
	points_row.add_child(_gender)
	_advice.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	column.add_child(_advice)

	for attr in GameData.ATTRS:
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 8)
		row.custom_minimum_size = Vector2(0, ROW_HEIGHT)
		column.add_child(row)
		row.set_meta("hint_sheet",attribute_hint.bind(attr))
		var star := UiStyle.label("", 20, STAR)
		star.custom_minimum_size = Vector2(22, 0)
		row.add_child(star)
		var title := UiStyle.label(GameData.ATTR_NAMES[attr], 20)
		title.custom_minimum_size = Vector2(52, 0)
		row.add_child(title)
		# 三個數字各佔固定寬度，後面的按鈕才會每一列對齊。
		var numbers := []
		for width in [28, 44, 88]:
			var number := UiStyle.label("", 20)
			number.custom_minimum_size = Vector2(width, 0)
			row.add_child(number)
			numbers.append(number)
		var minus := UiStyle.button("−", 20, UiStyle.PAPER_DARK, Vector2(38, 30))
		minus.pressed.connect(remove.bind(attr))
		row.add_child(minus)
		var plus := UiStyle.button("+", 20, UiStyle.AMBER, Vector2(38, 30))
		plus.pressed.connect(add.bind(attr))
		row.add_child(plus)
		var batch := UiStyle.button("+5",16,UiStyle.PAPER_DARK,Vector2(44,30))
		batch.pressed.connect(add_five.bind(attr))
		row.add_child(batch)
		var cost := UiStyle.label("", 15, UiStyle.TEXT_SOFT)
		cost.custom_minimum_size = Vector2(66, 0)
		row.add_child(cost)
		var hint := UiStyle.label(GameData.ATTR_HINTS[attr], 15, UiStyle.TEXT_SOFT)
		row.add_child(hint)
		_rows[attr] = {"star": star, "base": numbers[0], "invested": numbers[1], "gear": numbers[2], "cost": cost, "minus": minus, "plus": plus, "batch": batch}

	var hint_label := UiStyle.label("用滑鼠點 + 與 − 配點　　C 或 Esc 關閉", 15, UiStyle.TEXT_SOFT)
	hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	column.add_child(hint_label)


## 打開畫面。class_def 是這個職業的資料（GameData.SWORDSMAN 這一類）。
func open(save_store: SaveStore, job_id: String, class_def: Dictionary) -> void:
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


## 上半的文字：等級、經驗與紀錄。
func summary_text() -> String:
	var lines := PackedStringArray()
	lines.append("基礎等級 Lv %d（%d / %d）　　職業等級 Lv %d（%d / %d）" % [
			save.base_level, roundi(save.base_exp), roundi(SaveStore.base_exp_needed(save.base_level)),
			save.job_level(job), roundi(save.job_exp(job)), roundi(SaveStore.job_exp_needed(save.job_level(job)))])
	lines.append("出戰 %d 次　　累計擊殺 %d　　第 1 關 %s" % [save.total_runs, save.total_kills, "已通關" if save.cleared_stages.has(1) else "尚未通關"])
	return "\n".join(lines)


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


func draw_radar() -> void:
	if not save: return
	var center := Vector2(115,_radar.size.y*0.5)
	var axes := PackedVector2Array()
	var data := PackedVector2Array()
	for i in 6:
		var attr := GameData.ATTRS[i]
		var dir := Vector2.UP.rotated(i*TAU/6)
		axes.append(dir)
		var total := int(base_attrs[attr])+save.allocated(job,attr)
		data.append(center+dir*clampf(total*3,5,82))
		_radar.draw_line(center,center+dir*82,UiStyle.TEXT_SOFT,1,true)
		_radar.draw_string(_points.get_theme_font("font"),center+dir*101+Vector2(-38,6),tr(GameData.ATTR_NAMES[attr])+str(total),HORIZONTAL_ALIGNMENT_CENTER,76,14,UiStyle.INK)
	for scale_factor in [41,82]:
		for i in 6: _radar.draw_line(center+axes[i]*scale_factor,center+axes[(i+1)%6]*scale_factor,UiStyle.TEXT_SOFT,1,true)
	_radar.draw_colored_polygon(data,Color(UiStyle.MOSS,0.65))
	data.append(data[0])
	_radar.draw_polyline(data,UiStyle.INK,2,true)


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
	var names := {1:PackedStringArray(),2:PackedStringArray()}
	for attr in GameData.ATTRS:
		if picks.has(attr): names[picks[attr]].append(tr(GameData.ATTR_NAMES[attr]))
	_advice.text = "%s  %s　　%s  %s"%[tr("★ 主推薦")," / ".join(names[1]),tr("☆ 推薦")," / ".join(names[2])]
	_radar.queue_redraw()
	_gender.text = "外觀：女" if save.legacy.get("gender")=="f" else "外觀：男"
	var stats := CharacterStats.new(base_attrs)
	for attr in GameData.ATTRS: stats.add_attr(attr,save.allocated(job,attr))
	stats.add_bonus(TalentData.stat_bonus(job,save.talent_levels(job)))
	save.inventory.apply(job,stats)
	# 鐵匠的永久強化。
	var perm: Dictionary = save.legacy.get("perm",{})
	var power := 0.03*int(perm.get("attack",0))
	stats.add_bonus({"phys_damage":power,"magic_damage":power,"max_hp_percent":0.04*int(perm.get("hp",0)),"move_speed":0.015*int(perm.get("speed",0))})
	var readout := PackedStringArray()
	readout.append(tr("裝備分數")+"   "+str(save.inventory.score(job)))
	for pair in [["物理傷害",stats.phys_damage()],["魔法傷害",stats.magic_damage()],["爆擊率",stats.crit_rate()],["爆擊傷害",stats.crit_damage()],["攻擊速度",stats.attack_speed()],["吟唱速度",stats.cast_speed()],["閃避率",stats.dodge_rate()],["吸血",stats.lifesteal()]]:
		readout.append("%s   %.1f%%"%[tr(pair[0]),pair[1]*100])
	for pair in [["最大生命",stats.max_hp()],["每秒生命回復",stats.hp_regen()],["防禦",stats.defense()],["魔法防禦",stats.magic_defense()],["護盾",stats.shield()]]:
		readout.append("%s   %.1f"%[tr(pair[0]),pair[1]])
	_readout.text = "\n".join(readout)
	_summary.text = summary_text()
	var left := save.attr_points_left(job)
	_points.text = "屬性點　剩 %d　／　共 %d" % [left, save.attr_points()]
	var bonuses := save.inventory.bonuses(job)
	for attr: String in _rows:
		var row: Dictionary = _rows[attr]
		(row["star"] as Label).text = ["","★","☆"][picks.get(attr,0)]
		var invested := save.allocated(job, attr)
		var cost := SaveStore.attr_cost(invested)
		(row["base"] as Label).text = str(int(base_attrs.get(attr, 0)))
		(row["invested"] as Label).text = "+%d" % invested
		(row["gear"] as Label).text = "裝備 +%d"%bonuses[attr] if bonuses.has(attr) else ""
		(row["cost"] as Label).text = "已滿" if cost < 0 else "下一點 %d" % cost
		(row["plus"] as Button).disabled = cost < 0 or cost > left
		(row["batch"] as Button).disabled = row["plus"].disabled
		(row["minus"] as Button).disabled = invested <= 0
