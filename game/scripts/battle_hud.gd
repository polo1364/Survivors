extends Control

const PAPER := Color("#f7efd0")
const INK := Color("#302319")
const GOLD := Color("#ffdf45")
const GREEN := Color("#568434")
var slots: Array[Control] = []
var speed := 1.0
var quality := 0
var merge := false
var nearby := false
var marker: ImageTexture
var report := true
var data := {}
var state := {}
var battle: Node
var weapon: Texture2D
var face: Texture2D
var ground: Texture2D
var styles := {}
var sound_button: Button
var buttons := {}
var refresh_at := 0
# Each region repaints only when what it shows changes. Moving markers are
# separate items so their position updates without rebuilding the region.
var canvas: CanvasItem = self
var parts := {}
var signatures := {}
var journal_serial := 0
var pin := Node2D.new()
var dot := Node2D.new()
# On the Web build each region below is painted into its own texture and only
# re-rendered when its signature changes. Otherwise its boxes, circles and text
# cost about ninety WebGL draw calls on every frame. The texture is aligned 1:1
# with screen pixels and composited premultiplied, so it looks the same.
const CACHED := ["route","map","report","slots"]
var caches := {}
var views := {}


func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var premultiplied := CanvasItemMaterial.new()
	premultiplied.blend_mode = CanvasItemMaterial.BLEND_MODE_PREMULT_ALPHA
	for key in ["status","route","map","report","slots"]:
		var part := Control.new()
		part.mouse_filter = MOUSE_FILTER_IGNORE
		part.draw.connect(paint.bind(key))
		parts[key] = part
		if OS.has_feature("web") and key in CACHED:
			var viewport := SubViewport.new()
			viewport.transparent_bg = true
			viewport.disable_3d = true
			viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
			viewport.canvas_item_default_texture_filter = get_viewport().canvas_item_default_texture_filter
			viewport.add_child(part)
			add_child(viewport)
			# A Sprite2D rather than a TextureRect: Controls snap to whole logical
			# pixels, which would shift the texture off the screen pixel grid.
			var view := Sprite2D.new()
			view.centered = false
			view.texture = viewport.get_texture()
			view.material = premultiplied
			add_child(view)
			caches[key] = viewport
			views[key] = view
		else:
			add_child(part)
			part.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
		# The moving markers stay out of the cached textures, drawn right above them.
		if key=="route": (self if caches.has(key) else part).add_child(pin)
		if key=="map": (self if caches.has(key) else part).add_child(dot)
	pin.draw.connect(draw_pin)
	dot.draw.connect(draw_dot)
	pin.visible = false
	dot.visible = false
	var rank := Advancement.rank(battle.save)
	var bag: Inventory = battle.save.inventory
	var uid: String = bag.worn.get(battle.save.selected_job,{}).get("武器","")
	if bag.gear.has(uid): weapon = LootData.icon(bag.gear[uid])
	face = Jobs.portrait(battle.job,rank>0,Jobs.saved_gender(self),rank==2)
	add_button("map",Vector2(-244,108),82,func(): nearby = not nearby)
	add_button("report",Vector2(-228,154),80,func(): report = not report)
	add_button("pause",Vector2(-203,-100),100,battle.toggle)
	add_button("speed",Vector2(-95,-100),80,func(): speed = 1.0 if speed==2 else speed+0.5)
	add_button("pickup",Vector2(-332,-52),165,func(): quality = (quality+1)%4)
	add_button("merge",Vector2(-161,-52),146,func(): merge = not merge)
	sound_button = add_button("sound",Vector2(16,-52),162,toggle_sound)
	setup_regions()
	refresh_buttons()


func add_button(id: String, at: Vector2, width: int, action: Callable) -> Button:
	var b := UiStyle.button("",15,PAPER)
	add_child(b)
	b.set_anchors_preset(PRESET_BOTTOM_RIGHT if at.y<0 and at.x<0 else PRESET_BOTTOM_LEFT if at.y<0 else PRESET_TOP_RIGHT)
	b.position = Vector2(size.x if at.x<0 else 0.0,size.y if at.y<0 else 0.0)+at
	b.size = Vector2(width,40)
	b.pressed.connect(action)
	b.pressed.connect(refresh_buttons)
	buttons[id] = b
	return b


