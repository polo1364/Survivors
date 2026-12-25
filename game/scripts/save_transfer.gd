class_name SaveTransfer
extends RefCounted
## 把所有角色匯出成一個檔案，帶到另一台電腦匯入。
## 每個角色有固定編號 uid，每次存檔換一個時間戳 mark；synced 是上次匯入時的 mark。
## 只有確定檔案是同一條進度的後續，才接著更新原本的角色；兩邊都玩過就另外放一格，不蓋掉任何一邊。
const TAG := "rpg-survivors-save"


static func hero_files() -> Array[String]:
	var files: Array[String] = []
	if FileAccess.file_exists(SaveStore.SAVE_PATH): files.append(SaveStore.SAVE_PATH)
	for file in DirAccess.get_files_at("user://"):
		if file.begins_with("hero-") and file.ends_with(".json"): files.append("user://"+file)
	return files


## 沒有角色可以匯出時回傳空字串。
static func bundle(files: Array) -> String:
	var heroes := []
	for file: String in files:
		if file=="": continue
		var hero := SaveStore.new()
		hero.path = file
		# 舊存檔還沒有編號，先存一次補上。
		if hero.load_file() and (hero.uid!="" or hero.save_file()): heroes.append(hero.to_dict())
		hero.free()
	return "" if heroes.is_empty() else JSON.stringify({"tag":TAG,"v":1,"heroes":heroes})


static func is_bundle(text: String) -> bool:
	return text.length()<=LegacySave.LIMIT and text.contains(TAG)


static func valid(d: Variant) -> bool:
	if not d is Dictionary or not Jobs.IDS.has(d.get("selected_job")): return false
	for key in ["inventory","legacy","jobs","allocations","talents"]:
		if not d.get(key) is Dictionary: return false
	for key in ["jobs","allocations","talents"]:
		for value in d[key].values():
			if not value is Dictionary: return false
			for n in value.values():
				if typeof(n) not in [TYPE_INT,TYPE_FLOAT]: return false
	if not d.get("cleared_stages") is Array: return false
	for n in d.cleared_stages+[d.get("base_level"),d.get("base_exp"),d.get("total_runs"),d.get("total_kills"),d.get("gold"),d.get("best_time")]:
		if typeof(n) not in [TYPE_INT,TYPE_FLOAT] or not is_finite(n): return false
	for key in ["uid","mark","synced"]:
		if not d.get(key) is String: return false
	return d.uid!="" and d.mark.is_valid_int()


static func write(path: String, text: String) -> bool:
	var file := FileAccess.open(path+".tmp",FileAccess.WRITE)
	if not file: return false
	file.store_string(text)
	file.close()
	return FileAccess.get_file_as_string(path+".tmp")==text and DirAccess.rename_absolute(path+".tmp",path)==OK


## 回傳 {added 新增, updated 接續更新, same 已經有了}；檔案不對或寫入失敗時回傳空的。
static func install(text: String) -> Dictionary:
	var data: Variant = JSON.parse_string(text.trim_prefix("\ufeff"))
	if not data is Dictionary or data.get("tag")!=TAG or data.get("v")!=1.0 or not data.get("heroes") is Array: return {}
	if data.heroes.is_empty(): return {}
	for hero in data.heroes:
		if not valid(hero): return {}
	var mine := {}
	for file in hero_files():
		var d: Variant = JSON.parse_string(FileAccess.get_file_as_string(file))
		if d is Dictionary and str(d.get("uid",""))!="": mine[d.uid] = [file,str(d.get("mark","")),str(d.get("synced",""))]
	var result := {"added":0,"updated":0,"same":0}
	for hero: Dictionary in data.heroes:
		var id: String = hero.uid
		var parent: String = hero.synced
		hero.synced = hero.mark
		if mine.has(id):
			var have: Array = mine[id]
			if have[1]==hero.mark:
				result.same += 1
				continue
			if hero.mark.to_int()>have[1].to_int() and (parent==have[1] or have[1]==have[2]):
				var old := "user://replaced-%s-%s"%[have[1],have[0].get_file()]
				if DirAccess.copy_absolute(have[0],old)!=OK or not write(have[0],JSON.stringify(hero)): return {}
				result.updated += 1
				continue
			# 兩邊各自玩過：當成另一個角色。
			hero.uid = (id+hero.mark).sha256_text().left(20)
			if mine.has(hero.uid):
				result.same += 1
				continue
		var path := "user://hero-move-%s.json"%hero.uid.sha256_text().left(20)
		if FileAccess.file_exists(path) or not write(path,JSON.stringify(hero)): return {}
		mine[hero.uid] = [path,hero.mark,hero.mark]
		result.added += 1
	return result
