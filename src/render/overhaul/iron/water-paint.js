// Ironford's granite gorge: the colour pass (field -> RGBA overlay), the loaf-stone faces, the boulders (builder W,
// ported from concept/ovi5-water.js option B, the owner's pick). Called from water.js inside the bake only.
import { DAY } from "../../../data/sun.js";
import { HFACE, clamp, sstep, hs, vn, bay, lineAt, probe } from "../field.js";
import { WA, FOAM, FOAM2, SKY, ROCK, SLATE, ITURF, GRAN, RUST, WEED, MOSS, hex, lerp, mul, hour, faceTone, KI_LIP, KI_CUT, KI_REEDS, KI_QUAY } from "./water-kit.js";
const PALW = SLATE;   // the walled river's and the tank's dressed stone
const STAIN = hex("#8a5a34"), ALGAE = hex("#5a7a4a"), LICHEN = hex("#9aa65a"), COPE_MOSS = hex("#7a8a50"), RUSH = hex("#6a5a30"), SEDGE = hex("#4a4a30");   // (parsed once, not a pixel at a time)
const ST = { lw0: 18, lw1: 18, apron: 14 };
export const GORGE = { cut: 24, faceMax: 24 };
export const KINDS = { gorge: { cut: 24, quay: 14, faceMax: 24, sq: 0.75, def: "cut" }, walled: { cut: 14, quay: 22, faceMax: 24, sq: 0.7, def: "quay" }, tank: { cut: 14, quay: 7, faceMax: 24, sq: 0.7, def: "quay" } };
// lit on its top-left, a dark gap between; `depth` runs from the water up the bank
function wallFace(hf, fw, e, X, Y, s, tone, HR) {
    if (e < 1.6) return PALW[Math.min(5, Math.round(tone + 1.8))];                      // the coping, lit from above
  if (e < 2.4) return PALW[Math.max(0, Math.round(tone - 1.8))];                      // its shadow line
  const ee = e - 2.4, ch = 3.5, row = Math.floor(ee / ch), off = (row & 1) * 6, blw = 12 + (hs(row, 0, 5) > 0.5 ? 2 : 0), bl = Math.floor((s + off) / blw);
  // a drain arch every ~64 units
  const cell = Math.floor(s / 64), ds = cell * 64 + 14 + hs(cell, 1, 9) * 30;
  if (true && fw > 10 && hs(cell, 2, 9) > 0.35) {
    const dx = (s - ds) * 2, hh = Math.min(fw - 5, 9);
    if (dx > -5 && dx < 5 && ee > fw - 2.4 - hh - 3 && ee < fw - 2.4 && (ee - (fw - 2.4 - hh - 3)) > Math.sqrt(Math.max(0, 25 - dx * dx)) * 0.0 + (dx * dx) * 0.22 - 0.5) {
      const rim = Math.abs(dx) > 4 || ee < fw - 2.4 - hh - 3 + 1.6; return rim ? PALW[Math.max(0, Math.round(tone - 1.5))] : mul(WA[0], 0.8);
    }
  }
  const joint = ee - row * ch < 0.9 || ((s + off) % blw + blw) % blw < 1;
  let ti = clamp(Math.round(tone + 0.7 + (hs(bl, row, 71) - 0.5) * 1.6 - (hf > 0.6 ? 0.5 : 0)), 1, 5);
  let c = joint ? PALW[Math.max(0, ti - 2)] : PALW[ti];
  if (!joint && hs(bl, row, 72) > 0.9) c = lerp(c, STAIN, 0.35);               // an iron-stained block
  if (hf > 0.7) c = lerp(c, MOSS, hf > 0.88 ? 0.7 : 0.35 * (hf - 0.7) / 0.18);          // weed, wet, at the water
  if (hf > 0.5 && !joint && hs(X, Y, 73) > 0.93) c = lerp(c, ALGAE, 0.5);
  if (HR.warm > 0.4 && tone > 2.6) c = lerp(c, HR.hot, 0.28 * HR.warm);
  return c;
}
// pale granite loaves (the owner's reference: white-grey boulders stepping down to the water): a cell grid, each cell a loaf
function loaf(s, depth, tone, X, Y) {
  const row = Math.floor(depth / 8), cs = s / 16 + (row & 1) * 0.5 + (hs(row, 3, 95) - 0.5) * 0.8, col = Math.floor(cs);
  const lx = cs - col, ly = depth / 8 - row, r = hs(col, row, 96), rx = (lx - 0.5) / (0.4 + r * 0.14), ry = (ly - 0.58) / (0.44 + r * 0.1);
  if (rx * rx + ry * ry > 1.1) return null;
  const ti = clamp(Math.round(tone - 0.3 + (1 - ly) * 1.9 - lx * 0.5 + (r - 0.5) * 1.3), 0, 5);
  let c = GRAN[ti]; if (hs(X, Y, 97) > 0.97) c = lerp(c, LICHEN, 0.5);           // lichen
  return c;
}
function rockFace(hf, fw, e, X, Y, s, tone, HR) {
  const c = loaf(s, fw - e, tone, X, Y);
  if (!c) return mul(GRAN[0], 0.8);
  return hf > 0.86 ? lerp(c, WEED, 0.45) : c;
}
// (the old slab face, unused)
// (a row at a time, and in steps: as ../water.js paintField)
export function* paintField(Fd) {
  const { w, h, k, D, S, Q, NX, NY, BODY, KIND, KW, FW, SIDE } = Fd;
  const out = new ImageData(w, h), P = out.data, HR = hour(), fall = DAY.fall, slen = DAY.on ? DAY.len || 0 : 0;
  const put = (p, c, a = 1) => { const o = p * 4; P[o] = c[0]; P[o + 1] = c[1]; P[o + 2] = c[2]; P[o + 3] = Math.round(a * 255); };
  const ax0 = Math.round(Fd.x0 * 2), ay0 = Math.round(Fd.y0 * 2);
  const row = (j) => { for (let i = 0; i < w; i++) {
    const p = j * w + i, bi = BODY[p]; if (bi < 0) continue;
    const nx = NX[p] / 127, ny = NY[p] / 127, kind = KIND[p], isNear = ny > 0.35, s = S[p] * 2;
    const sh = (Fd.bodies[bi].type === "lake" ? 0 : FW[p] / 8) + (kind === KI_LIP ? 2.4 : isNear && kind === KI_CUT ? 1.6 : isNear && kind === KI_QUAY ? 2 : 0);
    const d = D[p] - sh; if (d > 22) continue;
    const X = ax0 + i, Y = ay0 + j;
    if (d >= 0) {
      // ---- the land side ----
      if (kind === KI_QUAY && SIDE[p] < 0) { if (d < 1.6) put(p, PALW[5]); else if (d < 2.6) put(p, PALW[2], 0.8); }
      else if (kind === KI_QUAY && d < (isNear ? ST.apron * 0.55 : ST.apron) * sstep(0.1, 0.6, KW[p] / 255)) {
        // a paved quay apron: flags in courses, a coping line at the edge, the inner edge dark
        const run = Math.floor((s + (Math.floor(d / 3) & 1) * 5) / 10), jt = ((s + (Math.floor(d / 3) & 1) * 5) % 10 + 10) % 10 < 1, jr = (d % 3) < 0.9;
        let c = PALW[3 + (hs(run, Math.floor(d / 3), 5) > 0.7 ? 1 : 0) - (hs(run, Math.floor(d / 3), 6) > 0.8 ? 1 : 0)];
        if (jt || jr) c = PALW[2]; if (d < 1) c = PALW[5]; if (d > ST.apron * (isNear ? 0.55 : 1) - 1.2) c = lerp(PALW[1], ITURF[2], 0.5);
        if (hs(X, Y, 7) > 0.94) c = lerp(c, COPE_MOSS, 0.45);
        const tone = faceTone(-nx, -ny); if (HR.warm > 0.4 && tone > 2.6) c = lerp(c, HR.hot, 0.16 * HR.warm);
        put(p, c);
      } else if (kind === KI_CUT && d < (ST.lw0 + ST.lw1 * vn(s / 16, 5, 91)) * sstep(0.1, 0.5, KW[p] / 255)) {
        // granite tumbled up the bank, 8-20 art px wide, varying; gaps show the turf dark
        const c = loaf(s + 3, d + 1.5, faceTone(-nx, -ny) + (d > 8 ? -0.6 : 0.2), X, Y);
        if (c) put(p, c); else put(p, ITURF[0], 0.55);
      } else if (kind === KI_LIP && d < 3.5) put(p, ITURF[1], (1 - d / 3.5) * 0.42);
      else if (kind === KI_REEDS && d < 5) { const tf = hs(Math.floor(X / 2), Math.floor(Y / 2), 41); put(p, tf > 0.6 ? RUST[2] : tf > 0.3 ? RUSH : ITURF[1], (1 - d / 5) * 0.7); }
      continue;
    }
    // ---- the water side ----
    const e = -d, fw = FW[p] / 8;
    if (e < fw) {
      const tone = faceTone(-nx, -ny), hf = e / fw;
      put(p, kind === KI_QUAY ? wallFace(hf, fw, e, X, Y, s, tone, HR) : kind === KI_CUT ? rockFace(hf, fw, e, X, Y, s, tone, HR) : lerp(ITURF[2], ITURF[0], hf));
      continue;
    }
    const ew = e - fw;
    if (isNear && (kind === KI_CUT || kind === KI_QUAY)) {
      if (kind === KI_QUAY) { if (ew < 2) { put(p, ew < 1 ? PALW[2] : PALW[0]); continue; } }
      else if (ew < 2.2) { put(p, ew < 1 ? ROCK[4] : ew < 1.6 ? ROCK[2] : ROCK[0]); continue; }
    }
    const hard = kind === KI_CUT || kind === KI_QUAY, Bd = Fd.bodies[bi], SQ = Bd.plan.sq || 0.7, lake = Bd.type === "lake";
    const qe = clamp(ew / (hard ? (lake ? 1 : 16) : 22), 0, 1);
    const q = Math.min(Q[p], 0.2 + qe * 0.8 * SQ) + (vn(X / 22, Y / 12, 41) - 0.5) * 0.12;
    const idx = 6 - q * 6.2 + (bay(X, Y) - 0.5) * 0.3 + (vn(X / 7, Y / 3, 42) - 0.5) * 0.9;
    let c = WA[clamp(Math.round(idx), 0, 6)];
    const fdot = -(nx * fall[0] + ny * fall[1]);
    const Hs = hard && FW[p] === 0 ? 3 : (kind === KI_QUAY ? HFACE.quay : kind === KI_CUT ? HFACE.cut : 3) * (hard ? 0.15 + 0.85 * sstep(0, 1, KW[p] / 255) : 1);
    const shadeLen = (isNear ? 0 : Math.max(0, -ny) * Hs * 0.45) + Math.max(0, fdot) * Hs * (0.3 + slen * 0.55) + (isNear ? 3.2 : 0);
    let shade = 0;
    if (ew < shadeLen) shade = ew < shadeLen - 1.5 ? 0.66 : 0.8;
    if (kind === KI_LIP && ew < 2.2) { const tf = hs(Math.floor(X / 2), Math.floor(Y / 2), 88); c = ew < 1 + tf * 1.4 ? (tf > 0.72 ? ITURF[3] : tf > 0.35 ? ITURF[2] : lerp(ITURF[1], c, 0.35)) : lerp(mul(c, 0.8), ITURF[0], 0.3); }
    else if (kind === KI_REEDS && ew < 12) { const tf = hs(Math.floor(X / 2), Math.floor(Y / 3), 43); c = lerp(c, ew < 3 && tf > 0.4 ? RUST[1] : SEDGE, 0.32 * (1 - ew / 12)); }
    else if (kind === KI_CUT && !isNear && ew < 1.3) c = lerp(c, FOAM2, 0.3);
    else if (kind === KI_QUAY && !isNear && ew < 2.2) c = ew < 1.1 ? WEED : lerp(c, FOAM2, 0.35);
    { const cl = vn(X / 60, Y / 22, 72 + bi); if (cl > 0.66 + bay(X, Y) * 0.08 && ew > 8) c = lerp(c, SKY, 0.16); }
    if (HR.warm > 0) c = lerp(c, HR.tint, 0.12 * HR.warm);
    if (HR.warm > 0.4 && !shade && ew > 5 && Y % 2 === 0) {
      const band = vn(X / 90, Y / 70, 81), sx = clamp(X / (840 * 2), 0, 1), wt = DAY.side < 0 ? 1 - sx : sx;
      if (band > 0.7 - wt * 0.18 && vn(X / 6, Y / 1.4, 80) > 0.86) c = lerp(c, HR.glit, 0.55 * HR.warm);
    }
    if (shade) c = lerp(mul(c, shade), HR.shadeTint, 0.12);
    put(p, c);
  } };
  for (let j = 0; j < h; j++) { row(j); if (!(j & 7)) yield; }
  return out;
}

