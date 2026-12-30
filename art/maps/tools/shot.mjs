import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const b=await chromium.launch();
await Promise.all(process.argv.slice(2).map(async u=>{const p=await b.newPage({viewport:{width:1400,height:1000}});p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>m.type()=="error"&&console.log("con",m.text()));
// newcastle=1 (concept/castle-new.js) or newcastle=r3 (concept/castle-r3.js): that castle is served in the place of the game's own, so the real game draws it
const nc=u.match(/newcastle=([\w-]+)/);if(nc)await p.route("**/src/render/castle.js*",async r=>{const x=await r.fetch({url:"http://127.0.0.1:5173/concept/castle-"+(nc[1]==="1"?"new":nc[1])+".js"});let t=await x.text();if(!t.includes("castleRunSteps"))t+="\nexport function* castleRunSteps(a, b) { return bakeCastleRun(a, b); }\nexport function* castleReady() {}\n";await r.fulfill({response:x,body:t})});   // (main's make-ready-ahead steps)
// a gate's lifted masonry goes on again after the ground's dusk (castle-td-live.js `masonry`)
if(nc)await p.route("**/src/render/draw.js*",async r=>{const x=await r.fetch();let t=await x.text();if(!t.includes("dayGround(ctx, g);"))console.log("ERR draw.js: dayGround");await r.fulfill({response:x,body:t.replace("dayGround(ctx, g);","dayGround(ctx, g); globalThis.__castlePass?.(ctx);")})});
// through=1: foes walk on through the gate (a leak counts 95 steps later, out of sight behind the gate, past the road's end) instead of vanishing at x 736: how a gate that spans the road would play. Give secs=, no works=1 (the guards would stop them)
if(/through=1/.test(u)){const patch=(f,subs)=>p.route("**/src/engine/"+f+"*",async r=>{const x=await r.fetch();let t=await x.text();for(const[a,b]of subs){if(!t.includes(a))console.log("ERR through:",f,a);t=t.replace(a,b)}await r.fulfill({response:x,body:t})});
await patch("update.js",[["LEAK_BACK = 20","LEAK_BACK = -75"]]);await patch("path.js",[["return [px + Math.cos(a + Math.PI / 2) * lane, py + Math.sin(a + Math.PI / 2) * lane, a];","const over = Math.max(0, dist - TOTAL_LEN); return [px + over + Math.cos(a + Math.PI / 2) * lane, py + Math.sin(a + Math.PI / 2) * lane, a];"]])}
await p.goto("http://127.0.0.1:5173/pxl-map-lab.html?"+u,{timeout:45000});await p.waitForFunction(()=>document.title.startsWith("DONE"),null,{timeout:280000}).catch(e=>console.log("TIMEOUT",u,e.message));console.log(u,(await p.textContent("#status")).slice(0,300))}));
await b.close();
