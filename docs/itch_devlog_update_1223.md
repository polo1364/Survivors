# itch.io 更新 Devlog 文案（2026-12-23，複製貼上用）

涵蓋範圍：12/07 那篇之後的所有更新，也就是第一次公開 Godot 版。

## 發文欄位
- **Title（標題）**：Big update: rebuilt in a new engine, with new effects for every skill
- **Post type（類型）**：Major Update or Launch
- **Platforms（平台）**：Windows、HTML5
- **Summary（摘要，選填）**：RPG Survivors has been rebuilt in Godot, with new animated effects for all 15 classes, new enemy attack visuals and a Field Guide. Your old saves can be imported.
- **Cover image（封面）**：用 `docs/itch/1223/2_spellblade.jpg`（這個欄位要 16:9）

## 內文（編輯器按 <> 切到 HTML 模式，整段貼上）

```html
<p><b>RPG Survivors has been rebuilt in a new engine!</b> The classes, skills and areas you know are still here, but the game now runs on Godot, in both the browser and Windows versions. Combat got the biggest makeover.</p>

<h3>Already playing? Bring your save with you</h3>
<p>Your old characters won't show up on their own, but you can import them:</p>
<ol>
<li>On the title screen, click <b>Characters</b> in the top right</li>
<li>Click <b>Read local</b> to look for saves from the old version on this device</li>
<li>Pick your character and start playing</li>
</ol>
<p>Runs in progress come along too. If nothing is found and you exported a backup from the old version, use <b>Import JSON</b> instead. Importing makes a copy, so your old save is left untouched.</p>
<p><i>Browser players:</i> use the same browser as before, and don't clear your site data before importing. <i>Windows players:</i> close the old game first, and unzip the new version into its own folder.</p>

<h3>New combat visuals</h3>
<ul>
<li>New animated effects for the skills of all 15 classes, across all three class tiers</li>
<li>Enemies and bosses in all six areas have new attack, hit and death effects</li>
<li>Constellation trials have their own effects too</li>
<li>When the screen gets crowded, ground warnings stay visible on top of the horde and damage numbers are grouped together</li>
</ul>

<h3>Built for big hordes</h3>
<p>A lot of work went into keeping the browser version running when hundreds of enemies are on screen. Very large hordes can still slow down weaker devices, so if that happens to you, let me know what you're playing on.</p>

<h3>Field Guide</h3>
<p>Press <b>G</b> on the title screen to browse areas, characters, pets, items, gear and cards.</p>

<h3>Good to know</h3>
<ul>
<li>Fullscreen is now in <b>Settings</b> on the title screen</li>
<li>Use the mouse wheel to zoom, or pinch on a touchscreen</li>
<li>On phones and tablets, hold your device sideways</li>
</ul>

<h3>Tell me how it runs</h3>
<p>This is a big change under the hood, so some things may have slipped through. If your save won't import, something looks wrong, or the game slows down, please leave a comment with your device and browser. Screenshots help a lot.</p>

<p>Thanks for playing!</p>

<hr>

<p><b>日本語：</b>ゲームエンジンを Godot に移行し、ブラウザ版・Windows 版ともに作り直しました。全15職業のスキルエフェクトと、全6エリアの敵・ボスの攻撃演出を一新。タイトル画面で G キーを押すと「遠征図鑑」も見られます。<b>以前のセーブデータ</b>は、タイトル画面右上の「キャラクター選択」→「旧版読込」で引き継げます（ブラウザ版は、以前と同じブラウザで開いてください）。不具合があれば、端末とブラウザ名を添えてコメントで教えてください。</p>

<p><b>繁體中文：</b>這次把整個遊戲搬到 Godot 引擎重做，網頁版和 Windows 版都換新了。15 個職業的技能特效全部重做，六個區域的怪物和頭目也有新的攻擊特效，開場畫面按 G 還能看「遠征圖鑑」。<b>舊存檔可以帶過來：</b>在開場畫面右上角點「角色選擇」→「讀取舊版」，再選角色就能繼續玩（網頁版請用原本的瀏覽器開）。遇到讀不到存檔、畫面怪怪的或會卡，歡迎留言告訴我，附上裝置和瀏覽器會更好找問題！</p>
```

## 專案頁要一起改的地方

`Install` 和 `Controls` 有幾處是舊版的說法，新版已經不同。到 Edit game → 描述，切 HTML 模式改：

1. F11 在新版沒有作用，也沒有視窗解析度選項。把 F11 那一行換成：
   ```html
   <li><b>Mouse wheel / pinch</b> — zoom (fullscreen is in Settings on the title screen)</li>
   ```
2. 存檔位置那一行換成：
   ```html
   Saves are stored in <code>%APPDATA%\Godot\app_userdata\RPG Survivors</code>.</p>
   ```
3. 日文、中文段落裡的「F11でフルスクリーン切替」「F11 切換全螢幕」刪掉。
4. 切換語言的位置改成「開場畫面或城鎮選單」（新版設定頁沒有語言選項），英、日、中三處都要改。

## 上傳與發文步驟
1. Dashboard → RPG Survivors → **Edit game** → 上傳：
   - `dist/RPG-Survivors-web.zip`：勾「This file will be played in the browser」，並取消舊網頁檔的勾選
   - `dist/RPG-Survivors-windows-x64.zip`：平台勾 Windows
2. 存檔後先自己開頁面測一次：網頁版能不能啟動，用玩過舊版的瀏覽器按「讀取舊版」能不能找到角色
3. 確認沒問題再發文：**Devlog** → **Create new post**，照上面填欄位，內文切 HTML 模式貼上
4. 在「New combat visuals」下方插入 `docs/itch/1223/` 的 `2_spellblade.jpg`、`4_chronomancer.jpg`、`7_boss.jpg`
   （專案頁的截圖也一起換成這個資料夾的 1～8 號，`docs/itch/` 外層的都是舊版畫面）
5. 按 **Publish**

## 如果 12/20 的 Godot 版已經上傳過

在「Good to know」上方加這段（這些是 12/20 版才有的 bug，沒公開過就不用寫）：

```html
<h3>Fixes</h3>
<ul>
<li>The <b>Keen Insight</b> suffix now shows its fourth card correctly, and you can pick it with the <b>4</b> key</li>
<li>Leaving during a card choice no longer rerolls your cards if you had more or fewer than three</li>
<li>The Difficulty tooltip stays in place after resizing the window</li>
</ul>
```
