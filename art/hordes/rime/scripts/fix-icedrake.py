# icedrake-B-fix: erase the painted frost-breath puff in front of the jaws (pale pixels from x>=64 below the snout row 66,
# everything below the jaw from row 72). Run from the repo root: python3 -I art/hordes/rime/scripts/fix-icedrake.py
from PIL import Image
im=Image.open('art/hordes/rime/pass1/icedrake-B.png').convert('RGBA'); px=im.load()
def pale(p): r,g,b,a=p; return a and b>170 and g>150 and r>110
n=0
for y in range(66,84):
    for x in range(56,80):
        if px[x,y][3]==0: continue
        kill = y>=72 or x>=66 or pale(px[x,y]) and x>=64
        if kill and not (y<72 and x<64):
            px[x,y]=(0,0,0,0); n+=1
im.save('art/hordes/rime/pass1/icedrake-B-fix.png'); print(n,'pixels erased')
