class_name InventoryPanel
extends ColorRect

signal closed
signal wallet_changed(gold: int)
const PAGE := 6
# Reserve the bottom of the preview for the score and auto-equip button.
const PREVIEW_FEET := Vector2(175,186)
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
	board.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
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
	var modes := ["gear","card","pet"]
	var links := ["equip","gear","card","character","talent","pet"]
	for i in links.size():
		var id: String = links[i]
		var link := button(["裝備 E","背包 B","卡片 K","數值 C","天賦 T","寵物 P"][i],14+i*103,16,96,43,open_tab.bind(id),UiStyle.AMBER if tab==id else UiStyle.PAPER)
		if LocaleText.lang=="ja": link.add_theme_font_size_override("font_size",13)
		link.size = Vector2(96,43)
	label("%s  Lv %d    %d G"%[tr(Advancement.title(job,store.legacy)),store.base_level,store.gold],650,24,18,UiStyle.PAPER)
	button("關閉  Esc",975,17,125,41,closed.emit,UiStyle.MOSS)
	if tab=="equip":
		equipment(equipped)
		return
	label("穿戴部位",25,88,19)
	button("全部",168,86,78,32,switch.bind(tab),UiStyle.PAPER_DARK)
	for i in LootData.SLOTS.size():
		var slot: String = LootData.SLOTS[i]
		var uid: String = equipped.get(slot,"")
		var title := slot_name(slot)+"　—"
		var icon: Texture2D
		if uid!="":
			title = slot_name(slot)+"　"+LootData.base_name(bag.gear[uid])
			icon = LootData.icon(bag.gear[uid])
		var equipped_button := button(title,21,127+i*43,228,38,choose_slot.bind(slot,uid),UiStyle.MOSS if filter==slot or (uid!="" and uid==target and tab=="card") else UiStyle.PAPER_DARK,icon)
		# 英文、日文名稱比較長，不要撐到隔壁那一欄。
		equipped_button.clip_text = true
		equipped_button.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		equipped_button.size = Vector2(228,38)
		if uid!="": UiStyle.gear_hint(equipped_button,bag.gear[uid],slot=="盾牌")
	var ids := []
	if tab=="gear":
		ids = bag.gear.keys()
		ids.reverse()
		if order==1: ids.sort_custom(func(a,b):return LootData.score(bag.gear[a])>LootData.score(bag.gear[b]))
		if order==2: ids.sort_custom(func(a,b):return bag.gear[a].q>bag.gear[b].q)
		if filter!="":
			ids = ids.filter(func(uid):return bag.can_equip(job,uid,filter) or LootData.BASE[bag.gear[uid].id].slot==filter.trim_suffix("Ⅱ"))
	elif tab=="card":
		for id in bag.cards:
			if bag.cards[id]>0: ids.append(id)
	else:
		ids = bag.pets.keys()
	var last := maxi(0,ceili(float(ids.size())/PAGE)-1)
	page = mini(page,last)
	if not selected in ids: selected = "" if ids.is_empty() else ids[page*PAGE]
	if selected!="": page = floori(float(ids.find(selected))/PAGE)
	var heading := "裝備 %d / 200　%s"%[bag.gear.size(),filter]
	if tab=="card": heading = "可插入的卡片　%d 種"%ids.size()
	if tab=="pet": heading = "已孵化　%d / 24"%ids.size()
	label(heading,278,88,16)
	if tab=="gear": button(["取得時間","裝備分數","品階"][order],520,83,118,36,sort_gear,UiStyle.STICKER)
	for i in mini(PAGE,ids.size()-page*PAGE):
		var id: String = ids[page*PAGE+i]
		var d: Dictionary = bag.gear[id] if tab=="gear" else {"type":tab,"id":id}
		var text := LootData.title(d)
		var tint := UiStyle.PAPER
		if tab=="gear":
			if id in equipped.values(): text += "　穿戴中"
			text += "\n"+("第%d階" if LocaleText.lang=="zh" else "T%d")%d.stage+"　%s　分數 %d"%[GameData.TIER_NAMES[d.q],LootData.score(d)]
			tint = tint.lerp(UiStyle.tier_color(d.q),0.27)
		elif tab=="card": text += "　× %d"%bag.cards[id]
		else: text += "　Lv %d%s"%[bag.pet_level(id),"　出戰中" if id==bag.active else ""]
		var entry := button(text,276,127+63*i,362,57,select.bind(id),UiStyle.AMBER if id==selected else tint,LootData.icon(d))
		entry.clip_text = true
		entry.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		entry.size = Vector2(362,57)
		if tab=="gear": UiStyle.gear_button(entry,d,60)
		elif tab=="card": entry.set_meta("hint_sheet",card_hint(id,entry.icon))
		else: entry.set_meta("hint_sheet",UiStyle.pet_hint(store,id,entry.icon))
	button("上一頁",276,513,110,37,turn.bind(-1),UiStyle.PAPER_DARK).disabled = page==0
	label("%d / %d"%[page+1,last+1],431,519)
	button("下一頁",528,513,110,37,turn.bind(1),UiStyle.PAPER_DARK).disabled = page==last
	if selected=="":
		label(["擊殺敵人後靠近撿取裝備。\n擊敗首領必得精良以上裝備。","撿到怪物卡後，選擇有卡槽的裝備來插卡。","撿到寵物蛋後會在結算時孵化。\n重複的蛋自動換成 200 金幣。"][modes.find(tab)],678,165,19,UiStyle.TEXT_SOFT,400)
	elif tab=="gear": gear_detail(equipped)
	elif tab=="card": card_detail()
	else: pet_detail()
	var counts := "精煉石　%d"%bag.stone_count()
	if not bag.reserve.is_empty(): counts += "　暫存 %d 件，分解後自動補入"%bag.reserve.size()
	label(counts,24,568,16,UiStyle.TEXT_SOFT)
	if tab=="gear": button("大量分解",468,557,170,40,open_bulk,UiStyle.AMBER)
	label(message,660,565,17,UiStyle.MOSS_DARK)


