class_name CharacterStats
extends RefCounted
## 角色的六項屬性，以及由它們換算出來的 15 個戰鬥數值（GDD §3.1、§3.4）。
## 這裡只做計算，不碰任何節點，方便單獨測試。

## 六項屬性目前的點數。
var attrs := {}

## 屬性以外的來源直接加在戰鬥數值上的量（職業特性、道具、裝備等）。
var bonus := {
	"phys_damage": 0.0,
	"magic_damage": 0.0,
	"crit_rate": 0.0,
	"crit_damage": 0.0,
	"attack_speed": 0.0,
	"cast_speed": 0.0,
	"max_hp": 0.0,
	"hp_regen": 0.0,
	"defense": 0.0,
	"magic_defense": 0.0,
	"dodge_rate": 0.0,
	"shield": 0.0,
	"lifesteal": 0.0,
	"drop_rate": 0.0,
	"move_speed": 0.0,
	# 以下三項不在 15 個戰鬥數值裡，只由被動卡與局外強化提供（GDD §3.4 末段）。
	"max_hp_percent": 0.0,
	"area": 0.0,
	"pickup_range": 0.0,
}

## 這一局持有的卡片給的加成；每次卡片有變動就整份重算，所以和 bonus 分開放。
var card_bonus := {}
var potion_bonus := {}
var job_bonus := {}

# 各項上限（GDD §3.4）。
const CRIT_RATE_CAP := 0.60
const CRIT_DAMAGE_CAP := 4.00
const SPEED_CAP := 2.00
const DODGE_RATE_CAP := 0.40
const LIFESTEAL_CAP := 0.10
const DROP_RATE_CAP := 1.50


func _init(base_attrs: Dictionary = {}) -> void:
	for attr in GameData.ATTRS:
		attrs[attr] = int(base_attrs.get(attr, 0))


func add_attr(attr: String, amount: int) -> void:
	attrs[attr] += amount


func add_bonus(values: Dictionary) -> void:
	for key: String in values:
		bonus[key] += values[key]


## 換上一組新的卡片加成（傳入每張卡各自的加成）。
func set_card_bonuses(list: Array[Dictionary]) -> void:
	card_bonus = {}
	for values in list:
		for key: String in values:
			card_bonus[key] = card_bonus.get(key, 0.0) + values[key]


## 某一項加成的總和：固定來源加上卡片。
func _b(key: String) -> float:
	return bonus[key] + card_bonus.get(key, 0.0) + potion_bonus.get(key, 0.0) + job_bonus.get(key, 0.0)


func phys_damage() -> float:
	return attrs["strength"] * 0.02 + _b("phys_damage")


func magic_damage() -> float:
	return attrs["intelligence"] * 0.02 + attrs["spirit"] * 0.005 + _b("magic_damage")


func crit_rate() -> float:
	return minf(attrs["agility"] * 0.01 + _b("crit_rate"), CRIT_RATE_CAP)


## 爆擊時的傷害倍率，基礎 2.0（也就是 200%）。
func crit_damage() -> float:
	return minf(2.0 + _b("crit_damage"), CRIT_DAMAGE_CAP)


func attack_speed() -> float:
	return minf(attrs["agility"] * 0.01 + _b("attack_speed"), SPEED_CAP)


func cast_speed() -> float:
	return minf(attrs["intelligence"] * 0.01 + _b("cast_speed"), SPEED_CAP)


func max_hp() -> float:
	return (60.0 + attrs["constitution"] * 10.0 + _b("max_hp")) * (1.0 + _b("max_hp_percent"))


func hp_regen() -> float:
	return 0.2 + attrs["constitution"] * 0.05 + _b("hp_regen")


func defense() -> float:
	return attrs["strength"] * 1.0 + _b("defense")


func magic_defense() -> float:
	return attrs["spirit"] * 1.0 + _b("magic_defense")


func dodge_rate() -> float:
	return minf(attrs["luck"] * 0.01 + _b("dodge_rate"), DODGE_RATE_CAP)


func shield() -> float:
	return _b("shield")


func lifesteal() -> float:
	return minf(_b("lifesteal"), LIFESTEAL_CAP)


func drop_rate() -> float:
	return minf(attrs["luck"] * 0.02 + _b("drop_rate"), DROP_RATE_CAP)


func move_speed_bonus() -> float:
	return _b("move_speed")


## 技能範圍的加成（圓形與扇形的半徑、投射物的寬度）。
func area() -> float:
	return _b("area")


## 拾取範圍的加成。
func pickup_range_bonus() -> float:
	return _b("pickup_range")
