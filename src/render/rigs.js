// ============ RIGS ============
// Every creature on the road and every soldier on the field is a figure from the pixel
// sculptor (pix/pixrigs.js PIX: both facings baked, one sun). This file is the door the board
// draws them through (drawRig, rigFrame, rigDef, rigCrumble), plus the old painters of the two
// sea monsters that have no new figure yet (kraken, krakenarm: rigs-rimebeasts.js).
// Sheets: "walk", "fight", and for fliers "fly" (4 frames each).

import { bakeSprite, PX } from "./paint.js";
import { netify } from "./netlook.js";
import { RIMEBEAST_RIGS, RIMEBEAST_PAINTERS } from "./rigs-rimebeasts.js";
import "./rigs-eagle.js";   // registers the eagle in PIX (pix/pixrigs.js)
import { PIX, hasPix, pixBox, pixRec, lightAt, pixRim, isViewSheet, onHeroStyle, coldFigures } from "./pix/pixrigs.js";
import { dropSheets } from "./pix/sheetfig.js";
import { dropCuts } from "./pix/newhalls/index.js";
import { release, sweepShared } from "./release.js";
import { clearBakes } from "./pix/bake.js";
import { prefs } from "../data/prefs.js";
import { onDay } from "../data/sun.js";

// ---- the roster ----------------------------------------------------------------
// Every type with a figure in pix/pixrigs.js is a rig of that figure: its box (world units,
// symmetric about the feet) and four fight frames. The old painters are gone; the sea
// monsters with no new figure yet (the kraken and its arm) keep theirs (rigs-rimebeasts.js).
// Each entry: { box: { hw, up, down }, fightN, fly?, pix? } (the kraken's: kind and p, for its painter)
export const RIGS = {};
const PAINTERS = {};
Object.assign(RIGS, RIMEBEAST_RIGS); Object.assign(PAINTERS, RIMEBEAST_PAINTERS);
// (a flier's walk sheet is its wingbeat, on the clock, not the ground it covers)
const FLIERS = new Set(["bat", "dragon", "gryphon", "gryphonMount", "gryphonmarshal", "gryphonmarshalMount", "wraith", "wight", "frostowl", "eagle"]);
for (const type of Object.keys(PIX)) RIGS[type] = { box: pixBox(type), fightN: 4, pix: true, fly: FLIERS.has(type) };
// the heroes' style switch (pixrigs.js): a hero's box follows the figure now worn
onHeroStyle(() => { for (const type of Object.keys(RIGS)) if (RIGS[type].pix && hasPix(type)) RIGS[type].box = pixBox(type); });

