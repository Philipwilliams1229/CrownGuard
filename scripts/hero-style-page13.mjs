// Round 13 of the hero style round (art/briefs/hero-style.md "# Round 13": figure fixes): one self-contained page.
//   node scripts/hero-style-page13.mjs out=<dir>/index.html [notes=<file.json>]
// Reads .shots/hs_aldric_<r5base|r5side|r6helm1-3|r6side|r6walkf|r6walkb|r6walks|r6atk>_<clip>.png + _meta.json (scripts/hero-style-render.mjs).
// notes.json (optional): { "helm1|helm2|helm3|side|walkf|walkb|walks|atk": ["Weak: ..."] }.
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const weak = q.notes ? JSON.parse(fs.readFileSync(q.notes, "utf8")) : {};
const TAGS = ["aldric_new", "hale_old2", "hale_fig1", "hale_fig2", "wren_old2", "wren_fig1", "wren_fig2", "osric_old2", "osric_new2", "ysolde_new2"];
const REF = "data:image/png;base64," + fs.readFileSync(ROOT + "art/briefs/ref/hero-style-ref3-native.png").toString("base64");
const D = {};   // "<tag>_<clip>" -> { w, h, n, ms, src }
for (const tag of TAGS) {
  const mp = `${SH}hs_${tag}_meta.json`; if (!fs.existsSync(mp)) continue;
  const m = JSON.parse(fs.readFileSync(mp, "utf8"));
  for (const [clip, c] of Object.entries(m.clips)) D[`${tag}_${clip}`] = { ...c, src: "data:image/png;base64," + fs.readFileSync(`${SH}hs_${tag}_${clip}.png`).toString("base64") };
}
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard Hero Style Concepts, Round 13: Figure Fixes</title>
<meta name="claude:search" content="A concept review sheet for the Crownguard tower defense game: figure fixes for Captain Hale, Wren and Brother Osric in the new hero style, each beside the version before. Concepts only.">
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
.g5{grid-template-columns:repeat(5,1fr)}@media(max-width:900px){.g5{grid-template-columns:repeat(2,1fr)}}</style></head><body><div class="band">
<h1>Hero style concepts, figure fixes</h1>
<p>Your notes: Osric's cross removed; Hale's back looked curved and his hat was hard to name; Wren was blocky and her head and neck looked wrong. Each fix is shown beside the figure you saw before. Hale and Wren have two versions each, by two different artists.</p>
<p>These are drawn on the plain take-2 faces, since the faces question from the last page is still open. Everything plays as a loop; under each figure is a copy at board size. Weak spots are written under each piece.</p>
<div class="bar" role="group" aria-label="View"><span class="mute">Background</span><button data-stage="dark" aria-pressed="true">Dark grey</button><button data-stage="grass" aria-pressed="false">Grass</button><span class="sep"></span><span class="mute">Speed</span><button data-speed="1" aria-pressed="true">Normal</button><button data-speed="0.5" aria-pressed="false">Half</button><button data-speed="0.25" aria-pressed="false">Quarter</button></div>
<div id="main"></div>
<p class="mute" style="margin-top:28px">Brief: art/briefs/hero-style.md, "Round 13", and art/HERO-DIRECTION.md. Files: concept/hero-new-*.js. Nothing here is in the game.</p>
</div>
<script>
const REF=${JSON.stringify(REF)},D=${JSON.stringify(D)},WEAK=${JSON.stringify(weak)};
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
  if(o.head){const hb={x:Math.round(c.w*0.18),y:0,w:Math.round(c.w*0.64),h:Math.round(c.h*o.head)},f=el("div","stage");f.append(fig(k,8,hb,title+", head close-up"));cell.append(f);}
  const big=el("div","stage");big.append(fig(k,z,null,title));cell.append(big);const sm=el("div","stage");sm.append(fig(k,1,null,title+", board size"),fig(k,2,null,title+", twice board size"));cell.append(sm);
  if(o.note)notes(cell,o.note);if(o.frames)cell._strip=[title,strip(k,3,title)];return cell;};
