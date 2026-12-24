"""The Crypt Warden cut from attack4/rest.png into parts (one letter a palette colour), plus the few pieces an opened joint shows."""
import sys; sys.dont_write_bytecode=True
import math, numpy as np
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent
N=176; X0=60
REST=Image.open(HERE.parents[1]/'rest.png').convert('RGBA')
_c=sorted([x for x in REST.getcolors() if x[1][3]],reverse=True)
PAL={'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOP'[i]:c[1] for i,c in enumerate(_c)}
INV={v:k for k,v in PAL.items()}
G=[[INV.get(REST.getpixel((x,y)),'.') for x in range(N)] for y in range(N)]
def blank(n=N): return [['.']*n for _ in range(n)]
def cut(cond):
    o=blank()
    for y in range(N):
        for x in range(N):
            if G[y][x]!='.' and cond(x-X0,y): o[y][x]=G[y][x]
    return o
def put(o,x,y,s):
    for i,k in enumerate(s):
        if k!=' ': o[y][X0+x+i]=k
# --- torso, helmet, both pauldrons (moves as one piece) -------------------------------------------------
L={72:14,73:14,74:14,75:16,76:15,77:15,78:14,79:14,80:15,81:16,82:17,83:20,84:20,85:19,86:19,87:21}      # where the near arm stops hiding him
E={72:13,73:13,74:13,75:13,76:13,77:13,78:13,79:13,80:14,81:14,82:15,83:15,84:16,85:15,86:15,87:15}      # his own side behind it
R={79:36,80:36,81:35,82:34,83:33,84:34,85:36,86:36,87:36}                                                # ... and the far one
def _t(i,y):
    if y<=71: return i<44
    if y<=87: return L[y]<=i<=R.get(y,40)
    return False
TORSO=cut(_t)
for y in range(72,88):
    for i in range(E[y],L[y]): TORSO[y][X0+i]='d' if i==E[y] else ('d' if y==84 else 'b')
put(TORSO,16,85,'baa'); put(TORSO,16,86,'baa'); put(TORSO,16,87,'bbaaa')
put(TORSO,30,83,'bbbd'); put(TORSO,29,84,'dddddd'); put(TORSO,26,85,'aajjhaaabbd'); put(TORSO,25,86,'aahppjaaaabd'); put(TORSO,27,87,'aajjhaabbd')
put(TORSO,33,82,'bd'); put(TORSO,34,81,'bd'); put(TORSO,35,80,'bd'); put(TORSO,36,79,'bd'); put(TORSO,37,78,'bd'); 
put(TORSO,15,88,'dbbbbbbbbbbbbbbbbbbbbd'); put(TORSO,16,89,'dddddddddddddddddddd')
# --- tabard, cape ---------------------------------------------------------------------------------------
TAB=cut(lambda i,y:91<=y<=115 and 24<=i<=32 and G[y][X0+i] in 'lkodefqb' and not(y>=113 and i<25) and not(i==32 and y>105) and not(i==24 and G[y][X0+i]=='b'))
put(TAB,25,90,'dkkkkkd'); put(TAB,25,91,'dlkkkkld')
CAPE=cut(lambda i,y:96<=y<=117 and i<=12 and not(y>=111 and i>=10) and G[y][X0+i]not in'hmj')
put(CAPE,6,96,'diiiiiird')
for y in range(97,112):                       # behind the leg
    for i in range(8,17):
        if CAPE[y][X0+i] in '.d' : CAPE[y][X0+i]='r' if i<16 else 'd'
for y in range(76,96):                        # up behind his back, where the arm hid it
    a=round(6+(95-y)*.36)
    for i in range(a,18): CAPE[y][X0+i]='d' if i==a else 'i' if i<a+4 else 'r'
# --- legs -----------------------------------------------------------------------------------------------
NLEG=cut(lambda i,y:(97<=y<=110 and 13<=i<=24) or (y>=111 and 10<=i<=24))
for y,s in zip(range(87,97),['dbbbbaaabbd','dbbbaaaaabd','dbbaaacaabd','dbbaacccabd','dbbaacccabd','dbbaacccaad','dbbaacccaad','dbbaacccaad','dbbaaccaabd','dbbaaccaabd']): put(NLEG,14,y,s)
for y in range(97,115): NLEG[y][X0+24]='d'
for y in (97,98,99,100,101): NLEG[y][X0+13]='.' if y<99 else 'd'
FLEG=cut(lambda i,y:(91<=y<115 and 32<=i<=41) or (y>=115 and 25<=i<=43))
for y in range(87,116): put(FLEG,31,y,'d')
for y in range(87,91): put(FLEG,32,y,'bbbaad')
for y in range(111,116):
    for i in range(26,33):
        if G[y][X0+i] in 'abcfd' and i>=(30 if y<113 else 28 if y<115 else 25): FLEG[y][X0+i]=G[y][X0+i]
# --- the near arm, hand-set in his plates ----------------------------------------------------------------
def spr(rows): return [list(r) for r in rows]
UPPER=spr([''.join(G[y][X0+2:X0+13]) for y in range(71,79)])     # the lames under the shoulder plate: his own
FORE=spr(["...dddd..........",
          ".ddccaadddd......",
          ".dcggccaaaadd....",
          "dcggggcccaaajdddd",
          "dcgggcccccajpjcad",
          "dccccccccccajjhad",
          "daaccccccaajjhaad",
          "daaaacccaaaahjaad",
          "dbbaaaaaaaaabmhbd",
          ".dbbbaaaabbbmdddd",
          ".ddbbbbbbbddd....",
          "...ddddddd......."])                                       # elbow at the left, wrist at the right
COP=spr(["..ddddd..",".dhjcaad.","dhjcccaad","djcgncaad","djccgcaad","dhaccaabd","dhaaaabbd",".dbbbbbd.","..ddddd.."])
NFIST=spr(["..ddddd..",".dcgggcd.","dacnnccbd","dacgcccad","dbagacaad","dbaafafad","dbabfafd.","ddabfadd.","..dddd..."])
FFIST=spr(["..dd..ddd.",".dcbdacdd.","dbcgdggdcd","dacgdgcdad","ddccdccdad","dabcggccad","aaabacccad","aaadaaaadd","dddbbbbad.","..dddddd.."])
