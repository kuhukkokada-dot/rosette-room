"""Cut garments out with a local BiRefNet/ISNet model. usage: matte.py model out img..."""
import sys,time,os
import numpy as np, onnxruntime as ort
from PIL import Image
m,out,*fs=sys.argv[1:]
o=ort.SessionOptions(); o.intra_op_num_threads=max(2,(os.cpu_count() or 4)//2)
s=ort.InferenceSession(m,o,providers=['CPUExecutionProvider']); n=s.get_inputs()[0].name
isn='isnet' in m
os.makedirs(out,exist_ok=True)
for f in fs:
    t=time.time(); im=Image.open(f).convert('RGB')
    a=np.asarray(im.resize((1024,1024),Image.LANCZOS),np.float32)/255
    a=(a-.5) if isn else (a-[.485,.456,.406])/[.229,.224,.225]
    p=s.run(None,{n:a.transpose(2,0,1)[None].astype(np.float32)})[0][0,0]
    if not isn: p=1/(1+np.exp(-p))
    p=(p-p.min())/(p.max()-p.min())
    al=Image.fromarray((p*255).astype(np.uint8)).resize(im.size,Image.LANCZOS)
    b=os.path.splitext(os.path.basename(f))[0]
    im.putalpha(al); im.save(f'{out}/{b}.png'); print(b,round(time.time()-t,1),flush=True)
