// Round 7 of the hero style round (art/briefs/hero-style.md "# Round 7"): one self-contained page.
//   node scripts/hero-style-page7.mjs out=<dir>/index.html [notes=<file.json>]
// Reads .shots/hs_aldric_<r5base|r5side|r6helm1-3|r6side|r6walkf|r6walkb|r6walks|r6atk>_<clip>.png + _meta.json (scripts/hero-style-render.mjs).
// notes.json (optional): { "helm1|helm2|helm3|side|walkf|walkb|walks|atk": ["Weak: ..."] }.
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const weak = q.notes ? JSON.parse(fs.readFileSync(q.notes, "utf8")) : {};
const TAGS = ["r5base", "r6side", "r6walkf", "r6walks", "r7helma", "r7helmb", "r7helmc", "r7sidefa", "r7sidefb", "r7walkf", "r7walks"];
const D = {};   // "<tag>_<clip>" -> { w, h, n, ms, src }
for (const tag of TAGS) {
  const mp = `${SH}hs_aldric_${tag}_meta.json`; if (!fs.existsSync(mp)) continue;
  const m = JSON.parse(fs.readFileSync(mp, "utf8"));
  for (const [clip, c] of Object.entries(m.clips)) D[`${tag}_${clip}`] = { ...c, src: "data:image/png;base64," + fs.readFileSync(`${SH}hs_aldric_${tag}_${clip}.png`).toString("base64") };
}
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard Hero Style Concepts, Round 7: Sir Aldric</title>
<meta name="claude:search" content="A concept review sheet for the Crownguard tower defense game: Sir Aldric in the picked pixel style with three helmet options, redrawn left and right views, and his walk and attack animations playing as loops. Concepts only.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#e9e6dd,#1b1e26);--panel:light-dark(#f7f5ef,#262a35);--ink:light-dark(#20242c,#e8e4da);--mute:light-dark(#5c6170,#a3a8b6);--line:light-dark(#d4d0c4,#363b48);--gold:#c8962c;--stage:#2e2e30}
body[data-stage=grass]{--stage:#82b256}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Hanken Grotesk",system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(18px,3vw,36px) max(4vw,14px);max-width:1340px;margin:0 auto}
h1,h2,h3{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0 0 6px}
h1{font-size:clamp(34px,5vw,52px)}h2{font-size:38px;margin-top:40px;padding-top:14px;border-top:1px solid var(--line)}h3{font-size:26px;margin-top:18px}
p{margin:0 0 10px;max-width:74ch}.mute{color:var(--mute)}
.bar{position:sticky;top:0;z-index:3;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 0;background:var(--bg)}
button{font:600 15px "Hanken Grotesk",sans-serif;min-height:40px;padding:6px 14px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.sep{width:1px;height:26px;background:var(--line);margin:0 4px}
canvas{display:block;image-rendering:pixelated;max-width:100%;height:auto}
.grid{display:grid;gap:12px;margin-top:8px}
.g2{grid-template-columns:repeat(2,minmax(0,1fr));max-width:640px}.g4{grid-template-columns:repeat(4,minmax(0,1fr))}.g7{grid-template-columns:repeat(7,minmax(0,1fr))}
@media(max-width:900px){.g7{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:620px){.g4{grid-template-columns:repeat(2,minmax(0,1fr))}.g7{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cell{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px}
.cell.ref{opacity:.9}
.cell b{font-family:"Jersey 15",sans-serif;font-weight:400;font-size:22px;line-height:1}
.stage{background:var(--stage);border-radius:8px;display:flex;align-items:flex-end;justify-content:center;gap:14px;padding:8px}
.weak{border-left:3px solid var(--gold);padding-left:8px;color:var(--mute);font-size:14px;line-height:1.45;max-width:90ch}
.g1{max-width:520px}.strip{margin:6px 0 14px;overflow-x:auto;background:var(--stage);border-radius:8px;padding:8px}.strip canvas{max-width:none}
</style></head><body><div class="band">
<h1>Hero style concepts, round 7: Sir Aldric</h1>
<p>You said the helmets were all bad, the feet look bad (worst in the walk toward us, where the legs moved sideways), and the side faces are still bad. This page has three fresh helmet designs, a new walk toward us with new boots, two ways of doing the side face, and the side walk with new boots.</p>
<p>Everything plays as a loop. Under each figure is a copy at the size it has on the board. Weak spots are written under each piece.</p>
<div class="bar" role="group" aria-label="View"><span class="mute">Background</span><button data-stage="dark" aria-pressed="true">Dark grey</button><button data-stage="grass" aria-pressed="false">Grass</button><span class="sep"></span><span class="mute">Speed</span><button data-speed="1" aria-pressed="true">Normal</button><button data-speed="0.5" aria-pressed="false">Half</button><button data-speed="0.25" aria-pressed="false">Quarter</button></div>
<div id="main"></div>
<p class="mute" style="margin-top:28px">Brief: art/briefs/hero-style.md, "Round 7". Files: concept/hero-r7-aldric-*.js. Nothing here is in the game.</p>
</div>
<script>
const D=${JSON.stringify(D)},WEAK=${JSON.stringify(weak)};
let speed=1;const draws=[],imgs={};
const esc=(t)=>String(t).replace(/[&<>]/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[c]);
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const load=(k)=>new Promise((res)=>{const i=new Image();i.onload=()=>{imgs[k]=i;res();};i.src=D[k].src;});
const frameOf=(c,t)=>Math.floor((t%c.ms)/c.ms*c.n)%c.n;
const fig=(k,z,b,label)=>{const c=D[k];b=b||{x:0,y:0,w:c.w,h:c.h};const cv=el("canvas");cv.width=b.w*z;cv.height=b.h*z;cv.style.width=b.w*z+"px";cv.setAttribute("role","img");cv.setAttribute("aria-label",label);const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
  draws.push((t)=>{g.clearRect(0,0,cv.width,cv.height);g.drawImage(imgs[k],frameOf(c,t)*c.w+b.x,b.y,b.w,b.h,0,0,b.w*z,b.h*z);});return cv;};
const strip=(k,z,label)=>{const c=D[k],cv=el("canvas");cv.width=c.w*c.n*z;cv.height=c.h*z;cv.style.width=cv.width+"px";cv.setAttribute("role","img");cv.setAttribute("aria-label",label+", every frame");const g=cv.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(imgs[k],0,0,cv.width,cv.height);const d=el("div","strip");d.append(cv);return d;};
const notes=(into,key)=>{for(const w of WEAK[key]||[])into.append(el("p","weak",esc(w)));};
// opts: ref (dimmed), head (also a close-up of the top "head" share of the figure), frames (a strip of every frame)
const card=(title,k,z,o={})=>{if(!D[k])return null;const c=D[k],cell=el("div","cell"+(o.ref?" ref":""));cell.append(el("b",null,esc(title)));
  if(o.head){const hb={x:Math.round(c.w*0.18),y:0,w:Math.round(c.w*0.64),h:Math.round(c.h*o.head)},f=el("div","stage");f.append(fig(k,8,hb,"Sir Aldric, "+title+", head close-up"));cell.append(f);}
  const big=el("div","stage");big.append(fig(k,z,null,"Sir Aldric, "+title));cell.append(big);const sm=el("div","stage");sm.append(fig(k,1,null,"Sir Aldric, "+title+", board size"),fig(k,2,null,"Sir Aldric, "+title+", twice board size"));cell.append(sm);
  if(o.note)notes(cell,o.note);if(o.frames)cell._strip=[title,strip(k,3,"Sir Aldric, "+title)];return cell;};
const row=(M,cls,cards)=>{const g=el("div","grid "+cls);for(const c of cards)if(c)g.append(c);M.append(g);for(const c of cards)if(c&&c._strip){M.append(el("p","mute",esc(c._strip[0])+", every frame:"),c._strip[1]);}};
Promise.all(Object.keys(D).map(load)).then(()=>{
  const M=document.getElementById("main");
  M.append(el("h2",null,"Three fresh helmets"),el("p",null,"The round 5 front, then three new designs on the same body and face."));
  row(M,"g4",[card("Round 5 (for reference)","r5base_idle",4,{ref:1,head:0.42}),card("A: a big knight's helm","r7helma_idle",4,{head:0.42,note:"helma"}),card("B: no helmet","r7helmb_idle",4,{head:0.42,note:"helmb"}),card("C: a winged helm","r7helmc_idle",4,{head:0.42,note:"helmc"})]);
  M.append(el("h2",null,"The walk toward us, and the feet"),el("p",null,"Round 6's walk beside the new one: new boots, a narrower stance, knees that come up, feet that step toward the camera."));
  row(M,"g2",[card("Round 6","r6walkf_walk",5,{ref:1}),card("New","r7walkf_walk",5,{frames:1,note:"walkf"})]);
  M.append(el("h2",null,"The side face, two ways"),el("p",null,"Round 6's side beside two new faces. The helmet here is still round 6's cap, since a new one is being picked; look at the face."));
  M.append(el("h3",null,"Facing left"));row(M,"g4",[card("Round 6","r6side_idle",4,{ref:1,head:0.42}),card("a: a true profile","r7sidefa_idle",4,{head:0.42,note:"sidefa"}),card("b: a three-quarter side","r7sidefb_idle",4,{head:0.42,note:"sidefb"})]);
  M.append(el("h3",null,"Facing right"));row(M,"g4",[card("Round 6","r6side_right",4,{ref:1,head:0.42}),card("a: a true profile","r7sidefa_right",4,{head:0.42}),card("b: a three-quarter side","r7sidefb_right",4,{head:0.42})]);
  M.append(el("h2",null,"The side walk"),el("p",null,"New boots, and the two frames where the legs overlapped are redrawn."));
  row(M,"g2",[card("Round 6","r6walks_walk",5,{ref:1}),card("New","r7walks_walk",5,{frames:1,note:"walks"})]);
  let t0=performance.now(),tm=0;const tick=(now)=>{tm+=(now-t0)*speed;t0=now;for(const d of draws)d(tm);requestAnimationFrame(tick);};requestAnimationFrame(tick);
});
document.querySelectorAll("[data-stage]").forEach((b)=>b.onclick=()=>{document.body.dataset.stage=b.dataset.stage;document.querySelectorAll("[data-stage]").forEach((o)=>o.setAttribute("aria-pressed",o===b));});
document.querySelectorAll("[data-speed]").forEach((b)=>b.onclick=()=>{speed=+b.dataset.speed;document.querySelectorAll("[data-speed]").forEach((o)=>o.setAttribute("aria-pressed",o===b));});
</script></body></html>`;
fs.writeFileSync(q.out, html);
console.log(q.out, (html.length / 1024).toFixed(0) + " KB", Object.keys(D).length + " clips");
