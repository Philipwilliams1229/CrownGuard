// ============ FIGURE: the Siege Ram (game type `ram`) ============
// The Iron Kingdom's battering engine: a long ram-shed on eight spoked wheels (four a side), a
// roof of wet oxblood hides lashed down with rope and plated at the front in riveted iron lames,
// the grey tower of the Kingdom painted on its slope, a dagged hide skirt, an iron-capped ridge
// and a pennant at the back. Out of the front, past a post, an oak log banded in iron carries
// a cast-iron ram's head with a curled horn and a battered striking brow. Under the skirt the
// crew's legs strain, bent to the push. A machine: slow and heavy; the shed rocks a little at
// each stride, the wheels turn in step with the road. About 92 px long, 60 tall with the pennant.
// Clips: idle (halted: the crew shifting, the ram nodding in its slings, the pennant stirring),
// walk (its roll: 8 frames, the wheels turning as the crew's legs plant and push), attack (the
// ram swung back on its slings, the whole shed settling back, then driven forward with a lurch
// and a puff of dust; `hit` is the head landing).
// MAGIC (owner, 2026-11-29: "I always figured the siege ram was some kind of magic powered machine ... the guys inside look silly"): no crew. The Iron Kingdom's ward magic drives it: a pale-blue crystal in an iron cage on the ridge (the Aegis Magister's pip, scaled up) pulses with the roll, a dithered blue underglow lies on the road under the shed, the wheel hubs carry rune rings, the log's bands rune lines, the ram's eyes burn blue-white; `attack` flares the crystal on the wind-back and bursts arcane sparks at the head.
// No skeleton: the machine poses itself (the biped bones are unused).
import { mat, flat } from "./pix.js";
import { HUMAN, sampleKeys, ik } from "./rig.js";

const OAK = mat("#6a4a2e"), OAKL = mat("#8a6238"), HIDE = mat("#7a2a2c", { contrast: 1.1 }), HIDE2 = mat("#561c20"), STEEL = mat("#8a90a0", { contrast: 1.3 });
const IRON = mat("#6c7280", { contrast: 1.25 }), IRONK = mat("#3c4048", { contrast: 1.1 }), CAST = mat("#4a4e5a", { contrast: 1.3 }), BRASS = mat("#c8a040", { contrast: 1.2 });
const GREY = mat("#8e94a2", { contrast: 1.2 }), ROPE = mat("#a88858"), HOSE = mat("#521a1e", { floor: 1 }), BOOT = mat("#3a2a20", { floor: 1 });
const UNDER0 = flat("#1c1624"), UNDER1 = flat("#241c2c"), UNDER2 = flat("#2e2438"), UNDER3 = flat("#3a2e40"), UNDER = UNDER0, EYEB = flat("#e8b84a", { emis: true }), DUST = flat("#cdb894", { line: "#a89674" }), DUST2 = flat("#b09c7c", { line: "#8a7a5c" });
const HOT = flat("#f2f8ff", { emis: true, line: "#9ab6d8" }), GLOW = flat("#bcd6f2", { emis: true, line: "#4a6a98" }), WARD = flat("#7aa8e0", { emis: true, line: "#2f4f7c" }), WARD2 = flat("#a8ccf4", { emis: true, line: "#3f5f8c" }), CORE = flat("#e4f2ff", { emis: true });
const SMEAR = flat("#fff3d2", { emis: true, line: "#c8ccd8" });

// SCALE PASS (2026-11-17): the old ram stood ~100 x 66 board px; at 0.5 board px an art px this
// figure (drawn 102 x 62 art px) came out half that. Every coordinate below is still the original
// 1x geometry; `big(px)` doubles it on the way into the pixel kit (K), so the design is unchanged.
const K = 2;
export const BOX = { w: 252, h: 140, ox: 102, oy: 130 };
export const BONES = HUMAN;                // unused: the machine poses itself

