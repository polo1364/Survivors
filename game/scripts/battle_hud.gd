extends Control

const PAPER := Color("#f7efd0")
const INK := Color("#302319")
const GOLD := Color("#ffdf45")
const GREEN := Color("#568434")
## 資訊一律深色底、淺色字，在草地和沙地上都看得清楚；米色只留給能按的東西。
const DARK := Color("#0f2133e6")
const TRACK := Color("#2b4058")
const SOFT := Color("#b9c8d6")
const RED := Color("#e0483f")
const CYAN := Color("#5fd6e0")
## 難度說明的感應範圍，x 從畫面中線算起。
const DIFFICULTY := Rect2(-200,28,112,30)
const MAP_AT := Vector2(-96,106)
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
var music_button: Button
var buttons := {}
var refresh_at := 0
var options_open := false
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
	SafeArea.hold(self)
	var premultiplied := CanvasItemMaterial.new()
	premultiplied.blend_mode = CanvasItemMaterial.BLEND_MODE_PREMULT_ALPHA
	for key in ["status","route","boss","map","report","slots"]:
		var part := Control.new()
		part.mouse_filter = MOUSE_FILTER_IGNORE
		part.draw.connect(paint.bind(key))
		parts[key] = part
		if OS.has_feature("web") and key in CACHED:
			var viewport := SubViewport.new()
			viewport.transparent_bg = true
			viewport.disable_3d = true
			viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
			viewport.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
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
	# 小地圖本身就是按鈕，點一下切換全圖與附近。
	var map := add_button("map",MAP_AT-Vector2(80,80),160,func(): nearby = not nearby)
	map.size = Vector2(160,180)
	for look in ["normal","hover","pressed"]: map.add_theme_stylebox_override(look,StyleBoxEmpty.new())
	for link in map.draw.get_connections(): map.draw.disconnect(link.callable)
	add_button("pause",Vector2(-176,208),92,battle.toggle)
	add_button("speed",Vector2(-78,208),62,func(): speed = 1.0 if speed==2 else speed+0.5)
	add_button("options",Vector2(-136,-52),120,func(): options_open = not options_open)
	add_button("report",Vector2(-216,-196),200,func(): report = not report)
	add_button("pickup",Vector2(-216,-148),200,func(): quality = (quality+1)%4)
	add_button("merge",Vector2(-216,-100),200,func(): merge = not merge)
	sound_button = add_button("sound",Vector2(16,-52),150,toggle_sound)
	music_button = add_button("music",Vector2(174,-52),130,toggle_music)
	setup_regions()
	refresh_buttons()
	# While paused or finished no state arrives, so follow window changes here.
	resized.connect(refresh,CONNECT_DEFERRED)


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


func toggle_music() -> void:
	get_node("/root/Music").toggle()
	refresh_buttons()


func toggle_sound() -> void:
	get_node("/root/Sounds").toggle()
	refresh_buttons()


func refresh_buttons() -> void:
	buttons.report.text = ("● " if report else "○ ")+tr("戰況")
	buttons.pause.text = "暫停"
	buttons.options.text = "設定"
	buttons.speed.text = str(speed).trim_suffix(".0")+"×"
	for id in ["report","pickup","merge"]: buttons[id].visible = options_open
	buttons.pickup.text = tr("拾取")+" · "+tr(["全部","優良以上","精良以上","稀有以上"][quality])
	buttons.merge.text = ("● " if merge else "○ ")+tr("精簡掉落")
	sound_button.text = tr("音效：開" if GameSettings.sound else "音效：關")+" (M)"
	music_button.text = "音樂：開" if GameSettings.music else "音樂：關"
	UiStyle.tint_button(buttons.report,GOLD if report else PAPER)
	UiStyle.tint_button(buttons.merge,GOLD if merge else PAPER)
	UiStyle.tint_button(buttons.options,GOLD if options_open else PAPER)
	UiStyle.tint_button(buttons.speed,GOLD if speed>1 else PAPER)
	repaint_all()


