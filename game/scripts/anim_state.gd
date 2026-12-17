class_name AnimState
extends RefCounted
## 一個角色目前播到哪個動作的哪一格。只記時間與格數，實際繪製交給 SpriteLibrary。
## 不用引擎的 AnimatedSprite2D，是因為敵人數量多，自己算格數再統一繪製比較省。

var character := ""
var action := ""
var time := 0.0

var _frame := 0


func _init(character_name: String = "", first_action: String = "") -> void:
	character = character_name
	if first_action != "":
		play(first_action)


## 切換動作。已經在播同一個動作時不會重來，除非 restart 為真。
func play(new_action: String, restart: bool = false) -> void:
	if new_action == action and not restart:
		return
	action = new_action
	time = 0.0
	_frame = 0


## 推進時間。目前這一格有變化時回傳 true，呼叫端才需要重畫。
func advance(delta: float) -> bool:
	if not SpriteLibrary.has_anim(character, action):
		return false
	var info := SpriteLibrary.anim_info(character, action)
	time += delta
	var frames: int = info["frames"]
	var index := int(time * info["fps"])
	if info["loop"]:
		index %= frames
	else:
		index = mini(index, frames - 1)
	var changed := index != _frame
	_frame = index
	return changed


func frame() -> int:
	return _frame


## 不循環的動作是否已經播完。循環的動作永遠回傳 false。
func finished() -> bool:
	if not SpriteLibrary.has_anim(character, action):
		return true
	var info := SpriteLibrary.anim_info(character, action)
	if info["loop"]:
		return false
	return time * info["fps"] >= info["frames"]


## 目前這個動作播一輪要幾秒。
func duration() -> float:
	if not SpriteLibrary.has_anim(character, action):
		return 0.0
	var info := SpriteLibrary.anim_info(character, action)
	return info["frames"] / info["fps"]
