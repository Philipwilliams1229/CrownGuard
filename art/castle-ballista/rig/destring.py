"""the painted bowstring lifted off PixelLab's two level pictures: off the body it goes, over the body the pixel beside it carries on"""
from PIL import Image
def hx(s): return {tuple(int(h[i:i+2],16) for i in (0,2,4)) for h in s.split()}
def creamy(p):
    r,g,b=p[:3]; return p[3]>127 and r>125 and r-b<82 and r-g<38 and r-b>18
def run(src,dst,loose):
    im=Image.open(src).convert('RGBA'); o=im.copy()
    for k in range(3):
        X=1+k*69
        S=set()
        for y in range(12,50):
            for x in range(27,55):
                p=im.getpixel((X+x,y))
                if creamy(p):
                    # keep the gold band round the stock's nose, the brown legs and the bolt's own shaft
                    if not loose and x<37: 
                        if y>=36 or x>=29 and y<27 : pass
                        else: continue
                    if not loose and y in(28,29) and x<46: continue
                    S.add((x,y))
        for (x,y) in S:
            on=False
            if loose: body = 26<=y<=36 or 31<=x<=43 and y>36
            else: body = 27<=y<=36 or 33<=x<=43 and y>36
            if body:
                for d in (1,-1,2,-2,3,-3,4,5):
                    q=im.getpixel((X+x+d,y))
                    if (x+d,y) not in S and q[3]>127: o.putpixel((X+x,y),q); on=True; break
            if not on: o.putpixel((X+x,y),(0,0,0,0))
    o.save(dst)
run('g_level.png','L0.png',False); run('out/loose_level/0.png','F0.png',True)