func update_state(next: Dictionary) -> void:
	state = next
	if next.has("journal"):
		data = next.journal
		journal_serial += 1
		sync_slots()
	for i in slots.size()-5:
		var timing: Array = next.cooldowns[i] if i<next.cooldowns.size() else [0,0]
		(slots[i].get_node("Cooldown") as CooldownCover).set_cooldown(timing[0],timing[1])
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
		"status":[size.x,s.level,s.title,s.hp,s.max,s.shield,s.exp,s.need,s.kills,s.gold,data.cost,battle.save.inventory.gear.size()+data.bag],
		"route":[size,data.route,data.total,passed,timer(s.t),line[0],line[1]<30,screen],
		"boss":[size,s.boss],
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
	pin.position = Vector2(size.x/2-186+372*clampf(s.t/data.total,0,1),76)
	var origin := hero if nearby else Vector2.ZERO
	var scale_map := 70.0/(850.0 if nearby else float(data.extent))
	dot.position = Vector2(size.x,0)+MAP_AT+((hero-origin)*scale_map).limit_length(69)
	pin.visible = true
	dot.visible = true


func paint(key: String) -> void:
	if data.is_empty(): return
	canvas = parts[key]
	match key:
		"status": draw_status()
		"route": draw_route()
		"boss": draw_boss()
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
		"report": return Rect2(0,132,282,140+data.skills.size()*25)
	var count := maxi(5,data.bar.size())
	var x := (size.x-74*count)/2
	var left := minf(x-10,size.x/2-110)-40
	return Rect2(left,size.y-150,maxf(x+74*count+10,size.x/2+113)+40-left,150)


func place_cache(key: String) -> void:
	var screen := get_viewport().get_final_transform()
	var scale := screen.get_scale()
	var bounds := cache_bounds(key)
	# Snap to whole screen pixels so the texture maps 1:1 onto the screen.
	var origin := (screen*(position+bounds.position)).floor()
	var end := (screen*(position+bounds.end)).ceil()
	var viewport: SubViewport = caches[key]
	# A Control culls its drawing to its own rect, so it must span the HUD.
	parts[key].size = size
	# Only touch what changed: a new size or oversampling rebuilds the target or glyphs.
	if viewport.size!=Vector2i(end-origin): viewport.size = Vector2i(end-origin)
	if viewport.oversampling_override!=get_viewport().get_oversampling(): viewport.oversampling_override = get_viewport().get_oversampling()
	viewport.canvas_transform = Transform2D(0,scale,0,screen*position-origin)
	viewport.render_target_update_mode = SubViewport.UPDATE_ONCE
	var view: Sprite2D = views[key]
	view.position = screen.affine_inverse()*origin-position
	view.scale = Vector2.ONE/scale


func draw_pin() -> void:
	canvas = pin
	draw_circle_on(Vector2.ZERO,16,INK)
	draw_circle_on(Vector2.ZERO,14,GOLD)
	pin.draw_texture_rect(face,Rect2(-13,-14,26,26),false)
	canvas = self


func draw_dot() -> void:
	dot.draw_circle(Vector2.ZERO,5,INK,true,-1.0,true)
	dot.draw_circle(Vector2.ZERO,3,Color.WHITE,true,-1.0,true)