const TAU = Math.PI * 2;
const pt = (a) => a.map((q) => (Array.isArray(q) ? [q[0] * K, q[1] * K] : q));
const big = (px) => ({
  get _pid() { return px._pid; },
  part() { px.part(); return this; },
  capsule: (ax, ay, ra, bx, by, rb, m, z, o) => px.capsule(ax * K, ay * K, ra * K, bx * K, by * K, rb * K, m, z, o),
  limb: (pts, r, m, z, o) => px.limb(pt(pts), Array.isArray(r) ? r.map((v) => v * K) : r * K, m, z, o),
  ellipse: (cx, cy, rx, ry, m, z, o) => px.ellipse(cx * K, cy * K, rx * K, ry * K, m, z, o),
  poly: (pts, m, z, o) => px.poly(pt(pts), m, z, o),
  rect: (x, y, w, h, m, z, o) => px.rect(x * K, y * K, w * K, h * K, m, z, o),
  line: (ax, ay, bx, by, m, z, o) => px.line(ax * K, ay * K, bx * K, by * K, m, z, o),
  dot: (x, y, m, z, o) => px.dot(x * K, y * K, m, z, o),
  toneLine: (ax, ay, bx, by, d, pid) => px.toneLine(ax * K, ay * K, bx * K, by * K, d, pid),
  raw: px,
});
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- the geometry, art px from the ground under the shed's middle ----
const WX = [-30.5, -12.5, 5.5, 23.5];      // the wheels' axles: four a side (owner, 2026-11-30), 18 apart, 3.2 between tyres
const FDX = -4.5, FDY = -3;                // the far row: back and up (the far side, seen from our high camera)
const WR = 7.4, WY = -7.6;                 // their radius and height
const TOP = -44, EAVE = -25, FX0 = 20, FX1 = 37.5, BX0 = -31, BX1 = -45.5;   // the roof: ridge, eave, its hips
const xe = (y) => FX0 + ((y - TOP) / (EAVE - TOP)) * (FX1 - FX0);

// a spoked wheel: an iron tyre, a plank disc, six spokes turning with `roll`, hobnails round the rim
const wheel = (px, x, y, roll, z, dim) => {
  px.part();
  px.ellipse(x, y, WR, WR, IRON, z, { round: 0.6, bias: dim ? -2 : 0, cast: 1 });
  px.ellipse(x, y, WR - 1.5, WR - 1.5, OAK, z + 0.01, { round: 0.35, bias: dim ? -2 : 0, cast: 0 });
  for (let i = 0; i < 6; i++) {
    const a = roll + (i * TAU) / 6;
    px.capsule(x, y, 1.1, x + Math.cos(a) * (WR - 1.8), y + Math.sin(a) * (WR - 1.8), 0.85, OAKL, z + 0.02, { bias: dim ? -2 : 0, cast: 0 });
  }
  px.ellipse(x, y, 1.9, 1.9, IRON, z + 0.04, { bias: dim ? -2 : 0, cast: 0 });
  px.ellipse(x, y, 1.15, 1.15, dim ? WARD : WARD2, z + 0.05, { noLine: true });
  for (let i = 0; i < 6; i++) { const a = roll + TAU / 12 + (i * TAU) / 6; px.dot(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, IRONK, z + 0.06, { fix: 0, noLine: true }); }   // hub bolts
  if (!dim) {
    for (let i = 0; i < 6; i++) { const a = roll + (i * TAU) / 6 + 0.3; px.raw.dot((x + Math.cos(a) * 3.3) * K, (y + Math.sin(a) * 3.3) * K, WARD2, z + 0.5, { noLine: true }); }   // the rune ring
    for (let i = -3; i <= 3; i++) { const a = Math.PI / 2 + i * 0.12; px.raw.dot((x + Math.cos(a) * (WR - 0.4)) * K, (y + Math.sin(a) * (WR - 0.4)) * K, Math.abs(i) < 2 ? GLOW : WARD2, z + 0.5, { noLine: true }); }   // the rim catching the road's light
  }
  for (let i = 0; i < 14; i++) { const a = roll * 0.9 + 0.2 + (i * TAU) / 14; px.dot(x + Math.cos(a) * (WR - 0.7), y + Math.sin(a) * (WR - 0.7), IRON, z + 0.03, { fix: dim ? 2 : 4, noLine: true }); }
};

