"""Editorial still-lifes: real garment cut-outs laid on silk, with contact shadow, flash falloff and film grain."""
from PIL import Image,ImageFilter,ImageOps,ImageChops
import numpy as np,os
os.makedirs('public/images/editorial',exist_ok=True)
def shot(name,bg,size,items,flip=False,zoom=1.0,seed=1,q=86):
    W,H=size;B=Image.open(f'art-src/silk-{bg}.jpg')
    if H>W:B=B.rotate(90,expand=True)
    if flip:B=ImageOps.mirror(B)
    B=ImageOps.fit(B,(round(W*zoom),round(H*zoom)),Image.LANCZOS).crop((0,0,W,H)).convert('RGB')
    for k,cx,cy,h,rot,*fl in items:
        p=f'public/images/rack/{k}.png';g=Image.open(p).convert('RGBA')
        hh=round(H*h);g=g.resize((round(g.width*hh/g.height),hh),Image.LANCZOS)
        if fl:g=ImageOps.mirror(g)
        g=g.rotate(rot,expand=True,resample=Image.BICUBIC);x,y=round(cx*W-g.width/2),round(cy*H-g.height/2)
        L=Image.new('L',(W,H));L.paste(g.getchannel('A'),(x,y))
        for r,dx,dy,o in[(5,3,4,.42),(20,12,16,.34),(60,26,38,.22)]:
            r=r*H/1500;s=ImageChops.offset(L,int(dx*H/1500),int(dy*H/1500)).filter(ImageFilter.GaussianBlur(r)).point(lambda v:int(v*o))
            B.paste((96,48,62),(0,0),s)
        # let the cloth's light fall gently across the garment
        a=np.asarray(g,np.float32).copy();yy,xx=np.mgrid[0:1:g.height*1j,0:1:g.width*1j];a[...,:3]*=(1.03-.11*(xx*.5+yy*.5))[...,None];g=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
        B.paste(g,(x,y),g)
    a=np.asarray(B,np.float32)/255;yy,xx=np.mgrid[-1:1:H*1j,-1:1:W*1j];v=1.04-.17*(((xx+.15)**2+(yy+.2)**2)/1.6)
    a=a*v[...,None];a=a*np.array([1.01,.985,.98])+np.array([.012,.006,.008]);r=np.random.default_rng(seed);a+=nd_grain(r,H,W)
    Image.fromarray((a.clip(0,1)*255).astype(np.uint8)).save(f'public/images/editorial/{name}.jpg',quality=q)
def nd_grain(r,H,W):
    g=Image.fromarray((r.normal(0,1,(H,W))*40+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6));return((np.asarray(g,np.float32)-128)/40*.028)[...,None]
for n in('satin-bow','pearl-choker','bow-earrings','cherry-bow'):
    im=Image.open(f'art-src/acc/{n}.png');b=im.getbbox();im=im.crop(b);im.thumbnail((900,1000),Image.LANCZOS);im.save(f'public/images/rack/{n}.png' if n!='cherry-bow' else 'public/images/cherry-bow.png',optimize=True)
P=(1100,1400)
shot('meet-me-in-pink','blush',P,[('slipper-skirt',.54,.77,.34,-5),('sweetheart-ribbon',.47,.37,.56,4),('pearl-choker',.83,.6,.2,18)])
shot('a-little-lace','cream',(1500,1050),[('jeans',.73,.55,.98,-14),('ribbon-corset',.36,.5,.8,7),('satin-bow',.6,.2,.24,-12)],seed=2)
shot('first-snow','cherry',P,[('swan-skirt',.5,.76,.3,4),('first-snow',.5,.38,.58,-4),('bow-earrings',.84,.63,.13,10)],seed=3)
shot('sweet-things','cream',P,[('lounge',.66,.62,.7,-8),('love-letter',.42,.36,.52,6)],flip=True,seed=4)
shot('getting-dressed','blush',(1500,1050),[('jeans',.22,.6,1.02,12),('sugar-dot',.42,.42,.66,-6),('puffer',.72,.5,.72,8)],flip=True,seed=5)
shot('after-class','cherry',(1200,1200),[('slipper-skirt',.57,.76,.33,6),('big-bow',.45,.38,.62,-6),('pearl-choker',.8,.33,.25,-14)],flip=True,seed=6)
S=(900,1150)
shot('cat-tops','cream',S,[('rosette-lace',.5,.52,.74,-4)],seed=7)
shot('cat-skirts','cherry',S,[('swan-skirt',.44,.32,.36,-8),('slipper-skirt',.54,.66,.42,6)],seed=8,flip=True)
shot('cat-knitwear','blush',S,[('cloud-nine',.5,.5,.72,5)],seed=9)
shot('cat-outerwear','cream',S,[('quilted',.5,.52,.6,-5)],seed=10,flip=True)
shot('cat-lounge','blush',S,[('lounge',.56,.56,.86,-8),('milkmaid',.36,.33,.42,6)],seed=11,flip=True)
shot('cat-accessories','cherry',S,[('pearl-choker',.5,.36,.5,-6),('satin-bow',.55,.74,.34,8)],seed=12)
for n,bg,s in[('silk-blush','blush',(2000,1375)),('silk-cream','cream',(1600,1100)),('silk-cherry','cherry',(1600,1100)),('drape','drape',(1200,1200))]:shot(n,bg,s,[],q=80)
