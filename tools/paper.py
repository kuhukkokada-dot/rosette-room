"""Aged ivory paper that tiles without a seam (FFT noise is periodic)."""
import numpy as np
from PIL import Image
n=1024; r=np.random.default_rng(7); f=np.hypot(np.fft.fftfreq(n)[:,None],np.fft.fftfreq(n)[None])*n; f[0,0]=1
def noise(p,lo=0,hi=1e9,sx=1):
    g=np.hypot(np.fft.fftfreq(n)[:,None]*sx,np.fft.fftfreq(n)[None])*n; g[0,0]=1
    k=np.fft.fft2(r.normal(size=(n,n)))*g**-p*((f>=lo)&(f<=hi)); z=np.fft.ifft2(k).real; return z/z.std()
stain=noise(1.7,1,14); grain=noise(.35,60); fibre=noise(.8,20,400,6)+noise(.8,20,400,1/6)
fox=np.clip(noise(1.1,12,90)-2.9,0,1)
base=np.array([243,234,219.])
v=stain*2.1+grain*1.7+fibre*.9
im=base+v[...,None]*np.array([.85,1,1.25])-fox[...,None]*np.array([16,30,42])
Image.fromarray(np.clip(im,0,255).astype('uint8')).save('public/images/lookbook/paper.jpg',quality=74,optimize=True)
