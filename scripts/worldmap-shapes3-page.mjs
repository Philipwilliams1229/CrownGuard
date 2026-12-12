// The world map, round 3 of continent shapes (the Crownlands centred) (art/briefs/worldmap-round1.md "Round 3"): the flat sketches Q, R, S, T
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
  { k: "q", name: "Q: three arms", idea: "The Crownlands are the hub in the middle. Three unequal arms of land run out from it: the Greenwood west to a long hooked cape, the snow country north with the great river's valley up its middle, the fen east with a deep drowned bight. A different sea lies between each pair of arms and reaches in to the Crownlands.",
    good: ["The Crownlands touch all three regions and all three seas; the capital sits on its river island near the middle of the land.", "The outline is one you would remember: the hooked cape, the long north-east ness, the bight in the fen.", "Borders are real things: a mountain wall with a gorge, a scarp with a forest belt, a marsh that wanders."],
    weak: ["The land between the snow country's western fjords reads as three fingers.", "The mountain wall over the Crownlands still reads as a gentle dome when seen small.", "Two story hops are short ferries; in today's play order the hops cut across the hub (about 450)."] },
  { k: "r", name: "R: the long vale", idea: "A long land lying on a slant. The Crownlands are the great river's valley across its middle; the snow country is the high north-west end, the Greenwood the long south-west flank behind a forest belt, the fen the low south-east end where the river drowns. A sea loch comes in from the north-east to within sight of the capital.",
    good: ["Not a round shape at all: about twice as long as wide.", "The great river runs the whole length, glacier to delta, past the capital.", "The story is one trip up the flank, over the pass, round the snow country, a ferry at the loch's mouth, round the fen, and in."],
    weak: ["Seen small it can read as the earlier block map turned on its side: snow upper left, green lower left, fen right.", "The snow country's marches are long legs.", "Today's play order has long hops (660 and 820)."] },
  { k: "s", name: "S: snow down one side", idea: "The snow country is not across the top: it is a mountain coast down the whole east side, every fjord different, with a long ness running out east. The Crownlands are the lowland sheltered behind it, in the middle. The Greenwood fills the west and north-west out to a long cape; the fen is the low south, ending in a delta point. A firth comes in from the south-west to the capital.",
    good: ["Breaks the snow-on-top habit of every earlier version.", "The Crownlands are an irregular body: a shoulder pushed west, a wooded tongue pushed in from the Greenwood, the firth and its side arm.", "The capital is on its river island; the great river comes through a gorge in the mountains and runs south to the delta."],
    weak: ["The fen is still a broad slab until its last stretch.", "The marsh border between Crownlands and fen waves too evenly.", "The story hop from the Greenwood over the pass is long (290); today's play order has very long hops (up to 960)."] },
  { k: "t", name: "T: the narrow seas", idea: "The Crownlands are a central mainland with sea on three sides. The Greenwood joins it by a broad wooded neck; the snow country is a long bent land hooking over the north and down the east, across a sound that closes to an ice bridge; the fen is its own low land to the south-east, reached over a causeway.",
    good: ["The most different of the four: regions parted by water, nearly touching at three narrows.", "The Crownlands' three coast levels each sit on a different sea.", "Story hops are all short (110 to 130)."],
    weak: ["The snow country reads as one white arc over the top.", "The Greenwood is a rounded lump with one even south coast.", "The great river is short, and the south third of the Crownlands has no levels."] },
].map((o) => ({ ...o, src: webp(`${SH}wm_${o.k}.png`, 1400), thumb: webp(`${SH}wm_${o.k}.png`, 520) }));
const L = webp(`${SH}map/continent_noon_z1.png`, 520);
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard World Map: the Crownlands in the centre</title>
<meta name="claude:search" content="Review page for a pixel-art strategy game campaign map: four flat sketch options for a continent with its capital region in the centre (three arms, a long slanted vale, snow mountains down one flank, lands across narrow seas) with the campaign march drawn on each.">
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
<h1>The Crownlands in the centre</h1>
<p>You turned down the last four and said the Crownlands must sit in the centre. These four all put them in the middle of the land, touching the other three regions, with the capital near the centre, each in a different way, and none as a circle cut into wedges. Still flat sketches: only the shape is in question.</p>
<p class="mute">On each: the yellow road is the march through a chapter, the numbers are the levels, dotted lines are the hops between chapters in the story's order. Colours are flat on purpose.</p>
<div class="five"><figure><img src="${L}" alt="The continent you turned down" style="opacity:.75"><figcaption>What you turned down</figcaption></figure>${OPTS.map((o) => `<figure><a href="#${o.k}"><img src="${o.thumb}" alt="${esc(o.name)}"></a><figcaption>${esc(o.name)}</figcaption></figure>`).join("")}</div>
${OPTS.map((o) => `<div class="card" id="${o.k}"><h2>${esc(o.name)}</h2><p>${esc(o.idea)}</p><img src="${o.src}" alt="${esc(o.name)}">
<div class="two"><div><b>What works:</b><ul>${o.good.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div><div class="weak"><b>Weak:</b><ul>${o.weak.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div></div></div>`).join("\n")}
<div class="card ask"><h2>Your call</h2>
<p>Which shape is closest: Q, R, S or T? Or a mix ("Q's arms with S's snow coast")?</p>
<p>Anything in the pick you want changed before it gets painted?</p>
<p>My pick is Q: the Crownlands are plainly the heart, each region has its own sea and its own outline, and the story reads as one trip. S is second.</p>
<p>Q, R and S each went back to their artist once. All four are laid out for the story's order; in today's play order the hops between chapters are long on every one.</p></div>
</div></body></html>`;
fs.writeFileSync(OUT, html);
fs.rmSync(TMP, { recursive: true, force: true });
console.log(OUT, (html.length / 1048576).toFixed(1) + " MB");
