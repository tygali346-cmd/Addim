const {createRequire} = require('node:module');
const external = process.env.ADDIM_AUDIT_TOOLS ? createRequire(require('node:path').resolve(process.env.ADDIM_AUDIT_TOOLS, 'package.json')) : require;
const puppeteer = external('puppeteer-core');
const axe = external.resolve('axe-core/axe.min.js');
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
 const suites=process.env.ADDIM_AUDIT_OVERVIEW ? [['overview',['İcmal və köməkçi','Overview and assistant']]] : process.env.ADDIM_AUDIT_TRUST ? ['map','partners','privacy','terms','accessibility','cookies','responsible-ai','changelog'].map(key=>[key,[]]) : [['map',['Xəritə','Accessibility map','Map']],['guide',['Bələdçi','Xidmət bələdçisi','Service guide','Guide']],['volunteer',['Könüllü','Könüllülük','Volunteering','Volunteer']],['jobs',['İş','İş imkanları','Job opportunities','Jobs']],['partners',[]]];
 const records=[];
 if (!process.env.ADDIM_KEYBOARD_ONLY) for (const locale of ['az','en']) {
  for (const width of [390,1440]) {
   const p=await browser.newPage();await p.setViewport({width,height:850});await p.setRequestInterception(true);
   p.on('request',r=>r.url().startsWith(origin+'/')||r.url().startsWith('data:')?r.continue():r.abort());
   if (process.env.ADDIM_AUDIT_HIGH_CONTRAST) {
    await p.goto(origin+(locale==='en'?'/en/':'/'));
    await p.waitForSelector('main h1');
    const label=locale==='az'?'Əlçatanlıq ayarları':'Accessibility settings';
    const button=await p.evaluateHandle(label=>[...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===label&&b.offsetWidth),label);
    await button.asElement().click();
    await p.waitForSelector('dialog[open]');
    await p.evaluate(locale=>[...document.querySelectorAll('dialog[open] button')].find(b=>b.textContent===(locale==='az'?'Yüksək':'High')).click(),locale);
    await p.waitForSelector('html.high-contrast');
    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog[open]',{hidden:true});
   }
   for(const [s,names] of suites){
    const entry=origin+(locale==='en'?'/en/':'/')+(names.length?'':'?page='+s);
    await p.goto(entry,{waitUntil:'domcontentloaded'});await p.waitForSelector('main h1',{timeout:8000});
    if(s!=='map'&&names.length){
      const matched=await p.evaluate(names=>{const x=[...document.querySelectorAll('nav button')].find(b=>names.includes(b.textContent.trim()));if(!x)return false;x.click();return true;},names);
      if(!matched){throw new Error('No navigation for '+locale+' '+s);}
      await new Promise(r=>setTimeout(r,550));
    }
    if (process.env.ADDIM_AUDIT_HIGH_CONTRAST && !(await p.$('html.high-contrast'))) throw new Error('High contrast preference was lost after navigation: '+locale+' '+s);
    await p.addScriptTag({path:axe});
    const a=await p.evaluate(async()=>{const result=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return {lang:document.documentElement.lang,heading:document.querySelector('main h1, main h2')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth,violations:result.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,example:v.nodes.slice(0,3).map(n=>({t:n.target,d:n.failureSummary?.slice(0,280)}))}))};});
    records.push({locale,width,s,...a});console.log(JSON.stringify(records.at(-1)));
   }
   await p.close();
  }
 }
 const p=await browser.newPage();await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith(origin+'/')||r.url().startsWith('data:')?r.continue():r.abort());
 if (!process.env.ADDIM_KEYBOARD_ONLY) for(const width of [360,390,768,1024,1440]) {await p.setViewport({width,height:900});await p.goto(origin+'/');await p.waitForSelector('.explorer-map'); const layout=await p.evaluate(()=>({bodyOverflow:document.documentElement.scrollWidth>innerWidth,map:Math.round(document.querySelector('.explorer-map').getBoundingClientRect().width),list:Math.round(document.querySelector('.explorer-results').getBoundingClientRect().width)})); console.log(JSON.stringify({width,layout}));}
 for(const locale of ['az','en']) {
   await p.setViewport({width:390,height:850});
   await p.goto(origin+(locale==='en'?'/en/?lang=en':'/?lang=az'));await p.waitForSelector('main h1');
   await p.keyboard.press('Tab');
   const skip=await p.evaluate(()=>document.activeElement.classList.contains('skip-to-content'));
   await p.keyboard.press('Enter');
   const skipLands=await p.evaluate(()=>document.activeElement.id==='main-content');
   const pattern=locale==='az'?'Əlçatanlıq ayarları':'Accessibility settings';
   await p.reload();await p.waitForSelector('main h1');
   let focused=false;
   for(let i=0;i<8;i++){
      await p.keyboard.press('Tab');
      if(await p.evaluate(label=>document.activeElement.getAttribute('aria-label')===label,pattern)){focused=true;break;}
   }
   if(!focused)throw new Error('Settings button not reached with Tab in '+locale);
   await p.keyboard.press('Enter');await p.waitForSelector('dialog[open]');
   let stayedInDialog=true;
   for(let i=0;i<14;i++){
      await p.keyboard.press('Tab');
      stayedInDialog=stayedInDialog && await p.evaluate(()=>document.activeElement===document.body || Boolean(document.activeElement.closest('dialog[open]')));
   }
   await p.keyboard.press('Escape');await p.waitForSelector('dialog[open]',{hidden:true});
   await p.waitForFunction(label=>document.activeElement.getAttribute('aria-label')===label,{},pattern);
   console.log(JSON.stringify({locale,keyboard:{skip,skipLands,stayedInDialog,escapeAndFocusRestore:true}}));
 }
 await browser.close();server.close();
 if (process.env.ADDIM_AUDIT_HIGH_CONTRAST && records.some(r=>r.violations.length||r.overflow)) throw new Error('High contrast audit: violations or page overflow detected.');
})().catch(e=>{console.error(e.message);process.exit(1)});
