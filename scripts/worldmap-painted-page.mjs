// The world map: the PAINTED continent of shape Y, round 2 (art/briefs/worldmap-paint-y.md, the owner's notes at the
// end of worldmap-paint-y-fixes.md): the whole continent with a rough map of the levels over it, the three options for
// blending the Crownlands into the Greenwood, and close windows. Every picture inside the page as a WebP data URI.
//   export NODE_PATH=$(npm root -g)
//   for b in a b c; do node scripts/worldmap-bake.cjs continent=1 cz=2 blend=$b; done   -> continent_noon_z2[_b|_c].png
//   node scripts/worldmap-bake.cjs "$(node scripts/worldmap-painted-page.mjs shots=1)"     (the WINDOWS below, blend a)
//   node scripts/worldmap-painted-page.mjs out=<dir>/index.html      (needs ffmpeg; reads .shots/map/)
// The words that change every round (weak spots, which option the lead would pick) are in WORDS below.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/map/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
export const WINDOWS = [
  { k: "mouths", rect: [330, 1120, 620, 1350], name: "River mouths: the Aldwater's delta",
    say: "Your note: hard lines where a river meets water. Each river now opens into the water it joins: the banks part, the river's colour runs out into the shallows, and no line is drawn across the mouth." },
  { k: "mouth2", rect: [200, 900, 440, 1100], name: "River mouths: Gull Bay",
    say: "The same at a small mouth, and where two rivers join." },
  { k: "crownwood", rect: [560, 520, 960, 800], name: "More forest in the Crownlands",
    say: "New autumn woods and a bigger King's Chase, with copses and hedgerow trees through the farm country. Every wood keeps clear of the level stops and the march between them." },
  { k: "rimecoast", rect: [1120, 180, 1520, 480], name: "The snow country's inlets, north-east",
    say: "Your note: avoid the really long bays that cut in. The long inlets are now shorter, broader bays and sea-lochs with a bend, no two alike." },
  { k: "rimesouth", rect: [1130, 660, 1500, 900], name: "The snow country's inlets, south",
    say: "The Kraken Firth, Skald Inlet and the Jarl's Fjord after the same change." },
  { k: "gorge", rect: [860, 440, 1160, 680], name: "The one river that crosses the mountains",
    say: "Your note: not sure about rivers crossing that mountain range. Now only the Aldwater does, here at the Kingsgate Gorge: it has been the spine of the map since the first layout (glacier, gorge, round the capital, down to the delta). Every other river now rises and runs on one side. If you would rather the Aldwater rose on the Crownlands' side too, say so and the gorge becomes a dry pass." },
];
if (q.shots) { console.log("shot=" + WINDOWS.map((w) => `${w.rect.join(",")}:pp_${w.k}`).join(";")); process.exit(0); }
// ---- the words of this round ----
const WORDS = JSON.parse(fs.readFileSync(new URL("./worldmap-painted-page.json", import.meta.url), "utf8"));
const OUT = q.out, TMP = OUT.replace(/[^/]+$/, "") + "tmp/";
fs.mkdirSync(TMP, { recursive: true });
let n = 0;
const webp = (src, vf, ql = 86) => { const o = `${TMP}p${n++}.webp`; execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, ...(vf ? ["-vf", vf] : []), "-c:v", "libwebp", "-quality", String(ql), o]); return "data:image/webp;base64," + fs.readFileSync(o).toString("base64"); };
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const cont = (b) => `${SH}continent_noon_z2${b === "a" ? "" : "_" + b}.png`;
// the border country, cropped from each option's continent (map units -> z2 px)
const BELT = [330, 300, 960, 1010], crop = `crop=${(BELT[2] - BELT[0]) * 2}:${(BELT[3] - BELT[1]) * 2}:${BELT[0] * 2}:${BELT[1] * 2}`;
const PICS = { whole: webp(cont(WORDS.whole || "a"), null, 86) };
for (const b of ["a", "b", "c"]) PICS["belt_" + b] = webp(cont(b), crop, 86);
for (const w of WINDOWS) PICS[w.k] = webp(`${SH}pp_${w.k}.png`, null, 88);

