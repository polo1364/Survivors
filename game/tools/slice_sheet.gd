extends SceneTree
## 美術整理工具：把 AI 產出的原圖整理成遊戲用的圖（docs/art.md）。
##
## 三種處理：
##   strips   橫排的連續格圖 → 切開每一格、對齊基準線、統一大小，輸出等寬格子的動畫圖集
##   singles  單張去背圖 → 裁掉周圍的空白、縮放後置中
##   textures 不透明的貼圖 → 只縮放
##
## 執行方式（在專案資料夾下）：
##   <Godot console 執行檔> --headless --path . -s res://tools/slice_sheet.gd -- <清單檔的完整路徑>
## 清單檔是 JSON，格式見 art_source/manifest_batch1.json。

const ALPHA_THRESHOLD := 40
const MIN_PIXELS_PER_COLUMN := 3
const PADDING := 8
## 標準站姿的身高佔格子高度的比例。留下的空間給跳躍、舉起的武器與倒地的姿勢。
const BODY_RATIO := 0.6


func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() == 0:
		printerr("請在 -- 後面給清單檔的路徑")
		quit(1)
		return

	var text := FileAccess.get_file_as_string(args[0])
	var manifest: Variant = JSON.parse_string(text)
	if typeof(manifest) != TYPE_DICTIONARY:
		printerr("清單檔讀不到或格式不對：", args[0])
		quit(1)
		return

	var out_dir: String = manifest["output_dir"]
	DirAccess.make_dir_recursive_absolute(out_dir)
	var problems := 0

	for entry: Dictionary in manifest.get("strips", []):
		problems += _process_strip(entry, out_dir)
	for entry: Dictionary in manifest.get("singles", []):
		problems += _process_single(entry, out_dir)
	for entry: Dictionary in manifest.get("textures", []):
		problems += _process_texture(entry, out_dir)

	print("完成，需要留意的項目：%d" % problems)
	quit(0)


func _load(path: String) -> Image:
	if not FileAccess.file_exists(path):
		print("還沒有這張原圖，略過：", path.get_file())
		return null
	var image := Image.load_from_file(path)
	if image == null:
		printerr("讀不到圖片：", path)
		return null
	image.convert(Image.FORMAT_RGBA8)
	return image


## 找出哪些直欄有內容，回傳連續區段的清單，每段是 [起點, 終點)。
func _column_runs(image: Image) -> Array[Vector2i]:
	var width := image.get_width()
	var height := image.get_height()
	var data := image.get_data()
	var runs: Array[Vector2i] = []
	var run_start := -1

	for x in width:
		var count := 0
		for y in height:
			if data[(y * width + x) * 4 + 3] > ALPHA_THRESHOLD:
				count += 1
				if count >= MIN_PIXELS_PER_COLUMN:
					break
		var occupied := count >= MIN_PIXELS_PER_COLUMN
		if occupied and run_start < 0:
			run_start = x
		elif not occupied and run_start >= 0:
			runs.append(Vector2i(run_start, x))
			run_start = -1
	if run_start >= 0:
		runs.append(Vector2i(run_start, width))
	return runs


## 在指定的直欄範圍內，找出真正有內容的外框。
## 不用引擎內建的 get_used_rect，因為 AI 產出的透明背景常有幾乎看不見的雜點，會把外框撐大。
func _content_box(image: Image, x_from: int, x_to: int) -> Rect2i:
	var width := image.get_width()
	var height := image.get_height()
	var data := image.get_data()
	var left := x_to
	var right := x_from - 1
	var top := height
	var bottom := -1
	for y in height:
		var row := y * width
		for x in range(x_from, x_to):
			if data[(row + x) * 4 + 3] > ALPHA_THRESHOLD:
				left = mini(left, x)
				right = maxi(right, x)
				top = mini(top, y)
				bottom = maxi(bottom, y)
	if bottom < 0:
		return Rect2i()
	return Rect2i(left, top, right - left + 1, bottom - top + 1)


## 把區段數調整成預期的格數：太多就合併間隔最小的相鄰兩段（例如飛出去的碎片），
## 太少代表格子黏在一起，回傳空陣列讓呼叫端改用等分切。
func _fit_runs(runs: Array[Vector2i], frames: int) -> Array[Vector2i]:
	var fitted: Array[Vector2i] = []
	fitted.assign(runs)
	while fitted.size() > frames:
		var best := 0
		var best_gap := 1 << 30
		for index in fitted.size() - 1:
			var gap: int = fitted[index + 1].x - fitted[index].y
			if gap < best_gap:
				best_gap = gap
				best = index
		fitted[best] = Vector2i(fitted[best].x, fitted[best + 1].y)
		fitted.remove_at(best + 1)
	if fitted.size() < frames:
		return []
	return fitted


