"""Frame strips for scripts/concept-page.mjs (.shots/bwop_<tag>_<clip>.png + meta) and the real-board still."""
from scene import *
import sys
OUT=R+'/.shots/'; X0,Y0,WD,HT=80,130,146,160
K=['today','crank','pedal','lever','rope','warden']; FR={k:{c:[im(R+f'/art/halls/bladewheel-operator/frames/{k}/{c}/{i:02d}.png') for i in range(16)] for c in('work','rest')} for k in K[1:]}
CL=dict(three=('3',0,20,1),one=('1',0,20,1),gale=('a',0,20,1),brazier=('b',0,20,1),wild=('bb',0,20,1),side=('3',-28,16,1),rest=('3',0,20,0))
def frame(k,c,i):
    f,dx,dy,busy=CL[c]; W=Image.new('RGBA',(WD,HT))
    if k=='today': today(W,f,X0,Y0,i,busy)
    else: hall(W,f,X0,Y0,i,busy); stand(W,FR[k]['work' if busy else 'rest'],i,X0,Y0,dx,dy)
    return W
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for k in K:
        m={}
        for c in CL:
            S=Image.new('RGBA',(WD*16,HT))
            for i in range(16): S.paste(frame(k,c,i),(i*WD,0))
            S.quantize(255,method=2).save(OUT+f'bwop_{k}_{c}.png'); m[c]=dict(w=WD,h=HT,n=16,ms=1400 if CL[c][3] else 2600)
        json.dump(dict(clips=m),open(OUT+f'bwop_{k}_meta.json','w'))
    if len(sys.argv)>2:      # a shot of The Vale Road (the game's canvas, 1 px an art px) and where to write the still
        g=Image.open(sys.argv[1]).convert('RGBA')
        for i,k in enumerate(K):
            x,y=520+i*132,322
            if k=='today': today(g,'3',x,y,3)
            else: hall(g,'3',x,y,3+i); stand(g,FR[k]['work'],3,x,y,0,20)
        g=g.crop((440,170,1262,490)); g.resize((g.width*2,g.height*2),0).convert('RGB').save(sys.argv[2],quality=92)