// ---- the rough map of the levels: the layout's stops, in the story's order ----
const L = (await import(ROOT + "concept/worldmap/layout-final.js")).default;
const LV = JSON.parse(fs.readFileSync(ROOT + "concept/worldmap/levels.json", "utf8"));
const CH = [["greenwood", "The Greenwood", "#2f8f3a"], ["rime", "The Rimewater", "#2c6fb5"], ["hollow", "The Hollowfen", "#7a45a8"], ["iron", "The Crownlands", "#b03a2e"]];
const W0 = L.size.w, H0 = L.size.h;
let svg = "";
for (const [id, , col] of CH) {
  const stops = LV.filter((l) => l.chapter === id).map((l) => ({ ...l, p: L.pos[l.id] })).filter((s) => s.p);
  svg += `<polyline points="${stops.map((s) => s.p.join(",")).join(" ")}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>`;
  svg += `<polyline points="${stops.map((s) => s.p.join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="7 5"/>`;
  stops.forEach((s, i) => {
    const big = s.boss || i === 7;       // the last level, and the 8th (a mid-chapter boss seat)
    svg += `<g transform="translate(${s.p[0]},${s.p[1]})"><circle r="${big ? 11 : 8.5}" fill="${col}" stroke="#fff" stroke-width="2"/><text y="3.6" text-anchor="middle" font-size="${big ? 11 : 9.5}" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${i + 1}</text>` +
      `<text y="${big ? 23 : 20}" text-anchor="middle" font-size="9" font-weight="600" fill="#fff" stroke="#10151c" stroke-width="2.6" paint-order="stroke" font-family="system-ui,sans-serif">${esc(s.short || s.name)}</text></g>`;
  });
}
const OPTS = [["a", "A: the graded belt"], ["b", "B: the wooded scarp"], ["c", "C: the downs"]];
const html = `<title>Painted continent</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="claude:search" content="Review page for a pixel-art strategy game's campaign map: the painted continent, second round, with a rough overlay of where the sixty levels go, three options for blending farm country into meadow, close windows of river mouths, new forest and reshaped inlets, the known weak spots and the questions for the owner.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap">
<style>
/* layout: one column; the whole map with the levels over it first, then the three blend options side by side, then close windows two-up */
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
.map{background:var(--sea);border:1px solid var(--line);border-radius:6px;overflow:hidden;position:relative}
.map img{display:block;width:100%;height:auto;image-rendering:pixelated}
.map svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#whole.zoom{overflow:auto;max-height:86vh}#whole.zoom .in{width:3040px}
.in{position:relative}
.bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
button{font:600 14px var(--body);color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:8px 14px;cursor:pointer}
button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
button[aria-pressed="true"]{border-color:var(--gold);color:var(--gold)}
.key{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px}.key i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:22px}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
@media (max-width:820px){.grid,.three{grid-template-columns:1fr}}
figure{margin:0;display:flex;flex-direction:column;gap:8px}
figcaption{display:flex;flex-direction:column;gap:6px}
.weak{color:var(--warn);font-size:15px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;display:flex;flex-direction:column;gap:12px}
ul,ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;max-width:76ch}
.ask{border-color:var(--gold)}
</style>
<div class="wrap">
  <header style="display:flex;flex-direction:column;gap:10px">
    <div class="eyebrow">Crownguard world map · shape Y, painted · round 2, after your notes</div>
    <h1>The continent, painted</h1>
    <p>${esc(WORDS.intro)}</p>
  </header>
  <section style="display:flex;flex-direction:column;gap:12px">
    <h2>Where the levels go</h2>
    <p>A rough map, as you asked: all sixty stops in the story's order (the Greenwood, the Rimewater, the Hollowfen, then the Crownlands in to the Citadel). The bigger dots are each region's 8th level (the planned mid-region boss) and its last. Names, ribbons and the real roads come later; this is only to show where things sit.</p>
    <div class="bar"><button id="tgl" aria-pressed="true">Levels shown</button><button id="zm" aria-pressed="false">Full size</button>
      <span class="key">${CH.map(([, nm, col]) => `<span><i style="background:${col}"></i>${esc(nm)}</span>`).join("")}</span></div>
    <div class="map" id="whole"><div class="in"><img alt="The whole painted continent" src="${PICS.whole}">
      <svg id="lv" viewBox="0 0 ${W0} ${H0}" preserveAspectRatio="none">${svg}</svg></div></div>
    <p class="mute">The whole continent at noon, painted with blend option ${esc((WORDS.whole || "a").toUpperCase())} (below).</p>
  </section>
  <section style="display:flex;flex-direction:column;gap:14px">
    <h2>Blending the Crownlands into the meadow: three ideas</h2>
    <p>You said you were open to ideas, so here are three, each on the same stretch of country from the Greyfells down to the delta. ${esc(WORDS.blendLead || "")}</p>
    <div class="three">
    ${OPTS.map(([b, nm]) => `<figure><div class="map"><img alt="${esc(nm)}" src="${PICS["belt_" + b]}"></div>
      <figcaption><h3>${esc(nm)}</h3><p>${esc(WORDS.blend[b].say)}</p>${WORDS.blend[b].weak ? `<p class="weak">Weak: ${esc(WORDS.blend[b].weak)}</p>` : ""}</figcaption></figure>`).join("\n    ")}
    </div>
  </section>
  <section style="display:flex;flex-direction:column;gap:16px">
    <h2>Your other notes, closer in</h2>
    <div class="grid">
    ${WINDOWS.map((w) => `<figure><div class="map"><img alt="${esc(w.name)}" src="${PICS[w.k]}"></div>
      <figcaption><h3>${esc(w.name)}</h3><p>${esc(w.say)}</p>${WORDS.win?.[w.k] ? `<p class="weak">Weak: ${esc(WORDS.win[w.k])}</p>` : ""}</figcaption></figure>`).join("\n    ")}
    </div>
  </section>
  <section class="panel">
    <h2>What changed this round</h2>
    <ul>${WORDS.changed.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  </section>
  <section class="panel">
    <h2>What is still weak</h2>
    <ul>${WORDS.weak.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join("")}</ul>
  </section>
  <section class="panel ask">
    <h2>What I need from you</h2>
    <ol>${WORDS.asks.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
  </section>
</div>
<script>
const m = document.getElementById("whole"), lv = document.getElementById("lv"), tgl = document.getElementById("tgl"), zm = document.getElementById("zm");
tgl.addEventListener("click", () => { const on = lv.hasAttribute("hidden"); lv.toggleAttribute("hidden", !on); tgl.setAttribute("aria-pressed", on); tgl.textContent = on ? "Levels shown" : "Levels hidden"; });
zm.addEventListener("click", () => { const on = m.classList.toggle("zoom"); zm.setAttribute("aria-pressed", on); zm.textContent = on ? "Fit to page" : "Full size"; if (on) { m.scrollLeft = (m.scrollWidth - m.clientWidth) / 2; m.scrollTop = (m.scrollHeight - m.clientHeight) / 3; } });
</script>`;
fs.writeFileSync(OUT, html);
console.log(`${OUT} ${(html.length / 1048576).toFixed(1)} MB, ${Object.keys(PICS).length} pictures`);
