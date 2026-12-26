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
    this.output=[];this.stack=[];this.effectFrame=null;this.beginPath();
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
  stroke(){if(domainRing){domainRing=false;return}for(const p of this.paths)this.paint(p,this.lineWidth)}
  fill(){for(const p of this.paths)this.paint(p,0)}
  strokeText(t,x,y){this.output.push(['text',x,y,String(t),this.strokeStyle,this.lineWidth,this.globalAlpha,parseInt(this.font.match(/\d+px/)[0])])}
  fillText(t,x,y){this.output.push(['text',x,y,String(t),this.fillStyle,0,this.globalAlpha,parseInt(this.font.match(/\d+px/)[0])])}
  strokeRect(x,y,w,h){this.paint([x,y,x+w,y,x+w,y+h,x,y+h,x,y],this.lineWidth)}
  fillRect(x,y,w,h){this.paint([x,y,x+w,y,x+w,y+h,x,y+h],0)}
  // Crop one 192px frame from the approved 4-by-3 atlas.
  canyon(...args){this.stageFrame('canyon_',...args);}
  bearTrap(x,y,frame){
    // Frames 0-4 set the trap, later ones snap it shut.
    const shut=frame>=6;
    stand('trap',x,y+18,shut?54:44*Math.min(1,.5+frame/8),{floor:!shut,alpha:shut?(12-frame)/4:1,slot:4});
  }
  skillFrame(file,slot,x,y,size,frame=Math.floor(G.t*18)%12){
    if(slot===16)return openField(this.m,x,y,size/2.45,this.globalAlpha);
    if(this.flying(file,slot,x,y,size))return;
    if(this.single(file,slot,[x-size/2,y-size/2,size,size]))return;
    this.output.push(['image',this.m,this.globalAlpha,file,[x-size/2,y-size/2,size,size],null,0,'',slot,frame]);
  }
  // One flying weapon from assets/fields/weapons.png, its tip toward local +x.
  // trail: 0 none, 1 bits behind it, 2 bits along the arc of a spinning weapon.
  weapon(name,x,y,size,slot=-1,trail=1,turn=0){
    this.save();this.translate(x,y);
    if(turn)this.rotate(turn);
    const m=this.m;
    // Faces and hooks stay upright when flying left; a mirrored canvas already is.
    if(m[0]<-.01&&m[0]*m[3]>m[1]*m[2]&&UPRIGHT.has(name))this.scale(1,-1);
    this.output.push(['weapon',this.m,this.globalAlpha,WEAPONS.indexOf(name),size,slot,trail,G.t]);
    this.restore();
    return true;
  }
  // Redraws a projectile picture as a weapon. x, y is the centre, w the size its caller uses.
  flying(file,slot,x,y,w,h=w){
    const down=Math.PI/2,at=list=>list?.find(o=>o.x===this.m[4]&&o.y===this.m[5]);
    switch(file){
      case 'fx_wave.webp':return this.weapon('wave',x,y,w*.68,slot);
      case 'fx_skyblade.webp':{
        const b=G.skyblades.find(o=>Math.abs(o.x-x)<.01&&o.t>=0),size=w*.55;
        this.weapon('skysword',x,y+h*.43-size/2+6,size,slot,b?.done?0:1,down);
        if(b?.done)this.output.push(['bits',b.x,b.y,w*.4,(b.t-SKY_FALL)/.4,WEAPONS.indexOf('skysword')]);
        return true;
      }
      case 'fx_bladesaint_2.webp':return this.weapon('katana',x,y,64,slot);
      case 'fx_berserker_2.webp':{
        if(w===68)return this.weapon('axe',x,y,98,slot,2);
        // Spinning axes: two of them circle the hero at the edge of the move.
        const r=w*.4,cx=this.m[4],cy=this.m[5];
        for(const half of [0,Math.PI]){
          const a=G.t*9+half,tail=[];
          for(let i=1;i<9;i++)tail.push(cx+Math.cos(a-i*.11)*r*1.1,cy+Math.sin(a-i*.11)*r*.8,i<5?4:3);
          dots(tail,'#c03848',.9);
          this.output.push(['weapon',turned(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.75,a+.5),1,WEAPONS.indexOf('axe'),92,slot,0,G.t]);
        }
        return true;
      }
      case 'fx_will.webp':
        ring(G.P.x,G.P.y-16,48,'#b8c8e0',5,.3);
        for(let i=0;i<3;i++){const a=G.t*1.6+i*TAU/3;prop('shield',G.P.x+Math.cos(a)*48,G.P.y-16+Math.sin(a)*35,30,{slot})}
        return true;
      case 'fx_aura.webp':{
        const cx=this.m[4],cy=this.m[5],r=w/2;
        ring(cx,cy,r,'#7cbce4',7,.3,{floor:true});
        for(let i=0;i<6;i++){const a=i*TAU/6+G.t*.6;prop('flake',cx+Math.cos(a)*r,cy+Math.sin(a)*r*.72,30,{slot,alpha:.95})}
        return true;
      }
      case 'fx_paladin_0.webp':{
        const cx=this.m[4],cy=this.m[5],k=Math.min(1,this.globalAlpha/.55);
        prop('holy',cx,cy,w*1.03,{floor:true,alpha:.85*k,slot:G.skills.holyland?12:7});
        rising(cx,cy,w*.42,9,'#fff0b0',k);
        return true;
      }
      case 'fx_chrono_0.webp':{
        if(slot===14){const k=Math.floor(G.t*5)%2;return stand('cage',x,y+h*.42,h*(k?.9:.87),{slot}),true}
        prop('clock',x,y,w/2.45*2.1,{floor:true,alpha:Math.min(.8,this.globalAlpha*1.35),slot});
        return true;
      }
      case 'fx_chrono_2.webp':{
        const cx=this.m[4],cy=this.m[5],r=w/2.25,list=[];
        prop('hole',cx,cy+6,r*2*(1+.03*Math.sin(G.t*9)),{floor:true,alpha:.8,slot});
        for(let i=0;i<14;i++){const a=i*TAU/14+G.t*2.6,d=r*1.25*(1-(G.t*.7+i*.17)%1);list.push(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.6,d>r*.5?4:2)}
        dots(list,'#a88ce8');
        return true;
      }
      case 'fx_knight_2.webp':return this.weapon('spike',x,y-w*.1,w*1.2,slot,0);
      case 'fx_paladin_2.webp':{
        if(w<100)return this.weapon('hammer',x,y,68,slot,2);
        // The great hammer flies head first instead of tumbling.
        const b=at(G.plbig),m=this.m;
        if(b)this.m=[Math.cos(b.ang),Math.sin(b.ang),-Math.sin(b.ang),Math.cos(b.ang),b.x,b.y];
        this.weapon('bighammer',x,y,118,slot);this.m=m;
        return true;
      }
      case 'fx_pknife.webp':return this.weapon('dagger',x,y,46,slot);
      case 'fx_monk_1.webp':{
        const b=at(G.mkballs);
        if(!b)return this.weapon('orbt',x,y,w*.85,slot,0);
        if(!tints.has(b))tints.set(b,++tint%2);
        return this.weapon(b.big||tints.get(b)?'orbt':'orbg',0,0,b.big?82:48,slot);
      }
      case 'fx_monk_2.webp':return this.weapon('glove',x,y,56,slot,0);
      case 'fx_arrow.webp':return slot===7?this.weapon('arrow',x,y,46,slot,0):
        slot===14?this.weapon('wind',x,y,54,slot):w>80?this.weapon('heavy',x,y,88,slot):this.weapon('arrow',x,y,w>60?62:54,slot);
      case 'fx_thief_2.webp':return this.weapon('hook',x,y,w*1.3,slot,0);
      case 'fx_thief_1.webp':
        this.save();this.translate(x,y);this.scale(w/h,1);this.weapon('coin',0,0,30,slot,0);this.restore();
        return true;
      case 'fx_fireball.webp':return this.weapon('fire',x,y,62,slot);
      case 'fx_chrono_1.webp':return slot!==15&&this.weapon('shard2',x,y,slot===4?56:46,slot);
      case 'fx_necro_1.webp':return slot===4&&this.weapon('spear',x,y,84,slot);
      case 'fx_warlock_1.webp':return slot!==15&&this.weapon(w<45?'wisp':'wraith',x,y,w<45?36:w>80?92:62,slot);
      case 'fx_spellblade_1.webp':{
        this.output.pop(); // the plain arc behind the old picture
        return this.weapon(at(G.sbwaves)?.kind==='m'?'teal':'crimson',x,y,60,slot);
      }
      case 'fx_engineer_1.webp':return slot===4&&this.weapon('grenade',x,y,w>40?38:26,slot,0,G.t*9);
      case 'fx_engineer_2.webp':return this.weapon('drone',x,y,46,slot,0);
    }
    return false;
  }
  // One flying object cut from a group picture, turned to face local +x (spikes stay upright).
  single(file,slot,r){
    const cut=SINGLES[heroClass()]?.[file]?.[slot];
    if(!cut)return false;
    const [from,frame,box,heading,length,stretch]=cut;
    const w=stretch?r[2]:length,h=stretch?r[3]:length*box[3]/box[2];
    const cx=r[0]+r[2]/2,cy=r[1]+r[3]/2;
    this.save();this.translate(cx,cy);
    if(heading)this.rotate(-heading*Math.PI/180);
    this.output.push(['image',this.m,this.globalAlpha,file,[-w/2,-h/2,w,h],null,0,'',from,frame,box]);
    this.restore();
    return true;
  }
  trialFx(...args){this.stageFrame('starfx_',...args);}
  heart(...args){this.stageFrame('heart_',...args);}
  bone(...args){this.stageFrame('bone_',...args);}
  canal(...args){this.stageFrame('canal_',...args);}
  lung(...args){this.stageFrame('lung_',...args);}
  // Limit purely decorative hit/death flashes per screen region. Never sample attacks.
  accent(x,y){
    if(G.enemies.length<100)return true;
    const cells=this.accents??=new Set();
    const key=Math.floor(x/76)+65536*Math.floor(y/62);
    if(cells.size>=20||cells.has(key))return false;
    cells.add(key);
    return true;
  }
  curseMark(x,y,n,important){
    if(G.enemies.length>=100&&!important){
      const marks=this.curseCells??=new Map();
      const key=Math.floor(x/92)+65536*Math.floor(y/75);
      const mark=marks.get(key);
      if(mark){mark[3]=Math.max(mark[3],n);return}
      if(marks.size>=36)return;
      const op=['curse',x,y,n,.68];
      marks.set(key,op);this.output.push(op);
    }else this.output.push(['curse',x,y,n,.9]);
  }
  // Critical numbers have their own gradient lettering in Godot.
  critLabel(text,x,y,t,k){this.output.push(['crit',x,y,text,t,k])}
  damageLabels(rows){
    // Place each new number once: beside the hero, then above any it would cover.
    if(rows.length<60)for(const n of rows){
      if(n.placed)continue;
      const side=n.x-G.P.x;
      if(Math.abs(side)<48&&Math.abs(n.y-G.P.y+35)<49)n.x+=(side<0?-1:1)*(n.crit?80:58);
      const damage=o=>!o.own&&!o.heal&&!o.loot&&!o.text&&Number.isFinite(o.v);
      const covers=o=>o.placed&&!o.merged&&Math.abs(o.x-n.x)<(o.crit||n.crit?72:54)&&Math.abs(o.y-Math.max(0,o.t)*33-n.y)<(o.crit||n.crit?29:23);
      for(let i=0;i<3&&rows.some(covers);i++)n.y-=n.crit?30:24;
      // No free line left: add the hit to the number already there.
      const full=damage(n)&&rows.find(o=>damage(o)&&covers(o));
      if(full){full.v+=n.v;full.crit||=n.crit;n.merged=true}
      n.placed=true;
    }
    rows=rows.filter(n=>!n.merged);
    if(rows.length<10)return rows;
    const sums=new Map(),out=[];
    for(const n of rows){
      if(n.own||n.heal||n.loot||n.text||!Number.isFinite(n.v)){out.push(n);continue}
      const key=Math.floor(n.x/105)+65536*Math.floor(n.y/66);
      const old=sums.get(key);
      if(old){
        old.v+=n.v;old.crit||=n.crit;old.t=Math.min(old.t,n.t);
        old.text=old.v+(old.crit?'!':'');
      }else{
        const label={...n};sums.set(key,label);out.push(label);
      }
    }
    return out;
  }
  // Compose a local transform without copying all canvas state for each projectile.
  spriteTransform(x,y,angle){
    const [a,b,c,d,u,v]=this.m,co=Math.cos(angle),si=Math.sin(angle);
    return [a*co+c*si,b*co+d*si,c*co-a*si,d*co-b*si,u+a*x+c*y,v+b*x+d*y];
  }
  stageFrame(prefix,id,x,y,size,t,angle=0,alpha=1){
    if((id.endsWith('-hit')||id.endsWith('-end'))&&!this.accent(x,y))return;
    const frame=clamp(Math.floor(t*12),0,11);
    if(id==='m3-dart')size*=1-.24*clamp((G.shots.length-30)/40,0,1);
    this.output.push(['image',this.spriteTransform(x,y,angle),this.globalAlpha*alpha,prefix+id+'.png',
      [frame%4*192,Math.floor(frame/4)*192,192,192,-size/2,-size/2,size,size],null,0,'']);
  }
  // Frames in tools/bake_vfx1.cjs. Reuse the cropped-image command.
  meadow(row,x,y,size,t,angle=0,alpha=1){
    if((row<4||row>=18&&row<=22||row===24||row>=31&&row<=40)&&!this.accent(x,y))return;
    const frame=clamp(Math.floor(t*12),0,11);
    this.save();this.translate(x,y);this.rotate(angle);
    this.output.push(['image',this.m,this.globalAlpha*alpha,'meadow_fx.png',
      [(frame+row%2*12)*128,Math.floor(row/2)*128,128,128,-size/2,-size/2,size,size],null,0,'']);
    this.restore();
  }
  fallingFire(kind,k,size){
    const slot=kind==='meteor'?10:14;
    return this.weapon('meteor',0,0,kind==='meteor'?98:68,slot,1,Math.atan2(300,-90));
    this.output.push(['image',this.m,1,'fx_meteor.webp',[-size/2,-size/2,size,size],null,0,'',slot,Math.min(11,Math.floor(k*12))]);
  }
  drawImage(im,...r){
    if(!im || this.globalAlpha<=0)return;
    if(!G.stage&&!G.trial&&this.effectFrame!=null){
      const row=meadowImages[im.file];
      if(row!=null){
        this.meadow(row,0,0,r[2],this.effectFrame/12);
        return;
      }
    }
    const slot=this.layers?.[im.file];
    if(slot!=null && r.length===4){
      // Sanctuaries share their picture with the paladin's own field; only that one follows the hero.
      const aegis=im.file==='fx_paladin_0.webp';
      const own=!aegis||(G.plAegis&&r[2]===G.plAegis.r*2&&this.m[4]===G.P.x&&this.m[5]===G.P.y);
      if(slot===16&&own){
        // The swordsman's field also strokes a plain circle right after its picture.
        domainRing=im.file==='fx_domain.webp';
        return openField(this.m,0,0,r[2]/(domainRing?2.08:2),this.globalAlpha,aegis?.4:.5);
      }
      if(!im.file.startsWith('icon_')&&this.flying(im.file,slot,r[0]+r[2]/2,r[1]+r[3]/2,r[2],r[3]))return;
      if(this.single(im.file,slot,r))return;
      // These pictures are already drawn in perspective and animate by themselves,
      // so spinning or flattening the whole picture makes the ground look tilted.
      if(FIELDS.has(im.file)){
        const size=r[2],m=this.m;
        this.output.push(['image',[1,0,0,1,m[4],m[5]],this.globalAlpha,im.file,[-size/2,-size*.6,size,size],null,0,'',slot===16?7:slot,this.effectFrame??Math.floor(G.t*18)%12]);
        return;
      }
      this.output.push(['image',this.m,this.globalAlpha,im.file,r,null,0,'',slot,im.file.startsWith('icon_')?5:(this.effectFrame??Math.floor(G.t*18)%12)]);
      return;
    }
    this.output.push(['image',this.m,this.globalAlpha,im.file,r,this.crop||null,this.shadowBlur,this.shadowColor]);
  }
}
// Cells of assets/fields/weapons.png, in order.
const WEAPONS='wave skysword katana axe spike warhammer hammer bighammer dagger orbt orbg glove arrow heavy wind hook coin fire meteor shard2 spear shard wraith wisp teal crimson bullet grenade drone bomb'.split(' ');
const UPRIGHT=new Set(['dagger','orbt','orbg','glove','hook','wraith','wisp']);
// Chi orbs alternate between teal and amber; each keeps its colour while it flies.
const tints=new WeakMap();
let tint=0;
// Projectiles the shared rules draw as plain lines: hide them there and draw the weapon instead.
function drawWithWeapons(draw){
  const kept=[],take=(key,test)=>{
    const all=G[key];
    if(!all?.some(test))return [];
    kept.push([key,all]);G[key]=all.filter(o=>!test(o));
    return all.filter(test);
  };
  const bullets=take('enshots',()=>true),shards=take('ncshots',a=>a.kind==='shard'),bombs=take('encarpet',c=>c.t>=0);
  try{draw()}finally{for(const [key,all] of kept)G[key]=all}
  for(const b of bullets)ctx.weapon('bullet',b.x,b.y,b.heavy||b.ap?34:28,-1,1,b.ang);
  for(const a of shards)ctx.weapon('shard',a.x,a.y-18,34,-1,1,a.ang);
  for(const c of bombs){
    ctx.save();ctx.globalAlpha=.35;ctx.strokeStyle='#f08a3a';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(c.x,c.y,c.r,c.r*.72,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    ctx.weapon('bomb',c.x,c.y-20-(1-c.t/c.dur)*260,56,-1,1,Math.PI/2);
  }
  const lp=G.knLeap;
  if(lp){const k=Math.min(1,lp.t/lp.dur);ctx.weapon('warhammer',lp.x,lp.y-50-(1-k)**2*260,116,15,1,Math.PI/2)}
}
// Third-job fields sit on the ground under every enemy: [x, y, radius, how far it has opened, time].
let fields=[],domainRing=false;
function openField(m,x,y,r,alpha,full=.5){
  fields.push(['field',m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5],r,Math.min(1,alpha/full),G.t]);
}
const FIELDS=new Set(['nightveil','miasma','berserker_0','bladesaint_0','engineer_0','knight_0','aura','monk_0','necro_0','paladin_0','starfield','thief_0'].map(f=>'fx_'+f+'.webp'));
// file -> current slot -> [slot, frame, box in the 192px frame, heading in degrees, length on screen, keep the caller's size]
const ARROW=[1,4,[68,65,68,22],0,46],KNIFE=[15,5,[119,68,49,19],0,34],HOOK=[14,4,[73,115,70,64],0,34],FIST=[14,5,[8,43,76,46],-26,44];
const SPIKE=[14,5,[82,32,28,56],0,22];
const SINGLES={
  ranger:{'fx_arrow.webp':{1:ARROW,7:[7,4,[98,57,22,71],90,13],10:[10,7,[132,87,49,18],0,42],14:[14,6,[25,141,68,25],11,50]}},
  assassin:{'fx_pknife.webp':{15:KNIFE}},
  thief:{'fx_thief_2.webp':{1:[1,10,[96,125,47,47],0,30],14:HOOK},'fx_thief_1.webp':{12:[12,8,[111,84,43,38],0,22,true]}},
  knight:{'fx_knight_2.webp':{7:SPIKE,13:SPIKE,14:SPIKE}},
  monk:{'fx_monk_2.webp':{1:FIST,10:FIST,14:FIST}},
  mage:{'fx_iceshard.webp':{11:[11,6,[70,110,27,37],117,20]}},
  bladesaint:{'fx_bladesaint_2.webp':{7:[7,2,[38,27,101,26],180,44],14:[14,6,[36,116,47,18],10,40]}}
};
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
const meadowImages={'fx_hatch.webp':14,'fx_sporefall.webp':17,'fx_blightbolt.webp':9,'fx_frenzy.webp':12};
const meadowDeath={mossball:0,flea:1,tick:2,sporecap:3,bloater:24,molter:18,molter_larva:19,tick_king:20,spore_tree:21,horn_king:22};
const meadowStrike={mossball:26,flea:27,tick:28,sporecap:23,molter:5,molter_larva:6,tick_king:41,spore_tree:42,horn_king:43};
const meadowHurt=Object.fromEntries(Object.keys(meadowDeath).map((kind,i)=>[kind,31+i]));
function drawMeadow(P){
  // Keep the exact existing countdown circle and add a distinct silhouette above it.
  for(const h of G.hazards){
    if(h.t<0||!['fx_sporefall.webp','fx_blightbolt.webp'].includes(h.fx))continue;
    const k=h.t/h.delay;
    ctx.save();ctx.translate(h.x,h.y);ctx.globalAlpha=.5+.5*k;
    ctx.strokeStyle=h.tall?'#ffe97d':'#befc88';ctx.lineWidth=4;
    if(h.tall){
      ctx.beginPath();ctx.moveTo(12,-32);ctx.lineTo(-12,2);ctx.lineTo(10,-2);ctx.lineTo(-10,32);ctx.stroke();
    }else for(let i=0;i<5;i++){
      const angle=i*Math.PI*.4+k;
      ctx.beginPath();ctx.arc(23*Math.cos(angle),23*Math.sin(angle),7,0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
  }
  for(const e of G.enemies){
    if(Math.abs(e.x-P.x)>1300||Math.abs(e.y-P.y)>840)continue;
    const row=meadowDeath[e.kind], y=e.y-2*e.r;
    if(row==null)continue;
    if(e.dead){
      if(e.deadT<.42)ctx.meadow(row,e.x,y,7*e.r,e.deadT/.42,0,1-e.deadT/.42);
      continue;
    }
    if(e.hurtT<.14)ctx.meadow(meadowHurt[e.kind],e.x,y,e.r*5,e.hurtT/.14,e.flip?Math.PI:0,.78*(1-e.hurtT/.14));
    if(e.elite){
      const a=G.t*2;
      for(let i=0;i<3;i++){
        const angle=a+i*Math.PI*2/3;
        ctx.meadow(46,e.x+Math.cos(angle)*e.r*1.65,e.y+e.r*(.5+.65*Math.sin(angle)),e.r*1.35,(G.t*2)%1,0,.9);
      }
    }
    const strikeAge=e.rank?G.t-e.contactAt:e.atkT;
    if(strikeAge<.25&&meadowStrike[e.kind]!=null){
      const angle=Math.atan2(P.y-e.y,P.x-e.x);
      ctx.meadow(meadowStrike[e.kind],e.x,y,5*e.r,strikeAge/.25,angle,1-strikeAge/.25);
    }
    if(e.kind==='sporecap'&&e.sproutAt!=null&&G.t-e.sproutAt<.5)
      ctx.meadow(10,e.x,e.y-14,82,(G.t-e.sproutAt)*2,0,1-(G.t-e.sproutAt)*2);
    if(e.fuse>=0){
      const radius=70*(e.elite?1.8:1);
      ctx.strokeStyle='#ffeb87';ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(e.x,e.y,radius,-Math.PI/2,Math.PI*(2*e.fuse-.5));ctx.stroke();
      ctx.meadow(11,e.x,y,26+15*e.fuse,(G.t*6)%1);
    }
    if(e.state==='dashWind'||e.state==='dash'){
      const dash=e.def.moves.dash, horn=e.kind==='horn_king';
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.atan2(e.dir.y,e.dir.x));
      if(e.state==='dashWind'){
        const k=e.stateT/dash.windup,len=dash.speed*dash.time+e.r;
        ctx.strokeStyle=horn?'#ffcc73':'#fff9da';ctx.lineWidth=4;
        for(let x=e.r+(k*180)%70;x<len-24;x+=70){
          for(const sign of [-1,1]){
            ctx.beginPath();ctx.moveTo(x,sign*e.r*.68);
            if(horn)ctx.lineTo(x+8,sign*e.r*.24);
            ctx.lineTo(x+22,horn?sign*e.r*.18:0);ctx.stroke();
          }
        }
      }else ctx.meadow(horn?29:44,e.r,0,e.r*3,(e.stateT*5)%1);
      ctx.restore();
    }
    if(e.state==='stompWind'){
      const m=e.def.moves.stomp;
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        ctx.beginPath();ctx.strokeStyle='#ffda86';ctx.lineWidth=4;
        for(const d of [-.043,0,.043]){
          const r=m.radius-(d===0?26:3);
          const x=e.x+Math.cos(a+d)*r,y=e.y+Math.sin(a+d)*r;
          if(d<0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
    }
  }
}
// Stage 2 uses actual projectile coordinates. The complete fan sheets are for previews only.
const canyonKinds=['scale_ant','gale_lizard','crystal_crab','quill_worm','shard_bomber','burrow_worm','rift_lizard','crystal_queen','flayer'];
function drawCanyonFx(f){
  const t=f.t/f.dur;
  switch(f.file){
    case 'fx_crystal_burst.webp':ctx.canyon('m7-cast',f.x,f.y-f.size*.19,f.size*1.21,.57+t*.43);break;
    case 'fx_scalefall.webp':ctx.canyon('m8-fall',f.x,f.y-16,f.size*.77,t);break;
    case 'fx_hatch.webp':ctx.canyon(f.ownerKind==='crystal_queen'?'m7-call':'m6-call',f.x,f.y-24,f.size,t);break;
    case 'fx_sweep.webp':ctx.canyon(f.ownerKind==='flayer'?'m8-claw':'m6-cast',f.x,f.y-8,f.size*.91,t,f.rot-Math.PI);break;
    case 'fx_frenzy.webp':ctx.canyon('m8-rage',f.x,f.y-8-f.size*.54,f.size*.89,t);break;
    default:return false;
  }
  return true;
}
function drawCanyon(P){
  for(const h of G.hazards)if(h.sfx==='burrow'&&h.t>=0)
    ctx.canyon('m5-cast',h.x,h.y-20,78,h.t/h.delay*.22);
  for(const e of G.enemies){
    const i=canyonKinds.indexOf(e.kind);
    if(i<0||e.under)continue;
    const id='m'+i,r=e.r,y=e.y-2*r;
    if(e.dead){
      if(e.deadT<.4)ctx.canyon(id+'-end',e.x,e.y-1.5*r,6*r,e.deadT/.4);
      continue;
    }
    if(e.hurtT<.15)ctx.canyon(id+'-hit',e.x,y,5*r,e.hurtT/.15);
    if(e.elite)ctx.canyon('m2-elite',e.x,y,5*r,G.t%1);
    if(e.state==='dash'&&(i===6||i===8)){
      const k=e.stateT/e.def.moves.dash.time;
      ctx.canyon(i===6?'m6-bite':'m8-cast',e.x+e.dir.x*r*1.2,e.y-r*.86+e.dir.y*r*1.2,r*3.6,
        i===6?k:(k+2-(e.chain||0))/3,Math.atan2(e.dir.y,e.dir.x));
      continue;
    }
    const age=e.rank?G.t-e.contactAt:e.atkT;
    if(age<.25&&(i<3||i>=6)){
      const angle=Math.atan2(P.y-e.y,P.x-e.x);
      ctx.canyon(id+(i<3?'-cast':'-touch'),e.x+1.5*r*Math.cos(angle),e.y-1.6*r+1.5*r*Math.sin(angle),4.5*r,age/.25,angle);
    }
  }
}
const lungKinds=['air_sac','swift_bat','slime_blob','mist_worm','burst_sac','echo_moth','choke_mist','wind_singer','wheeze_queen'];
function drawLungFx(f){
  const t=f.t/f.dur;
  switch(f.file){
    case 'fx_hatch.webp':ctx.lung(f.ownerKind==='wind_singer'?'m7-call':'m6-call',f.x,f.y-24,f.size,t);break;
    case 'fx_sweep.webp':ctx.lung('m8-breath',f.x,f.y-15,f.size*.65,t,f.rot-Math.PI);break;
    case 'fx_frenzy.webp':ctx.lung('m8-rage',f.x,f.y-8-f.size*.56,f.size*.87,t);break;
    default:return false;
  }
  return true;
}
function drawLung(P){
  for(const e of G.enemies){
    const i=lungKinds.indexOf(e.kind);
    if(i<0)continue;
    const id='m'+i,r=e.r,y=e.y-2*r;
    if(e.dead){
      if(e.deadT<.4)ctx.lung(id+'-end',e.x,e.y-1.5*r,6*r,e.deadT/.4);
      continue;
    }
    if(e.hurtT<.15)ctx.lung(id+'-hit',e.x,y,5*r,e.hurtT/.15);
    if(e.elite)ctx.lung('m2-elite',e.x,y,6*r,G.t%1);
    if(i===5&&e.auraT>0&&ctx.accent(e.x,y))ctx.lung('m5-aura',e.x,e.y-4.7*r,3.95*r,1-2*e.auraT);
    const age=e.rank?G.t-e.contactAt:e.atkT;
    if(age<.25&&i!==4){
      const angle=Math.atan2(P.y-e.y,P.x-e.x);
      ctx.lung(id+(i<6?'-cast':'-touch'),e.x+1.5*r*Math.cos(angle),e.y-1.6*r+1.5*r*Math.sin(angle),4.5*r,age/.25,angle);
    }
  }
}
const canalKinds=['red_cell','leech','clot_giant','white_guard','pustule','transfuser','clot_shard','clot_general','guard_captain','crimson_lord'];
function drawCanalFx(f){
  const t=f.t/f.dur;
  switch(f.file){
    case 'fx_hatch.webp':ctx.canal(f.ownerKind==='guard_captain'?'m8-call':'m9-call',f.x,f.y-24,f.size,t);break;
    case 'fx_clotburst.webp':ctx.canal('m7-cast',f.x,f.y-17,f.size,t*.5);break;
    case 'fx_sweep.webp':ctx.canal('m7-sweep',f.x,f.y-9,f.size*.93,t,f.rot-Math.PI);break;
    case 'fx_tide.webp':ctx.canal('m9-cast',f.x-.095*f.size*Math.cos(f.rot),f.y-.095*f.size*Math.sin(f.rot),f.size*1.12,t,f.rot);break;
    case 'fx_needlefall.webp':ctx.canal('m8-shot',f.x,f.y+f.size*(-.4+.51*Math.min(1,t*2)),f.size*.71,t,Math.PI/2,Math.min(1,3*(1-t)));break;
    case 'fx_frenzy.webp':ctx.canal('m9-rage',f.x,f.y-8-f.size*.585,f.size*.8,t);break;
    default:return false;
  }
  return true;
}
function drawCanal(P){
  for(const e of G.enemies){
    const i=canalKinds.indexOf(e.kind);
    if(i<0||e.state==='split')continue;
    const id='m'+i,r=e.r,y=e.y-2*r;
    if(e.dead){
      if(e.deadT<.4)ctx.canal(id+'-end',e.x,e.y-1.5*r,6*r,e.deadT/.4);
      continue;
    }
    if(e.hurtT<.15)ctx.canal(id+'-hit',e.x,y,5*r,e.hurtT/.15);
    if(e.elite)ctx.canal('m2-elite',e.x,y,6*r,G.t%1);
    if(e.reformAt!=null&&G.t-e.reformAt<.4)
      ctx.canal('m7-cast',e.x,e.y-27,6*r,.5+(G.t-e.reformAt)/.8);
    const h=e.healFx;
    if(h&&G.t-h.at<.5){
      const dx=h.x-e.x,dy=h.y-y;
      ctx.canal('m5-heal',e.x+dx*.5,y+dy*.5,Math.hypot(dx,dy)*1.3,(G.t-h.at)*2,Math.atan2(dy,dx));
    }
    const age=e.rank?G.t-e.contactAt:e.atkT;
    if(age<.25&&i!==4){
      const angle=Math.atan2(P.y-e.y,P.x-e.x);
      ctx.canal(id+(i<7?'-cast':'-touch'),e.x+1.5*r*Math.cos(angle),e.y-1.6*r+1.5*r*Math.sin(angle),4.5*r,age/.25,angle);
    }
  }
}
const boneKinds=['bone_mite','marrow_bat','rib_guard','needle_priest','calc_bomb','husk_crab','crab_empress','marrow_sage','spine_bishop'];
function drawBoneFx(f){
  const t=f.t/f.dur;
  switch(f.file){
    case 'fx_hatch.webp':ctx.bone(f.ownerKind==='marrow_sage'?'m7-call':'m6-call',f.x,f.y-24,f.size,t);break;
    case 'fx_sweep.webp':ctx.bone('m8-sweep',f.x-.063*f.size*Math.cos(f.rot-Math.PI),f.y-9-.063*f.size*Math.sin(f.rot-Math.PI),f.size*.98,t,f.rot-Math.PI);break;
    case 'fx_frenzy.webp':ctx.bone('m8-rage',f.x,f.y-8-f.size*.585,f.size*.8,t);break;
    case 'fx_bonespear.webp':{
      const r=f.size/3.4;
      ctx.bone(f.ownerKind==='marrow_sage'?'m7-spear':'m8-spear',f.x,f.y+r*(-.71+.79*Math.min(1,t*2.1)),3.3*r,t,0,Math.min(1,3*(1-t)));
      break;
    }
    default:return false;
  }
  return true;
}
function drawBone(P){
  for(const e of G.enemies){
    const i=boneKinds.indexOf(e.kind);
    if(i<0)continue;
    const id='m'+i,r=e.r,y=e.y-2*r;
    if(e.dead){
      if(e.deadT<.4)ctx.bone(id+'-end',e.x,e.y-1.5*r,6*r,e.deadT/.4);
      continue;
    }
    if(e.hurtT<.15)ctx.bone(id+'-hit',e.x,y,5*r,e.hurtT/.15);
    if(e.elite)ctx.bone('m2-elite',e.x,y,6*r,G.t%1);
    if(i===6&&e.state==='dash')ctx.bone('m6-cast',e.x+40*e.dir.x,e.y-49+40*e.dir.y,154,e.stateT/e.def.moves.dash.time,Math.atan2(e.dir.y,e.dir.x));
    const age=e.rank?G.t-e.contactAt:e.atkT;
    if(age<.25&&i!==3&&i!==4){
      const angle=Math.atan2(P.y-e.y,P.x-e.x);
      ctx.bone(id+(i<6?'-cast':'-touch'),e.x+1.5*r*Math.cos(angle),e.y-1.6*r+1.5*r*Math.sin(angle),4.5*r,age/.25,angle);
    }
  }
}
const heartKinds=['blight_spore','heart_wisp','valve_guard','vein_caster','throb_tumor','blight_tendril','left_heart','right_heart','blight_heart'];
function drawHeartFx(f){
  const t=f.t/f.dur;
  switch(f.file){
    case 'fx_hatch.webp':ctx.heart(f.ownerKind==='right_heart'?'m7-call':'m6-call',f.x,f.y-24,f.size*.96,t);break;
    case 'fx_tendrilwhip.webp':ctx.heart('m5-cast',f.x,f.y,f.size*.944,t);break;
    case 'fx_heartburst.webp':ctx.heart('m7-burst',f.x,f.y,f.size*.944,t);break;
    case 'fx_frenzy.webp':ctx.heart('m8-rage',f.x,f.y-8-f.size*.585,f.size*.8,t);break;
    default:return false;
  }
  return true;
}
function drawHeart(P){
  for(const e of G.enemies){
    const i=heartKinds.indexOf(e.kind);
    if(i<0)continue;
    const id='m'+i,r=e.r,y=e.y-2*r;
    if(e.dead){
      if(e.deadT<.4)ctx.heart(id+'-end',e.x,e.y-1.5*r,6*r,e.deadT/.4);
      continue;
    }
    if(e.hurtT<.15)ctx.heart(id+'-hit',e.x,y,5*r,e.hurtT/.15);
    if(e.elite)ctx.heart('m2-elite',e.x,y,6*r,G.t%1);
    if(i===4&&G.beat.on>0&&e.fuse>=0)ctx.heart('m4-beat',e.x,e.y-61,93,1-G.beat.on/stageData().beat.time);
    if(i===8&&G.quakes.length){
      const q=G.quakes[0];
      ctx.heart('m8-quake',e.x,e.y-153,205,q.t/(q.delay+.35));
    }
    const age=e.rank?G.t-e.contactAt:e.atkT;
    if(age<.25&&i!==4&&i!==5){
      const angle=Math.atan2(P.y-e.y,P.x-e.x);
      ctx.heart(id+(i<6?'-cast':'-touch'),e.x+1.5*r*Math.cos(angle),e.y-1.6*r+1.5*r*Math.sin(angle),i===3?64:4.5*r,age/.25,angle);
    }
  }
}
const trialKinds=['mossball','flea','tick','sporecap','bloater','molter','molter_larva','star_lion','star_twin','star_hunter'];
function drawTrialFx(P){
  for(const e of G.enemies){
    const i=trialKinds.indexOf(e.kind);
    if(i<0)continue;
    const id='m'+i,r=e.r,y=e.y-2*r;
    if(e.dead){
      if(e.deadT<.4){
        if(i===5&&!e.elite)ctx.trialFx('m5-split',e.x,e.y-15,111,e.deadT/.4);
        else ctx.trialFx(id+'-end',e.x,e.y-1.5*r,6*r,e.deadT/.4);
      }
      continue;
    }
    if(e.hurtT<.15)ctx.trialFx(id+'-hit',e.x,y,5*r,e.hurtT/.15);
    if(e.elite)ctx.trialFx('m2-elite',e.x,y,6*r,G.t%1);
    if(e.state==='dash'&&(i===7||i===9)){
      const d=e.dir;
      ctx.trialFx(i===7?'m7-cast':'m9-dash',e.x+36*d.x,e.y-48+36*d.y,174,e.stateT/e.def.moves.dash.time,Math.atan2(d.y,d.x));
    }
    const age=e.rank?G.t-e.contactAt:e.atkT;
    if(age<.25&&i!==4){
      const angle=Math.atan2(P.y-e.y,P.x-e.x);
      ctx.trialFx(id+(i<7?'-cast':'-touch'),e.x+1.5*r*Math.cos(angle),e.y-1.6*r+1.5*r*Math.sin(angle),i===3?64:4.5*r,age/.25,angle);
    }
  }
}
function battleDraw(P){
  const layers=activeLayers(),cls=heroClass();
  fields=[];floor=[];domainRing=false;
  ctx=new BattleCanvas();
  ctx.layers=layers;
  drawMoves(cls,layers);
  const moves=ctx.output,showMoves=hideMoves(cls);
  try{return drawLayers(P,layers,moves)}finally{showMoves()}
}
function drawLayers(P,layers,moves){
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
  drawWithWeapons(()=>drawCombatEffects(P));
  if(G.trial)drawTrialFx(P);
  else if(!G.stage)drawMeadow(P);
  if(G.stage===1&&!G.trial)drawCanyon(P);
  if(G.stage===2&&!G.trial)drawLung(P);
  if(G.stage===3&&!G.trial)drawCanal(P);
  if(G.stage===4&&!G.trial)drawBone(P);
  if(G.stage===5&&!G.trial)drawHeart(P);
  return {ground:fields.concat(floor,ground),hero,above:moves.concat(groupDamage(ctx.output)),flash:G.flash,shake:G.shake};
}
