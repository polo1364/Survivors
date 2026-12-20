extends SceneTree
## Headless 驗證全部圖集。使用有畫面的 Godot 並於 -- 後指定輸出目錄可另存示範影格。
const Showcase = preload("res://scripts/fx_showcase.gd")
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, label: String) -> void:
	if not ok:
		failures += 1
		push_error(label)


func _key(code: Key) -> void:
	var event := InputEventKey.new()
	event.keycode = code
	event.pressed = true
	root.push_input(event)
	await process_frame
	await process_frame


# Compare alpha only so a palette swap cannot pass as a new animation.
func _check_silhouette(img: Image, key: String, seen: Dictionary) -> void:
	var mask := BitMap.new()
	mask.create_from_image_alpha(img,0.2)
	var fingerprint := hash(mask.convert_to_image().get_data())
	_check(not seen.has(fingerprint),"%s 與 %s 動畫輪廓相同" % [key,seen.get(fingerprint,"")])
	seen[fingerprint] = key


func _run() -> void:
	change_scene_to_file("res://scenes/field_guide.tscn")
	await scene_changed
	var guide := current_scene
	guide.browse(1,0)
	await _key(KEY_F)
	var preview := guide.get_child(-1) as Showcase
	if preview == null:
		push_error("F 沒有開啟技能特效")
		quit(1)
		return
	_check(preview.size == guide.size and preview._layout.position.x >= 0 and preview._layout.position.y >= 0, "預覽範圍")
	var args := OS.get_cmdline_user_args()
	if not args.is_empty() and DisplayServer.get_name() != "headless":
		await _capture(preview, args[0])
		quit(failures)
		return
	var seen := {}
	var silhouettes := {}
	for i in 45:
		if i==30:
			preview.final_rank = true
			preview.turn(15)
		_check(preview.job == i%15 and preview.advanced == (i >= 15), "職業 %d" % i)
		for j in (16 if preview.final_rank else 13 if preview.advanced else 10):
			preview.choose(j)
			var atlas := preview._sheet
			var key := atlas.resource_path
			if seen.has(key):
				continue
			seen[key] = true
			var img := atlas.get_image()
			_check(img.get_size() == Vector2i(768,576), key)
			var frames := {}
			for k in 12:
				var cell := img.get_region(Rect2i(k%4*192,floori(k/4.0)*192,192,192))
				_check(cell.get_used_rect().has_area(), "%s frame %d" % [key,k])
				frames[hash(cell.get_data())] = true
			_check(frames.size() == 12,key)
			_check_silhouette(img,key,silhouettes)
		preview.turn(1)
	_check(seen.size() == 255, "圖集數")
	var effects := preload("res://assets/sprites/battle/meadow_fx.png").get_image()
	for i in 47:
		var strip := effects.get_region(Rect2i(i%2*1536,floori(i/2.0)*128,1536,128))
		for k in 12:
			_check(strip.get_region(Rect2i(k*128,0,128,128)).get_used_rect().has_area(), "M1 %d frame %d" % [i,k])
		_check_silhouette(strip,"M1 %d"%i,silhouettes)
	for file in ResourceLoader.list_directory("res://assets/sprites/battle/"):
		if not (file.begins_with("canyon_") or file.begins_with("lung_") or file.begins_with("canal_") or file.begins_with("bone_") or file.begins_with("heart_") or file.begins_with("starfx_")) or not file.ends_with(".png"): continue
		var canyon := SpriteLibrary.texture("battle/"+file).get_image()
		_check(canyon.get_size()==Vector2i(768,576),file)
		_check_silhouette(canyon,file,silhouettes)
	_check(silhouettes.size()==563,"七批 255 張玩家圖集與 308 段特效")
	for id in [CardData.BASIC] + CardData.SWORDSMAN_CARDS:
		_check(SkillFx.JOBS[0][SkillFx.slot_for(id)].name == CardData.info(id).name, id)
	await _key(KEY_RIGHT)
	_check(preview.paused and preview.elapsed > 0, "逐格播放")
	await _key(KEY_SPACE)
	_check(not preview.paused, "繼續播放")
	await _key(KEY_ESCAPE)
	_check(guide._layout.visible, "返回圖鑑")
	guide.browse(1,1)
	guide.inspect_entry(14)
	await _key(KEY_F)
	preview = guide.get_child(-1) as Showcase
	_check(preview.advanced and preview.job == 14 and preview.slot == 13, "二轉普攻")
	await _key(KEY_ESCAPE)
	var fx := SkillFx.new()
	root.add_child(fx)
	for i in 100:
		fx.emit("whirl_slash",Vector2(i,0),true)
	_check(fx.bursts.size() == SkillFx.LIMIT, "粒子上限")
	fx._physics_process(1.0)
	_check(fx.bursts.is_empty(), "粒子回收")
	fx.queue_free()
	await _battle()
	print("技能圖集 %d，失敗 %d" % [seen.size(),failures])
	quit(1 if failures else 0)


func _battle() -> void:
	set_meta("basic_attack_off", true)
	set_meta("unlock_all_cards", true)
	change_scene_to_file("res://scenes/main.tscn")
	await scene_changed
	var main := current_scene
	var fx: SkillFx = main.player.effects
	main.enemies.spawning_enabled = false
	main.basic.cast()
	_check(fx.bursts.size() == 1 and not fx.bursts[0].impact,"空揮不產生命中碎屑")
	var dummy: Enemy = main.enemies.spawn_at(main.player.position + Vector2(54,0))
	dummy.hp = 9999
	main.basic.cast()
	_check(fx.bursts.back().impact and fx.bursts.back().origin == dummy.global_position,"命中位置")
	main.acquire_card("sword_wave")
	main.acquire_card("charge")
	main.skills.sword_wave._tick(6.1)
	_check(fx.bursts.back().buff == "charge", "蓄力完成")
	main.skills.sword_wave.cast()
	main.projectiles._physics_process(0.1)
	_check(fx.bursts.back().impact and fx.bursts.back().strength > 1, "蓄力劍氣爆擊")
	paused = true
	var saved_age: float = fx.bursts.back().age
	await physics_frame
	await physics_frame
	_check(fx.bursts.back().age == saved_age, "暫停時粒子凍結")
	paused = false


func _capture(preview: Showcase, dir: String) -> void:
	DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_NO_FOCUS, true)
	var index := 0
	for pair in [[0,1],[0,7],[7,4],[9,1],[24,11],[24,12],[25,12],[26,10],[29,12]]:
		preview.turn(pair[0] - preview.job - int(preview.advanced)*15)
		preview.choose(pair[1])
		preview.toggle_play()
		for f in 36:
			preview.elapsed = f * 0.025
			preview._stage.queue_redraw()
			await RenderingServer.frame_post_draw
			_check(root.get_texture().get_image().save_jpg(dir.path_join("frame%03d.jpg" % index),0.96) == OK,"截圖")
			index += 1
