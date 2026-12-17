extends SceneTree
## Original rank II / III animation timelines. Each row follows Jobs.IDS.
## Three ultimates, then three final-rank abilities. No bitmap inputs.
const THEMES := [
	["cyclone","cross","shield","tornado","swordfall","blades"],
	["echo","flash","rain","storm","rift","dance"],
	["blood","spin","quake","sacrifice","axe","rage"],
	["lance","aftershock","stomp","thorns","maul","fort"],
	["nova","hammers","sanctuary","judgement","hammer","dawn"],
	["stab","venom","shadows","burial","fangs","eclipse"],
	["flurry","chi","rupture","comets","ocean","aura"],
	["volley","pierce","barrage","wind","sunbeam","stars"],
	["shuriken","mines","coins","hooks","blast","smoke"],
	["meteor","snow","lightning","inferno","thunder","ice"],
	["freeze","haste","void","prison","stream","slow"],
	["giant","bones","plague","march","bonefall","grave"],
	["curse","spirits","swamp","seals","gate","hex"],
	["dual","chain","tomb","aurora","elements","barrier"],
	["cannon","cluster","swarm","rail","bombs","field"]
]
const SLOTS := [10,11,12,14,15,16]
var job := 0
var branch := 0
var canvas := Node2D.new()
var core: Color
var edge: Color
var light: Color
var t: float
var power: float


func _initialize() -> void:
	run.call_deferred()


func slots() -> Array:
	return SLOTS


func run() -> void:
	var targets := slots()
	var pane := SubViewport.new()
	pane.size = Vector2i(768,576)
	pane.transparent_bg = true
	pane.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(pane)
	pane.add_child(canvas)
	canvas.draw.connect(paint)
	for j in Jobs.IDS.size():
		job = j
		for i in targets.size():
			branch = i
			canvas.queue_redraw()
			await RenderingServer.frame_post_draw
			var sheet := pane.get_texture().get_image()
			if sheet.save_png("res://assets/skill_fx/%d_%d.png"%[j,targets[i]])!=OK:
				quit(1)
				return
	print("Baked ",targets.size()*Jobs.IDS.size()," skill sheets")
	quit()


func stroke(points: PackedVector2Array, width := 3.0) -> void:
	canvas.draw_polyline(points,Color(edge,edge.a*0.32),width*3.1,true)
	canvas.draw_polyline(points,core,width*1.8,true)
	canvas.draw_polyline(points,light,width,true)


func ring(pos: Vector2, radius: float, sides: int, phase: float, squash := 1.0) -> void:
	var points := PackedVector2Array()
	for i in sides+1:
		points.append(pos+Vector2.from_angle(phase+TAU*i/sides)*radius*Vector2(1,squash))
	stroke(points,1.3)


func shard(pos: Vector2, angle: float, length: float, width: float) -> void:
	var d := Vector2.from_angle(angle)
	var w := d.orthogonal()*width
	var tip := pos+d*length
	var tail := pos-d*length
	canvas.draw_colored_polygon([tip,pos+w,tail,pos-w],core)
	canvas.draw_colored_polygon([tip,pos+w*0.64,tail],light)
	canvas.draw_line(pos-w,tip,edge,1.5,true)


func sweep(radius: float, angle: float, span: float, y := 1.0, offset := 0.0) -> void:
	var prev := Vector2.from_angle(angle)*radius*Vector2(1,y)
	for i in range(1,25):
		var u := i/24.0
		var at := Vector2.from_angle(angle+u*span)*radius*Vector2(1,y)
		var shift := Vector2(0,offset)
		var w := sin(PI*u)*power
		canvas.draw_line(prev+shift,at+shift,core,1+13*w,true)
		canvas.draw_line(prev*1.05+shift,at*1.05+shift,light,0.7+5*w,true)
		prev = at


