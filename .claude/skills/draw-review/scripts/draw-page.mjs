// A review page whose every picture can be DRAWN ON and sent back (the draw-review skill).
//   node <skill>/scripts/draw-page.mjs words=<page.json> out=<dir>/index.html
// Writes the page (pictures inside it) and <dir>/pics.json, the map draw-readback.cjs needs. Publish the page as an
// Artifact with capabilities { db: {}, downloads: true }.
// page.json:
//   { "title": "Tab title, 2-4 words", "prefix": "r1_",            <- NEW prefix every round (old drawings never load on new pictures)
//     "eyebrow": "...", "h1": "...", "intro": ["..."],
//     "base": "dir for relative picture files (default: the json's own folder)",
//     "pixel": true,                                               <- pixel art: keep it crisp
//     "sections": [ { "title": "...", "text": ["..."], "weak": ["..."],
//                     "pics": [ { "id": "a", "file": "x.png", "title": "Before", "text": "...", "width": 1600,
//                                 "rect": [x0, y0, x1, y1], "wide": true } ] } ],   <- wide: the whole row; rect optional: the picture's window in your own units
//     "checks": [["Check", true, "Result", "What it means"]], "weak": [["Head.", "Text"]], "asks": ["Question?"] }
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { drawable, DRAW_CSS, DRAW_JS, DRAW_HOWTO } from "./drawable.mjs";
const q = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; }));
if (!q.words || !q.out) { console.error("usage: draw-page.mjs words=<page.json> out=<dir>/index.html"); process.exit(1); }
const WORDS = JSON.parse(fs.readFileSync(q.words, "utf8"));
const OUT = path.resolve(q.out), DIR = path.dirname(OUT), TMP = path.join(DIR, "tmp");
fs.mkdirSync(TMP, { recursive: true });
const BASE = path.resolve(WORDS.base || path.dirname(q.words)), PRE = WORDS.prefix || "r1_";
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };
const tool = ["magick", "convert"].find((t) => { try { execFileSync(t, ["-version"], { stdio: "ignore" }); return true; } catch { return false; } });
let n = 0; const PICS = {}, MAN = {}, seen = new Set();
function add(p) {
  const id = PRE + p.id, file = path.resolve(BASE, p.file);
  if (seen.has(id)) throw new Error("two pictures share the id " + p.id); seen.add(id);
  if (!fs.existsSync(file)) throw new Error("no such picture: " + file);
  let data, mime;
  const still = !/\.(gif|webp)$/i.test(file);              // an animated picture (a playing loop) goes in as it is
  if (tool && still) { const o = path.join(TMP, `p${n++}.webp`);   // smaller page; a box filter keeps pixel art crisp when shrinking
    execFileSync(tool, [file, ...(p.width ? ["-filter", WORDS.pixel ? "Box" : "Lanczos", "-resize", `${p.width}x>`] : []), "-quality", String(WORDS.quality || 86), o]);
    data = fs.readFileSync(o); mime = "image/webp";
  } else { data = fs.readFileSync(file); mime = MIME[path.extname(file).toLowerCase()] || "image/png"; }
  PICS[id] = `data:${mime};base64,` + data.toString("base64"); MAN[id] = { file, ...(p.rect ? { rect: p.rect } : {}) };
  return id;
}
const pic = (p) => { const id = add(p); return drawable(id, `<div class="pic"><img alt="${esc(p.title || p.id)}" src="${PICS[id]}"></div>`, { label: p.title || p.id }); };
const secs = list(WORDS.sections).map((a) => `<section class="sec">
    <h2>${esc(a.title)}</h2>
    ${list(a.text).map((t) => `<p>${esc(t)}</p>`).join("")}
    ${list(a.weak).length ? `<p class="weak"><b>Weak:</b> ${esc(list(a.weak).join(" "))}</p>` : ""}
    <div class="grid${list(a.pics).length === 1 ? " one" : ""}">${list(a.pics).map((w) => `<div class="fig${w.wide ? " wide" : ""}">${w.title ? `<h3>${esc(w.title)}</h3>` : ""}${w.text ? `<p class="mute">${esc(w.text)}</p>` : ""}${pic(w)}</div>`).join("")}</div>
  </section>`).join("\n  ");
fs.writeFileSync(path.join(DIR, "pics.json"), JSON.stringify(MAN, null, 1));