func open_tab(id: String) -> void:
	if id in ["character","talent"]: get_tree().current_scene.open_panel(id)
	else:
		get_tree().current_scene.panel_open = id
		switch(id)


func toggle_preview() -> void:
	show_weapon = not show_weapon
	refresh()


func sort_gear() -> void:
	order = (order+1)%3
	page = 0
	select("")


func slot_name(slot: String) -> String:
	if slot=="盾牌" and Advancement.data.classGear[Advancement.cls(job)].has("dual"):
		return tr("左手（盾牌或副手）")
	return tr(slot)


func equipment(equipped: Dictionary) -> void:
	for i in LootData.SLOTS.size():
		var slot: String = LootData.SLOTS[i]
		var uid: String = equipped.get(slot,"")
		var g: Dictionary = bag.gear.get(uid,{})
		var text := slot_name(slot)+"\n"+(tr(LootData.base_name(g)) if not g.is_empty() else tr("空"))
		if slot=="盾牌" and bag.main_type(job) in Advancement.data.twoHand:
			text = slot_name(slot)+"\n"+tr("雙手武器")
		var empty_icon: String = ["legacy/equip_iron_sword","legacy/equip_buckler","legacy/equip_leather_cap","legacy/equip_mask","legacy/equip_hood","legacy/equip_plate_armor","battle/item_cloak","battle/item_boots","legacy/equip_earring","legacy/equip_moonstone_ring"][i]
		var icon := SpriteLibrary.texture(empty_icon+".webp") if g.is_empty() else LootData.icon(g)
		var b := button(text,25 if i<5 else 778,92+(i%5)*65,317,58,inspect_slot.bind(i),UiStyle.AMBER if i==slot_index else Color("#fff9e8"),icon)
		b.add_theme_constant_override("h_separation",16)
		if not g.is_empty(): UiStyle.gear_hint(b,g,slot=="盾牌")
		if g.is_empty():
			for state in ["icon_normal_color","icon_hover_color","icon_pressed_color"]: b.add_theme_color_override(state,Color(0.55,0.42,0.32,0.42))
	var center := Panel.new()
	center.add_theme_stylebox_override("panel",UiStyle.box(Color("#f3dcae"),16,3,UiStyle.INK,4))
	center.size = Vector2(394,318)
	center.position = Vector2(363,92)
	center.draw.connect(func():
		center.draw_circle(Vector2(197,128),111,Color("#fff6d6"))
		center.draw_arc(Vector2(197,128),116,0,TAU,84,Color("#cb9d52"),2,true)
		center.draw_set_transform(PREVIEW_FEET+Vector2(12,0),0,Vector2(1,0.22))
		center.draw_circle(Vector2.ZERO,86,Color(0,0,0,0.13)))
	board.add_child(center)
	var tier := Advancement.rank(store)
	var art := Jobs.portrait(Jobs.IDS.find(job),tier>0,store.legacy.get("gender","m"),tier==2)
	var main: Dictionary = bag.gear.get(equipped.get("武器",""),{})
	var weapon := LootData.icon(main) if not main.is_empty() else SpriteLibrary.texture("icon_basic_sword.png")
	button("",697,105,46,40,toggle_preview,UiStyle.PAPER,art if show_weapon else weapon)
	var avatar := HeroView.new()
	avatar.configure(Jobs.IDS.find(job),tier,store.legacy.get("gender","m"),PREVIEW_HEIGHT,bag)
	avatar.position = PREVIEW_FEET
	avatar.action = "attack" if show_weapon else "idle"
	center.add_child(avatar)
	label("裝備分數 %d"%bag.score(job),500,323,17,UiStyle.MOSS_DARK)
	button("一鍵穿裝",439,352,242,44,auto_wear,UiStyle.AMBER)
	var detail := Panel.new()
	detail.add_theme_stylebox_override("panel",UiStyle.box(Color("#fff9e6"),13,3,UiStyle.INK,3))
	detail.position = Vector2(23,425)
	detail.size = Vector2(1074,160)
	board.add_child(detail)
	var focus: String = LootData.SLOTS[slot_index]
	var current: String = equipped.get(focus,"")
	UiStyle.gear_text(board,bag.gear.get(current,{}),slot_name(focus)+"   ·   "+("空" if current=="" else LootData.title(bag.gear[current])),Rect2(45,436,620,40),20)
	if current!="":
		UiStyle.gear_text(board,bag.gear[current],LootData.describe(LootData.gear_stats(bag.gear[current],focus=="盾牌")),Rect2(45,476,619,60),16,true)
		button("卸下",691,449,142,51,unequip.bind(current))
	var candidates := 0
	for other in bag.gear:
		if other not in equipped.values() and bag.can_equip(job,other,focus): candidates += 1
	label(tr("可以換的裝備")+"   × %d"%candidates,857,521,16,UiStyle.TEXT_SOFT)
	var inspect := button("在背包裡看",854,449,230,51,choose_slot.bind(focus,current),UiStyle.MOSS)
	var options := []
	for uid in bag.gear:
		if uid not in equipped.values() and bag.can_equip(job,uid,focus):
			options.append(LootData.title(bag.gear[uid])+"   "+str(LootData.score(bag.gear[uid])))
			if options.size()==8: break
	if not options.is_empty(): inspect.set_meta("hint_sheet",["可以換的裝備","\n".join(options)])
	label(message,45,548,17,UiStyle.MOSS_DARK)


