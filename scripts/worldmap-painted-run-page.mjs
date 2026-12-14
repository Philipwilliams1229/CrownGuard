// The world map paint run's review page (art/briefs/worldmap-paint-run.md, phase 3): the painted continent beside the
// "before" picture, one section an area with its seats and close-ups, the checks that ran, the weak spots. EVERY picture can
// be drawn on (scripts/lib/drawable.mjs): publish with capabilities { db: {}, downloads: true }. Pictures inside the page.
// Words, pictures and their map windows: scripts/worldmap-painted-run-page.json (`prefix` = the picture ids' prefix: give each
// round new ids so an old drawing never loads over a new picture).
//   node scripts/worldmap-painted-run-page.mjs out=<dir>/index.html     -> also <dir>/pics.json for draw-readback.cjs
// A picture's `file` is read from .shots/map/ unless it is absolute; `rect` is its map window [x0,y0,x1,y1] (map units).
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { drawable, DRAW_CSS, DRAW_JS, DRAW_HOWTO } from "./lib/drawable.mjs";
const ROOT = new URL("..", import.meta.url).pathname, SH = ROOT + ".shots/map/";
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const WORDS = JSON.parse(fs.readFileSync(new URL("./" + (q.words || "worldmap-painted-run-page.json"), import.meta.url), "utf8"));
const OUT = q.out, DIR = OUT.replace(/[^/]+$/, ""), TMP = DIR + "tmp/";
fs.mkdirSync(TMP, { recursive: true });
const L = (await import(ROOT + "concept/worldmap/layout-final.js")).default, W0 = L.size.w, H0 = L.size.h;
const LV = JSON.parse(fs.readFileSync(ROOT + "concept/worldmap/levels.json", "utf8"));
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const PRE = WORDS.prefix || "p1_";
let n = 0; const PICS = {}, MAN = {};
const path = (f) => (f.startsWith("/") ? f : SH + f);
const add = (id, file, rect, width) => { const o = `${TMP}p${n++}.webp`;
  // ImageMagick (an ffmpeg without libwebp is common on a Mac); shrinking a pixel picture by a box filter keeps it crisp
  execFileSync("magick", [path(file), ...(width ? ["-filter", "Box", "-resize", `${width}x`] : []), "-quality", String(WORDS.quality || 86), o]);
  PICS[id] = "data:image/webp;base64," + fs.readFileSync(o).toString("base64"); MAN[id] = { file: path(file).replace(ROOT, ""), rect }; };

