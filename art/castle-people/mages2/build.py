"""build.py: the wall's two mages in royal blue (../README.md, "The mages in royal blue"): src/ -> ../frames/court (the plain archmage, recoloured) and ../frames/archmage
(the gold-shouldered one, PixelLab's frames), their stills in ../picks, their lines in ../frames/clips.json; prints where each staff's head is (castlemarks.js STAFF)."""
import os, sys, json, shutil, colorsys
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,H+'/../../../scripts']
from blue import base, gold, hsv
clean=__import__('newhall-frames').clean
S=H+'/src/'; o=lambda p:Image.open(S+p).convert('RGBA')
OLD=[0,1,2,3,4,6,7,9,11,12,13,14,15]
C={'court':dict(idle=[base(o(f'plain/idle/frame_{i:02d}.png')) for i in range(8)],attack=[base(o(f'plain/attack/frame_{i:02d}.png')) for i in OLD]),
   'archmage':dict(idle=[gold(o(f'idle/{i}.png')) for i in (0,1,2,2,4,5,6,7)],                       # (3 flashes pink)
                   attack=[gold(o(p)) for p in ['a1/0.png','a1/1.png','a1/2.png','a1/3.png','a1/5.png']+[f'b1/{i}.png' for i in (2,3,4,5,7,8)]+['a1/13.png','a1/14.png','a1/15.png']])}
FEET={'court':(30,60),'archmage':(30,62)}
def tip(im,ox,oy):
    q=[(x,y) for x in range(im.width) for y in range(34) if im.getpixel((x,y))[3]>127 and (lambda h,s,v:258<h<290 and v>.62 and s>.3)(*hsv(im.getpixel((x,y))))]
    return [round(sum(x for x,_ in q)/len(q)+.5-ox,1),round(sum(y for _,y in q)/len(q)+.5-oy,1)]
ck=json.load(open(H+'/../frames/clips.json')); ck.setdefault('court_old',ck['court'])
for who,cl in C.items():
    ck[who]={}; ox,oy=FEET[who]
    for c,fs in cl.items():
        d=f'{H}/../frames/{who}/{c}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d); fs=[clean(f,6) for f in fs]
        for i,f in enumerate(fs): f.save(f'{d}/frame_{i:02d}.png')
        ck[who][c]=dict(n=len(fs),ms=1800 if c=='idle' else 1100,ox=ox,oy=oy)
        print(who,c,json.dumps([tip(f,ox,oy) for f in fs]))
    cl['idle'][0].save(f'{H}/../picks/{who}.png')
json.dump(ck,open(H+'/../frames/clips.json','w'),indent=1)
