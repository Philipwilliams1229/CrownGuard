# fix-cavalier-front-lance.py <in> <out>: the front view's lance, drawn by script. The lance is couched pointing at the viewer,
# so from the front (camera a little above) it shows as a short shaft from his right hand (screen left, ~48,30) running down
# and out to the steel point (~40,45), banded red and steel like the side's lance, a steel vamplate at the hand, navy-black line.
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA'); p=im.load()
OUT=(11,5,4,255); RED=(157,26,26,255); RDK=(104,16,18,255); ST=(182,186,189,255); STL=(228,228,228,255); STD=(115,125,134,255)
x0,y0,x1,y1=48,31,41,45
n=max(abs(x1-x0),abs(y1-y0)); pts=[(round(x0+(x1-x0)*t/n),round(y0+(y1-y0)*t/n)) for t in range(n+1)]
for i,(x,y) in enumerate(pts):          # outline first, one px each side
    for dx,dy in ((-1,0),(1,0),(0,1),(-1,1),(1,1),(0,-1)):
        if p[x+dx,y+dy][3]==0 or i>n-5: p[x+dx,y+dy]=OUT
for i,(x,y) in enumerate(pts):
    if i>=n-3: p[x,y]=STL if i==n-3 else ST   # steel point
    else: p[x,y]=ST if (i//3)%2 else (RED if i%3 else RDK)
for (x,y),c in (((48,30),STD),((47,30),ST),((49,31),ST),((48,32),STD)):  # vamplate at the hand
    p[x,y]=c
im.save(sys.argv[2])
