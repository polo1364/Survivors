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
		selected = first_offer()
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
	# 存檔讀回來的數字是小數，不轉成整數會認不出已經買過。
	stock.bought = []
	for i in history.get("bought",[]): stock.bought.append(int(i))


# 第一件還沒買走的裝備。
func first_offer() -> String:
	if stock.has("items"):
		for i in stock.items.size():
			if not stock.bought.has(i): return str(i)
	return "0"


func select(id: String) -> void:
	selected = id
	confirm = false
	message = ""
	refresh()


func refresh() -> void:
	var titles := {"merchant":"商人的貨單","stargazer":"觀星人的星圖","smith":"鐵匠的帳本","keeper":"寵物照護紀錄","elder":"長老的口述"}
	var notes := {"merchant":"每 6 小時換一批","stargazer":"黃道十二宮 · 星野八座","smith":"鍛爐已經熱好了。","keeper":"撿到的蛋在遠征結算時就會孵化。","elder":"嶽已經馱著我們走了好幾代。"}
	paper(titles[kind],notes[kind],portrait(kind))
	badge("金幣 %d   精煉石 %d"%[store.gold,store.inventory.stone_count()] if kind in ["merchant","smith"] else "基礎 Lv %d"%store.base_level)
	match kind:
		"merchant": merchant()
		"stargazer": stars()
		"smith": smith()
		"keeper": pets()
		"elder": elder()
	button("闔上手札（Esc）",Rect2(26,611,225,52),closed.emit)
	caption(message,Rect2(480,611,614,52),20,Color("#a01921") if message in ["金幣不夠","強化失敗","存檔失敗"] else UiStyle.MOSS_DARK)


# 帶數字的說明句要用句型查翻譯。
func told(text: String) -> String:
	return LocaleText.current.tip_text(text) if LocaleText.current else text


# 右邊的內容框。每位 NPC 都是左邊挑、右邊看，主要按鈕固定在框的最下面。
func detail(x: int) -> Panel:
	return panel(Rect2(x,98,1094-x,494),Color("#fff8e4"),12)


# 主要按鈕。不能按的時候把原因直接寫在按鈕上。
func main_button(text: String, x: int, action: Callable, reason := "", width := 0) -> Button:
	var b := button(text if reason=="" else reason,Rect2(x+16,524,width if width else 1062-x,54),action,true)
	b.add_theme_font_size_override("font_size",22 if reason=="" else 18)
	b.disabled = reason!=""
	if b.disabled: b.add_theme_stylebox_override("disabled",UiStyle.box(UiStyle.PAPER_DARK,10,3,UiStyle.INK))
	return b


func pips(rect: Rect2, count: int, filled: int) -> void:
	var step := rect.size.x/count
	for i in count:
		var pip := ColorRect.new()
		pip.color = UiStyle.MOSS_DARK if i<filled else Color(UiStyle.INK,0.2)
		pip.position = rect.position+Vector2(i*step,0)
		pip.size = Vector2(step-3,rect.size.y)
		pip.mouse_filter = Control.MOUSE_FILTER_IGNORE
		board.add_child(pip)