// A raised foe's whole figure is turned to a corpse: the baked pixels keep their light and shade
// but are drained onto a sallow bone ramp (ivory lights, grey-green shadows), cloth and leather
// keep a hint of their old colour as rotted rags, the outline stays dark, the witch-fire eyes
// stay lit in dark sockets, and the ribs show only across the chest. (Done on the finished
// sprite, so every rig gets it; it measures the figure once per frame: outline, eyes, torso.)
const BONE_LO = [46, 52, 40], BONE_MID = [160, 156, 124], BONE_HI = [236, 228, 192];
// `o`: a figure's PIX `eyes` hint. { amber: true } also takes small amber pixels as eyes (PixelLab foes draw theirs as
// one dull gold pixel the red test misses: the Greenwood troll, Ironclad and wolf), clusters of at most 2; { dark: true }
// takes a dark pixel set in skin in the top 30% (the orc's eyes). `back`: a frame seen from behind, which gets neither.
const boneify = (cv, o = {}) => {
  const c = cv.getContext("2d"), W = cv.width, H = cv.height;
  const img = c.getImageData(0, 0, W, H), d = img.data, n = W * H;
  const solid = new Uint8Array(n), eye = new Uint8Array(n);
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    if (d[i + 3] < 8) continue;
    solid[p] = 1;
    const x = p % W, y = (p / W) | 0;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < x0) return;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  // the eyes: the figures draw them as a few bright warm pixels in the head, in the figure's top part
  for (let p = 0; p < n; p++) {
    if (!solid[p]) continue;
    const i = p * 4, y = (p / W) | 0;
    if (y < y0 + bh * 0.45 && ((d[i] > 165 && d[i] > d[i + 1] + 60 && d[i] > d[i + 2] + 60) || (d[i] > 200 && d[i + 1] > 150 && d[i + 2] < 90))) eye[p] = 1;   // red, orange or yellow
  }
  if (o.dark && !o.back && !eye.some((v) => v)) {
    const lum = (q) => 0.3 * d[q * 4] + 0.59 * d[q * 4 + 1] + 0.11 * d[q * 4 + 2];
    const skin = (q) => solid[q] && d[q * 4 + 3] > 200 && d[q * 4 + 1] >= d[q * 4] && d[q * 4 + 1] > d[q * 4 + 2] + 25 && lum(q) > 110;
    for (let y = y0 + 1; y < y0 + bh * 0.3; y++) for (let x = 1; x < W - 1; x++) {
      const p = y * W + x;
      if (!solid[p] || lum(p) >= 55) continue;
      if ((skin(p - 1) && skin(p + 1)) || ((skin(p - 1) || skin(p + 1)) && skin(p + W))) eye[p] = 1;
    }
  }
  // { cols: ["#rrggbb", ...] }: the figure's own eye colours, exactly (a dull eye no colour test catches: the wolf seen
  // from the front), in clusters of at most 3, only where nothing else found an eye
  if (o.cols && !o.back && !eye.some((v) => v)) {
    const want = new Set(o.cols.map((h) => parseInt(h.slice(1), 16))), hit = [];
    for (let p = 0; p < n; p++) { if (!solid[p]) continue; const i = p * 4, y = (p / W) | 0; if (y < y0 + bh * 0.45 && want.has((d[i] << 16) | (d[i + 1] << 8) | d[i + 2])) hit.push(p); }
    const set = new Set(hit), seen = new Set();
    for (const p of hit) {
      if (seen.has(p)) continue;
      const comp = [p]; seen.add(p);
      for (let c = 0; c < comp.length; c++) for (const q of [comp[c] - 1, comp[c] + 1, comp[c] - W, comp[c] + W, comp[c] - W - 1, comp[c] - W + 1, comp[c] + W - 1, comp[c] + W + 1]) if (set.has(q) && !seen.has(q)) { seen.add(q); comp.push(q); }
      if (comp.length <= 3) for (const q of comp) eye[q] = 1;
    }
  }
  if (o.amber && !o.back && !eye.some((v) => v)) {
    const am = [];
    for (let p = 0; p < n; p++) { if (!solid[p]) continue; const i = p * 4, y = (p / W) | 0; if (y < y0 + bh * 0.45 && d[i] > 170 && d[i + 1] > 110 && d[i + 2] < 90 && d[i] > d[i + 1] + 20) am.push(p); }
    // keep clusters of 1-2 pixels only: a gold trim or a buckle is bigger than an eye
    const set = new Set(am), seen = new Set();
    for (const p of am) {
      if (seen.has(p)) continue;
      const comp = [p]; seen.add(p);
      for (let c = 0; c < comp.length; c++) for (const q of [comp[c] - 1, comp[c] + 1, comp[c] - W, comp[c] + W, comp[c] - W - 1, comp[c] - W + 1, comp[c] + W - 1, comp[c] + W + 1]) if (set.has(q) && !seen.has(q)) { seen.add(q); comp.push(q); }
      if (comp.length <= 2) for (const q of comp) eye[q] = 1;
    }
  }
  // each eye gets its OWN hollow: eye pixels are grouped by column, and a socket grows from a
  // group's box out to the sides and down, never across to its neighbour (the bone between stays light)
  const sr = bh > 80 ? 1 : 2;
  const sock = new Uint8Array(n), cheek = new Uint8Array(n);
  const cols = [];
  for (let p = 0; p < n; p++) if (eye[p]) cols.push(p);
  const groups = [];
  cols.sort((a, b) => (a % W) - (b % W));
  for (const p of cols) {
    const x = p % W, y = (p / W) | 0, g = groups[groups.length - 1];
    if (g && x - g.x1 <= 2) { g.x1 = x; if (y < g.y0) g.y0 = y; if (y > g.y1) g.y1 = y; }
    else groups.push({ x0: x, x1: x, y0: y, y1: y });
  }
  groups.forEach((g, gi) => {
    const L = gi > 0 ? 0 : sr, R = gi < groups.length - 1 ? 0 : sr;   // never toward the other eye
    for (let yy = g.y0; yy <= g.y1 + sr; yy++) for (let xx = g.x0 - L; xx <= g.x1 + R; xx++) {
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      const q = yy * W + xx; if (solid[q] && !eye[q]) sock[q] = 1;
    }
  });
  // the ribcage: a torso band of an upright figure (not the beasts: they are long, not tall)
  const upright = bh > bw * 1.05 && (o.h || H) < 100;   // (a troll's chest is mostly arm: no ribs)
  const rt = y0 + bh * 0.38, rb = y0 + bh * 0.66, rcx = (x0 + x1) / 2, rhw = bw * 0.2;
  for (let p = 0; p < n; p++) {
    if (!solid[p]) continue;
    const i = p * 4, x = p % W, y = (p / W) | 0;
    if (eye[p]) { d[i] = 150; d[i + 1] = 255; d[i + 2] = 110; continue; }   // the witch-fire eye
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const luma = 0.3 * r + 0.59 * g + 0.11 * b;
    // edge of the figure: kept dark as the outline
    const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1 || !solid[p - 1] || !solid[p + 1] || !solid[p - W] || !solid[p + W];
    // how coloured the pixel was: skin and cloth are, steel and bone mostly are not
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx > 0 ? (mx - mn) / mx : 0;
    let t = Math.min(1, Math.max(0, (luma - 36) / 175));              // 0 dark .. 1 light
    t = Math.round(t * 5) / 5;                                        // five steps: shading stays, noise goes
    let R, G, B;
    if (t < 0.5) { const k = t / 0.5; R = BONE_LO[0] + (BONE_MID[0] - BONE_LO[0]) * k; G = BONE_LO[1] + (BONE_MID[1] - BONE_LO[1]) * k; B = BONE_LO[2] + (BONE_MID[2] - BONE_LO[2]) * k; }
    else { const k = (t - 0.5) / 0.5; R = BONE_MID[0] + (BONE_HI[0] - BONE_MID[0]) * k; G = BONE_MID[1] + (BONE_HI[1] - BONE_MID[1]) * k; B = BONE_MID[2] + (BONE_HI[2] - BONE_MID[2]) * k; }
    // rags: coloured cloth and leather keep a quarter of their own hue, dimmed (skin green is dropped)
    const skin = g > r && g >= b;
    if (sat > 0.22 && !skin) { const m = 0.28; R = R * (1 - m) + r * 0.7 * m * 1.6 * 0.6; G = G * (1 - m) + g * 0.7 * m * 1.6 * 0.6; B = B * (1 - m) + b * 0.7 * m * 1.6 * 0.6; R *= 0.78; G *= 0.78; B *= 0.78; }
    else if (skin && sat > 0.18) { R *= 0.97; G *= 0.97; B *= 0.9; }  // sallow, gone off
    if (edge || luma < 40) { R = Math.min(R, 34); G = Math.min(G, 40); B = Math.min(B, 32); }
    if (sock[p]) { R = 22; G = 26; B = 22; }
    else if (cheek[p]) { R *= 0.62; G *= 0.68; B *= 0.6; }
    else if (upright && y > rt && y < rb && Math.abs(x - rcx) < rhw && t > 0.2) {
      const row = (y - rt) / 6 | 0;                                   // ribs: dark gaps, rows 3 art px apart, short at the ends
      const ph = ((y - rt) % 6);
      if (ph < 2 && Math.abs(x - rcx) < rhw - Math.abs(row - 2) * 2) { R *= 0.55; G *= 0.6; B *= 0.52; }
    }
    d[i] = R; d[i + 1] = G; d[i + 2] = B;
  }
  c.putImageData(img, 0, 0);
};

