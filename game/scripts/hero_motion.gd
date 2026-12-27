class_name HeroMotion
extends RefCounted
## Key poses. Local coordinates are relative to the feet, facing right.
## x, y, lean, nod, rear/front leg, rear/front arm, weapon heading, lift L/R.
const POSES := {
	"idle":[
		[0,0,0,0,11,-10,21,-19,139,0,0],
		[0,-2,-1,-1,11,-10,23,-18,136,0,0],
		[0,-4,-2,-2,11,-10,24,-17,133,0,0],
		[0,-3,-1,-1,11,-10,22,-18,135,0,0],
		[0,-1,0,1,11,-10,20,-20,140,0,0],
		[0,1,1,2,11,-10,19,-21,142,0,0]],
	"move":[
		[1,3,9,-7,35,-29,-48,45,-30,12,0],
		[0,7,11,-8,43,-13,-34,33,-15,19,0],
		[-1,3,10,-9,19,5,-4,6,68,16,0],
		[0,-3,8,-7,-13,22,34,-33,157,7,4],
		[1,3,9,-7,-29,35,45,-48,169,0,12],
		[0,7,11,-8,-13,43,33,-34,156,0,19],
		[-1,3,10,-9,5,19,6,-4,98,0,16],
		[0,-3,8,-7,22,-13,-33,34,20,4,7]],
	"attack":[
		[-4,3,-6,4,17,-17,42,-24,152,0,0],
		[-9,7,-13,9,10,-21,84,-38,193,0,0],
		[-12,10,-18,8,14,-29,119,-55,233,0,7],
		[0,3,3,-2,26,-31,146,-30,263,4,6],
		[19,13,25,-10,52,-32,-77,30,-12,10,0],
		[22,15,31,-14,55,-33,-74,45,4,11,0],
		[15,9,21,-9,43,-22,-47,20,28,6,0],
		[4,4,5,-3,18,-15,-16,-8,62,0,0]],
	"death":[
		[0,0,-7,-6,8,-14,12,-21,121,0,0],
		[-6,6,-15,-9,17,-14,-12,-43,96,0,0],
		[-5,21,0,12,29,10,-5,-21,96,0,2],
		[-2,37,21,20,54,40,-29,-30,65,3,0],
		[1,48,41,13,65,56,-42,-53,26,4,2],
		[4,55,68,9,82,70,-65,-71,12,5,0],
		[7,62,90,2,94,86,-79,-98,4,0,0],
		[6,59,83,3,91,84,-83,-94,7,0,0]]
}
const RATE := {"idle":6.0,"move":12.0,"attack":24.0,"death":13.333333}
const CELLS := [Rect2(0,0,192,192),Rect2(192,0,192,192),Rect2(384,0,192,192),Rect2(576,0,192,192)]
# Eye centres on a 76 px head proof. Female I–III then male I–III.
# Keep these independent of job order and of the animated head transform.
const EYES := {
	"assassin":[[48,46],[48,47],[48,47],[44,54],[45,51],[44,51]],
	"berserker":[[46,52],[47,51],[48,51],[44,54],[44,54],[45,56]],
	"bladesaint":[[53,49],[53,49],[56,49],[49,58],[52,57],[51,56]],
	"chrono":[[46,47],[48,44],[48,48],[43,54],[44,51],[47,52]],
	"engineer":[[50,47],[51,47],[52,47],[44,51],[44,51],[47,51]],
	"knight":[[50,49],[52,49],[51,49],[47,53],[49,53],[50,52]],
	"mage":[[49,52],[48,51],[47,52],[45,57],[43,57],[44,58]],
	"monk":[[45,53],[48,51],[51,52],[43,51],[45,50],[45,51]],
	"necro":[[49,45],[49,46],[51,45],[44,54],[46,51],[45,54]],
	"paladin":[[50,45],[52,46],[51,46],[46,53],[49,52],[47,54]],
	"ranger":[[48,51],[49,50],[48,51],[44,56],[46,56],[43,57]],
	"spellblade":[[49,50],[53,50],[53,50],[46,54],[46,54],[45,54]],
	"swordsman":[[47,46],[47,50],[49,51],[44,52],[46,53],[44,54]],
	"thief":[[48,45],[49,45],[52,48],[46,51],[46,46],[47,55]],
	"warlock":[[46,49],[49,47],[50,47],[43,54],[45,54],[44,56]]
}
# Redrawn jobs use whole-body frames. Each frame stores the far palm x/y,
# weapon heading and near palm x/y, relative to the feet in character units.
static var CAST: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://locales/hero_cast.json"))
const CAST_CELL := Vector2(384,352)
const CAST_FEET := Vector2(172,300)
const CAST_UNIT := 565.0/224.0*0.45
const CAST_START := {"idle":0,"move":4,"attack":12,"hurt":18,"death":19}
# The hit lands on the first tick, so the swing comes down at once.
const CAST_ORDER := {"idle":[0,1,2,2,1,3],"move":[0,1,2,3,4,5,6,7],"attack":[1,3,3,3,4,4,5,5],"hurt":[0],"death":[0,0,1,1,2,2,3,3]}
const CAST_TILT := {"idle":[-9,-9,-9,-9],"move":[-8,-8,-8,-8,-8,-8,-8,-8],"attack":[-7,3,8,14,10,-5],"hurt":[-16],"death":[-22,-35,0,0]}
# Paper charms sit between two raised fingers, books stand on an open palm.
# The spare hand art covers the drawn fist. Values are texture pixels.
const HAND_UNIT := 0.5891
const SEALS := {"talisman":222,"talisman_3":222,"doom_talisman":205,"crow_talisman":176}
const BOOKS := {"tome":210,"tome_2":211,"tome_3":210,"grimoire":220,"grimoire_2":214,"grimoire_3":219,"epoch_tome":238,"sands_tome":218}
var hands := {}
var cast := {}
var phase := 0.0
var eyes: Vector2
var parts: Texture2D
var wear := {}
var tips := {}
var shield: Texture2D
var shield_key := ""
var shield_size := 66.0
var grip := {}
# Independent upper and lower limb anchors in the 256 px weapon texture.
const BOW_STRING := {
	"bow":[[89,15],[89,240]],
	"longbow":[[100,14],[105,240]],
	"bow_2":[[92,15],[96,241]],
	"longbow_2":[[78,15],[75,239]],
	"bow_3":[[91,14],[90,241]],
	"longbow_3":[[81,17],[75,240]],
	"hawk_bow":[[95,17],[96,238]],
	"sky_bow":[[71,19],[71,240]]
}
# Hip x/y, lean, head nod, extended wrist x/y, pull, released wrist x/y.
const ARCHERY := [
	[0,2,1,2,94,-89,0,0,0],
	[1,5,2,0,105,-98,0.16,0,0],
	[-2,6,-1,-2,111,-106,0.55,0,0],
	[-5,7,-4,-1,114,-110,0.89,0,0],
	[-6,7,-5,0,115,-111,1,0,0],
	[-3,5,-3,-1,112,-110,-0.08,10,-109],
	[1,3,1,0,105,-102,0.04,0,-103],
	[1,1,1,1,96,-92,0,14,-80]
]
var main_key := ""
var shot := -1
var nock := Vector2.ZERO
var top_tip := Vector2.ZERO
var bottom_tip := Vector2.ZERO
var draw_hand := Vector2.ZERO
var kind := ""
var items := {}
var base: Transform2D
var ink: Color


