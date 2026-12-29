extends "res://scripts/paper_page.gd"
## NPC journals share the same paper / ink controls as the inventory.
signal wallet_changed(gold: int)
var stock := {}
var kind := ""
var selected := ""
var confirm := false
var message := ""
# 內容框的下緣；商人頁底下多一排按鈕，比較短。
var bottom := 654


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
	bottom = 592 if kind=="merchant" else 654
	paper(titles[kind],notes[kind],portrait(kind),kind=="merchant")
	badge("金幣 %d   精煉石 %d"%[store.gold,store.inventory.stone_count()] if kind in ["merchant","smith"] else "基礎 Lv %d"%store.base_level,652)
	match kind:
		"merchant": merchant()
		"stargazer": stars()
		"smith": smith()
		"keeper": pets()
		"elder": elder()
	close_button()
	if kind=="merchant": notice(Rect2(480,611,614,52))


# 剛剛做的事成功還是失敗。
func notice(rect: Rect2) -> void:
	caption(message,rect,20,Color("#a01921") if message in ["金幣不夠","強化失敗","存檔失敗"] else UiStyle.MOSS_DARK)


# 帶數字的說明句要用句型查翻譯。
func told(text: String) -> String:
	return LocaleText.current.tip_text(text) if LocaleText.current else text


# 右邊的內容框。每位 NPC 都是左邊挑、右邊看，主要按鈕固定在框的最下面。
func detail(x: int) -> Panel:
	return panel(Rect2(x,98,1094-x,bottom-98),Color("#fff8e4"),12)


