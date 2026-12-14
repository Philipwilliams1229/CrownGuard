// Pictures the owner can DRAW ON (owner, 2026-12-14: "is there any way for you to present this in a way that i can
// draw on it? so i can give you direct pointers"). A page builder wraps each picture with `drawable(id, inner)` and
// adds DRAW_CSS to its <style> and DRAW_JS in a <script> at the end; publish with
// `capabilities: { db: {}, downloads: true }`.
//   - Draw: freehand (finger, Pencil, mouse; pointer events, touch-action none only while Draw is on), 4 colours, 2
//     widths, Undo, Clear; Note drops a numbered pin with a short text.
//   - Everything is kept in the PICTURE'S OWN coordinates (0..1 of its width / height), so it maps straight back to
//     map units through the picture's rect and survives zoom and screen size.
//   - "Send to Claude" writes one document a picture to the page's database, collection `drawings`, id = the picture's
//     id: { pic, strokes: [{ c, w, p: [x0, y0, x1, y1, ...] }], pins: [{ n, x, y, t }], note, at }. What was sent is
//     loaded again when the page opens (a copy also sits in the browser, in case sending fails).
//   - "Save picture" hands the marked-up image to the viewer (the `downloads` capability; hidden where it is absent).
// Reading it back: ArtifactData list `drawings` -> a JSON file -> `scripts/draw-readback.cjs` (renders the strokes over
// the real picture and prints them in map units). LOOK at that render before acting.
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// inner: the picture's own HTML (an <img>, or an <img> + overlay). opts.label: a short name shown on the bar.
export function drawable(id, inner, opts = {}) {
  return `<div class="dw" data-pic="${esc(id)}">
  <div class="dw-stage">${inner}<canvas class="dw-cv" aria-label="Drawing layer for ${esc(opts.label || id)}"></canvas></div>
  <div class="dw-bar">
    <button type="button" class="dw-on" id="dw-on-${esc(id)}" aria-pressed="false">Draw</button>
    <span class="dw-tools" hidden>
      <span class="dw-cols">${["#e5302a", "#ffd21f", "#ffffff", "#111111"].map((c, i) => `<button type="button" class="dw-col" data-c="${c}" aria-pressed="${i === 0}" aria-label="Colour ${i + 1}" style="--c:${c}"></button>`).join("")}</span>
      <button type="button" class="dw-w" data-w="1" aria-pressed="true">Thin</button><button type="button" class="dw-w" data-w="2.4" aria-pressed="false">Thick</button>
      <button type="button" class="dw-pin" aria-pressed="false">Note</button>
      <button type="button" class="dw-undo">Undo</button><button type="button" class="dw-clear">Clear</button>
    </span>
    <span class="dw-sp"></span>
    <button type="button" class="dw-save" hidden>Save picture</button>
    <button type="button" class="dw-send">Send to Claude</button>
    <span class="dw-state" role="status"></span>
  </div>
  <div class="dw-pins"></div>
  <textarea class="dw-note" id="dw-note-${esc(id)}" rows="2" placeholder="Anything to say about this picture (optional)"></textarea>
</div>`;
}

export const DRAW_HOWTO = "To point at something: press Draw under a picture and draw on it with a finger, a Pencil or the mouse. Note drops a numbered pin you can type against. Send to Claude saves it for me to read; Save picture gives you the marked-up image if you would rather paste it in chat.";

export const DRAW_CSS = `
.dw{display:flex;flex-direction:column;gap:8px}
.dw-stage{position:relative}
.dw-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;touch-action:auto}
.dw.on .dw-cv{pointer-events:auto;touch-action:none;cursor:crosshair}
.dw-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.dw-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.dw-sp{flex:1 1 8px}
.dw-bar button{font:600 13px var(--body,system-ui);color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:7px 11px;cursor:pointer;min-height:34px}
.dw-bar button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.dw-bar button[aria-pressed="true"]{border-color:var(--gold);color:var(--gold)}
.dw-bar .dw-col{width:30px;min-width:30px;padding:0;background:var(--c);border:2px solid var(--line)}
.dw-bar .dw-col[aria-pressed="true"]{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold)}
.dw-bar .dw-send{background:var(--gold);color:var(--bg);border-color:var(--gold)}
.dw-state{font-size:13px;color:var(--mute)}
.dw-pins{display:flex;flex-direction:column;gap:6px}
.dw-pins:empty{display:none}
.dw-pinrow{display:flex;gap:8px;align-items:center}
.dw-pinrow b{flex:none;width:24px;height:24px;border-radius:50%;background:#e5302a;color:#fff;font:700 13px system-ui;display:grid;place-items:center}
.dw-pinrow input,.dw-note{flex:1;font:15px var(--body,system-ui);color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:7px 9px;width:100%}
.dw-pinrow button{font:600 13px var(--body,system-ui);color:var(--mute);background:none;border:1px solid var(--line);border-radius:6px;padding:6px 9px;cursor:pointer}
`;

