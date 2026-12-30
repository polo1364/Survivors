class_name Achievements
extends CanvasLayer
## Steam 版的成就。所有角色合起來算，存在 user://achievements.json。
## 每次存檔成功就用當時的角色資料對一次，所以舊角色已經做到的會自動補發。
## 接上 Steam 後，把 unlock() 裡新達成的 id 送出去就好；id 就是後台的 API 名稱，上架後不能改。
## itch／PWA 版不會啟用：current 是空的，note() 什麼都不做。

const PATH := "user://achievements.json"
## id、名稱、說明、圖示、看哪個數字、要多少。
const LIST := [
	["STAGE_1","草原的寧靜","擊敗蝕角獸王，通過背脊草原","codex/enemy_horn_king.png","stage_1",1],
	["STAGE_2","剝去病鱗","擊敗剝鱗者，通過鱗片峽谷","codex/enemy_scale_reaper.png","stage_2",1],
	["STAGE_3","深深吸一口氣","擊敗喘鳴女王，通過肺之風洞","codex/enemy_wind_queen.png","stage_3",1],
	["STAGE_4","退潮","擊敗赤潮君主，通過血脈運河","codex/enemy_tide_lord.png","stage_4",1],
	["STAGE_5","聖堂安靜了","擊敗脊柱大主教，通過骨骸聖堂","codex/enemy_spine_archbishop.png","stage_5",1],
	["STAGE_6","心跳如常","淨化蝕心，通過心臟熔爐","codex/enemy_heart_blight.png","stage_6",1],
	["RANK_2","新的道路","完成一次二轉","codex/job_sword_lord.png","rank",1],
	["RANK_3","登峰造極","完成一次三轉","codex/job_sword_emperor.png","rank",2],
	["JOB_LEVEL_75","爐火純青","任一職業升到 75 級","battle/item_tome.webp","job_level",75],
	["JOBS_3","多才多藝","用 3 種職業通過任一關","codex/job_ranger.png","jobs",3],
	["JOBS_8","遠征小隊","用 8 種職業通過任一關","codex/job_mage.png","jobs",8],
	["JOBS_15","全員集合","用 15 種職業通過任一關","codex/job_paladin.png","jobs",15],
	["BLIGHT_3","濃霧之中","以「濃烈」以上的蝕病濃度通關","codex/enemy_blight_spore.png","tier",3],
	["BLIGHT_6","百毒不侵","以「腐蝕」以上的蝕病濃度通關","codex/enemy_blight_mage.png","tier",6],
	["BLIGHT_9","滅頂也不退","以「滅頂」的蝕病濃度通關","codex/enemy_growth.png","tier",9],
	["KILLS_10K","除蟲專家","累計擊倒 10,000 隻敵人","codex/enemy_mossball.png","kills",10000],
	["KILLS_100K","嶽的守護者","累計擊倒 100,000 隻敵人","codex/enemy_tick_king.png","kills",100000],
	["KILLS_1M","一騎百萬","累計擊倒 1,000,000 隻敵人","codex/enemy_giant_lizard.png","kills",1000000],
	["RUN_KILLS_3K","殺出重圍","一場戰鬥擊倒 3,000 隻敵人","battle/item_sword.webp","run_kills",3000],
	["RUN_KILLS_10K","萬中無一","一場戰鬥擊倒 10,000 隻敵人","battle/item_fang.webp","run_kills",10000],
	["CLOSE_CALL","千鈞一髮","剩下不到 10% 的生命通關","battle/pickup_potion.webp","close_call",1],
	["RUNS_100","老練的遠征者","出戰 100 次","battle/item_boots.webp","runs",100],
	["STARS_1","仰望星空","通過 1 種星座試煉","battle/star_leo.webp","stars",1],
	["STARS_6","與星同行","通過 6 種星座試煉","battle/star_orion.webp","stars",6],
	["STARS_20","滿天星斗","通過全部 20 種星座試煉","battle/star_milkyway.webp","stars",20],
	["LEGEND_1","傳說的開端","得到一件傳說裝備","legacy/equip_lion_sword.webp","legend",1],
	["LEGEND_ALL","滿身傳說","身上的裝備全部都是傳說","battle/item_robe.webp","legend_all",1],
	["REFINE_10","千錘百鍊","把一件裝備精煉到 +10","codex/item_mid_stone.png","plus",10],
	["SET_FULL","整裝待發","穿齊一整套職業套裝","battle/item_armor.webp","set",1],
	["CARDS_18","卡片收藏家","收集 18 種怪物卡片","battle/item_emblem.webp","cards",18],
	["CARDS_54","全套收藏","收集全部 54 種怪物卡片","battle/item_orb.webp","cards",54],
	["PETS_1","新的夥伴","孵化第一隻寵物","codex/egg_mossball.png","pets",1],
	["PETS_12","熱鬧的小屋","孵化 12 種寵物","codex/pet_flea.png","pets",12],
	["PETS_24","嶽的大家庭","孵化全部 24 種寵物","codex/pet_echo_moth.png","pets",24],
	["PET_EVOLVED","一起長大","讓一隻寵物進化到最後階段","codex/pet_horn_king.png","evolution",2],
	["ETCH_1","留下刻痕","蝕刻等級達到 1","battle/item_ring.webp","etch",1],
	["ETCH_20","深深的刻痕","蝕刻等級達到 20","battle/item_lens.webp","etch",20],
]