func toggle_sound() -> void:
	get_node("/root/Sounds").toggle()
	refresh_buttons()


func refresh_buttons() -> void:
	buttons.map.text = "附近" if nearby else "全圖"
	buttons.report.text = "戰況"
	buttons.pause.text = "暫停"
	buttons.speed.text = str(speed).trim_suffix(".0")+"×"
	buttons.pickup.text = tr("拾取")+" · "+tr(["全部","優良以上","精良以上","稀有以上"][quality])
	buttons.merge.text = ("☑ " if merge else "□ ")+tr("精簡掉落")
	sound_button.text = tr("音效：開" if GameSettings.sound else "音效：關")+" (M)"
	UiStyle.tint_button(buttons.report,GOLD if report else PAPER)
	UiStyle.tint_button(buttons.merge,GOLD if merge else PAPER)
	repaint_all()


func update_state(next: Dictionary) -> void:
	state = next
	if next.has("journal"):
		data = next.journal
		journal_serial += 1
		sync_slots()
	if not ground: ground = SpriteLibrary.texture(battle.get_parent().get_node("Ground").texture_file)
	if Time.get_ticks_msec()>=refresh_at or next.mode!="play":
		refresh_at = Time.get_ticks_msec()+50
		refresh()


func repaint_all() -> void:
	signatures.clear()
	if not data.is_empty(): refresh()


func refresh() -> void:
	if data.is_empty(): return
	var s := state
	var hovered := get_viewport().gui_get_hovered_control()
	var line := route_line()
	var passed := 0
	for at in data.route+[data.total]:
		if at<=s.t: passed += 1
	var hero := Vector2(s.x,s.y)
	var screen := get_viewport().get_final_transform()
	var next_signatures := {
		"status":[s.level,s.title,s.hp,s.max,s.shield,s.exp,s.need,s.kills,s.gold,data.cost,battle.save.inventory.gear.size()+data.bag],
		"route":[size,data.route,data.total,passed,timer(s.t),line[0],line[1]<30,screen],
		"map":[size,journal_serial,nearby,hero if nearby else null,ground,battle.stage.title,screen],
		"report":[journal_serial,report,screen],
		"slots":[size,data.bar,data.items,data.star,hovered,weapon,screen],
	}
	for key in parts:
		if signatures.get(key)!=next_signatures[key]:
			signatures[key] = next_signatures[key]
			parts[key].queue_redraw()
			if caches.has(key): place_cache(key)
	if views.has("report"): views.report.visible = report
	pin.position = Vector2(size.x/2-222+30+382*clampf(s.t/data.total,0,1),0)
	var origin := hero if nearby else Vector2.ZERO
	var scale_map := 70.0/(850.0 if nearby else float(data.extent))
	dot.position = Vector2(size.x-99,96)+((hero-origin)*scale_map).limit_length(69)
	pin.visible = true
	dot.visible = true


func paint(key: String) -> void:
	if data.is_empty(): return
	canvas = parts[key]
	match key:
		"status": draw_status()
		"route": draw_route()
		"map": draw_map()
		"report":
			if report: draw_report()
		"slots": draw_slots()
	canvas = self


# Where each cached region can draw, in HUD coordinates, with room for
# outlines, shadows and text that runs past its box.
func cache_bounds(key: String) -> Rect2:
	match key:
		"route": return Rect2(size.x/2-262,0,524,116)
		"map": return Rect2(size.x-224,0,224,222)
		"report": return Rect2(0,272,282,200+data.skills.size()*24)
	var count := maxi(5,data.bar.size())
	var x := (size.x-74*count)/2
	var left := minf(x-10,size.x/2-110)-40
	return Rect2(left,size.y-150,maxf(x+74*count+10,size.x/2+113)+40-left,150)


func place_cache(key: String) -> void:
	var screen := get_viewport().get_final_transform()
	var scale := screen.get_scale()
	var bounds := cache_bounds(key)
	# Snap to whole screen pixels so the texture maps 1:1 onto the screen.
	var origin := (screen*bounds.position).floor()
	var end := (screen*bounds.end).ceil()
	var viewport: SubViewport = caches[key]
	# A Control culls its drawing to its own rect, so it must span the HUD.
	parts[key].size = size
	# Only touch what changed: a new size or oversampling rebuilds the target or glyphs.
	if viewport.size!=Vector2i(end-origin): viewport.size = Vector2i(end-origin)
	if viewport.oversampling_override!=get_viewport().get_oversampling(): viewport.oversampling_override = get_viewport().get_oversampling()
	viewport.canvas_transform = Transform2D(0,scale,0,screen.origin-origin)
	viewport.render_target_update_mode = SubViewport.UPDATE_ONCE
	var view: Sprite2D = views[key]
	view.position = screen.affine_inverse()*origin
	view.scale = Vector2.ONE/scale


