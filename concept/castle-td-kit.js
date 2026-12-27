// ============ THE CASTLE FROM ABOVE: THE SHARED KIT (concept, 2026-12-27; 0 PixelLab generations: every pixel here is drawn by this code) ============
// One camera for everything, by construction. A castle is a HEIGHT MAP seen from above: every piece says how tall it stands over each spot of the plan, and render() looks down on the lot.
//   A point (x, y) of the plan, z high, is drawn at (x + LX z, y - z). So: tops in their true plan shape, a SHORT south face under each thing exactly as tall as it is high, a west face only as a
//   thin band (LX), nothing ever stands up. Roofs are height too, so a cone is a disc with its point pushed up the screen by its rise. Shadows are cast through the same map by the level's sun.
// Everything the caller gives is in BOARD UNITS (2 art px a unit); inside, art px. The look: 1-px dark line where one thing stands over another, hard tones only, stones picked out here and there.
//
//   const S = scene(x0, y0, x1, y1)              the plan's box (give y1 the board's bottom: the kit adds room for what stands south of it)
//   S.box(x0, y0, x1, y1, h, o)   S.disc(cx, cy, r, h, o)   S.poly([[x, y]..], h, o)     flat tops. o: { top: "flags" | "slab" | "planks" | "sand" | "grass", face: "courses" | "plain" | "wood", w (stone length), base (tone +-) }
//   S.cone(cx, cy, r, z0, rise, o)   S.hip(x0, y0, x1, y1, z0, rise, o)   S.gable(x0, y0, x1, y1, z0, rise, "x" | "y", o)    slate roofs. o: { pal: "roof" | "red" | "slate", sides (cone facets), trim: "gold" }
//   S.merlons(x0, y0, x1, y1, h, o)   a straight battlement: a low parapet with blocks on it, along its longer side.  S.ring(cx, cy, r, h, o)  the same round a tower's top
//   S.dig(x0, y0, x1, y1, h, o)   sets the height DOWN (a stair well, a trapdoor, the gate's passage)      S.crater(x, y, r, h, seed)   breaks a piece down to h, ragged, with rubble (damage)
//   S.render() -> { cv, shade }   both canvases cover the box, 2 px a unit: cv the castle, shade its shadow on the ground (draw it under the foes)
//   S.at(x, y, z) -> [bx, by]   where a point of the plan is drawn, board units: for stamps (stamp()), flags, crews.
import { DAY } from "/src/data/sun.js";

export const LX = 0.22;                       // how far west faces lean into sight, per unit of height
const ZM = 150;                                 // tallest thing, art px
// ---- the colours ---- tone 0 is the line, then dark to light. Warm sandy stone, royal blue, gold; every step a shade of the same colour.
const hx = (l) => l.split(" ").map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)));
export const PAL = {
  stone: hx("1b1412 3b3029 5f5145 85735c a89473 c8b48b e2d2a6 f6ebc6"),
  floor: hx("1b1412 42352b 64533e 87734f a88f66 c4ac7c d6c191 eadaae"),
  roof: hx("0e1230 16205a 1d3180 2747a6 3562c6 4d82de 7aabf0 b4d4fa"),
  red: hx("240c10 4a1418 741f22 9c2f2c bf4838 d96a4c ec9470 f8c4a0"),
  slate: hx("14141c 262a38 3a4152 535d70 707c8e 8f9cab b0bcc6 d4dde2"),
  gold: hx("2a1608 5a3410 8a5716 b87e22 dba432 f2c84e fbe48a fff6c8"),
  wood: hx("1c100a 38210f 553318 744a24 936334 b07f48 cb9c62 e4c08a"),
  iron: hx("0e0e14 1c1e28 2e323e 464c5a 646c7a 8a929e b2bac2 dfe4e8"),
  dark: hx("0a070a 0e0a0c 140e10 1c1413 281c18 382820 4a362a 604836"),
  grass: hx("10240e 1d4417 2c6420 3d8229 519d31 6ab53b 86c94c aadd6c"),
  moss: hx("14200c 24340f 38501a 4e6b22 678a2c 83a83a a2c450 c4dc78"),
  cobble: hx("1c1614 393029 564a3e 756654 93826a b09d80 cab899 e2d5b8"),
};
const NAMES = Object.keys(PAL); export const P = Object.fromEntries(NAMES.map((n, i) => [n, i * 8]));
export const rnd = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// a smooth random field, 0..1, lumps about `s` px across
export const lump = (x, y, s) => { const X = Math.floor(x / s), Y = Math.floor(y / s), a = x / s - X, b = y / s - Y, q = (t) => t * t * (3 - 2 * t), m = (p, r, t) => p + (r - p) * q(t); return m(m(rnd(X, Y, 51), rnd(X + 1, Y, 51), a), m(rnd(X, Y + 1, 51), rnd(X + 1, Y + 1, 51), a), b); };
const mod = (a, n) => ((a % n) + n) % n;

