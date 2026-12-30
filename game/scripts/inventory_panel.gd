class_name InventoryPanel
extends ColorRect

signal closed
signal wallet_changed(gold: int)
const Journal = preload("res://scripts/npc_journal.gd")
# Item grid of the bag and card pages.
const COLS := 8
const ROWS := 5
const TILE := 70.0
const STEP := 76.0
const GROUPS := ["","武器","盾牌","頭部","護甲","披肩","鞋子","飾品"]
const CARD_KINDS := ["","own","1","3","4"]
const EMPTY_ICONS := ["legacy/equip_iron_sword","legacy/equip_buckler","legacy/equip_leather_cap","legacy/equip_mask","legacy/equip_hood","legacy/equip_plate_armor","battle/item_cloak","battle/item_boots","legacy/equip_earring","legacy/equip_moonstone_ring"]
const PREVIEW_FEET := Vector2(103,238)
const PREVIEW_HEIGHT := 141.0
var store: SaveStore
var bag: Inventory
var job: String
var tab := "gear"
var selected := ""
var target := ""
var filter := ""
var page := 0
var order := 0
var slot_index := 0
# 裝備頁右邊正在比較的那一件。
var compare := ""
var show_weapon := false
var confirm := false
var message := ""
var board: Control
# 大量分解的選擇，這次開遊戲期間都記得。
static var bulk := {"q":[0,1,2],"better":true,"special":true}


func _init() -> void:
	color = UiStyle.OVERLAY
	set_anchors_preset(Control.PRESET_FULL_RECT)
	visible = false


func open(save: SaveStore, mode: String) -> void:
	store = save
	bag = save.inventory
	job = save.selected_job
	target = ""
	switch(mode)


func switch(mode: String) -> void:
	tab = mode
	filter = ""
	page = 0
	select("")


func select(id: String) -> void:
	selected = id
	message = ""
	confirm = false
	refresh()


func button(text: String, x: int, y: int, w: int, h: int, action: Callable, bg := UiStyle.PAPER, icon: Texture2D = null) -> Button:
	var b := UiStyle.button(text,16,bg)
	b.position = Vector2(x,y)
	b.size = Vector2(w,h)
	if icon:
		b.icon = icon
		b.add_theme_constant_override("icon_max_width",h-10)
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	b.pressed.connect(action)
	board.add_child(b)
	return b


func label(text: String, x: int, y: int, size := 17, tint := UiStyle.INK, width := 0) -> void:
	var l := UiStyle.label(text,size,tint)
	if width:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size.x = width
	board.add_child(l)
	l.position = Vector2(x,y)


func refresh() -> void:
	if board:
		board.hide()
		board.queue_free()
	board = Panel.new()
	board.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	board.add_theme_stylebox_override("panel",UiStyle.box(UiStyle.PAPER,16,5,UiStyle.INK,8))
	add_child(board)
	board.set_anchors_preset(Control.PRESET_CENTER)
	board.size = Vector2(1120,610)
	board.position = (size-board.size)/2
	var top := Panel.new()
	top.add_theme_stylebox_override("panel",UiStyle.box(UiStyle.MOSS_DARK,12))
	top.size = Vector2(1120,76)
	board.add_child(top)
	var equipped: Dictionary = bag.worn.get(job,{})
	var links := ["equip","gear","card","character","talent","pet"]
	for i in links.size():
		var id: String = links[i]
		var link := button(["裝備 E","背包 B","卡片 K","數值 C","天賦 T","寵物 P"][i],14+i*103,16,96,43,open_tab.bind(id),UiStyle.AMBER if tab==id else UiStyle.PAPER)
		if LocaleText.lang=="ja": link.add_theme_font_size_override("font_size",13)
		link.size = Vector2(96,43)
	label("%s  Lv %d    %d G"%[tr(Advancement.title(job,store.legacy)),store.base_level,store.gold],650,24,18,UiStyle.PAPER)
	# 已經翻好了，再翻一次會把日文裡的漢字換掉。
	board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	button("關閉  Esc",975,17,125,41,closed.emit,UiStyle.MOSS)
	if tab=="equip":
		equipment(equipped)
		return
	if tab=="gear":
		gear_page(equipped)
		return
	if tab=="card":
		card_page(equipped)
		return
	pet_page()


# Padlock badge, bottom left of a cell.
func padlock(b: Button) -> void:
	var mark := Control.new()
	mark.position = Vector2(4,b.size.y-27)
	mark.size = Vector2(22,24)
	mark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mark.draw.connect(draw_padlock.bind(mark,true,UiStyle.STICKER))
	b.add_child(mark)


func draw_padlock(c: Control, shut: bool, fill: Color) -> void:
	var at := c.size/2+Vector2(0,3)
	var bow := at+Vector2(0 if shut else 6,-4 if shut else -6)
	for pass_width in [6.0,2.5]:
		var ink: Color = UiStyle.INK if pass_width>3 else Color("#fffaf0")
		c.draw_arc(bow,5,PI,TAU,16,ink,pass_width,true)
		for side in [-5,5]:
			if shut or side<0: c.draw_line(bow+Vector2(side,0),bow+Vector2(side,5),ink,pass_width,true)
	c.draw_style_box(UiStyle.box(fill,4,2,UiStyle.INK),Rect2(at-Vector2(9,3),Vector2(18,13)))
	c.draw_circle(at+Vector2(0,3),2,UiStyle.INK,true,-1,true)


func toggle_lock() -> void:
	var on := not bag.locked(selected)
	bag.set_lock(selected,on)
	commit("已上鎖，不會被分解" if on else "已解鎖")


func chips(names: Array, values: Array, current: String) -> void:
	# The last chip gets the spare width: its word is the longest one in English and Japanese.
	var wide := 70 if names.size()>5 else 120
	for i in names.size():
		var w := int(COLS*STEP-6)-wide*i if i==names.size()-1 else wide-5
		var b := button(names[i],24+i*wide,88,w,38,set_filter.bind(values[i]),UiStyle.AMBER if values[i]==current else Color("#fffaf0"))
		UiStyle.fit(b,w,16)
		b.size = Vector2(w,38)


func set_filter(value: String) -> void:
	filter = value
	page = 0
	select("")


# Keeps the selection visible, then returns the ids on the current page.
func page_ids(ids: Array) -> Array:
	var count := COLS*ROWS
	var last := maxi(0,ceili(float(ids.size())/count)-1)
	page = clampi(page,0,last)
	if not selected in ids: selected = "" if ids.is_empty() else ids[page*count]
	if selected!="": page = floori(float(ids.find(selected))/count)
	for i in count:
		if page*count+i<ids.size(): continue
		var hole := Panel.new()
		hole.add_theme_stylebox_override("panel",UiStyle.box(Color("#f3dfb4"),9,2,Color("#d9bd86")))
		hole.position = cell(i)
		hole.size = Vector2.ONE*TILE
		board.add_child(hole)
	if last>0:
		button("上一頁",24,561,104,38,turn.bind(-1),UiStyle.PAPER_DARK).disabled = page==0
		label("%d / %d"%[page+1,last+1],146,568)
		button("下一頁",208,561,104,38,turn.bind(1),UiStyle.PAPER_DARK).disabled = page==last
	return ids.slice(page*count,(page+1)*count)