func setup(job: int, tier: int, gender: String, bag: Inventory = null, starter := false) -> void:
	var id: String = Jobs.IDS[job]
	var key := Advancement.cls(id)
	var sex := "f" if gender=="f" else "m"
	var look := tier+(3 if sex=="m" else 0)
	var mark: Array = EYES[key][look]
	eyes = Vector2(mark[0]-38,mark[1]-38)*Vector2(128,117)/76.0
	cast = CAST.get("%s_%s%d"%[key,sex,tier+1],{})
	parts = load(("res://assets/sprites/cast/%s_%s%d.webp" if cast else "res://assets/sprites/parts/%s_%s%d.png")%[key,sex,tier+1])
	hands.clear()
	if cast.has("glove"):
		for pose in ["seal","book"]:
			var file := "res://assets/sprites/cast/hands/%s_%s.png"%[pose,cast.glove]
			if ResourceLoader.exists(file): hands[pose] = load(file)
	wear.clear()
	tips.clear()
	shield = null
	shield_key = ""
	items.clear()
	grip.clear()
	kind = ""
	main_key = ""
	if starter:
		arm(0,Advancement.data.jobs[key].starter,1)
	if not bag: return
	var slots: Dictionary = bag.worn.get(id,{})
	# A shield occupies the near arm. Dual weapons use that arm instead.
	for i in 2:
		var g: Dictionary = bag.gear.get(slots.get(LootData.SLOTS[i],""),{})
		if g.is_empty(): continue
		if i==1 and LootData.BASE[g.id].slot=="盾牌" and bag.can_equip(id,slots["盾牌"],"盾牌"):
			shield_key = g.get("legacy_base",g.id)
			var rank := int(g.get("rank",1))
			var file := shield_key+("_"+str(rank) if rank>1 and LegacyIds.RANKS.has(shield_key) else "")
			var path := "res://assets/sprites/guards/"+file+".png"
			shield = load(path) if ResourceLoader.exists(path) else LootData.icon(g.merged({"type":"gear"}))
			shield_size = {"buckler":59,"tower_shield":91,"rock_shield":91,"bastion_lance_shield":93,
				"spiked_shield":78,"saint_aegis":82,"dawn_hammer_shield":82}.get(shield_key,74)
			continue
		if LootData.BASE[g.id].slot!=LootData.SLOTS[0]: continue
		var item: String = g.get("legacy_base",g.id)
		if Advancement.data.grips.has(item):
			arm(i,item,int(g.get("rank",1)))


func arm(slot: int, item: String, rank: int) -> void:
	var key := item+"_"+str(rank) if rank>1 and Advancement.data.grips.has(item+"_"+str(rank)) else item
	var tex := SpriteLibrary.texture("battle/wpn_"+key+".webp")
	if not tex: return
	items[slot] = item
	wear[slot] = tex
	tips[slot] = Advancement.data.tips[key]
	grip[slot] = Advancement.data.grips[key]
	if slot==0 or not grip.has(0):
		kind = Advancement.data.weaponTypes.get(item,"")
		main_key = key


static func index(action: String, time: float) -> int:
	if action=="hurt": return 1
	var n: int = POSES[action].size()
	var step := maxi(0,floori(time*RATE[action]))
	return step%n if action in ["idle","move"] else mini(step,n-1)


# Bend the sleeve at the elbow. Shoulder cap and glove retain their size
# even when a thrust or bow draw takes the wrist far from the shoulder.
var wrist_angle := 0.0
var gripping := false

# Keep the glove rigid. Each joint is shared by the two neighbouring crops.
func segment(c:CanvasItem, start:Vector2, finish:Vector2, src:Rect2, pivot:Vector2, joint:Vector2, width:float, color:Color) -> void:
	var v := finish-start
	var axis := joint-pivot
	var along := v.length()/axis.length()
	var matrix := Transform2D(v.angle(),Vector2(along,width),0,start)*Transform2D(-axis.angle(),Vector2.ZERO)
	c.draw_set_transform_matrix(base*matrix)
	c.draw_texture_rect_region(parts,Rect2(src.position-pivot,src.size),Rect2(src.position+Vector2(384,0),src.size),color)

func sleeve(c: CanvasItem, tx: Transform2D, color: Color) -> void:
	var palm := tx*Vector2(3,48)
	var shoulder := tx.origin
	var delta := palm-shoulder
	shoulder += delta.limit_length(15.0)*smoothstep(74.0,110.0,delta.length())
	delta = palm-shoulder
	var axis := delta.normalized()
	var span := delta.length()
	var elbow := shoulder+delta*0.48+Vector2(-axis.y,axis.x)*clampf((82-span)*0.46,3,21)
	var angle := clampf((palm-elbow).angle(),-0.8,0.75)
	if gripping:
		angle = clampf(wrist_angle,-0.8,0.85)
	var wrist := palm-Vector2.from_angle(angle)*10
	var tint := color
	segment(c,shoulder,elbow,Rect2(0,0,192,104),Vector2(90,42),Vector2(47,104),0.29,tint)
	segment(c,elbow,wrist,Rect2(0,100,118,92),Vector2(47,104),Vector2(119,148),0.29,tint)
	c.draw_set_transform_matrix(base*Transform2D(angle,Vector2.ONE*0.27,0,palm))
	c.draw_texture_rect_region(parts,Rect2(-46,-45,84,87),Rect2(492,105,84,87),tint)
	gripping = false

func part(c: CanvasItem, cell: int, tx: Transform2D, rect: Rect2, dark := false) -> void:
	var color := ink*Color(0.81,0.83,0.89) if dark else ink
	if cell==2:
		sleeve(c,tx,color)
		return
	c.draw_set_transform_matrix(base*tx)
	c.draw_texture_rect_region(parts,rect,CELLS[cell],color)


