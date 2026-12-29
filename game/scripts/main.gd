extends Node2D
## 一局遊戲的流程：計時、經驗與升級三選一、暫停、死亡與重來（GDD §4、§5）。
## 進地圖時只有普攻；技能要等升級時在三選一裡選。
## 寶箱與升級共用三選一面板，只有戰鬥升級會消耗待選次數。

## 亂數種子。0 代表每次都不同；測試時給固定值以便重現。
@export var seed_value := 0
## 一進地圖就帶著的技能卡。正常遊戲留空（只有普攻）；
## 測試可以直接指定，或在場景樹上設定同名的 meta（重來之後仍然有效）。
@export var starting_card := ""

## 會自己動作的卡片各自用哪個腳本。其餘的卡只改數值，或由這些技能自己去讀。
var SKILL_SCRIPTS := {
	"whirl_slash": WhirlSlash,
	"sword_wave": SwordWave,
	"shield_bash": ShieldBash,
	"war_cry": WarCry,
	"counter_mastery": CounterMastery,
}
## 所有欄位都滿、全部傳說之後，三選一裡出現的回復選項回多少生命（GDD §5）。
const HEAL_CHOICE_RATIO := 0.30

var rng := RandomNumberGenerator.new()
## 新增的戰利品獨立抽取，避免額外消耗戰鬥與升級卡的亂數序列。
var rerolls := 0
var fortune_credit := 0.0
var fortune := 0.0
var permanent_rng := RandomNumberGenerator.new()
var collected_loot: Array[Dictionary] = []
var companion: Sprite2D
var loot_rng := RandomNumberGenerator.new()
var items := RunItems.new()
var nearby_chest: Pickup
var choosing_item := false
var elapsed := 0.0
var level := 1
var experience := 0
var kills := 0
var game_over := false
## 打倒首領、過關了。過關也算這一局結束（game_over 同時為真）。
var cleared := false
## 這一局結束時的結算內容（SaveStore.settle_run 的回傳值）；還沒結束時是空的。
var settlement := {}
var job_id := "swordsman"
var job_index := 0
var promotion_pending := false
var stage: StageData
## 還沒選的升級次數；一次升好幾級時，三選一會依序出現。
var pending_level_ups := 0
var current_choices: Array[Dictionary] = []


## 玩家倒下後，等這麼久（讓死亡動作播完）才暫停並顯示結算。
const TOWN_SCENE := "res://scenes/town.tscn"
const DEATH_DELAY := 1.0
## 打倒首領後，等這麼久才顯示過關。
const CLEAR_DELAY := 1.5
var _death_timer := 0.0

## 這一關的地圖範圍。
var map_rect := GameData.STAGE_1_RECT
var camera: GameCamera

var enemies: EnemyManager
var pickups: PickupManager
var projectiles: ProjectileManager
var hud: Hud
## 這一局持有的卡片。
var loadout := Loadout.new()
## 會自己動作的技能節點：卡片 id → SkillBase。
var skills := {}
## 迴旋斬的節點；沒有這張卡時是 null。
var whirl: WhirlSlash
## 普攻：天生就有，不佔技能欄。
var basic: BasicAttack

@onready var player: Player = $Player