const row=(M,cls,cards)=>{const g=el("div","grid "+cls);for(const c of cards)if(c)g.append(c);M.append(g);for(const c of cards)if(c&&c._strip){M.append(el("p","mute",esc(c._strip[0])+", every frame:"),c._strip[1]);}};
Promise.all(Object.keys(D).map(load)).then(()=>{
  const M=document.getElementById("main");
  const line=(tags,z)=>{const st=el("div","stage");st.style.flexWrap="wrap";st.style.gap=z>1?"18px":"10px";st.style.padding=z>1?"18px":"8px";st.style.marginTop="6px";for(const h of tags)st.append(fig(h+"_idle",z,null,h));M.append(st);};
  M.append(el("h2",null,"Captain Hale"),el("p",null,"Both stand him upright. Version 1 keeps the brimmed steel hat (a kettle helm, the foot soldier's helmet) and makes it bigger and rounder. Version 2 gives him the red-crested open helm he wears in the game today. The plus-shaped gold mark on his skirt became a plain diamond."));
  row(M,"g4",[card("Before (take 2)","hale_old2_idle",5,{ref:1,head:0.36}),card("1: upright, clearer kettle helm","hale_fig1_idle",5,{head:0.36,note:"hale1",frames:1}),card("2: upright, crested captain's helm","hale_fig2_idle",5,{head:0.36,note:"hale2",frames:1})]);
  M.append(el("h2",null,"Wren"),el("p",null,"Version 1 is the smallest fix: a real neck, a waist and hips, tapered legs, a slimmer cloak. Version 2 is a freer redraw of the body: slimmer, hand on hip, the cloak falling behind her."));
  row(M,"g4",[card("Before (take 2)","wren_old2_idle",5,{ref:1,head:0.36}),card("1: the smallest fix","wren_fig1_idle",5,{head:0.36,note:"wren1",frames:1}),card("2: a freer redraw","wren_fig2_idle",5,{head:0.36,note:"wren2",frames:1})]);
  M.append(el("h2",null,"Brother Osric"),el("p",null,"The cross is gone, replaced by a small plain gold clasp. Nothing else changed. The same fix is in both of his face versions from the last page."));
  row(M,"g4",[card("Before","osric_old2_idle",5,{ref:1}),card("Without the cross","osric_new2_idle",5,{note:"osric"})]);
  M.append(el("h2",null,"The five together"),el("p",null,"Aldric and Ysolde unchanged, with each pairing of the new Hale and Wren."));
  for(const [hv,wv] of [["hale_fig1","wren_fig1"],["hale_fig2","wren_fig2"]]){M.append(el("h3",null,"Hale "+hv.slice(-1)+" and Wren "+wv.slice(-1)));line(["aldric_new",wv,"osric_new2",hv,"ysolde_new2"],4);line(["aldric_new",wv,"osric_new2",hv,"ysolde_new2"],1);}
  let t0=performance.now(),tm=0;const tick=(now)=>{tm+=(now-t0)*speed;t0=now;for(const d of draws)d(tm);requestAnimationFrame(tick);};requestAnimationFrame(tick);
});
document.querySelectorAll("[data-stage]").forEach((b)=>b.onclick=()=>{document.body.dataset.stage=b.dataset.stage;document.querySelectorAll("[data-stage]").forEach((o)=>o.setAttribute("aria-pressed",o===b));});
document.querySelectorAll("[data-speed]").forEach((b)=>b.onclick=()=>{speed=+b.dataset.speed;document.querySelectorAll("[data-speed]").forEach((o)=>o.setAttribute("aria-pressed",o===b));});
</script></body></html>`;
fs.writeFileSync(q.out, html);
console.log(q.out, (html.length / 1024).toFixed(0) + " KB", Object.keys(D).length + " clips");
