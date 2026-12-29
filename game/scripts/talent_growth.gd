class_name TalentGrowth
extends RefCounted
## 進化天賦：每一轉一頁，每頁三棵樹。樹裡有進化（每招每一轉一段）和加屬性的節點，有的可以點好幾級。
## 後一轉的樹，最上面是前置：要先在前一轉學會那一段進化，下面那條路才點得下去。
## 資料來自 tools/growth_trees.js 與 battle_growth.js，經由 locales/advancement.json 的 growth 進來；
## 資料多一頁，畫面就多一個分頁，這裡沒有寫死有幾轉。
## 存檔的鍵是「樹:節點」、值是等級，例如 fire2:s1（火球的二轉進化）、fire:dmg0（火球傷害）。

const TIER_NAMES := ["一轉","二轉","三轉","四轉"]


## 這個職業用的是不是進化天賦。
static func on(job: String) -> bool:
	return Advancement.data.growth.jobs.has(Advancement.cls(job))


static func branches(job: String) -> Array:
	return Advancement.data.growth.jobs[Advancement.cls(job)]


## 一共有幾頁。
static func tiers(job: String) -> int:
	return branches(job)[0].pages.size()


## 三種語言寫在一起的一組字，挑現在的語言。
static func pick(words: Array) -> String:
	return words[{"en":1,"ja":2}.get(TranslationServer.get_locale().left(2),0)]


## 交給會自動翻譯的地方用：日文給中文原文，不然已經是日文的字會再被翻一次。
static func plain(words: Array) -> String:
	return words[1 if LocaleText.lang=="en" else 0]


## 職業等級到這裡，某一轉一共有幾點。
static func points(level: int, tier: int) -> int:
	var row: Dictionary = Advancement.data.growth.tiers[tier]
	return clampi(level-int(row.from),0,int(row.max))


static func tree_id(branch: String, tier: int) -> String:
	return branch+("" if tier==0 else str(tier+1))


static func key(branch: String, tier: int, id: String) -> String:
	return tree_id(branch,tier)+":"+id


## 第 index 個流派的三招基本招，創角介紹用。
static func moves(job: String, index: int) -> String:
	return (", " if LocaleText.lang=="en" else "、").join(branches(job)[index].skills.map(func(s): return plain(s.name)))


## 樹的 id 拆成 [流派, 第幾轉]。
static func split(id: String) -> Array:
	var branch := id.rstrip("0123456789")
	return [branch,maxi(0,int(id.substr(branch.length()))-1)]


static func branch_of(job: String, branch: String) -> Dictionary:
	for b: Dictionary in branches(job):
		if b.branch==branch: return b
	return {}


static func node(job: String, branch: String, tier: int, id: String) -> Dictionary:
	var b := branch_of(job,branch)
	if b.is_empty() or tier>=b.pages.size(): return {}
	for n: Dictionary in b.pages[tier].nodes:
		if n.id==id: return n
	return {}


static func level(levels: Dictionary, branch: String, tier: int, id: String) -> int:
	return int(levels.get(key(branch,tier,id),0))


## 一棵樹（或整頁）投入了幾點。
static func tree_spent(levels: Dictionary, branch: String, tier: int) -> int:
	var total := 0
	for k: String in levels:
		if k.begins_with(tree_id(branch,tier)+":"): total += int(levels[k])
	return total


static func spent(levels: Dictionary, tier: int) -> int:
	var total := 0
	for k: String in levels:
		if split(k.get_slice(":",0))[1]==tier: total += int(levels[k])
	return total


## 一招進化到第幾段了。
static func step(levels: Dictionary, branch: String, index: int) -> int:
	var n := 0
	while levels.has(key(branch,n,"s%d"%(index+1))): n += 1
	return n


## 前置是哪一招（0～2）；不是直接接在前置下面的節點回傳 -1。
static func source(job: String, branch: String, tier: int, n: Dictionary) -> int:
	return branch_of(job,branch).pages[tier].pre.find(n.c) if n.from.is_empty() else -1


