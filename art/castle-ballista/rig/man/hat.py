"""hat.py: aimed down, PixelLab gave the man a pointed, blotchy hat (owner: "his hat got messed up"). PixelLab's own hat from the level aim (wind_level frame 2)
goes on him instead in every frame, found by where the old one sits; whatever passes before it (a bolt, an arm) stays before it. out/<clip>/ -> out/h_<clip>/, st/ -> st/h_*."""
from PIL import Image
import os
def hard(im): a=im.split()[3].point(lambda v:255 if v>127 else 0); b=Image.new('RGBA',im.size); im=im.convert('RGBA'); im.putalpha(a); b.paste(im,(0,0),a); return b
rd=lambda p:hard(Image.open(p).convert('RGBA'))
N={10:(11,14),11:(10,15),12:(9,16),13:(8,17),14:(6,18),15:(5,18),16:(6,18),17:(7,19),18:(12,20),19:(15,20)}       # the new hat, x from 60
O={7:(12,14),8:(11,15),9:(10,16),10:(8,17),11:(6,18),12:(5,18),13:(6,18),14:(11,18),15:(15,18)}                    # the old one, in wd_full_21 frame 5
A,B=rd('out/wind_level/2.png'),rd('out/wd_full_21/5.png')
new={(x,y-4):A.getpixel((60+x,y)) for y,(a,b) in N.items() for x in range(a,b+1)}
old={(x,y):B.getpixel((60+x,y)) for y,(a,b) in O.items() for x in range(a,b+1)}
D=lambda p,q:sum(abs(a-b) for a,b in zip(p[:3],q[:3])) if p[3] and q[3] else (0 if p[3]==q[3] else 300)
def fix(im,tag):
    W,H=im.size; g=lambda x,y:im.getpixel((x,y)) if 0<=x<W and 0<=y<H else (0,0,0,0)
    s,dx,dy=min((sum(min(150,D(g(60+x+dx,y+dy),p)) for (x,y),p in old.items())/len(old),dx,dy) for dx in range(-14,9) for dy in range(-5,9))
    print(tag,'at',dx,dy,'match',round(s)); o=im.copy(); grey=lambda p:p[3] and max(p[:3])-min(p[:3])<34 and max(p[:3])<235
    front=set()
    for (x,y) in old:
        p=g(60+x+dx,y+dy)
        if p[3] and not grey(p) and D(p,old[x,y])>90 and y<14: front.add((x,y))
    def size(q):                                       # a lone bright dot is the old hat's own glint, not a thing before it
        seen={q}; st=[q]
        while st:
            a,b=st.pop()
            for n in [(a+i,b+j) for i in(-1,0,1) for j in(-1,0,1)]:
                if n in front and n not in seen: seen.add(n); st.append(n)
        return len(seen)
    front={q for q in front if size(q)>4}
    for (x,y) in old:
        if y<14 and (x,y) not in front: o.putpixel((60+x+dx,y+dy),(0,0,0,0))
    for (x,y),c in new.items():
        X,Y=60+x+dx,y+dy; p=g(X,Y)
        if not(0<=X<W and 0<=Y<H) or (x,y) in front: continue
        if (x,y) not in old and p[3] and x<11: continue
        o.putpixel((X,Y),c)
    return o
if __name__=='__main__':
    for c in ['wd_full_21','idle_down','load_down_0','load_down_1','load_down_2_12']:
        os.makedirs('out/h_'+c,exist_ok=True)
        for i in range(len(os.listdir('out/'+c))): fix(rd(f'out/{c}/{i}.png'),f'{c} {i}').save(f'out/h_{c}/{i}.png')
    for t in 'FL':
        for k in range(3): fix(rd(f'st/{t}_down_{k}.png'),f'{t}{k}').save(f'st/h_{t}_down_{k}.png')
