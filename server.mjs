import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {callAgent} from './agent.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),port=Number(process.env.PORT||8844);
let localEnv={};
try {
  localEnv=parseEnv(await readFile(path.join(root,'.env.local'),'utf8'));
} catch(error) {
  if(error.code!=='ENOENT')throw new Error('Не удалось прочитать .env.local');
}
const key=process.env.OPENAI_API_KEY?.trim()||localEnv.OPENAI_API_KEY?.trim();
const model=process.env.OPENAI_MODEL?.trim()||localEnv.OPENAI_MODEL?.trim()||'gpt-6-luna';
let busy=false;const requests=[];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json; charset=utf-8'};
const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
const server=http.createServer(async(req,res)=>{
 try{
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return send(res,403,{error:'Недопустимый адрес сервера'});
  const url=new URL(req.url,'http://127.0.0.1:'+port);
  if(url.pathname==='/api/status')return send(res,200,{ai:!!key,model,adapters:['minecraft-skin','minecraft-texture','minecraft-recipe','minecraft-advancement','session-widget','stardew-dialogue'],integrations:{clubs:'external-search',steam:'file-import',food:'external-link',hardware:'external-link'}});
  if(url.pathname==='/api/adapters'){
   const yaml=await readFile(path.join(root,'vendor/gameanything/minecraft.game.yaml'),'utf8');
   return send(res,200,{minecraft:{id:yaml.match(/^id: (.+)$/m)?.[1],engine:yaml.match(/^engine: (.+)$/m)?.[1],loader:'Fabric (только для кодовых модов)',skinLoader:'Не требуется',upstream:'AetherLabsAI/GameAnything',status:'skin-export'}});
  }
  if(req.method==='POST'&&url.pathname==='/api/agent'){
   const origin=req.headers.origin;if(origin&&!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(origin))return send(res,403,{error:'Запрос из другого приложения отклонён'});
   if(req.headers['sec-fetch-site']==='cross-site')return send(res,403,{error:'Запрос из другого приложения отклонён'});
   if(!req.headers['content-type']?.startsWith('application/json'))return send(res,415,{error:'Ожидается JSON'});
   if(busy)return send(res,429,{error:'Дождитесь текущей генерации'});
   const now=Date.now();while(requests.length&&requests[0]<now-3600000)requests.shift();if(requests.length>=60)return send(res,429,{error:'Достигнут лимит 60 генераций за час'});
   let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>65536)return send(res,413,{error:'Слишком большой запрос'});}
   const body=JSON.parse(raw);busy=true;requests.push(now);try{return send(res,200,await callAgent(body,key,model));}finally{busy=false;}
  }
  if(req.method!=='GET')return send(res,405,{error:'Метод не поддерживается'});
  if(url.pathname.startsWith('/api/'))return send(res,404,{error:'Нет такого метода'});
  const name=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname).replace(/^\//,'');
  const file=path.resolve(root,'public',name),publicRoot=path.join(root,'public')+path.sep;
  if(!file.startsWith(publicRoot)||name.split('/').some(s=>s.startsWith('.')))return send(res,404,{error:'Файл не найден'});
  const data=await readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-src https://widgets.2gis.com; object-src 'none'; base-uri 'none'; frame-ancestors 'self'"});res.end(data);
 }catch(e){if(e.code==='ENOENT')return send(res,404,{error:'Файл не найден'});send(res,e.status||(e instanceof SyntaxError?400:500),{error:e.status?e.message:e instanceof SyntaxError?'Некорректный JSON':'Не удалось выполнить запрос. Попробуйте снова.'});}
});
server.listen(port,'127.0.0.1',()=>console.log(`Игролаба: http://127.0.0.1:${port}\nИИ: ${key?'настроен':'не настроен'}. Ключ доступен только серверу.`));
