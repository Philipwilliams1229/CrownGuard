// Round 5 of the hero style round (art/briefs/hero-style.md "# Round 5"): one self-contained page.
//   node scripts/hero-style-page5.mjs out=<dir>/index.html [notes=<file.json>]
// Reads .shots/hs_<hero>_<r4v2|r5base|r5expr|r5side|r5back>_<clip>.png + _meta.json (scripts/hero-style-render.mjs).
// notes.json (optional): { "<hero>_<hands|dirs|expr>": ["Weak: ..."] }.
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const weak = q.notes ? JSON.parse(fs.readFileSync(q.notes, "utf8")) : {};
const HEROES = [["aldric", "Sir Aldric"], ["wren", "Wren"], ["osric", "Brother Osric"], ["hale", "Captain Hale"], ["ysolde", "Ysolde"]];
const EXPR = [["idle", "Neutral"], ["happy", "Happy"], ["angry", "Angry"], ["surprised", "Surprised"], ["hurt", "Hurt"], ["shout", "Shout"], ["worn", "Worn"]];
const D = {};   // "<hero>_<tag>_<clip>" -> { w, h, n, ms, src }
for (const [h] of HEROES) for (const tag of ["r4v2", "r5base", "r5expr", "r5side", "r5back"]) {
  const mp = `${SH}hs_${h}_${tag}_meta.json`; if (!fs.existsSync(mp)) continue;
  const m = JSON.parse(fs.readFileSync(mp, "utf8"));
  for (const [clip, c] of Object.entries(m.clips)) D[`${h}_${tag}_${clip}`] = { ...c, src: "data:image/png;base64," + fs.readFileSync(`${SH}hs_${h}_${tag}_${clip}.png`).toString("base64") };
}
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard Hero Style Concepts, Round 5</title>
<meta name="claude:search" content="A concept review sheet for the Crownguard tower defense game: its five heroes in the picked pixel style with calmer hands, an expression sheet of seven faces each, and standing views from the front, left, right and back. Animated pixel figures on dark grey or grass.">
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
</style></head><body><div class="band">
<h1>Hero style concepts, round 5</h1>
<p>You picked face 2 for everyone, asked for the hands dialled back (smaller, no finger detail), an expression sheet for each hero, and the four directions.</p>
<p>For each hero below: <b>the hands</b> (round 4's face 2 beside the calmer version), <b>the four directions</b> (front, left, right, back: each one drawn, none mirrored, the light always from the upper left), and <b>the expression sheet</b> (seven faces on the same body, with a close-up of the head). Everything plays its loop; the small figures are about board size.</p>
<div class="bar" role="group" aria-label="View"><span class="mute">Background</span><button data-stage="dark" aria-pressed="true">Dark grey</button><button data-stage="grass" aria-pressed="false">Grass</button><span class="sep"></span><span class="mute">Speed</span><button data-speed="1" aria-pressed="true">Playing</button><button data-speed="0" aria-pressed="false">Paused</button></div>
<div id="heroes"></div>
<p class="mute" style="margin-top:28px">Brief: art/briefs/hero-style.md, "Round 5". Files: concept/hero-r5-&lt;hero&gt;-&lt;base|expr|side|back&gt;.js. Nothing here is in the game.</p>
</div>
<script>
const D=${JSON.stringify(D)},HEROES=${JSON.stringify(HEROES)},EXPR=${JSON.stringify(EXPR)},WEAK=${JSON.stringify(weak)};
let speed=1;const draws=[],imgs={};
const esc=(t)=>String(t).replace(/[&<>]/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[c]);
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const load=(k)=>new Promise((res)=>{const i=new Image();i.onload=()=>{imgs[k]=i;res();};i.src=D[k].src;});
const frameOf=(c,t)=>Math.floor((t%c.ms)/c.ms*c.n)%c.n;
const fig=(k,z,bx,label)=>{const c=D[k],b=bx||{x:0,y:0,w:c.w,h:c.h},cv=el("canvas");cv.width=b.w*z;cv.height=b.h*z;cv.style.width=b.w*z+"px";cv.setAttribute("role","img");cv.setAttribute("aria-label",label);const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
  draws.push((t)=>{g.clearRect(0,0,cv.width,cv.height);g.drawImage(imgs[k],frameOf(c,t)*c.w+b.x,b.y,b.w,b.h,0,0,b.w*z,b.h*z);});return cv;};
const pix=(k)=>{const c=D[k],cv=el("canvas");cv.width=c.w*c.n;cv.height=c.h;const g=cv.getContext("2d");g.drawImage(imgs[k],0,0);return g.getImageData(0,0,cv.width,cv.height).data;};
// the head close-up: where any expression differs from the neutral's first frame, padded
const faceBox=(h)=>{const b=D[h+"_r5expr_idle"];if(!b)return null;const A=pix(h+"_r5expr_angry"),an=D[h+"_r5expr_angry"].n;let x0,y0,x1=-1,y1;const xs=[],ys=[];
  for(const [e] of EXPR){const c=D[h+"_r5expr_"+e];if(!c||c.w!==b.w||c.h!==b.h)continue;const B=pix(h+"_r5expr_"+e);
    if(e==='idle')continue;for(let f=0;f<1;f++)for(let y=0;y<Math.round(b.h*0.5);y++)for(let x=0;x<b.w;x++){const i=(y*c.w*c.n+f*c.w+x)*4,j=(y*b.w*an+x)*4;if(A[j]!==B[i]||A[j+1]!==B[i+1]||A[j+2]!==B[i+2]||A[j+3]!==B[i+3]){xs.push(x);ys.push(y);}}}
  if(!xs.length)return {x:0,y:0,w:b.w,h:Math.round(b.h*0.42)};xs.sort((p,q)=>p-q);ys.sort((p,q)=>p-q);const mx=xs[xs.length>>1],my=ys[ys.length>>1];x0=Math.max(0,mx-12);y0=Math.max(0,my-11);x1=Math.min(b.w-1,mx+12);y1=Math.min(b.h-1,my+10);return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};};
