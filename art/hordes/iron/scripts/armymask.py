# armymask.py raw.png out.png minred goldmode [smin] [goldmaxy] : run army.py, keep its change only on red pixels in big connected
# red regions (>= minred px) and, if goldmode=brass, gold pixels that are bright (v>0.62) and saturated (s>0.6)
import sys, subprocess, colorsys
from PIL import Image
src,out,minred,gm=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]
SMIN=float(sys.argv[5]) if len(sys.argv)>5 else 0.4
GMAXY=int(sys.argv[6]) if len(sys.argv)>6 else 10**6  # no gold change at or below this row (wooden wheels)
tmp=out+'.tmp.png'
subprocess.run(['python3','art/hordes/iron/scripts/army.py',src,tmp],check=True,capture_output=True)
a=Image.open(src).convert('RGBA'); b=Image.open(tmp).convert('RGBA'); pa=a.load(); pb=b.load(); W,H=a.size
def hsv(c): return colorsys.rgb_to_hsv(*[t/255 for t in c[:3]])
def isred(c):
    h,s,v=hsv(c); return c[3]>=128 and (h<0.035 or h>0.94) and s>SMIN and v>0.18
seen=set(); keep=set()
for y in range(H):
  for x in range(W):
    if (x,y) in seen or not isred(pa[x,y]): continue
    st=[(x,y)]; comp=[]; seen.add((x,y))
    while st:
      i,j=st.pop(); comp.append((i,j))
      for di in (-1,0,1):
        for dj in (-1,0,1):
          n=(i+di,j+dj)
          if 0<=n[0]<W and 0<=n[1]<H and n not in seen and isred(pa[n]): seen.add(n); st.append(n)
    if len(comp)>=minred: keep.update(comp)
o=a.copy(); po=o.load(); nr=ng=0
for y in range(H):
  for x in range(W):
    if pa[x,y]==pb[x,y]: continue
    if (x,y) in keep: po[x,y]=pb[x,y]; nr+=1
    elif gm=='brass' and y<GMAXY:
      h,s,v=hsv(pa[x,y])
      if 0.05<h<0.16 and s>0.6 and v>0.62: po[x,y]=pb[x,y]; ng+=1
o.save(out); import os; os.remove(tmp); print(out,'red px',nr,'gold px',ng)
