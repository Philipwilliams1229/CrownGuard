// The frozen-solid look, option B, "Clear crystal" (art/briefs/ice-look.md). He is caught inside one heavy cut lump of clear ice.
//   shape   his own outline's hull, cut to 5-7 big straight planes: each plane may turn within its sector and takes the angle that
//           hugs him closest, then the planes that matter least are dropped (`cut`). A wolf's lump is long and low, a raised axe is in it.
//   body    `under` = the ice behind him (nearly solid, two planes); `over` = the front of the lump: a clear front face, wide bevels
//           round it (lit left and top, deep blue right and underside), hard edges, glints.
//   beats   snap: the bevel plates shoot in, meet in a white clap, clear. hold: a glint crosses now and then. break: cracks from one
//           point to the corners, the slabs part, then drop and melt smaller as he walks off (`after`).
// Everything is baked once per frame of his (WeakMap on f.sil.cv) and stamped.
export const note = "He is locked inside one heavy cut lump of clear ice shaped to his own body, weapon and all: his colours show through the clear front, with a bright lit edge on the left and a deep blue side on the right.";

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const C = { white: hex("#f6feff"), pale: hex("#cdf0fb"), light: hex("#98d6f0"), mid: hex("#5fabd8"), deep: hex("#3a7bb3"), dark: hex("#2b5d92"), line: hex("#234b78"), lineLit: hex("#3f86ba") };
const D2R = Math.PI / 180;
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

const SPLIT = 0.8;                                                                                   // two lumps only when they need under this share of the one's ice
// ---- the shape ------------------------------------------------------------------------------------------------------------
const hullOf = (s, on = () => true) => {
  const pts = [];
  for (let y = s.top; y <= s.bot; y++) { let a = null, b = null; for (let x = s.xl; x <= s.xr; x++) if (s.has(x, y) && on(x, y)) { if (a === null) a = x; b = x; } if (a !== null) pts.push([a, y], [b, y]); }
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const half = (ps) => { const o = []; for (const p of ps) { while (o.length > 1) { const [a, b] = o.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) o.pop(); else break; } o.push(p); } o.pop(); return o; };
  return [...half(pts), ...half([...pts].reverse())];
};
const plane = (hull, deg, T) => {
  const nx = Math.cos(deg * D2R), ny = Math.sin(deg * D2R);
  let m = -1e9; for (const [x, y] of hull) m = Math.max(m, x * nx + y * ny);
  const push = 2.5 + T * 0.02 + (nx > 0 ? nx * (2 + T * 0.035) : 0) + (ny < -0.3 ? 1 : 0);   // thicker toward the shaded side, so the deep side lies beside him
  return { deg, nx, ny, d: m + push };
};
const polyOf = (planes) => {
  let P = [[-400, -400], [400, -400], [400, 400], [-400, 400]].map((p) => [...p, -1]);           // [x, y, plane of the edge that starts here]
  planes.forEach((k, id) => {
    const o = []; for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], da = k.d - a[0] * k.nx - a[1] * k.ny, db = k.d - b[0] * k.nx - b[1] * k.ny;
      if (da >= 0) o.push(a);
      if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, da >= 0 ? id : a[2]]); }
    }
    P = o;
  });
  return P;
};
const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
const cost = (P, top, size) => area(P) + size * 0.9 * Math.max(0, top - Math.min(...P.map((p) => p[1])) - size * 0.1);          // the least empty ice, and no steeple over his head
const cut = (f, hull, size, down) => {
  const s = f.sil, roof = Math.min(...hull.map((p) => p[1])), price = (P) => cost(P, roof, size); f = { fly: !down };
  // sectors a plane may turn in (the way it faces, screen degrees: 0 right, 90 down); never dead upright, so it never reads as a box
  const SEC = [[164, 192], [205, 246], [252, 288], [294, 335], [348, 376], ...(f.fly ? [[28, 62], [118, 152]] : [])];
  const ground = f.fly ? null : { deg: 90, nx: 0, ny: 1, d: s.bot + 2.5 };
  let ps = SEC.map(([a, b]) => plane(hull, (a + b) / 2, size));
  const all = (l) => polyOf(ground ? [...l, ground] : l);
  for (let pass = 0; pass < 2; pass++) SEC.forEach(([a, b], i) => {
    let best = null; for (let d = a; d <= b; d += 3) { if ([180, 270, 360].some((v) => Math.abs(d - v) < 4)) continue; const p = plane(hull, d, size), l = ps.map((q, j) => (j === i ? p : q)), A = price(all(l)); if (!best || A < best.A) best = { A, p }; }
    ps[i] = best.p;
  });
  const want = f.fly ? 6 : 5, base = price(all(ps));                                              // drop the planes that matter least
  for (;;) {
    let best = null; ps.forEach((_, i) => { const l = ps.filter((__, j) => j !== i), A = price(all(l)); if (!best || A < best.A) best = { A, l }; });
    if (ps.length <= (f.fly ? 5 : 3) || !best || best.A > base * 1.13 || (ps.length <= want && best.A > price(all(ps)) * 1.03)) break;
    ps = best.l;
  }
  if (ground) {                                                                                      // on the ground: a broad foot, its two corners knocked off
    ps.push(ground); const P = polyOf(ps), low = P.filter((p) => p[1] > s.bot);
    for (const [deg, chip, x] of [[38, 0.15, Math.max(...low.map((p) => p[0]))], [146, 0.09, Math.min(...low.map((p) => p[0]))]]) { const k = plane(hull, deg, size); k.d = Math.max(k.d - 3, x * k.nx + (s.bot + 2.5) * k.ny - size * chip); ps.push(k); }
  }
  return { planes: ps, poly: polyOf(ps) };
};
// One lump, or two grown together when something sticks far out of him (a dragged club, an axe held off): the straight split that leaves the least empty
// ice, taken only if it saves a good part of it. The smaller lump stands in front.
const lumpsOf = (f) => {
  const s = f.sil, size = (Math.max(20, s.bot - s.top) + s.xr - s.xl) / 2, whole = hullOf(s), one = cut(f, whole, size, !f.fly), A0 = area(one.poly);
  let best = null; const mx = (s.xl + s.xr) / 2, my = (s.top + s.bot) / 2;
  for (const deg of [0, 30, 60, 90, 120, 150]) for (let k = -0.4; k <= 0.41; k += 0.1) {
    const nx = Math.cos(deg * D2R), ny = Math.sin(deg * D2R), o = k * (Math.abs(nx) * (s.xr - s.xl) + Math.abs(ny) * (s.bot - s.top));
    const side = (x, y) => (x - mx) * nx + (y - my) * ny > o, h = [hullOf(s, side), hullOf(s, (x, y) => !side(x, y))]; if (h[0].length < 4 || h[1].length < 4) continue;
    const a = h.map((q) => area(q)), sum = a[0] + a[1]; if (Math.min(...a) < size * size * 0.05) continue; if (!best || sum < best.sum) best = { sum, h: a[0] < a[1] ? h : [h[1], h[0]] };
  }
  if (!best || best.sum > area(whole) * SPLIT) return { size, lumps: [one] };
  const two = best.h.map((h) => { const lo = Math.max(...h.map((p) => p[1])); return cut(f, h, size * 0.9, !f.fly && lo > s.bot - 8); });
  return area(two[0].poly) + area(two[1].poly) < A0 ? { size, lumps: two } : { size, lumps: [one] };
};

