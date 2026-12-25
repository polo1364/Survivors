class_name LocaleText
extends Translation

static var lang := "zh"
static var current: LocaleText
var words: Dictionary
var cache := {}
var tip_patterns := {}
var tip_templates := {}


func tip_text(value: String) -> String:
	if value=="" or words.has(value): return TranslationServer.translate(value)
	var whole := sentence(value)
	return whole if whole!="" else TranslationServer.translate(value)


## 試煉目標「擊倒 3 / 150　剩 2:59」：用全形空白隔開的兩段分開翻。
static func objective(value: String) -> String:
	if current==null: return value
	var parts := PackedStringArray()
	for part in value.split("　"): parts.append(current.tip_text(part))
	return "　".join(parts)


## 只有數字不同的整句說明；沒有對照時回傳空字串。
func sentence(value: String) -> String:
	var first := value.left(1)
	if not tip_patterns.has(first):
		var matches := []
		for row in tip_templates.get(first,[])+tip_templates.get("*",[]):
			matches.append([RegEx.create_from_string(row[0]),row[1],row[2]])
		tip_patterns[first] = matches
	for pattern in tip_patterns[first]:
		var result: RegExMatch = pattern[0].search(value)
		if result:
			var message: String = pattern[1]
			for i in pattern[2].size():
				message = message.replace("{"+pattern[2][i]+"}",spoken(result.get_string(i+1)))
			return message
	return ""


## 句子裡夾的卡名或數值名稱，用「、」分開時逐個翻。
func spoken(value: String) -> String:
	if not han.search(value): return value
	var parts := PackedStringArray()
	for part in value.split("、"): parts.append(String(TranslationServer.translate(part)))
	return (", " if lang=="en" else "、").join(parts)


var han := RegEx.create_from_string("[一-龥]+")
var stage := RegEx.create_from_string("第 ([0-9]+(?:(?: 至 |、)[0-9]+)*) 關")
var tier := RegEx.create_from_string("升到第 ([0-9]+) 階")


static func initialize() -> void:
	if Engine.get_main_loop().get_script()!=null: return
	var language := OS.get_locale_language()
	if FileAccess.file_exists("user://language.txt"):
		language = FileAccess.get_file_as_string("user://language.txt")
	elif OS.has_feature("web"):
		var old: Variant = JavaScriptBridge.eval("try { localStorage.getItem('rpgs_lang') } catch (_) { null }",true)
		if old in ["zh","en","ja"]: language = old
	set_language(language if language in ["zh","ja"] else "en")


static func choose(language: String) -> void:
	var file := FileAccess.open("user://language.txt",FileAccess.WRITE)
	if file: file.store_string(language)
	if OS.has_feature("web") and language in ["zh","en","ja"]:
		JavaScriptBridge.eval("try { localStorage.setItem('rpgs_lang','"+language+"') } catch (_) {}",true)
	set_language(language)


## 沒取名字的角色存的是「無名劍士」，換語言時跟著翻；自己取的名字照原樣。
static func hero_name(value: Variant) -> String:
	var words := str(value)
	return String(TranslationServer.translate(words)) if words.begins_with("無名") else words


## 關閉遊戲前收走翻譯；留到引擎收尾才釋放會閃退。
static func release() -> void:
	if current: TranslationServer.remove_translation(current)
	current = null


static func set_language(language: String) -> void:
	if current: TranslationServer.remove_translation(current)
	lang = language
	if lang!="zh":
		current = LocaleText.new()
		current.words = JSON.parse_string(FileAccess.get_file_as_string("res://locales/"+lang+".json"))
		current.tip_templates = current.words.get("__tips",{})
		current.words.erase("__tips")
		current.locale = lang
		TranslationServer.add_translation(current)
	else: current = null
	TranslationServer.set_locale(lang)


func _get_message(src_message: StringName, _context: StringName) -> StringName:
	var src := String(src_message)
	if cache.has(src): return cache[src]
	if words.has(src): return words[src]
	# 「名稱 · 說明」和多行文字先拆開，每一段都先找整句翻譯。
	for mark in ["\n"," · "]:
		if src.contains(mark):
			var parts := PackedStringArray()
			for part in src.split(mark): parts.append(part if part=="" else String(TranslationServer.translate(part)))
			return mark.join(parts)
	var whole := sentence(src)
	if whole!="":
		cache[src] = whole
		return whole
	var original := src
	src = stage_names(src)
	var result := ""
	var end := 0
	for m in han.search_all(src):
		result += src.substr(end,m.get_start()-end)
		result += translate_group(m.get_string())
		end = m.get_end()
	if not end and src==original: return &""
	result += src.substr(end)
	if cache.size()>3000: cache.clear()
	cache[original] = result
	return result


# 「第 1 關」要整組翻，拆開會變成「No. 1 Off」。
func stage_names(text: String) -> String:
	for m in stage.search_all(text):
		var number := m.get_string(1)
		var label := "ステージ"+number.replace(" 至 ","～")
		if lang=="en": label = ("Stage " if number.is_valid_int() else "Stages ")+number.replace(" 至 ","–").replace("、",", ")
		text = text.replace(m.get_string(),label)
	return tier.sub(text," reached Tier $1" if lang=="en" else "が第$1段階に上昇",true)


# 動態名稱如「敏捷之鐵劍」可由既有詞條組合，保留沒有對照的自訂角色名。
func translate_group(group: String) -> String:
	if words.has(group): return words[group]
	var pieces := PackedStringArray()
	while not group.is_empty():
		var n := group.length()
		while n>0 and not words.has(group.left(n)): n -= 1
		if n==0: return group if pieces.is_empty() else "".join(pieces)+group
		pieces.append(words[group.left(n)])
		group = group.substr(n)
	return (" " if lang=="en" else "").join(pieces)