export const hasRig = (type) => !!RIGS[type];
export const rigDef = (type) => RIGS[type];
export { hasPix };

// ---- the new figures behind the old doors ------------------------------------
// A pix frame's looks, made once each: "white" (the hit flash), "revived" (bone).
const lookOf = (rec, variant, type) => {
  if (!variant) return rec.cv;
  const looks = rec.looks || (rec.looks = {});
  if (looks[variant]) return looks[variant];
  const cv = document.createElement("canvas"); cv.width = rec.cv.width; cv.height = rec.cv.height;
  const c = cv.getContext("2d"); c.drawImage(rec.cv, 0, 0);
  if (variant === "white") { c.globalCompositeOperation = "source-in"; c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, cv.width, cv.height); }
  else if (variant === "revived") boneify(cv, { ...((type && PIX[type]?.eyes) || {}), back: !!rec.back, h: rec.sheet?.h });   // (h: its whole sheet's height, not the cut frame's)
  else if (variant === "net") { const big = netify(cv, 1, rec.cut); if (big) return (looks[variant] = big); }   // (a net may spill past the frame: netify's canvas carries `.pad`)
  return (looks[variant] = cv);
};
// the rig's symmetric box a frame is handed out in, and where the frame's own picture stands in it (art px). A sculpted
// frame's picture is cut to what is drawn (pix/bake.js `cut`): in the box it has its whole sheet's height again.
const standOf = (type, rec) => {
  const [x, y] = rec.cut || [0, 0], B = rec.sheet || rec.cv, w = B.w || B.width, h = B.h || B.height, ox = rec.ox + x;
  const hw = Math.max(pixBox(type).hw, ox / 2, (w - ox) / 2);
  return { w: hw * 4, h, x: hw * 2 - rec.ox, y };
};
// rigFrame's answer for a pix type: the frame set in the rig's symmetric box, as
// every caller that measures or copies a frame expects (icons, the death crumble)
const pixSprite = (type, sheet, frame, variant) => {
  const rec = pixRec(type, sheet, frame), key = "box" + variant;
  if (rec[key]) return rec[key];
  // the anchor is the FRAME's own (drawPix's): a sheet figure's clips are trimmed one by one, so its BOX, the tallest and
  // widest clip, set the walk's crumble, burn, mist and health bar too high (a fist raised in the attack), 2026-12-23
  const B = standOf(type, rec), cv = document.createElement("canvas");
  cv.width = B.w; cv.height = B.h;
  cv.getContext("2d").drawImage(lookOf(rec, variant, type), B.x, B.y);
  return (rec[key] = { cv, ax: B.w / 4, ay: (rec.oy + B.y) / 2 });
};
// drawRig's work for a pix type: the frame baked for the way it faces (one sun),
// then whatever light falls on it, its own glow, and its blow's effect
const drawPix = (ctx, type, x, y, dir, sheet, frame, variant, alpha, aim) => {
  const left = dir < 0 && !isViewSheet(sheet), rec = pixRec(type, sheet, frame, left, aim), w = rec.cv.width / 2, h = rec.cv.height / 2, ax = rec.ox / 2, ay = rec.oy / 2;
  const look = lookOf(rec, variant, type), pad = (look.pad || 0) / 2, own = left || alpha !== 1;
  // (only a mirrored or faded figure needs the pen saved: the rest, half a crowd, is laid straight where it stands)
  let X = x - ax, Y = y - ay;
  if (own) { ctx.save(); if (alpha !== 1) ctx.globalAlpha *= alpha; ctx.translate(x, y); if (left) ctx.scale(-1, 1); X = -ax; Y = -ay; }
  ctx.drawImage(look, X - pad, Y - pad, look.width / 2, look.height / 2);
  if (!variant) {
    if (prefs.spellLight !== false) {
      const L = !rec.flat || rec.rimFrom ? lightAt(x, y) : null;   // (a ready-drawn figure without normals has no rim to lay)
      if (L) { const a = ctx.globalAlpha, rim = pixRim(rec, (L.dx >= 0 ? 1 : -1) * (left ? -1 : 1), L.col); ctx.globalAlpha = a * Math.min(1, L.k); ctx.drawImage(rim, X, Y, w, h); if (L.k > 1) { ctx.globalAlpha = a * Math.min(1, L.k - 1); ctx.drawImage(pixRim(rec, (L.dx >= 0 ? 1 : -1) * (left ? -1 : 1), L.col, true), X, Y, w, h); } ctx.globalAlpha = a; }   // k > 1: the outer line alone burns brighter (the sunset's amber, sunset.js)
      if (rec.glow) ctx.drawImage(rec.glow, X, Y, w, h);
    }
    if (rec.fx && PIX[type].fx) ctx.drawImage(rec.fx, X, Y, w, h);
  }
  if (own) ctx.restore();
};

