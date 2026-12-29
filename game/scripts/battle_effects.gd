class_name BattleEffects
extends Node2D
## World-space draw commands from the shared skill, status and boss logic.
const FieldFxData = preload("res://scripts/field_fx_data.gd")
const WeaponFxData = preload("res://scripts/weapon_fx_data.gd")
const WEAPONS = preload("res://assets/fields/weapons.png")
# Sheets of the "cell" command, in the order used by tools/battle_moves.js and tools/battle_mobs.js.
const SHEETS = [preload("res://assets/fields/props.png"),preload("res://assets/fields/slashes.png"),preload("res://assets/fields/blasts.png"),preload("res://assets/fields/beams.png"),preload("res://assets/fields/grounds.png"),preload("res://assets/fields/mobs.png"),preload("res://assets/fields/talents.png"),preload("res://assets/fields/wards.png")]
const GROWTH_SHEET := 8   # 進化天賦的圖集，每個職業一張，用到才載入
var growth_sheet: Texture2D
var commands: Array = []
const CRIT_SIZE := 30
var crits := []
var crit_layer := Node2D.new()
var image_cache := {}
var curse_marks := {}
var dense := false
var sheets := {}
var field_art := {}
var hero: Player
var colors := {}
var gradients := {}
var masks := {}
var font: Font
static var filtered := {}
static var disc_texture: ImageTexture


static func disc() -> ImageTexture:
	if not disc_texture:
		var image := Image.create(128,128,false,Image.FORMAT_RGBA8)
		# Soft one pixel rim, so the edge stays smooth at any size.
		for y in 128:
			for x in 128: image.set_pixel(x,y,Color(1,1,1,clampf(64-Vector2(x-63.5,y-63.5).length(),0,1)))
		image.generate_mipmaps()
		disc_texture = ImageTexture.create_from_image(image)
	return disc_texture


# Canvas low-quality smoothing uses bilinear sampling within one mip level.
static func effect_texture(file: String, tex: Texture2D, level: int) -> Texture2D:
	var key := str(file,":",level)
	if filtered.has(key): return filtered[key]
	var img := tex.get_image()
	if img == null: return tex
	if img.is_compressed(): img.decompress()
	for i in level: img.shrink_x2()
	filtered[key] = ImageTexture.create_from_image(img)
	return filtered[key]


func sheet_of(index: int) -> Texture2D:
	if index!=GROWTH_SHEET: return SHEETS[index]
	if not growth_sheet: growth_sheet = load("res://assets/fields/growth_%s.png"%Advancement.data.growth.order[hero.job_index])
	return growth_sheet


func present(frame: Array) -> void:
	commands = frame
	queue_redraw()


func tint(style: String, opacity: float) -> Color:
	var result := Color.WHITE
	if style.begins_with("rgb"):
		var channels := style.get_slice("(",1).trim_suffix(")").split(",")
		if channels.size()>=3:
			result = Color(float(channels[0])/255,float(channels[1])/255,float(channels[2])/255,float(channels[3]) if channels.size()>3 else 1.0)
	else:
		if not colors.has(style): colors[style] = Color.from_string(style,Color.WHITE)
		result = colors[style]
	result.a = clampf(result.a*opacity,0,1)
	return result


func _ready() -> void:
	# Pictures are stored larger than drawn; mipmaps keep their edges smooth.
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var shader := Shader.new()
	shader.code = """shader_type canvas_item;
varying float height;
varying float face;
void vertex(){ height = clamp(-VERTEX.y/22.0,0.0,1.0); face = step(0.99,min(COLOR.r,COLOR.b)); }
void fragment(){
	COLOR.rgb = mix(COLOR.rgb,mix(vec3(1.0,0.77,0.13),vec3(1.0,0.95,0.55),smoothstep(0.1,0.9,height)),face);
}"""
	crit_layer.material = ShaderMaterial.new()
	crit_layer.material.shader = shader
	crit_layer.draw.connect(draw_crits)
	add_child(crit_layer)


