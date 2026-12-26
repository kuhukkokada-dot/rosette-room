"""art-src/film/png -> public/film. Frames keep their original numbering and are never retouched."""
import os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageFilter
S='art-src/film/png/'; O='public/film/'
SETS=[('l',1280,77),('s',854,72)]
for n,_,_ in SETS: os.makedirs(O+n,exist_ok=True)
def one(i):
    im=Image.open(f'{S}{i:03d}.png').convert('RGB')
    for n,w,q in SETS: (im if w==im.width else im.resize((w,round(w*9/16)),Image.LANCZOS)).save(f'{O}{n}/{i:03d}.webp',quality=q,method=5)
with ThreadPoolExecutor(6) as p: list(p.map(one,range(144)))
a=Image.open(S+'000.png').convert('RGB'); a.save(O+'poster.webp',quality=90,method=6)
a.resize((160,90)).filter(ImageFilter.GaussianBlur(9)).save(O+'haze.webp',quality=80)
