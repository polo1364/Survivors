// Monster attacks drawn from assets/fields/mobs.png in the same style as the hero's moves.
// Only pictures live here: positions, sizes and timing are read from the state of the shared rules.
('spore 1 .65,needle 1 .28,leaf .97 1,pincer 1 .85,sprout 1 .97,egg 1 .85,puff .89 1,crown 1 .75,rage .98 1,shellL .47 1,shellR .47 1,claw 1 .99,vbolt .4 1,'+
// Stage 2
'quill 1 .35,gem 1 .35,cyan 1 .53,cluster .87 1,eggT .9 1,eggA .95 1,scale .86 1,tail .91 1,jaws .85 1,scythe .99 1,mask 1 .89,rocks 1 .94,pinA 1 .85,pinB 1 .85,clawT 1 .99,'+
// Stage 3
'mist 1 0.58,toxic 1 0.64,blade 0.98 1,fog 1 0.65,cocoon 0.68 1,bubble 0.83 1,fist 1 0.58,gust 1 0.61,feather 1 0.39,birdmask 0.87 1,whirl 0.95 1,note 0.88 1,clawN 1 0.99,sonic 0.98 1,'+
// Stage 4
'rapier 1 0.33,sucker 1 0.95,fistR 1 0.7,tide 1 0.92,acid 1 0.44,armor 0.69 1,slashR 0.94 1,aid 1 0.93,drop 1 0.58,watermask 0.88 1,clot 1 0.98,cell 0.75 1,gore 1 0.44,clawR 1 0.99,'+
// Stage 5
'bneedle 1 0.28,splint 1 0.42,nipper 1 0.75,spikes 0.97 1,column 0.4 1,bonelance 0.42 1,goldarc 0.92 1,bonearc 0.92 1,ribpost 0.6 1,wisp 1 0.53,mitre 0.65 1,crabegg 0.91 1,batwrap 0.6 1,clawM 1 0.99,'+
// Stage 6
'fireheart 1 0.45,gauntfist 1 0.66,hexorb 1 0.51,slime 1 0.5,tentacle 1 0.46,shrine 0.81 1,bloodgem 1 0.6,icequill 1 0.42,eyeheart 0.8 1,emberegg 0.84 1,bulb 0.8 1,bigheart 0.73 1,clawP 1 0.99,gustI 1 0.6,'+
// Star trials
'lionhead 1 0.64,starclaw 1 0.85,stararrow 1 0.35,starorb 0.99 1,starspear 1 0.43,starbed 1 0.98')
  .split(',').forEach((row,i)=>{const [name,w,h]=row.split(' ');if(PROPS[name])throw Error('picture name used twice: '+name);PROPS[name]=[i,+w,+h,5]});