func merchant() -> void:
	if not stock.has("items"):
		label("無法載入",30,110,450)
		return
	var bag := store.inventory
	var now := Time.get_time_dict_from_system()
	var side := detail(658)
	var left: int = 360-(int(now.hour)%6*60+int(now.minute))
	label(tr("再 %d 小時 %d 分換一批貨")%[left/60,left%60],28,94,600,16,UiStyle.TEXT_SOFT)
	for i in stock.items.size():
		var row: Dictionary = stock.items[i]
		if not LegacyIds.GEAR.has(row.item.base): continue
		var g := LegacySave.equipment(row.item)
		var bought: bool = stock.bought.has(i)
		var b := UiStyle.tile(board,Vector2(30+(i%4)*154,122+floori(i/4.0)*208),Vector2(146,198),LootData.icon(g),UiStyle.tier_color(g.q),selected==str(i),select.bind(str(i)))
		UiStyle.gear_hint(b,g)
		b.set_meta("hint_over",side)
		var verdict := compare(g)
		if verdict[2]!="": b.get_node("Art").modulate = Color(1,1,1,0.5)
		elif not bought and verdict[0].begins_with("▲"): UiStyle.corner(b,true)
		cell_text(b,"已購買" if bought else "%d G"%row.price,138,19,UiStyle.TEXT_SOFT if bought else UiStyle.INK if store.gold>=row.price else Color("#a01921"))
		if not bought: cell_text(b,verdict[0],165,16,verdict[1])
		if bought: b.modulate.a = 0.5
	# 精煉石隨時買得到，不用先切換頁面。
	panel(Rect2(26,542,616,50),Color("#fff8e4"))
	label(tr("精煉石")+"   "+tr("持有 %d")%bag.stone_count(),40,553,220,17)
	for i in 2:
		var count: int = [1,10][i]
		var stone := button("×%d   %d G"%[count,stock.stone*count],Rect2(270+i*184,546,176,40),buy.bind(-1,count))
		stone.disabled = store.gold<stock.stone*count

	var index := int(selected)
	var entry: Dictionary = stock.items[index]
	if not LegacyIds.GEAR.has(entry.item.base): return
	var gear := LegacySave.equipment(entry.item)
	UiStyle.tile(board,Vector2(674,110),Vector2(100,100),LootData.icon(gear),UiStyle.tier_color(gear.q),false,func(): pass).mouse_filter = Control.MOUSE_FILTER_IGNORE
	UiStyle.gear_text(board,gear,LootData.title(gear),Rect2(788,108,294,62),22)
	label(tr(GameData.TIER_NAMES[gear.q])+" · "+tr(LootData.BASE[gear.id].slot),788,170,294,16,UiStyle.TEXT_SOFT)
	label(tr("裝備分數")+" %d"%LootData.score(gear),788,192,294,16)
	var verdict := compare(gear)
	panel(Rect2(674,224,404,38),verdict[1],8)
	var worn: Dictionary = worn_like(gear)
	caption(verdict[2] if verdict[2]!="" else "這個部位還沒有裝備" if worn.is_empty() else tr("比身上的裝備 %+d 分")%(LootData.score(gear)-LootData.score(worn)),Rect2(674,224,404,38),17,Color.WHITE)
	var stats := LootData.gear_stats(gear)
	var lines := []
	for key in stats:
		var part := LootData.describe({key:stats[key]})
		if not part.is_empty(): lines.append(part)
	for a in gear.get("afx",[]):
		lines.append("★ "+tr(Advancement.data.affixes[a.id].name)+" · "+told(Advancement.affix_text(a,gear.q)))
	# 特效說明比較長，給兩行的高度。
	var rows: int = lines.size()+gear.get("afx",[]).size()
	var height := mini(34,240/maxi(1,rows))
	var y := 274
	for text: String in lines:
		var tall := height*(2 if text.begins_with("★") else 1)
		UiStyle.gear_text(board,gear,text,Rect2(684,y,386,tall),18,true)
		y += tall
	var price := int(entry.price)
	main_button(tr("購買裝備   %d G")%price,658,buy.bind(index,1),"已購買" if stock.bought.has(index) else "背包滿" if bag.gear.size()>=Inventory.CAP else tr("還差 %d G")%(price-store.gold) if store.gold<price else "")
	button("整理裝備",Rect2(266,611,200,52),open_bag)


func cell_text(cell: Button, text: String, y: float, point: int, tint: Color) -> void:
	var l := UiStyle.label(text,point,tint)
	l.add_theme_font_override("font",UiStyle.BOLD)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.position = Vector2(6,y)
	cell.add_child(l)
	l.size = Vector2(cell.size.x-12,26)


# 現在角色身上同部位的裝備。
func worn_like(g: Dictionary) -> Dictionary:
	var bag := store.inventory
	var slots: Dictionary = bag.worn.get(store.selected_job,{})
	var slot: String = LootData.BASE[g.id].slot
	var now: Dictionary = bag.gear.get(slots.get(slot,""),{})
	if slot!="飾品" or now.is_empty(): return now
	# 飾品有兩格，和比較差的那一格比；有空格就當作還沒裝備。
	var other: Dictionary = bag.gear.get(slots.get("飾品Ⅱ",""),{})
	return other if other.is_empty() or LootData.score(other)<LootData.score(now) else now


