class_name Gamepad
extends CanvasLayer
## Steam 版的手把操作。
## 走路：左搖桿（戰鬥中方向鍵也可以）。選單：方向鍵或左搖桿在能按的東西之間移動，A 按下、B 返回。
## 每一頁不用另外寫手把操作：這裡掃過畫面上能點的東西，選到哪個就當作滑鼠移到那裡，按 A 就是點一下。
## 一碰鍵盤或滑鼠就換回原本的樣子。itch／PWA 版不會啟用：current 是空的。

const XBOX := {"A":"A","B":"B","X":"X","Y":"Y","LB":"LB","RB":"RB","START":"Start","BACK":"Back"}
const SONY := {"A":"×","B":"○","X":"□","Y":"△","LB":"L1","RB":"R1","START":"Options","BACK":"Create"}
## 任天堂的手把字母位置相反；這裡看的是位置，下面那顆永遠是確認。
const NINTENDO := {"A":"B","B":"A","X":"Y","Y":"X","LB":"L","RB":"R","START":"+","BACK":"-"}
const STICK := 0.55
const REPEAT_FIRST := 0.38
const REPEAT_NEXT := 0.12
const DIRECTIONS := {JOY_BUTTON_DPAD_LEFT:Vector2.LEFT,JOY_BUTTON_DPAD_RIGHT:Vector2.RIGHT,JOY_BUTTON_DPAD_UP:Vector2.UP,JOY_BUTTON_DPAD_DOWN:Vector2.DOWN}
const ARROWS := {Vector2.LEFT:KEY_LEFT,Vector2.RIGHT:KEY_RIGHT,Vector2.UP:KEY_UP,Vector2.DOWN:KEY_DOWN}
## 整句換掉的說明，{A} 這類會換成手把上的名稱。
const LINES := {
	"WASD 或方向鍵移動，也可以用滑鼠左鍵；走到人物旁邊按空白鍵說話，或直接用滑鼠點人物":"左搖桿移動；走到人物旁邊按 {A} 說話；十字鍵選上面的按鈕",
	"上下鍵選擇　空白鍵確認　也可以用滑鼠點":"十字鍵選擇　{A} 確認",
	"空白鍵或點一下繼續":"按 {A} 繼續",
	"空白鍵切換全螢幕":"",
}
## 城鎮上方按鈕的鍵帽；沒有對應按鍵的先藏起來。
const TOWN_KEYS := {"I":"X","T":"Y","C":"BACK","Esc":"START","J":"","P":"","R":""}
const TABS := ["equip","gear","card","character","talent","advance","pet"]

static var current: Gamepad
var active := false
var names := XBOX
var target: Control
var mark := Panel.new()
var spots: Array[Dictionary] = []
var blocks: Array[Array] = []
## 走路時也能用方向鍵選畫面上的按鈕；戰鬥中按 Back 進入。
var roaming := false
var held := {}
var left := Vector2.ZERO
var right := Vector2.ZERO
var last_dir := Vector2.ZERO
var repeat := 0.0
var next_scan := 0.0
var last_place := Vector2.INF
var last_hover := Vector2.INF
var page := ""
var sending := false
var focused := true
## 選單裡按 Y 才顯示說明框，不然每移一格就跳出來蓋住旁邊。
var tips := false
var swapped: Array[Control] = []


static func on() -> bool:
	return current!=null and current.active


## 按鈕上寫的按鍵：用手把時是手把的名稱，否則是鍵盤的。
static func key(pad: String, keyboard: String) -> String:
	return current.names[pad] if on() else keyboard


static func quiet() -> bool:
	return on() and not current.tips and not current.roaming


## 戰鬥中方向鍵也能走路。
static func dpad() -> Vector2:
	if not on() or current.roaming: return Vector2.ZERO
	var sum := Vector2.ZERO
	for dir: Vector2 in current.held: sum += dir
	return sum.limit_length()


func _init() -> void:
	layer = 105
	process_mode = Node.PROCESS_MODE_ALWAYS


func _ready() -> void:
	if not Edition.steam() or Engine.get_main_loop().get_script()!=null:
		set_process(false)
		set_process_input(false)
		return
	start()


