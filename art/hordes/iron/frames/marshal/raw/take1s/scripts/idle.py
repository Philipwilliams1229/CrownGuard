from finish import *
gen=[base(f) for f in load('ch/Idle/animations/idle-side-a/south')]
s=STILL; r=[]
body=s.copy(); b=body.load()
for y in range(0,142):                      # the banner and pole come from banner()
    for x in range(0,104 if y>=124 else 256):
        if y<124 or (y<138 and x<103): b[x,y]=(0,0,0,0)
for y in range(166,214):
    for x in range(80,101):
        if b[x,y][3] and kind(b[x,y])=='r': b[x,y]=(0,0,0,0)
for _ in range(2):
    for y in range(166,214):
        for x in range(80,97):
            if b[x,y][3] and lum(b[x,y])<25 and not any(b[x+a,y+c][3] and lum(b[x+a,y+c])>=40 for a,c in N8): b[x,y]=(0,0,0,0)
RISE=[0,0,1,2,2,2,1,0]; MACE=[0,0,0,1,1,1,1,0]
def warp(src,up):
    """chest up by `up`, belly by half: one row repeated at the belt and one at the ribs"""
    o=Image.new('RGBA',(256,256)); q=o.load(); p=src.load()
    for y in range(256):
        for x in range(256):
            arm=x<=102
            if arm: sy=y+up if y<206 else y                 # near arm, fist and mace ride as one piece
            else:
                k=min(up,1) if y>=164-up and y<178 else up if y<164 else 0
                sy=y+k
            q[x,y]=p[x,min(255,sy)]
    return o
for i in range(8):
    up=RISE[i]
    im=warp(body,up); p=im.load()
    # near arm patch: where the mace rode up over the leg restore the still's leg
    for y in range(206-up,222):
        for x in range(84,103):
            pass
    lay=Image.new('RGBA',(256,256)); l=lay.load(); sw=.5+.5*math.sin(i*math.pi/4-1.2)
    for y in range(152,214):
        t=(y-152)/56; e=round(97-(8+9*sw)*t**1.4)
        for x in range(e,104):
            k=x-e
            if y>210-round(1.5*sw)-k*0.45: 
                if l[x,y-1][3] and lum(l[x,y-1])>10: l[x,y]=(5,5,5,255)
                continue
            l[x,y]=(5,5,5,255) if k==0 else (0xb9,0x18,0x26,255) if k<=3 else (0x8d,0x07,0x18,255) if k<=5 else (0x65,0x0b,0x19,255)
    o=shift(banner('side',i*math.pi/4),0,-up); o.alpha_composite(lay); o.alpha_composite(im)
    r.append(despeck(o,8)); print(i,o.getbbox())
save(r,'out/idle/south-east'); view([f.crop((74,76,136,224)) for f in r],4,'i.png')
