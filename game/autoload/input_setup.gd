extends Node
## 啟動時註冊移動用的輸入動作（WASD 與方向鍵）。
## 用程式註冊而不寫在 project.godot，方便日後加入手把或改鍵。

const MOVE_ACTIONS := {
	"move_left": [KEY_A, KEY_LEFT],
	"move_right": [KEY_D, KEY_RIGHT],
	"move_up": [KEY_W, KEY_UP],
	"move_down": [KEY_S, KEY_DOWN],
}


func _enter_tree() -> void:
	LocaleText.initialize()
	for action: String in MOVE_ACTIONS:
		if InputMap.has_action(action):
			continue
		InputMap.add_action(action)
		for key: Key in MOVE_ACTIONS[action]:
			var event := InputEventKey.new()
			event.physical_keycode = key
			InputMap.action_add_event(action, event)


func _exit_tree() -> void:
	LocaleText.release()