// the ward-light on the road under the shed: dithered pixels that come and go with the engine's glow
const hsh = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 100 / 100;
const underglow = (px, g, x0, x1, yb) => {
  // the ward-light from below: a pool on the road, a thin haze just above it (sparse: never a block), and the belly's lower
  // edge lit blue where the light lands on it (yb, 1x units)
  const gg = cl(g, 0, 1.6), a0 = Math.round(x0 * K), a1 = Math.round(x1 * K), mid = (a0 + a1) / 2, rx = (a1 - a0) / 2, by = Math.round(yb * K);
  for (let ax = a0; ax < a1; ax++) {
    const edge = 1 - Math.pow(Math.abs(ax - mid) / rx, 3) * 0.5;
    for (let ay = -1; ay >= -7; ay--) {
      const u = (-ay - 1) / 6, w = Math.pow(1 - u, 2) * edge * (0.25 + 0.3 * gg), h = hsh(ax, ay);
      if (h < w && ((ax + ay) & 1) === 0) px.raw.dot(ax, ay, u < 0.3 ? GLOW : u < 0.6 ? WARD2 : WARD, 0.45, { noLine: true });
    }
    for (let ay = by; ay <= by + 1; ay++) {      // the belly's foot, lit
      const h = hsh(ax, ay + 90);
      if (((ax + ay) & 1) === 0 && h < edge * (0.35 + 0.35 * gg)) px.raw.dot(ax, ay, ay === by ? WARD : WARD2, 0.44, { noLine: true });
    }
    for (let ay = 0; ay <= 4; ay++) {      // the pool on the road
      const q = Math.pow((ax - mid) / (rx * 1.04), 2) + Math.pow((ay - 1.6) / 3.1, 2);
      if (q < 1 && hsh(ax, ay + 40) < (1 - q) * 1.5 * (0.4 + 0.6 * gg) && (((ax + ay) & 1) === 0 || q < 0.3)) px.raw.dot(ax, ay, q < 0.35 ? WARD2 : WARD, 0.3, { noLine: true });
    }
  }
};
// the engine's heart: the Magister's pip in an iron cage, set into the ridge, scaled up
const crystal = (px, cx, ty, g, z) => {
  const s = 1.2, cy = ty - 4.4, pts = [[-2.6, -3], [2.6, -3], [2.6, 0.4], [0, 3.6], [-2.6, 0.4]].map(([a, b]) => [cx + a * s, cy + b * s]);
  px.part();
  px.rect(cx - 4, ty - 1.6, 8, 2, BRASS, z, { fix: 3 });                                  // seated on the ridge end
  px.line(cx - 3.6, ty - 1.4, cx - 4.9, cy, IRON, z + 0.01, { fix: 2 }); px.line(cx - 4.9, cy, cx - 2.9, cy - 4.4, IRON, z + 0.01, { fix: 2 });
  px.line(cx + 3.6, ty - 1.4, cx + 4.9, cy, IRON, z + 0.01, { fix: 2 }); px.line(cx + 4.9, cy, cx + 2.9, cy - 4.4, IRON, z + 0.01, { fix: 2 });
  px.part();
  px.poly(pts, g > 1.0 ? GLOW : g > 0.6 ? WARD2 : WARD, z + 0.02, {});
  px.poly([[-1.1, -1.4], [1.1, -1.4], [1.1, 0.4], [0, 1.8], [-1.1, 0.4]].map(([a, b]) => [cx + a * s + 0.3, cy + b * s]), g > 1.25 ? HOT : CORE, z + 0.03);
  px.part();
  px.ellipse(cx, cy - 5.4, 2, 1.1, BRASS, z + 0.04, { cast: 1 });                          // the cap
  for (let i = 0; i < Math.round(g * 5); i++) { const a = i * 2.4 + g * 3, r = 7.5 + (i % 3); px.dot(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9, i % 2 ? WARD2 : WARD, z + 0.05, { noLine: true }); }   // motes drawn in
  return [cx, cy];
};

