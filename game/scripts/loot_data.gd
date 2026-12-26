class_name LootData
extends RefCounted
## 索引沿用圖鑑的素材名稱。數值獨立於顯示文字。
const BASE := {
	"iron_sword": {"name": "鐵劍", "slot": "武器", "item": "longsword"},
	"oak_staff": {"name": "橡木杖", "slot": "武器", "item": "staff"},
	"dagger": {"name": "匕首", "slot": "武器", "item": "blade"},
	"bow": {"name": "獵弓", "slot": "武器", "item": "gloves"},
	"buckler": {"name": "圓盾", "slot": "盾牌", "item": "plate"},
	"rune_shield": {"name": "符文盾", "slot": "盾牌", "item": "robe"},
	"holy_shield": {"name": "聖徽盾", "slot": "盾牌", "item": "crest"},
	"helmet": {"name": "鐵盔", "slot": "頭部（上）", "item": "orb"},
	"wizard_hat": {"name": "巫師帽", "slot": "頭部（上）", "item": "spellbook"},
	"feather_cap": {"name": "羽飾帽", "slot": "頭部（上）", "item": "lens"},
	"goggles": {"name": "護目鏡", "slot": "頭部（中）", "item": "lens"},
	"earrings": {"name": "耳墜", "slot": "頭部（中）", "item": "coin"},
	"mask": {"name": "面罩", "slot": "頭部（下）", "item": "cloak"},
	"tusk_mask": {"name": "獠牙面具", "slot": "頭部（下）", "item": "fang"},
	"mail": {"name": "鎖甲", "slot": "護甲", "item": "plate"},
	"silk": {"name": "絲袍", "slot": "護甲", "item": "robe"},
	"leather": {"name": "皮衣", "slot": "護甲", "item": "cloak"},
	"cape": {"name": "厚披風", "slot": "披肩", "item": "orb"},
	"night_cloak": {"name": "夜行斗篷", "slot": "披肩", "item": "cloak"},
	"sprint_boots": {"name": "疾行靴", "slot": "鞋子", "item": "boots"},
	"travel_boots": {"name": "旅人靴", "slot": "鞋子", "item": "regen_ring"},
	"ruby_ring": {"name": "紅寶石戒指", "slot": "飾品", "item": "regen_ring"},
	"clover": {"name": "幸運草項鍊", "slot": "飾品", "item": "coin"},
	"medal": {"name": "勇者徽章", "slot": "飾品", "item": "orb"},
}

