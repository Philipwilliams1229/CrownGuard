from PIL import Image
SRC={'L_level':['L0.png']*3,'F_level':['F1.png','out/lv_F/0.png','F1.png'],'L_up':['out/up_L/0.png']*3,'F_up':['out/up_F/0.png']*3,'L_down':['out/dn_L4/0.png']*3,'F_down':['out/dn_F4/0.png']*3}
ref=Image.open('L0.png').convert('RGBA'); K={}
def diff(a,b,dx,dy,k):
    n=0
    for y in range(54,66):
        for x in range(26,57):
            p=a.getpixel((x,y)); q=b.getpixel((min(67,max(0,x+dx)),min(71,y+dy)))
            n+= sum(abs(i-j) for i,j in zip(p,q))
    return n/372
for n,fs in SRC.items():
    for k in range(3):
        c=Image.open(fs[k]).convert('RGBA').crop((1+69*k,0,69+69*k,72)); r=ref.crop((1+69*k,0,69+69*k,72))
        best=min((diff(r,c,dx,dy,k),dx,dy) for dx in range(-2,3) for dy in range(-2,3))
        print(n,k,[round(v,1) for v in best])
        o=Image.new('RGBA',(68,72)); o.paste(c,(-best[1],-best[2]))
        o=o.point(lambda v:v); a=o.split()[3].point(lambda v:255 if v>127 else 0); o.putalpha(a)
        o.save(f'cells/{n}_{k}.png'); K[n,k]=o
W=Image.new('RGBA',(68*6*3,72*6*3),(110,150,90,255))
for r,a in enumerate(('level','up','down')):
    for k in range(3):
        for j,s in enumerate('FL'):
            im=K[f'{s}_{a}',k].resize((68*3,72*3),0); W.alpha_composite(im,((k*2+j)*68*3,r*72*3))
W.crop((0,0,1224,648)).save('a.png')
