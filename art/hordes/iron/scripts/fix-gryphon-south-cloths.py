# fix-gryphon-south-cloths.py <indir> <outdir> [helm]: the gryphon seen from the FRONT (fly2/south, riderless/south).
# Owner (2026-12-23): the tower emblems on the saddle cloths must not show toward us. The cloths hang on his flanks, so from
# the front they are edge-on: each cloth becomes a narrow 4-px strip on its OUTER side (ink, red, darker red, ink, a gold
# hem row at its foot, the cloth's own colours); the rest of the cloth is filled with the body behind it, mirrored across the
# cloth's inner edge row by row. With "helm": the knight's pale skull-like helm is recoloured to the side view's steel and
# the two eye sockets become one dark visor slit.
import sys, os, glob, colorsys
from PIL import Image
ind, outd = sys.argv[1], sys.argv[2]; HELM = len(sys.argv) > 3; os.makedirs(outd, exist_ok=True)
INK=(14,13,17,255)
def hsv(c): return colorsys.rgb_to_hsv(*[t/255 for t in c[:3]])
def isred(c):
    h,s,v=hsv(c); return c[3] and (h<0.03 or h>0.95) and s>0.45 and v>0.2
def isgrey(c):
    h,s,v=hsv(c); return c[3] and s<0.18 and v>0.3
def isink(c): return c[3] and hsv(c)[2]<0.15
STEEL={ (249,249,247):(152,152,158), (204,204,203):(139,138,139), (162,162,163):(119,118,121), (143,142,143):(104,103,108),
        (130,130,132):(92,91,96), (121,120,121):(92,91,96), (106,102,104):(81,80,87), (86,83,85):(71,68,75), (66,63,65):(58,58,67) }
for f in sorted(glob.glob(ind+'/frame_*.png')):
    im=Image.open(f).convert('RGBA'); p=im.load(); src=im.copy().load(); W,H=im.size
    bb=im.getbbox(); cx=(bb[0]+bb[2])//2
    # the cloths: the biggest connected red block on each side of the middle, in the lower half of the body
    red=set((x,y) for y in range(H) for x in range(W) if isred(src[x,y]))
    seen=set(); comps=[]
    for q in red:
        if q in seen: continue
        st=[q]; seen.add(q); comp=[]
        while st:
            x,y=st.pop(); comp.append((x,y))
            for dx in (-1,0,1):
                for dy in (-1,0,1):
                    n=(x+dx,y+dy)
                    if n in red and n not in seen: seen.add(n); st.append(n)
        comps.append(comp)
    mid=bb[1]+(bb[3]-bb[1])*0.4
    for side in (-1,1):
        cand=[c for c in comps if len(c)>=20 and sum(y for x,y in c)/len(c)>mid and ((sum(x for x,y in c)/len(c)<cx) == (side<0))]
        if not cand: continue
        pts=max(cand,key=len)
        X0=min(x for x,y in pts); X1=max(x for x,y in pts)
        y0=min(y for x,y in pts); y1=max(y for x,y in pts)
        # the knight's lance crosses a cloth: grey pixels connected to grey outside the cloth's box are kept
        grey=set((x,y) for y in range(y0-12,y1+12) for x in range(X0-12,X1+13) if 0<=x<W and 0<=y<H and isgrey(src[x,y]))
        keep=set(); seen=set()
        for q in grey:
            if q in seen: continue
            st=[q]; seen.add(q); comp=[]
            while st:
                x,y=st.pop(); comp.append((x,y))
                for dx in (-1,0,1):
                    for dy in (-1,0,1):
                        n=(x+dx,y+dy)
                        if n in grey and n not in seen: seen.add(n); st.append(n)
            if any(not (X0<=x<=X1 and y0<=y<=y1) for x,y in comp) and len(comp)>=6: keep|=set(comp)
        for y in range(y0, y1+2):
            row=[x for x,yy in pts if yy==y]
            if not row: continue
            a,b=min(row),max(row)
            while a-1>=0 and isink(src[a-1,y]): a-=1
            while b+1<W and isink(src[b+1,y]): b+=1
            if side<0:
                outer=list(range(a,a+4)); inner=list(range(a+4,b+1))
                cols=[INK,(180,48,51,255),(121,35,44,255),INK]
                tile=lambda x: b+1+(b-x)
            else:
                outer=list(range(b,b-4,-1)); inner=list(range(a,b-3))
                cols=[INK,(140,39,46,255),(99,33,40,255),INK]
                tile=lambda x: a-1-(x-a)
            for x in inner:
                if (x,y) in keep: continue
                mx=tile(x); step=1 if side<0 else -1; c=None
                for _ in range(10):   # the body behind, mirrored across the cloth's inner edge; straps, ink and red skipped
                    if 0<=mx<W:
                        q=src[mx,y]
                        if q[3] and not isred(q) and not isgrey(q) and not isink(q): c=q; break
                    mx+=step
                if c is None:
                    c=src[b+1,y] if side<0 else src[a-1,y]
                p[x,y]=c
            hem = y>=y1-1
            for k,x in enumerate(outer):
                if 0<=x<W and (x,y) not in keep:
                    c=cols[k]
                    if hem and k in (1,2): c=(214,150,62,255) if k==1 else (160,98,40,255)
                    p[x,y]=c
    if HELM:
        # the plume: the highest red pixels near the middle; the head: 8 rows under it, 5 px either side of the plume
        reds=[(x,y) for y in range(H) for x in range(cx-14,cx+15) if isred(src[x,y])]
        ty=min(y for x,y in reds); prow=[x for x,y in reds if y<=ty+1]; px=round(sum(prow)/len(prow))
        py=ty
        while py<H and any(isred(src[x,py]) for x in range(px-2,px+3)): py+=1
        ramp=[(58,58,67),(71,68,75),(81,80,87),(92,91,96),(104,103,108),(119,118,121),(139,138,139),(152,152,158)]
        box=[(x,y) for y in range(py-1,py+7) for x in range(px-5,px+6)]
        for x,y in box:
            c=src[x,y]; h,s_,v=hsv(c)
            if c[3] and s_<0.2 and v>0.3:
                k=min(len(ramp)-1,max(0,int((v-0.3)/0.7*len(ramp)*0.95)))
                p[x,y]=ramp[k]+(255,)
        # visor slit: the row with two dark marks (the sockets) inside the face; one ink line joins them
        best=None
        for y in range(py+1,py+6):
            xs=[x for x in range(px-5,px+6) if src[x,y][3]]
            if not xs: continue
            l,r=min(xs),max(xs); dk=[x for x in range(l+1,r) if hsv(src[x,y])[2]<0.3]
            if len(dk)>=2 and (best is None or len(dk)>best[0]): best=(len(dk),y,min(dk),max(dk),l,r)
        if best:
            n,y,d0,d1,l,r=best
            x0=max(l+1,min(d0,px-2)); x1=min(r-1,max(d1,px+2))
            for x in range(x0,x1+1): p[x,y]=INK
            for yy in (y-1,y+1):
                for x in range(x0,x1+1):
                    if hsv(p[x,yy])[2]<0.3 and p[x,yy][3]: p[x,yy]=ramp[2]+(255,)
    im.save(os.path.join(outd, os.path.basename(f)))
print('done')
