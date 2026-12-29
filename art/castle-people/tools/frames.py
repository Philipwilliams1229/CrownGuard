#!/usr/bin/env python3
"""The castle people's PixelLab frames, cleaned and kept: frames.py <scratch folder with out/<job>/<i>.png>  ->  ../frames/<who>/<clip>/frame_NN.png + ../frames/clips.json
Feet stand at (30, 60) on 64x64 ((27, 60) the crossbowman), at (42, 80) on the 96x96 attacks. Only cleaning: loose specks, a painted streak where the
engine draws the real arrow, the smear frames of a swing left out."""
import sys,os,json,shutil
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,H+'/../../scripts'); clean=__import__('newhall-frames').clean
S=sys.argv[1]; MEN=('guard','plateguard','farmer','yeoman','levybow','levyknight'); WALL=('wallbow','wallcross','court','court_bald','archmage')
JOB={'guard_front':'guard_front_n1','levyknight_back':'levyknight_back_fix','yeoman_attack':'yeoman_attack_n21','levyknight_attack':'levyknight_attack_n23','court_attack':'court_attack_n1','court_bald_attack':'court_bald_attack_n1','archmage_attack':'archmage_attack_n1'}
DROP={'plateguard_attack':[6],'yeoman_attack':[5,6],'levyknight_attack':[6]}
MS=dict(idle=1800,walk=760,front=760,back=760,attack=1100); out={}
for n in MEN+WALL:
    out[n]={}
    for c in ('idle','walk','front','back','attack') if n in MEN else ('idle','attack'):
        k=f'{n}_{c}'; j=JOB.get(k,k); N=len(os.listdir(f'{S}/out/{j}'))-1; fr=[i for i in range(N) if i not in DROP.get(k,[])]
        d=f'{H}/frames/{n}/{c}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
        for t,i in enumerate(fr):
            im=Image.open(f'{S}/out/{j}/{i}.png').convert('RGBA')
            if k in('wallbow_attack','levybow_attack') and i==13:
                a=np.array(im); a[:, 50:]=0
                if n=='wallbow': a[25:28,47:]=0; a[26,44:46]=0
                im=Image.fromarray(a)
            if k=='wallcross_attack' and i>=13: a=np.array(im); a[:21,36:]=0; im=Image.fromarray(a)   # sparks by his helmet
            clean(im,3 if n in('court','court_bald','archmage') else 12).save(f'{d}/frame_{t:02d}.png')
        w=c=='attack' and n in('guard','plateguard','farmer','yeoman','levyknight')
        out[n][c]=dict(n=len(fr),ms=MS[c],ox=42 if w else 27 if n=='wallcross' else 30,oy=80 if w else 60)
json.dump(out,open(H+'/frames/clips.json','w'),indent=1); print({k:{c:v['n'] for c,v in q.items()} for k,q in out.items()})
