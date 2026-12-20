// Run from the repository root with @napi-rs/canvas 1.2.1. Only batch 1 is written.
const {createCanvas}=require('@napi-rs/canvas')
const fs=require('node:fs')
const {sin,cos,PI,min,max}=Math, tau=2*PI
const white='#fffde0', mint='#71ffea', teal='#0589ac', gold='#ffca53', orange='#ff6822', red='#ca2633'
let c,t,f
function local(x,y,a,fn){
  c.save(); c.translate(x,y); c.rotate(a); fn(); c.restore()
}
function shape(col,...pts){
  c.beginPath(); c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath(); c.fillStyle=col; c.fill()
}
function line(col,w,...pts){
  c.beginPath(); c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function oval(x,y,r,h,col,w=0,a=0,b=tau){
  c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,h),0,a,b)
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  else {c.fillStyle=col;c.fill()}
}
function light(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col+'dc');g.addColorStop(.48,col+'65');g.addColorStop(1,col+'00')
  oval(x,y,r,r,g)
}
function glint(x,y,r,col=white){
  shape(col,x-r,y,x-r*.18,y-r*.2,x,y-r*1.5,x+r*.18,y-r*.2,x+r,y,x+r*.18,y+r*.2,x,y+r*1.5,x-r*.18,y+r*.2)
}
function rays(n,r,len,col,phase=0,thick=3){
  for(let i=0;i<n;i++)local(0,0,tau*i/n+phase,()=>{
    const d=r*(.89+.11*cos(i*17)), l=len*(.76+.24*sin(i*12.7))
    shape(col,d,0,d-l,thick,d-l*.7,0,d-l,-thick)
  })
}
function whirl(){
  const a=t*tau-2.45, amp=sin(PI*t)
  for(let i=0;i<3;i++){
    const r=[75,85,57][i], span=(.42+amp*3.6)*(1-i*.17)
    local(0,0,a-i*.44,()=>{
      const p=[]
      for(let j=0;j<=32;j++){
        const u=j/32, b=-span*u
        p.push(r*cos(b),r*sin(b))
      }
      for(let j=32;j>=0;j--){
        const u=j/32,b=-span*u,h=r-(i?6:26)*(1-u)**.65
        p.push(h*cos(b),h*sin(b))
      }
      shape([teal,mint,'#26ffbca8'][i],...p)
      oval(0,0,r-1,r-1,i?mint:white,i?1.5:5,-span,0)
      if(!i){
        light(67,0,25,mint)
        shape('#13396b',13,5,20,-7,77,-6,86,0,70,5)
        shape(white,19,-4,70,-4,86,0,20,2)
        shape(mint,20,2,86,0,66,6,20,5)
        shape(gold,14,-14,23,-7,21,0,23,9,14,14,17,0)
        glint(76,0,10)
      }
    })
  }
}
function cry(){
  const r=82-52*t
  // A snarling lion, with a jaw that opens on the first pulse.
  local(0,-43,0,()=>{
    c.scale(.76+.28*sin(t*PI),.76+.28*sin(t*PI))
    light(0,0,51,teal)
    const jaw=13+14*sin(t*PI)
    for(const s of [-1,1]){
      shape('#07385b',0,-31,32*s,-40,27*s,-17,41*s,4,28*s,2,32*s,21,15*s,16,0,jaw+12)
      shape(mint,0,-29,29*s,-37,22*s,-15,36*s,0,18*s,-5,26*s,15,11*s,5,0,11)
      shape(teal,0,-25,22*s,-30,14*s,-12,2*s,-7)
      shape(white,4*s,-9,20*s,-16,12*s,-6)
      line(mint,4,13*s,12,10*s,jaw,0,jaw+5)
      shape(white,5*s,5,14*s,4,9*s,16)
    }
    shape('#143258',-8,-3,8,-3,0,4)
  })
  for(let j=0;j<3;j++){
    const d=(t+j/3)%1
    oval(0,-6,32+d*33,19+d*24,'#adfff2',4*(1-d)+.6)
  }
  for(let i=0;i<8;i++)local(0,0,i*PI/4,()=>{
    shape(teal,r-14,0,r+6,-10,r+1,0,r+6,10)
    line(mint,3,r+6,-9,r-11,0,r+6,9)
    line('#bafffbad',2,r,0,min(90,r+t*37),0)
    oval(0,0,r+8,r+8,mint,2,-.22,.22)
  })
}
function bash(){
  const hit=max(0,(t-.38)/.62),x=-36+58*min(1,t/.38)-18*hit*hit
  local(x,0,0,()=>{
    for(let i=-2;i<=2;i++)shape('#ffbc4cba',-56+Math.abs(i)*9,i*15,0,i*15-5,0,i*15+5)
    for(const [r,col] of [[58,'#48213a'],[55,gold],[51,'#ae5020'],[46,'#293c5b'],[40,'#50688a'],[36,'#253955']])oval(0,0,r*.65,r,col)
    oval(0,0,34,53,white,3,-2.6,.15)
    for(let i=0;i<8;i++)oval(31*cos(i*PI/4),48*sin(i*PI/4),2,3,white)
    shape(gold,3,-39,11,-9,24,0,10,9,3,39,-4,9,-19,0,-5,-9)
    oval(3,0,9,13,orange);oval(5,-3,5,8,white)
    if(hit>0){
      light(36,0,34*(1-hit)+4,gold)
      glint(36,0,20*(1-hit))
      for(let i=-4;i<=4;i++)local(34,0,i*.37,()=>shape(i%2?gold:white,4,0,24+hit*14,-3,34+hit*7,0,19,3))
    }
  })
}
function fire(rock=false){
  local(rock?-9:19,rock?17:0,rock?-1.14:0,()=>{
    light(0,0,58,orange)
    for(let j=0;j<3;j++){
      const r=33-j*7
      shape([red,orange,gold][j],9,-r,-32,-r*.95,-75+8*sin(f)+j*9,-26,-49,-13,-92+6*cos(f)+j*14,-2,-57,12,-79+8*sin(f*2)+j*12,24,-15,r,10,r)
      oval(0,0,r,r,[red,orange,gold][j])
    }
    if(rock){
      oval(0,0,35,35,'#ff9822')
      for(let i=0;i<7;i++)local(0,0,i*tau/7+t*1.7,()=>{
        const d=32+4*sin(i*42)
        shape('#462337',11,1,21,-9,d,-12,d+2,6,24,12)
        shape('#945042',12,1,22,-8,d,-12,25,-2)
        line('#ffed74',2,11,0,22,10,30,13)
      })
      shape('#4d2337',-16,-8,2,-17,17,-5,9,14,-9,12)
      shape('#9e4f3c',-16,-8,2,-17,8,-7,-9,1)
    }else{
      oval(3,0,20,20,white)
      oval(-3,0,29,29,'#fff787',4,t*tau,t*tau+4)
    }
    for(let j=0;j<7;j++)glint(-28-(j*21+f*7)%53,Math.sin(j*7)*38,2+j%3)
  })
}
function chain(){
  const p=[-84,30,-32,-32,23,21,79,-27]
  for(let i=0;i<3;i++){
    const k=(f-i*2)/6
    if(k<0||k>=1)continue
    const x=p[i*2],y=p[i*2+1],dx=p[i*2+2]-x,dy=p[i*2+3]-y
    local(x,y,0,()=>{
      c.globalAlpha=1-k*.78
      const a=[0,0,dx*.4,dy*.22+sin(f)*8,dx*.25,dy*.61,dx*.75,dy*.48,dx*.66,dy*.86,dx,dy]
      line('#5021bc',12,...a);line('#64cdff',7,...a);line(white,3,...a)
      line('#b38aff',2,a[6],a[7],a[6]+16,a[7]+10,a[6]+13,a[7]+18,a[6]+32,a[7]+30)
      light(dx,dy,17,'#699bff');glint(dx,dy,11)
    })
  }
  if(f>=10)glint(79,-27,13-(f-10)*7)
}
function sword(){
  const h=46*max(0,1-t/.55)**2
  local(0,-h*.24,0,()=>{
    light(0,12,60,'#328fff')
    for(let i=-2;i<=2;i++)line('#70ceff88',3,i*12,-45,i*12,20+sin(f+i)*22)
    shape('#205abb',-14,-38,14,-38,12,48,0,82,-12,48)
    shape(white,-11,-36,11,-36,8,47,0,82,-9,48)
    shape('#69dfff',0,-32,9,-32,7,44,0,77)
    line(gold,6,0,-78,0,-38)
    shape('#bb631e',-39,-54,-23,-34,0,-27,23,-34,39,-54,16,-44,-16,-44)
    line('#ffe982',4,-36,-51,-19,-40,0,-37,19,-40,36,-51)
    for(const s of [-1,1]){
      shape('#68ddff',s*13,-32,s*32,-38,s*17,-8)
      line(gold,2,s*6,-28,s*2,-16,s*5,-8,s*1,14)
      for(let i=0;i<4;i++)glint(s*(20+i*6),70-((i*37+f*9)%128),i%2?4:2)
    }
    oval(0,-38,9,10,'#174996');glint(0,-76,9,gold);glint(0,-38,8)
    if(f>=6){
      const r=(f-5)*12
      oval(0,78,r,r*.17,'#82eeff',3)
      for(let i=-3;i<=3;i++)shape(white,0,79,i*r*.38,67-r*.24,i*r*.32,72-r*.18)
    }
  })
}
function pillar(){
  const h=78-95*max(0,1-t/.52)**2
  light(0,h-45,60,orange)
  for(let i=-3;i<=3;i++){
    const x=i*12,y=-84+Math.abs(i)*14+10*sin(i+f)
    shape(red,x-10,y,x+6,y+24,x+12,h-12,x,h,x-8,h-16)
    shape(i?orange:gold,x-6,y+9,x+8,h-10,x,h,x-5,h-16)
  }
  shape(white,0,-78,15,h-13,0,h+4,-13,h-13)
  if(f>=5) local(0,72,0,()=>{
    oval(0,0,65,12,gold,4)
    for(let i=-4;i<=4;i++)shape(i%2?gold:white,i*12,0,i*19,-9-31*Math.abs(sin(i+f*.5)),i*15,-4)
  })
}