func inspect_slot(index: int) -> void:
	slot_index = index
	refresh()


func unequip(uid: String) -> void:
	selected = uid
	wear("")


func auto_wear() -> void:
	var used := []
	for slot in LootData.SLOTS:
		var best: String = bag.worn.get(job,{}).get(slot,"")
		var score := LootData.score(bag.gear[best]) if best!="" else -1
		for uid in bag.gear:
			var g: Dictionary = bag.gear[uid]
			if uid in used or bag.in_use(uid) or not bag.can_equip(job,uid,slot): continue
			if g.has("legacy_base"):
				var base: Dictionary = Advancement.data.bases[g.legacy_base]
				if int(g.rank)>Advancement.rank(store)+1 or (base.saint and (base.cls!=Advancement.cls(job) or Advancement.rank(store)<2)): continue
			if LootData.score(g)>score:
				score = LootData.score(g)
				best = uid
		if best!="":
			bag.equip(job,best,slot)
			used.append(best)
	commit("已更新穿戴配置")


func turn(step: int) -> void:
	page += step
	select("")


func choose_slot(slot: String, uid: String) -> void:
	if tab=="card" and uid!="":
		target = uid
		select(selected)
	else:
		tab = "gear"
		filter = slot
		page = 0
		select(uid)


func gear_detail(equipped: Dictionary) -> void:
	var g: Dictionary = bag.gear[selected]
	var slot: String = LootData.BASE[g.id].slot
	var wearing := equipped.values().has(selected)
	UiStyle.gear_text(board,g,LootData.title(g),Rect2(668,83,270 if g.get("afx",[]).size() else 420,42),21)
	if not g.get("afx",[]).is_empty():
		button("特殊效果",941,86,147,35,effects,UiStyle.AMBER)
	label("%s　%s　T%d · %s"%[slot,GameData.TIER_NAMES[g.q],g.stage,StageData.TITLES[g.stage-1]],669,127,17,UiStyle.MOSS_DARK)
	UiStyle.gear_text(board,g,LootData.describe(LootData.gear_stats(g,equipped.get("盾牌")==selected)),Rect2(669,154,420,64),14,true)
	var compare: String = equipped.get("飾品Ⅱ" if filter=="飾品Ⅱ" else slot,"")
	if wearing: label("已穿戴　同一件裝備的強化與卡片跨職業共用",669,222,16,UiStyle.TEXT_SOFT)
	elif compare!="": label("與目前裝備比較　分數 %+d"%(LootData.score(g)-LootData.score(bag.gear[compare])),669,222,16,UiStyle.TEXT_SOFT)
	if wearing: button("卸下",670,256,198,40,wear.bind(""),UiStyle.MOSS)
	elif not bag.can_equip(job,selected,slot):
		var blocked: bool = slot=="盾牌" and bag.main_type(job) in Advancement.data.twoHand
		label("拿著雙手武器時不能拿盾牌" if blocked else "職業或轉職階級不符",670,256,16,UiStyle.TEXT_SOFT,416)
	else:
		button("穿戴",670,256,198,40,wear.bind(slot),UiStyle.MOSS)
		if slot=="武器" and equipped.has("武器") and bag.can_equip(job,selected,"盾牌"):
			button("拿在左手（雙持）",881,256,206,40,wear.bind("盾牌"),UiStyle.MOSS)
		if slot=="飾品": button("穿戴至飾品Ⅱ",881,256,206,40,wear.bind("飾品Ⅱ"),UiStyle.MOSS)
	label("卡槽　%d / %d"%[g.cards.size(),LootData.sockets(g)],669,311)
	var sw := 416 / maxi(2,LootData.sockets(g))-5
	for i in LootData.sockets(g):
		var x: int = 670+(sw+5)*i
		if i<g.cards.size():
			var id: String = g.cards[i]
			var remove := button("拆下 %d"%(i+1),x,344,sw,40,remove_card.bind(id),UiStyle.PAPER_DARK,LootData.icon({"type":"card","id":id}))
			remove.set_meta("hint_sheet",card_hint(id,remove.icon))
		else: button("＋ 插卡" if sw>120 or LocaleText.current==null else "＋",x,344,sw,40,pick_card,UiStyle.AMBER)
	if g.plus<10:
		var cost: int = 50*(g.plus+1)
		var hammer := button("精煉 +%d　%d%%　%d 金幣 ＋ 精煉石 ×1"%[g.plus+1,LootData.SUCCESS[g.plus],cost],670,399,416,40,refine,UiStyle.STICKER)
		hammer.set_meta("hint_sheet",refine_hint(g))
		if g.plus>=4: label("失敗退 1 級，最低保留 +4",670,443,15,UiStyle.TEXT_SOFT)
	else:
		var full := UiStyle.label("精煉已滿 +10",17)
		full.position = Vector2(670,410)
		full.mouse_filter = Control.MOUSE_FILTER_STOP
		full.set_meta("hint_sheet",refine_hint(g))
		board.add_child(full)
	if bag.in_use(selected): label("所有職業卸下後才能分解",670,494,16,UiStyle.TEXT_SOFT)
	else:
		var sell := "分解　＋%d 金幣%s"%[LootData.SELL[g.q]*g.stage,"、精煉石 ×1" if g.q>=3 else ""]
		button("再次點擊確認分解（退還卡片）" if confirm else sell,670,484,416,42,salvage,UiStyle.AMBER if confirm else UiStyle.PAPER_DARK)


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


