extends "res://scripts/paper_page.gd"

var slot := 0
var job := 0
var gender := "m"
var pose := 0
var preview_tier := 0
var nickname := ""
var entry: LineEdit
var art: HeroView
var warning: Label


func open(save: SaveStore, index := 0) -> void:
	slot = index
	store = save
	preview_tier = 0
	show()
	refresh()


func pick(index: int, sex: String, action: int) -> void:
	nickname = entry.text
	job = index
	gender = sex
	pose = action
	refresh()


# Previewing an advancement never changes the starting rank in create_hero().
func preview_rank(tier: int) -> void:
	preview_tier = tier
	pick(job,gender,pose)


func random_name() -> void:
	entry.text = ["風鈴","夏芽","星野","月白","青嵐","米露","千晴","洛羽","麥穗","小鹿"].pick_random()


func refresh() -> void:
	paper("建立角色","性別只影響外觀",hero_icon(job,0,gender))
	badge(Jobs.LIST[job].name+"    ·    "+("男" if gender=="m" else "女"))
	var data: Dictionary = Advancement.data.jobs[Advancement.cls(Jobs.IDS[job])]
	panel(Rect2(19,98,365,241),UiStyle.INK)
	var bg := TextureRect.new()
	bg.texture = SpriteLibrary.texture("battle/stage_1.jpg")
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	bg.position = Vector2(23,102)
	bg.size = Vector2(357,232)
	board.add_child(bg)
	var podium := Control.new()
	podium.position = Vector2(201,267)
	podium.draw.connect(func():
		podium.draw_set_transform(Vector2.ZERO,0,Vector2(1,0.18))
		podium.draw_circle(Vector2(0,28),125,UiStyle.INK,true,-1.0,true)
		podium.draw_circle(Vector2.ZERO,122,UiStyle.STICKER,true,-1.0,true)
		podium.draw_circle(Vector2.ZERO,113,UiStyle.PAPER,true,-1.0,true)
		podium.draw_circle(Vector2.ZERO,69,Color(0,0,0,0.18),true,-1.0,true))
	board.add_child(podium)
	art = HeroView.new()
	art.action = ["idle","move","attack","death"][pose]
	art.position = Vector2(186,266)
	art.configure(job,preview_tier,gender,139,null,true)
	board.add_child(art)
	for i in 4:
		button(["待機","行走","攻擊","倒地"][i],Rect2(29+i*87,292,81,36),pick.bind(job,gender,i),pose==i)
	panel(Rect2(20,352,364,229),Color("#fff9e6"))
	label("轉職路線",36,360,315,16,UiStyle.MOSS_DARK)
	for i in 3:
		var rank_button := button("",Rect2(42+i*116,386,60,60),preview_rank.bind(i),preview_tier==i,hero_icon(job,i,gender))
		rank_button.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
		rank_button.tooltip_text = tr(data.tiers[i])
		if i<2: caption("→",Rect2(102+i*116,396,56,36),23,UiStyle.MOSS_DARK)
		caption(data.tiers[i],Rect2(16+i*116,448,112,24),14)
	label("三個流派",36,472,343,15,UiStyle.MOSS_DARK)
	for i in 3:
		var skill := Jobs.card(job,1+i*3)
		var branch := Jobs.BRANCHES[Jobs.IDS[job]][i] as Dictionary
		var tile := panel(Rect2(31+i*116,498,108,72),Color("#fff1ce"))
		tile.set_meta("hint_sheet",[branch.name,TalentGrowth.moves(Jobs.IDS[job],i) if TalentGrowth.on(Jobs.IDS[job]) else branch.desc,SpriteLibrary.texture("fx:%d:%d"%[job,1+i*3])])
		picture(SpriteLibrary.texture("fx:%d:%d"%[job,1+i*3]),Vector2(65+i*116,500),40)
		board.get_child(-1).mouse_filter = Control.MOUSE_FILTER_IGNORE
		caption(CardData.info(skill).name,Rect2(31+i*116,540,108,25),14)
	panel(Rect2(402,102,693,86))
	label("名字",425,126,90)
	entry = LineEdit.new()
	entry.max_length = 10
	entry.add_theme_color_override("font_color",UiStyle.INK)
	entry.add_theme_color_override("font_placeholder_color",UiStyle.TEXT_SOFT)
	entry.add_theme_color_override("caret_color",UiStyle.MOSS_DARK)
	var input_style := UiStyle.box(Color("#fffaf0"),8,2)
	input_style.content_margin_left = 13
	entry.add_theme_stylebox_override("normal",input_style)
	entry.add_theme_stylebox_override("focus",UiStyle.box(Color.TRANSPARENT,8,3,UiStyle.MOSS_DARK))
	entry.placeholder_text = "幫角色取個名字"
	entry.text = nickname
	entry.position = Vector2(515,118)
	entry.size = Vector2(387,52)
	entry.add_theme_font_size_override("font_size",20)
	board.add_child(entry)
	button("隨機取名",Rect2(915,118,160,51),random_name)
	for i in 2:
		var sex := "m" if i==0 else "f"
		button("男" if i==0 else "女",Rect2(403+i*351,202,337,60),pick.bind(job,sex,pose),sex==gender,hero_icon(job,0,sex))
	label("職業",410,273,655,18,UiStyle.MOSS_DARK)
	for i in Jobs.IDS.size():
		var b := button(Jobs.LIST[i].name,Rect2(404+(i%8)*87,305+int(i/8.0)*90,82,83),pick.bind(i,gender,pose),i==job,hero_icon(i,0,gender))
		b.set_meta("hint_sheet",[Jobs.LIST[i].name,Jobs.LIST[i].desc,b.icon])
		b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
		b.add_theme_constant_override("icon_max_width",35)
		b.alignment = HORIZONTAL_ALIGNMENT_CENTER
		fit_name(b,Vector2(82,83))
	panel(Rect2(404,488,691,96))
	picture(SpriteLibrary.texture("legacy/equip_"+str(data.starter)+".webp"),Vector2(416,501),68)
	# Long class notes shrink and move up so they stay inside the panel.
	var points := 16
	var text := tr(Jobs.LIST[job].desc)
	while points>12 and board.get_theme_font("font","Label").get_multiline_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,583,points).y>50: points -= 1
	var tight := points<16
	label(Jobs.LIST[job].name,496,492 if tight else 497,550,20)
	label(Jobs.LIST[job].desc,496,518 if tight else 529,583,points)
	warning = UiStyle.label("建立新角色會保留目前的角色存檔",16)
	warning.position = Vector2(30,626)
	board.add_child(warning)
	button("取消（Esc）",Rect2(688,611,177,52),closed.emit)
	button("建立角色",Rect2(883,611,210,52),create_hero,true)


