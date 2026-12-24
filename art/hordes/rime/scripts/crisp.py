#!/usr/bin/env python3
"""Hard tones for a figure that came out airbrushed (the owner on the big frost giant: "lost his pixellated look. Looks to
smooth"). Sorts each pixel into its material by hue, cuts that material to a few of its own tones, then drops stray pixels.
  python3 crisp.py <in.png> <out.png> [tones=4]"""
import sys
from collections import Counter
from PIL import Image
a=[x for x in sys.argv[1:] if '=' not in x]; T=int(dict(x.split('=') for x in sys.argv[1:] if '=' in x).get('tones',4))
im=Image.open(a[0]).convert('RGBA'); p=im.load(); W,H=im.size
lum=lambda c:.3*c[0]+.59*c[1]+.11*c[2]
def mat(c):
    r,g,b=c[:3]; l=lum(c); s=max(c[:3])-min(c[:3])
    if l<38: return 'line'
    if b>r+14: return 'pale' if l>185 else 'hide'
    if r>b+14: return 'pale' if l>190 and s<70 else ('bone' if l>130 else 'leather')
    return 'pale' if l>185 else 'steel'
px={(x,y):p[x,y] for y in range(H) for x in range(W) if p[x,y][3]>0}
groups={}
for k,c in px.items(): groups.setdefault(mat(c),[]).append(c)
ramps={}
for m,cs in groups.items():
    n=1 if m=='line' else T; cs.sort(key=lum); L=[lum(c) for c in cs]; lo,hi=L[len(L)//50],L[-1-len(L)//50]
    r=[]
    for i in range(n):
        want=lo+(hi-lo)*(i+.5)/n if n>1 else L[len(L)//2]
        near=[c for c in cs if abs(lum(c)-want)<=max(6,(hi-lo)/n/3)] or cs
        r.append(Counter(near).most_common(1)[0][0])
    ramps[m]=r
q={k:min(ramps[mat(c)],key=lambda t:abs(lum(t)-lum(c))) for k,c in px.items()}
for _ in range(2):
    n={}
    for (x,y),c in q.items():
        nb=[q.get((x+i,y+j)) for i in(-1,0,1) for j in(-1,0,1) if i or j]
        n[x,y]=c if c in nb and nb.count(c)>1 or c==ramps.get('line',[None])[0] else Counter([v for v in nb if v]).most_common(1)[0][0]
    q=n
o=Image.new('RGBA',(W,H))
for k,c in q.items(): o.putpixel(k,c)
o.save(a[1]); print({m:len(r) for m,r in ramps.items()})
