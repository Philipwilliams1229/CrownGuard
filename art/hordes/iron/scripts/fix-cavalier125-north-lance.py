# fix-cavalier125-north-lance.py <indir> <outdir>: the 1.25x cavalier's away (north) gallop with the lance carried LOW
# (owner, 2026-12-23: "keep it down, like in the forward view"). Per frame: the raised lance and pennant (everything right of
# the shoulder, x >= 96, above the cape, y <= plume top + 28) are erased; a new lance is drawn from his right fist (in front of
# his chest, hidden by his back: x 88, plume top + 12) slanting DOWN and out at 45 degrees past the horse's flank, as gallop125/south shows it
# mirrored: 5 px wide band, red / white bands every 4 px, a steel blade, the red pennant hanging near the low tip. Colours
# are today's palette (cavalier frames). It bobs with him (keyed on the plume's top row).
import sys, os, glob
from PIL import Image
ind, outd = sys.argv[1], sys.argv[2]; os.makedirs(outd, exist_ok=True)
INK=(5,5,5,255); RED=(185,24,38,255); RED2=(150,23,36,255); RED3=(119,7,29,255)
WHT=(247,247,246,255); WHT2=(228,228,228,255); STL=(176,172,169,255); STL2=(147,154,163,255); STL3=(96,106,117,255)
L=24  # shaft steps: tip as low and as far out as the forward view's
for f in sorted(glob.glob(ind+'/frame_*.png')):
    im=Image.open(f).convert('RGBA'); p=im.load(); W,H=im.size
    ty=im.getbbox()[1]
    for y in range(0, ty+29):
        for x in range(96, W): p[x,y]=(0,0,0,0)
    x0, y0 = 88, ty+12   # the fist is in front of him (hidden by his body): only the shaft past his side shows
    orig=im.copy().load()
    def put(x,y,c):
        # behind his body the lance is hidden: draw only past the shoulder line or where nothing was drawn
        if 0<=x<W and 0<=y<H and (x>=96 or orig[x,y][3]==0): p[x,y]=c
    def ink(x,y):
        if 0<=x<W and 0<=y<H and p[x,y][3]==0: p[x,y]=INK
    # shaft
    for t in range(L):
        cx, cy = x0+t, y0+t
        band = (t//4)%2
        put(cx, cy, RED if band==0 else WHT); put(cx+1, cy, RED if band==0 else WHT); put(cx+2, cy, RED2 if band==0 else WHT2)
        put(cx-1, cy, INK); put(cx+3, cy, INK)
    # blade
    for k in range(6):
        cx, cy = x0+L+k, y0+L+k
        if k<2: put(cx, cy, STL); put(cx+1, cy, STL); put(cx+2, cy, STL2); put(cx-1, cy, INK); put(cx+3, cy, INK)
        elif k<4: put(cx+1, cy, STL); put(cx+2, cy, STL2); put(cx, cy, INK); put(cx+3, cy, INK)
        elif k<5: put(cx+1, cy, STL2); put(cx, cy, INK); put(cx+2, cy, INK)
        else: put(cx+1, cy, INK)
    # pennant: hangs from the shaft's outer (right) side just above the blade
    px0, py0 = x0+L-6+4, y0+L-6
    for dy in range(7):
        for dx in range(4):
            if dy>=5 and dx in (1,2): continue   # swallowtail notch
            c = RED if dx<2 else RED2
            if dy>=4: c = RED2 if dx<2 else RED3
            put(px0+dx, py0+dy, c)
    for dy in range(-1,8):
        for dx in range(-1,5): ink(px0+dx, py0+dy)
    im.save(os.path.join(outd, os.path.basename(f)))
print('done')
