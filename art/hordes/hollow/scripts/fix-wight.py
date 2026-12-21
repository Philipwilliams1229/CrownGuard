#!/usr/bin/env python3
"""wight-A (and wight-B variant): verdigris crown + trim, icy eyes, robe lifted to today's cold blue-grey.
Reads pass1/wight-A.png / wight-B.png, writes wight-A-fix.png / wight-B-fix.png."""
from PIL import Image
import colorsys, os
R=os.path.join(os.path.dirname(__file__),'..','pass1')
lum=lambda p:(p[0]*299+p[1]*587+p[2]*114)/1000
def hx(s):return tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
VERD=[hx(s) for s in('#24463f','#3f7a6a','#6fb09a')]
ROBE=[hx(s) for s in('#2c3350','#3b4a66','#4d5f7c','#62738b','#7a8aa0')]  # sampled/lifted from today's 282b54 42506a 626977
def isgold(p):
    h,s,v=colorsys.rgb_to_hsv(*(c/255 for c in p[:3]))
    return s>0.18 and 25/360<=h<=70/360 and v>0.2
def run(src,dst,robe_lift=True):
    im=Image.open(f'{R}/{src}').convert('RGBA'); P=im.load(); W,H=im.size
    gold=[(x,y) for y in range(H) for x in range(W) if P[x,y][3] and isgold(P[x,y])]
    gold.sort(key=lambda c:lum(P[c]))
    top=[c for c in gold if c[1]<16]
    keep=set(sorted(top,key=lambda c:-lum(P[c]))[:3])   # a few bronze flecks stay
    n=len(gold)
    for i,c in enumerate(gold):
        if c in keep: continue
        P[c]=VERD[min(2,i*3//n)]
    robe=[(x,y) for y in range(H) for x in range(W) if P[x,y][3] and (x,y) not in set(gold) and 40<=lum(P[x,y])<=175
          and max(P[x,y][:3])-min(P[x,y][:3])<40]
    if not robe_lift: robe=[]
    robe.sort(key=lambda c:lum(P[c])); n=max(1,len(robe))
    for i,c in enumerate(robe): P[c]=ROBE[min(4,i*5//n)]
    return im,P
if __name__=='__main__':
    im,P=run('wight-A.png','wight-A-fix.png')
    ICE=hx('#e8f6ff');ICE2=hx('#9fd0f5')
    for x,c in((32,ICE2),(33,ICE),(35,ICE),(36,ICE2)): P[x,15]=c
    im.save(f'{R}/wight-A-fix.png')
    print('ok A')

def variant_b():
    """wight-B: crown spikes cut to a broken circlet band, gold -> verdigris."""
    im,P=run('wight-B.png','wight-B-fix.png',robe_lift=False)
    W,H=im.size
    for y in range(0,9):
        for x in range(26,40):
            P[x,y]=(0,0,0,0)
    # re-close the hood's outline over the cut and break the circlet with a one-pixel gap
    NAVY=hx('#0a0d28')
    for x in range(29,37):
        if P[x,9][3]==0 or True:
            if P[x,8][3]==0 and P[x,9][3]: P[x,8]=NAVY
    # hand-drawn broken circlet: 2 px band with a gap and two short stubs, verdigris, navy line above
    for x in range(30,38):
        if x==33: continue
        P[x,9]=VERD[1]; P[x,10]=VERD[0]
    for x in (31,36): P[x,8]=VERD[2]; P[x,7]=NAVY
    for x in (30,32,35,37): P[x,8]=NAVY
    for x in (30,31,32,33,34,35,36,37): 
        if P[x,7][3]==0 and x not in(31,36): P[x,7]=(0,0,0,0)
    im.save(f'{R}/wight-B-fix.png'); print('ok B')
if __name__=='__main__': variant_b()
