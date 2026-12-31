"""PixelLab's winding frames put together for the game: a stand that never moves, the crank turning in a ring of four with no bolt
(`wind`), then the bolt sliding home (`load`, its last frame the loaded picture)."""
from PIL import Image
import os,sys,json
OUT=sys.argv[1]
AIMS=('level','up','down'); N=(0,0,0,0)
cell=lambda s,a,k:Image.open(f'cells/{s}_{a}_{k}.png').convert('RGBA')
fr=lambda n,i:hard(Image.open(f'out/{n}/{i}.png').convert('RGBA'))
def hard(im): a=im.split()[3].point(lambda v:255 if v>127 else 0); im=im.copy(); im.putalpha(a); b=Image.new('RGBA',im.size); b.paste(im,(0,0),a); return b
def big(im):
    """only what hangs together with the machine (its one large piece)"""
    W,H=im.size; P=im.load(); seen=set(); best=[]
    for y in range(H):
        for x in range(W):
            if (x,y) in seen or not P[x,y][3]: continue
            st=[(x,y)]; seen.add((x,y)); c=[]
            while st:
                a,b=st.pop(); c.append((a,b))
                for dx in(-1,0,1):
                    for dy in(-1,0,1):
                        q=(a+dx,b+dy)
                        if 0<=q[0]<W and 0<=q[1]<H and q not in seen and P[q][3]: seen.add(q); st.append(q)
            if len(c)>len(best): best=c
    o=Image.new('RGBA',im.size)
    for q in best: o.putpixel(q,P[q])
    return o
# the crank's own part of the picture, right of x and between two rows
ZONE={'level':(47,8,68,46),'up':(44,24,68,56),'down':(43,4,68,34)}
WIND={(a,k):[(f'w_{a}_{k}',i) for i in (1,2,3)] for a in AIMS for k in range(3)}
WIND['down',0]=WIND['down',2]=WIND['down',1]=[('w_down_1',1),('w_down_1',2),('w_down_2',3)]
LOAD={('level',0):('x_level_0_9',(3,4,5,6,7)),('level',1):('w_level_1',(4,5,6,7)),('level',2):('w_level_2',(4,5,6,7)),('up',0):('w_up_0',(4,5,6,7)),('up',1):('w_up_1',(4,5,6,7)),('up',2):('x_up_2_9',(3,4,5,6,7)),
      ('down',0):('x_down_0_9',(3,4,5,6,7)),('down',1):('w_down_1',(4,5,6,7)),('down',2):('x_down_2_9',(3,4,5,6,7))}
def stand(im,ref):
    """the round foot is the level picture's in every frame"""
    im.paste(ref.crop((20,54,60,72)),(20,54)); return im
for k in range(3):
    ref=cell('L','level',k)
    for a in AIMS:
        F=big(stand(cell('F',a,1 if (a,k)==('down',0) else k),ref)); z=ZONE[a]; d=f'{OUT}/{k+1}'
        wind=[F]
        for n,i in WIND[a,k]:
            o=F.copy(); src=fr(n,i); c=src.crop(z)
            if a=='down' and k==2 or a=='up' and k==2:       # the reel stays the still's
                pass
            if a=='level': # keep the banner / reel under the crank from the still, only add what the crank covers
                pass
            o.paste(c,z[:2]); wind.append(big(stand(o,ref)))
        load=[big(stand(fr(LOAD[a,k][0],i),ref)) for i in LOAD[a,k][1]]+[big(stand(cell('L',a,k),ref))]
        for nm,fs in (('wind',wind),('load',load)):
            p=f'{d}/{nm}_{a}'; os.makedirs(p,exist_ok=True)
            for f in os.listdir(p): os.remove(f'{p}/{f}')
            for i,im in enumerate(fs): im.save(f'{p}/frame_{i:03d}.png')
