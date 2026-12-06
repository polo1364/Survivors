# RPG Survivors translation core glossary (zh-Hant → en / ja)

The game: an original action roguelite ("survivors-like"). The town 脊城 sits on the back of a colossal beast named 嶽; players fight through its body (plains on its back, canyon of scales, lung caves, vein canals, bone cathedral, heart forge) to stop a disease called 蝕病 spreading from its heart. Tone: warm, slightly whimsical, concise UI text.

Rules for every translator:
- Keep placeholders like `{0}` `{1}` exactly (same numbers, each one used exactly once). Keep digits, %, +, −, ×, Lv, HTML entities exactly.
- UI text must be SHORT. English: Title Case for names (skills, items, enemies, jobs); sentence case for descriptions; no trailing period on short labels. Japanese: natural game UI Japanese (です/ます not needed in UI labels; NPC lines may use natural speech).
- Single-character keys whose context includes `glyph:` are icon letters drawn in a small circle: give EN a 1–2 letter abbreviation, JA a single kanji.
- Keys that are just a single common character (秒, 次, 隻, 張, 點, 在, 或 …) are fragments concatenated with numbers: translate them as the bare unit word (sec, times/×, …). For counters (隻/張/個/顆) EN: give the most neutral noun or empty-ish word that reads OK after a number ("隻"→"", acceptable to return the key's meaning like "pcs"?). Prefer: 秒→"s", 次→"×" only if clearly a count suffix; when unsure use the plain meaning.
- 「」 quotes around names: EN use “ ” → write as "Name" with straight double quotes; JA keep 「」.

| zh | en | ja |
|---|---|---|
| RPG Survivors | RPG Survivors | RPG Survivors |
| 脊城 | Spinehold | 脊城 |
| 嶽 | Yue | 嶽（ガク） first mention, otherwise 嶽 |
| 蝕病 | the Blight | 蝕病 |
| 蝕化等級 | Blight Level | 蝕化レベル |
| 背脊草原 | Dorsal Plains | 背脊草原 |
| 鱗片峽谷 | Scale Canyon | 鱗片峡谷 |
| 肺之風洞 | Lung Wind Caves | 肺の風洞 |
| 血脈運河 | Vein Canals | 血脈運河 |
| 骨骸聖堂 | Bone Cathedral | 骨骸聖堂 |
| 心臟熔爐 | Heart Forge | 心臓の溶炉 |
| 劍士 / 劍豪 / 破軍劍客 | Swordsman / Swordmaster / Warbreaker | 剣士 / 剣豪 / 破軍剣客 |
| 遊俠 / 神射手 / 穿雲獵手 | Ranger / Marksman / Cloudpiercer | レンジャー / 神射手 / 穿雲の狩人 |
| 法師 / 大魔導士 / 賢者 | Mage / Archmage / Sage | 魔法使い / 大魔導士 / 賢者 |
| 刺客 / 影刃 / 幽夜行者 | Assassin / Shadowblade / Nightwalker | アサシン / 影刃 / 幽夜の行者 |
| 劍聖 / 劍皇 / 無想刀客 | Blade Saint / Blade Emperor / Mindless Blade | 剣聖 / 剣皇 / 無想の刀客 |
| 時空法師 / 時空導師 / 刻時者 | Chronomancer / Chrono Mentor / Timekeeper | 時空魔導士 / 時空導師 / 刻時者 |
| 狂戰士 / 毀滅者 / 裂天鬥士 | Berserker / Destroyer / Skyrender | バーサーカー / 破壊者 / 裂天の闘士 |
| 死靈法師 / 巫妖 / 冥府祭司 | Necromancer / Lich / Hierophant | ネクロマンサー / リッチ / 冥府の祭司 |
| 聖騎士 / 聖殿騎士 / 曙光聖衛 | Paladin / Templar / Dawnguard | 聖騎士 / 聖殿騎士 / 曙光の聖衛 |
| 武鬥家 / 武道宗師 / 裂空拳聖 | Monk / Grandmaster / Skyfist | 武闘家 / 武道の宗師 / 裂空拳聖 |
| 重騎士 / 壁壘騎士 / 鐵城守將 | Knight / Bulwark Knight / Iron Warden | 重騎士 / 城壁騎士 / 鉄城の守将 |
| 咒術師 / 災厄術士 / 萬咒巫祝 | Warlock / Calamity Caster / Hexmaster | 呪術師 / 災厄術士 / 万呪の巫祝 |
| 盜賊 / 怪盜 / 千面大盜 | Rogue / Phantom Rogue / Master of Faces | 盗賊 / 怪盗 / 千面の大盗 |
| 機械師 / 機械大師 / 精工總技師 | Engineer / Master Mechanic / Artificer | 機工士 / 機工の達人 / 精工総技師 |
| 魔劍士 / 魔劍領主 / 雙極劍魔 | Spellblade / Spellblade Lord / Twin-Pole Fiend | 魔剣士 / 魔剣の領主 / 双極の剣魔 |
| 一轉 / 二轉 / 三轉 / 轉職 | 1st Class / 2nd Class / 3rd Class / Class Change | 一次職 / 二次職 / 三次職 / 転職 |
| 基礎等級 / 基礎 Lv | Base Level / Base Lv | ベースレベル / ベース Lv |
| 職業 / 職業等級 / 職業 Lv | Class / Class Level / Class Lv | 職業 / 職業レベル / 職業 Lv |
| 力量 / 體質 / 敏捷 / 智力 / 幸運 / 精神 | STR / VIT / AGI / INT / LUK / SPI (full: Strength / Vitality / Agility / Intelligence / Luck / Spirit) | 力 / 体力 / 敏捷 / 知力 / 幸運 / 精神 |
| 生命 / 最大生命 | HP / Max HP | HP / 最大HP |
| 每秒生命回復 | HP Regen/sec | 毎秒HP回復 |
| 攻擊力 | ATK | 攻撃力 |
| 物理傷害 / 魔法傷害 / 所有傷害 | Physical Damage / Magic Damage / All Damage | 物理ダメージ / 魔法ダメージ / 全ダメージ |
| 防禦 / 魔法防禦 | DEF / MDEF | 防御 / 魔法防御 |
| 爆擊率 / 爆擊傷害 | Crit Rate / Crit Damage | クリティカル率 / クリティカルダメージ |
| 攻擊速度 / 吟唱速度 / 移動速度 | Attack Speed / Cast Speed / Move Speed | 攻撃速度 / 詠唱速度 / 移動速度 |
| 迴避率 / 掉落率 / 吸血 / 拾取範圍 | Dodge / Drop Rate / Lifesteal / Pickup Range | 回避率 / ドロップ率 / 吸血 / 拾得範囲 |
| 護盾 | Shield (barrier) | シールド |
| 盾 / 盾牌 | Shield (equipment) | 盾 |
| 冷卻 | Cooldown | クールダウン |
| 傷害 | damage | ダメージ |
| 範圍 | area / range | 範囲 |
| 持續時間 | duration | 持続時間 |
| 技能 / 技能卡 / 卡片 | skill / Skill Card / card | スキル / スキルカード / カード |
| 主動 / 被動 / 職業被動 | Active / Passive / Class Passive | アクティブ / パッシブ / 職業パッシブ |
| 終極技 | Ultimate | 奥義技 |
| 奧義 | Arcana | 奥義 |
| 天賦 / 天賦分支 | Talent / talent branch | タレント / タレント系統 |
| 輔助 | Support | サポート |
| 特性 | Trait | 特性 |
| 共鳴 | Resonance | 共鳴 |
| 合成 / 後綴 / 後綴合成 | Fusion / Suffix / Suffix Fusion | 合成 / 接尾 / 接尾合成 |
| 裝備 / 永久裝備 / 裝備分數 | Gear / Permanent Gear / Gear Score | 装備 / 永続装備 / 装備スコア |
| 武器 / 頭部 / 盔甲 / 披肩 / 鞋子 / 飾品 | Weapon / Head / Armor / Cape / Shoes / Accessory | 武器 / 頭 / 鎧 / マント / 靴 / アクセサリー |
| 品階: 普通 / 優良 / 精良 / 稀有 / 史詩 / 傳說 | Rarity: Common / Uncommon / Fine / Rare / Epic / Legendary | 品質: ノーマル / 良品 / 精良 / レア / エピック / レジェンド |
| 精煉 / 精煉石 / 強化 / 永久強化 | Refine / Refining Stone / Upgrade / Permanent Upgrade | 精錬 / 精錬石 / 強化 / 永続強化 |
| 金幣 | Gold | ゴールド |
| 寶箱 | Chest | 宝箱 |
| 背包 / 數值 / 選單 | Bag / Stats / Menu | バッグ / ステータス / メニュー |
| 寵物 / 進化 / 的蛋 | Pet / Evolve / Egg | ペット / 進化 / のタマゴ |
| 星座 / 觀星人 | Constellation / Stargazer | 星座 / 星読み |
| 鐵匠 / 商人 / 長老 / 遠征隊長 / 寵物管理員 | Blacksmith / Merchant / Elder / Expedition Captain / Pet Keeper | 鍛冶屋 / 商人 / 長老 / 遠征隊長 / ペット係 |
| 首領 / 小頭目 / 小王 / 頭目 / 精英怪 / 一般敵人 | Boss / Mini-boss / Mini-boss / Boss / Elite / regular enemies | ボス / 中ボス / 中ボス / ボス / エリート / 通常の敵 |
| 試煉 | Trial | 試練 |
| 出戰 / 撤退 / 結算 / 擊殺 | Sortie / Retreat / Results / Kills | 出撃 / 撤退 / 精算 / 撃破 |
| 升級！ / 選一張卡片 | Level Up! / Pick a card | レベルアップ！ / カードを1枚選択 |
| 重抽 / 排除 / 跳過 | Reroll / Banish / Skip | リロール / 除外 / スキップ |
| 精簡掉落 | Compact Drops | ドロップ集約 |
| 戰況筆記 | Battle Log | 戦況メモ |
| 暫停 | Pause | 一時停止 |
| 音效：開 / 關 | Sound: On / Off | 効果音：オン / オフ |
| 讀取進度 / 新遊戲 / 操作與說明 | Continue / New Game / Controls & Help | つづきから / はじめから / 操作と説明 |
| 存檔 / 匯出 / 匯入 | Save / Export / Import | セーブ / エクスポート / インポート |
| 男 / 女 | Male / Female | 男 / 女 |