// ---- the lump -------------------------------------------------------------------------------------------------------------
const CACHE = new WeakMap(), LAST = new Map();
const lumpOf = (f) => {
  let L = CACHE.get(f.sil.cv); if (L) return L;
  const { size, lumps } = lumpsOf(f), s = f.sil, planes = lumps.flatMap((l) => l.planes), poly = lumps.flatMap((l) => l.poly); let base = 0; for (const l of lumps) { l.base = base; base += l.planes.length; }
  const x0 = Math.floor(Math.min(...poly.map((p) => p[0]))) - 2, x1 = Math.ceil(Math.max(...poly.map((p) => p[0]))) + 2;
  const y0 = Math.floor(Math.min(...poly.map((p) => p[1]))) - 2, y1 = Math.ceil(Math.max(...poly.map((p) => p[1]))) + 2, w = x1 - x0 + 1, h = y1 - y0 + 1;
  // bevel widths: broad on the shaded right (the lump's thickness), a firm lit band left and on top, thin underneath
  for (const k of planes) k.w = k.ny > 0.9 ? 2.5 + size * 0.02 : k.nx > 0.25 ? 4 + size * 0.075 : k.ny < -0.5 ? 3 + size * 0.06 : 3 + size * 0.045;
  const fac = new Int8Array(w * h).fill(-1);                                                      // -1 outside, a plane's bevel, 100 / 101 the front's two planes
  // the front's ridge: from the highest corner down to the base, right of the middle
  const peak = poly.reduce((a, b) => (b[1] < a[1] ? b : a)), xa = Math.min(...poly.map((p) => p[0])), xb = Math.max(...poly.map((p) => p[0])), yb = Math.max(...poly.map((p) => p[1]));
  const foot = [xa + (xb - xa) * 0.64, yb], top = [xa + (xb - xa) * Math.max(0.5, Math.min(0.8, (peak[0] - xa) / (xb - xa))), peak[1]];
  // two more big cuts across the front, so it is a lump and not a pane: a lit one off the upper left, a dim one along the foot
  const gx = xb - xa, gy = yb - peak[1], cutA = (X, Y) => (X - xa) / (gx * 0.62) + (Y - peak[1]) / (gy * 0.50) < 1, cutB = (X, Y) => (yb - Y) / (gy * 0.30) + (X - xa) / (gx * 1.5) < 0.9;
  const wide = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x + x0, Y = y + y0;
    for (const q of lumps) {
      let m = 1e9, at = 0, out = false;
      for (let i = 0; i < q.planes.length; i++) { const k = q.planes[i], d = k.d - X * k.nx - Y * k.ny; if (d < 0) { out = true; break; } if (d / k.w < m) { m = d / k.w; at = i + q.base; } }
      if (out) continue;
      if (m < 2) wide[y * w + x] = at + 1;
      fac[y * w + x] = m < 1 ? at : cutA(X, Y) ? 102 : cutB(X, Y) ? 103 : X > top[0] + (foot[0] - top[0]) * (Y - top[1]) / (foot[1] - top[1]) ? 101 : 100; break;
    }
  }
  L = { f, s, planes, poly, size, x0, y0, w, h, fac, wide, cx: 0, cy: 0 };
  L.cx = (xa + xb) / 2; L.cy = (peak[1] + yb) / 2; L.xa = xa; L.xb = xb; L.yb = yb; L.top = peak[1];
  CACHE.set(f.sil.cv, L); return L;
};
const tone = (k) => {                                                                                // a plane's own light: the sun is upper left
  const l = -k.nx * 0.64 - k.ny * 0.77;
  return l > 0.86 ? C.white : l > 0.45 ? C.pale : l > 0.1 ? C.light : l > -0.12 ? C.mid : l > -0.78 ? C.deep : C.dark;
};
const paint = (L, fn) => {
  const cv = canvas(L.w, L.h), c = cv.getContext("2d"), im = c.createImageData(L.w, L.h);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const v = L.fac[y * L.w + x]; if (v < 0) continue; const r = fn(x, y, v); if (!r) continue; const i = (y * L.w + x) * 4; im.data[i] = r[0][0]; im.data[i + 1] = r[0][1]; im.data[i + 2] = r[0][2]; im.data[i + 3] = Math.round(r[1] * 255); }
  c.putImageData(im, 0, 0); return cv;
};
const at = (L, x, y) => (x < 0 || y < 0 || x >= L.w || y >= L.h ? -1 : L.fac[y * L.w + x]);
const backOf = (L) => L.back || (L.back = paint(L, (x, y, v) => [v === 102 ? C.pale : v === 100 ? C.light : v >= 101 ? C.mid : tone(L.planes[v]), 0.86]));
// the front: flash 0 as it stands, 1 the white clap of the snap; sweep -1 none, else where the glint is (0..1 across)
const frontOf = (L, flash, sweep) => {
  const key = `front${flash},${sweep}`; if (L[key]) return L[key];
  const gx = (X, Y) => X + (Y - L.top) * 0.55, g0 = L.xa - 6, g1 = L.xb + (L.yb - L.top) * 0.55 + 6, gs = g0 + (g1 - g0) * sweep;
  const still = L.xa + (L.xb - L.xa) * 0.08 + (L.yb - L.top) * 0.24, reach = (L.yb - L.top);
  return (L[key] = paint(L, (x, y, v) => {
    const X = x + L.x0, Y = y + L.y0, front = v >= 100, k = front ? null : L.planes[v], body = L.s.has(X, Y);
    const l = at(L, x - 1, y), r = at(L, x + 1, y), u = at(L, x, y - 1), d = at(L, x, y + 1);
    if (flash) {                                                                                         // the snap: a white rim and white facet edges, clear between them, him seen inside
      const o = [l, r, u, d], o2 = [at(L, x - 2, y), at(L, x + 2, y), at(L, x, y - 2), at(L, x, y + 2)];
      if (o.some((q) => q < 0)) return [r < 0 || d < 0 ? C.deep : C.light, 1];
      if (o2.some((q) => q < 0) || [r, d].some((q) => q !== v)) return [C.white, !front || !body ? 1 : 0.6];
      if (!front) return [-k.nx * 0.64 - k.ny * 0.77 > 0.1 ? C.white : C.light, body ? 0.6 : 1];
      return [C.pale, body ? 0.14 : 0.3];
    }
    if (l < 0 || r < 0 || u < 0 || d < 0) return [r < 0 || d < 0 ? C.line : C.lineLit, 1];                 // the outline
    const g = gx(X, Y) - gs, swept = sweep >= 0 && (Math.abs(g) < 2 || (g > 4 && g < 6));
    if (!front) {
      const lit = -k.nx * 0.64 - k.ny * 0.77 > 0.1, inner = [l, r, u, d].some((q) => q >= 100), mitre = [r, d].some((q) => q >= 0 && q < 100 && q !== v);
      if (swept) return [C.white, 1];
      if (inner) return lit ? [C.white, 1] : [C.light, 1];                                               // the hard edge of the front face
      if (mitre) return [lit ? C.white : C.mid, 1];
      return [tone(k), body ? (lit ? 0.8 : 0.78) : 1];
    }
    if (swept) return [C.white, body ? 0.85 : 1];
    const s = gx(X, Y) - still, fy = (Y - L.top) / reach;                                                 // the standing glint: two hard slanting bars, upper left
    if (fy < 0.58 && fy > 0.14 && v !== 101 && ((s >= 0 && s < 2 + L.size * 0.015) || (L.size > 45 && fy < 0.46 && s >= 4 + L.size * 0.02 && s < 5 + L.size * 0.02))) return [C.white, body ? 0.5 : 1];
    if ([r, d].some((q) => q >= 100 && q !== v) && (L.size > 45 || !body)) return [v === 102 || v === 100 ? C.white : C.pale, body ? (v === 103 || d === 103 ? 0.5 : 0.24) : 0.95];        // the edges where the front's cuts meet
    if (body && (!L.s.has(X, Y - 1) || !L.s.has(X - 1, Y))) return [C.pale, 0.72];                          // rime along his own lit edge: he is frozen, not on show
    return v === 102 ? [C.pale, body ? 0.3 : 0.2] : v === 100 ? [C.light, body ? 0.22 : 0.1] : v === 103 ? [C.mid, body ? 0.46 : 0.3] : [C.deep, body ? (L.size > 45 ? 0.34 : 0.24) : 0.16];
  }));
};
const stamp = (c, L, cv, dx = 0, dy = 0) => c.drawImage(cv, L.x0 + dx, L.y0 + dy);