func _ready() -> void:
	get_node("/root/Music").want("stage")
	if seed_value == 0:
		rng.randomize()
	else:
		rng.seed = seed_value

	permanent_rng.seed = rng.seed ^ 0x76CA
	loot_rng.seed = rng.seed ^ 0x2B17
	var store: SaveStore = get_node("/root/SaveData")
	job_id = store.selected_job
	var destination := store.destination if store.stage_open(store.destination) else 1
	if store.legacy.has("run"): destination = int(store.legacy.run.stage)+1
	stage = StageData.new(destination)
	y_sort_enabled = true
	player.terrain = BattleTerrain.new(destination)
	add_child(player.terrain)
	$Ground.set("texture_file",stage.ground)
	job_index = Jobs.IDS.find(job_id)
	player.setup(Jobs.LIST[job_index], rng)
	if store.legacy.has("name") or Advancement.active(store):
		set_physics_process(false)
		$Ground.set("map_rect",Rect2(-3200,-3200,6400,6400))
		var battle := AdvancedBattle.new()
		add_child(battle)
		move_child(battle,player.get_index())
		battle.name = "AdvancedBattle"
		return
	player.died.connect(_on_player_died)
	_apply_outside_progress()

	# 地圖範圍：地面只鋪到這裡，玩家與敵人不能出去。
	# 鏡頭不受地圖範圍限制，人物永遠在畫面正中央。
	var playable := map_rect.grow(-GameData.MAP_EDGE_MARGIN)
	($Ground as Node2D).set("map_rect", map_rect)
	player.bounds = playable
	camera = player.get_node("Camera2D")

	pickups = PickupManager.new()
	pickups.name = "Pickups"
	pickups.player = player
	pickups.rng = rng
	pickups.z_index = -2
	pickups.loot_collected.connect(_take_loot)
	pickups.collected.connect(_on_pickup_collected)
	pickups.chest_reached.connect(_on_chest_reached)
	add_child(pickups)

	enemies = EnemyManager.new()
	enemies.name = "Enemies"
	for uid in store.inventory.worn.get(job_id,{}).values():
		if "heart_blight" in store.inventory.gear[uid].cards: enemies.blight = true
	enemies.player = player
	enemies.stage = stage
	enemies.schedule = stage.schedule
	enemies.rng = rng
	enemies.bounds = playable
	enemies.y_sort_enabled = true
	enemies.loot_source.connect(_roll_loot)
	enemies.enemy_killed.connect(_on_enemy_killed)
	enemies.normal_killed.connect(_on_normal_killed)
	enemies.elite_killed.connect(_on_elite_killed)
	enemies.boss_killed.connect(_on_boss_killed)
	add_child(enemies)
	move_child(enemies,player.get_index())

	projectiles = ProjectileManager.new()
	projectiles.name = "Projectiles"
	projectiles.player = player
	projectiles.enemies = enemies
	projectiles.z_index = 1
	add_child(projectiles)
	player.effects = SkillFx.new()
	player.effects.caster = player
	player.effects.z_index = 3
	add_child(player.effects)
	enemies.projectiles = projectiles

	player.combat = JobCombat.new()
	player.combat.setup(player,enemies,loadout,items,rng)
	add_child(player.combat)
	hud = Hud.new()
	hud.name = "Hud"
	hud.main = self
	add_child(hud)

	basic = BasicAttack.new() if job_index == 0 else JobSkill.new()
	if basic is JobSkill:
		basic.configure(job_index,0)
	player.combat.basic = basic
	basic.name = "BasicAttack"
	basic.player = player
	basic.enemies = enemies
	basic.projectiles = projectiles
	basic.loadout = loadout
	basic.rng = rng
	player.add_child(basic)
	# 只驗其他功能的測試可以在場景樹上設定這個 meta，把普攻關掉。
	if get_tree().get_meta("basic_attack_off", false):
		basic.set_physics_process(false)

	if starting_card == "":
		starting_card = get_tree().get_meta("starting_card", "")
	if starting_card != "":
		acquire_card(starting_card)


## 把地圖外的養成帶進這一局：屬性配點加在屬性上，天賦的專長加在戰鬥數值上，
## 天賦點過的技能節點決定這一局抽得到哪些卡（GDD §7.7、§7.8）。
func _apply_outside_progress() -> void:
	loadout.job = job_id
	# 測試可以在場景樹上設定這個 meta，讓所有卡片不受天賦限制。
	loadout.lock_cards = not get_tree().get_meta("unlock_all_cards", false)
	var save: SaveStore = get_node_or_null("/root/SaveData")
	if save == null:
		return
	for attr in GameData.ATTRS:
		var points := save.allocated(job_id, attr)
		if points > 0:
			player.stats.add_attr(attr, points)
	loadout.talent_levels = save.talent_levels(job_id).duplicate()
	player.stats.add_bonus(TalentData.stat_bonus(job_id, loadout.talent_levels))
	save.inventory.apply(job_id,player.stats)
	var perm: Dictionary = save.legacy.get("perm",{})
	player.stats.add_bonus({"phys_damage":perm.get("attack",0)*0.03,"magic_damage":perm.get("attack",0)*0.03,
		"max_hp_percent":perm.get("hp",0)*0.04,"move_speed":perm.get("speed",0)*0.015,"pickup_range":perm.get("pickup",0)*0.08})
	rerolls = [0,1,2,3,3,4,4,5,5,6,7][clampi(perm.get("reroll",0),0,10)]
	var etched := SaveStore.etch_bonus(save.etch)
	player.stats.add_bonus({"drop_rate":etched.drop,"pickup_range":etched.pickup})
	fortune = perm.get("fortune",0)*0.08+etched.gold
	if save.inventory.active!="":
		companion = Sprite2D.new()
		companion.texture = LootData.icon({"type":"pet","id":save.inventory.active})
		companion.scale = Vector2.ONE*48.0/companion.texture.get_width()
		companion.position = Vector2(-50,0)
		companion.show_behind_parent = true
		player.add_child(companion)
	player.hp = player.stats.max_hp()
	player.shield = player.stats.shield()


