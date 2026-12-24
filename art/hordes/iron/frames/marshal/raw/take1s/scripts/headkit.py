# the three head stamps (side = the picture's own; front/back = same grid language), 22 rows + chin line
from PIL import Image
hx=lambda s: tuple(bytes.fromhex(s))+(255,)
P={"K":hx("050505"),"o":hx("6b3a16"),"g":hx("b96d37"),"G":hx("e2962e"),"Y":hx("fac87d"),"R":hx("b91826"),"b":hx("3a1a0c"),
 "1":hx("313336"),"2":hx("494c50"),"3":hx("5f636a"),"4":hx("757b83"),"L":hx("969da4"),"e":hx("f29237"),"E":hx("ffc25a")}
CF="""
.......K.......
.K..K.KRK.K..K.
KRKKgKKgKKgKKRK
KoKKGoKgoKGoKoK
KgGKGgKGoKGgKGK
KGgYGYGGYGgGGgK
KYGGYGGGYGGGGgK
KbooooooooooobK""".strip("\n").split("\n")
HF="""
K2334444433221K
K2KKKKKKKKKKK1K
K3KeEEEEEEEeK1K
K33344eee43221K
K2334444433221K
K2334444433221K
K2334444433221K
K2334444433221K
K2334444433221K
K2334444433221K
K2334444433221K
K2334444433221K
K2334444433221K""".strip("\n").split("\n")
CB=[r for r in CF]
HB="""
K1222333332211K
K1222333332211K
K1222333332211K
K1212333332121K
K1222333332211K
K1222333332211K
K1222333332211K
K1112222222111K
KKKKKKKKKKKKKKK""".strip("\n").split("\n")
def front():
    im=Image.new('RGBA',(15,22),(0,0,0,0))
    for y,r in enumerate(CF):
        for x,k in enumerate(r):
            if k!='.': im.putpixel((x,y),P[k])
    for x in range(1,14):
        d=abs(x-7); e=20-[0,1,2,3,5,6,7][d]          # last helm row in this column
        for y in range(8,e+1):
            k=HF[min(y-8,len(HF)-1)][x]
            if y==e: k='L' if x<=7 else '3'
            im.putpixel((x,y),P[k])
        im.putpixel((x,e+1),P['K'])
    for y in range(8,14): im.putpixel((0,y),P['K']); im.putpixel((14,y),P['K'])
    return im
def back():
    im=Image.new('RGBA',(15,17),(0,0,0,0))
    for y,r in enumerate(CB+HB):
        for x,k in enumerate(r):
            if k!='.': im.putpixel((x,y),P[k])
    return im
