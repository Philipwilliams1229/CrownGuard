# attackfix.py file: erase the painted swing streak above the blade in attack frame 4 (x 87-91, y 46-54).
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA"); p = im.load()
for y in range(46, 55):
    for x in range(87, 92): p[x, y] = (0, 0, 0, 0)
im.save(sys.argv[1])
