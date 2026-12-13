// The world map, round 5 of continent shapes (U picked; W = U with the Raven Isle and the bay opened north) (art/briefs/worldmap-round1.md "Round 4"): the picked S beside U and V,
// the bay moved between snow and marsh. Every picture inside the page as a WebP data URI.
//   node scripts/worldmap-shapes5-page.mjs out=<dir>/index.html     (needs ffmpeg; reads .shots/wm_<x>.png)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const OUT = q.out, TMP = OUT.replace(/[^/]+$/, "") + "tmp/";
fs.mkdirSync(TMP, { recursive: true });
let n = 0;
const webp = (src, w) => { const o = `${TMP}p${n++}.webp`; execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, "-vf", `scale=${w}:-1:flags=lanczos`, "-c:v", "libwebp", "-quality", "86", o]); return "data:image/webp;base64," + fs.readFileSync(o).toString("base64"); };
const OPTS = [
  { k: "u", name: "U: your pick, as you saw it", idea: "For comparison.",
    good: ["The shape you picked."], weak: ["The big empty cape at the top left; the snow country's lower coast close to the marsh across the bay."] },
  { k: "w", name: "W: the island, and the bay opened north", idea: "The Greenwood's big north-west cape is cut off: it is now the Raven Isle, a separate island across a strait, with no levels, held for later. The snow country's lower coast is lifted north, so the bay's mouth is about half as wide again (about 430 across, was 280) and narrows gradually west to the same waist as before. The marsh's shore has not moved. The Crownlands' march is also loosened: it now swings round the north of the capital before coming in.",
    good: ["The island reads as its own place, off the Greenwood's rounded new headland.", "Much more open sea between the snow and the marsh; the bay is a wide funnel from the east.", "The Crownlands' march is no longer a tight curl; its shortest day's march is a proper length."],
    weak: ["The island and the Greenwood's new headland are plain rounded shapes: placeholders, not finished coast.", "The snow country's new lower coast has two straight inlets side by side that read a little like a comb.", "The Crownlands' march still does not reach the far north of the Crownlands: the third coast level has to be back on the bay in time.", "The story's hop from the snow country to the marsh is now a long sea crossing (about 390)."] },
].map((o) => ({ ...o, src: webp(`${SH}wm_${o.k}.png`, 1400), thumb: webp(`${SH}wm_${o.k}.png`, 520) }));
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard World Map: U with the island</title>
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
<h1>U with the island</h1>
<p>You picked U and asked for two changes: the big upper peninsula becomes an island, kept as a placeholder for later, and the lower coast on the right side lifts up so the bay opens to the north and there is more distance between the snow and the marsh. Here is U as you saw it, then the new version.</p>
<p class="mute">I took "the big upper peninsula" to be the Greenwood's empty cape at the top left. Still flat sketches: only the shape is in question.</p>
<div class="five" style="grid-template-columns:repeat(2,minmax(0,1fr))">${OPTS.map((o) => `<figure><a href="#${o.k}"><img src="${o.thumb}" alt="${esc(o.name)}"></a><figcaption>${esc(o.name)}</figcaption></figure>`).join("")}</div>
${OPTS.map((o) => `<div class="card" id="${o.k}"><h2>${esc(o.name)}</h2><p>${esc(o.idea)}</p><img src="${o.src}" alt="${esc(o.name)}">
<div class="two"><div><b>What works:</b><ul>${o.good.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div><div class="weak"><b>Weak:</b><ul>${o.weak.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div></div></div>`).join("\n")}
<div class="card ask"><h2>Your call</h2>
<p>Is W the shape to paint? Is the island the right peninsula, and is the bay open enough?</p>
<p>If yes, W becomes the layout the painted map is built from, and its rough spots (the plain island and headland, the two straight inlets) get shaped properly in that step.</p></div>
</div></body></html>`;
fs.writeFileSync(OUT, html);
fs.rmSync(TMP, { recursive: true, force: true });
console.log(OUT, (html.length / 1048576).toFixed(1) + " MB");
