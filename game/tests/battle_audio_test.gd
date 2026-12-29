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
	# 進化天賦：九招各有音效，同一招播完前不重複，換職業會換一組。
	var heard := 0
	for job in Jobs.IDS.size():
		for index in 9:
			for channel in sound.voices: channel.stop()
			sound.busy_until.clear()
			sound.combat({"casts":[4],"moves":[index],"weapon":"sword","sounds":["impact"]},job)
			var on: Array = sound.voices.filter(func(v): return v.playing)
			assert(on.size()==1 and on[0].stream==sound.skills[index] and on[0].stream.get_length()>0.2)
			sound.combat({"moves":[index]},job)
			assert(sound.voices.filter(func(v): return v.playing).size()==1)
			heard += 1
	for channel in sound.voices: channel.stop()
	sound.busy_until.clear()
	sound.combat({"moves":[0,1,2,3,4,5,6,7,8],"sounds":["boss"]},0)
	assert(sound.voices.filter(func(v): return v.playing).size()<=sound.SKILL_VOICES+1)
	for channel in sound.voices: channel.stop()
	print("Skill audio: ",heard," moves OK")
	# 音樂：換場合才換歌、城鎮輪播不重複、關掉就停、再開接回同一個場合。
	var music := root.get_node("Music")
	GameSettings.music = true
	music.want("stage")
	assert(music.track=="stage" and music.players[music.active].playing)
	music.want("boss")
	assert(music.track=="boss")
	music.want("town")
	var songs := {}
	for i in 4:
		songs[music.track] = true
		music.players[music.active].seek(music.players[music.active].stream.get_length()-1)
		await create_timer(0.4).timeout
	assert(songs.size()==4,str(songs))
	music.toggle()
	assert(music.track=="" and not GameSettings.music)
	music.want("stage")
	assert(music.track=="")
	music.toggle()
	assert(music.track=="stage")
	# 舊設定檔沒有音樂這一項：照原本的聲音開關。
	for on in [true,false]:
		var file := FileAccess.open(GameSettings.path(),FileAccess.WRITE)
		file.store_string(JSON.stringify({"version":1,"sound":on}))
		file.close()
		GameSettings._loaded = false
		GameSettings.ensure_loaded()
		assert(GameSettings.music==on)
	GameSettings.music = true
	GameSettings.save()
	print("Music OK")
	GameSettings.sound = false
	sound.combat({"casts":[0,1,10,14],"weapon":"sword","sounds":["crit","hurt"]},0)
	for channel in sound.voices: assert(not channel.playing)
	print("Battle audio: ",tested," slot mappings and mute OK")
	GameSettings.sound = true
	sound.play("click")
	sound.combat({"casts":[0,1,10,14],"weapon":"sword","sounds":["crit","hurt"]},0)
	var clips: Array = sound.bank.values().map(func(clip: AudioStream): return weakref(clip))
	check_stopped.call_deferred(sound)
	await sound.quit_game()
	assert(clips.all(func(clip: WeakRef): return clip.get_ref()==null))
	print("Audio shutdown OK")


func check_stopped(sound: Node) -> void:
	sound.play("coin")
	assert(sound.bank.is_empty())
	for channel in sound.voices: assert(not channel.playing and channel.stream==null)
