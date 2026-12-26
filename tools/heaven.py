"""Pink skies and clouds from two public-domain paintings (Reni 59.32 and Tiepolo 1977.1.3, The Met, CC0)."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
R=np.asarray(Image.open('art-src/museum/DT1138.jpg').convert('RGB'),np.float32)/255
T=np.asarray(Image.open('art-src/museum/DP-14286-007.jpg').convert('RGB'),np.float32)/255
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
# 1. cloud floor: the blue-grey bank is keyed away from the orange sky by hue
def bank(x0,x1):
    c=crop(R,x0,.795,x1,.985); key=G(c[...,2]-c[...,0],5); a=ss(-.12,.02,key)
    return c,a
cl,al=bank(.02,.372); cr,ar=bank(.66,.888)
def grade(c):
    l=norm(lum(c)); d=l-G(l,60); return ramp(np.clip(.36+.60*l+.3*d,0,1),PINK)*.93+c*.07
def fade(a,side,w):
    h,W=a.shape; x=np.arange(W)/W; f=ss(0,w,x if side=='l' else 1-x); return a*f[None]
W=2600; H=cl.shape[0]; out=np.zeros((H,W,4),np.float32)
def put(rgb,a,x):
    w=rgb.shape[1]; s=max(0,-x); e=min(w,W-x)
    d=out[:,x+s:x+e]; a=a[:,s:e,None]; na=a+d[...,3:]*(1-a); d[...,:3]=(rgb[:,s:e]*a+d[...,:3]*d[...,3:]*(1-a))/np.maximum(na,1e-4); d[...,3:]=na
gl,gr=grade(cl),grade(cr); both=lambda a:fade(fade(a,'l',.25),'r',.25)
put(gr,both(ar),620); put(gr[:,::-1],both(ar[:,::-1]),1390); put(gl[:,::-1],both(al[:,::-1]),840)
put(gl,fade(al,'r',.25),0); put(gl[:,::-1],fade(al[:,::-1],'l',.25),W-gl.shape[1])
yy=np.linspace(0,1,H)[:,None]
solid=ss(.62,.8,yy)*np.ones((1,W)); base=ramp(np.full((H,W),.62),PINK)
a=np.maximum(out[...,3],solid)*(1-ss(.8,1,yy))*ss(0,.16,yy); rgb=out[...,:3]*out[...,3:]+base*(1-out[...,3:])
save('cloud-bank.webp',rgb,a,2200)
# 2. the cherub-lined cloud banks at the top corners
for n,x0,x1 in (('cherubs-l',.012,.36),('cherubs-r',.635,.985)):
    c=crop(R,x0,.012,x1,.42); l=norm(lum(c)); h,w=l.shape
    X,Y=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h)); X=X if n[-1]=='l' else 1-X
    m=1-ss(.60,.98,X+.10*np.sin(Y*5)+.22*Y**2); m*=1-ss(.72,1,Y)
    save(n+'.webp',ramp(np.clip(.12+.86*l,0,1),PINK)*.85+c*.15,m,900)
# 3. skies for the niches, from open patches of the Tiepolo
for n,box in (('sky-4',(.43,.315,.66,.405)),('sky-2',(.135,.585,.36,.66)),('sky-3',(.36,.20,.62,.0))):
    if n=='sky-3': c=crop(R,.02,.80,.36,.97)
    else: c=crop(T,*box)
    l=G(norm(lum(c)),.8); save(n+'.jpg',c*.1+ramp(.38+.6*l,PINK)*.9,None,900)
# 4. dark cherry cloud for the story section
c=crop(R,.02,.86,.40,.985); l=norm(lum(c)); save('cloud-night.jpg',ramp(l**1.3,('2f1320','4d2031','6f3046','96526a','c98fa0')),None,1600)
