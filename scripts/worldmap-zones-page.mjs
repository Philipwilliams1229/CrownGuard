// The world map: zones, levels and paths, mapped out over the painted ground (owner, 2026-12-14: "a quick mapping out of
// the zones levels and paths, then we can begin actualy painting"). The whole continent and one close-up a zone, each
// with the zone borders, the sixty stops in the story's order and the march between them; every picture drawable.
//   NODE_PATH=$(npm root -g) node scripts/worldmap-bake.cjs continent=1 cz=2      (continent_noon_z2_pc.png)
//   node scripts/worldmap-zones-page.mjs out=<dir>/index.html     -> also <dir>/pics.json for draw-readback.cjs
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { drawable, DRAW_CSS, DRAW_JS, DRAW_HOWTO } from "./lib/drawable.mjs";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/map/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const OUT = q.out, DIR = OUT.replace(/[^/]+$/, ""), TMP = DIR + "tmp/"; fs.mkdirSync(TMP, { recursive: true });
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const L = (await import(ROOT + "concept/worldmap/layout-final.js")).default, W0 = L.size.w, H0 = L.size.h;
const LV = JSON.parse(fs.readFileSync(ROOT + "concept/worldmap/levels.json", "utf8"));
const CONT = SH + "continent_noon_z2_pc.png", PPU = 2, PRE = "z3_";
// the story's order; region ids in the layout (the Crownlands' levels are the "iron" chapter)
const CH = [["greenwood", "greenwood", "The Greenwood", "#2f8f3a"], ["rime", "rime", "The Rimewater", "#2c6fb5"], ["hollow", "hollow", "The Hollowfen", "#7a45a8"], ["iron", "crown", "The Crownlands", "#b03a2e"]];
const orderOf = (id) => { const all = LV.filter((l) => l.chapter === id), o = L.story && L.story[id]; return o ? o.map((k) => all.find((l) => l.id === k)) : all; };
const isBoat = (a, b) => (L.boats || []).some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const stopsOf = (id) => orderOf(id).map((l, i) => ({ ...l, n: i + 1, p: L.pos[l.id] })).filter((s) => s.p);
const water = (s) => (s.coast ? "coast" : s.river ? "river" : s.pond ? "lake" : "dry");
let n = 0; const PICS = {}, MAN = {};
const add = (id, rect, scale) => { const o = `${TMP}z${n++}.webp`, [x0, y0, x1, y1] = rect;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", CONT, "-vf", `crop=${(x1 - x0) * PPU}:${(y1 - y0) * PPU}:${x0 * PPU}:${y0 * PPU}${scale ? ",scale=" + scale + ":-1:flags=lanczos" : ""}`, "-c:v", "libwebp", "-quality", "84", o]);
  PICS[id] = "data:image/webp;base64," + fs.readFileSync(o).toString("base64");
  const png = `${SH}zones_${id}.png`; execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", CONT, "-vf", `crop=${(x1 - x0) * PPU}:${(y1 - y0) * PPU}:${x0 * PPU}:${y0 * PPU}`, png]);
  MAN[id] = { file: png.replace(ROOT, ""), rect }; };
const landPath = (Array.isArray(L.land[0][0]) ? L.land : [L.land]).map((pl) => "M" + pl.map((p) => p.join(",")).join("L") + "Z").join("");
function overlay(rect, k, only) { // k = label scale (1 on the continent, bigger numbers on close-ups)
  let s = `<defs><clipPath id="land${k}${only || ""}"><path d="${landPath}"/></clipPath></defs><g clip-path="url(#land${k}${only || ""})">`;
  for (const [, rid, , col] of CH) { const pts = L.regions[rid]; if (pts) s += `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${col}" fill-opacity=".10" stroke="#fff" stroke-opacity=".9" stroke-width="${2.2 * k}" stroke-dasharray="${9 * k} ${6 * k}"/>`; }
  s += "</g>";
  const link = []; // the march from one zone's last stop to the next zone's first
  CH.forEach(([id], i) => { if (i) { const a = stopsOf(CH[i - 1][0]).at(-1), b = stopsOf(id)[0]; if (a && b) link.push([a.p, b.p]); } });
  for (const pl of L.places || []) if (pl.pts) s += `<polyline points="${pl.pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="#111" stroke-width="${6 * k}" stroke-linecap="round"/><text x="${pl.x - 8 * k}" y="${pl.y}" text-anchor="end" font-size="${8.6 * k}" font-weight="600" fill="#fff" stroke="#10151c" stroke-width="${2.6 * k}" paint-order="stroke" font-family="system-ui,sans-serif">${esc(pl.name)}</text>`;
  for (const [a, b] of link) s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-width="${2 * k}" stroke-dasharray="${2 * k} ${5 * k}" stroke-linecap="round" opacity=".9"/>`;
  for (const [id, , , col] of CH) { const st = stopsOf(id), dim = only && only !== id ? .45 : 1;
    s += `<g opacity="${dim}">`;
    for (let i = 1; i < st.length; i++) { const a = st[i - 1], b = st[i], pts = a.p.join(",") + " " + b.p.join(",");
      s += isBoat(a.id, b.id) ? `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${3 * k}" stroke-dasharray="${2 * k} ${6 * k}" stroke-linecap="round"/>`
        : `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${5 * k}" stroke-linecap="round" opacity=".9"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="${2.6 * k}" stroke-linecap="round"/>`; }
    for (const x of st) { const boss = x.n === st.length, mid = x.n === 8, r = (boss ? 12 : mid ? 10.5 : 8.5) * k;
      s += `<g transform="translate(${x.p[0]},${x.p[1]})">${boss || mid ? `<circle r="${r + 2.5 * k}" fill="none" stroke="#f2c230" stroke-width="${2 * k}"/>` : ""}<circle r="${r}" fill="${col}" stroke="#fff" stroke-width="${1.8 * k}"/><text y="${3.5 * k}" text-anchor="middle" font-size="${(boss ? 11.5 : 9.5) * k}" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${x.n}</text><text y="${(boss ? 25 : 21) * k}" text-anchor="middle" font-size="${8.6 * k}" font-weight="600" fill="#fff" stroke="#10151c" stroke-width="${2.6 * k}" paint-order="stroke" font-family="system-ui,sans-serif">${esc(x.short || x.name)}</text></g>`; }
    s += "</g>"; }
  return `<svg class="lv" viewBox="${rect[0]} ${rect[1]} ${rect[2] - rect[0]} ${rect[3] - rect[1]}" preserveAspectRatio="none">${s}</svg>`;
}
const pic = (id, alt, rect, k, only) => drawable(id, `<div class="map"><img alt="${esc(alt)}" src="${PICS[id]}">${overlay(rect, k, only)}</div>`, { label: alt });
const FULL = [0, 0, W0, H0]; add(PRE + "all", FULL);
const ZONES = CH.map(([id, rid, nm, col]) => { const st = stopsOf(id), xs = st.map((s) => s.p[0]), ys = st.map((s) => s.p[1]), M = 70;
  let r = [Math.max(0, Math.min(...xs) - M), Math.max(0, Math.min(...ys) - M), Math.min(W0, Math.max(...xs) + M), Math.min(H0, Math.max(...ys) + M)].map(Math.round);
  r = r.map((v) => v - (v % 2)); add(PRE + id, r); return { id, nm, col, st, r }; });
