"""PixelLab's fire (raw/fire-grow 0-12: opens and climbs; raw/fire-die 0-8: sways, sinks, cools) -> ../fx/ on the figure's canvas, snapped to his four
teals and ink. Frames 8-12 of fire-grow sway at full height: a hold can loop them."""
from snap import *
from pathlib import Path
import numpy as np
D={4:('grow',0),5:('grow',1),6:('grow',2),7:('grow',3),8:('grow',4),9:('grow',5),10:('grow',6),11:('grow',7),12:('grow',9),13:('grow',12),14:('die',2),15:('die',4),16:('die',6),17:('die',8)}
KS2=['K','o','t','u','v'];T2=lab([C[k] for k in KS2]);AT=(104,96);N=19
def one(f):
    a=np.array(Image.open(f).convert('RGBA'));g={}
    for y,x in zip(*np.where(a[...,3]>127)):g[int(x),int(y)]=KS2[int(((T2-lab(a[y,x,:3]))**2).sum(-1).argmin())]
    left=set(g)
    while left:                                    # specks of one or two pixels go
        st=[left.pop()];p=list(st)
        while st:
            x,y=st.pop()
            for i in(-1,0,1):
                for j in(-1,0,1):
                    q=(x+i,y+j)
                    if q in left:left.discard(q);st.append(q);p.append(q)
        if len(p)<4:
            for q in p:del g[q]
    return {(x+AT[0],y+AT[1]):c for (x,y),c in g.items()}
out=Path('../fx');out.mkdir(exist_ok=True)
for i in range(N):
    g=one('raw/fire-%s/%d.png'%D[i]) if i in D else {}
    if i==5:g={q:c for q,c in g.items() if q[1]>=AT[1]+42 or c=='K' or q[0]>AT[0]+68}   # two stray licks
    save(g,(232,176),out/f'under_{i:03}.png');save({q:c for q,c in g.items() if q[1]>=149},(232,176),out/f'over_{i:03}.png')