func _draw() -> void:
	crits.clear()
	crit_layer.queue_redraw()
	for op in commands:
		match op[0]:
			"image","path","weapon","cell":
				var m: Array = op[1]
				var tx := Transform2D(Vector2(m[0],m[1]),Vector2(m[2],m[3]),Vector2(m[4],m[5]))
				if is_zero_approx(tx.determinant()): continue
				draw_set_transform_matrix(tx)
				if op[0]=="image": image_command(op)
				elif op[0]=="weapon": weapon_command(op)
				elif op[0]=="cell":
					draw_texture_rect_region(sheet_of(int(op[3])),Rect2(op[4][0],op[4][1],op[4][2],op[4][3]),Rect2(op[5][0],op[5][1],op[5][2],op[5][3]),Color(1,1,1,op[2]))
				else: path_command(op)
				draw_set_transform(Vector2.ZERO)
			"field": field_command(op)
			"ring": ring_command(op)
			"dots":
				var shade := tint(op[2],op[3])
				for i in range(0,op[1].size(),3): draw_rect(Rect2(op[1][i],op[1][i+1],op[1][i+2],op[1][i+2]),shade,true,-1,true)
			"bits": burst(self,Vector2(op[1],op[2]),WeaponFxData.BITS[int(op[5])],op[4],op[3],14)
			"curse":
				var stacks := int(op[3])
				if not curse_marks.has(stacks):
					# Drawn four times larger with a soft rim, then scaled down.
					var image := Image.create(stacks*40,56,false,Image.FORMAT_RGBA8)
					for y in 56:
						for x in stacks*40:
							var d := absf(x%40-19.5)+absf(y-27.5)*0.7
							var shade := Color("#b070e0").lerp(Color("#2a1238"),clampf((d-12)/4,0,1))
							image.set_pixel(x,y,Color(shade,clampf((20-d)/3,0,1)))
					image.generate_mipmaps()
					curse_marks[stacks] = ImageTexture.create_from_image(image)
				draw_texture_rect(curse_marks[stacks],Rect2(op[1]-5*stacks,op[2]-7,10*stacks,14),false,Color(1,1,1,op[4]))
			"text":
				var size := int(op[7])
				var text := tr(str(op[3]))
				var half := font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x/2
				var pos := Vector2(op[1]-half,op[2])
				if hero and absf(op[1]-hero.position.x)<48 and absf(op[2]-hero.position.y+35)<49:
					pos.x += maxf(58,half+30) if op[1]>=hero.position.x else -maxf(58,half+30)
				var color := tint(op[4],op[6])
				if op[5]>0: draw_string_outline(font,pos,text,HORIZONTAL_ALIGNMENT_LEFT,-1,size,int(op[5]),color)
				else: draw_string(font,pos,text,HORIZONTAL_ALIGNMENT_LEFT,-1,size,color)
			"crit": crits.append(op)
			"ghost":
				var shade := Color(0.35,0.35,0.35,op[5]) if op[8] else Color(1,1,1,op[5])
				draw_set_transform(Vector2(op[1],op[2]),0,Vector2(-1 if op[4] else 1,1))
				if hero.model.parts:
					hero.model.draw(self,op[6],op[7],Vector2(op[1],op[2]),op[3]/212.0,op[4],shade)
				elif hero.job_art:
					var width: float = op[3]*1.1
					var pose := 2 if op[6]=="attack" else 1 if op[6]=="move" else 0
					draw_texture_rect_region(hero.job_art.atlas,Rect2(-width/2,-width,width,width),Rect2(pose*256,0,256,256),shade)
				else: SpriteLibrary.draw_frame(self,"swordsman",op[6],int(op[7]*10)%3,0,op[3],false,shade)
				draw_set_transform(Vector2.ZERO)