// ---- the surfaces ---- each returns [palette base, tone]
// laid stones: rows `rh` tall, stones about `w` long with uneven ends. Most of a row runs together in one tone; a joint shows only where a stone is picked out.
const laid = (u, v, w, rh, seed) => {
  const row = Math.floor(v / rh), fv = v - row * rh, off = rnd(row, seed, 3) * w, k = Math.floor((u + off) / w), jit = (n) => n * w + (rnd(n, row, seed) - 0.5) * w * 0.5;
  let n = k; if (u + off < jit(k)) n = k - 1; else if (u + off >= jit(k + 1)) n = k + 1;
  return { row, n, fu: u + off - jit(n), len: jit(n + 1) - jit(n), fv, r: rnd(n * 7 + 1, row, seed + 11) };
};
export const TOPS = {
  flags: (o, x, y) => {
    const s = laid(x, y, o.w || 21, 13, o.seed), pick = s.r < 0.34, up = rnd(s.n, s.row - 1, 5);
    let t = 5; if (s.r < 0.11) t = 4; else if (s.r > 0.9) t = 6;
    if (s.fv < 1 && (pick || (s.fu / s.len + up) % 1 < 0.42)) t = pick ? 3 : 4; else if (s.fu < 1 && (pick || s.r > 0.6)) t = pick ? 3 : 4;
    if (pick && s.fv >= 1 && s.fv < 2 && s.fu > 1 && s.fu < s.len * 0.7) t = 6;
    if (s.r > 0.55 && s.r < 0.575) { const w = Math.floor(s.fu) - 4 - Math.floor(s.fv * 0.6 + rnd(Math.floor(s.fv / 2), s.n, 4) * 2); if (w === 0) t = 3; }   // a cracked flag now and then
    if (rnd(x, y, o.seed) < 0.0025) t = 4;
    return [P.floor, t];
  },
  slab: (o, x, y) => { const r = rnd(o.seed, 5), q = rnd(x >> 1, y >> 1, 21); return [P.stone, r < 0.25 ? 5 : q > 0.94 ? 5 : 6]; },
  // the gate's passage: the road's setts running east into the dark. o.x0: where the dark begins, o.deep: how far on it is black
  mouth: (o, x, y) => { const k = (x - o.x0 * 2) / (o.deep * 2) + (rnd(x >> 1, y >> 1, 7) - 0.5) * 0.14, [p, t] = TOPS.cobble(o, x, y); const v = mod(y - o.gy * 2 + 5, 12), g = (o.deck * 2 - x);   // the raised portcullis: iron teeth over the dark, their points to the road
    if (g < 17 && v < 3 && (g < 14 || v === 1)) return [P.iron, g > 13 ? 6 : v === 0 ? 5 : v === 1 ? 4 : 2]; if (g < 8 && g > 4 && v >= 3) return [P.iron, g === 7 ? 4 : 2];
    return k > 1 ? [P.dark, 0] : k > 0.72 ? [P.dark, 1 + (t > 3 ? 1 : 0)] : k > 0.44 ? [P.dark, t] : k > 0.18 ? [P.cobble, Math.max(1, t - 2)] : k > 0 ? [P.cobble, t - 1] : [p, t]; },
  // a cloth laid over stone: royal blue, a gold hem, a gold crown. o.x0..y1 = its rect in board units
  cloth: (o, x, y) => { const a = Math.min(x - o.x0 * 2, o.x1 * 2 - 1 - x, y - o.y0 * 2, o.y1 * 2 - 1 - y); if (a < 2) return [P.gold, a < 1 ? 3 : 5]; const cx = x - (o.x0 + o.x1) + 4, cy = y - (o.y0 + o.y1) + 2; const r = ART.crown[Math.floor(cy)]; const ch = r && r[Math.floor(cx)]; if (ch && ch !== ".") return [P.gold, ch === "g" ? 4 : 6]; return [P.roof, mod(x + y * 0.3, 9) < 2 ? 5 : 4]; },
  gold: () => [P.gold, 5],
  iron: () => [P.iron, 5],
  hay: (o, x, y) => [P.gold, rnd(x >> 1, y, 3) < 0.4 ? 3 : 4],
  dirt: (o, x, y) => [P.cobble, rnd(x >> 2, y >> 2, 3) < 0.2 ? 3 : 4],
  sand: (o, x, y) => [P.floor, rnd(x >> 1, y >> 1, 9) < 0.05 ? 4 : 5],
  grass: (o, x, y) => { const r = rnd(x >> 2, y >> 2, o.seed); return [P.grass, r < 0.18 ? 3 : r > 0.88 ? 5 : 4]; },
  planks: (o, x, y) => { const v = o.along === "y" ? x : y, u = o.along === "y" ? y : x, r = Math.floor(v / 5), f = mod(v, 5); const e = mod(u + rnd(r, 4) * 40, 40) < 1; return [P.wood, f < 1 || e ? 2 : f < 2 ? 5 : rnd(r, 8) < 0.3 ? 3 : 4]; },
  cobble: (o, x, y) => { const s = laid(y, x, 9, 7, o.seed); return [P.cobble, s.fv < 1 || s.fu < 1 ? 2 : s.fv < 2 && s.fu < s.len - 2 ? 5 : s.r < 0.25 ? 3 : 4]; },
};
const FACES = {
  // z runs down from the top: d = how far under the lip
  courses: (o, u, z, d) => {
    const s = laid(u, z, o.fw || 15, 7, o.seed + 40), pick = s.r < 0.36; let t = 0;
    if (s.r < 0.14) t = -1; else if (s.r > 0.88) t = 1;
    if (s.fv < 1 && (pick || rnd(s.n, s.row, 6) < 0.45)) t = -1; else if (s.fu < 1 && pick) t = -1;
    else if (pick && s.fv >= 6 && s.fu > 1 && s.fu < s.len - 2) t = 1;
    if (o.band && d >= o.band && d < o.band + 3) t = d === o.band + 2 ? -2 : d === o.band ? 1 : 0;
    return [P.stone, t];
  },
  plain: (o, u, z, d) => (o.over != null && z <= o.over ? FACES.courses(o, u, z, d) : [P.stone, 0]),   // a battlement's own stone, and the wall's courses below the walk it stands on
  cloth: (o, u) => { const a = Math.min(u - o.y0 * 2, o.y1 * 2 - 1 - u); return a < 2 && a >= 0 ? [P.gold, 1] : [P.roof, 0]; },
  gold: () => [P.gold, 0], iron: () => [P.iron, 0], dirt: () => [P.cobble, 0],
  wood: (o, u) => [P.wood, mod(u, 5) < 1 ? -1 : rnd(Math.floor(u / 5), 3) < 0.3 ? 1 : 0],
};

