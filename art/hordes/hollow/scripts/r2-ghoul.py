#!/usr/bin/env python3
"""r2-ghoul.py <south-east dir> <south dir> <north dir> : the ghoul's round-2 run. Reads PixelLab's raw frames (kept in
frames/ghoul/orig/run2/<dir>/), writes frames/ghoul/run/<dir>/. The back is levelled (half the rise and fall taken out),
eyes put back in the two south frames that lost them, the loincloth held to the army's purple, the north skull given
the side view's grey-violet so it stands off the shoulders, and the north legs shortened to the side view's height."""
import sys, glob, os, colorsys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frames", "ghoul", "run")
PUR = [(0x2d,0x1f,0x40),(0x3b,0x29,0x51),(0x48,0x32,0x5f),(0x5c,0x3b,0x72),(0x6a,0x4f,0x70)]
SKULL = [(38,34,42),(66,58,70),(92,82,96),(120,110,122),(150,140,148),(178,170,172)]
lum = lambda p: .3*p[0]+.59*p[1]+.11*p[2]
def load(d): return [Image.open(f).convert("RGBA") for f in sorted(glob.glob(d+"/frame_*.png"))]
def shift(im, dy):
    o = Image.new("RGBA", im.size); o.paste(im, (0, dy)); return o
def level(fr, k=.5):
    tops = [f.getbbox()[1] for f in fr]; m = sum(tops)/len(tops)
    return [shift(f, round((m-t)*k)) for f, t in zip(fr, tops)]
def purple(im, x0=0, dim=0):
    P = im.load()
    for y in range(im.height):
        for x in range(x0, im.width):
            r,g,b,a = P[x,y]
            if not a: continue
            h,s,v = colorsys.rgb_to_hsv(r/255,g/255,b/255)
            if s > .36 and v > .13 and (h > .72 or h < .02):
                l = lum((r,g,b)); P[x,y] = PUR[max(0, (0 if l<28 else 1 if l<42 else 2 if l<56 else 3 if l<80 else 4)-dim)]+(255,)
    return im
def droprows(im, rows):
    o = Image.new("RGBA", im.size); y2 = 0
    for y in range(im.height):
        if y in rows: continue
        o.paste(im.crop((0,y,im.width,y+1)), (0,y2)); y2 += 1
    return o
def legsup(im, rows, x0=23, x1=39):
    # the hind legs only (between the arms): shorter when they trail toward us, so he stays low
    leg = droprows(im.crop((x0,0,x1,im.height)), rows); o = im.copy(); o.paste(Image.new("RGBA", leg.size), (x0,0)); o.paste(leg, (x0,0)); return o
def save(fr, d):
    os.makedirs(f"{R}/{d}", exist_ok=True)
    for i,f in enumerate(fr): f.save(f"{R}/{d}/frame_{i:03d}.png")
se, s, n = (load(d) for d in sys.argv[1:4])
save(level([purple(f) for f in se]), "south-east")
# eyes: the teal pixels of frame 1 relative to its top, laid on frames 0 and 2
teal = lambda p: p[3] and p[1] > p[0]+60 and p[2] > p[0]+40
def eyes(im): return [(x,y) for y in range(im.height) for x in range(im.width) if teal(im.getpixel((x,y)))]
print("south eyes", [eyes(f) for f in s])
E1 = eyes(s[1]); col = [s[1].getpixel(e) for e in E1]
for i, dy in ((0, -2), (2, -4)):
    if not eyes(s[i]):
        for (x,y),c in zip(E1,col): s[i].putpixel((x,y+dy), c)
save(level([purple(f, 34) for f in s]), "south")
out = []
for i,f in enumerate(n):
    f = purple(f, dim=1); P = f.load(); x0,t,x1,b = f.getbbox()
    xs = [x for x in range(64) if P[x,t][3]]; cx = (xs[0]+xs[-1])/2
    for y in range(t, t+6):
        for x in range(64):
            p = P[x,y]
            if p[3] and abs(x-cx) <= 4.5 and lum(p) > 40 and p[0]+4 >= p[2]:
                l = lum(p); P[x,y] = SKULL[min(5, int((l-40)/36))]+(255,)
    if i in (2,3,4): f = legsup(f, (35,42,44))
    out.append(droprows(f, (37,40) if i != 6 else (37,)))
save(level(out), "north")
