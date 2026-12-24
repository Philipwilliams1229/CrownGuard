"""r2-wight-crown.py <in dir> <out dir> [...pairs]: OPTION: the wight's side frames with the flat dark cap redrawn as the
round, paler bare crown of his round 2 front view. Finds the head by the frame's left eye."""
import sys,glob,os
from PIL import Image
h=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
L={'k':h('0a0d28'),'9':h('919aa9'),'m':h('7c8691'),'n':h('697d7f'),'g':h('485a54'),'w':h('c3c8d0'),'l':h('a5afb2'),'s':h('121629')}
ROWS=["....kkkk....",
      "..kkm9mnkk..",
      ".km99mmmngk.",
      ".km9mmmmngk.",
      ".kwmmmmnngk.",
      ".kwl.ss.ssk.",
      "..w.........",
      "..w........."]
teal=lambda p:p[3] and p[1]-p[0]>90 and p[2]-p[0]>50 and p[1]>170
a=sys.argv[1:]
for src,out in zip(a[::2],a[1::2]):
    os.makedirs(out,exist_ok=True)
    for f in sorted(glob.glob(src+"/frame_*.png")):
        im=Image.open(f).convert("RGBA");P=im.load()
        E=[(x,y) for y in range(16,34) for x in range(im.width) if teal(P[x,y])]
        ex=min(x for x,y in E);ey=max(y for x,y in E if x==ex)
        for j,r in enumerate(ROWS):
            for i,c in enumerate(r):
                if c!='.':P[ex-6+i,ey-6+j]=L[c]
        im.save(out+"/"+os.path.basename(f))
