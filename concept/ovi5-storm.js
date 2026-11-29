// Iron overhaul, concept round 1, panel 5: THE STORM (Ironford under a full storm).
// Draws the LOOK only: darker wet stone, glossier paving, streams in spate, YELLOW lightning, YELLOW paralyze
// (foes, soldiers, struck halls) and a stroke landing in a puddle. Nothing under src/ is touched.
//
// How it works: the REAL engine and draw() run Ironford (storm, wet pinned at 1). The board is drawn three ways at
// the same instant (everything / no foes and soldiers / no foes, soldiers or halls) so the ground, the actors
// and each hall are separate pixels; the concept paints between them: wet grade and gloss on the ground,
// puddles under the actors, then the actors (jolted / tinted / outlined), then yellow light and bolts on top.
import { W, H, RES, WALL_W } from "/src/data/constants.js";
import { selectRealm } from "/src/data/maps.js";
import { selectFaction } from "/src/data/factions.js";
import { setWaveWindow } from "/src/data/waves.js";
import { TOTAL_LEN, posAt, angleAt, lanePos } from "/src/engine/path.js";
import { updateGame } from "/src/engine/update.js";
import { placeTower, upgradeTower, branchTower, buildableAt, startWave } from "/src/engine/actions.js";
import { draw } from "/src/render/draw.js";
import { setLevelWeather, weatherDef, segAt } from "/src/engine/weather.js";
import { setDay } from "/src/data/sun.js";
import { inRiver, underBridge, RIVERS } from "/src/data/terrain.js";

