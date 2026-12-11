// The world map rework's review page (art/briefs/worldmap-round1.md): the polished continent and the four look
// patches (today's map | first pass | after the fix pass, noon / golden / sunrise, and the moving loop), every
// picture inside the page as a WebP data URI.
//   node scripts/worldmap-page.mjs out=<dir>/index.html     (needs ffmpeg; reads .shots/)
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
// today's map: map_now.png is 2 px a map unit over x 0..850, y -640..520; a 240 x 160 unit window, shown 2x
const today = (cx, cy) => webp(SH + "map_now.png", `crop=480:320:${(cx - 120) * 2}:${(cy - 80 + 640) * 2},scale=960:640:flags=neighbor`);
const REG = [
  { id: "greenwood", name: "The Greenwood", season: "high summer", at: [260, 325],
    what: "The south coast round Gullwick and Millrace: the mill river, the mere by Foxmere, a ruined king's outwork on its knoll, and on the east side the meadow turning to reed and the first channels of the delta.",
    fixed: "It was painted in soft gradients; now flat stepped tones like the other three. The ruin is one solid mass, the crags are rebuilt, the delta has one main channel and smaller ones that die out in the reed.",
    weak: ["The ruin's tower reads more square than round at this size.", "The delta's side threads meet the main channel in stiff T shapes; the oxbow ponds look a little stamped."] },
  { id: "crown", name: "The Crownlands", season: "late autumn", at: [656, 100],
    what: "Kingshold, the walled capital with its citadel on the river island, three bridges, the Rimewall across the north, Blackcliff's harbour on the Hoarfirth, hedged fields and autumn woods.",
    fixed: "The Rimewall is rebuilt as ridges with one lit and one shaded side (it was streaky), the river's two arms now differ (a wide slow west arm with an islet, a narrow kinked east arm), the road runs in legs between the bridges instead of a perfect arc, the outer houses are proper cottages, the smoke shows.",
    weak: ["The Rimewall is cleaner but its peaks now stand in a rather even row.", "Undercliff's crag (lower right) goes flat at golden hour.", "The moor west of the gorge is still mottled."] },
  { id: "rime", name: "The Rimewater", season: "deep winter", at: [362, -486],
    what: "The north fjord coast: Wolfsound and the Seal Fjord, pack ice, the glacier that feeds the Aldwater, its milky tarn, a steading with beached longships, spruce woods.",
    fixed: "Snow in three flat tones in big wind shapes (the scribbles are gone), rock in a few big faces, pack ice graded from huge plates to small brash, a bigger steading on a trampled yard, a packed-snow road with sledge ruts instead of the highway.",
    weak: ["Lone trees throw a lot of thin shadow streaks at golden.", "The gravel fan under the glacier is small."] },
  { id: "hollow", name: "The Hollowfen", season: "misty early autumn", at: [396, -158],
    what: "From the delta's last channels in to the true fen: black meres, willow carrs, the cobbled causeway, a hamlet, the Lichgate chapel, the Barrow Downs, and the Drowned Heart's abbey arches in the water.",
    fixed: "A calm open stretch west of the hamlet so the eye can rest, the small pools merged into three meres, willows gathered into carrs, three real barrows on a raised down, a chapel with a tower, windows that show.",
    weak: ["The bridge is still a small slab at this size.", "The middle may now read a little empty.", "The churchyard is a neat rectangle."] },
];
const has = (f) => fs.existsSync(SH + f);
const loopOf = (tag) => { const l = fs.readdirSync(SH).filter((f) => f.startsWith(`wms_${tag}_loop_`)); return l.find((f) => f.includes("town")) || l[0]; };
const DATA = REG.map((r) => {
  const fix = has(`wms_${r.id}-fix.png`) ? r.id + "-fix" : null, v = {};
  v.today = today(...r.at);
  v.first = webp(`${SH}wms_${r.id}.png`);
  if (fix) for (const s of ["", "_golden", "_sunrise"]) if (has(`wms_${fix}${s}.png`)) v["fix" + s] = webp(`${SH}wms_${fix}${s}.png`);
  else for (const s of ["_golden", "_sunrise"]) if (has(`wms_${r.id}${s}.png`)) v["first" + s] = webp(`${SH}wms_${r.id}${s}.png`);
  const lf = loopOf(fix || r.id), m = /_c(\d+)r(\d+)_fps(\d+)/.exec(lf);
  return { ...r, v, loop: { src: webp(SH + lf, null, 82), cols: +m[1], rows: +m[2], fps: +m[3] } };
});
const MAP = webp(SH + (q.map || "wm_final.png"), "scale=1900:-1:flags=lanczos", 86);
const NOW = webp(SH + "map_now.png", "scale=-1:1100:flags=lanczos", 84);
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const LAB = { today: "Today's map", first: "First pass", first_golden: "First pass, golden", first_sunrise: "First pass, sunrise", fix: "After fixes", fix_golden: "Golden hour", fix_sunrise: "Sunrise", loop: "Moving (the middle, zoomed in)" };
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard World Map: the continent and the look</title>
<meta name="claude:search" content="A review page for a pixel-art strategy game's new campaign map. It shows the planned continent with every level's place on the march, and four painted close-up patches, one per region, each beside the current map, at noon, golden hour and sunrise, with a playing loop of moving water, smoke and cloud shadows.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#e9e6dd,#1b1e26);--panel:light-dark(#f7f5ef,#262a35);--ink:light-dark(#20242c,#e8e4da);--mute:light-dark(#5c6170,#a3a8b6);--line:light-dark(#d4d0c4,#363b48);--gold:#c8962c}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Hanken Grotesk",system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(18px,3vw,36px) max(4vw,14px);max-width:1280px;margin:0 auto}
h1,h2,h3{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0 0 6px}
h1{font-size:clamp(34px,5vw,52px)}h2{font-size:36px;margin-top:8px}h3{font-size:26px}
p{margin:0 0 10px;max-width:74ch}.mute{color:var(--mute)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:clamp(12px,2.2vw,24px);margin-top:20px}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
button{font:600 15px "Hanken Grotesk",sans-serif;min-height:40px;padding:6px 14px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
img,canvas{display:block;width:100%;height:auto;image-rendering:pixelated;border-radius:8px;background:#20242c}
img.soft{image-rendering:auto}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.9fr);gap:14px;align-items:start}
.four{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(max-width:760px){.two{grid-template-columns:1fr}}
figure{margin:0}figcaption{font-size:13px;color:var(--mute);margin:4px 2px 0}
.weak{border-left:3px solid var(--gold);padding-left:10px;margin-top:8px}
.ask{border:2px solid var(--gold)}
ul{margin:0 0 10px;padding-left:20px;max-width:74ch}
</style></head><body><div class="band">
<h1>The world map: the continent and the look</h1>
<p>Two things to look at. First the continent you picked (sketch L), polished, with every level placed on the march. Then four painted close-ups, one per region, at twice the detail of today's map: this is the proposed look. Nothing here is in the game.</p>

<div class="card"><h2>1. The continent</h2>
<p>The Rimewater behind its mountain wall in the north, the Greenwood in the south-west, the Hollowfen in the south-east, the Crownlands in the middle. One bay (the Hoarfirth) between the Rimewater and the fen; the great river (the Aldwater) runs from a glacier, round the capital's river island, down to a delta where meadow turns to fen. The line is the story's march, one clockwise trip ending at the Citadel.</p>
<div class="two"><figure><img class="soft" src="${NOW}" alt="Today's campaign map"><figcaption>Today's map</figcaption></figure>
<figure><img class="soft" src="${MAP}" alt="The new continent, a planning map"><figcaption>The new continent (a planning drawing, not the final art)</figcaption></figure></div>
<p class="weak">Four level names don't fit their ground yet: Greyhelm Pass sits far from any pass, Kestrel Head is on a flat creek head, the Sunken Causeway and Bellmarsh are on the fen's north coast, and the Throne of Dust is at the fen's west edge. In today's play order the jump between chapters is long (it is short in the story's order).</p></div>

<div class="card"><h2>2. The look</h2>
<p>Each close-up is a real piece of the continent above, 240 by 160 map units. Use the buttons to compare with today's map, see the first pass before the advisor's fixes, change the time of day, or watch it move (water, surf, smoke, cloud shadows, boats, birds). All four share one water style, one road and one building size.</p>
<div class="four">${DATA.map((r) => `<figure><img src="${r.v.fix || r.v.first}" alt="${esc(r.name)}"><figcaption>${esc(r.name)}, ${esc(r.season)}</figcaption></figure>`).join("")}</div></div>

${DATA.map((r, i) => `<div class="card" id="${r.id}"><h2>${esc(r.name)} <span class="mute" style="font-size:22px">${esc(r.season)}</span></h2>
<p>${esc(r.what)}</p>
<div class="bar" data-r="${i}">${Object.keys(r.v).concat("loop").map((k) => `<button data-k="${k}" aria-pressed="${k === (r.v.fix ? "fix" : "first")}">${LAB[k]}</button>`).join("")}</div>
<canvas width="960" height="640" data-c="${i}"></canvas>
${r.fixed ? `<p style="margin-top:10px"><b>What the fix pass changed:</b> ${esc(r.fixed)}</p>` : ""}
${r.weak.length ? `<div class="weak"><b>Still weak:</b><ul>${r.weak.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>` : ""}</div>`).join("\n")}

<div class="card"><h2>What building it means</h2>
<p>The whole map at this detail is far too big to paint on a phone while you wait, so it would ship as pictures made ahead of time (one set per time of day), with only the moving bits drawn live. That keeps the phone's work about the same as today's map.</p></div>

<div class="card ask"><h2>Your call</h2>
<p><b>My recommendation:</b> take this look as the direction, with the Crownlands' water and houses and the Hollowfen's road as the standard for all four regions.</p>
<p><b>The question:</b> is this the look for the whole map? If one region is closer to what you want than the others, say which, and name anything that feels off.</p></div>
</div>
<script>
const D=${JSON.stringify(DATA.map((r) => ({ v: r.v, loop: r.loop, start: r.v.fix ? "fix" : "first" })))};
const imgs={},load=(src)=>imgs[src]||(imgs[src]=new Promise((ok)=>{const im=new Image();im.onload=()=>ok(im);im.src=src;}));
D.forEach((r,i)=>{const cv=document.querySelector('canvas[data-c="'+i+'"]'),c=cv.getContext("2d"),bar=document.querySelector('.bar[data-r="'+i+'"]');c.imageSmoothingEnabled=false;
 let timer=0;
 const show=async(k)=>{clearInterval(timer);bar.querySelectorAll("button").forEach((b)=>b.setAttribute("aria-pressed",b.dataset.k===k));
  if(k!=="loop"){const im=await load(r.v[k]);c.drawImage(im,0,0,960,640);return;}
  const im=await load(r.loop.src),fw=im.width/r.loop.cols,fh=im.height/r.loop.rows,N=r.loop.cols*r.loop.rows;let f=0;
  const tick=()=>{c.drawImage(im,(f%r.loop.cols)*fw,Math.floor(f/r.loop.cols)*fh,fw,fh,0,0,960,640);f=(f+1)%N;};tick();timer=setInterval(tick,1000/r.loop.fps);};
 bar.addEventListener("click",(e)=>{const b=e.target.closest("button");if(b)show(b.dataset.k);});show(r.start);});
</script></body></html>`;
fs.writeFileSync(OUT, html);
fs.rmSync(TMP, { recursive: true, force: true });
console.log(OUT, (html.length / 1048576).toFixed(1) + " MB");
