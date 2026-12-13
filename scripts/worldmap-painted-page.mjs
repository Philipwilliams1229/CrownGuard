// The world map: the first PAINTED continent of shape Y (art/briefs/worldmap-paint-y.md): the whole continent, the
// sketch it came from, and close windows. Every picture inside the page as a WebP data URI.
//   NODE_PATH=$(npm root -g) node scripts/worldmap-bake.cjs continent=1 cz=2
//   NODE_PATH=$(npm root -g) node scripts/worldmap-bake.cjs "shot=<rect>:pp_<name>;..."     (the WINDOWS below)
//   node scripts/worldmap-painted-page.mjs out=<dir>/index.html      (needs ffmpeg; reads .shots/map/, .shots/wm_y.png)
//   node scripts/worldmap-painted-page.mjs shots=1                   prints the shot= argument for the bake
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
export const WINDOWS = [
  { k: "ash", rect: [118, 92, 348, 292], name: "Ashcrown, the volcano island",
    say: "A cone with a glowing crater, three live lava flows that wind and branch down to new land at the shore, old dead flows with scrub creeping on, black sand in the coves. No levels: held for later.",
    weak: "The live flows still run fairly straight out from the crater, like spokes." },
  { k: "horn", rect: [540, 40, 800, 270], name: "The northern horn and the Ravengate",
    say: "The mountain cape leaning at the island: snow on its north side, green on its south, a shaped point with sea stacks. The Ravengate is the gap in the range where the march crosses into the snow country." },
  { k: "fjords", rect: [1140, 690, 1470, 910], name: "The snow country's lower coast",
    say: "The two straight inlets that read like a comb are now winding fjords of different length and bearing: Skald Inlet (short, with a knee) and the Jarl's Fjord (long, a narrows, a hook to the hall)." },
  { k: "greywall", rect: [860, 440, 1160, 680], name: "The Greywall and the Kingsgate Gorge",
    say: "Where the Aldwater leaves the snow country through the gorge. Snow lies on the tops and spills over the crest; the valley floor runs bare as tundra." ,
    weak: "From far up, the snow's edge against the Crownlands is still one long slanted line." },
  { k: "fields", rect: [620, 740, 900, 950], name: "The Crownlands below Kingshold",
    say: "Your note on the farm plots: they are near-rectangles now, in blocks split into parallel strips that follow their road or stream, with a light wobble. Farmed ground keeps to roads, rivers and towns; pasture and moor fill the rest. No villages or roadside detail yet: that comes with each region's own pass." },
  { k: "eldscarp", rect: [400, 380, 700, 620], name: "The Greenwood meets the Crownlands",
    say: "The border is the Eldscarp, a step in the land with the Eldwood hanging down it, summer trees turning to autumn across it." },
  { k: "delta", rect: [340, 1130, 620, 1350], name: "The Aldwater's delta",
    say: "The soft border: meadow turning to fen across the river's lower course, willows and reed, bars off the mouths." },
  { k: "fen", rect: [1040, 1160, 1340, 1390], name: "The Hollowfen",
    say: "Dark sedge in east-west strands, reed only by water, pools, alder carr lying along the rivers instead of round woods.",
    weak: "From far up the fen is one dark olive tone; its texture only shows closer in." },
];
if (q.shots) { console.log("shot=" + WINDOWS.map((w) => `${w.rect.join(",")}:pp_${w.k}`).join(";")); process.exit(0); }
const OUT = q.out, TMP = OUT.replace(/[^/]+$/, "") + "tmp/";
fs.mkdirSync(TMP, { recursive: true });
let n = 0;
const webp = (src, w, ql = 88) => { const o = `${TMP}p${n++}.webp`; execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, "-vf", `scale=${w}:-1:flags=${w > 2000 ? "neighbor" : "lanczos"}`, "-c:v", "libwebp", "-quality", String(ql), o]); return "data:image/webp;base64," + fs.readFileSync(o).toString("base64"); };
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const PICS = { whole: webp(SH + "map/continent_noon_z2.png", 3040, 86), sketch: webp(SH + "wm_y.png", 900, 82) };
for (const w of WINDOWS) PICS[w.k] = webp(`${SH}map/pp_${w.k}.png`, Math.round((w.rect[2] - w.rect[0]) * 4), 88);
const WEAK = [
  ["The snow country is still mostly one white body.", "Relief, bare valley floors and rock now show, but from far up it lacks the dark mountain masses and forest that the other regions have. Its edge against the Crownlands follows the Greywall as one long slant."],
  ["The Hollowfen is one dark tone from far up.", "The loud rust patches are gone; what replaced them is quiet. It needs its meres, causeways and dead wood to carry it, which come with the region's own pass."],
  ["The Crownlands and the Greenwood are close in colour.", "The Crownlands were meant to read as autumn farm country; with the fields calmed down they came out olive green, not tawny."],
  ["Ashcrown's lava still reads a little like three spokes.", "The flows wind, branch and fan at the shore, but they leave the crater at even angles."],
  ["Nothing is built on the land yet.", "No towns, villages, castles, bridges, level markers or name ribbons. This picture is ground, water, mountains and woods only, at noon."],
];
const html = `<title>Painted continent</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="claude:search" content="Review page for a pixel-art strategy game's campaign map: the first painted version of the chosen continent shape, shown whole and in eight close windows (a volcano island, fjords, mountains, farmland, a river delta, a fen), with the known weak spots listed and one question for the owner.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap">
<style>
/* layout: one column; the whole map first and widest, then a two-up grid of close windows, each with its words */
:root{--bg:#e9e6dd;--panel:#f7f5ef;--ink:#20242c;--mute:#5c6170;--line:#d4d0c4;--gold:#9a6f12;--sea:#16304a;--warn:#8a3b22;
  --display:"Jersey 15",system-ui,sans-serif;--body:"Hanken Grotesk",system-ui,sans-serif}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#1b1e26;--panel:#262a35;--ink:#e8e4da;--mute:#a3a8b6;--line:#363b48;--gold:#e0b34a;--warn:#e59a7c;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#1b1e26;--panel:#262a35;--ink:#e8e4da;--mute:#a3a8b6;--line:#363b48;--gold:#e0b34a;--warn:#e59a7c;color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 var(--body)}
.wrap{max-width:1320px;margin:0 auto;padding-block:clamp(18px,3vw,36px);padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:28px}
h1,h2,h3{font-family:var(--display);font-weight:400;line-height:1.05;margin:0;text-wrap:balance}
h1{font-size:clamp(36px,5vw,54px)}h2{font-size:34px}h3{font-size:26px}
p{margin:0;max-width:68ch}.mute{color:var(--mute)}
.eyebrow{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);font-weight:600}
.map{background:var(--sea);border:1px solid var(--line);border-radius:6px;overflow:hidden}
.map img{display:block;width:100%;height:auto;image-rendering:pixelated;cursor:zoom-in}
.map.zoom{overflow:auto;max-height:86vh}.map.zoom img{width:3040px;max-width:none;cursor:zoom-out}
.pair{display:grid;grid-template-columns:2.4fr 1fr;gap:18px;align-items:start}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:22px}
@media (max-width:820px){.pair,.grid{grid-template-columns:1fr}}
figure{margin:0;display:flex;flex-direction:column;gap:8px}
figcaption{display:flex;flex-direction:column;gap:6px}
.weak{color:var(--warn);font-size:15px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;display:flex;flex-direction:column;gap:12px}
ul{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;max-width:76ch}
.ask{border-color:var(--gold)}
</style>
<div class="wrap">
  <header style="display:flex;flex-direction:column;gap:10px">
    <div class="eyebrow">Crownguard world map · shape Y, painted · a quick look before any region is detailed</div>
    <h1>The continent, painted</h1>
    <p>Your sketch, taken through the map painter for the first time: ground, coasts, rivers, mountains and woods over the whole continent. Nothing you approved has moved: the Hoarfirth, Ashcrown's size and place, the horn leaning at the island, the Crownlands in the middle.</p>
  </header>
  <section class="pair">
    <figure><div class="map" id="whole"><img alt="The whole painted continent" src="${PICS.whole}"></div>
      <figcaption class="mute">The whole continent at noon. Tap the picture to see it at full size and scroll around; tap again to fit it.</figcaption></figure>
    <figure><div class="map"><img alt="The sketch you approved" src="${PICS.sketch}" style="cursor:default;image-rendering:auto"></div>
      <figcaption class="mute">The sketch you approved, for comparison. The level markers, roads and names on it come back later as the map's own layer.</figcaption></figure>
  </section>
  <section class="panel">
    <h2>What was shaped from the sketch</h2>
    <ul>
      <li><b>Ashcrown</b> is a real volcano in its own colours, still round and where you put it.</li>
      <li><b>The snow country's lower coast:</b> the two side-by-side inlets are winding fjords now. The other fjords were each given their own length and bend.</li>
      <li><b>The horn</b> has a shaped point and enough breadth to show snow on one side and green on the other.</li>
      <li><b>A coast for each region:</b> long beaches and two cliffed heads in the Greenwood, fjords and rock in the snow country, low frayed flats and creeks in the fen. The two islets that sat in the middle of the Hoarfirth's mouth were moved to the end of Skald Head; the bay's shore itself is untouched.</li>
      <li><b>Borders by the land itself:</b> the Eldscarp and its wood, snow by height, meadow into fen across the delta.</li>
    </ul>
  </section>
  <section style="display:flex;flex-direction:column;gap:16px">
    <h2>Closer in</h2>
    <div class="grid">
    ${WINDOWS.map((w) => `<figure><div class="map"><img alt="${esc(w.name)}" src="${PICS[w.k]}" style="cursor:default"></div>
      <figcaption><h3>${esc(w.name)}</h3><p>${esc(w.say)}</p>${w.weak ? `<p class="weak">Weak: ${esc(w.weak)}</p>` : ""}</figcaption></figure>`).join("\n    ")}
    </div>
  </section>
  <section class="panel">
    <h2>What is still weak</h2>
    <p class="mute">A first fix round already went through these (the farm plots, the snow's edge, the lava, the fen's colours). This is what remains.</p>
    <ul>${WEAK.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join("")}</ul>
  </section>
  <section class="panel ask">
    <h2>What I need from you</h2>
    <p>Does the continent read right as a painted land, enough to start the Greenwood at full detail (towns, villages, roads, bridges, level places)? Or should the whole-continent picture get another pass first, and on what?</p>
  </section>
</div>
<script>
const m = document.getElementById("whole");
m.addEventListener("click", (e) => {
  const r = m.getBoundingClientRect(), fx = (e.clientX - r.left + m.scrollLeft) / m.scrollWidth, fy = (e.clientY - r.top + m.scrollTop) / m.scrollHeight;
  const on = m.classList.toggle("zoom");
  if (on) { m.scrollLeft = fx * m.scrollWidth - r.width / 2; m.scrollTop = fy * m.scrollHeight - r.height / 2; }
});
</script>`;
fs.writeFileSync(OUT, html);
console.log(`${OUT} ${(html.length / 1048576).toFixed(1)} MB, ${Object.keys(PICS).length} pictures`);
