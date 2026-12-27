extends "res://tests/hand_catalog.gd"


func run() -> void:
	var hero := Player.new()
	var textures := {}
	var probes := 0
	var only := OS.get_cmdline_user_args()
	for job in Jobs.IDS:
		if only.size() and Advancement.cls(job) not in only: continue
		hero.job_index = Jobs.IDS.find(job)
		for tier in 3:
			for pair in options(job,tier):
				var bag := Inventory.new()
				for i in 2:
					if pair[i].is_empty(): continue
					bag.gear[str(i)] = pair[i]
					assert(bag.equip(job,str(i),LootData.SLOTS[i]))
				for sex in ["m","f"]:
					hero.appearance = sex
					hero.set_rank_art(tier,bag)
					textures[hero.model.main_key] = true
					hero.anim.play("attack",true)
					for n in 8:
						hero.anim.time = (n+0.5)/HeroMotion.RATE.attack
						hero.facing_left = false
						var a := hero.attack_origin()
						if hero.model.shield: assert(hero.attack_origin(true).x<0)
						hero.facing_left = true
						var b := hero.attack_origin()
						assert(a.is_finite() and a.length()<130)
						assert(b.is_equal_approx(Vector2(-a.x,a.y)))
						probes += 2
	print(textures.size()," variants ",probes," attack origins")
	hero.free()
	pane.free()
	surface.free()
	quit()
