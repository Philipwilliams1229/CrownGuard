from clean import *
def polecut(im,ymin=158):
    """side view: the pole must end behind his back, not run down to the road"""
    p=im.load()
    # pole column: brown just under the banner
    xs=[x for y in range(135,143) for x in range(80,112) if p[x,y][3] and kind(p[x,y])=='g' and lum(p[x,y])<125]
    if not xs: return im
    cx=sorted(xs)[len(xs)//2]
    B={(x,y) for y in range(ymin-8,226) for x in range(cx-4,cx+5) if p[x,y][3] and p[x,y][:3] in ((0x6b,0x3a,0x16),(0xa0,0x5a,0x2e),(0x2b,0x10,0x0a))}
    rows=lambda x,y: sum(1 for j in range(-8,9) if any((x+a,y+j) in B for a in(-1,0,1)))
    M=[q for q in B if q[1]>=ymin and rows(*q)>=8]
    for q in M: p[q]=(1,2,3,255)
    # marked px: transparent if open air beside, else body black
    for y in range(ymin,226):
        r=[x for x in range(cx-6,cx+7) if p[x,y]==(1,2,3,255)]
        if not r: continue
        a,b=min(r)-1,max(r)+1
        L=p[a-1,y] if p[a,y][3] and lum(p[a,y])<20 else p[a,y]; Rr=p[b+1,y] if p[b,y][3] and lum(p[b,y])<20 else p[b,y]
        if L[3]==0 and Rr[3]==0:
            for x in range(a,b+1): p[x,y]=(0,0,0,0)
        elif L[3] and kind(L)=='r' : 
            for x in range(a+1,b): p[x,y]=L
        else:
            for x in range(a+1,b): p[x,y]=(5,5,5,255)
            if L[3]==0: p[a,y]=(0,0,0,0)
            if Rr[3]==0: p[b,y]=(0,0,0,0)
    return despeck(ink(im),20)