export const scene = (bx0, by0, bx1, by1) => {
  const X0 = Math.round(bx0 * 2), Y0 = Math.round(by0 * 2), PW = Math.round((bx1 - bx0) * 2), VH = Math.round((by1 - by0) * 2), PH = VH + ZM;
  const Hh = new Float32Array(PW * PH), Id = new Uint16Array(PW * PH), objs = [null];
  const put = (x0, y0, x1, y1, o, fn, set) => {
    const id = objs.length; o.seed = o.seed ?? id * 13; objs.push(o);
    const ax = Math.max(X0, Math.floor(x0)), bx = Math.min(X0 + PW, Math.ceil(x1)), ay = Math.max(Y0, Math.floor(y0)), by = Math.min(Y0 + PH, Math.ceil(y1));
    for (let y = ay; y < by; y++) for (let x = ax; x < bx; x++) { const h = fn(x + 0.5, y + 0.5); if (h == null) continue; const i = (y - Y0) * PW + x - X0; if (set || h > Hh[i]) { Hh[i] = h; Id[i] = id; } }
    return id;
  };
  const S = {
    objs, at: (x, y, z) => [x + LX * z, y - z],
    height: (x, y) => { const i = (Math.floor(y * 2) - Y0) * PW + Math.floor(x * 2) - X0; return (Hh[i] || 0) / 2; },
    box: (x0, y0, x1, y1, h, o = {}) => put(x0 * 2, y0 * 2, x1 * 2, y1 * 2, { kind: "box", top: "flags", face: "courses", ...o }, () => h * 2),
    dig: (x0, y0, x1, y1, h, o = {}) => put(x0 * 2, y0 * 2, x1 * 2, y1 * 2, { kind: "box", top: "flags", face: "courses", ...o }, () => h * 2, true),
    disc: (cx, cy, r, h, o = {}) => put((cx - r) * 2, (cy - r) * 2, (cx + r) * 2, (cy + r) * 2, { kind: "round", cx: cx * 2, cy: cy * 2, r: r * 2, top: "flags", face: "courses", ...o }, (x, y) => (Math.hypot(x - cx * 2, y - cy * 2) <= r * 2 ? h * 2 : null), o.set),
    poly: (pts, h, o = {}) => {
      const q = pts.map(([a, b]) => [a * 2, b * 2]), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
      const inside = (x, y) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < ((q[j][0] - q[i][0]) * (y - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
      return put(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), { kind: "box", top: "flags", face: "courses", ...o }, (x, y) => (inside(x, y) ? h * 2 : null), o.set);
    },
    cone: (cx, cy, r, z0, rise, o = {}) => put((cx - r) * 2, (cy - r) * 2, (cx + r) * 2, (cy + r) * 2, { kind: "cone", roof: true, pal: "roof", sides: 10, cx: cx * 2, cy: cy * 2, r: r * 2, z0: z0 * 2, ...o },
      (x, y) => { const d = Math.hypot(x - cx * 2, y - cy * 2) / (r * 2); return d <= 1 ? z0 * 2 + rise * 2 * (1 - d) : null; }),
    hip: (x0, y0, x1, y1, z0, rise, o = {}) => {
      const w = x1 - x0, d = y1 - y0, m = Math.min(w, d);
      return put(x0 * 2, y0 * 2, x1 * 2, y1 * 2, { kind: "hip", roof: true, pal: "roof", x0: x0 * 2, y0: y0 * 2, x1: x1 * 2, y1: y1 * 2, m, z0: z0 * 2, ...o }, (x, y) => z0 * 2 + rise * 2 * Math.min(1, Math.min(x - x0 * 2, x1 * 2 - x, y - y0 * 2, y1 * 2 - y) / m));
    },
    gable: (x0, y0, x1, y1, z0, rise, dir = "x", o = {}) => put(x0 * 2, y0 * 2, x1 * 2, y1 * 2, { kind: "gable", dir, roof: true, pal: "roof", x0: x0 * 2, y0: y0 * 2, x1: x1 * 2, y1: y1 * 2, z0: z0 * 2, ...o },
      (x, y) => { const a = dir === "x" ? Math.min(y - y0 * 2, y1 * 2 - y) / (y1 - y0) : Math.min(x - x0 * 2, x1 * 2 - x) / (x1 - x0); return z0 * 2 + rise * 2 * a; }),
    // o: { len, gap, low (parapet), high (block over it), miss (share knocked off), seed }
    merlons: (x0, y0, x1, y1, h, o = {}) => {
      const lo = o.low ?? 1.5, hi = o.high ?? 5, len = o.len ?? 8, gap = o.gap ?? 4.5, v = y1 - y0 > x1 - x0, a0 = v ? y0 : x0, L = (v ? y1 : x1) - a0;
      S.box(x0, y0, x1, y1, h + lo, { top: "slab", face: "plain", topBase: -1, over: h * 2 });
      const n = Math.max(1, Math.round((L + gap) / (len + gap))), st = (L + gap) / n;
      for (let i = 0; i < n; i++) { if (o.miss && rnd(i, Math.round(a0), 77) < o.miss) continue; const a = Math.round((a0 + i * st) * 2) / 2, b = Math.round((a0 + i * st + st - gap) * 2) / 2; v ? S.box(x0, a, x1, b, h + hi, { top: "slab", face: "plain", over: h * 2 }) : S.box(a, y0, b, y1, h + hi, { top: "slab", face: "plain", over: h * 2 }); }
    },
    ring: (cx, cy, r, h, o = {}) => {
      const lo = o.low ?? 1.5, hi = o.high ?? 5, th = o.th ?? 5, n = o.n ?? Math.round((2 * Math.PI * r) / 13), duty = o.duty ?? 0.62, R = r * 2, T = th * 2, b = { cx: cx * 2, cy: cy * 2, r: R };
      const on = (x, y) => { const d = Math.hypot(x - cx * 2, y - cy * 2); return d <= R && d > R - T; };
      put(cx * 2 - R, cy * 2 - R, cx * 2 + R, cy * 2 + R, { kind: "round", ...b, top: "slab", face: "plain", topBase: -1, over: h * 2, band: o.band }, (x, y) => (on(x, y) ? (h + lo) * 2 : null));
      for (let i = 0; i < n; i++) { if (o.miss && rnd(i, Math.round(cy), 78) < o.miss) continue; const mid = ((i + (o.turn ?? 0.5)) / n) * Math.PI * 2;
        put(cx * 2 - R, cy * 2 - R, cx * 2 + R, cy * 2 + R, { kind: "round", ...b, top: "slab", face: "plain", over: h * 2, band: o.band }, (x, y) => { if (!on(x, y)) return null; let a = Math.atan2(y - cy * 2, x - cx * 2) - mid; a = mod(a + Math.PI, Math.PI * 2) - Math.PI; return Math.abs(a) < (Math.PI / n) * duty ? (h + hi) * 2 : null; }); }
    },
    crater: (x, y, r, h, seed = 1) => {
      const o = { kind: "rubble", seed }; const id = objs.length; objs.push(o);
      for (let j = Math.floor((y - r) * 2); j < (y + r) * 2; j++) for (let i = Math.floor((x - r) * 2); i < (x + r) * 2; i++) {
        if (i < X0 || i >= X0 + PW || j < Y0 || j >= Y0 + PH) continue; const a = Math.atan2(j - y * 2, i - x * 2), d = Math.hypot(i - x * 2, j - y * 2), edge = r * 2 * (0.68 + 0.32 * rnd(Math.floor(((a + 4) * r * 2) / 6), seed, 2)); if (d > edge) continue;
        const k = (j - Y0) * PW + i - X0, lump = rnd(i >> 2, j >> 2, seed), z = h * 2 + (lump > 0.62 ? 4 : lump > 0.4 ? 2 : 0) + (d / edge) * 3; if (Hh[k] > z) { Hh[k] = z; Id[k] = id; } }
    },
    // moss and grass in the joints where a rect of floor meets its walls, share 0..1
    moss: (x0, y0, x1, y1, share = 0.12) => MOSS.push([x0 * 2, y0 * 2, x1 * 2, y1 * 2, share]),
    // THE GATE, seen edge-on from above: cheeks reaching out to the road, the setts running in between them into black, open doors against the cheeks, the portcullis' iron teeth under the lintel,
    // a cloth of the crown's blue over the lintel. o: { gy, nose, deck, east, half, cheek, h, cloth }
    gate: (o) => {
      const { gy, nose = 737, deck = 752, east = 800, half = 27, cheek = 10, h = 15 } = o;
      S.box(deck, gy - half - cheek, east, gy + half + cheek, h, { w: 23 });
      for (const [a, b] of [[gy - half - cheek, gy - half], [gy + half, gy + half + cheek]]) S.box(nose, a, deck + 1, b, h, { fw: 13 });
      S.dig(nose - 1, gy - half, deck, gy + half, 0.5, { top: "mouth", gy, deck, x0: nose - 1, deep: o.deep ?? 11 });
      for (const y of [gy - half, gy + half - 2]) S.box(nose + 2, y, deck - 2, y + 2, h - 5, { top: "planks", face: "wood", along: "x" });
      S.merlons(deck, gy - half, deck + 5, gy + half, h);
      if (o.cloth !== false) S.box(deck - 0.5, gy - 8, deck + 9, gy + 8, h + 5.5, { top: "cloth", face: "cloth", x0: deck - 0.5, y0: gy - 8, x1: deck + 9, y1: gy + 8 });
    },
    // ivy down a wall: leaves over every FACE (and the lip above it) inside a patch, board units as DRAWN: its top left and size
    ivy: (x, y, w, h, seed = 1) => IVY.push([x * 2, y * 2, w * 2, h * 2, seed]),
    render: () => render(),
  };
  const IVY = [];
  const MOSS = [];

  // ---- the look down ----
  const render = () => {
    const n = PW * VH, Z = new Float32Array(n).fill(-1), O = new Uint16Array(n), K = new Uint8Array(n), col = new Int16Array(n).fill(-1), dim = new Uint8Array(n);
    const [Lx, Ly] = DAY.on ? DAY.L : [-0.62, -0.62], east = DAY.on && DAY.side > 0;
    const f = DAY.on ? DAY.fall : [0.88, 0.47], sl = 1 / (DAY.on ? 0.34 + 0.42 * DAY.len : 0.5);   // shadow: art px along f per px of height
    let top = 0; for (let i = 0; i < Hh.length; i++) if (Hh[i] > top) top = Hh[i]; top = Math.ceil(top);
    const hAt = (x, y) => (x < 0 ? 0 : x >= PW ? (y >= 0 && y < PH ? Hh[(y | 0) * PW + PW - 1] : 0) : y < 0 || y >= PH ? 0 : Hh[(y | 0) * PW + (x | 0)]);
    const shaded = (x, y, z, fx, fy) => { for (let i = 1.5, q = z + 1.5 + i * sl; q < top; i += 1, q += sl) if (hAt(x - fx * i, y - fy * i) > q) return true; return false; };
    for (let sy = 0; sy < VH; sy++) for (let sx = 0; sx < PW; sx++) {
      const i = sy * PW + sx; let z = top, x = 0, y = 0, h = 0, hit = false;
      for (; z >= 0.5; z--) { x = Math.max(0, sx - Math.round(LX * z)); y = sy + z; if (y >= PH) continue; h = Hh[y * PW + x]; if (h >= z) { hit = true; break; } }
      if (!hit) { if (shaded(sx, sy, 0, f[0], f[1])) dim[i] = 1; continue; }
      const id = Id[y * PW + x], o = objs[id]; Z[i] = z; O[i] = id;
      const wx = x + X0, wy = y + Y0; let pal, t, sh = false;
      if (o.roof && h - z < 5) {                                     // a slope of slates
        K[i] = 1; pal = P[o.pal]; let nx, ny, v, u;                 // v: down the slope from the point or ridge; u: along the row
        if (o.kind === "cone") { const dx = wx - o.cx, dy = wy - o.cy, r = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx), st = (Math.PI * 2) / o.sides, a = Math.round(a0 / st) * st; nx = Math.cos(a); ny = Math.sin(a); v = r; u = a0 * (Math.floor(r / 6) + 0.6) * 6; if (Math.abs(a0 - a) > st / 2 - 0.7 / Math.max(3, r)) u = null; }
        else if (o.kind === "hip") { const l = wx - o.x0, r = o.x1 - wx, n0 = wy - o.y0, s = o.y1 - wy, m = Math.min(l, r, n0, s); nx = m === l ? -1 : m === r ? 1 : 0; ny = nx ? 0 : m === n0 ? -1 : 1; v = o.m - m; u = nx ? wy : wx; if (m > o.m - 2) u = null; const q = [l, r, n0, s].sort((a, b) => a - b); if (q[1] - q[0] < 1.2) u = null; }
        else if (o.dir === "x") { const a = wy - o.y0, b = o.y1 - wy; nx = 0; ny = a < b ? -1 : 1; v = (o.y1 - o.y0) / 2 - Math.min(a, b); u = wx; if (v < 1.5) u = null; }
        else { const a = wx - o.x0, b = o.x1 - wx; ny = 0; nx = a < b ? -1 : 1; v = (o.x1 - o.x0) / 2 - Math.min(a, b); u = wy; if (v < 1.5) u = null; }
        const d = (nx * Lx + ny * Ly) / Math.hypot(Lx, Ly); t = d > 0.72 ? 5 : d > 0.12 ? 4 : d > -0.85 ? 3 : 2;
        if (u == null) { t += d > -0.3 ? 1 : 0; if (o.trim === "gold" && o.kind !== "cone") { pal = P.gold; t = d > 0 ? 5 : 4; } }
        else { const rh = 6, row = Math.floor(v / rh), fv = v - row * rh, s = laid(u, row * 7, 7, 7, row + o.seed); if (fv >= rh - 1) t -= 1; else if (s.fu < 1 && s.r < 0.6) t -= 1; else if (s.r > 0.86) t += 1; else if (s.r < 0.1) t -= 1; }
        if (o.trim === "gold" && o.kind === "cone" && o.r - v < 2.5) { pal = P.gold; t = d > 0 ? 5 : d > -0.6 ? 4 : 3; }
        sh = d > -0.5 && shaded(x, y, h, f[0], f[1]); t = Math.max(1, t);
      } else if (h - z < 1.01) {                                     // a flat top
        K[i] = 1; if (o.kind === "rubble") { const r = rnd(wx >> 2, wy >> 2, o.seed); pal = P.stone; t = r > 0.62 ? (mod(wy, 4) < 1 ? 6 : 5) : r > 0.4 ? 4 : r > 0.2 ? 3 : 2; } else { [pal, t] = TOPS[o.top](o, wx, wy); t += o.topBase || 0;
          if (o.top === "flags") for (const m of MOSS) if (wx >= m[0] && wx < m[2] && wy >= m[1] && wy < m[3]) { const e = Math.min(wx - m[0], m[2] - wx, wy - m[1], m[3] - wy), big = lump(wx, wy, 11), r = big + rnd(wx >> 1, wy >> 1, 32) * 0.22 + e * 0.022; if (r < m[4] * 2.6) { pal = P.moss; t = r > m[4] * 2.3 ? 2 : rnd(wx >> 1, wy, 8) < 0.3 ? 5 : r < m[4] * 1.7 ? 4 : 3; } } }
        sh = shaded(x, y, z, f[0], f[1]);
      } else {                                                        // a face
        const d = h - z, south = hAt(x, y + 1) < z; K[i] = south ? 2 : 3; let u = south ? wx : wy, b;
        if (o.kind === "round" || o.kind === "cone") { const a = Math.atan2(wy - o.cy, wx - o.cx); u = a * o.r; const c = Math.cos(a), k = (c * Lx) / Math.abs(Lx); K[i] = 2; b = k > 0.62 ? (DAY.on ? 5 : 5) : k > -0.1 ? 4 : k > -0.72 ? 3 : 2; if (east) b = Math.max(2, b - 1); }
        else b = south ? 3 : east ? 2 : 5;
        if (o.roof) { if (d < 4) { pal = P[o.trim === "gold" ? "gold" : o.pal]; t = b; } else { pal = P.stone; t = (d < 8 ? 1 : b - 1) + FACES.courses(o, u, z, d)[1] * (d < 8 ? 0 : 1); } }
        else if (o.kind === "rubble") { pal = P.stone; t = b - (rnd(wx >> 1, z >> 2, 5) < 0.4 ? 1 : 0); }
        else { const r = FACES[o.face](o, u, z, d); pal = r[0]; t = b + r[1] + (o.base || 0); }
        sh = b >= 3 && !(K[i] === 3) && shaded(x, y + 1, z, Math.sign(f[0]), 0); if (sh && o.kind === "round") sh = false; t = Math.max(1, t);
      }
      for (const v of IVY) { const a = (sx + X0 - v[0]) / v[2], b = (sy + Y0 - v[1]) / v[3]; if (a < 0 || a > 1 || b < 0 || b > 1 || (K[i] === 1 && !(h - z < 1.01 && b < 0.3))) continue; const g = lump(sx, sy * 0.6, 9 + v[4] % 3) * 0.9 + b * 0.5 + Math.abs(a - 0.5) * 0.5 + Math.abs(2 * a - 1) ** 5 * 0.7 + rnd(sx >> 1, sy >> 1, v[4]) * 0.2; if (g < 0.86) { const q = rnd(sx >> 1, (sy + (sx >> 1 & 1)) >> 1, 61); pal = P.moss; t = g > 0.8 ? 2 : q < 0.25 ? 2 : q > 0.78 ? 5 : q > 0.45 ? 4 : 3; if ((sy + sx) % 2 && t === 5) t = 4; } }
      if (sh) { t = Math.max(1, t - 2); dim[i] = 1; }
      col[i] = pal + Math.min(7, t);
    }
    // lips and lines
    const out = new Int16Array(col), LINE = 5;
    for (let y = 0; y < VH; y++) for (let x = 0; x < PW; x++) {
      const i = y * PW + x, L = x ? i - 1 : i, R = x < PW - 1 ? i + 1 : i, U = y ? i - PW : i, D = y < VH - 1 ? i + PW : i;
      if (col[i] < 0) { const q = [L, R, U, D].find((j) => col[j] >= 0); if (q != null) out[i] = (col[q] >> 3 << 3); continue; }
      const z = Z[i]; let q = -1; for (const j of [L, R, U, D]) if (O[j] !== O[i] && col[j] >= 0 && Z[j] > z + LINE && (q < 0 || Z[j] > Z[q])) q = j;
      const oq = q >= 0 ? objs[O[q]] : null;
      if (q >= 0) { out[i] = P.stone; if (oq.roof) out[i] = P[oq.pal]; continue; }
      if (K[i] === 1 && !dim[i] && !objs[O[i]].roof) { const lo = (j) => col[j] >= 0 && O[j] !== O[i] && Z[j] < z - 3 || (K[j] > 1 && O[j] === O[i]); if ((lo(L) || lo(D)) && (col[i] & 7) < 7) out[i] = col[i] + 1; }
      if (K[i] === 1 && K[U] > 1 && O[U] !== O[i]) out[i] = (col[i] & ~7) + Math.max(1, (col[i] & 7) - 2);        // the dark crack where a wall meets the floor
    }
    const cv = document.createElement("canvas"), sc = document.createElement("canvas"); cv.width = sc.width = PW; cv.height = sc.height = VH;
    const c = cv.getContext("2d"), im = c.createImageData(PW, VH), d = im.data, c2 = sc.getContext("2d"), im2 = c2.createImageData(PW, VH), d2 = im2.data;
    const flat = NAMES.flatMap((k) => PAL[k]), w = DAY.on ? DAY.warm : 0, sun = DAY.on ? [1, 3, 5].map((k) => parseInt(DAY.col.slice(k, k + 2), 16) / 255) : [1, 1, 1], shc = DAY.shade;
    for (let i = 0; i < n; i++) {
      const j = i * 4;
      if (out[i] < 0) { if (dim[i]) { d2[j] = shc[0] * 0.5; d2[j + 1] = shc[1] * 0.7 + 16; d2[j + 2] = shc[2] * 0.7; d2[j + 3] = 88 + 30 * w; } continue; }
      const q = flat[out[i]], line = (out[i] & 7) === 0;
      for (let k = 0; k < 3; k++) { let v = q[k]; if (!line) v = dim[i] ? v * (1 - 0.16 * w) + shc[k] * 0.16 * w : v * (1 + (sun[k] - 1) * 0.55 * w) + (k === 0 ? 10 * w : 0); d[j + k] = Math.min(255, v); }
      d[j + 3] = 255;
    }
    c.putImageData(im, 0, 0); c2.putImageData(im2, 0, 0);
    return { cv, shade: sc, x0: X0 / 2, y0: Y0 / 2, w: PW / 2, h: VH / 2, Z, PW };
  };
  return S;
};

