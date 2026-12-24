"""PixelLab's wave (raw/wave-loop1 0-7, raw/wave-die1 2-7) -> ../wave/: snapped to four teals, bone and ink, specks off, the ruled bottom line broken up."""
from build import *
KZ='KotuvABCD';PZ=lab([C[k] for k in KZ])
def one(n):
    a=np.array(Image.open(H/f'raw/{n}.png').convert('RGBA'));g={}
    for y,x in zip(*np.nonzero(a[...,3]>127)):g[int(x),int(y)]=KZ[int(((PZ-lab(a[y,x,:3]))**2).sum(-1).argmin())]
    for _ in range(2):
        for q,c in list(g.items()):
            if c in 'ABCD' and sum(g.get(p,'.') in 'KABCD' for p in nb8(q))<4:g[q]='o' if c in 'AB' and sum(g.get(p,'.') in 'ot' for p in nb8(q))>2 else 'v'
    for x in range(72):                            # the foot of the fire: uneven, not a ruler
        if g.get((x,40))=='v' and (x*x*3+x*5)%7<4:g.pop((x,40))
    for q,c in list(g.items()):                    # a lone white pixel on a flame's tip
        if c=='o' and not any(g.get(p) in tuple('ot') for p in nb8(q)):g[q]='v'
    return loose(g,3)
if __name__=='__main__':
    O=H.parent/'wave';L_=[img(one(f'wave-loop1/{i}'),72,44) for i in range(8)];D_=[img(one(f'wave-die1/{i}'),72,44) for i in range(2,8)]
    for i,p in enumerate(L_):p.save(O/f'loop_{i:03}.png')
    for i,p in enumerate(D_):p.save(O/f'break_{i:03}.png')
    sheet(L_+D_,O/'strip-3x.png',3,8);gif(L_,O/'loop.gif',5,80);gif(L_*2+D_+[Image.new('RGBA',(72,44))]*4,O/'loop-then-break.gif',5,80)
    json.dump(dict(size=[72,44],ox=36,oy=41,loop=dict(frames=8,ms=640),breakup=dict(frames=6,ms=540),note='travels right; oy = the row under the flames'),open(O/'anchor.json','w'),indent=1)
    # rough | PixelLab, side by side; and the whole spell with the wave leaving the blade
    P_=[];K_=[]
    for i in range(16):
        c=Image.open(H.parent/f'fx/under_{i:03}.png');c.alpha_composite(Image.open(H.parent/f'south-east/frame_{i:03}.png'))
        b=Image.new('RGBA',(200+CW,CH));b.alpha_composite(Image.open(H/f'guide/g{i:02}.png'));b.alpha_composite(c,(200,0));P_.append(b);K_.append(c)
    gif(P_,H.parent/'compare.gif',2,106)
    A=[]
    for i in range(30):
        b=Image.new('RGBA',(470,CH));b.alpha_composite(K_[i] if i<16 else K_[0]);k=i-10
        if k>=0:
            x=150+k*11;w=L_[k%8] if k<14 else D_[k-14] if k<20 else None
            if w and x<470:b.alpha_composite(w,(x,186-41))
        A.append(b)
    gif(A,H.parent/'preview-with-wave.gif',2,106)
    sheet([A[i] for i in(9,11,14,18)],'/tmp/claude-0/s/094133301992/scratchpad/kingB/pv.png',2,2)
