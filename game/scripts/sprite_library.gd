class_name SpriteLibrary
## 遊戲用圖片的清單與繪製（docs/art.md）。
## 動畫圖集是同一列排開的等寬格子，由 tools/slice_sheet.gd 產生。
## 圖片檔不存在時會回傳 null，呼叫端改畫佔位圖形，所以缺圖也不會壞。

const SPRITE_DIR := "res://assets/sprites/"
## 圖集每一格的邊長。
const CELL := 256
## 格子底部到角色腳底基準線的留白。
const BASELINE_PADDING := 8
## 標準站姿在格子裡的身高（格子邊長的 60%）。
const BODY_HEIGHT := 154.0

## 每個角色的每個動作：檔名、格數、每秒幾格、是否循環。
const ANIMS := {
	"swordsman": {
		"idle": {"file": "swordsman_idle.png", "frames": 4, "fps": 6.0, "loop": true},
		"move": {"file": "swordsman_move.png", "frames": 6, "fps": 10.0, "loop": true},
		"attack": {"file": "swordsman_attack.png", "frames": 4, "fps": 12.0, "loop": false},
		"hurt": {"file": "swordsman_hurt.png", "frames": 2, "fps": 8.0, "loop": false},
		"death": {"file": "swordsman_death.png", "frames": 6, "fps": 8.0, "loop": false},
	},
	"mossball": {
		"move": {"file": "mossball_move.png", "frames": 4, "fps": 8.0, "loop": true},
		"attack": {"file": "mossball_attack.png", "frames": 3, "fps": 10.0, "loop": false},
		"hurt": {"file": "mossball_hurt.png", "frames": 2, "fps": 10.0, "loop": false},
		"death": {"file": "mossball_death.png", "frames": 5, "fps": 12.0, "loop": false},
	},
	"npc_merchant": {
		"idle": {"file": "battle/npc_merchant_idle.webp", "frames": 4, "fps": 4.0, "loop": true},
	},
	"npc_stargazer": {
		"idle": {"file": "battle/npc_stargazer_idle.webp", "frames": 4, "fps": 4.0, "loop": true},
	},
	"npc_smith": {
		"idle": {"file": "npc_smith_idle.png", "frames": 4, "fps": 4.0, "loop": true},
	},
	"npc_keeper": {
		"idle": {"file": "npc_keeper_idle.png", "frames": 4, "fps": 4.0, "loop": true},
	},
	"npc_elder": {
		"idle": {"file": "npc_elder_idle.png", "frames": 4, "fps": 4.0, "loop": true},
	},
	"npc_captain": {
		"idle": {"file": "npc_captain_idle.png", "frames": 4, "fps": 4.0, "loop": true},
	},
	"tick_king": {
		"move": {"file": "tick_king_move.png", "frames": 4, "fps": 6.0, "loop": true},
		"attack": {"file": "tick_king_attack.png", "frames": 3, "fps": 4.0, "loop": false},
		"death": {"file": "tick_king_death.png", "frames": 4, "fps": 6.0, "loop": false},
	},
	"spore_tree": {
		"move": {"file": "spore_tree_move.png", "frames": 4, "fps": 6.0, "loop": true},
		"attack": {"file": "spore_tree_attack.png", "frames": 3, "fps": 4.0, "loop": false},
		"death": {"file": "spore_tree_death.png", "frames": 4, "fps": 6.0, "loop": false},
	},
	"horn_king": {
		"move": {"file": "horn_king_move.png", "frames": 4, "fps": 6.0, "loop": true},
		"attack": {"file": "horn_king_attack.png", "frames": 3, "fps": 4.0, "loop": false},
		"death": {"file": "horn_king_death.png", "frames": 4, "fps": 6.0, "loop": false},
	},
	"flea": {
		"move": {"file": "flea_move.png", "frames": 4, "fps": 8.0, "loop": true},
		"attack": {"file": "flea_attack.png", "frames": 3, "fps": 10.0, "loop": false},
		"hurt": {"file": "flea_hurt.png", "frames": 2, "fps": 10.0, "loop": false},
		"death": {"file": "flea_death.png", "frames": 4, "fps": 12.0, "loop": false},
	},
	"tick": {
		"move": {"file": "tick_move.png", "frames": 4, "fps": 8.0, "loop": true},
		"attack": {"file": "tick_attack.png", "frames": 3, "fps": 10.0, "loop": false},
		"hurt": {"file": "tick_hurt.png", "frames": 2, "fps": 10.0, "loop": false},
		"death": {"file": "tick_death.png", "frames": 4, "fps": 12.0, "loop": false},
	},
	"sporecap": {
		"move": {"file": "sporecap_move.png", "frames": 4, "fps": 8.0, "loop": true},
		"attack": {"file": "sporecap_attack.png", "frames": 3, "fps": 10.0, "loop": false},
		"hurt": {"file": "sporecap_hurt.png", "frames": 2, "fps": 10.0, "loop": false},
		"death": {"file": "sporecap_death.png", "frames": 4, "fps": 12.0, "loop": false},
	},
	"bloater": {
		"move": {"file": "bloater_move.png", "frames": 4, "fps": 8.0, "loop": true},
		"attack": {"file": "bloater_attack.png", "frames": 3, "fps": 10.0, "loop": false},
		"hurt": {"file": "bloater_hurt.png", "frames": 2, "fps": 10.0, "loop": false},
		"death": {"file": "bloater_death.png", "frames": 4, "fps": 12.0, "loop": false},
	},
	"molter": {
		"move": {"file": "molter_move.png", "frames": 4, "fps": 8.0, "loop": true},
		"attack": {"file": "molter_attack.png", "frames": 3, "fps": 10.0, "loop": false},
		"hurt": {"file": "molter_hurt.png", "frames": 2, "fps": 10.0, "loop": false},
		"death": {"file": "molter_death.png", "frames": 4, "fps": 12.0, "loop": false},
	},
}

