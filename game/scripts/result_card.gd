class_name ResultCard
extends PanelContainer
## 戰鬥結束時的結算卡：勝敗、這一場的成績、技能傷害佔比、帶回城鎮的東西。

signal leave
signal retry

const WIDTH := 760.0
const GOLD_TEXT := Color("#a8480f")
const LOOT_SHOWN := 12
const SKILLS_SHOWN := 5


## outcome 是標題文字；summary 是 SaveData.settle_run 的結果，試煉沒有就傳空的。
func setup(battle: Node, outcome: String, summary: Dictionary, drops: Array) -> void:
	var state: Dictionary = battle.state
	var data: Dictionary = battle.journal.data
	custom_minimum_size.x = WIDTH
	add_theme_stylebox_override("panel",UiStyle.box(UiStyle.PAPER,16,4,UiStyle.INK,8))
	var page := VBoxContainer.new()
	page.add_theme_constant_override("separation",0)
	add_child(page)
	var star: Dictionary = Advancement.data.stars.get(state.get("trial",""),{})
	page.add_child(header(outcome,state,tr(battle.stage.title if star.is_empty() else star.name),summary.get("record",{}),summary.get("etch_reward",{})))
	var margin := MarginContainer.new()
	for side in ["left","right"]: margin.add_theme_constant_override("margin_"+side,24)
	margin.add_theme_constant_override("margin_top",16)
	margin.add_theme_constant_override("margin_bottom",12)
	page.add_child(margin)
	var body := VBoxContainer.new()
	body.add_theme_constant_override("separation",9)
	margin.add_child(body)

	if not star.is_empty():
		var goal := UiStyle.label(tr("已經綁定%s，下一局開始生效")%tr(star.name) if state.won else tr(star.trial)+"\n"+LocaleText.objective(state.objective),18,UiStyle.MOSS_DARK if state.won else UiStyle.INK)
		goal.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		goal.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		body.add_child(goal)

	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation",10)
	body.add_child(row)
	row.add_child(tile("存活時間","%d:%02d"%[int(state.t)/60,int(state.t)%60]))
	row.add_child(tile("擊殺數",grouped(state.kills)))
	row.add_child(tile("總傷害",grouped(data.damage[2])))
	row.add_child(tile("平均每秒輸出",grouped(data.damage[1])))

	var columns := HBoxContainer.new()
	columns.add_theme_constant_override("separation",28)
	body.add_child(columns)
	if not summary.is_empty(): columns.add_child(rewards(summary))
	columns.add_child(skill_shares(data.skills))
	if not summary.is_empty(): body.add_child(loot_section(summary.loot,drops))

	var back := UiStyle.button("回城鎮（空白鍵）",20,UiStyle.MOSS,Vector2(300,50))
	back.pressed.connect(leave.emit)
	var actions := HBoxContainer.new()
	actions.alignment = BoxContainer.ALIGNMENT_CENTER
	actions.add_theme_constant_override("separation",14)
	body.add_child(actions)
	actions.add_child(back)
	if not star.is_empty() and not state.won:
		var again := UiStyle.button("再挑戰一次",20,UiStyle.AMBER,Vector2(300,50))
		again.pressed.connect(retry.emit)
		actions.add_child(again)


func header(outcome: String, state: Dictionary, place: String, record: Dictionary, etched: Dictionary) -> Control:
	var band := PanelContainer.new()
	var style := UiStyle.box(UiStyle.MOSS_DARK if state.won else Color("#3b3348"),12,0)
	style.corner_radius_bottom_left = 0
	style.corner_radius_bottom_right = 0
	style.set_content_margin_all(10)
	band.add_theme_stylebox_override("panel",style)
	var lines := VBoxContainer.new()
	lines.add_theme_constant_override("separation",0)
	band.add_child(lines)
	var title := UiStyle.outlined(outcome,36,UiStyle.STICKER if state.won else UiStyle.PAPER,7)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lines.add_child(title)
	var detail := UiStyle.label("%s   ·   %s   Lv %d"%[place,tr(state.title),state.level],16,UiStyle.PAPER)
	detail.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lines.add_child(detail)
	if not record.is_empty():
		var first := UiStyle.label(tr("首次通過「%s」！額外獲得金幣 %s、精煉石 %d 顆")%[tr(Advancement.data.rewards[record.tier].name),grouped(record.gold),record.stones],17,UiStyle.STICKER)
		first.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lines.add_child(first)
	if not etched.is_empty():
		var prize := UiStyle.label(tr("蝕刻升級獎勵：金幣 %s、精煉石 %d 顆")%[grouped(etched.gold),etched.stones],17,UiStyle.STICKER)
		if etched.gear>0: prize.text += " · "+tr("傳說裝備 %d 件，到數值頁領取")%etched.gear
		prize.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
		prize.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lines.add_child(prize)
	return band


func tile(title: String, value: String) -> Control:
	var card := PanelContainer.new()
	var style := UiStyle.box(Color("#f6dfae"),9,0)
	style.set_content_margin_all(8)
	card.add_theme_stylebox_override("panel",style)
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var lines := VBoxContainer.new()
	lines.add_theme_constant_override("separation",-2)
	card.add_child(lines)
	for label in [UiStyle.label(title,14,UiStyle.TEXT_SOFT),UiStyle.label(value,27,UiStyle.INK)]:
		label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lines.add_child(label)
	return card


func section(title: String) -> VBoxContainer:
	var box := VBoxContainer.new()
	box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	box.add_theme_constant_override("separation",5)
	box.add_child(UiStyle.label(title,20,UiStyle.MOSS_DARK))
	return box


