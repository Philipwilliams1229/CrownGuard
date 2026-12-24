from v import *
R='/home/user/CrownGuard/art/hordes/';N=R+'hollow/frames/amalgam/north3/'
O=[Image.open(f'o/frame_{i:03d}.png').convert('RGBA') for i in range(12)]
for i,o in enumerate(O):
    print(i,sum(o.getpixel((x,y))!=F[i].getpixel((x,y)) for x in range(67,120) for y in range(156)),end=' '); o.save(N+f'frame_{i:03d}.png')
O[0].save(N+'still.png')
S=[Image.open(R+f'hollow/frames/amalgam/soft/walk/south/frame_{i:03d}.png').convert('RGBA') for i in range(12)]
b=(26,30,156,138);sheet(O,b,3,4,N+'strip.png',0);g=[]
for i in range(12):
    w,h=130,108;c=Image.new('RGBA',(w*9+20,h*4),(120,140,95,255))
    for j,f in enumerate((F[i],O[i],S[i])): c.alpha_composite(up(f.crop(b),3),(j*(w*3+10),0));c.alpha_composite(f.crop(b),(j*(w*3+10)+130,h*3))
    g.append(c.convert('RGB'))
g[0].save(N+'loop.gif',save_all=True,append_images=g[1:],duration=125,loop=0)
sheet([O[i] for i in (1,2,3,4,7,8)],(26,30,152,136),5,3,'x.png',0)
