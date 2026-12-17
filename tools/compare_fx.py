"""Capture legacy Canvas and Godot command streams, then compare Godot RGBA output.
python tools/compare_fx.py capture PREFIX [stride]
Godot --path game -s res://tests/render_compare.gd -- PREFIX.jsonl PREFIX.rgba
python tools/compare_fx.py compare PREFIX
"""
import base64,io,json,sys,subprocess
from pathlib import Path
import numpy as np
from PIL import Image

root=Path(__file__).resolve().parents[1]
prefix=Path(sys.argv[2]).resolve()
def file(suffix): return Path(str(prefix)+suffix)

def capture(stride):
    from playwright.sync_api import sync_playwright
    source=subprocess.check_output(['node','-e',"process.stdout.write(require('./tools/battle_rules')())"],cwd=root).decode()
    harness=(root/'tools/compare_fx.js').read_text(encoding='utf-8-sig')
    source=source.replace("function battleDraw(P){","let beforeDraw;function battleDraw(P){beforeDraw=seed;")
    source=source.replace("window.rpgBattle=dispatch;", "window.rpgBattle=dispatch;\n"+harness)
    source=source.replace("(function(){'use strict';","(function(Math,performance){'use strict';")
    source="let seed=73021,clock=0;"+source.rstrip().removesuffix("})();")+"})(Object.create(Math),{now:()=>clock});"
    def route(req):
        name=req.request.url.split('/')[-1]
        if not name: return req.fulfill(body='<html></html>',content_type='text/html')
        if name.endswith('.webp') and Path(name).name==name:
            return req.fulfill(path=root/'img'/name)
        req.abort()
    with sync_playwright() as driver, file('.jsonl').open('w',encoding='utf8') as commands, file('.old').open('wb') as reference, file('.ids').open('w') as index:
        browser=driver.chromium.launch()
        page=browser.new_page()
        page.route('http://compare.local/**',route)
        page.goto('http://compare.local/')
        page.add_script_tag(content=source)
        page.evaluate("async()=>{await readyForComparison;return true}")
        for job in range(15):
            for start in range(0,630,30):
                rows=page.evaluate('args=>capture(...args)',[job,start,30,stride])
                for name,n,ops,png in rows:
                    commands.write(ops+'\n')
                    index.write(f'{name},{n}\n')
                    reference.write(Image.open(io.BytesIO(base64.b64decode(png))).convert('RGBA').tobytes())
            print(job+1,'/15',flush=True)
        browser.close()

def compare():
    ids=file('.ids').read_text().splitlines()
    old=np.memmap(file('.old'),dtype='uint8',mode='r').reshape(-1,270,480,4)
    new=np.memmap(file('.rgba'),dtype='uint8',mode='r').reshape(-1,270,480,4)
    assert len(old)==len(new)==len(ids)
    stats={}
    with file('.csv').open('w') as out:
        out.write('job,frame,active_pixels,absolute_rgb_error,mae,large_error_pixels\n')
        for i,k in enumerate(ids):
            a,b=old[i],new[i]
            mask=(a.view('uint32')!=0xff372314)|(b.view('uint32')!=0xff372314)
            err=np.abs(a.astype('int16')-b)
            num=int(mask.sum())
            total=int(err.sum())
            mae=total/(3*max(num,1))
            large=int((err.max(axis=2)>32).sum())
            out.write(f'{k},{num},{total},{mae:.5f},{large}\n')
            stats.setdefault(k.split(',')[0],[]).append((num,total,large,i))
    for job,rows in stats.items():
        num,total,large,_=np.sum(rows,axis=0)
        worst=max(rows,key=lambda x:x[1])[-1]
        print(job,len(rows),round(total/max(1,num*3),3),round(100*large/max(1,num),2),ids[worst])
        a,b=old[worst,:,:,:3],new[worst,:,:,:3]
        delta=np.clip(np.abs(a.astype('int16')-b)*3,0,255).astype('uint8')
        Image.fromarray(np.concatenate((a,b,delta),axis=1)).save(file('-'+job+'.png'))
if sys.argv[1]=='capture': capture(int(sys.argv[3]) if len(sys.argv)>3 else 1)
else: compare()
