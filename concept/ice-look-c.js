// The frozen-solid look, option C: "Seized by ice" (art/briefs/ice-look.md; concepts only, nothing here is read by src/).
// A few big, uneven crystals burst out of the ground round the foe: the tall ones BEHIND him (under), the short ones IN FRONT (over), gripping
// his legs to about the hip; his upper half stays free of crystals, only rimed. A flier has no ground: his crystals burst from his own body.
// Everything is laid out from his silhouette (stance, height, what sticks out past the trunk) and a hash of his seed: no randomness a frame.
// A picture is a function of (figure frame, grow step 1-3, hold step, thaw step 1-2 | after step), baked once to a small canvas, then stamped.

export const note = "Seized by ice: a handful of big uneven crystals burst from the ground, tall ones behind him and short ones in front gripping his legs, while frost climbs him to the chest and rimes his head and shoulders; it snaps up with an overshoot and breaks in two beats, tips flying off.";

// the ramp: 1 near-white ... 5 deep blue, 6 the line (never black)
const PAL = [null, [244, 251, 255], [201, 232, 247], [147, 199, 232], [95, 159, 208], [63, 120, 173], [44, 85, 128]];
const FROST = "rgba(206,232,246,0.42)";
const hash = (a, b, s) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const D2R = Math.PI / 180;