func _process_strip(entry: Dictionary, out_dir: String) -> int:
	var src: String = entry["src"]
	var frames: int = entry["frames"]
	var cell: int = entry.get("cell", 256)
	var image := _load(src)
	if image == null:
		return 1

	var problems := 0
	var width := image.get_width()
	var height := image.get_height()
	var found := _column_runs(image)
	var runs := _fit_runs(found, frames)
	var note := "偵測到 %d 段" % found.size()
	if runs.is_empty():
		# 格子黏在一起，改成把整張圖等分。
		problems += 1
		note += "，少於 %d 格，改用等分切" % frames
		for index in frames:
			runs.append(Vector2i(index * width / frames, (index + 1) * width / frames))
	elif found.size() != frames:
		note += "，已合併成 %d 格" % frames

	# 每一格內容的外框（整張圖的座標）。
	var boxes: Array[Rect2i] = []
	for run in runs:
		var box := _content_box(image, run.x, run.y)
		if box.size.x == 0 or box.size.y == 0:
			problems += 1
			box = Rect2i(run.x, 0, run.y - run.x, height)
		boxes.append(box)

	# 所有格共用同一個縮放比例與同一條基準線，動作才不會忽大忽小、忽高忽低。
	var top := height
	var bottom := 0
	var max_width := 1
	var tallest := 1
	for box in boxes:
		top = mini(top, box.position.y)
		bottom = maxi(bottom, box.end.y)
		max_width = maxi(max_width, box.size.x)
		tallest = maxi(tallest, box.size.y)

	# 縮放以「站立時的身高」為準，讓同一個角色在不同動作的圖集裡一樣大。
	# body_frame 指定哪一格是標準站姿（從 0 算起）；沒指定就用最高的那一格。
	var body_frame: int = entry.get("body_frame", -1)
	var body_height := tallest
	if body_frame >= 0 and body_frame < boxes.size():
		body_height = boxes[body_frame].size.y
	var scale := cell * BODY_RATIO / float(body_height)

	# 萬一有格子放不下，再整體縮小到剛好放得下。
	var limit := float(cell - PADDING * 2)
	var needed := maxf(max_width * scale, (bottom - top) * scale)
	if needed > limit:
		scale *= limit / needed
		problems += 1
		note += "，內容超出格子，已再縮小 %.0f%%" % ((1.0 - limit / needed) * 100.0)
	note += "，身高 %d 像素" % roundi(body_height * scale)

	var sheet := Image.create(cell * frames, cell, false, Image.FORMAT_RGBA8)
	for index in frames:
		var box := boxes[index]
		var frame := image.get_region(box)
		var frame_w := maxi(1, roundi(box.size.x * scale))
		var frame_h := maxi(1, roundi(box.size.y * scale))
		frame.resize(frame_w, frame_h, Image.INTERPOLATE_LANCZOS)
		var dst_x := index * cell + (cell - frame_w) / 2
		# 保留這一格相對於基準線的高度（跳起來的格子仍然在空中）。
		var dst_y := cell - PADDING - roundi((bottom - box.position.y) * scale)
		sheet.blit_rect(frame, Rect2i(0, 0, frame_w, frame_h), Vector2i(dst_x, maxi(dst_y, 0)))

	var out_path := out_dir.path_join(entry["out"])
	sheet.save_png(out_path)
	print("連續格 %s → %s（%d 格，每格 %d）｜%s" % [src.get_file(), entry["out"], frames, cell, note])
	return problems


func _process_single(entry: Dictionary, out_dir: String) -> int:
	var image := _load(entry["src"])
	if image == null:
		return 1
	var size: int = entry.get("size", 128)
	var used := _content_box(image, 0, image.get_width())
	if used.size.x == 0 or used.size.y == 0:
		used = Rect2i(0, 0, image.get_width(), image.get_height())
	var content := image.get_region(used)
	var scale := float(size - PADDING) / float(maxi(used.size.x, used.size.y))
	var content_w := maxi(1, roundi(used.size.x * scale))
	var content_h := maxi(1, roundi(used.size.y * scale))
	content.resize(content_w, content_h, Image.INTERPOLATE_LANCZOS)

	var result := Image.create(size, size, false, Image.FORMAT_RGBA8)
	result.blit_rect(content, Rect2i(0, 0, content_w, content_h), Vector2i((size - content_w) / 2, (size - content_h) / 2))
	result.save_png(out_dir.path_join(entry["out"]))
	print("單張 %s → %s（%d）" % [String(entry["src"]).get_file(), entry["out"], size])
	return 0


func _process_texture(entry: Dictionary, out_dir: String) -> int:
	var image := _load(entry["src"])
	if image == null:
		return 1
	var size: int = entry.get("size", 512)
	image.resize(size, size, Image.INTERPOLATE_LANCZOS)
	image.save_png(out_dir.path_join(entry["out"]))
	print("貼圖 %s → %s（%d）" % [String(entry["src"]).get_file(), entry["out"], size])
	return 0
