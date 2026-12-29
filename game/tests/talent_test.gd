extends SceneTree
## 天賦樹：15 個職業、三轉、三棵樹都走得出來；推薦配點用得完；舊存檔的點數全部退回。

var failed := 0


func _initialize() -> void: run.call_deferred()

func check(ok: bool, what: String) -> void:
	if not ok:
		failed += 1
		printerr("失敗：",what)


func run() -> void:
	for lang in ["zh","en","ja"]:
		LocaleText.set_language(lang)
		for job: String in Jobs.IDS:
			for tier in 3:
				for id: String in TalentTrees.ids(job,tier):
					var tree := TalentTrees.tree(id)
					check(tree.nodes.size()==20,id+" 節點數")
					var names := {}
					for n: Dictionary in tree.nodes:
						names[n.name] = true
						check(SpriteLibrary.texture(n.icon)!=null,id+" 沒有圖示 "+n.icon)
						check(not "{" in n.text and n.text.length()>5,id+":"+n.id+" 說明 "+n.text)
						if lang=="en":
							
							var words := str(TranslationServer.translate(n.name))+" "+str(TranslationServer.translate(n.text))
							var odd := false
							for i in words.length(): odd = odd or words.unicode_at(i)>=0x2E80
							check(not odd,id+":"+n.id+" 沒翻譯 "+words)
					check(names.size()==20,"%s %s 節點名稱重複"%[lang,id])
					# 每個節點都點得到
					for n: Dictionary in tree.nodes:
						var levels := {}
						var reached := false
						for other in 40:
							if TalentTrees.blocked(levels,1,id,n.id)=="":
								reached = true
								break
							var before := levels.size()
							for o: Dictionary in tree.nodes:
								if o.id!=n.id and TalentTrees.blocked(levels,1,id,o.id)=="" and not TalentTrees.has_rival(levels,id,o):
									TalentTrees.learn(levels,id,o.id)
									break
							if levels.size()==before: break
						check(reached,id+":"+n.id+" 點不到")
				if lang!="zh": continue
				var points: int = [20,30,25][tier]
				for recipe: Array in TalentTrees.recipes(job,tier):
					var levels := TalentTrees.recommended(recipe,points)
					check(levels.size()==points,"%s 推薦配點只有 %d 點"%[recipe,levels.size()])
					check(TalentTrees.route(levels,job,tier)[2],"%s 推薦配點沒拿到路線獎勵"%[recipe])
					check(TalentTrees.rebuilt(levels,[points,points,points],TalentTrees.ids(job,tier)).size()==points,"%s 推薦配點走不出來"%[recipe])
	LocaleText.set_language("zh")
	# 舊存檔：一轉、二轉、三轉的舊天賦全部退回，而且只提醒有舊天賦的職業。
	var save: SaveStore = root.get_node("SaveData")
	save.path = "user://talent_test.json"
	save.from_dict({"selected_job":"mage","jobs":{"mage":{"level":75,"exp":0},"thief":{"level":30,"exp":0}},
		"talents":{"mage":{"mage_0:main":5,"mage_0:support":3},"thief":{}},"legacy":{"ranks":{"mage":2},"advanced":{"fire2":{"power":5},"bolt3":{"stat":2}}}})
	check(save.talent_refund.has("mage") and not save.talent_refund.has("thief"),"退點提醒")
	check(not save.legacy.has("advanced"),"舊的二、三轉天賦清掉")
	check([0,1,2].map(func(t): return save.talent_points_left("mage",t))==[20,30,25],"點數全部退回")
	check(not save.learn_talent("mage","fire","crit"),"箭頭來源還沒點，後面的不能點")
	check(not save.learn_talent("mage","fire","s1"),"要先點滿箭頭來源")
	check(not save.learn_talent("mage","fire2","area0"),"沒有一轉進化就點不了二轉")
	for step in [["fire","dmg0",5],["fire","s1",1],["fire2","area0",5],["fire2","s1",1],["fire3","dmg0",5]]:
		for i in step[2]: check(save.learn_talent("mage",step[0],step[1]),"%s:%s 點得下去"%[step[0],step[1]])
	check(not save.learn_talent("mage","fire","dmg0"),"點滿就不能再點")
	check(not save.learn_talent("thief","hook2","b_shot"),"還沒二轉不能點二轉")
	check(Advancement.request(save).profile.talents=={"fire":{"dmg0":5,"s1":1},"fire2":{"area0":5,"s1":1},"fire3":{"dmg0":5}},"送進戰鬥的天賦")
	save.use_talent_set("mage",1)
	check(save.talent_points_left("mage",1)==30,"配置 2 是空的")
	save.use_talent_set("mage",0)
	check(save.talent_points_left("mage",1)==24,"配置 1 還在")
	var kept: Dictionary = JSON.parse_string(JSON.stringify(save.to_dict()))
	save.from_dict(kept)
	check(save.talent_points_left("mage",2)==20 and save.talent_refund.is_empty(),"重讀之後不變")
	save.reset_talents("mage",1)
	check(save.talent_points_left("mage",1)==30 and save.talent_points_left("mage",0)==14,"重置二轉不動一轉")
	check(save.talent_points_left("mage",2)==25,"靠二轉開啟的三轉一起退")
	save.from_dict(kept)
	check(save.drop_talent("mage","fire",0,"dmg0")==13,"收回一轉的一級，靠它開啟的全部退回")
	check(save.talent_levels("mage")=={"fire:dmg0":4},"只剩火球傷害 4 級")
	# 只進化一招時，那一條路上的每一格都要點得到，不用靠別條路湊點數。
	for job: String in Jobs.IDS:
		for b: Dictionary in TalentGrowth.branches(job):
			for tier in TalentGrowth.tiers(job):
				for line in 3:
					var levels := {}
					for t in tier: levels[TalentGrowth.key(b.branch,t,"s%d"%(line+1))] = 1
					var more := true
					while more:
						more = false
						for n: Dictionary in b.pages[tier].nodes:
							var k := TalentGrowth.key(b.branch,tier,n.id)
							var first := n
							while not TalentGrowth.parent(job,b.branch,tier,first).is_empty(): first = TalentGrowth.parent(job,b.branch,tier,first)
							if levels.has(k) or TalentGrowth.source(job,b.branch,tier,first)!=line: continue
							if TalentGrowth.blocked(levels,1,job,b.branch,tier,n.id)=="":
								levels[k] = int(n.max)
								more = true
					for n: Dictionary in b.pages[tier].nodes:
						var first := n
						while not TalentGrowth.parent(job,b.branch,tier,first).is_empty(): first = TalentGrowth.parent(job,b.branch,tier,first)
						if TalentGrowth.source(job,b.branch,tier,first)==line: check(levels.has(TalentGrowth.key(b.branch,tier,n.id)),"%s 第 %d 轉只走一條路點不到 %s"%[b.name,tier+1,TalentGrowth.title(job,b.branch,tier,n)])
	# 進化天賦的每一格都有名字、圖示、說明，而且走得到。
	for lang: String in ["zh","en","ja"]:
		LocaleText.set_language(lang)
		for tier in TalentGrowth.tiers("mage"):
			for b: Dictionary in TalentGrowth.branches("mage"):
				var full := {}
				for t in tier:
					for i in 3: full[TalentGrowth.key(b.branch,t,"s%d"%(i+1))] = 1
				for n: Dictionary in b.pages[tier].nodes: full[TalentGrowth.key(b.branch,tier,n.id)] = int(n.max)
				var before := {}
				for k: String in full:
					if TalentGrowth.split(k.get_slice(":",0))[1]<tier: before[k] = 1
				var left := b.pages[tier].nodes.size() as int
				for turn in left:
					for n: Dictionary in b.pages[tier].nodes:
						while TalentGrowth.blocked(before,1,"mage",b.branch,tier,n.id)=="": before[TalentGrowth.key(b.branch,tier,n.id)] = TalentGrowth.level(before,b.branch,tier,n.id)+1
				check(before==full,"%s%d 有點不到的格子"%[b.branch,tier])
				for n: Dictionary in b.pages[tier].nodes:
					var words := TalentGrowth.title("mage",b.branch,tier,n)+("" if n.step>=0 else TalentGrowth.amount(n,1))
					check(SpriteLibrary.texture(TalentGrowth.icon("mage",b.branch,tier,n))!=null and words!="","%s%d %s 缺圖示"%[b.branch,tier,n.id])
					if lang=="en": check(RegEx.create_from_string("[一-龥ぁ-ん]").search(words)==null,"沒翻譯 "+words)
	LocaleText.set_language("zh")
	print("talent ok" if failed==0 else "失敗 %d 項"%failed)
	quit(mini(failed,1))