export const PW = W * RES, PH = H * RES;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const h2 = (a, b, s = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// the YELLOW (lemon, never fire's orange, never today's white-blue): white-hot, pale, lemon, deep, ink
export const Y = ["#fffdf0", "#fff58a", "#f6e03a", "#c9b01c", "#6e640e"];
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

// ---- three ideas, three dials ------------------------------------------------------------------------------
export const LOOK = {
  A: { name: "Mirror", tone: "#aab6c8", dark: 0.74, sheen: [176, 202, 232], gloss: "slab", amt: 0.5, silt: [92, 84, 60], siltA: 0.3, bolt: "glass", stun: "shock", foam: "broken", puddle: "glass", hall: "shock", arcs: false },
  B: { name: "Arcs", tone: "#8c9bbb", dark: 0.66, sheen: [150, 172, 214], gloss: "bead", amt: 0.34, silt: [74, 62, 44], siltA: 0.5, bolt: "fork", stun: "cage", foam: "broken", puddle: "plain", hall: "arcs", arcs: true },
  // C (pass 2): A's look with B's per-body arcs
  C: { name: "Mirror + arcs", tone: "#aab6c8", dark: 0.74, sheen: [176, 202, 232], gloss: "slab", amt: 0.5, silt: [74, 62, 44], siltA: 0.5, bolt: "glass", stun: "rim", foam: "broken", puddle: "glass", hall: "rim", arcs: true },
};

// ---- the scene: the real engine -----------------------------------------------------------------------------------
const TOWERS = "archer@0.2:3,knight@0.32:3,wizard@0.45:3,b,gunpowder@0.58:3,archer@0.7:3,wizard@0.82:2";
export const makeScene = ({ sun = "noon", secs = 11, towers = TOWERS, seed = 1 } = {}) => {
  setDay(sun);
  selectRealm("ironford"); selectFaction("iron"); setWaveWindow(null);
  setLevelWeather({ kind: "storm", strength: 1 });
  const DT = 1 / 60;
  const g = {
    run: { kills: 0, goldEarned: 0, towersBuilt: 0, leaks: 0 }, gold: 1e7, lives: 9999, wave: 6, phase: "build",
    towers: [], enemies: [], projectiles: [], effects: [], spawnQueue: [], spawnTimer: 0, speed: 1, paused: false,
    selectedId: null, buildMode: null, hover: null, time: 0, shake: 0, snapshot: null,
    cam: { zoom: 1, x: 0, y: 0 }, buildUntil: null, buildMenuOpen: false, victory: false, rush: false, bands: [], militiaCd: 0, freeplay: true,
  };
  for (const spec of towers.split(",").reduce((acc, p) => (p.includes("@") ? acc.push([p]) : acc[acc.length - 1].push(p), acc), [])) {
    const [head, br] = spec, [kd, rest] = head.split("@"), [at, lv] = rest.split(":").map(Number);
    const d0 = at * TOTAL_LEN, [rx, ry] = posAt(d0), a = angleAt(d0);
    let spot = null;
    for (let r = 50; r < 130 && !spot; r += 3) for (const s of [1, -1]) {
      const x = rx + Math.cos(a + Math.PI / 2) * r * s, y = ry + Math.sin(a + Math.PI / 2) * r * s;
      if (buildableAt(g, x, y, kd)) { spot = [x, y]; break; }
    }
    if (!spot) continue;
    placeTower(g, kd, spot[0], spot[1]);
    const t = g.towers[g.towers.length - 1];
    for (let l = 1; l < (lv || 1); l++) upgradeTower(g, t);
    if (br) branchTower(g, t, br);
    t.readyAt = 0; t.raised = null;
  }
  for (let i = 0; i < 30; i++) updateGame(g, DT);
  const def = weatherDef(), w = g.weather;
  let s, t = 0;
  do { s = segAt(w, def, t); t = s.t1; } while (s.ph !== "squall" && t < 5000);
  w.clock = Math.max(0, s.t0 + 2);
  updateGame(g, DT);
  const pin = () => { if (g.weather) { g.weather.k = 1; g.weather.wet = 1; } };
  startWave(g);
  for (let el = 0; el < secs; el += DT) { pin(); updateGame(g, DT); g.lives = 9999; if (g.phase !== "combat") startWave(g); }
  pin(); g.shake = 0;
  return { g, pin, sun };
};

// draw the board; `hide` = what to leave out ("foes" = foes and soldiers, "halls" = every hall, or a hall object)
const cvDraw = mk(PW, PH);
export const shoot = (g, hide = []) => {
  const sv = { e: g.enemies, b: g.bands, t: g.towers };
  const sv2 = g.towers.map((t) => t.units);
  if (hide.includes("foes")) { g.enemies = []; g.bands = []; for (const t of g.towers) if (t.units) t.units = []; }
  if (hide.includes("halls")) g.towers = [];
  const one = hide.find((h) => typeof h === "object");
  if (one) g.towers = g.towers.filter((t) => t !== one);
  g.shake = 0;
  draw(g, cvDraw, { current: null });
  g.enemies = sv.e; g.bands = sv.b; g.towers = sv.t; g.towers.forEach((t, i) => { if (sv2[i] !== undefined) t.units = sv2[i]; });
  const o = mk(PW, PH); o.getContext("2d").drawImage(cvDraw, 0, 0);
  return o;
};
const px = (c) => c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
// pixels that differ between two renders (>thr summed channels) -> a layer of b's pixels where it differs
const diffLayer = (full, base, thr = 36) => {
  const a = px(full), b = px(base), out = new ImageData(PW, PH), mask = new Uint8Array(PW * PH);
  for (let i = 0, n = PW * PH; i < n; i++) {
    const j = i * 4, d = Math.abs(a.data[j] - b.data[j]) + Math.abs(a.data[j + 1] - b.data[j + 1]) + Math.abs(a.data[j + 2] - b.data[j + 2]);
    if (d > thr) { mask[i] = 1; out.data[j] = a.data[j]; out.data[j + 1] = a.data[j + 1]; out.data[j + 2] = a.data[j + 2]; out.data[j + 3] = 255; }
  }
  const cv = mk(PW, PH); cv.getContext("2d").putImageData(out, 0, 0);
  return { cv, mask };
};
const bboxOf = (mask, x0, y0, x1, y1) => {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(PW - 1, x1 | 0); y1 = Math.min(PH - 1, y1 | 0);
  let a = 1e9, b = 1e9, c = -1, d = -1;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (mask[y * PW + x]) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
  return c < 0 ? null : { x: a, y: b, w: c - a + 1, h: d - b + 1 };
};

// ---- masks (once per scene) ------------------------------------------------------------------------------------------------
const roadMask = () => {
  const c = mk(PW, PH), o = c.getContext("2d");
  o.fillStyle = "#000"; o.fillRect(0, 0, PW, PH);
  o.strokeStyle = "#fff"; o.lineWidth = 40 * RES; o.lineJoin = "round"; o.lineCap = "butt";
  o.beginPath();
  for (let d = 0; d <= TOTAL_LEN; d += 4) { const [x, y] = posAt(d); d ? o.lineTo(x * RES, y * RES) : o.moveTo(x * RES, y * RES); }
  o.stroke();
  const D = px(c).data, m = new Uint8Array(PW * PH);
  for (let i = 0; i < PW * PH; i++) m[i] = D[i * 4] > 128 ? 1 : 0;
  for (let y = 0; y < PH - 1; y += 2) for (let x = 0; x < PW - 1; x += 2) if (m[y * PW + x] && underBridge(x / RES, y / RES, 26)) m[y * PW + x] = m[y * PW + x + 1] = m[(y + 1) * PW + x] = m[(y + 1) * PW + x + 1] = 0;   // decks keep their own stone
  return m;
};
const riverMask = () => {
  const m = new Uint8Array(PW * PH);
  for (let y = 0; y < PH; y += 2) for (let x = 0; x < PW - 2; x += 2) {
    const ux = x / RES, uy = y / RES;
    if (inRiver(ux, uy, -2) && !underBridge(ux, uy, 8)) { m[y * PW + x] = m[y * PW + x + 1] = 1; if (y + 1 < PH) m[(y + 1) * PW + x] = m[(y + 1) * PW + x + 1] = 1; }
  }
  const bank = new Uint8Array(PW * PH);
  for (let y = 8; y < PH - 8; y++) for (let x = 8; x < PW - 8; x++) {
    const i = y * PW + x; if (m[i]) continue;
    if (m[i - 4] || m[i + 4] || m[i - 4 * PW] || m[i + 4 * PW]) bank[i] = 1;
    else if (m[i - 8] || m[i + 8] || m[i - 8 * PW] || m[i + 8 * PW]) bank[i] = 2;
  }
  const edge = [];
  for (let y = 3; y < PH - 3; y++) for (let x = 3; x < PW - 3; x++) {
    const i = y * PW + x;
    if (m[i] && (!m[i - 3] || !m[i + 3] || !m[i - 3 * PW] || !m[i + 3 * PW])) edge.push(x, y);
  }
  // each river's centre line (for foam dashes), flow top to bottom as the board runs
  const lines = RIVERS.map((rv) => {
    const P = [];
    for (const s of rv.segs) { const n = Math.max(1, Math.round(s.len / 3)), tx = (s.x2 - s.x1) / s.len, ty = (s.y2 - s.y1) / s.len; for (let q = 0; q < n; q++) P.push([(s.x1 + (s.x2 - s.x1) * q / n) * RES, (s.y1 + (s.y2 - s.y1) * q / n) * RES, tx, ty]); }
    return { P, hw: ((rv.w || 30) / 2) * RES };
  });
  return { m, bank, edge, lines };
};

// ---- the wet grade of the ground ------------------------------------------------------------------------------------------
// gloss(ground, masks, opt): darker stone, a mirror sheen on the paving (a different idea per option), the river in spate
const mixW = (hex, w) => rgb(hex).map((v) => v + (255 - v) * w);
const gloss = (ground, K, o, warm = 0) => {
  const im = px(ground), D = im.data, tn = mixW(o.tone, warm), sh = o.sheen, sl = rgb("#6a6a5a");
  const wallX = Math.ceil((W - WALL_W) * RES);
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x, j = i * 4;
    let r = D[j], g = D[j + 1], b = D[j + 2];
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    // the whole board takes the storm's tone
    if (K.hall && K.hall[i]) { r *= 0.93; g *= 0.93; b *= 0.95; D[j] = r; D[j + 1] = g; D[j + 2] = b; continue; }   // halls keep their own colours
    if (!K.river.m[i]) { r = r * tn[0] / 255; g = g * tn[1] / 255; b = b * tn[2] / 255; } else { r *= 0.9; g *= 0.94; b *= 1; }
    if (K.river.m[i]) {
      const lum = (r + g + b) / 765, a = o.siltA * (0.75 + 0.5 * h2(x >> 2, y >> 4, 5)) * (0.6 + 0.4 * clamp(lum / 0.3));
      r += (o.silt[0] - r) * a; g += (o.silt[1] - g) * a; b += (o.silt[2] - b) * a;
      if ((!K.river.m[i - 4] || !K.river.m[i - 8] || !K.river.m[i - 12]) && bay(x, y) < 0.5) { r += (127 - r) * 0.35; g += (140 - g) * 0.35; b += (148 - b) * 0.35; }   // a dithered sky sheen down the west third
    } else if (K.river.bank[i] && !K.road[i]) {   // the flood has crept over the bank: wet mud, ragged
      const bb = K.river.bank[i], th = bb === 1 ? 1.1 : 0.35;   // the brown water laps over the bank: solid at the edge, ragged beyond
      if (bay(x, y) < th) { const a = bb === 1 ? 0.5 : 0.32; r += (o.silt[0] * 0.85 - r) * a; g += (o.silt[1] * 0.85 - g) * a; b += (o.silt[2] * 0.85 - b) * a; }
    } else if (K.road[i] && sat < 46) {
      r *= o.dark; g *= o.dark; b *= o.dark;
      let s = 0;
      if (o.gloss === "slab") {          // each flag a mirror: a bright stripe on its upper edge, flags differ
        const row = Math.floor(y / 12), xs = x + (row & 1) * 11, cx = Math.floor(xs / 22), yy = (y % 12) - Math.floor(h2(cx, row, 10) * 5), xi = xs % 22;
        const gl = h2(cx, row, 9) < 0.55 ? 0 : 0.35 + 0.65 * h2(cx, row, 11), run = 10 + h2(cx, row, 12) * 10;
        s = gl * (xi < run ? (yy >= 0 && yy < 2 ? 1 : yy === 2 ? 0.5 : 0) : 0);
      } else if (o.gloss === "bead") {   // dark and rough with beaded glints, and a faint wide sheet
        const hv = h2(x, y, 3);
        s = (hv > 0.978 ? 1.2 : 0) + 0.18 * (0.5 + 0.5 * Math.sin((x * 0.045) + y * 0.11));
      } else {                           // long diagonal reflections of the cloud edge
        const q = ((x * 0.5 + y * 1.0) % 84 + 84) % 84;
        s = q < 12 ? 1 - Math.abs(q - 6) / 8 : q < 17 ? 0.25 : 0;
        s *= 0.5 + 0.5 * h2(x >> 4, y >> 4, 4);
      }
      s *= o.amt;
      r += (sh[0] - r) * s; g += (sh[1] - g) * s; b += (sh[2] - b) * s;
    } else if (x >= wallX) {             // the castle wall: dark, with runoff streaks
      r *= 0.82; g *= 0.82; b *= 0.84;
      const col = x >> 1, st = h2(col, 1, 31);
      if (st < 0.16 && ((y + st * 400) % 200) < 70 + st * 300) { r *= 0.86; g *= 0.88; b *= 0.92; if ((y & 7) === 0) { r += 24; g += 30; b += 40; } }
    }
    D[j] = clamp(r, 0, 255); D[j + 1] = clamp(g, 0, 255); D[j + 2] = clamp(b, 0, 255);
  }
  const out = mk(PW, PH); out.getContext("2d").putImageData(im, 0, 0);
  return out;
};
// the actors take the same tone (and a touch of the wet), alpha kept
const tonedLayer = (layer, o, warm = 0) => {
  const t = mk(PW, PH), c = t.getContext("2d"), tn = mixW(o.tone, warm);
  c.drawImage(layer, 0, 0);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = `rgb(${Math.min(255, tn[0] + 20)},${Math.min(255, tn[1] + 20)},${Math.min(255, tn[2] + 20)})`; c.fillRect(0, 0, PW, PH);
  c.globalCompositeOperation = "destination-in"; c.drawImage(layer, 0, 0);
  return t;
};