// ---- small things drawn by hand ---- a grid of letters laid at board (x, y) = its top left; "." is empty. Each letter is [palette, tone] in `key`.
export const stamp = (c, x, y, rows, key) => { const X = Math.round(x * 2), Y = Math.round(y * 2); rows.forEach((r, j) => [...r].forEach((ch, i) => { const k = key[ch]; if (!k) return; const q = PAL[k[0]][k[1]]; c.fillStyle = `rgb(${q[0]},${q[1]},${q[2]})`; c.fillRect((X + i) / 2, (Y + j) / 2, 0.5, 0.5); })); };
export const KEY = { "#": ["stone", 0], a: ["stone", 2], b: ["stone", 4], c: ["stone", 6], r: ["roof", 2], s: ["roof", 3], t: ["roof", 5], o: ["roof", 0], g: ["gold", 3], G: ["gold", 5], y: ["gold", 7], w: ["wood", 2], W: ["wood", 4], x: ["wood", 6], i: ["iron", 2], I: ["iron", 4], j: ["iron", 6], k: ["dark", 1], l: ["grass", 2], L: ["grass", 4], m: ["grass", 6] };
export const ART = {
  finial: [".#.", "#y#", "#G#", "#g#", ".#."],
  trap: ["###############", "#WxWWxWWxWWxWW#", "#WWwWWwWWwWWwW#", "#iiiiiiiiiiiii#", "#WWwWWwWWwWWwW#", "#WWwWWwWkkWWwW#", "#WWwWWwWjkWWwW#", "#iiiiiiiiiiiii#", "#wwwwwwwwwwwww#", "###############"],
  slit: ["#", "#", "#", "#", "#"].map(() => "kk"),
  crown: ["G...G...G", "yG.GyG.Gy", "GGGGGGGGG", "gGGgGgGGg", "ggggggggg"],
};
