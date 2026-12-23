from compose import *
for h in ORDER[1:]: 
    t=crop(op(f'today/{h}_1.png')); W,H=164,196; c=turf(W,H); shadow(c,W//2+3,H-19,t.width*.45,max(7,t.width*.11)); c.alpha_composite(t,(W//2-t.width//2,H-14-t.height)); c.save(f'sc/T_{h}.png')
c=turf(164,196); stand(c,ARCH,82,184); c.save('sc/A_archer.png')
# family line-up: every tower B-row behind, heroes, horde
import glob
R='/home/user/CrownGuard/art/'
H5=[crop(op(R+f'heroes/{h}-pixellab/frames/idle/frame_000.png')) for h in ('aldric','wren','osric','hale','ysolde')]
HD=[crop(op(sorted(glob.glob(R+f'hordes/greenwood/frames/{f}/walk/south-east/*.png'))[0])) for f in ('goblin','orc','shaman','necro','troll','hobgoblin','goblin-bare')]
def line(T,C,M,out):
    W,H=1010,560; c=turf(W,H)
    y,x=np.mgrid[0:H,0:W]; a=np.array(c); m=(y>478)&(y<546); a[m]=(200,164,108,255); a[(y==478)|(y==546)]=(140,110,70,255); c=Image.fromarray(a)
    rows=[['archer']+ORDER[1:7],ORDER[7:]]
    for r,hs in enumerate(rows):
        for i,h in enumerate(hs):
            X=80+i*142; Y=206+r*206
            if h=='archer': stand(c,ARCH,X,Y); continue
            t=g(T[h]); shadow(c,X+4,Y-4,t.width*.5,max(8,t.width*.13)); c.alpha_composite(t,(X-t.width//2,Y-t.height))
            for who,dx,dy in C[h]:
                stand(c,g(M[who]),X+dx,Y-dy,sh=dy<8)
    for i,im in enumerate(H5): stand(c,im,150+i*170,470)
    for i,im in enumerate(HD): stand(c,im,80+i*140,536)
    c.save(out)
line(TA,CA,MA,'sc/lineA.png'); line(TB,CB,MB,'sc/lineB.png')
