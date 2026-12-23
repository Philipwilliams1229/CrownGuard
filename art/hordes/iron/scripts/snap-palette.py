# snap.py <outdir> <palette dirs (comma)> <in frame files...>: every opaque pixel -> nearest colour (RGB) used anywhere
# in the palette dirs' frames; alpha hardened to 0/255. Keeps today's colours exactly.
import sys, glob, os
from PIL import Image
out, pals, ins = sys.argv[1], sys.argv[2].split(','), sys.argv[3:]
os.makedirs(out, exist_ok=True)
P=set()
for d in pals:
    for f in glob.glob(d+'/frame_*.png'):
        for c in Image.open(f).convert('RGBA').getdata():
            if c[3]>127: P.add(c[:3])
P=list(P); cache={}
def near(c):
    if c in cache: return cache[c]
    best=min(P,key=lambda p:(p[0]-c[0])**2*3+(p[1]-c[1])**2*4+(p[2]-c[2])**2*2); cache[c]=best; return best
for i,f in enumerate(ins):
    im=Image.open(f).convert('RGBA'); px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            c=px[x,y]
            px[x,y]=(near(c[:3])+(255,)) if c[3]>127 else (0,0,0,0)
    im.save(os.path.join(out,'frame_%03d.png'%i))
print(out,len(ins),'palette',len(P))