# Keep long class names on one line inside their tile.
func fit_name(tile: Button, bounds: Vector2) -> void:
	var points := 14
	while points>10 and UiStyle.BOLD.get_string_size(tr(tile.text),HORIZONTAL_ALIGNMENT_LEFT,-1,points).x>bounds.x-9: points -= 1
	tile.add_theme_font_size_override("font_size",points)
	for state in ["normal","hover","pressed","disabled"]:
		var style := tile.get_theme_stylebox(state)
		style.content_margin_left = 2
		style.content_margin_right = 2
	tile.autowrap_mode = TextServer.AUTOWRAP_OFF
	tile.size = bounds


func create_hero() -> void:
	var previous := store.to_dict().duplicate(true)
	var old_path := store.path
	var separate := store.has_save()
	if separate:
		store.path = "user://hero-new-%d.json"%int(Time.get_unix_time_from_system()*1000000)
		if FileAccess.file_exists(store.path):
			store.path = old_path
			return
	store.reset()
	store.selected_job = Jobs.IDS[job]
	var chosen := entry.text.strip_edges()
	store.legacy = {"name":chosen if chosen!="" else "無名"+Jobs.LIST[job].name,"gender":gender,"slot":slot}
	if not store.inventory.equip_starter(store.selected_job) or not store.save_file() or (separate and not store.switch_profile(store.path)):
		store.path = old_path
		store.from_dict(previous)
		warning.text = "存檔失敗"
		return
	get_tree().change_scene_to_file("res://scenes/town.tscn")
