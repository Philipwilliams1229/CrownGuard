# casts-build.py <raw dir>: the big Warchief's clips and the casts made ON THE MOVE (shaman, necromancer, Warchief), from the
# PixelLab rolls (ids: ids-casts.json). Every clip is laid on one canvas a view, its frame 0 on the walk's frame 0, so the game
# clip carries the walk's own anchor (printed; written into game/<foe>.json) and nobody jumps into or out of a cast.
import os, sys, glob, json
from PIL import Image
import numpy as np
R = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)) + "/.."
def load(p): return [Image.open(f).convert("RGBA") for f in sorted(glob.glob(p + "/frame_*.png"))]
def roll(d, n): return load(glob.glob(f"{R}/{d}/Idle/animations/{n}/*")[0])
def hard(im): A = np.asarray(im).copy(); A[..., 3] = np.where(A[..., 3] >= 128, 255, 0); A[A[..., 3] == 0] = 0; return Image.fromarray(A)
def clean(im, big=200):   # drop everything loose from the figure
    A = np.asarray(im).copy(); m = A[..., 3] > 0; seen = np.zeros_like(m); C = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; c = []
        while st:
            a, b = st.pop(); c.append((a, b))
            for p in (-1, 0, 1):
                for r in (-1, 0, 1):
                    u, v = a + p, b + r
                    if 0 <= u < m.shape[0] and 0 <= v < m.shape[1] and m[u, v] and not seen[u, v]: seen[u, v] = True; st.append((u, v))
        C.append(c)
    C.sort(key=len)
    for c in C[:-1]:   # (a planted banner stands by itself: a big piece stays)
        if len(c) < big:
            for p in c: A[p] = 0
    return Image.fromarray(A)
def anchor(fr, mode):   # as scripts/build-pixellab-hero.mjs
    F, X = [], []
    for f in fr:
        m = np.asarray(f)[..., 3] >= 128; ys, xs = np.nonzero(m); g = ys.max(); F.append((xs[ys >= g - 2].mean() + .5, g + 1)); X.append(xs.mean() + .5)
    return (np.mean(X) if mode == "mass" else np.mean([a for a, _ in F]), max(b for _, b in F))
def lay(fr, z, at, size):   # fr, whose frame 0 has its box corner at z, onto a canvas with that corner at `at`
    out = []
    for f in fr:
        b = f.getbbox(); x, y = b[0] - z[0] + at[0], b[1] - z[1] + at[1]
        assert x >= 0 and y >= 0 and x + b[2] - b[0] <= size[0] and y + b[3] - b[1] <= size[1], (b, z, at, size)
        c = Image.new("RGBA", size); c.paste(f.crop(b), (x, y)); out.append(c)
    return out
def save(fr, d):
    os.makedirs(d, exist_ok=True)
    for f in glob.glob(d + "/frame_*.png"): os.remove(f)
    for i, f in enumerate(fr): f.save(f"{d}/frame_{i:03d}.png")
def remap(im, test, to, box=None):
    A = np.asarray(im).copy(); r, g, b, a = [A[..., i].astype(int) for i in range(4)]; m = test(r, g, b) & (a > 0)
    if box: k = np.zeros_like(m); k[box[1]:box[3], box[0]:box[2]] = True; m &= k
    A[m] = to; return Image.fromarray(A)
DIR = {"se": "south-east", "s": "south", "n": "north"}; SUF = {"se": "", "s": "_front", "n": "_back"}; WALK = {"se": "walk", "s": "front", "n": "back"}
def game(foe, set_):
    p = f"{HERE}/game/{foe}.json"; M = json.load(open(p))
    if "base" in set_: M["base"] = set_.pop("base")
    M["clips"].update(set_); json.dump(M, open(p, "w"), indent=1); print(foe, json.dumps(set_))

