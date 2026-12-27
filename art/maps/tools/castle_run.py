"""Castle C on any board, the wall's whole length, from the ONE PixelLab picture (tries/castle/C.png, already toned if given): the gate as drawn, and the tower
below it cut out along its own battlements and stood wherever the game wants a tower; each piece laid over the plain wall of the one above. Pixels are only copied.
castle_run.py <tone dir> '<json from drums.mjs>' -> <tone dir>/tries/castle/C_<realm>.png (384 x 1120)."""
import sys,json,numpy as np; from PIL import Image
D=sys.argv[1]+'/tries/castle/'; C=np.asarray(Image.open(D+'C.png').convert('RGBA'))
C=C.copy(); [C[y].__setitem__(slice(0,150+(y*7919%9)-4),0) for y in range(591,688)]   # the loose vine below the tower would repeat down the whole wall
TOP=450; GY=238                                   # the lower tower's battlement top, and the road's middle, in the picture
def first(rows): f=np.zeros(384,int); [f.__setitem__(slice(a,b),y) for a,b,y in rows]; return f
# where each piece's own outline starts, column by column (above it the wall behind shows)
LOW=first([(0,178,452),(178,203,462),(203,226,450),(226,241,462),(241,263,450),(263,283,462),(283,325,450),(325,330,470),(330,336,466),(336,349,461),(349,358,467),(358,384,452)])
GATE=first([(0,196,50),(196,219,51),(219,231,61),(231,253,52),(253,264,61),(264,286,52),(286,309,61),(309,333,52),(333,384,57)])
def wall(n):                                      # n rows of plain wall, running on from row 591 under a tower: two battlements (53 px) repeat as often as needed
    r=list(range(591,665)); 
    while len(r)<n: r+=range(612,665)
    return C[r[:n]]
def lay(o,src,y,first=None):
    for j in range(len(src)):
        Y=y+j
        if 0<=Y<len(o): m=src[j,:,3]>0; m&=(first<=j) if first is not None else True; o[Y,m]=src[j,m]
def board(gy,drums):
    o=np.zeros((1120,384,4),np.uint8); g0=int(round(gy*2))-GY; at=[int(round((f-44)*2)) for f in drums]; N=[t for t in at if t<g0]; S=[t for t in at if t>g0]
    tower=C[440:591]
    lay(o,wall(1400),-280)
    for t in N: 
        k=t-(TOP-440); lay(o,tower,k,LOW-440); 
        for Y in range(max(0,k+151),min(1120,g0+80)): o[Y]=0
        lay(o,wall(max(1,g0+80-k-151)),k+151)
    low=(S[0]-(TOP-440)-g0) if S else 700          # the picture down to its own lower tower, or on past it with plain wall
    top=C[:min(440,low)] if low>=420 else C[:low]
    for Y in range(max(0,g0+62),1120): o[Y]=0
    lay(o,top,g0,GATE)
    y=g0+len(top); end=S[0]+30 if S else 1120
    if y<end:                                      # a longer reach to the first tower than PixelLab drew: a little more of both walls
        n=end-y; w=wall(74+n)[-n:].copy(); q=C[[410+(i%30) for i in range(n)]]; w[:,214:]=q[:,214:]; lay(o,w,y)
    for i,t in enumerate(S):
        k=t-(TOP-440); lay(o,tower,k,LOW-440); e=1120 if i+1==len(S) else S[i+1]+30
        for Y in range(max(0,k+151),min(1120,e)): o[Y]=0
        lay(o,wall(max(1,e-k-151)),k+151)
        for Y in range(max(0,e),1120): o[Y]=0
    return o
if __name__=='__main__':
    for r,(gy,dr) in json.loads(sys.argv[2]).items(): Image.fromarray(board(gy,dr)).save(f'{D}C_{r}.png')