# Critical numbers: bright gold with a slim dark rim and a light bounce. The
# shader shades only the pure white fill, by height above the baseline.
func draw_crits() -> void:
	for op in crits:
		var text := str(op[3]).trim_suffix("!")
		var t: float = op[4]
		var alpha := clampf(2.4*(1.0-float(op[5])),0,1)
		# Snap in small, overshoot, then settle.
		var grow := lerpf(0.85,1.22,smoothstep(0,0.06,t)) if t<0.06 else lerpf(1.22,1.0,smoothstep(0.06,0.18,t))
		var width := font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,CRIT_SIZE).x
		crit_layer.draw_set_transform(Vector2(op[1],op[2]),0,Vector2.ONE*grow)
		var at := Vector2(-width/2,0)
		crit_layer.draw_string_outline(font,at,text,HORIZONTAL_ALIGNMENT_LEFT,-1,CRIT_SIZE,6,Color("#2b1a10",alpha))
		crit_layer.draw_string(font,at,text,HORIZONTAL_ALIGNMENT_LEFT,-1,CRIT_SIZE,Color(1,1,1,alpha))


# Expanding ring in three shades that thins out: x, y, radius, flattening, colour, opacity, width, time 0..1.
func ring_command(op: Array) -> void:
	var base := tint(op[5],op[6])
	var band := clampf(op[7]*0.45,1.5,4.0)
	var shades := [base.lerp(Color(1,1,1,base.a),0.45),base,Color(base.darkened(0.5),base.a)]
	var count := 1 if dense else 3 if op[8]<0.4 else 2 if op[8]<0.75 else 1
	var steps := 72 if op[3]>70 else 40
	for shade in count:
		var points := PackedVector2Array()
		var radius: float = op[3]-shade*band
		if radius<=band: return
		for i in steps+1:
			points.append(Vector2(op[1],op[2])+Vector2.from_angle(TAU*i/steps)*Vector2(radius,radius*op[4]))
		draw_polyline(points,shades[1 if dense else shade],band+0.6,true)


# One flying weapon, tip toward local +x, shedding a few square bits.
func weapon_command(op: Array) -> void:
	var cell := int(op[3])
	var size: float = op[4]
	var alpha: float = op[2]
	var shades: Array = WeaponFxData.BITS[cell]
	var step := int(op[7]*20)
	for i in range(1,0 if op[6]==0 else 3 if dense else 7):
		var roll := hash(Vector3i(step-i,i,cell))
		if roll%7<i*0.45: continue
		var spread := (roll/7%7-3)*size*0.018
		var spot := Vector2(-size*0.3-i*size*0.13,spread*(1+i*0.3))
		if op[6]==2: spot = Vector2.from_angle(-i*0.3)*(size*0.44+spread)
		var edge := 3.0 if i<4 else 2.0
		draw_rect(Rect2(spot,Vector2(edge,edge)),Color(shades[0 if i<3 else 1 if i<5 else 2],alpha),true,-1,true)
	var full := size*160.0/144.0
	draw_texture_rect_region(WEAPONS,Rect2(-full/2,-full/2,full,full),Rect2(cell%8*160,cell/8*160,160,160),Color(1,1,1,alpha))


# Square bits thrown out where a flying weapon lands. t runs from 0 to 1.
static func burst(canvas: CanvasItem, pos: Vector2, shades: Array, t: float, radius: float, count: int) -> void:
	if t<0 or t>=1: return
	var edge := maxf(1,roundf(3*(1-t)+1))
	for i in count:
		var roll := hash(Vector3i(int(pos.x),int(pos.y),i))
		var dir := Vector2.from_angle(TAU*i/count+roll%100*0.01)
		var spot := pos+dir*Vector2(1,0.8)*radius*(1-(1-t)*(1-t))*(0.6+roll/100%50*0.01)+Vector2(0,t*t*8)
		canvas.draw_rect(Rect2(spot,Vector2(edge,edge)),shades[0 if t<0.3 else 1 if t<0.65 else 2],true,-1,true)


