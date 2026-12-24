import sys;from PIL import Image
im=[Image.open(f).convert('RGBA') for f in sys.argv[4:]];z,n=int(sys.argv[2]),int(sys.argv[3]);w,h=im[0].size
a=Image.new('RGBA',(w*n,h*-(-len(im)//n)),(150,128,94,255))
for i,q in enumerate(im):a.alpha_composite(q,(i%n*w,i//n*h))
a.resize((a.width*z,a.height*z),0).save(sys.argv[1])
