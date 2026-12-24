#!/usr/bin/env python3
"""r2-bonearcher.py: builds the Barrow Archer's round-2 clips from PixelLab's raw frames in frames/bonearcher/orig/:
walk2 (three views) -> walk, shoot (south-east, round 1's motion) + shoot40 (south, north) -> shoot. Clears PixelLab's
painted arrows and string scraps, lays on the final's greens, the brown bow (r2-bow.py) and the teal eyes."""
import os, glob, re, json, importlib.util
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(D, "..", "frames", "bonearcher")
sp = importlib.util.spec_from_file_location("bow", D+"/r2-bow.py"); B = importlib.util.module_from_spec(sp); sp.loader.exec_module(B)
def load(d): return [Image.open(f).convert("RGBA") for f in sorted(glob.glob(f"{F}/orig/{d}/frame_*.png"))]
def clr(im, *boxes, keep=None):
    for x0,y0,x1,y1 in boxes:
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                if keep and keep(im.getpixel((x,y))): continue
                im.putpixel((x,y),(0,0,0,0))
def eyes(raw, out, front):
    ch = lambda p: " " if not p[3] else "#" if B.lum(p) < 30 else "+" if B.lum(p) < 140 else "O"
    for y in range(17,23):
        m = re.search(r"#O#O#", "".join(ch(raw.getpixel((x,y))) for x in range(24,42)))
        if m:
            x = 24+m.start()
            pts = [(x+2,y),(x+4,y)] if front else [(x+2,y)]
            for p in pts: out.putpixel(p, (0x7c,0xe0,0xb8,255))
            if not front: out.putpixel((x+1,y), (0x46,0x96,0x7d,255))
            return pts if front else [(x+1,y),(x+2,y)]
    print("NO EYES"); return []
black = lambda p: p[3] and B.lum(p) < 30
se = load("shoot/south-east")
clr(se[3], (38,29,38,33))
# frames 4-7: the painted arrow broke the bow arm: frame 3's arm and fist, which stand in the same place
arm = (36,22,45,30); a = se[3].crop(arm)
def put(im, dy=0): im.paste(Image.new("RGBA", a.size), (arm[0],arm[1]+dy)); im.paste(a, (arm[0],arm[1]+dy))
for i in (4,5): clr(se[i], (39,22,41,24), (44,18,63,25), (36,35,37,37)); put(se[i])
r = se[5].crop((37,0,64,64)); se[6].paste(Image.new("RGBA", r.size), (37,0)); se[6].paste(r, (37,0)); put(se[6])
clr(se[7], (45,0,63,40)); put(se[7], 1); clr(se[8], (47,0,63,40))
no = load("shoot40/north")
for i in (2,3,4,5):
    clr(no[i], (0,15,19,24), (25,22,27,22)); clr(no[i], (23,20,27,21) if i in (2,3) else (23,20,27,21), keep=black)
for i in (2,3,6): clr(no[i], (25,5,31,11), keep=lambda p: p[3] and B.lum(p) < 75)
for i in (2,3): clr(no[i], (28,12,29,12))
no[3].paste(no[2].crop((18,4,28,12)), (18,4))
clr(no[6], (44,14,50,30)); clr(no[7], (24,32,26,35), (44,14,50,30)); clr(no[8], (23,14,25,24), (42,25,46,27))
JOBS = {"walk/south-east": (load("walk2/south-east"),1,False,dict(down=11),{}),
 "walk/south": (load("walk2/south"),1,True,dict(down=12),{}),
 "walk/north": (load("walk2/north"),-1,None,dict(down=12),{6:(19,32)}),
 "shoot/south-east": (se,1,False,dict(down=12),{6:(43,26),7:(43,27),8:(43,28)}),
 "shoot/south": (load("shoot40/south"),1,True,dict(down=12),{}),
 "shoot/north": (no,-1,None,dict(down=12),{i:(21,21) for i in (2,3,4,5)})}
E = {}
for k,(fr,side,front,kw,G) in JOBS.items():
    os.makedirs(f"{F}/{k}", exist_ok=True); E[k] = []
    for i,f in enumerate(fr):
        o,g,M = B.recolour(f, side, G.get(i), **kw)
        if front is not None: E[k].append([list(p) for p in eyes(f, o, front)])
        o.save(f"{F}/{k}/frame_{i:03d}.png")
E = {k:v for k,v in E.items() if v}
json.dump(E, open(f"{F}/eyes.json","w")); print({k:len(v) for k,v in E.items()})
