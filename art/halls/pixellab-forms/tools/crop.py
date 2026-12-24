# today's forms cut out of the hall-render sheets, turf removed: td/<hall>_<form>.png (1x art px)
from lib import *
F=['1','2','3','a','aa','ab','b','ba','bb']; os.makedirs('td',exist_ok=True)
import sys
for h in sys.argv[1:] or ('archer','spiker','catapult','support'):
    s=Image.open(f'/home/user/CrownGuard/.shots/f9_{h}.png').convert('RGBA'); cw,ch=s.width//5,s.height//2
    for i,f in enumerate(F):
        c=s.crop((i%5*cw,i//5*ch,(i%5+1)*cw,(i//5+1)*ch)).resize((cw//2,ch//2),0); a=np.array(c); q=a[...,:3].astype(int)
        near=np.min([np.abs(q-g).sum(-1) for g in np.array([[130,178,86],[118,165,78],[143,189,96]])],0)<16; a[near]=0
        c=Image.fromarray(a); c.crop(c.getbbox()).save(f'td/{h}_{f}.png')
