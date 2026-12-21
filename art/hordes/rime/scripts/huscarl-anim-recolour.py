"""Huscarl animation frames (v2): the approved recolour as a colour map over EVERY frame.
 1. helm crimson (hue <12 or >335, saturated) in the helm band -> sea-teal ramp (as fix-huscarl-helm.py). Beard (copper) untouched.
 2. cream / tan haft: a cream pixel becomes haft wood ONLY if its cream run is <= 3 px across (min of its horizontal and vertical
    run of cream pixels), below the head band. The wide cape / fur masses stay.
usage: python3 huscarl-anim-recolour.py <in_dir> <out_dir> [noblade] [headband]"""
import sys, os, glob, colorsys
from PIL import Image
ramp=[(23,37,48),(30,51,56),(38,66,70),(46,78,82),(63,103,105),(76,119,119),(94,140,138)]
wood={'hi':(200,133,60),'mid':(164,97,38),'lo':(137,80,39)}
def hsv(c): h,s,v=colorsys.rgb_to_hsv(*[q/255 for q in c[:3]]); return h*360,s,v
def cream(c):
    if c[3]==0: return False
    h,s,v=hsv(c); return 25<=h<=48 and 0.12<=s<=0.45 and v>0.5
def crimson(c):
    h,s,v=hsv(c); return (h<12 or h>335) and s>0.55 and 0.08<v<0.7
def run(src,dst,noblade=False,HB=12,thin=3):
    im=Image.open(src).convert('RGBA'); p=im.load(); W,H=im.size; bb=im.getbbox(); top=bb[1]
    if HB==999:
        ys=[y for y in range(H) for x in range(W) if p[x,y][3] and crimson(p[x,y])]
        top=min(ys); HBL=7
    else: HBL=HB
    cls=[[cream(p[x,y]) for x in range(W)] for y in range(H)]
    def runlen(x,y,dx,dy):
        n=1
        for s in (1,-1):
            i,j=x+dx*s,y+dy*s
            while 0<=i<W and 0<=j<H and cls[j][i]: n+=1; i+=dx*s; j+=dy*s
        return n
    # cream components: a thin pixel inside a BIG component (the cape: > 120 px) only converts on the hand side (x >= 36)
    comp={}; sizes=[]
    for y in range(H):
        for x in range(W):
            if cls[y][x] and (x,y) not in comp:
                st=[(x,y)]; comp[(x,y)]=len(sizes); cur=0
                while st:
                    cx,cy=st.pop(); cur+=1
                    for j in (-1,0,1):
                        for i in (-1,0,1):
                            q=(cx+i,cy+j)
                            if 0<=q[0]<W and 0<=q[1]<H and cls[q[1]][q[0]] and q not in comp: comp[q]=len(sizes); st.append(q)
                sizes.append(cur)
    thinset=set(); wide=set()
    for y in range(H):
        for x in range(W):
            if cls[y][x] and hsv(p[x,y])[2]<0.93 and y>=bb[1]+22:
                (thinset if (min(runlen(x,y,1,0),runlen(x,y,0,1))<=thin and (sizes[comp[(x,y)]]<=120 or x>=36)) else wide).add((x,y))
            elif cls[y][x]: wide.add((x,y))
    def nearwide(x,y): return any((x+i,y+j) in wide for i in (-1,0,1) for j in (-1,0,1))
    n=m=0
    for y in range(H):
        for x in range(W):
            c=p[x,y]
            if c[3]==0: continue
            if y<top+HBL and crimson(c):
                v=hsv(c)[2]; k=max(0,min(6,int((v-0.1)/0.55*6.9))); p[x,y]=ramp[k]+(255,); n+=1
            elif (not noblade) and (x,y) in thinset and not nearwide(x,y):
                l=(c[0]+c[1]+c[2])/3
                p[x,y]=(wood['hi'] if l>190 else wood['mid'] if l>150 else wood['lo'])+(255,); m+=1
    im.save(dst); return n,m
if __name__=='__main__':
    a,b=sys.argv[1:3]; os.makedirs(b,exist_ok=True)
    nb='noblade' in sys.argv[3:]; HB=999 if 'attack' in sys.argv[3:] else 12
    for f in sorted(glob.glob(a+'/frame_*.png')): print(os.path.basename(f),run(f,b+'/'+os.path.basename(f),nb,HB),end='; ')
    print()
