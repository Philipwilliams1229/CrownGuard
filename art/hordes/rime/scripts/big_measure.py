"""Measure a picture: bbox, and per-row opaque width for the top rows (to find where horns / antlers end
and the head begins). Usage: python3 big_measure.py <png> [toprows]"""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA"); a = im.split()[3]
b = im.getbbox(); n = int(sys.argv[2]) if len(sys.argv) > 2 else 18
print(sys.argv[1], im.size, "bbox", b, "w", b[2]-b[0], "h", b[3]-b[1])
W, H = im.size
for y in range(b[1], b[1]+n):
    xs = [x for x in range(W) if a.getpixel((x, y)) > 0]
    runs = []; 
    for x in xs:
        if runs and x == runs[-1][1]+1: runs[-1][1] = x
        else: runs.append([x, x])
    print(y, "rows from bottom", b[3]-y, "runs", [(r[0], r[1]-r[0]+1) for r in runs])
