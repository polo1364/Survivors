const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=require('./battle_rules')();
const mod={exports:{}};
const hooks=`module.exports={dispatch,collide:mapCollide,spawn:addChest,get:()=>G,full(){
  G.god=true;mode='play';cards=[];   // 開局三選一先跳過
  for(const id of skillOrder().concat(saintSkills())) {
    const item=G.skills[id]=mkSkill();
    item.ult=!!ULTS[id];
  }
  G.skills.basic.ult=true;
  for(let n=0;n<18;n++) spawnEnemy(stageData().swarm,100*Math.sin(n),100*Math.cos(n),false);
  recalc();
},`;
new Function('module','require',source.replace('module.exports={dispatch,',hooks))(mod,require);
const {get,full,collide,spawn,dispatch,terrain,catalog}=mod.exports;
function step(req){
  const s=JSON.parse(dispatch(JSON.stringify(req)));
  assert(!s.error,s.error+' '+s.where);
  return s;
}
const cells=terrain().cells;
const bases=Object.values(cells).flatMap(c=>c.props).filter(p=>p.col).map(p=>p.col);
assert.equal(bases.length,265);
step({profile:{cls:'swordsman'},stage:1});
for(const c of bases){
  const point={x:c.x,y:c.y,moving:true,dirX:1,dirY:0};
  assert(collide(point,12,true));
  assert(Math.hypot((point.x-c.x)/(c.rx+12),(point.y-c.y)/(c.ry+12))>=0.999);
  spawn(c.x,c.y,true);
  const chest=get().chests.pop();
  assert(Math.max(Math.abs(chest.x),Math.abs(chest.y))<=3176);
  assert(!collide({...chest},30,false));
}
const stream=process.argv[3]?fs.openSync(process.argv[3],"w"):null;
const frames=[],sprites=new Set(),ops=new Set();
const signs=['aries','leo','orion','gemini','sirius','crux'];
for(const [i,cls] of Object.keys(catalog.jobs).entries()){
  const profile={cls,job2:true,job3:true,jobLv:75,star:signs[i%6]};
  const stage=i%6+1;
  step({profile,stage});
  full();
  let best=[];
  for(let n=0;n<(stream===null?105:630);n++){
    const s=step({dt:stream===null ? 0.1 : 1/60,x:Math.sin(n/14),y:Math.cos(n/14)});
    if(s.mode==='cards')step({action:'pick',index:0});
    const draw=s.visuals.ground.concat(s.visuals.hero,s.visuals.above,s.visuals.front);
    for(const op of draw){
      ops.add(op[0]);
      if(op[0]==='image')sprites.add(require('./test_texture')(cls,op));
      if(op[0]==='path'||op[0]==='image')assert(op[1].every(Number.isFinite),cls);
    }
    if(stream!==null) fs.writeSync(stream,JSON.stringify([i,draw])+"\n");
    if(draw.length>best.length)best=draw;
  }
  assert(best.length>0,cls);
  frames.push(best);
}
if(stream!==null)fs.closeSync(stream);
for(const name of sprites)assert(fs.existsSync('game/assets/'+name),name);
console.log('265 solids, 15 jobs',sprites.size,'textures sampled',Array.from(ops));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(frames));