func cell(i: int) -> Vector2:
	return Vector2(24+i%COLS*STEP,174+floori(float(i)/COLS)*STEP)


func sheet() -> void:
	var paper := Panel.new()
	paper.add_theme_stylebox_override("panel",UiStyle.box(Color("#fff9e6"),13,3,UiStyle.INK,3))
	paper.position = Vector2(648,88)
	paper.size = Vector2(450,464)
	board.add_child(paper)


# The worn piece this one would replace; a ring faces the weaker of the two.
func rival(g: Dictionary, equipped: Dictionary) -> String:
	var slot: String = LootData.BASE[g.id].slot
	if slot!="飾品": return equipped.get(slot,"")
	if filter=="飾品Ⅱ": return equipped.get(filter,"")
	var one: String = equipped.get(slot,"")
	var two: String = equipped.get("飾品Ⅱ","")
	if one=="" or two=="": return ""
	return one if LootData.score(bag.gear[one])<=LootData.score(bag.gear[two]) else two


func gear_page(equipped: Dictionary) -> void:
	var group := filter
	if filter.begins_with("頭部"): group = "頭部"
	chips(["全部"]+GROUPS.slice(1),GROUPS,group.trim_suffix("Ⅱ"))
	var ids := bag.gear.keys()
	ids.reverse()
	if order==1: ids.sort_custom(func(a,b):return LootData.score(bag.gear[a])>LootData.score(bag.gear[b]))
	if order==2: ids.sort_custom(func(a,b):return bag.gear[a].q>bag.gear[b].q)
	if filter=="頭部": ids = ids.filter(func(uid):return LootData.BASE[bag.gear[uid].id].slot.begins_with(filter))
	elif filter!="":
		ids = ids.filter(func(uid):return bag.can_equip(job,uid,filter) or LootData.BASE[bag.gear[uid].id].slot==filter.trim_suffix("Ⅱ"))
	label("裝備 %d / 200"%bag.gear.size(),26,138,16)
	label("精煉石　%d"%bag.stone_count(),180,138,16,UiStyle.TEXT_SOFT)
	for i in 3:
		var b := button(["取得時間","裝備分數","品階"][i],[330,455,545][i],133,[120,85,85][i],32,sort_gear.bind(i),UiStyle.STICKER if order==i else Color("#fffaf0"))
		UiStyle.fit(b,[120,85,85][i],15)
		b.size = Vector2([120,85,85][i],32)
	var shown := page_ids(ids)
	for i in shown.size():
		var uid: String = shown[i]
		var g: Dictionary = bag.gear[uid]
		var b := UiStyle.tile(board,cell(i),Vector2.ONE*TILE,LootData.icon(g),UiStyle.tier_color(g.q),uid==selected,select.bind(uid))
		UiStyle.gear_hint(b,g)
		if g.plus: UiStyle.badge(b,"+%d"%g.plus,false,false,UiStyle.STICKER)
		UiStyle.badge(b,str(LootData.score(g)),true,true)
		if g.has("lock"): padlock(b)
		if uid in equipped.values(): UiStyle.corner(b,false)
		elif Advancement.blocked(store,g)!="": b.get_node("Art").modulate = Color(1,1,1,0.5)
		else:
			var other := rival(g,equipped)
			if other=="" or LootData.score(g)>LootData.score(bag.gear[other]): UiStyle.corner(b,true)
	button("大量分解",462,561,170,38,open_bulk,UiStyle.AMBER)
	sheet()
	if selected=="": label("擊殺敵人後靠近撿取裝備。\n擊敗首領必得精良以上裝備。",678,165,19,UiStyle.TEXT_SOFT,390)
	else: gear_detail(equipped)
	if message=="" and not bag.reserve.is_empty(): label("暫存 %d 件，分解後自動補入"%bag.reserve.size(),652,568,16,UiStyle.TEXT_SOFT)
	label(message,652,567,17,UiStyle.MOSS_DARK)


# Monster cards are framed by where they come from: common, mini boss or boss.
func card_kind(id: String) -> int:
	var from: String = Advancement.data.cardSources[LegacyIds.CARDS.find_key(id)][1]
	return 4 if from=="boss" else 3 if from=="mini" else 1


func card_page(equipped: Dictionary) -> void:
	chips(["全部","已擁有","小怪","小王","首領"],CARD_KINDS,filter)
	var every: Array = Advancement.data.cardSources.keys().map(func(key):return LegacyIds.CARDS[key])
	var have := func(id: String) -> bool: return bag.cards.get(id,0)>0
	var ids := bag.cards.keys().filter(func(id):return have.call(id) and id in every)
	var owned := ids.size()
	ids += every.filter(func(id):return not have.call(id))
	if filter=="own": ids = ids.slice(0,owned)
	elif filter!="": ids = ids.filter(func(id):return card_kind(id)==int(filter))
	label("可插入的卡片　%d 種"%owned,26,138,16)
	var shown := page_ids(ids)
	for i in shown.size():
		var id: String = shown[i]
		var got: bool = have.call(id)
		var shade := UiStyle.tier_color(card_kind(id))
		var icon := LootData.icon({"type":"card","id":id})
		var b := UiStyle.tile(board,cell(i),Vector2.ONE*TILE,icon,shade if got else shade.lerp(Color("#e8d6ae"),0.6),id==selected,select.bind(id))
		b.set_meta("hint_sheet",card_hint(id,icon))
		if got: UiStyle.badge(b,"×%d"%bag.cards[id],true,true)
		else: b.get_node("Art").modulate = Color(0.25,0.2,0.2,0.35)
	sheet()
	if selected=="": label("撿到怪物卡後，選擇有卡槽的裝備來插卡。",678,165,19,UiStyle.TEXT_SOFT,390)
	else: card_detail(equipped)
	label(message,652,567,17,UiStyle.MOSS_DARK)


func open_tab(id: String) -> void:
	if id in ["character","talent"]: get_tree().current_scene.open_panel(id)
	else:
		get_tree().current_scene.panel_open = id
		switch(id)


func toggle_preview() -> void:
	show_weapon = not show_weapon
	refresh()


func sort_gear(by: int) -> void:
	order = by
	page = 0
	select("")


func slot_name(slot: String) -> String:
	if slot=="盾牌" and Advancement.data.classGear[Advancement.cls(job)].has("dual"):
		return tr("左手（盾牌或副手）")
	return tr(slot)


func equipment(equipped: Dictionary) -> void:
	var better := upgrades()
	for i in LootData.SLOTS.size(): slot_row(i,equipped,better.has(LootData.SLOTS[i]))
	hero_card(better.size())
	total_strip()
	slot_sheet(equipped)


