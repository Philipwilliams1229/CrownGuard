import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const b=await chromium.launch();
await Promise.all(process.argv.slice(2).map(async u=>{const p=await b.newPage({viewport:{width:1400,height:1000}});p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>m.type()=="error"&&console.log("con",m.text()));
// newcastle=1 (concept/castle-new.js) or newcastle=r3 (concept/castle-r3.js): that castle is served in the place of the game's own, so the real game draws it
const nc=u.match(/newcastle=([\w-]+)/);if(nc)await p.route("**/src/render/castle.js*",async r=>{const x=await r.fetch({url:"http://127.0.0.1:5173/concept/castle-"+(nc[1]==="1"?"new":nc[1])+".js"});await r.fulfill({response:x})});
await p.goto("http://127.0.0.1:5173/pxl-map-lab.html?"+u,{timeout:45000});await p.waitForFunction(()=>document.title.startsWith("DONE"),null,{timeout:280000}).catch(e=>console.log("TIMEOUT",u,e.message));console.log(u,(await p.textContent("#status")).slice(0,300))}));
await b.close();