// ---- the slabs it breaks into: wedges from one struck point out to its corners, each with its own piece of bevel ----------------------------
const slabsOf = (L) => {
  if (L.slabs) return L.slabs;
  const hx = L.cx + (hash(L.f.seed, 3) - 0.5) * L.size * 0.2, hy = L.cy - L.size * 0.06;
  let A = hullOf({ xl: L.x0, xr: L.x0 + L.w - 1, top: L.y0, bot: L.y0 + L.h - 1, has: (x, y) => at(L, x - L.x0, y - L.y0) >= 0 }).filter((p) => L.poly.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3)).map((p) => Math.atan2(p[1] - hy, p[0] - hx)).sort((a, b) => a - b);
  A = A.filter((a, i) => i === 0 || a - A[i - 1] > 0.55); if (A.length > 1 && A[0] + Math.PI * 2 - A[A.length - 1] < 0.55) A.pop();
  const own = new Int8Array(L.w * L.h).fill(-1), S = A.map((a, i) => { let m = (a + (A[i + 1] ?? A[0] + Math.PI * 2)) / 2; return { a: m, n: 0, sx: 0, sy: 0 }; });
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (at(L, x, y) >= 0) {
    const X = x + L.x0 - hx, Y = y + L.y0 - hy, rr = Math.hypot(X, Y), tr = rr / (L.size * 0.3), jag = (Math.abs((tr % 2) - 1) - 0.5) * L.size * 0.07 / Math.max(4, rr);       // each crack kinks once or twice as it runs
    const a = Math.atan2(Y, X) + jag; let i = A.length - 1; for (let n = 0; n < A.length; n++) if (a >= A[n]) i = n; if (a < A[0]) i = A.length - 1;
    own[y * L.w + x] = i; S[i].n++; S[i].sx += X + hx; S[i].sy += Y + hy;
  }
  for (const p of S) { p.x = p.sx / p.n; p.y = p.sy / p.n; }
  // how deep each pixel lies in its slab, so a slab can melt smaller and keep a hard edge
  const dep = new Uint8Array(L.w * L.h); let more = true;
  for (let n = 1; more && n < 40; n++) { more = false; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const i = y * L.w + x; if (own[i] < 0 || dep[i]) continue; const o = (X, Y) => X < 0 || Y < 0 || X >= L.w || Y >= L.h || own[Y * L.w + X] !== own[i] || (dep[Y * L.w + X] && dep[Y * L.w + X] < n); if (o(x - 1, y) || o(x + 1, y) || o(x, y - 1) || o(x, y + 1)) dep[i] = n; else more = true; } }
  for (let n = 0; n < own.length; n++) if (own[n] >= 0) S[own[n]].deep = Math.max(S[own[n]].deep || 0, dep[n]);
  return (L.slabs = { S, own, dep, hx, hy });
};
// one slab as a loose lump, `e` px melted off all round; `solid` = no foe behind it any more
const slabOf = (L, i, e, layer) => {
  const key = `slab${i},${e},${layer}`; if (L[key]) return L[key];
  const { own, dep } = slabsOf(L), src = (layer === "back" ? backOf(L) : frontOf(L, 0, -1)).getContext("2d").getImageData(0, 0, L.w, L.h).data;
  const bk = layer === "loose" ? backOf(L).getContext("2d").getImageData(0, 0, L.w, L.h).data : null;
  return (L[key] = paint(L, (x, y) => {
    const n = y * L.w + x; if (own[n] !== i || dep[n] <= e) return null;
    const j = n * 4, edge = dep[n] === e + 1, q = (X, Y) => X < 0 || Y < 0 || X >= L.w || Y >= L.h || own[Y * L.w + X] !== i || dep[Y * L.w + X] <= e;
    if (edge && layer !== "back") return [q(x - 1, y) || q(x, y - 1) ? C.white : C.line, 1];
    const a = src[j + 3] / 255; if (!bk) return [[src[j], src[j + 1], src[j + 2]], a];
    return [[0, 1, 2].map((z) => Math.round(src[j + z] * a + bk[j + z] * (1 - a))), 1];
  }));
};

