class_name AdvancementPanel
extends "res://scripts/paper_page.gd"
## 轉職畫面：左邊是三個階段與下一次轉職的條件，右邊是選到的那一轉能得到什麼。

const LOCKED := Color("#ddd3bd")
# 和天賦頁三個流派同樣的顏色。
const HEADS := [Color("#2b8069"),Color("#3a76c4"),Color("#a8741f")]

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
	paper("轉職","%s   Lv %d"%[Advancement.title(job,store.legacy),store.job_level(job)],null,false)
	var tabs := UiStyle.character_tabs("advance")
	board.add_child(tabs)
	tabs.reset_size()
	tabs.position = Vector2(938-tabs.size.x,25)
	close_button()
	stages()
	requirements()
	summary()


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
	panel(Rect2(26,344,300,310),Color("#fff8e4"),12)
	if need.is_empty():
		one_line("三轉已完成",Rect2(42,440,268,40),24,UiStyle.MOSS_DARK)
		(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		caption("所有轉職都完成了",Rect2(36,484,280,30),16,UiStyle.TEXT_SOFT)
		return
	var next: String = Advancement.data.jobs[Advancement.cls(job)].tiers[Advancement.rank(store)+1]
	said(tr("轉職條件")+"   "+tr(next),Rect2(42,352,268,30),17)
	var score := store.inventory.score(job)
	var cleared := store.cleared_stages.has(need[1])
	var rows := [
		["職業等級","%d / %d"%[store.job_level(job),need[0]],float(store.job_level(job))/need[0]],
		["第 %d 關"%need[1],"已通關" if cleared else "尚未通關",1.0 if cleared else 0.0],
		["裝備分數","%d / %d"%[score,need[2]],float(score)/need[2]],
	]
	for i in rows.size():
		var y := 388+i*62
		var ok: bool = rows[i][2]>=1.0
		var strip := panel(Rect2(38,y,276,55),Color("#dff2e4") if ok else Color("#f9e3d3"),9)
		strip.add_theme_stylebox_override("panel",UiStyle.box(Color("#dff2e4") if ok else Color("#f9e3d3"),9,0))
		said(("✓ " if ok else "")+tr(rows[i][0]) if i!=1 else ("✓ " if ok else "")+tr("第 %d 關")%need[1],Rect2(50,y+5,138,28),17,UiStyle.MOSS_DARK if ok else UiStyle.INK)
		one_line(rows[i][1],Rect2(188,y+5,114,28),17,UiStyle.MOSS_DARK if ok else Color("#a01921"))
		(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		meter(Rect2(50,y+37,252,10),rows[i][2],UiStyle.MOSS if ok else UiStyle.AMBER)
	var ready := Advancement.can_promote(store)
	var b := button("轉職" if ready else "條件還沒達成",Rect2(42,584,268,54),promote,true)
	b.add_theme_font_size_override("font_size",23 if ready else 17)
	b.disabled = not ready
	if not ready: b.add_theme_stylebox_override("disabled",UiStyle.box(UiStyle.PAPER_DARK,10,3,UiStyle.INK))


## 選到的那一轉：能力，和三個流派的每一招會變成什麼。投點在天賦頁。
func summary() -> void:
	var job := store.selected_job
	var rank := Advancement.rank(store)
	var info: Dictionary = Advancement.data.jobs[Advancement.cls(job)]
	panel(Rect2(342,98,752,556),Color("#fff8e4"),12)
	framed(Jobs.portrait(Jobs.IDS.find(job),tier>0,Jobs.saved_gender(self),tier==2),Vector2(360,114),146,UiStyle.tier_color([1,2,4][tier]))
	one_line(info.tiers[tier],Rect2(526,110,330,42),28)
	if message!="": one_line(message,Rect2(862,112,214,38),20,UiStyle.MOSS_DARK)
	one_line("起始能力" if tier==0 else "轉職之後",Rect2(526,152,540,26),16,UiStyle.TEXT_SOFT)
	var attrs: Dictionary = info.attrs if tier==0 else info["job"+str(tier+1)].attrs
	var shown := 0
	for key: String in GameData.ATTRS:
		if int(attrs.get(key,0))==0: continue
		var at := Vector2(526+shown%3*184,182+shown/3*41)
		var chip := panel(Rect2(at,Vector2(176,35)),Color("#f6e6bf"),8)
		chip.add_theme_stylebox_override("panel",UiStyle.box(Color("#f6e6bf"),8,0))
		one_line(GameData.ATTR_NAMES[key],Rect2(at+Vector2(12,0),Vector2(100,35)),16)
		said(("" if tier==0 else "+")+str(int(attrs[key])),Rect2(at+Vector2(112,0),Vector2(52,35)),19,UiStyle.MOSS_DARK)
		(board.get_child(-1) as Label).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		shown += 1
	one_line(["一轉天賦能把招式進化成","二轉天賦能把招式進化成","三轉天賦能把招式進化成"][tier],Rect2(362,272,712,28),17,UiStyle.TEXT_SOFT)
	var branches := TalentData.branches(job)
	for i in 3: branch_card(i,branches[i],Vector2(360+i*241,304))

	var left := left_in(tier)
	var waiting := store.tier_total(job,tier)
	var note: String = tr("剩 %d 點")%left if tier<=rank else tr("轉職後可投入 %d 點")%waiting if waiting>0 else tr("轉職後才能投入")
	one_line(note,Rect2(362,584,440,54),20,Color("#a01921") if left>0 else UiStyle.TEXT_SOFT)
	button("前往天賦",Rect2(824,584,254,54),open_talents,left>0)


## 一個流派一張卡：上面流派名，下面三招各自進化成什麼，滑過去看說明。
func branch_card(i: int, branch: Dictionary, at: Vector2) -> void:
	var job := store.selected_job
	var info: Dictionary = Advancement.data.jobs[Advancement.cls(job)]
	var name: String = branch.name
	if tier>0: name = Advancement.data.trees[info.branches[i]+str(tier+1)].name
	panel(Rect2(at,Vector2(236,266)),UiStyle.PAPER)
	var head := panel(Rect2(at+Vector2(3,3),Vector2(230,38)),HEADS[i],8)
	head.add_theme_stylebox_override("panel",UiStyle.box(HEADS[i],8,0))
	one_line(name,Rect2(at+Vector2(14,3),Vector2(208,38)),19,Color.WHITE)
	var rows := []
	if TalentGrowth.on(job):
		var order: int = Advancement.data.growth.order.find(Advancement.cls(job))
		for skill: Dictionary in TalentGrowth.branches(job)[i].skills:
			var step: Dictionary = skill.steps[tier]
			var before: Dictionary = skill if tier==0 else skill.steps[tier-1]
			rows.append([TalentGrowth.plain(step.name),TalentGrowth.plain(before.name),"fx:%d:%d"%[order,step.slot],TalentGrowth.plain(step.text)])
	else:
		var node: Dictionary = TalentTrees.tree(TalentTrees.ids(job,tier)[i]).nodes[18]
		rows.append([node.name,"",node.icon,""])
	for n in rows.size():
		var y := at+Vector2(10,49+n*71)
		var art := SpriteLibrary.texture(rows[n][2])
		var cell := UiStyle.tile(board,y,Vector2.ONE*58,art,Color("#cb9d52"),false,func(): pass)
		cell.mouse_default_cursor_shape = Control.CURSOR_ARROW
		if rows[n][3]!="": cell.set_meta("hint_sheet",[rows[n][0],rows[n][3],art])
		if rows[n][1]!="": said(tr(rows[n][1])+"  →",Rect2(y+Vector2(68,4),Vector2(150,22)),13,UiStyle.TEXT_SOFT)
		one_line(rows[n][0],Rect2(y+Vector2(68,26),Vector2(150,28)),18)


func left_in(which: int) -> int:
	if which>Advancement.rank(store): return 0
	return store.talent_points_left(store.selected_job,which)


func open_talents() -> void:
	var town := get_tree().current_scene
	town.open_panel("talent")
	(town._panels.talent as TalentPanel).show_tier(tier)
