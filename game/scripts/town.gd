extends Node2D
## 城鎮「脊城」：不會有敵人的安全區，遊戲從這裡開始。
## 走到 NPC 旁邊按空白鍵說話；和遠征隊長說話可以出發去打怪的地圖（GDD §6.6）。

const TOWN_NAME := "脊城"
const PLAZA_NAME := "脊井廣場"
## 城鎮裡可以走動的範圍，以原點（脊井廣場）為中心。
## 城鎮沒有圍籬或框線，可以自由走動；範圍留得很大，之後擴充 NPC 與設施才有地方放。
## 這個範圍只是避免角色無止境地走遠，畫面上看不到它的邊。
const TOWN_RECT := Rect2(-2400.0, -1800.0, 4800.0, 3600.0)
const EDGE_MARGIN := 40.0
## 離 NPC 多近才能說話。
const INTERACT_DISTANCE := 80.0
const BATTLE_SCENE := "res://scenes/main.tscn"
const TITLE_SCENE := "res://scenes/title.tscn"
const GROUND_TINT := Color(0.93, 0.96, 1.0)
const MONUMENT_FILE := "town_monument.png"
const MONUMENT_SIZE := 214.0
const START_POSITION := Vector2(0.0, 150.0)

## 保留 NPC 對話，鐵匠與寵物管理員可開啟背包。
const Journal = preload("res://scripts/npc_journal.gd")
const NPCS: Array[Dictionary] = [
	{"id": "captain", "name": "遠征隊長", "sprite": "npc_captain", "action": "expedition", "pos": Vector2(210.0, 110.0)},
	{"id": "smith", "name": "鐵匠", "sprite": "npc_smith", "action": "talk", "pos": Vector2(-430.0, 15.0),
		"lines": ["鍛爐已經熱好了。", "帶上裝備和精煉石，就能在這裡強化裝備。"]},
	{"id": "keeper", "name": "寵物管理員", "sprite": "npc_keeper", "action": "talk", "pos": Vector2(440.0, -170.0),
		"lines": ["撿到的蛋在遠征結算時就會孵化。", "帶著牠出戰，親密度越高，加成就越強。"]},
	{"id": "elder", "name": "長老", "sprite": "npc_elder", "action": "talk", "pos": Vector2(-190.0, 300.0),
		"lines": ["嶽已經馱著我們走了好幾代。", "蝕病是從背脊草原那一帶開始的，你要小心。"]},
	{"id":"merchant","name":"商人","sprite":"npc_merchant","action":"merchant","pos":Vector2(310,-315)},
	{"id":"stargazer","name":"觀星人","sprite":"npc_stargazer","action":"stargazer","pos":Vector2(-455,-270)},
]

## 城鎮裡的擺設：用哪張圖、放在哪裡（位置是擺設的底部）、畫多大（邊長）。
const PROPS: Array[Dictionary] = [
	{"file":"town_forge.png", "pos":Vector2(-583,-108), "size":210.0},
	{"file":"town_observatory.png", "pos":Vector2(-450,-366), "size":238.0},
	{"file":"town_cottage.png", "pos":Vector2(546,-240), "size":196.0},
	{"file":"town_stall.png", "pos":Vector2(297,-408), "size":235.0},
	{"file":"town_garden.png", "pos":Vector2(462,131), "size":157.0},
	{"file":"town_garden.png", "pos":Vector2(-424,340), "size":150.0},
	{"file":"town_garden.png", "pos":Vector2(320,395), "size":178.0},
	{"file":"town_bench.png", "pos":Vector2(167,381), "size":130.0},
	{"file":"town_tree.png", "pos":Vector2(514,405), "size":225.0},
	{"file":"town_tree.png", "pos":Vector2(-568,408), "size":204.0},
	{"file":"town_banner.png", "pos":Vector2(394,35), "size":145.0},
	{"file":"town_banner.png", "pos":Vector2(-360,113), "size":145.0},
	# 廣場四角的路燈，脊井兩旁的花台。
	{"file": "town_lamp.png", "pos": Vector2(-270.0, -150.0), "size": 170.0},
	{"file": "town_lamp.png", "pos": Vector2(270.0, -150.0), "size": 170.0},
	{"file": "town_lamp.png", "pos": Vector2(-270.0, 240.0), "size": 170.0},
	{"file": "town_lamp.png", "pos": Vector2(270.0, 240.0), "size": 170.0},
	{"file": "town_planter.png", "pos": Vector2(-190.0, -40.0), "size": 96.0},
	{"file": "town_planter.png", "pos": Vector2(190.0, -40.0), "size": 96.0},
	# 北邊入口的旗幟。
	{"file": "town_banner.png", "pos": Vector2(-110.0, -330.0), "size": 190.0},
	{"file": "town_banner.png", "pos": Vector2(110.0, -330.0), "size": 190.0},
	# 遠征隊長旁邊的路牌。
	{"file": "town_signpost.png", "pos": Vector2(320.0, 150.0), "size": 140.0},
	# 鐵匠那一角：木桶與攤位。
	{"file": "town_barrels.png", "pos": Vector2(-716.0, -40.0), "size": 120.0},
	{"file": "town_stall.png", "pos": Vector2(-610.0, 200.0), "size": 240.0},
	# 長老旁邊的長椅。
	{"file": "town_bench.png", "pos": Vector2(-290.0, 330.0), "size": 130.0},
	# 寵物管理員那一角與四周的樹。
	{"file": "town_tree.png", "pos": Vector2(750.0, -95.0), "size": 250.0},
	{"file": "town_tree.png", "pos": Vector2(-740.0, -420.0), "size": 250.0},
	{"file": "town_tree.png", "pos": Vector2(740.0, -440.0), "size": 250.0},
	{"file": "town_tree.png", "pos": Vector2(-720.0, 500.0), "size": 250.0},
	{"file": "town_tree.png", "pos": Vector2(700.0, 470.0), "size": 250.0},
	{"file": "town_planter.png", "pos": Vector2(630.0, 250.0), "size": 96.0},
	{"file": "town_barrels.png", "pos": Vector2(625.0, 410.0), "size": 120.0},
]

var destination_index := 0