def plant(fr):   # from behind, the roll slid the banner 3 px as he let go and his body the other way: the walk's own banner stands planted, and he keeps his feet
    F = [np.asarray(f).copy() for f in fr]; H, W = F[0].shape[:2]; Y, X = np.mgrid[:H, :W]
    B = np.where(((F[0][..., 3] > 0) & (((Y < 67) & (X < 53) | (Y < 62) & (X < 57)) | (Y >= 67) & (X < 49) | (Y >= 129) & (X < 52)))[..., None], F[0], 0)
    for y in range(95, 105): B[y] = 0; B[y, 45:49] = F[0][93, 45:49]   # the pole where his fist was
    sole = lambda a: a[134:, 53:, 3] > 0; out = []
    for k, a in enumerate(F):
        if k < 3: out.append(fr[0]); continue
        if k > 8: continue   # (only the raise is played, forwards and backwards)
        a = a.copy(); L = np.where(np.arange(H) < min(BELL[k]), 54, np.where(np.arange(H) < 129, 46, 52)); last = 0
        for y in range(min(BELL[k]), max(BELL[k]) + 1): last = BELL[k].get(y, last); L[y] = last
        a[X < L[:, None]] = 0; a = np.asarray(clean(Image.fromarray(a), 60))   # the roll's own banner off, up to the horn's left edge
        score = lambda d: (np.roll(sole(a), d, 1) & sole(F[0])).sum() - (np.roll(sole(a), d, 1) & ~sole(F[0])).sum()
        d = max(range(-7, 8), key=score); im = Image.fromarray(B.copy()); body = Image.new("RGBA", im.size); body.paste(Image.fromarray(a), (d, 0)); im.alpha_composite(body); out.append(im); print("plant", k, d)
    return out

# the left edge of the brass horn in each raise frame, row: x (a row left out keeps the one above)
BELL = {3: {68: 43, 69: 42, 70: 41, 71: 40, 84: 41, 85: 43, 86: 45, 87: 46}, 4: {59: 44, 62: 43, 63: 42, 64: 41, 67: 40, 76: 41, 77: 44, 78: 46, 79: 47, 80: 48},
        5: {56: 49, 57: 48, 58: 47, 59: 46, 61: 45, 63: 44, 64: 43, 71: 44, 72: 45, 73: 46, 74: 48}, 6: {53: 53, 54: 52, 55: 51, 56: 50, 57: 48, 58: 47, 60: 46, 63: 45, 67: 46, 69: 48, 70: 50},
        7: {53: 55, 54: 54, 55: 52, 56: 51, 57: 49, 60: 48, 62: 47, 68: 48, 69: 49, 70: 50}, 8: {53: 52, 55: 51, 56: 50, 57: 49, 59: 48, 61: 47, 63: 46, 67: 47, 68: 48, 69: 49, 70: 50}}

