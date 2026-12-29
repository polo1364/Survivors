extends Node
## 背景音樂。城鎮（含標題）四首輪播，關卡和首領各一首；換場景與接回開頭都用淡入淡出。
## 網頁版交給瀏覽器解碼和播放，遊戲掉格時音樂才不會斷。
const LISTS := {"town":["town","town2","town3","town4"],"stage":["stage"],"boss":["boss"]}
const FADE := 2.5
const LEVEL_DB := -9.0
const WEB := """
(function(){
	const AC = window.AudioContext||window.webkitAudioContext;
	const m = window.rpgMusic = {ctx:null, now:null, job:0, loading:false};
	m.fade = function(){
		const n = m.now; m.now = null;
		if(!n) return;
		const t = m.ctx.currentTime;
		n.gain.gain.cancelScheduledValues(t);
		n.gain.gain.setValueAtTime(n.gain.gain.value,t);
		n.gain.gain.linearRampToValueAtTime(0,t+%s);
		n.src.stop(t+%s);
	};
	m.stop = function(){ m.job++; m.loading = false; if(m.ctx) m.fade(); };
	m.play = function(b64){
		const job = ++m.job;
		m.loading = true;
		if(!m.ctx){ try{ m.ctx = new AC({sampleRate:32000}); }catch(e){ m.ctx = new AC(); } }
		const raw = atob(b64), bytes = new Uint8Array(raw.length);
		for(let i=0;i<raw.length;i++) bytes[i] = raw.charCodeAt(i);
		m.ctx.decodeAudioData(bytes.buffer,function(buffer){
			if(job!==m.job) return;
			m.loading = false;
			m.fade();
			const src = m.ctx.createBufferSource(), gain = m.ctx.createGain(), t = m.ctx.currentTime;
			src.buffer = buffer; src.connect(gain); gain.connect(m.ctx.destination);
			gain.gain.setValueAtTime(0,t); gain.gain.linearRampToValueAtTime(%s,t+%s);
			src.start();
			m.now = {src:src,gain:gain,end:t+buffer.duration};
		},function(){ if(job===m.job) m.loading = false; });
	};
	m.left = function(){ return m.loading?999:m.now?m.now.end-m.ctx.currentTime:-1; };
	const wake = function(){ if(m.ctx&&m.ctx.state!=='running'&&!document.hidden) m.ctx.resume(); };
	for(const e of ['pointerdown','pointerup','touchend','keydown']) window.addEventListener(e,wake,true);
	document.addEventListener('visibilitychange',function(){ if(m.ctx) document.hidden?m.ctx.suspend():m.ctx.resume(); });
})()
"""
var mode := ""
var track := ""
var turn := 0
var check := 0.0
var closing := false
var web := OS.has_feature("web")
var players: Array[AudioStreamPlayer] = []
var fades: Array[Tween] = [null,null]
var active := 0


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	GameSettings.ensure_loaded()
	turn = randi()%LISTS.town.size()
	if web:
		JavaScriptBridge.eval(WEB%[FADE,FADE,db_to_linear(LEVEL_DB),FADE],true)
		return
	if AudioServer.get_bus_index("Music")<0:
		AudioServer.add_bus()
		AudioServer.set_bus_name(AudioServer.bus_count-1,"Music")
	for i in 2:
		var player := AudioStreamPlayer.new()
		player.bus = "Music"
		add_child(player)
		players.append(player)


## 告訴音樂現在是什麼場合："town"、"stage"、"boss"。同一個場合重複說沒有影響。
func want(next: String) -> void:
	if mode==next: return
	mode = next
	if GameSettings.music: play_next()


func toggle() -> void:
	GameSettings.music = not GameSettings.music
	GameSettings.save()
	if GameSettings.music and mode!="": play_next()
	else: silence()


func _process(delta: float) -> void:
	check -= delta
	if check>0 or closing or track=="": return
	check = 0.25
	if left()<FADE: play_next()


func left() -> float:
	if web: return float(JavaScriptBridge.eval("rpgMusic.left()",true))
	var player := players[active]
	return player.stream.get_length()-player.get_playback_position() if player.playing else -1.0


func play_next() -> void:
	if closing: return
	var list: Array = LISTS[mode]
	turn += 1
	track = list[turn%list.size()]
	check = 0.25
	var clip: AudioStreamMP3 = load("res://assets/music/"+track+".mp3")
	if web:
		JavaScriptBridge.eval("rpgMusic.play('"+Marshalls.raw_to_base64(clip.data)+"')",true)
		return
	fade_out(active)
	active = 1-active
	var player := players[active]
	if fades[active]: fades[active].kill()
	player.stream = clip
	player.volume_linear = 0
	player.play()
	fades[active] = create_tween()
	fades[active].tween_property(player,"volume_linear",db_to_linear(LEVEL_DB),FADE)


func fade_out(i: int) -> void:
	if fades[i]: fades[i].kill()
	if not players[i].playing: return
	fades[i] = create_tween()
	fades[i].tween_property(players[i],"volume_linear",0.0,FADE)
	fades[i].tween_callback(players[i].stop)


func silence() -> void:
	track = ""
	if web: JavaScriptBridge.eval("rpgMusic.stop()",true)
	else: fade_out(active)


## 關閉遊戲時由 Sounds 呼叫，回傳還要等混音器放手的音檔。
func release() -> Array:
	closing = true
	track = ""
	var clips := []
	for i in players.size():
		if fades[i]: fades[i].kill()
		players[i].stop()
		if players[i].stream: clips.append(weakref(players[i].stream))
		players[i].stream = null
	return clips