// ---------------------------------------------------------------- the layout, from the silhouette
const layoutOf = (f) => {
  const s = f.sil, T = Math.max(12, -s.top), sd = f.seed, face = f.face || 1;
  const L = { T, fly: f.fly, cr: [], sd };
  const C = (ox, oy, deg, len, wid, back, o = {}) => {
    const n = L.cr.length, j = hash(n, 3, sd);
    L.cr.push({ id: n, ox: Math.round(ox), oy: Math.round(oy), ang: (deg + (j - 0.5) * 8) * D2R, len: Math.max(5, len * (0.93 + hash(n, 5, sd) * 0.14)), wid: Math.max(1.6, wid),
      sh: o.small ? 0.3 + hash(n, 7, sd) * 0.1 : 0.5 + hash(n, 7, sd) * 0.2, rg: -0.35 + hash(n, 9, sd) * 0.5, back, del: o.del ?? (n % 3) * 0.14, side: o.side ?? (deg >= 0 ? 1 : -1), cut: 0.36 + hash(n, 11, sd) * 0.22, small: !!o.small });
  };
  if (f.fly) {
    let sx = 0, sy = 0, n = 0; for (let y = s.top; y <= s.bot; y += 2) for (let x = s.xl; x <= s.xr; x += 2) if (s.has(x, y)) { sx += x; sy += y; n++; }
    const cx = n ? sx / n : 0, cy = n ? sy / n : -T / 2, R = Math.max(s.xr - s.xl, s.bot - s.top) * 0.5;
    L.cx = cx; L.cy = cy; L.hw = (s.xr - s.xl) / 2; L.H1 = R; L.rime = 1e9;
    const A = (deg, len, back) => { const a = deg * D2R; C(cx + Math.sin(a) * R * 0.12, cy - Math.cos(a) * R * 0.12, deg, R * len, R * len * 0.13, back, { side: Math.sin(a) >= 0 ? 1 : -1 }); };
    A(-152 * face, 0.95, false); A(140 * face, 0.62, false); A(52 * face, 0.74, true); A(-58 * face, 0.52, true); A(98 * face, 0.4, true); A(-100 * face, 0.36, false);
    return L;
  }
  // his stance: the bottom rows
  let sl = 1e9, sr = -1e9; const fr = Math.max(3, Math.round(T * 0.2));
  for (let y = s.bot - fr; y <= s.bot; y++) for (let x = s.xl; x <= s.xr; x++) if (s.has(x, y)) { if (x < sl) sl = x; if (x > sr) sr = x; }
  if (sl > sr) { sl = s.xl; sr = s.xr; }
  const cx = (sl + sr) / 2, hw = Math.max(5, (sr - sl) / 2), U = 0.5 * (T + Math.min(2 * hw, 1.5 * T)), wide = s.xr - s.xl > 1.15 * T, H1 = wide ? 1.3 * T : Math.min(0.92 * T, 1.3 * U);   // a long low body: the tall ones must clear his back
  L.cx = cx; L.hw = hw; L.H1 = H1; L.rime = -T * 0.52;
  // how far his trunk reaches to each side: the tall ones stand at its edge, more than half of each clear of him
  let tl = cx - hw, tr = cx + hw; for (let y = Math.round(-T * 0.65); y <= Math.round(-T * 0.3); y++) for (let x = s.xl; x <= s.xr; x++) if (s.has(x, y)) { if (x < tl) tl = x; if (x > tr) tr = x; }
  const eb = Math.min(H1 * 0.55, face > 0 ? cx - tl : tr - cx), ef = Math.min(H1 * 0.55, face > 0 ? tr - cx : cx - tl);
  // the tall ones, behind: the biggest at his back
  C(cx - face * Math.max(hw * 0.8 + H1 * 0.03, eb - H1 * 0.03), -3, -face * 9, H1, H1 * 0.1, true, { del: 0 });
  C(cx + face * Math.max(hw * 0.95, ef - H1 * 0.02), -3, face * 17, H1 * 0.64, H1 * 0.08, true, { del: 0.14 });
  C(cx - face * (Math.max(hw, eb) + H1 * 0.08), -4, -face * 30, H1 * 0.4, H1 * 0.065, true, { del: 0.28 });
  if (wide) C(cx + face * hw * 0.3, -4, face * 14, H1 * 0.6, H1 * 0.07, true, { del: 0.1 });
  // the short ones, in front: they grip the legs
  C(cx + face * hw * 0.5, 2, face * 27, H1 * 0.56, H1 * 0.1, false, { del: 0.08 });
  C(cx - face * hw * 0.5, 2, -face * 43, H1 * 0.31, H1 * 0.066, false, { del: 0.2 });
  C(cx - face * hw * 0.05, 3, -face * 12, H1 * 0.16, H1 * 0.055, false, { del: 0.3, small: true });
  C(cx + face * (hw + 3), 1, face * 56, H1 * 0.11, H1 * 0.04, false, { del: 0.3, small: true });
  if (wide) C(cx - face * hw * 0.95, 2, -face * 20, H1 * 0.3, H1 * 0.06, false, { del: 0.24 });
  // what sticks out past his trunk (a raised axe, a club): ice has taken it too
  if (!wide) {
    let cl = 1e9, crr = -1e9; for (let y = Math.round(-T * 0.6); y <= Math.round(-T * 0.3); y++) for (let x = s.xl; x <= s.xr; x++) if (s.has(x, y)) { if (x < cl) cl = x; if (x > crr) crr = x; }
    if (cl <= crr) {
      const cc = (cl + crr) / 2, m = Math.max(3, T * 0.12), cyy = -T * 0.5;
      for (const sg of [-1, 1]) {
        let best = null, bd = 0, n = 0;
        for (let y = s.top; y <= Math.round(-T * 0.3); y++) for (let x = sg < 0 ? s.xl : Math.ceil(crr + m); x <= (sg < 0 ? Math.floor(cl - m) : s.xr); x++) if (s.has(x, y)) { n++; const d = (x - cc) ** 2 + (y - cyy) ** 2 * 1.3; if (d > bd) { bd = d; best = [x, y]; } }
        if (!best || n < 12 || Math.sqrt(bd) < T * 0.42) continue;
        const deg = Math.atan2(best[0] - cc, -(best[1] - cyy)) / D2R, ux = Math.sin(deg * D2R), uy = -Math.cos(deg * D2R);
        C(best[0] - ux * 3, best[1] - uy * 3, deg - sg * 14, H1 * 0.2, H1 * 0.05, false, { del: 0.3, side: sg, small: true });
        C(best[0] - ux * 5 + uy * 3 * sg, best[1] - uy * 5 - ux * 3 * sg, deg + sg * 38, H1 * 0.13, H1 * 0.04, false, { del: 0.3, side: sg, small: true });
      }
    }
  }
  return L;
};

