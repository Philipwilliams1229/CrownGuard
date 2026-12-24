import sys
from lib import *
def sheet(ps,out,z=3,cols=8,H=None):
    I=[op(p) for p in ps]; w=max(i.width for i in I); h=max(i.height for i in I); r=(len(I)+cols-1)//cols
    S=turf((w+4)*min(cols,len(I)),(h+4)*r)
    for k,i in enumerate(I): S.alpha_composite(cl(i),((k%cols)*(w+4)+(w-i.width)//2,(k//cols)*(h+4)+h-i.height))
    S.resize((S.width*z,S.height*z),0).convert('RGB').save(out); print(out,S.size)
if __name__=='__main__':
    e=lambda h,fs:[f'out/fe_{h}_{f}_s{s}/0.png' for f in fs for s in (1,2)]
    sheet(e('archer','12ab'),'r2/l_archer.png',2)
    sheet(e('spiker','12ab'),'r2/l_spiker.png',2)
    sheet(e('support','12ab'),'r2/l_support.png',2)
    import glob
    sheet(e('catapult','12')+sorted(glob.glob('out/fc_catapult_a/*.png'))+sorted(glob.glob('out/fc_catapult_b/*.png'))+sorted(glob.glob('out/fo_ballista/*.png')),'r2/l_cat.png',3,4)
    for g_ in (('briar','hawkeye','longbow','dragonslayer'),('ward_a','ward_aa','ward_ab'),('ward_b','ward_ba','ward_bb')):
        sheet([f'out/fm_{n}/{i}.png' for n in g_ for i in range(16) if os.path.exists(f'out/fm_{n}/{i}.png')],f'r2/l_m_{g_[0]}.png',2,16)
