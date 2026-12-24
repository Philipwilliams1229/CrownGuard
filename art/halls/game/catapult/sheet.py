# sheet.py <clip> ...: each frame laid over its form's still, native facing; for looking only
import json,sys; from PIL import Image; import glob,os
H=json.load(open('hall.json')); rows=[]
for n in sys.argv[2:]:
    C=H['clips'][n]; f=n.split('.')[1]; F=H['forms'].get(f); B=Image.open(F['back']) if F else None; r=[]
    for p in sorted(glob.glob(C['dir']+'/*.png')):
        a=Image.open(p); o=B.copy() if B else Image.new('RGBA',a.size); o.alpha_composite(a,(F['ox']-C['ox'],F['oy']-C['oy']) if F else (0,0)); r.append(o)
    rows.append(r)
z=1; W=max(sum(i.width for i in r) for r in rows); o=Image.new('RGB',(W,sum(r[0].height for r in rows)),(110,150,80)); y=0
for r in rows:
    x=0
    for i in r: o.paste(i,(x,y),i); x+=i.width
    y+=r[0].height
o.save(sys.argv[1]); print(o.size)
