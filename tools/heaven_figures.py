"""Cut-out figures from two public-domain paintings (Reni 59.32 and Tiepolo 1977.1.3, The Met, CC0)."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
O='public/images/heaven/'
lum=lambda a:(a@np.array([.3,.59,.11],np.float32))
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
hexs=lambda *h:np.array([[int(c[i:i+2],16)/255 for i in (0,2,4)] for c in h],np.float32)
def ramp(l,cols,pos=None):
    c=hexs(*cols); p=np.linspace(0,1,len(c)) if pos is None else pos
    return np.stack([np.interp(l,p,c[:,k]) for k in range(3)],-1)
PINK=('8a5269','bb8197','dba3b3','f0ccd3','fbe9e4','fffaf4')
def norm(l,a=1,b=99.5): lo,hi=np.percentile(l,[a,b]); return np.clip((l-lo)/(hi-lo),0,1)
def crop(A,x0,y0,x1,y1): h,w=A.shape[:2]; return A[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]
def save(n,rgb,a=None,w=None,q=86):
    im=Image.fromarray((np.clip(rgb,0,1)*255).astype(np.uint8))
    if a is not None: im.putalpha(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)))
    if w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+n,quality=q,method=6) if n.endswith('webp') else im.save(O+n,quality=q)
    print(n,im.size)
# 5. figures: warm fringe left by the orange sky is neutralised
rgb2hsv=lambda c:np.asarray(Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).convert('HSV'),np.float32)/255
def fig(src,dst,x0=0,w=760,dye=False,erode=1.2,post=None):
    im=Image.open(src); A=np.asarray(im,np.float32)/255; A=A[:,x0:]; c,a=A[...,:3].copy(),A[...,3]
    a=ss(.5,.95,G(a,erode)); a=np.pad(a,((0,0),(0,0)))
    if post: a=post(a)
    if dye:
        h=rgb2hsv(c); H_,S,V=h[...,0],h[...,1],h[...,2]
        orange=ss(.42,.7,S)*((H_<.12)|(H_>.96)); rim=1-ss(.6,1,G((a>.9).astype(np.float32),14))
        k=G(orange.astype(np.float32),2)*np.clip(rim*1.6,0,1); g=lum(c)[...,None]
        c=c*(1-k[...,None])+(g*np.array([1.02,.90,.93]))*k[...,None]
        c=c*np.array([1.03,.985,1.0])
    ys,xs=np.where(a>.05); q=np.dstack([c,a])[ys.min():ys.max()+1,xs.min():xs.max()+1]
    save(dst,q[...,:3],q[...,3],min(w,q.shape[1]),88)
fig('art-src/cut/angelL.png','angel-l.webp',46,dye=True)
fig('art-src/cut/angelR.png','angel-r.webp',0,dye=True,post=lambda a:a*(np.arange(a.shape[1])<a.shape[1]-46)[None])
fig('art-src/cut/thayer.png','angel-rest.webp',erode=.7)
from PIL import ImageDraw
def lily(a):
    h,w=a.shape; m=Image.new('L',(w,h),255)
    ImageDraw.Draw(m).polygon([(395,461),(372,443),(352,455),(318,503),(285,558),(235,623),(170,693),(110,743),(0,793),(0,h),(w,h),(w,440),(480,463)],fill=0)
    x=np.arange(w)/w; return a*G(np.asarray(m,np.float32)/255,1)*ss(0,.28,x)[None]
_L=np.asarray(Image.open('art-src/cut/lily.png').convert('RGB'),np.float32)/255
def beam(a):
    a=lily(a); h,w=a.shape; Y,X=np.mgrid[0:h,0:w]; skin=_L[...,0]-_L[...,2]
    k=((X>372)&(Y>395)&(skin<.34)&(_L.min(-1)>.42)).astype(np.float32); return a*(1-ss(.25,.6,G(k,1.6)))
fig('art-src/cut/lily.png','lily-angel.webp',erode=.7,post=beam)
fig('art-src/cut/cherubs.png','cherubs.webp',w=800,erode=2)
# the third cherub's outer wing runs into cloud, so it borrows the first one's, mirrored
im=Image.open(O+'cherubs.webp').convert('RGBA'); w,h=im.size; cut=int(.875*w); wing=im.crop((0,0,int(.15*w),h)).transpose(Image.FLIP_LEFT_RIGHT)
q=np.asarray(im).copy(); xx=np.arange(w); q[...,3]=(q[...,3]*(1-ss(.86,.885,xx/w))[None]).astype(np.uint8); im=Image.fromarray(q)
c=Image.new('RGBA',(cut+wing.width-14,h)); c.alpha_composite(wing,(cut-14,0)); c.alpha_composite(im.crop((0,0,c.width if c.width<w else w,h))); c=c.crop((0,0,c.width,int(h*.93))); c.save(O+'cherub-trio.webp',quality=88); print(c.size)
