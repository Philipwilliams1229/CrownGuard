// The drover's inn (builder O, art/briefs/overhaul-iron-rollout.md), COPIED from concept/ovi5-inn.js (the owner on
// round 6: "so ridiculously good"; the 1.3x redraw), nothing in src/ imports concept/. Changes from the concept: no
// memo (places-work.js bakes it once per sun and drops it on onDay); it is sculpted under decor-kit's kitSun() (the
// level's sun or its WEST twin, mirrored by places-work.js under an eastern sun), so the warm low-sun edge is always
// laid on the west; the windows are lit only when asked (o.lit: the lit twin for the warm hours and the night).
// The concept's own header follows.
// The owner on round 4's inn: "Wtf is that house ... needs a full fix".
// A new inn in the game's own camera (3/4 top-down, looking north: south faces and the tops of things, nothing
// seen from the side) and its house language (the Greenwood overhaul's cottages, decor-kit.js `house`): drawn at
// ONE art px = one canvas px of the 2x board (no scaled-up shapes), one sun, the tinted one-pixel line.
//   - the main range, eaves to the road: grey coursed stone below, an oak-framed limewashed upper storey on a
//     jetty beam, a slate roof (courses, a lit ridge, its far slope a sliver, the eave's shadow on the wall)
//   - a stone cross-wing on the east, its coped gable to the road, the taproom's wide window, quoins, a string course
//   - a stone chimney breast up the west gable end (the smoke is the scene's: `chimney` gives its mouth)
//   - the sign (a cream ox-horn on oxblood) on an iron bracket off the chimney, a lantern by the door, a stone step
//   - a low drystone yard wall to the west with a gateway and a stone trough
// innSprite(o) -> { cv, ax, ay, ox, oy, lights, lamps, chimney, box }
//   Drawn at K 1.3 (round 5 note); canvas 256 x 136. (ax, ay) = (ox, oy) = (128, 124): the foot point in canvas px: the middle of the main range's front wall where it meets the
//   ground (where round 4's inn stood its anchor). chimney: [x, y] art px from the anchor (y up negative).
//   lamps [[x, y, r, col]] art px from the anchor (the scene's glow pools). o.sun [x, y, z] overrides the level's sun;
//   o.lit false: dark windows; o.yard false: no yard wall or trough; o.seed: stone patterns.
import { Pix, mat, flat, toCanvas } from "../../pix/pix.js";
import { DAY } from "../../../data/sun.js";
import { kitSun, SUNM } from "../decor-kit.js";

const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---- materials (the Iron Marches: cool grey stone, dark oak, blue-grey slate) ----
const C = {
  st: mat("#8f8e94", { contrast: 1.0 }), stD: mat("#77767e", { contrast: 1.0 }), stL: mat("#aeacae", { contrast: 0.85 }),
  plinth: mat("#6c6a70", { contrast: 0.95 }),
  oak: mat("#4c3628", { contrast: 1.0 }), oakL: mat("#6a4a32", { contrast: 1.0 }),
  lime: mat("#d9d0ba", { contrast: 0.75 }),
  slate: mat("#555b6a", { contrast: 0.95 }), slateD: mat("#454a57", { contrast: 0.95 }), ridge: mat("#40444f", { contrast: 0.9 }),
  glass: flat("#2e3442"), glint: flat("#8a9cb4"),
  lamp: flat("#ffd27a", { emis: true }), lampD: flat("#e8a048", { emis: true }), lampL: flat("#fff0b4", { emis: true }),
  door: mat("#6a3428", { contrast: 1.0 }), iron: mat("#3c3c46", { contrast: 0.8 }), ironK: mat("#2a2a32", { contrast: 0.7 }),
  board: mat("#7c2a26", { contrast: 1.05 }), hide: mat("#b8885a", { contrast: 0.8 }), horn: mat("#e8dcb8", { contrast: 0.7 }),
  water: flat("#3e5466"), waterL: flat("#6a8498"),
  lich: mat("#8e9078", { contrast: 0.4 }), moss: mat("#5f7440", { contrast: 0.6 }),
  turf: mat("#6b7a3a"), turfD: mat("#566228"), bracken: mat("#a85a2c"),   // the Iron moor's turf (crags-kit.js M), not the Greenwood's
};
const FRONT = [0, 0.18, 0.98], TOP = [-0.1, -0.7, 0.7], ROOF = [0, -0.55, 0.83], FAR = [0, -0.92, 0.38], WEST = [-0.85, 0, 0.53];