func gear(c: CanvasItem, slot: int, tx: Transform2D, rect: Rect2) -> void:
	if not wear.has(slot): return
	gripping = items[slot] not in GLOVES
	wrist_angle = tx.get_rotation()*0.48-0.18
	if kind in ["gun","knuckle","katar"]: wrist_angle = tx.get_rotation()-(0.0 if kind=="gun" else PI/2)
	c.draw_set_transform_matrix(base*tx)
	if slot==0 and main_key in HANDLE: draw_handle(c,main_key,ink)
	c.draw_texture_rect(wear[slot],rect,false,ink)
	if kind=="bow":
		var ends: Array = BOW_STRING[main_key]
		var cord := PackedVector2Array()
		for i in 2:
			if i and shot>=0: cord.append(nock)
			cord.append(tx*(rect.position+Vector2(ends[i][0],ends[i][1])*rect.size/256))
		c.draw_set_transform_matrix(base)
		c.draw_polyline(cord,Color("#281b30")*ink,3.0,true)
		c.draw_polyline(cord,Color("#ffe6a0")*ink,1.2,true)


func draw_arrow(c: CanvasItem, palm: Vector2) -> void:
	if shot>5: return
	c.draw_set_transform_matrix(base)
	var tail := nock if shot<5 else palm+Vector2(4,-10)
	var tip := tail+Vector2(103,0)
	var shaft := Color("#40202a")*ink
	c.draw_line(tail,tip,shaft,5,true)
	c.draw_line(tail,tip,Color("#ffe993")*ink,2,true)
	UiStyle.smooth_polygon(c, PackedVector2Array([tip+Vector2(6,0),tip+Vector2(-11,-7),tip+Vector2(-8,0),tip+Vector2(-11,7)]),shaft)
	UiStyle.smooth_polygon(c, PackedVector2Array([tip+Vector2(3,0),tip+Vector2(-8,-4),tip+Vector2(-6,2)]),Color("#b0efff")*ink)
	for sign_y in [-1,1]:
		c.draw_line(tail+Vector2(3,sign_y*5),tail+Vector2(16,0),Color("#d95b25")*ink,4,true)


# Wide spearheads need clearance around helmets when the off-hand is braced.
func wide_guard() -> bool:
	return shield != null and main_key in ["trident_3","spear_3","rock_lance"]


func weapon_scale(g: Array) -> float:
	return maxf(g[3]*1.34,0.205)*(0.96 if wide_guard() else 1.0)


func guard_reach(n: int) -> float:
	if not shield: return 0
	return between([20,20,18,12,7,12,19,21] if wide_guard() else [4,8,13,7,0,7,10,5],n)


func weapon(c: CanvasItem, slot: int, hand: Vector2, degrees: float, depth := 1.0) -> void:
	if not grip.has(slot): return
	var g: Array = grip[slot]
	var k := weapon_scale(g)
	var tx := Transform2D(deg_to_rad(degrees-g[2]),hand)
	tx.x.y *= depth
	tx.y.y *= depth
	gear(c,slot,tx,Rect2(-g[0]*k,-g[1]*k,256*k,256*k))


func face(c: CanvasItem, head: Transform2D) -> void:
	c.draw_set_transform_matrix(base*head)
	c.draw_texture_rect_region(parts,Rect2(-64,-59,128,117),CELLS[0],ink)


func draw(c: CanvasItem, action: String, time: float, feet: Vector2, size: float, flip := false, tint := Color.WHITE) -> void:
	if action=="hurt" and cast:
		cast_frame(c,"hurt",0,feet,size,flip,tint)
		return
	if action=="hurt":
		var recoil := sin(PI*clampf(time/0.2,0,1))
		feet += Vector2(9 if flip else -9,4)*size*recoil
		action = "idle"
		time = 0
	var n := index(action,time)
	phase = fposmod(maxf(0.0,time)*RATE[action],1.0)
	if action not in ["idle","move"] and n==POSES[action].size()-1: phase = 0
	frame(c,action,n,feet,size,flip,tint)
	phase = 0


func between(keys: Array, n: int) -> float:
	if phase==0: return keys[n]
	return lerpf(keys[n],keys[(n+1)%keys.size()],phase)


func sample_pose(keys: Array, n: int) -> Array:
	if phase==0: return keys[n]
	var a: Array = keys[n]
	var b: Array = keys[(n+1)%keys.size()]
	var result := []
	for i in a.size(): result.append(lerpf(a[i],b[i],phase))
	return result


func pose_data(action: String, n: int) -> Array:
	var p := sample_pose(POSES[action],n)
	if action=="attack" and (kind in STRIKES or kind in SINGLE):
		# Keep the head behind the lead wrist even at full extension.
		p = p.duplicate()
		p[0] = between([0,-3,-6,-3,6,8,4,1],n)
		p[1] = between([2,4,6,3,5,7,5,2],n)
		p[2] = between([0,-4,-8,-6,3,6,4,1],n)
		p[3] = between([0,2,3,1,-3,-4,-2,0],n)
	return p


func body_lean(action: String, n: int) -> float:
	# Keep the string clear of the face instead of using the melee lunge.
	if action=="attack" and kind=="bow": return deg_to_rad(sample_pose(ARCHERY,n)[2])
	return deg_to_rad(pose_data(action,n)[2])


func reach_arm(shoulder: Vector2, wrist: Vector2) -> Transform2D:
	var delta := wrist-shoulder
	# Pull the elbow back during close guards instead of collapsing the glove.
	if delta.length()<29.0:
		delta = Vector2(29,0) if delta.is_zero_approx() else delta.normalized()*29.0
		shoulder = wrist-delta
	var length := sqrt(delta.length_squared()-9.0)
	var arm := Transform2D(delta.angle()-Vector2(3,length).angle(),shoulder)
	arm.y *= length/48.0
	return arm


func archery_frame(c: CanvasItem, n: int) -> void:
	shot = n
	var p := sample_pose(ARCHERY,n)
	var hip := Vector2(p[0],-65+p[1])
	var body := Transform2D(body_lean("attack",n),hip)
	var head := Transform2D(body.get_rotation()+deg_to_rad(p[3]),body*Vector2(-7,-100))
	var palm := Vector2(p[4],p[5])
	var g: Array = grip[0]
	var ends: Array = BOW_STRING[main_key]
	var k: float = g[3]*1.34
	top_tip = palm+(Vector2(ends[0][0],ends[0][1])-Vector2(g[0],g[1]))*k
	bottom_tip = palm+(Vector2(ends[1][0],ends[1][1])-Vector2(g[0],g[1]))*k
	var dx := (top_tip.x+bottom_tip.x)*0.5-palm.x
	var pull: float = 1.0 if n==4 else p[6]
	nock = Vector2(lerpf(palm.x+dx,43.0,pull),palm.y-10)
	draw_hand = nock if n<5 else Vector2(p[7],p[8])
	var right := reach_arm(body*Vector2(32,-44),palm)
	var left := reach_arm(body*Vector2(between([-13,-15,-19,-23,-25,-32,-35,-29],n),-38),draw_hand)
	part(c,2,right,Rect2(-20,-13,40,73),true)
	for i in 2:
		var boot := Vector2(-32 if i else 36,0)
		var joint := hip+Vector2(-10 if i else 10,0)
		var leg := Transform2D((boot-joint).angle()-PI/2,joint)
		part(c,3,leg,Rect2(-19,-10,40,joint.distance_to(boot)+10),i==1)
	part(c,1,body,Rect2(-39,-64,78,86))
	weapon(c,0,right*Vector2(3,48),-90)
	part(c,2,right,Rect2(-20,-13,40,73),true)
	draw_arrow(c,palm)
	part(c,2,left,Rect2(-20,-13,40,73))
	face(c,head)
	c.draw_set_transform(Vector2.ZERO)