func start() -> void:
	current = self
	set_process(true)
	set_process_input(true)
	for row in [["move_left",JOY_AXIS_LEFT_X,-1.0],["move_right",JOY_AXIS_LEFT_X,1.0],["move_up",JOY_AXIS_LEFT_Y,-1.0],["move_down",JOY_AXIS_LEFT_Y,1.0]]:
		var event := InputEventJoypadMotion.new()
		event.device = -1
		event.axis = row[1]
		event.axis_value = row[2]
		InputMap.action_set_deadzone(row[0],0.2)
		InputMap.action_add_event(row[0],event)
	add_child(mark)
	mark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mark.add_theme_stylebox_override("panel",UiStyle.box(Color.TRANSPARENT,12,4,Color("#ff7a1a")))
	mark.hide()
	Input.joy_connection_changed.connect(func(_device: int, connected: bool):
		if connected or not active: return
		held.clear()
		left = Vector2.ZERO
		right = Vector2.ZERO
		# 戰鬥中手把沒電或斷線，先暫停。
		var fight := battle()
		if fight and not fight.paused: fight.toggle())


func _exit_tree() -> void:
	if current==self: current = null


func _notification(what: int) -> void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT: focused = false
	elif what==NOTIFICATION_APPLICATION_FOCUS_IN: focused = true


func _input(event: InputEvent) -> void:
	if sending: return
	if event is InputEventJoypadMotion:
		get_viewport().set_input_as_handled()
		if not focused: return
		if absf(event.axis_value)>0.5: wake(event.device)
		match event.axis:
			JOY_AXIS_LEFT_X: left.x = event.axis_value
			JOY_AXIS_LEFT_Y: left.y = event.axis_value
			JOY_AXIS_RIGHT_X: right.x = event.axis_value
			JOY_AXIS_RIGHT_Y: right.y = event.axis_value
	elif event is InputEventJoypadButton:
		get_viewport().set_input_as_handled()
		if DIRECTIONS.has(event.button_index):
			if event.pressed and focused: held[DIRECTIONS[event.button_index]] = true
			else: held.erase(DIRECTIONS[event.button_index])
		if not event.pressed or not focused: return
		wake(event.device)
		press(event.button_index)
	elif (event is InputEventMouseMotion and event.relative.length()>4) or (event is InputEventMouseButton or event is InputEventKey or event is InputEventScreenTouch) and event.pressed:
		focused = true
		sleep()


func wake(device := 0) -> void:
	if active: return
	active = true
	var title := Input.get_joy_name(device).to_lower()
	names = SONY if ["ps3","ps4","ps5","sony","dualsense","dualshock"].any(title.contains) else NINTENDO if ["nintendo","joy-con","switch"].any(title.contains) else XBOX
	Input.mouse_mode = Input.MOUSE_MODE_HIDDEN
	last_hover = Vector2.INF
	next_scan = 0


func sleep() -> void:
	if not active: return
	active = false
	target = null
	roaming = false
	mark.hide()
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	for node in swapped:
		if is_instance_valid(node): restore(node)
	swapped.clear()


func battle() -> AdvancedBattle:
	var scene := get_tree().current_scene
	return scene.get_node_or_null("AdvancedBattle") as AdvancedBattle if scene else null


func in_town() -> bool:
	return get_tree().current_scene!=null and "dialog_open" in get_tree().current_scene


## page 是一般選單；cards 是選卡；talk 是城鎮對話；town、battle 是走路中。
func mode() -> String:
	var scene := get_tree().current_scene
	if scene==null: return "none"
	if in_town(): return "page" if scene.panel_open!="" or (scene.dialog_open and scene.dialog_kind=="expedition") else "talk" if scene.dialog_open else "town"
	var fight := battle()
	if fight==null: return "page"
	if fight.result_card!=null: return "page"
	if fight.menu.visible: return "cards" if fight.state.get("mode")=="cards" else "page"
	return "battle" if fight.state.get("mode")=="play" else "none"