// ---------------------------------------------------------------- one crystal piece into a tone buffer
// A crystal: a shaft with a base pinch and a point, split along a ridge into a lit left face and a shaded right face; the point's faces a step lighter.
const buf = (x0, y0, w, h) => ({ x0, y0, w, h, d: new Uint8Array(w * h) });
const put = (B, x, y, t) => { const X = x - B.x0, Y = y - B.y0; if (X >= 0 && Y >= 0 && X < B.w && Y < B.h) B.d[Y * B.w + X] = t; };
const piece = (B, c, o = {}) => {
  const ang = c.ang + (o.rot || 0), dx = Math.sin(ang), dy = -Math.cos(ang);
  let nx = -dy, ny = dx; if (nx + ny < 0) { nx = -nx; ny = -ny; }              // the normal points right / down: the shaded side
  const len = c.len * (o.len ?? 1), wid = c.wid * (o.wd ?? 1), u0 = o.u0 ?? 0, u1 = o.u1 ?? 1, sh = c.sh, pr = c.rg * wid, shift = (c.back ? 1 : 0) + (o.shift || 0);
  if (len < 2 || u1 <= u0) return;
  // the point u = u0 stands at (px, py): a broken-off top keeps its own length and is carried about
  const px = (o.px ?? c.ox + dx * len * u0), py = (o.py ?? c.oy + dy * len * u0), ox = px - dx * len * u0, oy = py - dy * len * u0;
  const zig = (p) => ((Math.floor((p + 64) / 2) & 1) ? 1.1 : -1.1) + p * 0.25 * (c.id & 1 ? 1 : -1);
  const at = (x, y) => {
    const rx = x - ox, ry = y - oy, al = rx * dx + ry * dy, p = rx * nx + ry * ny, u = al / len;
    if (u < 0 || u > 1) return 0;
    const lo = u0 > 0 ? al - (u0 * len + zig(p)) : al, hi = u1 < 1 ? (u1 * len + zig(p)) - al : 1e9;
    if (lo < 0 || hi < 0) return 0;
    let l, r;
    if (u > sh) { const k = (1 - u) / (1 - sh); l = lerp(pr, -wid, k); r = lerp(pr, wid, k); } else { const k = u < 0.16 ? 0.6 + 0.4 * u / 0.16 : 1; l = -wid * k; r = wid * k; }
    if (p < l - 0.25 || p > r + 0.25) return 0;
    let t;
    if (p <= pr) t = u > sh ? 1 : u < 0.2 ? 3 : (wid >= 3.4 && p < l + Math.max(1, wid * 0.3) && u > 0.3 ? 1 : 2);
    else t = u > sh ? 3 : u < 0.22 ? 5 : 4;
    if (wid >= 4.5 && u <= sh && u > 0.24 && Math.abs(p - pr) < 0.55) t = 1;              // the ridge catches the sun
    t = clamp(t + shift, 1, 5);
    if ((o.crackLo && lo < 1.1) || (o.crackHi && hi < 1.1)) t = 1;                        // the fresh break is white
    if (o.glint != null && p <= pr && Math.abs(u - o.glint) * len < Math.max(2, len * 0.07) && p > l + 0.6) t = 1;
    return t;
  };
  const R = len * 1.05 + wid + 3, bx0 = Math.floor(Math.min(ox, ox + dx * len) - wid - 3), bx1 = Math.ceil(Math.max(ox, ox + dx * len) + wid + 3), by0 = Math.floor(Math.min(oy, oy + dy * len) - wid - 3), by1 = Math.ceil(Math.max(oy, oy + dy * len) + wid + 3);
  void R;
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
    const t = at(x, y);
    if (t) put(B, x, y, t);
    else if (at(x + 1, y) || at(x, y + 1)) put(B, x, y, 5);                               // the line: a step lighter toward the sun
    else if (at(x - 1, y) || at(x, y - 1)) put(B, x, y, 6);
  }
  if (o.star) {                                                                            // a hard four-point glint at the point
    const tx = Math.round(ox + dx * len * 0.97), ty = Math.round(oy + dy * len * 0.97);
    for (let k = -2; k <= 2; k++) { put(B, tx + k, ty, 1); put(B, tx, ty + k, 1); }
  }
};
const chip = (B, x, y, sz, t) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < sz; j++) for (let i = 0; i < sz; i++) put(B, x + i, y + j, t); if (sz > 1) { put(B, x + sz, y + sz - 1, 6); put(B, x + sz - 1, y + sz, 6); } };

