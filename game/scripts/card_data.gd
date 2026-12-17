class_name CardData
## 普攻、技能卡與被動卡的資料（docs/skills.md、GDD §4）。
## role：basic 普攻、main 主攻、support 輔助、boost 強化、passive 通用被動。
## needs：輔助卡與強化卡要先持有哪一張主攻卡才會出現。
##
## 卡片有等級。取得時是 Lv 1；之後每升一級，從這張卡的強化項目裡隨機抽一項加上去，
## 抽到的品階（普通到傳說）決定這一次加多少（GDD §4.4）。

const BASIC := "basic"

const CARDS := {
	"basic": {"name": "普攻", "school": "劍士", "role": "basic", "icon": "fx:0:0"},
	# 劍士．旋風流
	"whirl_slash": {"name": "迴旋斬", "school": "旋風流", "role": "main", "icon": "fx:0:1"},
	"war_cry": {"name": "戰吼", "school": "旋風流", "role": "support", "needs": "whirl_slash", "icon": "fx:0:2"},
	"whirl_mastery": {"name": "旋風精通", "school": "旋風流", "role": "boost", "needs": "whirl_slash", "icon": "fx:0:3"},
	# 劍士．劍氣流
	"sword_wave": {"name": "劍氣斬", "school": "劍氣流", "role": "main", "icon": "fx:0:4"},
	"charge": {"name": "蓄力", "school": "劍氣流", "role": "support", "needs": "sword_wave", "icon": "fx:0:5"},
	"wave_mastery": {"name": "劍氣精通", "school": "劍氣流", "role": "boost", "needs": "sword_wave", "icon": "fx:0:6"},
	# 劍士．鐵壁流
	"shield_bash": {"name": "盾擊", "school": "鐵壁流", "role": "main", "icon": "fx:0:7"},
	"iron_wall": {"name": "鐵壁", "school": "鐵壁流", "role": "support", "needs": "shield_bash", "icon": "fx:0:8"},
	"counter_mastery": {"name": "反擊精通", "school": "鐵壁流", "role": "boost", "needs": "shield_bash", "icon": "fx:0:9"},
	# 通用被動
	"sharpen": {"name": "鋒銳", "school": "通用", "role": "passive", "icon": "icon_passive_sharpen.png"},
	"haste": {"name": "迅捷", "school": "通用", "role": "passive", "icon": "icon_passive_haste.png"},
	"expand": {"name": "擴張", "school": "通用", "role": "passive", "icon": "icon_passive_expand.png"},
	"swift": {"name": "疾步", "school": "通用", "role": "passive", "icon": "icon_passive_swift.png"},
	"magnet": {"name": "磁石", "school": "通用", "role": "passive", "icon": "icon_passive_magnet.png"},
	"tough": {"name": "堅韌", "school": "通用", "role": "passive", "icon": "icon_passive_tough.png"},
}

const SWORDSMAN_CARDS: Array[String] = [
	"whirl_slash", "war_cry", "whirl_mastery",
	"sword_wave", "charge", "wave_mastery",
	"shield_bash", "iron_wall", "counter_mastery",
]
const SWORDSMAN_MAINS: Array[String] = ["whirl_slash", "sword_wave", "shield_bash"]
const PASSIVE_CARDS: Array[String] = ["sharpen", "haste", "expand", "swift", "magnet", "tough"]

## 主攻卡每下的基礎傷害，用來在卡片上顯示數字。
const MAIN_BASE_DAMAGE := {"whirl_slash": 12.0, "sword_wave": 14.0, "shield_bash": 20.0}

## 卡片最高幾級（暫定）。
const MAX_LEVEL := 10

