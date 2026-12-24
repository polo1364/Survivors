extends SceneTree
## 地上每一種掉落物都要有自己的圖，不能退回成同一種圓點。

func _initialize() -> void:
	var missing := []
	for id in LegacyIds.GEAR:
		if LootData.icon({"type":"gear","id":id,"legacy_base":id,"rank":1})==null: missing.append("gear "+id)
	for id in LegacyIds.CARDS:
		if LootData.icon({"type":"card","id":LegacyIds.CARDS[id]})==null: missing.append("card "+id)
	for id in LegacyIds.PETS:
		if LootData.icon({"type":"egg","id":LegacyIds.PETS[id]})==null: missing.append("egg "+id)
	if LootData.icon({"type":"stone","id":LootData.STONES[1]})==null: missing.append("stone")
	for id in ["chest","gold","magnet","rage","haste","guard"]:
		if SpriteLibrary.texture(RunItems.icon(id))==null: missing.append(id)
	if SpriteLibrary.texture("pickup_potion.png")==null: missing.append("heal")
	print("缺圖：",missing)
	print("PASS" if missing.is_empty() else "FAIL")
	quit(0 if missing.is_empty() else 1)
