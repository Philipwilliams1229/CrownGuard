// The Iron overhaul's storm look, the PAINTERS (art/briefs/overhaul-build-ironford.md, builder S).
// Ported from the approved concept (concept/ovi5-storm.js, option A + round 7's sparks; nothing here imports
// concept/). Pure bake-time work: each function paints into a canvas it is handed (art px = canvas px = 0.5 board
// unit), reading masks it is handed. storm.js owns the caches, the clocks and the call sites.
//   paintSparks  the yellow paralyze: small lowercase-c hooks on the outline, a third of them longer crooked arcs,
//                a few crawling over the body's front (owner, round 7: "That's perfect!")
//   paintBolt    the yellow bolt (option A "glass": a soft lemon halo, a lemon body, a pale line, a white core)
//   paintFoot    the bolt's foot: a small lit burst and short rays, no ground circle
//   paintLitPool a puddle lit by a stroke in its OWN shape (a see-through dither over the pool's body)
//   wetPixel     the wet paving's rule (option A "slab": each flag a dark mirror, some with a bright upper edge)

export const Y = ["#fffdf0", "#fff58a", "#f6e03a", "#c9b01c", "#6e640e"];   // white-hot, pale, lemon, deep, ink
export const AMBER = "#a0700a", AMBER_DEEP = "#5e3e04";                       // the edge (deeper over a lit puddle)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
export const h2 = (a, b, s = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
// (`BOX`: where dot has painted since a caller last emptied it, storm.js sparksFor: the sparks' canvas is cut to it)
export const BOX = [0, 0, 0, 0];
const dot = (c, x, y, col) => {
  x = Math.round(x); y = Math.round(y); if (x < BOX[0]) BOX[0] = x; if (y < BOX[1]) BOX[1] = y; if (x > BOX[2]) BOX[2] = x; if (y > BOX[3]) BOX[3] = y;
  c.fillStyle = col; c.fillRect(x, y, 1, 1);
};

// ---- the outline ring and the face of a silhouette ----------------------------------------------------------------
// mask: Uint8Array MW x MH (1 = body); b: the body's box. cut > 0: a hall (thin rows below its base dropped, no sparks on
// its underside, faces keep 2 px off holes). Returns the outer outline pixels [x, y, nx, ny, angle] sorted by angle
// round the box centre (squared up), with .inner (face pixels) and .solid(x, y).
export const edgeRing = (mask, MW, MH, b, cut = 0) => {
  const at = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH ? 0 : mask[y * MW + x]);
  const L = [];
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const x0 = Math.max(1, b.x - 1), x1 = Math.min(MW - 2, b.x + b.w + 1), y0 = Math.max(1, b.y - 1), y1 = Math.min(MH - 2, Math.round(b.y + b.h * (1 - cut)) + 1);
  if (x1 <= x0 || y1 <= y0) { L.inner = []; L.solid = () => false; return L; }
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, comp = new Int32Array(bw * bh), sizes = [0];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const j = (y - y0) * bw + (x - x0); if (comp[j] || !at(x, y)) continue;
    const id = sizes.length, st = [j]; comp[j] = id; let n = 0;
    while (st.length) {
      const q = st.pop(); n++; const qx = q % bw, qy = (q - qx) / bw;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = qx + dx, Yq = qy + dy; if (X < 0 || Yq < 0 || X >= bw || Yq >= bh) continue; const r = Yq * bw + X; if (!comp[r] && at(X + x0, Yq + y0)) { comp[r] = id; st.push(r); } }
    }
    sizes.push(n);
  }
  let yEnd = y1;
  if (cut > 0) {   // a hall: drop thin rows below its base (foot stones, props) so sparks keep to the building
    const cnt = []; for (let y = y0; y <= y1; y++) { let n = 0; for (let x = x0; x <= x1; x++) if (at(x, y)) n++; cnt.push(n); }
    const mx = Math.max(...cnt); while (yEnd > y0 && cnt[yEnd - y0] < mx * 0.7) yEnd--;
  }
  let yTop = y0;   // a bar or pips above the head: skip down past the last empty row in the box's top 40%
  for (let y = y0; y <= y0 + (y1 - y0) * 0.4; y++) { let n = 0; for (let x = x0; x <= x1; x++) if (at(x, y)) n++; if (!n) yTop = y + 1; }
  const big = Math.max(...sizes) * 0.4, keep = (x, y) => y >= yTop && y <= yEnd && sizes[comp[(y - y0) * bw + (x - x0)]] >= big;
  const on = new Set();
  for (let y = y0; y <= y1; y++) { let a = -1, z = -1; for (let x = x0; x <= x1; x++) if (at(x, y) && keep(x, y)) { if (a < 0) a = x; z = x; } if (a >= 0) { on.add(y * MW + a); on.add(y * MW + z); } }
  for (let x = x0; x <= x1; x++) { let a = -1, z = -1; for (let y = y0; y <= y1; y++) if (at(x, y) && keep(x, y)) { if (a < 0) a = y; z = y; } if (a >= 0) { on.add(a * MW + x); if (cut === 0) on.add(z * MW + x); } }
  for (const i of on) {
    const x = i % MW, y = (i - x) / MW;
    let nx = 0, ny = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && !at(x + dx, y + dy)) { nx += dx; ny += dy; }
    const ox = x - cx, oy = (y - cy) * (b.w / Math.max(1, b.h)), ol = Math.hypot(ox, oy) || 1, nl = Math.hypot(nx, ny) || 1;
    nx = nx / nl * 0.6 + ox / ol * 0.4; ny = ny / nl * 0.6 + oy / ol * 0.4;
    const l = Math.hypot(nx, ny) || 1;
    if (ny / l > (cut > 0 ? 0.3 : 0.6)) continue;   // a hall's underside (a figure's soles) stands on the ground
    L.push([x, y, nx / l, ny / l, Math.atan2(oy, ox)]);
  }
  L.sort((p, q) => p[4] - q[4]);
  const R = cut > 0 ? 2 : 1;   // a hall's face keeps 2 px off every hole; a small figure only 1
  const solid = (x, y) => { for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (!at(x + dx, y + dy)) return false; return true; };
  L.inner = [];
  for (let y = Math.max(yTop, y0 + 2); y <= Math.min(yEnd, y1) - 2; y += cut > 0 ? 2 : 1) for (let x = x0 + 2; x <= x1 - 2; x += cut > 0 ? 2 : 1) if (at(x, y) && keep(x, y) && solid(x, y)) L.inner.push([x, y]);
  L.solid = solid; L.at = at;
  return L;
};
const atAngle = (E, th) => { let lo = 0, hi = E.length - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (E[md][4] < th) lo = md + 1; else hi = md; } return E[lo]; };