func line(title: String, value: String, color := UiStyle.INK) -> Control:
	var row := HBoxContainer.new()
	var name_label := UiStyle.label(title,17,UiStyle.INK)
	name_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(name_label)
	row.add_child(UiStyle.label(value,20,color))
	return row


func rewards(summary: Dictionary) -> Control:
	var box := section("獲得獎勵")
	box.add_child(line("金幣","+%s"%grouped(summary.gold),GOLD_TEXT))
	box.add_child(line("經驗","+%s"%grouped(summary.exp),GOLD_TEXT))
	if summary.get("job_exp",summary.exp)!=summary.exp: box.add_child(line("職業經驗","+%s"%grouped(summary.job_exp),GOLD_TEXT))
	# 職業滿級後，經驗改進蝕刻等級，這一行就換成蝕刻。
	var etched: bool = summary.get("etch_exp",0.0)>0 and summary.job_after==summary.job_before
	for entry in [["基礎等級","base"],["蝕刻等級","etch"] if etched else ["職業等級","job"]]:
		var before := int(summary[entry[1]+"_before"])
		var after := int(summary[entry[1]+"_after"])
		var grew := after>before
		var now := "Lv %d"%after
		if entry[1]=="etch": now += "　%s / %s"%[grouped(summary.etch_progress[0]),grouped(summary.etch_progress[1])]
		box.add_child(line(entry[0],"Lv %d → %d"%[before,after] if grew else now,GOLD_TEXT if grew else UiStyle.INK))
	for entry in [["屬性點","attr_points_gained"],["天賦點","talent_points_gained"]]:
		if summary[entry[1]]>0: box.add_child(line(entry[0],"+%d"%summary[entry[1]],GOLD_TEXT))
	if summary.has("pet"):
		var pet: Dictionary = summary.pet
		var grew: bool = pet.after>pet.before
		box.add_child(line(pet.name,"Lv %d → %d"%[pet.before,pet.after] if grew else tr("親密度")+" +%d"%pet.bond,GOLD_TEXT if grew else UiStyle.INK))
	return box


func skill_shares(skills: Array) -> Control:
	var box := section("技能傷害佔比")
	if skills.is_empty(): box.add_child(UiStyle.label("這一場沒有造成傷害",16,UiStyle.TEXT_SOFT))
	for skill in skills.slice(0,SKILLS_SHOWN):
		var bar := ProgressBar.new()
		bar.show_percentage = false
		bar.max_value = 1.0
		bar.step = 0.0
		bar.value = skill[1]
		bar.custom_minimum_size.y = 27
		bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
		bar.add_theme_stylebox_override("background",UiStyle.box(Color("#f6dfae"),6,0))
		bar.add_theme_stylebox_override("fill",UiStyle.box(Color("#ffc65c"),6,0))
		var text := line(skill[0],"%.1f%%"%(skill[1]*100))
		text.set_anchors_preset(Control.PRESET_FULL_RECT)
		text.offset_left = 9
		text.offset_right = -9
		for label: Label in text.get_children():
			label.add_theme_font_size_override("font_size",16)
			label.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		bar.add_child(text)
		box.add_child(bar)
	return box


func loot_section(loot: Dictionary, drops: Array) -> Control:
	var box := section("帶回的戰利品")
	if drops.is_empty():
		box.add_child(UiStyle.label("這一場沒有撿到戰利品",16,UiStyle.TEXT_SOFT))
		return box
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation",8)
	box.add_child(row)
	# Best gear first, then cards, eggs and stones.
	var sorted := drops.duplicate()
	var order := ["gear","card","egg","stone"]
	sorted.sort_custom(func(a,b):
		if a.type!=b.type: return order.find(a.type)<order.find(b.type)
		return a.type=="gear" and LootData.score(a)>LootData.score(b))
	for item in sorted.slice(0,LOOT_SHOWN): row.add_child(loot_icon(item))
	if sorted.size()>LOOT_SHOWN:
		var more := UiStyle.label("+%d"%(sorted.size()-LOOT_SHOWN),20,UiStyle.TEXT_SOFT)
		more.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		row.add_child(more)
	var notes := PackedStringArray()
	if loot.gold: notes.append(tr("含重複蛋折算 %d 金幣")%loot.gold)
	if loot.overflow: notes.append(tr("背包滿，暫存 %d 件")%loot.overflow)
	if not notes.is_empty(): box.add_child(UiStyle.label("   ".join(notes),14,UiStyle.TEXT_SOFT))
	return box


func loot_icon(item: Dictionary) -> Control:
	var art := TextureRect.new()
	var source := item if item.type!="stone" or LootData.STONES.has(item.id) else {"type":"stone","id":LootData.STONES[1]}
	art.texture = SpriteLibrary.outline("result:%s:%s"%[item.type,item.get("legacy_base",item.id)],LootData.icon(source))
	art.custom_minimum_size = Vector2(46,46)
	art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	art.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	art.tooltip_text = LootData.title(item)
	if item.get("count",1)>1:
		var count := UiStyle.outlined("×%d"%item.count,15,Color.WHITE,5)
		count.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_RIGHT)
		count.grow_horizontal = Control.GROW_DIRECTION_BEGIN
		count.grow_vertical = Control.GROW_DIRECTION_BEGIN
		art.add_child(count)
	return art


static func grouped(value: float) -> String:
	var text := str(roundi(value))
	for at in range(text.length()-3,0,-3): text = text.insert(at,",")
	return text
