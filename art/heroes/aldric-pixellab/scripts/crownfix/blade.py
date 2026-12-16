import sys;sys.path.insert(0,'.')
from px import load
from fix import save
C='../cape/opt_capeA/frames/front/'
w,a=load(C+'frame_006.png'); w,b=load(C+'frame_007.png')
L=lambda c: c[3] and min(c[:3])>110
X0,X1=25,31
for y in range(54,73):
    for x in range(X0,X1):
        if L(a[y*w+x]):
            # fill from nearest non-light pixel in row, prefer right (dark)
            for dx in (2,-2,3,-3,1,-1):
                c=a[y*w+x+dx]
                if c[3] and not L(c): a[y*w+x]=c; break
for y in range(54,73):
    for x in range(X0,X1):
        if L(b[y*w+x]): a[y*w+x]=b[y*w+x]
save(a,w,'front/frame_006.png')