## 石板上的羅盤鑲嵌和銅環，畫在所有人物下方。
class Compass extends Node2D:
	func _draw() -> void:
		var center := Vector2(0, 45)
		var bronze := Color("#774526af")
		var gold := Color("#ffe49ecc")
		for side in [-1,1]:
			var last := Vector2(side*270,-268)
			for j in range(1,9):
				var next := Vector2(side*(270+j*(29 if side<0 else 23)),-268+sin(j*PI/8)*33+23*j)
				draw_line(last,next,Color("#613820"),4,true)
				var tip := (last+next)*0.5+Vector2(-side*6,25)
				var triangle := PackedVector2Array([last,tip,next,last])
				UiStyle.smooth_polygon(self, triangle,[Color("#e45433"),UiStyle.AMBER,UiStyle.MOSS][j%3])
				draw_polyline(triangle,UiStyle.INK,2,true)
				last = next
		draw_circle(center, 248, Color("#ffedbc38"), true, -1.0, true)
		draw_arc(center, 238, 0, TAU, 128, bronze, 21, true)
		draw_arc(center, 238, 0, TAU, 128, Color("#266764dc"), 16, true)
		for radius in [230, 246, 208]:
			draw_arc(center, radius, 0, TAU, 128, gold, 2, true)
		for i in 32:
			var axis := Vector2.from_angle(i * TAU / 32)
			var side := axis.orthogonal() * 7
			var p := center + axis * 238
			var ray := axis * (26 if i % 4 == 0 else 5)
			UiStyle.smooth_polygon(self, PackedVector2Array([p + ray, p + side, p - ray, p - side]), gold)


## 旗繩末端的小銅柱。
class Post extends Node2D:
	func _draw() -> void:
		draw_set_transform(Vector2.ZERO,0,Vector2(1,0.35))
		draw_circle(Vector2.ZERO,18,Color(UiStyle.INK,0.25),true,-1.0,true)
		draw_set_transform(Vector2.ZERO)
		draw_line(Vector2.ZERO,Vector2(0,-90),UiStyle.INK,11)
		draw_line(Vector2.ZERO,Vector2(0,-90),Color("#a65422"),7)
		for y in [0,-8,-78,-91]:
			draw_circle(Vector2(0,y),10,UiStyle.INK,true,-1.0,true)
			draw_circle(Vector2(0,y),8,UiStyle.AMBER,true,-1.0,true)
			draw_circle(Vector2(-2,y-3),3,UiStyle.PAPER,true,-1.0,true)


## 脊井水晶上升的光點。
class Wisps extends Node2D:
	var elapsed := 0.0

	func _process(delta: float) -> void:
		elapsed += delta
		queue_redraw()

	func _draw() -> void:
		for i in 15:
			var t := fmod(elapsed*0.31+i*0.618,1.0)
			var p := Vector2(sin(i*7.4+t*2.0)*58,-68-t*124)
			var a := sin(PI*t)
			draw_circle(p,6*a,Color(0.12,1,0.94,0.32*a),true,-1.0,true)
			draw_circle(p,2.5*a,Color(0.93,1,1,a),true,-1.0,true)


## 廣場中央的地標「脊井」。
class Monument extends Node2D:
	func _draw() -> void:
		var picture := SpriteLibrary.texture(MONUMENT_FILE)
		if picture != null:
			# 節點的位置是地標的底部，圖往上畫，這樣和角色的前後關係才對。
			draw_set_transform(Vector2(0, -6), 0, Vector2(1, 0.32))
			draw_circle(Vector2.ZERO, 100, Color(UiStyle.INK, 0.25), true, -1.0, true)
			draw_set_transform(Vector2.ZERO)
			draw_texture_rect(picture, Rect2(-MONUMENT_SIZE / 2.0, -MONUMENT_SIZE * 0.86, MONUMENT_SIZE, MONUMENT_SIZE), false)
			return
		draw_circle(Vector2(0.0, -40.0), 90.0, Color(0.30, 0.34, 0.38), true, -1.0, true)
		draw_circle(Vector2(0.0, -40.0), 76.0, Color(0.45, 0.68, 0.86), true, -1.0, true)

## 一件擺設。節點的位置是它的底部，圖往上畫，和角色的前後關係才會對。
class Prop extends Node2D:
	static var bounds_cache := {}
	var picture: Texture2D
	## 圖畫出來的大小。
	var draw_size := Vector2(100.0, 100.0)
	## 圖裡實際有東西的部分，底部離圖的上緣多遠（0 到 1）。
	var bottom := 1.0
	var shadow_width := 0.0

	## file 是圖檔；width 是要畫多寬，高度照圖的比例。圖還沒畫好時什麼都不畫。
	func setup(file: String, width: float) -> void:
		picture = SpriteLibrary.texture(file)
		if picture == null:
			return
		draw_size = Vector2(width, width * picture.get_height() / float(picture.get_width()))
		# 圖的四周可能有透明的留白，找出實際內容的底部，讓擺設真的「站」在地上。
		if not bounds_cache.has(file):
			bounds_cache[file] = picture.get_image().get_used_rect()
		var used: Rect2i = bounds_cache[file]
		if used.size.y > 0:
			bottom = float(used.end.y) / picture.get_height()
			shadow_width = width * used.size.x / picture.get_width() * 0.42
		queue_redraw()

	func _draw() -> void:
		if picture != null:
			draw_set_transform(Vector2(3, -3), 0, Vector2(1, 0.24))
			draw_circle(Vector2.ZERO, shadow_width, Color(UiStyle.INK, 0.24), true, -1.0, true)
			draw_set_transform(Vector2.ZERO)
			draw_texture_rect(picture, Rect2(-draw_size.x / 2.0, -draw_size.y * bottom, draw_size.x, draw_size.y), false)


var rng := RandomNumberGenerator.new()
var npcs: Array[Npc] = []
## 城鎮裡的擺設（給測試數數量用）。
var props: Array[Prop] = []
## 目前開著的對話是哪一種："expedition" 出發、"talk" 閒聊。
var dialog_kind := ""
var _speech: Control
var _service: Button
var _service_mode := ""
var _wallet: Label
var _speech_name: Label
var _book := UiStyle.button("",16,UiStyle.MOSS)
var _speaker := ""
var _face := TextureRect.new()
var _preview := TextureRect.new()
var _loot_labels: Array[Label] = []
var _encounters: Array[Panel] = []
var _stage_name := UiStyle.outlined("",30,Color.WHITE,8)
var _details := UiStyle.outlined("",17,Color.WHITE,5)
var _advice := UiStyle.label("",17,Color.WHITE)
var _tier_name := UiStyle.label("",22,UiStyle.MOSS_DARK)
var _tier_buttons: Array[Button] = []
## 下一級獎勵還差多少。存檔失敗時也寫在這裡。
var _next_tier := UiStyle.label("",16,UiStyle.TEXT_SOFT)
## 掉落、裝備、經驗三個倍率。
var _rates := {}
## 用目前的難度通關，第一次能多拿什麼。
var _first_clear := UiStyle.label("",17,UiStyle.MOSS_DARK)
var _difficulty := {}
var _route: Control
var _speech_text: Label
## 玩家現在可以說話的 NPC；旁邊沒有人時是 null。
var nearby: Npc
var dialog_open := false
## 用滑鼠點了哪一個 NPC：角色會走過去，走到旁邊就自動開始說話。
var walking_to: Npc
## 滑鼠點在 NPC 身上多近才算點到。
const CLICK_RADIUS := 46.0
## 走到 NPC 面前時停在多遠的地方。
const STAND_DISTANCE := 54.0

