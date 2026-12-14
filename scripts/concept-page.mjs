// A concept round's page (the concept-round skill, .claude/skills/concept-round/SKILL.md): every option's clips as
// PLAYING loops (zoomed, and at about game size), every frame as a strip, the options side by side at the top, a speed
// and clip switch. One self-contained HTML file: the frames ride inside it as data URIs (no files beside the page).
//   node scripts/concept-page.mjs notes=<round>/notes.json out=<scratchpad>/<round>/index.html
// Input per option: .shots/<prefix>_<tag>_<clip>.png, a strip of 1-art-px frames left to right (transparent), and
// .shots/<prefix>_<tag>_meta.json = { clips: { <clip>: { w, h, n, ms } } } (ms = the whole clip). The gryphon
// renderer (scripts/gryphon-wings-render.mjs) writes exactly this; a new renderer should too.
// notes.json: { title, h1, intro, footer, prefix ("gw"), clips: [{ key, label, hold? }] (first = the big loop; hold =
//   ms of rest before a one-shot clip plays again), options: [{ tag, name, short, desc, weak: ["Weak: ..."] }] }
//   The first option is the reference (today, or the pick as the owner saw it).
// Optional groups (several figures on one page, a tab each): notes.groups = [{ key, label, intro?, clips? }] and each
//   option a `group`; each tab has its own compare row, clip switch (its own `clips`, else notes.clips) and cards.
//   An option missing a clip shows nothing in that cell.
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname;
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const SH = ROOT + ".shots/";
const OUT = q.out;
const notes = JSON.parse(fs.readFileSync(q.notes, "utf8"));
const PRE = notes.prefix || "gw";
const CL = notes.clips || [{ key: "walk", label: "Walk" }, { key: "attack", label: "Attack", hold: 500 }];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const opts = notes.options.map((o) => {
  const meta = JSON.parse(fs.readFileSync(`${SH}${PRE}_${o.tag}_meta.json`, "utf8"));
  const clips = {};
  for (const [k, c] of Object.entries(meta.clips)) clips[k] = { ...c, src: "data:image/png;base64," + fs.readFileSync(`${SH}${PRE}_${o.tag}_${k}.png`).toString("base64") };
  return { ...o, clips };
});
const GROUPS = notes.groups || [{ key: "_", label: "" }];
for (const o of opts) o.group = o.group || GROUPS[0].key;
const DATA = JSON.stringify(opts);
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(notes.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>
/* VOICE: a studio review sheet, calm, the art does the talking
   IDEA: the board's own grass as the light table the gryphons fly over
   PICTURE: the four wingbeats playing side by side, large and crisp
   COLOUR and TYPE: slate housing like the game's panels, meadow green cells, Jersey 15 for names
   LAYOUT: compare row first, then one card per option with every clip and its frames */
:root{color-scheme:light dark;--bg:light-dark(#e9e6dd,#1b1e26);--panel:light-dark(#f7f5ef,#262a35);--ink:light-dark(#20242c,#e8e4da);--mute:light-dark(#5c6170,#a3a8b6);--line:light-dark(#d4d0c4,#363b48);--grass:#82b256;--gold:#c8962c}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Hanken Grotesk",system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(20px,3vw,40px) max(4vw,16px);max-width:1340px;margin:0 auto}
h1,h2{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0 0 6px}
h1{font-size:clamp(34px,5vw,52px)}h2{font-size:34px}
p{margin:0 0 10px;max-width:72ch}.mute{color:var(--mute)}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 0}
button{font:600 15px "Hanken Grotesk",sans-serif;min-height:40px;padding:6px 14px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px;margin-top:16px}
.cell{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px}
.cell .lab{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin:2px 4px 8px}
.cell .lab b{font-family:"Jersey 15",sans-serif;font-weight:400;font-size:26px}
canvas{display:block;width:100%;height:auto;image-rendering:pixelated;border-radius:8px;background:var(--grass)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:clamp(14px,2.4vw,26px);margin-top:22px}
.row{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:14px;margin-top:12px}
@media(max-width:760px){.row{grid-template-columns:1fr}}
.small{display:grid;align-content:start;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
figure{margin:0}figcaption{font-size:13px;color:var(--mute);margin:4px 2px 0}
.strip{overflow-x:auto;margin-top:12px;padding-bottom:6px}.strip canvas{width:auto;max-width:none}
.weak{border-left:3px solid var(--gold);padding-left:10px;margin-top:8px}
.game{display:flex;align-items:center;justify-content:center;background:var(--grass);border-radius:8px;padding:14px 0}
.game canvas{width:auto;image-rendering:pixelated}
</style></head><body>
<div class="band">
<h1>${esc(notes.h1 || notes.title)}</h1>
<p>${esc(notes.intro)}</p>
<div class="bar" role="group" aria-label="Speed"><span class="mute">Speed</span>
<button data-speed="1" aria-pressed="true">Game speed</button><button data-speed="0.33">Slow</button><button data-speed="0">Paused</button></div>
<div class="bar" role="group" aria-label="Size"><span class="mute">Size</span><button data-size="4" aria-pressed="true">Big</button><button data-size="2">2x</button><button data-size="1">Game size</button></div>
${GROUPS.length > 1 ? `<div class="bar" role="tablist" aria-label="Figure">${GROUPS.map((g, i) => `<button role="tab" data-group="${esc(g.key)}" aria-pressed="${i === 0}">${esc(g.label)}</button>`).join("")}</div>` : ""}
<p class="mute" style="margin-top:10px;font-size:14px">${esc(notes.footer || "Pick one (or say what to mix) and the next round narrows it.")}</p>
</div>
<div id="groups"></div>
<script>
{
const OPTS = ${DATA}, CLD = ${JSON.stringify(CL)}, GROUPS = ${JSON.stringify(GROUPS)};
let speed = 1;
const players = [];
const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const player = (c, z, kind, G) => { const cv = document.createElement("canvas"); const p = { cv, z, kind, c, img: null, t: 0, G }; players.push(p); return p; };
const setSrc = async (p, c) => { p.c = c; if (!c) { p.img = null; const x = p.cv.getContext("2d"); x.clearRect(0, 0, p.cv.width, p.cv.height); return; } const im = await load(c.src); if (p.c !== c) return; p.img = im; p.cv.width = c.w * p.z; p.cv.height = c.h * p.z; };
const drawP = (p) => {
  if (!p.img || !p.c) return; const c = p.c, ctx = p.cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
  const hold = (p.G.CL.find((x) => x.key === (p.kind === "cmp" ? p.G.clip : p.kind)) || {}).hold || 0;
  const per = c.ms / c.n, cyc = c.ms + hold, tt = p.t % cyc, f = Math.min(c.n - 1, Math.floor(tt / per));
  ctx.clearRect(0, 0, p.cv.width, p.cv.height);
  ctx.drawImage(p.img, f * c.w, 0, c.w, c.h, 0, 0, c.w * p.z, c.h * p.z);
};
const strip = (c, z) => { const cv = document.createElement("canvas"); load(c.src).then((im) => { cv.width = c.w * c.n * z; cv.height = c.h * z; const x = cv.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, c.w * c.n * z, c.h * z); }); return cv; };
const host = document.getElementById("groups");
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
for (const [gi, g] of GROUPS.entries()) {
  const G = { CL: g.clips || CLD }; G.clip = G.CL[0].key;
  const box = document.createElement("div"); box.dataset.g = g.key; if (gi) box.hidden = true; host.appendChild(box);
  const top = document.createElement("div"); top.className = "band"; top.style.paddingTop = "0"; box.appendChild(top);
  top.innerHTML = (g.label && GROUPS.length > 1 ? '<h2>' + esc(g.label) + '</h2>' : '') + (g.intro ? '<p>' + esc(g.intro) + '</p>' : '') +
    '<div class="bar" role="group" aria-label="Clip"><span class="mute">Clip</span>' + G.CL.map((c, i) => '<button data-clip="' + esc(c.key) + '" aria-pressed="' + (i === 0) + '">' + esc(c.label) + '</button>').join("") + '</div><div class="grid"></div>';
  const cmp = top.querySelector(".grid");
  const mine = OPTS.filter((o) => o.group === g.key);
  for (const o of mine) {
    const d = document.createElement("div"); d.className = "cell";
    d.innerHTML = '<div class="lab"><b></b><span class="mute"></span></div>';
    d.querySelector("b").textContent = o.name; d.querySelector("span").textContent = o.short;
    const p = player(o.clips[G.clip], 4, "cmp", G); p.opt = o; d.appendChild(p.cv); cmp.appendChild(d); setSrc(p, o.clips[G.clip]);
  }
  for (const b of top.querySelectorAll("[data-clip]")) b.addEventListener("click", () => { G.clip = b.dataset.clip; for (const x of top.querySelectorAll("[data-clip]")) x.setAttribute("aria-pressed", x === b); for (const p of players) if (p.kind === "cmp" && p.G === G) { p.t = 0; setSrc(p, p.opt.clips[G.clip]); } });
  const cards = document.createElement("div"); cards.className = "band"; cards.style.paddingTop = "0"; box.appendChild(cards);
  for (const o of mine) {
    const s = document.createElement("section"); s.className = "card";
    s.innerHTML = '<h2></h2><p class="desc"></p><div class="row"><figure class="big"><figcaption></figcaption></figure><div class="small"></div></div>';
    s.querySelector("h2").textContent = o.name + ": " + o.short;
    s.querySelector(".desc").textContent = o.desc;
    for (const w of o.weak || []) { const e = document.createElement("p"); e.className = "weak"; e.textContent = w; s.insertBefore(e, s.querySelector(".row")); }
    const CL = G.CL, k0 = CL[0].key, big = player(o.clips[k0], 5, k0, G); setSrc(big, o.clips[k0]); s.querySelector(".big").prepend(big.cv); s.querySelector(".big figcaption").textContent = CL[0].label + ", zoomed in";
    const sm = s.querySelector(".small");
    const add = (cap, c, z, kind, game) => { if (!c) return; const f = document.createElement("figure"); const p = player(c, z, kind, G); setSrc(p, c); if (game) { const gd = document.createElement("div"); gd.className = "game"; gd.appendChild(p.cv); p.cv.style.width = (c.w * z) + "px"; f.appendChild(gd); } else f.appendChild(p.cv); const fc = document.createElement("figcaption"); fc.textContent = cap; f.appendChild(fc); sm.appendChild(f); };
    for (const c of CL.slice(1)) add(c.label, o.clips[c.key], 3, c.key);
    for (const c of CL.slice(0, 2)) add(c.label + ", about game size", o.clips[c.key], 1, c.key, true);
    for (const [k, c] of Object.entries(o.clips)) if (!CL.some((x) => x.key === k)) add(k[0].toUpperCase() + k.slice(1) + " (rough)", c, 3, k);
    for (const c of CL.slice(0, 2)) {
      if (!o.clips[c.key]) continue;
      const w = document.createElement("div"); w.className = "strip"; const fc = document.createElement("div"); fc.className = "mute"; fc.style.fontSize = "13px"; fc.textContent = "Every frame: " + c.label.toLowerCase(); w.appendChild(fc); w.appendChild(strip(o.clips[c.key], 2)); s.appendChild(w);
    }
    cards.appendChild(s);
  }
}
for (const b of document.querySelectorAll("[data-group]")) b.addEventListener("click", () => { for (const x of document.querySelectorAll("[data-group]")) x.setAttribute("aria-pressed", x === b); for (const d of host.children) d.hidden = d.dataset.g !== b.dataset.group; });
// the size switch (owner, 2026-12-14: "a game size button"): the compare row's players at 4, 2 or 1 css px an art px
// (1 = about game size: the board draws an art pixel at 1 to 1.3 screen pixels)
for (const b of document.querySelectorAll("[data-size]")) b.addEventListener("click", () => { const z = +b.dataset.size; for (const x of document.querySelectorAll("[data-size]")) x.setAttribute("aria-pressed", x === b); for (const p of players) if (p.kind === "cmp") { p.z = z; if (p.c) { p.cv.width = p.c.w * z; p.cv.height = p.c.h * z; } p.cv.style.width = z === 4 ? "" : (p.c ? p.c.w * z : 0) + "px"; p.cv.style.margin = z === 4 ? "" : "8px auto"; } });
for (const b of document.querySelectorAll("[data-speed]")) b.addEventListener("click", () => { speed = +b.dataset.speed; for (const x of document.querySelectorAll("[data-speed]")) x.setAttribute("aria-pressed", x === b); });
let last = performance.now();
const tick = (now) => { const dt = Math.min(100, now - last) * speed; last = now; for (const p of players) { p.t += dt; drawP(p); } requestAnimationFrame(tick); };
requestAnimationFrame(tick);
}
</script></body></html>`;
fs.mkdirSync(OUT.replace(/[^/]+$/, ""), { recursive: true });
fs.writeFileSync(OUT, html);
console.log(OUT, (html.length / 1024).toFixed(0) + " KB");
