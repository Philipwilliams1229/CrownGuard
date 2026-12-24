# pl-magister.py: the Aegis Magister's free arm drawn by PixelLab (pixellab-redraw-brief.md). This script only cuts
# the crops and masks, pastes PixelLab's pixels back through the mask, snaps colours and builds the strips.
#   cut, cut2 -> frames/magister/pl/raw/in-*.png, sent to PixelLab (edit_animation fc78e0d7, d492b8e5; inpaint b03db61d, b893752d)
#   build     -> takes A (edit_animation) and B (inpaint); steady -> take C: A with one PixelLab hand a view, moved to every clip
import sys, os, glob
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation as grow, label
R = 'frames/magister/'; RAW = R + 'pl/raw/'; X0, Y0, N = 28, 28, 64
SWING = [2, 1, 0, -1, -1, -1, 0, 1]; DYS = [0, 1, 0, 0, 1, 1, 0, 0]
E8 = np.ones((3, 3), bool)
load = lambda d: [np.array(Image.open(p).convert('RGBA')) for p in sorted(glob.glob(R + d + '/frame_*.png'))]
def walk_mask(k):
    m = np.zeros((112, 112), bool); sw, dy = SWING[k], DYS[k]
    for j in range(17):                       # the arm's own column, a pixel of air round it
        x = 61 + round(sw * max(0, j - 2) / 13); m[48 + dy + j, x - 1:x + 7] = 1
    for j in (17, 18): m[48 + dy + j, 60 + sw:67 + sw] = 1
    m[:, :61] = 0
    return m
def attack_mask(k, today, old):
    d = (today != old).any(-1); m = grow(d, E8, 2 if k > 3 else 1); m[68:] = 0
    return m
EY = dict(south=[0, 1, -1, -1, 0, 1, -1, -1], north=[0, 0, -1, -1, 0, 0, -1, -1]); LIFT = [1, 1, 0, -1, -1, -1, 0, 1]
def end_mask(k, clip):                        # toward us (his arm on screen right) and away (screen left)
    m = np.zeros((112, 112), bool); y = 50 + EY[clip[5:]][k]; e = y + 16 + LIFT[k] + 1
    if clip.endswith('south'): m[y:e, 60:69] = 1
    else: m[y:e, 41:49] = 1; m[y + 9 + LIFT[k]:e, 48] = 0
    return m
def masks(clip):
    if clip in ('walk/south', 'walk/north'): return [end_mask(k, clip) for k in range(8)]
    if clip.startswith('walk'): return [walk_mask(k) for k in range(8)]
    t, o = load(clip), load('old-arm/' + clip); return [attack_mask(k, t[k], o[k]) for k in range(8)]
crop = lambda a: a[Y0:Y0 + N, X0:X0 + N]
def sheet(cells): return np.vstack([np.hstack(cells[i:i + 4]) for i in range(0, len(cells), 4)])
def cut2():
    for clip in ('walk/south', 'walk/north'):
        for k, a in enumerate(load(clip)): Image.fromarray(crop(a)).save(RAW + f'in-{clip[5:]}-{k}.png')
def cut():
    os.makedirs(RAW, exist_ok=True)
    for clip in ('walk/south-east', 'attack/south-east'):
        n = clip.split('/')[0]; f = load(clip)[:8]; m = masks(clip)
        Image.fromarray(sheet([crop(a) for a in f])).save(RAW + f'in-{n}-sheet.png')
        Image.fromarray(np.where(sheet([crop(a) for a in m]), 255, 0).astype('uint8')).convert('RGB').save(RAW + f'in-{n}-mask.png')
        if n == 'walk': g = [np.where(b[..., None], 0, a).astype('uint8') for a, b in zip(f, m)]; Image.fromarray(sheet([crop(a) for a in g])).save(RAW + 'in-walk-blank.png')
        for k, a in enumerate(f): Image.fromarray(crop(a)).save(RAW + f'in-{n}-{k}.png')
