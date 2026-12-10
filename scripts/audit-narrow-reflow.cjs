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

for(const locale of ['az','en']){
 const p=await browser.newPage();await p.setViewport({width:320,height:640});p.setDefaultTimeout(5500);
 await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith(origin+'/')||r.url().startsWith('data:')?r.continue():r.abort());
 await p.goto(origin+(locale==='en'?'/en/':'/'));await p.waitForSelector('.explorer-search input');
 await p.evaluate(()=>[...document.querySelectorAll('header button')].find(b=>/settings|ayarları/.test(b.getAttribute('aria-label')||'')&&b.offsetWidth).click());
 await p.waitForSelector('dialog[open]');
 await p.evaluate(()=>[...document.querySelectorAll('dialog[open] button')].find(b=>b.textContent==='150%').click());
 await p.waitForFunction(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)===24);
 const settings=await p.evaluate(()=>{const d=document.querySelector('dialog[open]');const close=d.querySelector('header button');return {dialogVisible:!!d.offsetWidth,scroll:d.scrollWidth,viewport:d.clientWidth,closeRight:Math.round(close.getBoundingClientRect().right),titleRight:Math.round(d.querySelector('h2').getBoundingClientRect().right),inner:innerWidth};});
 if (!settings.dialogVisible || settings.scroll>settings.viewport+1 || settings.closeRight>settings.inner+1) throw Error(locale+": settings overflow");
 console.log(JSON.stringify({locale,settings}));
 await p.keyboard.press('Escape');await p.waitForSelector('dialog[open]',{hidden:true});
 const panels=[['Xəritə','Map'],['İcmal və köməkçi','Overview and assistant'],['Bələdçi','Service guide'],['Könüllü','Volunteer'],['İş','Jobs']];
 for(const [az,en] of panels){
 const label=locale==='az'?az:en;
 await p.evaluate(label=>[...document.querySelectorAll('header nav button')].find(b=>b.textContent.trim()===label).click(),label);
 await new Promise(r=>setTimeout(r,450));
 const box=await p.evaluate(()=>{
   const m=document.querySelector('main');
   const controls=[...document.querySelectorAll('body > #root header button, main button, main a, main input, main select')]
     .filter(x=>x.getClientRects().length&&!x.closest('nav,.leaflet-container,.scrollbar-none'))
     .map(x=>({label:x.textContent.trim().slice(0,35)||x.getAttribute('aria-label'),bounds:x.getBoundingClientRect()}))
     .filter(({bounds})=>bounds.right>innerWidth+1||bounds.left<-1);
   return {body:document.documentElement.scrollWidth,main:m.scrollWidth,width:m.clientWidth,controls};
 });
 if(box.body>321||box.main>box.width+1||box.controls.length)throw Error(locale+": "+label+" overflows: "+JSON.stringify(box));
 console.log(JSON.stringify({locale,label,...box}));
 }
 await p.reload();await p.waitForFunction(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)===24);
 await p.close();
}
 await browser.close();server.close();
})().catch(e=>{console.error(e.message);process.exit(1)});