// a crooked spark path: 1-px lemon line, amber on side (sx, sy), pale core pixels at its middle, pale ends
const strokeSpark = (c, pts, sx, sy, amber) => {
  const px = [], seen = new Set();
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.5));
    for (let q = 0; q <= n; q++) { const X = Math.round(x0 + (x1 - x0) * q / n), Yy = Math.round(y0 + (y1 - y0) * q / n), key = X * 4096 + Yy; if (!seen.has(key)) { seen.add(key); px.push([X, Yy]); } }
  }
  const ex0 = Math.round(sx), ey0 = Math.round(sy);
  for (const [X, Yy] of px) { const ex = X + ex0, ey = Yy + ey0; if (!seen.has(ex * 4096 + ey)) dot(c, ex, ey, amber); }
  for (const [X, Yy] of px) dot(c, X, Yy, Y[2]);
  const m = px.length >> 1; dot(c, px[m][0], px[m][1], Y[0]); if (px[m + 2]) dot(c, px[m + 2][0], px[m + 2][1], Y[0]);
  dot(c, px[0][0], px[0][1], Y[1]); dot(c, px[px.length - 1][0], px[px.length - 1][1], Y[1]);
};
// a wandering bow from a to b, bulging toward (ox, oy) by bow x length, with 1-2 one-pixel kinks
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

