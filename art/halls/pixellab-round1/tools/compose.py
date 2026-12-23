from lib import *
import json
ORDER='archer knight wizard spiker catapult support trapsmith goldworks riverwatch falconry assassin gunpowder sunforge band'.split()
TA=dict(knight='out/tA_knight/3',wizard='out/tA_wizard/2',spiker='out/tA_spiker/0',catapult='out/tA_catapult/0',support='out/tA_support/2',trapsmith='rs/r_tA_trapsmith_1',goldworks='out/tA_goldworks/1',riverwatch='out/r_tA_riverwatch/0',falconry='out/r_tA_falconry/1',assassin='out/tA_assassin/1',gunpowder='out/tA_gunpowder/2',sunforge='out/tA_sunforge/2',band='rs/r_tA_band_3')
TB=dict(knight='rs/r_tB_knight_1',wizard='out/tB_wizard/1',spiker='out/tB_spiker/0',catapult='rs/r_tB_catapult_1',support='rs/r_tB_support_3',trapsmith='rs/tB_trapsmith_2',goldworks='out/tB_goldworks/2',riverwatch='out/r_tB_riverwatch/0',falconry='out/tB_falconry/0',assassin='rs/r_tB_assassin_3',gunpowder='out/tB_gunpowder/3',sunforge='rs/r_tB_sunforge_3',band='out/tB_band/2')
MA=dict(knight='out/mA_knight/9',mage='out/mA_mage/7',warden='out/r_mA_warden/11',engineer='rs/mA_engineer_0',smith='out/mA_smith/2',bombardier='out/mA_bombardier/1',musketeer='out/mA_musketeer/12',alchemist='out/mA_alchemist/0',clerk='out/r_mA_clerk/2',watchman='out/r_mA_watchman/1',falconer='out/mA_falconer/0',blade='out/mA_blade/1',drummer='out/r_mA_drummer/0',bass='out/mA_bass/1',fife='out/r_mA_fife/0',major='out/r_mA_major/3',skiff='out/mA_skiff/1')
MB=dict(knight='out/r_mB_knight/0',mage='out/mB_mage/1',warden='out/r_mB_warden/12',engineer='rs/mB_engineer_0',smith='out/r_mB_smith/1',bombardier='out/r_mB_bombardier/2',musketeer='out/mB_musketeer/1',alchemist='out/mB_alchemist/0',clerk='out/mB_clerk/11',watchman='out/mB_watchman/0',falconer='out/mB_falconer/12',blade='out/mB_blade/0',drummer='out/mB_drummer/0',bass='out/mB_bass/8',fife='out/mB_fife/1',major='out/mB_major/0',skiff='out/mB_skiff/1')
TF=dict(knight='knight',mage='mage',warden='priest',engineer='engineer',smith='smith',bombardier='bombardier',musketeer='musketeer',alchemist='alchemist',clerk='clerk',watchman='watchman',falconer='falconer',blade='blade',drummer='drum',bass='bass',fife='fife',major='major',skiff='skiff')
# where the crew stands: (who, x from the tower's middle, feet above the tower's foot, 'f' in front / 'r' behind the front rail)
CA=dict(knight=[('knight',-46,-2),('knight',50,-2)],wizard=[('mage',0,107)],spiker=[('engineer',-46,-2)],catapult=[('engineer',-46,-1)],support=[('warden',1,22)],trapsmith=[('smith',-4,2)],goldworks=[('clerk',50,-2)],riverwatch=[('watchman',4,17)],falconry=[('falconer',-4,106)],assassin=[('blade',-44,-3),('blade',50,-3)],gunpowder=[('bombardier',-18,73),('musketeer',14,70)],sunforge=[],band=[('drummer',-18,30),('fife',14,31),('bass',-6,22),('major',46,-3)])
CB=dict(knight=[('knight',-48,-2)],wizard=[('mage',0,118)],spiker=[('engineer',-50,-2)],catapult=[('engineer',-54,0)],support=[('warden',0,30)],trapsmith=[('smith',-52,-2)],goldworks=[('clerk',-46,-2)],riverwatch=[('watchman',16,20)],falconry=[('falconer',0,103)],assassin=[('blade',-52,-3),('blade',4,4)],gunpowder=[('musketeer',15,60),('bombardier',-14,57)],sunforge=[],band=[('drummer',-20,34),('fife',18,34),('bass',0,24),('major',48,-3)])
g=lambda p:crop(op(p+'.png'))
ARCH=crop(op('../pxa/r2_B1_green.png'))
def scene(t,crew,men,W=164,H=196,ground=True,base=14):
    c=turf(W,H) if ground else Image.new('RGBA',(W,H)); cx=W//2; by=H-base
    shadow(c,cx+4,by-4,t.width*.5,max(8,t.width*.13)); c.alpha_composite(t,(cx-t.width//2,by-t.height))
    for who,x,y in crew: stand(c,g(men[who]),cx+x,by-y,sh=(y<8))
    return c
if __name__=='__main__':
    os.makedirs('sc',exist_ok=True)
    for h in ORDER[1:]:
        scene(g(TA[h]),CA[h],MA).save(f'sc/A_{h}.png'); scene(g(TB[h]),CB[h],MB).save(f'sc/B_{h}.png')
    s=Image.new('RGBA',(164*7*2,196*2*4)); 
    for i,h in enumerate(ORDER[1:]):
        for j,k in enumerate('AB'):
            im=Image.open(f'sc/{k}_{h}.png'); s.alpha_composite(im.resize((328,392),0),((i%7)*328,(i//7)*784+j*392))
    s.convert('RGB').save('scenes.png'); print(s.size)
