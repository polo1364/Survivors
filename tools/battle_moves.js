// Close-range moves, blasts, ground effects and summons drawn from assets/fields/{props,slashes,blasts,beams,grounds}.png.
// Only pictures live here: positions, sizes and timing are read from the state of the shared rules.
const PROPS={}; // name -> [cell, width, height], measured in 240px units
'bolt .4 1,tornado .99 1,pillar .5 1,crack 1 .19,ice 1 .89,flame .94 1,poison 1 .54,swamp 1 .51,holy 1 .58,clock 1 .6,hole 1 .57,frost 1 .55,gate 1 .95,trap 1 .56,mg 1 .78,cannon 1 .84,rail 1 .67,mine 1 .65,skel 1 .97,giant 1 .84,rider 1 .86,cage .59 1,gsword .55 1,rift .44 1,charm 1 .46,orb 1 .54,soul 1 .6,lance 1 .26,shield 1 .73,star 1 .98,flake 1 .91,eye 1 .64'
  .split(',').forEach((row,i)=>{const [name,w,h]=row.split(' ');PROPS[name]=[i,+w,+h]});
// Wide pieces on the ground have a sheet of their own, 416px across.
const GROUNDS=['crack','poison','swamp','holy','clock','hole','frost','cleft'];
// These take over the small copies of the wide pieces.
Object.assign(PROPS,{thorn:[3,.42,1],hoof:[6,1,.61],cleft:[0,1,.195]});
const SLASHES=['blue','jade','red','gold','violet','amber'];
const RAMPS=['fire','blood','soul','ice','poison','holy','earth','teal','violet'];
const BEAMS=['jade','teal','gold','blue','wind','violet'];
const TAU=Math.PI*2;
// Steady noise, so scattered pieces keep their place from frame to frame.
const noise=(i,seed)=>{const v=Math.sin(i*127.1+seed*3.117)*43758.5453;return v-Math.floor(v)};
const turned=(x,y,a=0,sx=1,sy=1)=>[Math.cos(a)*sx,Math.sin(a)*sx,-Math.sin(a)*sy,Math.cos(a)*sy,x,y];
let floor=[]; // pieces lying on the ground, under every enemy