## 一格裝備：圖、部位、名稱、品階和分數。右上角綠箭頭＝背包有更好的。
func slot_row(i: int, equipped: Dictionary, better: bool) -> void:
	var slot: String = LootData.SLOTS[i]
	var g: Dictionary = bag.gear.get(equipped.get(slot,""),{})
	var chosen := i==slot_index
	var row := button("",22 if i<5 else 492,88+i%5*79,212,71,inspect_slot.bind(i),UiStyle.STICKER if chosen else Color("#fff9e8"))
	var icon := SpriteLibrary.texture(EMPTY_ICONS[i]+".webp") if g.is_empty() else LootData.icon(g)
	if chosen: row.set_meta("pad_first",true)
	var cell_box := UiStyle.tile(row,Vector2(9,8),Vector2.ONE*55,icon,Color("#d9bd86") if g.is_empty() else UiStyle.tier_color(g.q),false,func(): pass)
	cell_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	line(tr("左手") if slot_name(slot)!=tr(slot) else tr(slot),Rect2(74,5,112,19),13,UiStyle.TEXT_SOFT,row)
	if g.is_empty():
		cell_box.get_node("Art").modulate = Color(0.55,0.42,0.32,0.35)
		var both: bool = slot=="盾牌" and bag.main_type(job) in Advancement.data.twoHand
		line(tr("雙手武器" if both else "空"),Rect2(74,25,130,24),16,UiStyle.TEXT_SOFT,row)
	else:
		if g.plus: UiStyle.badge(cell_box,"+%d"%g.plus,false,false,UiStyle.STICKER)
		line(tr(LootData.base_name(g)),Rect2(74,23,125,24),16,UiStyle.INK,row)
		line(tr(GameData.TIER_NAMES[g.q])+" · "+tr("分數 %d")%LootData.score(g),Rect2(74,46,130,19),13,UiStyle.tier_color(g.q).darkened(0.55 if chosen else 0.42),row)
		UiStyle.gear_hint(row,g,slot=="盾牌")
	if better: UiStyle.corner(row,true)


func hero_card(count: int) -> void:
	# 揮大武器時要留右邊的空間，人物站左邊一點、小一點。
	var feet := Vector2(78,236) if show_weapon else PREVIEW_FEET
	var card := Panel.new()
	card.add_theme_stylebox_override("panel",UiStyle.box(Color("#f3dcae"),14,3,UiStyle.INK,3))
	card.position = Vector2(244,88)
	card.size = Vector2(238,387)
	card.draw.connect(func():
		card.draw_style_box(UiStyle.box(Color("#fff6d6"),12,2,Color("#cb9d52")),Rect2(12,66,214,198))
		card.draw_set_transform(feet+Vector2(4,0),0,Vector2(1,0.22))
		card.draw_circle(Vector2.ZERO,62,Color(0,0,0,0.13),true,-1.0,true))
	board.add_child(card)
	line(tr("裝備分數"),Rect2(12,6,214,20),14,UiStyle.TEXT_SOFT,card,true)
	line(str(bag.score(job)),Rect2(12,25,214,38),28,UiStyle.MOSS_DARK,card,true)
	var tier := Advancement.rank(store)
	var avatar := HeroView.new()
	avatar.configure(Jobs.IDS.find(job),tier,store.legacy.get("gender","m"),122.0 if show_weapon else PREVIEW_HEIGHT,bag)
	avatar.position = feet
	avatar.action = "attack" if show_weapon else "idle"
	card.add_child(avatar)
	var pose := button("看站姿" if show_weapon else "看攻擊動作",273,358,180,32,toggle_preview,Color("#fffaf0"))
	UiStyle.fit(pose,180,14)
	pose.size = Vector2(180,32)
	var note := tr(message) if message!="" else tr("有 %d 格可以換更好的")%count if count else tr("目前沒有更好的可以換")
	line(note,Rect2(8,308,222,22),14,Color("#1d7a37") if count or message!="" else UiStyle.TEXT_SOFT,card,true)
	var best := button("一鍵穿裝",258,421,210,44,auto_wear,UiStyle.AMBER)
	UiStyle.fit(best,210,18)
	best.size = Vector2(210,44)
	best.disabled = count==0
	best.add_theme_stylebox_override("disabled",UiStyle.box(Color("#e6d3a8"),10,3,Color("#a08c68")))
	best.add_theme_color_override("font_disabled_color",Color("#85735a"))