// ---- THE PARALYZE: n outline sparks + `front` arcs over the body, for loop step f (12 a second), variant id -------------
export const paintSparks = (c, E, n, f, id, cut = 0, front = 0, deep = false) => {
  if (E.length < 8) return;
  const amber = deep ? AMBER_DEEP : AMBER, at = E.at;
  const spin = h2(id, 7, 337), used = [];
  for (let k = 0; k < n; k++) {
    const life = h2(k, id, 330) < 0.45 ? 1 : 2, ph = Math.floor(h2(k, id, 331) * life), ep = Math.floor((f + ph) / life);
    if (h2(ep, k + id * 7, 332) < 0.12) continue;                       // now and then a slot is dark for a beat
    let A = null;
    for (let tr = 0; tr < 4 && !A; tr++) {                               // never two sparks in one knot
      const u = (k + 0.1 + h2(ep, k + id, 333) * 0.8 + tr * 0.37) / n + spin + ep * 0.137;
      const Q = atAngle(E, (((u % 1) + 1) % 1) * Math.PI * 2 - Math.PI);
      if (!used.some((p) => Math.hypot(p[0] - Q[0], p[1] - Q[1]) < 10)) A = Q;
    }
    if (!A) continue; used.push(A);
    const [ax, ay] = A;
    if (h2(ep, k + id, 350) < 0.34) {                                    // a third run longer: a crooked arc 9-16 px along the outline
      const want = 9 + h2(ep, k, 354) * 7; let B = null, bd = 1e9;
      for (let j = 0; j < E.length; j++) { const e = E[j], d = Math.hypot(e[0] - ax, e[1] - ay); if (d >= 8 && Math.abs(d - want) < bd) { bd = Math.abs(d - want); B = e; } }
      if (B) {   // bulge to whichever side keeps the path's middle off the body (else a c-hook instead)
        const dx = B[0] - ax, dy = B[1] - ay, dl = Math.hypot(dx, dy) || 1, sd = ep * 31 + k + id;
        let done = false;
        for (const sg of [1, -1]) {
          const ox = -dy / dl * sg, oy = dx / dl * sg, pts = crookedPts(ax, ay, B[0], B[1], ox, oy, 0.4, sd);
          if (pts.slice(2, -2).filter(([x, y]) => at(Math.round(x), Math.round(y))).length <= 1) { strokeSpark(c, pts, ox, oy, amber); done = true; break; }
        }
        if (done) continue;
      }
    }
    const r = 2 + h2(ep, k, 335) * 1.5;                                 // a c-hook 4-7 px across
    const tilt = (h2(ep, k, 336) - 0.5) * 1.1, ct = Math.cos(tilt), sn = Math.sin(tilt);
    const ux = A[2] * ct - A[3] * sn, uy = A[2] * sn + A[3] * ct;
    const C0 = ax + ux * r * 0.4, C1 = ay + uy * r * 0.4, a0 = Math.atan2(uy, ux);
    const side = h2(ep, k, 338) < 0.5 ? 1 : -1;
    const p1 = 1.7 + h2(ep, k, 339) * 0.4, p2 = 1.95 + h2(ep, k, 340) * 0.45;
    const kink = r > 2.7 ? Math.floor(h2(ep, k, 341) * 3) : -1;
    const px = [], seen = new Set();
    for (let q = 0; q <= 18; q++) {
      const t = q / 18, ang = a0 + side * (-p1 + (p1 + p2) * t), rr = r * (0.82 + 0.3 * t) + (kink >= 0 && Math.floor(t * 4) === kink + 1 ? 0.9 : 0);
      const X = Math.round(C0 + Math.cos(ang) * rr), Yy = Math.round(C1 + Math.sin(ang) * rr), key = X * 4096 + Yy;
      if (seen.has(key)) continue; seen.add(key); px.push([X, Yy, ang]);
    }
    for (const [X, Yy, ang] of px) { const ex = X + Math.round(Math.cos(ang)), ey = Yy + Math.round(Math.sin(ang)); if (!seen.has(ex * 4096 + ey)) dot(c, ex, ey, amber); }
    for (const [X, Yy] of px) dot(c, X, Yy, Y[2]);
    let best = 0, bd = 9;
    px.forEach((p, i) => { const d = Math.abs(Math.atan2(Math.sin(p[2] - a0), Math.cos(p[2] - a0))); if (d < bd) { bd = d; best = i; } });
    dot(c, px[best][0], px[best][1], Y[0]);
    if (r > 2.6 && px[best + 1]) dot(c, px[best + 1][0], px[best + 1][1], Y[1]);
    dot(c, ax, ay, Y[1]);
  }
  const I = E.inner || [];
  if (I.length > 6) for (let k = 0; k < front; k++) {                   // arcs crawling over the FRONT of the body
    const life = h2(k, id, 360) < 0.5 ? 1 : 2, ep = Math.floor((f + Math.floor(h2(k, id, 361) * life)) / life);
    if (h2(ep, k + id, 362) < 0.12) continue;
    for (let tr = 0; tr < 14; tr++) {
      const P0 = I[Math.floor(h2(ep * 7 + tr, k + id, 363) * I.length)], len = (cut > 0 ? 7 : 6) + h2(ep, k + tr, 364) * (cut > 0 ? 7 : 5), a = h2(ep + tr, k, 365) * Math.PI * 2;
      const bx = Math.round(P0[0] + Math.cos(a) * len), by = Math.round(P0[1] + Math.sin(a) * len * 0.8);
      const sd = h2(ep, k, 366) < 0.5 ? 1 : -1, ox = -Math.sin(a) * sd, oy = Math.cos(a) * sd;
      const pts = crookedPts(P0[0], P0[1], bx, by, ox, oy, 0.28, ep * 17 + k + tr + id);
      if (!pts.every(([x, y]) => E.solid(Math.round(x), Math.round(y)))) continue;
      if (used.some((p) => Math.hypot(p[0] - P0[0], p[1] - P0[1]) < 8)) continue;
      used.push(P0); strokeSpark(c, pts, ox, oy, amber); break;
    }
  }
};