var _destination_rows: Array[Control] = []
## 右上角的按鈕：id → 按鈕本身。
var _buttons := {}
## 目前打開的面板："" 沒有、"character" 角色（配點）、"talent" 天賦、"menu" 選單。
var panel_open := ""
var _panels := {}

var job_index := 0
var _prompt_panel: Control
var _prompt_label: Label
var _dialog: Control
var _score: Label
var _dialog_title: Label

@onready var player: Player = $Player


func _ready() -> void:
	BattleLink.prepare()
	get_node("/root/Music").want("town")
	rng.randomize()
	get_tree().paused = false
	# 讓角色、NPC 與地標依照上下位置決定誰畫在前面。
	y_sort_enabled = true

	var ground := $Ground as Node2D
	ground.set("texture_file", "town_ground.png")
	ground.set("tint", GROUND_TINT)
	ground.set("map_rect", TOWN_RECT)
	# 地面一路鋪到畫面外，走到邊緣也不會看到黑邊。
	ground.set("fill_outside", true)
	# 城鎮沒有框線也沒有圍籬。
	ground.set("show_edge", false)

	var store: SaveStore = get_node("/root/SaveData")
	job_index = Jobs.IDS.find(store.selected_job)
	if not store.inventory.starters.has(store.selected_job) and not store.legacy.has("run") and store.has_save():
		if store.inventory.equip_starter(store.selected_job): store.save_file()
	player.setup(Jobs.LIST[job_index], rng)
	player.bounds = TOWN_RECT.grow(-EDGE_MARGIN)
	player.position = START_POSITION
	# 城鎮裡不會受傷，不需要腳下的血條。
	player.show_status = false

	var compass := Compass.new()
	compass.z_index = -9
	add_child(compass)

	var monument := Monument.new()
	monument.name = "Monument"
	monument.position = Vector2(0.0, 54.0)
	add_child(monument)
	monument.add_child(Wisps.new())

	# 沿廣場外側鋪設花園，保留十字通道。
	for side in [-1,1]:
		var post := Post.new()
		post.position = Vector2(-502 if side<0 else 454,6)
		add_child(post)
		for i in 7:
			for edge in [-1,1]:
				var border := Prop.new()
				var tree := i%3==0
				border.setup("town_tree.png" if tree else "town_garden.png",245 if tree else 169)
				border.position = Vector2(side*(188+i*169),edge*(730+sin(i*1.9)*55))
				add_child(border)
				props.append(border)

	for data in PROPS:
		var prop := Prop.new()
		prop.setup(data["file"], data["size"])
		prop.position = data["pos"]
		add_child(prop)
		props.append(prop)

	for data in NPCS:
		var npc := Npc.new()
		npc.setup(data)
		add_child(npc)
		npcs.append(npc)

	_build_hud()


func _physics_process(delta: float) -> void:
	# 玩家走到建築或樹後面時保留角色輪廓。
	for prop in props:
		var offset := player.position-prop.position
		var behind := offset.y<=0 and offset.y > -prop.draw_size.y and absf(offset.x)<prop.draw_size.x*0.47
		prop.modulate.a = move_toward(prop.modulate.a,0.38 if behind else 1.0,delta*5)

	# 找出說得到話的 NPC 裡最近的一個。
	var best: Npc = null
	var best_distance := INTERACT_DISTANCE
	for npc in npcs:
		var distance := npc.position.distance_to(player.position)
		if distance <= best_distance:
			best_distance = distance
			best = npc
	if best != nearby:
		if nearby != null:
			nearby.set_highlighted(false)
		nearby = best
		if nearby != null:
			nearby.set_highlighted(true)
	if nearby != null:
		nearby.face(player.position)
		_prompt_label.text = tr("和%s說話") % tr(nearby.display_name)
	_prompt_panel.visible = nearby != null and not dialog_open

	# 用滑鼠點了 NPC：走到旁邊就開始說話；中途改用鍵盤走開就取消。
	if walking_to != null and not dialog_open and panel_open=="":
		if nearby == walking_to:
			var target := walking_to
			walking_to = null
			talk_to(target)
		elif player.move_target == null:
			walking_to = null

func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		# 點選關卡會立即移除城鎮場景，先保留根視窗。
		var viewport := get_viewport()
		if _handle_click(event.position):
			viewport.set_input_as_handled()
		return
	if not (event is InputEventKey) or not event.pressed or event.echo:
		return
	var key: Key = event.keycode
	var confirm := key == KEY_SPACE or key == KEY_ENTER or key == KEY_KP_ENTER
	if panel_open != "":
		if panel_open in ["equip","gear","card","character","talent","pet"] and key in [KEY_E,KEY_B,KEY_K,KEY_C,KEY_T,KEY_P]:
			var id: String = {KEY_E:"equip",KEY_B:"gear",KEY_K:"card",KEY_C:"character",KEY_T:"talent",KEY_P:"pet"}[key]
			if id==panel_open: close_panel()
			else: open_panel(id)
			return
		# 面板開著：Esc 關掉；再按一次同一個鍵也關掉；選單裡按 Q 離開遊戲。
		if key == KEY_ESCAPE or (key == KEY_I and panel_open == "gear") or (key == KEY_J and panel_open == "jobs") or (key == KEY_C and panel_open == "character") or (key == KEY_T and panel_open == "talent"):
			close_panel()
		elif key == KEY_Q and panel_open == "menu":
			get_node("/root/Sounds").quit_game()
		elif key == KEY_B and panel_open == "menu":
			get_tree().change_scene_to_file(TITLE_SCENE)
		return
	if not dialog_open:
		if key==KEY_R:
			open_panel("advance")
			return
		if key in [KEY_E,KEY_B,KEY_K]:
			open_panel({KEY_E:"equip",KEY_B:"gear",KEY_K:"card"}[key])
			return
		if key in [KEY_I,KEY_P]:
			open_panel("gear" if key==KEY_I else "pet")
			return
		if key == KEY_J:
			open_panel("jobs")
		if key == KEY_C:
			open_panel("character")
			return
		if key == KEY_T:
			open_panel("talent")
			return
		if key == KEY_ESCAPE:
			open_panel("menu")
			return
	if dialog_open:
		if dialog_kind == "talk":
			if _service.visible and key==(KEY_I if _service_mode=="gear" else KEY_R if _service_mode=="advance" else KEY_P):
				open_service()
				return
			# 閒聊：空白鍵或 Esc 都是結束。
			if confirm or key == KEY_ESCAPE:
				close_dialog()
		elif key in [KEY_UP,KEY_W,KEY_DOWN,KEY_S]:
			select_destination(-1 if key in [KEY_UP,KEY_W] else 1)
		elif key>=KEY_1 and key<=KEY_6:
			var data: SaveStore = get_node("/root/SaveData")
			if data.stage_open(key-KEY_1+1):
				destination_index = key-KEY_1
				select_destination(0)
		elif key in [KEY_LEFT,KEY_A]:
			set_tier(tier_index()-1)
		elif key in [KEY_RIGHT,KEY_D]:
			set_tier(tier_index()+1)
		elif confirm:
			depart(destination_index)
		elif key == KEY_ESCAPE:
			close_dialog()
	elif confirm and nearby != null:
		talk_to(nearby)


