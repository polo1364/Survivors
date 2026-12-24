class_name GameData
## 遊戲的靜態資料與查表。數值出處見 docs/GDD.md。

## 六項屬性的內部名稱（順序固定，介面依此排列）。
const ATTRS: Array[String] = ["strength", "constitution", "agility", "intelligence", "luck", "spirit"]

const ATTR_NAMES := {
	"strength": "力量",
	"constitution": "體質",
	"agility": "敏捷",
	"intelligence": "智力",
	"luck": "幸運",
	"spirit": "精神",
}

const ATTR_HINTS := {
	"strength": "物理傷害、防禦",
	"constitution": "最大生命、生命回復",
	"agility": "爆擊率、攻擊速度",
	"intelligence": "魔法傷害、吟唱速度",
	"luck": "掉落率、迴避率",
	"spirit": "魔法防禦、少量魔法傷害",
}

## 戰鬥等級每升一級，最大生命加多少（目前生命也補上同樣的量）。
const HP_PER_LEVEL := 5.0

## 屬性卷軸一次加幾點（GDD §5）。
const SCROLL_AMOUNT := 3

## 品階（GDD §4.4）。索引 0 是普通，5 是傳說。
const TIER_NAMES: Array[String] = ["普通", "優良", "精良", "稀有", "史詩", "傳說"]
const TIER_COLORS: Array[Color] = [
	Color(0.92, 0.92, 0.92),
	Color(0.45, 0.85, 0.45),
	Color(0.40, 0.65, 1.00),
	Color(0.75, 0.50, 0.95),
	Color(1.00, 0.62, 0.25),
	Color(1.00, 0.85, 0.30),
]
const SKILL_TIER_MULT: Array[float] = [1.0, 1.2, 1.4, 1.7, 2.0, 2.5]
const MAX_TIER := 5
## 已持有的卡再出現時，直接高兩階的機率。
const DOUBLE_TIER_UP_CHANCE := 0.10

## 劍士（GDD §3.2）。
const SWORDSMAN := {
	"name": "劍士",
	"attrs": {"strength": 9, "constitution": 7, "agility": 5, "intelligence": 2, "luck": 5, "spirit": 2},
	"move_speed": 200.0,
	# 專屬特性：物理傷害與魔法傷害各 +10%。
	"trait": {"phys_damage": 0.10, "magic_damage": 0.10},
}

## 第 1 關的群聚型敵人「苔蘚球」（GDD §6.1、docs/stages.md）。
const ENEMY_SWARM := {
	"name": "苔蘚球",
	"hp": 10.0,
	"speed": 60.0,
	"damage": 5.0,
	"exp": 1,
	"radius": 10.0,
}

## 第 1 關「背脊草原」的敵人（GDD §6.1、docs/stages.md）。
## behavior：chase 追著玩家、接觸造成傷害；shooter 停在遠處射彈幕；bomber 靠近後膨脹自爆。
## sprite 是 SpriteLibrary 裡的角色名稱；color 是圖片還沒做好時佔位圖形的顏色。
const ENEMIES := {
	"mossball": {"name": "苔蘚球", "archetype": "swarm", "behavior": "chase",
		"hp": 10.0, "speed": 60.0, "damage": 5.0, "exp": 1, "radius": 10.0,
		"sprite": "mossball", "color": Color(0.45, 0.66, 0.36)},
	"flea": {"name": "鬃毛跳蚤", "archetype": "runner", "behavior": "chase",
		"hp": 6.0, "speed": 130.0, "damage": 4.0, "exp": 1, "radius": 8.0,
		"sprite": "flea", "color": Color(0.66, 0.36, 0.26)},
	"tick": {"name": "甲殼蜱", "archetype": "heavy", "behavior": "chase",
		"hp": 80.0, "speed": 50.0, "damage": 12.0, "exp": 5, "radius": 16.0,
		"sprite": "tick", "color": Color(0.42, 0.42, 0.52)},
	"sporecap": {"name": "孢子蕈", "archetype": "shooter", "behavior": "shooter",
		"hp": 20.0, "speed": 70.0, "damage": 10.0, "exp": 3, "radius": 11.0,
		"sprite": "sporecap", "color": Color(0.70, 0.45, 0.75)},
	"bloater": {"name": "脹氣蟲", "archetype": "bomber", "behavior": "bomber",
		"hp": 15.0, "speed": 90.0, "damage": 15.0, "exp": 2, "radius": 11.0,
		"sprite": "bloater", "color": Color(0.85, 0.70, 0.30)},
	"molter": {"name": "蛻皮蟲", "archetype": "special", "behavior": "chase",
		"hp": 25.0, "speed": 80.0, "damage": 8.0, "exp": 2, "radius": 12.0,
		"sprite": "molter", "color": Color(0.80, 0.78, 0.62), "splits_into": "molter_larva"},
	# 蛻皮蟲死後分裂出來的幼蟲：不會自己生成、不再分裂、不給經驗。生命在分裂時另外設定。
	"molter_larva": {"name": "蛻皮幼蟲", "archetype": "special", "behavior": "chase",
		"hp": 10.0, "speed": 80.0, "damage": 8.0, "exp": 0, "radius": 8.0,
		"sprite": "molter", "color": Color(0.88, 0.86, 0.72)},
}

