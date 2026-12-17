// Inject only in the test bundle. The reference calls the original game.js,
// stars.js and class draw functions on a real Canvas, independently of the recorder.
const reference = document.createElement('canvas');
reference.width=480; reference.height=270;
const native=reference.getContext('2d',{willReadFrequently:true});
native.strokeText=native.fillText=()=>{}; // Font rasterization isn't a skill effect.

const assets={};
const lookup=img;
const doll=drawDoll;
img=file=>ctx===native ? assets[file] : lookup(file);
drawDoll=(c,...args)=>c===native ? drawEquipmentDoll(c,...args) : doll(c,...args);
window.readyForComparison=(async()=>{for(const file of Object.keys(battleImages)
  .filter(name=>/^(icon_|fx_|star_|wpn_|[a-z]+b_)/.test(name))){
    const image=new Image();
    image.src='/'+file;
    try{await image.decode()}catch(e){throw Error(file+' '+e)}
    assets[file]=image;
  }})();
const classes=Object.keys(CLASS_DEF);
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
window.capture=(job,start,count,stride)=>{
  const frames=[];
  const cls=classes[job];
  if(start===0){
    seed=73021+job;
    clock=0;
    begin({profile:{cls,job2:true,job3:true,jobLv:75,star:['aries','leo','orion','gemini','sirius','pleiades'][job%6]},stage:job%6+1});
    G.god=true;
    const skills=new Set([...skillOrder(),...supportOrder(),...saintSkills(),'basic']);
    for(const id of skills){
      G.skills[id]=mkSkill();
      G.skills[id].ult=!!ULTS[id];
    }
    recalc();
    for(let n=0;n<18;n++) spawnEnemy(stageData().swarm,100*Math.sin(n),100*Math.cos(n),false);
  }
  for(let n=start;n<start+count;n++){
    clock=n*1000/60;
    const s=advance({dt:1/60,x:Math.sin(n/14),y:Math.cos(n/14)});
    if(n%stride===0){
      const ops=s.visuals.ground.concat(s.visuals.hero,s.visuals.above).filter(op=>op[0]!=='text');
      const original=ctx, after=seed;
      ctx=native;
      native.reset();
      native.fillStyle='#142337';
      native.fillRect(0,0,480,270);
      native.translate(240-s.x,135-s.y);
      seed=beforeDraw;
      drawTelegraphs();
      drawHeroEffects(G.P);
      drawStarOver(G.P);
      drawCombatEffects(G.P);
      ctx=original;seed=after;
      frames.push([cls,n,JSON.stringify([cls,s.x,s.y,ops]),reference.toDataURL().split(',')[1]]);
    }
    if(s.mode==='cards')advance(s.levelPick?{action:'skip'}:{action:'pick',index:0});
  }
  return frames;
};
