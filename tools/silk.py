"""Procedural silk: domain-warped folds, lit like satin."""
import numpy as np;from PIL import Image;from scipy import ndimage as nd
def noise(h,w,sy,sx,r):
    n=nd.gaussian_filter(r.standard_normal((h,w)),(sy,sx),mode='wrap');return n/n.std()
def silk(name,ramp,seed,w=1600,h=1100,drape=False):
    r=np.random.default_rng(seed);W,H=w//2,h//2;y,x=np.mgrid[:H,:W].astype(np.float32)
    if drape:
        u=x+noise(H,W,200,50,r)*7;hh=sum(a*np.sin(u/W*2*np.pi*f+p) for f,a,p in[(7,17,0),(13,7,1.3),(22,2.2,2.1)])+noise(H,W,190,16,r)*2.2;hh=nd.gaussian_filter(hh,(1,4))
    else:
        u=x*.62+y*.79+noise(H,W,150,170,r)*58+noise(H,W,60,75,r)*15
        soft=lambda t:np.sqrt(np.sin(t)**2+.05)
        env=(.72+.5*np.tanh(noise(H,W,110,120,r)));env2=(.6+.55*np.tanh(noise(H,W,80,90,r)))
        hh=soft(u/62)*21*env+soft(u/27+1)*7*env2+np.sin(u/15+x/160)*1.7*env2+noise(H,W,34,44,r)*2.2
        hh=nd.gaussian_filter(hh,2.2)
    gy,gx=np.gradient(hh);n=np.dstack([-gx,-gy,np.full_like(gx,1.05)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    l=np.array([-.45,-.55,.72]);l/=np.linalg.norm(l);d=np.clip(n@l,0,1);hv=l+[0,0,1];hv/=np.linalg.norm(hv);s=np.clip(n@hv,0,1)
    t=np.clip(d*.74+s**14*.34+noise(H,W,170,170,r)*.025,0,1)
    t=np.asarray(Image.fromarray(t.astype(np.float32)).resize((w,h),Image.BICUBIC));t=t+r.normal(0,.011,(h,w))
    pts=np.linspace(0,1,len(ramp));c=np.array([[int(q[i:i+2],16) for i in(1,3,5)] for q in ramp])
    im=np.dstack([np.interp(t,pts,c[:,i]) for i in range(3)]).clip(0,255).astype(np.uint8);Image.fromarray(im).save(f'art-src/silk-{name}.jpg',quality=93)
silk('blush',['#A86F81','#CF93A4','#E6B9C5','#F3DDE3','#FFF6F4'],4)
silk('cream',['#C9B2A6','#E3D3C8','#F2E8DF','#FBF4EC','#FFFDF9'],11)
silk('cherry',['#3F1526','#5E2339','#863D55','#B06A80','#E7B7C3'],7)
silk('drape',['#B5788A','#D99EAE','#EBC4CE','#F6E0E5','#FFF8F6'],3,1200,1200,True)