func _physics_process(delta: float) -> void:
	if game_over:
		# 等死亡動作播完，才暫停並顯示結算。
		if _death_timer > 0.0:
			_death_timer -= delta
			if _death_timer <= 0.0:
				get_tree().paused = true
				if cleared:
					hud.show_stage_clear()
				else:
					hud.show_game_over()
		return
	elapsed += delta
	enemies.elapsed = elapsed
	if companion:
		var goal := player.position+Vector2(-49,-5+sin(elapsed*4)*5)
		companion.global_position = companion.global_position.lerp(goal,1.0-exp(-delta*6))


func _roll_loot(enemy: Enemy) -> void:
	if game_over: return
	var drops := LootData.roll(stage.number,enemy,1.0+player.stats.drop_rate(),permanent_rng)
	for i in drops.size():
		if drops[i].type=="gear" and drops[i].q>=3:
			Advancement.roll_affixes(drops[i],permanent_rng)
		# 首領死亡當幀即結算，不等待拾取。
		if enemy.rank=="boss":
			collected_loot.append(drops[i])
		else:
			pickups.spawn_loot(enemy.position+Vector2(46*(i-1),-48),drops[i])


func _take_loot(drop: Dictionary) -> void:
	if game_over: return
	collected_loot.append(drop)
	hud.show_loot(LootData.title(drop))


func _on_enemy_killed(pos: Vector2, exp_value: int) -> void:
	kills += 1
	# 蛻皮幼蟲不給經驗。
	if exp_value > 0:
		pickups.spawn_exp(pos, exp_value)


func _on_normal_killed(pos: Vector2) -> void:
	var multiplier := 1.0 + player.stats.drop_rate()
	if CombatMath.is_success(GameData.POTION_DROP_CHANCE * multiplier, rng.randf()):
		pickups.spawn_potion(pos + Vector2(12, 0))
	if loot_rng.randf() < GameData.GOLD_DROP_CHANCE * multiplier:
		pickups.spawn_drop(pos + Vector2(-12, 0), Pickup.GOLD)
	if loot_rng.randf() < GameData.MAGNET_DROP_CHANCE * multiplier:
		pickups.spawn_drop(pos + Vector2(0, -16), Pickup.MAGNET)
	if loot_rng.randf() < GameData.CHEST_DROP_CHANCE * multiplier * (1.5 if job_index == 8 else 1.0):
		pickups.spawn_chest(pos, false)


func _on_elite_killed(pos: Vector2) -> void:
	pickups.spawn_chest(pos, true)
	var index := loot_rng.randi_range(0, Pickup.ELITE_DROPS.size() - 1)
	pickups.spawn_drop(pos + Vector2(24, 0), Pickup.ELITE_DROPS[index])


func _on_pickup_collected(kind: String, value: int) -> void:
	if game_over:
		return
	match kind:
		Pickup.KIND_EXP:
			add_exp(value)
		Pickup.KIND_POTION:
			player.heal(player.stats.max_hp() * GameData.POTION_HEAL_RATIO)
		Pickup.GOLD:
			var gained := value * (2 if job_index == 8 else 1)
			fortune_credit += gained*fortune
			items.gold += gained+floori(fortune_credit)
			fortune_credit -= floorf(fortune_credit)
			player.combat.gold_pickup()
		Pickup.MAGNET:
			pickups.attract_exp()
		Pickup.RAGE, Pickup.HASTE, Pickup.GUARD:
			player.apply_potion(kind)


