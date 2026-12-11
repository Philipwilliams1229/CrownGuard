// The hero style round's page (art/briefs/hero-style.md): one self-contained HTML file, every frame inside it.
//   node scripts/hero-style-page.mjs out=<scratchpad>/hero-style/index.html [notes=<file.json>]
// Reads .shots/hs_<hero>_<today|a|b|c>_idle.png + _meta.json (scripts/hero-style-render.mjs) and each option's
// NAME / NOTE from concept/hero-r1-<hero>-<x>.js. notes.json (optional): { "<hero>_<x>": ["Weak: ..."] }.
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname;
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const SH = ROOT + ".shots/";
const weak = q.notes ? JSON.parse(fs.readFileSync(q.notes, "utf8")) : {};
const HEROES = [["aldric", "Sir Aldric", "the knight: plate and gold, red cape and plume, sword and kite shield"], ["wren", "Wren", "the huntress: green cap with a red-tipped feather, auburn ponytail, longbow"], ["osric", "Brother Osric", "the battle friar: brown habit, rope belt, tonsure, gold mace"], ["hale", "Captain Hale", "the old watch captain: crested helm, grey moustache, navy cloak, halberd"], ["ysolde", "Ysolde", "the stormcaller: long white hair, indigo robe, crystal staff"]];
const TAKES = [["today", "Today", "the hero as he or she is in the game now (side view)"], ["a", "A · Straight", "your reference's recipe as closely as we could: big head, short body, flat colour, dark gaps"], ["b", "B · Taller", "the same way of drawing on a more grown-up body: smaller head, longer legs"], ["c", "C · Our finish", "the reference's proportions, finished like the rest of the game: tinted outline, one sun, a shine on metal"]];
const R2 = q.round === "2";
if (R2) TAKES.splice(0, TAKES.length, ["today", "Today", "the hero in the game now (side view): the shading you like"], ["b", "Round 1 · B", "the taller body you liked"], ["c", "Round 1 · C", "the design you liked"],
  ["r2t", "Tall C", "C's design on B's taller body, with a more expressive face"], ["r2o1", "Detailed 1", "the detailed RPG-sprite way of drawing, in our colours and gear"], ["r2o2", "Detailed 2", "the same ask, a second artist"], ["r2o3", "Detailed 3", "the same ask, a third artist"]);
