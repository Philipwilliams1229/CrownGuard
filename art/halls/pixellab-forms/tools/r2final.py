from fscenes import *
OT={h:dict(v) for h,v in FT.items()}; OM=dict(FM)
for f in ('1','2','3','a','ab','b','ba','bb'): FT['knight'][f]=f'r2/k{f}.png'
FT['knight']['aa']='r2/kaaW_f.png'; FT['wizard'].update(aa='r2/throne_f.png',b='r2/wb0.png',bb='out/r2_bolts_s2/0.png')
FM.update(paladin='r2/paladin_f.png',mb='r2/mb.png',mba='r2/mba.png')
TH=[('Thunderbird','r2/bird_f.png'),('Thundercloud','out/r2_cloud_s2/0.png'),('Gold bolts','out/r2_bolts_s2/0.png'),('Storm crystals','out/r2_crystals_s1/0.png')]

if __name__=='__main__':
    R='/home/user/CrownGuard/art/halls/pixellab-forms/'
    for h in FT:
        for f in FT[h]:
            n=op(FT[h][f]); n=n if h=='knight' and f=='ab' else cl(n); o=Image.open(R+f'picked/{h}_{f}.png').convert('RGBA')
            print(h,f,n.size,o.size,'same' if n.size==o.size and n.tobytes()==o.tobytes() else 'DIFF')
        ims=[one(h,f,H=250 if h=='wizard' else 184) for f in FT[h]]; print(h,[i.size for i in ims[:1]],Image.open(R+h+'.png').size)
    ims=[one('wizard',f,H=250) for f in ('b','ba','bb')]+[one('knight',f,H=250) for f in ('a','aa','ab')]
    S=Image.new('RGBA',(212*6,250)); [S.paste(i,(212*k,0)) for k,i in enumerate(ims)]; S.resize((212*12,500),0).save('r2/final.png')