const CARDS := {
	# 舊版存檔的小王卡，只供匯入。
	"tick_king": {"name":"巨蜱王卡","stats":{"defense":5,"max_hp":10}},
	"spore_tree": {"name":"孢子母樹卡","stats":{"hp_regen":0.4,"max_hp":10}},
	"giant_lizard": {"name":"裂鱗巨蜥卡","stats":{"move_speed":0.04,"dodge_rate":0.01}},
	"crystal_queen": {"name":"晶甲女王卡","stats":{"shield":14,"defense":3}},
	"choking_fog": {"name":"窒息之霧卡","stats":{"dodge_rate":0.03,"magic_defense":4}},
	"cave_singer": {"name":"風洞歌者卡","stats":{"attack_speed":0.05,"cast_speed":0.05,"crit_rate":0.01}},
	"clot_general": {"name":"凝血將軍卡","stats":{"max_hp":30,"hp_regen":0.3}},
	"white_captain": {"name":"白衛隊長卡","stats":{"phys_damage":0.06,"magic_damage":0.06,"crit_rate":0.02}},
	"crab_empress": {"name":"骸蟹女皇卡","stats":{"move_speed":0.05,"defense":5}},
	"marrow_sage": {"name":"髓液賢者卡","stats":{"crit_rate":0.04,"crit_damage":0.1}},
	"left_heart": {"name":"左心之主卡","stats":{"phys_damage":0.07,"magic_damage":0.07,"lifesteal":0.008}},
	"right_heart": {"name":"右心之主卡","stats":{"max_hp":45,"defense":6}},

	"mossball": {"name": "苔蘚球卡", "stats": {"max_hp": 15}},
	"flea": {"name": "鬃毛跳蚤卡", "stats": {"move_speed": 0.03}},
	"tick": {"name": "甲殼蜱卡", "stats": {"defense": 4}},
	"sporecap": {"name": "孢子蕈卡", "stats": {"magic_damage": 0.05}},
	"bloater": {"name": "脹氣蟲卡", "stats": {"crit_damage": 0.12}},
	"molter": {"name": "蛻皮蟲卡", "stats": {"hp_regen": 0.3}},
	"horn_king": {"name": "蝕角獸王卡", "stats": {"phys_damage": 0.06, "max_hp": 20}},
	"scale_ant": {"name": "鱗屑蟻卡", "stats": {"phys_damage": 0.05}},
	"canyon_lizard": {"name": "峽風蜥卡", "stats": {"attack_speed": 0.04}},
	"crystal_crab": {"name": "晶殼蟹卡", "stats": {"shield": 12}},
	"spine_bug": {"name": "刺鱗蟲卡", "stats": {"crit_rate": 0.02}},
	"crystal_bomb": {"name": "晶爆蟲卡", "stats": {"drop_rate": 0.05}},
	"scale_drill": {"name": "鑽鱗蟲卡", "stats": {"dodge_rate": 0.02}},
	"scale_reaper": {"name": "剝鱗者卡", "stats": {"attack_speed": 0.06, "crit_rate": 0.03}},
	"air_float": {"name": "氣囊浮游卡", "stats": {"max_hp": 22}},
	"wind_bat": {"name": "風刃燕蝠卡", "stats": {"move_speed": 0.045}},
	"slime": {"name": "黏液塊卡", "stats": {"magic_defense": 6}},
	"mist_worm": {"name": "噴霧管蟲卡", "stats": {"cast_speed": 0.06}},
	"gas_bag": {"name": "氣爆囊卡", "stats": {"crit_damage": 0.18}},
	"echo_moth": {"name": "共鳴蛾卡", "stats": {"agility": 2}},
	"wind_queen": {"name": "喘鳴女王卡", "stats": {"cast_speed": 0.08, "magic_damage": 0.06}},
	"red_cell": {"name": "赤球卡", "stats": {"lifesteal": 0.01}},
	"leech": {"name": "血蛭卡", "stats": {"attack_speed": 0.06}},
	"clot_giant": {"name": "凝塊巨人卡", "stats": {"defense": 6}},
	"white_guard": {"name": "白衛兵卡", "stats": {"magic_damage": 0.075}},
	"pustule": {"name": "膿皰卡", "stats": {"drop_rate": 0.075}},
	"transfuser": {"name": "輸血蟲卡", "stats": {"hp_regen": 0.45}},
	"tide_lord": {"name": "赤潮君主卡", "stats": {"lifesteal": 0.015, "max_hp": 40}},
	"bone_grub": {"name": "骨屑蟲卡", "stats": {"phys_damage": 0.1}},
	"marrow_bat": {"name": "髓蝠卡", "stats": {"dodge_rate": 0.04}},
	"rib_guard": {"name": "肋骨衛士卡", "stats": {"shield": 24}},
	"bone_priest": {"name": "骨針祭司卡", "stats": {"crit_rate": 0.04}},
	"bone_bomb": {"name": "鈣化爆骨卡", "stats": {"strength": 3}},
	"bone_crab": {"name": "骸蟹卡", "stats": {"constitution": 3}},
	"spine_archbishop": {"name": "脊柱大主教卡", "stats": {"defense": 8, "magic_defense": 8}},
	"blight_spore": {"name": "蝕病孢子卡", "stats": {"magic_damage": 0.1}},
	"hearth_flame": {"name": "心火精卡", "stats": {"cast_speed": 0.08}},
	"valve_guard": {"name": "瓣膜守衛卡", "stats": {"max_hp": 30}},
	"blight_mage": {"name": "蝕脈術者卡", "stats": {"intelligence": 3}},
	"pulse": {"name": "搏動瘤卡", "stats": {"crit_damage": 0.24}},
	"growth": {"name": "蝕病觸鬚卡", "stats": {"lifesteal": 0.015}},
	"heart_blight": {"name": "蝕心卡", "stats": {"phys_damage": 0.1, "magic_damage": 0.1, "crit_damage": 0.2}},
}

