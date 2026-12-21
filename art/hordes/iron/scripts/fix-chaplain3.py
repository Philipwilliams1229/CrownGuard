# fix-chaplain3.py: chaplain-A-raw.png (v2) from pass1/chaplain-A-small.png. Gold ON the mitre only: its rim band (row 10) and a thin edge
# up the left and right of the outline; the face / brow rows 11+ untouched. Lantern frame dark brass, windows lightest warm yellow.
# Chasuble brass trim -> gold by POSITION (right column, left column below the hand, hem). Then army.py goldsat=0.6.
import os, colorsys
from PIL import Image
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
im=Image.open(H+'/pass1/chaplain-A-small.png').convert('RGBA'); px=im.load()
GOLD=[(0x7f,0x46,0x28),(0xa0,0x5a,0x2e),(0xb9,0x6d,0x37),(0xcc,0x7e,0x3f),(0xde,0x8a,0x2b),(0xf4,0xbc,0x7c)]
def lum(p): return (0.299*p[0]+0.587*p[1]+0.114*p[2])/255
def hsv(p): return colorsys.rgb_to_hsv(*[x/255 for x in p[:3]])
def navy(p): return p[3]==0 or lum(p)<0.1
# mitre rim band: row 10, x 21..28
for x in range(21,29):
    if not navy(px[x,10]): px[x,10]=GOLD[3]+(255,) if lum(px[x,10])<0.7 else GOLD[4]+(255,)
# thin edge: first lit pixel inside the outline on each side, rows 3..9
for y in range(3,10):
    xs=[x for x in range(19,32) if not navy(px[x,y])]
    if xs:
        for x in (xs[0],xs[-1]): px[x,y]=GOLD[2]+(255,)
for x in range(21,26):
    if not navy(px[x,3]): px[x,3]=GOLD[4]+(255,)
# lantern: frame dark brass, windows lightest warm yellow
for y in range(32,47):
    for x in range(33,42):
        p=px[x,y]
        if p[3]==0 or navy(p): continue
        l=lum(p)
        if l>=0.62: px[x,y]=(255,226,130,255) if l>0.8 else (250,200,100,255)
        else: px[x,y]=GOLD[1+min(2,int(l/0.3*3))]+(255,)
# chasuble trim by position
def trim(p):
    h,s,v=hsv(p); return p[3]>0 and 0.04<h<0.14 and s>0.3 and v>0.35
for y in range(18,47):
    for x in range(21,36):
        ok=(31<=x<=35) or (y>=33 and 21<=x<=26) or y>=42
        if ok and trim(px[x,y]): px[x,y]=GOLD[min(4,int(lum(px[x,y])*6))]+(255,)
im.save(H+'/pass2/chaplain-A-raw.png')
