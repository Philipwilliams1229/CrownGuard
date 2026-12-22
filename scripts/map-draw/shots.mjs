import { createRequire } from "node:module"; const {chromium}=createRequire("/opt/node22/lib/node_modules/")("playwright"); import {writeFileSync} from "fs";
const L=process.argv.slice(2);const b=await chromium.launch();
const one=async lv=>{const p=await (await b.newContext({viewport:{width:1180,height:820},deviceScaleFactor:1})).newPage();
await p.goto("http://127.0.0.1:5173/?wx=none&sun=noon");await p.waitForFunction(()=>window.__cg,null,{timeout:60000});await p.evaluate(l=>window.__cg.startLevel(window.__cg.levelById(l)),lv);
await p.waitForTimeout(6000);
// the battle canvas itself, cut to the board (840x560 world units; the view has a margin round it)
const d=await p.evaluate(async()=>{const V=await import(performance.getEntriesByType("resource").map(e=>e.name).find(u=>u.includes("/render/view.js")));const g=window.__cg.G.current;g.bands=[];await new Promise(r=>setTimeout(r,900));
 const cv=[...document.querySelectorAll("canvas")].sort((a,b)=>b.width*b.height-a.width*a.height)[0];const v=V.VIEW,k=cv.width/(v.x1-v.x0);const o=document.createElement("canvas");o.width=1680;o.height=1120;o.getContext("2d").drawImage(cv,-v.x0*k,-v.y0*k,840*k,560*k,0,0,1680,1120);return [o.toDataURL("image/webp",0.82),k]});
writeFileSync(process.env.OUT+"/"+lv+".webp",Buffer.from(d[0].split(",")[1],"base64"));console.log(lv,d[1]);await p.context().close()};
while(L.length)await Promise.all(L.splice(0,4).map(one));await b.close();