// the stops in the MAP's order (layout `story`), boat legs dotted, the mid seat (8th) and the boss ringed gold
const CH = [["greenwood", "The Greenwood", "#2f8f3a"], ["rime", "The Rimewater", "#2c6fb5"], ["hollow", "The Hollowfen", "#7a45a8"], ["iron", "The Crownlands", "#b03a2e"]];
const orderOf = (id) => { const all = LV.filter((l) => l.chapter === id), o = L.story && L.story[id]; return o ? o.map((k) => all.find((l) => l.id === k)) : all; };
const isBoat = (a, b) => (L.boats || []).some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const stopsOf = (id) => orderOf(id).map((l, i) => ({ ...l, n: i + 1, p: L.pos[l.id] })).filter((s) => s.p);
function overlay(rect, k) { if (WORDS.noLevels) return ""; // a fixes page: the markers would hide the art being reviewed
  let s = "";
  for (const [id, , col] of CH) { const st = stopsOf(id);
    for (let i = 1; i < st.length; i++) { const a = st[i - 1], b = st[i], pts = a.p.join(",") + " " + b.p.join(",");
      s += isBoat(a.id, b.id) ? `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${2.6 * k}" stroke-dasharray="${2 * k} ${6 * k}" stroke-linecap="round"/>` : ""; }
    for (const x of st) { const boss = x.n === st.length, mid = x.n === 8, r = (boss ? 11 : mid ? 10 : 8) * k;
      s += `<g transform="translate(${x.p[0]},${x.p[1]})">${boss || mid ? `<circle r="${r + 2.4 * k}" fill="none" stroke="#f2c230" stroke-width="${2 * k}"/>` : ""}<circle r="${r}" fill="${col}" stroke="#fff" stroke-width="${1.6 * k}"/><text y="${3.4 * k}" text-anchor="middle" font-size="${(boss ? 11 : 9) * k}" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${x.n}</text><text y="${(boss ? 24 : 20) * k}" text-anchor="middle" font-size="${8.4 * k}" font-weight="600" fill="#fff" stroke="#10151c" stroke-width="${2.6 * k}" paint-order="stroke" font-family="system-ui,sans-serif">${esc(x.short || x.name)}</text></g>`; } }
  return `<svg class="lv" hidden viewBox="${rect[0]} ${rect[1]} ${rect[2] - rect[0]} ${rect[3] - rect[1]}" preserveAspectRatio="none">${s}</svg>`;
}
const FULL = [0, 0, W0, H0];
add(PRE + "after", WORDS.after, FULL, WORDS.contWidth || 2400);
add(PRE + "before", WORDS.before, FULL, WORDS.contWidth || 2400);
for (const a of WORDS.areas) for (const w of a.pics) add(PRE + w.id, w.file, w.rect, w.width);
fs.writeFileSync(DIR + "pics.json", JSON.stringify(MAN, null, 1));
const pic = (id, alt, rect, k = 1) => drawable(id, `<div class="map"><img alt="${esc(alt)}" src="${PICS[id]}">${overlay(rect, k)}</div>`, { label: alt });

