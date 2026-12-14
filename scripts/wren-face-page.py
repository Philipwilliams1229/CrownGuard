# Wren's hair options page: today + A-D, each walking toward us, away, and sideways, every loop playing.
# usage: python3 scripts/wren-face-page.py <out.html> [notes.json]  (renders: tags rigwrenv14, rigwrenface<a-d>)
import json, base64, sys, os
import pathlib; R = str(pathlib.Path(__file__).resolve().parent.parent / ".shots") + "/"
OPTS = [("rigwrenv14", "Today", ""), ("rigwrenfacea", "A. Today's face, remastered", ""), ("rigwrenfaceb", "B. A true profile", ""),
        ("rigwrenfacec", "C. A fuller three-quarter", ""), ("rigwrenfaced", "D. The determined huntress", "")]
notes = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}
CLIPS = [("idle", "Standing (with a blink)"), ("walk", "Walking sideways"), ("heart", "Heartseeker (the long draw)")]
data = []
for tag, name, sub in OPTS:
    if not os.path.exists(R + f"hs_{tag}_meta.json"): continue
    meta = json.load(open(R + f"hs_{tag}_meta.json"))["clips"]; cells = []
    for c, label in CLIPS:
        m = meta[c]; src = "data:image/png;base64," + base64.b64encode(open(R + f"hs_{tag}_{c}.png", "rb").read()).decode()
        cells.append({"label": label, "src": src, "w": m["w"], "h": m["h"], "n": m["n"], "ms": m["ms"]})
    data.append({"name": name, "sub": notes.get(tag, sub), "cells": cells})
html = """<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Wren's side face options</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Inter:wght@400;600&display=swap">
<style>
:root { color-scheme: dark; --bg:#20242c; --panel:#2a303b; --ink:#e8e4d8; --dim:#a3a79f; --gold:#f0b028; --grass:#82b256; --rule:#3a4252; }
body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.5 Inter, system-ui, sans-serif; padding:24px 16px 64px; }
main { max-width:1060px; margin:0 auto; display:flex; flex-direction:column; gap:24px; }
h1 { font:44px/1 "Jersey 15", sans-serif; margin:0; } h2 { font:30px/1 "Jersey 15", sans-serif; margin:0; color:var(--gold); }
.small { color:var(--dim); font-size:13px; text-transform:uppercase; letter-spacing:.08em; margin:0; }
.ask { background:var(--panel); border-left:3px solid var(--gold); padding:12px 18px; }
.bar { display:flex; flex-wrap:wrap; gap:8px 18px; align-items:center; border-bottom:1px solid var(--rule); padding-bottom:12px; position:sticky; top:0; background:var(--bg); z-index:2; padding-top:8px; }
.seg { display:flex; gap:4px; align-items:center; } .seg span { color:var(--dim); font-size:13px; margin-right:4px; }
button { font:600 13px Inter, sans-serif; background:var(--panel); color:var(--ink); border:1px solid var(--rule); border-radius:6px; padding:6px 10px; cursor:pointer; }
button[aria-pressed=true] { background:var(--gold); color:#20242c; border-color:var(--gold); }
section { display:flex; flex-direction:column; gap:10px; } .sub { color:var(--dim); margin:0; }
.cells { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:10px; }
figure { margin:0; display:flex; flex-direction:column; gap:4px; }
.stage { background:var(--grass); height:var(--h,230px); display:flex; align-items:flex-end; justify-content:center; padding-bottom:10px; overflow:hidden; border-radius:4px; }
canvas { image-rendering:pixelated; } figcaption { font-size:12.5px; color:var(--dim); }
@media (max-width:640px) { .cells { grid-template-columns:1fr; } h1 { font-size:34px; } }
</style>
<main>
<p class="small">Crownguard · hero style · concepts only, nothing in the game yet</p>
<h1>Wren's side face: four options</h1>
<p>Only her face in the side views changes; everything else is Wren as you approved her, with the long braid. Use 6x or 8x to see the faces; each option stands, walks and draws for Heartseeker, beside today's face at the top.</p>
<div class="ask"><b>What I need from you:</b> which side face (A, B, C or D), and anything to change on it.</div>
<div class="bar">
<div class="seg" id="zoom"><span>Size</span><button data-z="1">Game size</button><button data-z="2">2x</button><button data-z="3" aria-pressed="true">3x</button><button data-z="4">4x</button><button data-z="6">6x</button><button data-z="8">8x</button></div>
<div class="seg" id="speed"><span>Speed</span><button data-s="0.25">Quarter</button><button data-s="0.5">Half</button><button data-s="1" aria-pressed="true">Real</button></div>
<div class="seg"><button id="pause" aria-pressed="false">Pause</button><button id="step">Step one frame</button></div>
</div>
<div id="opts" style="display:flex;flex-direction:column;gap:28px"></div>
</main>
<script>
const DATA = %s;
let Z = 3, SP = 1, paused = false; const P = [];
const root = document.getElementById("opts");
for (const O of DATA) {
  const s = document.createElement("section"); const h = document.createElement("h2"); h.textContent = O.name; s.appendChild(h);
  if (O.sub) { const p = document.createElement("p"); p.className = "sub"; p.textContent = O.sub; s.appendChild(p); }
  const cells = document.createElement("div"); cells.className = "cells";
  for (const c of O.cells) {
    const f = document.createElement("figure"), st = document.createElement("div"); st.className = "stage";
    const cv = document.createElement("canvas"), img = new Image(); img.src = c.src; st.appendChild(cv); f.appendChild(st);
    const cap = document.createElement("figcaption"); cap.textContent = c.label + " · " + c.n + " frames"; f.appendChild(cap); cells.appendChild(f);
    P.push({ cv, img, c, f: 0, t: 0 });
  }
  s.appendChild(cells); root.appendChild(s);
}
const draw = (p) => { const { cv, img, c } = p; cv.width = c.w * Z; cv.height = c.h * Z; const x = cv.getContext("2d"); x.imageSmoothingEnabled = false; if (img.complete) x.drawImage(img, p.f * c.w, 0, c.w, c.h, 0, 0, c.w * Z, c.h * Z); };
const fit = () => document.querySelectorAll(".stage").forEach((s) => s.style.setProperty("--h", Math.max(80, 64 * Z + 30) + "px"));
let last = performance.now();
const tick = (now) => { const dt = now - last; last = now; for (const p of P) { if (!paused) { p.t += dt * SP; const per = p.c.ms / p.c.n; while (p.t >= per) { p.t -= per; p.f = (p.f + 1) %% p.c.n; } } draw(p); } requestAnimationFrame(tick); };
const seg = (id, key, set) => document.querySelectorAll("#" + id + " button").forEach((b) => b.addEventListener("click", () => { document.querySelectorAll("#" + id + " button").forEach((o) => o.setAttribute("aria-pressed", o === b)); set(+b.dataset[key]); fit(); }));
seg("zoom", "z", (v) => (Z = v)); seg("speed", "s", (v) => (SP = v));
document.getElementById("pause").addEventListener("click", (e) => { paused = !paused; e.target.setAttribute("aria-pressed", paused); e.target.textContent = paused ? "Play" : "Pause"; });
document.getElementById("step").addEventListener("click", () => { paused = true; const b = document.getElementById("pause"); b.setAttribute("aria-pressed", true); b.textContent = "Play"; for (const p of P) p.f = (p.f + 1) %% p.c.n; });
fit(); requestAnimationFrame(tick);
</script>""" % json.dumps(data)
open(sys.argv[1], "w").write(html); print(len(data), "options,", len(html), "bytes")
