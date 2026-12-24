# build.py: assembles the Hurled Mace and Plant the Banner clips (side view) from the raw PixelLab frames.
import os, subprocess, json
from PIL import Image
R='/home/user/CrownGuard/art/hordes/iron/frames/marshal'
ARMY='/home/user/CrownGuard/art/hordes/iron/scripts/army.py'
def load(p): return Image.open(p).convert('RGBA')
def comps(im):
    a=im.load(); W,H=im.size; seen=set(); out=[]
    for y in range(H):
        for x in range(W):
            if a[x,y][3]>=128 and (x,y) not in seen:
                st=[(x,y)]; seen.add((x,y)); c=[]
                while st:
                    p=st.pop(); c.append(p)
                    for dx in (-1,0,1):
                        for dy in (-1,0,1):
                            q=(p[0]+dx,p[1]+dy)
                            if 0<=q[0]<W and 0<=q[1]<H and q not in seen and a[q][3]>=128: seen.add(q); st.append(q)
                out.append(c)
    return out
def clean(im, minpx=40, xmin=None, box_erase=()):
    """drop loose bits (stray lines above the banner, smear streaks), any half-alpha, and given boxes"""
    a=im.load(); W,H=im.size
    for y in range(H):
        for x in range(W):
            if a[x,y][3]<128: a[x,y]=(0,0,0,0)
            else: a[x,y]=a[x,y][:3]+(255,)
    for (x0,y0,x1,y1) in box_erase:
        for y in range(y0,y1):
            for x in range(x0,x1): a[x,y]=(0,0,0,0)
    cs=comps(im); big=max(cs,key=len)
    for c in cs:
        if c is not big and len(c)<minpx:
            for p in c: a[p]=(0,0,0,0)
    return im
def write(frames, clip, d='south-east'):
    od=f'{R}/{clip}/{d}'; os.makedirs(od,exist_ok=True)
    for f in os.listdir(od): os.remove(os.path.join(od,f))
    for i,im in enumerate(frames):
        p=f'{od}/frame_{i:03d}.png'; im.save(p)
        subprocess.run(['python3',ARMY,p,p],check=True,capture_output=True)
    print(clip,d,len(frames))
T=lambda k: load(f'raw/throw1/frame_{k:03d}.png')
C=lambda k: load(f'raw/catch1/frame_{k:03d}.png')
# ---- Hurled Mace
rel=clean(T(10))
spin=load(f'{R}/mace-spin/frame_006.png')
rel.alpha_composite(spin,(151-24,124-24))     # the mace just leaving the far hand
c3=clean(C(3),minpx=60,box_erase=[(0,0,64,192),(124,80,192,116)])
m2=load(f'{R}/mace-spin/frame_002.png'); c3.alpha_composite(m2,(52-24,124-24))   # mace passing across in the crossing hand
hurl=[clean(T(k)) for k in (0,2,3,4,6,8)]+[rel,clean(T(10)),clean(T(12)),clean(C(2)),c3]+[clean(C(k)) for k in (4,5,6,7)]
write(hurl,'hurl')
# ---- Plant the Banner
P=lambda k: clean(load(f'raw/plant1/frame_{k:03d}.png'))
U=lambda k: clean(load(f'raw/unplant1/frame_{k:03d}.png'))
plant=[P(k) for k in (0,2,4,6,7,8,9,11,13,15,16)]+[P(16)]+[U(k) for k in (2,3,4,6,8,10)]
write(plant,'banner')
# ---- Plant the Banner, front (true south) and back (true north): same timing as the side view
def unwhite(im):
    """the stray grey lines from the rotations show as near-white streaks across the back banner: give them the cloth's red"""
    a=im.load(); W,H=im.size
    for y in range(1,H-1):
        for x in range(1,W-1):
            p=a[x,y]
            if p[3] and min(p[:3])>200:
                nb=[a[x+i,y+j] for i,j in ((1,0),(-1,0),(0,1),(0,-1))]
                reds=[q for q in nb if q[3] and q[0]>90 and q[1]<60]
                if len(reds)>=2: a[x,y]=reds[0]
    return im
for d,pin,uin,sel in (('south','plantF','unplantF',(0,2,3,5,7,8,9,11,13,15,16)),('north','plantB','unplantB',(0,2,3,4,6,7,8,10,12,14,16))):
    Pv=lambda k: unwhite(clean(load(f'raw/{pin}/frame_{k:03d}.png')))
    Uv=lambda k: unwhite(clean(load(f'raw/{uin}/frame_{k:03d}.png')))
    fr=[Pv(k) for k in sel]+[Pv(16)]+[Uv(k) for k in (2,3,4,6,8,10)]
    write(fr,'banner',d)
