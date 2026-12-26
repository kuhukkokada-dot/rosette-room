"""Lifts the engraved landscape off its baked-in checkerboard and splits it into page borders."""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N
a=np.array(Image.open('art-src/landscape.webp').convert('RGB')).astype(float)[2:,:1382]
H,W,_=a.shape
# Grid lines come from the picture: squares are 29.57px, first full ones start at x=14.6 / y=28.6
yy,xx=np.mgrid[:H,:W]; best=None
lum=a.min(2); neutral=(a.max(2)-lum<4)
flat=neutral&(lum>232); flat[int(H*.62):]=False
for p in np.arange(29.4,29.75,.02):
    for ox in np.arange(0,30,1.):
        b=((np.floor((xx[300,::3]-ox)/p))%2)
        row=lum[438,::3]; ok=flat[438,::3]
        s=abs(np.corrcoef(b[ok],row[ok])[0,1])
        if best is None or s>best[0]: best=(s,p,ox)
s,p,ox=best
by=max((abs(np.corrcoef((np.floor((yy[::3,700]-o)/p)%2)[flat[::3,700]],lum[::3,700][flat[::3,700]])[0,1]),o) for o in np.arange(0,30,.5))
oy=by[1]; chk=(np.floor((xx-ox)/p)+np.floor((yy-oy)/p))%2
B=np.where(chk==1,255.,239.)
if abs(lum-B)[flat].mean()>abs(lum-(494-B))[flat].mean(): B=494-B
print('grid',best,by,'err',abs(lum-B)[flat].mean())
d=abs(a-B[...,None]).max(2)
near=N.minimum_filter(np.minimum(abs(a-255).max(2),abs(a-239).max(2)),1)
bg=(d<7)|((near<7)&(N.maximum_filter(B,5)!=N.minimum_filter(B,5)))
# The pale hills are opaque: find their skyline and never key below it.
hill=np.zeros((H,W),bool)
sky=np.full(W,H)
for x in range(236,1312):
    col=N.uniform_filter1d((~bg[600:,x]).astype(float),9)
    k=np.where(col>.75)[0]; sky[x]=600+(k[0] if len(k) else 0)-1
sky[236:1312]=N.median_filter(sky[236:1312],15)
sky[236:290]=np.maximum(sky[236:290],sky[291])
for x in range(236,1312): hill[sky[x]:,x]=True
fgsoft=N.binary_dilation(bg,iterations=2)&~hill
I=np.where(fgsoft[...,None],np.clip(a/B[...,None],0,1),a/255)
I[bg&~hill]=1
# Unmultiply: paper shows through the lights, so no pale fringe can survive.
al=1-I.min(2)
# Hairline leftovers of the grid: drop faint marks that touch nothing solid.
al=np.where(hill,al,al*(N.maximum_filter(N.uniform_filter(al,5),9)>.13))
C=np.where(al[...,None]>.004,(I-(1-al[...,None]))/np.maximum(al[...,None],.004),0)
# Lift the blacks and warm them towards the page's rose-brown.
C=C*.72+np.array([.42,.33,.29])*.28+.05
out=np.dstack([np.clip(C,0,1),np.clip(al*1.02,0,1)])
def save(n,x0,y0,x1,y1,blur,fade):
    c=out[y0:y1,x0:x1].copy(); c[...,:3]*=c[...,3:]
    for k in range(4): c[...,k]=N.gaussian_filter(c[...,k],blur)
    c[...,:3]/=np.maximum(c[...,3:],1e-3); h,w=c.shape[:2]
    c[...,3]*=fade(*np.mgrid[:h,:w].astype(float),h,w)
    im=Image.fromarray((np.clip(c,0,1)*255).astype('uint8')); im.save(f'public/images/lookbook/{n}.webp',quality=84); return im
st=lambda v,lo,hi:np.clip((v-lo)/(hi-lo),0,1)
A=save('branch-l',0,0,482,376,.7,lambda y,x,h,w:st(np.hypot(x,y),110,290))
Z=save('branch-r',900,0,1382,376,.7,lambda y,x,h,w:st(np.hypot(w-x,y),110,290))
L=save('hills',0,515,1382,H,.7,lambda y,x,h,w:np.ones((h,w)))
t=Image.new('RGBA',(1382,800),'#f3eadb')
t.alpha_composite(A,(0,0)); t.alpha_composite(Z,(900,0)); t.alpha_composite(L,(0,800-L.height)); t.convert('RGB').save(sys.argv[1]+'/land.png')
