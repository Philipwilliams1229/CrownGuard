"""Frost giant animation frames (v2): the approved steel cuffs as a colour map over every frame, by CONNECTED COMPONENTS of the leather.
Warm brown / plum leather pixels (v <= 0.62) above the shin wraps (rows above 78% of the figure) are grouped into 8-connected components
(joined over 1-px gaps). The LARGEST component (belt + kilt) stays leather; every other component of 5+ px -> the cool steel ramp
(top pixel of each column lit, bottom shaded). Fur, skin, bone and the kilt keep their pixels.
usage: python3 giant-anim-cuffs.py <in_dir> <out_dir>"""
import sys, os, glob, colorsys
from PIL import Image
RAMP=[(0x3c,0x42,0x50),(0x6e,0x76,0x84),(0x9e,0xa7,0xb4),(0xcd,0xd4,0xdc),(0xf4,0xf7,0xfa)]
def warm(c):
    r,g,b,a=c
    if a==0: return False
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255); h*=360
    if v>0.62: return False
    if v>0.16 and s>0.12 and (h<40 or h>290): return True
    return 0.15<v<0.5 and s>0.15 and 245<=h<=290
def run(src,dst):
    im=Image.open(src).convert('RGBA'); p=im.load(); W,H=im.size; x0,y0,x1,y1=im.getbbox(); ylim=y0+0.78*(y1-y0)
    pts={(x,y) for y in range(y0,int(ylim)+1) for x in range(x0,x1) if warm(p[x,y])}
    seen=set(); comps=[]
    for q in pts:
        if q in seen: continue
        st=[q]; seen.add(q); cur=[]
        while st:
            cx,cy=st.pop(); cur.append((cx,cy))
            for j in range(cy-1,cy+2):
                for i in range(cx-1,cx+2):
                    if (i,j) in pts and (i,j) not in seen: seen.add((i,j)); st.append((i,j))
        comps.append(cur)
    comps.sort(key=len,reverse=True); ch=set()
    for c in comps[1:]:
        if len(c)<5: continue
        for x,y in c:
            v=max(p[x,y][:3])/255; p[x,y]=RAMP[1 if v<0.36 else 2]+(255,); ch.add((x,y))
    for x in {x for x,_ in ch}:
        ys=sorted(y for xx,y in ch if xx==x); p[x,ys[0]]=RAMP[4]+(255,)
        if len(ys)>2: p[x,ys[-1]]=RAMP[0]+(255,)
    im.save(dst); return len(comps[0]),len(ch),len(comps)
if __name__=='__main__':
    a,b=sys.argv[1:3]; os.makedirs(b,exist_ok=True)
    for f in sorted(glob.glob(a+'/frame_*.png')): print(os.path.basename(f)[6:9],run(f,b+'/'+os.path.basename(f)),end='; ')
    print()
