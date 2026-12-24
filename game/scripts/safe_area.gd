class_name SafeArea
extends Control
## 手機的瀏海、圓角與底部橫條會蓋住螢幕邊緣。背景照樣鋪滿，貼邊的按鈕放在這一層裡往內收。
## 只有 PWA 會回報邊緣寬度（tools/pwa/app.js），其他版本不受影響。

## 測試用：左、上、右、下，佔畫面寬度的比例。
static var fake := Vector4.ZERO


func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	hold(self)


## 讓鋪滿畫面的節點避開邊緣，手機轉向後也會跟著更新。
static func hold(node: Control) -> void:
	fit(node)
	if fake==Vector4.ZERO and not OS.has_feature("web"): return
	var clock := Timer.new()
	clock.wait_time = 0.5
	clock.autostart = true
	clock.process_mode = Node.PROCESS_MODE_ALWAYS
	clock.timeout.connect(fit.bind(node))
	node.add_child(clock)


static func fit(node: Control) -> void:
	var edge := fake
	if OS.has_feature("web"):
		var found := str(JavaScriptBridge.eval("window.safeInsets?window.safeInsets():''")).split_floats(",")
		if found.size()==4: edge = Vector4(found[0],found[1],found[2],found[3])
	edge = (edge*node.get_viewport_rect().size.x).ceil()
	node.offset_left = edge.x
	node.offset_top = edge.y
	node.offset_right = -edge.z
	node.offset_bottom = -edge.w
