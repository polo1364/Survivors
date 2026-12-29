// Share the project combat functions without loading the HTML client or its save store.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8');
const game = read('game');
function section(start,end) {
  const i=game.indexOf(start), j=game.indexOf(end,i+1);
  if (i<0 || j<0) throw Error(start);
  return game.slice(i,j);
}
// WebP header sizes are used by the original projectile and constellation drawing code.
const imgDir=path.join(__dirname,'../game/assets/sprites/battle');
function dimensions(name){
  const b=fs.readFileSync(path.join(imgDir,name));
  switch(b.toString('ascii',12,16)){
    case 'VP8X':return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
    case 'VP8 ':return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
    case 'VP8L':return [(b.readUInt32LE(21)&16383)+1,((b.readUInt32LE(21)>>>14)&16383)+1];
    default:throw Error(name);
  }
}
const files=fs.readdirSync(imgDir).filter(f=>f.endsWith('.webp'));
function bundle(){
  const jobs = [...fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').matchAll(/<script src="(\w+)\.js/g)].map(m=>m[1]);
  const rules = [
    `(function(){'use strict';
    const sounds=new Set(), SFX={play(id){if(id)sounds.add(id)}}, localStorage={getItem(){return null},setItem(){}}, location={search:''};
    const STICK={on:true,x:0,y:0}, canvas={width:1280,height:720}, innerWidth=1280, innerHeight=720;
    let bannerText='',bannerT=0,mapThumb=null;
    function banner(t){bannerText=t;bannerT=3}
    function hideTip(){}
    function renderCards(){}
    function saveRun(){G.saveT=G.t}
    function endGame(){mode='over'}
    function openCards(list,context){cards=list;cardCtx=context;mode='cards'}
    const battleImages=${JSON.stringify(Object.fromEntries(files.map(f=>[f,dimensions(f)])))};
    `,
    read('tools/battle_canvas'),read('tools/battle_moves'),read('tools/battle_mobs'),read('meta'),read('pdpose'),
    read('town').match(/const STAGES = \[[\s\S]*?\n\];/)[0],
    section("const ASSET =", "const images =").replace("function drawDoll(", "function drawEquipmentDoll("),
    section("function expToNext", "const canvas ="),
    section("const params =", "function renderCards("),
    section("function rerollCards()", "function skipCards()").replaceAll("$('cardmsg').textContent", "bannerText"),
    section("function nextPrompt()", "// ---------- 繪圖"),
    section("const MAP_PROPS =", "function mapFile("),
    section("const SKILL_TIP_COLOR =", "function skTipRow("),
    section("function skillTip(", "function buildSlots("),
    section("function shadow(", "const groundPatterns"),
    section("function drawTelegraphs()", "let bannerText").replaceAll("rgba(150,190,70,${0.1","rgba(${poolWarn(p)},${0.1").replace("ctx.strokeStyle = 'rgba(150,190,70,.9)'","ctx.strokeStyle = `rgba(${poolWarn(p)},.9)`")
      .replaceAll("rgba(255,190,60,","rgba(64,160,248,").replaceAll("rgba(255,250,220,","rgba(236,252,255,") // the links between bone pillars burn blue
      .replace("`rgba(90,190,235,${0.4 + 0.5 * k})`","`rgba(${m.pulse.col?'236,56,72':'90,190,235'},${0.4 + 0.5 * k})`").replace("rgba(255,235,220,${0.5","rgba(255,90,80,${0.5"),
    "function drawHeroEffects(P){"+section("const wim = img('fx_will.webp')","// 某種寵物的蛋").replace("drawCasts(P);","drawCasts({...P,y:P.y-30});").replace(/const wim = [\s\S]*?(?=\n  if \(P\.charged\))/,"drawWard(P,false);"),
    "function drawCombatEffects(P){"+section("for (const f of G.fx) drawFx(f);","if (G.flash > 0) { ctx.setTransform")
      .replace("for (const f of G.fx) drawFx(f);","for (const f of G.fx) {ctx.effectFrame=Math.min(11,Math.floor(12*f.t/f.dur)); drawFx(f);} ctx.effectFrame=null;")+"}",
    section("const RUN_FIELDS =", "function saveRun("),
    section("function restoreRun(", "function startGame("),
    ...jobs.slice(jobs.indexOf('stars'),jobs.indexOf('sprbox')).map(read),
    // Godot grips are measured on the independent 256px weapon exports.
    `const weaponTips=${fs.readFileSync(path.join(__dirname,'weapon_tips.json'),'utf8')};const weaponGrips=${fs.readFileSync(path.join(__dirname,'weapon_grips.json'),'utf8')};`,
    // Reuse the journal's formulas and move descriptions without its DOM renderer.
    read('town').match(/const ARCH_NAME =[\s\S]*?(?=function tipCard\()/)[0],
    'function encounterPages(st,index){const sprTile=()=>"",eggIcon=()=>"",tipCard=o=>[o.title,[o.sub,o.chips.slice(0,2).join("   "),o.chips.slice(2).join("   "),...o.lines,"◆ 會掉落",...o.rows.map(r=>clean(r.text.replace("</b>"," · "))),o.foot].join("\\n")];',
    read('town').match(/function mobTip\([\s\S]*?(?=function showJrTip\()/)[0],
    'return [...st.mobs.map(([n,id],k)=>mobTip(n,id,k,index+1)),...st.minis.map(([n,t,id])=>bossTip(n,id,t,false,index+1)),bossTip(...st.boss,st.bossTime,true,index+1)]}',
    'function lootPages(st){const tipCard=o=>[o.title,[o.sub,...o.lines,"◆ "+o.rowsTitle,...o.rows.map(r=>clean(r.text.replace("</b>","   ")).trimEnd())].join("\\n")];',
    read('town').match(/const lootCard = [\s\S]*?const lootTips = \{[\s\S]*?\n  \};/)[0],
    'return Object.values(lootTips)}',
    read('tools/class_sets'),read('tools/battle_cards'),read('tools/battle_combos'),read('tools/battle_evolve'),read('tools/talent_nodes'),read('tools/talent_art'),read('tools/ward_art'),read('tools/battle_talents'),read('tools/battle_nodes'),read('tools/growth_trees'),read('tools/growth_art'),read('tools/growth_swordsman'),read('tools/growth_bladesaint'),read('tools/growth_berserker'),read('tools/growth_knight'),read('tools/growth_paladin'),read('tools/growth_assassin'),read('tools/growth_monk'),read('tools/growth_ranger'),read('tools/growth_thief'),read('tools/growth_chrono'),read('tools/growth_necro'),read('tools/growth_warlock'),read('tools/growth_spellblade'),read('tools/growth_engineer'),
    read('tools/battle_growth'),read('tools/battle_driver'), '})();'
  ];
  // 進化天賦各職業的檔案共用同一個範圍：函式同名會悄悄蓋掉別的職業。
  const seen={};
  for(const f of fs.readdirSync(__dirname).filter(f=>/^growth_.*\.js$/.test(f)))for(const [,n] of read('tools/'+f.slice(0,-3)).matchAll(/^function (\w+)/gm)){
    if(seen[n])throw new Error('函式同名：'+n+'（'+seen[n]+'、'+f+'）');seen[n]=f;
  }
  return rules.join('\n');
}
module.exports=bundle;
if(require.main===module){
  const file=path.resolve(process.argv[2]);
  fs.writeFileSync(file,bundle());
  // HeroMotion owns previews. Never copy classic images over the Godot art.
  const {catalog,terrain}=require(file);
  fs.writeFileSync(path.join(__dirname,'../game/locales/terrain.json'),JSON.stringify(terrain()));
  fs.writeFileSync(path.join(__dirname,'../game/locales/advancement.json'),JSON.stringify(catalog,null,2)+'\n');
}