const R3 = q.round === "3";
// round 3: "pick" is the drawing the owner picked as the base (Detailed 1; Hale's is Detailed 2)
const PICK = { hale: "r2o2" }, shotOf = (h, t) => t === "pick" ? (PICK[h] || "r2o1") : t;
if (R3) TAKES.splice(0, TAKES.length, ["pick", "Your pick", "the round-2 drawing these start from (Detailed 1; for Hale, Detailed 2)"], ["r3v1", "1 · Fixed", "the same pose with its weak spots fixed"], ["r3v2", "2 · Bolder turn", "the whole body turned, with more weight and attitude"], ["r3v3", "3 · A second eye", "a different artist's own fix, free to change the pose"]);
const R4 = q.round === "4";
if (R4) TAKES.splice(0, TAKES.length, ["r3v1", "Fixed (round 3)", "the drawing you called about right, as you saw it"], ["r4base", "Hands pass", "the same drawing with the hands, wrists and grips redrawn; the three faces below are drawn on it"], ["r4v1", "Face 1 · Clearest", "the same expression, drawn to read at board size"], ["r4v2", "Face 2 · In character", "the hero's temper pushed further, with one small expression in the loop besides the blink"], ["r4v3", "Face 3 · Boldest", "bigger features in the same head and the strongest expression"]);
const modOf = (h, t0) => { const t = shotOf(h, t0); return t === "r4base" ? `concept/hero-r4-${h}-base.js` : t.startsWith("r4v") ? `concept/hero-r4-${h}-${t.slice(3)}.js` : t.startsWith("r3v") ? `concept/hero-r3-${h}-${t.slice(3)}.js` : t.startsWith("r2") ? `concept/hero-r2-${h}-${t.slice(2)}.js` : `concept/hero-r1-${h}-${t}.js`; };
const data = {};
for (const [h] of HEROES) for (const [t] of TAKES) {
  const st = shotOf(h, t), mp = `${SH}hs_${h}_${st}_meta.json`; if (!fs.existsSync(mp)) continue;
  const m = JSON.parse(fs.readFileSync(mp, "utf8")), c = m.clips.idle;
  let note = "";
  if (t !== "today") { try { const M = await import(`${ROOT}${modOf(h, t)}?${Date.now()}`); note = M.NOTE || ""; } catch {} }
  data[`${h}_${t}`] = { ...c, tall: m.tall, note, weak: weak[`${h}_${t}`] || [], src: "data:image/png;base64," + fs.readFileSync(`${SH}hs_${h}_${st}_idle.png`).toString("base64") };
}
const ref = R2 || R3 || R4 ? "data:image/png;base64," + fs.readFileSync(ROOT + "art/briefs/ref/hero-style-ref2-tall.png").toString("base64") : "data:image/jpeg;base64," + fs.readFileSync(ROOT + "art/briefs/ref/hero-style-ref.jpg").toString("base64");
const INTRO = R4 ? `<h1>Hero style concepts, round 4</h1>
<p>You said Fixed is about right, and asked for one more pass on how weapons are held and where the hands sit, then three versions of each face: the same features, easier to read and more expressive.</p>
<p><b>Hands pass</b> is Fixed with only the hands, wrists, forearms and grips redrawn. <b>Faces 1, 2 and 3</b> are drawn on top of it and change only the face. Each card has a close-up of the head; everything plays its idle loop.</p>
` : R3 ? `<h1>Hero style concepts, round 3</h1>
<p>You picked Detailed 1, asked for its weak spots fixed and for three more of each hero. Your notes on the way: Ysolde keeps Detailed 2's hair, Hale starts from his Detailed 2, and Osric is slimmed down.</p>
<p><b>1 · Fixed</b> keeps the pose and fixes the weak spots. <b>2 · Bolder turn</b> turns the whole body, not just the face. <b>3 · A second eye</b> is another artist's own fix, free to change the pose. The first figure in every row is the drawing you picked, for comparison.</p>
` : R2 ? `<h1>Hero style concepts, round 2</h1>
<p>You said: the tallness of B with the designs of C, more expressive faces, and some in the style of your new references, in our own colours. And: keep the shading of today's heroes.</p>
<p><b>Tall C</b> is each hero's round-1 C redrawn on B's taller body with a livelier face, by the same artist. <b>Detailed 1, 2 and 3</b> are three artists' tries at the way your new references are drawn: about three heads tall, turned a little to one side, a dark outline, many small steps of tone, detail on every part.</p>
<p class="mute">Round 1's B and C and today's figure stand first in each row to compare. Standing poses with a small idle loop only; the small figures are about board size.</p>` : null;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${R4 ? "Crownguard Hero Style Concepts, Round 4" : R3 ? "Crownguard Hero Style Concepts, Round 3" : R2 ? "Crownguard Hero Style Concepts, Round 2" : "Crownguard Hero Style Concepts"}</title>
<meta name="claude:search" content="A concept review sheet for the Crownguard tower defense game: its five heroes redrawn three ways each in a big-headed, front-facing pixel style, beside the heroes as they are today. Small animated pixel figures play in rows on dark grey or grass; buttons switch the background and speed.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#e9e6dd,#1b1e26);--panel:light-dark(#f7f5ef,#262a35);--ink:light-dark(#20242c,#e8e4da);--mute:light-dark(#5c6170,#a3a8b6);--line:light-dark(#d4d0c4,#363b48);--gold:#c8962c;--stage:#2e2e30}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
body[data-stage=grass]{--stage:#82b256}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Hanken Grotesk",system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(18px,3vw,36px) max(4vw,14px);max-width:1340px;margin:0 auto}
h1,h2,h3{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0 0 6px}
h1{font-size:clamp(34px,5vw,52px)}h2{font-size:34px;margin-top:34px}h3{font-size:26px}
p{margin:0 0 10px;max-width:74ch}.mute{color:var(--mute)}small{color:var(--mute)}
.top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,260px);gap:20px;align-items:start}
@media(max-width:700px){.top{grid-template-columns:1fr}}
.top img{width:100%;height:auto;border-radius:10px;border:1px solid var(--line);display:block}
.bar{position:sticky;top:0;z-index:3;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 0;background:var(--bg)}
button{font:600 15px "Hanken Grotesk",sans-serif;min-height:40px;padding:6px 14px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.sep{width:1px;height:26px;background:var(--line);margin:0 4px}
canvas{display:block;image-rendering:pixelated}
.line{background:var(--stage);border-radius:12px;padding:10px;margin-top:8px;overflow-x:auto}
.line canvas{width:100%;height:auto;min-width:520px}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:10px}
@media(max-width:820px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cell{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px}
.cell.ref{opacity:.92}
.cell b{font-family:"Jersey 15",sans-serif;font-weight:400;font-size:24px;line-height:1}
.stage{background:var(--stage);border-radius:8px;display:flex;align-items:flex-end;justify-content:center;padding:8px}
.stage.face canvas{max-width:100%;height:auto}
.stage.big canvas{width:100%;height:auto;max-width:300px}
.stage.small{gap:18px;padding:10px 8px;align-items:flex-end}
.cell p{font-size:14px;line-height:1.45;margin:0}
.weak{border-left:3px solid var(--gold);padding-left:8px;color:var(--mute)}
</style></head><body><div class="band">
<div class="top"><div>
${INTRO || `<h1>Hero style concepts</h1>
<p>Your five heroes, tried three ways each in the style of the picture you sent: facing us, big heads, short bodies, flat colour, a face of a few pixels, one large clear weapon. Each attempt was drawn by its own artist.</p>
<p><b>A · Straight</b> follows the reference's recipe most closely. <b>B · Taller</b> draws the same way on a more grown-up body. <b>C · Our finish</b> keeps the reference's proportions and finishes them like the rest of the game (tinted outline, light from the upper left).</p>
<p class="mute">These are standing poses only, with a small idle loop. The game mostly shows heroes from the side, walking and fighting; those views get drawn once a direction is picked. The small figures under each one are about the size they would be on the board.</p>
`}</div><figure style="margin:0"><img alt="The reference picture" src="${ref}"><small>${R3 || R4 ? "Your reference from round 2" : R2 ? "Your new reference (size and proportions)" : "Your reference"}</small></figure></div>
<div class="bar" role="group" aria-label="View"><span class="mute">Background</span><button data-stage="dark" aria-pressed="true">Dark grey</button><button data-stage="grass" aria-pressed="false">Grass</button><span class="sep"></span><span class="mute">Speed</span><button data-speed="1" aria-pressed="true">Playing</button><button data-speed="0" aria-pressed="false">Paused</button></div>
<h2>The line-ups</h2><p class="mute">Each attempt as a set of five, the way your reference shows its characters.</p>
<div id="lines"></div>
<h2>Hero by hero</h2>
<div id="heroes"></div>
<p class="mute" style="margin-top:28px">Brief: art/briefs/hero-style.md. Files: concept/hero-r1-&lt;hero&gt;-&lt;a|b|c&gt;.js. Nothing here is in the game.</p>
</div>
<script>
const D=${JSON.stringify(data)},HEROES=${JSON.stringify(HEROES)},TAKES=${JSON.stringify(TAKES)},R4=${R4};
let speed=1;const draws=[];const imgs={};
const esc=(t)=>String(t).replace(/[&<>]/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[c]);
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const load=(k)=>new Promise((res)=>{const i=new Image();i.onload=()=>{imgs[k]=i;res();};i.src=D[k].src;});
const frameOf=(c,t)=>Math.floor((t%c.ms)/c.ms*c.n)%c.n;
// one figure on a canvas of its own, at an integer zoom
const fig=(k,z)=>{const c=D[k],cv=el("canvas");cv.width=c.w*z;cv.height=c.h*z;cv.style.width=z<3?c.w*z+"px":"";cv.setAttribute("role","img");cv.setAttribute("aria-label",k.replace("_"," attempt "));const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
  draws.push((t)=>{g.clearRect(0,0,cv.width,cv.height);g.drawImage(imgs[k],frameOf(c,t)*c.w,0,c.w,c.h,0,0,c.w*z,c.h*z);});return cv;};
// five figures on one canvas, feet on one line
const lineup=(t,z)=>{const ks=HEROES.map(([h])=>h+"_"+t).filter((k)=>D[k]);if(!ks.length)return null;const gap=10,H=Math.max(...ks.map((k)=>D[k].h))+4,W=ks.reduce((a,k)=>a+D[k].w+gap,gap);
  const cv=el("canvas");cv.width=W*z;cv.height=H*z;const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
  draws.push((tm)=>{g.clearRect(0,0,cv.width,cv.height);let x=gap;for(const k of ks){const c=D[k];g.drawImage(imgs[k],frameOf(c,tm)*c.w,0,c.w,c.h,x*z,(H-2-c.h)*z,c.w*z,c.h*z);x+=c.w+gap;}});return cv;};
// round 4: the head close-up. The box is where the three faces differ from the hands pass, padded.
const faceBox=(h)=>{const b=D[h+"_r4base"];if(!b)return null;const px=(k)=>{const c=D[k],cv=el("canvas");cv.width=c.w*c.n;cv.height=c.h;const g=cv.getContext("2d");g.drawImage(imgs[k],0,0);return g.getImageData(0,0,cv.width,cv.height).data;};
  const A=px(h+"_r4base");let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(const v of ["r4v1","r4v2","r4v3"]){const c=D[h+"_"+v];if(!c||c.w!==b.w||c.h!==b.h||c.n!==b.n)continue;const B=px(h+"_"+v);for(let y=0;y<b.h;y++)for(let x=0;x<b.w*b.n;x++){const i=(y*b.w*b.n+x)*4;if(A[i]!==B[i]||A[i+1]!==B[i+1]||A[i+2]!==B[i+2]||A[i+3]!==B[i+3]){const fx=x%b.w;if(fx<x0)x0=fx;if(fx>x1)x1=fx;if(y<y0)y0=y;if(y>y1)y1=y;}}}
  if(x1<0||y1>b.h*0.6)return {x:0,y:0,w:b.w,h:Math.round(b.h*0.42)};const P=6;x0=Math.max(0,x0-P);y0=Math.max(0,y0-P);x1=Math.min(b.w-1,x1+P);y1=Math.min(b.h-1,y1+P);return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};};
