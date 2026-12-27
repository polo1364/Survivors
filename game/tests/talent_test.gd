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
	check(not save.learn_talent("mage","fire2","late"),"第二排要先點上一排")
	check(save.learn_talent("mage","fire2","b_shot") and save.learn_talent("mage","fire","main") and save.learn_talent("mage","fire3","saint"),"三轉都點得下去")
	check(not save.learn_talent("thief","hook2","b_shot"),"還沒二轉不能點二轉")
	check(Advancement.request(save).profile.talents=={"fire2":{"b_shot":1},"fire":{"main":1},"fire3":{"saint":1}},"送進戰鬥的天賦")
	save.use_talent_set("mage",1)
	check(save.talent_points_left("mage",1)==30,"配置 2 是空的")
	save.use_talent_set("mage",0)
	check(save.talent_points_left("mage",1)==29,"配置 1 還在")
	var kept: Dictionary = JSON.parse_string(JSON.stringify(save.to_dict()))
	save.from_dict(kept)
	check(save.talent_points_left("mage",2)==24 and save.talent_refund.is_empty(),"重讀之後不變")
	save.reset_talents("mage",1)
	check(save.talent_points_left("mage",1)==30 and save.talent_points_left("mage",0)==19,"只重置二轉")
	print("talent ok" if failed==0 else "失敗 %d 項"%failed)
	quit(mini(failed,1))
