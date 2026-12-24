"""Rime seer cast, v2 (free, by script): PixelLab's cast moved only her robe, so the staff is thrust by hand. For each cleaned cast frame the
staff layer (everything at x >= 46: crystal, shaft, grip hand) is cut out and rotated clockwise about the grip (47,42) toward screen-right
by ANGLES[i] and pushed out SHIFT[i] px, so the crystal leads and swings clear of her face (it ends about 45 degrees out, well right of the
head). Her robe and body are PixelLab's own frame i. usage: python3 seer-staff-thrust.py <clean_in_dir> <out_dir>"""
import sys, os, glob, math
from PIL import Image
ANGLES=[0,12,28,45,52,52,40,24,10,0]; SHIFT=[0,0,1,2,3,3,2,1,0,0]
PX,PY=47,42  # PX is re-set per frame from the crystal
a,b=sys.argv[1:3]; os.makedirs(b,exist_ok=True)
for i,f in enumerate(sorted(glob.glob(a+'/frame_*.png'))):
    im=Image.open(f).convert('RGBA'); W,H=im.size; p=im.load()
    cy=[(x,y) for y in range(H) for x in range(W) if p[x,y][3] and p[x,y][2]>170 and p[x,y][1]>120 and p[x,y][0]<170]
    xc=round(sum(q[0] for q in cy)/len(cy)); PX=xc; staff={}   # staff column follows the crystal frame by frame
    for y in range(0,47):
        for x in range(xc-2,W):
            if p[x,y][3]: staff[(x,y)]=p[x,y]; p[x,y]=(0,0,0,0)
    th=math.radians(ANGLES[i]); c,s=math.cos(th),math.sin(th)
    out=im.copy(); q=out.load()
    # forward map every staff pixel (cw in image coords: x' = px + dx*c - dy*s, y' = py + dx*s + dy*c), fill holes by also splatting a half-pixel neighbour
    for (x,y),col in staff.items():
        dx,dy=x-PX,y-PY
        nx=PX+dx*c-dy*s+SHIFT[i]; ny=PY+dx*s+dy*c
        for ox in (0,1):
            for oy in (0,1):
                X=int(round(nx))+ox-(0 if ANGLES[i] else 0); Y=int(round(ny))+oy
                if (ox or oy) and ANGLES[i]==0: continue
                if 0<=X<W and 0<=Y<H and (not q[X,Y][3] or (ox==0 and oy==0)): q[X,Y]=col
    out.save(b+'/'+os.path.basename(f))
print('ok')
