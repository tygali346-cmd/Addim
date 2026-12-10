const {createRequire} = require('node:module');
const external = process.env.ADDIM_AUDIT_TOOLS ? createRequire(require('node:path').resolve(process.env.ADDIM_AUDIT_TOOLS, 'package.json')) : require;
const puppeteer = external('puppeteer-core');

if (!process.env.CHROME_PATH) throw new Error('Set CHROME_PATH to the path of an installed Chromium or Chrome executable.');
const http = require('node:http');
const fs = require('node:fs/promises');
const {gzipSync}=require('node:zlib');
const path = require('node:path');
const roots={before:path.resolve(process.argv[2]),after:path.resolve(process.argv[3])};
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const root=roots[req.headers['x-addim-fixture']];
  if(!root)return res.writeHead(404).end();
  let relative=url.pathname.replace(/^\/+/, '');
  if(!relative||relative.endsWith('/')) relative+='index.html';
  const local=path.resolve(root,relative);
  if(!local.startsWith(root+'/')) return res.writeHead(404).end();
  try {
    const data=await fs.readFile(local),ext=path.extname(local);
    const gzip=process.env.ADDIM_AUDIT_GZIP==='1'&&['.html','.js','.css'].includes(ext);
    const headers={'Content-Type':mime[ext]??'application/octet-stream'};
    if(gzip)headers['Content-Encoding']='gzip';
    res.writeHead(200,headers).end(gzip?gzipSync(data):data);
  }
  catch {res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r)); const origin='http://127.0.0.1:'+server.address().port;
 const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});

 for(const sample of [1,2,3])for(const variant of ['before','after']){
   const ctx=await browser.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
   await p.setExtraHTTPHeaders({'x-addim-fixture':variant});await p.setRequestInterception(true);
   p.on('request',r=>r.url().startsWith(origin+'/')||r.url().startsWith('data:')?r.continue():r.abort());
   await p.emulateCPUThrottling(4);await p.emulateNetworkConditions({download:200000,upload:90000,latency:150,offline:false});
   await p.evaluateOnNewDocument(()=>{
     const observed={lcp:0,usable:0};window.timingAudit=observed;
     new PerformanceObserver(list=>{for(const entry of list.getEntries())observed.lcp=entry.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
     const mo=new MutationObserver(()=>{if(document.querySelector('.explorer-search input')){requestAnimationFrame(()=>requestAnimationFrame(()=>{observed.usable=performance.now();}));mo.disconnect();}});
     mo.observe(document,{childList:true,subtree:true});
   });
   await p.goto(origin+'/?lang=az',{waitUntil:'domcontentloaded',timeout:22000});
   await p.waitForFunction(()=>window.timingAudit?.usable>0&&window.timingAudit?.lcp>0,{timeout:15000});
   await new Promise(r=>setTimeout(r,950));
   const metrics=await p.evaluate(()=>({lcp:Math.round(window.timingAudit.lcp),usable:Math.round(window.timingAudit.usable),scripts:performance.getEntriesByType('resource').filter(x=>new URL(x.name).origin===location.origin&&x.name.endsWith('.js')).map(x=>new URL(x.name).pathname.split('/').at(-1))}));
   if(variant==='after'&&metrics.scripts.some(n=>n.startsWith('firestore-')))throw Error('Guest boot unexpectedly requested the Firestore SDK');
   console.log(JSON.stringify({sample,variant,...metrics}));await ctx.close();
 }
 await browser.close();server.close();
})().catch(e=>{console.error(e.message);process.exit(1)});
