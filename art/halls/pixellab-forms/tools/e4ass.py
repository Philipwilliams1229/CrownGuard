# the Silent Court's badge: a little gold mask in place of the crescent moon (no religious symbols)
from d3sc import *
a=np.array(cl(op('out/fe_ass_a_s2/0.png')))
for y in range(95,106):                      # cloth back over the crescent, from the same column higher up
    for x in range(63,73): 
        if a[y,x,0]>a[y,x,2]+4 or (64<=x<=71 and 96<=y<=104): a[y,x]=a[y-13,x]
G=["..ddddd..",".dhhggsd.","dhhhgggsd","dhkkgkksd","dhhggggsd","dhhggggsd",".dhgkgsd.",".dhgggsd.","..dgsd...","...dd...."]
P=dict(d=(40,22,30),h=(255,220,120),g=(226,164,56),s=(168,104,40),k=(40,22,30))
for j,r in enumerate(G):
    for i,ch in enumerate(r):
        if ch in P: a[95+j,63+i]=[*P[ch],255]
Image.fromarray(a).save('forms/b_ass_a.png')
if __name__=='__main__': i=op('forms/b_ass_a.png').crop((20,40,120,144)); c=turf(100,104); c.alpha_composite(i); c.resize((800,832),0).save('n1.png')