export const DRAW_JS = `
(() => {
  const DBP = (async () => { try { return await (window.claude && window.claude.use ? window.claude.use("db") : null); } catch (e) { return null; } })();
  const DLP = (async () => { try { return await (window.claude && window.claude.use ? window.claude.use("downloads") : null); } catch (e) { return null; } })();
  const r4 = (v) => Math.round(v * 1e4) / 1e4;
  const lsGet = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  for (const box of document.querySelectorAll(".dw")) {
    const id = box.dataset.pic, stage = box.querySelector(".dw-stage"), cv = box.querySelector(".dw-cv"), img = stage.querySelector("img");
    const q = (s) => box.querySelector(s), state = q(".dw-state"), pinsEl = q(".dw-pins"), note = q(".dw-note");
    const S = { strokes: [], pins: [], order: [], col: "#e5302a", w: 1, pin: false, on: false, cur: null, dirty: false };
    const mark = (t) => { state.textContent = t; };
    const changed = () => { S.dirty = true; mark("Not sent yet"); lsSet("dw:" + id, { strokes: S.strokes, pins: S.pins, note: note.value }); };
    // ---- painting: everything from the 0..1 model, at the canvas's own size ----
    const paint = (g, W, H, k) => {
      g.lineCap = "round"; g.lineJoin = "round";
      for (const s of S.strokes.concat(S.cur ? [S.cur] : [])) {
        const p = s.p; if (p.length < 2) continue;
        for (const pass of [0, 1]) {            // a dark casing first, so a line shows on snow and on forest alike
          g.strokeStyle = pass ? s.c : (s.c === "#111111" ? "#ffffff" : "#000000"); g.lineWidth = (pass ? s.w * 3 : s.w * 3 + 2.5) * k; g.globalAlpha = pass ? 1 : 0.55;
          g.beginPath(); g.moveTo(p[0] * W, p[1] * H);
          if (p.length === 2) g.lineTo(p[0] * W + 0.01, p[1] * H);
          for (let i = 2; i < p.length; i += 2) g.lineTo(p[i] * W, p[i + 1] * H);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
      for (const pn of S.pins) {
        const x = pn.x * W, y = pn.y * H, r = 12 * k;
        g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = "#e5302a"; g.fill(); g.lineWidth = 2.5 * k; g.strokeStyle = "#fff"; g.stroke();
        g.fillStyle = "#fff"; g.font = "700 " + Math.round(13 * k) + "px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(pn.n), x, y + 0.5 * k);
      }
    };
    const redraw = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), W = Math.max(1, Math.round(r.width * d)), H = Math.max(1, Math.round(r.height * d));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const g = cv.getContext("2d"); g.clearRect(0, 0, W, H); paint(g, W, H, d);
    };
    const pinRows = () => {
      pinsEl.textContent = "";
      for (const pn of S.pins) {
        const row = document.createElement("div"); row.className = "dw-pinrow";
        const b = document.createElement("b"); b.textContent = String(pn.n);
        const inp = document.createElement("input"); inp.type = "text"; inp.id = "dw-pin-" + id + "-" + pn.n; inp.maxLength = 300; inp.value = pn.t || ""; inp.placeholder = "What about this spot?"; inp.setAttribute("aria-label", "Note " + pn.n);
        inp.addEventListener("input", () => { pn.t = inp.value; changed(); });
        const x = document.createElement("button"); x.type = "button"; x.textContent = "Remove";
        x.addEventListener("click", () => { S.pins = S.pins.filter((o) => o !== pn); S.order = S.order.filter((o) => o !== pn); pinRows(); redraw(); changed(); });
        row.append(b, inp, x); pinsEl.append(row);
      }
    };
    const load = (d) => { if (!d) return; S.strokes = Array.isArray(d.strokes) ? d.strokes.filter((s) => s && Array.isArray(s.p)) : []; S.pins = Array.isArray(d.pins) ? d.pins.filter((p) => p && typeof p.x === "number") : []; S.order = S.strokes.concat(S.pins); note.value = typeof d.note === "string" ? d.note : ""; pinRows(); redraw(); };
    // ---- pointer drawing ----
    const at = (e) => { const r = cv.getBoundingClientRect(); return [r4(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))), r4(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)))]; };
    cv.addEventListener("pointerdown", (e) => {
      if (!S.on) return; e.preventDefault(); const [x, y] = at(e);
      if (S.pin) { const pn = { n: (S.pins.reduce((m, p) => Math.max(m, p.n), 0)) + 1, x, y, t: "" }; S.pins.push(pn); S.order.push(pn); pinRows(); redraw(); changed(); const f = document.getElementById("dw-pin-" + id + "-" + pn.n); if (f) f.focus(); return; }
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      S.cur = { c: S.col, w: S.w, p: [x, y] }; redraw();
    });
    cv.addEventListener("pointermove", (e) => {
      if (!S.cur) return; e.preventDefault(); const [x, y] = at(e), p = S.cur.p, n = p.length, r = cv.getBoundingClientRect();
      if (Math.hypot((x - p[n - 2]) * r.width, (y - p[n - 1]) * r.height) < 2.2) return;     // thin the line as it is drawn
      p.push(x, y); redraw();
    });
    const end = (e) => { if (!S.cur) return; if (S.cur.p.length > 4000) S.cur.p.length = 4000; S.strokes.push(S.cur); S.order.push(S.cur); S.cur = null; redraw(); changed(); };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    // ---- the bar ----
    const onBtn = q(".dw-on"), tools = q(".dw-tools"), pinBtn = q(".dw-pin");
    onBtn.addEventListener("click", () => { S.on = !S.on; box.classList.toggle("on", S.on); onBtn.setAttribute("aria-pressed", S.on); onBtn.textContent = S.on ? "Done drawing" : "Draw"; tools.hidden = !S.on; redraw(); });
    for (const b of box.querySelectorAll(".dw-col")) b.addEventListener("click", () => { S.col = b.dataset.c; S.pin = false; pinBtn.setAttribute("aria-pressed", false); for (const o of box.querySelectorAll(".dw-col")) o.setAttribute("aria-pressed", o === b); });
    for (const b of box.querySelectorAll(".dw-w")) b.addEventListener("click", () => { S.w = +b.dataset.w; for (const o of box.querySelectorAll(".dw-w")) o.setAttribute("aria-pressed", o === b); });
    pinBtn.addEventListener("click", () => { S.pin = !S.pin; pinBtn.setAttribute("aria-pressed", S.pin); });
    q(".dw-undo").addEventListener("click", () => { const o = S.order.pop(); if (!o) return; S.strokes = S.strokes.filter((s) => s !== o); S.pins = S.pins.filter((s) => s !== o); pinRows(); redraw(); changed(); });
    q(".dw-clear").addEventListener("click", () => { if (!S.order.length) return; S.strokes = []; S.pins = []; S.order = []; pinRows(); redraw(); changed(); });
    note.addEventListener("input", changed);
    const sendBtn = q(".dw-send");
    sendBtn.addEventListener("click", async () => {
      const db = await DBP; if (!db) { mark("Could not reach the page's storage here. Use Save picture and paste it in chat."); return; }
      sendBtn.disabled = true; mark("Sending...");
      try {
        await db.doc("drawings/" + id).set({ pic: id, strokes: S.strokes, pins: S.pins, note: note.value.slice(0, 4000), at: new Date().toISOString() });
        S.dirty = false; mark("Sent " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + ". Tell Claude you have drawn on the page.");
      } catch (err) { mark("Sending failed (" + String((err && err.code) || "error") + "). Use Save picture and paste it in chat."); }
      sendBtn.disabled = false;
    });
    const saveBtn = q(".dw-save");
    DLP.then((dl) => { if (!dl) return; saveBtn.hidden = false;
      saveBtn.addEventListener("click", async () => {
        try {
          const W = Math.min(2000, img.naturalWidth || 1200), H = Math.round(W * (img.naturalHeight || 800) / (img.naturalWidth || 1200)), c = document.createElement("canvas"); c.width = W; c.height = H;
          const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, W, H); paint(g, W, H, W / Math.max(1, cv.getBoundingClientRect().width));
          const blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.9));
          await dl.save({ filename: "crownguard-" + id + "-marked.jpg", data: blob }); mark("Picture saved.");
        } catch (err) { mark(err && err.code === "declined" ? "Not saved." : "Could not save the picture here."); }
      });
    });
    // ---- start: the browser's copy at once, then what was last sent (the newer of the two wins only if nothing is drawn yet) ----
    load(lsGet("dw:" + id));
    DBP.then(async (db) => { if (!db) return; try { const snap = await db.doc("drawings/" + id).get(); if (snap.exists && !S.dirty && !S.order.length) { load(snap.data()); mark("Showing what you sent before."); } else if (snap.exists && !S.dirty) mark("Showing what you drew before."); } catch (e) {} });
    if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(redraw)).observe(stage); else window.addEventListener("resize", redraw);
    img.addEventListener("load", redraw); redraw();
  }
})();
`;
