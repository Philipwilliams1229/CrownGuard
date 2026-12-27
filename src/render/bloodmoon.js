// ============ THE BLOOD MOON: its look (2026-11-21) ============
// Engine: engine/weather.js `bloodmoon` (w.k 0 -> 1 as the red light creeps in over ~20 s, holds,
// fades). There is NO moon in the picture: the light comes from the upper left, just off the
// board, a raking red key light, and the board falls darker toward the lower right.
//
//   bloodmoonPaint(ctx, g, w)    the painter (weatherfx.js PAINTERS.bloodmoon), over everything:
//                                the shade, the red rake, the lamps' bloom, then the undead's eyes
//   bloodmoonGround(ctx, g, w)   under the actors (weatherfx.js GROUND): the lamps' pools on the ground
//   moonKeyLight(g)              draw.js: one far light at the upper left, so every figure catches
//                                a red rim on its upper-left edge (pixrigs LIGHTS / rimOf)
//   noteEyes(...)                enemies.js: an undead foe asks for its eyes to glow this frame
//
// Torchlight is nightlight.js (reusable: night maps will call the same functions); the hall
// seam (pix/halls.js) notes each hall's torch there. The shade and the rake are baked once as
// ordered-dither art-pixel layers (no per-frame getImageData, no gradients), so the cost is a
// few full-board blits.
import { W, H } from "../data/constants.js";
import { ENEMIES } from "../data/enemies.js";
import { PIX, pixRec, hasPix, isViewSheet } from "./pix/pixrigs.js";
import { nightTick, nightOff, nightOn, drawLampPools, drawLampBloom, swapLamps } from "./nightlight.js";
import { drawTorchesLate } from "./torchflame.js";
import { lightingOn } from "../data/prefs.js";
import { VIEW, viewH, viewKey, isBoardView } from "./view.js";
import { sunCurves, drawLongShadows, drawHallShadows, sunFrame, SUN, SUN_KEY, SUN_RIM } from "./sunset.js";
import { LOD } from "./lod.js";
import { release, releaseDeep } from "./release.js";
import { rectsOf, laySparse } from "./sparse.js";

const PX = 2;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ---- the red key light's reach over the board (0 at the corner it comes from, 1 far side) ----
// A raking light: it travels along the diagonal, a little more across than down the board.
const reach = (x, y) => clamp01((x * 0.62 + y * 0.74) / (W * 0.62 + H * 0.74));

