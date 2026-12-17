extends "res://scripts/paper_page.gd"
## NPC journals share the same paper / ink controls as the inventory.
signal wallet_changed(gold: int)
var stock := {}
var kind := ""
var selected := ""
var confirm := false
var message := ""


func open(save: SaveStore, id: String) -> void:
	store = save
	kind = id
	message = ""
	confirm = false
	if kind=="smith": selected = "attack"
	elif kind=="keeper": selected = LegacyIds.PETS.get("moss","mossball")
	elif kind=="elder": selected = "0"
	elif kind=="merchant":
		load_stock()
		selected = "stone"
	else:
		selected = store.legacy.get("star","")
		if not Advancement.data.stars.has(selected): selected = "aries"
	refresh()
	show()


func load_stock() -> void:
	var link := BattleLink.new()
	var request := Advancement.request(store)
	request.shop = true
	for i in 5: request.profile["cleared" if i==0 else "cleared"+str(i+1)] = store.stage_open(i+2)
	stock = link.exchange(request)
	link.close()
	if not stock.has("items"): return
	var history: Dictionary = store.legacy.get("shop",{})
	if history.get("id")!=stock.period or history.get("tier")!=stock.tier:
		history = {"id":stock.period,"tier":stock.tier,"bought":[]}
	stock.bought = history.bought.duplicate()


func select(id: String) -> void:
	selected = id
	confirm = false
	message = ""
	refresh()


func refresh() -> void:
	var titles := {"merchant":"商人的貨單","stargazer":"觀星人的星圖","smith":"鐵匠的帳本","keeper":"寵物照護紀錄","elder":"長老的口述"}
	var notes := {"merchant":"每 6 小時換一批","stargazer":"黃道十二宮 · 星野八座","smith":"鍛爐已經熱好了。","keeper":"撿到的蛋在遠征結算時就會孵化。","elder":"嶽已經馱著我們走了好幾代。"}
	paper(titles[kind],notes[kind],portrait(kind))
	var total := 0
	for n in store.inventory.stones.values(): total += int(n)
	badge("金幣 %d   精煉石 %d"%[store.gold,total] if kind in ["merchant","smith"] else "基礎 Lv %d"%store.base_level)
	match kind:
		"merchant":
			panel(Rect2(562,112,526,424))
			merchant()
		"stargazer": stars()
		"smith": smith()
		"keeper": pets()
		"elder": elder()
	button("闔上手札（Esc）",Rect2(26,611,225,52),closed.emit)
	label(message,270,624,460,17)


func merchant() -> void:
	if not stock.has("items"):
		label("無法載入",590,170,450)
		return
	var bag := store.inventory
	button("精煉石 ×1   %d G"%stock.stone,Rect2(30,112,243,60),buy.bind(-1,1))
	button("精煉石 ×10   %d G"%(stock.stone*10),Rect2(283,112,243,60),buy.bind(-1,10))
	for i in stock.items.size():
		var row: Dictionary = stock.items[i]
		if not LegacyIds.GEAR.has(row.item.base): continue
		var g := LegacySave.equipment(row.item)
		var b := button(LootData.title(g),Rect2(30+(i%2)*253,184+int(i/2.0)*89,243,80),select.bind(str(i)),selected==str(i),LootData.icon(g))
		b.disabled = stock.bought.has(i)
		UiStyle.gear_button(b,g,82)
	if selected=="stone":
		label("精煉石 ×%d"%bag.stones.get("通用",0),600,155,440,25)
		label("精煉武器、防具用的",600,210,440)
	else:
		var index := int(selected)
		var entry: Dictionary = stock.items[index]
		var g := LegacySave.equipment(entry.item)
		picture(LootData.icon(g),Vector2(595,136),115)
		UiStyle.gear_text(board,g,LootData.title(g),Rect2(720,137,348,80),22)
		var stats := LootData.gear_stats(g)
		var row := 0
		var height := mini(42,184/ceili(stats.size()/2.0)) if not stats.is_empty() else 42
		for key in stats:
			var part := LootData.describe({key:stats[key]})
			if part.is_empty(): continue
			UiStyle.gear_text(board,g,part,Rect2(595+row%2*235,246+int(row/2.0)*height,232,height),17,true)
			row += 1
		var price := int(entry.price)
		var buy_button := button("購買裝備   %d G"%price,Rect2(776,611,310,58),buy.bind(index,1),true)
		buy_button.disabled = store.gold<price or stock.bought.has(index) or bag.gear.size()>=Inventory.CAP
	button("整理裝備",Rect2(600,440,300,62),open_bag)


func open_bag() -> void:
	closed.emit()
	get_tree().current_scene.open_panel("gear")


