// node art/maps/tools/castle-lab.cjs "realm=greenwood&mod=castle-td-1&works=1&z=2&x=660&tag=x" -> .shots/cnew_x.png (today | concept/castle-td-1.js; only=1: the new one alone). Needs the dev server.
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('con',m.text()));
await p.goto(`http://127.0.0.1:5173/${process.argv[3]||'castle-new-lab.html'}?${process.argv[2]}`);await p.waitForFunction(()=>document.title=='DONE',null,{timeout:90000});console.log(await p.textContent('#status'));await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
