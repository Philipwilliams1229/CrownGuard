# pal.py troll|orc in.png out.png ... : put a crisp frame onto the foe's own hard ramps (hue class first, then nearest)
import sys, colorsys
from PIL import Image
P={"troll":dict(skin="3f3f31 54523b 6f6d4c 898760 a5a17a",hair="131325 1b1c2f 27324c 3a4a6b 50658c",brown="372727 49312b 5d3f30 76513a",bone="cbc59f f8f5e0",eye="ebe21b"),
 "orc":dict(skin="33362e 4a5230 5f6735 7a813e 899044 9ea44d",dark="1d1e24 28282d 3e3d42",brown="3a2d2a 4d332b 643e30 834f37 9f623f",fur="8c6e5e ac9581 c4ac97 dac6b2 f4e8db",steel="535256 666569 7e7f86 a5a7ae d6d7db fdfcfc",gold="bb824e deab6a",eye="f2a81c")}
def cls(foe,r,g,b):
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255);h*=360
    if foe=="troll":
        if s>.6 and v>.6 and 45<h<70: return "eye"
        if v<.13: return "hair"
        if 180<h<300 and s>.12: return "hair"
        if (h<35 or h>300) and s>.15: return "brown"
        if v>.74: return "bone"
        if v<.2: return "hair"
        return "skin"
    if s>.75 and v>.7 and 20<h<65: return "eye"
    if v<.18: return "dark"
    if 50<h<130 and s>.2: return "skin"
    if s<.12 and v>.92 and h<70 and s>.03: return "fur"
    if s<.12 or 180<h<300: return "steel" if v>.3 else "dark"
    if s>.42 and v>.72 and 20<h<55: return "gold"
    if s>.38 or v<.42: return "brown"
    return "fur"
def rgb(x): return tuple(int(x[i:i+2],16) for i in(0,2,4))
def fix(foe,im):
    im=im.convert("RGBA"); c={}
    px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a<128: px[x,y]=(0,0,0,0); continue
            k=(r,g,b)
            if k not in c:
                L=lambda t:.3*t[0]+.59*t[1]+.11*t[2]
                c[k]=min((rgb(t) for t in P[foe][cls(foe,*k)].split()),key=lambda t:abs(L(t)-L(k)))
            px[x,y]=c[k]+(255,)
    return im
if __name__=="__main__":
    f=sys.argv[1]
    for i in range(2,len(sys.argv),2): fix(f,Image.open(sys.argv[i])).save(sys.argv[i+1])