func motif(key: String) -> void:
	var turn := t*TAU
	var r := 18+50*power
	var tier := branch>=3
	match key:
		"cyclone","spin","tornado","dance","storm","hooks","elements","aurora","dual","echo","fangs":
			var layers: int = {"cyclone":3,"spin":5,"tornado":6,"dance":4,"storm":8,"hooks":3,"elements":5,"aurora":3,"dual":2,"echo":3,"fangs":4}[key]
			for i in layers:
				var a := turn*(1.4 if tier else 1.0)+TAU*i/layers
				var band := key in ["tornado","echo","aurora"]
				var rise := (i-(layers-1)*0.5)*18 if band else 0.0
				var rad := r*(0.45+0.1*i) if key=="tornado" else r-4*(i%3)
				if key in ["dual","elements","aurora"]: core = Color.from_hsv(fmod(core.h+0.29,1),0.78,1,power)
				sweep(rad,a,4.1 if band else 2.65,0.32 if band else 1.0,rise)
				if key in ["hooks","fangs","storm","dance"]:
					shard(Vector2.from_angle(a)*rad,a+1.8,17,5)
		"cross","flash","rift","stab","pierce","wind","sunbeam","cannon","rail","stream","lance","chi":
			var count := 2 if key=="cross" else 1
			for i in count:
				var d := Vector2.from_angle(-0.76+PI/2*i if count==2 else -0.34 if key in ["flash","rift","stab"] else 0.0)
				var at := d*(t*103-48)
				stroke([-d*74,at+d*24],8.0 if tier else 4.0)
				shard(at,d.angle(),35,11)
				if key in ["cannon","chi","stream"]: ring(at,8+16*power,32,turn)
				if key in ["wind","flash","pierce","lance","stab"]: sweep(47,turn,4.4,0.29)
				if tier:
					for j in 3: ring(d*(j*38-38),12+17*power,6 if key=="rail" else 32,turn+j,1.1)
		"quake","aftershock","stomp","rupture","thorns","bones","tomb","ice","bonefall","swordfall","volley","barrage","rain","bombs","meteor","inferno","comets","coins","snow","stars":
			var up := key in ["quake","aftershock","stomp","rupture","thorns","bones","tomb","ice"]
			var count := 1 if key=="meteor" else 3 if key in ["swordfall","stomp"] else 7 if up else 11
			for i in count:
				var u := fmod(t+i*0.382,1.0) if count>3 and not up else t
				var x := (i-(count-1)*0.5)*minf(22,116.0/count)
				var slant := 0.44 if key in ["meteor","volley","comets","barrage"] else 0.0
				var pos := Vector2(x+slant*(u-0.5)*70,44-u*72 if up else u*98-49)
				var size := 9+22*power if up or count<=3 else 14.0
				if up: pos.y += absf(x)*0.38
				if key in ["meteor","comets","inferno","bombs","coins","snow","stars"]:
					var radius := 19.0 if count==1 else 6.0
					if key!="coins": stroke([pos-Vector2(slant,1)*25,pos],radius*0.5)
					ring(pos,radius,6 if key=="snow" else 18,turn)
					shard(pos,turn,1.1*radius,0.7*radius)
				else:
					shard(pos,(-PI/2+x*0.006) if up else PI/2-slant,size,size*(0.31 if up else 0.16))
				if key in ["swordfall","tomb","rain"]: stroke([pos+Vector2(-7,-8),pos+Vector2(7,-8)],2.0)
			ring(Vector2(0,40),12+59*t,32,turn,0.25)
		"shield","fort","barrier","field","blades","sanctuary","dawn","aura","rage","ocean","slow","prison","freeze","haste","void","grave","hex","swamp","eclipse","gate":
			var sides := 6 if key in ["fort","field","shield","prison"] else 4 if key in ["hex","barrier","gate"] else 48
			var flat := 0.48 if key in ["ocean","grave","swamp","sanctuary","aura","rage"] else 1.0
			ring(Vector2.ZERO,r,sides,turn*0.3-PI/2,flat)
			ring(Vector2.ZERO,r-8,sides,-turn*0.45,flat)
			for i in 12:
				var a := i*PI/6+turn*0.2
				var pos := Vector2.from_angle(a)*(r-4)*Vector2(1,flat)
				shard(pos,a,14 if key=="blades" else 6,3)
				if flat<1 and i%2==0: stroke([pos,pos-Vector2(0,12+26*power)],1.8)
			if key in ["freeze","haste","slow","prison"]:
				for a in [turn*2,-turn*0.3]: stroke([Vector2.ZERO,Vector2.from_angle(a)*(r-12)],3.0)
			elif key in ["eclipse","void","gate"]:
				canvas.draw_circle(Vector2.ZERO,r*0.63,Color(0.055,0.01,0.16,power))
				sweep(r*0.74,turn,4.7)
			else:
				stroke([Vector2(-22,-16),Vector2(0,-24),Vector2(22,-16),Vector2(17,9),Vector2(0,26),Vector2(-17,9),Vector2(-22,-16)],2.8)
				shard(Vector2.ZERO,PI/2,16,6)
		"axe","maul","hammers","hammer","judgement","nova","lightning","thunder":
			var count := 4 if key=="hammers" else 3 if key in ["thunder","lightning"] else 1
			for i in count:
				var at := Vector2.from_angle(turn+PI/2*i)*46 if count==4 else Vector2((i-1)*37 if count==3 else 0,t*82-41)
				if count==3:
					var line := PackedVector2Array()
					for j in 9: line.append(Vector2(at.x+14*sin(j*7.6+turn*4+i),j*17-68))
					stroke(line,3.6 if tier else 2.0)
				else:
					var dir := Vector2.from_angle(turn if key=="axe" else PI/2+i*PI/2)
					stroke([at-dir*36,at+dir*20],4.0)
					shard(at,dir.angle()+PI/2,29,11 if key!="nova" else 4)
					if key=="axe": sweep(56,turn,3.7)
			ring(Vector2.ZERO,r,36,turn,0.68)
		"blood","sacrifice","venom","shadows","burial","flurry","shuriken","mines","blast","smoke","giant","plague","march","curse","spirits","seals","chain","cluster","swarm":
			var count := 1 if key=="giant" else 3 if key in ["shadows","chain","mines","march"] else 5 if key in ["curse","seals","sacrifice"] else 8
			for i in count:
				var a := TAU*i/count+turn*0.45
				var at := Vector2.from_angle(a)*(r-12) if count>1 else Vector2.ZERO
				if key=="march": at = Vector2(i*42-42,28-50*t+8*sin(i+turn))
				if key in ["smoke","plague","venom","blood","sacrifice","blast","cluster"]:
					canvas.draw_circle(at,8+13*power,Color(edge,power*0.65))
					sweep(6+11*power,a,4,1,at.y)
					shard(at,a,18,6)
				elif key in ["shadows","giant","march","burial","spirits"]:
					var size := 34.0 if count==1 else 12.0
					canvas.draw_circle(at,size,Color(edge,power))
					ring(at,size,12,a)
					for side in [-1,1]: shard(at+Vector2(side*size*0.43,0),side*-0.4,size*0.36,3)
					shard(at+Vector2(0,size),PI/2,size,0.4*size)
				else:
					ring(at,12,4 if key in ["seals","shuriken","curse"] else 6,turn)
					shard(at,a,18,6)
					if key in ["swarm","flurry","shuriken"]: shard(at,a+PI/2,13,4)
		_: assert(false,key)