# Ground field: a pixel ring at the real radius with small props standing on it.
func field_command(op: Array) -> void:
	if not hero: return
	var job := hero.job_index
	if not field_art.has(job): field_art[job] = load("res://assets/fields/%d.png"%job)
	var art: Texture2D = field_art[job]
	var center := Vector2(op[1],op[2])
	var axes := Vector2(op[3],op[3]*0.72)
	var opened: float = op[4]
	var time: float = op[5]
	if opened<=0: return
	var steps := maxi(2,int(112*opened))
	var sweep := fposmod(time*3.6,TAU)
	for line in FieldFxData.LINES[job]:
		var points := PackedVector2Array()
		var shades := PackedColorArray()
		var base := Color(line[1])
		for i in steps+1:
			var angle := TAU*opened*i/steps
			var spot := Vector2(cos(angle),sin(angle))
			points.append(center+spot*(axes+Vector2.ONE*float(line[0])))
			shades.append(base.lerp(Color.WHITE,0.3*maxf(0,1-fposmod(sweep-angle,TAU)/0.6)))
		draw_polyline_colors(points,shades,1.5,true)
	var stamp := func(cell: int, pos: Vector2, size: float, foot: bool, rise: float) -> void:
		if rise<=0: return
		var rect := Rect2(pos-Vector2(size/2,size*rise if foot else size/2),Vector2(size,size*rise))
		draw_texture_rect_region(art,rect,Rect2(cell*192,0,192,192*rise))
	if opened>=0.9:
		for i in 4:
			stamp.call(2+i,center+[Vector2.DOWN,Vector2.UP,Vector2.LEFT,Vector2.RIGHT][i]*axes,96,false,1.0)
			if job in [2,3,11]:
				stamp.call(6,center+Vector2(0.4*(1 if i%2 else -1),0.917*(1 if i>1 else -1))*axes,96,false,1.0)
	for i in 4:
		var side := Vector2(1 if i%2 else -1,1 if i>1 else -1)
		# Props come out of the ground one after another.
		var rise := clampf(opened*1.6-i*0.2,0,1)
		var bob := roundf(2*sin(time*5+i*1.6)) if job in [6,8,12] and rise>=1 else 0.0
		stamp.call(0 if i in [0,3] else 1,center+side*Vector2(0.75,0.661)*axes+Vector2(0,14+bob),96,true,rise)


func image_command(op: Array) -> void:
	var file: String = op[3]
	if not image_cache.has(file) and (file!=file.get_file() or (not file.ends_with(".webp") and file!="meadow_fx.png" and not ((file.begins_with("canyon_") or file.begins_with("lung_") or file.begins_with("canal_") or file.begins_with("bone_") or file.begins_with("heart_") or file.begins_with("starfx_")) and file.ends_with(".png")))): return
	if op.size()>=10 and hero:
		var slot := int(op[8])
		var frame := int(op[9])
		if not sheets.has(slot): sheets[slot] = SkillFx.sheet(hero.job_index,slot)
		var r: Array = op[4]
		var src := Rect2(frame%4*192,frame/4*192,192,192)
		if op.size()>10: src = Rect2(src.position+Vector2(op[10][0],op[10][1]),Vector2(op[10][2],op[10][3]))
		var art: Texture2D = sheets[slot]
		var shrink := src.size.x/maxf(0.001,r[2]*Vector2(op[1][0],op[1][1]).length())
		if shrink>=2:
			var level := mini(5,floori(log(shrink)/log(2)))
			var whole := art.get_size()
			art = effect_texture("skill%d_%d"%[hero.job_index,slot],art,level)
			var fit := art.get_size()/whole
			src = Rect2(src.position*fit,src.size*fit)
		draw_texture_rect_region(art,Rect2(r[0],r[1],r[2],r[3]),src,Color(1,1,1,op[2]))
		return
	if not image_cache.has(file):
		image_cache[file] = SpriteLibrary.texture("battle/"+file)
	var tex: Texture2D = image_cache[file]
	if tex==null: return
	var args: Array = op[4]
	var offset := args.size()-4
	var rect := Rect2(args[offset],args[offset+1],args[offset+2],args[offset+3])
	if not rect.has_area(): return
	var source := Rect2(args[0],args[1],args[2],args[3]) if offset==4 else Rect2(Vector2.ZERO,tex.get_size())
	if op[5]!=null:
		var clip: Array = op[5]
		if clip[0] is Array:
			for circle in clip:
				var vertices := PackedVector2Array()
				var uv := PackedVector2Array()
				for j in 40:
					var p: Vector2 = Vector2(circle[0],circle[1])+Vector2.from_angle(j*TAU/40)*circle[2]
					vertices.append(p)
					uv.append((source.position+(p-rect.position)*source.size/rect.size)/tex.get_size())
				draw_colored_polygon(vertices,Color(1,1,1,op[2]),uv,tex)
			return
		var visible_part := rect.intersection(Rect2(clip[0],clip[1],clip[2],clip[3]))
		if not visible_part.has_area(): return
		source.position += (visible_part.position-rect.position)*source.size/rect.size
		source.size *= visible_part.size/rect.size
		rect = visible_part
	if op[6]>0 and not dense:
		var scale_factor := maxf(0.001,Vector2(op[1][0],op[1][1]).length())
		var sigma: float = op[6]*0.5/scale_factor
		var pad := Vector2.ONE*sigma*3
		var mask := shadow_mask(tex,source,rect.size,sigma)
		draw_texture_rect(mask,Rect2(rect.position-pad,rect.size+pad*2),false,tint(op[7],op[2]))
	if offset==0 and (file.begins_with("fx_") or file.begins_with("star_") or file.begins_with("icon_") or file.begins_with("wpn_")):
		var ratio := source.size.x/(rect.size.x*maxf(0.001,Vector2(op[1][0],op[1][1]).length()))
		if ratio>=2:
			var level := mini(5,floori(log(ratio)/log(2)))
			var original := tex.get_size()
			tex = effect_texture(file,tex,level)
			source = Rect2(source.position*tex.get_size()/original,source.size*tex.get_size()/original)
	draw_texture_rect_region(tex,rect,source,Color(1,1,1,clampf(op[2],0,1)))


