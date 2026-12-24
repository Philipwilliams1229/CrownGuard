# each new bombardier's armoured look (Bombard Yard, Grand Battery) and rocket look (Flak Crew)
from e1jobs import *
L=[str(i) for i in range(16)]; S=sorted(L)
POS=dict(grenadier=10,oldgunner=0,sapper=0,powdergirl=14,masked=4,bruiser=8)
W=dict(grenadier='man',oldgunner='old man',sapper='man',powdergirl='woman',masked='masked man',bruiser='man')
KP=" Keep the same person, face, headwear, body size, slim proportions, legs, pose and outline. No crosses, no letters, no ground."
if __name__=='__main__':
    J=[]
    for k,p in POS.items():
        pm('g_'+k,f'out/g_{k}/{S[p]}.png',64,72); s=f'forms/bm_g_{k}.png'
        J+=em('g_'+k+'_a',s,f"The same {W[k]}, now wearing a plain fitted steel breastplate and small steel shoulder plates over the same clothes, still holding the same round black bomb with a lit fuse.",(1,),KP)
        J+=em('g_'+k+'_ab',s,f"The same {W[k]} in the same clothes, holding a slim upright red firework rocket with a gold tip and a thin wooden stick in the raised hand instead of the round black bomb. There is no bomb in the hand.",(1,),KP)
    json.dump(J,open('g2.json','w')); print(len(J))
