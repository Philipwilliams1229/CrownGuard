# fix-cavalier125-north-couched.py <indir> <outdir> <a|b>: the 1.25x cavalier's away (north) gallop with the lance COUCHED
# (owner, 2026-12-23, second note: "tucked under his arm, and more angled towards the front of the horse"). Start from the
# original frames (gallop125-orig/north). Per frame (keyed on the plume's top row ty, the body only bobs):
#   - the old raised lance and pennant (x >= 96, y <= ty+28) and the old butt stub at his LEFT hip (x 64-71) are erased;
#   - one straight lance line from the butt, under his right armpit (x 98, ty+31), to the tip beside the horse's neck
#     (x 94, ty+9; blade to ty+6): 10 degrees off vertical, leaning in toward the horse's head. It is never drawn over his body, so his arm
#     and shoulder hide the middle. The middle (ty+15..ty+23) is hidden by his arm in both takes. Take "a": the butt (ty+24..ty+31) and
#     the shaft above his shoulder (ty+9..ty+14); take "b": the butt (ty+26..) and only the blade, one shaft row, the pennant.
import sys, os, glob
from PIL import Image
ind, outd, take = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(outd, exist_ok=True)
INK=(5,5,5,255); RED=(185,24,38,255); RED2=(150,23,36,255); RED3=(119,7,29,255)
WHT=(247,247,246,255); WHT2=(228,228,228,255); STL=(176,172,169,255); STL2=(147,154,163,255); STL3=(96,106,117,255)
for f in sorted(glob.glob(ind+'/frame_*.png')):
    im=Image.open(f).convert('RGBA'); p=im.load(); W,H=im.size
    ty=im.getbbox()[1]
    for y in range(0, ty+29):
        for x in range(96, W): p[x,y]=(0,0,0,0)
    for y in range(ty+20, ty+29):                 # the old butt at his left hip
        for x in range(60, 72): p[x,y]=(0,0,0,0)
        if p[72,y][3]: p[72,y]=INK
    # his right upper arm clamped down over the lance: the arm's outer edge pushed 2 px out from the shoulder to the elbow
    for y in range(ty+14, ty+26):
        xs=[x for x in range(80, 97) if p[x,y][3]]
        if not xs: continue
        e=max(xs)
        if e-2 < 80: continue
        a1, a2 = p[e-2,y], p[e-1,y]
        p[e+2,y]=INK; p[e+1,y]=a2 if a2!=INK else a1; p[e,y]=a1 if a1!=INK else a2
    base=im.copy().load()
    def put(x,y,c):
        if 0<=x<W and 0<=y<H and base[x,y][3]==0: p[x,y]=c
    yt, yb = (ty+9, ty+31) if take=='a' else (ty+12, ty+31)   # shaft rows; take a's blade reaches ty+6, b's sits on his shoulder
    xt, xb = 92.0, 97.0       # 5 px over 22 rows (about 11 degrees off vertical), the tip leaning in; the line passes
                              # inside his arm's outline from his shoulder down to the armpit, so the arm hides it
    def xat(y): return int(round(xt + (xb-xt)*(y-yt)/(yb-yt)))
    def shown(y):
        # his arm and shoulder hide the middle in both takes
        if take=='a': return True          # never drawn over him anyway: the arm hides the middle
        return y>=ty+27 or y<=yt
    # tip blade (pointing up the screen, ahead of the horse)
    for k,y in enumerate(range(yt-3, yt)):
        x=xat(yt)
        if k==0: put(x,y,INK); put(x+1,y,INK)
        else: put(x-1,y,INK); put(x,y,STL); put(x+1,y,STL2); put(x+2,y,INK)
    for y in range(yt, yb+1):
        if not shown(y): continue
        x=xat(y); t=y-yt
        if y>=yb-1:   # the butt cap
            c1,c2 = (STL3,INK) if y==yb-1 else (INK,INK)
        else:
            band=(t//3)%2; c1,c2=(RED,RED2) if band==0 else (WHT,WHT2)
        put(x-1,y,INK); put(x,y,c1); put(x+1,y,c2); put(x+2,y,INK)
    if True:
        put(xat(yb)-1,yb+1,INK); put(xat(yb),yb+1,INK); put(xat(yb)+1,yb+1,INK)
    # pennant, on the outer side just below the tip, hanging down
    px0, py0 = xat(yt)+3, yt+1
    for dy in range(5):
        for dx in range(3):
            if dy>=3 and dx==1: continue
            put(px0+dx, py0+dy, RED if dx==0 else RED2 if dy<3 else RED3)
    for dy in range(-1,6):
        for dx in range(-1,4):
            x,y=px0+dx,py0+dy
            if 0<=x<W and 0<=y<H and p[x,y][3]==0 and base[x,y][3]==0: p[x,y]=INK
    im.save(os.path.join(outd, os.path.basename(f)))
print('done', take)
