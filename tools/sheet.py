import sys
from PIL import Image
out,cols,*fs=sys.argv[1:];cols=int(cols);W=330
rows=-(-len(fs)//cols);S=Image.new('RGB',(W*cols,W*rows),(190,110,135))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGBA');im.thumbnail((W-10,W-10));S.paste(im,(i%cols*W+5,i//cols*W+5),im)
S.save(out)
