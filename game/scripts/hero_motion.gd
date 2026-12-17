class_name HeroMotion
extends RefCounted
## Discrete poses. Local coordinates are relative to the feet, facing right.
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
		[1,7,12,-4,44,-38,-59,59,-30,12,0],
		[0,10,14,-3,57,-14,-40,38,-15,18,0],
		[0,4,13,-3,23,11,-4,6,68,16,0],
		[1,-4,11,-5,-19,28,42,-40,157,9,6],
		[1,7,12,-4,-38,44,60,-59,169,0,12],
		[0,10,14,-3,-14,57,42,-42,156,0,18],
		[0,4,13,-3,11,23,5,-7,98,0,16],
		[1,-4,11,-5,28,-19,-35,37,20,6,9]],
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
	"assassin":[[53,55],[56,58],[54,51],[53,56],[54,55],[53,54]],
	"berserker":[[56,47],[54,48],[57,45],[53,49],[56,48],[53,47]],
	"bladesaint":[[58,50],[56,49],[55,48],[59,56],[55,53],[51,51]],
	"chrono":[[53,49],[52,50],[56,50],[52,54],[54,54],[53,55]],
	"engineer":[[52,51],[56,54],[53,51],[51,56],[54,49],[55,54]],
	"knight":[[55,48],[57,51],[55,50],[54,50],[55,49],[54,43]],
	"mage":[[56,55],[53,51],[52,47],[53,59],[54,55],[54,43]],
	"monk":[[57,54],[57,53],[58,50],[54,54],[56,52],[55,55]],
	"necro":[[54,52],[54,47],[53,53],[55,51],[53,44],[50,50]],
	"paladin":[[55,51],[57,49],[58,47],[52,54],[53,48],[54,53]],
	"ranger":[[54,52],[57,42],[56,48],[53,56],[56,48],[55,55]],
	"spellblade":[[54,46],[54,52],[55,48],[54,54],[55,57],[53,55]],
	"swordsman":[[54,51],[53,52],[53,49],[53,55],[51,56],[55,55]],
	"thief":[[55,51],[55,47],[55,46],[52,55],[53,52],[53,52]],
	"warlock":[[52,54],[52,49],[56,52],[53,56],[54,57],[55,52]]
}
var eyes: Vector2
var parts: Texture2D
var wear := {}
var tips := {}
var shield: Texture2D
var grip := {}
# Source-space string anchors, and the strip occupied by the painted string.
# Keep ornaments outside the strip. The live string shares the drawing wrist.
const BOW_STRING := {
	"bow":[90,34,225,80,99],
	"bow_2":[84,24,231,67,94],
	"bow_3":[178,53,195,170,186],
	"longbow":[148,23,230,131,180],
	"longbow_2":[153,37,216,144,231],
	"longbow_3":[174,56,198,168,181],
	"sky_bow":[86,42,198,81,91]
}
# Hip x/y, lean, head nod, extended wrist x/y, pull, released wrist x/y.
const ARCHERY := [
	[0,2,1,2,99,-88,0,0,0],
	[1,5,2,0,105,-98,0.16,0,0],
	[-2,6,-1,-2,111,-106,0.55,0,0],
	[-5,7,-4,-1,114,-110,0.89,0,0],
	[-6,7,-5,0,115,-111,1,0,0],
	[-3,5,-3,-1,117,-110,-0.08,-7,-109],
	[1,3,1,0,111,-102,0.04,-17,-103],
	[1,1,1,1,105,-92,0,1,-83]
]
var main_key := ""
var shot := -1
var nock := Vector2.ZERO
var top_tip := Vector2.ZERO
var bottom_tip := Vector2.ZERO
var draw_hand := Vector2.ZERO
var reverse_bow := {}
var kind := ""
var items := {}
var base: Transform2D
var ink: Color


func setup(job: int, tier: int, gender: String, bag: Inventory = null, starter := false) -> void:
	var id: String = Jobs.IDS[job]
	var key := Advancement.cls(id)
	var sex := "f" if gender=="f" else "m"
	var mark: Array = EYES[key][tier+(3 if sex=="m" else 0)]
	eyes = Vector2(mark[0]-38,mark[1]-38)*Vector2(128,117)/76.0
	parts = load("res://assets/sprites/parts/%s_%s%d.png"%[key,sex,tier+1])
	wear.clear()
	tips.clear()
	shield = null
	items.clear()
	grip.clear()
	reverse_bow.clear()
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
			shield = LootData.icon(g.merged({"type":"gear"}))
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
	reverse_bow[slot] = key in ["longbow","longbow_2","longbow_3","bow_3"]
	grip[slot] = Advancement.data.grips[key]
	if slot==0 or not grip.has(0):
		kind = Advancement.data.weaponTypes.get(item,"")
		main_key = key


