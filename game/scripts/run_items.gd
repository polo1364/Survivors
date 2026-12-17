class_name RunItems
extends RefCounted
## 局內道具（GDD §6.3）。每次選取增加一份普通效果，品階與技能等級分開。
const SLOTS := 6
const DATA := {
	"longsword": {"name": "長劍", "stat": "phys_damage", "label": "物理傷害", "amount": 0.06},
	"staff": {"name": "法杖", "stat": "magic_damage", "label": "魔法傷害", "amount": 0.06},
	"lens": {"name": "銳眼鏡片", "stat": "crit_rate", "label": "爆擊率", "amount": 0.03},
	"blade": {"name": "短刃", "stat": "crit_damage", "label": "爆擊傷害", "amount": 0.15},
	"gloves": {"name": "疾風手套", "stat": "attack_speed", "label": "攻擊速度", "amount": 0.05},
	"spellbook": {"name": "咒文書", "stat": "cast_speed", "label": "吟唱速度", "amount": 0.05},
	"orb": {"name": "生命寶珠", "stat": "max_hp", "label": "最大生命", "amount": 20.0},
	"regen_ring": {"name": "再生指環", "stat": "hp_regen", "label": "每秒生命回復", "amount": 0.3},
	"plate": {"name": "重甲", "stat": "defense", "label": "防禦", "amount": 4.0},
	"robe": {"name": "法袍", "stat": "magic_defense", "label": "魔法防禦", "amount": 4.0},
	"cloak": {"name": "幻影披風", "stat": "dodge_rate", "label": "迴避率", "amount": 0.02},
	"crest": {"name": "守護聖徽", "stat": "shield", "label": "護盾", "amount": 15.0},
	"fang": {"name": "血牙護符", "stat": "lifesteal", "label": "吸血", "amount": 0.01},
	"coin": {"name": "幸運幣", "stat": "drop_rate", "label": "掉落率", "amount": 0.06},
	"boots": {"name": "疾風靴", "stat": "move_speed", "label": "移動速度", "amount": 0.03},
}

var tiers: Dictionary[String, int] = {}
var gold := 0
var paid_chests := 0


func cost() -> int:
	return 10 + 5 * paid_chests


static func icon(id: String) -> String:
	return "codex/item_%s.png" % id


static func describe(id: String, tier: int) -> String:
	var item: Dictionary = DATA[id]
	var value: float = item.amount * (tier + 1)
	if item.stat in ["max_hp", "hp_regen", "defense", "magic_defense", "shield"]:
		return "%s +%s" % [item.label, String.num(value, 1)]
	return "%s +%d%%" % [item.label, roundi(value * 100)]


func can_take(id: String) -> bool:
	return DATA.has(id) and (tiers[id] < GameData.MAX_TIER if tiers.has(id) else tiers.size() < SLOTS)


func take(id: String, player: Player) -> void:
	if not can_take(id):
		return
	var hp_before := player.stats.max_hp()
	var shield_before := player.stats.shield()
	var item: Dictionary = DATA[id]
	tiers[id] = tiers.get(id, -1) + 1
	player.stats.bonus[item.stat] += item.amount
	player.heal(player.stats.max_hp() - hp_before)
	player.shield += player.stats.shield() - shield_before


func choices(rng: RandomNumberGenerator) -> Array[Dictionary]:
	var pool: Array[String] = []
	for id: String in DATA:
		if can_take(id):
			pool.append(id)
	var result: Array[Dictionary] = []
	for i in 3:
		if pool.is_empty():
			result.append({"type": "heal", "title": "休息", "category": "回復", "tier": -1,
				"subtitle": "回復生命", "icon": "pickup_potion.png", "desc": "回復 30% 最大生命"})
			continue
		var id: String = pool.pop_at(rng.randi_range(0, pool.size() - 1))
		var tier: int = tiers.get(id, -1) + 1
		var subtitle := "取得道具" if tier == 0 else GameData.TIER_NAMES[tier - 1] + " → " + GameData.TIER_NAMES[tier]
		result.append({"type": "item", "id": id, "title": DATA[id].name, "tier": tier,
			"category": GameData.TIER_NAMES[tier], "subtitle": subtitle, "is_new": tier == 0,
			"icon": icon(id), "desc": describe(id, tier)})
	return result