const face=(k,bx,z)=>{const c=D[k],cv=el("canvas");cv.width=bx.w*z;cv.height=bx.h*z;cv.setAttribute("role","img");cv.setAttribute("aria-label",k.replace("_"," ")+" face close-up");const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
  draws.push((t)=>{g.clearRect(0,0,cv.width,cv.height);g.drawImage(imgs[k],frameOf(c,t)*c.w+bx.x,bx.y,bx.w,bx.h,0,0,bx.w*z,bx.h*z);});return cv;};
Promise.all(Object.keys(D).map(load)).then(()=>{
  const L=document.getElementById("lines");
  for(const [t,name,what] of TAKES){const cv=lineup(t,4);if(!cv)continue;L.append(el("h3",null,esc(name)));L.append(el("p","mute",esc(what)));const d=el("div","line");d.append(cv);L.append(d);}
  const Hs=document.getElementById("heroes");
  for(const [h,name,what] of HEROES){Hs.append(el("h3",null,esc(name)));Hs.append(el("p","mute",esc(what)));const grid=el("div","grid");const fb=R4?faceBox(h):null;
    for(const [t,tn] of TAKES){const k=h+"_"+t,c=D[k];if(!c)continue;const cell=el("div","cell"+((t==="today"||t==="b"||t==="c")&&TAKES.length>4||t==="today"||t==="pick"||(R4&&t==="r3v1")?" ref":""));cell.append(el("b",null,esc(tn)));
      const big=el("div","stage big");big.append(fig(k,6));cell.append(big);
      if(fb&&c.w===D[h+"_r4base"].w&&c.h===D[h+"_r4base"].h){const fc=el("div","stage face");fc.append(face(k,fb,10));cell.append(fc);}
      const sm=el("div","stage small");sm.append(fig(k,2),fig(k,1));cell.append(sm);
      if(c.note)cell.append(el("p",null,esc(c.note)));for(const w of c.weak)cell.append(el("p","weak",esc(w)));
      cell.append(el("p","mute",c.tall+" px tall"));grid.append(cell);}
    Hs.append(grid);}
  let t0=performance.now(),tm=0;const tick=(now)=>{tm+=(now-t0)*speed;t0=now;for(const d of draws)d(tm);requestAnimationFrame(tick);};requestAnimationFrame(tick);
});
document.querySelectorAll("[data-stage]").forEach((b)=>b.onclick=()=>{document.body.dataset.stage=b.dataset.stage;document.querySelectorAll("[data-stage]").forEach((o)=>o.setAttribute("aria-pressed",o===b));});
document.querySelectorAll("[data-speed]").forEach((b)=>b.onclick=()=>{speed=+b.dataset.speed;document.querySelectorAll("[data-speed]").forEach((o)=>o.setAttribute("aria-pressed",o===b));});
</script></body></html>`;
fs.writeFileSync(q.out, html);
console.log(q.out, (html.length / 1024).toFixed(0) + " KB", Object.keys(data).length + " figures");
