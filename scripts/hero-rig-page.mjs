// The hero rig's review page (art/briefs/hero-rig.md): every loop PLAYING, per hero and clip:
// the game's figure today | round 22 (turned down) | the new version on the game's skeleton.
//   node scripts/hero-rig-page.mjs out=<dir>/index.html [notes=<json: { "<hero>": ["weak spot", ...] }>]
import zlib from "node:zlib"; import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const { Pix } = await import(ROOT + "/src/render/pix/pix.js");
const { frameAt } = await import(ROOT + "/src/render/pix/rig.js");
const HEROES = [["wren", "archer", "Wren"], ["aldric", "knight", "Sir Aldric"], ["osric", "friar", "Brother Osric"], ["hale", "captain", "Captain Hale"], ["ysolde", "storm", "Ysolde"]];
const CL = [["walk", "Walking sideways"], ["attack", "Attacking"], ["front", "Walking toward us"], ["back", "Walking away"]];
// every other clip's plain name, and which of the game figure's own clips it stands beside (fourth pass: all the animations)
const NAMES = { idle: "Standing", stand: "Standing", spin: "Whirlwind (Halberd Sweep, from the side)", sweep: "Halberd Sweep", levy: "Sound the Levy", slam: "Shield Slam", charge: "Valiant Charge",
  volley: "Arrow Volley", heart: "Heartseeker", sanctuary: "Sanctuary", consecrate: "Consecrate", storm: "Chain Storm", thunder: "Thunderclap" };
