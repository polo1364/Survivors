class_name SkillBase
extends Node2D
## 會自己動作的技能卡的共同基底（GDD §4.5）。節點掛在玩家底下。
## 冷卻好了之後，要等 can_cast() 成立（通常是出手距離內有敵人）才會出手，不會空揮。

## 對應 CardData 裡的哪一張卡。
var card_id := ""
## 普通品階的每下傷害與冷卻；沒有傷害的技能維持 0。
var base_damage := 0.0
var base_cooldown := 1.0
var is_magic := false
## 會不會播玩家的攻擊動作（主攻卡才會）。
var plays_attack := true

## 這一局累計造成的傷害，給介面的「本局傷害」用。
var total_damage := 0.0
## 這一局總共施放了幾次。
var cast_count := 0

var player: Player
var enemies: EnemyManager
var projectiles: ProjectileManager
var loadout: Loadout
var rng: RandomNumberGenerator

var reset_cast := false
var cooldown_scale := 1.0
var _cooldown_left := 0.0
## 這一輪冷卻的總長，介面畫冷卻遮罩時用來算比例。
var _cooldown_total := 0.0

## 目前的等級。實際存在 Loadout 裡。
var level: int:
	get:
		return maxi(loadout.level_of(card_id), 1)


## 這張卡升級時累積的某一項強化；沒有就是 0。
func mod(key: String) -> float:
	return loadout.mod(card_id, key)


## 天賦給這張卡的加成；what 見 TalentData.card_bonus。
func talent(what: String) -> float:
	return loadout.talent_bonus(card_id, what)


## 特效的顏色：等級越高顏色越亮眼（每兩級換一種）。
func effect_color() -> Color:
	return GameData.TIER_COLORS[clampi((level - 1) / 2, 0, GameData.MAX_TIER)]


func _physics_process(delta: float) -> void:
	_tick(delta)
	if player.is_dead:
		return
	_cooldown_left = maxf(_cooldown_left - delta, 0.0)
	if _cooldown_left <= 0.0 and can_cast():
		cast()
		_cooldown_total = cooldown_time()
		_cooldown_left = 0.0 if reset_cast else _cooldown_total * cooldown_scale
		reset_cast = false
		cooldown_scale = 1.0


## 介面上顯示的名稱。
func display_name() -> String:
	return CardData.info(card_id)["name"]


## 冷卻還剩幾秒、這一輪冷卻總共幾秒。
func cooldown_left() -> float:
	return _cooldown_left


func cooldown_total() -> float:
	return _cooldown_total


## 每一幀都會呼叫，用來推進特效或內部計時。
func _tick(_delta: float) -> void:
	pass


## 現在該不該出手。
func can_cast() -> bool:
	return false


## 出手一次，回傳命中的敵人數。子類別覆寫 _do_cast。
func cast() -> int:
	cast_count += 1
	if plays_attack:
		player.play_attack()
	if player.effects:
		player.effects.emit(card_id, player.global_position)
	return _do_cast()


func _do_cast() -> int:
	return 0


## 出手之後要等多久。物理技能的冷卻吃攻擊速度，再乘上這張卡累積的冷卻縮減。
func cooldown_time() -> float:
	var speed := player.stats.cast_speed() if is_magic else player.stats.attack_speed()
	return CombatMath.cooldown(base_cooldown, speed) * cooldown_factor()


## 冷卻縮減之後剩下的比例（累積的縮減有上限）。
func cooldown_factor() -> float:
	return (1.0 - minf(mod("cooldown"), CardData.COOLDOWN_CUT_CAP)) * (1.0 - talent("cooldown"))


## 目前每一下的傷害（還沒算目標身上的狀態）。
## 升級抽到的「傷害」強化算在專屬加成的乘區；conditional 是這一下額外的條件增傷。
func damage_per_hit(is_crit: bool, conditional: float = 0.0) -> float:
	return CombatMath.skill_damage(
			base_damage,
			1.0,
			player.stats.magic_damage() if is_magic else player.stats.phys_damage(),
			mod("damage") + talent("damage") + loadout.link_bonus(card_id), conditional, 0.0,
			is_crit,
			player.stats.crit_damage())


## 對一個敵人造成一下傷害。forced_crit 為真時必定爆擊。
func hit(enemy: Enemy, forced_crit: bool = false, conditional: float = 0.0, factor := 1.0, extra_crit := 0.0, fixed := false) -> void:
	if enemy.dying:
		return
	var is_crit := forced_crit or CombatMath.is_success(player.stats.crit_rate() + mod("crit") + extra_crit, rng.randf())
	if fixed:
		is_crit = false
	elif player.combat and player.job_index != 0:
		if player.combat.force_crit(enemy):
			is_crit = true
		conditional += player.combat.on_hit(self, enemy, is_crit)
	var damage := (base_damage * (1.0 + mod("damage") + talent("damage") + loadout.link_bonus(card_id)) if fixed else damage_per_hit(is_crit, conditional)) * factor * (1.0 + enemy.vulnerable)
	# 只計入真正打掉的生命，超過敵人剩餘生命的部分不算。
	var dealt := minf(damage, maxf(enemy.hp, 0.0))
	total_damage += dealt
	player.lifesteal(dealt)
	if dealt > 0 and player.effects:
		player.effects.emit(card_id, enemy.global_position, true, is_crit)
	enemies.damage_enemy(enemy, damage, is_crit)


## 套用「技能範圍」加成之後的長度（半徑、寬度）。
## 被動卡的「技能範圍」與這張卡自己抽到的「範圍」強化都算。
func scaled(length: float) -> float:
	return length * (1.0 + player.stats.area()) * (1.0 + mod("area")) * (1.0 + talent("reach"))