const CACHE = new Map();
export const resetRigBakes = () => CACHE.clear();

// A frame's bare picture and its anchor, for what only reads the figure's outline (statusfx.js): no boxed copy is made of it.
// `stand`: the box that copy would have been (iron/storm.js measures by it).
export const rigSil = (type, sheet, frame) => {
  if (!hasPix(type)) return rigFrame(type, sheet, frame);
  const rec = pixRec(type, sheet, frame);
  return rec.sil || (rec.sil = { cv: rec.cv, ax: rec.ox / 2, ay: rec.oy / 2, stand: standOf(type, rec) });
};
// A frame exactly as drawRig lays it (its look for `variant` and `aim`), with its feet in art pixels: { cv, ox, oy, of }, `of` the
// cache's own record of it. For what redraws the figure itself (icestatue.js).
export const rigLook = (type, sheet, frame, left, variant = "", aim = 0) => {
  if (!hasPix(type)) { const f = rigFrame(type, sheet, frame, variant); return { cv: f.cv, ox: f.ax * PX, oy: f.ay * PX, of: f }; }
  const rec = pixRec(type, sheet, frame, left, aim), cv = lookOf(rec, variant, type);
  return { cv, ox: rec.ox, oy: rec.oy, of: variant ? cv : rec };
};
// A baked frame: { cv, ax, ay } with the anchor (feet, centre) inside it.
export const rigFrame = (type, sheet, frame, variant = "") => {
  if (hasPix(type)) return pixSprite(type, sheet, frame, variant);
  // the old rigs know walk and fight sheets and whole frames: a standing soldier is walk 0
  if (sheet === "idle" || sheet === "atk") { sheet = sheet === "atk" ? "fight" : "walk"; frame = 0; }
  if (typeof frame === "number") frame = Math.floor(frame);
  const key = `${type}|${sheet}|${frame}|${variant}`;
  let sp = CACHE.get(key);
  if (sp) return sp;
  const def = RIGS[type];
  const { hw, up, down } = def.box;
  let p = def.p;
  // "sky": a bowman's fight frames with the aim raised high (Wren's Arrow
  // Volley, rigs-crown.js); any other rig paints it as its fight
  const pose = sheet === "fight" || sheet === "sky" || sheet === "sweep" ? "fight" : "walk";
  const cv = bakeSprite(hw * 2, up + down, (c) => { c.translate(hw, up); PAINTERS[def.kind](c, { ...p, pose, frame, sky: sheet === "sky", sweep: sheet === "sweep" }); });
  // the painter leaves its scale and anchor on the context; flood in pixels
  if (variant === "white") { const c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, cv.width, cv.height); }
  if (variant === "revived") boneify(cv);
  if (variant === "net") { const big = netify(cv, PX); if (big) { sp = { cv: big, ax: hw + (big.pad || 0) / PX, ay: up + (big.pad || 0) / PX }; CACHE.set(key, sp); return sp; } }
  sp = { cv, ax: hw, ay: up };
  CACHE.set(key, sp);
  return sp;
};

