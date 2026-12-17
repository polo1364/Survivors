class_name CombatMath
## 戰鬥的計算公式（GDD §3.1、§4.3）。全部是純函式：
## 機率判定的亂數由呼叫端傳入，所以測試時可以給固定的值。


## 技能造成的傷害。同一個乘區的加成先相加再傳進來，乘區之間相乘。
static func skill_damage(
		base_damage: float,
		tier_mult: float,
		damage_bonus: float,
		exclusive_bonus: float = 0.0,
		conditional_bonus: float = 0.0,
		vulnerable: float = 0.0,
		is_crit: bool = false,
		crit_damage: float = 2.0) -> float:
	var damage := base_damage * tier_mult
	damage *= 1.0 + damage_bonus
	damage *= 1.0 + exclusive_bonus
	damage *= 1.0 + conditional_bonus
	damage *= 1.0 + minf(vulnerable, 0.5)
	if is_crit:
		damage *= crit_damage
	return damage


## 機率判定：roll 是 0 到 1 之間的亂數，小於機率就算成功。
static func is_success(chance: float, roll: float) -> bool:
	return roll < chance


## 玩家受到的傷害經過防禦（或魔法防禦）減免後剩多少。
static func damage_after_defense(raw_damage: float, defense: float) -> float:
	return raw_damage * 50.0 / (50.0 + maxf(defense, 0.0))


## 技能的實際冷卻。speed_bonus 是攻擊速度或吟唱速度的加成。
static func cooldown(base_cooldown: float, speed_bonus: float) -> float:
	return base_cooldown / (1.0 + speed_bonus)


## 敵人在某個時間點生成時的生命。
static func enemy_hp(base_hp: float, elapsed_seconds: float) -> float:
	return base_hp * (1.0 + GameData.ENEMY_HP_GROWTH_PER_MINUTE * elapsed_seconds / 60.0)