# 和身上同部位的裝備比：[貨架上的短評, 顏色, 不能用的原因]。
func compare(g: Dictionary) -> Array:
	var reason := Advancement.blocked(store,g)
	if reason!="": return [{"二轉後才能用":"要二轉","三轉後才能用":"要三轉"}.get(reason,"不能用"),Color("#7b6f66"),reason]
	var worn := worn_like(g)
	var gap := LootData.score(g)-(0 if worn.is_empty() else LootData.score(worn))
	if gap>0: return ["▲ %d"%gap,Color("#1d6b45"),""]
	return ["▼ %d"%-gap if gap<0 else "＝",Color("#9a3a2a") if gap<0 else Color("#5b5147"),""]


func open_bag() -> void:
	closed.emit()
	get_tree().current_scene.open_panel("gear")


func buy(index: int, count: int) -> void:
	var previous: float = stock.period
	var tier: int = stock.tier
	load_stock()
	if not stock.has("items") or previous!=stock.period or tier!=stock.tier:
		select(first_offer())
		return
	var bag := store.inventory
	var cost := int(stock.stone)*count if index<0 else int(stock.items[index].price)
	if cost>store.gold:
		message = "金幣不夠"
		refresh()
		return
	var before := bag.stones.duplicate()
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
	message = tr("買好了")+"   −%d G"%cost
	if not store.save_file():
		store.gold += cost
		bag.stones = before
		if index>=0:
			bag.gear.erase(str(bag.serial))
			bag.serial -= 1
		if old_shop==null: store.legacy.erase("shop")
		else: store.legacy.shop = old_shop
		load_stock()
		message = "存檔失敗"
	wallet_changed.emit(store.gold)
	refresh()