const GAMECLIP = { idle: "idle", stand: "idle", spin: "spin", sweep: "sweep", volley: "sky", thunder: "sky" };
const ORDER = ["idle", "stand", "walk", "front", "back", "attack"];
const CUT = [["walk16", "Walking, cutscene smooth (16 frames)"], ["idle", "Standing, a long loop"], ["hail", "A greeting"], ["talk", "Talking"], ["nod", "Nodding yes"], ["point", "Pointing"]];
const png = (W, H, buf) => {
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([len, td, crc]); };
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; buf.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
};
// frames [{w,h,data}] -> { src, w, h, n, ms }, cropped to the clip's shared bounds (the feet's row kept at the bottom)
const strip = (frames, ms) => {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const f of frames) for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.data[(y * f.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(frames[0].w - 1, x1 + 1); y1 = Math.min(frames[0].h - 1, y1 + 1);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, n = frames.length, buf = Buffer.alloc(w * n * h * 4);
  frames.forEach((f, i) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y + y0) * f.w + x + x0) * 4, d = (y * w * n + i * w + x) * 4; for (let k = 0; k < 4; k++) buf[d + k] = f.data[s + k]; } });
  return { src: "data:image/png;base64," + png(w * n, h, buf).toString("base64"), w, h, n, ms };
};
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const grid = (M, clip) => clip && strip(clip.frames.map((g) => { const W = g[0].length, H = g.length, d = new Uint8ClampedArray(W * H * 4); g.forEach((row, y) => [...row].forEach((ch, x) => { const c = M.LEGEND[ch]; if (!c) return; const [r, gg, b] = hex(c), k = (y * W + x) * 4; d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = 255; })); return { w: W, h: H, data: d }; }), clip.ms || 800);
const game = (fig, clip) => { const fr = []; for (let f = 0; f < clip.n; f++) { const px = new Pix(fig.BOX.w, fig.BOX.h, fig.BOX.ox, fig.BOX.oy); const info = fig.draw(px, frameAt(clip, f, fig.BONES), { variant: "" }) || {}; fr.push(px.resolve({ lights: (info.lights || (info.light ? [info.light] : [])).filter((l) => l && l.k > 0.02) })); } return strip(fr, clip.ms); };
const tryImport = async (p) => { try { return await import(`${ROOT}/${p}?${Date.now()}`); } catch { return null; } };
const notes = q.notes ? JSON.parse(fs.readFileSync(q.notes, "utf8")) : {};
const data = [];
for (const [h, figName, label] of HEROES) {
  const side = await import(`${ROOT}/src/render/pix/fig-${figName}.js`), V = await import(`${ROOT}/src/render/pix/fig-${figName}-views.js`);
  const rig = await tryImport(`concept/hero-rig-${h}.js`); if (!rig) continue;
  const v1 = await tryImport(`concept/hero-rig-${h}-${q.prev || "v4"}.js`);   // the version the owner last saw
  const last = (c) => v1 && (v1.CLIPS[c] || (c === "idle" && v1.CLIPS.stand)) ? grid(v1, v1.CLIPS[c] || v1.CLIPS.stand) : null;
  const old = { walk: await tryImport(`concept/hero-new-${h}-side.js`), attack: await tryImport(`concept/hero-new-${h}-attack.js`), front: await tryImport(`concept/hero-new-${h}-down.js`), back: await tryImport(`concept/hero-new-${h}-back.js`) };
  const rows = [];
  const keys = [...ORDER.filter((c) => rig.CLIPS[c]), ...Object.keys(rig.CLIPS).filter((c) => !ORDER.includes(c))];
  for (const c of keys) {
    const cl = (CL.find(([k]) => k === c) || [])[1];
    if (!cl) { const gc = side.CLIPS[GAMECLIP[c] || c]; rows.push({ clip: NAMES[c] || c, cells: [gc ? game(side, gc) : null, last(c), grid(rig, rig.CLIPS[c])] }); continue; }
    const g = c === "walk" ? game(side, side.CLIPS.walk) : c === "attack" ? game(side, side.CLIPS.attack) : c === "front" ? game(V.FRONT, V.FRONT.CLIPS.walk) : game(V.BACK, V.BACK.CLIPS.walk);
    const o = old[c], oc = o && (c === "attack" ? o.CLIPS.attack : o.CLIPS.walk);
    rows.push({ clip: cl, cells: [g, last(c), grid(rig, rig.CLIPS[c])] });
  }
  data.push({ hero: label, id: h, rows, notes: notes[h] || [] });
  // the hero's cutscene clips (concept/hero-rig-<hero>-cut.js): seen large, more frames, acting
  const cut = await tryImport(`concept/hero-rig-${h}-cut.js`), cutLast = await tryImport(`concept/hero-rig-${h}-cut-${q.prev || "v4"}.js`);
  if (cut) {
    const crows = [];
    for (const [c, cl] of CUT) {
      if (!cut.CLIPS[c]) continue;
      const gc = c === "walk16" ? side.CLIPS.walk : c === "idle" ? side.CLIPS.idle : null;
      const mid = cutLast && cutLast.CLIPS[c] ? [grid(cutLast, cutLast.CLIPS[c]), "What you saw last time"] : c === "walk16" ? [grid(rig, rig.CLIPS.walk), "Board version (8 frames)"] : c === "idle" && (rig.CLIPS.idle || rig.CLIPS.stand) ? [grid(rig, rig.CLIPS.idle || rig.CLIPS.stand), "Board version"] : [null, ""];
      crows.push({ clip: cl, mid: mid[1], cells: [gc ? game(side, gc) : null, mid[0], grid(cut, cut.CLIPS[c])] });
    }
    for (const c of Object.keys(cut.CLIPS)) if (!CUT.some(([k]) => k === c)) crows.push({ clip: c, cells: [null, cutLast && cutLast.CLIPS[c] ? grid(cutLast, cutLast.CLIPS[c]) : null, grid(cut, cut.CLIPS[c])] });
    data.push({ hero: label + ", for cutscenes", id: h + "-cut", cut: true, caps: [["In the game today", ""], ["", "old"], ["Cutscene version", "new"]], notes: notes[h + "-cut"] || [], rows: crows });
  }
}
const html = `<title>Hero animations on the game's skeleton</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="claude:search" content="Crownguard concept review page. Playing pixel-art animation loops for five heroes (Wren, Sir Aldric, Brother Osric, Captain Hale, Ysolde): standing, walking sideways, toward and away, attacking, both abilities each, and cutscene clips (smooth walk, long idle, greeting, talking, nodding, pointing), each beside the game today and what was seen last time. Speed and size controls.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Inter:wght@400;600&display=swap">
<style>
/* layout: one column of hero sections; each clip is a row of three stages on board grass, the new version widest in emphasis */
:root { color-scheme: dark; --bg: #20242c; --panel: #2a303b; --ink: #e8e4d8; --dim: #a3a79f; --gold: #f0b028; --bad: #d8705c; --grass: #82b256; --rule: #3a4252;
  --display: "Jersey 15", "Trebuchet MS", sans-serif; --body: Inter, system-ui, sans-serif; }
body { background: var(--bg); color: var(--ink); font: 15px/1.5 var(--body); padding-block: 24px 64px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
main { max-width: 1060px; margin: 0 auto; display: flex; flex-direction: column; gap: 28px; }
h1 { font: 44px/1 var(--display); margin: 0; letter-spacing: .01em; text-wrap: balance; }
h2 { font: 34px/1 var(--display); margin: 0; color: var(--gold); }
h3 { font: 600 13px/1.2 var(--body); letter-spacing: .08em; text-transform: uppercase; color: var(--dim); margin: 0; }
p { margin: 0; max-width: 68ch; }
.lede { display: flex; flex-direction: column; gap: 10px; }
.ask { background: var(--panel); border-left: 3px solid var(--gold); padding: 14px 16px; display: flex; flex-direction: column; gap: 6px; }
.ask ol { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; }
.bar { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; background: var(--bg); border-bottom: 1px solid var(--rule); padding-block: 10px; display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--bg); }
.seg { display: flex; gap: 4px; align-items: center; } .seg span { color: var(--dim); font-size: 13px; margin-right: 4px; }
button { font: 600 13px var(--body); color: var(--ink); background: var(--panel); border: 1px solid var(--rule); padding: 6px 10px; border-radius: 4px; cursor: pointer; }
#jump button.sub { font-weight: 400; color: var(--dim); }
button[aria-pressed="true"] { background: var(--gold); color: #20242c; border-color: var(--gold); }
button:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
section { display: flex; flex-direction: column; gap: 14px; border-top: 1px solid var(--rule); padding-top: 20px; scroll-margin-top: 120px; }
.row { display: flex; flex-direction: column; gap: 6px; }
.cells { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
figure { margin: 0; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.stage { background: var(--grass); height: var(--stage, 230px); display: flex; align-items: flex-end; justify-content: center; padding-bottom: 14px; overflow: hidden; }
.stage.none { background: var(--panel); align-items: center; padding: 0; color: var(--dim); font-size: 13px; }
canvas { image-rendering: pixelated; max-width: 100%; }
figcaption { font-size: 12.5px; color: var(--dim); } figcaption.new { color: var(--gold); font-weight: 600; } figcaption.old { color: var(--bad); }
.weak { color: var(--dim); font-size: 13.5px; } .weak b { color: var(--ink); }
@media (max-width: 560px) { h1 { font-size: 34px; } .stage { height: var(--stage-s, 150px); } }
</style>
<main>
<div class="lede">
<h3>Crownguard · hero style · concepts only, nothing in the game yet</h3>
<h1>All the animations, for all five heroes</h1>
<p>${(q.lede || "").replace(/</g, "&lt;")}</p>
<p>Each hero has two parts. <b>For the board</b>: standing, walking every way, the attack and both abilities, each row playing the game today, what you saw last time, and the new version. <b>For cutscenes</b>: smoother walks, a long standing loop, a greeting, talking, nodding and pointing, made to be seen large.</p>
</div>
<div class="ask"><h3>What I need from you</h3><ol>${(q.ask || "").split("|").filter(Boolean).map((a) => "<li>" + a.replace(/</g, "&lt;") + "</li>").join("")}</ol></div>
<div class="bar">
<div class="seg" id="zoom"><span>Size</span><button data-z="1">Game size</button><button data-z="2">2x</button><button data-z="3" aria-pressed="true">3x</button><button data-z="4">4x</button></div>
<div class="seg" id="speed"><span>Speed</span><button data-s="0.25">Quarter</button><button data-s="0.5">Half</button><button data-s="1" aria-pressed="true">Real</button></div>
<div class="seg"><button id="pause" aria-pressed="false">Pause</button><button id="step">Step one frame</button></div>
<div class="seg" id="jump"><span>Go to</span></div>
</div>
<div id="heroes"></div>
</main>
<script>
const DATA = ${JSON.stringify(data)};
const CAP = [["In the game today", ""], ["What you saw last time", "old"], ["New attempt", "new"]];
let Z = 3, SP = 1, paused = false, tick = 0; const players = [];
const root = document.getElementById("heroes"); root.style.display = "flex"; root.style.flexDirection = "column"; root.style.gap = "28px";
for (const H of DATA) {
  const sec = document.createElement("section"); sec.innerHTML = "<h2></h2>"; sec.firstChild.textContent = H.hero; sec.id = "h-" + H.id;
  { const b = document.createElement("button"); b.textContent = H.cut ? "cutscenes" : H.hero; b.className = H.cut ? "sub" : ""; b.addEventListener("click", () => sec.scrollIntoView({ behavior: "smooth" })); document.getElementById("jump").appendChild(b); }
  for (const R of H.rows) {
    const row = document.createElement("div"); row.className = "row"; row.innerHTML = "<h3></h3><div class='cells'></div>"; row.firstChild.textContent = R.clip;
    R.cells.forEach((c, i) => {
      const fig = document.createElement("figure"), st = document.createElement("div"); st.className = "stage" + (c ? "" : " none"); fig.appendChild(st);
      if (c) { const cv = document.createElement("canvas"), img = new Image(); img.src = c.src; st.appendChild(cv); players.push({ cv, img, c }); } else st.textContent = i === 0 ? "the game has no clip for this" : "new this time";
      const CP = H.caps || CAP, cap = document.createElement("figcaption"); cap.className = CP[i][1]; cap.textContent = (i === 1 && R.mid ? R.mid : c ? CP[i][0] : "") + (c ? " · " + c.n + " frames" : ""); fig.appendChild(cap);
      row.lastChild.appendChild(fig);
    });
    sec.appendChild(row);
  }
  if (H.notes.length) { const w = document.createElement("p"); w.className = "weak"; w.innerHTML = "<b>Weak spots I can see:</b> "; w.appendChild(document.createTextNode(H.notes.join(" · "))); sec.appendChild(w); }
  root.appendChild(sec);
}
const size = () => { let mh = 0; for (const p of players) { p.cv.width = p.c.w; p.cv.height = p.c.h; p.cv.style.width = p.c.w * Z + "px"; mh = Math.max(mh, p.c.h); } document.documentElement.style.setProperty("--stage", mh * Z + 30 + "px"); document.documentElement.style.setProperty("--stage-s", mh * Math.min(Z, 2) + 30 + "px"); };
const draw = (t) => { for (const p of players) { if (!p.img.complete) continue; const f = paused ? tick % p.c.n : Math.floor((t * SP) / (p.c.ms / p.c.n)) % p.c.n, g = p.cv.getContext("2d"); g.clearRect(0, 0, p.c.w, p.c.h); g.drawImage(p.img, f * p.c.w, 0, p.c.w, p.c.h, 0, 0, p.c.w, p.c.h); } };
let t0 = performance.now(), held = 0; const loop = (now) => { draw(paused ? held : now - t0); requestAnimationFrame(loop); };
const press = (id, attr, fn) => document.getElementById(id).addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; for (const x of b.parentNode.querySelectorAll("button")) x.setAttribute("aria-pressed", x === b); fn(Number(b.dataset[attr])); });
press("zoom", "z", (v) => { Z = v; size(); }); press("speed", "s", (v) => { SP = v; });
document.getElementById("pause").addEventListener("click", (e) => { paused = !paused; e.target.setAttribute("aria-pressed", paused); e.target.textContent = paused ? "Play" : "Pause"; if (paused) { held = performance.now() - t0; tick = 0; } else t0 = performance.now() - held; });
document.getElementById("step").addEventListener("click", () => { if (!paused) document.getElementById("pause").click(); tick++; });
size(); requestAnimationFrame(loop);
</script>`;
fs.mkdirSync(q.out.replace(/\/[^/]*$/, ""), { recursive: true }); fs.writeFileSync(q.out, html);
console.log(q.out, (html.length / 1024).toFixed(0) + " KB", data.map((d) => `${d.hero}: ${d.rows.length} rows`).join("; "));