## 升級時抽到各品階的機率（百分比，合計 100；GDD §4.4）。
const TIER_CHANCE: Array[float] = [55.0, 25.0, 12.0, 5.5, 2.0, 0.5]
## 各品階的強化幅度倍率。傳說是一次給兩項，每項 1.5 倍。
const UPGRADE_MULT: Array[float] = [1.0, 1.25, 1.5, 1.75, 2.0, 1.5]
const LEGEND_TIER := 5
const LEGEND_LINES := 2
## 以數量計的強化不乘倍率：普通到稀有 +1，史詩與傳說 +2。
const COUNT_BONUS_FROM_TIER := 4
## 同一張卡的冷卻縮減最多累積到多少。
const COOLDOWN_CUT_CAP := 0.60

## 每張卡升級時可能抽到的強化項目，以及普通品階時加多少。
## 百分比用小數（0.20 是 20%）；count 是數量；shield 是護盾的點數。
const UPGRADES := {
	"basic": {"damage": 0.20, "cooldown": 0.06, "area": 0.10, "crit": 0.05},
	"whirl_slash": {"damage": 0.20, "cooldown": 0.06, "area": 0.10},
	"war_cry": {"cooldown": 0.08, "area": 0.10},
	"whirl_mastery": {"radius": 0.10},
	"sword_wave": {"damage": 0.20, "cooldown": 0.06, "count": 1.0, "range": 0.10},
	"charge": {"cooldown": 0.08, "power": 0.20},
	"wave_mastery": {"range": 0.10},
	"shield_bash": {"damage": 0.20, "cooldown": 0.06, "area": 0.10, "knockback": 0.20},
	"iron_wall": {"shield": 8.0},
	"counter_mastery": {"damage": 0.20, "area": 0.10},
	# 被動卡只有一種強化：效果再加上 Lv 1 效果的一半。
	"sharpen": {"boost": 0.5},
	"haste": {"boost": 0.5},
	"expand": {"boost": 0.5},
	"swift": {"boost": 0.5},
	"magnet": {"boost": 0.5},
	"tough": {"boost": 0.5},
}

## 強化項目在卡片上怎麼寫。%s 會換成數字。
const LINE_TEXT := {
	"link": "+%s%% 同流派主攻傷害",
	"damage": "+%s%% 傷害",
	"cooldown": "+%s%% 冷卻縮減",
	"area": "+%s%% 範圍",
	"crit": "+%s%% 爆擊率",
	"count": "+%s 道劍氣",
	"range": "+%s%% 射程",
	"knockback": "+%s%% 擊退距離",
	"power": "+%s%% 蓄力那一發的傷害",
	"radius": "+%s%% 迴旋斬半徑",
	"shield": "+%s 護盾",
}

## 被動卡 Lv 1 的效果：加在哪些數值上、各加多少，以及卡片上的寫法。
const PASSIVES := {
	"sharpen": {"stats": {"phys_damage": 0.10, "magic_damage": 0.10}, "text": "所有傷害", "percent": 10.0},
	"haste": {"stats": {"attack_speed": 0.08, "cast_speed": 0.08}, "text": "攻擊與吟唱速度", "percent": 8.0},
	"expand": {"stats": {"area": 0.08}, "text": "技能範圍", "percent": 8.0},
	"swift": {"stats": {"move_speed": 0.06}, "text": "移動速度", "percent": 6.0},
	"magnet": {"stats": {"pickup_range": 0.20}, "text": "拾取範圍", "percent": 20.0},
	"tough": {"stats": {"max_hp_percent": 0.10, "hp_regen": 0.2}, "text": "最大生命", "percent": 10.0},
}

const IRON_WALL_SHIELD := 20.0


static func info(id: String) -> Dictionary:
	return CARDS[id] if CARDS.has(id) else Jobs.CARDS[id]


static func role(id: String) -> String:
	return info(id)["role"]


static func is_passive(id: String) -> bool:
	return info(id)["role"] == "passive"


## 依機率抽一個品階。roll 是 0 到 1 的亂數。
static func roll_tier(roll: float) -> int:
	var remaining := roll * 100.0
	for tier in TIER_CHANCE.size():
		remaining -= TIER_CHANCE[tier]
		if remaining < 0.0:
			return tier
	return 0


