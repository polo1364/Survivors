class_name UiStyle
## 介面共用的配色與樣式。
## 風格是配合遊戲的手繪卡通美術：暖色紙張底、粗墨色外框、不帶模糊的硬陰影，
## 像貼紙或漫畫格；主色是孔雀綠與琥珀金，呼應巨獸背上的草原。

const BOLD := preload("res://assets/fonts/bold.tres")
const INK := Color("#132338")
const PAPER := Color("#fff1ce")
const PAPER_DARK := Color("#e8c995")
const MOSS := Color("#48c6ae")
const MOSS_DARK := Color("#146563")
const AMBER := Color("#ffb537")
const HP_FILL := Color("#f34b58")
const EXP_FILL := Color("#36e4d8")
const BAR_BACK := Color("#253550")
const TEXT := INK
const TEXT_SOFT := Color("#635042")
const SLATE := Color("#11273bee")
const OVERLAY := Color("#061427cb")
const STICKER := Color("#ffda74")

# 在紙色及選中時的琥珀底上使用深色墨水。
const PREFIX_INK := {
	"strength": Color("#a01921"), "constitution": Color("#804103"),
	"agility": Color("#006244"), "intelligence": Color("#164aa5"),
	"luck": Color("#792193"), "spirit": Color("#005471"),
}


static func gear_text(parent: Control, g: Dictionary, text: String, rect: Rect2, point: int, stats := false) -> void:
	var line := RichTextLabel.new()
	line.mouse_filter = Control.MOUSE_FILTER_IGNORE
	line.scroll_active = false
	line.position = rect.position
	line.size = rect.size
	line.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	line.add_theme_font_override("normal_font", BOLD if not stats else parent.get_theme_default_font())
	line.add_theme_font_size_override("normal_font_size",point)
	line.add_theme_constant_override("line_separation",0)
	line.add_theme_color_override("default_color",INK)
	parent.add_child(line)
	var value := parent.tr(text)
	var attr: String = g.get("prefix","")
	var token := parent.tr(GameData.ATTR_NAMES[attr]+("" if stats else "之")).strip_edges() if attr in PREFIX_INK else ""
	var start := value.find(token) if token!="" else -1
	if start<0: start = value.length()
	var end := start+token.length()
	if stats:
		while end<value.length() and value[end] in " +0123456789.%": end += 1
	line.add_text(value.left(start))
	if start<value.length():
		line.push_color(PREFIX_INK[attr])
		line.add_text(value.substr(start,end-start))
		line.pop()
		line.add_text(value.substr(end))
	while point>12 and line.get_content_height()>rect.size.y:
		point -= 1
		line.add_theme_font_size_override("normal_font_size",point)


static func pet_bonus(store: SaveStore, id: String, level: int) -> String:
	var bag := store.inventory
	if store.legacy.has("name") or Advancement.active(store):
		var source: Array = Advancement.data.petSources[LegacyIds.PETS.find_key(id)]
		return source[2][clampi(bag.evolution.get(id,0),0,2)][level-1]
	var stats: Dictionary = LootData.PETS[id].stats.duplicate()
	var evo: int = bag.evolution.get(id,0)
	for key in stats: stats[key] *= [1.0,5.0,7.0][evo]+(level-1)*(1.0 if evo==0 else 0.5)
	return LootData.describe(stats)


static func pet_hint(store: SaveStore, id: String, icon: Texture2D) -> Array:
	var bag := store.inventory
	var source: Array = Advancement.data.petSources[LegacyIds.PETS.find_key(id)]
	var level := bag.pet_level(id)
	var lines := [source[0]+"   "+("首領 5%" if source[1] else "一般 0.01% · 精英 1%")]
	if level:
		lines.append(("出戰中" if bag.active==id else "休息中")+"   Lv %d  ★%d"%[level,bag.evolution.get(id,0)])
		lines.append("親密度   %d / %d"%[bag.pets[id],LootData.BOND[mini(level,4)]])
		lines.append("出戰每存活一分鐘，結算時親密度 +1")
	else:
		lines.append("拿到蛋之後，結算時就會孵化。")
	lines.append("◆ 各等級的加成")
	for i in LootData.BOND.size():
		lines.append(("▶ " if i+1==level else "")+"Lv %d   "%(i+1)+pet_bonus(store,id,i+1))
	lines.append("每局只能帶一隻寵物。寵物不攻擊，也不會受傷。")
	return [LootData.pet_name(id,bag.evolution.get(id,0) if level else 0),"\n".join(lines),icon]