// the snap: length over the grow, with an overshoot
const POP = [[0, 0], [0.33, 0.58], [0.66, 1.15], [1, 1]];
const pop = (q) => { if (q <= 0) return 0; if (q >= 1) return 1; for (let i = 1; i < POP.length; i++) if (q <= POP[i][0]) return lerp(POP[i - 1][1], POP[i][1], (q - POP[i - 1][0]) / (POP[i][0] - POP[i - 1][0])); return 1; };

// one layer (back or front) at one state -> a canvas and where to put it
const bake = (L, back, st) => {
  const M = Math.ceil(L.H1 * 1.5 + L.hw + 30), B = buf(Math.floor(L.cx - M), Math.floor((L.fly ? L.cy : 0) - M - (L.fly ? 0 : L.T * 0.2)), M * 2, Math.ceil(M * (L.fly ? 2 : 1) + (L.fly ? 0 : L.T * 0.2) + 46));
  const list = L.cr.filter((c) => c.back === back || st.all).sort((a, b) => a.oy - b.oy || b.len - a.len), ground = L.fly ? 1e9 : 3, chipSz = L.H1 > 34 ? 2 : 1;
  for (const c of list) {
    const ux = Math.sin(c.ang), uy = -Math.cos(c.ang);
    if (st.k === "grow") {
      const q = clamp((st.g - c.del) / (1 - c.del), 0, 1), e = pop(q);
      if (e > 0) piece(B, c, { len: e, wd: Math.min(1, 0.62 + q * 0.5), shift: st.g < 0.5 ? -1 : 0 });
      if (st.g < 0.9 && q > 0 && !c.small) for (let k = 0; k < 2; k++) {                   // chips thrown up as it breaks out
        const h1 = hash(c.id, 20 + k, L.sd), h2 = hash(c.id, 30 + k, L.sd), sg = k ? 1 : -1;
        chip(B, c.ox + sg * (c.wid + 2 + h1 * 9 * st.g) + ux * c.len * e * 0.3, c.oy - (3 + h2 * 16 * st.g) + uy * c.len * e * 0.3, chipSz, 1 + (k & 1));
      }
    } else if (st.k === "hold") {
      piece(B, c, { glint: st.gl && st.gl.id === c.id ? st.gl.u : null, star: st.gl && st.gl.id === c.id && st.gl.star });
    } else {
      // the break: every crystal snaps across; the top is carried off, the stump stays a moment
      const a = st.a ?? -1, th = st.th, sg = c.side, top = { u0: c.cut, crackLo: true }, cxp = c.ox + ux * c.len * c.cut, cyp = c.oy + uy * c.len * c.cut;
      const h1 = hash(c.id, 41, L.sd), h2 = hash(c.id, 43, L.sd);
      if (a < 0 && th < 0.75) {                                                            // cracked: the top has jumped a pixel
        piece(B, c, { u1: c.cut, crackHi: true });
        piece(B, c, { ...top, px: cxp + sg, py: cyp - 1 });
      } else {
        const tt = a < 0 ? 0 : a + 0.2, sl = a < 0 ? 1 : Math.max(0, 1 - (a + 0.2) * 1.5);
        if (sl > 0.08 && !(st.all && c.back) && !c.small) piece(B, c, { u1: c.cut, crackHi: true, len: sl, wd: Math.max(0.6, sl) });
        const vx = sg * (2.5 + h1 * 4) + ux * 3, vy = -(5 + h2 * 6) + uy * 3;
        let x = cxp + sg * 3 + ux * 2 + vx * tt * 1.5, y = cyp - 2 + uy * 2 + vy * tt * 1.5 + 100 * tt * tt;
        const ks = a < 0 ? 1 : Math.max(0, 1 - a * (c.small ? 1.7 : 1.15));
        if (y > ground) y = ground + (c.id & 1);
        if (ks > 0.25) piece(B, c, { ...top, px: x, py: y, rot: sg * (0.25 + tt * 1.5), len: ks, wd: Math.max(0.55, ks), crackLo: a < 0.3 });
        for (let k = 0; k < (c.small ? 1 : 3); k++) {                                      // splinters
          const g1 = hash(c.id, 50 + k, L.sd), g2 = hash(c.id, 60 + k, L.sd), t2 = tt + 0.12;
          if (a > 0.5 + g1 * 0.3) continue;
          let sx = cxp + (g1 - 0.5) * c.wid * 2 + (sg * (3 + g2 * 8) + (g1 - 0.5) * 8) * t2 * 1.6, sy = cyp + (-(5 + g1 * 12)) * t2 * 1.6 + 58 * t2 * t2;
          if (!L.fly && sy > ground + 3) sy = ground + 2 + (k & 1);
          chip(B, sx, sy, a > 0.45 ? 1 : chipSz, 1 + (k % 2));
        }
      }
    }
  }
  const cv = document.createElement("canvas"); cv.width = B.w; cv.height = B.h; const x = cv.getContext("2d"), im = x.createImageData(B.w, B.h);
  for (let i = 0; i < B.d.length; i++) { const t = B.d[i]; if (t) { const p = PAL[t]; im.data[i * 4] = p[0]; im.data[i * 4 + 1] = p[1]; im.data[i * 4 + 2] = p[2]; im.data[i * 4 + 3] = 255; } }
  x.putImageData(im, 0, 0);
  return { cv, x: B.x0, y: B.y0 };
};