func _on_chest_reached(chest: Pickup) -> void:
	if game_over or get_tree().paused:
		return
	nearby_chest = chest
	get_tree().paused = true
	hud.show_chest(0 if chest.free_chest else items.cost(), items.gold)


func leave_chest() -> void:
	if nearby_chest == null:
		return
	nearby_chest.declined = true
	nearby_chest = null
	hud.hide_chest()
	if pending_level_ups > 0:
		_open_level_up()
	else:
		get_tree().paused = false


func open_chest() -> void:
	if nearby_chest == null or game_over:
		return
	if not nearby_chest.free_chest:
		if items.gold < items.cost():
			return
		items.gold -= items.cost()
		items.paid_chests += 1
	pickups.remove_chest(nearby_chest)
	nearby_chest = null
	hud.hide_chest()
	choosing_item = true
	current_choices = items.choices(loot_rng)
	hud.show_level_up(current_choices, "寶箱獎勵")


func add_exp(amount: int) -> void:
	if game_over:
		return
	experience += amount
	while experience >= GameData.exp_to_next(level):
		experience -= GameData.exp_to_next(level)
		level += 1
		if level == 10:
			promote()
		pending_level_ups += 1
		# 每升一級，最大生命提高，目前生命也跟著補上。
		player.stats.bonus["max_hp"] += GameData.HP_PER_LEVEL
		player.hp = minf(player.hp + GameData.HP_PER_LEVEL, player.stats.max_hp())
	if pending_level_ups > 0 and not hud.is_level_up_open() and nearby_chest == null:
		_open_level_up()


# ---------------------------------------------------------------- 卡片

## 每局只轉職一次，保留原有技能與成長。
func promote() -> void:
	if loadout.advanced:
		return
	loadout.advanced = true
	player.advanced = true
	var data: Dictionary = Jobs.LIST[job_index]
	for i in GameData.ATTRS.size():
		player.add_attr(GameData.ATTRS[i],data.gain[i])
	player.set_rank_art(1,(get_node("/root/SaveData") as SaveStore).inventory)
	player.combat.promote()
	hud.promote()
	promotion_pending = true


func acquire_card(id: String) -> void:
	if loadout.has(id):
		return
	loadout.add(id)
	player.combat.learn(id)
	if (SKILL_SCRIPTS.has(id) or CardData.role(id) == "main") and not skills.has(id):
		var skill: SkillBase
		if SKILL_SCRIPTS.has(id):
			skill = SKILL_SCRIPTS[id].new()
		else:
			var active := JobSkill.new()
			active.configure(job_index,CardData.info(id).slot)
			skill = active
			player.combat.active[active.slot] = active
		skill.name = id.to_pascal_case()
		skill.player = player
		skill.enemies = enemies
		skill.projectiles = projectiles
		skill.loadout = loadout
		skill.rng = rng
		player.add_child(skill)
		skills[id] = skill
		if id == "whirl_slash":
			whirl = skill
	player.refresh_cards(loadout)
	player.effects.buff(id)


## 讓一張已經有的卡（或普攻）升一級，加上這次抽到的強化。
func upgrade_card(id: String, lines: Array) -> void:
	loadout.upgrade(id, lines)
	player.refresh_cards(loadout)
	player.effects.buff(id)


## 會造成傷害的技能：普攻排第一，其餘依取得的先後排列。介面的「本局傷害」用。
func damage_skills() -> Array[SkillBase]:
	var result: Array[SkillBase] = [basic]
	for id in loadout.order:
		if skills.has(id) and (skills[id] as SkillBase).base_damage > 0.0:
			result.append(skills[id])
	return result


func _role_name(role: String) -> String:
	match role:
		"ultimate":
			return "奧義"
		"basic":
			return "普攻"
		"main":
			return "主攻"
		"support":
			return "輔助"
		"boost":
			return "強化"
	return "被動"