## 滑鼠左鍵點了畫面上的某個位置。有處理到（點到 NPC 或對話框）就回傳 true，
## 這一下就不會再被當成「走到那裡」。
func _handle_click(screen_position: Vector2) -> bool:
	if panel_open in ["menu","gear","pet","equip","card","advance","merchant","stargazer","smith","keeper","elder"]: return false
	if _prompt_panel.visible and _prompt_panel.get_global_rect().has_point(screen_position) and nearby!=null and panel_open=="":
		talk_to(nearby)
		return true
	if dialog_open and dialog_kind=="expedition" and not _route.get_global_rect().has_point(screen_position):
		close_dialog()
		return true
	# 右上角的按鈕：點一下打開對應的面板，再點一下關掉。
	if not dialog_open:
		for id: String in _buttons:
			if (_buttons[id] as Control).get_global_rect().has_point(screen_position):
				if panel_open == id:
					close_panel()
				else:
					open_panel(id)
				return true
	# 面板開著時，剩下的點擊交給面板裡的按鈕處理。
	if panel_open != "":
		return false
	if dialog_open and dialog_kind == "talk":
		if _book.get_global_rect().has_point(screen_position):
			close_dialog()
			open_panel(_speaker)
			return true
		if _service.visible and _service.get_global_rect().has_point(screen_position):
			open_service()
			return true
		# 閒聊時點一下就結束。
		close_dialog()
		return true
	if dialog_open:
		# 對話框開著時，點關卡那一列就改選那一關；點別的地方沒有反應。
		for index in _destination_rows.size():
			if _destination_rows[index].get_global_rect().has_point(screen_position):
				var data: SaveStore = get_node("/root/SaveData")
				if data.stage_open(index+1):
					destination_index = index
					select_destination(0)
				return true
		return false
	var world := get_canvas_transform().affine_inverse() * screen_position
	var npc := npc_at(world)
	if npc == null:
		walking_to = null
		return false
	click_npc(npc)
	return true


## 這個位置上有沒有 NPC（以身體中段為準）。
func npc_at(world_position: Vector2) -> Npc:
	for npc in npcs:
		if (npc.position + Vector2(0.0, -14.0)).distance_to(world_position) <= CLICK_RADIUS:
			return npc
	return null


## 用滑鼠點了一個 NPC：已經在旁邊就直接說話，否則先走過去。
func click_npc(npc: Npc) -> void:
	if npc.position.distance_to(player.position) <= INTERACT_DISTANCE:
		talk_to(npc)
		return
	walking_to = npc
	# 停在 NPC 面前、靠玩家這一側的位置。
	var side := (player.position - npc.position).normalized()
	player.set_move_target(npc.position + side * STAND_DISTANCE)


## 打開右上角按鈕對應的面板。打開時角色停在原地。
func open_panel(id: String) -> void:
	player.pad.cancel()
	if dialog_open or not _panels.has(id):
		return
	close_panel()
	panel_open = id
	var save: SaveStore = get_node_or_null("/root/SaveData")
	if id=="menu": _panels.menu.open(save)
	elif id in ["gear","pet","equip","card","merchant","stargazer","smith","keeper","elder"]:
		_panels[id].open(save,id)
	elif id=="advance":
		_panels[id].open(save)
	elif id == "jobs":
		_panels[id].inspect(job_index)
	elif id == "character":
		(_panels[id] as AttrPanel).open(save, Jobs.IDS[job_index], Jobs.LIST[job_index])
	elif id == "talent":
		(_panels[id] as TalentPanel).open(save, Jobs.IDS[job_index])
	(_panels[id] as Control).visible = true
	walking_to = null
	player.clear_move_target()
	player.set_physics_process(false)
	player.set_process_unhandled_input(false)


func close_panel() -> void:
	if panel_open == "":
		return
	(_panels[panel_open] as Control).visible = false
	panel_open = ""
	refresh_marks()
	player.refresh_art()
	player.set_physics_process(true)
	player.set_process_unhandled_input(true)


func open_service() -> void:
	close_dialog()
	open_panel(_service_mode)


## 和一個 NPC 說話。
func talk_to(npc: Npc) -> void:
	player.pad.cancel()
	if npc.action in ["merchant","stargazer"]:
		open_panel(npc.action)
		return
	if npc.action == "expedition":
		dialog_kind = "expedition"
		_dialog_title.text = npc.display_name
		var save: SaveStore = get_node("/root/SaveData")
		_score.text = "基礎 Lv %d     裝備分數 %d"%[save.base_level,save.inventory.score(save.selected_job)]
		select_destination(0)
		_dialog.visible = true
	elif npc.action == "talk":
		dialog_kind = "talk"
		_speaker = npc.npc_id
		_book.text = {"smith":"鐵匠的帳本","keeper":"寵物照護紀錄","elder":"長老的口述"}[_speaker]
		_face.texture = Journal.portrait(npc.npc_id)
		_speech_name.text = npc.display_name
		_service_mode = "gear" if npc.npc_id=="smith" else "advance" if npc.npc_id=="elder" else "pet"
		_service.visible = npc.npc_id in ["smith","keeper","elder"]
		_service.text = "整理裝備  I" if npc.npc_id=="smith" else "轉職  R" if npc.npc_id=="elder" else "選擇寵物  P"
		_speech_text.text = "\n".join(PackedStringArray(npc.lines))
		_speech.visible = true
	else:
		return
	dialog_open = true
	# 說話的時候角色停在原地。
	player.clear_move_target()
	player.set_physics_process(false)
	player.set_process_unhandled_input(false)


