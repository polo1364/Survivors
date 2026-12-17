extends "res://tools/bake_saints.gd"
## Original 12-frame attacks. Each row follows Jobs.IDS: strike, three skill
## branches (main/support/mastery), then the promoted basic attack.
const MARKS := [
	["cut","whorl","roar","whorl","wave","focus","wave","shield","wall","counter","crosscut"],
	["swift","flurry","dash","flurry","draw","focus","draw","blades","orbit","blades","flurry"],
	["cleave","rage","drain","blood","spin","dash","spin","quake","roar","quake","rage"],
	["thrust","thorn","roar","thorn","quake","stomp","quake","dash","wind","dash","lance"],
	["mace","sun","prayer","shield","hammer","twin","hammer","halo","wall","halo","sun"],
	["stab","ambush","mark","ambush","venom","mist","venom","ghost","dash","ghost","ambush"],
	["blow","fists","blow","fists","orb","focus","orb","stomp","shield","stomp","fists"],
	["arrow","volley","fan","volley","pierce","eye","pierce","rain","flame","rain","volley"],
	["hook","hooks","return","hooks","trap","bait","trap","coin","treasure","coin","hooks"],
	["spark","fire","flame","fire","frost","ice","frost","bolt","shock","bolt","fire"],
	["tick","clock","pause","clock","timebolt","haste","timebolt","rift","pull","rift","timebolt"],
	["bone","skull","army","skull","spear","bones","spear","burst","chain","burst","spear"],
	["wisp","seal","spread","seal","spirits","wisp","spirits","pool","corrode","pool","spirits"],
	["rune","wave","resonate","wave","arc","infuse","arc","fall","scar","fall","arc"],
	["bullet","turret","ammo","turret","bomb","mine","bomb","drone","fleet","drone","turret"]
]
const BASIC_COLORS := ["#59ecff","#87b7ff","#ff6a46","#f39b53","#ffe252","#e469ff","#ffb443","#5fffc1","#ffd64c","#ff802f","#65ebff","#92ffb3","#dc7cff","#637aff","#ff9341"]
var phase: float
var radius: float
var boosted: bool


func slots() -> Array:
	return [0,1,2,3,4,5,6,7,8,9,13]


func blade(p: Vector2, angle: float, length: float) -> void:
	var d := Vector2.from_angle(angle)
	var w := d.orthogonal()
	stroke([p-d*length,p+d*length],2.1)
	shard(p+d*length*0.25,angle,length*0.88,5)
	stroke([p-d*length*0.55-w*8,p-d*length*0.55+w*8],2.2)


func comet(at: Vector2, angle: float, size: float) -> void:
	var dir := Vector2.from_angle(angle)
	var w := dir.orthogonal()
	for side in [-1,1]:
		canvas.draw_colored_polygon([at-dir*size*3.1,at+w*side*size,at+dir*size],Color(core,power*0.68))
	canvas.draw_circle(at,size,core,true,-1,true)
	canvas.draw_circle(at+dir*size*0.25,size*0.62,light,true,-1,true)
	shard(at,angle,size*1.65,size*0.38)


