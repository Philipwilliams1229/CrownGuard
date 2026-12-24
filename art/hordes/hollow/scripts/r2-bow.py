"""r2-bow.py: the Barrow Archer's round-2 colours. recolour(im, side, grip=None): PixelLab's raw grey frame -> the final's
greens and bone (pass1/bonearcher-A-fix.png, by brightness), and the bow, and ONLY the bow, in the final's brown: it is
followed row by row up and down from the fist, so the cloak never catches the brown. side = +1 bow on screen right, -1 left."""
from PIL import Image
lum = lambda p: .299*p[0]+.587*p[1]+.114*p[2]
hx = lambda s: tuple(int(s[i:i+2],16) for i in (0,2,4))+(255,)
CLOTH = [(35,None),(76,hx("2c3731")),(94,hx("3a4640")),(112,hx("4a5a50")),(131,hx("5d6b55")),(172,hx("707a5c"))]
BOW = [hx("4a3523"),hx("6a4e30"),hx("7a5c3c"),hx("9a7448")]; LINE = hx("302218")
def body(p):
    l = lum(p)
    for t,c in CLOTH:
        if l < t: return c or ((0,0,0,255) if l < 14 else p[:3]+(255,))
    k = (l/255)**.9; return (int(224*k),int(216*k),int(196*k),255)
def findgrip(im, side):
    P = im.load(); best = None
    for y in range(18,40):
        for x in range(im.width):
            if P[x,y][3] and lum(P[x,y]) > 118 and P[x,y][0] < P[x,y][2]+45:
                if best is None or side*x > side*best[0]: best = (x,y)
    return best
def bowmask(im, side, grip, up=17, down=14, cap=4):
    P = im.load(); gx,gy = grip; M = set()
    op = lambda x,y: 0 <= x < im.width and 0 <= y < im.height and P[x,y][3] and lum(P[x,y]) < 118
    for d,n in ((-1,up),(1,down)):
        px = gx+side*.5; vx = 0
        for k in range(0 if d<0 else 1, n+1):
            y = gy+d*k
            xs = [x for x in range(int(px)-4,int(px)+6) if op(x,y)]
            runs = []
            for x in xs:
                if runs and runs[-1][-1] == x-1: runs[-1].append(x)
                else: runs.append([x])
            runs = [r for r in runs if min(abs(x-px) for x in r) <= 2.2]
            if not runs: 
                if k <= 2: continue
                break
            r = min(runs, key=lambda r: min(abs(x-px) for x in r))
            if k <= 2: r = [x for x in r if side*x >= side*gx+ (0 if k else 1)] ; r = r[:cap]
            elif len(r) > cap: r = [x for x in r if abs(x-(px+vx)) <= 1.3]
            if not r: continue
            c = sum(r)/len(r); vx = .5*vx+.5*max(-1,min(1,c-px)) if k > 2 else 0
            px = c
            M |= {(x,y) for x in r}
    return M
def recolour(im, side, grip=None, **kw):
    im = im.convert("RGBA"); grip = grip or findgrip(im, side); M = bowmask(im, side, grip, **kw); P = im.load(); o = im.copy(); O = o.load()
    for y in range(im.height):
        for x in range(im.width):
            p = P[x,y]
            if not p[3]: O[x,y] = (0,0,0,0); continue
            if (x,y) in M:
                l = lum(p)
                O[x,y] = LINE if l < 30 else BOW[min(3, int((l-30)/22)+1)]
            else: O[x,y] = body(p)
    # a stretch of the bow that is all line gets a brown heart
    for y in sorted({y for _,y in M}):
        r = sorted(x for x,yy in M if yy == y)
        if len(r) >= 2 and all(O[x,y] == LINE for x in r): O[r[len(r)//2] if len(r) > 2 else (r[0] if side > 0 else r[-1]),y] = BOW[1]
    return o, grip, M
