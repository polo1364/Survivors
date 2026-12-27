class_name BattleTerrain
extends Node2D
## The original buildMap() exports the same positions, mirrors and ellipse bases for all six skins.
signal scenery_changed

static var layout: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://locales/terrain.json"))
var solids := {}
var stage := 1
var last_cell := Vector2i(999,999)
var visible_range := Vector2i.ZERO
var last_target: Variant
var stalled := 0.0
var closest := INF
var floor_art := Node2D.new()
var tall_art: Array[Sprite2D] = []


func _init(number: int = 1) -> void:
	stage = number
	y_sort_enabled = true
	floor_art.z_index = -7
	add_child(floor_art)
	floor_art.draw.connect(draw_floor)
	for key: String in layout.cells:
		var parts := key.split(",")
		var index := Vector2i(int(parts[0]),int(parts[1]))
		for prop in layout.cells[key].props:
			if prop.has("col"):
				var c: Dictionary = prop.col
				solids.get_or_add(index,[]).append(Rect2(c.x,c.y,c.rx,c.ry))


func cell(pos: Vector2) -> Vector2i:
	return Vector2i((pos/float(layout.size)).floor())


func resolve(pos: Vector2, radius: float, direction := Vector2.ZERO, passes := 1, player: Player = null) -> Vector2:
	for pass_index in passes:
		var center := cell(pos)
		for y in range(center.y-1,center.y+2):
			for x in range(center.x-1,center.x+2):
				var key := Vector2i(x,y)
				if not solids.has(key): continue
				for base: Rect2 in solids[key]:
					var axes := base.size+Vector2.ONE*radius
					var delta := pos-base.position
					if absf(delta.x)>=axes.x or absf(delta.y)>=axes.y: continue
					var normal := Vector2.ZERO
					for i in 4:
						var unit := (pos-base.position)/axes
						var distance := unit.length()
						if distance>=1.0: break
						if distance<0.001:
							pos.y = base.position.y+axes.y
							normal = Vector2.DOWN
							break
						var gradient := unit/axes
						normal = gradient.normalized()
						pos += normal*((1.0-distance)*distance/gradient.length()+0.15)
					if normal==Vector2.ZERO: continue
					if direction!=Vector2.ZERO:
						var tangent := Vector2(-normal.y,normal.x)
						var along := direction.dot(tangent)
						if absf(along)<0.3: pos += tangent*(1.6 if along>=0 else -1.6)
					if player and player.move_target!=null:
						var target: Vector2 = player.move_target
						if ((target-base.position)/(axes+Vector2.ONE*6)).length()<1.0: player.clear_move_target()
	return pos


func chest_position(origin: Vector2) -> Vector2:
	var spot := resolve(origin,30,Vector2.ZERO,2)
	if maxf(absf(spot.x),absf(spot.y))<=3176 and resolve(spot,30).is_equal_approx(spot): return spot
	# The bottom row of spines can push a chest right through the arena boundary.
	for radius in range(10,401,10):
		for i in 16:
			var candidate := origin+Vector2.from_angle(i*TAU/16)*radius
			if maxf(absf(candidate.x),absf(candidate.y))<=3176 and resolve(candidate,30).is_equal_approx(candidate): return candidate
	return origin.clamp(Vector2.ONE*-3176,Vector2.ONE*3176)


func move_player(p: Player, direction: Vector2, dt: float) -> void:
	p.position = resolve(p.position,12.0,direction,2,p).clamp(Vector2.ONE*-3198,Vector2.ONE*3198)
	if p.move_target!=last_target:
		last_target = p.move_target
		closest = INF
		stalled = 0.0
	if p.move_target==null: return
	var distance := p.position.distance_to(p.move_target)
	if distance<closest-4:
		stalled = 0
		closest = distance
	else:
		stalled += dt
		if stalled>=1.2: p.clear_move_target()


func _process(_dt: float) -> void:
	var camera := get_viewport().get_camera_2d()
	if not camera: return
	prepare(camera.get_screen_center_position(),camera.zoom)