func strike(key: String) -> void:
	var x := t*72-36
	var front := Vector2(x,0)
	match key:
		"cut","crosscut","swift","cleave","rage","draw","ambush","arc","scar","rune","counter","stab","flurry":
			var slant := -0.95 if key in ["cut","rage","ambush","stab"] else 0.52
			var count := 3 if key in ["swift","flurry"] else 2 if key in ["crosscut","ambush","arc"] else 1
			for i in count:
				var a := slant+i*(1.46 if count==2 else 0.24)
				var d := Vector2.from_angle(a)
				var shift := d.orthogonal()*(i-1)*15 if count==3 else Vector2.ZERO
				var length := (36+34*power) if key!="stab" else 49.0
				var bow := 37.0 if key in ["cut","cleave","counter","rune"] else 8.0
				for j in 28:
					var u := j/28.0
					var p := shift+d*(2*u-1)*length+d.orthogonal()*(sin(PI*u)*bow-0.5*bow+x*0.45)
					var w := (12 if key=="cleave" else 7)*sin(PI*u)*power
					canvas.draw_line(p,p+d*6,core,2+2*w,true)
					canvas.draw_line(p,p+d*6,light,1+w*0.73,true)
			if key in ["scar","rune","arc"]: ring(Vector2.ZERO,radius*0.68,4,phase)
			if key=="rage": shard(front,1.45,23,10)
		"whorl","wind","wave","spin","return","rift","pull","resonate":
			var count := 2 if key in ["wave","return","wind"] else 3
			for i in count:
				var a := -1.35 if key=="wave" else phase+TAU*i/count
				var r := radius-i*14 if key=="wave" else radius-i*7
				sweep(r,a,2.7 if key=="wave" else 3.6,0.56 if key=="wind" else 1.0)
				if key in ["spin","return"]: blade(Vector2.from_angle(a)*r,a+PI/2,14)
			if key in ["rift","pull"]:
				canvas.draw_circle(Vector2.ZERO,22*power,Color(0.05,0.01,0.16,power))
				sweep(22,phase,5.3,0.65)
		"blades","orbit","fall","rain","bones","thorn","ice":
			var count := 5 if key in ["rain","bones","thorn"] else 3
			for i in count:
				var a := phase+TAU*i/count
				if key in ["blades","orbit","thorn"]:
					blade(Vector2.from_angle(a)*radius*0.76,a+(1.4 if key=="orbit" else 0.0),19)
				else:
					var rise := key in ["bones","ice"]
					var p := Vector2((i-(count-1)*0.5)*23,(-x if rise else x)+sin(i*5.1)*11)
					if key=="fall": blade(p,PI/2,30)
					else: shard(p,(-1.5 if rise else 1.94)+i*0.04,27,9 if rise else 4)
			ring(Vector2(0,38),radius,32,phase,0.22)
		"blow","fists","stomp","quake","burst","chain","shock","bolt","roar":
			var count := 3 if key in ["bolt","chain","fists"] else 7
			for i in count:
				var a := TAU*i/count+0.2*t
				var d := Vector2.from_angle(a)
				if key in ["bolt","chain","shock","quake"]:
					var p := PackedVector2Array()
					for j in 7:
						var side := sin(phase*2+j*4.6+i)*10
						p.append(Vector2(i*28-28+side,21*j-63) if key=="bolt" else d*j*11+d.orthogonal()*side)
					stroke(p,2.4)
				elif key=="fists": comet(Vector2(x+cos(i*4.0)*16,i*27-27),-0.12,11)
				else: shard(d*radius*0.82,a,16,6)
			if key!="bolt": ring(Vector2.ZERO,radius,36,phase,0.34 if key in ["stomp","quake"] else 1.0)
			if key in ["blow","burst","roar"]: shard(Vector2.ZERO,phase,42,12)
		"arrow","volley","fan","pierce","spear","bone","thrust","lance","bullet","timebolt","dash":
			var count := 3 if key in ["volley","fan","dash"] else 1
			for i in count:
				var a := (i-1)*0.38 if key=="fan" else 0.0
				var d := Vector2.from_angle(a)
				var p := d*(x*0.8+13)+Vector2(0,i*20-20 if count>1 else 0)
				stroke([p-d*54,p],3 if key in ["pierce","lance"] else 1.4)
				shard(p,a,22,6)
				if key in ["bone","spear"]:
					for side in [-1,1]: canvas.draw_circle(p+Vector2(-34,side*4),5,light)
				elif key in ["arrow","volley","pierce","fan"]:
					for side in [-1,1]: stroke([p-d*32,p-d*45+d.orthogonal()*side*6],2)
				else: ring(p,12+6*power,12,phase,1.3)
		"hook","hooks","trap","bait","coin","treasure","bomb","mine","drone","fleet","turret","ammo":
			var count := 3 if key in ["hooks","treasure","fleet","ammo"] else 1
			for i in count:
				var a := phase+TAU*i/count
				var p := Vector2.from_angle(a)*36 if count>1 else front*0.46
				if key in ["hook","hooks"]:
					for j in 4: shard(p+Vector2.from_angle(a+j*PI/2)*12,a+j*PI/2+0.48,13,5)
				elif key in ["turret","ammo","fleet","drone"]:
					ring(p,15,6,phase*0.2)
					stroke([p+Vector2(-12,11),p+Vector2(-22,18),p+Vector2(-20,-11)],2)
					comet(p+Vector2(14+13*t,0),0,7)
				elif key in ["coin","treasure","bait"]:
					ring(p,20,28,a)
					shard(p,a,14,8)
				else:
					ring(p,26,18,a)
					for j in 8:
						var angle := j*PI/4
						shard(p+Vector2.from_angle(angle)*(30+12*power),angle,10,4)
					if key!="trap": comet(p,-0.6,14)
		"ghost","skull","army","wisp","spirits","seal","spread","venom","mist","pool","corrode","drain","blood":
			var count := 3 if key in ["army","spirits","spread","ghost","mist","pool"] else 1
			for i in count:
				var p := Vector2(i*40-40 if count==3 else x*0.3,12*sin(phase+i))
				var r := 16 if count==3 else 29
				if key in ["ghost","skull","army","spirits","wisp"]:
					canvas.draw_circle(p,r,Color(edge,power))
					ring(p,r,20,phase)
					for side in [-1,1]: shard(p+Vector2(side*r*0.43,0),side*-0.46,r*0.35,3.6)
					shard(p+Vector2(0,r),PI/2,r,6)
				elif key in ["seal","spread"]: ring(p,r,3,phase); ring(p,r,3,PI+phase)
				else:
					shard(p,PI/2,r,r*0.43)
					ring(p+Vector2(0,r),r,24,phase,0.36)
			sweep(radius,phase,3.9,0.48)
		"fire","flame","spark","orb","focus","infuse","haste","tick","clock","pause","frost","mark","eye":
			if key in ["fire","flame","spark","orb"]:
				comet(front*0.65,-PI/2 if key=="flame" else 0,12 if key=="spark" else 22)
				sweep(34,phase,3.8)
			else:
				ring(Vector2.ZERO,radius,40,phase,0.54 if key=="eye" else 1.0)
				for j in 12:
					var a := j*PI/6
					shard(Vector2.from_angle(a)*radius,a,7,2)
				if key in ["tick","clock","haste"]:
					for a in [phase,phase*0.32]: stroke([Vector2.ZERO,Vector2.from_angle(a)*radius*0.78],3.2)
				elif key=="pause":
					for side in [-1,1]: stroke([Vector2(side*8,-18),Vector2(side*8,18)],6)
				else:
					for j in 3: shard(Vector2.ZERO,j*PI/3,29,4)
		"shield","wall","sun","prayer","halo","hammer","twin","mace":
			if key in ["shield","wall"]:
				stroke([Vector2(0,-40),Vector2(34,-25),Vector2(27,20),Vector2(0,42),Vector2(-27,20),Vector2(-34,-25),Vector2(0,-40)],4.0)
				shard(Vector2.ZERO,PI/2,25,9)
			elif key in ["hammer","twin","mace"]:
				for j in (2 if key=="twin" else 1):
					var d := Vector2.from_angle(t*2-2+PI*j)
					stroke([-d*29,d*35],5)
					shard(d*35,d.angle()+PI/2,24,12)
			else:
				shard(Vector2.ZERO,PI/2,46,9)
				shard(Vector2(0,-11),0,29,7)
			ring(Vector2.ZERO,radius,8 if key=="wall" else 36,phase,0.45 if key=="halo" else 1.0)
		_: assert(false,key)


