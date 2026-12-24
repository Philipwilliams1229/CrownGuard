"""Huscarl SE walk frames 0-4: the haft has no head (frames 5-7 show it). Stamp a small bearded steel axe head (9x9, drawn by script, the
same shape and steel tones as fix-huscarl.py's) on the haft's low tip so he carries the axe in every frame. The tip = the lowest
wood-brown pixel of the converted haft. Mirrored when the haft runs down-left. usage: <dir with recoloured frames> frames..."""
import sys
from PIL import Image
d=sys.argv[1]; idx=[int(a) for a in sys.argv[2:]]
o=(9,5,16,255); a=(145,135,128,255); b=(118,113,108,255); c=(225,218,210,255); e=(248,239,228,255)
pal={'o':o,'a':a,'b':b,'c':c,'e':e}
shape=[".ooooooo.","oaaaaaceo","oabbbaceo","oabbbbceo",".oabbbceo","..oabbceo","...oabceo","....oaeo.",".....oo.."]
WOOD={(200,133,60),(164,97,38),(137,80,39)}
for k in idx:
    f=f'{d}/frame_{k:03d}.png'; im=Image.open(f).convert('RGBA'); p=im.load()
    wood=[(x,y) for y in range(56,im.height) for x in range(36,im.width) if p[x,y][:3] in WOOD and p[x,y][3]]
    hand=min(wood,key=lambda q:(q[1],q[0]))
    comp={hand}; st=[hand]
    while st:                       # the haft = wood pixels connected to the one at the hand (gaps of 1 px allowed)
        cx,cy=st.pop()
        for q in wood:
            if q not in comp and abs(q[0]-cx)<=2 and abs(q[1]-cy)<=2: comp.add(q); st.append(q)
    tip=max([q for q in wood if q[0]>=46],key=lambda q:q[0]+q[1])
    for j,row in enumerate(shape):
        for i,ch in enumerate(row):
            if ch=='.': continue
            x=tip[0]-1+i; y=tip[1]-1+j
            if 0<=x<im.width and 0<=y<im.height: p[x,y]=pal[ch]
    print(k,'hand',hand,'tip',tip,len(comp))
    im.save(f)