// The layers are board-sized and laid a little stretched over the board's own rect (-8, -8, W + 16, H + 16).
// Since 2026-12-11 a screen of another shape shows land past the board (render/view.js VIEW): there the
// layers are baked over the whole VIEW instead, each cell reading the board-sized layer's own pattern at
// the matching point (so the board looks as it did), and running on, unclamped, past its edges: the night,
// its red and the amber come in over the margin with no line. A board-only view keeps the board-sized bake.
let LAYERS = null, BAKING = null;
const SHADE_A = [0, 0.3, 0.42, 0.54, 0.66, 0.78, 0.9].map((a) => Math.round(a * 255)), RAKE_A = [0, 0.05, 0.1, 0.16, 0.22, 0.3].map((a) => Math.round(a * 255));   // the steps' alphas
const startBake = () => {
  const full = !isBoardView();
  const fx0 = full ? Math.floor(VIEW.x0) : 0, fy0 = full ? Math.floor(VIEW.y0) : 0;
  const w = full ? Math.ceil(VIEW.x1) - fx0 : W, h = full ? Math.ceil(VIEW.y1) - fy0 : H;   // one cell per board unit (2 screen pixels at RES 2)
  const mk = () => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d"); return { cv, c, img: c.createImageData(w, h) }; };
  return { key: viewKey(), full, fx0, fy0, w, h, shade: mk(), rake: mk(), warm: mk(), row: 0 };
};
// `rows` of it at a time (the idle warm-up); null until it is whole
const bakeLayers = (rows = 1e9) => {
  const k0 = viewKey();
  if (!BAKING || BAKING.key !== k0) { releaseDeep(BAKING); BAKING = startBake(); }
  const { key, full, fx0, fy0, w, h, shade, rake, warm } = BAKING, end = Math.min(h, BAKING.row + rows);
  const sd = shade.img.data, rd = rake.img.data, wd = warm.img.data;
  // a world point's place in the old board-sized layer (laid over -8 .. W + 8)
  const ku = W / (W + 16), kv = H / (H + 16);
  for (let j = BAKING.row; j < end; j++) for (let i = 0; i < w; i++) {
    const x = full ? (fx0 + i + 0.5 + 8) * ku : i + 0.5, y = full ? (fy0 + j + 0.5 + 8) * kv : j + 0.5;
    const r = reach(x, y), o = (j * w + i) * 4, b = BAYER[(full ? ((j + fy0) & 3) : (j & 3)) * 4 + (full ? ((i + fx0) & 3) : (i & 3))] - 0.5;
    // the shade, MULTIPLIED over the board (lead, 2026-11-21: laid on plain it greyed the board to
    // mauve): night that darkens and reddens, lighter at the lit corner, six dithered steps
    const dark = 0.45 + 0.5 * Math.pow(r, 1.1);
    const ls = Math.round(clamp01(dark + b * 0.12) * 6);
    if (ls > 0) { sd[o] = 74; sd[o + 1] = 22; sd[o + 2] = 44; sd[o + 3] = SHADE_A[ls]; }
    // the rake: red light laid on by 'lighter', brightest at the upper-left corner, an elliptical reach
    // that stretches along the diagonal, in steps
    const d = Math.hypot((x + 40) / (W * 0.95), (y + 40) / (H * 1.1));
    const lr = d >= 1 ? 0 : Math.round(clamp01(Math.pow(1 - d, 1.3) + b * 0.18) * 5);   // (past its reach the dither alone never lights a step)
    if (lr > 0) { rd[o] = 255; rd[o + 1] = 24 + lr * 3; rd[o + 2] = 30; rd[o + 3] = RAKE_A[lr]; }
    // the low sun's warm rake (the sunset, before the moon): the same reach, amber
    if (lr > 0) { wd[o] = 255; wd[o + 1] = 120 + lr * 10; wd[o + 2] = 36; wd[o + 3] = RAKE_A[lr]; }
  }
  BAKING.row = end;
  if (end < h) return null;
  BAKING = null;
  shade.c.putImageData(shade.img, 0, 0); rake.c.putImageData(rake.img, 0, 0); warm.c.putImageData(warm.img, 0, 0);
  return { shade: shade.cv, rake: rake.cv, warm: warm.cv, lit: rectsOf(rake.img), key, full, x: fx0, y: fy0, w, h };   // (`lit`: where the red falls; the amber falls there too)
};
const layers = () => {
  if (!LAYERS || LAYERS.key !== viewKey()) { drop(); LAYERS = bakeLayers(); }
  return LAYERS;
};
const drop = () => { if (LAYERS) for (const k of ["shade", "rake", "warm"]) release(LAYERS[k]); LAYERS = null; };
// (weatherfx.js) baked in idle time, a strip of rows a slice, before the sun sets and not in the frame it does; and, on a
// level without the moon, the three view-sized layers (8 MB on a phone) handed back
export const MOON_SLICES = 8;
export const warmMoon = () => { if (lightingOn() && LAYERS?.key !== viewKey()) { drop(); LAYERS = bakeLayers(Math.ceil(viewH() / MOON_SLICES)); } };
export const dropMoon = () => { drop(); releaseDeep(BAKING); BAKING = null; };
export const resetMoon = () => { EYELIST = []; };   // a new battle: none of the last one's eyes
// lay one baked layer where it belongs
const blit = (ctx, cv, rects = null) => {
  const L = LAYERS;
  if (L.full && rects) laySparse(ctx, cv, rects, L.x, L.y);
  else if (L.full) ctx.drawImage(cv, L.x, L.y, L.w, L.h);
  else ctx.drawImage(cv, -8, -8, W + 16, H + 16);
};