def palette():
    c = np.vstack([a[a[..., 3] > 0][:, :3] for d in ('walk/south-east', 'attack/south-east', 'walk/south', 'walk/north') for a in load(d)])
    u, n = np.unique(c, axis=0, return_counts=True); return u[n >= 6].astype(int)
SKIN = np.array([[0xf0, 0xbc, 0x92], [0xdc, 0x9d, 0x7d], [0xb9, 0x6e, 0x55]])
ARM = np.array([[0, 0, 5], [0x1a, 0x1c, 0x26], [0x29, 0x2b, 0x34], [0x36, 0x37, 0x3f], [0xb9, 0x18, 0x26], [0x96, 0x17, 0x24], [0x77, 0x07, 0x1d]])
def snap(a, P, arm=False):
    """arm: only the arm's own colours (three skins, four darks, three reds)"""
    o = np.zeros_like(a); on = a[..., 3] > 127; p = a[on][:, :3].astype(int)
    near = lambda q, C: C[((q[:, None] - C[None]) ** 2 * [3, 4, 2]).sum(-1).argmin(1)]
    if len(p):
        c = near(p, ARM if arm else P)
        if arm: s = (p[:, 0] > 120) & (p[:, 1] > 45); c[s] = near(p[s], SKIN) if s.any() else c[s]
        else:
            s = (p[:, 0] > 150) & (p[:, 1] > 60) & (p[:, 2] > 60) & (p[:, 0] - p[:, 2] > 40)      # a fist's skin, not brass or steel
            if s.any(): c[s] = near(p[s], SKIN)
        if arm: c[p.sum(1) < 75] = ARM[0]
        o[on] = np.c_[c, np.full(len(p), 255)]
    return o
def paste(today, cell, m, P, arm=False):
    """PixelLab's pixels inside the mask, today's everywhere else; then drop specks that touch nothing"""
    full = np.zeros_like(today); full[Y0:Y0 + N, X0:X0 + N] = cell; o = today.copy(); o[m] = snap(full, P, arm)[m]
    lab, n = label(o[..., 3] > 0, E8)
    for i in range(1, n + 1):
        q = lab == i
        if q.sum() < 12 and (q & m).any(): o[q & m] = 0
    return o
def strip(take, clip, after, before):
    n = len(after); z = 4; ys = np.nonzero(np.any([f[..., 3].any(1) for f in after + before], 0))[0]; xs = np.nonzero(np.any([f[..., 3].any(0) for f in after + before], 0))[0]
    a, b, c, d = xs[0] - 2, ys[0] - 2, xs[-1] + 3, ys[-1] + 3; W, H = c - a, d - b
    s = Image.new('RGBA', (W * n, H * 2 + 4), (120, 140, 110, 255))
    for r, fs in enumerate((before, after)):
        for k, f in enumerate(fs): s.alpha_composite(Image.fromarray(f).crop((a, b, c, d)), (k * W, r * (H + 4)))
    os.makedirs('pass7', exist_ok=True); p = f'pass7/magister-{take}-{clip.replace("/", "-")}.png'
    s.convert('RGB').resize((s.width * z, s.height * z), 0).save(p); return p
def write(take, clip, frames, ms):
    t = load(clip); out = list(frames) + t[len(frames):]; d = f'{R}pl/{take}/{clip}'; os.makedirs(d, exist_ok=True)
    for k, f in enumerate(out):
        Image.fromarray(f).save(f'{d}/frame_{k:03d}.png'); diff = (f != t[k]).any(-1)
        assert k >= len(ms) or not (diff & ~ms[k]).any()
    print(strip(take, clip, out, t))
def cells(raw): a = np.array(Image.open(RAW + raw).convert('RGBA')); return [a[r:r + N, c:c + N] for r in range(0, a.shape[0], N) for c in range(0, a.shape[1], N)]
def build():
    P = palette()
    for clip, n in (('walk/south-east', 0), ('attack/south-east', 8)):
        t, m = load(clip), masks(clip); s = clip.split('/')[0]
        A = [np.array(Image.open(RAW + f'a-edit-{n + k:02d}.png').convert('RGBA')) for k in range(8)]
        write('A', clip, [paste(t[k], A[k], m[k], P, n == 0) for k in range(8)], m)
        B = cells(f'b-{s}.png'); write('B', clip, [paste(t[k], B[k], m[k], P, n == 0) for k in range(8)], m)
    for v, n in (('south', 0), ('north', 8)):
        clip = 'walk/' + v; t, m = load(clip), masks(clip)
        write('A', clip, [paste(t[k], np.array(Image.open(RAW + f'a-ends-{n + k:02d}.png').convert('RGBA')), m[k], P, True) for k in range(8)], m)
