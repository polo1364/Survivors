class_name AdvancementPanel
extends "res://scripts/paper_page.gd"
## 轉職畫面：左邊是三個階段與下一次轉職的條件，右邊是選到的那一轉能得到什麼。

const LOCKED := Color("#ddd3bd")

var tier := 1
var message := ""


## 還能轉職就先看下一轉，讓玩家知道會得到什麼。
func open(save: SaveStore) -> void:
	store = save
	tier = mini(2,Advancement.rank(store)+1)
	message = ""
	refresh()


func show_tier(new_tier: int) -> void:
	tier = new_tier
	message = ""
	refresh()


func promote() -> void:
	if not Advancement.promote(store): return
	tier = Advancement.rank(store)
	message = "轉職成功"
	refresh()


func refresh() -> void:
	var job := store.selected_job
	paper("轉職","%s   Lv %d"%[tr(Advancement.title(job,store.legacy)),store.job_level(job)])
	badge("裝備分數 %d"%store.inventory.score(job))
	stages()
	requirements()
	summary()
	button("關閉（Esc）",Rect2(26,611,190,52),closed.emit)
	caption(message,Rect2(226,611,240,52),18,UiStyle.MOSS_DARK)
	var tabs := UiStyle.character_tabs("advance")
	board.add_child(tabs)
	tabs.reset_size()
	tabs.position = Vector2(1094-tabs.size.x,619)


## 一轉、二轉、三轉。點一下看那一轉。
func stages() -> void:
	var job := store.selected_job
	var rank := Advancement.rank(store)
	var names: Array = Advancement.data.jobs[Advancement.cls(job)].tiers
	for i in 3:
		var at := Vector2(26,98+i*80)
		var chosen := i==tier
		var b := button("",Rect2(at,Vector2(300,74)),show_tier.bind(i),chosen)
		if i>rank and not chosen: UiStyle.tint_button(b,LOCKED)
		picture(Jobs.portrait(Jobs.IDS.find(job),i>0,Jobs.saved_gender(self),i==2),at+Vector2(8,5),64)
		if i>rank: board.get_child(-1).modulate = Color(1,1,1,0.5)
		one_line(["一轉","二轉","三轉"][i],Rect2(at+Vector2(82,7),Vector2(100,24)),15,UiStyle.TEXT_SOFT)
		var left := left_in(i)
		caption(tr("剩 %d 點")%left if left>0 else tr("目前" if i==rank else "已完成" if i<rank else "尚未轉職"),Rect2(at+Vector2(192,7),Vector2(98,24)),15,Color("#a01921") if left>0 else UiStyle.MOSS_DARK if i<=rank else UiStyle.TEXT_SOFT)
		board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
		one_line(names[i],Rect2(at+Vector2(82,33),Vector2(210,30)),20)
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


## 選到的那一轉：能力、流派與天賦點。投點在天賦頁。
func summary() -> void:
	var job := store.selected_job
	var rank := Advancement.rank(store)
	var info: Dictionary = Advancement.data.jobs[Advancement.cls(job)]
	var tint := UiStyle.MOSS_DARK
	panel(Rect2(342,98,752,494),Color("#fff8e4"),12)
	panel(Rect2(362,118,150,150),UiStyle.PAPER_DARK,12)
	picture(Jobs.portrait(Jobs.IDS.find(job),tier>0,Jobs.saved_gender(self),tier==2),Vector2(367,123),140)
	one_line(info.tiers[tier],Rect2(532,116,540,40),28)
	one_line("起始能力" if tier==0 else "轉職之後",Rect2(532,160,540,26),17,tint)
	var attrs: Dictionary = info.attrs if tier==0 else info["job"+str(tier+1)].attrs
	var shown := 0
	for key: String in GameData.ATTRS:
		if int(attrs.get(key,0))==0: continue
		var at := Vector2(532+(shown%3)*182,192+(shown/3)*40)
		panel(Rect2(at,Vector2(172,34)),UiStyle.PAPER_DARK,8)
		caption(tr(GameData.ATTR_NAMES[key])+(" " if tier==0 else " +")+str(int(attrs[key])),Rect2(at,Vector2(172,34)),17)
		board.get_child(-1).auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
		shown += 1

	one_line(["一轉天賦","二轉天賦","三轉天賦"][tier],Rect2(362,286,712,28),18,tint)
	var branches := TalentData.branches(job)
	for i in 3:
		var at := Vector2(362+i*241,320)
		var name: String = branches[i].name
		var art: Texture2D = SpriteLibrary.texture(CardData.info(branches[i].main).icon)
		if tier>0:
			var tree: Dictionary = Advancement.data.trees[info.branches[i]+str(tier+1)]
			name = tree.name
			art = SpriteLibrary.texture("advance/"+tree.nodes[0].icon)
		panel(Rect2(at,Vector2(230,56)),UiStyle.PAPER_DARK)
		picture(art,at+Vector2(9,8),40)
		one_line(name,Rect2(at+Vector2(58,8),Vector2(164,40)),18)
	one_line("招式進化" if TalentGrowth.on(job) else "天賦奧義",Rect2(362,392,712,28),18,tint)
	for i in 3:
		var at := Vector2(362+i*241,424)
		var arcana: Dictionary = {}
		if TalentGrowth.on(job):
			var step: Dictionary = TalentGrowth.branches(job)[i].skills[0].steps[tier]
			arcana = {"name":TalentGrowth.plain(step.name),"icon":"fx:%d:%d"%[Advancement.data.growth.order.find(Advancement.cls(job)),step.slot]}
		else: arcana = TalentTrees.tree(TalentTrees.ids(job,tier)[i]).nodes[18]
		panel(Rect2(at,Vector2(230,56)),UiStyle.PAPER_DARK)
		picture(SpriteLibrary.texture(arcana.icon),at+Vector2(9,8),40)
		one_line(arcana.name,Rect2(at+Vector2(58,8),Vector2(164,40)),18)

	var left := left_in(tier)
	var waiting := store.tier_total(job,tier)
	var note: String = tr("剩 %d 點")%left if tier<=rank else tr("轉職後可投入 %d 點")%waiting if waiting>0 else tr("轉職後才能投入")
	one_line(note,Rect2(362,520,440,50),20,Color("#a01921") if left>0 else UiStyle.TEXT_SOFT)
	button("前往天賦",Rect2(824,518,250,54),open_talents,left>0)


func left_in(which: int) -> int:
	if which>Advancement.rank(store): return 0
	return store.talent_points_left(store.selected_job,which)


func open_talents() -> void:
	var town := get_tree().current_scene
	town.open_panel("talent")
	(town._panels.talent as TalentPanel).show_tier(tier)