func draw_circle_on(at: Vector2, radius: float, color: Color) -> void:
	canvas.draw_circle(at,radius,color,true,-1.0,true)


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
	# 經驗條橫跨整個畫面最上方，眼角就看得到還差多少升級。
	var wide := size.x+offset_left-offset_right
	canvas.draw_rect(Rect2(-offset_left,-offset_top,wide,13),INK)
	canvas.draw_rect(Rect2(-offset_left,2-offset_top,wide,8),TRACK)
	canvas.draw_rect(Rect2(-offset_left,2-offset_top,wide*clampf(s.exp/maxf(1,s.need),0,1),8),CYAN)
	box(Rect2(12,20,344,74),DARK,12)
	box(Rect2(18,26,62,62),PAPER,9,2)
	canvas.draw_texture_rect(face,Rect2(20,27,58,58),false)
	text_at("Lv %d"%s.level,90,47,70,21,GOLD,HORIZONTAL_ALIGNMENT_LEFT)
	text_at(tr(s.title),160,46,96,16,Color.WHITE,HORIZONTAL_ALIGNMENT_LEFT)
	text_at("EXP %d / %d"%[s.exp,s.need],256,46,90,13,CYAN,HORIZONTAL_ALIGNMENT_RIGHT)
	box(Rect2(90,56,256,29),TRACK,8,2)
	var hp := clampf(s.hp/maxf(1,s.max),0,1)
	if hp>0: box(Rect2(92,58,maxf(10,252*hp),25),RED if hp>0.3 else Color("#ff8a2b"),6,0)
	var life := "%d / %d"%[s.hp,s.max]
	if s.shield>0: life += "  ◆ %d"%s.shield
	canvas.draw_string_outline(UiStyle.BOLD,Vector2(94,77),life,HORIZONTAL_ALIGNMENT_CENTER,248,18,5,INK)
	text_at(life,94,77,248,18,Color.WHITE)
	# 錢夠開寶箱時，金幣那格整格變黃。
	var rich: bool = s.gold>=data.cost
	var counts := [["擊殺","%d"%s.kills],["金幣",("%d/%d" if data.cost>=1000 else "%d / %d")%[s.gold,data.cost]],["背包","%d / 200"%(battle.save.inventory.gear.size()+data.bag)]]
	for i in 3:
		var chip := counter_rect(i)
		var lit := i==1 and rich
		box(chip,GOLD if lit else DARK,8,2)
		var name_width := minf(UiStyle.BOLD.get_string_size(tr(counts[i][0]),HORIZONTAL_ALIGNMENT_LEFT,-1,14).x,48)
		text_at(tr(counts[i][0]),chip.position.x+9,chip.position.y+21,name_width,14,INK if lit else SOFT,HORIZONTAL_ALIGNMENT_LEFT)
		text_at(counts[i][1],chip.position.x+14+name_width,chip.position.y+21,chip.size.x-22-name_width,16,INK if lit else Color.WHITE,HORIZONTAL_ALIGNMENT_RIGHT)


func counter_rect(i: int) -> Rect2:
	return Rect2([12,102,240][i],101,[84,132,116][i],30)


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
	var x := size.x/2
	var t: float = state.t
	box(Rect2(x-210,20,420,76),DARK,12)
	text_at(timer(t),x-70,51,140,29,Color.WHITE)
	box(Rect2(Vector2(x,0)+DIFFICULTY.position,DIFFICULTY.size),TRACK,8,2)
	text_at(tr("難度"),x+DIFFICULTY.position.x+4,49,DIFFICULTY.size.x-8,15,Color.WHITE)
	var line := route_line()
	text_at(line[0],x+62,49,140,16,Color("#ff8f7a") if line[1]<30 else GOLD,HORIZONTAL_ALIGNMENT_RIGHT)
	var done := 372*clampf(t/data.total,0,1)
	canvas.draw_line(Vector2(x-186,76),Vector2(x+186,76),TRACK,6)
	canvas.draw_line(Vector2(x-186,76),Vector2(x-186+done,76),GOLD,6)
	for at in data.route+[data.total]:
		var pos: float = x-186+372*at/data.total
		canvas.draw_circle(Vector2(pos,76),12,INK,true,-1.0,true)
		canvas.draw_circle(Vector2(pos,76),10,GREEN if at<=t else RED if at==data.total else PAPER,true,-1.0,true)
		text_at("!" if at==data.total else "◆",pos-10,81,20,13,Color.WHITE if at<=t or at==data.total else INK)