// ---- the prepared scene: layers, masks, targets -----------------------------------------------------------------------------
export const prepare = (S, ev = []) => {
  const { g } = S;
  const full = shoot(g), bare = shoot(g, ["foes"]), ground0 = shoot(g, ["foes", "halls"]);
  const act = diffLayer(full, bare), hall = diffLayer(bare, ground0);
  const K = { road: roadMask(), river: riverMask() };
  const P = { sun: S.sun, g, full, bare, ground0, act, hall, K, events: ev, o: {}, targets: [], halls: [] };
  // foe targets: bbox of each foe's pixels near its feet
  const tms = g.time * 1000;
  const tgt = (e) => {
    const sz = e.size || 16, fx = e.x * RES, fy = (e.y + sz * 0.55) * RES, hw = Math.max(10, sz * RES * 0.55);
    const b = bboxOf(act.mask, fx - hw, fy - sz * RES * 2.0, fx + hw, fy + 4);
    return b && { e, fx, fy, b, hw };
  };
  P.tgt = tgt;
  K.hall = hall.mask;
  P.tms = tms;
  return P;
};
export const grade = (P, key) => {
  if (P.o[key]) return P.o[key];
  const o = LOOK[key];
  const warm = P.sun === "noon" ? 0 : 0.5;
  const halls = gloss(P.bare, P.K, o, warm), hd = px(halls), ho = new ImageData(PW, PH), m = P.hall.mask;
  for (let i = 0; i < PW * PH; i++) if (m[i]) { const j = i * 4; ho.data[j] = hd.data[j]; ho.data[j + 1] = hd.data[j + 1]; ho.data[j + 2] = hd.data[j + 2]; ho.data[j + 3] = 255; }
  const hallsOnly = mk(PW, PH); hallsOnly.getContext("2d").putImageData(ho, 0, 0);
  P.o[key] = { ground: gloss(P.ground0, P.K, o, warm), halls, hallsOnly, actors: tonedLayer(P.act.cv, o, warm) };
  // `halls` = the ground + the standing halls, graded alike (halls are wet stone too)
  return P.o[key];
};

// ---- small painters ---------------------------------------------------------------------------------------------------------
const dot = (c, x, y, col, a = 1, w = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, w); c.globalAlpha = 1; };
const seg = (c, x0, y0, x1, y1, w, col, a = 1) => {
  c.globalAlpha = a; c.fillStyle = col;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) | 0, o = (w / 2) | 0;
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n) - o, Math.round(y0 + (y1 - y0) * i / n) - o, w, w);
  c.globalAlpha = 1;
};
const poly = (c, pts, layers, taper = 0.55) => { for (const [w, col, a] of layers) for (let i = 1; i < pts.length; i++) seg(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], Math.max(1, Math.round(w * (1 - taper * (i / pts.length)))), col, a); };
const boltPts = (x0, y0, x1, y1, seed, jit, step, mode) => {
  const pts = [[x0, y0]], L = Math.hypot(x1 - x0, y1 - y0);
  let t = 0, i = 0;
  while (t < 1) {
    i++;
    const run = step * (0.35 + 1.5 * h2(i, seed, 8) ** 1.4);       // long strides and short kinks
    t = Math.min(1, t + run / L);
    const last = t >= 1, amp = jit * (0.4 + 1.2 * h2(i, seed, 9));
    let x = x0 + (x1 - x0) * t + (last ? 0 : (h2(i, seed, 1) - 0.5) * 2 * amp), y = y0 + (y1 - y0) * t + (last ? 0 : (h2(i, seed, 2) - 0.5) * amp * 0.5);
    if (mode === "step") { x = Math.round(x / 6) * 6; y = Math.round(y / 6) * 6; if (last) { x = x1; y = y1; } }
    pts.push([x, y]);
  }
  if (mode === "step") { const q = [pts[0]]; for (let k = 1; k < pts.length; k++) { const a = q[q.length - 1], b = pts[k]; if (a[0] !== b[0] && a[1] !== b[1]) q.push([b[0], a[1]]); q.push(b); } return q; }
  return pts;
};
// a bolt from above the board down to (bx, by); amt 0..1 thickness flicker
const BOLT_LAYERS = {
  glass: [[9, Y[2], 0.2], [5, Y[2], 0.62], [3, Y[1], 1], [1, Y[0], 1]],
  fork: [[5, Y[3], 0.3], [3, Y[2], 0.95], [1, Y[0], 1]],
  step: [[5, Y[4], 1], [3, Y[2], 1], [1, Y[0], 1]],
};
export const drawBolt = (c, o, bx, by, seed, amt = 1, from = null) => {
  const mode = o.bolt === "step" ? "step" : "free", L = BOLT_LAYERS[o.bolt].map(([w, col, a]) => [amt < 0.6 ? Math.max(1, w - 2) : w, col, a]);
  const sx = from ? from[0] : bx + 44 + h2(seed, 1) * 40, sy = from ? from[1] : -6;
  const jit = o.bolt === "fork" ? 22 : o.bolt === "step" ? 18 : 15;
  const pts = boltPts(sx, sy, bx, by, seed, jit, o.bolt === "step" ? 22 : 17, mode);
  poly(c, pts, L);
  const nb = o.bolt === "fork" ? 4 : o.bolt === "glass" ? 2 : 2;
  for (let k = 0; k < nb; k++) {
    const i = 2 + Math.floor(h2(k, seed, 3) * (pts.length - 4)), [x, y] = pts[i], dir = h2(k, seed, 4) < 0.5 ? -1 : 1;
    const len = (o.bolt === "fork" ? 60 : 44) * (0.7 + h2(k, seed, 5) * 0.6);
    const bp = boltPts(x, y, x + dir * len * 0.6, y + len * 0.8, seed + k * 7, 10, 12, mode);
    poly(c, bp, L.map(([w, col, a]) => [Math.max(1, w - 2), col, a]), 0.8);
    if (o.bolt === "fork" && k < 2) { const j = Math.floor(bp.length / 2), bp2 = boltPts(bp[j][0], bp[j][1], bp[j][0] + dir * 24, bp[j][1] + 30, seed + k * 13, 6, 9, mode); poly(c, bp2, [[1, Y[1], 1]]); }
  }
  return pts;
};
// a flattened stepped ring on the ground
const ring = (c, x, y, rx, ry, col, a, step = 1, dash = 0) => {
  const n = Math.max(24, Math.round(rx * 3));
  c.globalAlpha = a; c.fillStyle = col;
  for (let i = 0; i < n; i++) { if (dash && (i % dash) > dash / 2) continue; const t = (i / n) * Math.PI * 2; c.fillRect(Math.round(x + Math.cos(t) * rx), Math.round(y + Math.sin(t) * ry), step, step); }
  c.globalAlpha = 1;
};
// Bayer-dithered lit ellipse (lit 0..1): white-hot middle to lemon rim
const blob = (seed) => (a) => 1 + 0.17 * Math.sin(2 * a + seed) + 0.1 * Math.sin(4 * a + seed * 2.3) + 0.06 * Math.sin(7 * a + seed * 1.7);
const litEllipse = (c, x, y, rx, ry, lit, hot = true, a = 1, shape = null) => {
  c.globalAlpha = a;
  const R = shape ? 1.3 : 1;
  for (let yy = -ry * R; yy <= ry * R; yy++) for (let xx = -rx * R; xx <= rx * R; xx++) {
    let d = (xx / rx) ** 2 + (yy / ry) ** 2; if (shape) d /= shape(Math.atan2(yy / ry, xx / rx)) ** 2; if (d > 1) continue;
    const t = lit * (shape ? 0.66 - 0.4 * d : 1.15 - 0.55 * d);
    if (bay(xx + 100, yy + 100) >= t) continue;
    c.fillStyle = hot ? (d < (shape ? 0.06 : 0.18) ? Y[0] : d < (shape ? 0.3 : 0.5) ? Y[1] : Y[2]) : Y[2];
    c.fillRect(Math.round(x + xx), Math.round(y + yy), 1, 1);
  }
  c.globalAlpha = 1;
};
// rain rings in a puddle, periodic over F frames
const rainRings = (c, x, y, rx, ry, f, F, seed) => {
  for (let k = 0; k < 6; k++) {
    const per = F / 2, ph = (f / per + h2(k, seed, 1)) % 1, ox = (h2(k, seed, 2) - 0.5) * 1.5 * rx, oy = (h2(k, seed, 3) - 0.5) * 1.5 * ry;
    if ((ox / rx) ** 2 + (oy / ry) ** 2 > 0.7) continue;
    ring(c, x + ox, y + oy, 2 + ph * 7, 1 + ph * 3.5, "#c6d6ea", 0.55 * (1 - ph), 1);
  }
};

// ---- the rain I add (periodic: every drop repeats over the loop) --------------------------------------------------------------
const rain = (c, f, F, x0, y0, w, h, n = 700) => {
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  for (let i = 0; i < n; i++) {
    const cyc = [6, 8, 12, 24][i & 3], ox = h2(i, 1, 40) * PW, oy = h2(i, 2, 40) * PH - 60, u = ((f + h2(i, 3, 40) * cyc) % cyc) / cyc;
    const x = ox - 40 * u, y = oy + 128 * u;
    if (x < x0 - 8 || x > x0 + w + 8 || y < y0 - 8 || y > y0 + h + 8) continue;
    c.fillStyle = "#cfdcec"; c.globalAlpha = 0.22 + 0.3 * h2(i, 4, 40);
    c.fillRect(Math.round(x), Math.round(y), 1, 3); c.fillRect(Math.round(x) - 1, Math.round(y) + 3, 1, 3);
  }
  c.restore(); c.globalAlpha = 1;
};

