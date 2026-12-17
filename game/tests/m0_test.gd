extends SceneTree
## M0 驗收測試：載入主場景，模擬按鍵，確認玩家八方向移動的方向與速度正確。
##
## 執行方式（在專案資料夾下）：
##   <Godot console 執行檔> --headless --path . -s res://tests/m0_test.gd
## 若不加 --headless 並在最後加上「-- <png 路徑>」，會另外存一張畫面截圖。
## 結束碼 = 失敗的項目數，0 代表全部通過。

const TEST_FRAMES := 60  # 60 個物理幀 = 1 秒
const EXPECTED_DISTANCE := 200.0  # 移速 200 像素／秒 × 1 秒
const TOLERANCE := 10.0

const CASES := [
	[["move_right"], Vector2(1, 0)],
	[["move_left"], Vector2(-1, 0)],
	[["move_down"], Vector2(0, 1)],
	[["move_up"], Vector2(0, -1)],
	[["move_right", "move_down"], Vector2(1, 1)],
	[["move_right", "move_up"], Vector2(1, -1)],
	[["move_left", "move_down"], Vector2(-1, 1)],
	[["move_left", "move_up"], Vector2(-1, -1)],
]


func _initialize() -> void:
	_run()


func _run() -> void:
	var main: Node = load("res://scenes/main.tscn").instantiate()
	# 直接帶迴旋斬進地圖（測試用）。
	main.starting_card = "whirl_slash"
	root.add_child(main)
	current_scene = main
	await physics_frame

	var player: CharacterBody2D = main.get_node("Player")
	var failures := 0

	for case in CASES:
		var actions: Array = case[0]
		var expected_dir: Vector2 = (case[1] as Vector2).normalized()

		player.position = Vector2.ZERO
		for action: String in actions:
			Input.action_press(action)
		for i in TEST_FRAMES:
			await physics_frame
		for action: String in actions:
			Input.action_release(action)
		await physics_frame

		var moved := player.position
		var distance_ok := absf(moved.length() - EXPECTED_DISTANCE) <= TOLERANCE
		var direction_ok := moved.normalized().dot(expected_dir) > 0.999
		var passed := distance_ok and direction_ok
		if not passed:
			failures += 1
		print("%s %s -> 位移 %s，距離 %.1f" % ["通過" if passed else "失敗", actions, moved, moved.length()])

	# 放開按鍵後應該停下來。
	var before := player.position
	for i in 10:
		await physics_frame
	var stopped := player.position.is_equal_approx(before)
	if not stopped:
		failures += 1
	print("%s 放開按鍵後停止" % ("通過" if stopped else "失敗"))

	var args := OS.get_cmdline_user_args()
	if args.size() > 0 and DisplayServer.get_name() != "headless":
		# 走到遠處再截圖，順便確認遠離原點仍有地面。
		player.position = Vector2(5000, -3000)
		player.get_node("Camera2D").reset_smoothing()
		for i in 5:
			await process_frame
		await RenderingServer.frame_post_draw
		var error := root.get_texture().get_image().save_png(args[0])
		print("截圖存檔：%s（錯誤碼 %d）" % [args[0], error])

	print("失敗項目數：%d" % failures)
	quit(failures)