# Keep attack, traits and individual rolls separate before combat combines them.
static func stat_hint(key: String, value: float, note := "") -> String:
	var format: Dictionary = Advancement.data.statFormat.get(key,{})
	var name: String = format.get("label",GameData.ATTR_NAMES.get(key.trim_prefix("attr:"),key))
	var percent: bool = format.get("pct",false)
	var digits := 0 if format.get("int",false) or format.is_empty() else 2 if format.get("dec",false) else 1
	# Match statText in meta.js at half steps such as 2.55%.
	var scale := pow(10.0,digits)
	var rounded := roundf(value*(100.0*scale if percent else scale))/scale
	var amount := String.num(rounded,digits)
	if amount.contains("."): amount = amount.rstrip("0").trim_suffix(".")
	return name+"   +"+amount+("%" if percent else "")+note


static func gear_lines(g: Dictionary, base: Dictionary, offhand: bool) -> Array:
	var rules := Advancement.data
	var mult: float = (1+0.2*(g.stage-1))*LootData.MULT[g.q]
	var rank: float = rules.rankPower[int(g.rank)-1]
	var value: float = rules.statFormat[base.stat].base*base.power*base.attack*ClassSets.power(g)*rank*mult*g.roll*(1+g.plus*0.05)
	if offhand and base.stat=="atk": value *= rules.offhandAtk
	var result := [stat_hint(base.stat,value)]
	if base.stat=="atk": result.append("每 1 點攻擊力   所有傷害 +0.25%")
	if g.prefix!="": result.append(stat_hint(g.prefix,g.prefix_value," · 前綴"))
	var lines := []
	for line in g.legacy_lines:
		var roll := " · %d%%"%roundi(line.p*100)
		if line.p>=rules.rollRange[2]: roll = " · ★ %d%%"%roundi(line.p*100)
		if line.k.begins_with("attr:"): result.append(stat_hint(line.k,line.v,roll))
		else: lines.append([line.k,line.v,roll])
	if base.trait!="": lines.append([base.trait,rules.statFormat[base.trait].base*0.4*mult*rank*ClassSets.power(g)," · 特性"])
	if base.extra!="": lines.append([base.extra,rules.statFormat[base.extra].base*0.6*mult," · 專屬"])
	for i in lines.size():
		var hits := floori(float(g.plus)/lines.size())+int(int(g.plus)%lines.size()>i)
		var line: Array = lines[i]
		var note: String = line[2]+(" · 精煉 +%d%%"%(hits*10) if hits else "")
		result.append(stat_hint(line[0],line[1]*(1+hits*0.1),note))
	return result


static func socket_lines(g: Dictionary) -> Array[String]:
	var rules := Advancement.data
	var body: Array[String] = []
	body.append("卡槽   %d / %d"%[g.cards.size(),LootData.sockets(g)])
	for id in g.cards:
		var key: String = LegacyIds.CARDS.find_key(id)
		var effect: Dictionary = rules.cards.get(key,{})
		var text: String = rules.cardSources[key][3] if rules.bases.has(g.get("legacy_base","")) else LootData.describe(LootData.CARDS[id].stats)
		body.append("◆ "+LootData.CARDS[id].name+" · "+text+("【"+effect.name+"】" if not effect.is_empty() else ""))
	return body