static func index(action: String, time: float) -> int:
	if action=="hurt": return 1
	var n: int = POSES[action].size()
	var step := maxi(0,floori(time*RATE[action]))
	return step%n if action in ["idle","move"] else mini(step,n-1)


func part(c: CanvasItem, cell: int, tx: Transform2D, rect: Rect2, dark := false) -> void:
	c.draw_set_transform_matrix(base*tx)
	c.draw_texture_rect_region(parts,rect,CELLS[cell],ink*Color(0.81,0.83,0.89) if dark else ink)


func gear(c: CanvasItem, slot: int, tx: Transform2D, rect: Rect2) -> void:
	if not wear.has(slot): return
	c.draw_set_transform_matrix(base*tx)
	if shot>=0 and slot==0:
		draw_bow(c,tx,rect)
	else:
		if slot==0 and main_key in HANDLE: draw_handle(c,main_key,ink)
		c.draw_texture_rect(wear[slot],rect,false,ink)


func draw_bow(c: CanvasItem, tx: Transform2D, rect: Rect2) -> void:
	var guide: Array = BOW_STRING[main_key]
	var k := rect.size.x/256.0
	# Draw from the original atlas, omitting just the baked string.
	var cut := Rect2(guide[3],guide[1],guide[4]-guide[3],guide[2]-guide[1])
	# Third-tier bows have a central jewel joining the limbs.
	if main_key in ["longbow_3","bow_3"]:
		var mid := Rect2(cut.position.x,99,cut.size.x,58)
		c.draw_texture_rect_region(wear[0],Rect2(rect.position+mid.position*k,mid.size*k),mid,ink)
	elif main_key in ["longbow","longbow_2"]:
		var cap := 142 if main_key=="longbow" else 144
		var join := Rect2(cut.position.x,cut.position.y,cap-cut.position.x,88-cut.position.y)
		if join.size.x>0:
			c.draw_texture_rect_region(wear[0],Rect2(rect.position+join.position*k,join.size*k),join,ink)
	for region in [Rect2(0,0,256,cut.position.y),Rect2(0,cut.end.y,256,256-cut.end.y),
			Rect2(0,cut.position.y,cut.position.x,cut.size.y),Rect2(cut.end.x,cut.position.y,256-cut.end.x,cut.size.y)]:
		c.draw_texture_rect_region(wear[0],Rect2(rect.position+region.position*k,region.size*k),region,ink)
	c.draw_set_transform_matrix(base)
	var cord := PackedVector2Array([top_tip,nock,bottom_tip])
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
	c.draw_colored_polygon(PackedVector2Array([tip+Vector2(6,0),tip+Vector2(-11,-7),tip+Vector2(-8,0),tip+Vector2(-11,7)]),shaft)
	c.draw_colored_polygon(PackedVector2Array([tip+Vector2(3,0),tip+Vector2(-8,-4),tip+Vector2(-6,2)]),Color("#b0efff")*ink)
	for sign_y in [-1,1]:
		c.draw_line(tail+Vector2(3,sign_y*5),tail+Vector2(16,0),Color("#d95b25")*ink,4,true)


# Wide spearheads need clearance around helmets when the off-hand is braced.
func wide_guard() -> bool:
	return shield != null and main_key in ["trident_3","spear_3"]


func weapon_scale(g: Array) -> float:
	return maxf(g[3]*1.34,0.205)*(0.78 if wide_guard() else 1.0)


func guard_reach(n: int) -> float:
	if not shield: return 0
	return ([20,20,18,12,7,12,19,21] if wide_guard() else [4,8,13,7,0,7,10,5])[n]