fs.writeFileSync(DIR + "pics.json", JSON.stringify(MAN, null, 1));
const C = fs.readFileSync(new URL("./worldmap-round4-page.mjs", import.meta.url), "utf8"), css = C.slice(C.indexOf("<style>"), C.indexOf("${DRAW_CSS}"));
const html = `<title>Painted continent</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap">
${css}.lv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
table{border-collapse:collapse;font-size:14px;width:100%}td,th{padding:4px 8px;border-bottom:1px solid var(--line);text-align:left}th{color:var(--mute);font-weight:600}
.tw{overflow-x:auto}.two{grid-template-columns:1.6fr 1fr}
${DRAW_CSS}
</style>
<div class="wrap">
  <header style="display:flex;flex-direction:column;gap:10px">
    <div class="eyebrow">Crownguard world map · zones, levels and paths</div>
    <h1>Where everything goes</h1>
    <p>The four zones, all sixty levels and the march between them, laid over the map as it stands. Nothing here is painted in yet: this is the plan the painting will follow, so move anything now. Numbers are each zone's levels in order. A gold ring marks a zone's level 8 (the mid-zone boss) and its last level (the boss). A dotted white line is a boat crossing or the step from one zone to the next. The black bar is the Marshal's wall.</p>
    <p>Order shown is the story's: the Greenwood, then the Rimewater, then the Hollowfen, then the Crownlands. The game still plays them in today's order (Greenwood, Crownlands, Hollowfen, Rimewater) until you say to change it.</p>
  </header>
  <section class="panel how"><p><b>You can draw on every picture.</b> ${esc(DRAW_HOWTO)} To move a level, circle it and draw an arrow to its new spot, or pin a note.</p></section>
  <section class="take">
    <h2>The whole continent</h2>
    <button type="button" class="tgl" id="tgl" aria-pressed="true">Plan shown</button>
    <span class="key">${CH.map(([, , nm, col]) => `<span><i style="background:${col}"></i>${esc(nm)}</span>`).join("")}</span>
    ${pic(PRE + "all", "Zones, levels and paths: the whole continent", FULL, 1)}
  </section>
  ${ZONES.map((z, i) => `<section class="take">
    <h2>${i + 1}. ${esc(z.nm)}</h2>
    <div class="two">
      <div>${pic(PRE + z.id, z.nm + ": levels and march", z.r, Math.max(.55, (z.r[2] - z.r[0]) / 900), z.id)}</div>
      <div class="tw"><table><tr><th>#</th><th>Level</th><th>Water</th></tr>${z.st.map((s) => `<tr><td>${s.n}</td><td>${esc(s.name)}${s.n === z.st.length ? " (boss)" : s.n === 8 ? " (mid boss)" : ""}</td><td>${water(s)}</td></tr>`).join("")}</table></div>
    </div>
  </section>`).join("\n  ")}
  <section class="panel">
    <h2>Worth knowing</h2>
    <ul>${JSON.parse(fs.readFileSync(new URL("./worldmap-zones-page.json", import.meta.url), "utf8")).notes.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join("")}</ul>
  </section>
  <section class="panel ask">
    <h2>What I need from you</h2>
    <ol>${JSON.parse(fs.readFileSync(new URL("./worldmap-zones-page.json", import.meta.url), "utf8")).asks.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
  </section>
</div>
<script>
const tgl = document.getElementById("tgl");
tgl.addEventListener("click", () => { const on = tgl.getAttribute("aria-pressed") !== "true"; document.querySelectorAll(".lv").forEach((e) => e.toggleAttribute("hidden", !on)); tgl.setAttribute("aria-pressed", on); tgl.textContent = on ? "Plan shown" : "Plan hidden"; });
${DRAW_JS}
</script>`;
fs.writeFileSync(OUT, html);
console.log(`${OUT} ${(html.length / 1048576).toFixed(1)} MB, ${Object.keys(PICS).length} pictures`);
