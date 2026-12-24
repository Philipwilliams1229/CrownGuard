from finish import *
A='ch/Idle/animations/'
a=load(A+'walk-side-a/south'); c=load(A+'walk-side-c/south')
sets={'side':[a[1],a[2],a[4],a[5],c[1],c[3],c[5],c[6]],'front':load(A+'walk-front-a/south-west'),'back':load(A+'walk-back-c/north-east')}
FIX={0:[(98,204,104,214)],3:[(94,205,100,213)]}
rows=[]
for v,fs in sets.items():
    r=[]
    for i,f in enumerate(fs):
        im,h,t=do(f,v,i*math.pi/4); 
        if v=='side' and i in FIX:
            q=im.load()
            for x0,y0,x1,y1 in FIX[i]:
                for yy in range(y0,y1):
                    for xx in range(x0,x1):
                        if q[xx,yy][3] and (kind(q[xx,yy])=='r' or lum(q[xx,yy])<45): q[xx,yy]=(0,0,0,0)
        im=ink(im); g,d=ground(im); r.append(g); print(v,i,'head',h[1],h[2]+d,round(h[0]),'tower',t,'shift',d)
    save(r,'out/walk/'+{'side':'south-east','front':'south','back':'north'}[v]); rows+=r
view([f.crop((62,78,172,224)) for f in rows],3,'w.png',cols=8)