func close_dialog() -> void:
	dialog_open = false
	dialog_kind = ""
	walking_to = null
	_dialog.visible = false
	_speech.visible = false
	player.set_physics_process(true)
	player.set_process_unhandled_input(true)


func select_destination(step: int) -> void:
	var store: SaveStore = get_node("/root/SaveData")
	destination_index = posmod(destination_index+step,_destination_rows.size())
	while not store.stage_open(destination_index+1):
		destination_index = posmod(destination_index+1 if step>=0 else destination_index-1,_destination_rows.size())
	_preview.mouse_filter = Control.MOUSE_FILTER_STOP
	_preview.texture = SpriteLibrary.texture("battle/stage_%d.jpg"%(destination_index+1))
	for i in _destination_rows.size():
		var row := _destination_rows[i] as PanelContainer
		var unlocked := store.stage_open(i+1)
		var chosen := i==destination_index
		var color := UiStyle.STICKER if chosen else Color("#fffaf0") if unlocked else Color("#c9c3b4")
		row.add_theme_stylebox_override("panel",UiStyle.box(color,12,5 if chosen else 3,UiStyle.INK,5 if chosen else 2))
		var best := store.best_tier(store.selected_job,i+1)
		var status := tr("最高：%s")%tr(Advancement.data.rewards[best].name) if best>=0 else "已通關" if store.cleared_stages.has(i+1) else "可出發" if unlocked else "通關前一關解鎖"
		(row.find_child("Number",true,false) as Label).text = str(i+1)
		(row.find_child("StageName",true,false) as Label).text = tr(StageData.TITLES[i])
		(row.find_child("StageNote",true,false) as Label).text = "Lv %s   %s"%[StageData.LEVELS[i],tr(status)] if unlocked else tr(status)
		row.modulate.a = 1.0 if unlocked else 0.72
	var stage: Dictionary = Advancement.data.stages[destination_index]
	for i in _encounters.size():
		var tile := _encounters[i]
		var picture := tile.get_node("Picture") as TextureRect
		if i<9:
			var entry: Array = Advancement.data.encounters[destination_index][i]
			var foe: Array = StageData.PAGES[destination_index][2][i]
			picture.texture = LootData.icon({"type":"card","id":str(foe[1]).trim_prefix("codex/enemy_")})
			tile.set_meta("hint_sheet",[entry[0],entry[1],picture.texture])
		else:
			var pet: String = LegacyIds.PETS[stage.pets[i-9]]
			picture.texture = LootData.icon({"type":"egg","id":pet})
			tile.set_meta("hint_sheet",UiStyle.pet_hint(store,pet,picture.texture))
	for i in _loot_labels.size():
		_loot_labels[i].set_meta("hint_sheet",Advancement.data.lootPages[destination_index][i])
	var notes := PackedStringArray()
	for mini in stage.minis: notes.append(tr(mini[0])+"   "+str(mini[1]))
	notes.append("◆ "+tr(stage.boss[0])+" · "+str(stage.bossTime))
	var monsters := PackedStringArray()
	for mob in stage.mobs: monsters.append(tr(mob[0]))
	notes.append(" · ".join(monsters))
	notes.append("◆ "+tr("寵物蛋"))
	var pets := PackedStringArray()
	for id in stage.pets: pets.append(tr(LootData.PETS[LegacyIds.PETS[id]].name))
	notes.append(" · ".join(pets))
	_details.mouse_filter = Control.MOUSE_FILTER_STOP
	_details.set_meta("hint_sheet",[stage.name,"\n".join(notes)])
	_stage_name.text = "%d  %s"%[destination_index+1,tr(StageData.TITLES[destination_index])]
	_details.text = tr("頭目")+"  "+tr(stage.boss[0])+"    "+stage.bossTime
	var mine: int = store.inventory.score(store.selected_job)
	var ready: bool = mine>=int(stage.score)
	_advice.text = tr("建議裝備分數 %d，你有 %d")%[stage.score,mine]
	var tag := UiStyle.box(UiStyle.MOSS_DARK if ready else Color("#b0352f"),9,2,UiStyle.INK,2)
	tag.content_margin_left = 10
	tag.content_margin_right = 10
	_advice.add_theme_stylebox_override("normal",tag)
	_advice.reset_size()
	var diff: Dictionary = store.legacy.get("diffs",{}).get(str(destination_index),store.legacy.get("diff",{}) if destination_index==0 else {})
	for key in _difficulty:
		var v: Variant = diff.get(key,1)
		_difficulty[key][0].set_value_no_signal(clampf(v,1,20) if v is float or v is int else 1)
	show_reward()


## 目前難度換算成的點數：每個項目超過 1 倍的部分乘上它的權重。
func difficulty_points() -> float:
	var points := 0.0
	for id in _difficulty:
		points += (_difficulty[id][0].value-1)*float(Advancement.data.difficulty[id].w)
	return snappedf(points,0.01)


## 目前拿得到第幾級的獎勵。
func tier_index() -> int:
	var points := difficulty_points()
	var found := 0
	for i in Advancement.data.rewards.size():
		if Advancement.data.rewards[i].need<=points: found = i
	return found


## 一鍵調到剛好拿得到第 index 級獎勵的難度。
func set_tier(index: int) -> void:
	index = clampi(index,0,Advancement.data.rewards.size()-1)
	var left := float(Advancement.data.rewards[index].need)
	# 數量、生命、傷害一起調（權重合計 1），都到頂了才動其他項目。
	var even := minf(left,19)
	for id in _difficulty: _difficulty[id][0].set_value_no_signal(1+even if id in ["count","hp","dmg"] else 1.0)
	left -= even
	for id in ["lv","elite","speed"]:
		if left<=0.001: break
		var def: Dictionary = Advancement.data.difficulty[id]
		var add := minf(ceilf(left/def.w/def.step-0.001)*def.step,def.max-1)
		_difficulty[id][0].set_value_no_signal(1+add)
		left -= add*def.w
	show_reward()


