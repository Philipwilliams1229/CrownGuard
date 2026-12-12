// The world map build, first page (art/briefs/worldmap-build-plan.md, art/briefs/worldmap-patches-r4.md): the first
// whole-continent bake (ground only) and the ten new close-up patches used as look references for the build.
// Every picture inside the page as a WebP data URI.
//   node scripts/worldmap-page3.mjs out=<dir>/index.html "ask=<p1>|<p2>"     (needs ffmpeg; reads .shots/)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const OUT = q.out, TMP = OUT.replace(/[^/]+$/, "") + "tmp/";
fs.mkdirSync(TMP, { recursive: true });
let n = 0;
const webp = (src, vf, quality = 88) => {
  const o = `${TMP}p${n++}.webp`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, ...(vf ? ["-vf", vf] : []), "-c:v", "libwebp", "-quality", String(quality), o]);
  return "data:image/webp;base64," + fs.readFileSync(o).toString("base64");
};
const has = (f) => fs.existsSync(SH + f);
// tag = the patch's shot name; before = the shot the owner saw (null for a new patch)
const REG = JSON.parse(fs.readFileSync(new URL("./worldmap-page3.json", import.meta.url), "utf8"));
const loopOf = (tag, want) => { const l = fs.readdirSync(SH).filter((f) => f.startsWith(`wms_${tag}_loop_`)); return l.find((f) => want && f.includes(want)) || l[0]; };
const DATA = REG.map((r) => {
  const v = {};
  if (r.before && has(`wms_${r.before}.png`)) v.before = webp(`${SH}wms_${r.before}.png`);
  for (const [k, s] of [["now", ""], ["golden", "_golden"], ["sunrise", "_sunrise"]]) if (has(`wms_${r.tag}${s}.png`)) v[k] = webp(`${SH}wms_${r.tag}${s}.png`);
  const lf = loopOf(r.tag, r.loop), m = lf && /_c(\d+)r(\d+)_fps(\d+)/.exec(lf);
  return { ...r, v, loop: lf ? { src: webp(SH + lf, null, 82), cols: +m[1], rows: +m[2], fps: +m[3] } : null };
});
const MAP = SH + "map/";
const CONT = webp(MAP + "continent_noon_z1.png", null, 90);
const ZOOMS = [["rimewall_z4.png", "Zoomed in: the mountain wall and the gorge (bare ground)"], ["delta_z4.png", "Zoomed in: the delta, meadow turning to fen"]].filter(([f]) => fs.existsSync(MAP + f)).map(([f, c]) => [webp(MAP + f, "scale=960:-1:flags=neighbor"), c]);
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const LAB = { before: "What you saw", now: "Now", golden: "Golden hour", sunrise: "Sunrise", loop: "Moving (zoomed in)" };
const card = (r, i) => `<div class="card" id="${r.tag}"><h2>${esc(r.name)} <span class="mute" style="font-size:22px">${esc(r.sub)}</span></h2>
<p>${esc(r.what)}</p>
<div class="bar" data-r="${i}">${Object.keys(r.v).concat(r.loop ? ["loop"] : []).map((k) => `<button data-k="${k}" aria-pressed="${k === "now"}">${k === "before" && r.own ? "Before the review" : LAB[k]}</button>`).join("")}</div>
<canvas width="960" height="640" data-c="${i}"></canvas>
${r.asked ? `<p style="margin-top:10px"><b>What is in it:</b></p><ul>${r.asked.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}
${r.weak && r.weak.length ? `<div class="weak"><b>Still weak:</b><ul>${r.weak.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>` : ""}</div>`;
const regs = DATA.map((r, i) => [r, i]);
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard World Map: the build begins</title>
<meta name="claude:search" content="Review page for a pixel-art strategy game campaign map: the first whole-continent ground bake and ten new painted close-ups (goblin warrens, a hall on a fjord, a dead king castle, a mountain wall, a pass, a drowned lake, a delta, an old forest, a fjord port, a market village), each at noon, golden hour and sunrise with a playing loop.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#e9e6dd,#1b1e26);--panel:light-dark(#f7f5ef,#262a35);--ink:light-dark(#20242c,#e8e4da);--mute:light-dark(#5c6170,#a3a8b6);--line:light-dark(#d4d0c4,#363b48);--gold:#c8962c}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Hanken Grotesk",system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(18px,3vw,36px) max(4vw,14px);max-width:1280px;margin:0 auto}
h1,h2,h3{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0 0 6px}
h1{font-size:clamp(34px,5vw,52px)}h2{font-size:36px;margin-top:8px}
p{margin:0 0 10px;max-width:74ch}.mute{color:var(--mute)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:clamp(12px,2.2vw,24px);margin-top:20px}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
button{font:600 15px "Hanken Grotesk",sans-serif;min-height:40px;padding:6px 14px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
img,canvas{display:block;width:100%;height:auto;image-rendering:pixelated;border-radius:8px;background:#20242c}
.four{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(max-width:620px){.four{grid-template-columns:1fr}}
figure{margin:0}figcaption{font-size:13px;color:var(--mute);margin:4px 2px 0}
.weak{border-left:3px solid var(--gold);padding-left:10px;margin-top:8px}
.ask{border:2px solid var(--gold)}
ul{margin:0 0 10px;padding-left:20px;max-width:74ch}
h2.sec{margin-top:34px;font-size:42px}
</style></head><body><div class="band">
<h1>The full map: first build and ten new close-ups</h1>
<p>The full map rework has started. Two things to look at: the first picture of the whole continent drawn by the new map builder, and ten new close-ups of places the first seven did not cover. Nothing here is in the game yet.</p>

<h2 class="sec">The whole continent, ground only</h2>
<p>This is the foundation, not the finished map: land, water, snow, fen and roads in each region's approved colours, drawn from one model of the whole continent. No trees, towns, fields or proper mountains yet: those come from the close-ups, region by region, the Greenwood first.</p>
<img src="${CONT}" alt="The whole continent, ground only" style="image-rendering:auto">
<div class="four" style="margin-top:10px">${ZOOMS.map(([src, cap]) => `<figure><img src="${src}" alt="${esc(cap)}"><figcaption>${esc(cap)}</figcaption></figure>`).join("")}</div>
<div class="weak"><b>Weak here, and what fixes it:</b><ul>
<li>Two borders are ruler-straight: Rimewater to Greenwood, and Greenwood to Crownlands. Mountains and the old forest are meant to cover them in the next stages.</li>
<li>The mountains are plain shaded ridges, not the peaks of the close-ups.</li>
<li>Roads cross rivers with no bridges yet.</li>
<li>Small ponds have a halo ring; the snow is busy seen this small.</li></ul></div>

<h2 class="sec">Ten new close-ups</h2>
<p>Each has noon, golden hour, sunrise and a moving view. Tap a small picture to jump to it.</p>
<div class="four">${regs.map(([r]) => `<figure><a href="#${r.tag}"><img src="${r.v.now}" alt="${esc(r.name)}"></a><figcaption>${esc(r.name)}</figcaption></figure>`).join("")}</div>
${regs.map(([r, i]) => card(r, i)).join("\n")}

<div class="card ask"><h2>Your call</h2>
${(q.ask || "").split("|").filter(Boolean).map((t) => `<p>${t}</p>`).join("")}</div>
</div>
<script>
const D=${JSON.stringify(DATA.map((r) => ({ v: r.v, loop: r.loop })))};
const imgs={},load=(src)=>imgs[src]||(imgs[src]=new Promise((ok)=>{const im=new Image();im.onload=()=>ok(im);im.src=src;}));
D.forEach((r,i)=>{const cv=document.querySelector('canvas[data-c="'+i+'"]'),c=cv.getContext("2d"),bar=document.querySelector('.bar[data-r="'+i+'"]');c.imageSmoothingEnabled=false;
 let timer=0;
 const show=async(k)=>{clearInterval(timer);bar.querySelectorAll("button").forEach((b)=>b.setAttribute("aria-pressed",b.dataset.k===k));
  if(k!=="loop"){const im=await load(r.v[k]);c.drawImage(im,0,0,960,640);return;}
  const im=await load(r.loop.src),fw=im.width/r.loop.cols,fh=im.height/r.loop.rows,N=r.loop.cols*r.loop.rows;let f=0;
  const tick=()=>{c.drawImage(im,(f%r.loop.cols)*fw,Math.floor(f/r.loop.cols)*fh,fw,fh,0,0,960,640);f=(f+1)%N;};tick();timer=setInterval(tick,1000/r.loop.fps);};
 bar.addEventListener("click",(e)=>{const b=e.target.closest("button");if(b)show(b.dataset.k);});show("now");});
</script></body></html>`;
fs.writeFileSync(OUT, html);
fs.rmSync(TMP, { recursive: true, force: true });
console.log(OUT, (html.length / 1048576).toFixed(1) + " MB");