static var current: Achievements
var path := PATH
var done := {}
var best := {}
var sets := {}
var heroes := {}
var waiting: Array[Array] = []
var box: Control


func _init() -> void:
	layer = 110
	process_mode = Node.PROCESS_MODE_ALWAYS


func _ready() -> void:
	if not Edition.steam() or Engine.get_main_loop().get_script()!=null: return
	current = self
	if not load_file(): backfill()


func _exit_tree() -> void:
	if current==self: current = null


static func note(save: SaveStore) -> void:
	if current and save.path!=SaveStore.TEST_SAVE_PATH:
		current.collect(save)
		current.unlock()


## 結算時才知道的事：這一場打了幾隻、剩多少生命。
static func battle(state: Dictionary) -> void:
	if not current: return
	current.raise("run_kills",int(state.get("kills",0)))
	if state.get("won",false) and float(state.get("hp",0))>0 and float(state.hp)<0.1*float(state.get("max",0)): current.raise("close_call",1)
	current.unlock()


func raise(key: String, value: int) -> void:
	best[key] = maxi(int(best.get(key,0)),value)


## 名單只增不減：放棄星座、賣掉卡片都不影響。
func add(key: String, names: Array) -> void:
	var known: Dictionary = sets.get_or_add(key,{})
	for name in names: known[str(name)] = true
	raise(key,known.size())


func collect(save: SaveStore) -> void:
	for stage in save.cleared_stages: raise("stage_%d"%int(stage),1)
	for level in save.legacy.get("ranks",{}).values(): raise("rank",int(level))
	for job in save.jobs: raise("job_level",save.job_level(job))
	# 通關紀錄是後來才加的；更早的存檔只知道這個角色通過關，算在他現在的職業上。
	var winners: Array = save.records.keys()
	if not save.cleared_stages.is_empty(): winners.append(save.selected_job)
	add("jobs",winners)
	for job in save.records:
		for tier in save.records[job].values(): raise("tier",int(tier))
	# 認角色編號，不認存檔格：刪掉重開的新角色要接著往上加。很舊的存檔還沒有編號，先用檔名，有了再換過去。
	var file := save.path.get_file()
	if save.uid!="": heroes.erase(file)
	heroes[save.uid if save.uid!="" else file] = [save.total_kills,save.total_runs]
	raise("kills",heroes.values().reduce(func(sum,row): return sum+int(row[0]),0))
	raise("runs",heroes.values().reduce(func(sum,row): return sum+int(row[1]),0))
	var star: String = save.legacy.get("star","")
	add("stars",[star] if Advancement.data.stars.has(star) else [])
	raise("etch",save.etch)
	var bag := save.inventory
	for g in bag.gear.values():
		raise("plus",int(g.plus))
		if g.q==5: raise("legend",1)
	var worn: Array = bag.worn.get(save.selected_job,{}).values()
	# 雙手武器會空出左手，九件就算穿滿。
	if worn.size()>=9 and worn.all(func(id): return bag.gear.has(id) and bag.gear[id].q==5): raise("legend_all",1)
	var own := ClassSets.for_job(save.selected_job)
	if not own.is_empty() and ClassSets.worn(save,save.selected_job).size()>=own.pieces.size(): raise("set",1)
	var held: Array = bag.cards.keys().filter(func(id): return bag.cards[id]>0)
	for g in bag.gear.values(): held.append_array(g.cards)
	add("cards",held)
	add("pets",bag.pets.keys())
	for level in bag.evolution.values(): raise("evolution",int(level))