func weapon(c: CanvasItem, slot: int, hand: Vector2, degrees: float, depth := 1.0) -> void:
	if not grip.has(slot): return
	var g: Array = grip[slot]
	var k := weapon_scale(g)
	if Advancement.data.weaponTypes.get(items[slot],"")=="bow":
		degrees = clampf(degrees,-98,-82)
	var tx := Transform2D(deg_to_rad(degrees-g[2]),hand)
	tx.x.y *= depth
	tx.y.y *= depth
	if reverse_bow.get(slot,false): tx.x = -tx.x
	gear(c,slot,tx,Rect2(-g[0]*k,-g[1]*k,256*k,256*k))


func face(c: CanvasItem, head: Transform2D) -> void:
	c.draw_set_transform_matrix(base*head)
	c.draw_texture_rect_region(parts,Rect2(-64,-59,128,117),CELLS[0],ink)


func draw(c: CanvasItem, action: String, time: float, feet: Vector2, size: float, flip := false, tint := Color.WHITE) -> void:
	frame(c,"idle" if action=="hurt" else action,index(action,time),feet,size,flip,tint)


func pose_data(action: String, n: int) -> Array:
	var p: Array = POSES[action][n]
	if action=="attack" and (kind in STRIKES or kind in SINGLE):
		# Keep the head behind the lead wrist even at full extension.
		p = p.duplicate()
		p[0] = [0,-3,-6,-3,6,8,4,1][n]
		p[1] = [2,4,6,3,5,7,5,2][n]
		p[2] = [0,-4,-8,-6,3,6,4,1][n]
		p[3] = [0,2,3,1,-3,-4,-2,0][n]
	return p


func body_lean(action: String, n: int) -> float:
	# Keep the string clear of the face instead of using the melee lunge.
	if action=="attack" and kind=="bow": return deg_to_rad(ARCHERY[n][2])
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
	var p: Array = ARCHERY[n]
	var hip := Vector2(p[0],-65+p[1])
	var body := Transform2D(body_lean("attack",n),hip)
	var head := Transform2D(body.get_rotation()+deg_to_rad(p[3]),body*Vector2(-7,-100))
	var palm := Vector2(p[4],p[5])
	var g: Array = grip[0]
	var guide: Array = BOW_STRING[main_key]
	var k: float = g[3]*1.34
	var dx: float = (guide[0]-g[0])*k*(-1 if reverse_bow[0] else 1)
	top_tip = palm+Vector2(dx,(guide[1]-g[1])*k)
	bottom_tip = palm+Vector2(dx,(guide[2]-g[1])*k)
	nock = Vector2(lerpf(palm.x+dx,43.0,p[6]),palm.y-10)
	draw_hand = nock if n<5 else Vector2(p[7],p[8])
	var right := reach_arm(body*Vector2(24,-44),palm)
	var left := reach_arm(body*Vector2([-16,-17,-23,-29,-35,-51,-61,-43][n],-38),draw_hand)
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
const HANDLE := {
	"battle_axe":[152,164,0],"battle_axe_2":[131,164,0],"battle_axe_3":[132,167,0],
	"halberd":[136,164,0],"halberd_2":[134,174,0],"halberd_3":[138,164,0],
	"rift_axe":[128,168,0],"scythe":[173,165,0],"scythe_2":[146,164,-4],"scythe_3":[149,168,0],
	"bone_scythe":[161,165,0],"bone_scythe_2":[142,165,-5],"bone_scythe_3":[137,173,-4],
	"nether_scythe":[112,170,0],"oak_staff":[131,168,0],"oak_staff_2":[134,168,0],
	"oak_staff_3":[132,168,0],"star_staff":[128,166,0],"crystal_staff":[128,161,0],
	"crystal_staff_2":[130,164,0],"crystal_staff_3":[129,165,0],
	"katana":[122,195,14],"katana_2":[116,195,14],"katana_3":[121,193,15],
	"odachi":[117,195,20],"odachi_2":[115,194,20],"odachi_3":[116,194,29],
	"void_katana":[126,191,5],"greatsword":[128,193,0],"greatsword_2":[128,193,0],
	"greatsword_3":[129,191,0],
	"sawblade":[128,279,0],"sawblade_2":[128,279,0],"sawblade_3":[128,279,0]
}

