from w1 import *
C=[108,97,85,80,82,103]+[108]*6
TB=[109,100,92,88,92,102,104,105,106,107,108,108]
XB=[48,50,50,48,46,48,47,47,47,47,48,48]
CS=[117]*7+[110,98,91,93,109]
TS=[114,115,115,116,116,117,117,112,105,99,101,113]
XS=[134,134,134,134,133,133,133,131,130,132,136,134]
RB=[66,67,66,66,66,67,66,66,65,65,65,66]
rope=lambda c:c[3] and c[0]-c[2]>40 and c[0]/max(1,c[1])>1.4
def frame(i,fb,fs,only_fix=False):
    s=F[i];sp=s.load();o=s.copy();p=o.load();c=C[i];d=TB[i]-c
    cols={}
    for x in range(30,[69,65,64,65,63][i]+1 if i<5 else RB[i]+3):
        top=None
        for y in range(c,c-34,-1):
            if rope(sp[x,y]): top=y+2;break
        if top is None:
            y=c
            while y>c-34 and not sp[x,y][3]: y-=1
            if y<=c-34: continue
            while sp[x,y][3]: y-=1
            top=y+1
        if top>c: continue
        e=top
        while e<=c and sp[x,e][3]: e+=1
        e-=1
        if e<top or (x>=RB[i]-3 and e>=c): continue
        if not any(sp[x,y][0]>sp[x,y][2]+5 and not rope(sp[x,y]) and sum(sp[x,y][:3])>150 or sp[x,y][0]>sp[x,y][1]+12 for y in range(top,e+1)) and x>52: continue
        cols[x]=(top,e)
    # take the old hand and the arm away
    for x,(t,e) in cols.items():
        for y in range(t,e+1): p[x,y]=(0,0,0,0)
    for y in range(c+1,min(156,c+29)):
        for x in range(26,RB[i]): p[x,y]=(0,0,0,0)
    arm=Image.new('RGBA',s.size);a=arm.load()
    for x,(t,e) in cols.items():
        L=c-t+1;k=(L+d)/L if L>3 else 1
        n=max(1,round((e-t+1)*k)) if L>3 else e-t+1
        off=d if L<=3 else 0
        for j in range(n): 
            yy=t+j+off
            if yy<=TB[i]: a[x,yy]=sp[x,min(e,t+int((j+.5)*(e-t+1)/n))]
    # close any nick the per-column stretch left in the outline
    q=arm.copy().load()
    for y in range(70,TB[i]+1):
        for x in range(30,70):
            if not q[x,y][3] and not p[x,y][3] and any(q[x+u,y+v][3] and sum(q[x+u,y+v][:3])>170 for u,v in((1,0),(-1,0),(0,1))): a[x,y]=INK+(255,)
    o.alpha_composite(arm)
    # small arm
    c=CS[i];d=TS[i]-c;y0=c-14;p=o.load();R={}
    for y in range(y0,c+1):
        l=r=XS[i]
        while sp[l-1,y][3] and l>123: l-=1
        while sp[r+1,y][3]: r+=1
        R[y]=[(x,sp[x,y]) for x in range(l,r+1)]
        for x,_ in R[y]: p[x,y]=(0,0,0,0)
    for y in range(c+1,c+14):
        for x in range(120 if y<116 else 123,152): p[x,y]=(0,0,0,0)
    n=15+d
    for j in range(n):
        for x,cc in R[y0+min(14,int((j+.5)*15/n))]: p[x,y0+j]=cc
    sm=Image.new('RGBA',s.size);sm.alpha_composite(fs,(XS[i]-11,TS[i]+1-1));bg=Image.new('RGBA',s.size);bg.alpha_composite(fb,(XB[i]-19,TB[i]))
    o.alpha_composite(sm);o.alpha_composite(bg)
    return o
def crumbs(o,big=30):
    p=o.load();seen=set();n=[]
    for y in range(156):
        for x in range(192):
            if p[x,y][3] and (x,y) not in seen:
                st=[(x,y)];seen.add((x,y));c=[]
                while st:
                    a,b=st.pop();c.append((a,b))
                    for u in(-1,0,1):
                        for v in(-1,0,1):
                            t=(a+u,b+v)
                            if 0<=t[0]<192 and 0<=t[1]<156 and p[t][3] and t not in seen: seen.add(t);st.append(t)
                n.append((len(c),c[0]))
                if len(c)<big:
                    for t in c:p[t]=(0,0,0,0)
    return n
if __name__=='__main__':
    b,s=big(),small();O=[frame(i,b,s) for i in range(12)]
    for i,o in enumerate(O): print(i,crumbs(o),o.getbbox())
    import os;os.makedirs('o',exist_ok=True)
    for i,o in enumerate(O): o.save(f'o/frame_{i:03d}.png')
    row([O[0],b,s],7).save('c.png');sheet(O,(24,34,152,138),4,4,'v.png',0)