// ---- the eyes: found in the baked frame, glowed where the figure has them ----
// The figures draw eyes as a few bright flat pixels in the head (red, orange, yellow or witch-fire
// green; boneify in rigs.js finds them the same way). We read them from the frame's own pixels, once
// per frame canvas (cached), so a glow always sits in its figure's sockets, in every frame and facing.
// Nothing is drawn for the BACK view (the head faces away) and a frame with no eye pixels glows nothing.
const EYES = new WeakMap();
let bakedAt = -1, bakedN = 0;
const isEyeStrict = (r, g, b) => (r > 165 && r > g + 60 && r > b + 60) || (g > 190 && b > 140 && r < 140 && g < 236 && g > r + 50);   // red, or witch-fire green
const isEyeLoose = (r, g, b) => (r > 200 && g > 150 && b < 90) || (g > 200 && b < 110 && r > 140 && g > r + 12);          // orange, yellow, yellow-green (gold trim matches too, so a last resort)
// `o` (a PixelLab foe's PIX entry `eyes`, pix/pixrigs.js): { top } the share of the figure's height the head lies in
// (default 0.45), { spot } the most pixels one eye may be (a long teal hood rim or a rune is not an eye; default any),
// { loose: false } never fall back to the orange / yellow test (a ghast's yellow sores)
export const eyeSprite = (rec, o = {}) => {
  const cv = rec.cv;
  if (EYES.has(cv)) return EYES.get(cv);
  const w = cv.width, h = cv.height;
  // (a sheet frame that says where its eyes are, sheetfig.js, is taken at its word, none included, and never read back:
  // a read stops the frame until the GPU has caught up, and up to four frames were read in one)
  let d = null, y0 = h, y1 = 0, lim = 0;
  if (!rec.eyes) {
    d = cv.getContext("2d").getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
    lim = y0 + (y1 - y0 + 1) * (o.top ?? 0.45);
  }
  const spots = (pts) => {   // keep only clusters (8-connected) of at most o.spot pixels
    if (!o.spot) return pts;
    const key = new Map(pts.map((p, i) => [p[1] * w + p[0], i])), seen = new Set(), out = [];
    for (let i = 0; i < pts.length; i++) {
      if (seen.has(i)) continue;
      const comp = [i]; seen.add(i);
      for (let c = 0; c < comp.length; c++) { const [x, y] = pts[comp[c]]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = key.get((y + dy) * w + x + dx); if (j != null && !seen.has(j)) { seen.add(j); comp.push(j); } } }
      if (comp.length <= o.spot) for (const j of comp) out.push(pts[j]);
    }
    return out;
  };
  const scan = (test) => { const out = []; for (let y = y0; y < lim; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 200 && test(d[i], d[i + 1], d[i + 2])) out.push([x, y]); } return spots(out); };
  let pts = rec.eyes || scan(isEyeStrict);
  if (!rec.eyes && (!pts.length || pts.length > 30) && o.loose !== false) pts = scan(isEyeLoose);
  let s = null;
  if (pts.length && pts.length <= 30) {
    let bx0 = w, bx1 = 0, by0 = h, by1 = 0;
    for (const [x, y] of pts) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    const P = 3, sw = bx1 - bx0 + 1 + P * 2, sh = by1 - by0 + 1 + P * 2, sc = document.createElement("canvas");
    sc.width = sw; sc.height = sh;
    const c = sc.getContext("2d"), has = new Set(pts.map(([x, y]) => (y - by0 + P) * sw + (x - bx0 + P)));
    // a red haze round each eye: one pixel solid-ish, a second ring dithered thin
    for (const [x, y] of pts) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const q = (y - by0 + P + dy) * sw + (x - bx0 + P + dx); if (has.has(q)) continue;
      const ring = Math.max(Math.abs(dx), Math.abs(dy));
      if (ring === 1) { c.fillStyle = "rgba(220,24,24,0.42)"; c.fillRect(x - bx0 + P + dx, y - by0 + P + dy, 1, 1); }
      else if (((x + y + dx + dy) & 1) === 0) { c.fillStyle = "rgba(170,10,22,0.22)"; c.fillRect(x - bx0 + P + dx, y - by0 + P + dy, 1, 1); }
    }
    for (const [x, y] of pts) { c.fillStyle = "#ff3a2a"; c.fillRect(x - bx0 + P, y - by0 + P, 1, 1); }
    // the brightest pixel of a bigger eye is hot
    if (pts.length >= 4) for (const [x, y] of pts) if (((x - bx0) + (y - by0)) % 3 === 0) { c.fillStyle = "#ff9a78"; c.fillRect(x - bx0 + P, y - by0 + P, 1, 1); }
    s = { cv: sc, x0: bx0 - P, y0: by0 - P };
  }
  EYES.set(cv, s);
  return s;
};