export const setPx = (Fd, img, X, Y, c, a = 255) => { const i = Math.round(X) - Math.round(Fd.x0 * 2), j = Math.round(Y) - Math.round(Fd.y0 * 2); if (i < 0 || j < 0 || i >= Fd.w || j >= Fd.h) return; const o = (j * Fd.w + i) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = a; };
// a boulder standing in the water: a loaf lit from the sun's side, a shaded east shoulder, foam at its south foot
export function boulder(Fd, img, X, Y, rx, ry, seed, foam = true) {
  const tl = DAY.side < 0 ? 1 : -1;
  for (let dy = -ry - 1; dy <= ry + 1; dy++) for (let dx = -rx - 1; dx <= rx + 1; dx++) {
    const r = Math.hypot(dx / (rx + 0.5), dy / (ry + 0.5)); if (r > 1 + (hs(dx, dy, seed) - 0.5) * 0.25) continue;
    const lit = (-dy / ry) * 0.6 + (-dx * tl / rx) * 0.5, ti = clamp(Math.round(2.4 + lit * 2 + (hs(dx, dy, seed + 1) - 0.5) * 0.8), 0, 5);
    setPx(Fd, img, X + dx, Y + dy, r > 0.82 ? GRAN[Math.max(0, ti - 2)] : GRAN[Math.min(5, ti + 1)]);
  }
  if (foam) for (let dx = -rx - 1; dx <= rx + 1; dx++) if (hs(dx, 1, seed + 2) > 0.3) setPx(Fd, img, X + dx, Y + ry + 1, hs(dx, 2, seed + 3) > 0.5 ? FOAM : FOAM2);
}