def warchief():
    B = f"{HERE}/frames/hobgoblin-big"; out = {"base": "art/hordes/greenwood/frames/hobgoblin-big"}
    P = {"se": (40, 40), "s": (32, 40), "n": (28, 40)}; SZ = {"se": (184, 168), "s": (176, 168), "n": (184, 168)}
    key = {k: Image.open(f"{R}/wc/{k}.png").convert("RGBA") for k in ("r_se", "k_se", "r_s", "k_s", "r_n", "kn1")}
    def put(v, d, n, k):   # a roll whose frame 0 is key k, laid by the rest pose's corner
        fr = [hard(f) for f in roll(d, n)]; z = fr[0].getbbox(); kb, rb = key[k].getbbox(), key["r_" + v].getbbox()
        return [clean(f) for f in lay(fr, z, (P[v][0] + kb[0] - rb[0], P[v][1] + kb[1] - rb[1]), SZ[v])]
    A = {}
    for v in ("se", "s", "n"):
        w = put(v, "wc/H2", "b-walk-" + v, "r_" + v)[:8]; save(w, f"{B}/walk/{DIR[v]}")
        ox, _ = anchor(w, "cycle" if v == "se" else "mass"); oy = int(np.median([f.getbbox()[3] for f in w])); A[v] = (round(float(ox), 1), oy)
        out[WALK[v]] = {"dir": f"walk/{DIR[v]}", "ms": 1000, "ox": A[v][0], "oy": oy}
    at = put("se", "wc/H2", "b-atk", "r_se"); at = [at[i] for i in (0, 1, 2, 3, 5, 6, 7, 8, 9, 10)]
    for i, bx in ((4, [(108, 100, 114, 122), (117, 100, 126, 130), (136, 100, 184, 168), (128, 133, 184, 168), (112, 139, 184, 168)]), (5, [(110, 138, 125, 168), (110, 140, 184, 168)]), (6, [(115, 135, 184, 168)])):
        for b in bx: at[i].paste((0, 0, 0, 0), b)   # stones and flecks PixelLab painted under the blow
    at = [clean(f) for f in at]; save(at, f"{B}/attack/south-east"); out["attack"] = {"dir": "attack/south-east", "ms": 900, "ox": A["se"][0], "oy": A["se"][1]}
    rest = lambda v: put(v, "wc/H2", "b-walk-" + v, "r_" + v)[0]
    st = {"se": put("se", "wc/H2", "b-horn", "r_se"), "s": put("s", "wc/H6", "hs-s-a", "r_s")[:8] + put("s", "wc/H6", "hs-s-c", "k_s"), "n": put("n", "wc/H5", "hs-n-a", "r_n")[:8] + put("n", "wc/H5", "hs-n-c", "kn1")}
    a, b, c = put("se", "wc/H4", "hw-se-a", "r_se"), put("se", "wc/H4", "hw-se-b2", "k_se"), put("se", "wc/H4", "hw-se-c", "k_se")
    st["n"] = plant(st["n"])
    for v in st: st[v] = [st[v][i] for i in ((0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 8, 7, 6, 5, 4, 1 if v != "n" else 3, 0))]   # the held blow: two frames in turn; he lowers it as he raised it, backwards
    mv = {"se": a[:3] + b[:7] + [c[2], c[3], rest("se")]}
    a, b, c = put("s", "wc/H4", "hw-s-a", "r_s"), put("s", "wc/H4", "hw-s-b2", "k_s"), put("s", "wc/H4", "hw-s-c", "k_s")
    r = rest("s"); mv["s"] = [r, c[3], c[2], c[1]] + b[5:9] + [c[1], c[2], c[3], r]   # three steps (left, right, left) in 1700 ms: his walk's own pace
    a, b, c = put("n", "wc/H5", "hx-n-a", "r_n"), put("n", "wc/H5", "hx-n-b", "kn1"), put("n", "wc/H5", "hx-n-c", "kn1")
    r = rest("n"); mv["n"] = [r, c[3], c[2], c[1]] + b[:5] + [c[2], c[3], r]   # right, left, right
    for v in ("se", "s", "n"):
        for n, fr in (("horn", st[v]), ("hornWalk", mv[v])):
            save(fr, f"{B}/{n}/{DIR[v]}")
            if n == "hornWalk": continue   # drawn, kept in art/, not in the game: he stops to plant the banner and blow (owner, 2026-12-24)
            out[n + SUF[v]] = {"dir": f"{n}/{DIR[v]}", "ms": 1700, "ox": A[v][0], "oy": A[v][1]}
    # one set of flat tones for every clip (the rolls drift a shade apart from one another): the 78 commonest tones a step apart
    fs = sorted(glob.glob(B + "/[wah]*/*/frame_*.png")); px = np.concatenate([a[a[..., 3] > 0][:, :3] for a in (np.asarray(Image.open(f)) for f in fs)])
    u, n = np.unique(px, axis=0, return_counts=True); u = u[np.argsort(-n)].astype(int); pal = []
    for t in (34, 28, 23, 19, 16):   # far-apart tones first, so the olive skin and the gold both keep their own
        for c in u:
            if len(pal) < 78 and all(abs(c - q).sum() >= t for q in pal): pal.append(c)
    pal = np.array(pal)
    for f in fs:
        a = np.asarray(Image.open(f)).copy(); m = a[..., 3] > 0; c = a[m][:, :3].astype(int); a[m, :3] = pal[np.abs(c[:, None] - pal[None]).sum(-1).argmin(1)]; Image.fromarray(a).save(f)
    game("hobgoblin", out)

def onwalk(foe, v, clips, mode, pad, ms):   # clips {name: frames with their own frame 0 = the walk's frame 0}
    B = f"{HERE}/frames/{foe}"; w = load(f"{B}/walk/{DIR[v]}"); ox, oy = anchor(w, mode); z = w[0].getbbox(); W, H = w[0].size; out = {}
    for n, fr in clips.items():
        fr = lay(fr, fr[0].getbbox(), (z[0] + pad[0], z[1] + pad[1]), (W + 2 * pad[0], H + pad[1] + 4)); save(fr, f"{B}/{n}/{DIR[v]}")
        out[n + SUF[v]] = {"dir": f"{n}/{DIR[v]}", "ms": ms, "ox": round(float(ox) + pad[0], 1), "oy": int(oy) + pad[1]}
    return out

