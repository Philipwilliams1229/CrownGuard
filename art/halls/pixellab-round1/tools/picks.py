from compose import *
PT=dict(knight='A',wizard='A',spiker='A',catapult='B',support='B',trapsmith='B',goldworks='A',riverwatch='B',falconry='B',assassin='A',gunpowder='A',sunforge='A',band='B')
PM=dict(knight='B',mage='A',warden='B',engineer='B',smith='B',bombardier='B',musketeer='B',clerk='A',alchemist='B',watchman='B',skiff='A',falconer='A',blade='B',drummer='A',bass='A',fife='A',major='A')
T={h:(TA if k=='A' else TB)[h] for h,k in PT.items()}
M={m:(MA if k=='A' else MB)[m] for m,k in PM.items()}
C={h:(CA if k=='A' else CB)[h] for h,k in PT.items()}
C['band']=[('drummer',-25,30),('fife',25,30),('bass',0,12),('major',56,-3)]
if __name__=='__main__':
    s=Image.new('RGBA',(164*3*5,196*3*3)); 
    for i,h in enumerate(ORDER[1:]):
        im=scene(g(T[h]),C[h],M); im.save(f'sc/P_{h}.png'); s.alpha_composite(im.resize((492,588),0),((i%5)*492,(i//5)*588))
    s.convert('RGB').save('picks.png'); print(s.size)
    for m in M: print(m,g(M[m]).size,end=' ')
