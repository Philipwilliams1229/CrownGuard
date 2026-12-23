from ground import *
A='ch/Idle/animations/'; old=[Image.open(f'south-before/frame_{i:03d}.png').convert('RGBA') for i in range(15)]
drop=prep(load(A+'gf-drop/south-west')[1]); C=load(A+'gf-cloak/south-west')
p=drop.load()
arm=lambda x,y: (x<=115 and y>=141) or (110<=x<=114 and y<141) or y>=151
for y in range(137,151):
    for x in range(114,125):
        if not arm(x,y) and p[x,y][3]: p[x,y]=(0,0,0,0)          # generated crown and helm out
for y in range(156,164):
    for x in range(109,122):
        if p[x,y][3] and kind(p[x,y])=='s': p[x,y]=(0x14,0x14,0x16,255)   # its chin under the arms
for y in range(194,216):
    for x in range(122,128): p[x,y]=(0,0,0,0)                    # pole ends at his back
fixtower(drop,'front',(108,136))
keep=drop.copy(); drop.alpha_composite(HEAD['front'],(108,135)); q=keep.load()
for y in range(130,165):
    for x in range(104,126):
        if arm(x,y) and q[x,y][3]: p[x,y]=q[x,y]
        elif arm(x,y) and y>=141: p[x,y]=q[x,y]
drop=despeck(ink(drop),30)
def settle(k,box,cut):
    c=capeof(C[k],box,drop=cut)
    return c
body=wipe(prep(FR[15]),[(0,0,256,150),(121,0,256,166)]); body,_=stamp(body,'front',(107,153))
caps=[(1,(66,140,170,178),lambda x,y:(y<148 and 112<=x<=146) or (y<151 and 121<=x<=140)),(3,(66,150,176,186),lambda x,y:y<156),(5,(66,160,176,200),lambda x,y:y<164)]
new=[]
for n,(k,b,cut) in enumerate(caps):
    new.append(despeck(ink(under(body,shift(banner('front',1.3-n*.9,amp=2.5-n*.5),0,28),settle(k,b,cut))),30))
seq=old[:5]+[old[5],drop]+[old[7]]+new+old[11:]
assert len(seq)==15
save(seq,'out/groundbreaker/south')
M='/home/user/CrownGuard/art/hordes/iron/frames/marshal/groundbreaker/south/'
view([f.crop((62,74,168,238)) for f in seq[5:12]],4,'z.png',cols=4)
