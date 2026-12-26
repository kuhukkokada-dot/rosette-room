"""Local one-off: a page that steps through art-src/film/tea-party.mp4 and hands back each decoded frame as PNG."""
import http.server,os
D='art-src/film'; os.makedirs(D+'/png',exist_ok=True)
PAGE=b"""<!doctype html><video id=v muted preload=auto src=/v.mp4></video><script>
window.log=[];window.run=async()=>{const v=document.getElementById('v');if(v.readyState<2)await new Promise(r=>v.onloadeddata=r);
const c=new OffscreenCanvas(1280,720),x=c.getContext('2d');
for(let i=0;i<144;i++){const t=(i+.5)/24;const m=await new Promise(r=>{v.requestVideoFrameCallback((n,m)=>r(m));v.currentTime=t});
x.drawImage(v,0,0);log.push(Math.round(m.mediaTime*24*1000)/1000);const b=await c.convertToBlob({type:'image/png'});await fetch('/f/'+i,{method:'POST',body:b})}window.done=true}
run()</script>"""
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path=='/': b,t=PAGE,'text/html'
        elif s.path=='/v.mp4': b,t=open(D+'/tea-party.mp4','rb').read(),'video/mp4'
        else: s.send_error(404);return
        r=s.headers.get('Range')
        if r and t[0]=='v':
            a,z=r[6:].split('-');a=int(a);z=int(z or len(b)-1);s.send_response(206);s.send_header('Content-Range',f'bytes {a}-{z}/{len(b)}');b=b[a:z+1]
        else: s.send_response(200)
        s.send_header('Accept-Ranges','bytes');s.send_header('Content-Type',t);s.send_header('Content-Length',str(len(b)));s.end_headers()
        try:s.wfile.write(b)
        except OSError:pass
    def do_POST(s):
        i=int(s.path.split('/')[-1]);open(f'{D}/png/{i:03d}.png','wb').write(s.rfile.read(int(s.headers['Content-Length'])));s.send_response(204);s.end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1',4611),H).serve_forever()