// ---------------------------------------------------------------- the frost on him: it climbs to the chest, his head and shoulders are rimed
const iceTone = (l) => (l > 190 ? PAL[1] : l > 140 ? PAL[2] : l > 95 ? PAL[3] : l > 55 ? PAL[4] : PAL[5]);
const rime = (f, L, k) => {
  const s = f.sil, w = s.xr - s.xl + 1, h = s.bot - s.top + 1, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const x2 = cv.getContext("2d"), im = x2.createImageData(w, h), sd = L.sd;
  for (let y = s.top; y <= s.bot; y++) for (let x = s.xl; x <= s.xr; x++) {
    if (!s.has(x, y)) continue;
    const [r, g, b] = s.rgb(x, y), l = 0.3 * r + 0.59 * g + 0.11 * b, it = iceTone(l);
    const line = L.rime + Math.round((hash(Math.floor(x / 4), 1, sd) - 0.5) * 6) + (1 - k) * L.T * 0.5, low = y > line;
    let m = (low ? 0.78 : 0.32) * k, c = it;
    const topE = !s.has(x, y - 1), leftE = !s.has(x - 1, y);
    if (k > 0.4 && topE) { c = PAL[1]; m = 0.95; }                                   // snow on what faces up
    else if (k > 0.4 && !low && s.has(x, y - 1) && !s.has(x, y - 2) && hash(Math.floor(x / 2), 4, sd) > 0.45) { c = PAL[2]; m = 0.85; }
    else if (k > 0.4 && leftE && !topE && !low) { c = PAL[2]; m = 0.6; }
    else if (low && y - line < 1) { c = PAL[2]; m = 0.85 * k; }                         // the frost line's bright lip
    const i = ((y - s.top) * w + x - s.xl) * 4;
    im.data[i] = lerp(r, c[0], m); im.data[i + 1] = lerp(g, c[1], m); im.data[i + 2] = lerp(b, c[2], m); im.data[i + 3] = 255;
  }
  x2.putImageData(im, 0, 0);
  return { cv, x: s.xl, y: s.top };
};

