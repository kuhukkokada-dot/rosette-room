import http from 'http';import fs from 'fs';import path from 'path'
const root=process.cwd(),mt={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html'}
http.createServer((q,r)=>{const u=new URL(q.url,'http://x')
 if(q.method==='POST'){const n=path.basename(u.pathname).replace(/[^\w-]/g,'');const b=[];q.on('data',d=>b.push(d)).on('end',()=>{fs.mkdirSync('art-src/acc',{recursive:true});fs.writeFileSync(`art-src/acc/${n}.png`,Buffer.concat(b));r.end('ok')});return}
 const f=u.pathname==='/'?path.join(root,'tools/render/index.html'):path.join(root,u.pathname.startsWith('/three/')?'node_modules'+u.pathname:'nope')
 fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',mt[path.extname(f)]||'text/plain');r.end(d)})
}).listen(4599,'127.0.0.1')
