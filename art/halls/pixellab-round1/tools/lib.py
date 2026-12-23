import sys; sys.path.insert(0,'/tmp/claude-0/s/219001787376/scratchpad/all')
from PIL import Image
import numpy as np, os
os.chdir('/tmp/claude-0/s/219001787376/scratchpad/all')
def op(p): i=Image.open(p).convert('RGBA'); return i
def cl(im):
    """drop faint pixels and loose specks (< 5 px pieces far from the body stay out)"""
    a=np.array(im); a[a[...,3]<110]=0; a[a[...,3]>0,3]=255; return Image.fromarray(a)
def crop(im): im=cl(im); return im.crop(im.getbbox())
def rnd(x,y,s=0): v=np.sin(x*127.1+y*311.7+s*74.7)*43758.5453; return v-np.floor(v)
def turf(w,h):
    a=np.zeros((h,w,3),np.uint8); a[:]=(130,178,86); y,x=np.mgrid[0:h,0:w]
    b=np.sin(x/31+np.sin(y/17)*1.4)+np.sin(y/13+x/57); a[b>1.0]=(138,186,92); a[b<-1.1]=(121,168,80)
    a[rnd(x,y//2,5)>0.992]=(108,154,70); return Image.fromarray(a).convert('RGBA')
def shadow(c,x,y,rx,ry):
    yy,xx=np.mgrid[0:c.height,0:c.width]; m=((xx-x)/rx)**2+((yy-y)/ry)**2<=1
    s=np.zeros((c.height,c.width,4),np.uint8); s[m]=(42,28,44,84); c.alpha_composite(Image.fromarray(s))
def stand(c,im,x,y,sh=True):
    """im's bottom middle at x,y"""
    if sh: shadow(c,x+2,y-2,max(8,im.width*.4),max(3,im.width*.11))
    c.alpha_composite(im,(int(x-im.width//2),int(y-im.height)))