func paint() -> void:
	var slot: int = slots()[branch]
	var hue := Color(BASIC_COLORS[job] if slot in [0,13] else SkillFx.JOBS[job][slot].color)
	boosted = slot==13 or slot in [3,6,9]
	for i in 12:
		t = (i+0.5)/12.0
		power = sin(PI*t)
		phase = TAU*t+job*0.35+slot*0.42
		radius = 25+33*power
		core = Color(hue,power)
		edge = Color.from_hsv(fmod(hue.h+0.92,1),0.92,0.83,power)
		light = Color(hue.lerp(Color.WHITE,0.84),power)
		canvas.draw_set_transform(Vector2(i%4*192+96,i/4*192+96))
		SkillFx.halo(canvas,Vector2.ZERO,176,Color(core,power*0.63))
		strike(MARKS[job][branch])
		if boosted:
			var facets := 6 if slot==13 else 3+slot/3
			ring(Vector2.ZERO,50+15*power,facets,-phase*0.45)
			for j in facets:
				var a := -phase*0.45+TAU*j/facets
				shard(Vector2.from_angle(a)*(50+15*power),a,10,5)
		for j in (14 if boosted else 9):
			var a := phase*0.16+j*2.4+slot*0.91
			shard(Vector2.from_angle(a)*(18+59*t),a,2+5*power,1.7)
		canvas.draw_set_transform(Vector2.ZERO)