let EYELIST = [];
const UNDEAD = new Map();
const undead = (e) => {
  if (e.revived || e.haunts) return true;
  let u = UNDEAD.get(e.type);
  if (u === undefined) { u = ENEMIES[e.type]?.faction === "hollow"; UNDEAD.set(e.type, u); }
  return u;
};
// enemies.js, after the figure is drawn: the undead foe's eyes this frame (drawn later, over the shade)
export const noteEyes = (e, skin, x, y, face, sheet, frame, aim, time) => {
  if (!nightOn(time) || sheet === "walkBack" || sheet === "shootBack" || !hasPix(skin) || !undead(e) || EYELIST.length > 400) return;
  const left = face < 0 && !isViewSheet(sheet), rec = pixRec(skin, sheet, frame, left, aim);
  if (!EYES.has(rec.cv)) { if (time !== bakedAt) { bakedAt = time; bakedN = 0; } if (bakedN++ >= 4) return; }
  const s = eyeSprite(rec, PIX[skin]?.eyes);
  if (s) EYELIST.push({ s, rec, x, y, left, ph: e.id || 0 });
};
const drawEyes = (ctx, time, a) => {
  const pa = ctx.globalAlpha;
  for (const q of EYELIST) {
    const fl = [1, 0.92, 1, 0.84, 0.96, 1, 0.88, 0.96][Math.floor(time * 7 + q.ph) & 7];
    ctx.globalAlpha = a * fl;
    ctx.save(); ctx.translate(q.x, q.y); if (q.left) ctx.scale(-1, 1);
    ctx.drawImage(q.s.cv, (q.s.x0 - q.rec.ox) / PX, (q.s.y0 - q.rec.oy) / PX, q.s.cv.width / PX, q.s.cv.height / PX);
    ctx.restore();
  }
  ctx.globalAlpha = pa;
  EYELIST = [];
};

// ---- draw.js: the key lights for the figures' rims ----
// The moon's clock w.k is also the SUN's (render/sunset.js sunCurves): amber first, red after.
const curvesOf = (g) => { const w = g.weather; return w && w.paint === "bloodmoon" && w.k > 0.02 ? sunCurves(clamp01(w.k)) : null; };
export const moonKeyLight = (g) => curvesOf(g)?.red || 0;
export const moonLights = (g, add) => {
  const c = curvesOf(g);
  if (!c) return;
  if (c.amber > 0.02) add(SUN_KEY.x, SUN_KEY.y, SUN_KEY.r, SUN_KEY.col, SUN_RIM * c.amber);
  if (c.red > 0.02) add(MOON_KEY.x, MOON_KEY.y, MOON_KEY.r, MOON_KEY.col, 0.3 * c.red);
};
export const MOON_KEY = { x: -150, y: -130, r: 1500, col: "#ff4a38" };

