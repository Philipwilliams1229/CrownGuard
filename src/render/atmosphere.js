// ============ ATMOSPHERE ============
// Everything that sits between the board and your eye: the light a realm is
// seen under, the shadows of clouds crossing it, and whatever is blowing
// through the air. None of it holds state — every particle is a pure function
// of g.time, so pausing freezes it and the sim never has to know it exists.
//
// Three layers, drawn at three different moments in draw():
//   drawCloudShadows  world space, over the ground, under everything alive
//   drawAmbient       world space, over everything (snow falls in front)
//   drawGrade         screen space, last — the realm's light and its vignette

import { W, H, S, CELL } from "../data/constants.js";
import { REALM } from "../data/maps.js";
import { COAST, inSea } from "../data/terrain.js";
import { VIEW, viewW, viewH, viewKey, isBoardView } from "./view.js";
import { lightingOn } from "../data/prefs.js";

// ---- light ----------------------------------------------------------------
// Per-realm grade, keyed by REALM.light. `tint` is multiplied over the whole
// board (so it darkens as it colors), `vignette` pulls the corners down, and
// `glow` lays a warm wash along the bottom edge for realms lit from below.
const DEFAULT_LIGHT = { tint: "255,244,222", amount: 0.09, vignette: 0.26 };

let vignetteCache = null;
let vignetteKey = "";
let vignetteCtx = null;
const vignetteFor = (ctx, strength) => {
  // (per context too: a gradient belongs to the context that made it, and the WebGL renderer reads its own)
  if (vignetteKey !== `${strength}` || vignetteCtx !== ctx) {
    vignetteCtx = ctx;
    // radial falloff, transparent until well past the middle
    const gr = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.92);
    gr.addColorStop(0, "rgba(12,10,18,0)");
    gr.addColorStop(0.62, `rgba(12,10,18,${strength * 0.35})`);
    gr.addColorStop(1, `rgba(12,10,18,${strength})`);
    vignetteCache = gr;
    vignetteKey = `${strength}`;
  }
  return vignetteCache;
};

// The tint and the vignette as ONE multiplied layer, baked once per light (2026-11-22: they were two
// whole-board passes a frame, the second a live radial gradient). The vignette's own colour is nearly
// black, so multiplying by it is the same picture to within a shade in the far corners (measured: see
// CLAUDE.md "A cooler phone"). A realm with a `glow` keeps the old three passes: its glow sits between them.
// The land past the board darkens and quietens with distance from it (it was the old apron's own
// `falloff`, apron.js; 2026-12-11 it is ONE pass here, last, over the margin only: the board is untouched).
// A small mask, one texel per FALL_S world units, laid smooth; baked once per view.
const FALL_S = 6, FALL_A = 0.42, FALL_D = 260, FALL_RGB = [20, 16, 26];
const FALL = {};   // per kind ("plain" laid on top, "mul" folded into the grade): { cv, key }
const outside = (x, y) => {
  const dx = x < 0 ? -x : x > W ? x - W : 0, dy = y < 0 ? -y : y > H ? y - H : 0;
  return dx && dy ? Math.hypot(dx, dy) : dx + dy;
};
const fallMask = (mul = false) => {
  const key = viewKey(), F = FALL[mul] || (FALL[mul] = {});
  if (F.key === key) return F.cv;
  const { x0, y0 } = VIEW, mw = Math.ceil(viewW() / FALL_S) + 1, mh = Math.ceil(viewH() / FALL_S) + 1;
  const cv = F.cv || document.createElement("canvas");
  cv.width = mw; cv.height = mh;
  const c = cv.getContext("2d"), img = c.createImageData(mw, mh), d = img.data;
  for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) {
    const o = (j * mw + i) * 4, t = Math.min(1, outside(x0 + i * FALL_S, y0 + j * FALL_S) / FALL_D);
    const a = FALL_A * t * t * (3 - 2 * t);
    if (mul) { for (let k = 0; k < 3; k++) d[o + k] = Math.round(255 - a * (255 - FALL_RGB[k])); d[o + 3] = 255; }
    else { d[o] = FALL_RGB[0]; d[o + 1] = FALL_RGB[1]; d[o + 2] = FALL_RGB[2]; d[o + 3] = Math.round(255 * a); }
  }
  c.putImageData(img, 0, 0);
  F.cv = cv; F.key = key;
  return cv;
};
// laid on plain, strip by strip over the margin alone (only a realm with a `glow`, which keeps live passes)
const drawMarginFalloff = (ctx) => {
  if (isBoardView()) return;
  const cv = fallMask(), sm = ctx.imageSmoothingEnabled, { x0, y0, x1, y1 } = VIEW;
  ctx.imageSmoothingEnabled = true;
  const strip = (dx, dy, dw, dh) => { if (dw > 0 && dh > 0) ctx.drawImage(cv, (dx - x0) / FALL_S, (dy - y0) / FALL_S, dw / FALL_S, dh / FALL_S, dx, dy, dw, dh); };
  strip(x0, y0, x1 - x0, -y0);          // above (corners included)
  strip(x0, H, x1 - x0, y1 - H);        // below
  strip(x0, 0, -x0, H);                 // left
  strip(W, 0, x1 - W, H);               // right
  ctx.imageSmoothingEnabled = sm;
};

