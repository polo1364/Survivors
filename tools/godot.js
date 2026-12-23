// Godot 4.7，使用 game/ 原始碼。Windows 內建 tar.exe 以 zip 根目錄直接打包。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const game = path.join(root, 'game');
const dist = path.join(root, 'dist');
const local = path.join(root, '.godot-local');
const godot = process.env.GODOT_BIN || (fs.existsSync(local) && fs.readFileSync(local, 'utf8').trim()) || 'godot';
const target = process.argv[2];
const options = { cwd: game, stdio: 'inherit', windowsHide: true };
fs.mkdirSync(dist,{recursive:true});
const battle=path.join(dist,'battle.cjs');
execFileSync(process.execPath,[path.join(__dirname,'battle_rules.js'),battle],options);
execFileSync(process.execPath,[path.join(__dirname,'godot_locales.js')],options);
if (!['start', 'web', 'win'].includes(target)) throw new Error('Expected start, web or win');
execFileSync(godot, ['--headless', '--import'], options);
if (target === 'start') {
  execFileSync(godot, [], options);
} else {
  const web = target === 'web';
  const PART = 128 * 1024 * 1024, packs = [];
  if(!web) execFileSync(process.execPath,[path.join(__dirname,'build_desktop.js'),'--transfer-only'],options);
  const dir = path.join(dist, web ? 'web' : 'windows');
  const zip = path.join(dist, web ? 'RPG-Survivors-web.zip' : 'RPG-Survivors-windows-x64.zip');
  const entry = web ? 'index.html' : 'RPG Survivors.exe';
  fs.mkdirSync(dir, { recursive: true });
  execFileSync(godot, ['--headless', '--export-release', web ? 'Web' : 'Windows', path.join(dir, entry)], options);
  fs.copyFileSync(path.join(game, 'assets/fonts/OFL.txt'), path.join(dir, 'OFL.txt'));
  if (!web) fs.writeFileSync(path.join(dir, '.itch.toml'), '[[actions]]\nname = "play"\npath = "RPG Survivors.exe"\n');
  fs.copyFileSync(battle,path.join(dir,web?'battle.js':'battle.cjs'));
  if(!web){
    // Replace the template's existing icon group so Explorer uses the game icon.
    const { NtExecutable, NtExecutableResource, Resource, Data } = require('resedit');
    const binary = path.join(dir,entry);
    const exe = NtExecutable.from(fs.readFileSync(binary));
    const resources = NtExecutableResource.from(exe);
    const groups = Resource.IconGroupEntry.fromEntries(resources.entries);
    const icons = Data.IconFile.from(fs.readFileSync(path.join(root,'desktop','icon.ico'))).icons;
    if (!groups.length || !icons.length) throw new Error('Missing Windows icon resources');
    for (const group of groups) {
      Resource.IconGroupEntry.replaceIconsForResource(resources.entries,group.id,group.lang,icons.map(icon=>icon.data));
    }
    resources.outputResource(exe);
    fs.writeFileSync(binary,Buffer.from(exe.generate()));
    fs.cpSync(path.join(dist,'save-import','RPG Survivors-win32-x64'),path.join(dir,'save-import'),{recursive:true});
    fs.copyFileSync(process.execPath,path.join(dir,'node.exe'));
    fs.copyFileSync(path.join(__dirname,'node-license.txt'),path.join(dir,'node-license.txt'));
  }
  if (web) {
    const html = path.join(dir,entry);
    // Godot 4.7 discards preloaded files after copyToFS. Let MEMFS retain the
    // downloaded pack instead of allocating and later collecting a second copy.
    const loader = path.join(dir,'index.js');
    const source = fs.readFileSync(loader,'utf8');
    const write = 'FS.writeFile(path,new Uint8Array(buffer))';
    if (source.split(write).length !== 2 || !source.includes('if(canOwn){node.contents=buffer.subarray(')) {
      throw new Error('Review Web pack ownership with this Godot export template');
    }
    // Each sample start copies the whole decoded clip into a new AudioBuffer.
    // Web Audio lets many source nodes share one buffer, so reuse it when the
    // copy would be identical (same channel count, rate and length).
    const audio = 'getAudioBuffer(){return this._duplicateAudioBuffer()}';
    if (source.split(audio).length !== 2 || !source.includes('const buffer=GodotAudio.ctx.createBuffer(this.numberOfChannels,this._audioBuffer.length,this._audioBuffer.sampleRate)')) {
      throw new Error('Review Web audio sample reuse with this Godot export template');
    }
    // The per-frame offscreen blit reads the scissor flag with getParameter,
    // a synchronous GPU-process round trip in Chrome. isEnabled returns the
    // same value from the client-side state cache.
    const scissor = 'blitOffscreenFramebuffer:context=>{var gl=context.GLctx;var prevScissorTest=gl.getParameter(3089);';
    if (source.split(scissor).length !== 2) throw new Error('Review Web offscreen blit with this Godot export template');
    // itch.io rejects browser games with any file over 200 MB. Ship the pack in
    // parts and join them into the single stream the loader already expects.
    const request = 'return fetch(file).then(function (response) {';
    if (source.split(request).length !== 2) throw new Error('Review Web pack parts with this Godot export template');
    const pack = path.join(dir,'index.pck');
    const data = fs.readFileSync(pack);
    for (const old of fs.readdirSync(dir)) if (/^index\.part\d+\.pck$/.test(old)) fs.rmSync(path.join(dir,old));
    for (let at = 0; at < data.length; at += PART) {
      const name = `index.part${packs.length}.pck`;
      fs.writeFileSync(path.join(dir,name),data.subarray(at,at+PART));
      packs.push(name);
    }
    fs.rmSync(pack);
    const join = `return (file === 'index.pck' ? Promise.all(${JSON.stringify(packs)}.map((part) => fetch(part))).then(function (parts) {
			if (parts.some((part) => !part.ok)) {
				return new Response(null, { status: 404 });
			}
			let reader = parts.shift().body.getReader();
			return new Response(new ReadableStream({
				pull: async function (controller) {
					for (;;) {
						const result = await reader.read();
						if (!result.done) {
							controller.enqueue(result.value);
							return;
						}
						if (!parts.length) {
							controller.close();
							return;
						}
						reader = parts.shift().body.getReader();
					}
				},
			}));
		}) : fetch(file)).then(function (response) {`;
    fs.writeFileSync(loader,require('./web_gl_ids')(source).replace(request,() => join).replace(write,
      'FS.writeFile(path,new Uint8Array(buffer),{canOwn:path==="index.pck"&&buffer instanceof ArrayBuffer})')
      .replace(audio,'getAudioBuffer(){const b=this._audioBuffer;return b!=null&&b.numberOfChannels===this.numberOfChannels?b:this._duplicateAudioBuffer()}')
      .replace(scissor,scissor.replace('getParameter(3089)','isEnabled(3089)')));
    fs.copyFileSync(path.join(root,'desktop','icon.ico'),path.join(dir,'favicon.ico'));
    fs.copyFileSync(path.join(__dirname,'legacy_bridge.js'),path.join(dir,'legacy_bridge.js'));
    fs.writeFileSync(html,fs.readFileSync(html,'utf8').replace('</head>','<link rel="icon" type="image/x-icon" href="./favicon.ico"><script src="battle.js"></script><script src="legacy_bridge.js"></script><style>canvas{touch-action:none}#turn{display:none}@media (orientation:portrait) and (pointer:coarse){#turn{display:grid;position:fixed;inset:0;z-index:999;place-items:center;background:#132338;color:#ffda74;font:20px sans-serif}}</style></head>').replace('</body>','<div id="turn">↻　請橫向遊玩 · Rotate to play · 横向きでプレイ</div></body>'));
  }
  const files = web ? [entry, 'index.js', ...packs, 'index.wasm', 'index.png',
    'index.audio.worklet.js', 'index.audio.position.worklet.js', 'OFL.txt']
    : [entry, 'RPG Survivors.pck', '.itch.toml', 'OFL.txt'];
  files.push(...(web?["battle.js"]:["battle.cjs","save-import","node.exe","node-license.txt"]));
  if (web) files.push("legacy_bridge.js","favicon.ico");
  if (web) for (const file of files) {
    if (fs.statSync(path.join(dir,file)).size > 200e6) throw new Error(`${file} is over the itch.io 200 MB limit`);
  }
  const temp = zip.replace(/\.zip$/, '.tmp.zip');
  execFileSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'),
    ['-a', '-c', '-f', temp, '-C', dir, ...files], options);
  fs.renameSync(temp, zip);
  console.log(zip);
}
