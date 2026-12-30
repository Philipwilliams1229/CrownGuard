"""sheet.py out.png scale who[/clip] ... : the kept clips, a row each"""
import sys,glob,os
from PIL import Image,ImageDraw
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/frames/'; s=int(sys.argv[2]); R=[]
for a in sys.argv[3:]:
    for d in ([H+a] if '/' in a else sorted(glob.glob(H+a+'/*'))): R.append((d[len(H):],[Image.open(f) for f in sorted(glob.glob(d+'/*.png'))]))
o=Image.new('RGBA',(max(len(r)*r[0].width for _,r in R),sum(r[0].height for _,r in R)),(90,130,70,255)); y=0; T=[]
for n,r in R:
    for k,i in enumerate(r): o.alpha_composite(i,(k*i.width,y)); T.append((k*i.width,y,f'{n} 0' if k==0 else str(k)))
    y+=r[0].height
o=o.resize((o.width*s,o.height*s),0); d=ImageDraw.Draw(o)
for x,y,t in T: d.text((x*s+2,y*s+1),t,fill='white')
o.save(sys.argv[1])