let gradeCv = null, gradeKey = "";
// (since 2026-12-11 the layer covers the whole VIEW, render/view.js: the board plus the land past it on a
// screen of another shape; the vignette's radial falloff runs on round the board's middle, as the old
// apron's own grade did. A board-only view bakes exactly the board-sized layer it always did.)
const gradeLayer = (L) => {
  const key = `${L.tint}|${L.amount}|${L.vignette}|${viewKey()}`;
  if (gradeKey === key) return gradeCv;
  const vw = viewW(), vh = viewH(), ox = -VIEW.x0, oy = -VIEW.y0;
  const cv = gradeCv || document.createElement("canvas");
  cv.width = vw; cv.height = vh;
  const c = cv.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, vw, vh);
  if (L.amount > 0) { c.globalCompositeOperation = "multiply"; c.fillStyle = `rgba(${L.tint},${L.amount})`; c.fillRect(0, 0, vw, vh); c.globalCompositeOperation = "source-over"; }
  if (L.vignette > 0) { vignetteKey = ""; c.translate(ox, oy); c.fillStyle = vignetteFor(c, L.vignette); c.fillRect(-ox, -oy, vw, vh); c.setTransform(1, 0, 0, 1, 0, 0); vignetteKey = ""; }
  // the margin's falloff, folded in as a multiply (no pass of its own a frame; within a few shades of laying it on plain)
  if (!isBoardView()) {
    const m = fallMask(true), sm = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = true; c.globalCompositeOperation = "multiply";
    c.drawImage(m, 0, 0, m.width * FALL_S, m.height * FALL_S);
    c.globalCompositeOperation = "source-over"; c.imageSmoothingEnabled = sm;
  }
  gradeCv = cv; gradeKey = key;
  return cv;
};

export const drawGrade = (ctx) => {
  if (!lightingOn()) return;   // "Lighting effects" off: no tint, vignette or glow over the board
  const L = REALM.light || DEFAULT_LIGHT;
  const vx = VIEW.x0, vy = VIEW.y0, vw = viewW(), vh = viewH();
  if (!L.glow && (L.amount > 0 || L.vignette > 0)) {
    const sm = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(gradeLayer(L), vx, vy, vw, vh);
    ctx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = sm;
    return;
  }
  if (L.amount > 0) {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = `rgba(${L.tint},${L.amount})`;
    ctx.fillRect(vx, vy, vw, vh);
    ctx.globalCompositeOperation = "source-over";
  }
  if (L.glow) {
    // heat/haze rising off the ground, added rather than mixed (from the board's bottom edge down past it, full)
    const gg = ctx.createLinearGradient(0, H, 0, H * 0.45);
    gg.addColorStop(0, `rgba(${L.glow},${L.glowAmount || 0.12})`);
    gg.addColorStop(1, `rgba(${L.glow},0)`);
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = gg;
    ctx.fillRect(vx, H * 0.45, vw, Math.max(0, VIEW.y1 - H * 0.45));
    ctx.globalCompositeOperation = "source-over";
  }
  if (L.vignette > 0) {
    // the gradient is built in buffer space, so it can be cached across frames
    ctx.fillStyle = vignetteFor(ctx, L.vignette);
    ctx.fillRect(vx, vy, vw, vh);
  }
  drawMarginFalloff(ctx);
};

