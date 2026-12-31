"""shades.py <folder of one look's clips>: near-twin shades merged (each rare one takes its nearest common one) until 79 are left, the letters that cost one byte."""
import sys,glob
from collections import Counter
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+'/*/frame_*.png')); ims={f:Image.open(f).convert('RGBA') for f in fs}; n=Counter()
for im in ims.values():
    for c,p in im.getcolors(9999):
        if p[3]: n[p[:3]]+=c
d=lambda a,b:(2*(a[0]-b[0])**2+4*(a[1]-b[1])**2+3*(a[2]-b[2])**2+4*((a[0]-a[2])-(b[0]-b[2]))**2)
to={c:c for c in n}; live=dict(n)
while len(live)>79:
    best=min(((d(a,b)*min(live[a],live[b])**.5,a,b) for i,a in enumerate(live) for b in list(live)[:i]),key=lambda t:t[0])
    a,b=best[1:]; a,b=(a,b) if live[a]<live[b] else (b,a); live[b]+=live.pop(a)
    for c in to:
        if to[c]==a: to[c]=b
w=sum(n.values()); print(len(n),'->',len(live),'mean step',round(sum(n[c]*(d(c,to[c])/9)**.5 for c in n)/w,2),'worst',round(max((d(c,to[c])/9)**.5 for c in n)))
for f,im in ims.items():
    P=im.load()
    for y in range(im.height):
        for x in range(im.width):
            p=P[x,y]
            if p[3]: P[x,y]=to[p[:3]]+(255,)
    im.save(f)