func press(button: int) -> void:
	var now := mode()
	var scene := get_tree().current_scene
	var fight := battle()
	match button:
		JOY_BUTTON_A:
			if now=="talk": send_key(KEY_SPACE)
			elif now in ["page","cards"] or usable(target): click()
			elif now=="town": send_key(KEY_SPACE)
		JOY_BUTTON_B:
			if now in ["town","battle"]: leave()
			elif now!="none" and (fight==null or fight.result_card==null): send_key(KEY_ESCAPE)
		JOY_BUTTON_X:
			match now:
				"cards": send_key(KEY_R)
				"page": click(MOUSE_BUTTON_RIGHT)
				"talk": if scene._service.visible: scene.open_service()
				"town": send_key(KEY_I)
				"battle": fight.journal.buttons.map.pressed.emit()
		JOY_BUTTON_Y:
			match now:
				"cards": send_key(KEY_X)
				"page": tips = not tips
				"town": send_key(KEY_T)
				"battle": fight.journal.buttons.speed.pressed.emit()
		JOY_BUTTON_START:
			# 出發和結算後回城鎮，不管選在哪裡都能按 Start。
			if now=="page" and ((in_town() and scene.dialog_open) or (fight and fight.result_card)): send_key(KEY_SPACE)
			elif now in ["town","battle"] or (now=="page" and get_tree().current_scene and (in_town() or fight)): send_key(KEY_ESCAPE)
		JOY_BUTTON_BACK:
			if now=="town": send_key(KEY_C)
			elif now=="battle":
				if roaming: leave()
				else:
					roaming = true
					scan()
					choose(first())
		JOY_BUTTON_LEFT_SHOULDER, JOY_BUTTON_RIGHT_SHOULDER:
			var step := -1 if button==JOY_BUTTON_LEFT_SHOULDER else 1
			if now=="cards": send_key(KEY_Q if step<0 else KEY_E)
			elif now=="page" and in_town(): turn(step)


## 左右肩鍵換分頁。
func turn(step: int) -> void:
	var town: Node = get_tree().current_scene
	if town.panel_open in TABS: town.open_panel(TABS[posmod(TABS.find(town.panel_open)+step,TABS.size())])
	elif town.panel_open=="menu":
		var menu: Node = town._panels.menu
		menu.open(town.get_node("/root/SaveData"),posmod(menu.tab_now+step,menu.tab_count))
		page = ""


func leave() -> void:
	roaming = false
	target = null
	mark.hide()


func _process(delta: float) -> void:
	if not active: return
	var now := mode()
	var menu_mode := now in ["page","cards"]
	next_scan -= delta
	if next_scan<=0:
		next_scan = 0.1
		if now!="battle" or roaming or not usable(target): refresh(now)
	elif menu_mode and not usable(target): refresh(now)
	steer(now,delta)
	stick(now,delta)
	show_mark(now)


func usable(node: Variant) -> bool:
	return is_instance_valid(node) and node is Control and not node.is_queued_for_deletion() and node.is_visible_in_tree()


## 畫面換了就重新決定選在哪裡：原地重畫的留在同一個位置，換了一頁就選那一頁的主要按鈕。
func refresh(now: String) -> void:
	if now=="battle" and not roaming:
		target = null
		page = now
		return
	scan()
	var scene := get_tree().current_scene
	var id := now+str(scene.get_instance_id() if scene else 0)+(str(scene.panel_open)+str(scene.dialog_open) if in_town() else "")
	var changed := id!=page
	page = id
	if now in ["talk","none"]:
		target = null
		return
	if changed: target = null
	if usable(target) and spots.any(func(s): return s.node==target and reachable(s)): return
	target = null
	if changed: last_place = Vector2.INF
	if now=="town": return
	choose(near(last_place) if last_place.is_finite() and near(last_place) else first())


func near(at: Vector2) -> Control:
	for spot in spots:
		if spot.rect.get_center().distance_to(at)<30 and reachable(spot): return spot.node
	return null


## 一頁剛打開時先選標了 pad_first 的，沒有就選最大的按鈕（一樣大選最上面的）。選卡時選第一張。
func first() -> Control:
	var fight := battle()
	if mode()=="cards" and not fight.choices.is_empty(): return fight.choices[fight.selected]._button
	for spot in spots:
		if spot.node.has_meta("pad_first") and not (spot.node is BaseButton and spot.node.disabled) and reachable(spot): return spot.node
	var best: Control = null
	var size := 0.0
	for spot in spots:
		if not spot.free and (not spot.node is BaseButton or spot.node.disabled): continue
		if not reachable(spot): continue
		var area: float = spot.rect.get_area()
		if area>250000: continue
		var higher: bool = best!=null and spot.rect.position.y<best.get_global_transform_with_canvas().origin.y-4
		if area>size*1.05 or (area>size*0.95 and higher):
			best = spot.node
			size = area
	return best


func choose(node: Control) -> void:
	if node==null: return
	target = node
	var owner_node := get_viewport().gui_get_focus_owner()
	if owner_node is LineEdit and owner_node!=node: get_viewport().gui_release_focus()
	for spot in spots:
		if spot.node==node and spot.scroller: spot.scroller.ensure_control_visible(node)
	last_place = place(node).get_center()


static func place(node: Control) -> Rect2:
	return node.get_global_transform_with_canvas()*Rect2(Vector2.ZERO,node.size)


# ---------------------------------------------------------------- 找出能選的東西