// ---- cloud shadows --------------------------------------------------------
// Six soft blobs on a slow easterly drift. Only realms that set `clouds` get
// them — nothing sails over Mistmoor's fog or the Ember Wastes' smoke ceiling.
const CLOUDS = [
  { rx: 168, ry: 96, y: 74, sp: 13, off: 0, a: 0.11 },
  { rx: 124, ry: 70, y: 208, sp: 17, off: 340, a: 0.09 },
  { rx: 208, ry: 112, y: 352, sp: 10, off: 700, a: 0.12 },
  { rx: 96, ry: 56, y: 132, sp: 21, off: 520, a: 0.08 },
  { rx: 150, ry: 84, y: 430, sp: 15, off: 160, a: 0.1 },
  { rx: 118, ry: 66, y: 288, sp: 19, off: 880, a: 0.08 },
];

export const drawCloudShadows = (ctx, time) => {
  if (!REALM.clouds) return;
  // (over the whole VIEW since 2026-12-11: the drift spans it and the six lanes spread over its height;
  // a board-only view keeps the old numbers exactly)
  const vx = VIEW.x0, vy = VIEW.y0, ky = viewH() / H;
  const span = viewW() + 560;
  for (const c0 of CLOUDS) {
    const c = ky === 1 ? c0 : { ...c0, y: vy + c0.y * ky };
    const x = vx + ((c.off + time * c.sp) % span) - 280;
    // shadows breathe a little as the cloud above them deforms
    const rx = c.rx * (1 + Math.sin(time * 0.11 + c.off) * 0.06);
    const gr = ctx.createRadialGradient(x, c.y, 0, x, c.y, rx);
    gr.addColorStop(0, `rgba(24,30,40,${c.a})`);
    gr.addColorStop(0.62, `rgba(24,30,40,${c.a * 0.7})`);
    gr.addColorStop(1, "rgba(24,30,40,0)");
    ctx.save();
    ctx.translate(x, c.y);
    ctx.scale(1, c.ry / rx);
    ctx.translate(-x, -c.y);
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, c.y, rx, 0, 7); ctx.fill();
    ctx.restore();
  }
};

// ---- weather --------------------------------------------------------------
const LEAF_COLS = ["#8a9a4e", "#a8b45c", "#c09040", "#7a8a46", "#b8a050"];

// A fen fog bank: a long, low, lumpy sheet — a string of soft lobes of
// different sizes, some barely touching, in two stepped tones (a thin veil
// and a denser core where a lobe is thickest). Baked once per variant on the
// ambient's own 2-unit grid, so its edges step like everything else.
const FOG_W = 220, FOG_H = 30;
const FOGS = [];
const fogBank = (v) => {
  if (FOGS[v]) return FOGS[v];
  const cv = document.createElement("canvas");
  const cols = FOG_W / CELL, rows = FOG_H / CELL;
  cv.width = cols; cv.height = rows;
  const c = cv.getContext("2d");
  const r = (k) => { const t = Math.sin(k * 12.9898 + v * 78.233) * 43758.5453; return t - Math.floor(t); };
  // the lobes: centre, half-length, height (in cells), and a vertical lean
  const lobes = [];
  for (let x = 4 + r(1) * 6, k = 0; x < cols - 6; k++) {
    const len = 7 + r(k * 3 + 2) * 12, hgt = 1.5 + r(k * 3 + 3) * (rows / 2 - 2.5);
    lobes.push([x + len, len, hgt, (r(k * 3 + 4) - 0.5) * 3]);
    x += len * (1.1 + r(k * 3 + 5) * 0.9);
  }
  for (let i = 0; i < cols; i++) {
    let h = 0, mid = rows / 2;
    for (const [lx, ll, lh, lean] of lobes) {
      const d = (i - lx) / ll;
      if (Math.abs(d) >= 1) continue;
      const hh = lh * Math.sqrt(1 - d * d);
      if (hh > h) { h = hh; mid = rows / 2 + lean * (1 - Math.abs(d)); }
    }
    const top = Math.round(mid - h), bot = Math.round(mid + h * 0.7);
    if (bot - top < 1) continue;
    c.fillStyle = "rgba(178,196,188,0.055)"; c.fillRect(i, top, 1, bot - top);
    if (h > 3) {
      const ct = Math.round(mid - h * 0.5), cb = Math.round(mid + h * 0.35);
      if (cb > ct) { c.fillStyle = "rgba(178,196,188,0.05)"; c.fillRect(i, ct, 1, cb - ct); }
    }
  }
  FOGS[v] = cv;
  return cv;
};

