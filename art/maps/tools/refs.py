from PIL import Image, ImageDraw
import numpy as np, glob, os
import os; R=os.path.dirname(os.path.abspath(__file__))+'/../../../'
def shot(n): 
    im=Image.open(R+f'.shots/boards/{n}_noon.png').convert('RGB'); return im.resize((1680,1120),Image.NEAREST)
D=3360/2353/2
def crop(im,x0,y0,x1,y1,name): c=im.crop([int(v*D) for v in(x0,y0,x1,y1)]); c.save(name); return c
m,g,u=shot('millrace'),shot('greenwood'),shot('gullwick')
crop(m,1055,15,1225,170,'r_oak.png');crop(g,500,1185,715,1385,'r_oak2.png');crop(m,1760,140,1860,300,'r_pine.png')
crop(g,1830,335,1975,570,'r_birch.png');crop(m,1220,145,1350,305,'r_willow.png');crop(m,1850,635,2045,725,'r_rock.png')
crop(m,835,660,1010,830,'r_mill.png');crop(m,1525,0,1740,170,'r_farm.png');crop(u,1875,680,1970,835,'r_tower.png')
crop(m,0,940,360,1300,'r_cave.png');crop(m,770,235,975,485,'r_bridge.png')
# layout guide 512
A=512
S2=4
im=Image.new('RGB',(A*S2,A*S2),(110,165,62));d=ImageDraw.Draw(im)
s=lambda *v:[k*S2 for k in v]
d.rounded_rectangle(s(14,14,350,350),radius=74*S2,fill=(205,160,100)); d.rounded_rectangle(s(140,140,224,224),radius=26*S2,fill=(110,165,62))
pts=[]
import math
P=[(440,-20),(425,90),(446,200),(420,300),(355,400),(230,440),(110,425),(-20,455)]
def cr(p0,p1,p2,p3,t): return tuple(.5*((2*p1[i])+(-p0[i]+p2[i])*t+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t*t+(-p0[i]+3*p1[i]-3*p2[i]+p3[i])*t**3) for i in(0,1))
Q=[P[0]]+P+[P[-1]]
for i in range(len(Q)-3):
    for k in range(60): pts.append(cr(*Q[i:i+4],k/60))
for rad,c in((38,(92,72,50)),(31,(150,200,190)),(25,(50,130,150)),(14,(36,96,122))):
    for x,y in pts: d.ellipse(s(x-rad,y-rad,x+rad,y+rad),fill=c)
im.resize((A,A),Image.LANCZOS).save('guide.png')
# today's ground crop
G=Image.open('millrace_ground.png').convert('RGB');G.crop((600,560,1112,1072)).save('r_ground.png')
