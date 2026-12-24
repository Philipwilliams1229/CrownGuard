import math
from pal import *;import snap2 as S
from PIL import Image
S.ks[:]=S.ks
def sword():
    g,_=load('in3.png');s={}
    for y in range(4,68):
        if y<62:
            x=77
            while (x,y) in g:x+=1
            st=x
        else:st={62:76,63:75,64:76,65:82}.get(y,88)
        for X in range(st,118):
            if (X,y) in g:s[X,y]=g[X,y]
    return s
SW=sword()
CH=["..KKKKtK..",".KKtKttKK.","KKKtttotKK","KutttootuK","KKutooutKK","KBKKBKKBKK","KKBBBBBKKK","KCKKBKKCKK","KKCCBCCKK5","5KKKCKKK55"]
PAT="RQPPQPQQPPQRQPPQ"
def gold(g,hem):
    for q,c in list(g.items()):
        h=hem(*q)
        if h and c in 'ABCD12345abcdegh':
            g[q]='g' if c in 'ABC12abcg' else 'h' if c in 'Dd34h' else 'k'
        elif not h and c in 'gh':g[q]='c' if c=='g' else 'd'
def front():
    g,s=S.snap2('f1.png')
    gold(g,lambda x,y:y>88 and (x<43 or x>74))
    fur=[q for q,c in g.items() if 40<=q[1]<=53 and q[0]<=49 and c in 'AB12C' and (q[1]<47 or q[0]>44+(q[1]-47)//3)]
    for x,y in fur:
        l=(x-2,y) in fur and (x,y-1) in fur;g[x,y]='A' if l and (x-1,y-1) in fur and (x+1,y) in fur and y<50 else 'B' if (x-1,y) in fur else 'C'
    for y in range(0,63):
        for x in range(66,100):g.pop((x,y),None)
        if y>=39:
            for x in range(66,84):
                c=g.get(((115 if x<72 else 118)-x,y))
                if c:g[x,y]={'1':'2','2':'3'}.get(c,c) if x>70 else c
    for y in range(68,117):   # mantle folds
        for x in range(20,99):
            if g.get((x,y)) in('K','k','e') and any(g.get((x-i,y),'?') in 'PQRS' for i in(1,2,3,4)) and any(g.get((x+i,y),'?') in 'PQRS' for i in(1,2,3,4)) and (x<42 or x>75):g[x,y]='Q'
        for rng in(range(0,46),range(71,128)):
            r=[x for x in rng if g.get((x,y)) and g[x,y] in 'PQRS']
            if not r:continue
            a,b=min(r),max(r);inner=b if a<50 else a;w=max(1,b-a)
            for x in r:
                if g[x,y]=='S':continue
                t=abs(x-inner)/ (12+ (y-68)*.36);t=min(.99,t*.62)
                g[x,y]=PAT[int(t*16)]
            g[inner,y]='R'
    put(g,35,76,[".KK","KK.","K.."]);put(g,37,82,["KK","K."]);put(g,82,78,["KK.",".KK",".KK","..K"])
    for x,y in list(g):
        if y>105 and 52<x<62 and g[x,y] in 'ABCD123':g[x,y]='X'
    put(g,53,53,CH)
    for (x,y),c in SW.items():g[x-19,y]=c
    for y in range(26,39):
        for x in range(46,68):
            if not (x>=66 and (x+19,y) in SW):g.pop((x,y),None)
    g.pop((78,44),0);g.pop((78,45),0);put(g,77,46,['k.kk'])
    put(g,50,28,[".......k.......","...k..kak..k...",".k.kk.kbk.kk.k.","kckkckkbkkckkck","kbkkckkbkkckkck","kbckbckbkcckcck","kcbccbbabccccdK","kdbbcbbabbcccdK","kdcbbbaabbccddK","kddccbbabbccddK",".KeddccbccddeK."])
    put(g,50,39,["KK5DCBBABBCD5KK",".KDCBAABABBCDK.",".KDKKKKBKKKKDK.",".KDKvtKBKtvKDK.",".KDCKKBABKKCDK.",".KDCBBAKABBCDK.",".KKDCBKKKBCDKK.","..KKDCBABCDKK..","..KKBDADADBKK..","..KDKKKKKKKDK..","..KKDADADADKK..","...KKDCBCDKK...","..cdKKKKKKKdc..","....dcbbbcd...."])
    return g,s
def back():
    r,s=S.snap2('b1.png');g={}
    for (x,y),c in r.items():
        if c in 'otuv' or (y<=38 and x<=50) or (y==39 and x<46) or (y==40 and x<44) or (y==41 and x<43) or y<36:continue
        if y<=37 and 50<=x<=70:continue
        g[x,y+2]=c
    gold(g,lambda x,y:y>94 and not(44<x<77 and y>111))
    for (x,y),c in list(g.items()):   # fur
        if 40<=y<=51 and 46<=x<=75 and c in 'ABCD12':
            if c=='2' or c=='1' or c in 'ABCD':
                p=(x+(y//3)*2)%5;e=g.get((x,y+2)) in('K','k','S','R',None)
                g[x,y]='C' if e or p==4 else 'A' if p in(0,1) and x<66 else 'B'
    put(g,53,28,[".......k.......","...k..kck..k...",".k.kk.kck.kk.k.","kbkkckkdkkckkck","kbkkbkkckkckkck","kbbkbckckcckcck","kcbbbcccbccccdK","kcbabbccbbcccdK","kcbbbbcccccccdK","kdccbccccccdddK",".KeddddddddddK.",".KDCBBABBBCD5K.",".KDBBAABBBCD5K.",".KDCBBBBBCCD5K.","..KDCBBBCCDDK..","..KKDDCCDDDKK..","...KKKKKKKKK..."])
    for (x,y),c in SW.items():
        q=(137-x,y)
        if q not in g and y<62 and q[0]<62 :g[q]=c
    return g,s
if __name__=='__main__':
    for n,(g,s) in(('front',front()),('back',back())):
        save(g,s,n+'.png');X=[p[0] for p in g];Y=[p[1] for p in g];cy=min(y for (x,y) in g if 50<=x<=68)
        print(n,min(X),max(X),min(Y),max(Y),'crown-sole',max(Y)-cy+1)
