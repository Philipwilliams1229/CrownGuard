# bandstand banners: the heralds' tiny gold marks read as crosses (gone); the drummers' badge is a plain little drum
from d3sc import *
a=np.array(cl(op('out/fe_band_b_s2/0.png')))
for x0,y0,x1,y1 in ((42,71,45,82),(83,71,86,82),(30,90,33,97),(95,89,98,98)):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            if a[y,x,1]>40: a[y,x]=[126,12,20,255] if (x+y)%3 else [140,16,24,255]
Image.fromarray(a).save('r2/band_b.png')
a=np.array(cl(op('out/fe_band_a_s2/0.png')))
G=["s.....s",".s...s.","..s.s..","ggggggg","hwbwbwg","hbwbwbg","hwbwbwg","ggggggg",".ggggg."]
P=dict(s=(226,190,130),g=(196,136,56),h=(240,196,104),w=(232,222,200),b=(38,52,104))
for ox in (33,88):
    for y in range(74,89): 
        for x in range(ox-1,ox+8):
            if a[y,x,0]>60: a[y,x]=[38,54,112,255]
    for j,r in enumerate(G):
        for i,ch in enumerate(r):
            if ch in P: a[76+j,ox+i]=[*P[ch],255]
Image.fromarray(a).save('r2/band_a.png')
if __name__=='__main__':
    c=turf(200,110); c.alpha_composite(op('r2/band_a.png').crop((20,50,110,152)),(4,4)); c.alpha_composite(op('r2/band_b.png').crop((20,50,110,152)),(104,4)); c.resize((1200,660),0).save('n1.png')
