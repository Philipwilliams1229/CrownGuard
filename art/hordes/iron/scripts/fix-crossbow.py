# fix-crossbow.py: crossbow-A-fix.png = crossbow-A.png with levy-A's face block (6x4) under the kettle hat's brim looking lower right,
# the red scarf dropped two rows to sit at the neck, a stubbled jaw. Re-runnable, reads the original.
import os
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pass1')
x=Image.open(os.path.join(D,'crossbow-A.png')).convert('RGBA'); lv=Image.open(os.path.join(D,'levy-A.png')).convert('RGBA')
o=x.copy(); px=x.load(); op=o.load()
OUT=(0x16,0x14,0x1f,255)
# 1 central scarf (x29..35, y16..21) two rows down
for j in range(16,22):
    for i in range(29,36):
        px[i,j+2]=op[i,j]
# 2 face: levy x36..41, y24..27 -> crossbow x30..35, y15..18; chin / brim outline rows
for j in range(4):
    for i in range(6):
        px[30+i,15+j]=lv.getpixel((36+i,24+j))
for i in range(29,36): px[i,19]=OUT
for j in range(15,20): px[29,j]=OUT
# 3 stubble on the lower cheek row (the levy has a grey beard, he does not)
for i in range(30,36):
    p=px[i,18]
    if p[0]>140 and p[1]>70 and p[2]<140: px[i,18]=(146,100,80,255)
x.save(os.path.join(D,'crossbow-A-fix.png'))