export const draw = (px0, F, o = {}) => {
  const px = big(px0);
  const { sk, lag1, lag2 } = F, p = sk.p, p1 = lag1.p, p2 = lag2.p;
  const g = p.glow ?? 0.5, bob = p.bob ?? 0, sw = p.sw ?? 0, roll = p.roll ?? 0, by = Math.round(bob * 2) / 2;
  const tail = cl((p1.sw ?? 0) * 0.5 + (p2.sw ?? 0) * 0.5, -9, 9);       // what hangs on the shed lags it a beat

  // ---- under the shed: OPEN (owner, 2026-11-30: the old dark bands "read like a wall behind the wheels"). From the top
  // down: the belly (floor joists and the far sill) in shadow, its lower edge lit blue by the engine; below it the far row
  // of wheels, the axles running across to the near hubs, and the road itself (left transparent: the board shows through)
  const X = Math.round(sw * 0.3), WXs = WX.map((x) => x + X), rl = roll + X / WR;   // the attack's lurch carries the whole machine, wheels rolling with it
  const U0 = BX1 + 3 + X, U1 = FX1 - 2 + X, SB = WY - WR;          // the underside's ends; the sill's foot = the near wheels' tops
  px.part();
  px.poly([[U0, SB], [U1, SB], [U1, SB + 2], [U0, SB + 2]], UNDER1, 0.4, { noLine: true });                    // the belly
  for (let x = U0; x < U1; x += 0.5) if ((Math.round(x * 2) & 1) === 0) px.raw.dot(Math.round(x * K), Math.round((SB + 2) * K), UNDER0, 0.41, { noLine: true });   // its dithered foot
  for (const x of [-39.5, -21.5, -3.5, 14.5, 31].map((v) => v + X)) { px.rect(x, SB, 1.6, 3.6, UNDER2, 0.42, { noLine: true }); px.raw.dot(Math.round((x + 0.8) * K), Math.round((SB + 3.6) * K), WARD, 0.43, { noLine: true }); }   // joists hanging, their ends catching the glow
  // the far row of wheels, a tone down, set back and up
  for (const x of WXs) wheel(px, x + FDX, WY + FDY, rl, 1, true);
  // the axles, from each far hub across to its near hub
  px.part();
  for (const x of WXs) { px.capsule(x + FDX, WY + FDY, 0.8, x, WY, 0.8, IRON, 1.5, { cast: 0 }); px.line(x + FDX + 0.4, WY + FDY + 0.6, x, WY + 0.6, IRONK, 1.52, { fix: 0, noLine: true }); }

  underglow(px, g, U0, U1, SB + 2);

  // the sill: the shed's foot, resting on the axles (it does not bob: the body settles on it)
  px.part();
  px.rect(U0, SB - 1.8, U1 - U0, 1.8, OAK, 3.3, { fix: 1, cast: 1 });
  px.line(U0, SB - 0.5, U1, SB - 0.5, IRONK, 3.31, { fix: 0, noLine: true });
  for (const x of WXs) { px.rect(x - 2.2, SB - 1.9, 4.4, 1.6, IRON, 3.34, { fix: 2 }); px.dot(x - 1.2, SB - 1.2, STEEL, 3.36, { fix: 4, noLine: true }); px.dot(x + 1.2, SB - 1.2, STEEL, 3.36, { fix: 4, noLine: true }); }   // the axle blocks

  // ---- the shed and ram ride the bob
  const Y = by;
  // the plank wall under the eaves, a dark sill at its foot
  px.part(); const wall = px._pid;
  px.poly([[BX1 + 3 + X, -26 + Y], [FX1 - 2 + X, -26 + Y], [FX1 - 2 + X, -15.6 + Y], [BX1 + 3 + X, -15.6 + Y]], OAK, 3.2, { round: 0.2, cast: 1 });
  for (let x = BX1 + 6; x < FX1 - 3; x += 9.2) px.toneLine(x + X, -26 + Y, x + X, -16.4 + Y, -1, wall);
  for (let y = -24; y < -17; y += 2.1) for (let x = BX1 + 4; x < FX1 - 3; x += 9.2) px.toneLine(x + 1.2 + X, y + Y, x + 7.4 + X, y + 0.5 + Y, 1, wall);   // grain
  for (let x = BX1 + 6; x < FX1 - 3; x += 9.2) for (const y of [-25, -21, -17.4]) { px.dot(x - 1 + X, y + Y, IRONK, 3.28, { fix: 0, noLine: true }); px.dot(x + 1 + X, y + Y, IRONK, 3.28, { fix: 0, noLine: true }); }
  px.line(BX1 + 3 + X, -16.4 + Y, FX1 - 2 + X, -16.4 + Y, IRONK, 3.25, { fix: 1, noLine: true });
  for (const x of [-26, 4]) { px.rect(x + X, -24.2 + Y, 2, 6, IRON, 3.3, { fix: 2 }); px.dot(x + 0.6 + X, -22 + Y, STEEL, 3.32, { fix: 4, noLine: true }); }

  // ---- the ram: a banded oak log slung under the roof, a cast head on its end
  const rx = sw, ry = -20.6 + Y + (p.nod ?? 0);
  const X0 = 22 + X, XE = 38 + rx;
  px.part(); const log = px._pid;
  px.capsule(X0, ry, 3.9, XE, ry, 3.9, OAK, 4, { cast: 1 });
  px.toneLine(X0, ry - 2.2, XE, ry - 2.2, 1, log);
  for (let x = XE - 3; x > X0 + 2; x -= 5) { px.part(); px.rect(x, ry - 4, 1.6, 8, IRON, 4.1, { fix: 2 }); px.dot(x + 0.4, ry - 3, STEEL, 4.12, { fix: 4, noLine: true }); }
  { let n = 0; for (let x = XE - 3; x > X0 + 2 && n < 3; x -= 5, n++) { px.line(x + 0.8, ry - 3, x + 0.8, ry + 3, WARD, 4.15, { noLine: true }); px.dot(x + 0.8, ry - 0.6 + (n % 2), WARD2, 4.16, { noLine: true }); } }   // rune lines on the bands
  // the cast head: a long ram's face ending in a battered striking brow
  const hx = XE - 1.5;
  px.part(); const head = px._pid;
  px.poly([[hx, ry - 5.4], [hx + 5, ry - 6], [hx + 10, ry - 5], [hx + 14.6, ry - 2.6], [hx + 17, ry + 0.4], [hx + 17.6, ry + 3.2], [hx + 14.6, ry + 4.8], [hx + 9, ry + 5.4], [hx + 2, ry + 5.8], [hx - 1.4, ry + 5.2]], CAST, 4.4, { round: 0.7, cast: 1 });
  px.poly([[hx + 12, ry - 4], [hx + 17.6, ry + 0.2], [hx + 17.6, ry + 4.4], [hx + 14.6, ry + 2.4]], IRON, 4.5, { fix: 3 });   // the battered face
  px.line(hx + 8, ry - 4.2, hx + 12, ry - 4.2, IRONK, 4.52, { fix: 0, noLine: true });                                       // the brow
  px.rect(hx + 8.4, ry - 3, 2.4, 2, HOT, 4.6, { noLine: true }); px.dot(hx + 10.4, ry - 3, IRONK, 4.62, { noLine: true });   // a brass eye
  px.dot(hx + 15.8, ry + 1.6, IRONK, 4.6, { noLine: true });                                                                  // a nostril
  px.line(hx + 10, ry + 4.4, hx + 16, ry + 3.8, IRONK, 4.55, { fix: 0, noLine: true });
  // the curled horn round the ear, its point hooking forward under the jaw
  px.part();
  for (let i = 0; i < 9; i++) {
    const a0 = -3 + i * 0.5, a1 = a0 + 0.5, r0 = 4.4 - i * 0.12, r1 = 4.4 - (i + 1) * 0.12, cx = hx + 4, cy = ry - 0.4;
    px.capsule(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0, 1.9 - i * 0.08, cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1, 1.8 - i * 0.08, STEEL, 4.7, { cast: 1 });
  }
  for (let i = 1; i < 9; i += 2) { const a = -3 + i * 0.5, cx = hx + 4, cy = ry - 0.4, rr = 4.4 - i * 0.12; px.dot(cx + Math.cos(a) * (rr + 1.1), cy + Math.sin(a) * (rr + 1.1), IRONK, 4.78, { fix: 0, noLine: true }); px.dot(cx + Math.cos(a) * (rr - 0.2), cy + Math.sin(a) * (rr - 0.2), IRONK, 4.78, { fix: 0, noLine: true }); }
  px.part();
  px.rect(hx - 2.6, ry - 5.6, 3, 11.6, BRASS, 4.75, { fix: 3 });   // the collar
  void head;

  // the front post the ram runs out past
  px.part(); const post = px._pid;
  px.poly([[FX1 - 4 + X, -28 + Y], [FX1 - 0.6 + X, -28 + Y], [FX1 - 0.6 + X, -14 + Y], [FX1 - 4 + X, -14 + Y]], OAK, 5, { round: 0.5, cast: 1 });
  px.rect(FX1 - 4 + X, -28 + Y, 3.4, 2, IRON, 5.1, { fix: 2 }); px.rect(FX1 - 4 + X, -17.4 + Y, 3.4, 2, IRON, 5.1, { fix: 2 });
  void post;

  // ---- the roof, hipped: the south slope toward us, wet hides lashed down
  px.part(); const roof = px._pid;
  px.poly([[BX0 + X, TOP + Y], [FX0 + X, TOP + Y], [FX1 + X, EAVE + Y], [BX1 + X, EAVE + Y]], HIDE, 6, { n: [-0.12, -0.4, 0.9], cast: 2 });
  // hide seams, stitched, and a sunlit sheen where it is wet
  for (const x of [-22, -9]) {
    px.toneLine(x + 1 + X, TOP + 1 + Y, x - 3 + X, EAVE - 0.6 + Y, -1, roof);
    for (let y = TOP + 3; y < EAVE - 2; y += 3.4) px.dot(x - 0.2 - (y - TOP) * 0.2 + X, y + Y, HIDE, 6.02, { fix: 3, noLine: true });
  }
  for (const [yy, d] of [[-38.4, 1], [-33.6, -1], [-29, 1]]) {
    px.toneLine(-41 + X, yy + Y, 20 + X, yy + Y, d, roof);
    for (let x = -40; x < 18; x += 2.4) px.dot(x + X, yy + 0.8 + Y, HIDE2, 6.03, { fix: 1, noLine: true });   // stitching along the lap
  }
  for (const [x0, y0] of [[-33, -41], [-17, -37], [-3, -32], [-27, -30], [-11, -28]]) px.toneLine(x0 + X, y0 + Y, x0 + 4 + X, y0 + 1.4 + Y, 1, roof);
  px.line(BX0 + 2 + X, TOP + 1.6 + Y, FX0 - 3 + X, TOP + 1.6 + Y, HIDE, 6.05, { fix: 4, noLine: true });
  // rope lashings down the slope
  for (const x of [-34, -21, -7]) px.line(x + 5 + X, TOP + Y, x - 3 + X, EAVE - 0.6 + Y, ROPE, 6.1, { fix: 3, noLine: true });
  // the grey tower of the Kingdom, painted on the hide
  px.part();
  const tx = -16 + X, ty = -35.4 + Y;
  px.rect(tx - 3.4, ty - 1, 6.8, 9, GREY, 6.2, { fix: 3 });
  for (const dx of [-3.4, -0.9, 1.6]) px.rect(tx + dx, ty - 3, 1.8, 2.6, GREY, 6.2, { fix: 3 });
  px.rect(tx - 1, ty + 4, 2, 4, HIDE2, 6.22, { noLine: true });
  // iron lames over the front, lapped downward, riveted
  for (let r = 0; r < 3; r++) {
    const y0 = TOP - 0.4 + r * 6.2 + Y, y1 = y0 + 7, l0 = xe(y0 - Y) - 18 + r * 1 + X, l1 = xe(y1 - Y) - 18 + r * 1 + X;
    px.part(); const lm = px._pid;
    px.poly([[l0, y0], [xe(y0 - Y) + 1 + X, y0], [xe(y1 - Y) + 1 + X, y1], [l1, y1]], IRON, 6.3 + r * 0.01, { round: 0.4, cast: 1 });
    px.line(l1, y1 - 0.4, xe(y1 - Y) + 1 + X, y1 - 0.4, IRONK, 6.34 + r * 0.01, { fix: 0, noLine: true });
    px.line(l0 + 1, y0 + 0.4, xe(y0 - Y) + X, y0 + 0.4, STEEL, 6.36 + r * 0.01, { fix: 4, noLine: true });
    for (let x = l0 + 2.4; x < xe(y0 - Y) + X - 1; x += 3.8) px.dot(x + (r % 2 ? 1.4 : 0), y0 + 2.4, STEEL, 6.38 + r * 0.01, { fix: 4, noLine: true });
    for (let x = l0 + 6; x < xe(y0 - Y) + X - 3; x += 9) px.line(x, y0 + 0.4, x - 0.6, y1 - 0.4, IRONK, 6.37 + r * 0.01, { fix: 0, noLine: true });   // iron straps
    void lm;
  }
  px.line(BX1 + X, EAVE - 0.4 + Y, FX1 + 1 + X, EAVE - 0.4 + Y, HIDE2, 6.4, { fix: 0, noLine: true });
  // the ridge, capped in iron, rivets along it
  px.part();
  px.capsule(BX0 - 0.4 + X, TOP - 0.2 + Y, 1.5, FX0 + 0.6 + X, TOP - 0.2 + Y, 1.5, IRON, 6.5, { cast: 1 });
  for (let x = BX0 + 3; x < FX0; x += 6) px.dot(x + X, TOP - 0.8 + Y, STEEL, 6.52, { fix: 4, noLine: true });
  // the hide skirt hanging off the eave, dagged
  px.part(); const sk2 = px._pid;
  const sp = [[BX1 - 0.4 + X, EAVE - 1 + Y], [FX1 + 0.6 + X, EAVE - 1 + Y]];
  for (let x = FX1 + 0.6; x > BX1 + 1; x -= 4.2) sp.push([x + X, EAVE + 5 + Y + (Math.round(x) % 3) * 0.5], [x - 2.1 + X, EAVE + 2.8 + Y]);
  px.poly(sp, HIDE, 6.6, { n: [-0.1, 0.1, 0.95], cast: 2 });
  px.toneLine(BX1 + X, EAVE + 1.4 + Y, FX1 + X, EAVE + 1.4 + Y, -1, sk2);
  for (let x = BX1 + 5; x < FX1 - 2; x += 8.4) px.dot(x + X, EAVE + 0.8 + Y, BRASS, 6.62, { fix: 3, noLine: true });

  for (let x = FX1 + 0.6; x > BX1 + 1; x -= 8.4) { const rxp = (x - 0.2 + X) * K, ryp = (EAVE + 4.6 + Y + (Math.round(x) % 3) * 0.5) * K; px.raw.dot(rxp, ryp, WARD2, 6.64, { noLine: true }); px.raw.dot(rxp + 1, ryp, WARD, 6.64, { noLine: true }); px.raw.dot(rxp, ryp - 1, WARD, 6.64, { noLine: true }); }   // the rim-light on the dags
  const ce = crystal(px, -12 + X, TOP + Y, g, 6.55);
  // the pennant at the back, the tower on oxblood, streaming a beat late
  const fl = (p.flag ?? 0), pol = [BX0 + 3 + X, TOP + Y];
  px.part();
  px.capsule(pol[0], pol[1], 0.9, pol[0], pol[1] - 15, 0.8, OAK, 6.6, { cast: 1 });
  px.dot(pol[0], pol[1] - 16, BRASS, 6.62, { fix: 3 });
  px.part(); const fid = px._pid;
  const f0 = [pol[0] - 0.4, pol[1] - 14.4], dr = cl(-tail * 0.3, -2, 2);
  px.poly([f0, [f0[0] - 6 + dr * 0.4, f0[1] - 0.4 + fl * 0.6], [f0[0] - 13 + dr, f0[1] + 1.2 + fl * 1.8], [f0[0] - 9 + dr * 0.8, f0[1] + 3 + fl], [f0[0] - 12 + dr, f0[1] + 5.4 + fl * 1.6], [f0[0] - 6 + dr * 0.4, f0[1] + 5.4 + fl * 0.6], [f0[0] - 0.4, f0[1] + 6]], HIDE, 6.7, { round: 0.5, cast: 1 });
  px.toneLine(f0[0] - 1, f0[1] + 1, f0[0] - 10 + dr, f0[1] + 4.2 + fl * 1.2, -1, fid);
  px.rect(f0[0] - 6 + dr * 0.4, f0[1] + 1.6 + fl * 0.5, 2.4, 2.8, GREY, 6.74, { fix: 3 });

  // the near wheels, turning, in front of it all
  for (const x of WXs) {
    wheel(px, x, WY, rl, 8, false);
    px.part();     // the iron hanger from the axle block down to the hub, outside the turning spokes: the wheel is fixed to the frame
    px.capsule(x, WY - WR - 0.4, 0.75, x, WY - 0.8, 0.7, IRON, 8.035, { cast: 0 });
    px.dot(x - 0.3, WY - WR + 1.4, STEEL, 8.037, { fix: 4, noLine: true });
  }
  const hd = [(hx + 17.6) * K, (ry + 1.4) * K], lights = [{ x: ce[0] * K, y: ce[1] * K, r: 26 + 26 * cl(g, 0, 1.3), col: "#9ab6d8", k: 0.22 + 0.22 * cl(g, 0, 1.5) }];
  if ((p.flash ?? 0) > 0.4) lights.push({ x: hd[0], y: hd[1], r: 40, col: "#bcd6f2", k: 0.5 * p.flash });
  return { head: hd, rx, ce: [ce[0] * K, ce[1] * K], light: lights[0], lights };
};