// ---- the frost on the ground: a few flat pale tongues, no wider than the lump ------------------------------------------------------------
const frost = (c, L, k) => {
  const foot = L.poly.filter((p) => p[1] > L.yb - 4).map((p) => p[0]), fa = Math.min(...foot), fb = Math.max(...foot), y = Math.round(L.yb), x = Math.round((fa + fb) / 2), W = ((fb - fa) * 0.5 + L.size * 0.13) * k;
  [0.9, 1.06, 0.98, 0.74, 0.4].forEach((q, i) => {
    const a = Math.round(W * q - hash(i, L.f.seed) * W * 0.16), b = Math.round(W * q - hash(L.f.seed, i) * W * 0.16);
    c.fillStyle = i > 2 ? "rgba(158,190,196,0.5)" : "rgba(206,230,234,0.58)"; c.fillRect(x - a, y - 1 + i, a + b, 1);
  });
};

export const under = (c, f) => {
  const L = lumpOf(f); LAST.set(f.type + f.seed, L);
  if (!f.fly) frost(c, L, f.grow < 0.5 ? 0.6 : 1);
  if (f.grow < 0.5) return;
  if (f.thaw > 0.75) { slabsOf(L).S.forEach((p, i) => { const [x, y] = part(L, p); stamp(c, L, slabOf(L, i, 0, "back"), x, y); }); return; }
  stamp(c, L, backOf(L));
};
const part = (L, p) => { const { hx, hy } = slabsOf(L), a = Math.atan2(p.y - hy, p.x - hx), r = 2 + L.size * 0.03; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r - 1)]; };