# Rear palm x/y and shaft heading. Paired styles also specify the other
# wrist and its heading. Each row runs on the existing eight-frame clock.
const STRIKES := {
	"katana":[[25,-70,-38],[10,-62,-21],[-4,-58,-8],[9,-66,-12],[51,-89,-21],[57,-99,-31],[42,-91,-40],[31,-77,-42]],
	"greatsword":[[31,-71,-45],[36,-72,-55],[44,-77,-66],[52,-82,-73],[54,-83,-39],[45,-68,-3],[33,-68,10],[29,-70,-20]],
	"axe":[[31,-72,-49],[40,-76,-62],[50,-81,-76],[57,-86,-80],[54,-82,-44],[47,-71,-9],[37,-73,6],[32,-70,-23]],
	"scythe":[[28,-68,-47],[17,-60,-23],[8,-61,-7],[29,-71,1],[54,-87,-12],[55,-95,-35],[41,-86,-54],[33,-74,-52]],
	"staff":[[30,-70,-52],[37,-75,-60],[45,-79,-69],[52,-80,-66],[58,-83,-35],[52,-81,-28],[43,-77,-35],[34,-71,-45]],
	"katar":[[4,-72,-20,76,-97,-17],[-14,-65,5,93,-101,-7],[-23,-66,16,110,-98,0],[9,-76,2,74,-75,10],[53,-90,-14,41,-59,26],[76,-98,-21,48,-63,3],[43,-87,-34,65,-78,-12],[10,-72,-16,75,-91,-17]],
	"knuckle":[[9,-83,-48,67,-99,-37],[-8,-76,-33,90,-101,-9],[6,-80,-21,112,-98,0],[37,-78,-7,73,-75,-15],[78,-93,-13,45,-62,-43],[55,-103,-40,65,-61,-15],[20,-83,-55,91,-96,-27],[7,-80,-48,74,-98,-35]]
}

# Front palm in the original artwork, plus the slope of curved handles.
# Worn over the hand instead of held.
const GLOVES := ["claw","cestus","tiger_fist"]
const HANDLE := {
	"katana":[126,188,0],
	"greatsword":[127,188,0],
	"odachi":[126,188,0],
	"sawblade":[127,188,0],
	"katana_2":[127,188,0],
	"greatsword_2":[128,188,0],
	"odachi_2":[127,188,0],
	"sawblade_2":[128,188,0],
	"katana_3":[127,188,0],
	"greatsword_3":[127,188,0],
	"odachi_3":[127,188,0],
	"sawblade_3":[127,188,0],
	"battle_axe":[163,188,0],
	"halberd":[136,188,0],
	"battle_axe_2":[130,188,0],
	"halberd_2":[143,188,0],
	"battle_axe_3":[130,188,0],
	"halberd_3":[125,188,0],
	"oak_staff":[123,188,0],
	"crystal_staff":[126,188,0],
	"scythe":[96,188,0],
	"bone_scythe":[109,188,0],
	"oak_staff_2":[131,188,0],
	"crystal_staff_2":[129,188,0],
	"scythe_2":[81,188,0],
	"bone_scythe_2":[88,188,0],
	"oak_staff_3":[128,188,0],
	"crystal_staff_3":[128,188,0],
	"scythe_3":[95,188,0],
	"bone_scythe_3":[97,188,0],
	"void_katana":[128,203,0],
	"rift_axe":[128,174,0],
	"star_staff":[127,188,0],
	"nether_scythe":[84,188,0],
	"frost_katana":[128,205,0],
	"wolf_axe":[109,188,0],
	"skull_scythe":[111,188,0]
}

func held_pose(action: String, n: int, body: Transform2D, head: Transform2D) -> Array:
	if action=="attack": return sample_pose(STRIKES[kind],n)
	var paired := kind in ["knuckle","katar"]
	if action=="death":
		var fall: float = between([0,0.14,0.32,0.55,0.76,0.91,1,0.98],n)
		var x := lerpf(28,54,fall)
		var y := lerpf(-71,-4,fall)
		if paired: return [x-36-44*fall,y-6,-32+fall*28,x+42-49*fall,y-20+26*fall,fall*14-12]
		return [x,y,lerpf(-44,6,fall)]
	var swing: float = between([-4,-7,-4,0,4,7,4,0],n) if action=="move" else 0
	var y := body.origin.y-12+absf(swing)*0.3
	if paired:
		return [4+swing,y,-36+swing,74-swing,y-24,-24-swing]
	var guard: float = {"katana":-35,"axe":-48,"scythe":-43,"staff":-54,"greatsword":-45}[kind]
	var x := maxf(24.0,head.origin.x+24)+swing*0.4
	if main_key=="rift_axe":
		x += 12
		guard += 12
	return [x,y,guard+swing*0.65]


func held_frame(c: CanvasItem, action: String, n: int, body: Transform2D, head: Transform2D) -> void:
	var pose := held_pose(action,n,body,head)
	var rear := Vector2(pose[0],pose[1])
	var paired := pose.size()==6
	var span := 35.0 if kind in ["katana","greatsword"] else 43.0
	var front := Vector2(pose[3],pose[4]) if paired else rear+Vector2.RIGHT.rotated(deg_to_rad(pose[2]))*span
	var left := reach_arm(body*Vector2(-24,-44),rear)
	var right := reach_arm(body*Vector2(24,-44),front)
	part(c,2,right,Rect2(-20,-13,40,73),true)
	part(c,1,body,Rect2(-39,-64,78,86))
	var glove: bool = items[0] in GLOVES
	if paired:
		if not glove: weapon(c,0,right*Vector2(3,48),pose[5])
	else:
		var guide: Array = HANDLE[main_key]
		var k: float = grip[0][3]*1.34

		var tx := Transform2D(deg_to_rad(pose[2]+90-guide[2]),right*Vector2(3,48))
		gear(c,0,tx,Rect2(-guide[0]*k,-guide[1]*k,256*k,256*k))
	part(c,2,right,Rect2(-20,-13,40,73),true)
	if glove: weapon(c,0,right*Vector2(3,48),pose[5])
	if paired and not glove: weapon(c,0,left*Vector2(3,48),pose[2])
	part(c,2,left,Rect2(-20,-13,40,73))
	if glove: weapon(c,0,left*Vector2(3,48),pose[2])
	face(c,head)
	c.draw_set_transform(Vector2.ZERO)


