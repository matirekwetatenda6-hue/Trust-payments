const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PASS=process.env.ADMIN_PASSWORD||'';
if(PASS.length<10){console.error('Set ADMIN_PASSWORD (10+ characters)');process.exit(1)}
const DB=path.join(process.env.DATA_DIR||__dirname,'rate.json');
const getRate=()=>{try{return JSON.parse(fs.readFileSync(DB)).rate}catch(e){if(e.code==='ENOENT')return Number(process.env.RATE)||96.5;throw e}};
const hash=s=>crypto.createHash('sha256').update(String(s)).digest();
const files={'/':['index.html','text/html; charset=utf-8'],'/admin':['admin.html','text/html; charset=utf-8'],
'/logo.png':['logo.png','image/png'],'/icon.png':['icon.png','image/png'],'/manifest.json':['manifest.json','application/manifest+json']};
let fails=0,since=Date.now();
function send(res,code,body,type='application/json'){res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Frame-Options':'DENY'});res.end(body)}
const json=(res,code,o)=>send(res,code,JSON.stringify(o));
http.createServer((req,res)=>{try{
 const url=req.url.split('?')[0];
 if(req.method==='GET'&&url==='/api/rate')return json(res,200,{rate:getRate()});
 if(req.method==='POST'&&url==='/api/rate'){
  let body='';
  req.on('data',d=>{body+=d;if(body.length>1000)req.destroy()});
  req.on('end',()=>{try{
   if(Date.now()-since>900000){fails=0;since=Date.now()}
   if(fails>=10)return json(res,429,{error:'Too many wrong passwords. Wait 15 minutes.'});
   const {password,rate}=JSON.parse(body);
   if(!crypto.timingSafeEqual(hash(password),hash(PASS))){fails++;return json(res,401,{error:'Wrong password.'})}
   const v=Number(rate);
   if(!(v>0&&v<10000))return json(res,400,{error:'Enter a valid rate.'});
   fs.writeFileSync(DB+'.tmp',JSON.stringify({rate:v,updated:new Date().toISOString()}));fs.renameSync(DB+'.tmp',DB);
   json(res,200,{rate:v});
  }catch(e){json(res,400,{error:'The rate wasn’t saved.'})}});
  return;
 }
 const f=req.method==='GET'&&files[url];
 if(!f)return send(res,404,'Not found','text/plain');
 send(res,200,fs.readFileSync(path.join(__dirname,f[0])),f[1]);
}catch(e){console.error(e);json(res,500,{error:'Server error'})}}).listen(process.env.PORT||3000);
