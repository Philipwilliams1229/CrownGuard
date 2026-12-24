from snap import *
from headfix import head
g,s=snap('raw/kneel-1.png')
fist={q for q in g if q[0]>=92 and 80<=q[1]<=92 and not(q[0]<94 and q[1]<82)}
wipe=[q for q in g if (q[0]>=80 and q[1]<80) or (80<=q[0]<92 and q[1]<86)]
for y in range(84,90):
    for x in range(80,92):
        if (x,y) not in fist and g.get((x,y)) in('1','A','2','B','4','3') and y<89:g[x,y]='k'   # the smeared jaw
g=head(g,(78,65),2,fist,wipe,dim=True)
save(g,s,'k-kneel.png')
