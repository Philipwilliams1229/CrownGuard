"""Erase loose specks (painted ice / dust bits) from frames: components that do not touch the main figure, joined over gaps up to 2 px.
usage: python3 specks-erase.py <dir> (edits in place; keep originals elsewhere)"""
import sys, glob, os
from PIL import Image
TOL = int(os.environ.get("TOL", "2"))
def comps(m, W, H):
    seen = set(); out = []
    for y in range(H):
        for x in range(W):
            if m[y][x] and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); cur = []
                while st:
                    cx, cy = st.pop(); cur.append((cx, cy))
                    for j in range(cy - TOL, cy + TOL + 1):
                        for i in range(cx - TOL, cx + TOL + 1):
                            if 0 <= i < W and 0 <= j < H and m[j][i] and (i, j) not in seen:
                                seen.add((i, j)); st.append((i, j))
                out.append(cur)
    return out
for f in sorted(glob.glob(sys.argv[1] + '/frame_*.png')):
    im = Image.open(f).convert('RGBA'); p = im.load(); W, H = im.size
    m = [[p[x, y][3] > 0 for x in range(W)] for y in range(H)]
    cs = sorted(comps(m, W, H), key=len, reverse=True); k = 0
    for c in cs[1:]:
        for x, y in c: p[x, y] = (0, 0, 0, 0); k += 1
    im.save(f); print(os.path.basename(f), k, end='; ')