func value(row: Array) -> int:
	return mini(int(best.get(row[4],0)),row[5])


func unlock(quiet := false) -> int:
	var fresh := 0
	for row in LIST:
		if done.has(row[0]) or value(row)<row[5]: continue
		done[row[0]] = int(Time.get_unix_time_from_system())
		fresh += 1
		if not quiet: waiting.append([row[3],"達成成就",row[1]])
	save_file()
	show_next()
	return fresh


## 第一次用到成就的時候，把這台電腦上的角色全部看過一遍，只跳一則通知。
func backfill() -> void:
	for file in DirAccess.get_files_at("user://"):
		if file!="save.json" and not (file.begins_with("hero-") and file.ends_with(".json")): continue
		var hero := SaveStore.new()
		hero.path = "user://"+file
		if hero.load_file(): collect(hero)
		hero.free()
	var count := unlock(true)
	if count>0:
		waiting.append(["battle/star_leo.webp","達成成就",tr("舊進度補發了 %d 個成就")%count])
		show_next()


func load_file() -> bool:
	var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(path)) if FileAccess.file_exists(path) else null
	if not data is Dictionary: return false
	for key in ["done","best","sets","heroes"]:
		if data.get(key) is Dictionary: set(key,data[key])
	return true


func save_file() -> void:
	var file := FileAccess.open(path+".tmp",FileAccess.WRITE)
	if not file: return
	file.store_string(JSON.stringify({"version":1,"done":done,"best":best,"sets":sets,"heroes":heroes}))
	file.close()
	DirAccess.rename_absolute(path+".tmp",path)


static func icon(file: String) -> Texture2D:
	var art := SpriteLibrary.texture(file)
	if art==null or art.get_width()==art.get_height(): return art
	var frame := AtlasTexture.new()
	frame.atlas = art
	frame.region = Rect2(0,0,art.get_height(),art.get_height())
	return frame


## 右下角一次一則，不擋操作。
func show_next() -> void:
	if box or waiting.is_empty() or not is_inside_tree(): return
	var row: Array = waiting.pop_front()
	box = UiStyle.panel(UiStyle.SLATE,12,5)
	add_child(box)
	var line := HBoxContainer.new()
	line.add_theme_constant_override("separation",14)
	var pad := MarginContainer.new()
	for side in ["left","right"]: pad.add_theme_constant_override("margin_"+side,16)
	for side in ["top","bottom"]: pad.add_theme_constant_override("margin_"+side,8)
	box.add_child(pad)
	pad.add_child(line)
	var art := TextureRect.new()
	art.texture = icon(row[0])
	art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	art.custom_minimum_size = Vector2(56,56)
	art.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	line.add_child(art)
	var words := VBoxContainer.new()
	words.alignment = BoxContainer.ALIGNMENT_CENTER
	words.add_theme_constant_override("separation",0)
	line.add_child(words)
	words.add_child(UiStyle.label(row[1],15,UiStyle.STICKER))
	words.add_child(UiStyle.label(row[2],21,UiStyle.PAPER))
	UiStyle.ignore_mouse(box)
	box.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	box.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	box.grow_vertical = Control.GROW_DIRECTION_BEGIN
	# 左上兩邊也貼著同一點，框才會只有內容那麼大。
	box.offset_left = -18
	box.offset_right = -18
	box.offset_top = -78
	box.offset_bottom = -78
	box.modulate.a = 0
	var move := create_tween()
	move.tween_property(box,"modulate:a",1.0,0.25)
	move.tween_interval(3.2)
	move.tween_property(box,"modulate:a",0.0,0.35)
	move.tween_callback(func():
		box.queue_free()
		box = null
		show_next())