// o: slot, alpha, rot, flip, floor, rise (0..1 out of the ground), grow (0..1 from left to right)
function prop(name,x,y,size,o={}){
  const [cell,pw,ph,sheet=0]=PROPS[name],{slot=-1,alpha=1,rot=0,flip,rise=1,grow=1}=o;
  if(alpha<=0||rise<=0||grow<=0)return;
  const w=size*pw,h=size*ph;
  const wide=GROUNDS.indexOf(name),px=wide<0?240:416;
  const sx=wide<0?cell%8*256+128-120*pw:wide%2*432+8,sy=wide<0?Math.floor(cell/8)*256+128-120*ph:(wide>>1)*256+128-208*ph;
  (o.floor?floor:ctx.output).push(['cell',turned(x,y,rot,1,flip?-1:1),Math.min(1,alpha),wide<0?sheet:4,
    [-w/2,h/2-h*rise,w*grow,h*rise],[sx,sy,px*pw*grow,px*ph*rise],slot]);
}
// Stands with its foot at y; mirrored left to right instead of upside down.
function stand(name,x,y,height,o={}){
  const ph=PROPS[name][2],out=o.floor?floor:ctx.output,n=out.length;
  prop(name,x,y-height/2,height/ph,{...o,flip:false});
  if(o.flip&&out.length>n){const m=out[n][1];m[0]=-m[0];m[1]=-m[1]}
}
function slash(color,x,y,ang,size,t,o={}){
  if(t<0||t>=1)return;
  const full=size*1.12;
  ctx.output.push(['cell',turned(x,y,ang,1,o.flip?-1:1),o.alpha??1,1,[-full/2,-full/2,full,full],[Math.floor(t*8)*224,SLASHES.indexOf(color)*224,224,224],o.slot??-1]);
}
function blast(ramp,x,y,size,t,slot=-1,alpha=1){
  if(t<0||t>=1)return;
  size=Math.min(size,220); // the ring around it shows the full reach; a larger cloud would hide the fight
  ctx.output.push(['cell',turned(x,y),alpha,2,[-size/2,-size/2,size,size],[Math.floor(t*6)*192,RAMPS.indexOf(ramp)*192,192,192],slot]);
}
// Rounded ends keep their shape; only the middle stretches.
function beam(color,x,y,ang,len,width,slot=-1,alpha=1){
  if(width<=0||len<=0||alpha<=0)return;
  const m=turned(x,y,ang),h=width*64/45,row=BEAMS.indexOf(color)*64,a=Math.min(48*h/64,len*.3),b=Math.min(64*h/64,len*.3);
  for(const [dx,dw,sx,sw] of [[0,a,0,48],[a,len-a-b,48,400],[len-b,b,448,64]])
    ctx.output.push(['cell',m,Math.min(1,alpha),3,[dx,-h/2,dw,h],[sx,row,sw,64],slot]);
}
function ring(x,y,r,color,width,t,o={}){
  if(r>2&&t<1)(o.floor?floor:ctx.output).push(['ring',x,y,r,o.flat??.72,color,Math.min(1,(1-t)*1.6)*(o.alpha??1),width,t]);
}
function dots(list,color,alpha=1,ground=false){
  if(list.length)(ground?floor:ctx.output).push(['dots',list,color,Math.min(1,alpha)]);
}
function lightning(pts,k,wide){
  const flat=pts.flat();
  for(const [w,c] of [[9,'#1c3478'],[6,'#4c94e8'],[2.4,'#f8f4c0']])
    ctx.output.push(['path',[1,0,0,1,0,0],Math.min(1,k*1.8),c,(wide?1.35:1)*(k>.4?w:Math.max(1,w-2)),flat,0,0,'#0000',true]);
}
function flames(f,k){
  const n=clamp(Math.round(f.r/8),5,12),list=[];
  for(let i=0;i<n;i++){
    const a=noise(i,f.x)*TAU,d=Math.sqrt(noise(i+20,f.y))*.8*f.r;
    list.push([f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.7+12,i]);
  }
  list.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,i] of list)stand('flame',x,y,(Math.floor(G.t*8)+i)%2?30:36,{floor:true,alpha:k,flip:i%2>0});
}
function rising(x,y,r,n,color,k){
  const list=[];
  for(let i=0;i<n;i++){
    const t=(G.t*.9+noise(i,x))%1;
    list.push(x+(noise(i+9,x)*1.7-.85)*r,y+(noise(i+5,y)-.5)*r*.8-t*28,t<.6?4:2);
  }
  dots(list,color,k);
}
// Crescents circling the hero; r is the reach of the move.
function whirl(color,x,y,r,turn,t,slot,alpha=1){
  for(let i=0;i<4;i++){
    const a=i*TAU/4+turn;
    slash(color,x+Math.cos(a)*r*.54,y+Math.sin(a)*r*.43,a,r*1.05,t,{slot,alpha});
  }
}
// Explosions the rules only mark with an expanding ring: [ring colour, blast colours, size per radius, thinnest ring, slot]
const RING_BLASTS={
  berserker:[['#c42a2a','blood',1.45,0,14],['#c9a15a','earth',1.7,0,12]],
  paladin:[['#ffd86a','holy',1.6,0,4]],
  ranger:[['#ffb347','fire',1.8]],
  thief:[['#f08a3a','fire',1.7,0,15]],
  engineer:[['#f08a3a','fire',1.7],['#f0a040','fire',1.5]],
  warlock:[['#a060d8','soul',1.6,7]],
  spellblade:[['#c090ff','violet',1.5,0,12]],
  chrono:[['#ffe08a','holy',2.1,5,14]]
};
const seen=new WeakMap();
let strokes=0;
// The rules only move numbers for the knight's contact skills, so their traces are kept here, one set per battle.
const trails=new WeakMap();
function knightTrail(){
  const P=G.P,now=G.t;
  let v=trails.get(G);
  if(!v||now<v.t)trails.set(G,v={t:now,x:P.x,y:P.y,n:0,prints:[],puffs:[],stomps:[],hits:new WeakMap(),rings:new WeakSet()});
  v.t=now;
  if(G.skills.ironhoof){
    const step=Math.hypot(P.x-v.x,P.y-v.y);
    if(step>=26){
      v.x=P.x;v.y=P.y;
      if(step<120&&!G.knLeap){ // a leap or a teleport leaves no prints
        v.prints.push({x:P.x-6,y:P.y+(v.n%2?6:-4),size:21,at:now});
        if(v.n++%2)v.puffs.push({x:P.x,y:P.y-4,size:40,at:now});
      }
    }
    for(const e of G.enemies){
      const mark=e.knHoofT;
      if(!mark||v.hits.get(e)===mark)continue;
      v.hits.set(e,mark);
      if(v.puffs.length>14)continue;
      v.prints.push({x:e.x,y:e.y+4,size:40,at:now});
      v.puffs.push({x:e.x,y:e.y-10,size:70,at:now});
    }
    for(const r of G.rings)if(r.color==='#8ab0d8'&&r.width===8&&!v.rings.has(r)){
      v.rings.add(r);v.stomps.push({x:r.x,y:r.y,r:r.r1,at:now});
    }
  }
  const alive=life=>o=>now-o.at<life;
  v.prints=v.prints.filter(alive(1)).slice(-40);
  v.puffs=v.puffs.filter(alive(.42));
  v.stomps=v.stomps.filter(alive(1));
  for(const o of v.stomps){
    const t=now-o.at,alpha=Math.min(1,(1-t)/.4);
    for(let i=0;i<6;i++){
      const a=i*TAU/6+.25,X=Math.cos(a),Y=Math.sin(a)*.72;
      prop('cleft',o.x+X*o.r*.55,o.y+Y*o.r*.55,o.r*.95,{rot:Math.atan2(Y,X),floor:true,grow:Math.min(1,t/.12+.3),alpha});
      blast('earth',o.x+Math.cos(a+.4)*o.r*.78,o.y+Math.sin(a+.4)*o.r*.55-10,62,(t-.05-i%2*.05)/.42);
    }
    prop('hoof',o.x,o.y,54,{floor:true,alpha});
  }
  for(const o of v.prints)prop('hoof',o.x,o.y,o.size,{floor:true,alpha:Math.min(1,(1-(now-o.at))/.45)*.9});
  for(const o of v.puffs)blast('earth',o.x,o.y,o.size,(now-o.at)/.42);
}
// Thorns shoot out of the armour towards whoever was just pricked, at most three ways at once.
function knightThorns(){
  if(!G.skills.thornmail)return;
  const P=G.P,ways=[];
  for(const e of G.enemies){
    const t=(G.t-(e.knThornT??-9))/.35;
    if(t<0||t>=1)continue;
    const a=Math.atan2(e.y-P.y,e.x-P.x);
    if(ways.some(w=>Math.abs(Math.atan2(Math.sin(a-w[0]),Math.cos(a-w[0])))<1.1))continue;
    ways.push([a,t]);
    if(ways.length===3)break;
  }
  for(const [a,t] of ways){
    const k=t<.15?.45+t/.15*.6:t<.75?1:1-(t-.75)*2.4;
    for(const [turn,z] of [[-.42,.7],[.42,.7],[0,1]]){
      const b=a+turn;
      prop('thorn',P.x+Math.cos(b)*(20+20*k*z),P.y-14+Math.sin(b)*(18+18*k*z),36*z*k,{rot:b+Math.PI/2,alpha:(1-t)*3});
    }
  }
}
function drawRing(r,cls){
  if(r.t<0)return;
  const P=G.P,k=r.t/r.dur,x=r.follow?P.x:r.x,y=r.follow?P.y:r.y,rad=r.r0+(r.r1-r.r0)*(1-(1-k)*(1-k));
  ring(x,y,rad,r.color,r.width,k,{flat:r.r1<60&&r.r0<60?1:.72});
  const boom=RING_BLASTS[cls]?.find(b=>b[0]===r.color&&r.width>=(b[3]||0)&&r.width!==6.5);
  if(boom&&!(r.follow&&cls==='warlock'))blast(boom[1],x,y-6,r.r1*boom[2],k,boom[4]);
  if(cls==='paladin'&&r.follow&&(r.color==='#fff1a8'||r.color==='#ffe08a'&&r.width===10))
    prop('star',x,y,r.r1*2*Math.sin(Math.min(1,k*1.5+.25)*Math.PI*.62),{floor:true,rot:k*.8,alpha:(1-k)*2,slot:r.color==='#fff1a8'?10:1});
  if(cls==='monk'&&r.color==='#d8a84a'||cls==='knight'&&['#c89a5a','#d8b07a'].includes(r.color))
    for(let i=0;i<5;i++){const a=i*TAU/5+r.x;blast('earth',x+Math.cos(a)*r.r1*.62,y+Math.sin(a)*r.r1*.45-8,76,k*1.3-i*.06,cls==='monk'?7:4)}
}
const SWINGS={swordsman:'blue',bladesaint:'jade',berserker:'red',knight:'gold',paladin:'gold',assassin:'violet',monk:'amber'};
const MOVE_FILES=new Set(['slash','whirl','hurricane','cry','bash','cross','impact','roar','thunder','holy','counter','will'].map(n=>'fx_'+n+'.webp'));
const isMove=f=>MOVE_FILES.has(f.file)||f.ownerKind==='mine';
function drawMove(f,cls,layers){
  if(f.ownerKind==='mine')return; // its blast comes with the ring
  const P=G.P,p=f.t/f.dur,slot=layers[f.file]??-1,x=f.follow?P.x:f.x,y=f.follow?P.y-10:f.y,r=f.size/2;
  switch(f.file){
    case 'fx_slash.webp':{
      let s=seen.get(f);
      if(!s){
        // Assassins cut with poison in front of them and with shadows on their victims.
        const front=Math.abs(Math.hypot(f.x-P.x,f.y-P.y+18)-f.size/3)<6;
        seen.set(f,s={flip:++strokes%2>0,color:f.tone||(cls==='assassin'&&f.dur===.2&&front?'jade':SWINGS[cls]||'blue')});
      }
      slash(s.color,x,y,f.rot,f.size,p,{slot,flip:s.flip});
      if(cls==='assassin'&&f.dur===.22)slash('violet',x,y,f.rot+Math.PI/2,f.size*.8,p*1.3-.3,{slot:14,flip:!s.flip});
      return;
    }
    case 'fx_whirl.webp':return whirl('blue',x,y,f.size/2.15,f.t*9,p,slot);
    case 'fx_hurricane.webp':return whirl('blue',x,y,f.size/2.6,f.t*9,p<.12?p*2:p<.8?.3:.375+(p-.8)*3,slot);
    case 'fx_counter.webp':return whirl('gold',x,y,r,f.t*6,p,slot);
    case 'fx_cry.webp':ring(x,y,r*(.3+.7*p),'#22c2b8',9,p);return ring(x,y,r*(.1+.6*p),'#ffd860',6,p);
    case 'fx_roar.webp':return blast('holy',x,y-10,f.size*.8,p,slot);
    case 'fx_holy.webp':return prop('star',x,y,f.size*.85*Math.min(1,p*3+.3),{floor:true,rot:p,alpha:(1-p)*2,slot});
    case 'fx_will.webp':return ring(x,y,30+50*p,'#c8d4e8',8,p);
    case 'fx_impact.webp':return blast('fire',x,y-14,f.size*.85,p,slot);
    case 'fx_thunder.webp':
      stand('bolt',x,y+16,200,{alpha:(1-p)*2,slot});
      return blast('ice',x,y,f.size*.6,p,slot);
    case 'fx_cross.webp':
      slash('blue',x,y,f.rot+.7,f.size,p,{slot});
      return slash('blue',x,y,f.rot-.7,f.size,p*1.2-.2,{slot,flip:true});
    case 'fx_bash.webp':{
      const d=(Math.min(p,.5)-.3)*r*.9;
      return prop('shield',x+Math.cos(f.rot)*d,y+Math.sin(f.rot)*d,84,{rot:f.rot,flip:Math.cos(f.rot)<0,alpha:(1-p)*2.5,slot});
    }
  }
}
// One entry per list of the shared state that this file draws in place of the classic picture.
const MOVE_LISTS={
  common:{
    fx:isMove,
    rings:r=>r.color[0]==='#'&&r.color!=='#b0352f'&&!(r.color==='#bfe8ff'&&r.r1===34),
    fissures:1,tornadoes:1,bolts:1,gusts:1,frost:1,spikes:1,twisters:1
  },
  bladesaint:{bslines:b=>b.t>=0&&!b.warn},
  berserker:{bzclefts:1,bzcracks:1},
  knight:{kncracks:1,knwaves:1,knshots:1,knthrusts:1},
  paladin:{plpillars:1},
  assassin:{asclouds:1,aslines:1},
  monk:{mkzones:1,mkbeams:1},
  ranger:{embers:1,rbeams:1},
  thief:{thbombs:1},
  mage:{mlava:1,mbooms:1,mzaps:1,mballs:1,orbs:a=>a.kind!=='fire'},
  chrono:{chbooms:1,chbeam:0},
  necro:{ncthorns:1,ncpops:1,ncwisps:1,ncmin:1,csetKings:1,ncmarch:0,ncshots:a=>a.kind!=='spear'&&a.kind!=='shard'},
  warlock:{wlmires:1,wlgates:1,wlpops:1,wlshots:1},
  spellblade:{sbStorm:0,sbscars:1,sbswords:w=>w.up,sbbursts:1,sbarcs:1},
  engineer:{enburns:1,enmines:1,enturrets:1,enbeams:1,ensticky:1}
};
// Removes them from the state while the classic drawing runs; returns the function that puts them back.
function hideMoves(cls){
  const kept=[];
  for(const table of [MOVE_LISTS.common,MOVE_LISTS[cls]||{}])for(const key in table){
    const all=G[key],test=table[key];
    if(!all)continue;
    kept.push([key,all]);
    G[key]=test===0?null:test===1?[]:all.filter(o=>!test(o));
  }
  return ()=>{for(const [key,all] of kept)G[key]=all};
}
function drawMoves(cls,layers){
  const P=G.P,now=G.t,at=n=>layers['fx_'+cls+'_'+n+'.webp']??-1;
  const each=(key,draw)=>{
    const test=(MOVE_LISTS[cls]?.[key]??MOVE_LISTS.common[key]);
    for(const o of G[key]||[])if(test===1||test(o))draw(o);
  };
  const fade=(o,out=.4,start=.2)=>Math.min(1,o.t/start,(o.dur-o.t)/out);
  each('fx',f=>drawMove(f,cls,layers));
  each('rings',r=>drawRing(r,cls));
  // Shared swordsman arts, also granted by cards and talents.
  each('fissures',f=>prop('crack',f.x+Math.cos(f.ang)*f.len/2,f.y+Math.sin(f.ang)*f.len/2,f.len,
    {rot:f.ang,floor:true,grow:Math.min(1,f.t/.15),alpha:(1-f.t/f.dur)*1.8,slot:9}));
  const tornado=(w,h,slot)=>stand('tornado',w.x+Math.sin(w.t*8)*5,w.y+10,h,{alpha:Math.min(1,w.t/.2,(w.dur-w.t)/.4),flip:Math.floor(w.t*8)%2>0,slot});
  each('tornadoes',w=>tornado(w,165*(w.k||1),1));
  each('twisters',w=>{
    ring(w.x,w.y,w.r,'#74d8cc',3,.75,{flat:.45,alpha:fade(w)*2,floor:true});
    tornado(w,w.r*2.1,14);
  });
  each('gusts',w=>whirl('blue',w.x,w.y,w.r,w.t*4,.3,1,Math.min(1,(w.dur-w.t)/.6)*.4));
  each('frost',f=>prop('frost',f.x,f.y,f.r*2.5,{floor:true,alpha:fade(f,.6,.15)*.9,flip:false}));
  each('spikes',s=>{
    if(s.t<0)return;
    const k=s.t/s.dur;
    ctx.save();ctx.globalAlpha=Math.min(1,(1-k)*3);
    const size=s.h*1.5*(k<.2?k/.2:1);ctx.weapon('spike',s.x,s.y+6-size/2,size,9,0);ctx.restore();
  });
  each('bolts',b=>lightning(b.pts,1-b.t/b.dur));
  switch(cls){
    case 'bladesaint':
      each('bslines',b=>{
        if(b.ink)return;   // 進化天賦的居合改畫墨跡
        const k=1-b.t/.2,c=Math.cos(b.ang)*b.len/2,s=Math.sin(b.ang)*b.len/2;
        if(b.len<=60)return slash('jade',b.x+c,b.y+s,b.ang,78,1-k,{slot:14,flip:b.ang>3});
        // Flying swords leave a thin trail; the drawn cuts follow their real width.
        beam('jade',b.x,b.y,b.ang,b.len,(b.w<12?9:clamp(b.w*.72,20,44))*Math.min(1,k*1.5),at(1));
        if(b.len>=1000)prop('rift',P.x+Math.cos(b.ang)*170,P.y-4+Math.sin(b.ang)*170,150,{rot:b.ang+Math.PI/2,alpha:k*2,slot:15});
      });
      break;
    case 'berserker':{
      const crack=(c,alpha,grow)=>prop('crack',c.x+Math.cos(c.ang)*c.len/2,c.y+6+Math.sin(c.ang)*c.len/2,c.len,{rot:c.ang,floor:true,grow,alpha,slot:at(1)});
      each('bzclefts',c=>crack(c,.8*Math.min(1,(c.dur-c.t)/.5),1));
      each('bzcracks',c=>{
        const k=c.t/c.dur;
        crack(c,(1-k)*2,Math.min(1,k*5));
        for(const h of [.25,.55,.85])blast('earth',c.x+Math.cos(c.ang)*c.len*h,c.y-6+Math.sin(c.ang)*c.len*h,clamp(c.w*1.7,60,110),k*1.3-h*.25,at(1));
      });
      break;
    }
    case 'knight':
      knightTrail();
      knightThorns();
      each('kncracks',c=>{
        const k=Math.min(1,c.t/.15,(c.dur-c.t)/.4);
        for(const [x,y,flip] of [[-.62,-.3],[-.3,.42,1],[0,-.04],[.34,-.45,1],[.6,.3]])
          prop('crack',c.x+x*c.r,c.y+y*c.r+4,c.r*.75,{floor:true,flip:!!flip,alpha:.85*k,slot:at(1)});
      });
      each('knwaves',w=>{for(let i=0;i<3;i++){const k=w.t/w.dur*1.4-i*.2;if(k>0)ring(w.x,w.y,w.r*(.25+.75*k),'#a87c4c',9,k)}});
      each('knshots',a=>ctx.weapon('shard',a.x,a.y-16,30,-1,1,a.ang));
      each('knthrusts',t=>{
        const k=t.t/.16,d=t.len*(.34+.22*Math.sin(Math.min(1,k*1.2)*Math.PI*.7));
        prop('lance',t.x+Math.cos(t.ang)*d,t.y+Math.sin(t.ang)*d,Math.max(110,t.len),{rot:t.ang,alpha:(1-k)*3,slot:jobTier()?13:0});
      });
      break;
    case 'paladin':
      each('plpillars',p=>{
        const k=p.t/p.dur;
        stand('pillar',p.x,p.y+20,clamp(p.r*2.6,150,230),{rise:Math.min(1,.4+k*4),alpha:(1-k)*2,slot:at(1)});
      });
      break;
    case 'assassin':
      each('asclouds',c=>{
        const k=fade(c,.5);
        prop('poison',c.x,c.y,c.r*2.15,{floor:true,alpha:.85*k,slot:layers['fx_miasma.webp']??5});
        for(let i=0;i<3;i++){const t=(now*.8+i/3)%1;blast('poison',c.x+(i-1)*c.r*.5,c.y-10-t*22,c.r*1.15,.5+t*.49,-1,.75*k)}
      });
      each('aslines',b=>beam('violet',b.x1,b.y1,Math.atan2(b.y2-b.y1,b.x2-b.x1),Math.hypot(b.x2-b.x1,b.y2-b.y1),13*(1-b.t/.2)));
      break;
    case 'monk':
      each('mkzones',z=>{
        const k=Math.min(1,(z.dur-z.t)/.4),t=(now*1.6)%1;
        ring(z.x,z.y,z.r*(.55+.45*t),'#b08448',7,t*.8,{floor:true,alpha:.8*k});
        rising(z.x,z.y,z.r,7,'#c8a068',.8*k);
      });
      each('mkbeams',b=>{
        const k=1-b.t/b.dur;
        beam('teal',b.x,b.y,b.ang,b.len,42*Math.min(1,k*2),10);
        for(const h of [.3,.55,.8])ctx.output.push(['bits',b.x+Math.cos(b.ang)*b.len*h,b.y+Math.sin(b.ang)*b.len*h,40,1-k,WEAPONS.indexOf('orbt')]);
      });
      break;
    case 'ranger':
      each('embers',f=>flames(f,fade(f,.5)));
      each('rbeams',b=>{
        const k=b.t/.35;
        beam('wind',b.x,b.y,b.ang,b.len,b.w*.62*Math.min(1,(1-k)*2),15);
        const d=Math.min(b.len,60+k*1500);
        if(d<b.len)ctx.weapon('heavy',b.x+Math.cos(b.ang)*d,b.y+Math.sin(b.ang)*d,104,15,1,b.ang);
      });
      break;
    case 'thief':
      each('thbombs',b=>{
        const k=Math.min(1,b.t/.35),beat=Math.floor(b.t*8)%2;
        ring(b.x,b.y,b.r,'#f08a3a',4,.6,{floor:true,alpha:.6+.8*b.t/b.dur});
        stand('mine',b.sx+(b.x-b.sx)*k,b.sy+(b.y-b.sy)*k-Math.sin(k*Math.PI)*60+8,beat?34:30,{slot:15});
      });
      break;
    case 'mage':
      each('mlava',f=>flames(f,fade(f,.5)));
      each('mbooms',b=>blast('fire',b.x,b.y-10,b.r*2.2,b.t/.35,b.sky?14:b.big?10:1));
      each('mzaps',b=>{
        const delay=Math.min(b.hop||0,6)*.018,k=1-(b.t-delay)/(.22-delay),[x,y]=b.pts.at(-1),[x0,y0]=b.pts[0];
        if(b.t<delay)return;
        // Strikes from the sky are one bolt standing on the target.
        if(b.big&&y-y0>250){stand('bolt',x,y+16,210,{alpha:k*2,slot:12});return blast('ice',x,y-4,110,1-k,12)}
        lightning(b.pts,k,b.big);
        ctx.output.push(['bits',x,y,28,1-k,WEAPONS.indexOf('bullet')]);
      });
      each('mballs',b=>prop('orb',b.x,b.y-26+Math.sin(now*5)*3,64,{slot:7}));
      each('orbs',a=>{
        if(a.kind==='ice')return prop('flake',a.x,a.y-18,30,{rot:now*5,slot:layers['fx_iceshard.webp']??4});
        prop('orb',a.x,a.y-18,a.big?60:48,{rot:a.ang,flip:Math.cos(a.ang)<0,slot:jobTier()?13:0});
      });
      // Enemies held by the frost aura stand in ice.
      if(!G.grow)for(const e of G.enemies)if(!e.dead&&e.frzAt!==undefined&&e.stun>0&&now-e.frzAt<4){
        const t=now-e.frzAt;
        stand('ice',e.x,e.y+8,clamp(e.h*1.05,46,96),{rise:Math.min(1,t/.15,e.stun/.15),alpha:.85,slot:5});
      }
      break;
    case 'chrono':
      each('chbooms',b=>blast('violet',b.x,b.y-8,b.r*2.1,b.t/.35,at(2)));
      if(G.chbeam){
        const b=G.chbeam,k=Math.min(1,b.t/.15,(b.dur-b.t)/.2);
        beam('gold',P.x+Math.cos(b.ang)*14,P.y-20+Math.sin(b.ang)*14,b.ang,406,34*k*(1+.05*Math.sin(now*22)),15);
      }
      break;
    case 'necro':{
      each('ncthorns',c=>{
        ctx.save();ctx.globalAlpha=Math.min(1,(c.dur-c.t)/.4);
        for(let i=0;i<5;i++){const a=i*TAU/5+c.x;ctx.weapon('shard',c.x+Math.cos(a)*c.r*.6,c.y+Math.sin(a)*c.r*.38-10,32*Math.min(1,c.t/.1+.2),-1,0,-Math.PI/2)}
        ctx.restore();
      });
      const shade=(x,y,w,k)=>{ctx.save();ctx.globalAlpha=.25*k;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x,y,w*.32,w*.1,0,0,TAU);ctx.fill();ctx.restore()};
      const minion=m=>{
        const h=m.big?96:54,k=Math.min(1,(m.life-m.t)/.5),x=m.x+(m.hitT>0?m.face*6:0);
        shade(m.x,m.y,h,k);
        stand(m.big?'giant':'skel',x,m.y+4-Math.abs(Math.sin(now*9+m.bob))*(m.big?4:5),h,{flip:m.face<0,rise:Math.min(1,m.t/.25),alpha:k,slot:m.big?10:1});
        if(m.big&&m.hitT>0)slash('gold',m.x+m.face*52,m.y-34,m.face<0?Math.PI:0,96,clamp(1-m.hitT/.3,0,.99),{slot:10});
      };
      each('ncmin',minion);
      each('csetKings',minion); // the bone king of the skull set
      const r=G.ncmarch;
      if(r){
        const k=Math.min(1,r.t/.15,(1.05-r.t)/.15),n=Math.max(4,Math.round(r.h/46));
        for(let i=0;i<n;i++){
          const x=r.x-r.dir*(i%2)*34,y=r.y-r.h/2+(i+.5)*r.h/n+22;
          shade(x,y,66,k);
          stand('rider',x,y-Math.abs(Math.sin(r.t*16+i))*6,72,{flip:r.dir<0,alpha:k,slot:14});
        }
      }
      each('ncpops',p=>blast('soul',p.x,p.y-8,p.r*2,p.t/.35,at(2)===12?12:7));
      each('ncwisps',w=>ctx.weapon('wisp',w.x,w.y-26+Math.sin(now*5+w.x)*4,34,-1,0));
      each('ncshots',a=>prop('soul',a.x,a.y-18,48,{rot:a.ang,flip:Math.cos(a.ang)<0,slot:jobTier()?13:0}));
      break;
    }
    case 'warlock':
      each('wlmires',m=>{
        const k=fade(m,.5,.3),rot=!!G.skills.rotmire;
        prop(rot?'swamp':'poison',m.x,m.y,m.r*2.1*(.6+.4*Math.min(1,m.t/.3)),{floor:true,alpha:.82*k,slot:rot?12:7});
        rising(m.x,m.y,m.r*.8,6,rot?'#a878d8':'#8cd84c',k);
      });
      each('wlgates',g=>{
        const k=Math.min(1,g.t/.25,(g.dur-g.t)/.3);
        stand('gate',g.x,g.y+10,108,{rise:k,slot:15});
      });
      each('wlpops',p=>{
        const k=p.t/.3;
        if(G.wlpops.length>18&&!ctx.accent(p.x2,p.y2))return;
        if(p.burst)return blast('soul',p.x2,p.y2-21,110,k,14);
        ctx.save();ctx.globalAlpha=.8*(1-k);ctx.strokeStyle='#a070d8';ctx.lineWidth=3;ctx.setLineDash([6,5]);
        ctx.beginPath();ctx.moveTo(p.x1,p.y1-20);ctx.lineTo(p.x2,p.y2-20);ctx.stroke();ctx.restore();
        prop('eye',p.x2,p.y2-26-k*12,34*Math.min(1,.4+k*3),{alpha:(1-k)*2.5,slot:p.spread?2:G.skills.doom?10:1});
      });
      each('wlshots',a=>prop('charm',a.x,a.y-18,44,{rot:a.ang+Math.sin(a.spin)*.2,flip:Math.cos(a.ang)<0,slot:jobTier()?13:0}));
      break;
    case 'spellblade':{
      each('sbscars',c=>prop('rift',c.x,c.y,c.r*2,{rot:Math.PI/2+(noise(1,c.x)-.5)*.5,floor:true,alpha:.9*Math.min(1,(c.dur-c.t)/.4),slot:8}));
      each('sbswords',w=>{
        const up=Math.min(1,(w.t-.3)/.1),k=Math.min(1,Math.max(0,w.stay)/.3),h=w.tomb?104:86;
        stand('gsword',w.x,w.y+8,h,{rise:up,alpha:k,slot:w.tomb?12:7});
      });
      each('sbbursts',b=>blast(b.elem<0?'violet':['fire','ice','holy'][b.elem],b.x,b.y-6,b.r*2,b.t/.35,b.elem<0?-1:4));
      each('sbarcs',a=>slash(a.kind==='m'?'blue':'red',P.x+Math.cos(a.ang)*a.r*.52,P.y-18+Math.sin(a.ang)*a.r*.44,a.ang,a.r*1.1,a.t/a.dur,
        {slot:a.aurora?14:a.big?4:jobTier()?13:0,flip:a.kind==='m'}));
      const s=G.sbStorm;
      if(s){
        const k=Math.min(1,s.t/.25,(s.dur-s.t)/.3),r=s.r*.86,parts=[['flame','#f08030'],['flake','#a8dcf4'],['bolt','#f4dc68']];
        for(let i=0;i<6;i++){
          const a=i*TAU/6+now*3.4,[name,color]=parts[i%3],tail=[];
          for(let j=1;j<7;j++)tail.push(P.x+Math.cos(a-j*.09)*r,P.y-12+Math.sin(a-j*.09)*r*.72,j<4?4:2);
          dots(tail,color,k);
          prop(name,P.x+Math.cos(a)*r,P.y-12+Math.sin(a)*r*.72,50,{alpha:k,slot:15});
        }
      }
      break;
    }
    case 'engineer':
      each('enburns',f=>flames(f,Math.min(1,(f.dur-f.t)/.5)));
      each('enmines',m=>stand('mine',m.x,m.y+10,(Math.floor(now*3+m.x)%2?31:28)*Math.min(1,.4+m.t*2),{floor:true,slot:5}));
      each('enturrets',t=>{
        const rail=t.kind==='rail',h=rail?84:t.heavy?76:t.kind==='auto'?54:64;
        stand(rail?'rail':t.heavy?'cannon':'mg',t.x,t.y+10,h,{rise:Math.min(1,t.t/.25,(t.life-t.t)/.25),flip:Math.cos(t.ang)<0,slot:rail?14:t.heavy?10:1});
      });
      each('enbeams',b=>beam('blue',b.x,b.y,b.ang,b.len,clamp(b.w*1.3,18,40)*Math.min(1,(1-b.t/.22)*1.6),14));
      each('ensticky',s=>ctx.weapon('grenade',s.x,s.y-22,Math.floor(s.t*10)%2?30:26,-1,0));
      break;
  }
}