def shaman():
    G = f"{HERE}/frames/shaman"; out = {}; TEAL = (62, 141, 139, 255)
    def fix(f, v):
        f = remap(hard(f), lambda r, g, b: (b > 225) & (g > 190) & (r < 120), TEAL)          # the painted glow on the orb back to its own teal
        f = remap(f, lambda r, g, b: (r > 200) & (g > 230) & (b > 230), (111, 206, 196, 255), (48, 20, 62, 40)) if v == "s" else f
        return f
    for v in ("se", "s", "n"):
        w = load(f"{G}/walk/{DIR[v]}"); z = w[0].getbbox()
        if v == "se": up = load(f"{G}/chant/south-east"); up = [clean(f) for f in up]
        else:
            c = roll("cast/S", "chant-" + v); c = lay([fix(f, v) for f in c], hard(c[0]).getbbox(), z, (80, 80)); c = [clean(f) for f in c]
            if v == "s": c = [c[0]] + [eyes(f) for f in c[1:7]] + c[7:]
            up = [c[i] for i in ((0, 1, 6, 5, 4, 5, 5, 6, 7, 8) if v == "s" else (0, 1, 6, 5, 5, 6, 5, 6, 7, 8))]
            out.update(onwalk("shaman", v, {"chant": up}, "mass", (8, 8), 1100))
        # on the move: the walk from the hem down, the chant above it; two whole strides (12 steps of the 6-frame walk + its first frame again)
        cut = {"se": 56, "s": 54, "n": 54}[v]; staff = {"se": lambda x: x >= 49, "s": lambda x: x >= 49, "n": lambda x: x <= 26}[v]; mv = []
        for i in range(13):
            u = up[round(i * (len(up) - 1) / 12)]; k = w[i % 6]; dy = k.getbbox()[1] - w[0].getbbox()[1]; dy = max(-1, min(1, dy))
            im = Image.new("RGBA", u.size); im.paste(u, (0, dy)); im = im.copy()
            if v != "se":   # the cast's own gold hem, a row or two higher than the walk's: robe instead, so there is only one
                for y in range(cut + dy - 4, cut + dy):
                    for x in range(im.width):
                        r, g, b, a = im.getpixel((x, y))
                        if a and not staff(x) and r > 150 and g > 90 and b < 90: im.putpixel((x, y), im.getpixel((x, y - 1)))
            for y in range(cut + (dy if dy > 0 else 0), im.height):
                for x in range(im.width):
                    if not staff(x): im.putpixel((x, y), k.getpixel((x, y)))
            mv.append(clean(im))
        out.update(onwalk("shaman", v, {"chantWalk": mv}, "cycle" if v == "se" else "mass", (8, 8), 1100))
    game("shaman", out)
def eyes(f):   # PixelLab whited out his eyes as he shouts: his own red again
    return remap(f, lambda r, g, b: (r > 200) & (g > 185) & (b > 140), (178, 58, 58, 255), (28, 28, 45, 34))

def necro():
    out = {}
    for v in ("se", "s", "n"):
        def fix(f):
            f = clean(hard(f)); h = f.getbbox()
            return remap(remap(f, lambda r, g, b: (r > 150) & (g > 70) & (g < 130) & (b < 80), (214, 201, 178, 255)), lambda r, g, b: (r > 110) & (r <= 150) & (g > 45) & (g < 75) & (b < 50), (150, 130, 110, 255)) if v == "n" else f
        c = {"raiseWalk": [fix(f) for f in roll("cast/N2", "raisewalk-" + v)]}
        if v != "se": c["raise"] = [fix(f) for f in roll("cast/N2", "raise-" + v)]
        out.update(onwalk("necro", v, c, "cycle" if v == "se" else "mass", (30, 50), 1100))
    game("necro", out)
warchief(); shaman(); necro()   # then copy redo/warchief-horn-back/a over horn/north: his horn from behind, PixelLab's