func buy(index: int, count: int) -> void:
	var previous: float = stock.period
	var tier: int = stock.tier
	load_stock()
	if not stock.has("items") or previous!=stock.period or tier!=stock.tier:
		select("stone")
		return
	var bag := store.inventory
	var cost := int(stock.stone)*count if index<0 else int(stock.items[index].price)
	if cost>store.gold:
		message = "金幣不夠"
		refresh()
		return
	var before := bag.snapshot().duplicate(true)
	var old_shop: Variant = store.legacy.get("shop")
	if index<0:
		bag.stones["通用"] = bag.stones.get("通用",0)+count
	else:
		if stock.bought.has(index) or bag.gear.size()>=Inventory.CAP: return
		var item: Dictionary = stock.items[index].item
		if not LegacyIds.GEAR.has(item.base): return
		bag.receive([LegacySave.equipment(item)],0)
		stock.bought.append(index)
		store.legacy.shop = {"id":stock.period,"tier":stock.tier,"bought":stock.bought.duplicate()}
	store.gold -= cost
	message = "−%d G"%cost
	if not store.save_file():
		store.gold += cost
		bag.restore(before)
		if old_shop==null: store.legacy.erase("shop")
		else: store.legacy.shop = old_shop
		load_stock()
		message = "存檔失敗"
	wallet_changed.emit(store.gold)
	if index>=0: selected = "stone"
	refresh()


func stars() -> void:
	var data: Dictionary = Advancement.data.stars
	var mine: String = store.legacy.get("star","")
	label("黃道十二宮",28,99,320,17)
	label("星野八座",28,385,320,17)
	var i := 0
	for id: String in data:
		var icon := SpriteLibrary.texture("battle/star_"+id+".webp")
		var b := button(("★ " if mine==id else "")+tr(data[id].name),Rect2(26+(i%4)*86,127+int(i/4.0)*84+(36 if i>=12 else 0),79,76),select.bind(id),id==selected,icon)
		b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.set_meta("hint_sheet",[data[id].name,data[id].desc+"\n◆ "+tr("試煉副本")+"\n"+str(data[id].trial),icon])
		b.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
		b.alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.add_theme_constant_override("icon_max_width",40)
		b.add_theme_font_size_override("font_size",13)
		i += 1
	var star: Dictionary = data[selected]
	panel(Rect2(392,108,696,116))
	picture(SpriteLibrary.texture("battle/star_"+selected+".webp"),Vector2(406,119),90)
	label(star.name,520,134,490,27)
	label("星座效果",520,174,490,17)
	label(star.desc,400,242,680)
	for j in star.tiers.size():
		panel(Rect2(400+j*137,312,126,62),UiStyle.AMBER if j==0 else UiStyle.PAPER_DARK)
		caption("Lv %d\n%s"%[j+1,star.tiers[j]],Rect2(400+j*137,312,126,62),16)
	label("試煉副本    Lv %d"%Advancement.data.starLevel,400,402,670,21)
	label(star.trial,400,447,662,18)
	label("綁定後每一局從第 1 階開始，開寶箱有機會出現星座升階。",400,510,670,16)
	if mine==selected:
		button("確定放棄？再按一次" if confirm else "放棄這個星座",Rect2(770,611,318,58),release_star,true)
	else:
		var start := button("開始試煉" if store.base_level>=Advancement.data.starLevel else "基礎等級 %d 開放"%Advancement.data.starLevel,Rect2(770,611,318,58),start_trial,true)
		start.disabled = mine!="" or store.base_level<Advancement.data.starLevel or star.trial=="" or store.legacy.has("run")


func release_star() -> void:
	if not confirm:
		confirm = true
		refresh()
		return
	if store.legacy.get("star")!=selected: return
	store.legacy.star = ""
	if not store.save_file():
		store.legacy.star = selected
		message = "存檔失敗"
	refresh()


func start_trial() -> void:
	if store.legacy.get("star","")!="" or store.base_level<Advancement.data.starLevel or store.legacy.has("run"): return
	store.pending_trial = selected
	get_tree().change_scene_to_file("res://scenes/main.tscn")