func draw_pin() -> void:
	canvas = pin
	draw_circle_on(Vector2(0,36),21,INK)
	draw_circle_on(Vector2(0,36),18,GOLD)
	pin.draw_texture_rect(face,Rect2(-18,17,36,36),false)
	canvas = self


func draw_dot() -> void:
	dot.draw_circle(Vector2.ZERO,5,INK)
	dot.draw_circle(Vector2.ZERO,3,Color.WHITE)


func draw_circle_on(at: Vector2, radius: float, color: Color) -> void:
	canvas.draw_circle(at,radius,color)


func box(r: Rect2, fill := PAPER, radius := 9, stroke := 3) -> void:
	var key := str(fill)+"/%d/%d"%[radius,stroke]
	if not styles.has(key): styles[key] = UiStyle.box(fill,radius,stroke,INK,2 if stroke else 0)
	canvas.draw_style_box(styles[key],r)


func text_at(s: String, x: float, y: float, w: float, pt := 16, color := INK, align := HORIZONTAL_ALIGNMENT_CENTER) -> void:
	var font := UiStyle.BOLD
	while pt>10 and font.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,pt).x>w: pt -= 1
	canvas.draw_string(font,Vector2(x,y),s,align,w,pt,color)


func timer(t: float) -> String:
	return "%d:%02d"%[int(t)/60,int(t)%60]


func draw_status() -> void:
	var s := state
	box(Rect2(16,16,86,87))
	canvas.draw_texture_rect(face,Rect2(19,18,80,80),false)
	box(Rect2(10,89,78,28),GREEN)
	text_at("Lv %d"%s.level,12,109,74,16,Color.WHITE)
	box(Rect2(114,11,148,30),GOLD)
	text_at(tr(s.title),118,32,140)
	box(Rect2(113,45,272,27),Color("#4f3431"),13)
	var hp := clampf(s.hp/maxf(1,s.max),0,1)
	if hp>0: box(Rect2(116,48,266*hp,21),Color("#dc4441"),10,0)
	for offset in [128,317]:
		canvas.draw_polyline(PackedVector2Array([Vector2(offset,59),Vector2(offset+12,59),Vector2(offset+17,52),Vector2(offset+24,66),Vector2(offset+29,56),Vector2(offset+34,59),Vector2(offset+51,59)]),Color("#fff4d975"),2,true)
	var life := "%d / %d"%[s.hp,s.max]
	if s.shield>0: life += "  ◆ %d"%s.shield
	text_at(life,117,65,264,16,Color.WHITE)
	box(Rect2(116,77,266,20),Color("#d8cfa9"),5,2)
	box(Rect2(118,79,262*clampf(s.exp/maxf(1,s.need),0,1),16),Color("#82d3d8"),2,0)
	for i in range(1,10): canvas.draw_line(Vector2(118+i*26.2,80),Vector2(118+i*26.2,94),Color("#43352450"))
	text_at("EXP %d / %d"%[s.exp,s.need],118,92,262,13)
	var counts := [tr("擊殺")+"  %d"%s.kills,"%d G  ·  "%s.gold+tr("下個寶箱")+" %d"%data.cost,tr("背包")+"  %d / 200"%(battle.save.inventory.gear.size()+data.bag)]
	for i in 3:
		var width: int = [118,216,155][i]
		box(Rect2(-12,132+i*40,width,34),PAPER,16)
		canvas.draw_rect(Rect2(0,135+i*40,9,28),[Color("#dc4441"),GOLD,GREEN][i])
		text_at(counts[i],17,155+i*40,width-38,15,INK,HORIZONTAL_ALIGNMENT_LEFT)


