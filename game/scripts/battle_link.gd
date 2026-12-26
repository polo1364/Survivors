class_name BattleLink
extends RefCounted
## Web 同頁呼叫，Windows 只與隨附的本機運算程序傳送 JSON。
var worker := {}
static var standby := {}


static func start_worker(warm: bool) -> Dictionary:
	var dir := OS.get_executable_path().get_base_dir()
	var binary := dir.path_join("node.exe")
	var script := dir.path_join("battle.cjs")
	if OS.has_feature("editor"):
		binary = "node.exe"
		script = ProjectSettings.globalize_path("res://../dist/battle.cjs")
	var args := PackedStringArray([script])
	if warm: args.append("--warm")
	return OS.execute_with_pipe(binary,args)


static func prepare() -> void:
	if OS.has_feature("web"):
		var page := JavaScriptBridge.get_interface("window")
		if page.rpgPrepare!=null: page.rpgPrepare()
	elif standby.is_empty():
		standby = start_worker(true)


func exchange(request: Dictionary) -> Dictionary:
	var packet := request.duplicate()
	packet.compact = true
	var message := JSON.stringify(packet)
	var response := ""
	if OS.has_feature("web"):
		var page := JavaScriptBridge.get_interface("window")
		response = str(page.rpgBattle(message))
	else:
		if worker.is_empty():
			if request.has("profile") and not request.has("shop") and not request.has("prize") and not standby.is_empty() and OS.is_process_running(standby.pid):
				worker = standby
				standby = {}
			else:
				worker = start_worker(false)
		if worker.is_empty() or not OS.is_process_running(worker.pid): return {"error":"Battle engine unavailable"}
		var pipe: FileAccess = worker.stdio
		pipe.store_line(message)
		var size := pipe.get_32()
		if size<2 or size>LegacySave.LIMIT: return {"error":"Invalid response"}
		var buffer := PackedByteArray()
		while buffer.size()<size:
			var chunk := pipe.get_buffer(size-buffer.size())
			if chunk.is_empty(): return {"error":"Incomplete response"}
			buffer.append_array(chunk)
		response = buffer.get_string_from_utf8()
	var parsed: Variant = JSON.parse_string(response)
	return parsed if parsed is Dictionary else {"error":"Invalid battle data"}


func close() -> void:
	if not worker.is_empty():
		worker.stdio.close()
		if OS.is_process_running(worker.pid): OS.kill(worker.pid)
		worker.clear()