// ---- THE BOLT (option A "glass") -------------------------------------------------------------------------------------
const seg = (c, x0, y0, x1, y1, w, col, a = 1) => {
  c.globalAlpha = a; c.fillStyle = col;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) | 0, o = (w / 2) | 0;
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n) - o, Math.round(y0 + (y1 - y0) * i / n) - o, w, w);
  c.globalAlpha = 1;
};
const poly = (c, pts, layers, taper = 0.55) => { for (const [w, col, a] of layers) for (let i = 1; i < pts.length; i++) seg(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], Math.max(1, Math.round(w * (1 - taper * (i / pts.length)))), col, a); };
export const boltPts = (x0, y0, x1, y1, seed, jit, step) => {
  const pts = [[x0, y0]], L = Math.hypot(x1 - x0, y1 - y0);
  let t = 0, i = 0;
  while (t < 1) {
    i++;
    const run = step * (0.35 + 1.5 * h2(i, seed, 8) ** 1.4);
    t = Math.min(1, t + run / L);
    const last = t >= 1, amp = jit * (0.4 + 1.2 * h2(i, seed, 9));
    pts.push([x0 + (x1 - x0) * t + (last ? 0 : (h2(i, seed, 1) - 0.5) * 2 * amp), y0 + (y1 - y0) * t + (last ? 0 : (h2(i, seed, 2) - 0.5) * amp * 0.5)]);
  }
  return pts;
};
const GLASS = [[9, Y[2], 0.2], [5, Y[2], 0.62], [3, Y[1], 1], [1, Y[0], 1]];
// the bolt's main stroke and its two forks, in art px, from (sx, sy) down to (bx, by); returns every point drawn
export const boltPlan = (bx, by, seed, sx, sy) => {
  const main = boltPts(sx, sy, bx, by, seed, 15, 17), forks = [];
  for (let k = 0; k < 2; k++) {
    const i = 2 + Math.floor(h2(k, seed, 3) * Math.max(1, main.length - 4)), [x, y] = main[Math.min(i, main.length - 1)], dir = h2(k, seed, 4) < 0.5 ? -1 : 1;
    const len = 44 * (0.7 + h2(k, seed, 5) * 0.6);
    forks.push(boltPts(x, y, x + dir * len * 0.6, y + len * 0.8, seed + k * 7, 10, 12));
  }
  return { main, forks };
};
export const paintBolt = (c, plan, hot) => {
  const L = hot ? GLASS.map(([w, col, a], i) => [w + (i === 0 ? 2 : 0), i === 3 ? Y[0] : col, i === 0 ? 0.3 : a]) : GLASS;
  for (const f of plan.forks) poly(c, f, L.map(([w, col, a]) => [Math.max(1, w - 2), col, a]), 0.8);
  poly(c, plan.main, L);
};
// the foot: a small lit burst (a dithered ellipse, white-hot middle) and eight short rays along the ground
export const paintFoot = (c, cx, cy, big) => {
  const rx = big ? 7 : 5, ry = big ? 3 : 2;
  for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) {
    const d = (xx / rx) ** 2 + (yy / ry) ** 2; if (d > 1) continue;
    if (bay(xx + 100, yy + 100) >= 1.15 - 0.55 * d) continue;
    c.globalAlpha = 0.95; dot(c, cx + xx, cy + yy, d < 0.18 ? Y[0] : d < 0.5 ? Y[1] : Y[2]);
  }
  if (big) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; seg(c, cx, cy, cx + Math.cos(a) * 12, cy + Math.sin(a) * 6, 1, Y[1], 0.9); }
  c.globalAlpha = 1;
};

