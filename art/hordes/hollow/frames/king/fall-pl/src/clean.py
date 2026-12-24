"""PixelLab frame -> the king's own 28 colours, hard alpha, loose specks gone. Crop 160 x 128 = the 232 x 172 canvas from (56, 24)."""
import sys,os
from pathlib import Path
import numpy as np
from PIL import Image
sys.dont_write_bytecode=True
H=Path(__file__).resolve().parent;K=H.parents[1]
sys.path.insert(0,str(H))
CX,CY=56,24
def lab(c):
    c=np.asarray(c,float)/255; c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
    x=c@np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]).T/np.array([.9505,1,1.089])
    f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116)
    return np.stack([116*f[...,1]-16,1.6*500*(f[...,0]-f[...,1]),1.6*200*(f[...,1]-f[...,2])],-1)
R={'K':'0a0b12','k':'15151d','A':'f4ead4','B':'d6c8b0','C':'a3978a','D':'5f5852','1':'b9b0a4','2':'858078','3':'5c5a58','4':'3e4043','5':'272b30','P':'6a2f97','Q':'502278','R':'381a58','S':'241336','W':'2e6b5a','X':'22493f','Y':'1a302d','o':'e8ffff','t':'2cf0e6','u':'00c6b3','v':'0a7f7c','a':'cdb85e','b':'9c894c','c':'766840','d':'4c4530','e':'302c22','g':'6b5f32','h':'433b24'}
KEY=list(R);PAL=np.array([[int(R[k][i:i+2],16) for i in(0,2,4)] for k in KEY],np.uint8);PL=lab(PAL)
TEAL=[KEY.index(c) for c in 'otuv']
def comps(m):
    lbl=np.zeros(m.shape,int);out=[]
    for y,x in zip(*np.nonzero(m)):
        if lbl[y,x]:continue
        st=[(y,x)];lbl[y,x]=1;c=[]
        while st:
            p,q=st.pop();c.append((p,q))
            for u in(-1,0,1):
                for v in(-1,0,1):
                    r,s=p+u,q+v
                    if 0<=r<m.shape[0] and 0<=s<m.shape[1] and m[r,s] and not lbl[r,s]:lbl[r,s]=1;st.append((r,s))
        out.append(c)
    return out
def snap(a,fire=True,least=9):
    """-> array of palette indexes, -1 = empty"""
    a=np.array(a.convert('RGBA'));m=a[...,3]>127;L=lab(a[...,:3]);d=((L[...,None,:]-PL)**2).sum(-1)
    if not fire:d[...,TEAL]=1e9
    i=np.argmin(d,-1);i[~m]=-1
    if i.shape[0]==128:                                # grey ground shadow under him is not him
        pale=np.isin(i,[KEY.index(c) for c in '12345CD'])
        for y in range(127,110,-1):
            for x in range(160):
                if pale[y,x] and (y>=121 or y==127 or i[y+1,x]<0) and y>=118 and L[y,x,0]>45:i[y,x]=-1
    for c in comps(i>=0):
        if len(c)<least:
            for q in c:i[q]=-1
    j=i.copy()
    for y in range(1,i.shape[0]-1):                    # a lone speck unlike every neighbour takes theirs
        for x in range(1,i.shape[1]-1):
            if i[y,x]<0:continue
            nb=[i[y+u,x+v] for u in(-1,0,1) for v in(-1,0,1) if u or v]
            if min(nb)<0:continue
            if min(((PL[i[y,x]]-PL[k])**2).sum() for k in nb)>20**2:j[y,x]=max(set(nb),key=nb.count)
    e=np.pad(j>=0,1);rim=(j>=0)&~(e[:-2,1:-1]&e[2:,1:-1]&e[1:-1,:-2]&e[1:-1,2:])     # dark line all round, fire excepted
    dark=(PL[:,0]<24)
    j[rim&~dark[j]&~np.isin(j,TEAL)&~np.isin(j,[KEY.index(c) for c in 'gcb'])]=0
    return j
def img(i):
    o=np.zeros(i.shape+(4,),np.uint8);m=i>=0;o[m]=np.c_[PAL[i[m]],np.full(m.sum(),255)];return Image.fromarray(o)
def load(f,**k):return snap(Image.open(f),**k)