// Meadow effects, with the origin on the monster or the hit point.
function debris(kind,col){
  const r=18+58*t
  for(let i=0;i<8;i++)local(0,0,i*tau/8+t*.7,()=>{
    local(r*(.83+.16*cos(4*i)),0,i*2+t*3,()=>{
      c.scale(1-t*.75,1-t*.75)
      if(kind==='leaf'){
        shape('#295741',-17,0,1,-10,20,0,3,10)
        shape(col,-17,0,1,-10,20,0);line(white,2,-11,0,11,0)
      }else if(kind==='spore'){
        oval(0,0,11,11,'#592560');oval(0,0,8,8,col);oval(-3,-3,3,3,white)
      }else if(kind==='wing'){
        shape(col,-24,0,7,-6,19,0,7,6);line(white,2,-15,0,9,0)
      }else{
        shape('#402238',-17,-8,9,-15,18,7,-5,15)
        shape(col,-15,-6,8,-12,14,5,-5,11)
        line(white,2,-14,-5,6,-10)
      }
    })
  })
}
function blast(col,ground=false){
  const r=23+65*t
  light(0,0,85,col)
  oval(0,0,r,r,col,7*(1-t)+1)
  oval(0,0,r-6,r-6,white,3)
  rays(14,r+7,34*(1-t)+4,ground?gold:white,.13,6)
  if(ground){
    for(let i=0;i<9;i++)local(0,0,i*.698,()=>{
      line('#4a2431',6,11,0,r*.55,8,r*.68,-5,r,0)
      line(gold,2,11,0,r*.55,8,r*.68,-5,r,0)
    })
  }else for(let i=0;i<9;i++)local(0,0,i*tau/9,()=>{
    oval(r*.55,0,19*(1-t),15*(1-t),col);oval(r*.5,0,13*(1-t),10*(1-t),gold)
  })
}
function spore(){
  light(0,0,88,'#ee58ff')
  for(let i=0;i<7;i++)local(0,0,tau*i/7+t*2,()=>oval(42,0,20,14,'#652957'))
  oval(0,0,48,48,'#ff95ef');oval(0,0,39,39,'#ad318e')
  oval(-11,-13,16,14,white);oval(17,13,8,8,'#ffbaf6')
}
function bolt(){
  const p=[9,-89,-13,-40,8,-42,-16,14,7,8,0,81]
  for(let i=2;i<10;i+=2)p[i]+=12*sin(f*2+i)
  light(0,39,53,'#d24cff')
  line('#610964',18,...p);line('#fb53ff',11,...p);line(white,5,...p)
  for(const s of [-1,1])line('#ff94ff',3,0,-28,33*s,-11,28*s,16,53*s,50-13*sin(f))
  glint(0,75,13)
}
function frenzy(){
  light(0,0,92,red)
  for(let i=0;i<8;i++)local(0,0,i*PI/4+t*.5,()=>{
    const r=68+13*sin(i+f*.85)
    shape('#a8143c',34,-13,r,-8,r+10,19,r-12,8,42,19)
    shape(orange,39,-7,r,-5,r+9,16,r-11,3)
    line(gold,3,43,-4,r-3,-2,r+5,10)
  })
  oval(0,0,42+7*t,42+7*t,'#ff9348',3)
}
function hatch(){
  for(let i=0;i<5;i++)local(0,0,tau*i/5,()=>{
    local(52+t*9,0,PI/2,()=>{
      light(0,0,29,'#95ff7b')
      oval(0,0,15,22,'#456331')
      oval(0,0,12,19,'#e6ff98')
      oval(-6,6,4,5,'#739343');oval(4,11,3,3,'#739343')
      line('#373b28',3,-12,1,-5,-4,0,2,7,-4,12,0)
      if(t>.28){
        oval(0,0,10,t*13,'#4a302e')
        glint(0,-8,13*t)
      }
    })
  })
}
function sprout(){
  for(let i=-1;i<2;i++)local(i*42,32+Math.abs(i)*15,0,()=>{
    const h=22+36*min(1,t*2)+8*sin(f*.5+i)
    line(white,10,0,0,0,-h)
    oval(0,-h,29,20,'#662c63',0,PI,tau)
    oval(0,-h-3,25,20,'#ef7cab',0,PI,tau)
    oval(-8,-h-15,6,5,white);oval(9,-h-11,4,4,white)
    glint(17,-h-27,5)
  })
}
function drawSheet(painters,size,cols,file){
  const sheet=createCanvas(cols*size,Math.ceil(painters.length*12/cols)*size)
  c=sheet.getContext('2d')
  painters.forEach((paint,row)=>{
    for(f=0;f<12;f++){
      t=(f+.45)/12
      const n=row*12+f
      local((n%cols+.5)*size,(Math.floor(n/cols)+.5)*size,0,()=>{
        c.scale(size/192,size/192)
        c.beginPath();c.rect(-96,-96,192,192);c.clip()
        paint()
      })
    }
  })
  fs.writeFileSync(file,sheet.toBuffer('image/png'))
}
for(const [key,paint] of Object.entries({'0_1':whirl,'0_2':cry,'0_7':bash,'0_15':sword,'9_1':fire,'9_7':chain,'9_10':()=>fire(true),'9_14':pillar}))
  drawSheet([paint],192,4,'game/assets/skill_fx/'+key+'.png')