// ---- the river in spate: foam, per option ------------------------------------------------------------------------------------------
const spate = (c, K, o, f, F) => {
  // a 1-px wet bank line, foam as broken runs on the OUTER bends only, and 40 short streaks racing down the water
  const E = K.river.edge;
  c.fillStyle = "#2e2a22"; c.globalAlpha = 0.6;
  for (let i = 0; i < E.length; i += 2) c.fillRect(E[i], E[i + 1], 1, 1);
  c.globalAlpha = 1;
  const inR = (X, Y0) => X > 0 && Y0 > 0 && X < PW && Y0 < PH && K.river.m[(Y0 | 0) * PW + (X | 0)];
  for (let ri = 0; ri < K.river.lines.length; ri++) {
    const { P, hw } = K.river.lines[ri], n = P.length, u = f / F;
    for (let j = 4; j < n - 4; j += 3) {
      const a = P[j - 4], b2 = P[j + 4], cross = a[2] * b2[3] - a[3] * b2[2];
      if (Math.abs(cross) < 0.12 || h2(j, f >> 1, 83) > 0.6) continue;           // straight water has no foam
      const side = -Math.sign(cross) * hw * 0.92, len = 3 + Math.floor(h2(j, ri, 84) * 4), q0 = P[j];
      for (let q = 0; q < len; q++) { const X = q0[0] - q0[3] * side + q0[2] * q, Y0 = q0[1] + q0[2] * side + q0[3] * q; if (inR(X, Y0)) dot(c, X, Y0, "#cfc8ae", 0.6, 1); }
    }
    for (let k = 0; k < 40; k++) {
      const D = n / 8, idx = (h2(k, ri, 80) * n + u * D * (1 + (k & 1))) % n, i0 = Math.floor(idx), a = P[i0], bb = P[(i0 + 1) % n], fr = idx - i0;
      const lat = (h2(k, ri, 81) - 0.5) * 1.5 * hw, x = a[0] + (bb[0] - a[0]) * fr - a[3] * lat, y = a[1] + (bb[1] - a[1]) * fr + a[2] * lat;
      const len = 6 + (k % 5);
      for (let q = 0; q < len; q++) { const X = x + a[2] * q, Y0 = y + a[3] * q; if (inR(X, Y0)) dot(c, X, Y0, q === 0 ? "#f4eedb" : "#8a8468", q === 0 ? 0.9 : 0.5, 1); }
    }
  }
};

// ---- timeline for one event (frame f of F; the stroke lands on `at`) ---------------------------------------------------------------
export const tl = (f, at = 3) => {
  const d = f - at;
  const bolt = d === 0 ? 1 : d === 1 ? 1 : d === 2 ? 0 : d === 3 ? 0.55 : 0;
  const flash = [0.5, 0.26, 0.08, 0.2, 0.06][d] ?? 0;
  const stun = d < 1 ? 0 : f < 19 ? 1 : f < 23 ? ((f & 1) ? 0.45 : 1) : 0;
  const jolt = d >= 0 && d <= 5 ? 1 - d / 6 : 0;
  const age = d < 0 ? -1 : d;
  return { d, bolt, flash, stun, jolt, age };
};