// the plates of the snap: every bevel on its own, thrown outward by `r`, white
const platesOf = (L) => L.plates || (L.plates = L.planes.map((k, i) => paint(L, (x, y) => { const q0 = (X, Y) => X >= 0 && Y >= 0 && X < L.w && Y < L.h && L.wide[Y * L.w + X] === i + 1; if (!q0(x, y)) return null; const o = !(q0(x - 1, y) && q0(x + 1, y) && q0(x, y - 1) && q0(x, y + 1)); return [o ? (k.nx > 0.25 || k.ny > 0.5 ? C.deep : C.light) : k.nx > 0.25 ? C.pale : C.white, 1]; })));

export const over = (c, f) => {
  const L = lumpOf(f);
  if (f.grow < 0.5) { const r = 3 + L.size * 0.07; platesOf(L).forEach((p, i) => { const k = L.planes[i]; if (k.ny < 0.9) stamp(c, L, p, Math.round(k.nx * r), Math.round(k.ny * r)); }); return; }
  if (f.grow < 0.95) { stamp(c, L, frontOf(L, 1, -1)); return; }
  if (f.thaw > 0.75) { slabsOf(L).S.forEach((p, i) => { const [x, y] = part(L, p); stamp(c, L, slabOf(L, i, 0, "front"), x, y); }); return; }
  // the glint crosses as it sets (0.27 s) and once more later
  const g = [0.27, 1.35].map((t0) => Math.floor((f.t - t0 + 0.001) / 0.09)).find((n) => n >= 0 && n < 5);
  stamp(c, L, frontOf(L, 0, f.thaw || g === undefined ? -1 : 0.12 + g * 0.19));
  if (f.thaw) stamp(c, L, cracksOf(L));
};
const cracksOf = (L) => {
  if (L.cracks) return L.cracks; const { own } = slabsOf(L), o = (x, y) => (x < 0 || y < 0 || x >= L.w || y >= L.h ? -1 : own[y * L.w + x]);
  const on = (x, y) => { const v = o(x, y); return v >= 0 && [o(x + 1, y), o(x, y + 1)].some((q) => q >= 0 && q !== v); };
  return (L.cracks = paint(L, (x, y) => (on(x, y) ? [C.white, 1] : on(x - 1, y) || on(x, y - 1) ? [C.dark, 0.9] : null)));
};

