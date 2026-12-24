"""r2-wight-stills.py <head-edit.png> <out dir>: the wight's round 2 stills. head-edit = PixelLab's back-of-head edit
(frames/wight/stills-r2/head-edit-north.png)."""
from PIL import Image
import sys,os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../frames/wight/old-r1/walk/")
EDIT,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True)
h=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
L=dict(k=h('0a0d28'),d=h('596570'),m=h('7c8691'),l=h('a5afb2'),w=h('c3c8d0'),W=h('dcdedb'),t=h('03e5c1'),T=h('00877a'),s=h('121629'),e=h('334347'),g=h('485a54'))
def put(P,x0,y0,rows):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c=='_':P[x0+i,y0+j]=(0,0,0,0)
            elif c!='.':P[x0+i,y0+j]=L[c]
a=Image.open(F+"south/frame_000.png").convert("RGBA");P=a.load()
for y in range(14,22):
    for x in range(23,36):P[x,y]=(0,0,0,0)
put(P,24,16,[
"....kkkk....",
"...kmllkk...",
"..kmlWlmdk..",
".kmlWwllmdk.",
".kwlwlllmwk.",
".kwmllllmwk.",
".kwdssssdwk.",
".kwstlmtswk.",
".kwdTmmTdwk.",
".klmlsslmlk.",
".klkwWwwklk.",
"..lkWwwlkl..",
"..k.l..l.k.."])
SC={L['W']:h('919aa9'),L['w']:h('919aa9'),L['l']:h('7c8691'),L['m']:h('697d7f'),L['d']:h('485a54')}
def scalp(P,pts):   # the bare crown in the side view's own grey-green, darker than the hair
    for q in pts: P[q]=SC.get(P[q],P[q])
scalp(P,[(x,y) for y in range(17,22) for x in range(24,36) if not (y>=20 and x in(25,33,34)) and not(y==21 and x==25)])
a.save(OUT+"/south.png")
b=Image.open(F+"north/frame_000.png").convert("RGBA");P=b.load()
for y in range(12,20):
    for x in range(25,39):P[x,y]=(0,0,0,0)
E=Image.open(EDIT).convert("RGBA");Q=E.load();DY=3
ramp=[L[c] for c in "sedmlwW"]
lum=lambda p:p[0]*.3+p[1]*.59+p[2]*.11
for y in range(9,24):
    for x in range(24,40):
        q=Q[x,y]
        if not q[3]:continue
        if y>=19 and (lum(q)<120 or q[1]>q[0]+12 or x<27 or x>36): continue   # lower down only the hair itself
        if y>=18 and (x<27 or x>37) : continue
        P[x,y+DY]=L['k'] if lum(q)<45 else min(ramp[1:],key=lambda c:abs(lum(c)-lum(q)))
put(P,26,21,[
".kmlwlmlwlk.",
"klmwlmlwmlmk",
".lwlmlwlmlw.",
".w.ml.wl.ml.",
".l..w..m..l.",
"....l......."])
scalp(P,[(x,y) for y in range(13,18) for x in range(28,37)])
G=lambda p:p[3] and max(p[:3])-min(p[:3])<34 and lum(p)>70
for y in range(62,84):                       # the two foot-like puffs become one trailing wisp (the front's own)
    for x in range(22,39):
        if y>=64 or G(P[x,y]): P[x,y]=(0,0,0,0)
A=a.load()
for y in range(65,75):
    for x in range(24,39):
        p=A[x,y]
        if p[3] and lum(p)>60 and p[2]<p[1]+40: P[61-x,y-3]=p
b.save(OUT+"/north.png")