// ---- TODAY's tower shock (weatherfx.js hallShocks) in yellow: a static glow at the base and 2-4 short jagged arcs
// that jump to a new place every ~45 ms (one in four frames skipped), each in three layers (deep, pale, white) with a mote at the end.
// the silhouette's outer edge pixels inside a box (cached per mask and box)
const EDGE = new WeakMap();
const edgeOf = (mask, b) => {
  let m = EDGE.get(mask); if (!m) EDGE.set(mask, m = new Map());
  const key = `${b.x}|${b.y}|${b.w}|${b.h}`; let L = m.get(key); if (L) return L;
  L = [];
  const x0 = Math.max(1, b.x - 1), x1 = Math.min(PW - 2, b.x + b.w + 1), y0 = Math.max(1, b.y + Math.floor(b.h * 0.15)), y1 = Math.min(PH - 2, b.y + b.h + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * PW + x;
    if (mask[i] && (!mask[i - 1] || !mask[i + 1] || !mask[i - PW] || !mask[i + PW])) L.push([x, y]);
  }
  m.set(key, L); return L;
};
// round 6 (owner: "make the arcs paths smaller ... like lower case c ... the paralyze effect from Pokemon sapphire"):
// the WHOLE outer edge (top included), each pixel with its outward normal, sorted by angle round the box centre (cached)
const RING = new WeakMap();
const edgeRing = (mask, b, cut = 0) => {
  let m = RING.get(mask); if (!m) RING.set(mask, m = new Map());
  const key = `${b.x}|${b.y}|${b.w}|${b.h}|${cut}`; let L = m.get(key); if (L) return L;
  L = [];
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const x0 = Math.max(1, b.x - 1), x1 = Math.min(PW - 2, b.x + b.w + 1), y0 = Math.max(1, b.y - 1), y1 = Math.min(PH - 2, Math.round(b.y + b.h * (1 - cut)) + 1);
  // the body's own pieces only: loose bits in the mask (stones at a hall's foot, a dropped prop) under a fifth of the biggest piece are left out
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, comp = new Int32Array(bw * bh), sizes = [0];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const j = (y - y0) * bw + (x - x0); if (comp[j] || !mask[y * PW + x]) continue;
    const id = sizes.length, st = [j]; comp[j] = id; let n = 0;
    while (st.length) { const q = st.pop(); n++; const qx = q % bw, qy = (q - qx) / bw;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = qx + dx, Yq = qy + dy; if (X < 0 || Yq < 0 || X >= bw || Yq >= bh) continue; const r = Yq * bw + X; if (!comp[r] && mask[(Yq + y0) * PW + X + x0]) { comp[r] = id; st.push(r); } } }
    sizes.push(n);
  }
  let yEnd = y1;
  if (cut > 0) {   // a hall: drop thin rows below its base (foot stones, props) so sparks keep to the building
    const cnt = []; for (let y = y0; y <= y1; y++) { let n = 0; for (let x = x0; x <= x1; x++) if (mask[y * PW + x]) n++; cnt.push(n); }
    const mx = Math.max(...cnt); while (yEnd > y0 && cnt[yEnd - y0] < mx * 0.7) yEnd--;
  }
  let yTop = y0;   // a health bar or pips above the head: skip down past the last empty row in the box's top 40%
  for (let y = y0; y <= y0 + (y1 - y0) * 0.4; y++) { let n = 0; for (let x = x0; x <= x1; x++) if (mask[y * PW + x]) n++; if (!n) yTop = y + 1; }
  const big = Math.max(...sizes) * 0.4, keep = (x, y) => y >= yTop && y <= yEnd && sizes[comp[(y - y0) * bw + (x - x0)]] >= big;
  // the OUTER outline only (no door holes, no window gaps): the first and last solid pixel of every row and column
  const on = new Set();
  for (let y = y0; y <= y1; y++) { let a = -1, z = -1; for (let x = x0; x <= x1; x++) if (mask[y * PW + x] && keep(x, y)) { if (a < 0) a = x; z = x; } if (a >= 0) { on.add(y * PW + a); on.add(y * PW + z); } }
  for (let x = x0; x <= x1; x++) { let a = -1, z = -1; for (let y = y0; y <= y1; y++) if (mask[y * PW + x] && keep(x, y)) { if (a < 0) a = y; z = y; } if (a >= 0) { on.add(a * PW + x); if (cut === 0) on.add(z * PW + x); } }
  for (const i of on) {
    const x = i % PW, y = (i - x) / PW;
    let nx = 0, ny = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && !mask[i + dy * PW + dx]) { nx += dx; ny += dy; }
    const ox = x - cx, oy = (y - cy) * (b.w / Math.max(1, b.h)), ol = Math.hypot(ox, oy) || 1, nl = Math.hypot(nx, ny) || 1;
    nx = nx / nl * 0.6 + ox / ol * 0.4; ny = ny / nl * 0.6 + oy / ol * 0.4;
    const l = Math.hypot(nx, ny) || 1;
    if (ny / l > (cut > 0 ? 0.3 : 0.6)) continue;   // a hall's underside (and a figure's soles) stand on the ground: sparks keep to walls, sides and top
    L.push([x, y, nx / l, ny / l, Math.atan2(oy, ox)]);
  }
  L.sort((p, q) => p[4] - q[4]);
  // the body's FACE for sparks crawling over it: pixels two clear of every hole and edge (no doors, windows, gaps)
  const R = cut > 0 ? 2 : 1;   // a hall's face keeps 2 px off every hole; a small figure only 1, or it has no face left
  const solid = (x, y) => { for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (!mask[(y + dy) * PW + x + dx]) return false; return true; };
  L.inner = [];
  for (let y = Math.max(yTop, y0 + 2); y <= Math.min(yEnd, y1) - 2; y += cut > 0 ? 2 : 1) for (let x = x0 + 2; x <= x1 - 2; x += cut > 0 ? 2 : 1) if (mask[y * PW + x] && keep(x, y) && solid(x, y)) L.inner.push([x, y]);
  L.solid = solid;
  m.set(key, L); return L;
};
// the edge pixel nearest an angle (the ring is sorted by angle round the box centre, squared up), so sparks share the
// outline by direction, not by pixel count (a busy base would otherwise take most of them)
const atAngle = (E, th) => { let lo = 0, hi = E.length - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (E[md][4] < th) lo = md + 1; else hi = md; } return E[lo]; };
// the paralyze crackle: n small hooked sparks, each a lowercase c 4-7 px across that leaves the silhouette and curls back
// onto it (its gap faces the body), living 1-2 frames and popping up elsewhere; spread round the whole outline by sectors.
// Drawn as pixels: an amber edge on the outside of the curl, the lemon line, a pale core pixel at the curl's crown.
const AMBER = "#a0700a", AMBER_DEEP = "#5e3e04";
// a crooked spark path through float points: 1-px lemon line, amber on side (sx, sy), a pale core pixel at its middle
const strokeSpark = (c, pts, sx, sy) => {
  const px = [], seen = new Set();
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.5));
    for (let q = 0; q <= n; q++) { const X = Math.round(x0 + (x1 - x0) * q / n), Yy = Math.round(y0 + (y1 - y0) * q / n), key = X * 4096 + Yy; if (!seen.has(key)) { seen.add(key); px.push([X, Yy]); } }
  }
  const ex0 = Math.round(sx), ey0 = Math.round(sy);
  for (const [X, Yy] of px) {
    const ex = X + ex0, ey = Yy + ey0; if (seen.has(ex * 4096 + ey)) continue;
    const q = c.getImageData(ex, ey, 1, 1).data, lit = (q[0] * 0.3 + q[1] * 0.55 + q[2] * 0.15) / 255;
    dot(c, ex, ey, lit > 0.5 ? AMBER_DEEP : AMBER, 0.95, 1);
  }
  for (const [X, Yy] of px) dot(c, X, Yy, Y[2], 1, 1);
  const m = px.length >> 1; dot(c, px[m][0], px[m][1], Y[0], 1, 1); if (px[m + 2]) dot(c, px[m + 2][0], px[m + 2][1], Y[0], 1, 1);
  dot(c, px[0][0], px[0][1], Y[1], 1, 1); dot(c, px[px.length - 1][0], px[px.length - 1][1], Y[1], 1, 1);
  return px;
};
// a wandering bow from (ax, ay) to (bx, by), bulging toward (ox, oy) by bow x length, with 1-2 one-pixel kinks
const crookedPts = (ax, ay, bx, by, ox, oy, bow, seed) => {
  const d = Math.hypot(bx - ax, by - ay), mx = (ax + bx) / 2 + ox * d * bow, my = (ay + by) / 2 + oy * d * bow;
  const tx = (bx - ax) / (d || 1), ty = (by - ay) / (d || 1), nk = h2(seed, 1, 351) < 0.5 ? 1 : 2, pts = [];
  const k1 = 2 + Math.floor(h2(seed, 2, 352) * 3), k2 = 6 + Math.floor(h2(seed, 3, 353) * 3), N = 10;
  for (let q = 0; q <= N; q++) {
    const t = q / N; let x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx, y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * by;
    if (q === k1 || (nk === 2 && q === k2)) { const s = (q === k1 ? 1 : -1) * 1.6; x += -ty * s; y += tx * s; }
    pts.push([x, y]);
  }
  return pts;
};
const shockArcs = (c, mask, b, n, f, id, cut = 0, front = 0) => {
  const E = edgeRing(mask, b, cut); if (E.length < 8) return;
  const spin = h2(id, 7, 337), used = [];
  for (let k = 0; k < n; k++) {
    const life = h2(k, id, 330) < 0.45 ? 1 : 2, ph = Math.floor(h2(k, id, 331) * life), ep = Math.floor((f + ph) / life);
    if (h2(ep, k + id * 7, 332) < 0.12) continue;                       // now and then a slot is dark for a beat
    let A = null;
    for (let tr = 0; tr < 4 && !A; tr++) {                               // never two sparks in one knot: try the next spot round
      const u = (k + 0.1 + h2(ep, k + id, 333) * 0.8 + tr * 0.37) / n + spin + ep * 0.137;
      const Q = atAngle(E, (((u % 1) + 1) % 1) * Math.PI * 2 - Math.PI);
      if (!used.some((p) => Math.hypot(p[0] - Q[0], p[1] - Q[1]) < 10)) A = Q;
    }
    if (!A) continue; used.push(A);
    const [ax, ay] = A;
    if (h2(ep, k + id, 350) < 0.34) {                                    // about a third run longer: a crooked arc 9-16 px along the outline
      const want = 9 + h2(ep, k, 354) * 7; let B = null, bd = 1e9;
      for (let j = 0; j < E.length; j++) { const e = E[j], d = Math.hypot(e[0] - ax, e[1] - ay); if (d >= 8 && Math.abs(d - want) < bd) { bd = Math.abs(d - want); B = e; } }
      if (B) {
        // bulge away from the body: whichever side of the chord leaves the middle of the path off the silhouette
        // (on a concave stretch the summed normals point nowhere useful, so both sides are tried, then a c instead)
        const dx = B[0] - ax, dy = B[1] - ay, dl = Math.hypot(dx, dy) || 1, sd = ep * 31 + k + id;
        let done = false;
        for (const sg of [1, -1]) {
          const ox = -dy / dl * sg, oy = dx / dl * sg, pts = crookedPts(ax, ay, B[0], B[1], ox, oy, 0.4, sd);
          const hits = pts.slice(2, -2).filter(([x, y]) => mask[Math.round(y) * PW + Math.round(x)]).length;
          if (hits <= 1) { strokeSpark(c, pts, ox, oy); done = true; break; }
        }
        if (done) continue;
      }
    }
    const r = 2 + h2(ep, k, 335) * 1.5;                                 // 4-7 px across
    const tilt = (h2(ep, k, 336) - 0.5) * 1.1, ct = Math.cos(tilt), sn = Math.sin(tilt);
    const ux = A[2] * ct - A[3] * sn, uy = A[2] * sn + A[3] * ct;
    const C0 = ax + ux * r * 0.4, C1 = ay + uy * r * 0.4, a0 = Math.atan2(uy, ux);
    const side = h2(ep, k, 338) < 0.5 ? 1 : -1;
    const p1 = 1.7 + h2(ep, k, 339) * 0.4, p2 = 1.95 + h2(ep, k, 340) * 0.45;   // lopsided, so it reads as a hook not a bump
    const kink = r > 2.7 ? Math.floor(h2(ep, k, 341) * 3) : -1;          // a one-pixel zigzag on the bigger ones
    const px = [], seen = new Set();
    const N = 18;
    for (let q = 0; q <= N; q++) {
      const t = q / N, ang = a0 + side * (-p1 + (p1 + p2) * t), rr = r * (0.82 + 0.3 * t) + (kink >= 0 && Math.floor(t * 4) === kink + 1 ? 0.9 : 0);
      const X = Math.round(C0 + Math.cos(ang) * rr), Yy = Math.round(C1 + Math.sin(ang) * rr), key = X * 4096 + Yy;
      if (seen.has(key)) continue; seen.add(key); px.push([X, Yy, ang]);
    }
    for (const [X, Yy, ang] of px) {                                    // amber edge, outside the curl, never over the line
      const ex = X + Math.round(Math.cos(ang)), ey = Yy + Math.round(Math.sin(ang));
      if (seen.has(ex * 4096 + ey)) continue;
      const q = c.getImageData(ex, ey, 1, 1).data, lit = (q[0] * 0.3 + q[1] * 0.55 + q[2] * 0.15) / 255;
      dot(c, ex, ey, lit > 0.5 ? AMBER_DEEP : AMBER, 0.95, 1);   // over a lit puddle the edge goes deeper, so the c keeps its line
    }
    for (const [X, Yy] of px) dot(c, X, Yy, Y[2], 1, 1);
    let best = 0, bd = 9;                                                // the crown: the pixel furthest out along the normal
    px.forEach(([X, Yy], i) => { const d = Math.abs(Math.atan2(Math.sin(px[i][2] - a0), Math.cos(px[i][2] - a0))); if (d < bd) { bd = d; best = i; } });
    dot(c, px[best][0], px[best][1], Y[0], 1, 1);
    if (r > 2.6 && px[best + 1]) dot(c, px[best + 1][0], px[best + 1][1], Y[1], 1, 1);
    dot(c, ax, ay, Y[1], 1, 1);                                          // the root pixel on the silhouette
  }
  // arcs crawling over the FRONT of the body: start and end on its face, the whole path on solid body
  const I = E.inner || [];
  if (I.length > 6) for (let k = 0; k < front; k++) {
    const life = h2(k, id, 360) < 0.5 ? 1 : 2, ep = Math.floor((f + Math.floor(h2(k, id, 361) * life)) / life);
    if (h2(ep, k + id, 362) < 0.12) continue;
    for (let tr = 0; tr < 14; tr++) {
      const P0 = I[Math.floor(h2(ep * 7 + tr, k + id, 363) * I.length)], len = (cut > 0 ? 7 : 6) + h2(ep, k + tr, 364) * (cut > 0 ? 7 : 5), a = h2(ep + tr, k, 365) * Math.PI * 2;
      const bx = Math.round(P0[0] + Math.cos(a) * len), by = Math.round(P0[1] + Math.sin(a) * len * 0.8);
      const sd = h2(ep, k, 366) < 0.5 ? 1 : -1, ox = -Math.sin(a) * sd, oy = Math.cos(a) * sd;
      const pts = crookedPts(P0[0], P0[1], bx, by, ox, oy, 0.28, ep * 17 + k + tr + id);
      if (!pts.every(([x, y]) => E.solid(Math.round(x), Math.round(y)))) continue;
      if (used.some((p) => Math.hypot(p[0] - P0[0], p[1] - P0[1]) < 8)) continue;
      used.push(P0); strokeSpark(c, pts, ox, oy); break;
    }
  }
};
// ---- the per-option effects on a foe / a hall ------------------------------------------------------------------------------------
const cropOf = (src, b, pad = 3) => { const x = b.x - pad, y = b.y - pad, w = b.w + pad * 2, h = b.h + pad * 2, c = mk(w, h); c.getContext("2d").drawImage(src, x, y, w, h, 0, 0, w, h); return { c, x, y, w, h }; };
const lumOf = (r, g, b) => (r * 0.3 + g * 0.55 + b * 0.15) / 255;
const ramp = (l) => rgb(l > 0.78 ? Y[0] : l > 0.55 ? Y[1] : l > 0.3 ? Y[2] : l > 0.14 ? Y[3] : Y[4]);
// returns a (possibly tinted) copy of a crop, per option and frame
const stunCrop = (cr, key, s, f, flashAmt) => {
  const o = LOOK[key], out = mk(cr.w, cr.h), c = out.getContext("2d");
  c.drawImage(cr.c, 0, 0);
  if (s <= 0 && flashAmt <= 0) return out;
  const im = c.getImageData(0, 0, cr.w, cr.h), D = im.data, w = cr.w, h = cr.h;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && D[(y * w + x) * 4 + 3] > 200;
  const edges = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = (y * w + x) * 4; if (D[j + 3] < 200) continue;
    let r = D[j], g = D[j + 1], b = D[j + 2];
    if (flashAmt > 0) { r += (255 - r) * flashAmt; g += (250 - g) * flashAmt; b += (200 - b) * flashAmt * 0.7; }
    if (o.stun === "scan" && s > 0) {                 // C: scan bands, every few rows the body reads as yellow plate
      const row = (y + f * 2) % 8;
      if (row < 2) { const l = lumOf(r, g, b), q = ramp(l * 1.1 + 0.18); r = q[0]; g = q[1]; b = q[2]; }
      else if (row === 2) { r = Math.min(255, r + 40); g = Math.min(255, g + 40); b *= 0.85; }
      // a bright line sweeping up the body
      const sweep = h - 1 - ((f * 5) % (h + 14)); if (Math.abs(y - sweep) < 1) { r = 255; g = 253; b = 220; }
    } else if (o.stun === "rim" && s > 0) {           // A: the edge pixels turn yellow and crawl
      if (!solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1)) edges.push(x, y);
      r = r * 0.97 + 4 * s; g = g * 0.97 + 6 * s; b = b * 0.9;
    }
    D[j] = r; D[j + 1] = g; D[j + 2] = b;
  }
  if (o.stun === "rim" && s > 0) for (let i = 0; i < edges.length; i += 2) {
    const x = edges[i], y = edges[i + 1], j = (y * w + x) * 4, t = ((x * 3 + y * 2 + f * 3) % 11);
    const q = rgb(t < 2 ? Y[0] : t < 7 ? Y[2] : Y[3]); D[j] = q[0]; D[j + 1] = q[1]; D[j + 2] = q[2]; D[j + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  return out;
};
// marks drawn OVER a stunned foe
const stunOver = (c, key, t, f, s, P) => {
  if (s <= 0) return;
  const o = LOOK[key], { fx, fy, b } = t, cx = b.x + b.w / 2, top = b.y, mid = b.y + b.h * 0.5;
  if (o.stun === "shock") {      // today's shock, sized to the figure
    shockArcs(c, P.act.mask, b, f < 12 ? 5 : 4, f, (t.e.id | 0) + 3, 0, f < 12 ? 2 : 1);
  } else if (o.stun === "rim") {          // two sparks orbit the body, a few hop off the rim
    for (let k = 0; k < 2; k++) {
      const a = (f / 12 + k / 2) * Math.PI * 2, X = cx + Math.cos(a) * (b.w * 0.75), Y1 = mid + Math.sin(a) * b.h * 0.18 + b.h * 0.1;
      dot(c, X, Y1, Y[0], s, 2); dot(c, X - 1, Y1, Y[2], s * 0.7); dot(c, X + 2, Y1, Y[2], s * 0.7);
    }
    for (let k = 0; k < 3; k++) { const hv = h2(f >> 1, k, t.e.id | 0 || 7); dot(c, b.x + hv * b.w, b.y + h2(k, f >> 1, 9) * b.h, Y[1], s); }
  } else if (o.stun === "cage") {  // B: crossing arcs between the body's corners, re-struck every other frame
    const sd = (f >> 1) * 11 + (t.e.id | 0);
    const cs = [[b.x - 2, b.y + b.h * 0.25, b.x + b.w + 2, b.y + b.h * 0.8], [b.x + b.w + 2, b.y + b.h * 0.2, b.x - 2, b.y + b.h * 0.7]];
    cs.forEach(([x0, y0, x1, y1], i) => { const p = boltPts(x0, y0, x1, y1, sd + i, 5, 7, "free"); poly(c, p, [[3, Y[3], 0.14 * s], [1, i ? Y[1] : Y[0], 0.9 * s]]); });
    for (let k = 0; k < 3; k++) { const a = (f / 6 + k / 3) * Math.PI * 2; dot(c, cx + Math.cos(a) * 6, top - 6 + Math.sin(a) * 1.5, Y[1], s, 2); }
  } else {                          // C: a ground ring of crawling dots under the feet and a bar over the head
    ring(c, fx, fy + 1, b.w * 0.75, b.w * 0.28, Y[2], 0.9 * s, 1, 4);
    ring(c, fx, fy + 1, b.w * 0.55, b.w * 0.2, Y[0], 0.7 * s, 1, 6);
    const ph = (f % 6) / 6; for (let k = 0; k < 4; k++) dot(c, cx - 6 + k * 4 + (ph > 0.5 ? 2 : 0), top - 5, k & 1 ? Y[0] : Y[2], s, 2);
  }
};

// ---- compose one frame -----------------------------------------------------------------------------------------------------------
// ev: the events {type: "open"|"puddle"|"hall", at: frame the stroke lands, ...}; returns the whole board canvas.
export const compose = (P, key, f, F = 24, opt = {}) => {
  const o = LOOK[key], G = grade(P, key), out = mk(PW, PH), c = out.getContext("2d");
  c.imageSmoothingEnabled = false;
  c.drawImage(G.halls, 0, 0);                    // ground + halls, graded
  spate(c, P.K, o, f, F);
  const evs = P.events, states = evs.map((e) => ({ e, T: tl(f, e.at ?? 3) }));
  const stunned = new Map(), jolted = new Map();
  for (const { e, T } of states) {
    if (e.type === "open") for (const t of e.targets) stunned.set(t, T);
    if (e.type === "puddle") for (const t of e.targets) { stunned.set(t, T); jolted.set(t, T); }
  }
  // puddles (under the actors)
  for (const { e, T } of states) if (e.type === "puddle") puddleGround(c, P, o, key, e, T, f, F, G);
  c.drawImage(G.hallsOnly, 0, 0);               // halls stand in front of a puddle
  // soldiers and the rest of the foes: the actor layer with the target boxes cut out
  const rest = mk(PW, PH), rc = rest.getContext("2d"); rc.drawImage(G.actors, 0, 0);
  for (const [t] of stunned) rc.clearRect(t.b.x - 3, t.b.y - 3, t.b.w + 6, t.b.h + 6);
  c.drawImage(rest, 0, 0);
  for (const [t, T] of stunned) {
    const cr = cropOf(G.actors, t.b), jt = jolted.get(t), j = jt ? jt.jolt : 0;
    const dx = j > 0 ? (((f * 7 + (t.e.id | 0)) % 3) - 1) * (j > 0.5 ? 2 : 1) : 0, dy = j > 0.4 ? ((f & 1) ? -1 : 0) : 0;
    const img = stunCrop(cr, key, T.stun, f, jt ? T.flash * 0.55 + (j > 0.6 ? 0.12 : 0) : T.flash * 0.3);
    c.drawImage(img, cr.x + dx, cr.y + dy);
  }
  // halls struck: tint / rim on the hall's own pixels
  for (const { e, T } of states) if (e.type === "hall") hallStrike(c, P, o, key, e, T, f, F, G);
  // marks over the foes
  for (const [t, T] of stunned) stunOver(c, key, t, f, T.stun, P);
  // the strokes themselves, the burst and the flash
  for (const { e, T } of states) strokeFx(c, P, o, key, e, T, f);
  rain(c, f, F, 0, 0, PW, PH, opt.rain ?? 650);
  const fl = states.reduce((m, { T }) => Math.max(m, T.flash), 0);
  if (fl > 0) { c.globalCompositeOperation = "screen"; c.fillStyle = `rgba(255,244,160,${fl * 0.42})`; c.fillRect(0, 0, PW, PH); c.globalCompositeOperation = "source-over"; }
  return out;
};

const pCenter = (e) => ({ x: e.px * RES, y: e.py * RES, rx: e.rx * RES, ry: e.ry * RES });
const puddleGround = (c, P, o, key, e, T, f, F, G) => {
  const { x, y, rx, ry } = pCenter(e), lit = T.d < 0 ? 0 : T.d < 2 ? 1 : clamp(0.78 - (T.d - 2) * 0.075, 0, 1), shape = blob(e.seed || 3);
  // dark mirror water, an irregular pool (never a clean ellipse)
  const w = mk(PW, PH), wc = w.getContext("2d");
  for (let yy = -ry * 1.3; yy <= ry * 1.3; yy++) for (let xx = -rx * 1.3; xx <= rx * 1.3; xx++) {
    const d = Math.sqrt((xx / rx) ** 2 + (yy / ry) ** 2) / shape(Math.atan2(yy / ry, xx / rx)), jag = 1 - 0.1 * h2((xx >> 2) + 50, (yy >> 1) + 50, 8);
    if (d > jag) continue;
    wc.fillStyle = d > 0.8 ? "#2c3a4a" : yy < -ry * 0.3 ? "#56708c" : "#1d2a3a"; wc.globalAlpha = d > 0.8 ? 0.75 : 0.9;
    wc.fillRect(Math.round(x + xx), Math.round(y + yy), 1, 1);
  }
  c.drawImage(w, 0, 0);
  c.save();
  if (o.puddle === "glass") {          // the pool mirrors the foes standing in it, upside down
    for (const t of e.targets) {
      const cr = cropOf(G.actors, t.b, 1);
      c.save(); c.globalAlpha = 0.45 * (1 - lit * 0.6); c.translate(0, 2 * t.fy + 2); c.scale(1, -0.9); c.drawImage(cr.c, cr.x, cr.y + (-t.fy * 0.1 / 0.9)); c.restore();
    }
  }
  rainRings(c, x, y, rx * 0.8, ry * 0.8, f, F, e.seed || 3);
  c.restore();
  // lit: a see-through dithered glow in the pool's own shape, the flags showing through; no outline
  if (lit > 0) litEllipse(c, x, y, rx, ry, o.puddle === "plain" ? lit * 0.7 : lit, true, 0.92, shape);
};
const hallStrike = (c, P, o, key, e, T, f, F, G) => {
  const H = e.hall, b = H.b; if (!b) return;
  const cr = cropOf(P.o[key].halls, b, 2); // graded hall + ground; we only recolour hall pixels
  const hm = H.mask, w = cr.w, h = cr.h, cx = b.x + b.w / 2;
  const s = T.d < 0 ? 0 : f < 20 ? 1 : f < 23 ? ((f & 1) ? 0.5 : 1) : 0;
  if (s <= 0) return;
  const im = cr.c.getContext("2d").getImageData(0, 0, w, h), D = im.data;
  const inH = (x, y) => x + cr.x >= 0 && y + cr.y >= 0 && x + cr.x < PW && y + cr.y < PH && hm[(y + cr.y) * PW + x + cr.x];
  const out = mk(w, h), oc = out.getContext("2d");
  const img = new ImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!inH(x, y)) continue;
    const j = (y * w + x) * 4; let r = D[j], g = D[j + 1], bb = D[j + 2];
    if (o.hall === "shock") { r *= 0.88; g *= 0.88; bb *= 0.88; }
    const edge = !inH(x - 1, y) || !inH(x + 1, y) || !inH(x, y - 1) || !inH(x, y + 1);
    if (T.d <= 1) { const q = T.d === 0 ? 0.32 : 0.14; r += (255 - r) * q; g += (250 - g) * q; bb += (190 - bb) * q * 0.7; }
    if (o.hall === "scan") {
      const row = (y + f * 2) % 11; if (row < 2) { const q = ramp(lumOf(r, g, bb) * 1.1 + 0.08); r = q[0]; g = q[1]; bb = q[2]; }
      const sweep = h - 1 - ((f * 6) % (h + 16)); if (Math.abs(y - sweep) < 1) { r = 255; g = 252; bb = 210; }
    } else if (o.hall === "rim" && edge) { const t2 = (x * 3 + y * 2 + f * 3) % 11, q = rgb(t2 < 2 ? Y[0] : t2 < 7 ? Y[2] : Y[3]); r = q[0]; g = q[1]; bb = q[2]; }
    else if (o.hall === "arcs" && edge) { const q = rgb(h2(x, y + f, 4) < 0.35 ? Y[1] : Y[3]); r = (r + q[0]) / 2; g = (g + q[1]) / 2; bb = (bb + q[2]) / 2; }
    img.data[j] = r; img.data[j + 1] = g; img.data[j + 2] = bb; img.data[j + 3] = 255;
  }
  oc.putImageData(img, 0, 0);
  c.drawImage(out, cr.x, cr.y);
  // light on the ground round the struck base, and sparks
  const gy = H.t.y * RES + 6, base = b.w * 0.6;
  if (o.hall === "shock") shockArcs(c, H.mask, b, 9, f, (H.t.id | 0) + 1, 0.07, 3);
  if (o.hall !== "shock") litEllipse(c, cx, gy, base, base * 0.3, 0.28 * s, false, 0.8);
  if (o.hall === "scan") { ring(c, cx, gy, base * 1.05, base * 0.34, Y[2], 0.9 * s, 1, 4); ring(c, cx, gy, base * 0.8, base * 0.26, Y[0], 0.8 * s, 1, 6); }
  if (o.hall === "rim") ring(c, cx, gy, base * 1.1 + (f % 8), base * 0.34 + (f % 8) * 0.3, Y[1], 0.7 * (1 - (f % 8) / 8) * s, 1);
  if (o.hall === "arcs") {
    const sd = (f >> 1) * 5;
    for (let k = 0; k < 4; k++) { const x0 = b.x + b.w * (0.2 + 0.6 * h2(k, sd, 1)), p = boltPts(x0, b.y + 4, b.x + b.w * (0.1 + 0.8 * h2(k, sd, 2)), b.y + b.h, sd + k * 3, 8, 8, "free"); poly(c, p, [[3, Y[3], 0.22 * s], [1, k & 1 ? Y[1] : Y[0], s]]); }
    ring(c, cx, gy, base * 1.1, base * 0.34, Y[2], 0.7 * s, 1, 3);
  }
  if (o.hall !== "shock") for (let k = 0; k < 7; k++) { const hv = h2(f, k, 5); dot(c, b.x + hv * b.w, b.y + h2(k, f, 6) * b.h * 0.9, Y[(k & 1) ? 0 : 1], s * (0.6 + 0.4 * h2(k, f, 7))); }
};
// the stroke's radius lies lit on the dry ground, UNDER the bodies (it grows out in a few frames, holds, fades)
const openGround = (c, e, T) => {
  if (e.type !== "open" || T.d < 0 || T.d > 14) return;
  const bx = e.sx * RES, by = e.sy * RES, R = (e.r || 45) * RES * Math.min(1, (T.d + 1) / 3.5), lit = T.d < 6 ? 0.55 : 0.55 * (1 - (T.d - 6) / 8);
  litEllipse(c, bx, by, R, R * 0.5, lit, false, 0.8);
  ring(c, bx, by, R, R * 0.5, Y[2], 0.85 * (T.d < 8 ? 1 : 1 - (T.d - 8) / 7), 1);
};
const strokeFx = (c, P, o, key, e, T, f) => {
  if (T.d < 0) return;
  const bx = e.sx * RES, by = e.sy * RES;
  if (T.bolt > 0) {
    drawBolt(c, o, bx, by, e.seed || 5, T.bolt, e.from ? [e.from[0] * RES, e.from[1] * RES] : null);
    // the foot: a burst on the ground
    litEllipse(c, bx, by, T.d <= 1 ? 7 : 5, T.d <= 1 ? 3 : 2, 1, true, 0.95);
    if (o.bolt === "glass") for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; seg(c, bx, by, bx + Math.cos(a) * 12, by + Math.sin(a) * 6, 1, Y[1], 0.9); }
  }
};