const PETS := {
	"mossball": {"name": "小苔蘚球", "stats": {"hp_regen": 0.2}},
	"flea": {"name": "小跳蚤", "stats": {"move_speed": 0.015}},
	"molter": {"name": "小蛻皮蟲", "stats": {"max_hp": 10}},
	"horn_king": {"name": "幼角獸", "stats": {"phys_damage": 0.02}},
	"scale_ant": {"name": "小鱗蟻", "stats": {"defense": 2}},
	"canyon_lizard": {"name": "小峽蜥", "stats": {"attack_speed": 0.02}},
	"scale_drill": {"name": "小鑽鱗蟲", "stats": {"dodge_rate": 0.01}},
	"scale_reaper": {"name": "幼剝鱗者", "stats": {"crit_rate": 0.015}},
	"air_float": {"name": "小浮游", "stats": {"magic_defense": 2}},
	"wind_bat": {"name": "小燕蝠", "stats": {"attack_speed": 0.03}},
	"echo_moth": {"name": "小共鳴蛾", "stats": {"cast_speed": 0.03}},
	"wind_queen": {"name": "幼女王", "stats": {"magic_damage": 0.03}},
	"red_cell": {"name": "小赤球", "stats": {"max_hp": 20}},
	"leech": {"name": "小血蛭", "stats": {"lifesteal": 0.003}},
	"transfuser": {"name": "小輸血蟲", "stats": {"hp_regen": 0.4}},
	"tide_lord": {"name": "幼君主", "stats": {"drop_rate": 0.05}},
	"bone_grub": {"name": "小骨屑蟲", "stats": {"defense": 4}},
	"marrow_bat": {"name": "小髓蝠", "stats": {"dodge_rate": 0.015}},
	"bone_crab": {"name": "小骸蟹", "stats": {"shield": 10}},
	"spine_archbishop": {"name": "幼主教", "stats": {"crit_damage": 0.08}},
	"blight_spore": {"name": "小孢子", "stats": {"magic_damage": 0.04}},
	"hearth_flame": {"name": "小心火", "stats": {"cast_speed": 0.04}},
	"growth": {"name": "小觸鬚", "stats": {"phys_damage": 0.04}},
	"heart_blight": {"name": "幼蝕心", "stats": {"phys_damage": 0.03, "magic_damage": 0.03}},
}

const SLOTS := ["武器","盾牌","頭部（上）","頭部（中）","頭部（下）","護甲","披肩","鞋子","飾品","飾品Ⅱ"]
const SOCKETS := [0,1,1,2,2,2]
const PREFIX := [0,1,2,2,3,4]
const SELL := [10,20,40,80,160,400]
const SUCCESS := [100,100,100,100,80,65,50,40,30,20]
const STONES := ["低階","中階","高階"]
const BOND := [0,30,90,180,300]
const EVOLVE_COST := [1500,6000]
const MULT := [1.0,1.2,1.4,1.7,2.0,2.5]


static func roll(stage: int, enemy: Enemy, rate: float, rng: RandomNumberGenerator) -> Array[Dictionary]:
	var drops: Array[Dictionary] = []
	var boss := enemy.rank=="boss"
	var mini := enemy.rank=="miniboss"
	var elite := enemy.is_elite
	var kind := enemy.kind
	if not mini and not CARDS.has(kind): return drops
	var gear_chance := 0.5 if mini else (0.15 if elite else 0.0005)
	if boss or rng.randf()<gear_chance*rate:
		var r := rng.randf()
		var quality := 0
		for threshold in [0.50,0.78,0.92,0.97,0.995]:
			if r>=threshold: quality += 1
		if boss: quality = maxi(quality,2)
		var base: String = BASE.keys()[rng.randi_range(0,BASE.size()-1)]
		drops.append(make_gear(base,stage,quality,rng))
	if boss or mini or elite or rng.randf()<0.0002*rate:
		drops.append({"type":"stone","id":stone_id(stage),"count":3 if boss else 1})
	if mini: return drops
	if rng.randf()<(0.10 if boss else (0.02 if elite else 0.0002))*rate:
		drops.append({"type":"card","id":kind})
	if PETS.has(kind) and rng.randf()<(0.05 if boss else (0.01 if elite else 0.0001))*rate:
		drops.append({"type":"egg","id":kind})
	return drops


static func stone_id(stage: int) -> String:
	return STONES[floori((stage-1)/2.0)]


