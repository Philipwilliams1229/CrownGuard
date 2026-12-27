import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const OUT=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1400,height:1000}});
p.on("pageerror",e=>console.log("ERR",e.message));
for(const r of process.argv.slice(3)){
 await p.goto(`http://127.0.0.1:5173/ovh-millrace.html?realm=${r}&sun=noon&towers=&behind=0&secs=0.2&nosave=1`,{timeout:240000});
 await p.waitForFunction(()=>document.title.startsWith("DONE"),null,{timeout:240000});
 const d=await p.evaluate(async()=>{
  const loaded=(p)=>performance.getEntriesByType("resource").map(e=>e.name).find(n=>n.includes(p+"?"))||p;
  const W=await import(loaded("/src/render/world.js")),T=await import(loaded("/src/data/terrain.js")),P=await import(loaded("/src/engine/path.js"));
  let F={};try{F=await import(loaded("/src/render/overhaul/field.js"))}catch(e){}
  const w=1680,h=1120; const road=new Float32Array(w*h/4),sea=new Float32Array(w*h/4),wat=new Float32Array(w*h/4);
  for(let j=0;j<h/2;j++)for(let i=0;i<w/2;i++){const k=j*w/2+i,x=i+.5,y=j+.5;const n=P.nearestOnPath(x,y);road[k]=n.d??n.dist2??Math.hypot(n.x-x,n.y-y);sea[k]=T.seaDepthAt(x,y);wat[k]=F.waterDist?F.waterDist(x,y):-99}
  const b64=(a)=>{const u=new Uint8Array(a.buffer);let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
  return {png:W.groundLayer().toDataURL(),road:b64(road),sea:b64(sea),wat:b64(wat),n:JSON.stringify(P.nearestOnPath(300,300)),decor:T.DECOR,bridges:T.BRIDGES,ponds:T.PONDS,f:Object.keys(F)};
 });
 fs.writeFileSync(`${OUT}/${r}_ground.png`,Buffer.from(d.png.split(",")[1],"base64"));
 for(const k of["road","sea","wat"])fs.writeFileSync(`${OUT}/${r}_${k}.f32`,Buffer.from(d[k],"base64"));
 fs.writeFileSync(`${OUT}/${r}.json`,JSON.stringify({decor:d.decor,bridges:d.bridges,ponds:d.ponds}));
 console.log(r,d.n,d.f.join());
}
await b.close();
