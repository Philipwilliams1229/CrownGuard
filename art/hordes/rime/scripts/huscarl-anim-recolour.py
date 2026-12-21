"""Huscarl animation frames: the approved recolour as a colour map over EVERY frame (not a fixed box).
 1. helm crimson (hue <12 or >335, saturated) in the head band (top 12 rows of the figure) -> sea-teal ramp
    (same ramp as fix-huscarl-helm.py). The copper beard (hue 14-30) is never touched.
 2. cream / tan "blade" under the grip -> haft wood: only THIN cream-tan pixels (few same-class neighbours in a 5x5
    window), below the head band, so the cloak's big cream masses are left alone.
usage: python3 huscarl-anim-recolour.py <in_dir> <out_dir>   (copies every frame_*.png)"""
import sys, os, glob, colorsys
from PIL import Image
ramp=[(23,37,48),(30,51,56),(38,66,70),(46,78,82),(63,103,105),(76,119,119),(94,140,138)]
wood={'hi':(200,133,60),'mid':(164,97,38),'lo':(137,80,39)}
def hsv(c): h,s,v=colorsys.rgb_to_hsv(*[q/255 for q in c[:3]]); return h*360,s,v
def cream(c):
    if c[3]==0: return False
    h,s,v=hsv(c); return 25<=h<=48 and 0.12<=s<=0.45 and v>0.5
NOBLADE=False
HB=12
def run(src,dst):
    im=Image.open(src).convert('RGBA'); p=im.load(); W,H=im.size; bb=im.getbbox(); top=bb[1]; xmid=bb[0]+0.55*(bb[2]-bb[0])
    cls=[[cream(p[x,y]) for x in range(W)] for y in range(H)]
    n=0;m=0
    if HB==999:  # axe may be raised above the head: the helm is the TOPMOST crimson, 7 rows
        ys=[y for y in range(H) for x in range(W) if p[x,y][3] and (lambda t:(t[0]<12 or t[0]>335) and t[1]>0.55 and 0.08<t[2]<0.7)(hsv(p[x,y]))]
        top=min(ys)-0
        HBL=7
    else: HBL=HB
    for y in range(H):
        for x in range(W):
            c=p[x,y]
            if c[3]==0: continue
            h,s,v=hsv(c)
            if y<top+HBL and (h<12 or h>335) and s>0.55 and 0.08<v<0.7:
                k=max(0,min(6,int((v-0.1)/0.55*6.9))); p[x,y]=ramp[k]+(255,); n+=1
            elif y>=top+22 and x<xmid and cls[y][x]:
                cnt=sum(cls[j][i] for j in range(max(0,y-2),min(H,y+3)) for i in range(max(0,x-2),min(W,x+3)))
                if cnt<=7 and v<0.93 and not NOBLADE:
                    l=(c[0]+c[1]+c[2])/3
                    p[x,y]=(wood['hi'] if l>190 else wood['mid'] if l>150 else wood['lo'])+(255,); m+=1
    im.save(dst); return n,m
if __name__=='__main__':
    a,b=sys.argv[1:3]; NOBLADE=len(sys.argv)>3; HB=int(sys.argv[4]) if len(sys.argv)>4 else 12; os.makedirs(b,exist_ok=True)
    for f in sorted(glob.glob(a+'/frame_*.png')):
        print(os.path.basename(f),run(f,b+'/'+os.path.basename(f)))
