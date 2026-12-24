"""berserker-install.py <unzipped animations dir>: installs the big stooped berserker's picked clips into frames/berserker/.
Raw frames go to orig/<clip>/. Cleaned: loose specks under 8 px dropped; soft grey pixels on the outer edge that are not axe
steel become the outline navy, so the edge stays hard. Nothing is scaled."""
import sys,glob,os,shutil
from collections import Counter
from PIL import Image
A=sys.argv[1]; F=os.path.join(os.path.dirname(__file__),'../frames/berserker')
PICK=[('walk',d,'walk') for d in('south-east','south','north')]+[('rage','south-east','rage2'),('rage','south','rage'),('rage','north','rage'),('attack','south-east','attack3')]
lum=lambda c:.3*c[0]+.59*c[1]+.11*c[2]
N8=[(i,j) for i in(-1,0,1) for j in(-1,0,1) if i or j]
def clean(im):
    p={(x,y):im.getpixel((x,y)) for y in range(im.height) for x in range(im.width) if im.getpixel((x,y))[3]>0}
    seen=set(); drop=0
    for k in list(p):
        if k in seen: continue
        st=[k]; comp=[]; seen.add(k)
        while st:
            x,y=st.pop(); comp.append((x,y))
            for i,j in N8:
                q=(x+i,y+j)
                if q in p and q not in seen: seen.add(q); st.append(q)
        if len(comp)<8:
            for q in comp: del p[q]; drop+=1
    ink=(33,30,44,255); dark=Counter(c for c in p.values() if lum(c)<42); ink=dark.most_common(1)[0][0] if dark else ink
    grey=lambda c:max(c[:3])-min(c[:3])<26 and 58<lum(c)<150
    steel=lambda c:max(c[:3])-min(c[:3])<22 and lum(c)>=95
    out=dict(p); n=0
    for (x,y),c in p.items():
        if not grey(c): continue
        if all((x+i,y+j) in p for i,j in((1,0),(-1,0),(0,1),(0,-1))): continue
        if sum(steel(p.get((x+i,y+j),(0,0,0))) for i in(-2,-1,0,1,2) for j in(-2,-1,0,1,2) if i or j)>=3: continue
        out[x,y]=ink; n+=1
    o=Image.new('RGBA',im.size)
    for k,c in out.items(): o.putpixel(k,c[:3]+(255,))
    return o,drop,n
for clip,d,src in PICK:
    dst=f'{F}/{clip}/{d}'; org=f'{F}/orig/{clip}/{d}'
    for t in(dst,org): shutil.rmtree(t,ignore_errors=True); os.makedirs(t)
    r=[]
    for f in sorted(glob.glob(f'{A}/{src}/{d}/frame_*.png')):
        shutil.copy(f,org); im=Image.open(f).convert('RGBA'); al=Counter(p[3] for p in im.getdata())
        o,a,b=clean(im)
        if clip=='attack' and f.endswith('007.png'):  # the cape's tail kept a grey ghost of the near axe: back to cape brown
            q=o.load(); X=range(20,42); Y=range(o.height)
            br=[q[x,y] for x in X for y in Y if q[x,y][3] and q[x,y][0]>q[x,y][2]+18]
            for x in X:
                for y in Y:
                    c=q[x,y]
                    if c[3] and lum(c)>50 and c[0]<=c[2]+18 and x<36: q[x,y]=min(br,key=lambda t:abs(lum(t)-lum(c)*.75))
        o.save(f'{dst}/{os.path.basename(f)}'); r.append((a,b,sum(v for k,v in al.items() if 0<k<255),len(set(o.getdata()))))
    print(clip,d,im.size,'(specks, hardened, half-clear, colours)',r)