func scan() -> void:
	spots.clear()
	blocks.clear()
	walk(get_tree().root,0,get_viewport().get_visible_rect(),null)
	blocks.sort_custom(func(a,b): return a[0]>b[0] if a[0]!=b[0] else a[1]>b[1])


func walk(node: Node, on_layer: int, clip: Rect2, scroller: ScrollContainer) -> void:
	if node==self or node is Enemy or (node is Viewport and node!=get_tree().root): return
	if node is CanvasLayer:
		if not node.visible: return
		on_layer = node.layer
	elif node is CanvasItem and not node.visible: return
	if node is Control:
		var rect := place(node)
		var shown := rect.intersection(clip)
		var solid: bool = node.get_mouse_filter_with_override()!=Control.MOUSE_FILTER_IGNORE
		if solid and shown.has_area(): blocks.append([on_layer,blocks.size(),node,shown])
		if node is Label or node is Button: swap(node)
		var hint: bool = node.has_meta("hint_sheet")
		var town_button: bool = node.has_meta("pad_button")
		if (solid and ((node is BaseButton and (hint or not node.disabled)) or node is LineEdit or hint)) or town_button:
			if minf(rect.size.x,rect.size.y)>8: spots.append({"node":node,"rect":rect,"shown":shown,"scroller":scroller,"free":town_button})
		if node.clip_contents or node is ScrollContainer: clip = shown
		if node is ScrollContainer: scroller = node
	for child in node.get_children(): walk(child,on_layer,clip,scroller)


## 沒有被別的畫面蓋住才算選得到。捲到看不見的地方也算，選到時會自己捲過去。
func reachable(spot: Dictionary) -> bool:
	if not spot.shown.has_area(): return spot.scroller!=null
	var at: Vector2 = spot.shown.get_center()
	for block in blocks:
		if block[3].has_point(at): return block[2]==spot.node or spot.node.is_ancestor_of(block[2]) or (spot.free and block[2].is_ancestor_of(spot.node))
	return spot.free


## 往一個方向找下一個：正前方的優先，歪得越多越後面。
func next_spot(from: Rect2, dir: Vector2) -> Control:
	var inside: ScrollContainer = null
	for spot in spots:
		if spot.node==target: inside = spot.scroller
	var rows := []
	for spot in spots:
		if spot.node==target or (spot.scroller!=inside and not spot.shown.has_area()): continue
		var r: Rect2 = spot.rect if spot.scroller==inside else spot.shown
		var ahead := (r.get_center()-from.get_center()).dot(dir)
		if ahead<6: continue
		var gap := 0.0
		var aside := 0.0
		if dir.x!=0:
			gap = r.position.x-from.end.x if dir.x>0 else from.position.x-r.end.x
			aside = maxf(0,maxf(r.position.y-from.end.y,from.position.y-r.end.y))
			ahead = absf(r.get_center().y-from.get_center().y)
		else:
			gap = r.position.y-from.end.y if dir.y>0 else from.position.y-r.end.y
			aside = maxf(0,maxf(r.position.x-from.end.x,from.position.x-r.end.x))
			ahead = absf(r.get_center().x-from.get_center().x)
		# 包在裡面或大半重疊的不算在前方。
		if gap<-minf(minf(from.size.x,from.size.y),minf(r.size.x,r.size.y))*0.6: continue
		var cost := maxf(0,gap)+aside*3+ahead*0.25
		if dir.y!=0 and inside and spot.scroller!=inside: cost += 2000
		rows.append([cost,spot])
	rows.sort_custom(func(a,b): return a[0]<b[0])
	for row in rows:
		if reachable(row[1]): return row[1].node
	return null


# ---------------------------------------------------------------- 移動與按下

func steer(now: String, delta: float) -> void:
	var dir := Vector2.ZERO
	for way: Vector2 in held: dir = way
	if dir==Vector2.ZERO and now in ["page","cards","talk"] and left.length()>STICK:
		dir = Vector2(signf(left.x),0) if absf(left.x)>absf(left.y) else Vector2(0,signf(left.y))
	if now=="none" or (now=="battle" and not roaming): dir = Vector2.ZERO
	if now=="town" and left.length()>STICK and target: leave()
	if dir==Vector2.ZERO:
		last_dir = dir
		return
	if dir==last_dir:
		repeat -= delta
		if repeat>0: return
		repeat = REPEAT_NEXT
	else:
		repeat = REPEAT_FIRST
		last_dir = dir
	if now=="talk":
		send_key(ARROWS[dir])
		return
	scan()
	if not usable(target):
		choose(first())
		return
	choose(next_spot(place(target),dir))


