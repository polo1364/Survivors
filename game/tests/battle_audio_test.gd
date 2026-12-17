extends SceneTree

func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var sound := root.get_node("Sounds")
	GameSettings.sound = true
	var tested := 0
	for job in Jobs.IDS.size():
		var cls := Advancement.cls(Jobs.IDS[job])
		var starter: String = Advancement.data.jobs[cls].starter
		var weapon: String = Advancement.data.weaponTypes[starter]
		assert(sound.WEAPONS.has(weapon))
		for slot in 17:
			sound.combat({"casts":[slot],"weapon":weapon},job)
			var voice: AudioStreamPlayer = sound.voices[0]
			assert(voice.playing and voice.stream.get_length()>0.04)
			for channel in sound.voices: channel.stop()
			tested += 1
	GameSettings.sound = false
	sound.combat({"casts":[0,1,10,14],"weapon":"sword","sounds":["crit","hurt"]},0)
	for channel in sound.voices: assert(not channel.playing)
	print("Battle audio: ",tested," slot mappings and mute OK")
	await create_timer(0.4).timeout
	quit()
