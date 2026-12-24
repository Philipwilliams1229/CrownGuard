# Wolf-Rider seat: the inpainted lower leg is white fur on a white wolf. Recolour it to leather, ink its edge.
import sys
from PIL import Image
src, wolf, out = sys.argv[1:4]
r=Image.open(src).convert('RGBA'); w=Image.open(wolf).convert('RGBA')
X0,X1,Y0,Y1=30,44,46,57            # the lower leg / boot inside the inpaint mask
RAMP=[(0x3c,0x1d,0x12),(0x46,0x2c,0x24),(0x5c,0x3b,0x2b),(0x6f,0x44,0x23),(0x7f,0x4c,0x2b)]  # dark boot leather, from the picture
NAVY=(0x1e,0x18,0x3f,255)
def leg(x,y):
    return X0<=x<=X1 and Y0<=y<=Y1 and r.getpixel((x,y))!=w.getpixel((x,y)) and r.getpixel((x,y))[3]>0
def teal(p): return p[2]>p[0]+20 and p[1]>p[0]+10
px={}
for y in range(Y0,Y1+1):
    for x in range(X0,X1+1):
        if not leg(x,y): continue
        p=r.getpixel((x,y))
        if teal(p): continue                      # saddle cloth stays
        mx,mn=max(p[:3]),min(p[:3]); lum=sum(p[:3])/3
        edge=any(not leg(x+dx,y+dy) and sum(r.getpixel((x+dx,y+dy))[:3])>450 for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))
        if mx-mn<40 and lum>110:                  # white / grey fur -> leather
            px[(x,y)]= NAVY if (edge and w.getpixel((x,y))[3]>0 and sum(w.getpixel((x,y))[:3])>450) else RAMP[min(4,max(1,int((lum-110)/30)))]+(255,)
for k,v in px.items(): r.putpixel(k,v)
r.save(out); print(len(px),'pixels')
