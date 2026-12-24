# King's Band finals: two came out too wide and were redrawn smaller (/v2/resize); the pavilion's posts made taller so hats clear the canopy
from d3sc import *
def seat(src,out,dx=0):
    m=crop(op(src)); c=Image.new('RGBA',(128,152)); c.alpha_composite(m,((128-m.width)//2+dx,146-m.height)); c.save(out); print(out,m.size)
seat('rs/fe_band_aa_s1_0.png','r2/e_band_aa.png'); seat('rs/fe_band_ab_s2_0.png','r2/e_band_ab.png')
UP=15; a=np.array(cl(op('out/fe_band_ba_s2/0.png')))
for x0,x1 in ((30,33),(94,99)):
    for y in range(87,101):
        for x in range(x0,x1+1):
            if a[y,x,3] and a[y,x,1]>40: a[y,x]=[132,16,24,255]
o=np.zeros_like(a); o[73:]=a[73:]; o[73-UP-22-30:73-UP]=a[21:73] if False else a[73-(73-UP-21)-0-(0):73][-(73-UP-21):] if False else o[73-UP-52:73-UP]
o[21-UP:73-UP]=a[21:73]
for y in range(73-UP,73):
    for x0,x1 in ((30,34),(41,44),(82,86),(91,95)): o[y,x0:x1+1]=a[74,x0:x1+1]
Image.fromarray(o).save('r2/e_band_ba.png')
f=o.copy(); y,x=np.mgrid[:152,:128]; keep=(y<58)|(((x>=41)&(x<=44)|(x>=82)&(x<=86))&(y<124)); f[~keep]=0; Image.fromarray(f).save('r2/e_band_ba_front.png')
