# fix-chaplain.py: chaplain-A-fix.png from chaplain-A-try1.png: a mace carried low from the near fist, the central brass stole removed,
# a small grey tower on the chest. Also writes chaplain-A-fix-crop.png (upper body, for the PixelLab style image).
import os
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pass1')
src=Image.open(os.path.join(D,'chaplain-A-try1.png')).convert('RGBA')
im=Image.new('RGBA',(64,64),(0,0,0,0)); im.alpha_composite(src); px=im.load()
NAVY=(17,16,26,255)
def tanlike(p): return p[3]>0 and p[0]>=0x80 and p[1]>=0x60 and p[2]<=0x90 and p[0]>p[1]>p[2]
def oxblood(p): return p[3]>0 and 0x50<=p[0]<=0x80 and p[1]<=0x30 and p[2]<=0x40
# 1 erase the central stole (x 28..32, y 26..46) from the neighbouring oxblood columns
orig=im.copy(); o=orig.load()
for y in range(26,47):
    for x in range(28,33):
        if tanlike(o[x,y]):
            for d in (1,2,3,4):
                c=None
                for xx in (x+d,x-d):
                    if 20<=xx<=35 and oxblood(o[xx,y]) and not tanlike(o[xx,y]): c=o[xx,y]; break
                if c: px[x,y]=c; break
# 2 grey tower on the chest, 3x4 with a navy edge, centred at x 30..32
TX,TY=30,26
G=(168,168,178,255); M=(120,120,132,255); K=(78,78,90,255)
tower=[ "G.G","GMG","GMM","GKK" ]
for j in range(-1,5):
    for i in range(-1,4): px[TX+i,TY+j]=NAVY if True else 0
for j,row in enumerate(tower):
    for i,ch in enumerate(row):
        px[TX+i,TY+j]={'G':G,'M':M,'K':K,'.':NAVY}[ch]
# 3 the mace: fist ~ (23,37); shaft down-left to (17,46); flanged head 7x7 centred (15,49)
IRON=(70,68,80,255); HI=(112,110,124,255)
x0,y0,x1,y1=23,39,17,46
n=8
pts=[(round(x0+(x1-x0)*t/n),round(y0+(y1-y0)*t/n)) for t in range(n+1)]
for (x,y) in pts:
    for dx in (-2,1+0): 
        pass
for (x,y) in pts:
    for dx,dy in ((-1,0),(2,0),(0,-1),(0,1),(1,1),(1,-1),(-1,1)):
        if px[x+dx,y+dy][3]==0 or True:
            if (x+dx,y+dy) not in pts and (x+dx+1,y+dy) not in pts: px[x+dx,y+dy]=NAVY
for (x,y) in pts:
    px[x,y]=IRON; px[x+1,y]=HI
CX,CY=15,49
for j in range(-3,4):
    for i in range(-3,4):
        d2=i*i+j*j
        if d2<=5:
            c=M
            if i+j<=-1: c=HI
            if i+j>=2: c=K
            px[CX+i,CY+j]=c
        elif abs(i)<=2 and abs(j)<=2 or (abs(i)==3 and j==0) or (abs(j)==3 and i==0):
            px[CX+i,CY+j]=NAVY
for (i,j) in ((0,-3),(0,3),(-3,0),(3,0),(-2,-2),(2,-2),(-2,2),(2,2)):   # flange tips
    px[CX+i,CY+j]=IRON
px[CX-1,CY-1]=(236,236,244,255)
im.save(os.path.join(D,'chaplain-A-fix.png'))
im.crop((14,0,52,50)).save(os.path.join(D,'chaplain-A-fix-crop.png'))