func show_reward() -> void:
	for id in _difficulty:
		var amount: float = _difficulty[id][0].value
		_difficulty[id][1].text = "Lv %d"%amount if id=="lv" else "%d%%"%(amount*100)
	var points := difficulty_points()
	var now := tier_index()
	var rewards: Array = Advancement.data.rewards
	_tier_name.text = tr("難度")+"  "+tr(rewards[now].name)
	var store: SaveStore = get_node("/root/SaveData")
	var best := store.best_tier(store.selected_job,destination_index+1)
	# 綠色是已經通過的難度。
	for i in _tier_buttons.size(): UiStyle.tint_button(_tier_buttons[i],UiStyle.AMBER if i==now else Color("#d3eab6") if i<=best else Color("#fffaf0"))
	var prize := store.first_clear_reward(store.selected_job,destination_index+1,now)
	_first_clear.text = tr("金幣")+" +%d\n"%prize.gold+tr("精煉石")+" +%d"%prize.stones if now>best else tr("已領取")
	if now+1<rewards.size():
		var next: Dictionary = rewards[now+1]
		_next_tier.text = tr("再加 %.2f 點到「%s」，經驗變成 ×%.2f")%[next.need-points,tr(next.name),next.exp]
	else: _next_tier.text = tr("已經是最高的獎勵")
	for key in _rates: _rates[key].text = "×%.2f"%rewards[now][key]


## 出發前往第 index 個關卡。
func depart(index: int) -> void:
	if not dialog_open or dialog_kind != "expedition" or index < 0 or index >= StageData.TITLES.size():
		return
	var store: SaveStore = get_node("/root/SaveData")
	if not store.stage_open(index+1):
		return
	store.destination = index+1
	var values := {}
	for key in _difficulty: values[key] = _difficulty[key][0].value
	store.legacy.get_or_add("diffs",{})[str(index)] = values
	if not store.save_file():
		_next_tier.text = "存檔失敗"
		return
	get_tree().change_scene_to_file(BATTLE_SCENE)


# ---------------------------------------------------------------- 介面