# The countdown line and its remaining seconds, shared with the repaint check.
func route_line() -> Array:
	var t: float = state.t
	var next: float = data.total
	var label := tr("首領還有")
	for at in data.route+[data.total]:
		if t<at and at<next:
			next = at
			label = tr("小頭目還有")
	var left := maxf(0,next-t)
	if data.limit!=null:
		left = data.limit
		label = tr("限時")
	var line := tr(Advancement.data.stars[state.trial].name) if state.has("trial") else label+" "+timer(ceil(left))
	return [line,left]


func draw_route() -> void:
	var x := size.x/2-222
	var t: float = state.t
	box(Rect2(x,14,444,43))
	canvas.draw_dashed_line(Vector2(x+30,36),Vector2(x+412,36),Color("#8d806d"),4,7)
	for at in data.route+[data.total]:
		var pos: float = x+30+382*at/data.total
		canvas.draw_circle(Vector2(pos,36),16,INK)
		canvas.draw_circle(Vector2(pos,36),13,GREEN if at<=t else Color("#ce4339") if at==data.total else PAPER)
		text_at("!" if at==data.total else "◆",pos-12,42,24,16,Color.WHITE if at<=t or at==data.total else INK)
	box(Rect2(x,62,92,38),GOLD)
	text_at(timer(t),x,89,92,23)
	box(Rect2(x+105,62,106,34),PAPER)
	text_at(tr("難度"),x+105,85,106,15)
	var line := route_line()
	box(Rect2(x+218,62,226,33))
	text_at(line[0],x+223,85,216,16,Color("#b13029") if line[1]<30 else INK)


func draw_map() -> void:
	var center := Vector2(size.x-99,96)
	canvas.draw_circle(center,85,INK)
	canvas.draw_circle(center,82,PAPER)
	canvas.draw_circle(center,74,INK)
	canvas.draw_circle(center,71,Color("#47753a"))
	if ground:
		var poly := PackedVector2Array()
		var uv := PackedVector2Array()
		for i in 56:
			var p := Vector2.RIGHT.rotated(i*TAU/56)
			poly.append(center+p*71)
			uv.append(Vector2.ONE*0.5+p*0.5)
		canvas.draw_colored_polygon(poly,Color("#bcbcbc"),uv,ground)
	var hero := Vector2(state.x,state.y)
	var origin := hero if nearby else Vector2.ZERO
	var scale_map := 70.0/(850.0 if nearby else float(data.extent))
	# Reuse a disc instead of tessellating hundreds of circles each HUD update.
	if not marker:
		var disc := Image.create(16,16,false,Image.FORMAT_RGBA8)
		for y in 16:
			for x in 16:
				if Vector2(x-7.5,y-7.5).length_squared()<=64: disc.set_pixel(x,y,Color.WHITE)
		marker = ImageTexture.create_from_image(disc)
	for dot in data.markers:
		var v := (Vector2(dot[0],dot[1])-origin)*scale_map
		if v.length_squared()>=4900: continue
		var half_size := Vector2.ONE*(1.6+float(dot[2]))
		canvas.draw_texture_rect(marker,Rect2(center+v-half_size,half_size*2),false,Color("#ff5a43") if dot[2] else Color("#ffc1ac"))
	for pair in data.boxes:
		var v := (Vector2(pair[0],pair[1])-origin)*scale_map
		if v.length_squared()<4900: canvas.draw_rect(Rect2(center+v-Vector2.ONE*3,Vector2.ONE*6),GOLD)
	text_at("N",center.x-10,20,20,14,Color.WHITE)
	box(Rect2(center.x-74,174,148,31))
	text_at(tr(battle.stage.title),center.x-70,196,140,15)


func draw_report() -> void:
	var y := 294
	box(Rect2(15,y,219,143+data.skills.size()*24),Color("#faf1d5ed"))
	canvas.draw_rect(Rect2(81,y-6,72,16),Color("#eca735bf"))
	text_at(tr("戰況筆記"),29,y+31,190,17,INK,HORIZONTAL_ALIGNMENT_LEFT)
	for i in 3:
		var title := tr(["近 5 秒每秒輸出","平均每秒輸出","總傷害"][i])
		text_at(title,29,y+56+23*i,117,14,INK,HORIZONTAL_ALIGNMENT_LEFT)
		text_at(str(roundi(data.damage[i])),145,y+56+23*i,76,16,Color("#ab4914"),HORIZONTAL_ALIGNMENT_RIGHT)
	canvas.draw_dashed_line(Vector2(28,y+112),Vector2(220,y+112),Color("#927e5b"),1,5)
	text_at(tr("技能佔比"),29,y+132,190,14,INK,HORIZONTAL_ALIGNMENT_LEFT)
	for i in data.skills.size():
		var sk: Array = data.skills[i]
		canvas.draw_rect(Rect2(28,y+138+i*24,192*sk[1],21),Color("#bea97699"))
		text_at(tr(sk[0]),32,y+154+i*24,136,14,INK,HORIZONTAL_ALIGNMENT_LEFT)
		text_at("%.1f%%"%(sk[1]*100),167,y+154+i*24,52,13,INK,HORIZONTAL_ALIGNMENT_RIGHT)