const card=(title,k,z,name,ref)=>{if(!D[k])return null;const cell=el("div","cell"+(ref?" ref":""));cell.append(el("b",null,esc(title)));const big=el("div","stage");big.append(fig(k,z,null,name+", "+title));cell.append(big);const sm=el("div","stage");sm.append(fig(k,2,null,name+", "+title+", twice board size"),fig(k,1,null,name+", "+title+", board size"));cell.append(sm);return cell;};
const notes=(into,key)=>{for(const w of WEAK[key]||[])into.append(el("p","weak",esc(w)));};
Promise.all(Object.keys(D).map(load)).then(()=>{
  const Hs=document.getElementById("heroes");
  for(const [h,name] of HEROES){Hs.append(el("h2",null,esc(name)));
    Hs.append(el("h3",null,"The hands"));const g2=el("div","grid g2");for(const c of [card("Round 4, face 2",h+"_r4v2_idle",5,name,true),card("Calmer hands",h+"_r5base_idle",5,name)])if(c)g2.append(c);Hs.append(g2);notes(Hs,h+"_hands");
    Hs.append(el("h3",null,"Four directions"));const g4=el("div","grid g4");for(const c of [card("Front",h+"_r5base_idle",4,name),card("Left",h+"_r5side_idle",4,name),card("Right",h+"_r5side_right",4,name),card("Back",h+"_r5back_idle",4,name)])if(c)g4.append(c);Hs.append(g4);notes(Hs,h+"_dirs");
    Hs.append(el("h3",null,"Expression sheet"));const g7=el("div","grid g7"),fb=faceBox(h);
    for(const [e,en] of EXPR){const k=h+"_r5expr_"+e,c=D[k];if(!c)continue;const cell=el("div","cell");cell.append(el("b",null,esc(en)));const f=el("div","stage");f.append(fig(k,6,fb,name+", "+en+", face close-up"));cell.append(f);const sm=el("div","stage");sm.append(fig(k,2,null,name+", "+en),fig(k,1,null,name+", "+en+", board size"));cell.append(sm);g7.append(cell);}
    Hs.append(g7);notes(Hs,h+"_expr");}
  let t0=performance.now(),tm=0;const tick=(now)=>{tm+=(now-t0)*speed;t0=now;for(const d of draws)d(tm);requestAnimationFrame(tick);};requestAnimationFrame(tick);
});
document.querySelectorAll("[data-stage]").forEach((b)=>b.onclick=()=>{document.body.dataset.stage=b.dataset.stage;document.querySelectorAll("[data-stage]").forEach((o)=>o.setAttribute("aria-pressed",o===b));});
document.querySelectorAll("[data-speed]").forEach((b)=>b.onclick=()=>{speed=+b.dataset.speed;document.querySelectorAll("[data-speed]").forEach((o)=>o.setAttribute("aria-pressed",o===b));});
</script></body></html>`;
fs.writeFileSync(q.out, html);
console.log(q.out, (html.length / 1024).toFixed(0) + " KB", Object.keys(D).length + " clips");
