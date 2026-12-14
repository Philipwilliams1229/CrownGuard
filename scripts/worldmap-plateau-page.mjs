// The world map, round 3: the PLATEAU sketches (the owner's notes at the end of art/briefs/worldmap-paint-y-fixes.md).
// Three rough takes, each as the whole continent and one view with meadow, plateau edge and mountains in frame; then
// the round-2 continent with the rough level map. EVERY picture can be drawn on (scripts/lib/drawable.mjs): publish
// with capabilities { db: {}, downloads: true }. Pictures inside the page as WebP data URIs.
//   export NODE_PATH=$(npm root -g)
//   for p in a b c; do node scripts/worldmap-bake.cjs continent=1 cz=2 plateau=$p "shot=380,330,760,640:gr4_three_$p"; done
//   node scripts/worldmap-plateau-page.mjs out=<dir>/index.html     -> also <dir>/pics.json for draw-readback.cjs
// Words that change with the round: scripts/worldmap-plateau-page.json.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { drawable, DRAW_CSS, DRAW_JS, DRAW_HOWTO } from "./lib/drawable.mjs";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/map/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const WORDS = JSON.parse(fs.readFileSync(new URL("./worldmap-plateau-page.json", import.meta.url), "utf8"));
const OUT = q.out, DIR = OUT.replace(/[^/]+$/, ""), TMP = DIR + "tmp/";
fs.mkdirSync(TMP, { recursive: true });
let n = 0;
const webp = (src, vf, ql = 84) => { const o = `${TMP}p${n++}.webp`; execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, ...(vf ? ["-vf", vf] : []), "-c:v", "libwebp", "-quality", String(ql), o]); return "data:image/webp;base64," + fs.readFileSync(o).toString("base64"); };
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const first = (...fs_) => fs_.find((f) => fs.existsSync(f));
const L = (await import(ROOT + "concept/worldmap/layout-final.js")).default, W0 = L.size.w, H0 = L.size.h;
const THREE = [380, 330, 760, 640];
const PICS = {}, MAN = {};
const add = (id, file, rect, vf) => { PICS[id] = webp(file, vf); MAN[id] = { file: file.replace(ROOT, ""), rect }; };
for (const p of ["a", "b", "c"]) {
  add("three_" + p, first(`${SH}gr4_three_${p}.png`, `${SH}pp_gorge.png`), THREE);
  add("cont_" + p, first(`${SH}continent_noon_z2_p${p}.png`, `${SH}continent_noon_z2.png`), [0, 0, W0, H0], "scale=1824:-1:flags=lanczos");
}
add("round2", first(`${SH}continent_noon_z2_b.png`, `${SH}continent_noon_z2.png`), [0, 0, W0, H0]);
fs.writeFileSync(DIR + "pics.json", JSON.stringify(MAN, null, 1));