func held_pose(action: String, n: int, body: Transform2D, head: Transform2D) -> Array:
	if action=="attack": return STRIKES[kind][n]
	var paired := kind in ["knuckle","katar"]
	if action=="death":
		var fall: float = [0,0.14,0.32,0.55,0.76,0.91,1,0.98][n]
		var x := lerpf(28,54,fall)
		var y := lerpf(-71,-4,fall)
		if paired: return [x-36-44*fall,y-6,-32+fall*28,x+42-49*fall,y-20+26*fall,fall*14-12]
		return [x,y,lerpf(-44,-5,fall)]
	var swing: float = [-4,-7,-4,0,4,7,4,0][n] if action=="move" else 0
	var y := body.origin.y-9+absf(swing)*0.3
	if paired:
		return [4+swing,y,-36+swing,74-swing,y-24,-24-swing]
	var guard: float = {"katana":-35,"axe":-48,"scythe":-43,"staff":-54,"greatsword":-45}[kind]
	var x := maxf(29.0,head.origin.x+25)+swing*0.4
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
	if paired:
		weapon(c,0,right*Vector2(3,48),pose[5])
	else:
		var guide: Array = HANDLE[main_key]
		var k: float = grip[0][3]*1.34
		if items[0]=="sawblade": k = 0.415
		var tx := Transform2D(deg_to_rad(pose[2]+90-guide[2]),right*Vector2(3,48))
		gear(c,0,tx,Rect2(-guide[0]*k,-guide[1]*k,256*k,256*k))
	part(c,2,right,Rect2(-20,-13,40,73),true)
	if paired: weapon(c,0,left*Vector2(3,48),pose[2])
	part(c,2,left,Rect2(-20,-13,40,73))
	face(c,head)
	c.draw_set_transform(Vector2.ZERO)


# Extend the short sword tangs and connect the disc variants to a haft.
# All dimensions are in character units, independent of the source texture.
static func draw_handle(c: CanvasItem, key: String, tint: Color) -> void:
	var guide: Array = HANDLE[key]
	var shaft := Vector2.DOWN.rotated(deg_to_rad(guide[2]))
	var start := -63.0 if key.begins_with("sawblade") else -4.0
	var end := 47.0 if key.contains("sword") or key.contains("katana") or key.begins_with("odachi") or key.begins_with("sawblade") else 54.0
	c.draw_line(shaft*start,shaft*end,Color("#22192a")*tint,12,true)
	c.draw_line(shaft*start,shaft*end,Color("#854637")*tint,8,true)
	c.draw_line(shaft*start+shaft.orthogonal()*2,shaft*end+shaft.orthogonal()*2,Color("#d49051")*tint,2,true)
	for d in [10,16,22,28]:
		c.draw_line(shaft*d-shaft.orthogonal()*4,shaft*(d+3)+shaft.orthogonal()*4,Color("#39243b")*tint,2,true)
	c.draw_circle(shaft*end,7,Color("#24172b")*tint)
	c.draw_circle(shaft*end,5,Color("#edac45")*tint)