// THE SIZE (owner, round 5: "Just make it larger!"): the design is laid out in the numbers below and REBUILT at K
// (shapes rasterised at the bigger size; 1-px lines, dots, mortar and slate courses stay 1 px at their native spacing).
// Never a scaled bitmap. The helpers work in the raw buffer's own pixels (`U`).
export const K = 1.95;   // owner, 2026-11-30: "make the inn 1.5 times as big" (1.3 x 1.5), rebuilt at this size, never scaled
const LS = K / 1.3;      // the lantern and the sign's horn, redrawn at the same growth
class Sc {
  constructor(raw, k) { this.raw = raw; this.k = k; }
  get _pid() { return this.raw._pid; }
  part() { this.raw.part(); return this; }
  rect(x, y, w, h, m, z, o) { const k = this.k, X = Math.round(x * k), Y = Math.round(y * k), Wd = w <= 1 ? w : Math.round((x + w) * k) - X, Hd = h <= 1 ? h : Math.round((y + h) * k) - Y; this.raw.rect(X, Y, Wd, Hd, m, z, o); return this; }
  poly(pts, m, z, o) { this.raw.poly(pts.map(([x, y]) => [x * this.k, y * this.k]), m, z, o); return this; }
  line(ax, ay, bx, by, m, z, o) { const k = this.k; this.raw.line(ax * k, ay * k, bx * k, by * k, m, z, o); return this; }
  dot(x, y, m, z, o) { this.raw.dot(Math.round(x * this.k), Math.round(y * this.k), m, z, o); return this; }
  tone(x, y, d, pid) { this.raw.tone(Math.round(x * this.k), Math.round(y * this.k), d, pid); return this; }
  toneLine(ax, ay, bx, by, d, pid) { const k = this.k; this.raw.toneLine(Math.round(ax * k), Math.round(ay * k), Math.round(bx * k), Math.round(by * k), d, pid); return this; }
}
const U = (b) => [b.raw || b, b.k || 1];
// a tone over a design-space rectangle, every raw pixel in it
const toneRect = (b, x0, y0, x1, y1, d) => { const [r, k] = U(b); for (let y = Math.round(y0 * k); y < Math.round(y1 * k); y++) for (let x = Math.round(x0 * k); x < Math.round(x1 * k); x++) r.tone(x, y, d); };

