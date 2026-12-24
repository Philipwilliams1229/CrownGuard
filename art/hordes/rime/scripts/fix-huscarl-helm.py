# huscarl-B-fix3: helm crimson -> sea-teal (thrall-A's tunic ramp), helm box only (x27-34, y8-12). Beard untouched.
from PIL import Image
src='art/hordes/rime/pass1/huscarl-B-fix2.png'; out='art/hordes/rime/pass1/huscarl-B-fix3.png'
im=Image.open(src).convert('RGBA'); p=im.load()
ramp=[(23,37,48),(30,51,56),(38,66,70),(46,78,82),(63,103,105),(76,119,119),(94,140,138)]
for y in range(8,13):
    for x in range(27,35):
        r,g,b,a=p[x,y]
        if a and r>g+25 and r>b+25:
            l=(r*.3+g*.5+b*.2)/255
            k=min(len(ramp)-1,int(l*7.5*1.0))
            # lum of 220d12~0.07 -> darkest, c9671f~0.45 -> brightest
            k=max(0,min(6,int((l-0.06)/0.40*6.9)))
            p[x,y]=ramp[k]+(255,)
im.save(out)
a=Image.open(src).convert('RGBA');b=im
n=[(x,y) for y in range(60) for x in range(60) if a.getpixel((x,y))!=b.getpixel((x,y))]
print(len(n),'changed',min(n),max(n), 'outside box:',[c for c in n if not(27<=c[0]<=34 and 8<=c[1]<=12)])