func card_detail() -> void:
	var card: Dictionary = LootData.CARDS[selected]
	label(card.name,669,90,24)
	var special: Dictionary = Advancement.data.cards.get(LegacyIds.CARDS.find_key(selected),{})
	if not special.is_empty(): label(special.name+" · "+special.text,669,184,14,UiStyle.MOSS_DARK,416)
	label(Advancement.data.cardSources[LegacyIds.CARDS.find_key(selected)][3],669,145,19,UiStyle.MOSS_DARK,413)
	label("點左側穿戴部位選擇目標，或從背包選擇插卡。\n同名卡每件限一張，每個角色最多三張生效。",669,245,16,UiStyle.TEXT_SOFT,420)
	if bag.gear.has(target):
		var g: Dictionary = bag.gear[target]
		label("目標　"+LootData.title(g),669,339,19)
		label("卡槽　%d / %d"%[g.cards.size(),LootData.sockets(g)],669,383)
		button("插入卡片",670,435,400,46,insert_card,UiStyle.MOSS)


func pet_detail() -> void:
	var level := bag.pet_level(selected)
	var pet: Dictionary = LootData.PETS[selected]
	label(tr(pet.name)+"　Lv %d"%level+"　"+"★".repeat(bag.evolution.get(selected,0)),669,90,24)
	var icon := TextureRect.new()
	icon.texture = LootData.icon({"type":"pet","id":selected})
	icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	icon.position = Vector2(785,130)
	icon.size = Vector2(154,154)
	board.add_child(icon)
	label("出戰加成　"+UiStyle.pet_bonus(store,selected,level),669,296,18,UiStyle.MOSS_DARK,417)
	label("親密度　%d%s"%[bag.pets[selected]," / %d"%LootData.BOND[level] if level<5 else "　滿級"],669,370,19)
	label("親密度滿了，可以找寵物管理員進化！" if level==5 and bag.evolve_cost(selected)>0 else "出戰每存活一分鐘，結算時親密度 +1",669,410,16,UiStyle.TEXT_SOFT)
	button("休息" if selected==bag.active else "帶牠出戰",670,470,400,47,deploy,UiStyle.MOSS)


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
		if g.has("legacy_base"):
			var base: Dictionary = Advancement.data.bases[g.legacy_base]
			if (base.saint and (base.cls!=Advancement.cls(job) or Advancement.rank(store)<2)) or int(g.rank)>Advancement.rank(store)+1:
				message = "職業或轉職階級不符"
				refresh()
				return
		if not bag.equip(job,selected,slot):
			message = "職業或轉職階級不符"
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
		if not bag.in_use(uid): have[bag.gear[uid].q] += 1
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
	var list := bag.junk(job,bulk.q,bulk.better,bulk.special)
	var total: int = list.gear.size()+list.reserve.size()
	bulk_text(card,tr("分解 %d 件　（背包 %d、暫存 %d）")%[total,list.gear.size(),list.reserve.size()],Rect2(30,328,700,32),20)
	bulk_text(card,tr("得到 %d 金幣、%d 顆精煉石。穿戴中的不會動，插著的卡片會退還。")%[list.gold,list.stones],Rect2(30,362,700,48),16,UiStyle.TEXT_SOFT)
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