skin = lambda a: (a[..., 3] > 0) & (a[..., 0] > 170) & (a[..., 1] > 90) & (a[..., 2] > 70)
def one_hand(clip, a, src, cuff):
    """take C: PixelLab's hand and cuff from ONE frame (src) laid on every frame's own PixelLab sleeve"""
    ms = masks(clip); s = a[src]; out = []; side = clip.endswith('east')
    at = lambda k: (SWING[k], DYS[k]) if side else (0, EY[clip[5:]][k] + LIFT[k])
    ys, xs = np.nonzero(ms[src]); y0 = cuff + at(src)[1]; hb = np.zeros(s.shape[:2], bool); hb[y0:] = 1; hb &= ms[src]
    h = hb & grow(skin(s) & hb, E8) & (s[..., 3] > 0); h |= hb & (np.arange(112)[:, None] < y0 + 2) & (s[..., 3] > 0)
    for k, f in enumerate(a):
        dx, dy = at(k)[0] - at(src)[0], at(k)[1] - at(src)[1]; o = f.copy(); y1 = cuff + at(k)[1]
        z = ms[k].copy(); z[:y1] = 0; old = z & skin(f)                       # this frame's own hand comes off
        ring = z & grow(old, E8) & (f[..., :3].sum(-1) < 110); H = np.roll(h, (dy, dx), (0, 1)) & ms[k]
        for y, x in zip(*np.nonzero((old | ring) & ~H)):
            robe = x < 63 if clip.endswith('south') else x > 46 if clip.endswith('north') else x <= 62
            q = o[y + 1:y + 6, x][z[y + 1:y + 6, x] == 0] if robe else []
            o[y, x] = (0x1a, 0x1c, 0x26, 255) if len(q) and q[0][3] else 0
        o[H] = np.roll(s, (dy, dx), (0, 1))[H]; out.append(o)
    return out
def moved(take):
    """the same arm in the other clips: walk frame i's changed pixels, moved (every offset checked against today's frames)"""
    for v in ('south-east', 'south', 'north'):
        w, a = load('walk/' + v), load(f'pl/{take}/walk/{v}'); ch = [(p != q).any(-1) for p, q in zip(w, a)]
        for c in ('ward2', 'wardWalk') + (('attack',) if v == 'south-east' else ()):
            t = load(c + '/' + v); base = load(f'pl/A/attack/{v}') if c == 'attack' else t; out = []; ms = []
            for j, f in enumerate(base):
                i = j % 8 if c == 'wardWalk' else 2; o = f.copy(); m = np.zeros(f.shape[:2], bool)
                if c == 'attack' and j < 8: out.append(o); ms.append((o != t[j]).any(-1)); continue
                dy = 0 if v == 'south-east' else 32 if c == 'wardWalk' else 33
                dx = 0 if v != 'south-east' else -1 if c != 'wardWalk' else 1 if i == 6 else 0
                for y, x in zip(*np.nonzero(ch[i])): o[y + dy, x + dx] = a[i][y, x]; m[y + dy, x + dx] = 1
                out.append(o); ms.append(m)
            write(take, c + '/' + v, out, ms)
def steady():
    for clip, src, cuff in (('walk/south-east', 7, 58), ('walk/south', 5, 59), ('walk/north', 4, 59)):
        write('C', clip, one_hand(clip, load('pl/A/' + clip), src, cuff), masks(clip))
    moved('C')
if __name__ == '__main__': dict(cut=cut, cut2=cut2, build=build, steady=steady)[sys.argv[1]]()