const html = `<!DOCTYPE html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(WORDS.title || "Review pictures")}</title>
<style>
/* one column: a header, how to draw, then one section a subject (its words, then its pictures two a row, each with its own drawing bar), then checks / weak spots / questions */
:root{--bg:#e9e6dd;--panel:#f7f5ef;--ink:#20242c;--mute:#5c6170;--line:#d4d0c4;--gold:#8a6210;--stage:#16202c;--warn:#8a3b22;--ok:#2f6b34}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#1b1e26;--panel:#262a35;--ink:#e8e4da;--mute:#a3a8b6;--line:#363b48;--gold:#e0b34a;--warn:#e59a7c;--ok:#8fd08f;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#1b1e26;--panel:#262a35;--ink:#e8e4da;--mute:#a3a8b6;--line:#363b48;--gold:#e0b34a;--warn:#e59a7c;--ok:#8fd08f;color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1320px;margin:0 auto;padding-block:clamp(18px,3vw,36px);padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:34px}
h1,h2,h3{font-weight:650;line-height:1.12;margin:0;text-wrap:balance}
h1{font-size:clamp(28px,4vw,40px)}h2{font-size:24px}h3{font-size:17px}
p{margin:0;max-width:72ch}.mute{color:var(--mute)}
.eyebrow{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);font-weight:600}
.pic{background:var(--stage);border:1px solid var(--line);border-radius:6px;overflow:hidden;position:relative}
.pic img{display:block;width:100%;height:auto${WORDS.pixel ? ";image-rendering:pixelated" : ""}}
.sec{display:flex;flex-direction:column;gap:14px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;align-items:start}.grid.one{grid-template-columns:1fr}
@media (max-width:820px){.grid{grid-template-columns:1fr}}
.fig{display:flex;flex-direction:column;gap:8px}.fig.wide{grid-column:1/-1}.fig p{font-size:15px}
.weak{color:var(--warn);font-size:15px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:18px 20px;display:flex;flex-direction:column;gap:12px}
ul,ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;max-width:80ch}
.ask{border-color:var(--gold)}.how{border-style:dashed}
table{border-collapse:collapse;font-size:15px;width:100%}td,th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{color:var(--mute);font-weight:600}
td.ok{color:var(--ok);font-weight:600}td.no{color:var(--warn);font-weight:600}
.scroll{overflow-x:auto}
${DRAW_CSS}
</style>
<div class="wrap">
  <header style="display:flex;flex-direction:column;gap:10px">
    ${WORDS.eyebrow ? `<div class="eyebrow">${esc(WORDS.eyebrow)}</div>` : ""}
    <h1>${esc(WORDS.h1 || WORDS.title || "Review pictures")}</h1>
    ${list(WORDS.intro).map((t) => `<p>${esc(t)}</p>`).join("")}
  </header>
  <section class="panel how"><p><b>You can draw on every picture.</b> ${esc(DRAW_HOWTO)}</p></section>
  ${secs}
  ${list(WORDS.checks).length ? `<section class="panel"><h2>The checks that ran</h2>
    <div class="scroll"><table><tr><th>Check</th><th>Result</th><th>What it means</th></tr>${WORDS.checks.map(([a, ok, r, m]) => `<tr><td>${esc(a)}</td><td class="${ok ? "ok" : "no"}">${esc(r)}</td><td>${esc(m || "")}</td></tr>`).join("")}</table></div></section>` : ""}
  ${list(WORDS.weak).length ? `<section class="panel"><h2>What is still weak</h2><ul>${WORDS.weak.map((w) => (Array.isArray(w) ? `<li><b>${esc(w[0])}</b> ${esc(w[1] || "")}</li>` : `<li>${esc(w)}</li>`)).join("")}</ul></section>` : ""}
  ${list(WORDS.asks).length ? `<section class="panel ask"><h2>Questions for you</h2><ol>${WORDS.asks.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></section>` : ""}
</div>
<script>
${DRAW_JS}
</script>`;
fs.writeFileSync(OUT, html);
console.log(`${OUT} ${(html.length / 1048576).toFixed(1)} MB, ${Object.keys(PICS).length} pictures${tool ? "" : " (no ImageMagick: pictures embedded as they are)"}; ${path.join(DIR, "pics.json")}`);
