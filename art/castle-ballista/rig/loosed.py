"""the fired machine, level: PixelLab's sprung bow (F0) on its loaded body (L0), the bolt lifted out"""
from PIL import Image
L=Image.open('L0.png').convert('RGBA'); F=Image.open('F0.png').convert('RGBA'); O=L.copy(); N=(0,0,0,0)
for k in range(3):
    X=1+69*k; ink=(5,5,8,255)
    pal=[c for n,c in L.crop((X,0,X+68,72)).getcolors(9999) if c[3]]
    near=lambda p:min(pal,key=lambda c:sum((a-b)**2 for a,b in zip(c,p[:3])))
    g=lambda x,y:L.getpixel((X+x,y)); put=lambda x,y,p:O.putpixel((X+x,y),p)
    for y in range(22,26):                       # leavings of the string over the stock
        for x in range(34,42): put(x,y,N)
    for y in range(6,50):
        lim=36 if y<22 or y>=37 else 29
        for x in range(0,lim):
            p=F.getpixel((X+x,y)); white=p[3]>127 and min(p[:3])>150 and max(p[:3])-min(p[:3])<40 and (y>36 and (x>27 or y>47))
            put(x,y,near(p) if p[3]>127 and not white else N)
    # the bolt out of its groove: the stock's own top line is the new edge
    nut=range(43,50)
    for x in range(29,50):
        col=[g(x,y) for y in range(24,32)]
        top=29 if k!=1 else 30
        for y in range(24,top):
            if x in nut and y<29 :
                p=g(x,y); blue=p[3]>127 and p[2]>p[0]+18 or p[3]>127 and max(p[:3])<30
                if blue: continue
                if p[3]>127: put(x,y,(0x25,0x39,0x67,255)); continue
            put(x,y,N)
        put(x,top,ink)
        if k==1 and x in nut and x>43:
            for y in (28,29): put(x,y,(0x25,0x39,0x67,255) if 44<x<49 else ink)
        if k==1: put(x,31,L.getpixel((X+x,31)))
for k in range(3):                               # specks: a pixel or two with nothing beside them
    X=1+69*k; seen=set()
    for y in range(72):
        for x in range(68):
            if (x,y) in seen or not O.getpixel((X+x,y))[3]: continue
            st=[(x,y)]; seen.add((x,y)); c=[]
            while st:
                a,b=st.pop(); c.append((a,b))
                for dx in(-1,0,1):
                    for dy in(-1,0,1):
                        q=(a+dx,b+dy)
                        if q not in seen and 0<=q[0]<68 and 0<=q[1]<72 and O.getpixel((X+q[0],q[1]))[3]: seen.add(q); st.append(q)
            if len(c)<30:
                print(k,len(c),c[0])
                for a,b in c: O.putpixel((X+a,b),N)
O.save('F1.png')
