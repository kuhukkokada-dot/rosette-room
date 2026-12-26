"""Final garment PNGs + baked silhouette ('edge') and soft shadow layers for the CSS 3D rack."""
from PIL import Image,ImageFilter,ImageChops,ImageDraw
import numpy as np,os,json
from scipy import ndimage as nd
R='public/images/rack';L='public/images/rack/layers';os.makedirs(L,exist_ok=True)
one={'milkmaid':4,'pirouette':5,'first-snow':6,'ribbon-corset':7,'sugar-dot':8,'petit-fleur':9,'love-letter':10,'cable-ballerina':11,'rosette-lace':12,'velvet-keepsake':13,'rehearsal':14,'sweetheart-ribbon':15}
mood={'big-bow':'bowcami','cloud-nine':'offknit','puffer':'puffer','quilted':'quilted','jeans':'jeans','lounge':'pants','slipper-skirt':'pinkskirt','swan-skirt':'blackskirt','shrug':'wrap'}
info={}
def done(k,im,lo=.3,hi=.85):
    a=np.asarray(im,np.float32).copy();al=a[...,3]/255
    al=np.clip((al-lo)/(hi-lo),0,1)
    lab,n=nd.label(al>.4)
    if n>1:
        s=nd.sum(np.ones_like(lab),lab,range(1,n+1));keep=np.isin(lab,[i+1 for i,v in enumerate(s) if v>s.max()*.01]);al*=nd.binary_dilation(keep,iterations=3)
    # pull edge colours from the interior so no white halo is left
    core=al>.97;core=nd.binary_erosion(core,iterations=2)
    idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True)
    fill=a[idx[0],idx[1],:3];w=nd.gaussian_filter(core.astype(np.float32),1.2)[...,None]
    a[...,:3]=a[...,:3]*w+fill*(1-w);a[...,3]=al*255
    im=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA');im=im.crop(im.getchannel('A').point(lambda t:255*(t>20)).getbbox())
    s=min(1000/im.height,900/im.width);im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    if k in('slipper-skirt','rehearsal'):
        m=Image.new('L',(im.width*2,im.height*2),255);d=ImageDraw.Draw(m);D=lambda P:d.polygon([(x*2,y*2) for x,y in P],fill=0)
        if k=='rehearsal':D([(392,16),(376,40),(369,60),(369,79),(410,91),(455,94),(500,91),(541,79),(541,60),(533,40),(515,16)])
        else:D([(0,0)]+[(x,8+47*max(0,1-((x-455)/300)**2)) for x in range(0,901,10)]+[(900,0)])
        im.putalpha(ImageChops.multiply(im.getchannel('A'),m.resize(im.size,Image.LANCZOS)))
    im.save(f'{R}/{k}.png',optimize=True)
    t=im.resize((round(im.width*.36),round(im.height*.36)),Image.LANCZOS);A=np.asarray(t,np.float32).copy()
    w=A[...,3:]/255;A[...,:3]=nd.gaussian_filter(A[...,:3]*w,(4,4,0))/(nd.gaussian_filter(w,(4,4,0))+1e-4)*[.88,.78,.81];Image.fromarray(A.astype(np.uint8),'RGBA').save(f'{L}/{k}-edge.webp',quality=70)
    p=Image.new('L',(t.width+80,t.height+80));p.paste(t.getchannel('A'),(40,40));p=p.filter(ImageFilter.GaussianBlur(13))
    sh=Image.new('RGBA',p.size,(92,48,62,0));sh.putalpha(p.point(lambda v:int(v*.55)));sh.resize((sh.width//2,sh.height//2)).save(f'{L}/{k}-shadow.webp',quality=60)
    info[k]=im.size
for k,n in one.items():
    im=Image.open(f"art-src/{'isnet' if n==9 else 'biref'}/{n}.png")
    if n==14: # paper showing through the halter loop
        a=np.asarray(im).copy();y,x=np.mgrid[:a.shape[0],:a.shape[1]]
        w=(a[...,:3].min(2)>222)&(y<112)&(x>300)&(x<450);w=nd.binary_dilation(w,iterations=2)&(y<112);a[...,3][w]=0;im=Image.fromarray(a)
    done(k,im)
for k,n in mood.items():
    im=Image.open(f'art-src/moodcut/{n}.png');p=Image.open(f'art-src/mood/{n}_poly.png').getchannel('A')
    al=ImageChops.multiply(im.getchannel('A'),p)
    if n=='pinkskirt':
        a=np.asarray(im.convert('RGB')).astype(int);y,x=np.mgrid[:a.shape[0],:a.shape[1]];lum=a.mean(2)
        bad=(lum<140)&((y<75)|((x>a.shape[1]*.8)&(y<220)));bad=nd.binary_dilation(bad,iterations=5)|((y<62)&(lum<185));A=np.asarray(al).copy();A[bad]=0;al=Image.fromarray(A)
    im=im.convert('RGB');im.putalpha(al);done(k,im,.45,.95)
json.dump(info,open('art-src/info.json','w'));print(info)
