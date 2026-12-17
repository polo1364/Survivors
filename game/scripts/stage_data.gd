class_name StageData
extends RefCounted
## 關卡編號從 1 起算。沿用圖鑑的六種原型、兩名小王、首領的順序。
const PAGES = preload("res://scripts/field_guide_data.gd").PAGES[0]
const TITLES := ["背脊草原","鱗片峽谷","肺之風洞","血脈運河","骨骸聖堂","心臟熔爐"]
const LEVELS := ["1–8","9–16","17–24","25–32","33–41","42–50"]
const GEAR := [0,80,160,260,380,500]
const HP := [1.0,1.8,3.0,5.0,8.0,13.0]
const DAMAGE := [1.0,1.6,2.5,4.0,6.0,9.0]
const TIMES := [[180,360,600],[180,360,600],[240,480,720],[240,480,720],[300,600,900],[300,600,900]]
const BASE := ["mossball","flea","tick","sporecap","bloater","molter","tick_king","spore_tree","horn_king"]
## 第二至六關招式間隔為初版秒數，招式前搖由 StageEvents 處理。
const MOVES := [
	[],
	[{"甩尾":5.0},{"晶簇":6.0},{"連續撲擊":6.0,"落鱗":9.0}],
	[{"毒霧":7.0},{"聲波":6.0},{"吸氣":6.0,"吐息":8.0}],
	[{"分裂":9.0},{"針刺":5.0},{"赤潮":7.0,"召喚":10.0}],
	[{"橫衝":6.0},{"骨柱":7.0},{"骨雨":7.0,"骨籠":11.0}],
	[{"血環":6.0},{"牽引爆發":7.0},{"蝕潮":7.0,"心跳":10.0}]
]
var number: int
var title: String
var ground: String
var boss_time: float
var damage_scale: float
var schedule: Array[Dictionary] = []
var kinds: Array[String] = []
var definitions := {}


func _init(stage := 1) -> void:
	number = stage
	var index := stage-1
	title = TITLES[index]
	ground = "ground_grass.png" if stage==1 else "codex/floor%d.png" % stage
	boss_time = TIMES[index][2]
	damage_scale = DAMAGE[index]
	for i in 9:
		var entry: Array = PAGES[index][2][i]
		var kind := String(entry[1]).trim_prefix("codex/enemy_")
		kinds.append(kind)
		if i>=6:
			schedule.append({"time":float(TIMES[index][i-6]),"kind":kind})
		if stage==1:
			continue
		var data := GameData.enemy_def(BASE[i]).duplicate(true)
		data.name = entry[0]
		data.art = entry[1]+".png"
		data.hp *= HP[index]
		data.damage *= damage_scale
		data.erase("splits_into")
		if i>=6:
			data.speed = 85.0 if i<8 else 94.0
			data.moves = {}
			var moves: Dictionary = MOVES[index][i-6]
			for move in moves:
				data.moves[move] = {"interval":moves[move]}
		if kind=="growth":
			data.speed = 0.0
			data.behavior = "anchored"
		definitions[kind] = data


func definition(kind: String) -> Dictionary:
	return definitions[kind] if definitions.has(kind) else GameData.enemy_def(kind)


func available(elapsed: float) -> Array[String]:
	var result := GameData.spawn_kinds(elapsed,boss_time)
	for i in result.size():
		result[i] = kinds[BASE.find(result[i])]
	return result


func countdown(elapsed: float, final: bool) -> float:
	for entry in schedule:
		if (entry.time == boss_time) == final and entry.time > elapsed:
			return entry.time - elapsed
	return -1.0
