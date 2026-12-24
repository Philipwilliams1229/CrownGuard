"""r2-hover.py <wraith|wight> <south|north> <still.png> <PixelLab frames dir> <out dir>
PixelLab hover frames -> game frames. Head/claw/chest from the still (so the design never flickers),
the cloth below from PixelLab, a clean bob with the hem trailing it by a frame."""
import sys
from PIL import Image
import glob,os,shutil,math
def load(d):return [Image.open(f).convert("RGBA") for f in sorted(glob.glob(d+"/frame_*.png"))][:8]
def diff(a,b,box,dx,dy):
    A,B=a.load(),b.load();s=0
    for y in range(box[1],box[3]):
        for x in range(box[0],box[2]):
            p=A[x,y];X,Y=x+dx,y+dy
            q=B[X,Y] if 0<=X<b.width and 0<=Y<b.height else (0,0,0,0)
            if (p[3]>99)!=(q[3]>99):s+=250
            elif p[3]>99:s+=min(250,sum(abs(p[i]-q[i]) for i in range(3)))
    return s
def run(still,src,out,headbox,keep,hem,bob,lagk=.09,sway=1,off=(0,0),tip=None,pal=True,pad=(0,0)):
    st=Image.open(still).convert("RGBA");fr=load(src);n=len(fr);os.makedirs(out,exist_ok=True)
    for f in glob.glob(out+"/*.png"):os.remove(f)
    colours=[c for _,c in st.getcolors(9999) if c[3]>99];cache={}
    def near(p):
        k=p[:3]
        if k not in cache:cache[k]=min(colours,key=lambda c:sum((c[i]-k[i])**2 for i in range(3)))[:3]+(255,)
        return cache[k]
    B=lambda t:-bob*(1-math.cos(2*math.pi*t/n))/2
    ox0,oy0=off
    for i,f in enumerate(fr):
        best=min(((diff(st,f,headbox,dx+ox0,dy+oy0),dx+ox0,dy+oy0) for dx in range(-3,4) for dy in range(-5,6)))
        _,dx,dy=best
        # frame aligned to the still
        al=Image.new("RGBA",st.size);F=f.load();L=al.load();S=st.load()
        for y in range(st.height):
            for x in range(st.width):
                X,Y=x+dx,y+dy
                if keep(x,y): L[x,y]=S[x,y] if S[x,y][3]>99 else (0,0,0,0)
                elif 0<=X<f.width and 0<=Y<f.height and F[X,Y][3]>99: L[x,y]=near(F[X,Y])
        # loose specks (under 3 px) go
        seen=set()
        for y in range(al.height):
            for x in range(al.width):
                if L[x,y][3] and (x,y) not in seen:
                    c=[(x,y)];seen.add((x,y))
                    for q in c:
                        for a in(-1,0,1):
                            for b in(-1,0,1):
                                r=(q[0]+a,q[1]+b)
                                if 0<=r[0]<al.width and 0<=r[1]<al.height and L[r][3] and r not in seen:seen.add(r);c.append(r)
                    if len(c)<(tip or 3):
                        for q in c:L[q]=(0,0,0,0)
        o=Image.new("RGBA",(st.width+pad[0],st.height+pad[1]));O=o.load();prev=None
        for y in range(st.height):
            d=max(0,y-hem);lag=min(2.2,d*lagk)
            b=round(B(i-lag)); s=round(sway*min(1,d/8)*math.sin(2*math.pi*(i-d*.12)/n)) if d else 0
            Y=y+b+pad[1]//2
            rows=[Y] if prev is None or Y<=prev+1 else range(prev+1,Y+1)
            for yy in rows:
                if not 0<=yy<o.height:continue
                for x in range(st.width):
                    if 0<=x+s+pad[0]//2<o.width:O[x+s+pad[0]//2,yy]=L[x,y] if (L[x,y][3] or prev is None or yy>prev) else O[x+s+pad[0]//2,yy]
            prev=Y if prev is None else max(prev,Y)
        o.save(f"{out}/frame_{i:03d}.png");print(i,best,b)

CASES={ # head box to align on, what is held from the still, the hem row, extra
 ("wraith","south"):((18,8,34,30),lambda x,y:y<=30 or x>=34,33,{}),
 ("wraith","north"):((18,8,40,28),lambda x,y:y<=30,31,{}),
 ("wight","south"):((22,15,38,40),lambda x,y:(y<=45 and 20<x<40) or y>=65,50,dict(lagk=.07,sway=1.5)),
 ("wight","north"):((24,12,40,34),lambda x,y:y<=36 or (y>=62 and 22<=x<=39),46,dict(lagk=.07,sway=1.5))}
if __name__=="__main__":
    foe,d,still,src,out=sys.argv[1:6]; box,keep,hem,kw=CASES[foe,d]
    run(still,src,out,box,keep,hem,3,**kw)