## 新卡的選項：以 Lv 1 取得。主攻卡另外寫出目前每下的傷害。
func _new_card_choice(id: String) -> Dictionary:
	var info := CardData.info(id)
	var desc := CardData.describe(id)
	if CardData.MAIN_BASE_DAMAGE.has(id):
		desc += "\n每下傷害 %.1f" % (CardData.MAIN_BASE_DAMAGE[id] * (1.0 + player.stats.phys_damage()))
	return {
		"id": "card:" + id,
		"type": "new_card",
		"card": id,
		"level": 1,
		"tier": -1,
		"title": info["name"],
		"category": "新被動" if CardData.is_passive(id) else "新技能",
		"subtitle": "%s｜%s" % [info["school"], _role_name(info["role"])],
		"icon": info["icon"],
		"is_new": true,
		"desc": desc,
		# 天賦「流派親和」會提高這個流派的卡出現的機會。
		"weight": TalentData.weight_scale(loadout.job, loadout.talent_levels, id),
	}


## 升級的選項：這張卡升一級，加上 lines 裡的強化；tier 是這次抽到的品階。
func _upgrade_choice(id: String, tier: int, lines: Array[Dictionary]) -> Dictionary:
	var info := CardData.info(id)
	var texts := PackedStringArray()
	for line in lines:
		texts.append(line["text"])
	return {
		"id": "card:" + id,
		"type": "card_up",
		"card": id,
		"level": loadout.level_of(id) + 1,
		"tier": tier,
		"lines": lines,
		"title": info["name"],
		"category": GameData.TIER_NAMES[tier],
		"subtitle": "Lv %d → Lv %d" % [loadout.level_of(id), loadout.level_of(id) + 1],
		"icon": player.combat.basic_icon() if id == "basic" else info["icon"],
		"is_new": false,
		"desc": "\n".join(texts),
		"weight": TalentData.weight_scale(loadout.job, loadout.talent_levels, id),
	}


func _open_level_up() -> void:
	if promotion_pending:
		var data: Dictionary = Jobs.LIST[job_index]
		current_choices = [{"id":"promote","type":"promote","job":job_index,"tier":-1,"title":data.title,"category":"二轉","subtitle":"技能欄 4 → 5","icon":"fx:%d:13" % job_index,"is_new":true,"desc":data.advanced}]
		get_tree().paused = true
		hud.show_level_up(current_choices,"轉職確認")
		return
	current_choices = build_choices()
	get_tree().paused = true
	hud.show_level_up(current_choices)


## 產生三個不重複的選項（GDD §4.4、§4.5、§5）：
## 還能拿的新卡、已持有的卡與普攻的升級、六種屬性卷軸；什麼卡都沒得選時多一個回復生命。
func build_choices() -> Array[Dictionary]:
	var pool: Array[Dictionary] = []

	var candidates: Array[String] = []
	candidates.append_array(Jobs.cards(job_index))
	candidates.append_array(CardData.PASSIVE_CARDS)
	for id in candidates:
		if loadout.can_take(id):
			pool.append(_new_card_choice(id))

	# 每一張還能升級的卡各抽一次：先抽品階，再抽這次強化哪一項。
	for id in loadout.upgradable():
		var tier := CardData.roll_tier(rng.randf())
		pool.append(_upgrade_choice(id, tier, CardData.roll_upgrade(id, tier, rng)))

	if pool.is_empty():
		pool.append({
			"id": "heal",
			"type": "heal",
			"tier": -1,
			"title": "休息",
			"category": "回復",
			"subtitle": "回復生命",
			"icon": "pickup_potion.png",
			"is_new": false,
			"desc": "回復 %d%% 最大生命" % roundi(HEAL_CHOICE_RATIO * 100.0),
			"weight": 1.0,
		})

	for attr in GameData.ATTRS:
		pool.append({
			"id": "scroll:" + attr,
			"type": "scroll",
			"attr": attr,
			"tier": -1,
			"title": GameData.ATTR_NAMES[attr] + "卷軸",
			"category": "卷軸",
			"subtitle": "屬性卷軸",
			"icon": "icon_scroll_%s.png" % attr,
			"is_new": false,
			"desc": "%s +%d\n%s" % [GameData.ATTR_NAMES[attr], GameData.SCROLL_AMOUNT, GameData.ATTR_HINTS[attr]],
			"weight": 0.5,
		})

	var picked: Array[Dictionary] = []
	while picked.size() < 3 and not pool.is_empty():
		var total := 0.0
		for option in pool:
			total += option["weight"]
		var roll := rng.randf() * total
		var chosen := pool.size() - 1
		for index in pool.size():
			roll -= pool[index]["weight"]
			if roll < 0.0:
				chosen = index
				break
		picked.append(pool[chosen])
		pool.remove_at(chosen)

	# 還沒有任何技能時，三個選項裡一定要有一張主攻卡，不然可能連續好幾級都拿不到技能。
	if loadout.skill_cards().is_empty() and not picked.is_empty():
		var has_main := false
		for option in picked:
			if option["type"] == "new_card" and Jobs.cards(job_index,true).has(option["card"]):
				has_main = true
		if not has_main:
			var mains := Jobs.cards(job_index,true)
			picked[picked.size() - 1] = _new_card_choice(mains[rng.randi_range(0, mains.size() - 1)])
	return picked