static func gear_hint(b: Button, g: Dictionary, offhand := false) -> void:
	var body := ["%s  ·  T%d   %s %d"%[GameData.TIER_NAMES[g.q],g.stage,b.tr("裝備分數"),LootData.score(g)]]
	var slot: String = LootData.BASE[g.id].slot
	var kind := slot
	if slot=="武器":
		kind += " · "+("雙手武器" if Inventory.weapon_type(g) in Advancement.data.twoHand else "單手武器")
		if offhand: kind += " · 副手"
	var rules := Advancement.data
	var base: Dictionary = rules.bases.get(g.get("legacy_base",""),{})
	if g.has("roll"):
		var pct := clampf(inverse_lerp(rules.rollRange[0],rules.rollRange[1],g.roll),0,1)
		body.append("基礎數值 · 擲到   %d%%"%roundi(100*pct))
	var save := b.get_node_or_null("/root/SaveData") as SaveStore if b.is_inside_tree() else null
	if save:
		var bag := save.inventory
		var job := save.selected_job
		var equipped: Dictionary = bag.worn.get(job,{})
		var worn := []
		var wearing := false
		for uid in equipped.values():
			var gear: Dictionary = bag.gear[uid]
			if is_same(gear,g): wearing = true
			worn.append(gear.get("legacy_base",""))
		if base.get("saint",false):
			var pieces := PackedStringArray()
			var count := 0
			for piece in rules.pieces:
				if piece[2]!=base.cls: continue
				var active: bool = piece[0] in worn and base.cls==Advancement.cls(job)
				if active: count += 1
				pieces.append(("✓ " if active else "")+b.tr(piece[1]))
			body.append("◆ "+rules.jobs[base.cls].tiers[2]+" · 天裝 %d / %d"%[count,pieces.size()])
			body.append(" · ".join(pieces))
			for bonus in rules.sets: body.append(("✓ " if count>=bonus[0] else "")+"%d 件   "%bonus[0]+bonus[2])
			body.append("第 5、6 關掉落 · 12%")
		elif base.get("set","")!="":
			var own := ClassSets.of(g)
			var stages := {}
			if own.cls==Advancement.cls(job): stages = ClassSets.worn(save,job)
			var names := PackedStringArray()
			for piece in own.pieces:
				if not stages.has(piece[0]): names.append(b.tr(piece[1]))
			body.append("◆ "+b.tr(own.name)+" · %d / %d"%[stages.size(),own.pieces.size()])
			if not names.is_empty(): body.append(b.tr("還沒穿")+" · "+"、".join(names))
			var factor := ClassSets.strength(stages.values() if not stages.is_empty() else [g.stage],save.job_level(LegacyIds.JOBS[own.cls][0]))
			for effect: Array in own.effects:
				body.append(("✓ " if stages.size()>=effect[0] else "")+b.tr("%d 件")%effect[0]+"   "+b.tr(effect[1])+" · "+ClassSets.effect_text(effect,factor))
			body.append("打越後面的關卡、職業等級越高，套裝效果越強")
		elif slot in ["武器","盾牌"]:
			var jobs := PackedStringArray()
			for rule in rules.classGear.values():
				if (rule.shield if slot=="盾牌" else Inventory.weapon_type(g) in rule.weapons): jobs.append(b.tr(rule.name))
			body.append("可用職業 · "+"、".join(jobs))
		if wearing: body.append("◆ 穿戴中")
		elif Advancement.blocked(save,g)!="": body.append("◆ "+b.tr(Advancement.blocked(save,g)))
		var compare := "盾牌" if offhand else slot
		if not wearing and equipped.has(compare):
			body.append("裝備分數差   %+d"%(LootData.score(g)-LootData.score(bag.gear[equipped[compare]])))
	if LegacyIds.RANKS.has(g.get("legacy_base","")):
		kind += " · "+["一轉","二轉","三轉"][int(g.rank)-1]
	body.append(kind+"   精煉 +%d"%g.plus)
	if base.is_empty():
		var stats := LootData.gear_stats(g,offhand)
		for key in stats:
			var stat := LootData.describe({key:stats[key]})
			if stat!="": body.append(stat.replace(" +","   +"))
	else:
		body.append_array(gear_lines(g,base,offhand))
	var title := LootData.title(g)
	for a in g.get("afx",[]):
		var affix: Dictionary = Advancement.data.affixes[a.id]
		title += "・"+b.tr(a.get("fz",affix.name))
		body.append("★ "+b.tr(affix.name)+" · 擲到 %d%% · "%roundi(a.p*100)+b.tr(Advancement.affix_text(a,g.q)))
		if a.has("fz"):
			var pair := [a.id,a.fz2]
			pair.sort()
			var result: Dictionary = Advancement.data.fusions["+".join(pair)]
			body.append("★ "+b.tr(result.name)+" · "+b.tr(result.text))
			if a.fz2!=a.id:
				var secondary := {"id":a.fz2,"p":0.0}
				body.append("★ "+b.tr(Advancement.data.affixes[a.fz2].name)+" · 最低值 · "+b.tr(Advancement.affix_text(secondary,g.q)))
	body.append_array(socket_lines(g))
	b.set_meta("hint_sheet",[title,"\n".join(body),LootData.icon(g),tier_color(g.q)])


