// The world map, round 2 of continent shapes (art/briefs/worldmap-round1.md "Round 2"): the flat sketches M, N, O, P
// beside the turned-down L. Every picture inside the page as a WebP data URI.
//   node scripts/worldmap-shapes-page.mjs out=<dir>/index.html     (needs ffmpeg; reads .shots/wm_<x>.png)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const OUT = q.out, TMP = OUT.replace(/[^/]+$/, "") + "tmp/";
fs.mkdirSync(TMP, { recursive: true });
let n = 0;
const webp = (src, w) => { const o = `${TMP}p${n++}.webp`; execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, "-vf", `scale=${w}:-1:flags=lanczos`, "-c:v", "libwebp", "-quality", "86", o]); return "data:image/webp;base64," + fs.readFileSync(o).toString("base64"); };
const OPTS = [
  { k: "m", name: "M: the peninsula", idea: "A wide mainland with the Crownlands hanging off it as a great peninsula, a broad gulf on its west and a narrow drowned sound on its east. The great river runs from a glacier down the peninsula's spine, round the capital's island, to the sea at the tip.",
    good: ["The mountains run as an arch, not a line: the Crownlands' valley reaches up to the glacier, the snow country comes down the west coast.", "Every border is a real thing: two ranges with a pass and a gorge, a forest belt, the sound, a firth, one marsh blend.", "The story is one trip: Greenwood, over the pass, along the fjords, a ferry to the fen, then down the peninsula to the Citadel."],
    weak: ["The Greenwood's south half is still one rounded lobe.", "The snow country is the biggest region by far.", "In today's play order the jumps between chapters are long (about 500 to 600)."] },
  { k: "n", name: "N: headland and gulf", idea: "One mainland wrapped round a deep gulf that runs up into the land. The Crownlands are the headland between the gulf and the open sea, joined by a narrow neck. The story is one trip round the gulf, ending across the water from where it began.",
    good: ["The gulf is one strong shape you would remember.", "The fen wraps the gulf's drowned head and pushes north as a wedge; the great river ends in a delta there.", "The capital faces the first level across the Narrows."],
    weak: ["From the west coast to the first gap the snow's lower edge is still one even mountain line.", "The Greenwood is very large with a lot of empty middle.", "Today's play order has the longest jumps of the four (800 to 1000)."] },
  { k: "o", name: "O: the sickle", idea: "No centre region. One long bent land open to the west around an inner sea, the four regions strung end to end: snow arm, fen, Crownlands at the bend, Greenwood on the southern arm. The story has one sea voyage, between the two tips.",
    good: ["The most different from what you turned down.", "The snow country is a thin mountain arm with fjords on one side and an ice wall on the other.", "The fen and the Crownlands meet at the river's delta, the soft blend."],
    weak: ["The outer edge is boxy: upright east side, level bottom. It reads as a square bracket more than a free curve.", "The great river is short and rises at a spring, not a glacier.", "The Greenwood's tip is a fat lobe; the sea voyage is a long jump (473)."] },
  { k: "p", name: "P: centre kept", idea: "Keeps a centre region but breaks the circle. The snow country is a long arm of mountains and fjords hanging over a gulf; under the gulf the Crownlands sit in the middle as a river basin ringed by uplands, the Greenwood to the west, a much bigger fen to the east, a bay between them in the south.",
    good: ["The snow country is cut off by water, not a cap: you cross by a pass at one end and a ferry at the other.", "Regions are very unequal: a big fen, a small Crownlands.", "Every chapter jump in today's order can still be walked over land."],
    weak: ["The Crownlands and fen marches are tidy loops, like racetracks.", "The Crownlands still reads as a compact block.", "The south half is a wide slab; the great river is small at the capital."] },
].map((o) => ({ ...o, src: webp(`${SH}wm_${o.k}.png`, 1400), thumb: webp(`${SH}wm_${o.k}.png`, 520) }));
const L = webp(`${SH}map/continent_noon_z1.png`, 520);
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard World Map: four new continent shapes</title>
<meta name="claude:search" content="Review page for a pixel-art strategy game campaign map: four flat sketch options for a new continent shape (a peninsula, a headland on a gulf, a sickle-shaped land, a basin under a mountain arm) with the campaign march drawn on each.">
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
<h1>Four new continent shapes</h1>
<p>You said the bare continent looked bad: the overall shape, the regions as blocks, and the same wavy coast all the way round. These are four quick flat sketches of a different continent, like the earlier layout rounds. Only the shape and where the regions sit is in question; the painted look of the close-ups stays as you approved it.</p>
<p class="mute">On each: the yellow road is the march through a chapter, the numbers are the levels, dotted lines are the hops between chapters in the story's order. Colours are flat on purpose.</p>
<div class="five"><figure><img src="${L}" alt="The continent you turned down" style="opacity:.75"><figcaption>What you turned down</figcaption></figure>${OPTS.map((o) => `<figure><a href="#${o.k}"><img src="${o.thumb}" alt="${esc(o.name)}"></a><figcaption>${esc(o.name)}</figcaption></figure>`).join("")}</div>
${OPTS.map((o) => `<div class="card" id="${o.k}"><h2>${esc(o.name)}</h2><p>${esc(o.idea)}</p><img src="${o.src}" alt="${esc(o.name)}">
<div class="two"><div><b>What works:</b><ul>${o.good.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div><div class="weak"><b>Weak:</b><ul>${o.weak.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div></div></div>`).join("\n")}
<div class="card ask"><h2>Your call</h2>
<p>Which shape is closest: M, N, O or P? Or a mix ("M's peninsula with P's snow arm")?</p>
<p>Anything in the pick you want changed before it gets painted?</p>
<p>My pick is M: it fixes the three things you named with the fewest new problems, and the story reads as one clear trip. N is second.</p>
<p>One thing all four share: they are laid out for the story's order. In today's play order the jumps between chapters are long on every one, as they were before.</p></div>
</div></body></html>`;
fs.writeFileSync(OUT, html);
fs.rmSync(TMP, { recursive: true, force: true });
console.log(OUT, (html.length / 1048576).toFixed(1) + " MB");
