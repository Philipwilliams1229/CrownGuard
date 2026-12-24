"""his own approved head (parts/side-head.png) laid back over a smeared one: copied pixels, rows slid for the nod, nothing redrawn"""
from pal import *
HD,_=load('../../parts/side-head.png')
def head(g,at,nod=0,keep=(),wipe=(),dim=False):
    """at = top left; keep = pixels of g that stay in front (his hands); wipe = the smeared head's pixels"""
    g=dict(g)
    for q in wipe:g.pop(q,None)
    for (x,y),c in HD.items():
        q=(at[0]+x+round(nod*((22-y)/22-.15)),at[1]+y)
        if q not in keep:g[q]={'t':'v','o':'u','u':'v'}.get(c,c) if dim else c
    return g