static var _textures := {}


## 讀取一張圖；檔案不存在就回傳 null。
static func texture(file: String) -> Texture2D:
	if _textures.has(file):
		return _textures[file]
	if file.begins_with("fx:"):
		var parts := file.split(":")
		# 圖示只保留一格，瀏覽全部天賦時不把整套戰鬥圖集常駐於記憶體。
		var atlas := SkillFx.sheet(int(parts[1]),int(parts[2]))
		var pic := ImageTexture.create_from_image(atlas.get_image().get_region(Rect2i(192,192,192,192)))
		_textures[file] = pic
		return pic
	var path := SPRITE_DIR + file
	var loaded: Texture2D = null
	if ResourceLoader.exists(path):
		loaded = load(path)
	_textures[file] = loaded
	return loaded


static func has_anim(character: String, action: String) -> bool:
	return ANIMS.has(character) and ANIMS[character].has(action)


static func anim_info(character: String, action: String) -> Dictionary:
	return ANIMS[character][action]


## 在 canvas 上畫出某個動作的某一格。
## feet_y 是腳底在 canvas 座標裡的 y；body_height 是站姿要顯示多高；flip 為真時水平翻轉（朝左）。
## 成功畫出回傳 true；圖不存在回傳 false。
static func draw_frame(
		canvas: CanvasItem,
		character: String,
		action: String,
		frame: int,
		feet_y: float,
		body_height: float,
		flip: bool = false,
		tint: Color = Color.WHITE) -> bool:
	if not has_anim(character, action):
		return false
	var info := anim_info(character, action)
	var sheet := texture(info["file"])
	if sheet == null:
		return false

	var source := Rect2(frame * CELL, 0, CELL, CELL)
	canvas.draw_texture_rect_region(sheet, frame_rect(feet_y, body_height, flip), source, tint)
	return true


## 一格圖要畫在 canvas 的哪個範圍。
## 寬度給負值時，引擎只會把圖左右翻面，畫的位置不變；
## 所以不論朝左朝右，左上角都在同一個地方，角色才會留在原位。
static func frame_rect(feet_y: float, body_height: float, flip: bool) -> Rect2:
	var scale := body_height / BODY_HEIGHT
	var size := CELL * scale
	var top := feet_y - (CELL - BASELINE_PADDING) * scale
	return Rect2(-size / 2.0, top, -size if flip else size, size)


## 畫一張單張圖，置中在 canvas 的原點。
static func draw_icon(canvas: CanvasItem, file: String, size: float, tint: Color = Color.WHITE) -> bool:
	var icon := texture(file)
	if icon == null:
		return false
	canvas.draw_texture_rect(icon, Rect2(-size / 2.0, -size / 2.0, size, size), false, tint)
	return true


static var _stickers := {}
const STICKER_SIDE := 128


## 掉落物用的圖：縮成 128 見方，外圍加一圈細的深色描邊，和其他圖的畫風一致。
## 每張圖只做一次。
static func sticker(file: String) -> Texture2D:
	return _stickers[file] if _stickers.has(file) else outline(file,texture(file))


## 替一張現成的圖做描邊，用 key 記住；已經做過就直接拿。
static func outline(key: String, source: Texture2D) -> Texture2D:
	if _stickers.has(key): return _stickers[key]
	var image := source.get_image()
	if image.is_compressed(): image.decompress()
	image.clear_mipmaps()
	image.convert(Image.FORMAT_RGBA8)
	image = image.get_region(image.get_used_rect())
	var fit := (STICKER_SIDE-16.0)/maxi(image.get_width(),image.get_height())
	image.resize(roundi(image.get_width()*fit),roundi(image.get_height()*fit),Image.INTERPOLATE_LANCZOS)
	var area := Rect2i(Vector2i.ZERO,image.get_size())
	var corner := (Vector2i.ONE*STICKER_SIDE-image.get_size())/2
	var ink := Image.create(area.size.x,area.size.y,false,Image.FORMAT_RGBA8)
	ink.fill(UiStyle.INK)
	var result := Image.create(STICKER_SIDE,STICKER_SIDE,false,Image.FORMAT_RGBA8)
	for i in 16: result.blit_rect_mask(ink,image,area,corner+Vector2i((Vector2.from_angle(i*TAU/16)*4).round()))
	result.blend_rect(image,area,corner)
	result.generate_mipmaps()
	_stickers[key] = ImageTexture.create_from_image(result)
	return _stickers[key]


## 畫一張技能特效圖：中心在 center、邊長 size、轉 rotation 弧度。
## 特效圖都是朝右畫的，所以 rotation 直接給方向的角度。圖不存在時回傳 false，呼叫端改用原本的畫法。
static func draw_effect(canvas: CanvasItem, file: String, center: Vector2, size: float, rotation: float = 0.0, tint: Color = Color.WHITE) -> bool:
	var picture := texture(file)
	if picture == null:
		return false
	canvas.draw_set_transform(center, rotation, Vector2.ONE)
	canvas.draw_texture_rect(picture, Rect2(-size / 2.0, -size / 2.0, size, size), false, tint)
	canvas.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	return true
