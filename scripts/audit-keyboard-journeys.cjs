const {createRequire} = require('node:module');
const external = process.env.ADDIM_AUDIT_TOOLS ? createRequire(require('node:path').resolve(process.env.ADDIM_AUDIT_TOOLS, 'package.json')) : require;
const puppeteer = external('puppeteer-core');

if (!process.env.CHROME_PATH) throw new Error('Set CHROME_PATH to the path of an installed Chromium or Chrome executable.');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const root=path.resolve(process.argv[2] ?? 'dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  let relative=url.pathname.replace(/^\/+/, '');
  if(!relative||relative.endsWith('/')) relative+='index.html';
  const local=path.resolve(root,relative);
  if(!local.startsWith(root+'/')) return res.writeHead(404).end();
  try {const data=await fs.readFile(local);res.writeHead(200,{'Content-Type':mime[path.extname(local)]??'application/octet-stream'}).end(data);}
  catch {res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r)); const origin='http://127.0.0.1:'+server.address().port;
 const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const p=await browser.newPage();await p.setViewport({width:390,height:850});p.setDefaultTimeout(5500);
 await p.setRequestInterception(true);p.on('request', r=>r.url().startsWith(origin+'/')||r.url().startsWith('data:')?r.continue():r.abort());
 async function tabTo(text, steps=45) {
   for(let i=0;i<steps;i++) {
     await p.keyboard.press('Tab');
     const match=await p.evaluate(text=>{const a=document.activeElement; const n=a.getAttribute('aria-label')||a.innerText||'';return n.trim().toLocaleLowerCase(document.documentElement.lang).startsWith(text.toLocaleLowerCase(document.documentElement.lang));},text);
     if(match)return;
   }
   throw new Error("Keyboard did not reach "+text);
 }
 for(const locale of ['az','en']) {
   const isAz=locale==='az', entry=origin+(isAz?'/?lang=az':'/en/?lang=en');
   const t=(a,b)=>isAz?a:b;
   const fresh=async()=>{await p.goto(entry);await p.waitForSelector('.explorer-search input');};
   const open=async(aria)=>{await tabTo(aria);console.log(locale, aria);await p.keyboard.press('Enter');};
   await fresh();await open(t('Məkan və ya ünvan axtar','Search by place or address'));await p.keyboard.type('BDU');await p.waitForFunction(()=>document.querySelectorAll('.explorer-card').length===1);
   await open(t('Lift','Elevator'));await open(t('Yalnız siyahı','List only'));await p.waitForFunction(()=>getComputedStyle(document.querySelector('.explorer-map')).display==='none');
   await open(t('İstiqamətə bax:','View directions:'));await p.waitForFunction(t=>document.activeElement.textContent.includes(t),{},t('İstiqamət önizləməsi','Directions preview'));
   await fresh();await open(t('Bələdçi','Service guide'));await p.waitForFunction(t=>document.querySelector('main').textContent.includes(t),{},t('Xidmət bələdçisi','Service guide'));await tabTo(t('Təlimata bax','Read guide'));
   await fresh();await open(t('Könüllü','Volunteer'));await p.waitForFunction(t=>document.querySelector('main').textContent.includes(t),{},t('Məşqi aç','Open practice'));await open(t('Məşqi aç','Open practice'));await p.waitForSelector('dialog[open]');await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
   await open(t('Məşqi aç','Open practice'));
   await p.waitForSelector('dialog[open]');
   const volunteerSteps = [
     [t('Sosial dəyişikliyin bir hissəsi olmaq','Contributing to social change'), t('Hansı sahədə','Where do you think')],
     [t('Fiziki yardım','Practical support'), t('Həftəlik','How much time')],
     [t('1-3 saat','1–3 hours'), t('Məşq bitdi','Practice complete')],
   ];
   for (const [answer, heading] of volunteerSteps) {
     await open(answer);
     await p.waitForFunction(heading=>document.activeElement.matches('dialog[open] h2') && document.activeElement.textContent.trim().startsWith(heading),{},heading);
   }
   await p.waitForFunction(text=>document.querySelector('dialog[open]').textContent.includes(text),{},t('Heç bir koordinatora müraciət göndərilməyib','No application was sent to a coordinator'));
   await open(t('Məşqi bağla','Close practice'));
   await p.waitForSelector('dialog[open]',{hidden:true});
   await fresh();await open(t('İş','Jobs'));await p.waitForFunction(t=>document.querySelector('main').textContent.includes(t),{},t('Vakansiya nümunələri','Sample vacancies'));await open(t('Ətraflı:', 'Details:'));await p.waitForSelector('dialog[open]');await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
   console.log(JSON.stringify({locale,map:true,guide:true,volunteer:true,jobs:true}));
 }
 await browser.close();server.close();
})().catch(e=>{console.error(e.message);process.exit(1)});