## 右搖桿：選單裡捲動，走路時拉近拉遠。
func stick(now: String, delta: float) -> void:
	if absf(right.y)<0.25: return
	if now in ["page","cards"]:
		for spot in spots:
			if spot.scroller and is_instance_valid(spot.scroller) and (spot.node==target or not usable(target) or spots.all(func(s): return s.node!=target or s.scroller==null)):
				spot.scroller.scroll_vertical += int(right.y*900*delta)
				return
	elif now in ["town","battle"]:
		var camera := get_viewport().get_camera_2d() as GameCamera
		if camera: camera.zoom_by(pow(2.2,-right.y*delta))


func show_mark(now: String) -> void:
	if not usable(target) or now in ["talk","none"]:
		mark.hide()
		if last_hover!=Vector2(-20,-20): hover(Vector2(-20,-20))
		return
	var rect := place(target)
	last_place = rect.get_center()
	if last_place.distance_to(last_hover)>0.5: hover(last_place)
	# 選卡時卡片自己會抬起來，不用再加框。
	var fight := battle()
	mark.visible = not (now=="cards" and fight.choices.any(func(card): return card._button==target))
	mark.position = rect.position-Vector2(5,5)
	mark.size = rect.size+Vector2(10,10)


func hover(at: Vector2) -> void:
	last_hover = at
	var event := InputEventMouseMotion.new()
	event.position = at
	event.global_position = at
	push(event)


func click(button := MOUSE_BUTTON_LEFT) -> void:
	if not usable(target):
		refresh(mode())
		return
	if target is LineEdit:
		target.grab_focus()
		return
	var at := place(target).get_center()
	hover(at)
	for down in [true,false]:
		var event := InputEventMouseButton.new()
		event.button_index = button
		event.pressed = down
		event.position = at
		event.global_position = at
		push(event)
	next_scan = 0


func send_key(code: Key) -> void:
	for down in [true,false]:
		var event := InputEventKey.new()
		event.keycode = code
		event.physical_keycode = code
		event.pressed = down
		push(event)
	next_scan = 0


func push(event: InputEvent) -> void:
	sending = true
	get_tree().root.push_input(event,true)
	sending = false


# ---------------------------------------------------------------- 畫面上的按鍵名稱

func swap(node: Control) -> void:
	var words: String = node.text
	if node.has_meta("pad_text") and words==node.get_meta("pad_text")[1]:
		if node.get_meta("pad_text")[2]==LocaleText.lang: return
		words = node.get_meta("pad_text")[0]
	var made := pad_words(node,words)
	if made=="#same": return
	if not node.has_meta("pad_text"): node.set_meta("pad_mode",node.auto_translate_mode)
	node.set_meta("pad_text",[words,made,LocaleText.lang])
	node.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	node.text = made
	if TOWN_KEYS.has(words): node.get_parent().get_parent().visible = made!=""
	if not node in swapped: swapped.append(node)


func pad_words(node: Control, words: String) -> String:
	if LINES.has(words): return tr(LINES[words]).format(names)
	if node.has_meta("pad_cap"): return names.get(TOWN_KEYS.get(words,""),"")
	if words=="空白鍵": return names.A
	for pair in [["Esc","B"],["空白鍵","START"]]:
		# 只換「關閉（Esc）」這種標在按鈕上的，說明頁的鍵盤表不動。
		if node is Button and words.contains(pair[0]):
			var text := tr(words)
			for word in ["Esc"] if pair[0]=="Esc" else ["空白鍵","スペースキー","スペース","Space"]: text = text.replace(word,names[pair[1]])
			return text
	# 「背包 B」「遠征圖鑑　G」「音效：開 (M)」後面的鍵盤字母拿掉，免得和手把的 B 搞混。
	if node is Button and words.length()>3:
		if words.ends_with(" (M)"): return words.trim_suffix(" (M)")
		if words[-1] in "EBKCTPG" and words[-2] in " 　":
			var text := tr(words)
			return text.left(-1).strip_edges() if text.right(1)==words[-1] else text
	return "#same"


func restore(node: Control) -> void:
	if not node.has_meta("pad_text"): return
	var row: Array = node.get_meta("pad_text")
	if node.text==row[1]:
		node.auto_translate_mode = node.get_meta("pad_mode")
		node.text = row[0]
	if TOWN_KEYS.has(row[0]): node.get_parent().get_parent().visible = true
	node.remove_meta("pad_text")