drawSheet([
  ()=>debris('leaf','#a9ed65'),()=>debris('wing',gold),()=>debris('shell','#e99955'),
  ()=>debris('spore','#ff85e6'),()=>blast(orange),()=>{for(let i=0;i<3;i++)oval(10*i,0,55*t+8,18+i*9,'#bafa65',5,-1.5,1.5)},
  ()=>{for(let i=0;i<5;i++)oval(i*21-46,sin(i+t*6)*17,13-i,11-i,mint)},()=>blast(orange,true),spore,bolt,sprout,
  ()=>{rays(9,80-24*t,39,white,t,8); glint(0,0,26*(1-t),gold)},
  frenzy,
  ()=>{blast(red);debris('shell','#96463c')},hatch,
  // 15–19: airborne quill, crown spore, toxic shower, shell split, larval silk.
  ()=>{shape('#391731',-89,-14,13,-19,88,0,13,19,-89,14,-39,0);shape('#ff6477',-70,-10,15,-13,83,0,12,11,-60,8);line(white,5,-59+f*3,-3,21,-5,71,0)},
  ()=>{local(0,0,t*tau,()=>{rays(6,88,52,gold,0,15);oval(0,0,46,46,'#612341');oval(0,0,36,36,'#fe6188');glint(0,0,21)})},
  ()=>{
    for(let i=0;i<7;i++)local(0,42,0,()=>{
      const x=56*cos(i*tau/7),y=16*sin(i*tau/7)-t*23
      light(x,y,32,'#d448da');oval(x,y,17,11,'#ffaafa80')
    })
    for(let i=-3;i<=3;i++){
    const y=(t*117+i*i*37)%117-53
    line('#ffb7eb',4,i*20,y-26,i*20,y);oval(i*20,y,8,11,'#b72ba2');oval(i*20-2,y-3,3,5,white)
  }oval(0,48,65,16,'#ef87ff',4)},
  ()=>{for(const s of [-1,1])local(s*(8+t*41),t*t*37,t*s,()=>{
    shape('#533045',0,-49,s*29,-26,s*31,13,0,42,s*9,4,0,-12,s*10,-22)
    line('#ddff8b',6,0,-49,s*24,-23,s*27,12,0,42)
  })},
  ()=>{for(let i=0;i<3;i++)oval(0,-47*t+i*21,18+25*t,12,mint,5-i,-t*5,i+3-t*5)},
  // 20–22: boss defeat signatures.
  ()=>{rays(7,85*t+6,42,'#e03446',t,11);debris('shell','#cf6b6b')},
  ()=>{for(let i=0;i<7;i++)local(0,0,i*tau/7-t,()=>oval(16+t*48,0,23,11,i%2?'#ffadf0':white))},
  ()=>{for(const s of [-1,1])local(36*t*s,0,s*t,()=>shape(gold,0,37,s*28,10,s*39,-57,s*13,-5,-s*15,9));glint(0,0,31*(1-t))},
  // 23–25: seed burst, bomber husk, solar plume.
  ()=>{for(let i=0;i<5;i++)local(0,0,i*tau/5+t,()=>{oval(50*t,0,23,14,'#cbfa74');oval(50*t+5,0,10,6,'#704635')})},
  ()=>{for(let i=0;i<5;i++)local(0,0,i*tau/5,()=>oval(0,0,22+t*58,22+t*58,orange,9,i*.2,i*.2+.84))},
  ()=>{for(let i=-4;i<=4;i++)shape(i%2?orange:gold,i*15,40,i*19,-70+68*t+14*sin(i+f),i*10,46);oval(0,40,54+28*t,16,white,5)},
  // 26–29: body-check, paired fangs, armor slam, horn rake.
  ()=>{for(let i=-1;i<2;i++)local(0,0,i*.85,()=>{shape('#97f851',10,0,38+t*35,-15,53+t*35,0,38+t*35,15);line(white,3,14,0,42+t*35,0)})},
  ()=>{for(const s of [-1,1])shape(white,-45,s*(64-43*t),12,s*(67-43*t),65,s*3,1,s*22)},
  ()=>{for(let i=0;i<3;i++)line(i?gold:white,8,35+t*30-i*20,-46,54+t*30-i*20,0,35+t*30-i*20,46)},
  ()=>{for(const s of [-1,1])line('#ffdb87',9,-63,s*24,25,s*(41-t*21),73,s*6)},
  // 30: fireball impact. Each monster then has its own hurt silhouette.
  ()=>{light(0,0,88,orange);for(let i=0;i<7;i++)local(0,0,i*tau/7+t,()=>{
    const r=12+63*t
    shape(red,0,0,r,-20,r+16,4,r-8,13)
    shape(gold,0,0,r,-12,r+11,0,r-10,6)
    oval(r*.5,0,19*(1-t),13*(1-t),white)
  })},
  ()=>{for(let i=0;i<3;i++)local(0,0,i*2+t,()=>shape('#bdff6a',0,0,36,-24,78,-5,47,14))},
  ()=>{for(const s of [-1,1])line(gold,9,-48,s*(10+54*t),0,s*11,50,s*24)},
  ()=>{for(let i=0;i<5;i++)local(0,0,i*tau/5,()=>line(white,6,0,0,28,13,38,3,44+32*t,7))},
  ()=>{for(let i=0;i<5;i++)oval(i*29-58,-42*t+18*sin(i*3),10+i,14,'#ffa6f9',5)},
  ()=>{for(let i=0;i<2;i++)oval(0,0,20+40*t,46,orange,7,i*PI+.2,i*PI+2.8)},
  ()=>{line('#cfff5a',10,-44,-52,25,-14,-16,21,58*t,54)},
  ()=>{for(let i=0;i<3;i++)line(mint,6,-65,34-i*23,0,i*17-24,60*t,-42+i*18)},
  ()=>{rays(5,30+49*t,37,'#ff7580',0,13);glint(0,0,20)},
  ()=>{for(let i=0;i<4;i++)local(0,0,i*PI/2+t,()=>oval(34,0,21,11,'#ffb2ea',6))},
  ()=>{for(const s of [-1,1])line(gold,9,s*51,-52*t,s*20,9,0,36)},
  // 41–43: contact attacks for the three bosses.
  ()=>{for(let i=-2;i<=2;i++)local(0,0,i*.4,()=>shape('#fc7294',-12,-8,28+52*t,0,-12,9))},
  ()=>{for(let i=-1;i<2;i++)line('#ff99e5',7,0,0,18,i*24,46,i*10,65*t+17,i*38)},
  ()=>{for(const s of [-1,1])shape('#ffc46b',-35,49*s,75*t,33*s,84,0,32,5*s,-7,21*s)},
  ()=>{for(const s of [-1,1])for(let j=0;j<3;j++)shape('#ff7c9c',-81,s*(34+j*14),44+t*39,s*11,-49,s*(26+j*12))},
  ()=>{local(0,0,t*PI,()=>{glint(0,0,47,'#815aff');glint(0,0,30,white);rays(6,85*t,38,'#72e9ff',t,6)})},
  ()=>{shape('#7b3548',-42,17,-51,-29,-21,-5,0,-52,25,-5,49,-30,42,17);line(gold,9,-42,17,-51,-29,-21,-5,0,-52,25,-5,49,-30,42,17,-42,17);glint(0,0,10+t*9)},
],128,24,'game/assets/sprites/battle/meadow_fx.png')