# Secondary movement distinguishes related attacks even in monochrome.
func accent(key: String) -> void:
	var a := t*TAU
	match key:
		"cyclone","spin","tornado","dance","storm","hooks","elements","aurora","dual","echo","fangs":
			var count: int = [3,5,2,6,7,4,8,3,2,4,2][["cyclone","spin","tornado","dance","storm","hooks","elements","aurora","dual","echo","fangs"].find(key)]
			for i in count:
				var dir := a+TAU*i/count
				shard(Vector2.from_angle(dir)*25,dir+PI*0.75,18,4)
		"ice","snow","freeze":
			for j in 6:
				var d := Vector2.from_angle(PI*j/3+a*0.15)
				stroke([Vector2.ZERO,d*35,d*21+d.orthogonal()*8,d*30,d*21-d.orthogonal()*8],1.4)
		"blood","sacrifice","venom","plague","swamp":
			for j in (3 if key=="venom" else 5):
				var d := Vector2.from_angle(-a+TAU*j/5)
				shard(d*(16+23*power),a,11 if key=="blood" else 7,4)
			if key=="sacrifice": ring(Vector2.ZERO,52,3,-a)
		"rage","aura","ocean","grave","sanctuary","dawn":
			for j in 5:
				var x := (j-2)*17
				var h := 44*power*(1-absf(x)/72.0)
				if key=="grave":
					stroke([Vector2(x,15),Vector2(x,-h)],2.6)
					stroke([Vector2(x-6,-h*0.62),Vector2(x+6,-h*0.62)],1.8)
				elif key=="ocean": sweep(34+j*5,a+j*0.8,4.3,0.32,34-12*j)
				else: shard(Vector2(x,-h),PI/2,12+7*power,3.2)
		"judgement","nova","sunbeam","hammer":
			for j in 8:
				var dir := a*0.25+TAU*j/8
				shard(Vector2.from_angle(dir)*51,dir,12 if j%2 else 19,3)
		"mines","blast","bombs","cluster","swarm","rail","field","cannon":
			for j in 4:
				var d := Vector2.from_angle(j*PI/2+a*0.12)
				stroke([d*49+d.orthogonal()*13,d*60+d.orthogonal()*13,d*60-d.orthogonal()*13,d*49-d.orthogonal()*13],1.6)
		"seals","gate","curse","hex","barrier","blades":
			for j in 5:
				var d := Vector2.from_angle(-a*0.4+TAU*j/5)
				ring(d*42,10,4,a)
				shard(d*42,d.angle(),5,3)
		"thunder","rupture","quake","aftershock","stomp":
			for j in 5:
				var d := Vector2.from_angle(j*TAU/5)
				stroke([Vector2.ZERO,d*23,d*31+d.orthogonal()*8,d*(42+27*power)],1.8)
		"giant","march","shadows","spirits","burial":
			for j in 3:
				sweep(43+8*j,a+j,2.9,0.4,23+j*5)
		"void","rift","eclipse","stream","haste","slow","prison":
			for j in 3:
				sweep(31+j*12,-2*a+j*2,1.9,0.8)
		_:
			var spokes := 3+job%5
			for j in spokes:
				var dir := -a+TAU*j/spokes
				shard(Vector2.from_angle(dir)*(57+11*power),dir+PI/2,10,2.5)


func paint() -> void:
	var color := Color(SkillFx.JOBS[job][10+branch%3].color)
	for i in 12:
		t = (i+0.5)/12.0
		power = sin(PI*t)
		core = Color(color,power)
		edge = Color.from_hsv(fmod(color.h+0.91,1),0.92,0.87,power)
		light = Color(color.lerp(Color.WHITE,0.84),power)
		canvas.draw_set_transform(Vector2(i%4*192+96,i/4*192+96))
		SkillFx.halo(canvas,Vector2.ZERO,172,Color(edge,power*0.75))
		motif(THEMES[job][branch])
		accent(THEMES[job][branch])
		for j in 16:
			var a := TAU*j/16+job*0.82+branch*0.41+t*0.3
			var p := Vector2.from_angle(a)*(12+t*(52+17*sin(j*31.1)))
			shard(p,a,2+6*power,1.8)
		canvas.draw_set_transform(Vector2.ZERO)