## 某個強化項目在某個品階時加多少。
static func upgrades(id: String) -> Dictionary:
	if UPGRADES.has(id):
		return UPGRADES[id]
	return {"damage":0.18,"cooldown":0.07,"area":0.1} if role(id) == "main" else {"link":0.12}


static func upgrade_value(id: String, key: String, tier: int) -> float:
	var base: float = upgrades(id)[key]
	if key == "count":
		return base + (1.0 if tier >= COUNT_BONUS_FROM_TIER else 0.0)
	return base * UPGRADE_MULT[tier]


## 替一張卡抽這一次升級的內容：一般是一項，傳說是不重複的兩項（項目不夠就只有一項）。
## 回傳的每一項是 {"key": 項目, "value": 加多少, "text": 卡片上的文字}。
static func roll_upgrade(id: String, tier: int, rng: RandomNumberGenerator) -> Array[Dictionary]:
	var keys: Array = upgrades(id).keys()
	var wanted := LEGEND_LINES if tier == LEGEND_TIER else 1
	var lines: Array[Dictionary] = []
	while lines.size() < wanted and not keys.is_empty():
		var index := rng.randi_range(0, keys.size() - 1)
		var key: String = keys[index]
		keys.remove_at(index)
		var value := upgrade_value(id, key, tier)
		lines.append({"key": key, "value": value, "text": line_text(id, key, value)})
	return lines


## 一項強化在卡片上的文字。
static func line_text(id: String, key: String, value: float) -> String:
	if key == "boost":
		var passive: Dictionary = PASSIVES[id]
		var text := "+%s%% %s" % [_number(passive["percent"] * value), passive["text"]]
		if id == "tough":
			text += "\n每秒回復 +%s" % _number(0.2 * value)
		return text
	if key == "count" or key == "shield":
		return LINE_TEXT[key] % _number(value)
	return LINE_TEXT[key] % _number(value * 100.0)


## 數字的寫法：整數就不帶小數，否則留到小數一位或兩位。
static func _number(value: float) -> String:
	if is_equal_approx(value, roundf(value)):
		return str(roundi(value))
	if is_equal_approx(value * 10.0, roundf(value * 10.0)):
		return "%.1f" % value
	return "%.2f" % value


## 這張卡直接加在戰鬥數值上的量（被動卡與鐵壁）。mods 是這張卡累積的強化。
## 其他卡的效果由技能自己處理。
static func stat_bonus(id: String, mods: Dictionary) -> Dictionary:
	if PASSIVES.has(id):
		var factor: float = 1.0 + mods.get("boost", 0.0)
		var result := {}
		var stats: Dictionary = PASSIVES[id]["stats"]
		for key: String in stats:
			result[key] = stats[key] * factor
		return result
	if id == "iron_wall":
		return {"shield": IRON_WALL_SHIELD + mods.get("shield", 0.0)}
	return {}


## 卡片 Lv 1 的說明文字。
static func describe(id: String) -> String:
	if Jobs.CARDS.has(id):
		return Jobs.CARDS[id].desc
	match id:
		"basic":
			return "朝最近的敵人揮劍"
		"whirl_slash":
			return "以自己為中心環形揮砍"
		"war_cry":
			return "每 8 秒把周圍的敵人\n拉到身邊"
		"whirl_mastery":
			return "迴旋斬的半徑 +30%"
		"sword_wave":
			return "朝最近的敵人放出劍氣"
		"charge":
			return "每 6 秒，下一發劍氣斬\n必定爆擊"
		"wave_mastery":
			return "劍氣穿透所有敵人\n射程 +30%"
		"shield_bash":
			return "盾擊最近的敵人並擊退"
		"iron_wall":
			return "護盾 +20"
		"counter_mastery":
			return "護盾被打破時\n對周圍造成 30 傷害"
	if PASSIVES.has(id):
		return line_text(id, "boost", 1.0)
	return ""