// ---- the painter ----
// The night is laid in two layers (lead, 2026-11-22; owner: "a little bit too hard to see ... increase
// contrast on the towers"): the full shade goes on the GROUND (bloodmoonGround, before the halls and
// figures are drawn), and only SHADE_ACTORS of it over them, so towers, soldiers and foes stand out
// lighter against the dark land. The fade follows k continuously (it was stepped in eighths, owner:
// "the fading in and out was kind of choppy").
const SHADE_GROUND = 0.85, SHADE_ACTORS = 0.5, WARM = 0.8;   // actors 0.4 -> 0.5 (owner, 2026-11-22: "a liiiitttle bit more dark to the towers")
const shade = (ctx, a) => {
  layers();
  const prevOp = ctx.globalCompositeOperation, pa = ctx.globalAlpha;
  ctx.globalAlpha = a;
  ctx.globalCompositeOperation = "multiply";
  blit(ctx, LAYERS.shade);
  ctx.globalCompositeOperation = prevOp;
  ctx.globalAlpha = pa;
};
// The sun sets first (render/sunset.js, owner's pick 2026-11-22: long shadows, an amber rim, no
// colour wash), then the night's shade, the lamps and the moon's red come in behind it. A small slow
// swell keeps the light alive between waves too (g.time).
// (`held`: "Lighting effects" was just switched on in mid-battle and the layers are still on their way, weatherfx.js: the
// flat wash stays until they are there)
export const bloodmoonPaint = (ctx, g, w, held = false) => {
  const c = sunCurves(clamp01(w.k)), t = g.time;
  if (!lightingOn() || held) {
    // "Lighting effects" off (owner, 2026-12-17: the phone ran hot): none of the night's blended layers, lamps,
    // eyes or rims, only ONE cheap flat wine wash (plain alpha, no blend mode) so the board still reads as a
    // blood moon. nightTick is never called, so nothing notes a lamp or queues a late torch.
    drawTorchesLate(ctx);   // flames queued before the switch went off
    if (c.shade > 0.01) { const pa = ctx.globalAlpha; ctx.globalAlpha = 1; ctx.fillStyle = `rgba(48,6,26,${(0.34 * c.shade).toFixed(3)})`; ctx.fillRect(VIEW.x0 - 8, VIEW.y0 - 8, VIEW.x1 - VIEW.x0 + 16, VIEW.y1 - VIEW.y0 + 16); ctx.globalAlpha = pa; }   // the whole VIEW (render/view.js)
    return;
  }
  nightTick(t);
  layers();
  const prevOp = ctx.globalCompositeOperation, pa = ctx.globalAlpha;
  const swell = 0.96 + 0.04 * Math.sin(t * 0.7);
  // a lighter shade over the actors, then the low sun's amber and the moon's red from the upper left
  shade(ctx, c.shade * SHADE_ACTORS);
  ctx.globalCompositeOperation = "lighter";
  if (c.amber > 0.01) { ctx.globalAlpha = WARM * c.amber; blit(ctx, LAYERS.warm, LAYERS.lit); }
  if (c.red > 0.01) { ctx.globalAlpha = c.red * swell; blit(ctx, LAYERS.rake, LAYERS.lit); }
  ctx.globalCompositeOperation = prevOp;
  // each hall's torches as light
  ctx.globalAlpha = c.lamps;
  drawLampBloom(ctx, t);
  swapLamps();
  // the undead's eyes, over the shade: they are the brightest thing on the board
  drawEyes(ctx, t, Math.min(1, c.red * 1.4));
  ctx.globalAlpha = pa;
  // the halls' and the castle's flames, queued while the night was on: a fire is a light, not shaded (torchflame.js)
  drawTorchesLate(ctx);
};
export const bloodmoonGround = (ctx, g, w, held = false) => {
  const k = clamp01(w.k);
  if (k < 0.01) return;
  if (!lightingOn() || held) {
    // off: no ground shade, long shadows or lamp pools (see bloodmoonPaint). Disarm everything the night had armed:
    // a PAUSED game's clock never moves, so the old stamps would otherwise stay "this frame" (torches queued and
    // never drawn, the castle and halls still amber, foes with no foot shadow).
    nightOff(); SUN.t = -1; SUN.list = []; LOD.long = LOD.longMen = LOD.longFliers = -1;
    return;
  }
  const c = sunCurves(k);
  nightTick(g.time);
  // the land's full night, under everything standing on it
  shade(ctx, c.shade * SHADE_GROUND);
  // the long shadows of the setting sun (and, shorter, of the moon), laid on the land
  drawLongShadows(ctx, g, c.len, c.shadow);
  drawHallShadows(ctx, c.len, c.shadow);
  sunFrame(g.time, c);   // the halls drawn next note themselves (shadow next frame) and take the amber line
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = c.lamps;
  drawLampPools(ctx, g.time);
  ctx.globalAlpha = pa;
};
