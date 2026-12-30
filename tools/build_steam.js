// 打包 Steam 版（名稱與 itch 版不同，見 game/project.godot 的 .steam 設定）。
// 執行檔沿用 dist/windows 已換好圖示的那份，所以至少要跑過一次 npm run build:win。
// 用法：npm run build:steam -- <AppID> [DepotID]；沒給 AppID 時先放 0，拿到編號後重跑即可。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { NtExecutable, NtExecutableResource, Resource } = require('resedit');
const root = path.resolve(__dirname, '..');
const from = path.join(root, 'dist', 'windows');
const out = path.join(root, 'dist', 'steam');
const content = path.join(out, 'content');
const NAME = 'Spinehold Survivors', EXE = `${NAME}.exe`;
const app = process.argv[2] || '0', depot = process.argv[3] || (app === '0' ? '0' : String(+app + 1));
if (!/^\d+$/.test(app) || !/^\d+$/.test(depot)) throw new Error('AppID and DepotID must be numbers');
const { version } = require('../package.json');

// 不放 .itch.toml 與 save-import：沒有 save-import 時，遊戲的匯入舊存檔會改成手動選檔。
const files = [EXE, `${NAME}.pck`, 'battle.cjs', 'node.exe', 'node-license.txt', 'OFL.txt'];
fs.rmSync(content, { recursive: true, force: true });
fs.mkdirSync(content, { recursive: true });
fs.mkdirSync(path.join(out, 'scripts'), { recursive: true });
fs.mkdirSync(path.join(out, 'output'), { recursive: true });
const game = path.join(root, 'game');
const local = path.join(root, '.godot-local');
const godot = process.env.GODOT_BIN || (fs.existsSync(local) && fs.readFileSync(local, 'utf8').trim()) || 'godot';
const run = (bin, args) => execFileSync(bin, args, { cwd: game, stdio: 'inherit', windowsHide: true });
run(process.execPath, [path.join(__dirname, 'battle_rules.js'), path.join(content, 'battle.cjs')]);
run(process.execPath, [path.join(__dirname, 'godot_locales.js')]);
run(godot, ['--headless', '--import']);
run(godot, ['--headless', '--export-pack', 'Steam', path.join(content, `${NAME}.pck`)]);
fs.copyFileSync(path.join(from, 'RPG Survivors.exe'), path.join(content, EXE));
fs.copyFileSync(process.execPath, path.join(content, 'node.exe'));
fs.copyFileSync(path.join(__dirname, 'node-license.txt'), path.join(content, 'node-license.txt'));
fs.copyFileSync(path.join(game, 'assets/fonts/OFL.txt'), path.join(content, 'OFL.txt'));

// Godot 範本的檔案資訊寫的是 Godot Engine，換成遊戲名稱與版本。
const target = path.join(content, EXE);
const exe = NtExecutable.from(fs.readFileSync(target));
const resources = NtExecutableResource.from(exe);
const info = Resource.VersionInfo.fromEntries(resources.entries)[0] || Resource.VersionInfo.createEmpty();
const lang = info.getAllLanguagesForStringValues()[0] || { lang: 1033, codepage: 1200 };
const [a, b, c] = version.split('.').map(Number);
info.setFileVersion(a, b, c, 0, lang.lang);
info.setProductVersion(a, b, c, 0, lang.lang);
info.setStringValues(lang, { CompanyName: NAME, FileDescription: NAME, ProductName: NAME, InternalName: NAME, OriginalFilename: EXE, LegalCopyright: `© ${NAME}` });
info.outputToResourceEntries(resources.entries);
resources.outputResource(exe);
fs.writeFileSync(target, Buffer.from(exe.generate()));

fs.writeFileSync(path.join(out, 'scripts', 'app_build.vdf'), `"AppBuild"
{
	"AppID" "${app}"
	"Desc" "${NAME} ${version}"
	"ContentRoot" "..\\content\\"
	"BuildOutput" "..\\output\\"
	"Depots"
	{
		"${depot}"
		{
			"FileMapping"
			{
				"LocalPath" "*"
				"DepotPath" "."
				"Recursive" "1"
			}
		}
	}
}
`);
const zip = path.join(out, 'Spinehold-Survivors-steam.zip');
const temp = zip.replace(/\.zip$/, '.tmp.zip');
execFileSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-a', '-c', '-f', temp, '-C', content, ...files], { stdio: 'inherit' });
fs.renameSync(temp, zip);
if (app === '0') console.log('AppID is still 0: rerun with the real AppID before uploading.');
console.log(content, zip);
