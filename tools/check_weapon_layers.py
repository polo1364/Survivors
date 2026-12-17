"""Analyze Godot weapon_layers output. Read binary occupancy, no image editing."""
import sys,json,csv,math
from pathlib import Path
from functools import lru_cache,reduce
from operator import or_
from collections import Counter
import numpy as np

catalog=json.loads((Path(__file__).resolve().parents[1]/"game/locales/advancement.json").read_text(encoding="utf8"))
shared={"axe","staff","scythe","greatsword","katana"}

def analyze(path):
    view,action,f=path.stem.split('-')
    names,draws,orders,count=json.loads(path.read_text())
    assert len(names)==124 and len(set(names))==124
    size,scale=(320,141/224) if view=='ui' else (192,0.38)
    tiles=np.fromfile(path.with_suffix('.bits'),np.uint8).reshape(-1,12,size,12,size//8)
    tiles=tiles.transpose(0,1,3,2,4).reshape(-1,size,size//8)
    assert not (tiles[:,[0,-1]].any() or (tiles[:,:,0]&1).any() or (tiles[:,:,-1]&128).any()),path
    pixels=[int.from_bytes(x.tobytes(),'little') for x in tiles[:count]]
    assert all(pixels) and not tiles[count:].any()
    kind={i:k for i,k,x,y in draws}
    anchor={i:(x,y) for i,k,x,y in draws}
    assert {i for i,j,_ in orders if not j}==set(range(124))
    assert any(j for _,j,_ in orders)
    assert len(orders)==len({(i,j) for i,j,_ in orders})
    errors=Counter()
    @lru_cache(None)
    def upper(layers):
        masks=[reduce(or_,(pixels[q+look] for q in layers),0) for look in range(90)]
        return reduce(or_,masks,0),masks
    @lru_cache(None)
    def contact_errors(i,arm):
        x,y=anchor[arm]
        x=int(size/2+x*scale*(-1 if view=='left' else 1))
        y=int(size*2//3+y*scale)
        r=math.ceil(scale*6)
        patch=sum(((1<<(2*r+1))-1)<<((y+j)*size+x-r) for j in range(-r,r+1))
        contact=pixels[i]&patch
        return sum(1<<k for k in range(90) if not (contact & pixels[arm+k]))
    @lru_cache(None)
    def test_item(i,layers):
        arm=next(q for q in layers if kind[q]==2 and anchor[q]==anchor[i])
        missing=contact_errors(i,arm)
        union,masks=upper(layers)
        return missing,pixels[i]&~union,masks
    @lru_cache(None)
    def inspect(i,layers,blocker):
        missing,common,masks=test_item(i,layers)
        extra=pixels[blocker] if blocker>=0 else 0
        hidden=0
        if not (common & ~extra):
            remain=pixels[i]&~extra
            hidden=sum(1<<k for k in range(90) if not (remain & ~masks[k]))
        return missing,hidden
    def check(main,off,order):
        assert kind[order[-1]]==0
        item=names[main].removesuffix("_2").removesuffix("_3")
        t=catalog["weaponTypes"].get(item)
        if t in {"knuckle","katar"}:
            assert sum(kind[i]==-1 for i in order)==2
        if off:
            primary,secondary=[i for i in order if kind[i]<0]
            if pixels[primary]&pixels[secondary]:
                errors['crossed']+=90
                log.writerow([view,action,f,names[main],names[off],-1,'crossed',90,0])
        for q,i in enumerate(order):
            if kind[i]>=0: continue
            front=order[q+1:]
            layers=tuple(k for k in front if kind[k]>=0)
            blocker=next((k for k in front if kind[k]<0),-1)
            missing,hidden=inspect(i,layers,blocker)
            rear=0
            if t in shared:
                hands=[k for k in layers if kind[k]==2]
                assert len(hands)==2 and math.dist(anchor[hands[0]],anchor[hands[1]])>34
                rear=contact_errors(i,hands[1])
            for label,bits in [('grip',missing),('rear',rear),('hidden',hidden)]:
                if bits:
                    errors[label]+=bits.bit_count()
                    log.writerow([view,action,f,names[main],names[off],kind[i],label,bits.bit_count(),(bits&-bits).bit_length()-1])
    for i,j,order in orders: check(i,j,order)
    print(path.stem,dict(errors),flush=True)
    return errors,len(orders)*90

root=Path(sys.argv[1])
paths=sorted(root.glob('*.json'))
with (root/'issues.csv').open('w',newline='') as stream:
    log=csv.writer(stream)
    log.writerow(['view','action','frame','main','off','layer','issue','looks','first_look'])
    total=Counter()
    cases=0
    for path in paths:
        errors,count=analyze(path)
        cases+=count
        total.update(errors)
    print('poses',len(paths),'cases',cases,'issues',dict(total))
    if total or len(paths)!=90:sys.exit(1)
