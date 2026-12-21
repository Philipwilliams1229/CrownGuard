#!/usr/bin/env python3
"""Barrow Wight B: take the broken circlet off, close the hood over the head, eyes to flame teal.
Reads pass1/wight-B-fix.png (never overwritten), writes pass1/wight-B-nocirclet.png."""
from PIL import Image
import os
R=os.path.join(os.path.dirname(__file__),'..','pass1')
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
NAVY=hx('#0a0d28'); L=hx('#485a54'); M=hx('#334347'); D=hx('#28323e')
im=Image.open(f'{R}/wight-B-fix.png').convert('RGBA'); P=im.load()
for y in range(7,11):
    for x in range(26,40): P[x,y]=(0,0,0,0)
for x in range(29,36): P[x,8]=NAVY
for x in (27,28,36): P[x,9]=NAVY
for x,c in zip(range(29,36),(L,L,M,M,M,D,D)): P[x,9]=c
P[36,10]=NAVY; P[27,10]=NAVY
for x,c in zip(range(28,36),(L,L,L,M,M,M,D,D)): P[x,10]=c
for x in (32,33,34): P[x,11]=M
# eyes: icy blue -> flame teal
for y in range(im.height):
    for x in range(im.width):
        p=P[x,y]
        if p[:3]==hx('#54a4e3')[:3]: P[x,y]=hx('#03e5c1')
        elif p[:3]==hx('#253853')[:3]: P[x,y]=hx('#00877a')
im.save(f'{R}/wight-B-nocirclet.png'); print('ok')