func path_command(op: Array) -> void:
	var width: float = op[4]
	var path: Array = op[5]
	var style: Variant = op[3]
	if style is Dictionary:
		gradient_fill(style,op[2],path)
		return
	if not style is String: return
	var color := tint(style,op[2])
	if color.a<=0: return
	var points := PackedVector2Array()
	if path[0] is String and path[0]=="arc":
		var center := Vector2(path[1],path[2])
		var radii := Vector2(path[3],path[4])
		if radii.x<=0 or radii.y<=0 or is_zero_approx(path[7]): return
		# Avoid triangulation and per-vertex round caps in crowds.
		if dense and op[6]==0:
			if width>0:
				var segments := 36 if radii.x>50 else 18
				for i in segments+1:
					points.append(center+(Vector2.from_angle(path[6]+path[7]*i/segments)*radii).rotated(path[5]))
				draw_polyline(points,color,width,true)
				return
			if absf(path[7])>=TAU-0.0001 and is_zero_approx(path[5]):
				draw_texture_rect(disc(),Rect2(center-radii,radii*2),false,color)
				return
		if radii.x==radii.y and (width==0 or op[6]==0):
			if absf(path[7])>=TAU-0.0001 and op.size()>8 and op[7]>0:
				var sigma: float = op[7]*0.5
				var radius := radii.x
				var extent := radius+width*0.5+3*sigma
				var key := str("circle:",roundi(radius*2),":",width,":",sigma)
				if not masks.has(key):
					var side := ceili(extent*6/sigma)
					var pixels := PackedFloat32Array()
					pixels.resize(side*side)
					for y in side:
						for x in side:
							var d := (Vector2(x+0.5,y+0.5)*2/side-Vector2.ONE).length()*extent-radius
							if width>0: d = absf(d)-width*0.5
							pixels[y*side+x] = clampf(0.5-d*3/sigma,0,1)
					blur_mask(key,pixels,side,side)
				draw_texture_rect(masks[key],Rect2(center-Vector2.ONE*extent,Vector2.ONE*extent*2),false,tint(op[8],color.a))
			if absf(path[7])>=TAU-0.0001:
				draw_circle(center,radii.x,color,width==0,-1.0 if width==0 else width,true)
				return
			if width>0:
				draw_arc(center,radii.x,path[6],path[6]+path[7],42,color,width,true)
				return
		# Ellipses use short dash segments. Submit them together instead of one call per dash.
		if width>0 and op[6]>0 and is_zero_approx(path[5]) and absf(path[7])>=TAU-0.0001:
			var count := clampi(roundi(PI*(radii.x+radii.y)/(2*op[6])),8,72)
			for i in count:
				points.append(center+Vector2.from_angle(TAU*i/count)*radii)
				points.append(center+Vector2.from_angle(TAU*(i+0.5)/count)*radii)
			draw_multiline(points,color,width,true)
			return
		for i in 49:
			points.append(center+(Vector2.from_angle(path[6]+path[7]*i/48.0)*radii).rotated(path[5]))
	else:
		for i in range(0,path.size()-1,2): points.append(Vector2(path[i],path[i+1]))
	if width>0:
		if dense and op[6]==0 and points.size()>=2:
			if op[7]>0: draw_polyline(points,tint(op[8],color.a*0.36),width+5,true)
			draw_polyline(points,color,width,true)
			return
		var rounded: bool = op.size()>9 and op[9]
		if op.size()>8 and op[7]>0:
			line_shadow(points,width,op[7]*0.5,tint(op[8],color.a))
		if rounded and op[6]==0 and op[7]>0:
			for i in range(1,points.size()): draw_line(points[i-1],points[i],color,width,true)
			for p in points: draw_circle(p,width/2,color,true,-1,true)
			return
		if rounded and op[6]==0:
			for p in points: draw_circle(p,width/2,color,true,-1.0,true)
		if op[6]>0:
			var distance := 0.0
			for i in range(1,points.size()):
				var length := points[i-1].distance_to(points[i])
				if length>=op[6]*2: draw_dashed_line(points[i-1],points[i],color,width,op[6],true,true)
				elif int(distance/op[6])%2==0: draw_line(points[i-1],points[i],color,width,true)
				distance += length
		else: draw_polyline(points,color,width,true)
	elif points.size()>=3:
		if points[0].is_equal_approx(points[-1]): points.resize(points.size()-1)
		if points.size()>=3 and not Geometry2D.triangulate_polygon(points).is_empty():
			if points.size()==4: draw_colored_polygon(points,color)
			else: UiStyle.smooth_polygon(self,points,color)