# Extend the grip to the rear hand for two-handed weapons.
# All dimensions are in character units, independent of the source texture.
static func draw_handle(c: CanvasItem, key: String, tint: Color) -> void:
	var guide: Array = HANDLE[key]
	var shaft := Vector2.DOWN.rotated(deg_to_rad(guide[2]))
	var start := -3.0
	var end := 47.0 if key.contains("sword") or key.contains("katana") or key.begins_with("odachi") or key.begins_with("sawblade") else 54.0
	c.draw_line(shaft*start,shaft*end,Color("#22192a")*tint,12,true)
	c.draw_line(shaft*start,shaft*end,Color("#854637")*tint,8,true)
	c.draw_line(shaft*start+shaft.orthogonal()*2,shaft*end+shaft.orthogonal()*2,Color("#d49051")*tint,2,true)
	for d in [10,16,22,28]:
		c.draw_line(shaft*d-shaft.orthogonal()*4,shaft*(d+3)+shaft.orthogonal()*4,Color("#39243b")*tint,2,true)
	c.draw_circle(shaft*end,7,Color("#24172b")*tint,true,-1.0,true)
	c.draw_circle(shaft*end,5,Color("#edac45")*tint,true,-1.0,true)


# Palm x/y and heading, relative to the feet. The hand and the item share
# one transform, including the recoil, follow-through and return frames.
const SINGLE := {
	"sword":[[65,-82,-57],[64,-89,-69],[63,-98,-86],[77,-105,-75],[99,-97,-36],[98,-79,-2],[80,-72,-8],[65,-82,-57]],
	"runeblade":[[68,-78,-40],[55,-68,-19],[49,-58,4],[68,-62,-2],[98,-80,-19],[105,-99,-41],[89,-108,-61],[73,-92,-55]],
	"dagger":[[65,-78,-20],[49,-74,-6],[36,-72,7],[65,-81,-3],[112,-98,-9],[106,-92,0],[80,-77,13],[66,-74,2]],
	"mace":[[68,-80,-46],[64,-92,-62],[70,-102,-88],[84,-105,-76],[104,-91,-35],[102,-71,9],[86,-66,21],[71,-75,-14]],
	"spear":[[68,-82,-32],[58,-79,-20],[43,-79,-9],[57,-86,-6],[96,-95,-4],[94,-94,-2],[73,-85,-6],[63,-80,-18]],
	"wand":[[70,-84,-54],[67,-92,-69],[71,-106,-86],[84,-112,-66],[106,-102,-21],[99,-94,-11],[86,-90,-23],[75,-86,-41]],
	"gun":[[72,-79,9],[81,-88,0],[96,-95,-3],[103,-97,0],[89,-104,-19],[83,-99,-12],[88,-92,-3],[79,-84,4]],
	"tome":[[75,-80,-78],[79,-88,-86],[84,-99,-96],[87,-106,-99],[98,-108,-86],[103,-98,-76],[92,-88,-73],[81,-82,-75]],
	"talisman":[[73,-81,-82],[83,-87,-69],[89,-98,-75],[82,-108,-97],[92,-110,-104],[107,-97,-83],[94,-89,-74],[78,-83,-80]],
	"throwing":[[68,-78,-25],[56,-85,-58],[61,-100,-97],[79,-104,-65],[109,-92,-10],[104,-76,23],[84,-68,37],[70,-71,6]]
}
# Both weapons stay equipped. The high and low cuts pass in separate lanes.
const DUAL_DAGGER := [
	[-49,-71,146,73,-91,-28],[-56,-75,162,85,-101,-15],
	[-38,-81,125,108,-105,-3],[1,-77,68,89,-103,-29],
	[44,-61,20,99,-112,-39],[78,-57,2,109,-122,-65],
	[31,-63,31,102,-105,-47],[-24,-74,109,76,-94,-26]]
const DUAL_HOOK := [
	[-55,-77,152,78,-94,-36],[-62,-83,178,71,-100,-69],
	[-55,-77,144,94,-107,-39],[-12,-77,96,108,-103,-11],
	[27,-63,42,106,-110,-38],[67,-56,8,119,-125,-74],
	[29,-64,34,110,-109,-56],[-23,-77,115,78,-96,-43]]


func shield_wrist(n: int) -> Vector2:
	var wrist := Vector2(between([-32,-24,-14,-19,-35,-45,-43,-34],n),
		between([-70,-76,-83,-82,-70,-65,-67,-70],n))
	# The long counterweight crosses the near hand during the wind-up.
	if kind=="spear":
		wrist.x -= between([5,13,26,19,7,3,2,5],n)
	return wrist


# Same grip, scale and rotation as weapon() and held_frame(). Tips are
# opaque points on each 256px sprite, measured before mirroring.
func timed_attack_point(time: float, guard: bool) -> Vector2:
	var n := index("attack",time)
	phase = clampf(time*RATE.attack-n,0,1) if n<7 else 0.0
	var tip := attack_point(n,guard)
	phase = 0
	return tip


func attack_point(n: int, guard := false) -> Vector2:
	if cast: return cast_point(guard)
	if guard and shield: return shield_wrist(n)
	if grip.is_empty(): return Vector2(60,-84)
	if kind=="bow":
		var bow := sample_pose(ARCHERY,n)
		return Vector2(bow[4]+4,bow[5]-10)
	if kind not in STRIKES and kind not in SINGLE: return Vector2(60,-84)
	var pose := sample_pose(STRIKES[kind] if kind in STRIKES else SINGLE[kind],n)
	if grip.size()==2: pose = sample_pose(DUAL_DAGGER if kind=="dagger" else DUAL_HOOK,n)
	var i := 3 if pose.size()==6 and n<4 else 0
	var slot := 1 if not grip.has(0) or (i==0 and grip.has(1)) else 0
	var palm := Vector2(pose[i],pose[i+1])
	var angle: float = pose[i+2]
	var g: Array = grip[slot]
	palm.x += guard_reach(n)
	var k := weapon_scale(g)
	var tip: Array = tips[slot]
	if kind in STRIKES and pose.size()==3:
		palm += Vector2.from_angle(deg_to_rad(angle))*(35 if kind in ["katana","greatsword"] else 43)
		angle += 90
		k = g[3]*1.34
		g = HANDLE[main_key]
	return palm+Vector2(tip[0]-g[0],tip[1]-g[1]).rotated(deg_to_rad(angle-g[2]))*k


