# fix-cavalier-rider.py <in> <out> x0 y0 x1 y1: the grey (low-saturation) steel pixels of the rider box are re-mapped by brightness rank
# onto the unhorsed knight's steel ramp (pass2/unhorsed-A.png), so the rider wears the same gunmetal plate.
import sys, os, colorsys
from PIL import Image
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
im=Image.open(sys.argv[1]).convert('RGBA'); px=im.load(); x0,y0,x1,y1=map(int,sys.argv[3:7])
def lum(c): return 0.299*c[0]+0.587*c[1]+0.114*c[2]
def steel(p):
    h,s,v=colorsys.rgb_to_hsv(*[x/255 for x in p[:3]]); return p[3]>0 and s<0.3 and 0.12<v
un=Image.open(H+'/pass2/unhorsed-A.png').convert('RGBA'); up=un.load()
# unhorsed's steel from its torso/legs only (not the sword's bright blade): y rows of the figure body, lum < 200
src=[up[x,y][:3] for y in range(un.height) for x in range(un.width) if steel(up[x,y]) and 70<lum(up[x,y])<190]
src.sort(key=lum)
box=[(x,y) for y in range(y0,y1) for x in range(x0,x1) if steel(px[x,y])]
box.sort(key=lambda t: lum(px[t]))
n=len(box); m=len(src)
for i,(x,y) in enumerate(box):
    if lum(px[x,y])<=40: continue   # keep the navy outline
    px[x,y]=src[min(m-1,int(i/n*m))]+(255,)
im.save(sys.argv[2])