static func gear_button(b: Button, g: Dictionary, inset: int) -> void:
	gear_hint(b,g)
	if g.get("prefix","")=="": return
	# 保留原生按鈕文字供輔助讀取與排版。
	for state in ["font_color","font_hover_color","font_pressed_color","font_focus_color","font_disabled_color"]:
		b.add_theme_color_override(state,Color.TRANSPARENT)
	gear_text(b,g,b.text,Rect2(inset,0,b.size.x-inset-8,b.size.y),b.get_theme_font_size("font_size"))


## 品階在紙張底色上使用的顏色。
const TIER_ON_PAPER: Array[Color] = [
	Color(0.60, 0.55, 0.48),
	Color(0.36, 0.68, 0.26),
	Color(0.24, 0.55, 0.90),
	Color(0.60, 0.38, 0.86),
	Color(0.95, 0.52, 0.14),
	Color(0.90, 0.72, 0.10),
]
## 沒有品階的卡片（例如屬性卷軸）用的顏色。
const NO_TIER := Color(0.47, 0.60, 0.62)


static func tier_color(tier: int) -> Color:
	return TIER_ON_PAPER[tier] if tier >= 0 and tier < TIER_ON_PAPER.size() else NO_TIER


## 有外框的色塊。shadow 大於 0 時，在右下方加一塊不模糊的硬陰影，位移就是這個數值。
static func box(background: Color, radius: int = 10, border_width: int = 3, border: Color = INK, shadow: int = 0) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = background
	style.set_corner_radius_all(radius)
	style.anti_aliasing = true
	if border_width > 0:
		style.set_border_width_all(border_width)
		style.border_color = border
	if shadow > 0:
		style.shadow_size = 1
		style.shadow_color = Color(INK.r, INK.g, INK.b, 0.6)
		style.shadow_offset = Vector2(1, shadow)
	return style


static func label(text: String, font_size: int, color: Color = TEXT) -> Label:
	var result := Label.new()
	result.text = text
	if font_size>=20: result.add_theme_font_override("font",BOLD)
	result.add_theme_font_size_override("font_size", font_size)
	result.add_theme_color_override("font_color", color)
	result.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return result


## 有墨色描邊的字，放在彩色底或遊戲畫面上都看得清楚。
static func outlined(text: String, font_size: int, color: Color = Color.WHITE, outline_width: int = 6) -> Label:
	var result := label(text, font_size, color)
	result.add_theme_color_override("font_outline_color", INK)
	result.add_theme_constant_override("outline_size", outline_width)
	return result


static func panel(background: Color = PAPER, radius: int = 10, shadow: int = 5, border_width: int = 3) -> PanelContainer:
	var result := PanelContainer.new()
	result.add_theme_stylebox_override("panel", box(background, radius, border_width, INK, shadow))
	if shadow >= 4 and background != INK:
		result.draw.connect(_draw_inlay.bind(result, background, radius, border_width))
	result.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return result


## 嵌線跟著容器尺寸畫，不占用排版空間。
static func _draw_inlay(control: Control, background: Color, radius: int, width: int) -> void:
	var trim := STICKER if background.get_luminance() < 0.3 else Color("#b27734")
	var inset := width + 2
	var rect := Rect2(Vector2.ZERO, control.size).grow(-inset)
	if rect.size.y < 12 or rect.size.x < 12:
		return
	control.draw_style_box(box(Color.TRANSPARENT, maxi(radius - inset, 2), 1, Color(trim, 0.78)), rect)
	if rect.size.y >= 46 and rect.size.x >= 150:
		for x in [rect.position.x, rect.end.x]:
			var center := Vector2(x, rect.get_center().y)
			smooth_polygon(control, PackedVector2Array([center + Vector2.UP * 7, center + Vector2.RIGHT * 4, center + Vector2.DOWN * 7, center + Vector2.LEFT * 4]), trim)