# The near shoulder travels across the body during the roll. Keep the
# shield above the ground and on the opposite side of the weapon hand.
const FALL_GUARD := [Vector2(-43,-64),Vector2(-48,-53),Vector2(-47,-44),
	Vector2(-42,-35),Vector2(-31,-39),Vector2(-16,-39),Vector2(-4,-36),Vector2(-8,-38)]


func guard_transform(wrist: Vector2, action: String, n: int) -> Transform2D:
	var tilt := -9.0
	if action=="attack": tilt = between([-7,-4,3,11,16,9,-3,-9],n)
	elif action=="move": tilt = -8+sample_pose(POSES.move,n)[7]*0.12
	elif action=="death": tilt = between([-9,-14,-23,-37,-49,-62,-75,-72],n)
	var tx := Transform2D(deg_to_rad(tilt),wrist)
	# Present the face of the shield on the brace and turn it edge-on on release.
	tx.x *= between([0.88,0.95,1,0.96,0.81,0.72,0.79,0.88],n) if action=="attack" else 0.88
	if action=="death":
		# Project the shield edge-on as the forearm settles.
		var depth: float = between([1,1,0.94,0.82,0.73,0.61,0.48,0.53],n)
		tx.x.y *= depth
		tx.y.y *= depth
	return tx


func draw_shield(c: CanvasItem, wrist: Vector2, action: String, n: int) -> void:
	if not shield: return
	c.draw_set_transform_matrix(base*guard_transform(wrist,action,n))
	var rect := Rect2(Vector2.ONE*(-shield_size*0.5),Vector2.ONE*shield_size)
	c.draw_texture_rect(shield,Rect2(rect.position+Vector2(-3,2),rect.size),false,ink*Color(0.34,0.27,0.36))
	c.draw_texture_rect(shield,rect,false,ink)


func single_frame(c: CanvasItem, action: String, n: int, body: Transform2D, head: Transform2D) -> void:
	var dual := grip.has(0) and grip.has(1)
	var pose: Array = SINGLE[kind][0]
	var high := Vector2(pose[0],pose[1])
	var low := Vector2(-16,-62)
	var high_angle: float = pose[2]
	var low_angle := 146.0
	var swing: float = between([-5,-8,-5,0,5,8,5,0],n) if action=="move" else 0
	if action=="attack":
		if dual:
			var pair := sample_pose(DUAL_DAGGER if kind=="dagger" else DUAL_HOOK,n)
			low = Vector2(pair[0],pair[1])
			high = Vector2(pair[3],pair[4])
			low_angle = pair[2]
			high_angle = pair[5]
		else:
			pose = sample_pose(SINGLE[kind],n)
			high = Vector2(pose[0],pose[1])
			high_angle = pose[2]
			if kind in ["tome","talisman","wand"]:
				low = Vector2(between([-24,-12,9,23,42,36,10,-13],n),between([-64,-64,-66,-67,-71,-66,-60,-62],n))
			else:
				low = Vector2(between([-16,-10,-4,-10,-27,-36,-29,-16],n),between([-62,-69,-76,-74,-64,-58,-59,-62],n))
	elif action=="death":
		var fall: float = between([0,0.13,0.32,0.53,0.74,0.9,1,0.97],n)
		high = high.lerp(Vector2(34,10),fall)
		if shield and main_key in ["spear_3","shuriken_3","rock_lance","fox_hook"]:
			# Put the wide rear edge beyond the shield as it settles.
			high.x += between([0,0,0,2,7,15,23,20],n)
		if not dual and kind=="gun":
			# Rest the short barrel below the hair as the body rolls.
			high.x -= 9*fall
		low = low.lerp(Vector2(-52 if dual else -35,-5),fall)
		high_angle = lerpf(high_angle,16 if kind=="gun" else (-4 if kind=="spear" else 11),fall)
		low_angle = lerpf(146,182,fall)
	else:
		var bob := body.origin.y+65
		if dual:
			low = Vector2(-52,-75)
			high = Vector2(77,-94)
		var breath := between([0,1,2,1,-1,-2],n) if action=="idle" else 0.0
		high += Vector2(swing*0.65+maxf(0,head.origin.x-4)*0.45,bob*0.7+swing*0.35-breath)
		if main_key=="saint_blade":
			high.x += 19
			high_angle += 10
		high_angle -= breath*1.6
		low += Vector2(-swing,bob*0.6-swing*0.4)
		high_angle += swing*0.7+body.get_rotation()*5
		low_angle -= swing
	var depth := 1.0
	if action=="death" and not shield:
		depth = between([1,1,1,0.87,0.68,0.51,0.43,0.45],n)
		high.y += between([0,0,1,5,11,15,17,16],n)
	if shield:
		if action=="attack":
			low = shield_wrist(n)
			high.x += guard_reach(n)
		elif action=="death":
			low = FALL_GUARD[n].lerp(FALL_GUARD[mini(n+1,7)],phase)
			# Both hands roll towards the ground. Project around the grip,
			# keeping the weapon below the head through the last bounce.
			depth = between([1,1,1,0.9,0.76,0.63,0.54,0.58],n)
			if wide_guard():
				high.x += between([13,10,19,24,13,4,0,0],n)
				high.y += between([0,0,5,15,18,21,24,22],n)
			else:
				high.x += between([0,3,10,17,9,4,0,0],n)
				high.y += between([0,0,2,8,12,16,20,18],n) if kind=="spear" else between([0,0,2,7,9,11,13,12],n)
		else:
			low.x = -34-swing*0.7
			low.y -= 6+swing*0.12
			if action=="move":
				if wide_guard(): high.x += between([34,37,34,28,26,24,26,28],n)
				elif main_key=="bastion_lance": high.x += between([24,28,24,14,14,14,15,14],n)
				else: high.x += between([17,23,17,10,7,6,7,10],n)
			elif wide_guard(): high.x += 18
	if kind=="gun" and not shield and not dual and action!="death":
		low = Vector2(6,-79) if action!="attack" else Vector2(between([6,11,16,19,12,9,7,6],n),between([-79,-84,-86,-86,-84,-83,-80,-79],n))
	var right := reach_arm(body*Vector2(24,-44),high)
	var left := reach_arm(body*Vector2(-24,-44),low)
	part(c,2,right,Rect2(-20,-13,40,73),true)
	part(c,1,body,Rect2(-39,-64,78,86))
	weapon(c,0 if grip.has(0) else 1,right*Vector2(3,48),high_angle,depth)
	part(c,2,right,Rect2(-20,-13,40,73),true)
	if dual: weapon(c,1,left*Vector2(3,48),low_angle)
	part(c,2,left,Rect2(-20,-13,40,73))
	draw_shield(c,left*Vector2(3,48),action,n)
	face(c,head)
	c.draw_set_transform(Vector2.ZERO)


