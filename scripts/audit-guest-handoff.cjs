const {createRequire} = require('node:module');
const external = process.env.ADDIM_AUDIT_TOOLS ? createRequire(require('node:path').resolve(process.env.ADDIM_AUDIT_TOOLS, 'package.json')) : require;
const puppeteer = external('puppeteer-core');

if (!process.env.CHROME_PATH) throw new Error('Set CHROME_PATH to the path of an installed Chromium or Chrome executable.');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const root=path.resolve(process.argv[2] ?? 'dist');
const headerCheck=process.env.ADDIM_CHECK_RESPONSE_HEADERS==='1';
const vercel=headerCheck?JSON.parse(require('node:fs').readFileSync('vercel.json','utf8')):null;
const policy=vercel?Object.fromEntries(vercel.headers.find(rule=>rule.source==='/(.*)').headers.map(({key,value})=>[key,value])):{};
if(headerCheck&&!policy['Content-Security-Policy'])throw Error('Missing configured Content-Security-Policy');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  let relative=url.pathname.replace(/^\/+/, '');
  if(!relative||relative.endsWith('/')) relative+='index.html';
  const local=path.resolve(root,relative);
  if(!local.startsWith(root+'/')) return res.writeHead(404).end();
  try {const data=await fs.readFile(local);res.writeHead(200,{'Content-Type':mime[path.extname(local)]??'application/octet-stream',...policy}).end(data);}
  catch {res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r)); const origin='http://127.0.0.1:'+server.address().port;
 const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});

 const p=await browser.newPage();
 await p.setViewport({width:390,height:850});p.setDefaultTimeout(6500);
 await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith(origin+'/')||r.url().startsWith('data:')?r.continue():r.abort());
 const violations=[];
 if(headerCheck){
   await p.exposeFunction('notePolicyViolation', directive=>violations.push(directive));
   await p.evaluateOnNewDocument(()=>document.addEventListener('securitypolicyviolation', e=>window.notePolicyViolation(e.effectiveDirective)));
   const response=await p.goto(origin+'/');
   for(const [key,value] of Object.entries(policy)){
     if(response.headers()[key.toLowerCase()]!==value)throw Error('Missing response header: '+key);
   }
 }

 // Capture bytes from the actual export buttons, without depending on browser download settings.
 await p.evaluateOnNewDocument(()=>{
   window.addimTestFiles=[];
   const make=URL.createObjectURL.bind(URL);
   URL.createObjectURL=object=>{
     if(object instanceof Blob)window.addimTestFiles.push(object.text());
     return make(object);
   };
 });
 async function button(scope, label) {
   await p.evaluate((scope,label)=>{
     const b=[...document.querySelectorAll(scope+' button')].find(b=>b.offsetWidth&&(b.getAttribute('aria-label')||b.textContent.trim())===label);
     if(!b)throw Error('Missing button: '+label);b.click();
   },scope,label);
 }
 await p.goto(origin+'/en/?page=privacy');await p.waitForSelector('main h1');
 const pageIs=(lang)=>p.waitForFunction(lang=>document.documentElement.lang===lang&&new URL(location.href).searchParams.get('page')==='privacy'&&document.querySelector('main h1')?.innerText.length>0,{},lang);
 await pageIs('en');
 await button('header','AZ – Azərbaycanca');await pageIs('az');
 await p.reload();await pageIs('az');
 await button('header','EN – English');await pageIs('en');
 await p.reload();await pageIs('en');
 console.log('AZ ↔ EN: policy route and chosen locale persisted on reload');
 for(const az of [true,false]){
   const tr=(a,b)=>az?a:b;
   await p.goto(origin+tr('/?lang=az','/en/?lang=en'));await p.waitForSelector('.explorer-search input');
   await button('header',tr('Giriş','Sign in'));await p.waitForSelector('dialog[open] #addim-email');
   await p.waitForFunction(label=>Array.from(document.querySelectorAll('dialog[open] button')).some(x=>x.textContent.trim()===label),{},tr('Şifrəni unutmusunuz?','Forgot your password?'));
   await button('dialog[open]',tr('Qeydiyyat','Create an account'));await p.waitForSelector('dialog[open] #addim-name');
   if((await p.$eval('#addim-password',x=>x.autocomplete))!=='new-password')throw Error('Missing signup autocomplete');
   await p.keyboard.press('Escape');await p.waitForSelector('dialog[open]',{hidden:true});
   await p.click('.explorer-export summary');
   await button('.explorer-export','CSV');await button('.explorer-export','GeoJSON');
   await p.waitForFunction(()=>window.addimTestFiles.length===2);
   const [csv,geo]=await p.evaluate(()=>Promise.all(window.addimTestFiles));
   const rows=csv.trim().split(/\r?\n/);
   const {type,features}=JSON.parse(geo);
   if(type!=='FeatureCollection'||rows.length!==features.length+1||!features.length||
     features.some(f=>f.properties.verificationStatus!=='unverified'||f.properties.countryCode!=='AZ'||
       Object.keys(f.properties).sort().join(',')!=='accessFeatures,address,city,countryCode,id,name,region,source,verificationStatus,verifiedOn'))throw Error('Unexpected sample data contract');
   if(!rows.slice(1).every(r=>r.includes('"unverified"')))throw Error('Missing CSV disclosure');
   console.log(JSON.stringify({locale:tr('az','en'),guestAuthUi:true,unverifiedExportRows:features.length}));
 }
 if(violations.length)throw Error('CSP directives blocked normal flow: '+violations.join(', '));
 if(headerCheck)console.log('Configured headers received; no CSP violation events in the isolated guest journeys.');
 await browser.close();server.close();
})().catch(e=>{console.error(e.message);process.exit(1)});