// coursed rubble on a face already drawn: mortar every 3-4 rows, staggered joints, the odd stone a tone up or down
const coursed = (b0, x0, y0, x1, y1, seed, o = {}) => {
  const [b, k] = U(b0); x0 = Math.round(x0 * k); y0 = Math.round(y0 * k); x1 = Math.round(x1 * k); y1 = Math.round(y1 * k);
  const R = rng(seed), pid = o.pid ?? 0, tl = (ax, ay, bx, by, d) => b.toneLine(ax, ay, bx, by, d, pid);
  let y = y0, row = 0;
  while (y < y1 - 1) {
    const ch = Math.min(y1 - y, 3 + (hash(seed, row) < 0.45 ? 1 : 0));
    if (y > y0) tl(x0, y, x1 - 1, y, -1);
    let last = x0;
    for (let x = x0 + (row % 2 ? 2 : 5) + Math.floor(R() * 3); ; x += 5 + Math.floor(R() * 5)) {
      const xe = Math.min(x, x1);
      // the stone between last and xe: now and then a tone up (lit face) or down (a darker stone)
      const r = R();
      if (r < (o.up ?? 0.2)) tl(last + 1, y + 1, xe - 1, y + 1, 1);
      else if (r > 0.88) for (let yy = y + 1; yy < y + ch; yy++) tl(last + 1, yy, xe - 1, yy, -1);
      if (x >= x1 - 1) break;
      tl(x, y + 1, x, y + ch - 1, -1);
      last = x;
    }
    y += ch; row++;
  }
};
// slate courses: a dark line under every course, staggered joints, the odd slate lighter or darker, lichen
const slates = (b0, pts, x0, x1, y0, y1, seed, lich = 0.004) => {
  const [b, k] = U(b0); x0 = Math.round(x0 * k); x1 = Math.round(x1 * k); y0 = Math.round(y0 * k); y1 = Math.round(y1 * k);
  const R = rng(seed);
  for (let y = y1 - 3, row = 0; y > y0; y -= 3, row++) {
    b.toneLine(x0, y, x1, y, -1);
    for (let x = x0 + (row % 2 ? 1 : 3); x < x1; x += 4) {
      b.tone(x, y - 1, -1);
      const r = R();
      if (r < 0.12) { b.tone(x + 1, y - 1, 1); b.tone(x + 2, y - 1, 1); b.tone(x + 1, y - 2, 1); }
      else if (r > 0.92) { b.tone(x + 1, y - 2, -1); b.tone(x + 2, y - 2, -1); }
    }
  }
  for (let k = 0; k < (x1 - x0) * (y1 - y0) * lich; k++) {
    const x = Math.round(lerp(x0 + 1, x1 - 2, R())), y = Math.round(lerp(y0 + 2, y1 - 3, R()));
    if (pts && !pts(x, y)) continue;
    b.part().dot(x, y, C.lich, 1.62, { cast: 0 }); if (R() < 0.5) b.dot(x + 1, y, C.lich, 1.62, { cast: 0 });
  }
};
// a window: o.stone = a dressed stone surround (lintel, sill) on a stone wall, else an oak frame in the timber storey
const win = (b0, P, x, y, w, h, z, o = {}) => {
  const [b, k] = U(b0), X0 = Math.round(x * k), Y0 = Math.round(y * k); w = Math.round((x + w) * k) - X0; h = Math.round((y + h) * k) - Y0; x = X0; y = Y0;
  if (o.stone) {
    b.part().rect(x - 1, y - 1, w + 2, h + 1, C.stL, z, { n: FRONT });
    b.part().rect(x - 2, y - 4, w + 4, 3, C.stL, z + 0.02, { n: FRONT }); b.toneLine(x - 2, y - 4, x + w + 1, y - 4, 1);
    b.part().rect(x - 2, y + h, w + 4, 2, C.stL, z + 0.03, { n: TOP }); b.toneLine(x - 2, y + h + 1, x + w + 1, y + h + 1, -1);
  } else b.part().rect(x - 1, y - 1, w + 2, h + 2, C.oakL, z, { n: FRONT });
  b.part().rect(x, y, w, h, C.glass, z + 0.1, { n: FRONT, cast: 0 });
  if (o.lit) for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
    const u = (yy - y) / h, col = u < 0.3 ? C.lampD : (xx - x < 2 && u > 0.55) ? C.lampL : C.lamp;
    b.dot(xx, yy, col, z + 0.15, { cast: 0 });
  } else { b.dot(x, y, C.glint, z + 0.15, {}); b.dot(x + 1, y, C.glint, z + 0.15, {}); }
  // mullions and a transom in oak
  const bars = o.bars ?? 1;
  for (let k = 1; k <= bars; k++) { const mx = x + Math.round((w * k) / (bars + 1)) - (bars === 1 ? 0 : 0); b.part().rect(mx, y, 1, h, C.oak, z + 0.2, { n: FRONT, cast: 0 }); }
  if (o.transom !== false) b.part().rect(x, y + Math.floor(h * 0.42), w, 1, C.oak, z + 0.2, { n: FRONT, cast: 0 });
  if (o.lit) P.lights.push([x, y, w, h]);
};
// an oak beam on the timber storey
const beam = (b, x, y, w, h, z) => { b.part().rect(x, y, w, h, C.oak, z, { n: FRONT }); if (w >= 2 && h > 2) b.toneLine(x, y, x, y + h - 1, 1); };
const brace = (b, ax, ay, bx, by, z) => { b.part().line(ax, ay, bx, by, C.oak, z); b.line(ax + 1, ay, bx + 1, by, C.oak, z); };
const tuft = (b0, xl, xr, y, R, zb, zf, every = 3) => {
  const [b, k] = U(b0); xl *= k; xr *= k; y = Math.round(y * k);
  const n = Math.max(2, Math.round((xr - xl) / every));
  for (let k = 0; k < n; k++) {
    const x = lerp(xl, xr, (k + R()) / n), front = R() < 0.55, yy = y + (front ? 0.6 + R() * 0.8 : -0.5 - R() * 1.2);
    const h = 2 + R() * 2.5, m = R() < 0.12 ? C.bracken : R() > 0.5 ? C.turf : C.turfD;
    b.part(); b.line(x, yy, x - 1 - R(), yy - h, m, front ? zf : zb); b.line(x + 1, yy, x + 1.5 + R() * 1.5, yy - h * 0.8, m, front ? zf : zb);
  }
};

