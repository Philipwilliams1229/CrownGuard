"""r2-wraith-stills.py <out dir>: the wraith's round 2 south.png / north.png stills, from old-r1/walk + the final's claw."""
from PIL import Image
import sys,os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..");OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
side=Image.open(F+"/pass1/wraith-r2-2b-hand3b.png").convert("RGBA");S=side.load()
def load(d):return Image.open(f"{F}/frames/wraith/{'old-r1/walk' if os.path.isdir(F+'/frames/wraith/old-r1') else 'walk'}/{d}/frame_000.png").convert("RGBA")
def hand(P,dx,dy,mir):
    for y in range(15,26):
        for x in range(31,42):
            if x<33 and y>=21: continue
            p=S[x,y]
            if p[3]<128: continue
            P[(dx-x) if mir else (x+dx),y+dy]=p
C=(0,0,0,0)
# --- south
a=load("south");P=a.load()
for y in range(20,38):
    for x in range(34,46):
        P[x,y]=C
for x in(32,33):P[x,26]=C
P[33,25]=P[34,21]=(5,5,20,255)
hand(P,3,4,False)
INK=(10,12,28,255)
for y in range(36,56):
    for x in range(0,56):
        p=P[x,y]
        if not p[3]:continue
        if x>=25 and y>=41 or (p[1]>p[0]+18 and p[1]>p[2]-2) or (x in(20,33) and y>=42) or y>=44: P[x,y]=C
        elif min(p[:3])>150: P[x,y]=(95,90,110,255)
P[28,40]=INK;P[27,40]=(62,60,78,255);P[27,41]=INK;P[26,41]=(62,60,78,255);P[25,41]=INK;P[26,42]=INK;P[24,41]=INK
P[23,40]=(62,60,78,255);P[22,41]=INK;P[21,42]=P[21,43]=INK
a.save(OUT+"/south.png")
# --- north
b=load("north");P=b.load()
for y in range(18,38):
    for x in range(8,18):P[x,y]=C
for y in range(26,38):
    for x in range(8,22):
        if x<=20 or P[x,y][1]>130: P[x,y]=C
for y in range(21,26):P[18,y]=INK if y==25 else P[18,y]
hand(P,48,4,True)
for y in range(41,56):
    for x in range(56):P[x,y]=C
for y in range(35,41):
    for x in range(28,33):P[x,y]=C
PUR=(75,66,92,255);DP=(48,44,72,255)
for y in range(35,40):
    P[29,y]=INK if y>36 else DP;P[30,y]=C if y>37 else INK;P[31,y]=INK if y>36 else DP
P[28,35]=P[28,36]=DP;P[28,37]=P[28,38]=DP;P[28,39]=INK;P[32,35]=PUR;P[32,36]=DP;P[32,37]=DP;P[32,38]=INK
# one strap, his right shoulder (viewer's right from behind) to his left hip, carrying on the front's; the X's other
# arm goes back to cloth
strap={(x,y) for y in range(14,28) for x in range(22,40) if P[x,y][3] and P[x,y][0]>P[x,y][2]+30 and P[x,y][0]>P[x,y][1]+15}
tone={}
for x,y in strap:
    if abs(x-(35.7-(y-16.5)*1.2))<=1.3:
        v=P[x,y][0]+P[x,y][1]; tone[x,y]=(116,66,42,255) if v>250 else (80,52,46,255) if v>190 else (58,46,54,255)
    else:
        q=min(((a,c) for a in range(20,40) for c in range(14,30) if P[a,c][3] and (a,c) not in strap and sum(P[a,c][:3])>75),
              key=lambda q:(abs(q[0]-x)+1.5*abs(q[1]-y),q))
        tone[x,y]=P[q]
for q,c in tone.items():P[q]=c
b.save(OUT+"/north.png")
