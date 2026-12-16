import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join} from 'node:path';
const root=process.cwd(), types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8'};
createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;const name=path==='/'?'index.html':path.slice(1);if(!['index.html','style.css','app.mjs','core.mjs'].includes(name))throw Error('Not found');const data=await readFile(join(root,name));res.writeHead(200,{'Content-Type':types[extname(name)]});res.end(data)}catch{res.writeHead(404);res.end('Not found')}}).listen(4173,'127.0.0.1',()=>console.log('BrightPath running at http://localhost:4173'));