func stars() -> void:
	var data: Dictionary = Advancement.data.stars
	var mine: String = store.legacy.get("star","")
	label("黃道十二宮",28,94,370,16,UiStyle.TEXT_SOFT)
	label("星野八座",28,388,370,16,UiStyle.TEXT_SOFT)
	var i := 0
	for id: String in data:
		var icon := SpriteLibrary.texture("battle/star_"+id+".webp")
		var b := button(("★ " if mine==id else "")+tr(data[id].name),Rect2(26+(i%4)*94,118+(i/4)*90+(24 if i>=12 else 0),88,84),select.bind(id),id==selected,icon)
		b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
		b.alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.add_theme_constant_override("icon_max_width",40 if LocaleText.current==null else 34)
		b.add_theme_font_size_override("font_size",13 if LocaleText.current==null else 11)
		if mine==id and id!=selected: UiStyle.tint_button(b,UiStyle.STICKER)
		i += 1
	var star: Dictionary = data[selected]
	detail(420)
	picture(SpriteLibrary.texture("battle/star_"+selected+".webp"),Vector2(436,110),92)
	label(star.name,544,112,530,28)
	label(told(star.desc),544,154,536,18)
	label("升階效果",436,220,640,16,UiStyle.TEXT_SOFT)
	for j in star.tiers.size():
		panel(Rect2(436+j*129,244,122,62),UiStyle.AMBER if j==0 else UiStyle.PAPER)
		caption("Lv %d"%(j+1),Rect2(436+j*129,247,122,24),14,UiStyle.TEXT_SOFT)
		caption(star.tiers[j],Rect2(438+j*129,270,118,32),18)
	label("綁定後每一局從第 1 階開始，開寶箱有機會出現星座升階。",436,316,640,15,UiStyle.TEXT_SOFT)
	panel(Rect2(436,372,642,136),UiStyle.PAPER)
	label("過了這個試煉就能綁定",452,382,610,16,UiStyle.TEXT_SOFT)
	label(told(star.trial),452,410,610,20)
	if mine==selected:
		main_button("確定放棄？再按一次" if confirm else "放棄這個星座",420,release_star)
	else:
		var reason := ""
		if mine!="": reason = tr("已經綁定%s，要先放棄才能換")%tr(data[mine].name)
		elif store.base_level<Advancement.data.starLevel: reason = "基礎等級 %d 開放"%Advancement.data.starLevel
		elif star.trial=="": reason = "未解鎖"
		elif store.legacy.has("run"): reason = "先打完進行中的戰局"
		main_button("開始試煉",420,start_trial,reason)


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
		var owned := int(levels.get(id,0))
		var at := Vector2(26,98+i*83)
		button("",Rect2(at,Vector2(364,76)),select.bind(id),selected==id)
		picture(SpriteLibrary.texture("battle/item_"+icon+".webp"),at+Vector2(10,10),56)
		label("%s   +%d"%[tr(item.name),owned],int(at.x)+80,int(at.y)+5,270,20)
		label(told(item.totals[owned]),int(at.x)+80,int(at.y)+32,276,15,UiStyle.TEXT_SOFT)
		pips(Rect2(at+Vector2(80,60),Vector2(270,7)),10,owned)
		i += 1
	for node in board.get_children():
		if node is TextureRect: node.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var level := int(levels.get(selected,0))
	var info: Dictionary = rules.permanent[selected]
	detail(406)
	label("%s   +%d"%[tr(info.name),level],424,110,420,28)
	label("永久強化，對每一局都有效",424,154,650,16,UiStyle.TEXT_SOFT)
	panel(Rect2(424,190,292,100),UiStyle.PAPER)
	caption("目前",Rect2(424,196,292,26),16,UiStyle.TEXT_SOFT)
	caption(told(info.totals[level]),Rect2(432,226,276,50),20)
	caption("→",Rect2(716,190,68,100),32,UiStyle.MOSS_DARK)
	panel(Rect2(784,190,292,100),UiStyle.STICKER)
	caption("下一階" if level<10 else "已經最高",Rect2(784,196,292,26),16,UiStyle.TEXT_SOFT)
	caption(told(info.totals[mini(level+1,10)]),Rect2(792,226,276,50),20)
	label("每一階的成功率",424,306,650,16,UiStyle.TEXT_SOFT)
	for j in 10:
		var step := Rect2(424+j*65.4,332,60,62)
		panel(step,UiStyle.MOSS if j<level else UiStyle.AMBER if j==level else UiStyle.PAPER)
		caption("+%d"%(j+1),Rect2(step.position+Vector2(0,4),Vector2(60,26)),17)
		caption("✓" if j<level else "%d%%"%roundi(rules.rates[j]*100),Rect2(step.position+Vector2(0,30),Vector2(60,26)),15)
	if level<10:
		label(tr("這一次成功率 %d%%")%roundi(rules.rates[level]*100),424,414,650,24,UiStyle.MOSS_DARK)
		label("失敗會退 1 階" if level>=rules.dropFrom else "失敗不會退階",424,452,650,17,Color("#a01921") if level>=rules.dropFrom else UiStyle.TEXT_SOFT)
	main_button("敲一次　500 金幣",406,hammer,"已經最高" if level>=10 else tr("還差 %d G")%(rules.cost-store.gold) if store.gold<rules.cost else "")
	button("精煉裝備",Rect2(266,611,200,52),open_bag)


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
	label(tr("已孵化　%d / 24")%bag.pets.size(),28,94,430,16,UiStyle.TEXT_SOFT)
	var stage := 0
	for j in 6:
		var y := 120+j*79
		label(StageData.TITLES[j],28,y+(22 if LocaleText.current==null else 12),120,16 if LocaleText.current==null else 15)
		for i in 4:
			var id: String = LegacyIds.PETS[Advancement.data.stages[j].pets[i]]
			var owned := bag.pets.has(id)
			if id==selected: stage = j
			var icon := LootData.icon({"type":"pet" if owned else "egg","id":id})
			var b := button("",Rect2(156+i*79,y,73,72),select.bind(id),id==selected,icon)
			b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
			if not owned: b.add_theme_color_override("icon_normal_color",Color(1,1,1,0.45))
			if id==bag.active:
				if id!=selected: UiStyle.tint_button(b,UiStyle.STICKER)
				panel(Rect2(156+i*79+4,y+52,65,18),UiStyle.MOSS_DARK,5).mouse_filter = Control.MOUSE_FILTER_IGNORE
				caption("出戰",Rect2(156+i*79+4,y+48,65,18),12,Color.WHITE)
			var stars: int = bag.evolution.get(id,0) if owned else 0
			if owned and bag.pet_level(id)==5 and bag.evolve_cost(id)>0:
				panel(Rect2(156+i*79+4,y+2,65,18),UiStyle.AMBER,5).mouse_filter = Control.MOUSE_FILTER_IGNORE
				caption("進化",Rect2(156+i*79+4,y-2,65,18),12)
			elif stars: caption("★".repeat(stars),Rect2(156+i*79+4,y+2,65,18),12,UiStyle.MOSS_DARK)
	var owned := bag.pets.has(selected)
	var level := bag.pet_level(selected)
	detail(488)
	panel(Rect2(504,114,132,132),UiStyle.PAPER)
	picture(LootData.icon({"type":"pet" if owned else "egg","id":selected}),Vector2(510,120),120)
	var evo: int = bag.evolution.get(selected,0)
	label(tr(LootData.pet_name(selected,evo))+("   "+tr(["","成長體","完全體"][evo])+" "+"★".repeat(evo) if evo else "") if owned else "還沒孵出來",654,116,424,26)
	label(tr("蛋的來源")+"   "+tr(StageData.TITLES[stage]),654,158,424,16,UiStyle.TEXT_SOFT)
	if owned:
		var goal: int = LootData.BOND[mini(level,4)]
		label("Lv %d"%level,654,186,80,20,UiStyle.MOSS_DARK)
		label(tr("親密度")+"   %d / %d"%[bag.pets[selected],goal] if level<5 else tr("親密度")+"   "+tr("已經最高"),734,189,344,16)
		pips(Rect2(654,224,424,12),5,level)
	else: label("拿到蛋之後，結算時就會孵化。",654,190,424,16)
	label("各等級的加成",504,262,570,16,UiStyle.TEXT_SOFT)
	for i in 5:
		var row := Rect2(504,288+i*38,574,33)
		var now := owned and i+1==level
		panel(row,UiStyle.STICKER if now else UiStyle.PAPER,7)
		label("Lv %d"%(i+1),516,int(row.position.y)+5,60,16)
		label(UiStyle.pet_bonus(store,selected,i+1),584,int(row.position.y)+5,486,16)
	var note := "已經有的寵物再拿到蛋，會換成 200 金幣"
	if owned: note = "進化後親密度重新累積，加成不會變低" if level==5 and bag.evolve_cost(selected)>0 else "出戰每存活一分鐘，結算時親密度 +1"
	label(note,504,488,574,16,UiStyle.TEXT_SOFT)
	if not owned:
		main_button("",488,deploy,"尚未取得")
		return
	main_button("休息" if selected==bag.active else "帶牠出戰",488,deploy,"",281)
	var cost := bag.evolve_cost(selected)
	var reason := bag.evolve_blocked(selected,store.gold)
	if reason=="金幣不夠": reason = tr("還差 %d G")%(cost-store.gold)
	main_button(tr("進化   %d G")%cost,781,evolve,reason,281)