// the small frost patch under him: as wide as his stance, dimmer than the ice
const patch = (c, L, k) => {
  if (L.fly || k <= 0) return;
  c.fillStyle = FROST; const hw = (L.hw + 5) * k;
  for (let y = -3; y <= 4; y++) { const q = (y - 0.5) / 4, e = Math.round(hw * Math.sqrt(Math.max(0, 1 - q * q)) + (hash(y, 2, L.sd) - 0.5) * 3); if (e > 0) c.fillRect(Math.round(L.cx) - e, y, e * 2, 1); }
};

// ---------------------------------------------------------------- state and caches
const CACHE = new WeakMap(), LAST = new Map();
const entry = (f) => { let e = CACHE.get(f.sil.cv); if (!e) CACHE.set(f.sil.cv, e = new Map()); const key = f.type + "|" + f.seed + "|" + f.face; let v = e.get(key); if (!v) e.set(key, v = { L: layoutOf(f), m: new Map() }); LAST.set(f.type + "|" + f.seed, v); return v; };
const stateOf = (f, L) => {
  if (f.after != null) return { k: "break", th: 1, a: Math.round(f.after * 5) / 5, key: "a" + Math.round(f.after * 5) };
  if (f.thaw > 0) return { k: "break", th: f.thaw, key: "t" + (f.thaw < 0.75 ? 1 : 2) };
  if (f.grow < 1) { const g = f.grow < 0.5 ? 1 / 3 : 2 / 3; return { k: "grow", g, key: "g" + (g < 0.5 ? 1 : 2) }; }
  // the hold: still, but for a glint that runs up the big crystal, then the front one, now and then
  const n = Math.round(f.t / 0.09), hs = ((n - 4) % 14 + 14) % 14, big = L.cr[0], fr = L.cr.find((c) => !c.back && !c.small) || big;
  let gl = null; if (hs < 4) gl = { id: big.id, u: 0.26 + hs * 0.1, star: hs === 3 }; else if (hs >= 7 && hs < 10) gl = { id: fr.id, u: 0.28 + (hs - 7) * 0.12, star: hs === 9 };
  return { k: "hold", gl, key: gl ? "h" + gl.id + "_" + hs : "h" };
};
const layer = (v, back, st) => { const key = (back ? "b" : "f") + st.key + (st.all ? "A" : ""); let o = v.m.get(key); if (!o) v.m.set(key, o = bake(v.L, back, st)); return o; };

export const under = (c, f) => {
  const v = entry(f), st = stateOf(f, v.L);
  patch(c, v.L, st.k === "grow" ? st.g : 1);
  const o = layer(v, true, st); c.drawImage(o.cv, o.x, o.y);
};
export const over = (c, f) => {
  const v = entry(f), st = stateOf(f, v.L);
  const rk = st.k === "grow" ? (st.g < 0.5 ? 0.35 : 0.8) : st.k === "break" && st.th >= 0.75 ? 0.55 : 1, rkey = "r" + rk;
  let r = v.m.get(rkey); if (!r) v.m.set(rkey, r = rime(f, v.L, rk));
  c.drawImage(r.cv, r.x, r.y);
  const o = layer(v, false, st); c.drawImage(o.cv, o.x, o.y);
};
// free again: the tips and splinters fly out and drop, the front stumps sink
export const after = (c, f) => {
  const v = LAST.get(f.type + "|" + f.seed); if (!v) return;
  const st = { ...stateOf(f, v.L), all: true };
  patch(c, v.L, 1 - f.after);
  const o = layer(v, false, st); c.drawImage(o.cv, o.x, o.y);
};
