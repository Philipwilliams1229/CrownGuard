from compose import *
# the Basilica's windows: the cross-shaped glint out, plain warm panes
a=np.array(op('out/fe_knight_ab_s1/0.png'))
for x0 in (39,68):
    for y in range(110,121):
        for x in range(x0,x0+8):
            k=(y-110)/10; a[y,x]=(255,int(222-34*k),int(96-44*k),255)
    a[111:114,x0+1]=(255,240,170,255); a[111,x0+2]=(255,240,170,255)
Image.fromarray(a).save('forms/f_knight_ab.png')
# the Paladin hall's round window (cross-shaped bars) -> the champion hall's gold sun, the same roof
a=np.array(op('out/fe_knight_a_s1/0.png')); b=np.array(op('out/fe_knight_aa_s1/0.png')); X0,Y0,X1,Y1=47,83,63,99
a[Y0:Y1,X0:X1]=b[Y0:Y1,X0:X1]; Image.fromarray(a).save('forms/f_knight_a.png')
FT=dict(wizard={'1':'out/fe_wizard_1_s2/0.png','2':'out/fe_wizard_2_s1/0.png','3':'forms/bw3.png','a':'out/fe_wizard_a_s1/0.png','aa':'out/fe_wizard_aa_s1/0.png','ab':'out/fe_wizard_ab_s2/0.png','b':'out/fe_wizard_b_s2/0.png','ba':'out/fe_wizard_ba_s2/0.png','bb':'out/fe_wizard_bb_s2/0.png'},
 knight={'1':'out/fe_knight_1_s2/0.png','2':'out/fe_knight_2_s2/0.png','3':'forms/bk3.png','a':'forms/f_knight_a.png','aa':'out/fe_knight_aa_s1/0.png','ab':'forms/f_knight_ab.png','b':'out/fe_knight_b_s2/0.png','ba':'out/fe_knight_ba_s2/0.png','bb':'out/fe_knight_bb_s1/0.png'})
FM=dict(m1='out/fm_mage1/6.png',m2='out/fm_mage2/0.png',m3='forms/mage3.png',ma='out/fm_mage_a/1.png',maa='out/fm_mage_aaE_s2/0.png',mab='out/fm_mage_ab/7.png',mb='out/fm_mage_b/0.png',mba='out/fm_mage_ba/1.png',mbb='out/fm_mage_bb/0.png',
 knight='forms/knightB.png',paladin='out/fm_paladin/1.png',champion='rs/fm_champion_8.png',errant='rs/fm_errant_0.png',errantbow='out/fm_errantbow/12.png',lancer='rs/fm_lancerE_s1_0.png')
K=lambda n,*p:[(n,x,y) for x,y in p]
FC=dict(wizard={f:[('m'+f,0,h)] for f,h in {'1':79,'2':93,'3':107,'a':107,'aa':107,'ab':107,'b':107,'ba':107,'bb':107}.items()},
 knight={'1':K('knight',(-62,-6)),'2':K('knight',(-62,-6),(64,-6)),'3':K('knight',(-66,4),(-34,-18),(66,-6)),
 'a':K('paladin',(-66,4),(-30,-20),(66,-6)),'aa':K('champion',(-58,-12)),'ab':K('paladin',(-66,4),(-30,-20),(66,-6)),
 'b':K('errant',(-74,4),(74,4),(-48,-18),(48,-18)),'ba':K('lancer',(-62,-14),(66,-20)),'bb':K('errant',(-72,2),(-44,-18))+K('errantbow',(76,2),(46,-18))})
def one(h,f,W=212,H=None,man=None,src=None):
    H=H or (216 if h=='wizard' else 184); base=34
    c=turf(W,H); t=op(src or FT[h][f]) if f=='ab' and h=='knight' and not src else cl(op(src or FT[h][f])); cx=W//2; by=H-base
    bb=t.getbbox(); shadow(c,cx+4,by-3,42 if h=='wizard' else 46,9 if h=='wizard' else 14)
    c.alpha_composite(t,(cx-t.width//2,by-(t.height-6)))
    for who,x,y in sorted(FC[h][f],key=lambda m:-m[2]): stand(c,crop(op(FM[who])),cx+x,by-y,sh=y<8)
    return c
if __name__=='__main__':
    for h in FT:
        for f in FT[h]: one(h,f).save(f'fsc/{h}_{f}.png')
    for h in FT:
        ims=[Image.open(f'fsc/{h}_{f}.png') for f in FT[h]]; w,H=ims[0].size; S=Image.new('RGB',(w*3*2,H*3*2))
        for i,im in enumerate(ims): S.paste(im.resize((w*2,H*2),0),((i%3)*w*2,(i//3)*H*2))
        S.save(f'fsc_{h}.png'); print(S.size)
