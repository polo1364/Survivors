class_name AdvancementPanel
extends "res://scripts/paper_page.gd"
## 轉職畫面：左邊是三個階段與下一次轉職的條件，右邊是二轉、三轉的天賦。

const LOCKED := Color("#ddd3bd")
const DONE := Color("#cfe6c4")

var tier := 1
var branch := 0
var message := ""


func open(save: SaveStore) -> void:
	store = save
	tier = maxi(1,Advancement.rank(store))
	branch = favorite()
	message = ""
	refresh()


## 打開時先看投入最多的那個流派。
func favorite() -> int:
	var best := 0
	for i in 3:
		if spent(i)>spent(best): best = i
	return best


func tree_id(index: int) -> String:
	return Advancement.data.jobs[Advancement.cls(store.selected_job)].branches[index]+str(tier+1)


func spent(index: int) -> int:
	var total := 0
	for amount in store.legacy.get("advanced",{}).get(tree_id(index),{}).values(): total += int(amount)
	return total


func select(new_tier: int, new_branch: int) -> void:
	tier = new_tier
	branch = new_branch
	message = ""
	refresh()


func show_tier(new_tier: int) -> void:
	tier = new_tier
	select(new_tier,favorite())


func promote() -> void:
	if not Advancement.promote(store): return
	open(store)
	message = "轉職成功"
	refresh()


func invest(id: String, node: Dictionary) -> void:
	message = ""
	Advancement.learn(store,id,node)
	refresh()


func reset() -> void:
	Advancement.reset_tier(store,tier)
	message = "天賦點已全部退回"
	refresh()


func refresh() -> void:
	var job := store.selected_job
	paper("轉職","%s   Lv %d"%[tr(Advancement.title(job,store.legacy)),store.job_level(job)])
	badge("裝備分數 %d"%store.inventory.score(job))
	stages()
	requirements()
	talents()
	button("關閉（Esc）",Rect2(26,611,190,52),closed.emit)
	caption(message,Rect2(226,611,240,52),18,UiStyle.MOSS_DARK)
	var tabs := UiStyle.character_tabs("advance")
	board.add_child(tabs)
	tabs.reset_size()
	tabs.position = Vector2(1094-tabs.size.x,619)


## 一轉、二轉、三轉。二轉與三轉點一下就看那一轉的天賦。
func stages() -> void:
	var job := store.selected_job
	var rank := Advancement.rank(store)
	var names: Array = Advancement.data.jobs[Advancement.cls(job)].tiers
	for i in 3:
		var at := Vector2(26,98+i*80)
		var chosen := i==tier
		var b := button("",Rect2(at,Vector2(300,74)),show_tier.bind(i) if i else func(): get_tree().current_scene.open_panel("talent"),chosen)
		if i>rank and not chosen: UiStyle.tint_button(b,LOCKED)
		picture(Jobs.portrait(Jobs.IDS.find(job),i>0,Jobs.saved_gender(self),i==2),at+Vector2(8,5),64)
		if i>rank: board.get_child(-1).modulate = Color(1,1,1,0.5)
		line(["一轉","二轉","三轉"][i],Rect2(at+Vector2(82,7),Vector2(100,24)),15,UiStyle.TEXT_SOFT)
		var left := 0 if i>rank else Advancement.remaining(store,i) if i else store.talent_points_left(job)
		caption(tr("剩 %d 點")%left if left>0 else tr("目前" if i==rank else "已完成" if i<rank else "尚未轉職"),Rect2(at+Vector2(192,7),Vector2(98,24)),15,Color("#a01921") if left>0 else UiStyle.MOSS_DARK if i<=rank else UiStyle.TEXT_SOFT)
		board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
		line(names[i],Rect2(at+Vector2(82,33),Vector2(210,30)),20)
		for node in board.get_children().slice(b.get_index()+1): node.mouse_filter = Control.MOUSE_FILTER_IGNORE