const MOB_COLORS={
  leaf:['#d0ec70','#7cb83c','#3c6c28'],flea:['#ffd890','#e07830','#803018'],steel:['#dfe6ee','#8c98b0','#4c5470'],
  spore:['#f4e8c8','#8c60d0','#48308c'],shell:['#fff4dc','#dcc49c','#94785c'],earth:['#e4cca0','#a88458','#5c4430'],
  bolt:['#f4ecff','#a878e8','#50308c'],amber:['#ffe0a0','#e89828','#84440c'],teal:['#c8fff0','#30b8b0','#145c64'],
  sapphire:['#e0f4ff','#4898f0','#1c4498'],cyan:['#e8fffc','#48d4dc','#187888'],red:['#fff4dc','#dc4434','#7c1c1c'],gold:['#fff4c0','#f0b830','#8c5c14'],
  sky:['#e8f8ff','#58b8f8','#205cb0'],navy:['#d0d8ff','#6070d0','#282c6c'],mint:['#d8ffec','#58d098','#1c6c50'],pink:['#fff0fa','#f088b8','#8c3060'],
  lilac:['#f8ecff','#b888e8','#58348c'],toxic:['#ecffa0','#88d828','#2c6818'],wind:['#ffffff','#70e0d8','#186c78'],
  blood:['#ffd0c4','#f04850','#8c1428'],plum:['#f0d8ff','#a058d0','#48206c'],clot:['#f8c050','#c02c40','#5c0c20'],lime:['#f4ffa8','#b0e020','#587c10'],rose:['#fff0f4','#f87898','#a02850'],
  bone:['#fff8e4','#e0c088','#6c4c2c'],magenta:['#ffd0f0','#d048a8','#581044'],royal:['#f0c050','#8c48bc','#34104c'],ghost:['#d8f8ff','#40a0f8','#143c90'],
  blight:['#ffd8ff','#c860f0','#5c1c8c'],ember:['#ffe880','#f87828','#a02018'],armor:['#fff0a8','#f0b030','#c02430'],quill:['#f0fcff','#58b8ff','#1c58c0'],crimson:['#ffc8c0','#f03848','#8c1028'],
  star:['#fff8d0','#f8c838','#6838c0'],dusk:['#f0e0ff','#a070f8','#3c1c8c']
};
// kind: [bits it breaks into, contact picture, its size compared with the monster, colour of its last puff]
const MOBS={
  mossball:['leaf','leaf',1],flea:['flea','claw',1],tick:['steel','pincer',.75],sporecap:['spore'],bloater:['flea'],
  molter:['shell','claw',.8],molter_larva:['shell','claw',.9],tick_king:['flea','pincer',.55],spore_tree:['spore','leaf',.6],horn_king:['earth','',.6],
  scale_ant:['amber','pinA',.9],gale_lizard:['teal','clawT',1],crystal_crab:['sapphire','pinB',.7],quill_worm:['red'],shard_bomber:['cyan'],
  burrow_worm:['earth'],rift_lizard:['red','jaws',.42],crystal_queen:['sapphire','pinB',.32],flayer:['gold','scythe',.5],
  air_sac:['sky','bubble',.9,'ice'],swift_bat:['navy','clawN',1,'violet'],slime_blob:['mint','fist',.66,'teal'],mist_worm:['pink'],burst_sac:['flea'],
  echo_moth:['lilac','sonic',.8,'violet'],choke_mist:['toxic','toxic',.3,'poison'],wind_singer:['sky','sonic',.3,'ice'],wheeze_queen:['wind','blade',.32,'teal'],
  red_cell:['blood','clawR',.95,'blood'],leech:['plum','sucker',.85,'violet'],clot_giant:['clot','fistR',.64,'blood'],white_guard:['gold','','','holy'],
  pustule:['lime'],transfuser:['rose','needle',.8,'blood'],clot_shard:['clot','fistR',.8,'blood'],clot_general:['clot','slashR',.36,'blood'],
  guard_captain:['gold','rapier',.42,'holy'],crimson_lord:['blood','drop',.34,'ice'],
  bone_mite:['bone','splint',.95],marrow_bat:['magenta','clawM',.95,'violet'],rib_guard:['bone','bonearc',.8,'holy'],needle_priest:['royal','','','violet'],
  calc_bomb:['royal'],husk_crab:['royal','nipper',.75,'violet'],crab_empress:['bone','nipper',.42,'holy'],marrow_sage:['ghost','wisp',.34,'ice'],
  spine_bishop:['bone','goldarc',.42,'holy'],
  blight_spore:['blight','clawP',.95,'violet'],heart_wisp:['ember','fireheart',1.05,'fire'],valve_guard:['armor','gauntfist',.68,'holy'],vein_caster:['blight','','','violet'],
  throb_tumor:['crimson'],blight_tendril:['blight','','','violet'],left_heart:['crimson','bloodgem',.32,'blood'],right_heart:['quill','icequill',.36,'ice'],
  blight_heart:['crimson','clawR',.34,'blood'],
  star_lion:['star','starclaw',.62,'violet'],star_twin:['dusk','starorb',.46,'violet'],star_hunter:['star','starspear',.84,'violet']
};
// Square bits thrown out of (x, y); t runs from 0 to 1.
function chips(x,y,t,name,n,reach=45){
  if(t<0||t>=1)return;
  const lists=[[],[],[]],size=t<.45?5:t<.75?4:2;
  for(let i=0;i<n;i++){
    const a=noise(i,x+y)*TAU,d=reach*(.6+.7*noise(i+30,y))*t;
    lists[i%3].push(x+Math.cos(a)*d,y+Math.sin(a)*d*.7-27*t+28*t*t,size);
  }
  lists.forEach((list,i)=>dots(list,MOB_COLORS[name][i]));
}
// Enemy.HEIGHT_PER_RADIUS: the game draws monsters taller than the rules' own e.h.
const MOB_TALL=4.8;
// Marks that outlive the event that made them, one set per battle.
const mobTraces=new WeakMap();
function mobTrace(){
  let v=mobTraces.get(G);
  if(!v||G.t<v.t)mobTraces.set(G,v={cracks:[],puffs:[],eggs:[],sweeps:[],stuck:[],seen:new WeakSet(),step:new WeakMap()});
  v.t=G.t;
  return v;
}
function once(v,o){if(v.seen.has(o))return false;v.seen.add(o);return true}
// Called by the shared rules for first-stage shots, blasts and boss effects.
function meadowArt(row,x,y,size,t,angle){
  switch(row){
    case 8:case 16:prop('spore',x,y,Math.max(30,size*1.15),{rot:angle,flip:Math.cos(angle)<-.01});break;
    case 15:prop('needle',x,y,60,{rot:angle});break;
    case 4:blast('fire',x,y-8,size*1.2,t);chips(x,y-8,t,'flea',14,size*.6);break;
    case 17:{const m=ctx.m;blast('soul',m[4],m[5]-12,size*.8,t);chips(m[4],m[5]-12,t,'spore',12,size*.4);break}
    case 9:{
      const X=ctx.m[4],r=size/3.4,Y=ctx.m[5]+r*1.45;
      if(t<.6)stand('vbolt',X,Y+6,r*2.6,{alpha:t<.35?1:.5});
      blast('violet',X,Y-10,r*1.7,t);chips(X,Y-8,t,'bolt',10,r*.8);
      break;
    }
    // 7 (stomp), 12 (frenzy) and 14 (hatching) are followed by drawMobs.
  }
}
// Stage 2: the names are the old canyon sheets the shared rules ask for.
function canyonArt(id,x,y,size,t,angle){
  switch(id){
    case 'm3-dart':prop('quill',x,y,54*(1-.24*clamp((G.shots.length-30)/40,0,1)),{rot:angle});break;
    case 'm7-prism':prop('gem',x,y,52,{rot:angle});break;
    case 'm4-shard':prop('cyan',x,y,36,{rot:angle});break;
    case 'm4-cast':blast('teal',x,y-8,size*1.1,t);chips(x,y-8,t,'cyan',14,size*.6);break;
    case 'm5-cast':{ // the drill worm breaks out of the ground
      const k=(t-.22)/.78;
      stand('rocks',x,y+34,88*Math.min(1,.5+k*2),{rise:Math.min(1,.4+k*4),alpha:(1-k)*2.5});
      for(const side of [-1,1])blast('earth',x+side*28,y+18,60,k*1.1);
      chips(x,y+6,k,'earth',12,60);
      break;
    }
    case 'm7-cast':{ // growing over the marked circle, on the ground layer
      const k=t/.57;
      stand('cluster',x+(k>.85&&Math.floor(G.t*20)%2?1.5:0),y+size*.27,(.15+.85*Math.min(1,k*1.2))*size*.36);
    }
  }
}
function drawCanyonFx(f){
  const t=f.t/f.dur,X=f.x,Y=f.y,r=f.size/2.5;
  switch(f.file){
    case 'fx_crystal_burst.webp':
      blast('ice',X,Y-14,r*2,t);chips(X,Y-14,t,'sapphire',14,r*.9);
      for(let i=0;i<5;i++){const a=i*TAU/5+X,d=12+t*r*.95;prop('gem',X+Math.cos(a)*d,Y-14+Math.sin(a)*d*.8,32,{rot:a,alpha:(1-t)*2})}
      break;
    case 'fx_scalefall.webp':
      ring(X,Y,r*(.4+.6*Math.min(1,t*1.6)),'#d8a030',8,t);
      for(let i=0;i<6;i++){const a=i*TAU/6+X;blast('earth',X+Math.cos(a)*r*.65,Y+Math.sin(a)*r*.48,72,t-i%2*.08)}
      chips(X,Y-10,t,'gold',14,r*.8);
      prop('scale',X,Y-36,98,{alpha:(1-t)*2});
      break;
    case 'fx_hatch.webp':case 'fx_sweep.webp':case 'fx_frenzy.webp':break; // drawMobs follows these
    default:return false;
  }
  return true;
}
// Stage 3, by the names of the old lung sheets.
function lungArt(id,x,y,size,t,angle){
  switch(id){
    case 'm3-shot':prop('mist',x,y,52,{rot:angle,flip:Math.cos(angle)<-.01});break;
    case 'm6-shot':prop('toxic',x,y,58,{rot:angle,flip:Math.cos(angle)<-.01});break;
    case 'm7-blade':case 'm8-blade':prop('blade',x,y,54,{rot:angle});break;
    case 'm4-cast':
      blast('fire',x,y-8,size,t);chips(x,y-8,t,'flea',14,size*.55);
      // The push away from it, as streaks of wind.
      for(let i=0;i<8;i++){const a=i*TAU/8,d=size*(.22+.5*t);prop('gust',x+Math.cos(a)*d,y-8+Math.sin(a)*d*.9,46,{rot:a,alpha:(1-t)*2})}
      break;
    case 'm6-cast':{
      const m=ctx.m,alpha=ctx.globalAlpha/.82;
      fogPool(m[4],m[5],size/2.36,alpha);
      break;
    }
    case 'm7-cast':{
      // A dark edge under the wave; the shared rules stroke the bright part on top.
      const p=G.pulses.find(q=>q.x===x&&q.y===y&&q.safeAng===angle);
      if(!p)break;
      ctx.save();ctx.globalAlpha=Math.min(1,(p.max-p.r)/120);ctx.strokeStyle='#182c68';ctx.lineWidth=15;
      ctx.beginPath();ctx.arc(x,y,p.r,angle+p.safe,angle-p.safe+TAU);ctx.stroke();ctx.restore();
    }
    // 'm8-cast' (breathing in) is drawn by drawMobs, above the monsters.
  }
}
// Stage 4, by the names of the old canal sheets.
function canalArt(id,x,y,size,t,angle){
  switch(id){
    case 'm3-shot':case 'm8-shot':prop('rapier',x,y,id==='m3-shot'?54:68,{rot:angle});break;
    case 'm4-cast':blast('poison',x,y-6,size*.98,t);chips(x,y-8,t,'lime',14,size*.55);break;
    case 'm4-pool':case 'm9-pool':{
      const m=ctx.m,alpha=ctx.globalAlpha/.82,r=size/2.4;
      if(id==='m4-pool')puddle(m[4],m[5],r,alpha,'acid','rgba(150,210,20,.4)','rgba(230,255,110,.92)');
      else puddle(m[4],m[5],r,alpha,'gore','rgba(200,24,56,.42)','rgba(255,130,140,.92)');
    }
    // 'm7-stomp' is drawn by drawMobs, with the other cracks in the ground.
  }
}
function drawCanalFx(f){
  const t=f.t/f.dur;
  switch(f.file){
    case 'fx_clotburst.webp':
      blast('blood',f.x,f.y-14,200,t);chips(f.x,f.y-14,t,'clot',16,95);
      drawClots(f.x,f.y-10,20+t*70,1-t*.6);
      break;
    case 'fx_needlefall.webp':case 'fx_tide.webp':case 'fx_hatch.webp':case 'fx_sweep.webp':case 'fx_frenzy.webp':break; // drawMobs follows these
    default:return false;
  }
  return true;
}
function drawClots(x,y,d,alpha){
  for(let i=0;i<5;i++){const a=i*TAU/5;prop('clot',x+Math.cos(a)*d,y+Math.sin(a)*d,50,{rot:d*.03+i,alpha})}
}
// The red tide: two rows of waves roll out over the marked half circle.
function drawTide(s,t){
  if(t>=.9)return;
  const front=50+t*580,list=[],flip=Math.cos(s.a)<-.01;
  for(const [back,n,scale] of [[0,10,1],[66,9,.72]]){
    const d=front-back;
    if(d<40||d>s.r)continue;
    for(let i=0;i<n;i++){
      const a=s.a-s.arc*.94+2*s.arc*.94*(i+.5)/n;
      list.push([s.x+Math.cos(a)*d,s.y+Math.sin(a)*d,(56+d*.22)*scale,Math.min(1,(s.r-d)/90)]);
    }
  }
  for(let i=0;i<16;i++){
    const a=s.a-s.arc+2*s.arc*(i*.618%1),d=front-90-(i*37)%80;
    if(d>40&&d<s.r)prop('drop',s.x+Math.cos(a)*d,s.y+Math.sin(a)*d,34,{rot:a,alpha:Math.min(.9,(s.r-d)/90)});
  }
  list.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,h,alpha] of list)stand('tide',x,y+h*.25+Math.sin(t*20+x)*3,h,{alpha,flip});
}
// The warning circle has the colour of the pool that follows.
function poolWarn(p){return p.img==='fx_bloodpool.webp'?'240,90,110':p.img==='fx_bonespikes.webp'?'255,214,140':p.img==='fx_blightpool.webp'?'220,130,255':'150,190,70'}
const PUDDLES=[[-.36,-.48,.8],[.4,-.3,.7],[-.05,.08,1.3],[-.44,.5,.72],[.42,.52,.85]];
function poolRing(x,y,r,alpha,fill,rim){
  ctx.save();ctx.m=[1,0,0,1,0,0];ctx.globalAlpha=alpha;
  ctx.fillStyle=fill;ctx.strokeStyle=rim;ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke();ctx.restore();
}
function puddle(x,y,r,alpha,name,fill,rim){
  const side=noise(1,x+y)<.5?-1:1;
  poolRing(x,y,r,alpha,fill,rim);
  PUDDLES.forEach(([dx,dy,z],i)=>prop(name,x+side*dx*r,y+dy*r,r*z*.98+Math.sin(G.t*4.2+i*1.9)*3,{alpha}));
}
// Stage 5, by the names of the old bone sheets.
function boneArt(id,x,y,size,t,angle=0,alpha=1){
  switch(id){
    case 'm3-shot':prop('bneedle',x,y,52,{rot:angle});break;
    case 'm4-shot':case 'm6-shot':prop('splint',x,y,id==='m4-shot'?42:56,{rot:angle});break;
    case 'm4-cast':blast('holy',x,y-10,size*.95,t);chips(x,y-10,t,'royal',14,size*.5);break;
    case 'm5-trail':case 'm6-trail':{
      const m=ctx.m,up=Math.min(1,ctx.globalAlpha/.82);
      spikePatch(m[4],m[5],size/2.42,up);break;
    }
    case 'm7-link':{
      const beam=G.beams.find(b=>b.pts.some(p=>p.x===x&&p.y===y+39)),up=beam?Math.min(1,beam.t/.25):1;
      stand('column',x,y+43,112,{rise:up,alpha});
      if(beam)blast('earth',x,y+34,72,beam.t/.45);
      break;
    }
    case 'm8-post':stand('ribpost',x,y+26,56);break;
  }
}
function spikePatch(x,y,r,up){
  poolRing(x,y,r,up,'rgba(120,72,40,.31)','rgba(255,226,160,.92)');
  const side=noise(1,x+y)<.5?-1:1;
  for(const [dx,dy,z] of [[.3,-.3,1],[-.4,.12,1.05],[.36,.5,1.15]])stand('spikes',x+side*dx*r,y+dy*r+r*z*.3,r*z*PROPS.spikes[2],{rise:up});
}
function drawBoneFx(f){
  if(f.file==='fx_boneburst.webp'){
    const t=f.t/f.dur;
    blast('holy',f.x,f.y-10,190,t);chips(f.x,f.y-10,t,'bone',18,110);
    for(let i=0;i<10;i++){const a=i*TAU/10+.3,d=60+t*110;prop('splint',f.x+Math.cos(a)*d,f.y-10+Math.sin(a)*d*.9,46,{rot:a,alpha:(1-t)*1.6})}
    return true;
  }
  return ['fx_hatch.webp','fx_sweep.webp','fx_frenzy.webp','fx_bonespear.webp'].includes(f.file); // drawMobs follows these
}
// Stage 6, by the names of the old heart sheets.
function heartArt(id,x,y,size,t,angle){
  switch(id){
    case 'm3-shot':case 'm8-shot':prop('hexorb',x,y,id==='m3-shot'?46:52,{rot:angle});break;
    case 'm6-shot':prop('bloodgem',x,y,46,{rot:angle});break;
    case 'm4-cast':blast('blood',x,y-10,size*.96,t);chips(x,y-10,t,'crimson',14,size*.5);break;
    case 'm7-pool':case 'm8-pool':{
      const m=ctx.m;puddle(m[4],m[5],size/2.4,ctx.globalAlpha/.82,'slime','rgba(110,30,170,.42)','rgba(224,130,255,.92)');break;
    }
    case 'm8-safe':stand('shrine',x-size/2.27*.6,y+8,64);
    // 'm6-cast' and 'm7-cast' are drawn by drawMobs.
  }
}
function drawHeartFx(f){
  const t=f.t/f.dur,r=f.size/2.5;
  switch(f.file){
    case 'fx_tendrilwhip.webp':
      for(const back of t<.8?[2,1,0]:[0]){
        const a=-.6+TAU*Math.max(0,Math.min(1,t/.8)-back*.1);
        prop('tentacle',f.x+Math.cos(a)*r*.52,f.y-14+Math.sin(a)*r*.52,r*1.05,{rot:a,alpha:[1,.4,.2][back]*Math.min(1,(1-t)*5)});
      }
      break;
    case 'fx_heartburst.webp':
      ring(f.x,f.y,r*Math.min(1,.2+t*1.6),'#58b8ff',11,t);blast('ice',f.x,f.y-14,220,t);chips(f.x,f.y-14,t,'quill',18,r*.7);
      for(let i=0;i<12;i++){const a=i*TAU/12+.1,d=40+t*r;prop('icequill',f.x+Math.cos(a)*d,f.y-10+Math.sin(a)*d,58,{rot:a,alpha:(1-t)*3})}
      break;
    case 'fx_heartquake.webp':ring(f.x,f.y,f.size/3.2*(1+.12*t),'#7cf0e8',9,t);break; // the shrine held
    case 'fx_hatch.webp':case 'fx_frenzy.webp':break; // drawMobs follows these
    default:return false;
  }
  return true;
}
// Star trials. Their small monsters are the first stage's.
const isStar=e=>e.kind.startsWith('star_');
function starArt(id,x,y,size,t,angle){
  switch(id){
    case 'm8-shot':
      prop('stararrow',x,y,74,{rot:angle});
      dots([x-Math.cos(angle)*46,y-Math.sin(angle)*46,5,x-Math.cos(angle)*60,y-Math.sin(angle)*60,3],'#ffe88c',.8);break;
    case 'm8-orb':prop('starorb',x,y,42);break;
    case 'm3-shot':meadowArt(8,x,y,30,t,angle);break;
    case 'm4-cast':meadowArt(4,x,y,size*.9,t);
    // 'm7-stomp' and 'm9-cast' are drawn by drawMobs, with the other cracks in the ground.
  }
}
function starBurst(x,y,size,t){blast('violet',x,y,size,t);blast('holy',x,y,size*.55,t)}
// Star crystals push up around the stomp.
function drawStarStomp(c,t){
  ring(c.x,c.y,c.r*(.2+.8*Math.min(1,t/.45)),'#f8c838',10,t/.7,{floor:true});
  starBurst(c.x,c.y-14,c.r*1.05,t/.5);chips(c.x,c.y-10,t/.6,'star',18,c.r*.8);
  const up=Math.min(1,(t-.04)/.16)*Math.min(1,(1-t)/.3);
  for(let i=0;i<7;i++){
    const a=i*TAU/7-.3,size=c.r*.42;
    stand('starbed',c.x+Math.cos(a)*c.r*.7,c.y+Math.sin(a)*c.r*.62+size*.35,size*PROPS.starbed[2],{rise:up});
  }
}
const PUFFS=[[-.38,-.5,.62],[.34,-.36,.8],[-.56,.02,.7],[.02,.1,1.05],[.6,.2,.62],[-.28,.56,.78],[.3,.66,.6]];
function fogPool(x,y,r,alpha){
  const side=noise(1,x+y)<.5?-1:1;
  poolRing(x,y,r,alpha,'rgba(84,168,32,.43)','rgba(196,244,96,.9)');
  PUFFS.forEach(([dx,dy,z],i)=>{
    const q=Math.sin(G.t*4.6+i*1.7);
    prop('fog',x+side*dx*r+q*3,y+dy*r-6-q*2,r*z+q*4,{alpha:alpha*.92});
  });
}
function drawLungFx(f){return ['fx_hatch.webp','fx_sweep.webp','fx_frenzy.webp'].includes(f.file)} // drawMobs follows these
// The wind queen's breath: gusts, feathers and three whirlwinds cross the marked cone.
function drawBreath(s,t){
  if(t>=.75)return;
  for(let i=0;i<18;i++){
    const d=50+(i*47)%90+t*640-(i%3)*44,a=s.a+(i*.618%1-.5)*s.arc*1.8;
    if(d>50&&d<s.r)prop(i%6?'gust':'feather',s.x+Math.cos(a)*d,s.y-10+Math.sin(a)*d,i%6?64:42,{rot:a,alpha:(s.r-d)/70});
  }
  for(let i=0;i<3;i++){
    const a=s.a+(i-1)*s.arc*.58,d=70+t*440-(i%2)*20,sway=Math.sin(G.t*22+i);
    if(d<s.r)prop('whirl',s.x+Math.cos(a)*d+sway*4,s.y-24+Math.sin(a)*d,82*Math.min(1,.5+d/200),{rot:sway*.08,alpha:(s.r-d)/50});
  }
}
// Wind and feathers spiral into her while she breathes in.
function drawInhale(e){
  const [bit,wind]=e.kind==='right_heart'?['icequill','gustI']:['feather','gust'];
  for(let i=0;i<26;i++){
    const u=(e.stateT*.76+i*.25)%1,R=240*(1-u)+26,a=i*TAU/26*3+u*2.6,feather=i%4===0;
    prop(feather?bit:wind,e.x+Math.cos(a)*R,e.y-24+Math.sin(a)*R*.86,(feather?50:82)*(1-.45*u),{rot:a+Math.PI*.72,alpha:Math.min(1,u*6,(1-u)*6)});
  }
}
// A tail or a blade swings across the marked wedge.
function drawSweep(s,t){
  if(s.kind==='wheeze_queen')return drawBreath(s,t);
  if(s.kind==='crimson_lord')return drawTide(s,t);
  if(t>=.4)return;
  const k=Math.min(1,t/.2),e=k*k*(3-2*k),out=t>.2?1-(t-.2)/.18:1;
  for(const back of t<.2?[2,1,0]:[0]){
    const a=s.a-s.arc+2*s.arc*Math.max(0,e-back*.12),alpha=out*[1,.35,.18][back];
    if(s.kind==='rift_lizard'){
      // The tail's root turns about the body, which hides it.
      const rot=a-Math.PI/2,dx=s.r*.91*.4,dy=s.r*.36;
      prop('tail',s.x+dx*Math.cos(rot)-dy*Math.sin(rot),s.y+dx*Math.sin(rot)+dy*Math.cos(rot),s.r,{rot,alpha,floor:true});
    }else prop(s.kind==='clot_general'?'slashR':s.kind==='spine_bishop'?'goldarc':'scythe',s.x+Math.cos(a)*s.r*.62,s.y+Math.sin(a)*s.r*.62,s.r*.78,{rot:a,alpha});
  }
  for(let i=0;i<7;i++){
    const u=i/6,a=s.a-s.arc+2*s.arc*u;
    blast('earth',s.x+Math.cos(a)*s.r*.9,s.y+Math.sin(a)*s.r*.9,60,(t-.2*u)/.2);
  }
}
const EGGS={flea:['egg','flea'],gale_lizard:['eggT','teal'],scale_ant:['eggA','amber'],air_sac:['bubble','sky'],echo_moth:['cocoon','lilac'],white_guard:['armor','gold'],red_cell:['cell','blood'],husk_crab:['crabegg','royal'],marrow_bat:['batwrap','magenta'],heart_wisp:['emberegg','ember'],blight_tendril:['bulb','blight']};
const RAGE={horn_king:'rage',flayer:'mask',wheeze_queen:'birdmask',crimson_lord:'watermask',spine_bishop:'mitre',blight_heart:'eyeheart'};
function drawMobs(P){
  const v=mobTrace(),now=G.t;
  for(const b of G.blasts)if(['horn_king','clot_general','star_lion','star_hunter'].includes(b.source)&&once(v,b))v.cracks.push({star:b.source.startsWith('star_'),clot:b.source==='clot_general',x:b.x,y:b.y,r:b.r,at:now-b.t});
  for(const f of G.fx)if(f.file==='fx_hatch.webp'&&once(v,f)){
    // The brood has just been added at the end of the list, around whoever called it.
    const count=G.enemies.find(e=>e.kind===f.ownerKind)?.def.moves.summon?.count||4;
    for(const e of G.enemies.slice(-count))if(EGGS[e.kind]&&!e.dead&&Math.hypot(e.x-f.x,e.y-f.y)<120)v.eggs.push({x:e.x,y:e.y,at:now-f.t,look:EGGS[e.kind]});
  }else if((f.file==='fx_needlefall.webp'||f.file==='fx_bonespear.webp')&&once(v,f)){
    const r=f.size/3.4;v.stuck.push({lance:f.file==='fx_bonespear.webp',x:f.x,y:f.y+r*1.45,r,at:now-f.t});
  }else if((f.file==='fx_sweep.webp'||f.file==='fx_tide.webp')&&once(v,f)){
    const r=f.size/1.9,a=f.file==='fx_tide.webp'?f.rot:f.rot-Math.PI,arc=G.enemies.find(e=>e.kind===f.ownerKind)?.def.moves.sweep?.arc??1.2;
    v.sweeps.push({kind:f.ownerKind,r,a,arc,x:f.x-Math.cos(a)*r*.5,y:f.y-Math.sin(a)*r*.5,at:now-f.t});
  }
  const alive=life=>o=>now-o.at<life;
  v.cracks=v.cracks.filter(alive(1));v.puffs=v.puffs.filter(alive(.42)).slice(-40);v.eggs=v.eggs.filter(alive(.6));v.sweeps=v.sweeps.filter(alive(.9));v.stuck=v.stuck.filter(alive(.65));
  for(const c of v.cracks){
    const t=now-c.at,alpha=Math.min(1,(1-t)/.4);
    if(c.star){drawStarStomp(c,t);continue}
    for(let i=0;i<8;i++){
      const a=i*TAU/8+.2;
      prop('cleft',c.x+Math.cos(a)*c.r*.56,c.y+Math.sin(a)*c.r*.56,c.r*.84,{rot:a,floor:true,grow:Math.min(1,t/.1+.4),alpha});
    }
    ring(c.x,c.y,c.r*(.3+.7*Math.min(1,t/.3)),c.clot?'#f05060':'#c8a070',9,t/.45,{flat:1,floor:true});
    for(let i=0;i<10;i++){const a=i*TAU/10;blast(c.clot?'blood':'earth',c.x+Math.cos(a)*c.r*.84,c.y+Math.sin(a)*c.r*.84-8,78,(t-i%2*.05)/.42)}
    chips(c.x,c.y,t/.6,c.clot?'clot':'earth',18,c.r*.8);
    if(c.clot&&t<.55)for(let i=0;i<8;i++){
      const a=i*TAU/8+.5,k=t/.55;
      prop('clot',c.x+Math.cos(a)*(40+k*c.r*.75),c.y+Math.sin(a)*(40+k*c.r*.75)*.85-Math.sin(k*Math.PI)*46,34,{rot:k*6+i,alpha:(1-k)*3});
    }
  }
  for(const p of v.puffs)blast(p.star?'violet':'earth',p.x,p.y,p.size,(now-p.at)/.42);
  for(const s of v.stuck){
    const t=now-s.at;
    ring(s.x,s.y,s.r*Math.min(1,.3+t*3),'#f0d080',6,t/.4);blast('holy',s.x,s.y-4,s.r*1.2,t/.4);chips(s.x,s.y-8,t/.45,'gold',8,s.r);
    if(s.lance)stand('bonelance',s.x,s.y+6,s.r*1.85,{alpha:(.65-t)*5});
    else prop('rapier',s.x,s.y-46,104,{rot:Math.PI/2,alpha:(.65-t)*5});
  }
  for(const s of v.sweeps)drawSweep(s,now-s.at);
  for(const h of G.hazards){
    const left=h.delay-h.t;
    if(h.t>=0&&left>0&&left<.3&&h.fx==='fx_needlefall.webp')prop('rapier',h.x,h.y-46-left*900,104,{rot:Math.PI/2});
    if(h.t>=0&&left>0&&left<.3&&h.fx==='fx_bonespear.webp')stand('bonelance',h.x,h.y+6-left*900,h.r*1.85);
    if(h.t>=0&&h.sfx==='burrow')stand('rocks',h.x+(Math.floor(now*20)%2?1.5:0),h.y+14,16+14*h.t/h.delay);
    if(h.t>=0&&left>0&&left<.45&&h.fx==='fx_scalefall.webp')prop('scale',h.x,h.y-36-left*620,98,{rot:Math.sin(now*9)*.1});
    if(h.t>=0&&left>0&&left<.5&&h.fx==='fx_sporefall.webp')prop('puff',h.x,h.y-14-left*380,54,{rot:Math.sin(now*9)*.12});
  }
  for(const b of G.beams)if(b.t>=b.delay)b.pts.forEach((p,i)=>{
    const q=b.pts[(i+1)%b.pts.length],rot=Math.atan2(q.y-p.y,q.x-p.x);
    for(let j=0;j<3;j++){
      const u=(now*.8+j/3)%1;
      prop('wisp',p.x+(q.x-p.x)*u,p.y-8+(q.y-p.y)*u,34,{rot,floor:true,flip:q.x<p.x,alpha:Math.min(1,(b.delay+b.life-b.t)/.5)});
    }
  });
  for(const p of G.pulses)if(p.t>=0)for(const side of [-1,1]){
    const a=p.safeAng+side*p.safe;
    if(p.col)prop('bloodgem',p.x+Math.cos(a)*p.r,p.y+Math.sin(a)*p.r,36*Math.min(1,p.r/60),{rot:a,alpha:(p.max-p.r)/120});
    else prop('note',p.x+Math.cos(a)*p.r,p.y+Math.sin(a)*p.r-8,34*Math.min(1,p.r/60),{alpha:(p.max-p.r)/120});
  }
  for(const p of G.pools){const t=(p.t-p.delay)/.4;const ramp=!p.img?'poison':p.img==='fx_bloodpool.webp'?'blood':p.img==='fx_blightpool.webp'?'violet':'';if(p.t>=0&&ramp)blast(ramp,p.x,p.y-10,p.r*1.3,t)}
  for(const e of G.enemies){
    const look=MOBS[e.kind];
    if(!look||Math.abs(e.x-P.x)>1300||Math.abs(e.y-P.y)>840)continue;
    const star=isStar(e),tall=star?100:e.r*MOB_TALL,feet=e.y+e.r*.5,mid=feet-tall*.35;
    if(e.dead){
      const t=e.deadT/.42;
      if(t>=1||!ctx.accent(e.x,mid))continue;
      if(e.kind==='molter'&&!e.elite){
        for(const side of [-1,1])prop(side<0?'shellL':'shellR',e.x+side*(12+34*Math.min(1,t*1.4)),mid+6*t,40,{rot:side*t*.9,alpha:(1-t)*2.5});
      }else if(star)starBurst(e.x,mid,150,t);
      else blast(look[3]||'earth',e.x,mid,tall*1.15,t);
      chips(e.x,mid,t,look[0],9);
      continue;
    }
    if(e.under){
      if(e.state==='dive'){
        if(now-(v.step.get(e)??-9)>=.09){v.step.set(e,now);v.puffs.push({x:e.x,y:feet-4,size:34,at:now})}
        stand('rocks',e.x,feet+2,26);
      }
      continue;
    }
    if(e.state==='inhale')drawInhale(e);
    if(e.reformAt!=null&&now-e.reformAt<.4){
      const t=(now-e.reformAt)/.4;
      blast('blood',e.x,mid,200,t);chips(e.x,mid,t,'clot',14,80);drawClots(e.x,mid,90*(1-t),1-t*.5);
    }
    const heal=e.healFx;
    if(heal&&now-heal.at<.8&&ctx.accent(e.x,mid))for(let i=0;i<3;i++){
      const u=(now-heal.at-i*.12)/.5;
      if(u>=0&&u<1)prop('aid',e.x+(heal.x-e.x)*u,mid+(heal.y-mid)*u-Math.sin(u*Math.PI)*34,24);
    }
    if(e.kind==='echo_moth'&&ctx.accent(e.x,mid))for(let i=0;i<2;i++){
      const u=(now*.9+i*.5)%1;ring(e.x,mid,18+60*u,'#e0b8fc',4,u,{flat:.8,floor:true});
    }
    if(e.hasteT>0&&!e.rank&&ctx.accent(e.x,mid))prop('gust',e.x-(P.x<e.x?-1:1)*e.r*1.9,mid+4,30,{rot:P.x<e.x?Math.PI:0,flip:P.x<e.x,alpha:Math.min(.8,e.hasteT*2)});
    if(e.hurtT<.14&&ctx.accent(e.x,mid))chips(e.x,mid,e.hurtT/.14,look[0],4,26);
    const swell=e.fuse>=0?1+Math.min(1,e.fuse)*.6:1,top=e.y+e.r-tall*swell-(e.elite||e.rank?18:0); // above the health bar
    if(e.elite)prop('crown',e.x,top-10+Math.sin(now*4)*2,26);
    const quake=e.kind==='blight_heart'&&G.quakes[0];
    if(quake){
      const k=Math.min(1,quake.t/quake.delay),after=(quake.t-quake.delay)/.35;
      if(k<1)prop('bigheart',e.x,top-34,56+16*Math.abs(Math.sin(quake.t*(4+4*k))));
      else for(let i=0;i<10;i++){const a=i*TAU/10;blast('blood',e.x+Math.cos(a)*190,e.y+Math.sin(a)*150,90,after-i%2*.1)}
    }else if(e.frenzied)prop(RAGE[e.kind]||'rage',e.x,top-28+Math.sin(now*5)*3,58);
    if(e.fuse>=0&&e.kind==='throb_tumor')prop('bigheart',e.x,top-6,30+8*Math.max(0,Math.sin(now*16)));
    else if(e.fuse>=0)stand('flame',e.x,top+(e.elite?0:10),Math.floor(now*10)%2?22:16);
    const age=(e.rank?now-e.contactAt:e.atkT)/.25;
    if(look[2]&&age>=0&&age<1&&e.state!=='dash'){
      // Beside the hero, on the monster's side: straight on top the hero would hide it.
      const a=Math.atan2(P.y-e.y,P.x-e.x),size=Math.max(46,tall*look[2])*Math.min(1,.55+age*2),d=26+size*.25-8*age;
      const x=P.x-Math.cos(a)*d,y=P.y-22-Math.sin(a)*d;
      if(look[1])prop(look[1],x,y,size,{rot:a,flip:Math.cos(a)<-.01,alpha:(1-age)*2.5});
      else slash('gold',x,y,a,size,age);
    }
    if(e.sproutAt!=null){
      const t=(now-e.sproutAt)/.6;
      if(t<1){blast('earth',e.x,feet-10,62,t*1.3);stand('sprout',e.x,feet,50,{rise:Math.min(1,t*4),alpha:(1-t)*3});chips(e.x,feet-18,t,'spore',8)}
    }
    if(e.kind==='star_hunter'&&e.state==='stompWind'){
      const k=e.stateT/e.def.moves.stomp.windup;
      prop('starspear',e.x,feet-141-20*Math.min(1,k*2.5)+Math.max(0,k-.82)*620,110,{rot:Math.PI/2});
    }
    if(e.kind==='star_twin'&&e.timers.ring<.6)prop('starorb',e.x,feet-125,52-32*Math.max(0,e.timers.ring)/.6);
    if(e.state==='dashWind'){
      // Arrowheads run along the marked lane.
      const m=e.def.moves.dash,k=e.stateT/(e.windT||m.windup),len=m.speed*m.time+e.r,r=e.r*.5;
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.atan2(e.dir.y,e.dir.x));
      ctx.fillStyle='#ffe4aa';ctx.strokeStyle='#461818';ctx.lineWidth=2;
      for(let x=e.r+(k*180)%70;x<len-36;x+=70){
        ctx.beginPath();ctx.moveTo(x,-r);ctx.lineTo(x+22,0);ctx.lineTo(x,r);ctx.lineTo(x+12,r);ctx.lineTo(x+34,0);ctx.lineTo(x+12,-r);ctx.closePath();
        ctx.fill();ctx.stroke();
      }
      ctx.restore();
    }else if(e.state==='dash'){
      const horn=e.kind==='horn_king';
      if(now-(v.step.get(e)??-9)>=.07){v.step.set(e,now);v.puffs.push({star,x:e.x-e.dir.x*e.r,y:feet-10,size:horn||e.kind==='flayer'?88:64,at:now})}
      if(star){
        const rot=Math.atan2(e.dir.y,e.dir.x),flip=e.dir.x<-.01,lion=e.kind==='star_lion',name=lion?'lionhead':'starspear',size=lion?122:150,gone=e.stateT*e.def.moves.dash.speed;
        for(const back of [3,2,1])if(gone>back*26)prop(name,e.x+e.dir.x*(48-back*26),feet-41+e.dir.y*(48-back*26),size*(1-.08*back),{rot,flip,floor:true,alpha:.42-.1*back});
        prop(name,e.x+e.dir.x*48,feet-41+e.dir.y*48,size,{rot,flip});
      }else if(e.kind==='rift_lizard'){const k=Math.min(1,e.stateT/.25);prop('jaws',e.x+e.dir.x*76,mid+e.dir.y*62,50+26*k,{rot:Math.atan2(e.dir.y,e.dir.x),flip:e.dir.x<-.01})}
      else if(e.kind==='flayer')prop('scythe',e.x+e.dir.x*80,mid+e.dir.y*64,112,{rot:Math.atan2(e.dir.y,e.dir.x)+(e.stateT-.25)*3,flip:e.dir.x<-.01});
      else if(e.kind==='crab_empress')prop('nipper',e.x+e.dir.x*78,mid+e.dir.y*66,88,{rot:Math.atan2(e.dir.y,e.dir.x),flip:e.dir.x<-.01});
      else if(horn)slash('gold',e.x+e.dir.x*84,mid+e.dir.y*70,Math.atan2(e.dir.y,e.dir.x),104,(e.stateT*4)%1);
    }
  }
  for(const g of v.eggs){
    const t=(now-g.at)/.6;
    prop(g.look[0],g.x+(t<.4&&Math.floor(now*20)%2?1.5:0),g.y-14,46*Math.min(1,.5+t*3),{alpha:(1-t)*2.5});
    chips(g.x,g.y-14,t*1.6-.5,g.look[1],8,36);
  }
}
