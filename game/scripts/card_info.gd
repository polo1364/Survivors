class_name CardInfo
## 滑鼠移到技能、被動卡或普攻上時顯示的說明：目前實際的效果與傷害。
## 數字都是當下算出來的，已經包含這一局升級三選一選到的強化、被動卡、屬性與天賦。

## 標題：名稱與等級。
static func title(id: String, loadout: Loadout) -> String:
	return "%s　Lv %d" % [CardData.info(id)["name"], loadout.level_of(id)]


## 副標：流派與定位。
static func subtitle(id: String) -> String:
	var info := CardData.info(id)
	var role := "普攻"
	match info["role"]:
		"main":
			role = "主攻"
		"support":
			role = "輔助"
		"boost":
			role = "強化"
		"ultimate":
			role = "奧義"
		"passive":
			role = "被動"
	return "%s｜%s" % [info["school"], role]


## 內文：目前的效果，一行一項。main 是這一局的主場景（用來拿技能節點、持有的卡與玩家數值）。
static func lines(id: String, main: Node) -> PackedStringArray:
	var loadout: Loadout = main.loadout
	var player: Player = main.player
	var result := PackedStringArray()
	var skill: SkillBase = main.basic if id == CardData.BASIC else main.skills.get(id)

	match id:
		CardData.BASIC:
			result.append("朝最近的敵人揮劍，打到面前扇形裡的敵人" if player.job_index == 0 else "自動攻擊最近的敵人")
			_append_damage(result, skill, player)
			result.append("冷卻 %s 秒　　半徑 %s" % [_seconds(skill.cooldown_time()), _whole((skill as BasicAttack).radius())])
		"whirl_slash":
			result.append("以自己為中心環形揮砍")
			_append_damage(result, skill, player)
			result.append("冷卻 %s 秒　　半徑 %s" % [_seconds(skill.cooldown_time()), _whole((skill as WhirlSlash).radius())])
		"sword_wave":
			var wave := skill as SwordWave
			result.append("朝最近的敵人放出劍氣" + ("，穿透所有敵人" if loadout.has("wave_mastery") else "，打到第一個敵人就消失"))
			_append_damage(result, skill, player)
			result.append("冷卻 %s 秒　　射程 %s" % [_seconds(skill.cooldown_time()), _whole(wave.attack_range())])
			result.append("一次 %d 道　　每道寬 %s" % [wave.shot_count(), _whole(wave.scaled(SwordWave.WIDTH))])
		"shield_bash":
			var bash := skill as ShieldBash
			result.append("朝最近的敵人扇形盾擊，並把敵人擊退")
			_append_damage(result, skill, player)
			result.append("冷卻 %s 秒　　半徑 %s" % [_seconds(skill.cooldown_time()), _whole(bash.radius())])
			result.append("擊退 %s 像素" % _whole(GameData.KNOCKBACK_DISTANCE * (1.0 + bash.mod("knockback"))))
		"war_cry":
			result.append("把周圍的敵人拉到身邊，不造成傷害")
			result.append("每 %s 秒一次　　半徑 %s" % [_seconds(skill.cooldown_time()), _whole((skill as WarCry).radius())])
		"counter_mastery":
			result.append("護盾被打破時，對周圍的敵人造成傷害")
			_append_damage(result, skill, player)
			result.append("半徑 %s" % _whole((skill as CounterMastery).radius()))
		"whirl_mastery":
			var bonus := (WhirlSlash.MASTERY_RADIUS_BONUS + loadout.mod(id, "radius")) * (1.0 + loadout.talent_bonus(id, "effect"))
			result.append("迴旋斬的半徑 +%s%%" % _percent(bonus))
		"wave_mastery":
			var bonus := (SwordWave.MASTERY_RANGE_BONUS + loadout.mod(id, "range")) * (1.0 + loadout.talent_bonus(id, "effect"))
			result.append("劍氣穿透所有敵人")
			result.append("劍氣斬的射程 +%s%%" % _percent(bonus))
		"charge":
			var wave: SwordWave = main.skills.get("sword_wave")
			var interval := wave.charge_interval() if wave != null else SwordWave.CHARGE_INTERVAL
			result.append("每 %s 秒蓄好一次，下一發劍氣斬必定爆擊" % _seconds(interval))
			var power := loadout.mod(id, "power") + loadout.talent_bonus(id, "effect")
			if power > 0.0:
				result.append("蓄好的那一發傷害再 +%s%%" % _percent(power))
		"iron_wall":
			var bonus := CardData.stat_bonus(id, loadout.mods.get(id, {}))
			result.append("護盾 +%s" % _whole(bonus["shield"] * (1.0 + loadout.talent_bonus(id, "effect"))))
			result.append("目前護盾 %d／%d；5 秒沒受傷後每秒回復 20%%" % [ceili(player.shield), roundi(player.stats.shield())])
		_:
			if Jobs.CARDS.has(id):
				result.append(CardData.describe(id))
				if skill:
					_append_damage(result,skill,player)
			if CardData.PASSIVES.has(id):
				result.append(CardData.line_text(id, "boost", 1.0 + loadout.mod(id, "boost")).replace("\n", "　"))

	# 這一局升級時選到的強化，累加之後一項一行。
	var mods: Dictionary = loadout.mods.get(id, {})
	if not mods.is_empty():
		result.append("")
		result.append("已選的強化：")
		for key: String in mods:
			result.append("　" + CardData.line_text(id, key, mods[key]).replace("\n", "　"))
	return result


## 傷害那一行：一般命中與爆擊各是多少，以及目前的爆擊率。
static func _append_damage(result: PackedStringArray, skill: SkillBase, player: Player) -> void:
	var crit_rate := clampf(player.stats.crit_rate() + skill.mod("crit"), 0.0, 1.0)
	result.append("每下傷害 %.1f（爆擊 %.1f，爆擊率 %s%%）" % [skill.damage_per_hit(false), skill.damage_per_hit(true), _percent(crit_rate)])


static func _seconds(value: float) -> String:
	return "%.2f" % value


static func _whole(value: float) -> String:
	return str(roundi(value))


static func _percent(fraction: float) -> String:
	var value := fraction * 100.0
	return str(roundi(value)) if is_equal_approx(value, roundf(value)) else "%.1f" % value