## 箭頭來源那一格。
static func parent(job: String, branch: String, tier: int, n: Dictionary) -> Dictionary:
	if n.from.is_empty(): return {}
	for o: Dictionary in branch_of(job,branch).pages[tier].nodes:
		if o.r==n.from[0] and o.c==n.from[1]: return o
	return {}


## 不能點的原因；可以點就回傳空字串。
static func blocked(levels: Dictionary, left: int, job: String, branch: String, tier: int, id: String) -> String:
	var n := node(job,branch,tier,id)
	if n.is_empty(): return "沒有這個節點"
	if level(levels,branch,tier,id)>=int(n.max): return "已點滿"
	var from := source(job,branch,tier,n)
	if from>=0 and tier>0 and not levels.has(key(branch,tier-1,"s%d"%(from+1))):
		return TranslationServer.translate("要先在%s學會「%s」")%[TranslationServer.translate(TIER_NAMES[tier-1]),pick(branch_of(job,branch).skills[from].steps[tier-1].name)]
	var up := parent(job,branch,tier,n)
	if not up.is_empty() and level(levels,branch,tier,up.id)<int(up.max):
		return TranslationServer.translate("要先點滿「%s」")%title(job,branch,tier,up)
	var need := int(n.r)*int(Advancement.data.growth.gate)
	if tree_spent(levels,branch,tier)<need: return TranslationServer.translate("這棵樹要先投入 %d 點")%need
	if left<=0: return "天賦點不夠"
	return ""


static func title(job: String, branch: String, tier: int, n: Dictionary) -> String:
	var b := branch_of(job,branch)
	if n.step>=0: return pick(b.skills[n.step].steps[tier].name)
	var word := pick(Advancement.data.growth.stats[n.stat][3])
	if n.skill<0: return word
	return pick(["%s%s","%s %s","%s%s"])%[pick(b.skills[n.skill].name),word]


static func icon(job: String, branch: String, tier: int, n: Dictionary) -> String:
	if n.step>=0: return skill_icon(job,branch_of(job,branch).skills[n.step].steps[tier].slot)
	return Advancement.data.growth.stats[n.stat][0]+".png"


static func skill_icon(job: String, slot: int) -> String:
	return "fx:%d:%d"%[Advancement.data.growth.order.find(Advancement.cls(job)),slot]


## 加到第 lv 級一共多少，例如「+9%」。
static func amount(n: Dictionary, lv: int) -> String:
	var row: Array = Advancement.data.growth.stats[n.stat]
	var v: float = row[1]*lv
	var words := str(roundi(v*100))+"%" if row[2]=="%" else (("%.1f"%v).trim_suffix(".0"))
	return "+"+words+(TranslationServer.translate(" 秒") if row[2]=="s" else "")


## 收回一級；因此不合規則的（後面的、下一轉的）一起收回。
static func drop(levels: Dictionary, job: String, branch: String, tier: int, id: String) -> Dictionary:
	var rest := levels.duplicate()
	var k := key(branch,tier,id)
	rest[k] = int(rest.get(k,0))-1
	if rest[k]<=0: rest.erase(k)
	return rebuilt(rest,range(tiers(job)).map(func(_t): return 999),job)


## 從頭一級一級重點一次，只留下走得到、點數也夠的。budgets 是每一轉各有幾點。
static func rebuilt(levels: Dictionary, budgets: Array, job: String) -> Dictionary:
	var out := {}
	for tier in tiers(job):
		var left := int(budgets[tier])
		var again := true
		while again:
			again = false
			for b: Dictionary in branches(job):
				for n: Dictionary in b.pages[tier].nodes:
					var k := key(b.branch,tier,n.id)
					while int(out.get(k,0))<int(levels.get(k,0)) and blocked(out,left,job,b.branch,tier,n.id)=="":
						out[k] = int(out.get(k,0))+1
						left -= 1
						again = true
	return out


## 存檔裡有沒有改版前的節點。
static func outdated(levels: Dictionary, job: String) -> bool:
	for k: String in levels:
		var at := split(k.get_slice(":",0))
		if node(job,at[0],at[1],k.get_slice(":",1)).is_empty(): return true
	return false