# 主要按鈕。不能按的時候把原因直接寫在按鈕上。
func main_button(text: String, x: int, action: Callable, reason := "", width := 0) -> Button:
	var b := button(text if reason=="" else reason,Rect2(x+16,bottom-68,width if width else 1062-x,54),action,true)
	b.add_theme_font_size_override("font_size",22 if reason=="" else 18)
	b.disabled = reason!=""
	if b.disabled: b.add_theme_stylebox_override("disabled",UiStyle.box(UiStyle.PAPER_DARK,10,3,UiStyle.INK))
	return b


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
	button("整理裝備",Rect2(26,611,200,52),open_bag)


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
	one_line("黃道十二宮",Rect2(28,90,370,24),16,UiStyle.TEXT_SOFT)
	one_line("星野八座",Rect2(28,410,370,24),16,UiStyle.TEXT_SOFT)
	var i := 0
	for id: String in data:
		var at := Vector2(26+i%4*95,116+i/4*98+(26 if i>=12 else 0))
		var b := button("",Rect2(at,Vector2(88,91)),select.bind(id),id==selected)
		if mine==id and id!=selected: UiStyle.tint_button(b,UiStyle.STICKER)
		picture(SpriteLibrary.texture("battle/star_"+id+".webp"),at+Vector2(16,6),56)
		board.get_child(-1).mouse_filter = Control.MOUSE_FILTER_IGNORE
		one_line(data[id].name,Rect2(at+Vector2(3,62),Vector2(82,24)),14,UiStyle.INK,10)
		(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		if mine==id: UiStyle.corner(b,false)
		i += 1
	var star: Dictionary = data[selected]
	detail(420)
	framed(SpriteLibrary.texture("battle/star_"+selected+".webp"),Vector2(436,114),104,UiStyle.tier_color(3))
	one_line(star.name,Rect2(558,110,520,40),28)
	label(told(star.desc),558,154,520,18)
	one_line("升階效果",Rect2(436,232,640,24),16,UiStyle.TEXT_SOFT)
	for j in star.tiers.size():
		panel(Rect2(436+j*129,260,122,64),UiStyle.STICKER if j==0 else UiStyle.PAPER)
		caption("Lv %d"%(j+1),Rect2(436+j*129,264,122,24),14,UiStyle.TEXT_SOFT)
		caption(star.tiers[j],Rect2(438+j*129,287,118,32),18)
	label("綁定後每一局從第 1 階開始，開寶箱有機會出現星座升階。",436,332,640,15,UiStyle.TEXT_SOFT)
	var bound := mine==selected
	panel(Rect2(436,384,642,178),UiStyle.PAPER)
	one_line("已經綁定這個星座" if bound else "過了這個試煉就能綁定",Rect2(454,394,606,26),16,UiStyle.MOSS_DARK if bound else UiStyle.TEXT_SOFT)
	label(told(star.trial),454,424,606,22)
	said(tr("目前綁定")+"   "+(tr(data[mine].name) if data.has(mine) else tr("還沒有")),Rect2(454,524,606,26),16,UiStyle.TEXT_SOFT)
	if bound:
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
	var art: Texture2D
	for id: String in rules.permanent:
		var item: Dictionary = rules.permanent[id]
		var icon := SpriteLibrary.texture("battle/item_"+["sword","armor","boots","ring","coin","tome"][i]+".webp")
		if id==selected: art = icon
		var owned := int(levels.get(id,0))
		var at := Vector2(26,98+i*93.6)
		button("",Rect2(at,Vector2(364,85)),select.bind(id),selected==id)
		framed(icon,at+Vector2(9,9),67,UiStyle.STICKER if owned==10 else Color("#d9bd86"))
		one_line(item.name,Rect2(at+Vector2(88,8),Vector2(180,28)),20)
		one_line("+%d"%owned,Rect2(at+Vector2(276,8),Vector2(72,28)),20,UiStyle.MOSS_DARK if owned else UiStyle.TEXT_SOFT)
		(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		one_line(told(item.totals[owned]),Rect2(at+Vector2(88,36),Vector2(262,24)),16,UiStyle.TEXT_SOFT)
		meter(Rect2(at+Vector2(88,65),Vector2(260,9)),owned/10.0,UiStyle.MOSS_DARK)
		i += 1
	var level := int(levels.get(selected,0))
	var info: Dictionary = rules.permanent[selected]
	detail(406)
	framed(art,Vector2(424,114),76,Color("#d9bd86"))
	said(tr(info.name)+"   +%d"%level,Rect2(516,112,560,42),28)
	one_line("永久強化，對每一局都有效",Rect2(516,156,560,28),16,UiStyle.TEXT_SOFT)
	if level<10:
		fact(Rect2(424,206,292,92),"目前",told(info.totals[level]))
		caption("→",Rect2(716,206,68,92),32,UiStyle.MOSS_DARK)
		fact(Rect2(784,206,292,92),"下一階",told(info.totals[level+1]),UiStyle.MOSS_DARK,UiStyle.STICKER)
	else: fact(Rect2(424,206,652,92),"已經最高",told(info.totals[level]),UiStyle.MOSS_DARK,UiStyle.STICKER)
	one_line("每一階的成功率",Rect2(424,312,650,24),16,UiStyle.TEXT_SOFT)
	for j in 10:
		var step := Rect2(424+j*65.4,340,60,62)
		panel(step,UiStyle.MOSS if j<level else UiStyle.AMBER if j==level else UiStyle.PAPER)
		caption("+%d"%(j+1),Rect2(step.position+Vector2(0,4),Vector2(60,26)),17)
		caption("✓" if j<level else "%d%%"%roundi(rules.rates[j]*100),Rect2(step.position+Vector2(0,30),Vector2(60,26)),15)
	if level<10:
		var risky: bool = level>=rules.dropFrom
		var rate: float = rules.rates[level]
		fact(Rect2(424,420,210,84),"這次成功率","%d%%"%roundi(rate*100),UiStyle.MOSS_DARK if rate>=0.7 else Color("#a4570a") if rate>=0.4 else Color("#a01921"))
		fact(Rect2(645,420,210,84),"失敗的話","退 1 階" if risky else "不會退階",Color("#a01921") if risky else UiStyle.MOSS_DARK)
		fact(Rect2(866,420,210,84),"每次花費","%d G"%rules.cost,UiStyle.INK if store.gold>=rules.cost else Color("#a01921"))
	notice(Rect2(424,524,652,44))
	main_button("敲一次　500 金幣",406,hammer,"已經最高" if level>=10 else tr("還差 %d G")%(rules.cost-store.gold) if store.gold<rules.cost else "",444)
	button("精煉裝備",Rect2(880,bottom-68,198,54),open_bag)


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
	var plain := LocaleText.current==null
	said(tr("已孵化　%d / 24")%bag.pets.size(),Rect2(28,92,220,26),16,UiStyle.TEXT_SOFT)
	said(tr("出戰中")+"   "+(tr(LootData.pet_name(bag.active,bag.evolution.get(bag.active,0))) if bag.active!="" else tr("還沒有")),Rect2(236,92,254,26),16,UiStyle.MOSS_DARK if bag.active!="" else UiStyle.TEXT_SOFT)
	(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	var stage := 0
	for j in 6:
		var y := 124+j*89
		label(StageData.TITLES[j],28,y+(28 if plain else 18),122,17 if plain else 15)
		for i in 4:
			var id: String = LegacyIds.PETS[Advancement.data.stages[j].pets[i]]
			if id==selected: stage = j
			pet_tile(board,bag,id,Vector2(158+i*84,y),78,id==selected,select.bind(id))
	var owned := bag.pets.has(selected)
	var level := bag.pet_level(selected)
	var evo: int = bag.evolution.get(selected,0)
	var source: Array = Advancement.data.petSources[LegacyIds.PETS.find_key(selected)]
	detail(508)
	framed(LootData.icon({"type":"pet" if owned else "egg","id":selected}),Vector2(524,114),136,pet_frame(selected,owned))
	one_line(LootData.pet_name(selected,evo),Rect2(676,110,402,40),26)
	said((tr(["幼體","成長體","完全體"][evo])+"  "+"★".repeat(evo)).strip_edges() if owned else tr("還沒孵出來"),Rect2(676,150,402,26),17,UiStyle.MOSS_DARK if owned else Color("#a01921"))
	if owned:
		var goal: int = LootData.BOND[mini(level,4)]
		one_line("Lv %d"%level,Rect2(676,184,90,28),20)
		said(tr("親密度")+"   "+("%d / %d"%[bag.pets[selected],goal] if level<5 else tr("已經最高")),Rect2(776,184,302,28),16,UiStyle.TEXT_SOFT)
		(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		meter(Rect2(676,220,402,14),1.0 if level==5 else float(bag.pets[selected])/goal)
	else:
		said(tr("掉蛋的敵人")+"   "+tr(source[0])+" · "+tr(StageData.TITLES[stage]),Rect2(676,184,402,26),16)
		one_line("拿到蛋之後，結算時就會孵化。",Rect2(676,212,402,26),16,UiStyle.TEXT_SOFT)
	# 現在這個型態和進化之後並排比較。
	var next: bool = evo<2 and store.legacy.has("name")
	one_line("各等級的加成",Rect2(596,264,240,26),15,UiStyle.TEXT_SOFT)
	if next: one_line("進化後",Rect2(844,264,226,26),15,UiStyle.TEXT_SOFT)
	for i in 5:
		var row := Rect2(524,292+i*42,554,37)
		var now := owned and i+1==level
		if now: panel(row,UiStyle.STICKER,8)
		else:
			var strip := panel(row,Color("#f6e6bf"),8)
			strip.add_theme_stylebox_override("panel",UiStyle.box(Color("#f6e6bf"),8,0))
		one_line("Lv %d"%(i+1),Rect2(row.position+Vector2(12,3),Vector2(54,31)),16)
		one_line(UiStyle.pet_bonus(store,selected,i+1),Rect2(row.position+Vector2(72,3),Vector2(236,31)),17)
		if next: one_line(source[2][evo+1][i],Rect2(row.position+Vector2(320,3),Vector2(226,31)),16,UiStyle.MOSS_DARK)
	var note := "已經有的寵物再拿到蛋，會換成 200 金幣"
	if owned: note = "進化後親密度重新累積，加成不會變低" if level==5 and bag.evolve_cost(selected)>0 else "出戰每存活一分鐘，結算時親密度 +1"
	one_line(note,Rect2(524,508,554,26),16,UiStyle.TEXT_SOFT)
	notice(Rect2(524,540,554,34))
	if not owned:
		main_button("",508,deploy,"尚未取得")
		return
	main_button("休息" if selected==bag.active else "帶牠出戰",508,deploy,"",271)
	var cost := bag.evolve_cost(selected)
	var reason := bag.evolve_blocked(selected,store.gold)
	if reason=="金幣不夠": reason = tr("還差 %d G")%(cost-store.gold)
	main_button(tr("進化   %d G")%cost,791,evolve,reason,271)


# 首領的寵物橘框、一般的綠框，還沒拿到的淡色。
static func pet_frame(id: String, owned: bool) -> Color:
	if not owned: return Color("#d9bd86")
	return UiStyle.tier_color(4 if Advancement.data.petSources[LegacyIds.PETS.find_key(id)][1] else 1)


static func pet_tile(parent: Control, bag: Inventory, id: String, at: Vector2, side: float, chosen: bool, action: Callable) -> Button:
	var owned := bag.pets.has(id)
	var b := UiStyle.tile(parent,at,Vector2.ONE*side,LootData.icon({"type":"pet" if owned else "egg","id":id}),pet_frame(id,owned),chosen,action)
	if not owned:
		b.get_node("Art").modulate = Color(1,1,1,0.4)
		return b
	UiStyle.badge(b,"Lv %d"%bag.pet_level(id),true,true)
	if bag.pet_level(id)==5 and bag.evolve_cost(id)>0: UiStyle.badge(b,b.tr("進化"),false,false,UiStyle.STICKER)
	elif bag.evolution.get(id,0)>0: UiStyle.badge(b,"★".repeat(bag.evolution[id]),false,false,UiStyle.STICKER)
	if id==bag.active: UiStyle.corner(b,false)
	return b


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
		var b := button("  %d   %s"%[i+1,tr(StageData.TITLES[i])],Rect2(26,98+i*93.6,300,85),select.bind(str(i)),int(selected)==i)
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		b.add_theme_font_size_override("font_size",20)
	detail(342)
	var stage: Dictionary = Advancement.data.stages[int(selected)]
	var preview := TextureRect.new()
	preview.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	preview.texture = SpriteLibrary.texture("battle/stage_%d.jpg"%(int(selected)+1))
	preview.position = Vector2(358,114)
	preview.size = Vector2(720,280)
	preview.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	board.add_child(preview)
	label(StageData.TITLES[int(selected)],358,404,720,26)
	label(stage.note,358,446,720,19)
	label(tr("頭目")+"   "+tr(stage.boss[0]),358,546,720,16,UiStyle.TEXT_SOFT)
	main_button("轉職",342,func(): closed.emit(); get_tree().current_scene.open_panel("advance"))