const html = `<!DOCTYPE html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Painted continent</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="claude:search" content="Review page for a pixel-art strategy game's campaign map: the whole continent painted with ground, rivers, roads, bridges, woods, farms, villages, towns and the sixty level seats, beside the bare continent before; close-ups of each of four regions; the checks that ran and the weak spots. Every picture can be drawn on and sent back.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap">
<style>
/* layout: one column; the continent after | before, then one section an area (its words, then its close-ups two a row), then the checks and the weak spots; every picture carries its own drawing bar */
:root{--bg:#e9e6dd;--panel:#f7f5ef;--ink:#20242c;--mute:#5c6170;--line:#d4d0c4;--gold:#8a6210;--sea:#16304a;--warn:#8a3b22;--ok:#2f6b34;
  --display:"Jersey 15",system-ui,sans-serif;--body:"Hanken Grotesk",system-ui,sans-serif}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#1b1e26;--panel:#262a35;--ink:#e8e4da;--mute:#a3a8b6;--line:#363b48;--gold:#e0b34a;--warn:#e59a7c;--ok:#8fd08f;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#1b1e26;--panel:#262a35;--ink:#e8e4da;--mute:#a3a8b6;--line:#363b48;--gold:#e0b34a;--warn:#e59a7c;--ok:#8fd08f;color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 var(--body)}
.wrap{max-width:1320px;margin:0 auto;padding-block:clamp(18px,3vw,36px);padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:34px}
h1,h2,h3{font-family:var(--display);font-weight:400;line-height:1.05;margin:0;text-wrap:balance}
h1{font-size:clamp(36px,5vw,54px)}h2{font-size:36px}h3{font-size:26px}
p{margin:0;max-width:72ch}.mute{color:var(--mute)}
.eyebrow{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);font-weight:600}
.map{background:var(--sea);border:1px solid var(--line);border-radius:6px;overflow:hidden;position:relative}
.map img{display:block;width:100%;height:auto;image-rendering:pixelated}
.map svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sec{display:flex;flex-direction:column;gap:14px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;align-items:start}
@media (max-width:820px){.grid{grid-template-columns:1fr}}
.fig{display:flex;flex-direction:column;gap:8px}.fig p{font-size:15px}
.weak{color:var(--warn);font-size:15px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;display:flex;flex-direction:column;gap:12px}
ul,ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;max-width:80ch}
.ask{border-color:var(--gold)}.how{border-style:dashed}
.key{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px}.key i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px}
.tgl{font:600 14px var(--body);color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:8px 14px;cursor:pointer;align-self:flex-start;min-height:44px}
.bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
table{border-collapse:collapse;font-size:15px;width:100%}td,th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{color:var(--mute);font-weight:600}
td.ok{color:var(--ok);font-weight:600}td.no{color:var(--warn);font-weight:600}
.scroll{overflow-x:auto}
${DRAW_CSS}
</style>
<div class="wrap">
  <header style="display:flex;flex-direction:column;gap:10px">
    <div class="eyebrow">${esc(WORDS.eyebrow)}</div>
    <h1>${esc(WORDS.h1)}</h1>
    ${(Array.isArray(WORDS.intro) ? WORDS.intro : [WORDS.intro]).map((t) => `<p>${esc(t)}</p>`).join("")}
  </header>
  <section class="panel how"><p><b>You can draw on every picture.</b> ${esc(DRAW_HOWTO)}</p></section>
  <section class="sec">
    <h2>The whole continent</h2>
    <div class="bar"${WORDS.noLevels ? " style=\"display:none\"" : ""}><button type="button" class="tgl" id="tgl" aria-pressed="false">Levels hidden</button>
    <span class="key">${CH.map(([, nm, col]) => `<span><i style="background:${col}"></i>${esc(nm)}</span>`).join("")}<span><i style="background:transparent;border:2px solid #f2c230"></i>level 8 and the boss</span></span></div>
    ${pic(PRE + "after", "The painted continent", FULL)}
    <details><summary>Before this run: the bare continent</summary>${pic(PRE + "before", "The bare continent before this run", FULL)}</details>
  </section>
  ${WORDS.areas.map((a) => `<section class="sec">
    <h2>${esc(a.title)}</h2>
    ${(Array.isArray(a.did) ? a.did : [a.did]).map((t) => `<p>${esc(t)}</p>`).join("")}
    ${a.weak && a.weak.length ? `<p class="weak"><b>Weak:</b> ${esc(a.weak.join(" "))}</p>` : ""}
    <div class="grid">${a.pics.map((w) => `<div class="fig"><h3>${esc(w.title)}</h3>${w.text ? `<p class="mute">${esc(w.text)}</p>` : ""}${pic(PRE + w.id, w.title, w.rect, w.k || 1)}</div>`).join("")}</div>
  </section>`).join("\n  ")}
  <section class="panel">
    <h2>The checks that ran</h2>
    <div class="scroll"><table><tr><th>Check</th><th>Result</th><th>What it means</th></tr>${WORDS.checks.map(([a, ok, r, m]) => `<tr><td>${esc(a)}</td><td class="${ok ? "ok" : "no"}">${esc(r)}</td><td>${esc(m)}</td></tr>`).join("")}</table></div>
  </section>
  <section class="panel">
    <h2>What is still weak</h2>
    <ul>${WORDS.weak.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join("")}</ul>
  </section>
  <section class="panel ask">
    <h2>What comes next</h2>
    <ol>${WORDS.asks.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
  </section>
</div>
<script>
const tgl = document.getElementById("tgl");
tgl.addEventListener("click", () => { const on = tgl.getAttribute("aria-pressed") !== "true";
  document.querySelectorAll("svg.lv").forEach((s) => s.toggleAttribute("hidden", !on));
  tgl.setAttribute("aria-pressed", on); tgl.textContent = on ? "Levels shown" : "Levels hidden"; });
${DRAW_JS}
</script>`;
fs.writeFileSync(OUT, html);
console.log(`${OUT} ${(html.length / 1048576).toFixed(1)} MB, ${Object.keys(PICS).length} pictures; ${DIR}pics.json`);
