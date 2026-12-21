"""Frost giant animation frames: the approved steel cuffs (scripts/fix-giant-cuffs.py) as a COLOUR MAP over every frame.
Warm brown / plum leather pixels in the wrist-cuff zone of each frame -> the same cool steel ramp, top pixel of each column
lit, bottom shaded. The zone is relative to the figure (bbox of the body without the club): the outer 34% each side, rows
40%-64% down the figure. Kilt (centre), fur, ankle wraps (low) and the bone club (cream) are outside it / not warm-brown.
usage: python3 giant-anim-cuffs.py <in_dir> <out_dir> [xlo xhi ylo yhi]"""
import sys, os, glob, colorsys
from PIL import Image
RAMP=[(0x3c,0x42,0x50),(0x6e,0x76,0x84),(0x9e,0xa7,0xb4),(0xcd,0xd4,0xdc),(0xf4,0xf7,0xfa)]
def warm(c):
    r,g,b,a=c
    if a==0: return False
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255); h*=360
    if v>0.16 and s>0.12 and (h<40 or h>290): return True
    return 0.15<v<0.5 and s>0.15 and 245<=h<=290
def run(src,dst,side=0.34,ylo=0.40,yhi=0.64):
    im=Image.open(src).convert('RGBA'); p=im.load(); x0,y0,x1,y1=im.getbbox(); w=x1-x0; h=y1-y0
    ch=set()
    for y in range(int(y0+ylo*h),int(y0+yhi*h)+1):
        for x in range(x0,x1):
            fx=(x-x0)/w
            if not (fx<side or fx>1-side): continue
            c=p[x,y]
            if not warm(c): continue
            v=max(c[:3])/255
            if v>0.62: continue   # skin-light / cream bone stays
            p[x,y]=RAMP[1 if v<0.36 else 2]+(255,); ch.add((x,y))
    for x in {x for x,_ in ch}:
        ys=sorted(y for xx,y in ch if xx==x); p[x,ys[0]]=RAMP[4]+(255,)
        if len(ys)>2: p[x,ys[-1]]=RAMP[0]+(255,)
    im.save(dst); return len(ch)
if __name__=='__main__':
    a,b=sys.argv[1:3]; os.makedirs(b,exist_ok=True); SIDE=float(sys.argv[3]) if len(sys.argv)>3 else 0.34
    for f in sorted(glob.glob(a+'/frame_*.png')): print(os.path.basename(f),run(f,b+'/'+os.path.basename(f),SIDE),end='; ')
