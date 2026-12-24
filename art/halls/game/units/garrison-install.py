import sys,os,glob,json,shutil
sys.path.insert(0,'/home/user/CrownGuard/scripts'); import importlib.util
sp=importlib.util.spec_from_file_location('nf','/home/user/CrownGuard/scripts/newhall-frames.py'); nf=importlib.util.module_from_spec(sp); sp.loader.exec_module(nf)
from PIL import Image
U='/home/user/CrownGuard/art/halls/game/units'
def put(who,clip,src,specks=9):
    d=f'{U}/{who}/{clip}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d); fs=sorted(glob.glob(f'out/{src}/*.png'),key=nf.num)
    if src.startswith(('knight_w','bow_w')) and len(fs)==8 and src[-1] in 'SFe': pass
    elif len(fs) in (9,17): fs=fs[:-1]           # the last frame is the first again
    for i,f in enumerate(fs): nf.clean(Image.open(f),specks).save(f'{d}/frame_{i:03d}.png')
def unit(who,clips):
    out={}
    for c,(src,ms,ox,oy,*order) in clips.items():
        if not os.path.isdir('out/'+src): print('MISSING',who,c,src); return
        put(who,c,src); e=dict(dir=c,ms=ms,ox=ox,oy=oy)
        if order: e['order']=order[0]
        out[c]=e
    json.dump(dict(base=f'art/halls/game/units/{who}',note='The Knight Garrison\'s men, PixelLab (scripts/build-hall-units.sh). walk = the side view, front = south, back = north; the anchor is the feet, one spot a view.',clips=out),open(f'{U}/{who}.json','w'),indent=1)
    print(who,'ok')
CB=os.environ.get('CB','champ_back2')
unit('knight',dict(idle=('knight_idle',1800,32,60),walk=('knight_walk2',760,32,60),front=('knight_wS',760,30,60),back=('knight_back',760,32,60),attack=('knight_atk88',700,40,84,[0,2,4,5,7,8,10,11,12,13,14,15])))
unit('paladin',dict(idle=('paladin_idle',1900,32,60),walk=('paladin_walk',780,32,60),front=('paladin_front',780,35,60),back=('paladin_back',780,32,60),attack=('paladin_atk88',740,40,84,[0,5,6,9,10,11,12,13,14,15,0])))
unit('champion',dict(idle=('champ_idle',2300,40,76),walk=('champ_walk',900,40,76),front=('champ_front',900,36,76),back=(CB,900,38.5,76),attack=('champ_atk',860,42,92,[0,1,2,4,6,8,9,11,12,13,14,15])))
unit('errant',dict(idle=('errant_idle',2000,32,60),walk=('errant_walk',740,32,60),front=('errant_front',740,30.5,60),back=('errant_back',740,31.5,60),attack=('errant_atk',620,38,84,[0,3,5,7,9,11,12,13,14,15])))
unit('errantBow',dict(idle=('bow_idle',2200,32,60),walk=('bow_walk',760,32,60),front=('bow_wF',760,29.5,59),back=('bow_back',760,31,60),attack=('bow_atk',770,40,76,[0,1,2,4,7,10,11,12,13,14,15,0])))
unit('errantRider',dict(idle=('lancer_idle',1800,48,92),walk=('lancer_walk',620,48,92),front=('lancer_front',620,48,93),back=('lancer_back',620,46,93),attack=('lancer_atk',590,56,120,[7,8,9,10,12,12,12,10,9,8])))
