import sys
from PIL import Image
R={'K':'0a0b12','k':'15151d','A':'f4ead4','B':'d6c8b0','C':'a3978a','D':'5f5852','1':'b9b0a4','2':'858078','3':'5c5a58','4':'3e4043','5':'272b30','P':'6a2f97','Q':'502278','R':'381a58','S':'241336','W':'2e6b5a','X':'22493f','Y':'1a302d','o':'e8ffff','t':'2cf0e6','u':'00c6b3','v':'0a7f7c','a':'cdb85e','b':'9c894c','c':'766840','d':'4c4530','e':'302c22','g':'6b5f32','h':'433b24'}
C={k:tuple(int(v[i:i+2],16) for i in(0,2,4)) for k,v in R.items()};L={v:k for k,v in C.items()}
GR=['Kk','ABCD','12345','PQRS','WXYZ','otuv','abcde','gh'];M={c:i for i,g in enumerate(GR) for c in g}
def load(f):
    i=Image.open(f).convert('RGBA');return {(x,y):L.get(i.getpixel((x,y))[:3],'?') for y in range(i.height) for x in range(i.width) if i.getpixel((x,y))[3]>127},i.size
def save(g,s,f):
    i=Image.new('RGBA',s,(0,0,0,0))
    for (x,y),c in g.items():
        if 0<=x<s[0] and 0<=y<s[1]:i.putpixel((x,y),C[c]+(255,))
    i.save(f)
def dump(g,x0,y0,x1,y1):
    print('    '+''.join(str(x//10%10) for x in range(x0,x1)));print('    '+''.join(str(x%10) for x in range(x0,x1)))
    for y in range(y0,y1):print('%3d '%y+''.join(g.get((x,y),'.') for x in range(x0,x1)))
def put(g,x0,y0,rows):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c=='_':g.pop((x0+i,y0+j),None)
            elif c!='.':g[x0+i,y0+j]=c
def despeck(g):
    for _ in range(3):
        n=dict(g)
        for (x,y),c in g.items():
            if M[c] in(0,5):continue
            near=[g.get((x+i,y+j)) for i in(-1,0,1) for j in(-1,0,1) if i or j];s4=[g.get((x+i,y+j)) for i,j in((1,0),(-1,0),(0,1),(0,-1))]
            if c in s4 or near.count(c)>1:continue
            s=[k for k in s4 if k and M[k]==M[c]]
            if len(s)>=2:n[x,y]=max(sorted(set(s)),key=s.count)
        g=n
    return g
