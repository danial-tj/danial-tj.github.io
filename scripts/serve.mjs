import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve(process.argv[2]||'.');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.mp4':'video/mp4','.pdf':'application/pdf'};
createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    let file=resolve(root,'.'+path);
    if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403);res.end();return;}
    if((await stat(file)).isDirectory())file=resolve(file,'index.html');
    const data=await readFile(file);
    const headers={'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Content-Length':data.length};
    // Video players probe a few bytes before playback and request more when seeking.
    if(extname(file)==='.mp4'){
      headers['Accept-Ranges']='bytes';
      const range=/^bytes=(\d*)-(\d*)$/i.exec(req.headers.range||'');
      if(req.method==='GET'&&range&&(range[1]||range[2])){
        const start=range[1]?Number(range[1]):Math.max(0,data.length-Number(range[2]));
        const end=range[1]&&range[2]?Math.min(Number(range[2]),data.length-1):data.length-1;
        if(start>end){
          res.writeHead(416,{'Content-Range':'bytes */'+data.length});
          return res.end();
        }
        headers['Content-Range']=`bytes ${start}-${end}/${data.length}`;
        headers['Content-Length']=end-start+1;
        res.writeHead(206,headers);
        return res.end(data.subarray(start,end+1));
      }
    }
    res.writeHead(200,headers);
    res.end(data);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(5175,'127.0.0.1',()=>console.log(`Vancouver Journey: http://127.0.0.1:5175/ (${root})`));
