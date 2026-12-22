// ============ CONCEPT C: THE TORN MAP (art/briefs/map-undiscovered.md, round 1, 2026-12-21) ============
// The kingdom's map was torn to pieces. Undiscovered country is MISSING: the King's dark oak war table shows through the
// hole (planks, grain, knots, dents, wax, a dagger scratch, brass tacks, loose scraps washed in the colour of the country
// that waits). The edge is torn paper with thickness: a pale fibrous rim, lips curled up here and there, a lit side and a
// shaded side, and its shadow on the wood to the lower right. The open sea far from any coast is never torn away.
// Everything is placed in map units from hashed world positions, so tiles agree at their edges.

// ---- noise ----
const NT = 256, NOISE = new Float32Array(NT * NT);
{ let s = 1234567; for (let i = 0; i < NOISE.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; NOISE[i] = ((s >>> 8) & 0xffff) / 65535; } }
function vn(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = xi & 255, b = (xi + 1) & 255, c = (yi & 255) << 8, d = ((yi + 1) & 255) << 8;
  return (NOISE[c | a] * (1 - u) + NOISE[c | b] * u) * (1 - v) + (NOISE[d | a] * (1 - u) + NOISE[d | b] * u) * v;
}
function hsh(a, b, c) { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// ---- the table ----
const WOOD = [[30, 17, 9], [50, 30, 15], [70, 43, 21], [90, 57, 28], [110, 72, 36], [134, 92, 48]];
const PH = 62, PL = 380, KC = 170;   // a plank's height and length, the knots' cell
// one row of pixels at a time: what changes only from board to board is worked out once
function woodRow(Y) {
  const row = Math.floor(Y / PH), ry = Y - row * PH, off = hsh(row, 7, 1) * PL, seam = ry < 2 ? 0 : ry < 3.2 ? 5 : -1, low = ry > PH - 2.6 ? 0.8 : 0;
  let pi = NaN, ps = 0, base = 0, kc = NaN, kx = 0, ky = 0, knot = false;
  return (X) => {
    if (seam >= 0) return seam;
    const p = Math.floor((X + off) / PL), rx = X + off - p * PL;
    if (rx < 2) return 0;                     // a butt joint
    if (rx < 3) return 4;
    if (p !== pi) { pi = p; ps = hsh(row, p, 3); base = 1.5 + ((ps * 3) | 0) - low; }   // each board its own step of tone
    const k = Math.floor(X / KC);
    if (k !== kc) { kc = k; knot = hsh(k, row, 11) < 0.3; if (knot) { kx = (k + 0.2 + 0.6 * hsh(k, row, 12)) * KC; ky = row * PH + 14 + hsh(k, row, 13) * (PH - 28); } }
    let yy = Y;
    if (knot) {
      const dx = (X - kx) / 11, dy = (Y - ky) / 6, d2 = dx * dx + dy * dy;
      if (d2 < 1) { const d = Math.sqrt(d2); return d < 0.4 ? 0 : d < 0.62 ? 2 : d < 0.86 ? 0 : 1; }
      if (d2 < 13) yy += (dy > 0 ? 1 : -1) * (3.6 - Math.sqrt(d2)) * 2.2;   // the grain parts round it
    }
    const t = base + (vn(X * 0.024 + ps * 91, yy * 0.7 + ps * 37) - 0.5) * 2.1 + (vn(X * 0.006 + ps * 13, yy * 0.13 + ps * 5) - 0.5) * 1.6;
    return t < 0 ? 0 : t > 4 ? 4 : t | 0;
  };
}

// ---- the paper ----
const SEA_KEEP = 34;   // the hole runs this far past the coast; the open sea beyond is never torn out
const curlAt = (X, Y) => { const c = vn(X / 27 + 31.3, Y / 27 + 7.7); return c > 0.6 ? Math.min(1, (c - 0.6) / 0.28) : 0; };

// ---- the few big things lying on the King's table (map units; each sculpted from above, sun from the upper left) ----
// col(dx, dy) -> [r, g, b] where the thing is, else null; h = how high it stands (its shadow's reach); light = a candle's glow
const hyp = Math.hypot, PI = Math.PI;
const BRASS = [[255, 228, 136], [228, 180, 72], [156, 108, 36], [96, 64, 22]];
function dagger(a) {
  const c = Math.cos(a), s = Math.sin(a), k = s - c;
  return (dx, dy) => {
    const t = dx * c + dy * s, n = -dx * s + dy * c, an = Math.abs(n), lit = (n < 0 ? -1 : 1) * k > 0;
    if (t > -12 && t < 78) { const w = t < 50 ? 5.5 : (5.5 * (78 - t)) / 28; if (an < w) return an < 0.8 ? [246, 248, 252] : lit ? [204, 212, 224] : [128, 138, 158]; }
    if (t >= -18 && t <= -12 && an < 13) return lit ? BRASS[1] : BRASS[2];
    if (t >= -48 && t < -18 && an < 4) return (Math.floor(t / 3) & 1) ? (lit ? [116, 72, 42] : [74, 44, 26]) : (lit ? [86, 52, 30] : [52, 30, 18]);
    const px = dx + 53 * c, py = dy + 53 * s, pd = hyp(px, py);
    if (pd < 6) return hyp(px + 2, py + 2) < 2 ? BRASS[0] : px + py < 2 ? BRASS[1] : BRASS[2];
    return null;
  };
}
function coins(seed) {
  const cs = []; for (let i = 0; i < 22; i++) { const a = hsh(seed, i, 71) * 6.283, r = Math.sqrt(hsh(seed, i, 72)) * 24; cs.push([Math.cos(a) * r, Math.sin(a) * r * 0.7]); }
  cs.sort((p, q) => p[1] - q[1]);
  return (dx, dy) => {
    for (let i = cs.length - 1; i >= 0; i--) {
      const ex = (dx - cs[i][0]) / 7, ey = (dy - cs[i][1]) / 5, d = ex * ex + ey * ey;
      if (d < 1) return d < 0.1 ? [204, 152, 50] : d > 0.55 && ex + ey < -0.35 ? [255, 242, 168] : d > 0.62 && ex + ey > 0.5 ? [196, 146, 46] : [240, 196, 76];
      const e2 = (dy - cs[i][1] - 2) / 5; if (ex * ex + e2 * e2 < 1) return [136, 90, 26];
    }
    return null;
  };
}
function candle(dx, dy) {
  const r = hyp(dx, dy), f = hyp(dx + 1, (dy + 4) / 1.6);
  if (f < 2) return [255, 252, 224];
  if (f < 3.8) return [255, 200, 90];
  if (r < 9) return r > 7.4 ? [206, 190, 150] : dx + dy < -5 ? [255, 251, 236] : hyp(dx, dy) < 1.6 ? [40, 30, 24] : [242, 232, 204];
  const pool = 15 + 6 * vn(Math.atan2(dy, dx) * 1.6 + 40, 3.3);
  if (r < pool) return r > pool - 1.2 && dx + dy > 0 ? [186, 170, 132] : dx + dy < -pool * 0.9 ? [252, 246, 226] : [228, 214, 178];
  if (r < 27) return r > 23.5 ? (dx + dy < -8 ? BRASS[0] : dx + dy < 14 ? BRASS[1] : BRASS[2]) : r > 21.5 ? BRASS[3] : dx + dy < 0 ? [150, 108, 40] : [196, 150, 60];
  return null;
}
function chart(a) {
  const c = Math.cos(a), s = Math.sin(a), sg = s - c > 0 ? 1 : -1, L = 66, w = 10;
  return (dx, dy) => {
    const t = dx * c + dy * s, n = -dx * s + dy * c, v = (-n * sg) / w, at = Math.abs(t);
    for (const q of [-5, 5]) { const b = hyp(t - q, n - sg * (w + 2.5)); if (b < 4.8 && b > 2.6) return v < -1.25 ? [96, 136, 226] : [50, 80, 170]; }
    if (at >= L || v <= -1 || v >= 1) return null;
    if (at < 2.8) return v < -0.2 ? [86, 126, 220] : v < 0.5 ? [56, 88, 180] : [34, 56, 132];
    if (at > L - 2.5) return v < 0 ? [206, 190, 154] : [150, 134, 100];
    if (v > -0.3 && v < -0.16 && at < L - 8) return [198, 182, 146];
    return v < -0.55 ? [253, 248, 234] : v < 0.1 ? [238, 228, 200] : v < 0.6 ? [212, 198, 164] : [164, 148, 114];
  };
}
function compass(dx, dy) {
  const r = hyp(dx, dy), lp = hyp(dx, dy + 36);
  if (r >= 31) return lp < 7 && lp > 3.6 ? (dx + dy + 36 < 0 ? BRASS[1] : BRASS[2]) : null;
  if (r > 25.5) return dx + dy < -14 ? BRASS[0] : dx + dy < 10 ? BRASS[1] : BRASS[2];
  if (r > 23.5) return BRASS[3];
  if (r < 2.8) return BRASS[1];
  const c = Math.cos(0.95), s = Math.sin(0.95), t = dx * c + dy * s, n = -dx * s + dy * c;
  if (Math.abs(t) < 20 && Math.abs(n) < 4.4 * (1 - Math.abs(t) / 20)) return t < 0 ? (n > 0 ? [92, 128, 214] : [50, 78, 160]) : n > 0 ? [240, 242, 246] : [172, 178, 192];
  const th = Math.atan2(dy, dx);
  if (r > 17.5 && r < 22) { const fr = (((th / (PI / 4)) % 1) + 1.5) % 1 - 0.5; if (Math.abs(fr) * r * (PI / 4) < 1.2) return [80, 60, 44]; }
  if (r > 11 && r < 14.5 && th > -2.75 && th < -1.95) return [255, 255, 250];
  return r > 20.5 && dx + dy < 0 ? [208, 198, 168] : [240, 232, 208];
}
function inkQuill(dx, dy) {
  const px = dx + 30, py = dy - 14, pr = hyp(px, py);
  const a = -0.62, c = Math.cos(a), s = Math.sin(a), qx = dx + 12, qy = dy - 26, t = qx * c + qy * s, n = -qx * s + qy * c, an = Math.abs(n), lit = n < 0;
  if (t > 20 && t < 98) {
    const w = 11 * Math.pow(Math.sin((PI * (t - 20)) / 80), 0.6);
    if (an < 0.9) return [206, 190, 150];
    if (an < w && !(an > w * 0.5 && hsh(Math.floor((t + an * 0.9) / 5), lit ? 1 : 2, 9) < 0.2)) return (Math.floor(t + an * 0.9) & 3) === 0 ? (lit ? [226, 230, 230] : [176, 184, 200]) : lit ? [252, 252, 246] : [204, 210, 222];
  }
  if (t >= 0 && t <= 20 && an < (t < 6 ? 0.4 + t * 0.2 : 1.5)) return t < 5 ? [20, 16, 30] : [220, 202, 158];
  if (pr < 14) return hyp(px + 6, py + 6) < 2 ? [206, 218, 252] : pr > 11.5 ? (px + py < 0 ? [124, 134, 176] : [42, 46, 74]) : pr > 7.5 ? [62, 68, 104] : [12, 12, 24];
  if (hyp(dx + 4, dy - 34) < 3 || hyp(dx - 3, dy - 38) < 1.8 || hyp(dx + 11, dy - 39) < 1.3) return [16, 14, 28];
  return null;
}
function dividers(a) {
  const legs = [a - 0.2, a + 0.2].map((b) => [Math.cos(b), Math.sin(b)]), c = Math.cos(a), s = Math.sin(a);
  return (dx, dy) => {
    const r = hyp(dx, dy);
    if (r < 7.5) return r < 2 ? BRASS[3] : r > 6 ? BRASS[2] : dx + dy < -2 ? BRASS[0] : BRASS[1];
    for (const [lc, ls] of legs) {
      const t = dx * lc + dy * ls, n = -dx * ls + dy * lc, lit = (n < 0 ? -1 : 1) * (ls - lc) > 0;
      if (t > 0 && t < 112 && Math.abs(n) < (t < 46 ? 3.2 : (3 * (112 - t)) / 66 + 0.5)) return t < 46 ? (lit ? BRASS[1] : BRASS[2]) : t < 49 ? BRASS[3] : lit ? [224, 228, 236] : [140, 148, 166];
    }
    const t = dx * c + dy * s, n = -dx * s + dy * c;
    if (t > -24 && t < 0 && Math.abs(n) < 2.6) return n * (s - c) > 0 ? BRASS[1] : BRASS[2];
    const b = hyp(dx + 27 * c, dy + 27 * s); if (b < 4.6) return hyp(dx + 27 * c + 1.5, dy + 27 * s + 1.5) < 1.6 ? BRASS[0] : BRASS[1];
    return null;
  };
}
// a small pile of torn pieces of the map, in the paint of the country that waits here
const PAINT = {
  greenwood: [[172, 200, 98], [112, 166, 74], [82, 138, 60], [54, 102, 48]], rime: [[250, 252, 255], [224, 233, 248], [174, 191, 222], [104, 110, 142]],
  hollow: [[124, 148, 110], [78, 94, 66], [54, 68, 56], [86, 76, 106]], iron: [[228, 198, 112], [208, 160, 72], [176, 124, 52], [122, 128, 70]],
};
function pile(chap, seed) {
  const P = PAINT[chap], ps = [];
  for (let i = 0; i < 4; i++) ps.push([(hsh(seed, i, 81) - 0.5) * 56, (hsh(seed, i, 82) - 0.5) * 40, 27 + hsh(seed, i, 83) * 12, hsh(seed, i, 84) * 50]);
  const inside = (dx, dy, p) => { const x = dx - p[0], y = dy - p[1], d = hyp(x, y); if (d > p[2] * 1.3) return -1; const a = Math.atan2(y, x); const b = a + p[3]; return (p[2] * (0.6 + 0.22 * vn(a * 1.2 + p[3], p[3]) + 0.07 * vn(a * 9 + p[3], 2))) / Math.pow(Math.max(Math.abs(Math.cos(b)), Math.abs(Math.sin(b)) * 1.25), 0.75) - d; };
  return (dx, dy) => {
    for (let i = 3; i >= 0; i--) {
      const p = ps[i], e = inside(dx, dy, p);
      if (e <= 0) continue;
      let c;
      if (e < 0.9) c = dx - p[0] + dy - p[1] > 0 ? [156, 140, 106] : [255, 251, 240];
      else if (e < 2.8) c = [238, 229, 206];
      else { const m = vn(dx / 11 + p[3], dy / 9 + p[3] * 3) + (vn(dx / 2.6 + p[3], dy / 2.6) - 0.5) * 0.22; c = P[m < 0.32 ? 0 : m < 0.52 ? 1 : m < 0.7 ? 2 : 3]; }
      for (let j = i + 1; j < 4; j++) if (inside(dx - 2.4, dy - 2.4, ps[j]) > 0) return [c[0] * 0.58, c[1] * 0.58, c[2] * 0.6];
      return c;
    }
    return null;
  };
}
const BIG = [
  { x: 215, y: 540, R: 76, h: 2.4, col: pile("greenwood", 1) },
  { x: 1010, y: 290, R: 76, h: 2.4, col: pile("rime", 2) },
  { x: 1010, y: 1238, R: 76, h: 2.4, col: pile("hollow", 3) },
  { x: 1035, y: 865, R: 76, h: 2.4, col: pile("iron", 4) },
  { x: 240, y: 1000, R: 84, h: 3, col: dagger(-0.95) },
  { x: 452, y: 800, R: 36, h: 3, col: coins(5) },
  { x: 560, y: 470, R: 72, h: 6, col: chart(-0.4) },
  { x: 800, y: 420, R: 116, h: 3, col: dividers(0.5) },
  { x: 1255, y: 480, R: 45, h: 5, col: compass },
  { x: 610, y: 965, R: 30, h: 4, col: candle, light: 105 },
  { x: 1130, y: 700, R: 104, h: 4, col: inkQuill },
];
const CELL = 92;

export default {
  reach: 14,
  paint(ctx, env) {
    const { x0, y0, px, S, F, coast, land } = env;
    const pad = Math.ceil(8 * px) + 2, GW = S + 2 * pad, G = new Float32Array(GW * GW), inv = 1 / px;
    // the hole: + on the table, - on paper (units); a toothed tear, never further out to sea than SEA_KEEP
    for (let j = 0; j < GW; j++) {
      const Y = y0 + (j - pad + 0.5) * inv;
      for (let i = 0; i < GW; i++) {
        const X = x0 + (i - pad + 0.5) * inv, f = F(X, Y);
        if (f < -22 || (f > 34 && coast(X, Y) > 0)) { G[j * GW + i] = f; continue; }
        const tooth = (vn(X / 8.5 + 3.1, Y / 8.5 + 9.4) - 0.5) * 7 + (vn(X / 2.3 + 17, Y / 2.3 + 5) - 0.5) * 2.6;
        let g = f + tooth;
        if (f > -12) { const c = coast(X, Y) + SEA_KEEP + (vn(X / 50 + 77, Y / 50 + 13) - 0.5) * 30 + tooth; if (c < g) g = c; }
        G[j * GW + i] = g;
      }
    }
    const im = ctx.createImageData(S, S), D = im.data, SH = new Uint8Array(S * S);
    const s1 = Math.round(2 * px), s2 = Math.round(4.5 * px), s3 = Math.round(7.5 * px), o1 = s1 * (GW + 1), o2 = s2 * (GW + 1), o3 = s3 * (GW + 1);
    const q = Math.min(px, 2);
    let any = false;
    for (let y = 0; y < S; y++) {
      const Y = y0 + (y + 0.5) * inv, wood = woodRow(Y);
      for (let x = 0; x < S; x++) {
        const gi = (y + pad) * GW + x + pad, g = G[gi], k = (y * S + x) * 4;
        if (g <= -11.4) continue;
        const X = x0 + (x + 0.5) * inv;
        any = true;
        if (g > 0) {
          const c = WOOD[wood(X)];
          D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 255;
          if (g < 22) {
            if (G[gi - o1] <= 0) SH[y * S + x] = 3;
            else if (G[gi - o2] <= 0) SH[y * S + x] = 2;
            else if (G[gi - o3] <= 0 && curlAt(X - 7.5, Y - 7.5) > 0.2) SH[y * S + x] = 1;
          }
          continue;
        }
        // paper: which way the torn edge faces (+ = toward the lower right, away from the sun)
        const face = G[gi + 1] - G[gi - 1] + G[gi + GW] - G[gi - GW];
        const curl = curlAt(X, Y), cw = curl > 0 ? 2.5 + curl * 7 : 0, rw = 1.3 + 2.8 * vn(X / 6 + 3, Y / 6 + 9);
        const hx = Math.floor(X * q), hy = Math.floor(Y * q), sp = hsh(hx, hy, 21);
        let r = -1, gg = 0, b = 0, a = 255;
        if (cw && g > -cw) {
          // a lip curled up off the table: we see its underside, rolled at the tip, a bright crest at the fold
          const u = -g / cw;
          if (face > 0) { if (u < 0.22) { r = 150; gg = 132; b = 96; } else if (u < 0.78) { r = sp < 0.2 ? 162 : 174; gg = sp < 0.2 ? 146 : 158; b = sp < 0.2 ? 108 : 120; } else { r = 244; gg = 236; b = 210; } }
          else { if (u < 0.22) { r = 196; gg = 180; b = 142; } else if (u < 0.78) { r = sp < 0.2 ? 196 : 208; gg = sp < 0.2 ? 182 : 194; b = sp < 0.2 ? 144 : 158; } else { r = 255; gg = 250; b = 234; } }
        } else if (cw && g > -cw - 1.8 && face <= 0) { r = 34; gg = 24; b = 14; a = ((hx + hy) & 1) || g > -cw - 0.9 ? 170 : 0; }   // the fold's shadow on the map
        else if (g > -0.75) { if (face > 0) { r = 150; gg = 134; b = 100; } else { r = 255; gg = 251; b = 240; } }   // the sheet's thickness
        else if (g > -rw) { if (sp < 0.16) { r = 214; gg = 202; b = 172; } else if (sp > 0.86) { r = 250; gg = 245; b = 230; } else { r = 236; gg = 227; b = 204; } }   // torn fibres
        else if (g > -rw - 1.3) { if ((hx + hy) & 1) { r = 228; gg = 218; b = 194; } }   // scuffed, thinning into the painted sheet
        if (r >= 0 && a) { D[k] = r; D[k + 1] = gg; D[k + 2] = b; D[k + 3] = a; }
      }
    }
    if (!any) return;

    // ---- things lying on the table (only where the wood shows; the paper lies over them) ----
    const side = S * inv, ok = (x, y) => G[(y + pad) * GW + x + pad] > 0;
    const put = (x, y, c) => { if (!ok(x, y)) return; const k = (y * S + x) * 4; D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; };
    const dim = (x, y, m, w = 0) => { if (!ok(x, y)) return; const k = (y * S + x) * 4; D[k] = D[k] * m + w; D[k + 1] = D[k + 1] * m + w * 0.6; D[k + 2] *= m; };
    const box = (cx, cy, R, f) => { const xa = Math.max(0, Math.floor((cx - R - x0) * px)), xb = Math.min(S - 1, Math.ceil((cx + R - x0) * px)), ya = Math.max(0, Math.floor((cy - R - y0) * px)), yb = Math.min(S - 1, Math.ceil((cy + R - y0) * px)); for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) f(x, y, x0 + (x + 0.5) * inv - cx, y0 + (y + 0.5) * inv - cy); };
    // small marks of use: a brass tack, a dagger's scratch, a dent
    for (let cy = Math.floor((y0 - 40) / CELL); cy * CELL < y0 + side + 40; cy++) for (let cx = Math.floor((x0 - 40) / CELL); cx * CELL < x0 + side + 40; cx++) {
      const h = hsh(cx, cy, 41), X = (cx + 0.25 + 0.5 * hsh(cx, cy, 42)) * CELL, Y = (cy + 0.25 + 0.5 * hsh(cx, cy, 43)) * CELL, sd = hsh(cx, cy, 44) * 200;
      if (h > 0.34 || F(X, Y) < -40) continue;
      if (h < 0.07) box(X, Y, 4.5, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d < 2.3) put(x, y, Math.hypot(dx + 0.8, dy + 0.8) < 0.8 ? [255, 240, 170] : dx + dy < -0.6 ? [226, 180, 72] : dx + dy < 1.4 ? [186, 134, 44] : [122, 82, 26]); else if (Math.hypot(dx - 1.4, dy - 1.4) < 2.4) dim(x, y, 0.5); });
      else if (h < 0.2) {
        const L = 14 + hsh(cx, cy, 61) * 22, a = -0.5 + hsh(cx, cy, 62) * 1.6, ux = Math.cos(a), uy = Math.sin(a);
        box(X, Y, L + 2, (x, y, dx, dy) => { const t = dx * ux + dy * uy, n = -dx * uy + dy * ux, w = 0.75 * (1 - Math.abs(t) / L); if (Math.abs(t) > L) return; if (n > -w && n < w) put(x, y, [150, 112, 66]); else if (n >= w && n < w + 0.8) put(x, y, [24, 13, 7]); });
      } else for (let i = 0; i < 1 + (sd > 110 ? 1 : 0); i++) box(X + i * 6.5, Y - i * 3, 4, (x, y, dx, dy) => { const d = Math.hypot(dx / 2.6, dy / 1.6); if (d < 0.75) put(x, y, [24, 13, 7]); else if (d < 1.05 && dx + dy > 0.4) put(x, y, [134, 96, 54]); });
    }
    // the big things
    for (const it of BIG) {
      const R = Math.max(it.R, it.light || 0) + 2 * it.h + 1;
      if (it.x + R < x0 || it.x - R > x0 + side || it.y + R < y0 || it.y - R > y0 + side || F(it.x, it.y) < -R - 30) continue;
      // a candle's light on the wood: three steps, their borders dithered
      if (it.light) box(it.x, it.y, it.light, (x, y, dx, dy) => { const d = Math.hypot(dx, dy * 1.08) + (((Math.floor((it.x + dx) * q) + Math.floor((it.y + dy) * q)) & 1) ? 5 : 0); if (d < it.light) dim(x, y, d < 42 ? 1.55 : d < 72 ? 1.32 : 1.14, d < 42 ? 22 : d < 72 ? 10 : 3); });
      const h = it.h;
      box(it.x, it.y, it.R + 2 * h, (x, y, dx, dy) => {
        if (!ok(x, y)) return;
        const c = it.col(dx, dy);
        if (c) put(x, y, c); else if (it.col(dx - h, dy - h)) dim(x, y, 0.45); else if (it.col(dx - 2 * h, dy - 2 * h)) dim(x, y, 0.72);
      });
    }
    // the paper's shadow, over everything on the wood
    for (let i = 0; i < SH.length; i++) { const s = SH[i]; if (!s) continue; const m = s === 3 ? 0.4 : s === 2 ? 0.58 : 0.78, k = i * 4; D[k] *= m; D[k + 1] *= m; D[k + 2] *= m; }
    ctx.putImageData(im, 0, 0);
  },
};
