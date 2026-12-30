extends SceneTree
## Steam 版手把：用模擬的手把訊號，從標題一路走到城鎮、各頁選單、戰鬥選卡與暫停。
## 後面加 -- 資料夾 會順便存下每一步的畫面。

var failures := 0
var shots := ""
var pad: Gamepad


func check(label: String, passed: bool) -> void:
	if not passed: failures += 1
	print("通過 " if passed else "失敗 ",label)


func _initialize() -> void: go.call_deferred()


func frames(n: int) -> void:
	for i in n: await process_frame


func tap(button: int) -> void:
	pad.focused = true   # 測試視窗在背景，焦點可能被別的程式搶走
	for down in [true,false]:
		var event := InputEventJoypadButton.new()
		event.button_index = button
		event.pressed = down
		Input.parse_input_event(event)
		await frames(2)
	await frames(8)


func tilt(axis: int, value: float) -> void:
	pad.focused = true
	var event := InputEventJoypadMotion.new()
	event.axis = axis
	event.axis_value = value
	Input.parse_input_event(event)


func shot(name: String) -> void:
	if shots=="": return
	await frames(8)
	root.get_texture().get_image().save_png(shots+"/pad_"+name+".png")


func words() -> String:
	return pad.target.text if pad.target is Button else str(pad.target)