## 下一次轉職的三個條件，各自寫出現在到哪裡；底下是轉職按鈕。
func requirements() -> void:
	var job := store.selected_job
	var need := Advancement.cost(store)
	panel(Rect2(26,344,300,248),Color("#fff8e4"),12)
	if need.is_empty():
		caption("三轉已完成",Rect2(36,420,280,40),22,UiStyle.MOSS_DARK)
		caption("所有轉職都完成了",Rect2(36,462,280,30),16,UiStyle.TEXT_SOFT)
		return
	label("轉職條件",42,354,270,18)
	var score := store.inventory.score(job)
	var cleared := store.cleared_stages.has(need[1])
	var rows := [
		["職業等級","%d / %d"%[store.job_level(job),need[0]],float(store.job_level(job))/need[0]],
		["第 %d 關"%need[1],"已通關" if cleared else "尚未通關",1.0 if cleared else 0.0],
		["裝備分數","%d / %d"%[score,need[2]],float(score)/need[2]],
	]
	for i in rows.size():
		var y := 384+i*47
		var ok: bool = rows[i][2]>=1.0
		label(("✓ " if ok else "")+rows[i][0],42,y,140,17,UiStyle.MOSS_DARK if ok else UiStyle.INK)
		label(rows[i][1],178,y,134,17,UiStyle.MOSS_DARK if ok else Color("#a01921"))
		(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		bar(Rect2(42,y+27,270,9),minf(rows[i][2],1.0),ok)
	var next: String = Advancement.data.jobs[Advancement.cls(job)].tiers[Advancement.rank(store)+1]
	var ready := Advancement.can_promote(store)
	var b := button(tr("轉職")+" · "+tr(next) if ready else "條件還沒達成",Rect2(42,530,268,50),promote,true)
	b.add_theme_font_size_override("font_size",19 if ready else 17)
	if ready: b.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	b.disabled = not ready
	if not ready: b.add_theme_stylebox_override("disabled",UiStyle.box(UiStyle.PAPER_DARK,10,3,UiStyle.INK))


func bar(rect: Rect2, amount: float, ok: bool) -> void:
	for fill in [[1.0,Color(UiStyle.INK,0.18)],[amount,UiStyle.MOSS if ok else UiStyle.AMBER]]:
		var strip := ColorRect.new()
		strip.color = fill[1]
		strip.position = rect.position
		strip.size = Vector2(rect.size.x*fill[0],rect.size.y)
		strip.mouse_filter = Control.MOUSE_FILTER_IGNORE
		board.add_child(strip)


## 只有一行的字：放不下就縮小，不換行蓋到下面。
func line(text: String, rect: Rect2, font: int, tint := UiStyle.INK) -> void:
	var words := tr(text)
	while font>12 and UiStyle.BOLD.get_string_size(words,HORIZONTAL_ALIGNMENT_LEFT,-1,font).x>rect.size.x: font -= 1
	caption(words,rect,font,tint)
	var l := board.get_child(-1) as Label
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	# 已經翻好了，再翻一次會把日文裡的漢字換掉。
	l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED


func talents() -> void:
	var rank := Advancement.rank(store)
	var left := Advancement.remaining(store,tier) if rank>=tier else 0
	panel(Rect2(342,98,752,494),Color("#fff8e4"),12)
	line("二轉天賦" if tier==1 else "三轉天賦",Rect2(358,106,166,36),22)
	var points := panel(Rect2(530,106,250,36),UiStyle.STICKER if left>0 else UiStyle.PAPER_DARK,9)
	points.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var waiting := Advancement.tier_points(store.job_level(store.selected_job),tier)
	caption((tr("轉職後可投入 %d 點")%waiting if waiting>0 else tr("轉職後才能投入")) if rank<tier else tr("天賦點")+"   %d"%left,Rect2(530,106,250,36),18)
	board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	var back := button("重置天賦",Rect2(920,106,160,36),reset)
	back.add_theme_font_size_override("font_size",15)
	back.disabled = rank<tier or spent(0)+spent(1)+spent(2)==0
	for i in 3:
		var name := tr(Advancement.data.trees[tree_id(i)].name)
		button(name+("   %d"%spent(i) if spent(i) else ""),Rect2(358+i*243,150,236,42),select.bind(tier,i),i==branch).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	var tree: Dictionary = Advancement.data.trees[tree_id(branch)]
	var levels: Dictionary = store.legacy.get("advanced",{}).get(tree_id(branch),{})
	for i: int in tree.nodes.size(): talent_card(tree,tree.nodes[i],levels,Rect2(358+(i%2)*364,201+(i/2)*97,357,91))


func talent_card(tree: Dictionary, node: Dictionary, levels: Dictionary, rect: Rect2) -> void:
	var level := int(levels.get(node.key,0))
	var open := Advancement.learn(store,tree_id(branch),node,false)
	var short := 5*int(node.row)-spent(branch)
	var status := "可以投入"
	if Advancement.rank(store)<tier: status = "尚未轉職"
	elif level>=node.max: status = "已滿級"
	elif short>0: status = "再投 %d 點解鎖"%short
	elif not open: status = "天賦點不足"
	var b := button("",rect,invest.bind(tree_id(branch),node))
	b.disabled = not open
	b.add_theme_stylebox_override("disabled",UiStyle.box(DONE if level>=node.max else UiStyle.PAPER if level else LOCKED,10,3,UiStyle.INK))
	b.set_meta("hint_sheet",[node.name,"%s   %d / %d\n%s\n◆ %s"%[tree.name,level,node.max,node.per,status]])
	var first := b.get_index()+1
	var at := rect.position
	picture(SpriteLibrary.texture("advance/"+node.icon),at+Vector2(9,16),58)
	if not open and level==0: board.get_child(-1).modulate = Color(1,1,1,0.55)
	line(node.name,Rect2(at+Vector2(76,3),Vector2(176,26)),18)
	label("%d / %d"%[level,node.max],int(at.x)+246,int(at.y)+3,58,18,UiStyle.MOSS_DARK if level else UiStyle.TEXT_SOFT)
	(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	label(node.per,int(at.x)+76,int(at.y)+26,272,13)
	if open:
		panel(Rect2(at+Vector2(313,7),Vector2(34,28)),UiStyle.AMBER,8)
		caption("＋",Rect2(at+Vector2(313,7),Vector2(34,28)),18)
	elif short>0 and Advancement.rank(store)>=tier:
		line(status,Rect2(at+Vector2(76,62),Vector2(270,20)),13,Color("#a01921"))
	for part in board.get_children().slice(first): part.mouse_filter = Control.MOUSE_FILTER_IGNORE