## 玩家選了第 index 個選項。
func choose(index: int) -> void:
	if not hud.is_level_up_open() or index < 0 or index >= current_choices.size():
		return
	var choice := current_choices[index]
	match choice["type"]:
		"promote":
			promotion_pending = false
			_open_level_up()
			return
		"item":
			items.take(choice["id"], player)
			hud.refresh_items()
		"new_card":
			acquire_card(choice["card"])
			# 天賦「高階起手」：首次取得時有機會直接是 Lv 2，附一項普通品階的強化。
			var head_start := TalentData.head_start_chance(loadout.job, loadout.talent_levels, choice["card"])
			if head_start > 0.0 and rng.randf() < head_start:
				upgrade_card(choice["card"], CardData.roll_upgrade(choice["card"], 0, rng))
		"card_up":
			upgrade_card(choice["card"], choice["lines"])
		"scroll":
			player.add_attr(choice["attr"], GameData.SCROLL_AMOUNT)
		"heal":
			player.heal(player.stats.max_hp() * HEAL_CHOICE_RATIO)

	if choosing_item:
		choosing_item = false
	else:
		pending_level_ups -= 1
	if pending_level_ups > 0:
		_open_level_up()
	else:
		current_choices = []
		hud.hide_level_up()
		get_tree().paused = false

func toggle_pause() -> void:
	if game_over or hud.is_level_up_open() or nearby_chest != null:
		return
	get_tree().paused = not get_tree().paused
	hud.set_pause_visible(get_tree().paused)


func _on_player_died() -> void:
	if cleared:
		return
	game_over = true
	_death_timer = DEATH_DELAY
	_settle()


## 打倒首領就過關（GDD §6.2），小頭目另外掉免費寶箱。
func _on_boss_killed(boss: Enemy) -> void:
	if boss.rank == "miniboss" and not game_over:
		pickups.spawn_chest(boss.position, true)
	if boss.rank != "boss" or game_over:
		return
	cleared = true
	game_over = true
	# 等首領倒下的動作播完再顯示過關；這段時間玩家不會再受傷。
	player.invulnerable_time = CLEAR_DELAY + 1.0
	_death_timer = CLEAR_DELAY
	_settle()


## 一局結束（倒下或過關）時，依這一局的表現結算地圖外的基礎等級與職業等級，並存檔。
## 每一局只結算一次。
func _settle() -> void:
	if not settlement.is_empty():
		return
	var save: SaveStore = get_node_or_null("/root/SaveData")
	if save != null:
		settlement = save.settle_run(job_id, kills, elapsed, stage.number, cleared, items.gold, collected_loot)


## 回到城鎮。
func return_to_town() -> void:
	get_tree().paused = false
	get_tree().change_scene_to_file(TOWN_SCENE)


## 同一關再打一次。
func restart() -> void:
	get_tree().paused = false
	get_tree().reload_current_scene()