func draw_boss() -> void:
	if state.boss==null: return
	var x := size.x/2-260
	box(Rect2(x,104,520,32),TRACK,9)
	var left := clampf(state.boss[1]/maxf(1,state.boss[2]),0,1)
	if left>0: box(Rect2(x+3,107,maxf(12,514*left),26),Color("#a8327d"),6,0)
	text_at(tr(str(state.boss[0])),x+14,127,220,18,Color.WHITE,HORIZONTAL_ALIGNMENT_LEFT)
	text_at("%d / %d"%[maxf(0,state.boss[1]),state.boss[2]],x+250,127,256,16,Color.WHITE,HORIZONTAL_ALIGNMENT_RIGHT)


func draw_map() -> void:
	var center := Vector2(size.x,0)+MAP_AT
	canvas.draw_circle(center,79,INK,true,-1.0,true)
	canvas.draw_circle(center,77,SOFT,true,-1.0,true)
	canvas.draw_circle(center,74,INK,true,-1.0,true)
	canvas.draw_circle(center,71,Color("#47753a"),true,-1.0,true)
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
	box(Rect2(center.x-80,center.y+66,160,29),DARK,8,2)
	text_at(tr(Advancement.data.stars[battle.state.trial].name if battle.state.has("trial") else battle.stage.title)+" · "+tr("附近" if nearby else "全圖"),center.x-75,center.y+86,150,14,Color.WHITE)


func draw_report() -> void:
	var y: int = 139
	box(Rect2(12,y,236,112+data.skills.size()*25),DARK,12)
	for i in 3:
		var row: int = y+25+24*i
		text_at(tr(["近 5 秒每秒輸出","平均每秒輸出","總傷害"][i]),24,row,132,14,SOFT,HORIZONTAL_ALIGNMENT_LEFT)
		text_at(str(roundi(data.damage[i])),152,row,84,18 if i==0 else 16,GOLD if i==0 else Color.WHITE,HORIZONTAL_ALIGNMENT_RIGHT)
	text_at(tr("技能佔比"),24,y+100,210,14,SOFT,HORIZONTAL_ALIGNMENT_LEFT)
	for i in data.skills.size():
		var sk: Array = data.skills[i]
		var row: int = y+107+i*25
		canvas.draw_rect(Rect2(22,row,216,21),TRACK)
		canvas.draw_rect(Rect2(22,row,216*sk[1],21),Color("#2f8f7d"))
		text_at(tr(sk[0]),28,row+16,146,14,Color.WHITE,HORIZONTAL_ALIGNMENT_LEFT)
		text_at("%.1f%%"%(sk[1]*100),178,row+16,56,13,Color.WHITE,HORIZONTAL_ALIGNMENT_RIGHT)


func bar_icon(entry: Array) -> Texture2D:
	if int(entry[0]) in [0,13] and weapon: return weapon
	if entry[0]>=0: return battle.skill_icons[int(entry[0])]
	return SpriteLibrary.texture("battle/"+str(entry[1]))


