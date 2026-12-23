# fix-cavalier125-north-c.py <fable-C dir> <outdir>: finishes take C of the 1.25x cavalier's away-view couched lance
# (the Fable advisor's take, built from take A: one straight tapering pole on the butt-to-fist line
# x(y) = 96.5 - 0.2*(46+dy-y), the butt dark red, the clean pauldron). Here: no pennant in this view; 3 px of shaft shown
# in the gap between his forearm and torso (y 33..35 + dy) so butt, fist and pole read as one line; frame 3's stray pixel
# beside the pole base removed. dy is the frame's bob (plume top row - 16).
import sys, os, glob
from PIL import Image
ind, outd = sys.argv[1], sys.argv[2]; os.makedirs(outd, exist_ok=True)
K=(8,6,12,255); RED=(168,28,38,255); WH=(236,236,240,255)
def top(im):
    p=im.load()
    for y in range(100):
        for x in range(78,91):
            if p[x,y][3]>0: return y
for f in sorted(glob.glob(ind+'/frame_*.png')):
    k=int(os.path.basename(f)[6:9])
    im=Image.open(f).convert('RGBA'); p=im.load()
    dy=top(im)-16
    cx=lambda y: 96.5-(46+dy-y)*0.2
    xi=lambda y: int(round(cx(y)-0.5))
    ytip=19+dy
    # 1 no pennant: clear everything right of the pole's outline from just under the tip to its foot
    for y in range(ytip+1, ytip+9):
        for x in range(xi(y)+3, xi(y)+8): p[x,y]=(0,0,0,0)
    # 2 the shaft seen in the gap between forearm and torso
    for r,y in enumerate(range(33+dy, 36+dy)):
        x=xi(y)
        p[x-1,y]=K; p[x,y]=RED if r!=1 else WH; p[x+1,y]=RED if r!=1 else WH; p[x+2,y]=K
    # 3 frame 3: a stray pixel beside the pole base
    if k==3: p[88,22]=(0,0,0,0)
    im.save(os.path.join(outd, os.path.basename(f)))
print('done')