func frame(c: CanvasItem, action: String, n: int, feet: Vector2, size: float, flip := false, tint := Color.WHITE) -> void:
	shot = -1
	if cast:
		var step: int = CAST_ORDER[action][n]
		if action=="attack" and n==0 and phase>0.6: step = 2
		cast_frame(c,action,step,feet,size,flip,tint)
		return
	if action=="attack" and kind=="bow":
		base = Transform2D(0,Vector2(-size if flip else size,size),0,feet)
		ink = tint
		archery_frame(c,n)
		return
	var p: Array = pose_data(action,n)
	var dead := action=="death"
	var hit := action=="attack"
	var stride := action=="move"
	var lean := deg_to_rad(p[2])
	var hip := Vector2(p[0],-65+p[1])
	if dead: hip.y = between([-65,-59,-44,-28,-42,-46,-55,-53],n)
	var body := Transform2D(lean,hip)
	var head := Transform2D(lean+deg_to_rad(p[3]),body*Vector2(-6 if kind in STRIKES or kind in SINGLE else 4,-100))
	base = Transform2D(0,Vector2(-size if flip else size,size),0,feet)
	ink = tint.darkened(maxf(0,n-3)*0.085) if dead else tint
	for i in [1,0]:
		var leg := Transform2D(deg_to_rad(p[4+i]),hip+Vector2(10 if i else -10,0))
		var length := 65.0
		if not dead and not stride:
			# The weight shifts over planted feet during anticipation and release.
			var spread := 27.0 if hit else 22.0
			var foot := Vector2(spread if i else -spread,-p[9+i])
			var delta := foot-leg.origin
			leg = Transform2D(delta.angle()-PI/2,leg.origin)
			length = delta.length()
		elif stride:
			length = clampf((-hip.y-p[9+i])/maxf(0.5,cos(leg.get_rotation())),45,81)
		part(c,3,leg,Rect2(-19,-10,40,length+10),i==1)
	if kind in STRIKES:
		held_frame(c,action,n,body,head)
		return
	if kind in SINGLE:
		single_frame(c,action,n,body,head)
		return
	# Only archery carry poses and unarmed characters reach this path.
	var bow := kind=="bow"
	var a: float = p[6]
	var b: float = p[7]
	var angle := -86.0
	if stride:
		a = 22+p[6]*0.32
		b = -24+p[7]*0.22
	elif hit and n<4:
		a = [42,69,90,79][n]
	if dead and n>=3:
		a = [18,34,42,53,48][n-3]
		b = [20,12,4,0,3][n-3]
	var drive := not bow and hit and n>=4 and n<=6
	var left := Transform2D(deg_to_rad(a),body*Vector2(-24,-44)+Vector2(18,22) if drive else body*Vector2(-24,-44))
	var right := Transform2D(deg_to_rad(b),body*Vector2(24,-44))
	if bow:
		var cycle := between([-3,-5,-3,0,3,5,3,0],n) if stride else 0.0
		var palm := body*Vector2(108+cycle,-23+cycle*0.45)
		right = reach_arm(body*Vector2(24,-44),palm)
		left = reach_arm(body*Vector2(-24,-44),body*Vector2(16-cycle,-8))
		angle = -75+cycle*0.65
		if dead:
			var collapse := between([0,0.12,0.3,0.53,0.72,0.91,1,0.98],n)
			right = reach_arm(body*Vector2(24,-44),Vector2(108,-88).lerp(Vector2(50,19),collapse))
			angle = lerpf(-75,23,collapse)
	if shield:
		var guard := body*Vector2(-34,-6)
		if hit: guard = shield_wrist(n)
		elif dead: guard = FALL_GUARD[n].lerp(FALL_GUARD[mini(n+1,7)],phase)
		left = reach_arm(body*Vector2(-24,-44),guard)
	var off := right*Vector2(3,48)
	part(c,2,right,Rect2(-20,-13,40,73),true)
	part(c,1,body,Rect2(-39,-64,78,86))
	if bow:
		weapon(c,0,off,angle,between([1,1,0.92,0.75,0.6,0.47,0.43,0.45],n) if dead else 1.0)
		part(c,2,right,Rect2(-20,-13,40,73),true)
	part(c,2,left,Rect2(-20,-13,40,73))
	draw_shield(c,left*Vector2(3,48),action,n)
	face(c,head)
	c.draw_set_transform(Vector2.ZERO)


# Long hafts are held higher up so that both hands stay on them.
func cast_grip(slot: int) -> Array:
	var g: Array = grip[slot].duplicate()
	g[1] = minf(g[1],cast.get("grip",{}).get(items[slot],cast.get("grip",{}).get(kind,256.0)))
	return g


func cast_point(guard: bool) -> Vector2:
	var hand: Array = cast.attack[3]
	if guard and shield: return Vector2(hand[3],hand[4])
	if grip.is_empty(): return Vector2(hand[0],hand[1])
	var slot := 0 if grip.has(0) else 1
	if kind=="bow": return Vector2(hand[0]+4,hand[1]-10)
	var hold := cast_hold("attack",3,slot)
	return hold.tx*(hold.rect.position+Vector2(tips[slot][0],tips[slot][1])*hold.rect.size/256.0)


# Where the held item sits and which spare hand holds it ("" keeps the fist).
func cast_hold(action: String, step: int, slot: int) -> Dictionary:
	var hand: Array = cast[action][step]
	var g := cast_grip(slot)
	var k := maxf(g[3]*1.34,0.205)
	var turn: float = hand[2]+cast_turn(action,hand[2])-g[2]
	var pivot := Vector2(g[0],g[1])
	var shift := Vector2.ZERO
	var pose := ""
	var front := false
	if hands.has("seal") and SEALS.has(main_key):
		pose = "seal"
		pivot.y = SEALS[main_key]
		shift = Vector2(0,-23.16)
	elif hands.has("book") and BOOKS.has(main_key) and not (action=="death" and step>1):
		pose = "book"
		pivot = Vector2(128,BOOKS[main_key])
		shift = Vector2(21,1)*HAND_UNIT
		turn = (hand[2]+90)*0.2
	elif kind=="talisman" and items[slot]=="prayer_beads":
		# Beads hang from the fist and sway with the swing.
		front = true
		pivot.y = 30
		turn = -12.0 if action=="attack" and step in [2,3,4] else 0.0
	elif kind=="talisman":
		pivot.y = 150
	return {"tx":Transform2D(deg_to_rad(turn),Vector2(hand[0],hand[1])),"rect":Rect2(shift-pivot*k,Vector2.ONE*256*k),"pose":pose,"front":front or pose!="","handle":(pivot.y-4/k)/256}


# Archers hold the bow upright, so any other weapon is turned to point ahead.
# Books keep their cover upright and staves stand straighter while walking.
func cast_turn(action: String, angle: float) -> float:
	if kind in ["tome","talisman"] and not SEALS.has(main_key) and action!="death": return (angle+90)*-0.75
	if kind=="staff" and not cast.has("two") and action in ["idle","move"]: return (angle+90)*-0.65
	if not cast.has("bow") or kind=="bow": return 0.0
	return {"idle":50.0,"move":50.0,"attack":90.0}.get(action,0.0)


