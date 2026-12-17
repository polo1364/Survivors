extends SceneTree

func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://starter-fixture.json"
	save.reset()
	assert(save.save_file())
	change_scene_to_file("res://scenes/town.tscn")
	await scene_changed
	assert(save.inventory.worn.swordsman.has("武器"))
	for index in Jobs.IDS.size():
		var job: String = Jobs.IDS[index]
		var base: String = Advancement.data.jobs[Advancement.cls(job)].starter
		var fresh := Inventory.new()
		assert(fresh.equip_starter(job))
		assert(fresh.gear.size()==1 and fresh.gear["1"].legacy_base==base)
		current_scene.select_job(index)
		assert(save.load_file() and save.selected_job==job)
		var bag := save.inventory
		var uid: String = bag.worn[job]["武器"]
		assert(bag.gear[uid].legacy_base==base and bag.can_equip(job,uid,"武器"))
		var profile: Dictionary = Advancement.request(save).profile
		assert(profile.equipped.weapon==int(uid) and profile.bag[0].base==base)
		assert(bag.equip_starter(job) and bag.gear.size()==index+1)
	assert(save.inventory.gear.size()==15)
	var old := Inventory.new()
	old.receive([LegacySave.equipment({"base":"iron_sword","q":0})],0)
	assert(old.equip_starter("swordsman") and old.gear.size()==1)
	old.worn.swordsman.erase("武器")
	old.dismantle("1")
	var restored := Inventory.new()
	restored.restore(JSON.parse_string(JSON.stringify(old.snapshot())))
	assert(restored.equip_starter("swordsman") and restored.gear.is_empty())
	for i in Inventory.CAP: old.receive([LegacySave.equipment({"base":"dagger","q":0})],0)
	assert(not old.equip_starter("ranger") and old.reserve.is_empty())
	assert(not old.starters.has("ranger"))
	old.dismantle("2")
	assert(old.equip_starter("ranger"))
	print("starter integration ok: 15 jobs")
	quit()