// ---- A PUDDLE LIT BY THE STROKE, in its own shape ---------------------------------------------------------------------
// alpha: the puddle sprite's alpha bytes (MW x MH, its centre at (cx, cy), half-axes rx, ry in px); only the pool's
// body is lit (alpha >= 180: not the halo), a see-through Bayer dither, white-hot at the middle to lemon at the edge.
export const paintLitPool = (c, alpha, MW, MH, cx, cy, rx, ry, lit) => {
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (alpha[y * MW + x] < 180) continue;
    const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
    const t = lit * (0.66 - 0.4 * Math.min(1, d));
    if (bay(x, y) >= t) continue;
    dot(c, x, y, d < 0.06 ? Y[0] : d < 0.3 ? Y[1] : Y[2]);
  }
};
// a flooded stretch lit: the same dither over a flattened lobe of rx x ry px (drawn at each flood point)
export const paintLitLobe = (c, cx, cy, rx, ry, lit) => {
  for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) {
    const d = (xx / rx) ** 2 + (yy / ry) ** 2; if (d > 1) continue;
    if (bay(xx + 64, yy + 64) >= lit * (0.62 - 0.4 * d)) continue;
    dot(c, cx + xx, cy + yy, d < 0.1 ? Y[1] : Y[2]);
  }
};

// ---- THE WET PAVING (option A "slab") -----------------------------------------------------------------------------------
// At canvas px (x, y) on the road: every flag darkens (x DARK) and about half hold a bright stripe on their upper edge
// (the storm sky mirrored), flags differ. Returns [r, g, b, a] of ONE source-over pixel giving that over any ground.
export const WET = { dark: 0.74, sheen: [176, 202, 232], amt: 0.5 };
export const wetPixel = (x, y) => {
  const row = Math.floor(y / 12), xs = x + (row & 1) * 11, cx = Math.floor(xs / 22), yy = (y % 12) - Math.floor(h2(cx, row, 10) * 5), xi = xs % 22;
  const gl = h2(cx, row, 9) < 0.55 ? 0 : 0.35 + 0.65 * h2(cx, row, 11), run = 10 + h2(cx, row, 12) * 10;
  const s = WET.amt * gl * (xi < run ? (yy >= 0 && yy < 2 ? 1 : yy === 2 ? 0.5 : 0) : 0);
  // dark x (1 - s) + sheen x s  ==  source-over with alpha A and colour Cc
  const A = 1 - WET.dark * (1 - s);
  return s > 0 ? [WET.sheen[0] * s / A, WET.sheen[1] * s / A, WET.sheen[2] * s / A, A] : [0, 0, 0, A];
};
