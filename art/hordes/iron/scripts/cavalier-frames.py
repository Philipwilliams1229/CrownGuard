# cavalier-frames.py <rawdir> <outdir> [x0 y0 x1 y1] : the cavalier pick's recolour on animation frames.
# The pick was raw -> fix-cavalier-rider.py (box 30 0 40 40 on the 96x64 raw) -> army.py. Frames move, so the rider's steel
# is re-mapped by a colour table read off the pick (raw colour -> pick colour) inside a generous rider box (default for the
# 128x80 canvas padded 12,10: 39 6 56 54; with no box given it follows the crest per frame), exact colour matches only; then army.py on the whole frame.
import sys, os, glob, subprocess, colorsys
from PIL import Image
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
ind,outd=sys.argv[1],sys.argv[2]; AUTO=len(sys.argv)<=6
box=list(map(int,sys.argv[3:7])) if not AUTO else None
os.makedirs(outd,exist_ok=True)
raw=Image.open(H+'/pass2/cavalier-A-raw.png').convert('RGBA'); tmp=os.path.join(outd,'_t.png')
subprocess.run(['python3',H+'/scripts/fix-cavalier-rider.py',H+'/pass2/cavalier-A-raw.png',tmp,'30','0','40','40'],check=True)
fx=Image.open(tmp).convert('RGBA'); os.remove(tmp)
lut={}
for y in range(raw.height):
    for x in range(raw.width):
        a,b=raw.getpixel((x,y)),fx.getpixel((x,y))
        if a!=b: lut.setdefault(a[:3],{}); lut[a[:3]][b[:3]]=lut[a[:3]].get(b[:3],0)+1
lut={k:max(v,key=v.get) for k,v in lut.items()}
for f in sorted(glob.glob(ind+'/frame_*.png')):
    im=Image.open(f).convert('RGBA'); p=im.load(); n=0
    if AUTO:  # the rider's box from his crest: the topmost opaque pixel (x of its row's middle); pick: crest (46,15) -> box 39 10 55 53
        bb=im.getbbox(); ty=bb[1]; xs=[x for x in range(im.width) if p[x,ty][3]]; cx=sum(xs)//len(xs)
        box=[cx-8,ty-5,cx+13,ty+38]
    for y in range(box[1],min(box[3],im.height)):
        for x in range(box[0],min(box[2],im.width)):
            c=p[x,y]
            if not c[3]: continue
            if c[:3] in lut: p[x,y]=lut[c[:3]]+(c[3],); n+=1; continue
            h,sa,v=colorsys.rgb_to_hsv(*[t/255 for t in c[:3]])
            if sa<0.3 and 0.3<v and 0.299*c[0]+0.587*c[1]+0.114*c[2]>40:  # a steel tone the table lacks: nearest table colour
                k=min(lut,key=lambda q:sum((q[i]-c[i])**2 for i in range(3))); p[x,y]=lut[k]+(c[3],); n+=1
    o=os.path.join(outd,os.path.basename(f)); im.save(o)
    subprocess.run(['python3',H+'/scripts/army.py',o,o],check=True,capture_output=True)
print('done',len(lut),'colours in table')