func prepare(focus: Vector2, zoom: Vector2) -> void:
	var center := cell(focus)
	var span := Vector2i((get_viewport_rect().size/zoom/(2.0*layout.size)).ceil())+Vector2i.ONE
	if last_cell!=center or visible_range!=span:
		last_cell = center
		visible_range = span
		floor_art.queue_redraw()
		update_scenery()
		scenery_changed.emit()


func texture_for(file: String) -> Texture2D:
	return SpriteLibrary.texture("battle/"+(file if stage==1 else file.replace("map_","map%d_"%stage)))


func paint(file: String, p: Dictionary, size: float, alpha: float) -> void:
	var image := texture_for(file)
	if not image: return
	floor_art.draw_set_transform(Vector2(p.x,p.y),0,Vector2(-1 if p.flip else 1,1))
	floor_art.draw_texture_rect(image,Rect2(-size/2,-size/2,size,size),false,Color(1,1,1,alpha))


func visible_cells() -> Array:
	var cells := []
	for y in range(last_cell.y-visible_range.y,last_cell.y+visible_range.y+1):
		for x in range(last_cell.x-visible_range.x,last_cell.x+visible_range.x+1):
			var key := "%d,%d"%[x,y]
			if layout.cells.has(key): cells.append(layout.cells[key])
	return cells


func draw_floor() -> void:
	var cells := visible_cells()
	var items := []
	for area in cells:
		for d in area.decals: items.append([layout.decals[d.kind],d,d.size,0.9])
	for area in cells:
		for p in area.props:
			var def: Dictionary = layout.props[p.kind]
			if def.get("flat",false): items.append([def.file,p,def.h*p.s,1.0])
	# Quads only share a draw call when the same texture is drawn back to back.
	# Draw one texture at a time, holding back any piece that overlaps something
	# still waiting, so every overlap keeps its original order.
	var left := range(items.size())
	while not left.is_empty():
		var file: String = items[left[0]][0]
		var waiting: Array[Rect2] = []
		var rest := []
		for i in left:
			var item: Array = items[i]
			var area := Rect2(item[1].x-item[2]/2.0,item[1].y-item[2]/2.0,item[2],item[2])
			var held: bool = item[0]!=file
			if not held:
				for other in waiting:
					if other.intersects(area):
						held = true
						break
			if held:
				waiting.append(area)
				rest.append(i)
			else:
				paint(item[0],item[1],item[2],item[3])
		left = rest


func update_scenery() -> void:
	var used := 0
	for area in visible_cells():
		for p in area.props:
			var def: Dictionary = layout.props[p.kind]
			if def.get("flat",false): continue
			if used==tall_art.size():
				var node := Sprite2D.new()
				var shade := Node2D.new()
				shade.show_behind_parent = true
				shade.draw.connect(prop_shadow.bind(node,shade))
				node.add_child(shade)
				add_child(node)
				tall_art.append(node)
			var sprite := tall_art[used]
			used += 1
			sprite.texture = texture_for(def.file)
			sprite.visible = sprite.texture!=null
			if not sprite.visible: continue
			sprite.position = Vector2(p.x,p.y)
			sprite.flip_h = p.flip
			sprite.get_child(0).queue_redraw()
			sprite.scale = Vector2.ONE*def.h*p.s/sprite.texture.get_size()
			sprite.offset.y = -0.44*sprite.texture.get_height()
	for i in range(used,tall_art.size()): tall_art[i].hide()


func prop_shadow(sprite: Sprite2D, shade: Node2D) -> void:
	if not sprite.texture: return
	var dimensions := sprite.texture.get_size()
	shade.draw_set_transform(Vector2.ZERO,0,Vector2(1,0.45*dimensions.y/dimensions.x))
	shade.draw_circle(Vector2.ZERO,dimensions.x*0.28,Color(15/255.0,25/255.0,10/255.0,0.35),true,-1.0,true)
	shade.draw_set_transform(Vector2.ZERO)