export const drawRig = (ctx, type, x, y, dir, sheet, frame, variant = "", alpha = 1, aim = 0) => {
  if (hasPix(type)) { drawPix(ctx, type, x, y, dir, sheet, frame, variant, alpha, aim); return; }
  const { cv, ax, ay } = rigFrame(type, sheet, frame, variant);
  const w = cv.width / PX, h = cv.height / PX;
  if (alpha !== 1) { ctx.save(); ctx.globalAlpha *= alpha; }
  if (dir >= 0) ctx.drawImage(cv, x - ax, y - ay, w, h);
  else { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(cv, -ax, -ay, w, h); ctx.restore(); }
  if (alpha !== 1) ctx.restore();
};

// ---- the death crumble ----
// A fallen foe comes apart pixel by pixel (every other art pixel of a frame, a square unit each; draw.js), but the pixels fly
// in only LAYERS 13 ways: so each frame's are laid out once as 13 strips side by side, one a way, at the board's two pixels a
// unit with a clear pixel round each, and a death is at most 13 stamps a frame, not a square at a time (a troll 1,172, a ram 2,123).
// { cv, w, h: a strip's size in pixels; x0, y0: its corner in world units from the anchor; n: how many squares each strip holds }
// `sheet`: the walk it died in ("walk", or a pix figure's walkFront / walkBack / walkU...: march.js)
export const LAYERS = 13;
const CRUMBS = new Map(), CRUMB_BUDGET = 12 * 1024 * 1024;   // (an orc is 0.3 MB a view, a ram 1.4; the longest unasked go first)
let crumbBytes = 0;
const dropCrumb = (key) => { const { cv } = CRUMBS.get(key); crumbBytes -= cv.width * cv.height * 4; release(cv); CRUMBS.delete(key); };
export const rigCrumble = (type, variant = "", sheet = "walk") => {
  if (!hasPix(type)) sheet = "walk";
  const key = `${type}|${variant}|${sheet}`;
  let s = CRUMBS.get(key);
  if (s) { CRUMBS.delete(key); CRUMBS.set(key, s); return s; }   // (longest unasked first)
  const { cv: src, ax, ay } = rigFrame(type, sheet, 0, variant), W = src.width, H = src.height, d = src.getContext("2d").getImageData(0, 0, W, H).data;
  const px = [];
  let l = W, r = 0, t = H, b = 0;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 120) { px.push(x, y); if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
  if (!px.length) l = r = t = b = 0;
  const w = r - l + 4, h = b - t + 4, cv = document.createElement("canvas"), n = new Uint16Array(LAYERS);
  cv.width = w * LAYERS; cv.height = h;
  const c = cv.getContext("2d"), img = c.createImageData(cv.width, h), o = new Uint32Array(img.data.buffer), p = new Uint32Array(d.buffer);
  for (let i = 0; i < px.length; i += 2) {
    const q = ((i / 2) * 7919) % LAYERS, k = (px[i + 1] - t + 1) * cv.width + q * w + px[i] - l + 1;
    n[q]++; o[k] = o[k + 1] = o[k + cv.width] = o[k + cv.width + 1] = p[px[i + 1] * W + px[i]] | 0xff000000;   // (every square solid)
  }
  c.putImageData(img, 0, 0);
  s = { cv, w, h, x0: (l - 1) / PX - ax, y0: (t - 1) / PX - ay, n };
  CRUMBS.set(key, s); crumbBytes += cv.width * h * 4;
  if (hasPix(type)) { const rec = pixRec(type, sheet, 0), box = "box" + variant; release(rec[box]?.cv); delete rec[box]; }   // (the boxed copy was only to be read)
  for (const k of CRUMBS.keys()) { if (crumbBytes <= CRUMB_BUDGET || k === key) break; dropCrumb(k); }
  return s;
};
// The figures changed under them (Settings' "New heroes" / "New towers"): all of them go. A new sun changes only a sculpted
// figure's light, so the ready-drawn ones, nearly every foe, stay.
onHeroStyle(() => { for (const k of [...CRUMBS.keys()]) dropCrumb(k); });
onDay(() => { for (const k of [...CRUMBS.keys()]) if (!PIX[k.split("|")[0]]?.fig.sheet) dropCrumb(k); });

// A level's start (CrownguardGame.jsx freshFigures, before the new level is drawn): every figure's frames, ready-drawn or sculpted,
// the halls' crews and moving parts, every crumble, and the shared effects the last level never asked for (release.js) go back,
// so a session no longer piles up level on level. The new level's own come in as they are first drawn.
export const dropFigures = () => { dropSheets(); dropCuts(); clearBakes(); coldFigures(); for (const k of [...CRUMBS.keys()]) dropCrumb(k); sweepShared(); };