func go() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size()>0: shots = args[0]
	if args.size()>1: LocaleText.set_language(args[1])
	else: LocaleText.set_language("zh")
	root.borderless = true
	root.position = Vector2i(-6000,0)
	root.size = Vector2i(1280,720)
	root.unfocusable = true
	create_timer(85,true,false,true).timeout.connect(func():
		print("失敗 逾時")
		quit(9))
	pad = root.get_node("GamepadStart")
	check("沒有啟用時不收手把",Gamepad.current==null and not pad.is_processing_input())
	pad.start()
	var save: SaveStore = root.get_node("SaveData")
	save.reset()
	save.path = "user://pad-test.json"
	save.base_level = 40
	save.cleared_stages = [1,2]
	save.legacy = {"gender":"m","ranks":{"swordsman":1},"id":"shot","name":"Hero"}
	save.jobs.swordsman = {"level":60,"exp":0}
	save.selected_job = "swordsman"
	save.save_file()

	change_scene_to_file("res://scenes/title.tscn")
	await scene_changed
	await frames(20)
	check("碰手把之前是一般模式",not Gamepad.on())
	await tap(JOY_BUTTON_DPAD_DOWN)
	check("標題有選到按鈕",Gamepad.on() and pad.target is Button)
	await shot("title")
	var before := pad.target
	await tap(JOY_BUTTON_DPAD_DOWN)
	check("往下會換一個",pad.target!=before)

	change_scene_to_file("res://scenes/town.tscn")
	await scene_changed
	await frames(30)
	var town := current_scene
	var from: Vector2 = town.player.position
	tilt(JOY_AXIS_LEFT_X,1.0)
	for i in 25: await physics_frame
	tilt(JOY_AXIS_LEFT_X,0.0)
	await frames(4)
	check("左搖桿會走路",town.player.position.x>from.x+20)
	from = town.player.position
	await tap(JOY_BUTTON_DPAD_RIGHT)
	check("城鎮方向鍵選上面的按鈕，人不動",pad.target!=null and pad.target.has_meta("pad_button") and town.player.position==from)
	await shot("town")
	await tap(JOY_BUTTON_A)
	check("按 A 打開那一頁",town.panel_open!="")
	await tap(JOY_BUTTON_B)
	check("按 B 關掉",town.panel_open=="")
	pad.leave()

	await tap(JOY_BUTTON_X)
	check("X 開背包，先選第一件裝備",town.panel_open=="gear" and pad.target.has_meta("pad_first"))
	await shot("bag")
	check("說明框預設不跳出來",not root.get_node("HoverTips").sheet.visible)
	await tap(JOY_BUTTON_Y)
	await create_timer(0.3,true,false,true).timeout
	check("按 Y 看說明",root.get_node("HoverTips").sheet.visible)
	await tap(JOY_BUTTON_Y)
	for id in ["card","character","talent"]:
		await tap(JOY_BUTTON_RIGHT_SHOULDER)
		check("RB 換到 "+id,town.panel_open==id and pad.target.has_meta("pad_first") and town._panels[id].is_ancestor_of(pad.target))
		await shot(id)
	var board: GrowthBoard = town.find_children("*","GrowthBoard",true,false)[0] if town.find_children("*","GrowthBoard",true,false).size() else null
	check("找得到天賦盤",board!=null)
	if board:
		pad.scan()
		var cell: Button = board.cells[TalentGrowth.key(board.chosen[0],board.tier,board.chosen[1])]
		pad.choose(cell)
		await create_timer(0.2,true,false,true).timeout
		var spent := save.talent_levels("swordsman").size()
		await tap(JOY_BUTTON_A)
		check("A 加天賦",save.talent_levels("swordsman").size()==spent+1)
		await shot("talent_added")
		await tap(JOY_BUTTON_X)
		check("X 收回天賦",save.talent_levels("swordsman").size()==spent)
	await tap(JOY_BUTTON_LEFT_SHOULDER)
	check("LB 往回",town.panel_open=="character")
	await tap(JOY_BUTTON_B)

	await tap(JOY_BUTTON_START)
	check("Start 開選單",town.panel_open=="menu")
	await shot("menu")
	await tap(JOY_BUTTON_RIGHT_SHOULDER)
	await tap(JOY_BUTTON_RIGHT_SHOULDER)
	check("選單也能換分頁",town._panels.menu.tab_now==2)
	await shot("controls")
	var page_tab := pad.target
	check("換分頁後選在那個分頁上",page_tab is Button and page_tab.has_meta("pad_first"))
	await tap(JOY_BUTTON_B)
	check("選單關掉",town.panel_open=="")

	town.player.position = Vector2(210,150)
	await frames(20)
	await shot("prompt")
	await tap(JOY_BUTTON_A)
	check("A 和隊長說話",town.dialog_open)
	await shot("depart")
	check("預設選在出發",words().contains("出發") or not words().begins_with("<"))
	var stage: int = town.destination_index
	pad.scan()
	pad.choose(town._destination_rows[1])
	await tap(JOY_BUTTON_A)
	check("能選別的關卡",town.destination_index==1 and stage!=1)
	await tap(JOY_BUTTON_DPAD_RIGHT)
	check("往右能到右邊那一區",pad.target.global_position.x>town._destination_rows[1].global_position.x+250)
	await shot("depart2")
	await tap(JOY_BUTTON_B)
	check("B 離開對話",not town.dialog_open)

	save.destination = 1
	change_scene_to_file("res://scenes/main.tscn")
	await scene_changed
	await frames(60)
	var fight := pad.battle()
	check("開局選卡時選在第一張",fight.state.mode=="cards" and pad.target==fight.choices[0]._button)
	await shot("cards")
	await tap(JOY_BUTTON_DPAD_RIGHT)
	check("往右選第二張",fight.selected==1 and pad.target==fight.choices[1]._button)
	await tap(JOY_BUTTON_A)
	await frames(20)
	check("A 選卡後開打",fight.state.mode=="play")
	from = fight.player.position
	tilt(JOY_AXIS_LEFT_X,-1.0)
	for i in 30: await physics_frame
	tilt(JOY_AXIS_LEFT_X,0.0)
	await frames(3)
	check("戰鬥中左搖桿會走",fight.player.position.x<from.x-20)
	from = fight.player.position
	var down := InputEventJoypadButton.new()
	down.button_index = JOY_BUTTON_DPAD_RIGHT
	down.pressed = true
	Input.parse_input_event(down)
	for i in 30: await physics_frame
	var up := down.duplicate()
	up.pressed = false
	Input.parse_input_event(up)
	await frames(3)
	check("戰鬥中方向鍵也會走",fight.player.position.x>from.x+20 and pad.target==null)
	var speed: float = fight.journal.speed
	await tap(JOY_BUTTON_Y)
	check("Y 換速度",fight.journal.speed!=speed)
	await tap(JOY_BUTTON_BACK)
	check("Back 選畫面上的按鈕",pad.roaming and pad.target is Button)
	await shot("roam")
	await tap(JOY_BUTTON_B)
	check("B 離開",not pad.roaming)
	await tap(JOY_BUTTON_START)
	check("Start 暫停並選到繼續",fight.paused and pad.target is Button and pad.target.text=="繼續")
	await shot("pause")
	await tap(JOY_BUTTON_A)
	check("A 繼續",not fight.paused)
	Input.joy_connection_changed.emit(0,false)
	check("手把斷線會暫停",fight.paused)
	var key := InputEventKey.new()
	key.keycode = KEY_F9
	key.pressed = true
	Input.parse_input_event(key)
	await frames(4)
	check("碰鍵盤就換回來",not Gamepad.on() and not pad.mark.visible)
	print("失敗 ",failures," 項")
	quit(failures)