## 有墨色外框的進度條。
static func bar(fill: Color, height: float) -> ProgressBar:
	var result := ProgressBar.new()
	result.show_percentage = false
	result.draw.connect(_draw_bar_glass.bind(result))
	result.custom_minimum_size = Vector2(0, height)
	var radius := mini(6, int(height / 2.0))
	result.add_theme_stylebox_override("background", box(BAR_BACK, radius, 3, INK, 3))
	var fill_style := box(fill, radius, 3, INK)
	result.add_theme_stylebox_override("fill", fill_style)
	result.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return result


static func _draw_bar_glass(bar_node: ProgressBar) -> void:
	var w := bar_node.size.x
	bar_node.draw_line(Vector2(6, 5), Vector2(w - 6, 5), Color(1, 1, 1, 0.28), 2)
	for i in range(1, 10):
		var x := w * i / 10.0
		bar_node.draw_line(Vector2(x, bar_node.size.y - 3), Vector2(x, bar_node.size.y - 7), Color(INK, 0.48), 2)


## 把一個節點連同裡面所有東西設成不攔截滑鼠，點擊才會落到底下的按鈕。
static func ignore_mouse(node: Node) -> void:
	if node is Control:
		(node as Control).mouse_filter = Control.MOUSE_FILTER_IGNORE
	for child in node.get_children():
		ignore_mouse(child)


## 圖示格：有外框的底板，裡面放圖示；沒有圖時顯示替代文字。
static func icon_slot(size: float, radius: int, background: Color, border_width: int, shadow: int = 0) -> Panel:
	var slot := Panel.new()
	slot.custom_minimum_size = Vector2(size, size)
	slot.size = Vector2(size, size)
	slot.add_theme_stylebox_override("panel", box(background, radius, border_width, INK, shadow))
	slot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if size >= 44:
		slot.draw.connect(_draw_inlay.bind(slot, background, radius, border_width))

	var picture := TextureRect.new()
	picture.name = "Picture"
	picture.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	picture.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	picture.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	picture.set_anchors_preset(Control.PRESET_FULL_RECT)
	var inset := size * 0.085
	picture.offset_left = inset
	picture.offset_top = inset
	picture.offset_right = -inset
	picture.offset_bottom = -inset
	picture.mouse_filter = Control.MOUSE_FILTER_IGNORE
	slot.add_child(picture)

	var fallback := label("", int(size * 0.36), TEXT_SOFT)
	fallback.name = "Fallback"
	fallback.set_anchors_preset(Control.PRESET_FULL_RECT)
	fallback.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	fallback.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	slot.add_child(fallback)
	return slot


## 設定圖示格的內容。icon_file 為空字串代表空格，顯示 placeholder。
static func set_icon(slot: Panel, icon_file: String, placeholder: String = "", image: Texture2D = null) -> void:
	var picture: TextureRect = slot.get_node("Picture")
	var fallback: Label = slot.get_node("Fallback")
	if not image and icon_file != "": image = SpriteLibrary.texture(icon_file)
	picture.texture = image
	picture.visible = image != null
	fallback.visible = image == null
	fallback.text = placeholder


## 可以用滑鼠點的按鈕：紙張底、墨色外框，滑過去變亮、按下去變暗。
static func button(text: String, font_size: int = 18, background: Color = PAPER, min_size: Vector2 = Vector2.ZERO) -> Button:
	var node := Button.new()
	node.text = text
	node.add_theme_font_override("font",BOLD)
	node.focus_mode = Control.FOCUS_NONE
	node.custom_minimum_size = min_size
	node.add_theme_font_size_override("font_size", font_size)
	for state in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color", "font_disabled_color"]:
		node.add_theme_color_override(state, TEXT)
	node.draw.connect(_draw_inlay.bind(node, background, 10, 3))
	tint_button(node, background)
	return node


## 字太長時縮小字級，讓按鈕維持指定寬度，不撐到隔壁。
static func fit(node: Button, width: float, largest: int) -> void:
	var points := largest
	var words := node.tr(node.text)
	while points>10 and BOLD.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,points).x+22>width: points -= 1
	node.add_theme_font_size_override("font_size",points)
	node.size.x = width