func _build_hud() -> void:
	var layer := CanvasLayer.new()
	layer.name = "TownHud"
	add_child(layer)
	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(root)
	var edge := SafeArea.new()
	root.add_child(edge)

	var save: SaveStore = get_node_or_null("/root/SaveData")
	if save != null:
		var wallet := UiStyle.panel(UiStyle.SLATE, 10, 4)
		wallet.position = Vector2(18, 16)
		_wallet = UiStyle.label("金幣　%d" % save.gold, 18, UiStyle.STICKER)
		wallet.add_child(_pad(_wallet, 16, 6))
		var shortcuts := HBoxContainer.new()
		shortcuts.position = Vector2(18,68)
		shortcuts.add_theme_constant_override("separation",10)
		edge.add_child(shortcuts)
		_buttons["gear"] = _add_button(shortcuts,"背包","I")
		_buttons["pet"] = _add_button(shortcuts,"寵物","P")
		_buttons["advance"] = _add_button(shortcuts,"轉職","R")
		edge.add_child(wallet)

	# 上方：城鎮與地點的名稱。
	var top := VBoxContainer.new()
	top.set_anchors_preset(Control.PRESET_CENTER_TOP)
	top.grow_horizontal = Control.GROW_DIRECTION_BOTH
	top.offset_top = 14
	# 英文、日文的按鈕比較寬，地名往左讓開。
	if LocaleText.current:
		top.offset_left = -130
		top.offset_right = -130
	top.add_theme_constant_override("separation", 6)
	edge.add_child(top)
	var name_row := CenterContainer.new()
	top.add_child(name_row)
	var name_board := UiStyle.panel(UiStyle.SLATE, 10, 5, 4)
	name_row.add_child(name_board)
	name_board.add_child(_pad(UiStyle.label(TOWN_NAME, 30, UiStyle.STICKER), 26, 0))
	var place_row := CenterContainer.new()
	top.add_child(place_row)
	var place_tag := UiStyle.panel(UiStyle.MOSS, 8, 3)
	place_row.add_child(place_tag)
	place_tag.add_child(_pad(UiStyle.outlined(PLAZA_NAME, 15, Color.WHITE, 5), 12, 0))

	# 左下：操作說明。
	var help := UiStyle.outlined("WASD 或方向鍵移動，也可以用滑鼠左鍵；走到人物旁邊按空白鍵說話，或直接用滑鼠點人物", 15, Color(0.97, 0.95, 0.88), 5)
	if DisplayServer.is_touchscreen_available(): help.text = "拖曳移動　雙指縮放　點擊居民交談"
	help.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	help.grow_vertical = Control.GROW_DIRECTION_BEGIN
	help.offset_left = 18
	help.offset_bottom = -14
	edge.add_child(help)

	# 下方：走到 NPC 旁邊時出現的提示。
	var prompt_center := CenterContainer.new()
	prompt_center.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	prompt_center.grow_horizontal = Control.GROW_DIRECTION_BOTH
	prompt_center.grow_vertical = Control.GROW_DIRECTION_BEGIN
	prompt_center.offset_bottom = -56
	prompt_center.visible = false
	edge.add_child(prompt_center)
	_prompt_panel = prompt_center
	var prompt_board := UiStyle.panel(UiStyle.AMBER, 12, 5, 4)
	prompt_center.add_child(prompt_board)
	var prompt_row := HBoxContainer.new()
	prompt_row.add_theme_constant_override("separation", 12)
	prompt_board.add_child(_pad(prompt_row, 20, 6))
	_prompt_label = UiStyle.outlined("", 22, Color.WHITE, 6)
	prompt_row.add_child(_prompt_label)
	var key_cap := UiStyle.panel(UiStyle.PAPER, 6, 2, 3)
	prompt_row.add_child(key_cap)
	key_cap.visible = not DisplayServer.is_touchscreen_available()
	key_cap.add_child(_pad(UiStyle.label("空白鍵", 16), 8, 0))

	# 中央：出發的對話框。
	var overlay := ColorRect.new()
	overlay.color = UiStyle.OVERLAY
	overlay.set_anchors_preset(Control.PRESET_FULL_RECT)
	overlay.visible = false
	_dialog = overlay
	var page := preload("res://scripts/paper_page.gd").new()
	overlay.add_child(page)
	page.show()
	page.paper("遠征手札","準備好就出發。病灶不會等人。",Journal.portrait("captain"))
	_route = page.board
	_dialog_title = UiStyle.label("",18,UiStyle.PAPER)
	_dialog_title.position = Vector2(550,31)
	_route.add_child(_dialog_title)
	_score = UiStyle.label("",18,UiStyle.STICKER)
	_score.position = Vector2(783,31)
	_route.add_child(_score)
	for i in StageData.TITLES.size():
		var row := UiStyle.panel(UiStyle.PAPER,12,3,3)
		row.position = Vector2(22,99+i*82)
		row.size = Vector2(284,74)
		_route.add_child(row)
		var line := Control.new()
		line.mouse_filter = Control.MOUSE_FILTER_IGNORE
		row.add_child(line)
		for spec in [["Number",Rect2(0,0,54,68),28],["StageName",Rect2(56,7,222,30),20],["StageNote",Rect2(56,38,222,24),15]]:
			var text := UiStyle.label("",spec[2],UiStyle.TEXT_SOFT if spec[0]=="StageNote" else UiStyle.INK)
			text.name = spec[0]
			text.position = spec[1].position
			text.size = spec[1].size
			text.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			text.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
			if spec[0]=="Number": text.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			line.add_child(text)
		_destination_rows.append(row)
		row.set_meta("pad_button",true)

	# 右上：這一關的風景、頭目與建議的裝備分數。
	page.panel(Rect2(322,99,776,124),Color.WHITE,6)
	_preview.position = Vector2(326,103)
	_preview.size = Vector2(768,116)
	_preview.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_preview.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_route.add_child(_preview)
	var shade := ColorRect.new()
	shade.color = Color(UiStyle.INK,0.55)
	shade.position = _preview.position
	shade.size = Vector2(436,116)
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_route.add_child(shade)
	_stage_name.position = Vector2(342,106)
	_details.position = Vector2(342,149)
	_advice.position = Vector2(342,181)
	for l: Label in [_stage_name,_details,_advice]: _route.add_child(l)
	for i in 4:
		var chip := UiStyle.label(["永久裝備","怪物卡片","精煉石","寵物蛋"][i],15,Color.WHITE)
		chip.add_theme_stylebox_override("normal",UiStyle.box(UiStyle.MOSS_DARK,9,2,UiStyle.INK,2))
		chip.position = Vector2(772+(i%2)*161,113+(i/2)*50)
		chip.size = Vector2(153,40)
		chip.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		chip.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		chip.mouse_filter = Control.MOUSE_FILTER_STOP
		_route.add_child(chip)
		_loot_labels.append(chip)

	# 會遇到誰：六種怪物、兩個小頭目加頭目、四隻寵物蛋。
	for group in [["會遇到的怪物",326],["小頭目與頭目",654],["可能掉的寵物蛋",844]]:
		page.label(group[0],group[1],230,240,16,UiStyle.TEXT_SOFT)
	for i in 13:
		var tint := Color("#e9f7dc") if i>=9 else Color("#ffd2aa") if i==8 else UiStyle.STICKER if i>=6 else UiStyle.PAPER
		var tile := UiStyle.icon_slot(48,9,tint,2,2)
		tile.position = Vector2(326+i*52+(16 if i>=6 else 0)+(34 if i>=9 else 0),254)
		tile.mouse_filter = Control.MOUSE_FILTER_STOP
		_route.add_child(tile)
		_encounters.append(tile)

	# 難度：先給一鍵的級別，要細調再動下面的滑桿。
	page.panel(Rect2(322,314,776,276),Color("#fff8e4"),12)
	_tier_name.position = Vector2(338,321)
	_route.add_child(_tier_name)
	_next_tier.position = Vector2(620,325)
	_next_tier.size.x = 464
	_next_tier.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_route.add_child(_next_tier)
	for i in Advancement.data.rewards.size():
		var tier := page.button(Advancement.data.rewards[i].name,Rect2(336+(i%5)*151,356+(i/5)*41,144,36),set_tier.bind(i))
		_tier_buttons.append(tier)
	var n := 0
	for key in Advancement.data.difficulty:
		var def: Dictionary = Advancement.data.difficulty[key]
		var corner := Vector2(338+(n%2)*380,448+(n/2)*46)
		var caption := UiStyle.label(def.label,16)
		caption.position = corner
		caption.size = Vector2(122,36)
		caption.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		_route.add_child(caption)
		var slider := HSlider.new()
		slider.min_value = 1
		slider.max_value = def.max
		slider.step = def.step
		slider.position = corner+Vector2(162,2)
		slider.size = Vector2(102,32)
		slider.value_changed.connect(func(_v): show_reward())
		_route.add_child(slider)
		for nudge in [["-",122,-slider.step],["+",270,slider.step]]:
			var knob := page.button(nudge[0],Rect2(corner+Vector2(nudge[1],1),Vector2(34,34)),func(): slider.value += nudge[2])
			knob.autowrap_mode = TextServer.AUTOWRAP_OFF
			knob.add_theme_font_size_override("font_size",22)
		var readout := UiStyle.label("",17)
		readout.position = corner+Vector2(306,0)
		readout.size = Vector2(66,36)
		readout.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		readout.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		_route.add_child(readout)
		for region in [caption,slider,readout]:
			region.mouse_filter = Control.MOUSE_FILTER_STOP
			region.set_meta("hint_sheet",[def.label,def.note])
		_difficulty[key] = [slider,readout]
		n += 1

	# 頁尾：獎勵倍率寫大一點，旁邊就是出發。
	page.button("闔上手札（Esc）",Rect2(22,610,200,54),close_dialog)
	n = 0
	for rate in [["drop","掉落"],["equip","裝備"],["exp","經驗"]]:
		page.caption(rate[1],Rect2(322+n*112,603,108,22),15,UiStyle.TEXT_SOFT)
		var figure := UiStyle.label("",28,UiStyle.MOSS_DARK)
		figure.position = Vector2(322+n*112,624)
		figure.size = Vector2(108,42)
		figure.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		_route.add_child(figure)
		_rates[rate[0]] = figure
		n += 1
	page.caption("首次通關獎勵",Rect2(662,603,154,22),15,UiStyle.TEXT_SOFT)
	_first_clear.position = Vector2(662,624)
	_first_clear.size = Vector2(154,46)
	_first_clear.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_first_clear.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_first_clear.add_theme_constant_override("line_spacing",-3)
	_first_clear.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	_route.add_child(_first_clear)
	var go := page.button("出發（空白鍵）",Rect2(824,608,274,58),func(): depart(destination_index),true)
	go.set_meta("pad_first",true)
	go.add_theme_font_size_override("font_size",24)

	# 下方：閒聊的對話框。上面的小牌子是說話的人，下面是他說的話。
	var speech_center := CenterContainer.new()
	speech_center.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	speech_center.grow_horizontal = Control.GROW_DIRECTION_BOTH
	speech_center.grow_vertical = Control.GROW_DIRECTION_BEGIN
	speech_center.offset_bottom = -48
	speech_center.visible = false
	edge.add_child(speech_center)
	_speech = speech_center
	var speech_board := UiStyle.panel(UiStyle.PAPER, 12, 6, 4)
	speech_board.custom_minimum_size = Vector2(620, 0)
	speech_center.add_child(speech_board)
	var speech_column := VBoxContainer.new()
	speech_column.add_theme_constant_override("separation", 6)
	var dialogue := HBoxContainer.new()
	dialogue.add_theme_constant_override("separation",22)
	_face.custom_minimum_size = Vector2(138,138)
	_face.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_face.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	dialogue.add_child(_face)
	dialogue.add_child(speech_column)
	speech_column.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	speech_board.add_child(_pad(dialogue,22,12))
	var speaker_row := HBoxContainer.new()
	speech_column.add_child(speaker_row)
	var speaker_tag := UiStyle.panel(UiStyle.MOSS, 8, 3)
	speaker_row.add_child(speaker_tag)
	speaker_row.add_spacer(false)
	_service = UiStyle.button("",16,UiStyle.AMBER)
	speaker_row.add_child(_book)
	speaker_row.add_child(_service)
	_speech_name = UiStyle.outlined("", 18, Color.WHITE, 5)
	speaker_tag.add_child(_pad(_speech_name, 12, 0))
	_speech_text = UiStyle.label("", 20)
	speech_column.add_child(_speech_text)
	var speech_hint := UiStyle.label("空白鍵或點一下繼續", 14, UiStyle.TEXT_SOFT)
	speech_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	speech_column.add_child(speech_hint)

	# 右上角：角色與選單的按鈕，各自寫出對應的按鍵。
	var button_row := HBoxContainer.new()
	button_row.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	button_row.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	button_row.offset_top = 16
	button_row.offset_right = -18
	button_row.add_theme_constant_override("separation", 7)
	edge.add_child(button_row)
	_buttons["jobs"] = _add_button(button_row, "職業", "J")
	_buttons["character"] = _add_button(button_row, "角色", "C")
	_buttons["talent"] = _add_button(button_row, "天賦", "T")
	_buttons["menu"] = _add_button(button_row, "選單", "Esc")
	refresh_marks()


	var menu := preload("res://scripts/town_menu.gd").new()
	root.add_child(menu)
	menu.closed.connect(close_panel)
	_panels["menu"] = menu

	UiStyle.ignore_mouse(root)
	# Add the interactive journal after the passive HUD so its controls receive taps.
	root.add_child(overlay)

	# 角色（配點）與天賦的畫面裡有可以用滑鼠點的按鈕，
	# 所以要在上面那一行「整個介面不收滑鼠」之後才加進來。
	var journal := Journal.new()
	root.add_child(journal)
	journal.closed.connect(close_panel)
	journal.wallet_changed.connect(func(gold: int): _wallet.text = "金幣　%d"%gold)
	for id in ["smith","keeper","elder","merchant"]: _panels[id] = journal
	_panels["stargazer"] = journal
	var advance := AdvancementPanel.new()
	root.add_child(advance)
	advance.closed.connect(close_panel)
	_panels["advance"] = advance
	var inventory := InventoryPanel.new()
	root.add_child(inventory)
	inventory.closed.connect(close_panel)
	inventory.wallet_changed.connect(func(gold: int): _wallet.text = "金幣　%d"%gold)
	_panels["equip"] = inventory
	_panels["card"] = inventory
	_panels["gear"] = inventory
	_panels["pet"] = inventory
	var attr_panel := AttrPanel.new()
	root.add_child(attr_panel)
	_panels["character"] = attr_panel
	var talent_panel := TalentPanel.new()
	root.add_child(talent_panel)
	_panels["talent"] = talent_panel
	var picker := preload("res://scripts/job_picker.gd").new()
	root.add_child(picker)
	picker.hide()
	picker.chosen.connect(select_job)
	picker.closed.connect(close_panel)
	_panels["jobs"] = picker