# Battle gradients use concentric circles or a vertical beam. Keep the gradient
# fixed in local space while the beam's painted rectangle shrinks.
func gradient_fill(style: Dictionary, opacity: float, path: Array) -> void:
	var args: Array = style.args
	if style.stops.is_empty(): return
	var radial := args.size()==6
	var inner: float = args[2]/args[5] if radial and args[5]>0 else 0
	var key := str(style.stops,":",inner,":",radial)
	if not gradients.has(key):
		var gradient := Gradient.new()
		gradient.offsets = PackedFloat32Array(style.stops.map(func(stop): return lerpf(inner,1,stop[0])))
		gradient.colors = PackedColorArray(style.stops.map(func(stop): return tint(stop[1],1)))
		var tex := GradientTexture2D.new()
		tex.width = 256 if radial else 2
		tex.height = 256
		tex.fill = GradientTexture2D.FILL_RADIAL if radial else GradientTexture2D.FILL_LINEAR
		tex.fill_from = Vector2(0.5,0.5) if radial else Vector2.ZERO
		tex.fill_to = Vector2(1,0.5) if radial else Vector2.DOWN
		tex.gradient = gradient
		if gradients.size()>=64: gradients.erase(gradients.keys()[0])
		gradients[key] = tex
	var texture: Texture2D = gradients[key]
	var mod := Color(1,1,1,opacity)
	if radial:
		var r: float = args[5]
		if r<=0: return
		var center := Vector2(args[3],args[4])
		var pts := PackedVector2Array()
		var uv := PackedVector2Array()
		for i in 80:
			var v := Vector2.from_angle(i*TAU/80)
			pts.append(center+v*r)
			uv.append(Vector2.ONE*0.5+v*0.5)
		draw_colored_polygon(pts,mod,uv,texture)
	elif path.size()>=8 and args[3]!=args[1]:
		var rect := Rect2(path[0],path[1],path[2]-path[0],path[5]-path[1])
		var k: float = 256.0/(args[3]-args[1])
		draw_texture_rect_region(texture,rect,Rect2(0,(path[1]-args[1])*k,2,rect.size.y*k),mod)


