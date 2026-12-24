from comp import *
def ham_at(pm,d):
    co=(pm[0]+LEN*math.cos(math.radians(d)),pm[1]+LEN*math.sin(math.radians(d)));h,s=hammer(co,d);return co,h,s
def put(name,body,pm,d,behind=True):
    co,h,s=ham_at(pm,d);o=new()
    if behind:o.alpha_composite(s);o.alpha_composite(h);o.alpha_composite(body)
    else:o.alpha_composite(body);o.alpha_composite(s);o.alpha_composite(h)
    o.save(P+f'g-{name}.png');return o
if __name__=='__main__':
    # haul: the rest body (its full breadth), sheared back about the hips and sunk 3
    r=body_rest();erase(r,lambda x,y,c:x>=119 or(x>=114 and y>=106 and y<128)); o=new()
    for y in range(207):
        k=int(round(max(0,(128-y))*.22)); s=3 if y<130 else 0
        if y in(130,131,132) : continue
        o.alpha_composite(r.crop((k,y,208,y+1)),(0,y+s))
    put('haul',o,(104,121),165)
    put('top',r,(86,80),230)
    b=load('C2.png');erase(b,lambda x,y,c:x>=146 or(x>=138 and 134<=y<150)); ramps(b)
    put('hit',b,(122,128),23,False)
