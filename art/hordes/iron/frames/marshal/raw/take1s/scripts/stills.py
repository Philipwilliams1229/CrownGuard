from kit import *; import headkit as H
G=(0xe2,0x96,0x2e,255);Y=(0xfa,0xc8,0x7d,255);O=(0x6b,0x3a,0x16,255);D=(0x65,0x0b,0x19,255)
TOW="""
YG.GG.GG
YG.GG.GG
YGGGGGGG
oYGGGGGo
.YGGGGG.
.YGooGG.
.YGooGG.
.YGGGGG.
.YGDDGG.
.YGDDGG.
YGGDDGGG""".strip().split("\n")
def tower(im,x,y):
    for j,r in enumerate(TOW):
        for i,k in enumerate(r):
            if k!='.': im.putpixel((x+i,y+j),dict(G=G,Y=Y,o=O,D=D)[k])
def pad(im,dx,dy):
    o=Image.new('RGBA',(256,256)); o.alpha_composite(im,(20+dx,50+dy)); return o
f=ink(snap(Image.open('frontout.png'))); b=ink(snap(Image.open('backout.png')))
p=f.load()
# front: clear old head, old tower
for y in range(70,84):
    for x in range(85,104): p[x,y]=(0,0,0,0) if not(x>=101) else p[x,y]
for y in range(100,117):
    for x in range(83,107):
        if kind(p[x,y])=='g': p[x,y]=(0xb9,0x18,0x26,255) if x<94 else (0x96,0x17,0x24,255)
tower(f,89,102)
f=pad(f,0,2); f.alpha_composite(H.front(),(107,125))
q=b.load()
for y in range(70,87):
    for x in range(96 if y<82 else 92,112): q[x,y]=(0,0,0,0)
near=lambda x,y: any(kind(q[x+a,y+c]) in 'rg' and q[x+a,y+c][3] for a in(-1,0,1) for c in(-1,0,1))
kill=[(x,y) for y in range(68,84) for x in range(70,92) if q[x,y][3] and kind(q[x,y]) in 'sk' and not near(x,y)]
for t in kill+[(x,y) for y in range(68,80) for x in range(70,92) if q[x,y][3] and kind(q[x,y])=='s']: q[t]=(0,0,0,0)
b=pad(b,0,4); b.alpha_composite(H.back(),(113,126))
despeck(f);despeck(b)
f.save('south.png'); b.save('north.png'); STILL.save('se.png')
print(f.getbbox(),b.getbbox(),STILL.getbbox())
if __name__=='__main__': view([STILL.crop((60,76,164,224)),f.crop((60,76,164,224)),b.crop((74,76,178,224))],6,'stills.png')