## 十格加起來的數值（含卡片，不含寵物）和職業套裝進度。
func total_strip() -> void:
	var paper := Panel.new()
	paper.add_theme_stylebox_override("panel",UiStyle.box(Color("#fff9e6"),13,3,UiStyle.INK,3))
	paper.position = Vector2(22,486)
	paper.size = Vector2(682,104)
	board.add_child(paper)
	line(tr("全身裝備加成"),Rect2(16,7,300,24),16,UiStyle.INK,paper)
	var values := bag.bonuses(job)
	if bag.active!="": bag._add(values,LootData.PETS[bag.active].stats,-bag.pet_factor(bag.active))
	var rows := stat_rows(values)
	for i in mini(rows.size(),12):
		var more := rows.size()>12 and i==11
		line(tr("還有 %d 項")%(rows.size()-11) if more else rows[i],Rect2(16+i%4*165,32+floori(i/4.0)*22,158,22),14,UiStyle.TEXT_SOFT if more else UiStyle.INK,paper)
	if rows.is_empty(): line(tr("還沒穿裝備"),Rect2(16,34,400,22),15,UiStyle.TEXT_SOFT,paper)
	else: paper.set_meta("hint_sheet",["全身裝備加成","\n".join(rows)])
	var own := ClassSets.for_job(job)
	if own.is_empty(): return
	var worn := ClassSets.worn(store,job).size()
	line(tr(own.name)+"  %d / %d"%[worn,own.pieces.size()],Rect2(330,7,336,24),15,UiStyle.MOSS_DARK if worn else UiStyle.TEXT_SOFT,paper)
	(paper.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT


## 右邊：上半是身上這件，下半是背包裡可以換的，直接比較、直接換。
func slot_sheet(equipped: Dictionary) -> void:
	var focus: String = LootData.SLOTS[slot_index]
	var current: String = equipped.get(focus,"")
	var worn: Dictionary = bag.gear.get(current,{})
	var paper := Panel.new()
	paper.add_theme_stylebox_override("panel",UiStyle.box(Color("#fff9e6"),13,3,UiStyle.INK,3))
	paper.position = Vector2(716,88)
	paper.size = Vector2(382,502)
	paper.draw.connect(func(): paper.draw_style_box(UiStyle.box(Color("#f6e6bf"),10,0),Rect2(3,246,376,253)))
	board.add_child(paper)
	var icon := SpriteLibrary.texture(EMPTY_ICONS[slot_index]+".webp") if worn.is_empty() else LootData.icon(worn)
	var big := UiStyle.tile(paper,Vector2(14,13),Vector2.ONE*76,icon,Color("#d9bd86") if worn.is_empty() else UiStyle.tier_color(worn.q),false,func(): pass)
	big.mouse_default_cursor_shape = Control.CURSOR_ARROW
	var stats := {}
	if worn.is_empty():
		big.get_node("Art").modulate = Color(0.55,0.42,0.32,0.35)
		line(slot_name(focus),Rect2(102,16,268,32),20,UiStyle.INK,paper)
		var both: bool = focus=="盾牌" and bag.main_type(job) in Advancement.data.twoHand
		line(tr("拿雙手武器時不能裝" if both else "這一格還沒穿裝備"),Rect2(102,50,268,24),15,UiStyle.TEXT_SOFT,paper)
	else:
		UiStyle.gear_hint(big,worn,focus=="盾牌")
		UiStyle.gear_text(paper,worn,LootData.title(worn),Rect2(102,9,268,32),20)
		line(" · ".join([slot_name(focus),tr(GameData.TIER_NAMES[worn.q]),"T%d"%worn.stage]),Rect2(102,41,268,23),14,UiStyle.tier_color(worn.q).darkened(0.42),paper)
		line(tr("分數 %d")%LootData.score(worn),Rect2(102,64,268,25),17,UiStyle.MOSS_DARK,paper)
		stats = LootData.gear_stats(worn,focus=="盾牌")
		var rows := stat_rows(stats)
		var high := minf(23,70.0/maxi(1,ceili(rows.size()/2.0)))
		for i in rows.size(): line(rows[i],Rect2(16+i%2*180,95+floori(i/2.0)*high,174,high),15,UiStyle.INK,paper)
		var room := LootData.sockets(worn)
		line(tr("卡槽　%d / %d")%[worn.cards.size(),room] if room else tr("這件裝備沒有卡槽"),Rect2(16,168,110 if room else 350,24),14,UiStyle.TEXT_SOFT,paper)
		for i in room:
			var id: String = worn.cards[i] if i<worn.cards.size() else ""
			var card_icon: Texture2D = null if id=="" else LootData.icon({"type":"card","id":id})
			var hole := UiStyle.tile(paper,Vector2(130+i*32,166),Vector2.ONE*28,card_icon,Color("#d9bd86") if id=="" else UiStyle.tier_color(card_kind(id)),false,choose_slot.bind(focus,current))
			hole.get_node("Art").position = Vector2.ONE*4
			hole.get_node("Art").size = Vector2.ONE*20
			if id!="": hole.set_meta("hint_sheet",card_hint(id,card_icon))
		if not worn.get("afx",[]).is_empty():
			var names := PackedStringArray(worn.afx.map(func(a): return tr(a.get("fz",Advancement.data.affixes[a.id].name))))
			var at := 130+room*32+8 if room else 180
			line("★ "+"、".join(names),Rect2(at,168,366-at,24),14,Color("#792193"),paper)
		sheet_button("卸下",Rect2(730,290,120,36),Color("#fffaf0"),unequip.bind(current))
		sheet_button("精煉、插卡",Rect2(858,290,226,36),UiStyle.MOSS,choose_slot.bind(focus,current))
	var options := []
	for uid in bag.gear:
		if uid not in equipped.values() and bag.can_equip(job,uid,focus): options.append(uid)
	var ready := func(uid: String) -> bool: return Advancement.blocked(store,bag.gear[uid])==""
	options.sort_custom(func(a,b):
		if ready.call(a)!=ready.call(b): return ready.call(a)
		return LootData.score(bag.gear[a])>LootData.score(bag.gear[b]))
	line(tr("可以換的裝備")+"  %d"%options.size(),Rect2(16,251,220,28),16,UiStyle.INK,paper)
	if options.is_empty():
		line(tr("背包裡沒有這個部位的其他裝備"),Rect2(16,284,350,26),15,UiStyle.TEXT_SOFT,paper)
		return
	if options.size()>6: sheet_button("看全部",Rect2(974,340,110,30),Color("#fffaf0"),choose_slot.bind(focus,""),14)
	options = options.slice(0,6)
	if not compare in options: compare = options[0]
	for i in options.size():
		var g: Dictionary = bag.gear[options[i]]
		var b := UiStyle.tile(paper,Vector2(18+i*59,287),Vector2.ONE*52,LootData.icon(g),UiStyle.tier_color(g.q),options[i]==compare,aim_swap.bind(options[i]))
		UiStyle.gear_hint(b,g,focus=="盾牌")
		if not ready.call(options[i]): b.get_node("Art").modulate = Color(1,1,1,0.4)
		elif not bag.in_use(options[i]) and (worn.is_empty() or LootData.score(g)>LootData.score(worn)): UiStyle.corner(b,true)
	var pick: Dictionary = bag.gear[compare]
	var gap: int = LootData.score(pick)-(0 if worn.is_empty() else LootData.score(worn))
	UiStyle.gear_text(paper,pick,LootData.title(pick),Rect2(16,346,236,26),16)
	line(tr("分數 %d")%LootData.score(pick)+"  %+d"%gap,Rect2(254,346,112,26),15,tint_gap(gap),paper)
	(paper.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	var after := LootData.gear_stats(pick,focus=="盾牌")
	var changes := []
	for key in stats.merged(after):
		var step: float = after.get(key,0.0)-stats.get(key,0.0)
		var text := LootData.describe({key:absf(step)})
		if text=="" or is_zero_approx(step): continue
		changes.append([tr(text) if step>0 else tr(text).replace("+","-"),step])
	changes.sort_custom(func(a,b): return a[1]>0 and b[1]<0)
	var tall := minf(22,70.0/maxi(1,ceili(changes.size()/2.0)))
	for i in changes.size(): line(changes[i][0],Rect2(16+i%2*180,374+floori(i/2.0)*tall,174,tall),14,tint_gap(changes[i][1]),paper)
	var reason := Advancement.blocked(store,pick)
	var go := sheet_button(reason if reason!="" else "換上（其他職業也在穿）" if bag.in_use(compare) else "換上這件",Rect2(730,538,354,42),UiStyle.AMBER,swap_in,18)
	if reason!="":
		go.disabled = true
		go.add_theme_stylebox_override("disabled",UiStyle.box(Color("#f6d3c5"),10,3,Color("#a01921")))
		go.add_theme_color_override("font_disabled_color",Color("#a01921"))


func sheet_button(text: String, rect: Rect2, bg: Color, action: Callable, point := 15) -> Button:
	var b := button(text,int(rect.position.x),int(rect.position.y),int(rect.size.x),int(rect.size.y),action,bg)
	UiStyle.fit(b,rect.size.x,point)
	b.size = rect.size
	return b


func stat_rows(values: Dictionary) -> Array:
	var rows := []
	for key in values:
		var text := LootData.describe({key:values[key]})
		if text!="" and not is_zero_approx(values[key]): rows.append(tr(text))
	return rows


func tint_gap(gap: float) -> Color:
	return Color("#1d7a37") if gap>0 else Color("#a01921") if gap<0 else UiStyle.TEXT_SOFT


func inspect_slot(index: int) -> void:
	slot_index = index
	compare = ""
	message = ""
	refresh()


func aim_swap(uid: String) -> void:
	compare = uid
	message = ""
	refresh()


func swap_in() -> void:
	selected = compare
	compare = ""
	wear(LootData.SLOTS[slot_index])


func unequip(uid: String) -> void:
	selected = uid
	wear("")


## 一鍵穿裝會換掉哪幾格；只試算，不會動到身上的裝備。
func upgrades() -> Dictionary:
	var had := bag.worn.has(job)
	var before: Dictionary = bag.worn.get(job,{})
	# 試算用另一份，畫面手上拿的那份不能被改到。
	bag.worn[job] = before.duplicate()
	fill_best()
	var after: Dictionary = bag.worn.get(job,{})
	var result := {}
	for slot in after:
		if after[slot]!=before.get(slot,""): result[slot] = after[slot]
	if had: bag.worn[job] = before
	else: bag.worn.erase(job)
	return result


func fill_best() -> void:
	var used := []
	for slot in LootData.SLOTS:
		var best: String = bag.worn.get(job,{}).get(slot,"")
		var score := LootData.score(bag.gear[best]) if best!="" else -1
		for uid in bag.gear:
			var g: Dictionary = bag.gear[uid]
			if uid in used or bag.in_use(uid) or not bag.can_equip(job,uid,slot): continue
			if Advancement.blocked(store,g)!="": continue
			if LootData.score(g)>score:
				score = LootData.score(g)
				best = uid
		if best!="":
			bag.equip(job,best,slot)
			used.append(best)


func auto_wear() -> void:
	fill_best()
	commit("已更新穿戴配置")


func turn(step: int) -> void:
	page += step
	select("")


func choose_slot(slot: String, uid: String) -> void:
	tab = "gear"
	filter = slot
	page = 0
	select(uid)


func gear_detail(equipped: Dictionary) -> void:
	var g: Dictionary = bag.gear[selected]
	var slot: String = LootData.BASE[g.id].slot
	var wearing := equipped.values().has(selected)
	var reason := Advancement.blocked(store,g)
	if slot=="武器" and bag.can_equip(job,selected,"盾牌") and reason!="": reason = ""
	detail_icon(LootData.icon(g),UiStyle.tier_color(g.q))
	UiStyle.gear_text(board,g,LootData.title(g),Rect2(766,98,204,34),21)
	var held := bag.locked(selected)
	var lock := button("鎖定中" if held else "上鎖",974,98,110,38,toggle_lock,UiStyle.STICKER if held else Color("#fffaf0"))
	lock.alignment = HORIZONTAL_ALIGNMENT_RIGHT
	UiStyle.fit(lock,82,15)
	lock.size = Vector2(110,38)
	var mark := Control.new()
	mark.position = Vector2(9,5)
	mark.size = Vector2(22,24)
	mark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mark.draw.connect(draw_padlock.bind(mark,held,UiStyle.AMBER if held else UiStyle.PAPER_DARK))
	lock.add_child(mark)
	line(" · ".join([tr(slot),tr(GameData.TIER_NAMES[g.q]),"T%d"%g.stage,tr(StageData.TITLES[g.stage-1])]),Rect2(766,138,318,24),16,UiStyle.tier_color(g.q).darkened(0.35))
	var state := tr("分數 %d")%LootData.score(g)
	var tint := UiStyle.TEXT_SOFT
	var other := rival(g,equipped)
	if wearing:
		state += "　"+tr("穿戴中")
		tint = UiStyle.MOSS_DARK
	elif reason=="" and other!="":
		var gap := LootData.score(g)-LootData.score(bag.gear[other])
		state += "　"+(tr("比身上的高 %d")%gap if gap>0 else tr("比身上的低 %d")%-gap if gap<0 else tr("和身上的一樣"))
		tint = Color("#1d7a37") if gap>0 else Color("#a01921") if gap<0 else tint
	line(state,Rect2(766,162,318,26),17,tint)
	var stats := LootData.gear_stats(g,equipped.get("盾牌")==selected)
	var rows := []
	for key in stats:
		var text := LootData.describe({key:stats[key]})
		if text!="": rows.append(text)
	var high := minf(27,104.0/maxi(1,ceili(rows.size()/2.0)))
	for i in rows.size(): line(tr(rows[i]),Rect2(668+i%2*208,195+floori(i/2.0)*high,202,high),17)
	label("卡槽　%d / %d"%[g.cards.size(),LootData.sockets(g)],668,304,16)
	if not g.get("afx",[]).is_empty(): button("特殊效果",932,298,150,32,effects,UiStyle.AMBER)
	var count := LootData.sockets(g)
	if count==0: label("這件裝備沒有卡槽",668,338,16,UiStyle.TEXT_SOFT)
	var sw := floori(414.0/maxi(2,count))-5
	for i in count:
		var x: int = 668+(sw+5)*i
		if i<g.cards.size():
			var id: String = g.cards[i]
			var remove := button("拆下 %d"%(i+1),x,334,sw,42,remove_card.bind(id),UiStyle.PAPER_DARK,LootData.icon({"type":"card","id":id}))
			remove.set_meta("hint_sheet",card_hint(id,remove.icon))
		else: button("＋ 插卡" if sw>120 or LocaleText.current==null else "＋",x,334,sw,42,pick_card,UiStyle.STICKER)
	if wearing: button("卸下",668,386,414,46,wear.bind(""),UiStyle.PAPER)
	elif reason!="":
		var stop := button(reason,668,386,414,46,func(): pass,Color("#f0c4b4"))
		stop.disabled = true
		stop.add_theme_stylebox_override("disabled",UiStyle.box(Color("#f6d3c5"),10,3,Color("#a01921")))
		stop.add_theme_color_override("font_disabled_color",Color("#a01921"))
		UiStyle.fit(stop,414,17)
	else:
		var pair := ""
		if slot=="飾品": pair = "飾品Ⅱ"
		elif slot=="武器" and equipped.has("武器") and bag.can_equip(job,selected,"盾牌"): pair = "盾牌"
		button("穿戴",668,386,414 if pair=="" else 204,46,wear.bind(slot),UiStyle.MOSS)
		if pair!="":
			var second := button("穿戴至飾品Ⅱ" if slot=="飾品" else "拿在左手（雙持）",878,386,204,46,wear.bind(pair),UiStyle.MOSS)
			UiStyle.fit(second,204,16)
	if g.plus<10:
		var hammer := button("精煉 +%d　%d%%　%d 金幣 ＋ 精煉石 ×1"%[g.plus+1,LootData.SUCCESS[g.plus],50*(g.plus+1)],668,440,414,42,refine,UiStyle.STICKER)
		UiStyle.fit(hammer,414,16)
		hammer.set_meta("hint_sheet",refine_hint(g))
		if g.plus>=4: label("失敗退 1 級，最低保留 +4",670,485,13,UiStyle.TEXT_SOFT)
	else:
		var full := UiStyle.label("精煉已滿 +10",17)
		full.position = Vector2(670,449)
		full.mouse_filter = Control.MOUSE_FILTER_STOP
		full.set_meta("hint_sheet",refine_hint(g))
		board.add_child(full)
	if held: label("已上鎖，解鎖後才能分解",670,514,16,UiStyle.TEXT_SOFT)
	elif bag.in_use(selected): label("所有職業卸下後才能分解",670,514,16,UiStyle.TEXT_SOFT)
	else:
		var sell := "分解　＋%d 金幣%s"%[LootData.SELL[g.q]*g.stage,"、精煉石 ×1" if g.q>=3 else ""]
		var trash := button("再次點擊確認分解（退還卡片）" if confirm else sell,668,506,414,38,salvage,Color("#ff9981") if confirm else UiStyle.PAPER_DARK)
		UiStyle.fit(trash,414,16)


func detail_icon(icon: Texture2D, frame: Color, got := true) -> void:
	var b := UiStyle.tile(board,Vector2(666,100),Vector2.ONE*86,icon,frame,false,func(): pass)
	b.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if not got: b.get_node("Art").modulate = Color(0.25,0.2,0.2,0.45)


# One line that shrinks instead of wrapping. The text is already translated.
func line(text: String, rect: Rect2, point: int, tint := UiStyle.INK, parent: Control = board, middle := false) -> void:
	while point>11 and UiStyle.BOLD.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,point).x>rect.size.x: point -= 1
	var l := UiStyle.label(text,point,tint)
	l.add_theme_font_override("font",UiStyle.BOLD)
	l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	if middle: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.clip_text = true
	l.position = rect.position
	parent.add_child(l)
	l.size = rect.size


func refine_hint(g: Dictionary) -> Array:
	var lines := ["◆ "+LootData.title(g),"每次消耗 1 顆精煉石。失敗退 1 級，最低保留 +4。"]
	var preview := g.duplicate()
	var before := LootData.gear_stats(preview,bag.worn.get(job,{}).get("盾牌")==selected)
	for i in LootData.SUCCESS.size():
		var next: bool = i==g.plus
		lines.append(("▶ " if next else "✓ " if i<g.plus else "")+"+%d · %d%%   %d G"%[i+1,LootData.SUCCESS[i],50*(i+1)])
		if next:
			preview.plus = i+1
			var after := LootData.gear_stats(preview,bag.worn.get(job,{}).get("盾牌")==selected)
			for key in after:
				if after[key]>before.get(key,0): lines.append("★ "+LootData.describe({key:after[key]-before.get(key,0)}))
	return ["精煉裝備","\n".join(lines),LootData.icon(g)]


func card_hint(id: String, icon: Texture2D) -> Array:
	var key: String = LegacyIds.CARDS.find_key(id)
	var source: Array = Advancement.data.cardSources[key]
	var lines := [source[3],"◆ "+source[2],source[0]+"   "+source[1]]
	var special: Dictionary = Advancement.data.cards.get(key,{})
	if not special.is_empty():
		lines.append("★ "+special.name+" · "+special.text)
		lines.append("同名卡片的特殊效果只計算一次。")
	var used := 0
	for uid in bag.gear:
		var gear: Dictionary = bag.gear[uid]
		if id not in gear.cards: continue
		used += 1
		if used<=4: lines.append(LootData.title(gear)+(" · 穿戴中" if uid in bag.worn.get(job,{}).values() else ""))
	lines.insert(1,"卡片匣   %d · 已插 %d"%[bag.cards.get(id,0),used])
	lines.append("同名卡每件限一張，每個角色最多三張生效。卡片可以免費拆下來換。")
	return [LootData.CARDS[id].name,"\n".join(lines),icon]


func card_detail(equipped: Dictionary) -> void:
	var key: String = LegacyIds.CARDS.find_key(selected)
	var source: Array = Advancement.data.cardSources[key]
	var kind := card_kind(selected)
	var got: bool = bag.cards.get(selected,0)>0
	detail_icon(LootData.icon({"type":"card","id":selected}),UiStyle.tier_color(kind),got)
	line(tr(LootData.CARDS[selected].name),Rect2(766,98,318,34),22)
	line(tr("小怪" if kind==1 else "小王" if kind==3 else "首領")+" · "+(tr("持有 %d 張")%bag.cards[selected] if got else tr("還沒拿到")),Rect2(766,132,318,24),16,UiStyle.tier_color(kind).darkened(0.35))
	line(tr(source[2]),Rect2(766,157,318,26),15,UiStyle.TEXT_SOFT)
	line(tr(source[3]),Rect2(668,192,414,30),19,UiStyle.MOSS_DARK)
	var special: Dictionary = Advancement.data.cards.get(key,{})
	if not special.is_empty():
		var words := tr(special.name)+" · "+tr(special.text)
		var point := 15
		while point>10 and board.get_theme_font("font","Label").get_multiline_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,414,point).y>54: point -= 1
		label(words,668,223,point,UiStyle.INK,414)
		board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	else: label("同名卡每件限一張，每個角色最多三張生效。",668,228,15,UiStyle.TEXT_SOFT,414)
	label("插到哪一件裝備？",668,290,17)
	var places := []
	for slot in LootData.SLOTS:
		var uid: String = equipped.get(slot,"")
		if uid!="" and LootData.sockets(bag.gear[uid])>0: places.append(uid)
	if not bag.gear.has(target): target = ""
	if target!="" and target not in places: places.push_front(target)
	if target=="":
		for uid in places:
			if socket_block(uid)=="":
				target = uid
				break
	for i in places.size():
		var g: Dictionary = bag.gear[places[i]]
		var b := UiStyle.tile(board,Vector2(672+i%6*69,322+floori(i/6.0)*68),Vector2.ONE*60,LootData.icon(g),UiStyle.tier_color(g.q),places[i]==target,aim.bind(places[i]))
		UiStyle.gear_hint(b,g)
		UiStyle.badge(b,"%d/%d"%[g.cards.size(),LootData.sockets(g)],true,true,Color.WHITE if g.cards.size()<LootData.sockets(g) else Color("#ffb0a0"))
	if places.is_empty(): label("身上的裝備都沒有卡槽，先到背包選一件有卡槽的。",668,326,16,UiStyle.TEXT_SOFT,414)
	var reason := "還沒拿到這張卡" if not got else "先選一件裝備" if target=="" else socket_block(target)
	if target!="": line(tr("插到")+"　"+tr(LootData.title(bag.gear[target])),Rect2(668,458,414,26),16)
	var put := button("插入卡片" if reason=="" else reason,668,490,414,50,insert_card,UiStyle.MOSS if reason=="" else UiStyle.PAPER_DARK)
	UiStyle.fit(put,414,18)
	put.disabled = reason!=""