// ---- the TODAY frame: the real engine's own bolt / stun / shock, for the same event ------------------------------------------
export const todayFrame = (S, P, ageMs = 120) => {
  const { g } = S, tms = g.time * 1000;
  const added = [];
  for (const e of P.events) {
    if (e.type === "hall") { const t = g.towers[e.i]; e._sv = [t.shockMax, t.shockLeft, t.shockAt]; t.shockMax = 3000; t.shockLeft = 2400; t.shockAt = g.time - 0.6; }
    else {
      for (const t of e.targets) { t.e._sv = t.e.stunUntil; t.e.stunUntil = tms + 3000; }
    }
    const fx = { type: "wxbolt", x: e.sx, y: e.sy, r: e.r || 45, ttl: 1000 - ageMs, life: 1000 };
    g.effects.push(fx); added.push(fx);
  }
  const cv = shoot(g);
  g.effects = g.effects.filter((x) => !added.includes(x));
  for (const e of P.events) {
    if (e.type === "hall") { const t = g.towers[e.i]; [t.shockMax, t.shockLeft, t.shockAt] = e._sv; }
    else for (const t of e.targets) t.e.stunUntil = t.e._sv;
  }
  return cv;
};

// ---- choosing the events on the real board ------------------------------------------------------------------------------------
// The concept STAGES its actors: three foes (and a soldier) are set down where the road is clear, so each body can be read.
const feetOf = (e) => [e.x, e.y + e.size * 0.55];
export const stage = (S, want = "board") => {
  const { g } = S, tnow = g.time * 1000, foes = g.enemies.filter((e) => e.hp > 0 && !e.flying && e.size && e.type === "levy" && !e.engaged && !e.blockedBy && !(e.riseAt > 0) && !(e.hitAt > tnow - 600) && (e.born === undefined || tnow - e.born > 4000));
  const spots = [];
  for (let d = 0.04 * TOTAL_LEN; d < 0.97 * TOTAL_LEN; d += 5) {
    const [x, y] = posAt(d), a = angleAt(d);
    if (x < 60 || x > 655 || y < 60 || y > 500 || [-40, -20, 0, 20, 40].some((o) => inRiver(x + o * 1.2, y + o * 0.4, 14) || inRiver(x + o, y - 30, 14)) || underBridge(x, y, 95)) continue;
    if (Math.abs(Math.sin(angleAt(d - 14) - angleAt(d + 14))) > 0.1) continue;
    if (g.towers.some((t) => Math.hypot(t.x - x, t.y - y) < 60)) continue;
    const dm = Math.min(...foes.map((e) => Math.hypot(e.x - x, e.y - y)), 999);
    spots.push({ d, x, y, a, dm, h: Math.abs(Math.sin(a)) < 0.22 });
  }
  spots.sort((p, q) => q.dm - p.dm);
  const used = [], pick = (minApart, hz) => { const s = spots.find((p) => (!hz || p.h) && used.every((u) => Math.hypot(u.x - p.x, u.y - p.y) > minApart)); if (s) used.push(s); return s; };
  const pool = [...foes];
  const lay = (spot, offs, n, tan = false) => pool.splice(0, n).map((e, i) => { const [al, la] = offs[i], cx = tan ? Math.cos(spot.a) : 1, cy = tan ? Math.sin(spot.a) : 0; e.x = spot.x + cx * al - cy * la; e.y = spot.y + cy * al + cx * la - e.size * 0.55 + 4; e.engaged = false; e.blockedBy = null; e.atkAnim = 0; e.meleeCd = 0; e.guardFlash = 0; e.healedFlash = 0; e.hitAt = 0; e.stunUntil = 0; return e; });
  const single = want !== "board", pu = pick(0, true), op = single ? pu : pick(120, false), ha = null;
  console.log('stage spots', spots.length, pu && [pu.x | 0, pu.y | 0], op && [op.x | 0, op.y | 0]);
  const puddleFoes = pu && (want === "board" || want === "puddle") ? lay(pu, [[-26, 6], [2, -5], [27, 5]], 3) : [];
  const openFoes = op && want === "road" ? lay(op, [[16, 0]], 1) : op && want === "board" ? lay(op, [[-22, 3], [6, -6], [30, 5]], 3, true) : [];
  const man = op && want !== "puddle" && want !== "hall" && g.towers.flatMap((t) => t.units || []).find((u) => u.hp > 0);
  if (man) { const cx = Math.cos(op.a), cy = Math.sin(op.a); const gap = want === "road" ? -22 : -46; man.x = op.x + cx * gap; man.y = op.y + cy * gap + 4; }
  return { pu, op, puddleFoes, openFoes, spots, man };
};
export const pickEvents = (S, P, ST, want = ["puddle", "open", "hall"], hallI = null) => {
  const { g } = S, evs = [];
  if (want.includes("puddle") && ST.pu) {
    const { pu, puddleFoes } = ST, ts = puddleFoes.map((e) => P.tgt(e)).filter(Boolean);
    evs.push({ type: "puddle", at: 3, px: pu.x, py: pu.y + 6, rx: 44, ry: 21, sx: pu.x + 2, sy: pu.y + 4, r: 45, seed: 7, targets: ts });
  }
  if (want.includes("open") && ST.op) {
    const { op, openFoes } = ST;
    let sx = op.x - 3, sy = op.y + 4;
    const ts = openFoes.concat(ST.man ? [ST.man] : []).map((e) => P.tgt(e)).filter(Boolean);
    // a soldier of the garrison, if one stands on the field, set beside them
    evs.push({ type: "open", at: 3, sx, sy, r: 45, seed: 11, from: [sx + 56, -6], targets: ts });
  }
  if (want.includes("hall")) {
    let i = hallI;
    if (i == null) { i = 0; let best = -1; g.towers.forEach((t, k) => { const d = Math.min(...evs.map((e) => Math.hypot(t.x - e.sx, t.y - e.sy)), 999); if (d > best) { best = d; i = k; } }); }
    const t = g.towers[i], nt = shoot(g, ["foes", t]), hl = diffLayer(P.bare, nt);
    const b = bboxOf(hl.mask, t.x * RES - 90, t.y * RES - 190, t.x * RES + 90, t.y * RES + 40);
    evs.push({ type: "hall", at: 3, i, hall: { t, ...hl, b }, sx: (b.x + b.w / 2) / RES, sy: b.y / RES + 10, seed: 17, r: 30, targets: [], from: [(b.x + b.w / 2) / RES + 50, -6] });
  }
  P.events = evs;
  return evs;
};

// the soldier's sole line is set to the foe's: read both bboxes' bottoms and shift the soldier by the difference
export const fixSole = (S, P, ST) => {
  if (!ST.man || !ST.openFoes?.length) return false;
  const f = P.tgt(ST.openFoes[0]), m = P.tgt(ST.man);
  if (!f || !m) return false;
  const d = (f.b.y + f.b.h) - (m.b.y + m.b.h);
  if (Math.abs(d) < 1) return false;
  ST.man.y += d / RES;
  return true;
};