## 第 1 關的小頭目與首領（GDD §6.2、docs/stages.md）。
## rank：miniboss 小頭目、boss 首領。生命不隨時間成長；不受牽引與擊退影響。
## moves 是招式：interval 是每幾秒一次；衝撞有 windup（預警）、speed、time（衝多久）、damage；
## 踏地有 windup、radius、damage；孢子環有 count、speed、damage；長孢子蕈有 count。
const BOSSES := {
	"tick_king": {"name": "巨蜱王", "rank": "miniboss", "behavior": "boss",
		"hp": 3000.0, "speed": 70.0, "damage": 20.0, "exp": 50, "radius": 34.0,
		"sprite": "tick_king", "color": Color(0.30, 0.32, 0.48),
		"moves": {"dash": {"interval": 6.0, "windup": 1.0, "speed": 450.0, "time": 1.0, "damage": 25.0}}},
	"spore_tree": {"name": "孢子母樹", "rank": "miniboss", "behavior": "boss",
		"hp": 3000.0, "speed": 45.0, "damage": 20.0, "exp": 50, "radius": 38.0,
		"sprite": "spore_tree", "color": Color(0.58, 0.36, 0.66),
		"moves": {"ring": {"interval": 4.0, "count": 12, "speed": 160.0, "damage": 10.0},
			"sprout": {"interval": 8.0, "count": 3}}},
	"horn_king": {"name": "蝕角獸王", "rank": "boss", "behavior": "boss",
		"hp": 12000.0, "speed": 90.0, "damage": 20.0, "exp": 200, "radius": 44.0,
		"sprite": "horn_king", "color": Color(0.36, 0.50, 0.30),
		"moves": {"dash": {"interval": 6.0, "windup": 1.0, "speed": 500.0, "time": 0.8, "damage": 30.0},
			"stomp": {"interval": 9.0, "windup": 1.2, "radius": 220.0, "damage": 35.0}}},
}

## 第 1 關頭目的出場順序與時間（秒）。
const STAGE_1_SCHEDULE: Array[Dictionary] = [
	{"time": 180.0, "kind": "tick_king"},
	{"time": 360.0, "kind": "spore_tree"},
	{"time": 600.0, "kind": "horn_king"},
]
## 孢子母樹出現在玩家前方多遠；長出來的孢子蕈離牠多遠。
const TREE_SPAWN_DISTANCE := 400.0
const TREE_SPROUT_DISTANCE := 70.0

## 射擊型：停下來的距離、射擊間隔、彈速、彈幕半徑、彈幕最遠飛多遠。
const SHOOTER_STOP_DISTANCE := 300.0
const SHOOTER_INTERVAL := 2.5
const SHOOTER_SHOT_SPEED := 180.0
const SHOOTER_SHOT_RADIUS := 7.0
const SHOOTER_SHOT_RANGE := 900.0
## 自爆型：開始膨脹的距離、膨脹時間、爆炸半徑。
const BOMBER_TRIGGER_DISTANCE := 60.0
const BOMBER_FUSE_TIME := 1.0
const BOMBER_BLAST_RADIUS := 70.0
## 蛻皮蟲分裂：幾隻、每隻的生命是本體最大生命的多少。
const SPLIT_COUNT := 2
const SPLIT_HP_RATIO := 0.4

