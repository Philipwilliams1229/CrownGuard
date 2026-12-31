"""The ballista WITH its crew man, put together for the game: <out folder>. Run where PixelLab's frames are (out/<clip>/<i>.png) and the stills of m5.py (st/).
 wind  the man at the crank, eight frames round (0 = just fired)     load  he lays the bolt in, twelve frames, the last ready     idle  he waits, eight frames
The stand never moves; what moves in `wind` and `idle` was drawn once an aim and is carried onto each look. The string is laid here in `load` and `idle` (always
hauled back, behind his arms); in `wind` it moves, so the game lays it (castleballista.js STR, the same numbers)."""
from PIL import Image
import os,sys
OUT=sys.argv[1]; AIMS=('level','up','down'); Z={'level':55,'up':55,'down':50}; Z2={'level':46,'up':43,'down':42}
STR=dict(level=dict(u=[(29,14),(34,13)],t=(48,26),b=(46,36),l=[(29,45),(34,43)]),up=dict(u=[(39,10),(42,12)],t=(50,32),b=(46,40),l=[(28,43),(29,45)]),down=dict(u=[(21,19),(22,19)],t=(47,25),b=(49,33),l=[(37,49),(37,48)]))
def hard(im): a=im.split()[3].point(lambda v:255 if v>127 else 0); b=Image.new('RGBA',im.size); im=im.copy(); im.putalpha(a); b.paste(im,(0,0),a); return b
st=lambda n:hard(Image.open(f'st/{n}.png').convert('RGBA')); fr=lambda n,i:hard(Image.open(f'out/{n}/{i}.png').convert('RGBA'))
far=lambda p,q:(p[3]>0)!=(q[3]>0) or p[3]>0 and sum(abs(a-b) for a,b in zip(p[:3],q[:3]))>70
def clean(im,least=9):
    """specks: anything of a few pixels that touches nothing"""
    P=im.load(); W,H=im.size; seen=set()
    for y in range(H):
        for x in range(W):
            if (x,y) in seen or not P[x,y][3]: continue
            q=[(x,y)]; seen.add((x,y)); c=[]
            while q:
                a,b=q.pop(); c.append((a,b))
                for dx in(-1,0,1):
                    for dy in(-1,0,1):
                        n=(a+dx,b+dy)
                        if 0<=n[0]<W and 0<=n[1]<H and n not in seen and P[n][3]: seen.add(n); q.append(n)
            if len(c)<least:
                for n in c: P[n]=(0,0,0,0)
    return im
def stand(im,ref): im.paste(ref.crop((20,54,58,72)),(20,54)); return im
def line(a,b):
    n=max(abs(b[0]-a[0]),abs(b[1]-a[1]),1); return [(int(a[0]+(b[0]-a[0])*i/n+.5),int(a[1]+(b[1]-a[1])*i/n+.5)) for i in range(n+1)]
def string(im,a,k,F,L):
    d=lambda s:sum(far(im.getpixel((x,y)),s.getpixel((x,y))) for y in range(26) for x in range(20,46))
    bent=1 if d(L)<=d(F) else 0; S=STR[a]; P=[S['u'][bent],S['t'],S['b'],S['l'][bent]]; o=im.copy()
    for i in range(3):
        for x,y in line(P[i],P[i+1]):
            if i==2 and k==2 and x>37 and y>36: continue
            p=im.getpixel((x,y))
            if p[3] and far(p,F.getpixel((x,y))) and far(p,L.getpixel((x,y))): continue      # his arm, or the bolt in his hands, is in front
            o.putpixel((x,y),(0xee,0xe9,0xd1,255) if i==1 else (0xd3,0xc6,0xa0,255))
    return o
for k in range(3):
    ref=st(f'L_level_{k}')
    for a in AIMS:
        h='h_' if a=='down' else ''; F,L=st(f'{h}F_{a}_{k}'),st(f'{h}L_{a}_{k}'); k0=0 if a=='level' else 1; out={}
        def carry(still,base,clip,n):
            r=[]
            for i in range(n):
                f=fr(clip,i) if i else base; o=still.copy()
                for y in range(72):
                    for x in range(Z2[a],96):
                        p=f.getpixel((x,y))
                        if x>=Z[a]+(2 if k==2 and y>36 else 0): o.putpixel((x,y),p)
                        elif far(p,base.getpixel((x,y))) and p[3] and not (k==2 and y>36): o.putpixel((x,y),p)
                r.append(clean(stand(o,ref)))
            return r
        out['wind']=carry(F,st(f'{h}F_{a}_{k0}'),'h_wd_full_21' if a=='down' else f'wind_{a}',8)
        out['idle']=[string(f,a,k,F,L) for f in carry(L,st(f'{h}L_{a}_{k0}'),f'{h}idle_{a}',8)]
        n=f'{h}load_{a}_{k}'+('_12' if (a,k)==('down',2) else '')
        out['load']=[string(clean(stand(fr(n,i),ref),60),a,k,F,L) for i in range(1,12)]+[string(L,a,k,F,L)]
        if (a,k)==('down',1): out['load'][0].paste((0,0,0,0),(53,51,62,63))      # a stray hook by the stand
        for nm,fs in out.items():
            p=f'{OUT}/{k+1}/{nm}_{a}'; os.makedirs(p,exist_ok=True)
            for i,im in enumerate(fs): im.save(f'{p}/frame_{i:03d}.png')