func cast_arrow(c: CanvasItem, tip: Vector2) -> void:
	var v := tip-nock
	c.draw_set_transform_matrix(base*Transform2D(v.angle(),nock))
	var end := Vector2(v.length(),0)
	var dark := Color("#40202a")*ink
	c.draw_line(Vector2.ZERO,end,dark,5,true)
	c.draw_line(Vector2.ZERO,end,Color("#ffe993")*ink,2,true)
	UiStyle.smooth_polygon(c, PackedVector2Array([end+Vector2(8,0),end+Vector2(-11,-7),end+Vector2(-7,0),end+Vector2(-11,7)]),dark)
	UiStyle.smooth_polygon(c, PackedVector2Array([end+Vector2(5,0),end+Vector2(-7,-4),end+Vector2(-5,0),end+Vector2(-7,4)]),Color("#b0efff")*ink)
	for side in [-1,1]:
		c.draw_line(Vector2(3,side*5),Vector2(16,side),Color("#d95b25")*ink,4,true)


# Equipment gets the same heavy outline as the redrawn body.
func cast_item(c: CanvasItem, art: Texture2D, tx: Transform2D, rect: Rect2, cut := 0.0) -> void:
	# cut keeps only the part below that fraction of the texture height.
	var full := art.get_size()
	var src := Rect2(0,cut*full.y,full.x,(1-cut)*full.y)
	rect = Rect2(rect.position+Vector2(0,cut*rect.size.y),rect.size*Vector2(1,1-cut))
	var edge := Color(0.08,0.03,0.05,ink.a)
	for i in 8:
		c.draw_set_transform_matrix(base*Transform2D(0,Vector2.from_angle(TAU*i/8)*1.6)*tx)
		c.draw_texture_rect_region(art,rect,src,edge)
	c.draw_set_transform_matrix(base*tx)
	c.draw_texture_rect_region(art,rect,src,ink)


func cast_frame(c: CanvasItem, action: String, step: int, feet: Vector2, size: float, flip: bool, tint: Color) -> void:
	base = Transform2D(0,Vector2(-size if flip else size,size),0,feet)
	ink = tint.darkened(step*0.1) if action=="death" else tint
	var hand: Array = cast[action][step]
	var palm := Vector2(hand[0],hand[1])
	var cell: int = CAST_START[action]+step
	var origin := Vector2(cell%6,cell/6)*CAST_CELL
	var body := func() -> void:
		c.draw_set_transform_matrix(base)
		c.draw_texture_rect_region(parts,Rect2(-CAST_FEET/CAST_UNIT,CAST_CELL/CAST_UNIT),Rect2(origin,CAST_CELL),ink)
	# The far hand is behind the head, except when it swings across the body.
	var two := cast.has("two")
	var over := action=="attack" and step in [1,4] or action=="death" and step>0
	if two: over = action=="death" or action=="attack" and step>0
	if cast.has("back"): over = false
	var slot := 0 if grip.has(0) else 1
	# Heroes with "pair" hold a weapon in each fist. Its value is the attack
	# frame where the near arm crosses in front. Gloves cover the whole fist.
	var glove: bool = cast.has("pair") and grip.has(slot) and (kind=="knuckle" or items[slot] in GLOVES)
	if glove: over = action!="attack" or step!=int(cast.pair)
	var hold := cast_hold(action,step,slot) if grip.has(slot) else {}
	if hold.get("front",false): over = true
	if over: body.call()
	# Fingers close over the handle.
	var fingers := func(fist: Vector2) -> void:
		var points := PackedVector2Array()
		var uvs := PackedVector2Array()
		for i in 20:
			var p := fist+Vector2.from_angle(TAU*i/20)*14.0
			points.append(p)
			uvs.append((origin+CAST_FEET+p*CAST_UNIT)/parts.get_size())
		c.draw_set_transform_matrix(base)
		c.draw_colored_polygon(points,ink,uvs,parts)
	if grip.has(slot):
		var tx: Transform2D = hold.tx
		var rect: Rect2 = hold.rect
		var k := rect.size.x/256.0
		cast_item(c,wear[slot],tx,rect)
		var pulled := false
		if kind=="bow":
			draw_hand = Vector2(hand[3],hand[4])
			nock = draw_hand+Vector2(9,0)
			pulled = action=="attack" and step in [1,2]
			var ends: Array = BOW_STRING[main_key]
			var cord := PackedVector2Array([tx*(rect.position+Vector2(ends[0][0],ends[0][1])*k),tx*(rect.position+Vector2(ends[1][0],ends[1][1])*k)])
			if pulled: cord.insert(1,nock)
			c.draw_set_transform_matrix(base)
			c.draw_polyline(cord,Color("#281b30")*ink,3.0,true)
			c.draw_polyline(cord,Color("#ffe6a0")*ink,1.2,true)
		if not over:
			body.call()
			# Two-handed handles pass in front of the clothes.
			if two: cast_item(c,wear[slot],tx,rect,hold.handle)
		if pulled:
			cast_arrow(c,palm+Vector2(22,-9))
			fingers.call(draw_hand)
		if hold.pose!="":
			var art: Texture2D = hands[hold.pose]
			var pivot: Vector2 = Vector2(26.7,74.7) if hold.pose=="seal" else Vector2(36,31)
			c.draw_set_transform_matrix(base*tx)
			c.draw_texture_rect(art,Rect2(-pivot*HAND_UNIT,art.get_size()*HAND_UNIT),false,ink)
		elif not glove: fingers.call(palm)
		if two: fingers.call(Vector2(hand[3],hand[4]))
	elif not over: body.call()
	var near := 1 if slot==0 and grip.has(1) else 0
	if cast.has("pair") and not shield and grip.has(near) and (near==1 or kind in ["knuckle","katar"]):
		var g := cast_grip(near)
		var k := maxf(g[3]*1.34,0.205)
		var palm2 := Vector2(hand[3],hand[4])
		cast_item(c,wear[near],Transform2D(deg_to_rad(hand[5]-g[2]),palm2),Rect2(-g[0]*k,-g[1]*k,256*k,256*k))
		if not glove: fingers.call(palm2)
	if shield:
		var flat := 0.5 if action=="death" and step>1 else 1.0
		var tx := Transform2D(deg_to_rad(CAST_TILT[action][step]),Vector2(0.9,flat),0,Vector2(hand[3],hand[4]))
		cast_item(c,shield,tx,Rect2(Vector2.ONE*(-shield_size*0.5),Vector2.ONE*shield_size))
	c.draw_set_transform(Vector2.ZERO)