// The specks blow over the whole VIEW (2026-12-11): drawn in the view's own frame, so a board-only view
// (labs, sims) is exactly as it was; the sea test still asks the world.
export const drawAmbient = (ctx, time) => {
  if (isBoardView()) { ambientIn(ctx, time, W, H, 0, 0); return; }
  const ox = Math.round(VIEW.x0), oy = Math.round(VIEW.y0);
  ctx.save(); ctx.translate(ox, oy);
  ambientIn(ctx, time, Math.round(viewW()), Math.round(viewH()), ox, oy);
  ctx.restore();
};
const ambientIn = (ctx, time, W, H, ox, oy) => {
  const kind = REALM.ambient;

  if (kind === "snow") {
    // three depths of snow: far grains, mid flakes, near fat flakes that blur
    for (let i = 0; i < 64; i++) {
      const layer = i % 3;
      const sp = 14 + layer * 16 + (i % 5) * 4;
      const y = (i * 97.3 + time * sp) % H;
      const x = (((i * 143.7 + Math.sin(time * 0.7 + i) * (10 + layer * 9) + time * (4 + layer * 5)) % W) + W) % W;
      const sz = layer === 0 ? 2 : layer === 1 ? 3 : 4;
      ctx.fillStyle = layer === 2 ? "rgba(255,255,255,0.9)" : layer === 1 ? "rgba(244,250,255,0.7)" : "rgba(226,238,248,0.45)";
      ctx.fillRect(S(x), S(y), sz, sz);
    }
    // gusts: faint sheets of blown powder crossing the pass
    for (let i = 0; i < 3; i++) {
      const gx = ((time * (54 + i * 22) + i * 420) % (W + 300)) - 150;
      const gy = 70 + i * 150 + Math.sin(time * 0.5 + i) * 24;
      ctx.fillStyle = "rgba(255,255,255,0.055)";
      for (let k = 0; k < 8; k++) ctx.fillRect(S(gx + k * 17), S(gy + Math.sin(k * 0.8 + time) * 6), 14, 2);
    }
    return;
  }

  if (kind === "embers") {
    for (let i = 0; i < 44; i++) {
      const sp = 18 + (i % 4) * 11;
      const rise = (i * 83.7 + time * sp) % (H + 40);
      const y = H + 20 - rise;
      const x = (((i * 191.3 + Math.sin(time * 1.3 + i * 2) * 11) % W) + W) % W;
      const a = Math.max(0, 1 - rise / (H + 40));
      // embers cool as they climb: yellow at the bottom, dull red at the top
      const hot = a > 0.62;
      ctx.fillStyle = hot
        ? `rgba(248,206,120,${0.35 + 0.55 * a})`
        : i % 3 === 0
          ? `rgba(240,150,80,${0.3 + 0.5 * a})`
          : `rgba(198,84,54,${0.2 + 0.45 * a})`;
      ctx.fillRect(S(x), S(y), i % 6 === 0 ? 3 : 2, i % 6 === 0 ? 3 : 2);
    }
    // ash sifting the other way — down and slow, the sky burning somewhere else
    for (let i = 0; i < 18; i++) {
      const y = (i * 131.7 + time * 11) % H;
      const x = (((i * 227.1 + Math.sin(time * 0.4 + i * 1.7) * 26) % W) + W) % W;
      ctx.fillStyle = "rgba(178,168,160,0.3)";
      ctx.fillRect(S(x), S(y), 2, 2);
    }
    return;
  }

  if (kind === "fireflies") {
    for (let i = 0; i < 3; i++) {
      const fx = ((time * (5 + i * 3) + i * 300) % (W + 360)) - 180;
      const grad = ctx.createLinearGradient(fx - 130, 0, fx + 130, 0);
      grad.addColorStop(0, "rgba(196,212,188,0)");
      grad.addColorStop(0.5, "rgba(196,212,188,0.07)");
      grad.addColorStop(1, "rgba(196,212,188,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(fx - 130, 0, 260, H);
    }
    for (let i = 0; i < 16; i++) {
      const bx = W / 2 + Math.sin(time * 0.22 + i * 2.4) * W * 0.46;
      const by = H / 2 + Math.sin(time * 0.31 + i * 1.7 + 2) * H * 0.42;
      const blink = Math.sin(time * (1.6 + (i % 5) * 0.3) + i * 3);
      if (blink > 0.2) {
        ctx.fillStyle = `rgba(200,232,120,${(blink - 0.2) * 0.3})`;
        ctx.fillRect(S(bx) - 2, S(by) - 2, 6, 6);
        ctx.fillStyle = `rgba(216,244,140,${(blink - 0.2) * 1.1})`;
        ctx.fillRect(S(bx), S(by), 2, 2);
      }
    }
    return;
  }

  if (kind === "leaves") {
    // sunlit pollen hanging in the air — barely moves, catches the light
    for (let i = 0; i < 26; i++) {
      const px = (((i * 173.3 + time * (5 + (i % 4) * 3)) % (W + 40)) + W + 40) % (W + 40) - 20;
      const py = ((i * 89.7 + Math.sin(time * 0.5 + i * 1.3) * 22 + time * 3) % H + H) % H;
      const shine = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(time * 1.7 + i * 2.1));
      ctx.fillStyle = `rgba(248,244,196,${shine})`;
      ctx.fillRect(S(px), S(py), 2, 2);
    }
    // leaves on the wind: carried right and down, tumbling as they go
    for (let i = 0; i < 15; i++) {
      const sp = 34 + (i % 5) * 13;
      const t = time * sp + i * 260;
      const x = ((t % (W + 120)) + W + 120) % (W + 120) - 60;
      const y = ((i * 71.3 + t * 0.34 + Math.sin(time * 1.1 + i) * 20) % (H + 60) + H + 60) % (H + 60) - 30;
      if (COAST && inSea(x + ox, y + oy, -4)) continue;   // nothing blows about over the open sea
      const spin = Math.sin(time * 3.4 + i * 1.9);
      ctx.fillStyle = LEAF_COLS[i % LEAF_COLS.length];
      const sx = S(x), sy = S(y);
      if (spin > 0.35) {          // face on
        ctx.fillRect(sx, sy, CELL * 2, CELL);
        ctx.fillRect(sx + CELL, sy - CELL, CELL, CELL);
      } else if (spin < -0.35) {  // edge on
        ctx.fillRect(sx, sy, CELL, CELL * 2);
      } else {                    // rolling through
        ctx.fillRect(sx, sy, CELL, CELL);
      }
    }
    return;
  }

  if (kind === "wisps") {
    // ground fog first: low, slow banks dragging across the fen — baked
    // ragged banks in two stepped tones, never rows of flat boxes
    for (let i = 0; i < 3; i++) {
      const gx = ((time * (16 + i * 7) + i * 380) % (W + 360)) - 180;
      const gy = 120 + i * 140 + Math.sin(time * 0.3 + i * 2) * 18;
      const fb = fogBank(i);
      ctx.drawImage(fb, S(gx), S(gy) - FOG_H / 2, FOG_W, FOG_H);
    }
    // the dead's own candles: pale motes that rise, drift, and gutter out,
    // each a bright pixel in a plus of witch-light
    for (let i = 0; i < 20; i++) {
      const life = ((time * (7 + (i % 4) * 3) + i * 61) % 90) / 90;
      const x = (((i * 167.3 + Math.sin(time * 0.4 + i * 1.9) * 30) % W) + W) % W;
      const y = H - 20 - life * (H * 0.65) - Math.sin(time * 0.8 + i) * 6;
      const a = life < 0.15 ? life / 0.15 : life > 0.75 ? (1 - life) / 0.25 : 1;
      const flicker = 0.5 + 0.5 * Math.sin(time * (2.2 + (i % 3)) + i * 2.6);
      const sx = S(x), sy = S(y);
      ctx.fillStyle = `rgba(124,224,184,${a * flicker * 0.26})`;
      ctx.fillRect(sx - CELL, sy, CELL, CELL); ctx.fillRect(sx + CELL, sy, CELL, CELL);
      ctx.fillRect(sx, sy - CELL, CELL, CELL); ctx.fillRect(sx, sy + CELL, CELL, CELL);
      ctx.fillStyle = `rgba(188,244,216,${a * flicker * 0.8})`;
      ctx.fillRect(sx, sy, CELL, CELL);
    }
    // and one great slow soul crossing the board, once in a while: a stepped
    // diamond of witch-light with a bright heart and a guttering tail
    const soulT = (time * 9) % (W + 500);
    if (soulT < W + 100) {
      const sx2 = S(soulT - 50);
      const sy2 = S(H * 0.35 + Math.sin(time * 0.6) * 40);
      for (const [r, al] of [[8, 0.07], [4, 0.1]]) {
        ctx.fillStyle = `rgba(124,224,184,${al})`;
        for (let k = -r; k <= r; k += CELL) { const w = r - Math.abs(k); ctx.fillRect(sx2 - w, sy2 + k, w * 2 + CELL, CELL); }
      }
      ctx.fillStyle = "rgba(188,244,216,0.35)";
      ctx.fillRect(sx2, sy2, CELL, CELL);
      for (let t2 = 1; t2 <= 4; t2++) {
        ctx.fillStyle = `rgba(124,224,184,${0.18 - t2 * 0.04})`;
        ctx.fillRect(S(soulT - 50 - t2 * 7), S(H * 0.35 + Math.sin(time * 0.6) * 40 + Math.sin(time * 2 + t2) * 3), CELL, CELL);
      }
    }
    return;
  }

  if (kind === "dust") {
    // the Iron Marches: hard wind, cropped turf, grit moving in straight lines
    for (let i = 0; i < 38; i++) {
      const sp = 90 + (i % 6) * 34;
      const x = (((i * 157.1 + time * sp) % (W + 60)) + W + 60) % (W + 60) - 30;
      const y = ((i * 113.7 + Math.sin(time * 0.9 + i * 2.2) * 9 + time * 8) % H + H) % H;
      if (COAST && inSea(x + ox, y + oy, -4)) continue;
      const len = i % 4 === 0 ? 5 : 3;
      ctx.fillStyle = i % 5 === 0 ? "rgba(206,200,186,0.3)" : "rgba(150,146,138,0.26)";
      ctx.fillRect(S(x), S(y), len, 2);
    }
    // low sheets of dust dragging across the road
    for (let i = 0; i < 2; i++) {
      const gx = ((time * (66 + i * 30) + i * 500) % (W + 340)) - 170;
      const gy = 150 + i * 190 + Math.sin(time * 0.6 + i) * 30;
      ctx.fillStyle = "rgba(196,188,172,0.05)";
      for (let k = 0; k < 10; k++) ctx.fillRect(S(gx + k * 19), S(gy + Math.sin(k * 0.7 + time * 1.2) * 7), 16, 3);
    }
  }
};
