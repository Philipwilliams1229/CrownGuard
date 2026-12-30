#!/usr/bin/env python3
"""The helpers' PixelLab frames, cleaned and kept: frames.py <scratch folder with out/<job>/<i>.png>  ->  ../frames/<who>/<clip>/frame_NN.png + ../frames/clips.json
Feet stand at (30, 60) on 64x64, at (42, 80) on 96x96. Only cleaning: loose specks, the smear frames of a swing left out, sparks and the thrown stone wiped
(the game throws its own)."""
import sys,os,json,shutil
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,H+'/../../scripts'); clean=__import__('newhall-frames').clean
S=sys.argv[1]
W=[0,1,2,3,4,5,6,7]; R=[1,2,3,4,5,6,7]
C=dict(squire=dict(idle=('squire_idle',W,1800),walk=('squire_walk',W,760),front=('squire_front',W,760),back=('squire_back',W,760),attack=('squire_attack',[0,1,2,3,4,5,7,8,9,10,14,15],1100)),
 ranger=dict(idle=('ranger_idle',W,1800),walk=('ranger_walk',W,760),front=('ranger_front',W,760),back=('ranger_back',W,760),attack=('ranger_attack_4',[0,1,3,4,5,6,7,8,9,12,13,14,15],1100)),
 templar=dict(idle=('templar_idle',W,1800),walk=('templar_walk',W,760),front=('templar_front',W,760),back=('templar_back_fix',W,760),attack=('templar_attack',[0,1,2,3,4,6,7,8,9,12,13,14,15],1100)),
 apprentice=dict(idle=('apprentice_idle',W,1800),walk=('apprentice_walk',W,760),front=('apprentice_front',W,760),back=('apprentice_back',W,760),attack=('apprentice_attack',[0,1,2,3,4,5,6,8,10,11,12,14,15],1200)),
 mason=dict(run=('mason_run',R,480),climb=('mason_climb',W,900),hammer=('mason_hammer',[0,1,2,3,4,5,7,8,9,14,15],1000),jump=('mason_jump',[0,1,2,3,5,6,8,9,11,12,14,15],1300),work=('mason_work_3',[0,1,2,3,7,7,8,9,10,14,14,15],1700)),
 hod=dict(runload=('hod_runload',R,480),run=('hod_run',R,480),hand=('hod_hand',[0,1,2,3,4,5,6,7,9,10,11,12,13,14,15],1600)),
 setter=dict(runload=('setter_runload',W[1:]+[8],480),run=('setter_run',R,480),pick=('setter_pick',[0,1,2,3,4,5,7,8,9,10,12,13,14,15],1600)))
def wipe(k,i,a):
    if k=='mason_work': 
        if i in (7,14): a[47:,41:]=0; a[:,55:]=np.where((np.arange(64)[:,None,None]>44)|(np.arange(55,64)[None,:,None]>61),0,a[:,55:])
    if k=='setter_pick' and i>=13: a[:40,70:]=0; a[:, 88:]=0
    if k=='ranger_attack' and i==1: a[:,58:]=0
    if k=='ranger_attack' and i==12: a[:,60:]=0
    if k=='hod_hand' and i==12:               # his stone went blue on this one frame: the warm grey of the frame before
        for y in range(0,28):
            for x in range(96):
                r,g,b,al=map(int,a[y,x])
                if al and b>r+4 and r>60: v=(r+g+b)//3; a[y,x,:3]=(min(255,v+14),min(255,v+6),max(0,v-14))
    return a
out={}
for n,q in C.items():
    out[n]={}
    for c,(j,fr,ms) in q.items():
        d=f'{H}/frames/{n}/{c}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
        for t,i in enumerate(fr):
            im=Image.fromarray(wipe(f'{n}_{c}',i,np.array(Image.open(f'{S}/out/{j}/{i}.png').convert('RGBA')))); w=im.width==96
            clean(im,3 if n=='apprentice' else 12).save(f'{d}/frame_{t:02d}.png')
        out[n][c]=dict(n=len(fr),ms=ms,ox=42 if w else 30,oy=80 if w else 60)
json.dump(out,open(H+'/frames/clips.json','w'),indent=1); print({k:{c:v['n'] for c,v in q.items()} for k,q in out.items()})
