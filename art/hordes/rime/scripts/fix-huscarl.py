# huscarl-B-fix: stand him 55 (delete rows), turn the cream "blade" below the grip into haft wood, add a bearded axe head.
# usage: python3 -I scripts/fix-huscarl.py [noaxe]
import sys
from PIL import Image
src='art/hordes/rime/pass1/huscarl-B.png'
out='art/hordes/rime/pass1/huscarl-B-fix.png'
im=Image.open(src).convert('RGBA'); W,H=im.size
px=im.load()
# 1. recolour the cream run (original coordinates) to the grip's wood
wood={'hi':(200,133,60,255),'mid':(164,97,38,255),'lo':(137,80,39,255)}
for y in range(42,50):
    for x in range(28,38):
        r,g,b,a=px[x,y]
        if a and r>0x88 and g>0x70 and b>0x55 and r-b<0x50 and r>g>b and not (r>0xe0 and g>0xd0 and b>0xc0 and False):
            lum=(r+g+b)/3
            px[x,y]=wood['hi'] if lum>190 else wood['mid'] if lum>150 else wood['lo']
# 2. delete rows, keep feet where they were
dele={19,29,39,53}
keep=[y for y in range(H) if y not in dele]
new=Image.new('RGBA',(W,H),(0,0,0,0))
off=H-len(keep)
for i,y in enumerate(keep):
    new.paste(im.crop((0,y,W,y+1)),(0,i+off))
# 3. bearded axe head at the haft's lower end (haft end now ~ (36,50))
if 'noaxe' not in sys.argv:
    o=(9,5,16,255); a=(145,135,128,255); b=(118,113,108,255); c=(225,218,210,255); e=(248,239,228,255)
    pal={'o':o,'a':a,'b':b,'c':c,'e':e}
    shape=[
    ".ooooooo.",
    "oaaaaaceo",
    "oabbbaceo",
    "oabbbbceo",
    ".oabbbceo",
    "..oabbceo",
    "...oabceo",
    "....oaeo.",
    ".....oo..",
    ]
    x0,y0=32,48
    for j,row in enumerate(shape):
        for i,ch in enumerate(row):
            if ch!='.': new.putpixel((x0+i,y0+j),pal[ch])
new.save(out)
print(out)
