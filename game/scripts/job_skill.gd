class_name JobSkill
extends BasicAttack
## 每列三個流派，依序為基礎傷害、冷卻、索敵距離。普攻數值為暫定。
const MAIN := [
	[],
	[[8,0.5,92],[45,4,500],[8,0.5,150]],
	[[16,1.3,116],[5,5,100],[22,2.2,350]],
	[[1,0.5,30],[22,3.5,160],[10,1,43]],
	[[18,2.5,110],[15,2,300],[4,8,120]],
	[[28,1.8,300],[6,0.8,86],[12,0.1,400]],
	[[5,0.35,78],[14,1.4,400],[18,2.8,120]],
	[[10,0.9,500],[30,3,600],[15,3,500]],
	[[7,1,300],[25,3,100],[10,1.2,450]],
	[[18,2,450],[3,0.5,110],[10,2.5,400]],
	[[6,7,450],[9,0.8,500],[40,5,450]],
	[[8,6,500],[16,1.6,450],[12,1.5,440]],
	[[6,1.5,430],[14,1.8,430],[5,6,400]],
	[[12,1.2,400],[13,1.4,105],[16,2.2,450]],
	[[4,8,500],[20,2.2,450],[6,0.6,470]]
]
var slot := 0
var reach := 0.0
var ranged := false
var ignores_reset := false


func configure(job: int, index: int) -> void:
	slot = index
	card_id = Jobs.card(job,slot)
	is_magic = job in [9,10,11,12,14] or (job in [4,13] and slot == 7)
	ranged = job in [7,8,9,10,11,12,14]
	if index == 0:
		reach = 400 if ranged else 78
		base_damage = 7 if ranged else 8
		base_cooldown = 0.92 if ranged else 0.72
	else:
		var data: Array = MAIN[job][floori((index-1)/3.0)]
		base_damage = data[0]
		base_cooldown = data[1]
		reach = data[2]


func display_name() -> String:
	return CardData.info(card_id).name


func radius() -> float:
	return scaled(reach)


func can_cast() -> bool:
	match display_name():
		"喚靈","捕獸夾","機槍塔","聖域": return true
		"殘影": return player.combat.distance >= 150
		"鐵蹄": return player.velocity.length() > 0 and enemies.any_in_radius(player.position,radius())
		"冰霜光環": return enemies.any_in_radius(player.position,radius()*(1.5 if player.combat.has_card("暴風雪") else 1.0))
		"大地震擊": return enemies.any_in_radius(player.position,radius()*(1.25 if player.combat.has_card("震地精通") else 1.0))
		"震腳": return enemies.any_in_radius(player.position,radius()*(1.5 if player.combat.has_card("崩山") else 1.0))
		"飛劍": return player.combat.orbit_hit_ready()
		"荊棘甲": return enemies.any_in_radius(player.position,radius()+30*int(player.combat.has_card("荊棘精通")))
	return enemies.any_in_radius(player.position,radius())


func _do_cast() -> int:
	var result := player.combat.attack(self)
	if player.job_index == 9 and player.advanced and slot in [1,7]:
		reset_cast = not ignores_reset and rng.randf() < 0.18
		ignores_reset = reset_cast
	return result
