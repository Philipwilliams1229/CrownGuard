import sys,subprocess,os,statistics
sys.path.insert(0,'.')
from px import load
C='../cape/opt_capeA/frames/'
R='/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/hero-aldric-838547/art/heroes/aldric-pixellab/frames/'
def gold(c): return c[3]>0 and c[0]>150 and c[0]>c[2]+50
def blue(c): return c[3]>0 and c[2]>c[0]+30
# crown source
w,rp=load(R+'front/frame_003.png')
crown=[[rp[y*w+x] if gold(rp[y*w+x]) else None for x in range(55,63)] for y in range(45,53)]
def save(p,w,path):
    d=bytes(b for c in p for b in c)
    open('/tmp/_x.rgba','wb') if False else None
    import tempfile
    f=os.path.join(os.path.dirname(path),'_t.rgba'); open(f,'wb').write(d)
    subprocess.run(['magick','-size',f'{w}x{w}','-depth','8',f'rgba:{f}',path]); os.remove(f)
def fixshield(p,w,box,log):
    x0,x1,y0,y1=box
    def dark(c): return c[3]==0 or (c[0]<0x30 and c[1]<0x30 and c[2]<0x30)
    def dist(x,y):
        for d in (1,2):
            for yy in range(y-d,y+d+1):
                for xx in range(x-d,x+d+1):
                    if dark(p[yy*w+xx]): return d
        return 3
    emb=set(); inner=set()
    for y in range(y0,y1):
        for x in range(x0,x1):
            c=p[y*w+x]
            if c[3]==0 or dark(c): continue
            d=dist(x,y)
            if d>=2 and (gold(c) or blue(c)): inner.add((x,y))
            if d>=2 and gold(c): emb.add((x,y))
    if len(emb)<4: log.append(f'no emblem (only {len(emb)} px)'); return
    cx=sum(x for x,y in emb)/len(emb); cy=sum(y for x,y in emb)/len(emb)
    rows=range(int(cy)-4,int(cy)+5)
    widths=[]
    for y in rows:
        xs=[x for (x,yy) in inner if yy==y]
        if xs: widths.append(max(xs)-min(xs)+1)
    iw=statistics.median(widths)
    # blue-field source per row from interior blue
    for (x,y) in sorted(emb):
        best=None
        for dy in (0,-1,1,-2,2):
            cs=[xx for (xx,yy) in inner if yy==y+dy and (xx,yy) not in emb and blue(p[yy*w+xx])]
            if cs:
                xx=min(cs,key=lambda q:abs(q-x)); best=p[(y+dy)*w+xx]; break
        if best: p[y*w+x]=best
    tw=int(max(4,min(8,round(8*iw/10))))
    left=int(cx+0.5-tw/2); top=int(cy+0.5-4)
    for j in range(8):
        for i in range(tw):
            sc=crown[j][int((i+.5)*8/tw)]
            if sc is not None: p[(top+j)*w+left+i]=sc
    log.append(f'emblem {len(emb)}px centroid ({cx:.1f},{cy:.1f}) interior w {iw} -> crown {tw}x8 at ({left},{top})')
if __name__=='__main__':
    clip=sys.argv[1]; box=tuple(map(int,sys.argv[2:6])); frames=[int(a) for a in sys.argv[6].split(',')]
    os.makedirs(clip,exist_ok=True)
    for i in range(8):
        src=f'{C}{clip}/frame_00{i}.png'; w,p=load(src); log=[]
        if i in frames: fixshield(p,w,box,log)
        save(p,w,f'{clip}/frame_00{i}.png'); print(clip,i,log)