export const after = (c, f) => {
  const L = LAST.get(f.type + f.seed); if (!L) return;
  const n = Math.round(f.after * 5), t = n + 1, floor = f.fly ? L.yb + 16 : L.yb + 2;                       // n 0..4, a frame each
  const { S, hx, hy } = slabsOf(L);
  const s = f.sil, waist = Math.round(s.top + (s.bot - s.top) * 0.62), mid = Math.round((s.xl + s.xr) / 2);
  // the slabs fall BEHIND him, so none ever crosses his face; only the low ones also show in front, over his legs
  const fall = (front) => S.forEach((p, i) => {
    if (front && p.y < L.cy + (L.yb - L.top) * 0.12) return;
    const a = Math.atan2(p.y - hy, p.x - hx), v = 3 + L.size * 0.045, e = Math.round(t * p.deep / 6), cv = slabOf(L, i, e, "loose");
    let x = p.x + (Math.cos(a) + (Math.sin(a) < -0.3 ? (Math.cos(a) < 0 ? -0.5 : 0.5) : 0)) * v * (0.6 + t * 0.62), y = p.y + Math.sin(a) * v * 0.8 - v * (Math.sin(a) < -0.3 ? 0.95 : 0.4) * t + 1.7 * t * t * (0.8 + L.size * 0.004);
    y = Math.min(y, floor - 2); const dx = Math.round(x - p.x), dy = Math.round(y - p.y);
    if (!front) { stamp(c, L, cv, dx, dy); return; }
    for (let q = 0; q < L.w; q++) {                                                                   // in front only under a slanting line from his waist, so it looks like the slab's own edge
      const X = L.x0 + dx + q, cutY = Math.max(0, waist + Math.round(Math.abs(X - mid) * 0.4) - L.y0 - dy); if (cutY < L.h) c.drawImage(cv, q, cutY, 1, L.h - cutY, X, L.y0 + dy + cutY, 1, L.h - cutY);
    }
  });
  fall(false);
  // chips, behind him too
  for (let i = 0; i < 9; i++) {
    const a = hash(i, 5) * Math.PI * 2, v = (3 + hash(i, 9) * 4) * (0.7 + L.size * 0.006), r = L.size * 0.2, x = hx + Math.cos(a) * (r + v * t), y = Math.min(floor, hy + Math.sin(a) * (r + v * t) * 0.8 + 1.5 * t * t - 2 * t);
    if (t > 3 + hash(i, 2) * 3) continue; const z = t < 3 && i % 2 ? 2 : 1; c.fillStyle = i % 3 ? "#cdf0fb" : "#5fabd8"; c.fillRect(Math.round(x), Math.round(y), z, z + 1);
  }
  c.drawImage(s.cv, -s.ax, -s.ay);
  fall(true);
};
