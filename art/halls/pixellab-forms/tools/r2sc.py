from fscenes import *
OT={h:dict(v) for h,v in FT.items()}; OM=dict(FM)
for f in ('1','2','3','a','ab','b','ba','bb'): FT['knight'][f]=f'r2/k{f}.png'
FT['knight']['aa']='r2/kaa_f.png'; FT['wizard'].update(aa='r2/throne_f.png',b='r2/wb0.png',bb='r2/bird_f.png')
FM.update(paladin='r2/paladin_f.png',mb='r2/mb.png',mba='r2/mba.png')
TH=[('Thunderbird','r2/bird_f.png'),('Thundercloud','out/r2_cloud_s2/0.png'),('Gold bolts','out/r2_bolts_s2/0.png'),('Storm crystals','out/r2_crystals_s1/0.png')]
if __name__=='__main__':
    S=Image.new('RGBA',(150*6,250))
    L=[one('wizard',f,H=250) for f in ('aa','b','ba')]+[one('wizard','bb',H=250,src=s) for _,s in TH]
    S=Image.new('RGBA',(150*7,250)); [S.paste(i.crop((31,0,181,250)),(150*k,0)) for k,i in enumerate(L)]
    S.resize((2100,500),0).save('r2/scw.png')
    ims=[one('knight',f) for f in FT['knight']]+[one('knight','aa',src='r2/kaaW_f.png')]; S=Image.new('RGBA',(212*5,184*2)); [S.paste(i,(212*(k%5),184*(k//5))) for k,i in enumerate(ims)]
    S.resize((2120,736),0).save('r2/sck.png')
