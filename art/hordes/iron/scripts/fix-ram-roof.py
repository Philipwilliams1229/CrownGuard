# hybrid.py rawdir outdir WY bx0 bx1 by0 by1 : rows < WY from frame 0 shifted by the frame's body offset (keeps the pick's roof),
# except the box (crystal: the AI's pulse, but only inside frame 0's outline), and rows >= WY, which stay the AI frame's
import sys, glob, os
from PIL import Image, ImageChops, ImageStat
ind,outd=sys.argv[1],sys.argv[2]; WY,bx0,bx1,by0,by1=map(int,sys.argv[3:8]); os.makedirs(outd,exist_ok=True)
fs=sorted(glob.glob(ind+'/frame_*.png')); f0=Image.open(fs[0]).convert('RGBA'); W,H=f0.size
for f in fs:
    im=Image.open(f).convert('RGBA'); best=None
    for dx in range(-5,6):
        for dy in range(-4,5):
            sh=Image.new('RGBA',(W,H)); sh.paste(f0,(dx,dy))
            d=sum(ImageStat.Stat(ImageChops.difference(sh.crop((0,20,W,WY)),im.crop((0,20,W,WY)))).sum)
            if best is None or d<best[0]: best=(d,dx,dy,sh)
    sh=best[3]; o=im.copy(); po=o.load(); ps=sh.load()
    for y in range(H):
        for x in range(W):
            inbox = bx0<=x-best[1]<=bx1 and by0<=y-best[2]<=by1
            if y < WY+best[2] and not inbox: po[x,y]=ps[x,y]
            elif inbox and ps[x,y][3]==0: po[x,y]=ps[x,y]   # a glow painted past the crystal's own outline: dropped
    o.save(os.path.join(outd,os.path.basename(f))); print(os.path.basename(f),best[1],best[2])