// the dust kicked up under the wheels as the shed lurches, and a white flash where the head lands
export const fx = (px, F, info, clip) => {
  const p = F.sk.p;
  const pl = px.poly.bind(px);
  const e = (cx, cy, rx, ry, m, z, o) => {   // a puff with a dithered rim
    px.ellipse(cx, cy, rx - 1, ry - 1, m, z, o);
    for (let a = 0; a < 40; a++) { const t = (a / 40) * TAU, w = (a * 7) % 3; if (w === 0) continue; px.dot(cx + Math.cos(t) * (rx - 0.2 + (w === 2 ? 1 : 0)), cy + Math.sin(t) * (ry - 0.2 + (w === 2 ? 1 : 0)), m, z + 0.01, { noLine: true }); }
  };
  if (clip === "attack" && (p.puff ?? 0) > 0.05) {
    const u = p.puff, [hx0, hy0] = info.head;
    e(hx0 + (3 + (1 - u) * 3) * K, hy0 + (4 - (1 - u) * 5) * K, (2 + u * 2) * K, (1.6 + u * 1.6) * K, DUST2, 20, { noLine: true });   // a little dust
    for (let i = 0; i < 9; i++) {      // pale-blue sparks thrown off the brow
      const a = -2.3 + i * 0.55, r = (3 + (1 - u) * 11 + (i % 3) * 2) * K;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) px.dot(hx0 + Math.cos(a) * r * 0.9 + dx, hy0 + Math.sin(a) * r * 0.7 + dy, i % 2 ? WARD2 : CORE, 20.2, { noLine: true });   // fx gets the plain Pix (no big()): raw pixels
    }
  }
  if (clip === "attack" && (p.flash ?? 0) > 0.5) {
    const [x, y] = info.head;
    pl([[x + 1, y - 1], [x + 6, y - 7], [x + 3, y], [x + 8, y + 1], [x + 3, y + 2], [x + 5, y + 7], [x + 1, y + 2]].map(([a, b]) => [x + (a - x) * K, y + (b - y) * K]), HOT, 20.1, { noLine: true });
    for (let i = 0; i < 22; i++) { const a = (i * TAU) / 22; px.dot(x + Math.cos(a) * 9 * K * 0.8, y + Math.sin(a) * 6 * K * 0.8, WARD2, 20.15, { noLine: true }); }   // the arcane ring
  }
};

