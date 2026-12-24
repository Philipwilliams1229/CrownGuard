# cast-views-install.py: builds freeze/{south,north} (Rime Seer) and chant/{south,north} (Skald) from PixelLab's raw
# strips in cast-views-raw/ (80 px a frame; k_* = the edited keyframes as they came). Safe to rerun: python3 <this>.
# The seer's south raise came back with white sparkles round the crystal: the staff head of the last (clean) frame is
# stamped over them, moved down to where each frame's own crystal tip is. Small repairs: see-through
# holes in the seer's peak crystal (north), the skald's broken beater head on the way down (north), one stray white pixel
# (south); each chant ends on the walk's own first frame.
import os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));RAW=H+'/cast-views-raw/';OUT=H+'/../frames/'
def raw(n):
  s=Image.open(RAW+n+'.png').convert('RGBA');return [s.crop((x,0,x+80,80)) for x in range(0,s.width,80)]
def comps(i):
  p=i.load();seen={};out=[]
  for y in range(i.height):
    for x in range(i.width):
      if p[x,y][3] and (x,y) not in seen:
        st=[(x,y)];seen[x,y]=1;c=[]
        while st:
          a,b=st.pop();c.append((a,b))
          for dx in(-1,0,1):
            for dy in(-1,0,1):
              q=(a+dx,b+dy)
              if 0<=q[0]<i.width and 0<=q[1]<i.height and p[q][3] and q not in seen: seen[q]=1;st.append(q)
        out.append(c)
  return sorted(out,key=len)
def seer_south():
  A=raw('up_seer_s2');k=A[8].copy()
  for q,c in (((53,7),(0x38,0xce,0xfe,255)),((53,9),(0x0e,0x74,0xbf,255))): k.putpixel(q,c)
  k.putpixel((47,9),(0,0,0,0));head=k.crop((47,3,57,16));F=[]
  for n,i in enumerate(A):
    dy={3:9,4:7,5:6,6:4,7:2,8:0}.get(n)
    if dy is not None:
      i.paste((0,0,0,0),(47,0,80,16+dy));i.paste(head,(47,3+dy))
      for c in comps(i)[:-1]:
        for q in c:i.putpixel(q,(0,0,0,0))
    F.append(i)
  for n,Q in {6:[(49,20),(49,21)],7:[(55,17),(56,17),(57,18),(56,16)]}.items():
    for q in Q:F[n].putpixel(q,(0,0,0,0))
  return F
def put(d,F):
  os.makedirs(OUT+d,exist_ok=True)
  for i,f in enumerate(F):f.save(OUT+d+'/frame_%03d.png'%i)
A=seer_south();put('rimeseer/freeze/south',[A[i] for i in(0,3,4,6,7,8,6,5,3,0)])
A=raw('up_seer_n')
for y,c in((5,(0xfd,0xfd,0xfc,255)),(6,(0xfd,0xfd,0xfc,255)),(7,(0x68,0xcf,0xef,255))):A[8].putpixel((22,y),c)
put('rimeseer/freeze/north',[A[i] for i in(0,2,4,6,7,8,6,4,2,0)])
U,D=raw('up_sk_s'),raw('dn_sk_s');U[8].putpixel((27,40),(0x1c,0x1b,0x2b,255))
put('skald/chant/south',[U[i] for i in(0,1,2,4,6,7,8)]+[D[i] for i in(1,3,4,6)]+[U[0]])
U,B,D=raw('up_sk_n'),raw('hit_sk_n'),raw('dn_sk_n')
i=D[2];i.paste((0,0,0,0),(49,20,56,30));i.paste(B[2].crop((44,16,49,20)),(49,22))
for y in range(26,31):
  for x,c in((50,(0x14,0x13,0x21,255)),(51,(0xbd,0x83,0x45,255)),(52,(0x14,0x13,0x21,255))):i.putpixel((x,y),c)
put('skald/chant/north',[U[i] for i in(0,2,3,6,8)]+[B[2],B[4],B[4]]+[D[i] for i in(2,4,6)]+[U[0]])