func bar_icon(entry: Array) -> Texture2D:
	if int(entry[0]) in [0,13] and weapon: return weapon
	if entry[0]>=0: return battle.skill_icons[int(entry[0])]
	return SpriteLibrary.texture("battle/"+str(entry[1]))


func draw_slots() -> void:
	var count := maxi(5,data.bar.size())
	var x := (size.x-74*count)/2
	var y := size.y-84
	box(Rect2(x-10,y-2,74*count+20,78),Color("#b98e50"),15)
	for i in count:
		var at := Vector2(x+74*i+6,y+6)
		var r := Rect2(at,Vector2(60,60))
		if slots[i]==get_viewport().gui_get_hovered_control():
			box(r.grow(4),GOLD,11,0)
		if i<data.bar.size():
			var entry: Array = data.bar[i]
			box(r,Color("#22304a") if entry[0]>=0 and not (entry[0] in [0,13] and weapon) else PAPER)
			var icon := bar_icon(entry)
			if icon: canvas.draw_texture_rect(icon,r.grow(-3),false)
			canvas.draw_circle(at+Vector2(54,52),12,INK)
			canvas.draw_circle(at+Vector2(54,52),10,GOLD)
			text_at(str(int(entry[2])),at.x+44,at.y+57,20,14)
		else:
			box(r,Color("#d2b381"),7,0)
			for j in 4: canvas.draw_dashed_line(r.get_support(Vector2(-1,-1).rotated(j*PI/2)),r.get_support(Vector2(-1,-1).rotated((j+1)*PI/2)),INK,2,6)
	for i in 5:
		var point := Vector2(size.x/2+(i-2)*45,y-30)
		canvas.draw_circle(point,20,GOLD if slots[count+i]==get_viewport().gui_get_hovered_control() else Color("#261d17bb"))
		canvas.draw_circle(point,17,Color("#fff0bf77"))
		if i<data.items.size():
			var icon := SpriteLibrary.texture("battle/"+str(data.items[i][0]))
			if icon: canvas.draw_texture_rect(icon,Rect2(point-Vector2.ONE*16,Vector2.ONE*32),false)
			canvas.draw_circle(point+Vector2(13,-13),5,Color.from_string(data.items[i][3],GOLD))
		elif i==4:
			var star := star_icon()
			if star:
				canvas.draw_texture_rect(star,Rect2(point-Vector2.ONE*17,Vector2.ONE*34),false)
				if data.star[2]>0: text_at(str(int(data.star[2])),point.x+8,point.y+17,15,14,GOLD)
			else: text_at("×",point.x-14,point.y+6,28,18,PAPER)

func skill_hint(index: int) -> Array:
	if index>=data.bar.size(): return ["技能欄","主動技能、輔助技、被動卡共用 4 格。拿滿後只能強化已持有的技能。"]
	var entry: Array = data.bar[index]
	var tint := Color("#375b89") if entry[0]<0 else Color("#63418b") if entry[0]>=14 else UiStyle.MOSS_DARK
	var basic := int(entry[0]) in [0,13]
	var effect_icon: bool = entry[0]>=0 and not (basic and weapon)
	var description := str(entry[4])
	if basic:
		var bag: Inventory = battle.save.inventory
		var worn: Dictionary = bag.worn.get(battle.save.selected_job,{})
		for slot in ["武器","盾牌"]:
			var gear: Dictionary = bag.gear.get(worn.get(slot,""),{})
			if gear.is_empty() or gear.cards.is_empty() or LootData.BASE[gear.id].slot!="武器": continue
			var hand := "副手" if slot=="盾牌" else "武器"
			description += "\n"+tr(hand)+" · "+LootData.title(gear)+"\n"+"\n".join(UiStyle.socket_lines(gear))
	return [entry[3],description,bar_icon(entry),tint,effect_icon]