// static dressing along a gorge: pale granite blocks tumbled above the lip and standing at the waterline
// `ext`: also along the river's run past the board (the land beyond, apronRiver), on the same grid of cells
const from = (B, a, st, ext) => (ext && B.s0 < 0 ? a - st * Math.ceil((a - B.s0) / st) : a);
const upto = (B, ext) => (ext && B.s1 != null ? B.s1 : B.total);
export function dressWalled(Fd, img, ext = false) {
  for (const B of Fd.bodies) {
    if (B.type !== "river") continue;
    const o = {};
    for (let s = from(B, 14, 46, ext); s < upto(B, ext); s += 46) {
      lineAt(B, s, o);
      const cell = Math.floor(s / 46);
      for (const side of [1, -1]) {
        const nx = -o.uy * side, ny = o.ux * side, k = probe(o.x + nx * (o.hw + 4), o.y + ny * (o.hw + 4), {}); if (!k.B || k.kind !== "quay" || hs(cell, side, 12) < 0.45) continue;
        const bx = (o.x + nx * (o.hw + 5.2)) * 2, by = (o.y + ny * (o.hw + 5.2)) * 2;   // a bollard on the paved apron: an iron post with a lit cap
        for (const [dx, dy, c] of [[0, 0, SLATE[3]], [0, 1, SLATE[1]], [0, 2, SLATE[0]], [-1, 1, SLATE[2]], [1, 1, SLATE[0]], [0, -1, SLATE[5]]]) setPx(Fd, img, bx + dx, by + dy, c);
      }
    }
  }
}
export function dress(Fd, img, ext = false) {
  for (const B of Fd.bodies) {
    if (B.type === "lake") {   // the gorge pool: a turf lip all round, granite blocks heaped along its far (north) shore and a few standing in it
      const P = B.pond, rx = P.w / 2, ry = P.h / 2;
      for (let n = 0, a = Math.PI * 1.05; a < Math.PI * 1.98; n++, a += 0.22 + hs(n, 3, 31) * 0.12) {
        const r = 0.93 + hs(n, 4, 32) * 0.1, bx = (P.x + Math.cos(a) * rx * r) * 2, by = (P.y + Math.sin(a) * ry * r - 1) * 2;
        boulder(Fd, img, bx, by, 4 + Math.floor(hs(n, 5, 33) * 4), 3 + Math.floor(hs(n, 6, 34) * 2), 500 + n, false);
      }
      for (const [dx, dy, r] of [[-0.45, 0.1, 2], [0.5, -0.25, 3]]) boulder(Fd, img, (P.x + dx * rx) * 2, (P.y + dy * ry) * 2, r + 1, 3, 520 + r);
      continue;
    }
    if (B.type !== "river") continue;
    const o = {};
    for (let s = from(B, 10, 28, ext); s < upto(B, ext); s += 28) {
      lineAt(B, s, o);
      const cell = Math.floor(s / 28);
      for (const side of [1, -1]) if (hs(cell, side, 14) > 0.2) {
        const t2 = o.hw + 6 + hs(cell, side, 18) * 10, nx2 = -o.uy * side, ny2 = o.ux * side;
        boulder(Fd, img, (o.x + nx2 * t2) * 2, (o.y + ny2 * t2) * 2, 4 + Math.floor(hs(cell, side, 19) * 5), 3 + Math.floor(hs(cell, side, 20) * 3), cell * 11 + side);
        const t = o.hw - 2.2 + hs(cell, side, 15) * 1.2;
        boulder(Fd, img, (o.x + nx2 * t) * 2, (o.y + ny2 * t) * 2, 3 + Math.floor(hs(cell, side, 16) * 3), 2 + Math.floor(hs(cell, side, 17) * 2), cell * 7 + side);
      }
    }
  }
}