// the rough level map (the layout's stops, in the story's order)
const LV = JSON.parse(fs.readFileSync(ROOT + "concept/worldmap/levels.json", "utf8"));
const CH = [["greenwood", "The Greenwood", "#2f8f3a"], ["rime", "The Rimewater", "#2c6fb5"], ["hollow", "The Hollowfen", "#7a45a8"], ["iron", "The Crownlands", "#b03a2e"]];
let svg = "";
for (const [id, , col] of CH) {
  const stops = LV.filter((l) => l.chapter === id).map((l) => ({ ...l, p: L.pos[l.id] })).filter((s) => s.p), pts = stops.map((s) => s.p.join(",")).join(" ");
  svg += `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="7 5"/>`;
  stops.forEach((s, i) => { const big = s.boss || i === 7;
    svg += `<g transform="translate(${s.p[0]},${s.p[1]})"><circle r="${big ? 11 : 8.5}" fill="${col}" stroke="#fff" stroke-width="2"/><text y="3.6" text-anchor="middle" font-size="${big ? 11 : 9.5}" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${i + 1}</text><text y="${big ? 23 : 20}" text-anchor="middle" font-size="9" font-weight="600" fill="#fff" stroke="#10151c" stroke-width="2.6" paint-order="stroke" font-family="system-ui,sans-serif">${esc(s.short || s.name)}</text></g>`; });
}
const pic = (id, alt, extra = "") => drawable(id, `<div class="map"><img alt="${esc(alt)}" src="${PICS[id]}">${extra}</div>`, { label: alt });
const TAKES = [["a", "A: the wall"], ["b", "B: the broken scarp"], ["c", "C: the steps"]];
const html = `<title>Painted continent</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="claude:search" content="Review page for a pixel-art strategy game's campaign map: three rough sketches of the central farm country as a plateau standing over lowland meadow and marsh with taller mountains behind, each shown whole and close up, plus the earlier painted continent with a rough level map. Every picture can be drawn on with a finger or pencil, pinned with notes and sent back.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap">
<style>
/* layout: one column; each take is a row of two pictures (the three-heights view, the whole continent) with its words; every picture carries its own drawing bar */
:root{--bg:#e9e6dd;--panel:#f7f5ef;--ink:#20242c;--mute:#5c6170;--line:#d4d0c4;--gold:#8a6210;--sea:#16304a;--warn:#8a3b22;
  --display:"Jersey 15",system-ui,sans-serif;--body:"Hanken Grotesk",system-ui,sans-serif}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#1b1e26;--panel:#262a35;--ink:#e8e4da;--mute:#a3a8b6;--line:#363b48;--gold:#e0b34a;--warn:#e59a7c;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#1b1e26;--panel:#262a35;--ink:#e8e4da;--mute:#a3a8b6;--line:#363b48;--gold:#e0b34a;--warn:#e59a7c;color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 var(--body)}
.wrap{max-width:1320px;margin:0 auto;padding-block:clamp(18px,3vw,36px);padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:30px}
h1,h2,h3{font-family:var(--display);font-weight:400;line-height:1.05;margin:0;text-wrap:balance}
h1{font-size:clamp(36px,5vw,54px)}h2{font-size:34px}h3{font-size:28px}
p{margin:0;max-width:68ch}.mute{color:var(--mute)}
.eyebrow{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);font-weight:600}
.map{background:var(--sea);border:1px solid var(--line);border-radius:6px;overflow:hidden;position:relative}
.map img{display:block;width:100%;height:auto;image-rendering:pixelated}
.map svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.take{display:flex;flex-direction:column;gap:12px}
.two{display:grid;grid-template-columns:1.15fr 1fr;gap:18px;align-items:start}
@media (max-width:820px){.two{grid-template-columns:1fr}}
.weak{color:var(--warn);font-size:15px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;display:flex;flex-direction:column;gap:12px}
ul,ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;max-width:76ch}
.ask{border-color:var(--gold)}.how{border-style:dashed}
.key{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px}.key i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px}
.tgl{font:600 14px var(--body);color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:8px 14px;cursor:pointer;align-self:flex-start}
${DRAW_CSS}
</style>
<div class="wrap">
  <header style="display:flex;flex-direction:column;gap:10px">
    <div class="eyebrow">Crownguard world map · round 3 · sketches</div>
    <h1>The Crownlands on a plateau</h1>
    <p>${esc(WORDS.intro)}</p>
  </header>
  <section class="panel how"><p><b>You can draw on every picture.</b> ${esc(DRAW_HOWTO)}</p></section>
  ${TAKES.map(([p, nm]) => `<section class="take">
    <h2>${esc(nm)}</h2>
    <p>${esc(WORDS.takes[p].say)}</p>
    <ul>${WORDS.takes[p].answers.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    ${WORDS.takes[p].weak ? `<p class="weak">Weak: ${esc(WORDS.takes[p].weak)}</p>` : ""}
    <div class="two">
      <div>${pic("three_" + p, `${nm}: meadow, plateau edge and mountains`)}<p class="mute">The Greenwood's meadow (left), the plateau's edge, and the Greyfells behind.</p></div>
      <div>${pic("cont_" + p, `${nm}: the whole continent`)}<p class="mute">The whole continent.</p></div>
    </div>
  </section>`).join("\n  ")}
  <section class="take">
    <h2>Round 2's continent, with the levels</h2>
    <p>The picture from the last round (no plateau), in case you want to point at anything else on it. The dots are the sixty stops in the story's order.</p>
    <button type="button" class="tgl" id="tgl" aria-pressed="true">Levels shown</button>
    <span class="key">${CH.map(([, nm, col]) => `<span><i style="background:${col}"></i>${esc(nm)}</span>`).join("")}</span>
    ${pic("round2", "Round 2's whole continent", `<svg id="lv" viewBox="0 0 ${W0} ${H0}" preserveAspectRatio="none">${svg}</svg>`)}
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
const lv = document.getElementById("lv"), tgl = document.getElementById("tgl");
tgl.addEventListener("click", () => { const on = lv.hasAttribute("hidden"); lv.toggleAttribute("hidden", !on); tgl.setAttribute("aria-pressed", on); tgl.textContent = on ? "Levels shown" : "Levels hidden"; });
${DRAW_JS}
</script>`;
fs.writeFileSync(OUT, html);
console.log(`${OUT} ${(html.length / 1048576).toFixed(1)} MB, ${Object.keys(PICS).length} pictures; ${DIR}pics.json`);