## 精英怪（GDD §6.2）。經驗倍率文件沒有定，先用 10 倍（待確認）。
const ELITE_FIRST_TIME := 90.0
const ELITE_INTERVAL := 90.0
const ELITE_HP_MULT := 15.0
const ELITE_SIZE_MULT := 1.8
const ELITE_DAMAGE_MULT := 1.5
const ELITE_EXP_MULT := 10

## 重裝型與射擊型各自最多佔場上數量的比例（GDD §6.4）。
const CAPPED_ARCHETYPE_SHARE := 0.15

## 牽引與擊退（GDD §4.5）。
const PULL_SPEED := 300.0
const PULL_STOP_DISTANCE := 40.0
const PULL_MAX_TIME := 0.6
const KNOCKBACK_DISTANCE := 80.0
const KNOCKBACK_TIME := 0.2

## 護盾（GDD §3.4）：多久沒受傷後開始回復、每秒回復上限的多少。
const SHIELD_REGEN_DELAY := 5.0
const SHIELD_REGEN_RATE := 0.20

## 敵人生命每分鐘的成長比例（GDD §6.1）。
const ENEMY_HP_GROWTH_PER_MINUTE := 0.12

## 一般敵人的局內掉落（GDD §5、§6.3、§7.1）。
const GOLD_DROP_CHANCE := 0.10
const MAGNET_DROP_CHANCE := 0.0005
const CHEST_DROP_CHANCE := 0.005
const POTION_DROP_CHANCE := 0.004
const POTION_HEAL_RATIO := 0.20

## 拾取（GDD §5）。
const PICKUP_RANGE := 60.0
const PICKUP_PULL_SPEED := 400.0

## 玩家受擊後的無敵時間（GDD §6.1）。
const INVULNERABLE_TIME := 0.5

## 第 1 關「背脊草原」的地圖範圍，以原點為中心，玩家從正中央出發（GDD §6.5）。
## 邊長大約是 5 個畫面寬、9 個畫面高。
const STAGE_1_NAME := "背脊草原"
const STAGE_1_RECT := Rect2(-3200.0, -3200.0, 6400.0, 6400.0)
## 玩家與敵人離地圖邊緣至少要這麼遠。
const MAP_EDGE_MARGIN := 24.0

## 第 1 關首領的出場時間，用來換算生成節奏的進度（GDD §6.4）。
const STAGE_1_BOSS_TIME := 600.0
## 第 1 關兩個小頭目的出場時間（GDD §6.2）。
const STAGE_1_MINIBOSS_TIMES: Array[float] = [180.0, 360.0]


## 從戰鬥等級 level 升到下一級需要的經驗（GDD §5）。
static func exp_to_next(level: int) -> int:
	return floori(5.0 + 5.0 * level + 0.5 * level * level)


## 生成節奏：依進度回傳當下可以出現的敵人種類（GDD §6.4）。
static func spawn_kinds(elapsed: float, boss_time: float = STAGE_1_BOSS_TIME) -> Array[String]:
	var progress := elapsed / boss_time
	var kinds: Array[String] = ["mossball"]
	if progress >= 0.10:
		kinds.append("flea")
	if progress >= 0.25:
		kinds.append("molter")
		kinds.append("bloater")
	if progress >= 0.45:
		kinds.append("tick")
	if progress >= 0.65:
		kinds.append("sporecap")
	return kinds


## 生成節奏：依進度回傳同屏目標數量（GDD §6.4）。
static func spawn_target(elapsed: float, boss_time: float = STAGE_1_BOSS_TIME) -> int:
	var progress := elapsed / boss_time
	if progress < 0.10:
		return 15
	if progress < 0.25:
		return 40
	if progress < 0.45:
		return 80
	if progress < 0.65:
		return 120
	if progress < 0.85:
		return 180
	return 250


## 距離下一個小頭目出場還有幾秒；兩個都出場過了回傳 -1。
static func time_to_miniboss(elapsed: float) -> float:
	for time in STAGE_1_MINIBOSS_TIMES:
		if elapsed < time:
			return time - elapsed
	return -1.0


## 距離首領出場還有幾秒；已經出場了回傳 -1。
static func time_to_boss(elapsed: float) -> float:
	return STAGE_1_BOSS_TIME - elapsed if elapsed < STAGE_1_BOSS_TIME else -1.0


## 某一種敵人或頭目的資料。
static func enemy_def(kind: String) -> Dictionary:
	return BOSSES[kind] if BOSSES.has(kind) else ENEMIES[kind]