## 換掉按鈕的底色（四種狀態一起換）。
static func tint_button(node: Button, background: Color) -> void:
	node.add_theme_stylebox_override("normal", _button_box(background))
	node.add_theme_stylebox_override("hover", _button_box(background.lightened(0.18)))
	node.add_theme_stylebox_override("pressed", _button_box(background.darkened(0.15)))
	node.add_theme_stylebox_override("disabled", _button_box(background.darkened(0.25)))


static func _button_box(background: Color) -> StyleBoxFlat:
	var style := box(background, 10, 3, INK, 3)
	style.content_margin_left = 10
	style.content_margin_right = 10
	style.content_margin_top = 2
	style.content_margin_bottom = 2
	return style


static func character_tabs(current: String) -> HBoxContainer:
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation",8)
	var ids := ["equip","gear","card","character","talent","advance"]
	for i in ids.size():
		var id: String = ids[i]
		var item := button(["裝備","背包","卡片","數值","天賦","轉職"][i],15,AMBER if current==id else PAPER_DARK,Vector2(78,35))
		item.pressed.connect(func(): row.get_tree().current_scene.open_panel(id))
		row.add_child(item)
	return row


## Filled polygon with a feathered rim: plain polygons have hard stair-stepped edges.
static func smooth_polygon(canvas: CanvasItem, points: PackedVector2Array, color: Color) -> void:
	canvas.draw_colored_polygon(points,color)
	if color.a<0.95 or points.size()<3: return
	var rim := points.duplicate()
	rim.append(points[0])
	canvas.draw_polyline(rim,color,1,true)


## Item cell with a coloured frame. Returns the button so callers can add badges.
static func tile(parent: Control, at: Vector2, area: Vector2, icon: Texture2D, frame: Color, chosen: bool, action: Callable) -> Button:
	if chosen:
		var halo := Panel.new()
		halo.add_theme_stylebox_override("panel",box(STICKER,13,3,INK))
		halo.position = at-Vector2.ONE*5
		halo.size = area+Vector2.ONE*10
		halo.mouse_filter = Control.MOUSE_FILTER_IGNORE
		parent.add_child(halo)
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	b.position = at
	b.size = area
	var fill := Color("#fffaf0").lerp(frame,0.2)
	for state in [["normal",0.0],["hover",0.35],["pressed",-0.1]]:
		b.add_theme_stylebox_override(state[0],box(fill.lightened(state[1]) if state[1]>=0 else fill.darkened(-state[1]),9,5,frame))
	b.pressed.connect(action)
	parent.add_child(b)
	var art := TextureRect.new()
	art.name = "Art"
	art.texture = icon
	art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	art.mouse_filter = Control.MOUSE_FILTER_IGNORE
	art.position = Vector2.ONE*8
	art.size = Vector2.ONE*(area.x-16)
	b.add_child(art)
	return b


static func badge(b: Button, text: String, right: bool, bottom: bool, tint := Color.WHITE) -> void:
	var l := outlined(text,14,tint,5)
	l.add_theme_font_override("font",BOLD)
	l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT if right else HORIZONTAL_ALIGNMENT_LEFT
	b.add_child(l)
	l.position = Vector2(7,b.size.y-26 if bottom else 3.0)
	l.size = Vector2(b.size.x-14,20)


## Corner mark: a tick on worn gear, an arrow on gear that beats the worn piece.
static func corner(b: Button, better: bool) -> void:
	var mark := Panel.new()
	mark.add_theme_stylebox_override("panel",box(Color("#2fa84f") if better else MOSS_DARK,7,2,INK))
	mark.position = Vector2(b.size.x-23,-3)
	mark.size = Vector2(26,24)
	mark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mark.draw.connect(func():
		var line := PackedVector2Array([Vector2(7,12),Vector2(13,6),Vector2(19,12)]) if better else PackedVector2Array([Vector2(7,12),Vector2(11,17),Vector2(19,7)])
		mark.draw_polyline(line,Color.WHITE,3,true)
		if better: mark.draw_line(Vector2(13,7),Vector2(13,18),Color.WHITE,3,true))
	b.add_child(mark)
