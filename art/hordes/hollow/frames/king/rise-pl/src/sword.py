"""the planted sword: the PEAK key's own pixels (guard and blade), copied to the same place in every frame it stands in the road"""
from snap import *
_p,_=load('k-peak.png')
def _on(x,y):
    if y<91:return False
    l=103+(y-98)*.29                               # left edge of flame / blade at row y
    if y<98:return x>=98 and _p.get((x,y),'k')!='.' 
    return x>=l-2.5
SWORD={q:c for q,c in _p.items() if _on(*q)}
def sweep(g):
    """take away whatever sword the frame has below the guard, then lay the one sword"""
    g=dict(g);g.update(SWORD);return g