func evolve() -> void:
	var bag := store.inventory
	var bond: int = bag.pets.get(selected,0)
	var cost := bag.evolve(selected,store.gold)
	if cost==0: return
	store.gold -= cost
	message = "進化成功"
	if not store.save_file():
		store.gold += cost
		bag.evolution[selected] -= 1
		bag.pets[selected] = bond
		message = "存檔失敗"
	wallet_changed.emit(store.gold)
	refresh()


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
		var b := button("  %d   %s"%[i+1,tr(StageData.TITLES[i])],Rect2(26,98+i*83,300,76),select.bind(str(i)),int(selected)==i)
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		b.add_theme_font_size_override("font_size",20)
	detail(342)
	var stage: Dictionary = Advancement.data.stages[int(selected)]
	var preview := TextureRect.new()
	preview.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	preview.texture = SpriteLibrary.texture("battle/stage_%d.jpg"%(int(selected)+1))
	preview.position = Vector2(358,114)
	preview.size = Vector2(720,230)
	preview.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	board.add_child(preview)
	label(StageData.TITLES[int(selected)],358,354,720,26)
	label(stage.note,358,396,720,19)
	label(tr("頭目")+"   "+tr(stage.boss[0]),358,488,720,16,UiStyle.TEXT_SOFT)
	main_button("轉職",342,func(): closed.emit(); get_tree().current_scene.open_panel("advance"))
