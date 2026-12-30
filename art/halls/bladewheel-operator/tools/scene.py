"""Stands an operator before the real Bladewheel (the game's own pieces, art/halls/game/spiker) and writes frame strips. Units: art px from the hall's anchor."""
import json,os
from PIL import Image,ImageDraw
R=os.path.abspath(os.path.dirname(__file__)+'/../../../..'); G=R+'/art/halls/game/spiker/'; H=json.load(open(G+'hall.json')); F,C=H['forms'],H['clips']
_c={}
def im(p):
    if p not in _c: _c[p]=Image.open(p).convert('RGBA')
    return _c[p]
def clip(n,k):
    c=C[n]; fs=sorted(os.listdir(G+c['dir'])); k%=len(fs); ox,oy=c.get('ox'),c.get('oy')
    if isinstance(ox,list): ox,oy=ox[k],oy[k]
    return im(G+c['dir']+'/'+fs[k]),ox,oy
def put(W,n,k,x,y): a,ox,oy=clip(n,k); W.alpha_composite(a,(x-ox,y-oy))
def shade(W,x,y,rx,ry):
    s=Image.new('RGBA',W.size); ImageDraw.Draw(s).ellipse((x-rx,y-ry,x+rx,y+ry),fill=(24,32,20,70)); W.alpha_composite(s)
def hall(W,f,x,y,k,busy=True):
    f=F[f]; s=f['shadow']; shade(W,x+s['dx'],y+s['dy'],s['rx'],s['ry']); W.alpha_composite(im(G+f['back']),(x-f['ox'],y-f['oy']))
    if 'sails' in f: put(W,f['sails'],k//2,x,y)
    put(W,f['wheel'],k*3 if busy else k//4,x,y+f['hub'][1]*0)
    for l in f['live']: put(W,l['clip'],k//2,x+l['x'],y+l['y'])
def today(W,f,x,y,k,busy=True):
    hall(W,f,x,y,k,busy); mx,my=x-46,y+10; shade(W,mx+2,my,16,5); x0,x1,sy=mx+9,x+F[f]['post'][0],my-17; d=ImageDraw.Draw(W); wood=f=='1'
    d.rectangle((x0,sy-2,x1,sy+2),fill='#241a26'); d.rectangle((x0,sy-1,x1,sy-1),fill='#8a6238' if wood else '#8a909c'); d.rectangle((x0,sy,x1,sy+1),fill='#5e4026' if wood else '#565c68')
    n='man.wind' if busy else 'man.idle'; put(W,n,k if busy else k//2,mx,my)
def man(W,fr,x,y):
    b=fr[0].getbbox(); shade(W,x+1,y-1,(b[2]-b[0])//2+1,6)
def stand(W,frames,k,x,y,dx,dy):
    """dx = the middle of the operator and machine, dy = their feet, from the hall's anchor"""
    b=frames[0].getbbox(); shade(W,x+dx+1,y+dy-1,(b[2]-b[0])//2+1,6); W.alpha_composite(frames[k%16],(x+dx-(b[0]+b[2])//2,y+dy-b[3]))
