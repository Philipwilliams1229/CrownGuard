#!/usr/bin/env python3
# Compare a hero-style render with the owner's knight reference at its native pixel grid.
#   python3 scripts/hero-ref-compare.py tag=aldric_r9a [out=.shots/hs_aldric_r9a_cmp.png]
# Prints the reference's and the figure's size, the silhouette overlap (IoU, feet and centre aligned), the mean
# brightness and the share of dark-line pixels; writes reference | figure | overlap map side by side at x10.
import sys, json
from PIL import Image
import numpy as np
q = dict(a.split("=") for a in sys.argv[1:])
tag = q["tag"]; root = __file__.rsplit("/scripts/", 1)[0]
ref = np.asarray(Image.open(root + "/art/briefs/ref/hero-style-ref3-native.png").convert("RGB")).astype(int)
_clips = json.load(open(f"{root}/.shots/hs_{tag}_meta.json"))["clips"]
_clip = next(c for c in ("idle", "stand", *_clips) if c in _clips)   # a walk-only file has no idle
meta = _clips[_clip]
fig = np.asarray(Image.open(f"{root}/.shots/hs_{tag}_{_clip}.png").convert("RGBA")).astype(int)[:, : meta["w"]]
rm = ref.sum(2) < 690; fm = fig[:, :, 3] > 40
def box(m):
    ys, xs = np.where(m); return ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
def lum(c): return (0.3 * c[..., 0] + 0.59 * c[..., 1] + 0.11 * c[..., 2])
rb, fb = box(rm), box(fm)
H = max(rb[1] - rb[0], fb[1] - fb[0]) + 2; W = max(rb[3] - rb[2], fb[3] - fb[2]) + 4
def place(img, m, b, ch):
    o = np.zeros((H, W, ch), int); k = np.zeros((H, W), bool)
    h, w = b[1] - b[0], b[3] - b[2]; y0 = H - 1 - h; x0 = (W - w) // 2
    o[y0:y0 + h, x0:x0 + w] = img[b[0]:b[1], b[2]:b[3], :ch]; k[y0:y0 + h, x0:x0 + w] = m[b[0]:b[1], b[2]:b[3]]
    return o, k
R, RM = place(ref, rm, rb, 3); F, FM = place(fig, fm, fb, 3)
iou = (RM & FM).sum() / max(1, (RM | FM).sum())
def stats(c, m):
    l = lum(c)[m]; return dict(mean_brightness=round(float(l.mean()), 1), dark_line_share=round(float((l < 45).mean()), 3), light_share=round(float((l > 170).mean()), 3))
print("reference", dict(tall=int(rb[1] - rb[0]), wide=int(rb[3] - rb[2])), stats(R, RM))
print("figure   ", dict(tall=int(fb[1] - fb[0]), wide=int(fb[3] - fb[2])), stats(F, FM))
print("silhouette overlap (IoU) %.2f   only-reference px %d   only-figure px %d" % (iou, (RM & ~FM).sum(), (FM & ~RM).sum()))
bg = np.array([58, 60, 64])
def paint(c, m): return np.where(m[..., None], c, bg)
ov = np.zeros((H, W, 3), int) + bg; ov[RM & FM] = (150, 150, 150); ov[RM & ~FM] = (70, 120, 255); ov[FM & ~RM] = (255, 110, 70)
sheet = np.concatenate([paint(R, RM), np.zeros((H, 2, 3), int) + bg, paint(F, FM), np.zeros((H, 2, 3), int) + bg, ov], 1).astype(np.uint8)
out = q.get("out", f"{root}/.shots/hs_{tag}_cmp.png")
Image.fromarray(sheet).resize((sheet.shape[1] * 10, sheet.shape[0] * 10), Image.NEAREST).save(out); print(out, "(reference | figure | overlap: blue = only the reference, orange = only the figure)")
