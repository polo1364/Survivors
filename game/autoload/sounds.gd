extends Node
# Related cues share a timbre. Per-event pitch and a second layer distinguish spells.
const GROUPS := {
	"slash":"slash katana iai cleave bladewave stab risesword skyblade runeslash axe whirl dash ambush wave wind gust spread hook hookstorm smoke veil",
	"bow":"bow bowheavy arrowrain skyshot chainzap gunshot pew lob trap turret spikes thorn lance deploy cage cagesnap",
	"hit":"hit punch mace hoof kill bonepop bonespike split hatch stomp",
	"slam":"slam bash blast hammer skyhit impact quake heartquake thunder shieldburst elemburst hexburst corpseboom riftboom holynova smite",
	"hurt":"hurt die heartbeat bloodrite poison gaspool mire curse blighttide",
	"gem":"gem heal holy aurora transfuse",
	"coin":"coin cointoss loot",
	"levelup":"levelup win ult",
	"pick":"pick click fuse",
	"chest":"chest",
	"boss":"boss miniboss elite roar quakewarn inhale march fall",
	"magic":"magic magicbolt timebolt beam fireball frost laser timestop pulse qiball talisman starfield starfist soulbolt domain elemstorm ghostgate summon wraith pillar reform rift runefield bonerain bspore frenzy"
}
# 進化天賦九招各自的音效（assets/sfx/skill），順序和天賦頁一樣：每派三招。
const SKILLS := {
	"swordsman":"whirl windblade tornado wave skyblade slash bash shieldthrow quake",
	"bladesaint":"katana swallow stab iai zen ironcut flysword spirit risesword",
	"berserker":"cleave claw roar axe axethrow saw quake rock banner",
	"knight":"thorn spikes vine quake hammer wall hoof lance cavalry",
	"paladin":"holy wings holynova mace godhammer chain domain smite bell",
	"assassin":"ambush dagger mark poison flask web veil smoke crow",
	"monk":"punch kick tiger qiball lotus dragon stomp starfist impact",
	"ranger":"bow arrowrain gust bowheavy hawk fireboom skyshot sprout cage",
	"thief":"sweep hook saw trap blast caltrops cointoss dice mimic",
	"mage":"fireball fall flame frost shardpop frost chainzap thunder magicbolt",
	"chrono":"timestop clock sand timebolt gear owl rift crystal tentacle",
	"necro":"summon ghost tomb bonespike spikes skull corpseboom swarm cauldron",
	"warlock":"curse voodoo talisman wraith lantern mirror mire toad acidrain",
	"spellblade":"bladewave magnet ricochet runeslash elemburst elemstorm risesword flysword runefield",
	"engineer":"gunshot flame chainzap boom windup drill pew saw plane",
}
const SKILL_VOICES := 6
var closing := false
var skills: Array[AudioStream] = []
var skills_of := -1
var busy_until := {}
var bank := {}
var groups := {}
var last := {}
var voices: Array[AudioStreamPlayer] = []
var rng := RandomNumberGenerator.new()


func _ready() -> void:
	GameSettings.ensure_loaded()
	for family in GROUPS:
		bank[family] = load("res://assets/sfx/"+family+".wav")
		# Decode Web Audio samples once, before a burst of simultaneous first hits.
		register(bank[family])
		for id in GROUPS[family].split(" "): groups[id] = family
	bank.click = load("res://assets/sfx/click.mp3")
	register(bank.click)
	groups.click = "click"
	for channel in ["GameFX","Interface"]:
		if AudioServer.get_bus_index(channel)<0:
			AudioServer.add_bus()
			AudioServer.set_bus_name(AudioServer.bus_count-1,channel)
	for i in 14+SKILL_VOICES:
		var voice := AudioStreamPlayer.new()
		voice.process_mode = Node.PROCESS_MODE_ALWAYS
		voice.bus = "Interface" if i in [12,13] else "GameFX"
		add_child(voice)
		voices.append(voice)
	get_tree().node_added.connect(watch_button)
	get_tree().auto_accept_quit = false
	get_tree().root.close_requested.connect(quit_game)


func register(clip: AudioStream) -> void:
	if OS.has_feature("web") and not AudioServer.is_stream_registered_as_sample(clip):
		AudioServer.register_stream_as_sample(clip)


## 進戰鬥時先載入這個職業的九個招式音效。
func prepare(job: int) -> void:
	if skills_of==job or closing: return
	skills_of = job
	skills.clear()
	for id in SKILLS[Advancement.cls(Jobs.IDS[job])].split(" "):
		var clip: AudioStream = load("res://assets/sfx/skill/"+id+".mp3")
		register(clip)
		skills.append(clip)


## 同一招播完才會再響；同時很多招時，後面的小聲一點，滿了就不播。
func skill(index: int) -> void:
	if index<0 or index>=skills.size(): return
	var clip := skills[index]
	var now := Time.get_ticks_msec()
	if now<busy_until.get(clip,0): return
	var playing := 0
	var free: AudioStreamPlayer
	for i in range(14,14+SKILL_VOICES):
		if voices[i].playing: playing += 1
		elif free==null: free = voices[i]
	if free==null: return
	busy_until[clip] = now+maxi(400,int(clip.get_length()*1000))
	free.stream = clip
	free.pitch_scale = rng.randf_range(0.97,1.03)
	free.volume_db = -13.0-1.5*playing
	free.play()


func release_streams() -> void:
	closing = true
	for voice in voices:
		voice.stop()
		voice.stream = null
	bank.clear()
	skills.clear()
	busy_until.clear()