export const innSprite = (o = {}) => {
  const W = 384, H = 204, ox = 192, oy = 186, seed = o.seed ?? 7, lit = o.lit !== false;
  const raw = new Pix(W, H, ox, oy), b = new Sc(raw, K), P = { lights: [], lamps: [], post: [] }, R = rng(seed);

  // ---------------- the main range: x -40..62 (behind the wing from 37), front at y 0 ----------------
  const E = -43;        // the eave line (wall top)
  // the roof: its near slope (eave -42 .. ridge -69), the ridge cap, the far slope's sliver
  b.part().rect(-41, -69, 103, 27, C.slate, 1.5, { n: ROOF });
  slates(b, (x, y) => true, -41, 61, -69, -42, seed + 1);
  b.toneLine(-41, -43, 61, -43, -1);                                     // the eave course, in its own shadow
  b.part().rect(-41, -74, 103, 4, C.slateD, 1.45, { n: FAR });            // the far slope, seen over the ridge
  b.part().rect(-42, -71, 105, 2, C.ridge, 1.55, { n: TOP }); for (let x = -40; x < 62; x += 4) b.tone(x, -71, 1);
  b.part().rect(-42, -42, 104, 1, C.oak, 1.56, { n: [0, 0.5, 0.86] });    // the fascia at the eave
  for (let y = Math.round(-74 * K); y < Math.round(-50 * K); y++) { const w = Math.round((5 - (y / K + 74) * 0.2) * K); for (let x = Math.round(-40 * K); x < Math.round(-40 * K) + w; x++) raw.tone(x, y, -1); }   // the stack's shadow down the slope
  for (let k = 0; k < 3; k++) { const x0 = Math.round(-30 + R() * 80), y0 = -66 + 3 * Math.floor(R() * 7); toneRect(b, x0, y0, x0 + 4, y0 + 2, -1); }   // patched slates
  // the upper storey: limewash between oak, jettied a pixel past the stone
  b.part().rect(-40, E, 78, 17, C.lime, 1.0, { n: FRONT });
  toneRect(b, -40, E + 2, 37, E + 4, -1);                                  // the eave's shadow across the wall
  beam(b, -40, E, 3, 17, 1.1);                                             // the corner post
  for (const x of [-26, -11, 5, 20, 33]) beam(b, x, E, 2, 17, 1.1);       // studs
  b.part().rect(-40, E + 8, 78, 2, C.oak, 1.08, { n: FRONT });              // the mid rail
  brace(b, -36, E + 15, -29, E + 10, 1.12); brace(b, 31, E + 15, 24, E + 10, 1.12);
  b.part().rect(-41, -26, 80, 3, C.oak, 1.2, { n: [0, 0.35, 0.94] });       // the jetty beam (bressummer)
  for (let x = -38; x < 38; x += 5) b.dot(x, -24, C.oakL, 1.25, {});   // joist ends
  win(b, P, -21, E + 3, 7, 9, 1.3, { lit: false });
  win(b, P, -4, E + 3, 7, 9, 1.3, { lit });
  win(b, P, 11, E + 3, 7, 9, 1.3, { lit: false });
  // the stone ground storey
  b.part().rect(-39, -23, 77, 23, C.st, 0.9, { n: FRONT });
  coursed(b, -39, -23, 38, -2, seed + 3);
  toneRect(b, -39, -23, 38, -21, -1);                                                  // under the jetty
  for (let x = -39; x < 38; x++) if (hash(x, seed) < 0.4) b.dot(x, -1, C.moss, 0.95, { cast: 0 });
  b.part().rect(-40, -3, 79, 3, C.plinth, 0.98, { n: FRONT });
  // windows either side of the door (the taproom side lit)
  win(b, P, -32, -17, 9, 9, 1.0, { stone: true, lit, bars: 1 });
  win(b, P, 15, -17, 9, 9, 1.0, { stone: true, lit: false, bars: 1 });
  // streaks of wet under the sills
  for (const [x0, n] of [[-31, 6], [16, 6]]) for (let k = 0; k < 3; k++) { const x = x0 + Math.floor(R() * n); b.toneLine(x, -5, x, -3 - Math.floor(R() * 2), -1); }
  // the door: a dressed stone surround with a lintel, a boarded door with strap hinges and a ring, the step
  b.part().rect(-6, -18, 12, 18, C.stL, 1.0, { n: FRONT });
  b.part().rect(-8, -21, 16, 3, C.stL, 1.02, { n: FRONT }); b.toneLine(-8, -21, 7, -21, 1); b.toneLine(-8, -19, 7, -19, -1);
  b.part().rect(-4, -17, 8, 15, C.door, 1.1, { n: FRONT, cast: 0 });
  for (const x of [-2, 0, 2]) b.toneLine(x, -17, x, -3, -1);
  b.toneLine(-4, -17, -4, -3, 1);
  b.part().rect(-4, -14, 8, 1, C.iron, 1.15, { n: FRONT, cast: 0 }); b.part().rect(-4, -7, 8, 1, C.iron, 1.15, { n: FRONT, cast: 0 });
  b.dot(2, -10, C.horn, 1.2, {}); b.dot(2, -9, C.iron, 1.2, {});
  b.part().rect(-8, -2, 16, 2, C.stL, 3.0, { n: TOP }); b.part().rect(-8, 0, 16, 2, C.stD, 3.0, { n: FRONT });   // the step
  b.toneLine(-8, -2, 7, -2, 1);
  // the lantern on its bracket beside the door
  {
    // (the same lantern, redrawn 1.5x: a body bw x bh, glass inside its frame, a cap and a foot)
    const lx = Math.round(10 * K), ly = Math.round(-21 * K), r = raw, wx = Math.round(7 * K), bw = Math.round(5 * LS), bh = Math.round(6 * LS), L0 = lx - Math.ceil(bw / 2) - 1;
    r.part().line(wx, ly, lx, ly, C.ironK, 1.3); r.line(wx, ly + 4, lx - 2, ly, C.ironK, 1.3);
    r.part().poly([[L0, ly + 3], [L0 + bw, ly + 3], [L0 + bw - 1, ly + 1], [L0 + 1, ly + 1]], C.iron, 1.35, { n: TOP });
    r.part().rect(L0, ly + 3, bw, bh, C.ironK, 1.35, { n: FRONT });
    r.part().rect(L0, ly + 3 + bh, bw, 1, C.iron, 1.36, { n: TOP });
    for (let yy = ly + 4; yy < ly + 2 + bh; yy++) for (let xx = L0 + 1; xx < L0 + bw - 1; xx++) {
      const u = yy - (ly + 4), v = xx - (L0 + 1);
      P.post.push([xx, yy, u === 1 && v === 1 ? "#fff4b0" : u === 0 ? "#e8c87a" : v === 0 ? "#ffcc5a" : "#f0b048"]);
    }
    P.lamps.push([L0 + Math.floor(bw / 2), ly + 3 + bh - 1, 32 * LS, "#ffb24a"]);
  }

  // ---------------- the chimney breast up the west gable end ----------------
  {
    const z = 2.0;
    b.part().rect(-50, -30, 11, 30, C.st, z, { n: FRONT });  coursed(b, -50, -30, -39, -2, seed + 9, { up: 0.3 });
    b.part().rect(-52, -30, 2, 30, C.stD, z, { n: WEST });   // its west face, a sliver (catches a low western sun)
    b.part().poly([[-52, -30], [-50, -33], [-41, -33], [-39, -30]], C.stL, z + 0.05, { n: TOP });     // the first weathering
    b.part().rect(-49, -62, 9, 30, C.st, z, { n: FRONT });   coursed(b, -49, -62, -40, -33, seed + 11, { up: 0.3 });
    b.part().rect(-51, -62, 2, 29, C.stD, z, { n: WEST });
    b.part().poly([[-51, -62], [-49, -64], [-42, -64], [-40, -62]], C.stL, z + 0.05, { n: TOP });     // the second
    b.part().rect(-48, -84, 7, 21, C.st, z, { n: FRONT });   coursed(b, -48, -84, -41, -64, seed + 13, { up: 0.3 });
    b.part().rect(-49, -84, 1, 21, C.stD, z, { n: WEST });
    b.part().rect(-50, -87, 11, 3, C.stL, z + 0.1, { n: TOP }); b.toneLine(-50, -85, -40, -85, -1);  // the cap
    b.part().rect(-47, -90, 3, 3, C.door, z + 0.12, { n: FRONT }); b.part().rect(-43, -89, 3, 2, C.door, z + 0.12, { n: FRONT });   // two pots
    b.dot(-46, -90, C.ironK, z + 0.13, {}); b.dot(-42, -89, C.ironK, z + 0.13, {});
    // soot on the pots' lee, lichen on the breast
    for (let k = 0; k < 7; k++) b.part().dot(-50 + Math.floor(R() * 10), -10 - Math.floor(R() * 70), C.lich, z + 0.06, { cast: 0 });
    // the sign: an iron bracket out of the breast, the board hung on two rings, a cream ox horn on oxblood
    const sx = -52, sy = -40;
    b.part().line(sx, sy, sx - 15, sy, C.ironK, 2.4); b.line(sx, sy + 5, sx - 6, sy, C.ironK, 2.4); b.dot(sx - 15, sy - 1, C.ironK, 2.4);
    b.part().line(sx - 13, sy + 1, sx - 13, sy + 2, C.iron, 2.45); b.part().line(sx - 4, sy + 1, sx - 4, sy + 2, C.iron, 2.45);
    b.part().rect(sx - 15, sy + 3, 13, 10, C.board, 2.5, { n: FRONT });
    b.toneLine(sx - 15, sy + 3, sx - 3, sy + 3, 1); b.toneLine(sx - 15, sy + 12, sx - 3, sy + 12, -1);
    b.toneLine(sx - 15, sy + 3, sx - 15, sy + 12, 1); b.toneLine(sx - 3, sy + 4, sx - 3, sy + 12, -1);
    // the ox head, redrawn for the bigger board (16 x 13; the far horn dips a pixel lower, the far eye a pixel higher)
    const bull = ["h...............", "hh.............h", ".hh...........hh", "..hhh.......hhh.", "....hhhhhhhhh...", "....wwwwwwwnw...", "...wwnwwwwwwww..",
      "....wwwwwwwww...", ".....wwwwwww....", ".....wwwwwww....", "......wnwnw.....", "......wwwww.....", ".......www......"];
    raw.stamp(bull, Math.round((sx - 15) * K) + 5, Math.round((sy + 3) * K) + 3, { h: { m: C.horn, fix: 3 }, w: { m: C.hide, fix: 2 }, n: { m: C.ironK, fix: 1 } }, 2.55);
  }

  // ---------------- the cross-wing: x 37..87, its coped gable to the road, front at y +5 ----------------
  {
    const F = 5, x0 = 38, x1 = 86, cx = 62, eave = -38, apex = -60, D = 20;
    // its roof: two slopes running back up the page, the left lit, the right in shade; the ridge
    b.part().poly([[x0 - 1, eave], [cx, apex - 1], [cx, apex - 1 - D], [x0 - 1, eave - D]], C.slate, 2.6, { n: [-0.2, -0.4, 0.89] });
    b.part().poly([[cx, apex - 1], [x1 + 1, eave], [x1 + 1, eave - D], [cx, apex - 1 - D]], C.slate, 2.6, { n: [0.62, -0.34, 0.71] });
    for (let d = 3; d < D * K; d += 3) for (const [ax, ay, bx2, by2] of [[x0 * K, (eave - 1) * K, cx * K, (apex - 1) * K], [cx * K, (apex - 1) * K, x1 * K, (eave - 1) * K]]) {
      raw.toneLine(ax, ay - d, bx2, by2 - d, -1);
      for (let t = 0.1 + ((d / 3) % 2) * 0.06; t < 1; t += 0.09) raw.tone(lerp(ax, bx2, t), lerp(ay, by2, t) - d + 1, -1);
    }
    b.part().line(cx, apex - 2, cx, apex - 1 - D, C.ridge, 2.65, { n: TOP }); b.line(cx + 1, apex - 2, cx + 1, apex - 1 - D, C.ridge, 2.65, { n: TOP });
    for (let k = 0; k < 4; k++) { const t = R(), d = 3 + R() * (D - 5), lft = R() < 0.6; const x = lft ? lerp(x0, cx, t) : lerp(cx, x1, t), y = (lft ? lerp(eave, apex, t) : lerp(apex, eave, t)) - d; b.part().dot(x, y, C.lich, 2.62, { cast: 0 }); }
    // the gable wall, stone from the plinth to the coping
    b.part().poly([[x0, F], [x0, eave], [cx, apex], [x1, eave], [x1, F]], C.st, 3.0, { n: FRONT });
    coursed(b, x0, apex, x1, F - 2, seed + 21, { pid: b._pid });
    // quoins up both corners
    for (let y = F - 3, j = 0; y > eave + 1; y -= 3, j++) for (const [x, w] of [[x0, j % 2 ? 4 : 6], [x1 - (j % 2 ? 4 : 6), j % 2 ? 4 : 6]]) {
      b.part().rect(x, y - 3, w, 3, C.stL, 3.05, { n: FRONT }); b.toneLine(x, y - 1, x + w - 1, y - 1, -1);
    }
    // the string course between the storeys
    b.part().rect(x0 - 1, -20, x1 - x0 + 2, 2, C.stL, 3.08, { n: TOP }); b.toneLine(x0 - 1, -19, x1, -19, -1);
    // the coping along both rakes, kneelers at the eaves, a finial
    for (const [ax, ay, bx2, by2] of [[x0 - 2, eave + 1, cx, apex - 1], [cx, apex - 1, x1 + 2, eave + 1]]) {
      b.part().line(ax, ay, bx2, by2, C.stL, 3.2, { n: TOP }); b.line(ax, ay - 1, bx2, by2 - 1, C.stL, 3.2, { n: TOP });
    }
    b.part().rect(x0 - 3, eave - 1, 5, 4, C.stL, 3.25, { n: FRONT }); b.part().rect(x1 - 2, eave - 1, 5, 4, C.stL, 3.25, { n: FRONT });
    b.part().rect(cx - 1, apex - 4, 3, 3, C.stL, 3.26, { n: FRONT });
    b.part().rect(x0 - 1, F - 3, x1 - x0 + 2, 3, C.plinth, 3.1, { n: FRONT });
    for (let x = x0; x < x1; x++) if (hash(x, seed + 4) < 0.45) b.dot(x, F - 4, C.moss, 3.05, { cast: 0 });
    // the taproom's wide window (three lights, lit), the gable's window, a pigeon hole
    win(b, P, 51, -12, 21, 10, 3.3, { stone: true, lit, bars: 2 });
    win(b, P, 58, -37, 9, 10, 3.3, { stone: true, lit: false, bars: 1 });
    b.part().rect(61, -49, 3, 2, C.ironK, 3.3, { n: FRONT });
    // wet streaks under the sills
    for (let k = 0; k < 4; k++) { const x = 52 + Math.floor(R() * 19); b.toneLine(x, 1, x, 2, -1); }
  }

  // ---------------- the yard: a drystone wall west, a gateway, a stone trough ----------------
  if (o.yard !== false) {
    const wy = -1, wh = 8;
    const run = (xa, xb, s) => {
      b.part().rect(xa, wy - wh, xb - xa, wh, C.st, 2.2, { n: FRONT });
      coursed(b, xa, wy - wh, xb, wy, s, { up: 0.3 });
      for (let x = xa; x < xb; x += 2) { b.part().rect(x, wy - wh - 2, 2, 3, hash(x, s) < 0.5 ? C.stL : C.st, 2.25, { n: TOP }); }   // upright coping stones
      tuft(b, xa - 1, xb + 1, wy, R, 2.15, 2.3, 3);
    };
    run(-94, -82, seed + 31); run(-65, -52, seed + 33);
    for (const px of [-82, -70]) {   // the gate pillars, capped
      b.part().rect(px, wy - 14, 6, 14, C.st, 2.3, { n: FRONT }); coursed(b, px, wy - 14, px + 6, wy, seed + 41 + px, { up: 0.4 });
      b.part().rect(px - 1, wy - 16, 8, 2, C.stL, 2.35, { n: TOP }); b.part().rect(px + 1, wy - 18, 4, 2, C.stL, 2.36, { n: FRONT });
    }
    // the trough: a long stone box before the wall, water to the brim
    const tx = -68, tw = 20, ty = 6;   // its front foot at ty
    b.part().rect(tx, ty - 6, tw, 6, C.stD, 4.5, { n: FRONT }); b.toneLine(tx + 6, ty - 6, tx + 6, ty - 1, -1); b.toneLine(tx + 13, ty - 6, tx + 13, ty - 1, -1);
    b.part().rect(tx, ty - 10, tw, 4, C.stL, 4.5, { n: TOP });
    b.part().rect(tx + 2, ty - 9, tw - 4, 2, C.water, 4.55, { cast: 0 });
    for (const x of [tx + 4, tx + 5, tx + 11]) b.dot(x, ty - 9, C.waterL, 4.6, {});
    b.part().rect(tx + 1, ty - 1, tw - 2, 1, C.moss, 4.52, { n: FRONT });
    tuft(b, tx - 1, tx + tw + 1, ty, R, 4.4, 4.7, 3);
  }
  // the turf against the house's foot
  tuft(b, -52, 39, 0, R, 0.8, 3.1, 3.5);
  tuft(b, 37, 88, 5, R, 2.9, 3.4, 3.5);

  const sun = o.sun || kitSun() || undefined;   // the level's sun, or its west twin (places-work.js mirrors the bake)
  const img = raw.resolve({ line: "tint", sun, keepLv: true });
  // a low sun: the lit stone and slate warm a little, and the sunward silhouette takes a warm edge (the game's dayFrame
  // does this for real on halls; this is the concept's stand-in)
  if (DAY.on && DAY.warm > 0 && !o.sun) {
    const d = img.data, lv = raw._lv, [wr, wg, wb] = [255, 176, 96], k = DAY.warm, west = SUNM.twin || DAY.L[0] < 0;
    for (let i = 0; i < W * H; i++) { if (!d[i * 4 + 3] || raw.m[i] < 0) continue; const a = (lv[i] >= 3 ? 0.2 : lv[i] === 2 ? 0.1 : 0.03) * k; d[i * 4] += (wr - d[i * 4]) * a; d[i * 4 + 1] += (wg - d[i * 4 + 1]) * a; d[i * 4 + 2] += (wb - d[i * 4 + 2]) * a; }
    for (let j = 0; j < oy - 1; j++) {
      for (let s = 0; s < W; s++) { const i = west ? s : W - 1 - s, q = j * W + i; if (!d[q * 4 + 3]) continue; const n = west ? q + 1 : q - 1; if (raw.m[n] >= 0 && !(raw.m[q] >= 0)) { d[n * 4] += (255 - d[n * 4]) * 0.45 * k; d[n * 4 + 1] += (200 - d[n * 4 + 1]) * 0.45 * k; d[n * 4 + 2] += (120 - d[n * 4 + 2]) * 0.45 * k; } break; }
    }
  }
  const cv = toCanvas(img);
  if (P.post.length) { const c = cv.getContext("2d"); for (const [x, y, col] of P.post) { c.fillStyle = col; c.fillRect(Math.floor(x + img.ox), Math.floor(y + img.oy), 1, 1); } }
  const out = { cv, ax: img.ox, ay: img.oy, ox: img.ox, oy: img.oy, lights: [], windows: P.lights, lamps: P.lamps, chimney: [-44.5 * K, -91 * K], box: [W, H] };
  return out;
};
