# eyes.py <rotation.png> <patch x0,y0,x1,y1> <eyes "x,y;x,y"> <color hex> <out_dir> <frames...>
# Finds the face patch of the rotation in each frame (best match in a +-14 window), paints the eye pixels there.
import sys, os
from PIL import Image
import numpy as np
rot, box, eyes, col, out = sys.argv[1:6]; frames = sys.argv[6:]
x0,y0,x1,y1 = map(int, box.split(",")); E = [tuple(map(int,e.split(","))) for e in eyes.split(";")]
c = tuple(int(col[i:i+2],16) for i in (1,3,5)) + (255,)
R = np.asarray(Image.open(rot).convert("RGBA")).astype(int); P = R[y0:y1, x0:x1]
os.makedirs(out, exist_ok=True)
for f in frames:
    im = Image.open(f).convert("RGBA"); A = np.asarray(im).astype(int)
    oy = (A.shape[0]-R.shape[0]); ox = (A.shape[1]-R.shape[1])//2  # canvases may differ: bottom/centre aligned guess
    best = None
    for dy in range(-16, 17):
        for dx in range(-16, 17):
            yy, xx = y0+dy+oy, x0+dx+ox
            if yy < 0 or xx < 0 or yy+P.shape[0] > A.shape[0] or xx+P.shape[1] > A.shape[1]: continue
            Q = A[yy:yy+P.shape[0], xx:xx+P.shape[1]]
            m = (P[...,3] > 0)
            err = np.abs(Q[...,:3]-P[...,:3]).sum(-1)[m].mean() + 200*((Q[...,3]>0)!=m).mean()
            if best is None or err < best[0]: best = (err, dx+ox, dy+oy)
    err, sx, sy = best
    for (ex, ey) in E:
        px, py = ex+sx, ey+sy; bs = 8
        for dy in (-1,0,1):
            for dx in (-1,0,1):
                r,g,b,a = A[py+dy, px+dx]
                if a > 0 and r-g > bs and r < 140: bs = r-g; px2, py2 = px+dx, py+dy
        if bs > 8: px, py = px2, py2
        if A[py, px, 3] > 0:
            im.putpixel((px, py), c)
            for dx in (-1, 1):
                r,g,b,a = A[py, px+dx]
                if a > 0 and r-g > 8 and r < 90: im.putpixel((px+dx, py), (200,112,16,255))
    im.save(os.path.join(out, os.path.basename(f)))
    print(os.path.basename(f), "err %.1f shift %d,%d" % (err, sx, sy))
