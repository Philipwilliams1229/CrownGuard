"""shieldswap.py: templar 1's round sun shield on templar 2 (owner, 2026-12-30: "This one but with the shield from Templar 1"). Run in round1/.
prep: takes the kite off, lays the round one on, writes the gap that is left (work/templar_in.png, work/templar_mask.png) for PixelLab to fill."""
from PIL import Image
import numpy as np, os
a=Image.open('tries/S2_templar/0.png').convert('RGBA'); b=Image.open('tries/R1_templar/2.png').convert('RGBA')
A=np.array(a); B=np.array(b)
def shield():                                # rows of the round shield's outline, read off the drawing
    m=np.zeros(B.shape[:2],bool)
    for y in range(21,40):
        t=min(y-21,39-y); l=[35,34,33,33,32,32,32,32,32,32][min(t,9)]
        m[y,l:44]=B[y,l:44,3]>128
    return m
def kite():
    m=np.zeros(A.shape[:2],bool)
    for y in range(19,46):
        l=31 if y<40 else 31+(y-39)
        m[y,l:46]=A[y,l:46,3]>128
    m[19:23,31:36]=False; m[43:,:36]=False
    return m
def prep(dx=-1,dy=2):
    o=A.copy(); k=kite(); o[k]=0; s=shield(); ys,xs=np.nonzero(s); n=np.zeros_like(k)
    o[ys+dy,xs+dx]=B[ys,xs]; n[ys+dy,xs+dx]=True
    return Image.fromarray(o),k&~n
if __name__=='__main__':
    o,g=prep(); os.makedirs('work',exist_ok=True); o.save('work/templar_in.png'); Image.fromarray((g*255).astype('uint8')).save('work/templar_gap.png')