func item_hint(index: int) -> Array:
	if index==4:
		var parts := str(data.star[1]).split("\n",true,1)
		return [parts[0],parts[1] if parts.size()>1 else "",star_icon()]
	if index>=data.items.size(): return ["道具欄","開寶箱取得的道具會放在這裡，只在本局有效。"]
	var item: Array = data.items[index]
	return [item[1],item[2],SpriteLibrary.texture("battle/"+item[0])]


func star_icon() -> Texture2D:
	if data.star[0]=="": return null
	return SpriteLibrary.texture("battle/star_"+str(data.star[0])+".webp")


func counter_hint(index: int) -> Array:
	if index==0: return ["擊殺數","結算時每擊殺 5 隻敵人獲得 1 點經驗。"]
	if index==1:
		return ["金幣","下個寶箱   %d G\n靠近寶箱且金幣足夠時會自動開啟，每開一次價格增加 5 金幣。\n精英怪與小頭目掉落的金色寶箱免費。剩餘金幣會在結算時帶回城鎮。"%data.cost]
	var lines := ["城鎮裝備   %d / %d"%[battle.save.inventory.gear.size(),Inventory.CAP],"本局取得   %d"%data.bag]
	if not data.loot[0].is_empty():
		lines.append("◆ 最近撿到的裝備")
		lines.append_array(data.loot[0])
	lines.append("◆ 其他掉落")
	lines.append("卡片   %d"%data.loot[1])
	lines.append("寵物蛋   %d"%data.loot[2])
	lines.append("精煉石   %d"%data.loot[3])
	return ["背包裡的裝備","\n".join(lines)]


func pickup_hint() -> Array:
	return ["裝備撿取門檻",buttons.pickup.text+"\n低於門檻的永久裝備會自動分解成金幣，不佔背包。\n本局自動分解   %d"%data.salvage]


func region(bounds: Rect2, hint: Callable, bottom := false, centered := false) -> void:
	var area := Control.new()
	add_child(area)
	if bottom: area.set_anchors_preset(PRESET_CENTER_BOTTOM)
	elif centered: area.set_anchors_preset(PRESET_CENTER_TOP)
	area.position = bounds.position
	area.size = bounds.size
	area.set_meta("hint_sheet",hint)
	area.mouse_entered.connect(refresh)
	area.mouse_exited.connect(refresh)
	if bottom:
		area.set_meta("hud_slot",true)
		slots.append(area)


func difficulty_hint() -> Array:
	return ["難度","\n".join(data.get("difficulty",[]))]


func setup_regions() -> void:
	region(Rect2(size.x/2-117,62,106,34),difficulty_hint,false,true)
	for i in 3:
		region(Rect2(0,132+i*40,[106,204,143][i],34),counter_hint.bind(i))
	buttons.sound.set_meta("hint_sheet",["音效","切換遊戲音效（M）"])
	buttons.pause.set_meta("hint_sheet",["暫停","暫停戰局並開啟選單。"])
	buttons.speed.set_meta("hint_sheet",["遊戲速度","點擊切換 1×、1.5×、2×。只改變時間速度，數值與掉落不變。"])
	buttons.pickup.set_meta("hint_sheet",pickup_hint)
	buttons.merge.set_meta("hint_sheet",["精簡掉落","合併附近的經驗寶石和金幣，總量不變。"])
	buttons.map.set_meta("hint_sheet",["小地圖","點擊切換全圖與附近範圍。\n白色 · 角色　紅色 · 敵人　金色 · 寶箱"])
	buttons.report.set_meta("hint_sheet",["戰況筆記","顯示或隱藏每秒輸出、總傷害及技能佔比。"])


func sync_slots() -> void:
	var count := maxi(5,data.bar.size())
	if slots.size()==count+5: return
	for area in slots:
		remove_child(area)
		area.queue_free()
	slots.clear()
	for i in count:
		region(Rect2((size.x-74*count)/2+74*i+6,size.y-78,60,60),skill_hint.bind(i),true)
	for i in 5:
		region(Rect2(size.x/2+(i-2)*45-20,size.y-134,40,40),item_hint.bind(i),true)
