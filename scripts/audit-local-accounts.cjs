const {createRequire} = require('node:module');
const external = process.env.ADDIM_AUDIT_TOOLS ? createRequire(require('node:path').resolve(process.env.ADDIM_AUDIT_TOOLS, 'package.json')) : require;
const puppeteer = external('puppeteer-core');

if (!process.env.CHROME_PATH) throw new Error('Set CHROME_PATH to the path of an installed Chromium or Chrome executable.');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
if (!process.argv[2]) throw Error("Pass the path to the synthetic-demo-only build.");
const root=path.resolve(process.argv[2]);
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


 const emulator='http://127.0.0.1:9099';
 const localServices=new Set([origin,emulator,'http://127.0.0.1:8080','http://localhost:9099']);
 const p=await browser.newPage();await p.setViewport({width:390,height:850});p.setDefaultTimeout(12500);
 await p.setRequestInterception(true);p.on('request',r=>localServices.has(new URL(r.url()).origin)||r.url().startsWith('data:')?r.continue():r.abort());
 async function button(scope, label) {
   await p.evaluate((scope,label)=>{
     const b=[...document.querySelectorAll(scope+' button')].find(b=>b.offsetWidth&&(b.getAttribute('aria-label')||b.textContent.trim())===label);
     if(!b)throw Error('Missing button: '+label);b.click();
   },scope,label);
 }
 // Use the locator to focus and set the native form field through the supported UI.
 async function field(id,value){const x=p.locator(id);await x.fill(value);}
 async function loginDialog(){await button('header','Sign in');await p.waitForSelector('dialog[open] #addim-email');}
 async function signOut(){await button('main','Sign out');await p.waitForFunction(()=>Array.from(document.querySelectorAll('header button')).some(b=>b.offsetWidth&&b.getAttribute('aria-label')==='Sign in'));}
 async function ownProfile(name,absent){
  await button('header','Profile');await p.waitForFunction(name=>document.querySelector('main').innerText.includes(name),{},name);
  if(absent&&await p.evaluate(v=>document.querySelector('main').innerText.includes(v),absent))throw Error('Profile view repeated previous identity');
 }
 async function submitted(){await p.click('dialog[open] form button[type=submit]');await p.waitForSelector('dialog[open]',{hidden:true});}
 async function npmAccount(email,name,password){
  await loginDialog();if(!(await p.$('#addim-name')))await button('dialog[open]','Create an account');
  await field('#addim-name',name);await field('#addim-email',email);await field('#addim-password',password);await submitted();
 }
 async function codeFor(email,kind){
   const url=emulator+'/emulator/v1/projects/demo-addim/oobCodes';
   for(let i=0;i<45;i++){const r=await fetch(url);if(!r.ok)throw Error('Emulator did not return codes');const found=(await r.json()).oobCodes?.find(x=>x.email===email&&x.requestType===kind);
     if(found){const link=new URL(found.oobLink);if(!localServices.has(link.origin))throw Error('Non-local recovery URL');return found;}await new Promise(r=>setTimeout(r,150));}
   throw Error('No local '+kind+' record written');
 }
 const n=Date.now(),a='alpha'+n+'@example.test',b='beta'+n+'@example.test';
 const before='Alpha!LocalFixture47',after='Alpha!LocalFixture88',other='Beta!LocalFixture53';
 await p.goto(origin+'/en/');await p.waitForSelector('.explorer-search input');
 await npmAccount(a,'Fixture Alpha',before);await ownProfile('Fixture Alpha');
 await codeFor(a,'VERIFY_EMAIL');console.log('Alpha profile and local email-verification request passed');
 await signOut();await npmAccount(b,'Fixture Beta',other);await ownProfile('Fixture Beta','Fixture Alpha');
 await signOut();console.log('Consecutive accounts display their own fixture profiles');
 await loginDialog();
 if(await p.$('#addim-name'))await button('dialog[open] p','Sign in');
 await field('#addim-email',a);await button('dialog[open]','Forgot your password?');await p.waitForSelector('dialog[open] [role=status]');
 const reset=await codeFor(a,'PASSWORD_RESET');
 const r=await fetch(emulator+'/identitytoolkit.googleapis.com/v1/accounts:resetPassword?key=local-synthetic-fixture',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({oobCode:reset.oobCode,newPassword:after})});
 if(!r.ok)throw Error('Local reset confirmation failed');
 await field('#addim-password',after);await submitted();await ownProfile('Fixture Alpha','Fixture Beta');
 console.log('Local password reset and new-password sign-in passed');
 await browser.close();server.close();
})().catch(e=>{console.error(e.message);process.exit(1)});
