from PIL import Image, ImageDraw
F="/home/user/CrownGuard/art/hordes/greenwood/frames/troll-big"; import os
os.makedirs("walk",exist_ok=True)
Y=(255,214,64,255)
foot=Image.open("raised.png")
D={2:(-2,0),3:(-4,0),4:(-5,-2),5:(-5,-2),6:(-3,-3)}
# lower edge of hand / club: points (x,y), pixels strictly below it are leg
L={2:[(48,114),(61,114),(64,112),(80,118),(88,121)],3:[(48,113),(65,113),(67,112),(88,115)],4:[(48,113),(63,113),(66,111),(72,111),(75,112),(88,114)],5:[(48,113),(64,113),(67,111),(74,111),(88,114)],6:[(48,113),(62,113),(64,111),(80,117),(88,119)]}
def edge(p,x):
    for (a,b),(c,d) in zip(p,p[1:]):
        if a<=x<=c: return b+(d-b)*(x-a)/max(1,c-a)
    return 999
for i in range(8):
    im=Image.open(F+"/orig/walk/south-east/frame_00%d.png"%i).convert("RGBA")
    old=Image.open(F+"/walk/south-east/frame_00%d.png"%i).convert("RGBA")
    d=[(x,y) for y in range(160) for x in range(160) if im.getpixel((x,y))!=old.getpixel((x,y))]
    x,y=d[0]
    # the dark brow crease 2-4 px below: eye goes right under it
    px=[(sum(im.getpixel((xx,yy))[:3])+sum(im.getpixel((xx+1,yy))[:3]),yy,xx) for yy in range(y+2,y+5) for xx in (x-2,)]
    _,cy,ex=min(px); im.putpixel((ex,cy+1),Y); im.putpixel((ex+1,cy+1),Y)
    print(i,(x,y),(ex,cy+1))
    if i in D:
        dx,dy=D[i]
        for x in range(48,84):
            e=round(edge(L[i],x))
            for y in range(e+1,131):
                s=foot.getpixel((x-dx,y-dy)); im.putpixel((x,y),s if s[3] else (0,0,0,0))
    im.save("walk/frame_00%d.png"%i)