# Palm x/y and heading, relative to the feet. The hand and the item share
# one transform, including the recoil, follow-through and return frames.
const SINGLE := {
	"sword":[[68,-85,-42],[64,-91,-63],[65,-101,-84],[82,-106,-63],[104,-94,-20],[99,-78,13],[80,-66,24],[67,-76,-13]],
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
	var wrist := Vector2([-43,-39,-36,-39,-46,-50,-47,-44][n],[-63,-60,-55,-58,-62,-61,-62,-63][n])
	# The long counterweight crosses the near hand during the wind-up.
	if main_key in ["spear_2","spear_3"]:
		wrist.x -= [0,4,9,4,0,0,0,0][n]
	return wrist


# Same grip, scale and rotation as weapon() and held_frame(). Tips are
# opaque points on each 256px sprite, measured before mirroring.
func attack_point(n: int, guard := false) -> Vector2:
	if guard and shield: return shield_wrist(n)
	if not grip.has(0): return Vector2(60,-84)
	if kind=="bow": return Vector2(ARCHERY[n][4]+4,ARCHERY[n][5]-10)
	if kind not in STRIKES and kind not in SINGLE: return Vector2(60,-84)
	var pose: Array = STRIKES[kind][n] if kind in STRIKES else SINGLE[kind][n]
	if grip.has(1): pose = (DUAL_DAGGER if kind=="dagger" else DUAL_HOOK)[n]
	var i := 3 if pose.size()==6 and n<4 else 0
	var slot := 1 if i==3 and grip.has(1) else 0
	var palm := Vector2(pose[i],pose[i+1])
	var angle: float = pose[i+2]
	var g: Array = grip[slot]
	palm.x += guard_reach(n)
	var k := weapon_scale(g)
	var tip: Array = tips[slot]
	if kind in STRIKES and pose.size()==3:
		palm += Vector2.from_angle(deg_to_rad(angle))*(35 if kind in ["katana","greatsword"] else 43)
		angle += 90
		k = 0.415 if items[0]=="sawblade" else g[3]*1.34
		g = HANDLE[main_key]
	return palm+Vector2(tip[0]-g[0],tip[1]-g[1]).rotated(deg_to_rad(angle-g[2]))*k


# The near shoulder travels across the body during the roll. Keep the
# shield above the ground and on the opposite side of the weapon hand.
const FALL_GUARD := [Vector2(-43,-64),Vector2(-48,-53),Vector2(-47,-44),
	Vector2(-42,-35),Vector2(-31,-39),Vector2(-16,-39),Vector2(-4,-36),Vector2(-8,-38)]


func guard_transform(wrist: Vector2, action: String, n: int) -> Transform2D:
	var tilt := -9.0
	if action=="attack": tilt = [-7,-4,3,11,16,9,-3,-9][n]
	elif action=="move": tilt = -8+POSES.move[n][7]*0.12
	elif action=="death": tilt = [-9,-14,-23,-37,-49,-62,-75,-72][n]
	var tx := Transform2D(deg_to_rad(tilt),wrist)
	if action=="death":
		# Project the shield edge-on as the forearm settles.
		var depth: float = [1,1,0.94,0.82,0.73,0.61,0.48,0.53][n]
		tx.x.y *= depth
		tx.y.y *= depth
	return tx


func draw_shield(c: CanvasItem, wrist: Vector2, action: String, n: int) -> void:
	if not shield: return
	c.draw_set_transform_matrix(base*guard_transform(wrist,action,n))
	c.draw_texture_rect(shield,Rect2(-33,-33,66,66),false,ink)


func single_frame(c: CanvasItem, action: String, n: int, body: Transform2D, head: Transform2D) -> void:
	var dual := grip.has(0) and grip.has(1)
	var pose: Array = SINGLE[kind][0]
	var high := Vector2(pose[0],pose[1])
	var low := Vector2(-36,-64)
	var high_angle: float = pose[2]
	var low_angle := 146.0
	if action=="attack":
		if dual:
			var pair: Array = (DUAL_DAGGER if kind=="dagger" else DUAL_HOOK)[n]
			low = Vector2(pair[0],pair[1])
			high = Vector2(pair[3],pair[4])
			low_angle = pair[2]
			high_angle = pair[5]
		else:
			pose = SINGLE[kind][n]
			high = Vector2(pose[0],pose[1])
			high_angle = pose[2]
			if kind in ["tome","talisman","wand"]:
				low = Vector2([-24,-12,9,23,42,36,10,-13][n],[-64,-64,-66,-67,-71,-66,-60,-62][n])
			else:
				low = Vector2([-38,-30,-22,-33,-57,-65,-55,-43][n],[-63,-60,-61,-68,-79,-84,-74,-65][n])
	elif action=="death":
		var fall: float = [0,0.13,0.32,0.53,0.74,0.9,1,0.97][n]
		high = high.lerp(Vector2(34,10),fall)
		if shield and main_key in ["spear_3","shuriken_3"]:
			# Put the wide rear edge beyond the shield as it settles.
			high.x += [0,0,0,2,7,15,23,20][n]
		if not dual and kind=="gun":
			# Rest the short barrel below the hair as the body rolls.
			high.x -= 9*fall
		low = low.lerp(Vector2(-52 if dual else -35,-5),fall)
		high_angle = lerpf(high_angle,16 if kind=="gun" else (-4 if kind=="spear" else 11),fall)
		low_angle = lerpf(146,182,fall)
	else:
		var swing: float = [-5,-8,-5,0,5,8,5,0][n] if action=="move" else 0
		var bob := body.origin.y+65
		if dual:
			low = Vector2(-52,-75)
			high = Vector2(77,-94)
		high += Vector2(swing*0.55+maxf(0,head.origin.x-4)*0.64,bob*0.55+swing*0.3)
		low += Vector2(-swing,bob*0.6-swing*0.4)
		high_angle += swing*0.7+body.get_rotation()*5
		low_angle -= swing
	var depth := 1.0
	if shield:
		if action=="attack":
			low = shield_wrist(n)
			high.x += guard_reach(n)
		elif action=="death":
			low = FALL_GUARD[n]
			# Both hands roll towards the ground. Project around the grip,
			# keeping the weapon below the head through the last bounce.
			depth = [1,1,1,0.9,0.76,0.63,0.54,0.58][n]
			if wide_guard():
				high.x += [13,10,19,24,13,4,0,0][n]
				high.y += [0,0,5,15,18,21,24,22][n]
			else:
				high.x += [0,3,10,17,9,4,0,0][n]
				high.y += [0,0,2,8,12,16,20,18][n] if kind=="spear" else [0,0,2,7,9,11,13,12][n]
		else:
			low.x = minf(low.x-7,-39)
			if action=="move":
				if wide_guard(): high.x += [34,37,34,28,26,24,26,28][n]
				elif main_key=="bastion_lance": high.x += [24,28,24,14,14,14,15,14][n]
				else: high.x += [17,23,17,10,7,6,7,10][n]
			elif wide_guard(): high.x += 18
	var right := reach_arm(body*Vector2(24,-44),high)
	var left := reach_arm(body*Vector2(-24,-44),low)
	part(c,2,right,Rect2(-20,-13,40,73),true)
	part(c,1,body,Rect2(-39,-64,78,86))
	weapon(c,1 if grip.has(1) else 0,right*Vector2(3,48),high_angle,depth)
	part(c,2,right,Rect2(-20,-13,40,73),true)
	if dual: weapon(c,0,left*Vector2(3,48),low_angle)
	part(c,2,left,Rect2(-20,-13,40,73))
	draw_shield(c,left*Vector2(3,48),action,n)
	face(c,head)
	c.draw_set_transform(Vector2.ZERO)


func frame(c: CanvasItem, action: String, n: int, feet: Vector2, size: float, flip := false, tint := Color.WHITE) -> void:
	shot = -1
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
	if dead and n>=4: hip.y = [-42,-46,-55,-53][n-4]
	var body := Transform2D(lean,hip)
	var head := Transform2D(lean+deg_to_rad(p[3]),body*Vector2(-6 if kind in STRIKES or kind in SINGLE else 4,-100))
	base = Transform2D(0,Vector2(-size if flip else size,size),0,feet)
	ink = tint.darkened(maxf(0,n-3)*0.085) if dead else tint
	for i in [1,0]:
		var leg := Transform2D(deg_to_rad(p[4+i]),hip+Vector2(10 if i else -10,0))
		var length := 65.0
		if not dead:
			length = clampf((-hip.y-p[9+i])/maxf(0.5,cos(leg.get_rotation())),45,81)
		part(c,3,leg,Rect2(-19,-10,40,length+10),i==1)
	if kind in STRIKES:
		held_frame(c,action,n,body,head)
		return
	if kind in SINGLE:
		single_frame(c,action,n,body,head)
		return
	# Only archery carry poses and unarmed characters reach this path.
	var bow := kind=="bow" and not dead
	var a: float = p[6]
	var b: float = p[7]
	var angle: float = p[8]
	if bow:
		b = -76+p[7]*0.06
		a = -48
		angle = -85
	elif stride:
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
		right.y *= 1.73+maxf(0.0,lean)*0.62
		left.y *= 1.39
	if shield and dead: left = reach_arm(body*Vector2(-24,-44),FALL_GUARD[n])
	var hand := left*Vector2(3,48)
	var off := right*Vector2(3,48)
	if dead and n>=3: angle = [113,139,164,180,178][n-3]
	part(c,2,right,Rect2(-20,-13,40,73),true)
	part(c,1,body,Rect2(-39,-64,78,86))
	if bow:
		weapon(c,0,off,angle)
		part(c,2,right,Rect2(-20,-13,40,73),true)
	if not bow: weapon(c,0,hand,angle)
	part(c,2,left,Rect2(-20,-13,40,73))
	draw_shield(c,left*Vector2(3,48),action,n)
	face(c,head)
	c.draw_set_transform(Vector2.ZERO)