func aim(uid: String) -> void:
	target = uid
	message = ""
	refresh()


func socket_block(uid: String) -> String:
	var g: Dictionary = bag.gear[uid]
	if selected in g.cards: return "這件已經插了同名卡"
	return "" if g.cards.size()<LootData.sockets(g) else "這件的卡槽滿了"


# 二十四隻寵物一次看完：有的排前面，還沒拿到的淡色蛋排後面。
func pet_page() -> void:
	var ids := []
	for stage: Dictionary in Advancement.data.stages:
		for key: String in stage.pets: ids.append(LegacyIds.PETS[key])
	ids = ids.filter(func(id): return bag.pets.has(id))+ids.filter(func(id): return not bag.pets.has(id))
	if not selected in ids: selected = bag.active if bag.active!="" else ids[0]
	line(tr("已孵化　%d / 24")%bag.pets.size(),Rect2(26,88,230,28),17)
	line(tr("出戰中")+"   "+(tr(LootData.pet_name(bag.active,bag.evolution.get(bag.active,0)))+"   "+tr(UiStyle.pet_bonus(store,bag.active,bag.pet_level(bag.active))) if bag.active!="" else tr("還沒有")),Rect2(262,88,366,28),16,UiStyle.MOSS_DARK if bag.active!="" else UiStyle.TEXT_SOFT)
	(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	for i in ids.size():
		var id: String = ids[i]
		var b := Journal.pet_tile(board,bag,id,Vector2(28+i%6*102,126+i/6*110),92,id==selected,select.bind(id))
		b.set_meta("hint_sheet",UiStyle.pet_hint(store,id,b.get_node("Art").texture))
	line(tr("每局只能帶一隻寵物。寵物不攻擊，也不會受傷。"),Rect2(28,564,600,26),15,UiStyle.TEXT_SOFT)
	pet_detail()


func pet_detail() -> void:
	var owned := bag.pets.has(selected)
	var level := bag.pet_level(selected)
	var evo: int = bag.evolution.get(selected,0)
	var source: Array = Advancement.data.petSources[LegacyIds.PETS.find_key(selected)]
	var paper := Panel.new()
	paper.add_theme_stylebox_override("panel",UiStyle.box(Color("#fff9e6"),13,3,UiStyle.INK,3))
	paper.position = Vector2(648,88)
	paper.size = Vector2(450,502)
	board.add_child(paper)
	var art := UiStyle.tile(paper,Vector2(16,16),Vector2.ONE*136,LootData.icon({"type":"pet" if owned else "egg","id":selected}),Journal.pet_frame(selected,owned),false,func(): pass)
	art.mouse_filter = Control.MOUSE_FILTER_IGNORE
	line(tr(LootData.pet_name(selected,evo)),Rect2(168,14,266,38),24,UiStyle.INK,paper)
	line((tr(["幼體","成長體","完全體"][evo])+"  "+"★".repeat(evo)).strip_edges() if owned else tr("還沒孵出來"),Rect2(168,54,266,26),17,UiStyle.MOSS_DARK if owned else Color("#a01921"),paper)
	if owned:
		line("Lv %d"%level,Rect2(168,84,90,32),22,UiStyle.INK,paper)
		if selected==bag.active: line("✓ "+tr("出戰中"),Rect2(168,120,266,28),17,UiStyle.MOSS_DARK,paper)
	else:
		line(tr("掉蛋的敵人"),Rect2(168,88,266,24),15,UiStyle.TEXT_SOFT,paper)
		line(tr(source[0]),Rect2(168,112,266,28),18,UiStyle.INK,paper)
	# 等級一階一階往上，現在這一階用黃底。
	line(tr("各等級的加成"),Rect2(18,164,414,24),15,UiStyle.TEXT_SOFT,paper)
	for i in 5:
		var now := owned and i+1==level
		var row := Panel.new()
		row.add_theme_stylebox_override("panel",UiStyle.box(UiStyle.STICKER if now else Color("#f6e6bf"),8,2 if now else 0))
		row.position = Vector2(16,190+i*33)
		row.size = Vector2(418,30)
		paper.add_child(row)
		line("Lv %d"%(i+1),Rect2(12,1,60,28),15,UiStyle.INK,row)
		line(tr(UiStyle.pet_bonus(store,selected,i+1)),Rect2(78,1,330,28),17,UiStyle.INK,row)
	if owned:
		var goal: int = LootData.BOND[mini(level,4)]
		line(tr("親密度")+"   "+("%d / %d"%[bag.pets[selected],goal] if level<5 else tr("已經最高")),Rect2(18,364,414,24),16,UiStyle.INK,paper)
		for fill in [[1.0,Color("#dcc79a")],[1.0 if level==5 else float(bag.pets[selected])/goal,UiStyle.MOSS]]:
			if fill[0]<=0: continue
			var strip := Panel.new()
			strip.add_theme_stylebox_override("panel",UiStyle.box(fill[1],7,0))
			strip.position = Vector2(18,391)
			strip.size = Vector2(maxf(414*fill[0],14),14)
			paper.add_child(strip)
	var ready: bool = owned and level==5 and bag.evolve_cost(selected)>0
	line(tr("親密度滿了，可以找寵物管理員進化！" if ready else "出戰每存活一分鐘，結算時親密度 +1" if owned else "拿到蛋之後，結算時就會孵化。"),Rect2(18,411,414,26),15,Color("#a4570a") if ready else UiStyle.TEXT_SOFT,paper)
	var go := sheet_button("尚未取得" if not owned else "休息" if selected==bag.active else "帶牠出戰",Rect2(664,532,418,46),UiStyle.MOSS if owned and selected!=bag.active else Color("#fffaf0"),deploy,18)
	if not owned:
		go.disabled = true
		go.add_theme_stylebox_override("disabled",UiStyle.box(Color("#e6d3a8"),10,3,Color("#a08c68")))
		go.add_theme_color_override("font_disabled_color",Color("#85735a"))


func commit(text: String) -> void:
	wallet_changed.emit(store.gold)
	message = text if store.save_file() else "存檔失敗，請檢查儲存空間"
	confirm = false
	refresh()


func deploy() -> void:
	bag.active = "" if selected==bag.active else selected
	commit("已更新出戰寵物")


func wear(slot: String) -> void:
	if slot=="":
		bag.worn[job].erase(bag.worn[job].find_key(selected))
		bag.fix_hands(job)
	else:
		var g: Dictionary = bag.gear[selected]
		var reason := Advancement.blocked(store,g)
		if reason!="" or not bag.equip(job,selected,slot):
			message = reason if reason!="" else "職業或轉職階級不符"
			refresh()
			return
	commit("已更新穿戴配置")


func pick_card() -> void:
	target = selected
	switch("card")


func insert_card() -> void:
	if bag.socket(target,selected):
		tab = "gear"
		selected = target
		commit("卡片已插入")
	else:
		message = "沒有空卡槽，或已插入同名卡"
		refresh()


func remove_card(id: String) -> void:
	if bag.unsocket(selected,id): commit("卡片已退回背包")


func refine() -> void:
	var before: int = bag.gear[selected].plus
	var cost := bag.refine(selected,store.gold,randf())
	if cost==0:
		message = "金幣或精煉石不足"
		refresh()
		return
	store.gold -= cost
	commit("精煉成功" if bag.gear[selected].plus>before else "精煉失敗")


func salvage() -> void:
	if not confirm:
		confirm = true
		refresh()
		return
	store.gold += bag.dismantle(selected)
	commit("已分解，卡片退回背包")


func open_bulk() -> void:
	var shade := ColorRect.new()
	shade.color = UiStyle.OVERLAY
	board.add_child(shade)
	shade.set_anchors_preset(PRESET_FULL_RECT)
	fill_bulk(shade,false)


func bulk_button(parent: Control, text: String, rect: Rect2, bg: Color, action: Callable, point := 17) -> Button:
	var b := UiStyle.button(text,point,bg)
	b.position = rect.position
	b.pressed.connect(action)
	parent.add_child(b)
	b.size = rect.size
	return b


func bulk_text(parent: Control, text: String, rect: Rect2, point: int, tint := UiStyle.INK) -> void:
	var l := UiStyle.label(text,point,tint)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.position = rect.position
	parent.add_child(l)
	l.size = rect.size


func fill_bulk(shade: ColorRect, sure: bool) -> void:
	for old in shade.get_children():
		shade.remove_child(old)
		old.queue_free()
	var card := Panel.new()
	card.add_theme_stylebox_override("panel",UiStyle.box(UiStyle.PAPER,16,4,UiStyle.INK,8))
	card.position = Vector2(180,58)
	card.size = Vector2(760,494)
	shade.add_child(card)
	bulk_text(card,"大量分解",Rect2(30,20,420,40),26)
	bulk_button(card,"返回",Rect2(610,20,120,42),UiStyle.MOSS,shade.queue_free)
	bulk_text(card,"要分解的品階",Rect2(30,76,500,26),17,UiStyle.TEXT_SOFT)
	var have := [0,0,0,0,0,0]
	for uid in bag.gear:
		if not bag.in_use(uid) and not bag.locked(uid): have[bag.gear[uid].q] += 1
	for g in bag.reserve: have[g.q] += 1
	for q in 6:
		var on: bool = q in bulk.q
		var tier := bulk_button(card,("✓ " if on else "")+tr(GameData.TIER_NAMES[q])+"   %d"%have[q],Rect2(30+q%3*236,106+q/3*58,228,50),UiStyle.PAPER.lerp(UiStyle.tier_color(q),0.55) if on else Color("#fffaf0"),func():
			if q in bulk.q: bulk.q.erase(q)
			else: bulk.q.append(q)
			fill_bulk(shade,false))
		if not on: tier.add_theme_color_override("font_color",UiStyle.TEXT_SOFT)
	bulk_text(card,"留下來不分解",Rect2(30,232,500,26),17,UiStyle.TEXT_SOFT)
	for row in [["better","比身上好的裝備"],["special","精煉過、插了卡或有特殊效果的裝備"]]:
		var key: String = row[0]
		bulk_button(card,("✓ " if bulk[key] else "")+tr(row[1]),Rect2(30 if key=="better" else 266,262,228 if key=="better" else 464,50),UiStyle.STICKER if bulk[key] else Color("#fffaf0"),func():
			bulk[key] = not bulk[key]
			fill_bulk(shade,false),16)
	var list := bag.junk(job,bulk.q,bulk.better,bulk.special,Advancement.rank(store))
	var total: int = list.gear.size()+list.reserve.size()
	bulk_text(card,tr("分解 %d 件　（背包 %d、暫存 %d）")%[total,list.gear.size(),list.reserve.size()],Rect2(30,328,700,32),20)
	bulk_text(card,tr("得到 %d 金幣、%d 顆精煉石。穿戴中和上鎖的不會動，插著的卡片會退還。")%[list.gold,list.stones],Rect2(30,362,700,48),16,UiStyle.TEXT_SOFT)
	var go := bulk_button(card,tr("再按一次，分解 %d 件")%total if sure else "分解",Rect2(30,420,700,52),Color("#ff9981") if sure else UiStyle.AMBER,func():
		if not sure:
			fill_bulk(shade,true)
			return
		store.gold += bag.dismantle_all(list)
		selected = ""
		page = 0
		commit(tr("已分解 %d 件　＋%d 金幣　＋%d 精煉石")%[total,list.gold,list.stones]),20)
	go.disabled = total==0


func effects() -> void:
	var g: Dictionary = bag.gear[selected]
	var shade := ColorRect.new()
	shade.color = UiStyle.OVERLAY
	board.add_child(shade)
	shade.set_anchors_preset(PRESET_FULL_RECT)
	var center := CenterContainer.new()
	shade.add_child(center)
	center.set_anchors_preset(PRESET_FULL_RECT)
	var box := UiStyle.panel(UiStyle.PAPER,14,8)
	center.add_child(box)
	var body := VBoxContainer.new()
	body.add_theme_constant_override("separation",10)
	box.add_child(body)
	var back := UiStyle.button("返回",18,UiStyle.MOSS,Vector2(780,46))
	back.pressed.connect(shade.queue_free)
	body.add_child(back)
	var fused := false
	for a in g.afx:
		var d: Dictionary = Advancement.data.affixes[a.id]
		var line := UiStyle.label(tr(d.name)+"   ·   "+tr(Advancement.affix_text(a,g.q)),17,Color("#792193"))
		line.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		line.custom_minimum_size.x = 780
		body.add_child(line)
		if a.has("fz"):
			fused = true
			var pair := [a.id,a.fz2]
			pair.sort()
			var result: Dictionary = Advancement.data.fusions["+".join(pair)]
			body.add_child(UiStyle.label(tr(result.name)+"  "+tr(result.text),16,UiStyle.MOSS_DARK))
	if fused: return
	body.add_child(UiStyle.label("後綴合成 · 成敗都消耗材料，插卡退還",17))
	var scroll := ScrollContainer.new()
	scroll.custom_minimum_size = Vector2(800,244)
	body.add_child(scroll)
	var list := VBoxContainer.new()
	scroll.add_child(list)
	for uid in bag.gear:
		if uid==selected or bag.in_use(uid): continue
		var mat: Dictionary = bag.gear[uid]
		for ai in g.afx.size():
			for bi in mat.get("afx",[]).size():
				var info := Advancement.fusion(g,g.afx[ai],mat,mat.afx[bi])
				var text := "%s  #%s   →   %s   %d%%   %d G   %s ×3\n%s"%[tr(LootData.title(mat)),uid,tr(info.recipe.name),info.chance,info.cost,tr("精煉石"),tr(info.recipe.text)]
				var b := UiStyle.button(text,16,UiStyle.PAPER_DARK,Vector2(765,72))
				b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
				list.add_child(b)
				UiStyle.gear_hint(b,mat)
				b.pressed.connect(confirm_fusion.bind(b,ai,uid,bi),CONNECT_ONE_SHOT)
	if not list.get_child_count(): list.add_child(UiStyle.label("沒有可用的材料",17))


func confirm_fusion(b: Button, ai: int, uid: String, bi: int) -> void:
	b.text = "再次點擊確認合成"
	b.pressed.connect(func(): commit(Advancement.fuse(store,selected,ai,uid,bi,randf())),CONNECT_ONE_SHOT)