// ---- poses ------------------------------------------------------------------------------------
const REST = { glow: 0.5, bob: 0, sw: 0, roll: 0, c: 0, step: 1, flag: 0, nod: 0, shove: 0, set: 0, puff: 0, flash: 0 };
const AREST = { ...REST, step: 0 };
export const CLIPS = {
  // halted: the crew shifting their weight (the legs barely move), the ram nodding in its slings, the pennant stirring
  idle: {
    n: 8, ms: 1800, loop: true, lag: 0.1,
    pose: (ph) => {
      const s = Math.sin(ph * TAU), s2 = Math.sin(ph * TAU - 1);
      return { ...REST, glow: 0.4 + 0.15 * s, c: 0.1 + 0.06 * s, step: 0.1, bob: 0.4 * (0.5 + 0.5 * s2) * 0, sw: 0.6 * s2, nod: 0.5 * s, flag: s2 };
    },
  },
  // the roll: 8 frames, each wheel turning as the road passes; the shed rises at each push, the ram sways in its slings
  walk: {
    n: 8, ms: 640, loop: true, lag: 0.09,
    pose: (ph) => ({ ...REST, glow: 0.45 + 0.4 * (0.5 + 0.5 * Math.cos(ph * TAU * 2)), roll: ph * 4.7, c: ph, step: 1, bob: -0.9 * (0.5 - 0.5 * Math.cos(ph * TAU * 2)), sw: 1.2 * Math.sin(ph * TAU * 2 - 0.4),
      nod: 0.35 * Math.sin(ph * TAU * 2), flag: Math.sin(ph * TAU * 2 - 0.8) }),
  },
  // the ram hauled back on its slings (the crew set their heels), then driven home with the shed's lurch
  attack: {
    n: 12, ms: 1100, loop: false, lag: 0.07, hit: 0.5,
    pose: (ph) => sampleKeys([
      { t: 0, p: AREST },
      { t: 0.3, e: "io", p: { ...REST, glow: 0.95, step: 0, sw: -7, set: 1.6, bob: 0.6, nod: -0.8, flag: -0.6, shove: -2 } },
      { t: 0.42, e: "io", p: { ...REST, glow: 1.6, step: 0, sw: -8.2, set: 2, bob: 0.9, nod: -1, flag: -0.8, shove: -2.6 } },
      // the drive: the whole shed lurches forward on the ram, the head lands and the dust jumps
      { t: 0.5, e: "in3", p: { ...REST, glow: 1.5, step: 0, sw: 9.4, set: -1, bob: -1.2, nod: 0.4, flag: 1.2, shove: 3.6, puff: 0.3, flash: 1 } },
      { t: 0.58, e: "out", p: { ...REST, glow: 1.0, step: 0, sw: 8.2, set: -1, bob: -0.6, nod: 0.2, flag: 0.8, shove: 3, puff: 1, flash: 0 } },
      { t: 0.8, e: "io", p: { ...REST, glow: 0.6, step: 0, sw: 3, set: 0, bob: 0, nod: 0, flag: 0.2, shove: 0.8, puff: 0.5 } },
      { t: 1, e: "io", p: AREST },
    ], ph),
  },
};
