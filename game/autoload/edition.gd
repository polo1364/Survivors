class_name Edition
extends Node
## 兩版的開關：Steam 版（Spinehold Survivors）和 itch／PWA 版（RPG Survivors）共用同一套程式。
## 只有 Steam 版才有的內容都用 Edition.steam() 包起來。名稱與存檔資料夾在 project.godot 的 .steam 設定。
##
## 這支要排在自動載入的第一個：Steam 版第一次開啟時，在任何設定或存檔讀取之前，
## 先把這台電腦上 itch 版的角色複製過來。itch 版的檔案只讀不改。

const MARK := "itch-import.txt"
const SETTINGS := ["save.json","active.txt","language.txt","settings.json"]


## 編輯器裡要試 Steam 版時，設環境變數 RPGS_EDITION=steam。
static func steam() -> bool:
	return OS.has_feature("steam") or (OS.has_feature("editor") and OS.get_environment("RPGS_EDITION")=="steam")


func _init() -> void:
	if OS.has_feature("steam") and Engine.get_main_loop().get_script()==null:
		bring_saves(OS.get_data_dir().path_join("Godot/app_userdata/RPG Survivors"),"user://")


static func wanted(file: String) -> bool:
	return file in SETTINGS or ((file.begins_with("hero-") or file.begins_with("backup-")) and file.ends_with(".json"))


## 只做一次；複製到一半被關掉的話，下次開啟會接著補完。回傳這次複製了幾個檔。
## 這裡已經有角色（例如從 Steam 雲端下載的）就不帶入，避免混在一起。
static func bring_saves(from: String, to: String) -> int:
	var mark := to.path_join(MARK)
	var stage := FileAccess.get_file_as_string(mark) if FileAccess.file_exists(mark) else ""
	if stage=="done": return 0
	var names := Array(DirAccess.get_files_at(from)).filter(wanted) if DirAccess.dir_exists_absolute(from) else []
	var own := Array(DirAccess.get_files_at(to)).any(func(file: String): return file=="save.json" or (file.begins_with("hero-") and file.ends_with(".json")))
	if stage=="" and own: names = []
	if not write_mark(mark,"started"): return 0
	var count := 0
	var complete := true
	for file: String in names:
		var target := to.path_join(file)
		if FileAccess.file_exists(target): continue
		# 先寫到暫存檔再改名，不會留下只有一半的存檔。
		if DirAccess.copy_absolute(from.path_join(file),target+".part")==OK and DirAccess.rename_absolute(target+".part",target)==OK: count += 1
		else: complete = false
	if complete: write_mark(mark,"done")
	return count


static func write_mark(path: String, text: String) -> bool:
	var file := FileAccess.open(path,FileAccess.WRITE)
	if file: file.store_string(text)
	return file!=null
