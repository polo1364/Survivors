// Record the combat drawing primitives in world coordinates for both Godot targets.
// No browser canvas or per-frame pixel transfer is required.
function img(file){
  // Cast commands use logical keys. Godot resolves the actual job atlas at draw time.
  const size=battleImages[file] || (ctx?.layers?.[file]!=null ? [256,256] : null);
  return size && {file,naturalWidth:size[0],naturalHeight:size[1]};
}
function ready(im){return !!im}
function drawDoll(c,key,action,t,x,y,h,flip,alpha){
  c.output.push(['ghost',x,y,h,flip,alpha,action,t,c.filter!=='none']);
  return true;
}
class BattleCanvas {
  constructor(){
    this.output=[];this.stack=[];this.beginPath();
    this.m=[1,0,0,1,0,0];this.globalAlpha=1;this.lineWidth=1;this.filter='none';this.lineCap='butt';
    this.fillStyle=this.strokeStyle='#000';this.dash=[];this.crop=null;this.shadowBlur=0;this.shadowColor='#0000';
  }
  save(){
    const {output,stack,paths,...style}=this;
    stack.push(style);
  }
  restore(){if(this.stack.length)Object.assign(this,this.stack.pop())}
  translate(x,y){
    const [a,b,c,d,u,v]=this.m;
    this.m=[a,b,c,d,u+a*x+c*y,v+b*x+d*y];
  }
  rotate(angle){
    const [a,b,c,d,x,y]=this.m,co=Math.cos(angle),si=Math.sin(angle);
    this.m=[a*co+c*si,b*co+d*si,c*co-a*si,d*co-b*si,x,y];
  }
  scale(s,t){
    const [a,b,c,d,x,y]=this.m;
    this.m=[a*s,b*s,c*t,d*t,x,y];
  }
  setLineDash(d){this.dash=d}
  createRadialGradient(...args){return {args,stops:[],addColorStop(k,c){this.stops.push([k,c])}}}
  createLinearGradient(...args){return this.createRadialGradient(...args)}
  beginPath(){this.paths=[];this.box=null;this.circles=[]}
  moveTo(x,y){this.paths.push([x,y])}
  lineTo(x,y){if(!this.paths.length)this.moveTo(x,y);else this.paths.at(-1).push(x,y)}
  closePath(){const p=this.paths.at(-1);if(p)this.lineTo(p[0],p[1])}
  quadraticCurveTo(cx,cy,x,y){
    const p=this.paths.at(-1),a=p.at(-2),b=p.at(-1);
    for(let i=1;i<=12;i++){
      const t=i/12,u=1-t;
      this.lineTo(u*u*a+2*u*t*cx+t*t*x,u*u*b+2*u*t*cy+t*t*y);
    }
  }
  rect(x,y,w,h){this.box=[x,y,w,h];this.paths.push([x,y,x+w,y,x+w,y+h,x,y+h,x,y])}
  clip(){
    // For the two hands the body sprite is redrawn through two small grip masks.
    this.crop=this.box || (this.circles.length ? this.circles : null);
  }
  arc(x,y,r,a,b,ccw){this.circles.push([x,y,r]);this.ellipse(x,y,r,r,0,a,b,ccw)}
  ellipse(x,y,w,h,rot,a,b,ccw){
    const tau=Math.PI*2;
    let delta=b-a;
    if(!ccw && delta<0)delta=delta%tau+tau;
    if(ccw && delta>0)delta=delta%tau-tau;
    delta=clamp(delta,-tau,tau);
    const cmd=['arc',x,y,w,h,rot,a,delta];
    if(!this.paths.length){this.paths.push(cmd);return}
    const n=Math.max(3,Math.ceil(Math.abs(delta)*9));
    for(let i=0;i<=n;i++){
      const t=a+delta*i/n,dx=w*Math.cos(t),dy=h*Math.sin(t);
      this.lineTo(x+dx*Math.cos(rot)-dy*Math.sin(rot),y+dx*Math.sin(rot)+dy*Math.cos(rot));
    }
  }
  paint(path,width){
    if(this.globalAlpha<=0 || path.length<4)return;
    const style=width?this.strokeStyle:this.fillStyle;
    this.output.push(['path',this.m,this.globalAlpha,style,width,path.slice(),this.dash[0]||0,this.shadowBlur,this.shadowColor,this.lineCap==="round"]);
  }
  stroke(){for(const p of this.paths)this.paint(p,this.lineWidth)}
  fill(){for(const p of this.paths)this.paint(p,0)}
  strokeText(t,x,y){this.output.push(['text',x,y,String(t),this.strokeStyle,this.lineWidth,this.globalAlpha,parseInt(this.font.match(/\d+px/)[0])])}
  fillText(t,x,y){this.output.push(['text',x,y,String(t),this.fillStyle,0,this.globalAlpha,parseInt(this.font.match(/\d+px/)[0])])}
  strokeRect(x,y,w,h){this.paint([x,y,x+w,y,x+w,y+h,x,y+h,x,y],this.lineWidth)}
  fillRect(x,y,w,h){this.paint([x,y,x+w,y,x+w,y+h,x,y+h],0)}
  drawImage(im,...r){
    if(!im || this.globalAlpha<=0)return;
    const slot=this.layers?.[im.file];
    if(slot!=null && r.length===4){
      this.output.push(['image',this.m,this.globalAlpha,im.file,r,null,0,'',slot,im.file.startsWith('icon_')?5:(this.effectFrame??Math.floor(G.t*18)%12)]);
      return;
    }
    this.output.push(['image',this.m,this.globalAlpha,im.file,r,this.crop||null,this.shadowBlur,this.shadowColor]);
  }
}
let ctx;
// Long-lived fields and projectiles use legacy world coordinates, but the
// active upgraded cast supplies the texture. Keep boss/terrain artwork intact.
const advancedLayers={
  swordsman:{hurricane:10,cross:11,will:12,tempest:14,skyblade:15,domain:16},
  ranger:{starfield:16,arrow:[14,10,11],ember:12},
  mage:{meteor:[14,10],frostfield:16,iceshard:11,fireboom:10},
  assassin:{nightveil:16,pknife:15,miasma:11},
  bladesaint:[[16,12],[15,11],[14,10]],
  chrono:[[16,14],10,11],
  berserker:[16,12,[15,11]],
  necro:[16,15,14],
  paladin:[16,14,[15,11]],
  monk:[16,15,[14,10]],
  knight:[16,11,14],
  warlock:[16,15,12],
  thief:[16,12,14],
  engineer:[16,11,12],
  spellblade:[16,12,10]
};
// Slots are positional, not dependent on the localized names of skills.
const baseLayers={
  swordsman:{whirl:1,cry:2,wave:4,bash:7,counter:9},
  ranger:{arrow:1,ember:8},
  mage:{fireball:1,fireboom:1,ember:2,aura:4,iceshard:5,meteor:1},
  assassin:{pknife:4,miasma:5,nightveil:7},
  bladesaint:[8,4,7],chrono:[1,4,7],berserker:[1,7,4],
  necro:[1,4,1],paladin:[7,1,4],monk:[8,4,1],
  knight:[1,4,7],warlock:[1,4,7],thief:[4,7,1],
  engineer:[8,1,7],spellblade:[5,1,7]
};
function activeLayers(){
  const cls=heroClass(),order=clsOrder(),basic=jobTier()?13:0;
  const layers={'fx_slash.webp':basic,'fx_orb.webp':basic,
    'fx_tempest.webp':14,'fx_will.webp':12,'fx_wave.webp':4,
    'fx_tornado.webp':1,'fx_bigsword.webp':4,'fx_thorn.webp':7,
    'fx_frost.webp':5,'fx_thunder.webp':6,'fx_fissure.webp':9,
    'fx_holy.webp':8,'fx_roar.webp':2,'fx_impact.webp':basic};
  for(const id in G.skills){
    if(G.skills[id].castT===undefined)continue;
    const file=SKILLS[id]?.icon;
    const slot=cardSlot({id});
    if(file && slot>=0)layers[file]=slot;
  }
  const base=baseLayers[cls]||{};
  for(const [key,slot] of Object.entries(base)){
    const file='fx_'+(Array.isArray(base)?cls+'_':'')+key+'.webp';
    const id=order.skills[slot-1+Math.floor((slot-1)/3)];
    layers[file]=G.skills[id]?slot:basic;
  }
  if(!jobTier())return layers;
  const table=advancedLayers[cls]||{};
  for(const [key,choices] of Object.entries(table)){
    for(const slot of [].concat(choices)){
      const id=slot>=14?order.saint[slot-14]:order.skills[4*(slot-10)+3];
      if(!G.skills[id])continue;
      layers['fx_'+(Array.isArray(table)?cls+'_':'')+key+'.webp']=slot;
      break;
    }
  }
  return layers;
}
// Coalesce coincident damage labels, keeping outline/fill together. Non-damage
// text, loot, critical styling and simulation damage remain unchanged.
function groupDamage(ops){
  if(ops.length<12)return ops;
  const groups=new Map();
  let write=0;
  for(let i=0;i<ops.length;i++){
    const a=ops[i],b=ops[i+1];
    if(a[0]==='text'&&a[5]>0&&/^\d+!?$/.test(a[3])&&b?.[0]==='text'&&
       !b[5]&&a[3]===b[3]&&a[1]===b[1]&&a[2]===b[2]){
      const key=[a[3],b[4],a[7],Math.floor(a[1]/64),Math.floor(a[2]/48)].join(':');
      const pair=groups.get(key);
      if(pair){
        pair.a[3]=pair.b[3]=a[3]+' ×'+(++pair.count);
        pair.a[6]=pair.b[6]=Math.max(pair.a[6],a[6]);
        i++;
        continue;
      }
      groups.set(key,{a,b,count:1});
    }
    ops[write++]=a;
  }
  ops.length=write;
  return ops;
}
function battleDraw(P){
  const layers=activeLayers();
  ctx=new BattleCanvas();
  ctx.layers=layers;
  if(G.trial)trialDraw();
  drawTelegraphs();
  const ground=ctx.output;
  ctx=new BattleCanvas();
  ctx.layers=layers;
  drawHeroEffects(P);
  drawStarOver(P);
  const hero=ctx.output; // world-space effects behind the hero
  ctx=new BattleCanvas();
  ctx.layers=layers;
  drawCombatEffects(P);
  return {ground,hero,above:groupDamage(ctx.output),flash:G.flash,shake:G.shake};
}