static func make_gear(base: String, stage: int, quality: int, rng: RandomNumberGenerator) -> Dictionary:
	var gear := {"type":"gear","id":base,"stage":stage,"q":quality,"plus":0,"prefix":"","extra":"","cards":[]}
	if quality>0: gear.prefix = GameData.ATTRS[rng.randi_range(0,5)]
	if quality>=3:
		var pool := RunItems.DATA.keys()
		pool.erase(BASE[base].item)
		gear.extra = pool[rng.randi_range(0,pool.size()-1)]
	return gear


static func sockets(g: Dictionary) -> int:
	return int(g.get("slots",SOCKETS[g.q]))


static func base_name(g: Dictionary) -> String:
	if not g.has("legacy_base"): return BASE[g.id].name
	if LegacyIds.RANKS.has(g.legacy_base): return LegacyIds.RANKS[g.legacy_base][int(g.rank)-1]
	return LegacyIds.GEAR[g.legacy_base][1]


static func score(g: Dictionary) -> int:
	var value: float = 10*g.stage*MULT[g.q]*g.get("roll",1.0)*[1.0,1.15,1.3][int(g.get("rank",1))-1]+2*g.plus+5*g.cards.size()
	if g.has("legacy_base"): value += 10*g.stage*MULT[g.q]*g.roll*[1.0,1.15,1.3][int(g.rank)-1]*(Advancement.data.bases[g.legacy_base].power-1)
	# 分數不隨等級變動，用滿級的倍率算。
	value *= ClassSets.power(g,75)
	for line in g.get("legacy_lines",[]): value += 1+3*line.get("p",0)
	for a in g.get("afx",[]): value += 4+6*a.p+(12 if a.has("fz") else 0)
	return roundi(value)


## 寵物進化後會換名字。
static func pet_name(id: String, evo: int) -> String:
	return PETS[id].name if evo<=0 else Advancement.data.petSources[LegacyIds.PETS.find_key(id)][3][mini(evo,2)-1]


static func title(d: Dictionary) -> String:
	match d.type:
		"stone": return ("" if d.id=="通用" else d.id)+"精煉石 ×%d"%d.count
		"card": return CARDS[d.id].name
		"egg": return PETS[d.id].name+"蛋"
		"pet": return PETS[d.id].name
	var prefix := "" if d.prefix=="" else str(GameData.ATTR_NAMES[d.prefix])+"之"
	return ("+%d "%d.plus if d.plus else "")+prefix+base_name(d)


static func icon(d: Dictionary) -> Texture2D:
	var file := "codex/%s_%s.png"%[d.type,d.id]
	if d.has("legacy_base"):
		file = "legacy/equip_"+d.legacy_base+("_%d"%d.rank if d.rank>1 else "")+".webp"
	if d.type=="card": file = "codex/enemy_%s.png"%d.id
	if d.type=="stone": file = RunItems.icon(["low_stone","mid_stone","high_stone"][STONES.find(d.id)])
	var tex := SpriteLibrary.texture(file)
	if tex==null or tex.get_width()==tex.get_height(): return tex
	var frame := AtlasTexture.new()
	frame.atlas = tex
	frame.region = Rect2(0,0,SpriteLibrary.CELL,SpriteLibrary.CELL)
	return frame


static func gear_stats(g: Dictionary, offhand := false) -> Dictionary:
	if g.has("legacy_base"): return LegacySave.gear_stats(g,offhand)
	var item: Dictionary = RunItems.DATA[BASE[g.id].item]
	var result := {item.stat:item.amount*(1+0.2*(g.stage-1))*MULT[g.q]*(1+g.plus*0.05)}
	if offhand and BASE[g.id].slot=="武器": result[item.stat] *= Advancement.data.offhandAtk
	if g.prefix!="": result[g.prefix] = result.get(g.prefix,0)+PREFIX[g.q]
	if g.extra!="":
		var extra: Dictionary = RunItems.DATA[g.extra]
		result[extra.stat] = extra.amount*0.5*MULT[g.q]
	return result


static func describe(values: Dictionary) -> String:
	var parts := PackedStringArray()
	for key in values:
		if key in GameData.ATTRS:
			parts.append("%s +%d"%[GameData.ATTR_NAMES[key],values[key]])
			continue
		for item in RunItems.DATA.values():
			if item.stat!=key: continue
			var flat: bool = key in ["max_hp","hp_regen","defense","magic_defense","shield"]
			var value := String.num(values[key]*(1 if flat else 100),2 if flat else 1)
			parts.append(item.label+" +"+value+("" if flat else "%"))
			break
	return "　".join(parts)
