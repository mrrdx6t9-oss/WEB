import {createServer} from 'node:http'
import {createReadStream,statSync} from 'node:fs'
import {resolve,sep,extname} from 'node:path'
const option=(name,fallback)=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:fallback
const types={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.html':'text/html','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp'}
const root=process.cwd()
createServer((request,response)=>{
 try {
   const path=decodeURIComponent(new URL(request.url,'http://localhost').pathname)
   const file=resolve(root,'.'+(path==='/'?'/index.html':path))
   if(!file.startsWith(root+sep)||!statSync(file).isFile())throw Error()
   response.writeHead(200,{'Access-Control-Allow-Origin':'*','Content-Type':types[extname(file)]||'text/plain'})
   createReadStream(file).pipe(response)
 }catch{response.writeHead(404).end()}
}).listen(Number(option('--port','4173')),option('--host','127.0.0.1'))