# Rasterize a single stroke mask so overlapping segments and end caps share
# one shadow. The lightning geometry stays fixed while its opacity fades.
func line_shadow(points: PackedVector2Array, width: float, sigma: float, color: Color) -> void:
	if points.size()<2: return
	var bounds := Rect2(points[0],Vector2.ZERO)
	for p in points: bounds = bounds.expand(p)
	bounds = bounds.grow(3*sigma+width/2)
	var step := sigma/3.0
	var size := Vector2i((bounds.size/step).ceil())
	if size.x*size.y>65536: return
	var key := str("line:",points,":",width,":",sigma)
	if not masks.has(key):
		var pixels := PackedFloat32Array()
		pixels.resize(size.x*size.y)
		var radius := width/(step*2)
		for i in range(1,points.size()):
			var a := (points[i-1]-bounds.position)/step
			var b := (points[i]-bounds.position)/step
			var box := Rect2(a,b-a).abs().grow(radius+1)
			for y in range(floori(box.position.y),ceili(box.end.y)):
				for x in range(floori(box.position.x),ceili(box.end.x)):
					var p := Vector2(x+0.5,y+0.5)
					var dist := p.distance_to(Geometry2D.get_closest_point_to_segment(p,a,b))
					var index := y*size.x+x
					pixels[index] = maxf(pixels[index],clampf(radius+0.5-dist,0,1))
		blur_mask(key,pixels,size.x,size.y)
	draw_texture_rect(masks[key],Rect2(bounds.position,Vector2(size)*step),false,color)


# Canvas shadowBlur uses half the blur value as sigma. Blur only the alpha
# channel, then tint at draw time. Three box passes approximate the Gaussian.
func shadow_mask(tex: Texture2D, source: Rect2, extent: Vector2, sigma: float) -> Texture2D:
	var size := Vector2i((extent*3.0/sigma).round().clamp(Vector2.ONE,Vector2.ONE*128))
	var key := str(tex.get_instance_id(),source,size)
	if masks.has(key): return masks[key]
	var img := tex.get_image()
	if img.is_compressed(): img.decompress()
	img = img.get_region(Rect2i(source))
	img.resize(size.x,size.y,Image.INTERPOLATE_LANCZOS)
	var w := size.x+18
	var h := size.y+18
	var alpha := PackedFloat32Array()
	alpha.resize(w*h)
	for y in size.y:
		for x in size.x: alpha[(y+9)*w+x+9] = img.get_pixel(x,y).a
	return blur_mask(key,alpha,w,h)


func blur_mask(key: String, alpha: PackedFloat32Array, w: int, h: int) -> Texture2D:
	for radius in [2,2,3]:
		for axis in [1,w]:
			var next := PackedFloat32Array()
			next.resize(w*h)
			var length := w if axis==1 else h
			for row in (h if axis==1 else w):
				var start := row*w if axis==1 else row
				var sum := 0.0
				for i in range(-radius,length):
					if i+radius<length: sum += alpha[start+(i+radius)*axis]
					if i>radius: sum -= alpha[start+(i-radius-1)*axis]
					if i>=0: next[start+i*axis] = sum/(2*radius+1)
			alpha = next
	var mask := Image.create(w,h,false,Image.FORMAT_RGBA8)
	for y in h:
		for x in w: mask.set_pixel(x,y,Color(1,1,1,alpha[y*w+x]))
	if masks.size()>=96: masks.erase(masks.keys()[0])
	masks[key] = ImageTexture.create_from_image(mask)
	return masks[key]