func draw_slots() -> void:
	var count := maxi(5,data.bar.size())
	var x := (size.x-74*count)/2
	var y := size.y-84
	box(Rect2(x-10,y-8,74*count+20,86),DARK,14)
	for i in count:
		var at := Vector2(x+74*i+7,y+8)
		var r := Rect2(at,Vector2(60,60))
		if slots[i]==get_viewport().gui_get_hovered_control():
			box(r.grow(4),GOLD,11,0)
		if i<data.bar.size():
			var entry: Array = data.bar[i]
			box(r,PAPER)
			var icon := bar_icon(entry)
			if icon: canvas.draw_texture_rect(icon,r.grow(-3),false)
			# 等級放在格子外角，冷卻遮罩才不會蓋住它。
			canvas.draw_circle(at+Vector2(58,1),12,INK,true,-1.0,true)
			canvas.draw_circle(at+Vector2(58,1),10,GOLD,true,-1.0,true)
			text_at(str(int(entry[2])),at.x+48,at.y+6,20,14)
		else:
			box(r,Color("#1c3147"),9,2)
	# 道具和星座拿到了才出現。
	for i in 5:
		if not has_item(i): continue
		var point := Vector2(size.x/2+item_x(i),size.y-116)
		canvas.draw_circle(point,20,GOLD if slots[count+i]==get_viewport().gui_get_hovered_control() else INK,true,-1.0,true)
		canvas.draw_circle(point,17,Color("#e9dcae"),true,-1.0,true)
		if i<data.items.size():
			var icon := SpriteLibrary.texture("battle/"+str(data.items[i][0]))
			if icon: canvas.draw_texture_rect(icon,Rect2(point-Vector2.ONE*16,Vector2.ONE*32),false)
			canvas.draw_circle(point+Vector2(13,-13),5,Color.from_string(data.items[i][3],GOLD),true,-1.0,true)
		else:
			canvas.draw_texture_rect(star_icon(),Rect2(point-Vector2.ONE*17,Vector2.ONE*34),false)
			if data.star[2]>0: text_at(str(int(data.star[2])),point.x+8,point.y+17,15,14,GOLD)


func has_item(i: int) -> bool:
	return i<data.items.size() or i==4 and star_icon()!=null


## 有幾個就排幾個，整排置中。
func item_x(i: int) -> float:
	var shown: int = data.items.size()+(1 if star_icon() else 0)
	return (mini(i,shown-1)-(shown-1)/2.0)*46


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
		return ["金幣","下個寶箱   %d G\n靠近寶箱且金幣足夠時會自動開啟，每開一次價格加倍。\n精英怪與小頭目掉落的金色寶箱免費。剩餘金幣會在結算時帶回城鎮。"%data.cost]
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
	region(Rect2(Vector2(size.x/2,0)+DIFFICULTY.position,DIFFICULTY.size),difficulty_hint,false,true)
	for i in 3:
		region(counter_rect(i),counter_hint.bind(i))
	buttons.sound.set_meta("hint_sheet",["音效","切換遊戲音效（M）"])
	buttons.pause.set_meta("hint_sheet",["暫停","暫停戰局並開啟選單。"])
	buttons.speed.set_meta("hint_sheet",["遊戲速度","點擊切換 1×、1.5×、2×。只改變時間速度，數值與掉落不變。"])
	buttons.pickup.set_meta("hint_sheet",pickup_hint)
	buttons.merge.set_meta("hint_sheet",["精簡掉落","合併附近的經驗寶石和金幣，總量不變。"])
	buttons.map.set_meta("hint_sheet",["小地圖","點擊切換全圖與附近範圍。\n白色 · 角色　紅色 · 敵人　金色 · 寶箱"])
	for id in ["report","pickup","merge"]: buttons[id].set_meta("hint_left",true)
	buttons.report.set_meta("hint_sheet",["戰況筆記","顯示或隱藏每秒輸出、總傷害及技能佔比。"])


func sync_slots() -> void:
	var count := maxi(5,data.bar.size())
	if slots.size()==count+5:
		place_items(count)
		return
	for area in slots:
		remove_child(area)
		area.queue_free()
	slots.clear()
	for i in count:
		region(Rect2((size.x-74*count)/2+74*i+7,size.y-76,60,60),skill_hint.bind(i),true)
		slots[i].add_child(CooldownCover.new())
	for i in 5:
		region(Rect2(size.x/2-20,size.y-136,40,40),item_hint.bind(i),true)
	place_items(count)


func place_items(count: int) -> void:
	for i in 5:
		var area := slots[count+i]
		area.visible = has_item(i)
		if area.visible: area.position = Vector2(size.x/2+item_x(i)-20,size.y-136)