func select_job(index: int) -> void:
	var store: SaveStore = get_node("/root/SaveData")
	var previous := store.inventory.snapshot().duplicate(true)
	if not store.inventory.equip_starter(Jobs.IDS[index]):
		_panels.jobs.heading.text = "背包已滿" if store.inventory.gear.size()>=Inventory.CAP else "無法裝備"
		return
	store.selected_job = Jobs.IDS[index]
	if not store.save_file():
		store.selected_job = Jobs.IDS[job_index]
		store.inventory = Inventory.new()
		store.inventory.restore(previous)
		_panels.jobs.heading.text = "存檔失敗"
		return
	job_index = index
	player.setup(Jobs.LIST[index], rng)
	close_panel()


## 右上角的一顆按鈕：紙張底的小牌子，右邊是按鍵的鍵帽。
## 按鈕上的橘色數字：還沒用掉的點數；可以轉職時顯示「！」。
func refresh_marks() -> void:
	var save: SaveStore = get_node("/root/SaveData")
	var attrs := 0
	for attr in GameData.ATTRS:
		var cost := SaveStore.attr_cost(save.allocated(save.selected_job,attr))
		if cost>0 and cost<=save.attr_points_left(save.selected_job): attrs = save.attr_points_left(save.selected_job)
	var points := save.talent_points_left(save.selected_job)+Advancement.unspent(save)
	var marks := {"character":str(attrs) if attrs>0 else "","talent":str(points) if points>0 else "",
		"advance":"！" if Advancement.can_promote(save) else ""}
	for id: String in marks:
		if not _buttons.has(id): continue
		var mark: Control = _buttons[id].find_child("Mark",true,false)
		mark.visible = marks[id]!=""
		(mark.find_child("Count",true,false) as Label).text = marks[id]


func _add_button(parent: Control, text: String, key: String) -> Control:
	var board := UiStyle.panel(UiStyle.PAPER, 10, 4, 3)
	parent.add_child(board)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	board.add_child(_pad(row, 9, 6))
	row.add_child(UiStyle.label(text, 18))
	var mark := UiStyle.panel(UiStyle.AMBER, 8, 0, 2)
	mark.name = "Mark"
	mark.hide()
	var count := UiStyle.label("", 14)
	count.name = "Count"
	mark.add_child(_pad(count, 6, 0))
	row.add_child(mark)
	var key_cap := UiStyle.panel(UiStyle.PAPER_DARK, 6, 0, 2)
	row.add_child(key_cap)
	var cap := UiStyle.label(key, 14)
	cap.set_meta("pad_cap",true)
	key_cap.add_child(_pad(cap, 6, 0))
	# 這些不是真的按鈕，讓手把也選得到。
	board.set_meta("pad_button",true)
	return board


## 畫面中央的面板：苔綠色的標題、內文、底下的操作提示。回傳整層（含半透明的底）。
func _pad(content: Control, horizontal: int, vertical: int) -> MarginContainer:
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", horizontal)
	margin.add_theme_constant_override("margin_right", horizontal)
	margin.add_theme_constant_override("margin_top", vertical)
	margin.add_theme_constant_override("margin_bottom", vertical)
	margin.add_child(content)
	return margin
