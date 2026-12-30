extends SceneTree
## Steam 版第一次開啟時帶入 itch 版角色：只複製、只做一次、中斷可接續、已有角色就不動。

var failures := 0


func check(label: String, passed: bool) -> void:
	if not passed: failures += 1
	print("通過 " if passed else "失敗 ",label)


func fill(dir: String, files: Dictionary) -> void:
	DirAccess.make_dir_recursive_absolute(dir)
	for file in DirAccess.get_files_at(dir): DirAccess.remove_absolute(dir.path_join(file))
	for file: String in files:
		var out := FileAccess.open(dir.path_join(file),FileAccess.WRITE)
		out.store_string(files[file])


func text(path: String) -> String:
	return FileAccess.get_file_as_string(path) if FileAccess.file_exists(path) else ""


func _initialize() -> void:
	var from := "user://edition-from"
	var to := "user://edition-to"
	var itch := {"save.json":"A","hero-1.json":"B","backup-x.json":"C","active.txt":"hero-1.json","settings.json":"{}","language.txt":"ja","save_test.json":"no","deleted-1-hero-2.json":"no"}
	fill(from,itch); fill(to,{})
	check("帶入角色、備份與設定",Edition.bring_saves(from,to)==6 and text(to+"/save.json")=="A" and text(to+"/hero-1.json")=="B" and text(to+"/active.txt")=="hero-1.json")
	check("測試檔和已刪除的角色不帶",not FileAccess.file_exists(to+"/save_test.json") and not FileAccess.file_exists(to+"/deleted-1-hero-2.json"))
	check("itch 版原檔不變",itch.keys().all(func(file): return text(from.path_join(file))==itch[file]))
	fill(from,{"save.json":"A2","hero-1.json":"B2","hero-9.json":"N"})
	DirAccess.remove_absolute(to+"/hero-1.json")
	check("第二次開啟不再帶入，刪掉的角色不會回來",Edition.bring_saves(from,to)==0 and text(to+"/save.json")=="A" and not FileAccess.file_exists(to+"/hero-1.json"))
	fill(from,itch); fill(to,{"hero-cloud.json":"Z"})
	check("已經有角色就不帶入",Edition.bring_saves(from,to)==0 and not FileAccess.file_exists(to+"/hero-1.json") and text(to+"/"+Edition.MARK)=="done")
	fill(to,{Edition.MARK:"started","save.json":"新進度","hero-1.json.part":"半"})
	check("中斷後接續，不蓋掉新進度",Edition.bring_saves(from,to)==5 and text(to+"/save.json")=="新進度" and text(to+"/hero-1.json")=="B")
	fill(to,{})
	check("沒有 itch 版也能開始",Edition.bring_saves("user://edition-none",to)==0 and text(to+"/"+Edition.MARK)=="done")
	check("一般版本不是 Steam 版",Edition.steam()==(OS.get_environment("RPGS_EDITION")=="steam"))
	fill(from,{}); fill(to,{})
	print("失敗 ",failures," 項")
	quit(failures)
