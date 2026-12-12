// The world map, round 4 of continent shapes (art/briefs/worldmap-round1.md "Round 4"): the picked S beside U and V,
// the bay moved between snow and marsh. Every picture inside the page as a WebP data URI.
//   node scripts/worldmap-shapes4-page.mjs out=<dir>/index.html     (needs ffmpeg; reads .shots/wm_<x>.png)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const OUT = q.out, TMP = OUT.replace(/[^/]+$/, "") + "tmp/";
fs.mkdirSync(TMP, { recursive: true });
let n = 0;
const webp = (src, w) => { const o = `${TMP}p${n++}.webp`; execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, "-vf", `scale=${w}:-1:flags=lanczos`, "-c:v", "libwebp", "-quality", "86", o]); return "data:image/webp;base64," + fs.readFileSync(o).toString("base64"); };
const OPTS = [
  { k: "s", name: "S: your pick, as you saw it", idea: "For comparison. The snow country runs down the east side; the big bay comes in from the south-west, between the Greenwood and the fen.",
    good: ["The shape you liked."], weak: ["The big bay parts the Greenwood from the fen, not the snow from the marsh."] },
  { k: "u", name: "U: one long bay from the east", idea: "The south-west bay is closed. A single long bay, the Hoarfirth, now comes in from the eastern sea: snow country on its north shore, marsh on its south shore, and it runs on at one breadth into the Crownlands to end just below the capital. The Greenwood and the marsh touch in the south-west, with the great river's lower course and its side channels and delta as the border.",
    good: ["The bay is plainly one big bay and it does part the snow from the marsh.", "The Greenwood and the marsh share a long river border with real land on both sides.", "The marsh has a more broken coast than in S: a deep bight and a long low cape in the south-east.", "The capital is a short walk from the bay's head; all three coast levels sit on its shores."],
    weak: ["The Crownlands' march is now a tight ring round the capital, with one very short leg; the Crownlands' north half has no levels.", "The Crownlands have gone rounder again in their south-east.", "The hop from the snow country to the marsh is a long crossing over the bay's mouth (236; S had 114).", "The Greenwood's new southern part has no levels on it."] },
  { k: "v", name: "V: a sound and an inner basin", idea: "The south-west bay is closed here too. A long sound comes in from the east between the snow country and the marsh, pinches at a narrows, then bends north-west and opens into a basin under the capital. The Greenwood and the marsh meet along the winding lower river down to a delta; the Greenwood gains a new south coast with a cape and a bay.",
    good: ["Snow and marsh face each other across the sound for a long stretch.", "The Crownlands' march is still a real journey across the region, and the coast levels sit on the basin and its side arm.", "The hop from the snow country to the marsh is a short ferry (100).", "The river border between the Greenwood and the marsh winds, with a delta at its end."],
    weak: ["The water reads as a channel plus a roundish pool, less as one giant bay.", "The marsh is one broad slab.", "The whole land fills its frame more squarely than S did."] },
].map((o) => ({ ...o, src: webp(`${SH}wm_${o.k}.png`, 1400), thumb: webp(`${SH}wm_${o.k}.png`, 520) }));
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard World Map: S with the bay moved</title>
<meta name="claude:search" content="Review page for a pixel-art strategy game campaign map: the picked continent sketch beside two versions with its big bay moved to lie between the snow country and the marsh, and the forest and marsh touching along a river.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#e9e6dd,#1b1e26);--panel:light-dark(#f7f5ef,#262a35);--ink:light-dark(#20242c,#e8e4da);--mute:light-dark(#5c6170,#a3a8b6);--line:light-dark(#d4d0c4,#363b48);--gold:#c8962c}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Hanken Grotesk",system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(18px,3vw,36px) max(4vw,14px);max-width:1280px;margin:0 auto}
h1,h2{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0 0 6px}
h1{font-size:clamp(34px,5vw,52px)}h2{font-size:36px;margin-top:8px}
p{margin:0 0 10px;max-width:74ch}.mute{color:var(--mute)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:clamp(12px,2.2vw,24px);margin-top:20px}
img{display:block;width:100%;height:auto;border-radius:8px;background:#20242c}
.five{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:14px}
@media(max-width:760px){.five{grid-template-columns:repeat(2,minmax(0,1fr))}}
figure{margin:0}figcaption{font-size:13px;color:var(--mute);margin:4px 2px 0}
a{color:inherit}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:10px}
@media(max-width:760px){.two{grid-template-columns:1fr}}
.weak{border-left:3px solid var(--gold);padding-left:10px}
.ask{border:2px solid var(--gold)}
ul{margin:0 0 10px;padding-left:20px}
</style></head><body><div class="band">
<h1>S with the bay moved</h1>
<p>You liked S and asked for two changes: the giant bay should be what splits the snow from the marsh, and the grasslands and the marsh should touch again with the river system between them. Here is S as you saw it, then two versions that do both. Still flat sketches: only the shape is in question.</p>
<p class="mute">On each: the yellow road is the march through a chapter, the numbers are the levels, dotted lines are the hops between chapters in the story's order.</p>
<div class="five" style="grid-template-columns:repeat(3,minmax(0,1fr))">${OPTS.map((o) => `<figure><a href="#${o.k}"><img src="${o.thumb}" alt="${esc(o.name)}"></a><figcaption>${esc(o.name)}</figcaption></figure>`).join("")}</div>
${OPTS.map((o) => `<div class="card" id="${o.k}"><h2>${esc(o.name)}</h2><p>${esc(o.idea)}</p><img src="${o.src}" alt="${esc(o.name)}">
<div class="two"><div><b>What works:</b><ul>${o.good.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div><div class="weak"><b>Weak:</b><ul>${o.weak.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div></div></div>`).join("\n")}
<div class="card ask"><h2>Your call</h2>
<p>U or V? Or a mix ("U's bay with V's march through the Crownlands")?</p>
<p>My pick is U for the bay: it is the one that reads as a giant bay between snow and marsh. Its weak point is the Crownlands' march curled tight round the capital; if you take U, I would have that march spread north through the empty half of the Crownlands before anything is painted.</p>
<p>U went back to its artist once (its bay first read as a closed lake). Both pass the layout checks with nothing flagged.</p></div>
</div></body></html>`;
fs.writeFileSync(OUT, html);
fs.rmSync(TMP, { recursive: true, force: true });
console.log(OUT, (html.length / 1048576).toFixed(1) + " MB");
