from clean import *
M='out/'; bad=0
HV={'south-east':'side','south':'front','north':'back'}; G={'side':(108,130),'front':(107,130),'back':(113,126)}
tot=set()
for c in ('walk','idle','attack','groundbreaker'):
    for d in sorted(os.listdir(M+c)):
        fs=load(f'{M}{c}/{d}'); v=HV[d]; h=HEAD[v]; hp=h.load(); n=sum(1 for p in h.get_flattened_data() if p[3]); res=[]
        for f in fs:
            s,x,y=find(f,h,G[v],rx=30,ry=45); p=f.load()
            eq=sum(1 for j in range(h.height) for i in range(h.width) if hp[i,j][3] and p[x+i,y+j]==hp[i,j]); res.append((round(100*eq/n),x,y))
        cols=set(p[:3] for f in fs for p in f.get_flattened_data() if p[3]); tot|=cols
        blue=sum(1 for f in fs for p in f.get_flattened_data() if p[3] and p[2]>p[0]+22 and p[2]>40)
        semi=sum(1 for f in fs for p in f.get_flattened_data() if 0<p[3]<255)
        print(c,d,len(fs),'colours',len(cols),'blue',blue,'semi',semi,'soles',[f.getbbox()[3] for f in fs]); print('   head match%,x,y',res)
print('all colours',len(tot))
st={'se':'south-east','south':'south','north':'north'}
for a in st:
    im=Image.open(a+'.png').convert('RGBA'); x=[i for i in range(256) for y in range(206,220) if im.getpixel((i,y))[3]]; print(a,'feet mid',(min(x)+max(x))/2)