func smith() -> void:
	var rules := Advancement.data
	var levels: Dictionary = store.legacy.get("perm",{})
	var i := 0
	for id: String in rules.permanent:
		var item: Dictionary = rules.permanent[id]
		var icon: String = ["sword","armor","boots","ring","coin","tome"][i]
		var option := button("%s   +%d\n%s"%[tr(item.name),levels.get(id,0),tr(item.per)],Rect2(26,104+i*68,318,61),select.bind(id),selected==id,SpriteLibrary.texture("battle/item_"+icon+".webp"))
		option.set_meta("hint_sheet",[item.name,item.totals[int(levels.get(id,0))]+"\n"+item.per,option.icon])
		i += 1
	button("精煉裝備",Rect2(26,516,318,60),open_bag)
	var level := int(levels.get(selected,0))
	var info: Dictionary = rules.permanent[selected]
	panel(Rect2(370,108,713,106))
	label("%s    +%d"%[tr(info.name),level],400,124,650,26)
	label(info.totals[level],400,166,650)
	for j in 10:
		panel(Rect2(370+j*72,245,65,68),UiStyle.MOSS if j<level else UiStyle.AMBER if j==level else UiStyle.PAPER_DARK)
		caption("+%d\n%d%%"%[j+1,rules.rates[j]*100],Rect2(370+j*72,245,65,68),16)
	panel(Rect2(370,336,326,102),Color("#fffaf0"))
	panel(Rect2(755,336,326,102),Color("#fffaf0"))
	caption("→",Rect2(696,355,59,59),28,UiStyle.MOSS_DARK)
	label("目前",390,350,295)
	label(info.totals[level],390,390,295,18)
	label("下一階",775,350,305)
	label(info.totals[mini(level+1,10)],775,390,310,18)
	label("永久強化對每一局都有效。每次扣除 500 金幣。+8、+9、+10 失敗會退 1 階。",390,476,680,17)
	button("敲一次　500 金幣",Rect2(788,611,290,52),hammer,true).disabled = level>=10 or store.gold<rules.cost


func hammer() -> void:
	var rules := Advancement.data
	var levels: Dictionary = store.legacy.get_or_add("perm",{})
	var level := int(levels.get(selected,0))
	if level>=10 or store.gold<rules.cost: return
	store.gold -= int(rules.cost)
	var ok: bool = randf()<rules.rates[level]
	levels[selected] = level+1 if ok else level-1 if level>=rules.dropFrom else level
	message = "強化成功" if ok else "強化失敗"
	if not store.save_file():
		store.gold += int(rules.cost)
		levels[selected] = level
		message = "存檔失敗"
	wallet_changed.emit(store.gold)
	refresh()


func pets() -> void:
	var bag := store.inventory
	label("已孵化　%d / 24"%bag.pets.size(),28,101,350,18)
	var stage := 0
	for j in 6:
		label(str(j+1),30,154+j*74,32)
		for i in 4:
			var id: String = LegacyIds.PETS[Advancement.data.stages[j].pets[i]]
			if id==selected: stage = j
			var icon := LootData.icon({"type":"pet" if bag.pets.has(id) else "egg","id":id})
			var b := button("",Rect2(62+i*77,132+j*74,69,66),select.bind(id),id==selected,icon)
			b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
			b.set_meta("hint_sheet",UiStyle.pet_hint(store,id,icon))
	var owned := bag.pets.has(selected)
	panel(Rect2(402,114,682,146))
	picture(LootData.icon({"type":"pet" if owned else "egg","id":selected}),Vector2(425,130),110)
	label(LootData.PETS[selected].name if owned else "還沒孵出來",560,154,492,25)
	label(StageData.TITLES[stage],560,202,490,18)
	label(UiStyle.pet_bonus(store,selected,maxi(1,bag.pet_level(selected))),416,298,635)
	label("出戰每存活一分鐘，結算時親密度 +1" if owned else "拿到蛋之後，結算時就會孵化。已經有的寵物再拿到，會換成 200 金幣。",416,371,635)
	if owned: label("Lv %d   %s"%[bag.pet_level(selected),"出戰" if selected==bag.active else ""],416,480,620)
	button(("休息" if selected==bag.active else "帶牠出戰") if owned else "尚未取得",Rect2(795,611,285,52),deploy,true).disabled = not owned


func deploy() -> void:
	var bag := store.inventory
	if not bag.pets.has(selected): return
	var old := bag.active
	bag.active = "" if old==selected else selected
	if not store.save_file():
		bag.active = old
		message = "存檔失敗"
	refresh()


func elder() -> void:
	for i in 6:
		button(StageData.TITLES[i],Rect2(30,113+i*74,300,62),select.bind(str(i)),int(selected)==i)
	var preview := TextureRect.new()
	preview.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	preview.texture = SpriteLibrary.texture("battle/stage_%d.jpg"%(int(selected)+1))
	preview.position = Vector2(360,115)
	preview.size = Vector2(715,265)
	preview.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	board.add_child(preview)
	label(Advancement.data.stages[int(selected)].note,365,411,698)
	button("轉職",Rect2(793,611,287,52),func(): closed.emit(); get_tree().current_scene.open_panel("advance"),true)