func quit_game() -> void:
	if closing: return
	# Stopped voices can still be held by the mixer, including voices reused
	# earlier in this frame. Observe the clips without keeping them alive.
	var clips := (bank.values()+skills).map(func(clip: AudioStream): return weakref(clip))
	clips.append_array(get_node("/root/Music").release())
	release_streams()
	var tree := get_tree()
	var deadline := Time.get_ticks_msec()+2000
	while clips.any(func(clip: WeakRef): return clip.get_ref()!=null):
		if Time.get_ticks_msec()>=deadline:
			push_warning("Audio shutdown timed out waiting for sound resources")
			break
		await tree.process_frame
	tree.quit()


func _exit_tree() -> void:
	release_streams()


func watch_button(node: Node) -> void:
	if node is BaseButton and not node.pressed.is_connected(play.bind("click")):
		node.pressed.connect(play.bind("click"))


func toggle() -> void:
	GameSettings.sound = not GameSettings.sound
	GameSettings.save()
	for voice in voices: voice.stop()
	play("pick")


func play(id: String) -> void:
	if closing or not GameSettings.sound: return
	var family: String = groups.get(id,"magic")
	if id=="crit": family = "hit"
	var now := Time.get_ticks_msec()
	var ui := family in ["pick","click","levelup","chest","boss"] or id=="die"
	var wait := 65 if ui else 115 if family in ["hit","gem","coin"] else 90
	if now-last.get(family,-1000)<wait: return
	last[family] = now
	var pitch := 1.0 if id==family else 0.78+posmod(id.hash(),43)*0.01
	if id in ["die","miniboss","bowheavy","quake","hammer"]: pitch = 0.75
	if id in ["kill","elite"]: pitch = 1.48
	var db := -18.0 if id in ["gem","hit","kill","coin"] else -10.0 if ui else -16.0
	sample(family,pitch*rng.randf_range(0.965,1.035),db,ui)
	if id in ["crit","gunshot","blast","thunder","ult","bash","die","stomp","corpseboom"]:
		sample("slam",pitch*1.17,-16,false)
	elif family=="magic" or id in ["arrowrain","whirl","win","heal","holy"]:
		sample("slash" if id.hash()%2 else "gem",pitch*1.23,-21,false)


func sample(family: String, pitch: float, db: float, ui: bool) -> void:
	for i in range(12,14) if ui else range(12):
		var voice := voices[i]
		if voice.playing: continue
		voice.stream = bank[family]
		voice.pitch_scale = pitch
		voice.volume_db = db
		voice.play()
		return

# Primary attack and branch accents follow the same slot indices as SkillFx.
const WEAPONS := {
	"sword":["slash",1.0],"greatsword":["slash",0.72],"dagger":["slash",1.42],
	"katana":["slash",1.2],"katar":["slash",1.32],"axe":["slam",0.9],
	"mace":["slam",1.1],"spear":["slash",0.86],"knuckle":["hit",1.18],
	"bow":["bow",1.0],"throwing":["bow",1.36],"gun":["slam",1.6],
	"tome":["magic",0.82],"staff":["magic",0.97],"wand":["magic",1.24],
	"scythe":["slash",0.67],"talisman":["magic",1.45],"runeblade":["slash",1.08]
}
const BRANCHES := {
	"swordsman":["slash","magic","slam"],"sword_saint":["slash","bow","magic"],
	"berserker":["slam","hurt","slash"],"heavy_knight":["slam","bow","hit"],
	"paladin":["levelup","slam","gem"],"assassin":["slash","hurt","bow"],
	"fighter":["hit","magic","slam"],"ranger":["bow","slash","hit"],
	"thief":["bow","hit","coin"],"mage":["slam","gem","magic"],
	"chronomancer":["magic","pick","gem"],"necromancer":["hurt","hit","boss"],
	"warlock":["magic","hurt","slam"],"spellblade":["slash","magic","gem"],
	"engineer":["hit","bow","slam"]
}


func combat(frame: Dictionary, job: int) -> void:
	if closing or not GameSettings.sound: return
	var played := {}
	var moves: Array = frame.get("moves",[])
	if not moves.is_empty(): prepare(job)
	for index in moves: skill(int(index))
	for raw in frame.get("casts",[]):
		var slot := int(raw)
		var basic := slot==0 or slot==13
		if not basic and not moves.is_empty(): continue
		var weapon: Array = WEAPONS.get(frame.weapon,["hit",1.0])
		var branch := slot-14 if slot>=14 else slot-10 if slot>=10 else (slot-1)/3
		var family: String = weapon[0] if basic else BRANCHES[Jobs.IDS[job]][branch]
		var pitch: float = weapon[1] if basic else 0.84+0.04*(job%5)+0.065*((slot-1)%3)
		if slot>=10: pitch *= 0.86
		sample(family,pitch*rng.randf_range(0.97,1.03),-15 if basic else -16,false)
		played[family] = true
		if basic and frame.weapon in ["gun","runeblade","scythe","greatsword","axe"]:
			sample("magic" if frame.weapon=="runeblade" else "hit",pitch,-20,false)
		elif slot>=10:
			sample("slam" if slot<14 else "magic",1.06+0.08*branch,-19,false)
	for cue in frame.get("sounds",[]):
		if cue in ["hit","crit","hurt","die","win","pick","levelup","coin","gem","chest"] or groups.get(cue)=="boss" or moves.is_empty() and not played.has(groups.get(cue,"magic")):
			play(cue)
