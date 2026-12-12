// The world map look, round 2 (art/briefs/worldmap-look-r2.md): the four region patches after the owner's notes
// (beside the version the owner saw), and the three boss-seat patches (level 8 of each chapter; the Rimewater's is
// inside its region patch). Every picture inside the page as a WebP data URI.
//   node scripts/worldmap-page2.mjs out=<dir>/index.html     (needs ffmpeg; reads .shots/)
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
const REG = JSON.parse(fs.readFileSync(new URL("./worldmap-page2.json", import.meta.url), "utf8"));
const loopOf = (tag, want) => { const l = fs.readdirSync(SH).filter((f) => f.startsWith(`wms_${tag}_loop_`)); return l.find((f) => want && f.includes(want)) || l[0]; };
const DATA = REG.map((r) => {
  const v = {};
  if (r.before && has(`wms_${r.before}.png`)) v.before = webp(`${SH}wms_${r.before}.png`);
  for (const [k, s] of [["now", ""], ["golden", "_golden"], ["sunrise", "_sunrise"]]) if (has(`wms_${r.tag}${s}.png`)) v[k] = webp(`${SH}wms_${r.tag}${s}.png`);
  const lf = loopOf(r.tag, r.loop), m = lf && /_c(\d+)r(\d+)_fps(\d+)/.exec(lf);
  return { ...r, v, loop: lf ? { src: webp(SH + lf, null, 82), cols: +m[1], rows: +m[2], fps: +m[3] } : null };
});
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const LAB = { before: "What you saw", now: "Now", golden: "Golden hour", sunrise: "Sunrise", loop: "Moving (zoomed in)" };
const card = (r, i) => `<div class="card" id="${r.tag}"><h2>${esc(r.name)} <span class="mute" style="font-size:22px">${esc(r.sub)}</span></h2>
<p>${esc(r.what)}</p>
<div class="bar" data-r="${i}">${Object.keys(r.v).concat(r.loop ? ["loop"] : []).map((k) => `<button data-k="${k}" aria-pressed="${k === "now"}">${k === "before" && r.own ? "Before the review" : LAB[k]}</button>`).join("")}</div>
<canvas width="960" height="640" data-c="${i}"></canvas>
${r.asked ? `<p style="margin-top:10px"><b>You asked, we did:</b></p><ul>${r.asked.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}
${r.weak && r.weak.length ? `<div class="weak"><b>Still weak:</b><ul>${r.weak.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>` : ""}</div>`;
const regs = DATA.map((r, i) => [r, i]);
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard World Map: the look, round 2</title>
<meta name="claude:search" content="Round two of a review page for a pixel-art strategy game's new campaign map: four painted regional close-ups revised with water sources, towns, villages and ruins, and three larger strongholds for mid-chapter bosses, each at noon, golden hour and sunrise with a playing loop.">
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
<h1>The world map look, round 2</h1>
<p>Your notes from the first page, done: water with a source and an end, the first glacier back, the Rimewater's fjords reshaped, more towns and villages in every region, and broken outposts and castles. Then the new part: a stronghold for the level-8 boss of each chapter. Nothing here is in the game.</p>

<h2 class="sec">The level-8 boss seats</h2>
<p>One per chapter, each the biggest place in its region after the last level's. The Rimewater's (Glacier Foot) is inside its region picture further down.</p>
<div class="four">${regs.filter(([r]) => r.seat).map(([r]) => `<figure><a href="#${r.tag}"><img src="${r.v.now}" alt="${esc(r.name)}"></a><figcaption>${esc(r.name)}</figcaption></figure>`).join("")}</div>
${regs.filter(([r]) => r.seat && r.own).map(([r, i]) => card(r, i)).join("\n")}

<h2 class="sec">The four regions, after your notes</h2>
${regs.filter(([r]) => !r.own).map(([r, i]) => card(r, i)).join("\n")}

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
