# ram-phase.py <dir>: each wheel's spoke angle (0..45 deg, 8 paddles) frame by frame, and the step between frames (+ = clockwise on screen, the way a ram rolling right turns)
import sys, glob, math, cmath
from PIL import Image
C = [(51, 79), (88, 79), (121, 79)]
def phase(px, cx, cy):
    best = None
    for ox in range(-2, 3):
        for oy in range(-2, 3):
            z = 0
            for r in (7, 8, 9, 10, 11):
                for k in range(72):
                    a = k * math.pi / 36
                    p = px[round(cx + ox + r * math.cos(a)), round(cy + oy + r * math.sin(a))]
                    z += (p[0] - p[2]) * cmath.exp(8j * a)      # wood is warm, the gaps are dark
            if best is None or abs(z) > abs(best[0]): best = (z, ox, oy)
    z, ox, oy = best
    return (math.degrees(cmath.phase(z)) / 8) % 45, ox, oy, abs(z)
rows = []
for f in sorted(glob.glob(sys.argv[1] + "/frame_*.png")):
    px = Image.open(f).convert("RGBA").load()
    rows.append([phase(px, *c) for c in C])
for w in range(3):
    ph = [r[w][0] for r in rows]
    st = [((ph[(i + 1) % len(ph)] - ph[i] + 22.5) % 45) - 22.5 for i in range(len(ph))]
    print("wheel", w, "angle", " ".join("%5.1f" % p for p in ph)); print("        step ", " ".join("%5.1f" % s for s in st), " sum %.1f" % sum(st))
    print("        centre", [(r[w][1], r[w][2]) for r in rows], "amp", [int(r[w][3] / 100) for r in rows])
