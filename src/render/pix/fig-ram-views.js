// ============ CONCEPT FIGURES: the Siege Ram FRONT and BACK ============
// The ram-shed of fig-ram.js (oxblood hide roof, iron lames on its front, dagged skirt, banded oak
// log with the cast-iron ram's head and curled horns, eight spoked wheels (four a side), three men pushing under
// the skirt, a pennant at the back) coming at the camera (FRONT) and rolling away (BACK). One
// drawer, `make(s)`: s = +1 front, -1 back. Same 2x `big()` scale, same colours, same geometry
// numbers as the side; the machine is symmetric across its length so each side's gear is simply
// drawn on both sides here. FRONT: the roof's front hip with its three riveted iron lames, the
// dagged skirt, the two corner posts either side of the log, the ram's head face-on (brow, two
// brass eyes, nostrils, both curled horns, the brass collar), the front wheels edge-on with their
// hobnails rolling up and down, the crew's legs and boots under the skirt. BACK: the hide hip with
// rope lashings and the iron ridge cap, the pennant hanging toward us, the open end of the shed
// (the last man's back and legs in the dark, the other two peeking, the log's butt and the ram's
// head dim behind them), the rear wheels edge-on. Walk = the side's own clip; the roll, the bob,
// the nod and the pennant read the same solved numbers. Depth here: higher z = nearer the camera.
import { mat, flat } from "./pix.js";
import { HUMAN } from "./rig.js";
import { CLIPS as SIDE } from "./fig-ram.js";

const OAK = mat("#6a4a2e"), OAKL = mat("#8a6238"), HIDE = mat("#7a2a2c", { contrast: 1.1 }), HIDE2 = mat("#561c20"), STEEL = mat("#8a90a0", { contrast: 1.3 });
const IRON = mat("#6c7280", { contrast: 1.25 }), IRONK = mat("#3c4048", { contrast: 1.1 }), CAST = mat("#4a4e5a", { contrast: 1.3 }), BRASS = mat("#c8a040", { contrast: 1.2 });
const GREY = mat("#8e94a2", { contrast: 1.2 }), ROPE = mat("#a88858"), HOSE = mat("#521a1e", { floor: 1 }), BOOT = mat("#3a2a20", { floor: 1 }), LEATHER = mat("#4a3426", { floor: 1 });
const HOSED = mat("#2c1216", { floor: 1 }), BOOTD = mat("#201710", { floor: 1 }), LEATHD = mat("#2a1e16", { floor: 1 }), BRASSD = mat("#6a5420", { floor: 1 });
const HOT = flat("#f2f8ff", { emis: true, line: "#9ab6d8" }), GLOW = flat("#bcd6f2", { emis: true, line: "#4a6a98" }), WARD = flat("#7aa8e0", { emis: true, line: "#2f4f7c" }), WARD2 = flat("#a8ccf4", { emis: true, line: "#3f5f8c" }), CORE = flat("#e4f2ff", { emis: true });
const UNDER0 = flat("#1c1624"), UNDER1 = flat("#241c2c"), UNDER2 = flat("#2e2438"), UNDER3 = flat("#3a2e40"), EYEB = flat("#e8b84a", { emis: true });

const K = 2;
export const BOX = { w: 104, h: 140, ox: 52, oy: 130 };      // the side's oy: one ground line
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

// the geometry (1x art px): the shed is ~39 across, wheels outside the walls
const WR = 7.4, WY = -7.6, WXC = 19.6, HW = 17.6;
const TOP = -44, EAVE = -25;
const hw = (y) => 3.2 + ((y - TOP) / (EAVE - TOP)) * (19.6 - 3.2);   // the hip face's half width at y

// a wheel edge-on: the iron tyre, a sliver of the plank disc, the hobnails rolling up and down. `far`: the other end's
// pair, set a little in and up (seen past the near pair from our high camera), a tone down.
// MIRRORED (owner, 2026-11-30: "the wheels should look symmetrical on the coming and going"): one geometry, measured out
// from the centre line, drawn at +x and -x. Pixel centres sit at +-0.5 about ox, so a shape mirrored in x lands on mirrored
// pixels; single dots and lines go through `mx` (raw half-pixel columns) so they mirror too. Tones are fixed (no sun
// across the pair), so the two read as a matched set.
const FDY = -1.5, FDX = -3.5, DROP = 8;                    // the far pair; the shed lowered onto its axles (as fig-ram.js)
const mx = (sd, a) => sd * (Math.floor(Math.abs(a) * K) + 0.5);   // a raw column at |a| (1x units) out from the centre, mirrored
const wheel = (px, sd, roll, s, z, far) => {
  const xc = WXC + (far ? FDX : 0), x = sd * xc, y = WY + (far ? FDY : 0), T = far ? 1 : 2;
  px.part();
  px.ellipse(x, y, 2.1, WR, IRON, z, { fix: T, cast: 1 });
  px.ellipse(sd * (xc + 0.9), y, 0.8, WR - 1.6, OAKL, z + 0.01, { fix: T, cast: 0 });
  px.ellipse(sd * (xc + 1.1), y, 0.7, 1.1, far ? WARD : WARD2, z + 0.03, { noLine: true });
  for (let i = 0; i < 14; i++) {
    const a = roll * 0.9 + 0.2 + (i * TAU) / 14, c = Math.cos(a);
    if (c * s > 0.15) px.raw.dot(mx(sd, xc - 0.2), Math.floor((y + Math.sin(a) * (WR - 0.9)) * K), IRONK, z + 0.02, { fix: 0, noLine: true });
  }
  if (!far) for (let j = Math.ceil((y - WR + 1.4) * K); j <= Math.floor((y + WR - 1.4) * K); j++) px.raw.dot(mx(sd, xc - 1.1), j, STEEL, z + 0.04, { fix: 4, noLine: true });   // the light on the tyre's inner face
};

const hsh = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 100 / 100;
const underglow = (px, g, x0, x1, yb) => {
  // the ward-light from below (as fig-ram.js): a pool on the road, a thin sparse haze above it, the belly's foot lit blue
  const gg = cl(g, 0, 1.6), a0 = Math.round(x0 * K), a1 = Math.round(x1 * K), mid = (a0 + a1) / 2, rx = (a1 - a0) / 2, by = Math.round(yb * K);
  for (let ax = a0; ax < a1; ax++) {
    const m = ax >= 0 ? ax : -1 - ax;      // the dither mirrored about the centre line, like the wheels
    const edge = 1 - Math.pow(Math.abs(ax - mid) / rx, 3) * 0.5;
    for (let ay = -1; ay >= -7; ay--) {
      const u = (-ay - 1) / 6, w = Math.pow(1 - u, 1.6) * edge * (0.4 + 0.45 * gg), h = hsh(m, ay);
      if (h < w && ((m + ay) & 1) === 0) px.raw.dot(ax, ay, u < 0.3 ? GLOW : u < 0.6 ? WARD2 : WARD, 0.45, { noLine: true });
    }
    for (let ay = by; ay <= by + 1; ay++) {
      const h = hsh(m, ay + 90);
      if (((m + ay) & 1) === 0 && h < edge * (0.6 + 0.4 * gg)) px.raw.dot(ax, ay, ay === by ? WARD2 : WARD, 0.44, { noLine: true });
    }
    for (let ay = 0; ay <= 4; ay++) {      // the pool on the road
      const q = Math.pow((ax - mid) / (rx * 1.04), 2) + Math.pow((ay - 1.6) / 3.1, 2);
      if (q < 1 && hsh(m, ay + 40) < (1 - q) * 1.9 * (0.45 + 0.6 * gg) && (((m + ay) & 1) === 0 || q < 0.3)) px.raw.dot(ax, ay, q < 0.35 ? WARD2 : WARD, 0.3, { noLine: true });
    }
  }
};
// the engine's heart (as fig-ram.js): the ward pip in an iron cage on the ridge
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
};

const make = (s) => (px0, F) => {
  const px = big(px0);
  const { sk, lag1, lag2 } = F, p = sk.p, p1 = lag1.p, p2 = lag2.p;
  const by = Math.round((p.bob ?? 0) * 2) / 2, Y = by + DROP;
  const tail = cl((p1.sw ?? 0) * 0.5 + (p2.sw ?? 0) * 0.5, -9, 9);
  const ry = -20.6 + Y + (p.nod ?? 0);

  // under the shed: OPEN (owner, 2026-11-30): the belly in shadow at the top, its foot lit blue; through it the far end's
  // axle and its pair of wheels, a little higher; the road beyond left transparent (the board shows through)
  const SB = WY - WR + DROP, roll = p.roll ?? 0;            // the end sill's foot, just under the hub line
  px.part();
  px.poly([[-HW, SB], [HW, SB], [HW, SB + 1.2], [-HW, SB + 1.2]], UNDER1, 0.4, { noLine: true });
  for (let k = 0; k < HW * K; k += 2) for (const sd of [-1, 1]) px.raw.dot(sd * (k + 0.5), Math.round((SB + 1.2) * K), UNDER0, 0.41, { noLine: true });
  for (const x of [-9, 0, 9]) { px.rect(x - 0.8, SB, 1.6, 2.2, UNDER2, 0.42, { noLine: true }); px.raw.dot(x ? mx(Math.sign(x), Math.abs(x)) : -0.5, Math.round((SB + 2.2) * K), WARD2, 0.43, { noLine: true }); if (!x) px.raw.dot(0.5, Math.round((SB + 2.2) * K), WARD2, 0.43, { noLine: true }); }   // joists, their ends catching the glow
  for (const sd of [-1, 1]) wheel(px, sd, roll, s, 1, true);                                  // the far end's pair
  px.part();
  px.rect(-(WXC + FDX), WY + FDY - 0.4, 2 * (WXC + FDX), 0.8, IRONK, 0.6, { fix: 1, noLine: true });   // its axle across
  px.part();
  px.rect(-WXC, WY - 0.5, 2 * WXC, 1, IRON, 0.7, { fix: 2, noLine: true });                  // the near axle across, through the sill to the hubs

  // the ram: the log's end and its cast head (FRONT face-on, BACK dim behind the crew, still drawn)
  if (s > 0) {
    // the head is the nearest thing to us: lower than the skirt line, 1.2x, over the crew's thighs
    const S = 1.2, hy = ry + 4.4, X = (v) => v * S, Yy = (v) => hy + v * S;
    px.part();
    px.ellipse(0, Yy(0), X(4.2), X(4.6), OAK, 6.6, { cast: 1 });                       // the log's end
    px.part();
    px.ellipse(0, Yy(1.6), X(4.9), X(5.3), BRASS, 6.9, { fix: 3 });                    // the collar: only a sliver shows below the jaw
    px.part(); const hid = px._pid;
    px.ellipse(0, Yy(0.2), X(4.8), X(5.6), CAST, 7.0, { round: 0.7, cast: 1 });
    px.ellipse(0, Yy(0.8), X(3.5), X(4.3), IRON, 7.1, { fix: 3 });                     // the battered face
    px.toneLine(X(-3.2), Yy(2.2), X(3.2), Yy(2.2), -1, hid);
    px.rect(X(-4.8), Yy(-3.4), X(9.6), X(1.6), IRONK, 7.12, { fix: 0, noLine: true });  // the brow
    px.line(0, Yy(-1.8), 0, Yy(3.2), IRONK, 7.13, { fix: 0, noLine: true });
    for (const sd of [-1, 1]) {
      px.ellipse(sd * X(2.4), Yy(-0.9), X(1.3), X(1), HOT, 7.3, { noLine: true }); px.dot(sd * X(2.4) - sd * 0.3, Yy(-0.9), IRONK, 7.34, { noLine: true });   // the brass eyes
      px.rect(sd * X(1.4) - 0.6, Yy(2), 1.2, 1.2, IRONK, 7.2, { noLine: true });                                                                          // nostrils
      px.dot(sd * X(2.4), Yy(0.2), STEEL, 7.18, { fix: 4, noLine: true });
    }
    px.line(X(-2.8), Yy(4), X(2.8), Yy(4), IRONK, 7.15, { fix: 0, noLine: true });
    // the horns: a curl at each side of the brow, out over the top and round, the coil dark inside, the upper edge lit
    for (const sd of [-1, 1]) {
      const cx = sd * X(7.3), cy = Yy(-0.6), pts = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12, a = Math.PI + u * 2.3 * Math.PI, r = X(3.9 - u * 2.7); pts.push([cx + sd * Math.cos(a) * r, cy + Math.sin(a) * r, 1.5 - u * 0.8]); }
      px.part();
      for (let i = 0; i + 1 < pts.length; i++) px.capsule(pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], STEEL, 7.4, { cast: 1 });
      for (let i = 7; i < pts.length; i += 2) px.dot(pts[i][0], pts[i][1] + 0.3, IRONK, 7.5, { fix: 0, noLine: true });   // the dark inner coil
      for (let i = 1; i < 5; i += 2) px.dot(pts[i][0], pts[i][1] - pts[i][2] * 0.5, STEEL, 7.52, { fix: 4, noLine: true });                         // the lit upper edge
    }
  } else {
    px.part();
    px.ellipse(0, ry, 4.2, 4.6, OAK, 0.8, { bias: -2, floor: 1 });                // the log's butt, deep in the dark
    px.ellipse(0, ry, 3, 3.4, OAKL, 0.81, { bias: -2, floor: 1, noLine: true });
    px.ellipse(0, ry + 0.2, 5.8, 6.4, CAST, 0.7, { bias: -2, floor: 1 });          // the ram's head beyond, in shadow
  }

  underglow(px, p.glow ?? 0.5, -HW, HW, SB + 2);

  // the end sill the shed rests on, the axle through it (it does not bob: the body settles on it), an iron axle box at each end
  px.part();
  px.rect(-HW, SB - 1.8, 2 * HW, 1.8, OAK, 3.3, { fix: 1, cast: 1 });
  px.rect(-HW, SB - 0.7, 2 * HW, 0.5, IRONK, 3.31, { fix: 0, noLine: true });
  for (const sd of [-1, 1]) { px.part(); px.rect(sd > 0 ? HW - 2.6 : -HW, SB - 2.4, 2.6, 2.8, IRON, 3.34, { fix: 2 }); px.raw.dot(mx(sd, HW - 1.3), Math.floor((SB - 1.4) * K), STEEL, 3.37, { fix: 4, noLine: true }); }

  // the corner posts and the front panel (FRONT), the open end's jambs (BACK): plank walls seen end-on
  px.part(); const wall = px._pid;
  if (s > 0) {
    px.poly([[-HW, -26 + Y], [HW, -26 + Y], [HW, -15.6 + Y], [-HW, -15.6 + Y]], OAK, 3.2, { round: 0.2, cast: 1 });
    for (let x = -HW + 4; x < HW - 2; x += 8.8) px.toneLine(x, -26 + Y, x, -16.4 + Y, -1, wall);
    px.line(-HW, -16.4 + Y, HW, -16.4 + Y, IRONK, 3.25, { fix: 1, noLine: true });
    for (let y = -24; y < -17; y += 2.1) for (let x = -HW + 2; x < HW - 2; x += 8.8) px.line(x, y + Y, x + 5.4, y + 0.4 + Y, OAKL, 3.22, { fix: 2, noLine: true });   // grain
    for (const sd of [-1, 1]) {
      const px0x = sd * 16;
      px.part();
      px.rect(px0x - 1.7, -28 + Y, 3.4, 14, OAK, 5, { round: 0.5, cast: 1 });
      px.rect(px0x - 1.7, -28 + Y, 3.4, 2, IRON, 5.1, { fix: 2 }); px.rect(px0x - 1.7, -17.4 + Y, 3.4, 2, IRON, 5.1, { fix: 2 });
    }
  } else {
    // the back end closed: a plank wall banded in iron, a ward rune in a ring on its middle
    px.poly([[-HW, -26 + Y], [HW, -26 + Y], [HW, -15.6 + Y], [-HW, -15.6 + Y]], OAK, 3.2, { round: 0.2, cast: 1 });
    for (let x = -HW + 4; x < HW - 2; x += 8.8) px.toneLine(x, -26 + Y, x, -16.4 + Y, -1, wall);
    for (let y = -24; y < -17; y += 2.1) for (let x = -HW + 2; x < HW - 2; x += 8.8) px.line(x, y + Y, x + 5.4, y + 0.4 + Y, OAKL, 3.22, { fix: 2, noLine: true });
    px.line(-HW, -16.4 + Y, HW, -16.4 + Y, IRONK, 3.25, { fix: 1, noLine: true });
    for (const y of [-24.6, -17.8]) { px.rect(-HW + 0.6, y + Y, 2 * HW - 1.2, 1.8, IRON, 3.3, { fix: 2 }); for (let x = -HW + 3; x < HW - 2; x += 4.4) px.dot(x, y + 0.8 + Y, STEEL, 3.32, { fix: 4, noLine: true }); }
    px.part(); px.ellipse(0, -18 + Y, 5.4, 2.6, IRON, 3.4, { fix: 3 });
    px.ellipse(0, -18 + Y, 4, 1.6, GLOW, 3.45, { noLine: true });
    px.ellipse(0, -18 + Y, 1.8, 0.8, (p.glow ?? 0.5) > 0.9 ? HOT : CORE, 3.5, { noLine: true });
    for (const sd of [-1, 1]) { px.line(sd * 7, -18 + Y, sd * 10.5, -18 + Y, WARD2, 3.45, { noLine: true }); px.line(sd * 9, -19.4 + Y, sd * 9, -16.6 + Y, WARD2, 3.45, { noLine: true }); }
    for (const sd of [-1, 1]) {
      px.part();
      px.rect(sd * 16.2 - 1.7, -26 + Y, 3.4, 10.4, OAK, 3.5, { round: 0.3, cast: 1 });
      px.rect(sd * 16.2 - 1.7, -17.4 + Y, 3.4, 1.8, IRON, 3.6, { fix: 2 });
    }
  }

  // the roof's hip face toward us, wet hides lashed down
  px.part(); const roof = px._pid;
  px.poly([[-hw(TOP), TOP + Y], [hw(TOP), TOP + Y], [hw(EAVE), EAVE + Y], [-hw(EAVE), EAVE + Y]], HIDE, 6, { n: [0, -0.4, 0.9], cast: 2 });
  if (s > 0) {
    for (let r = 0; r < 3; r++) {      // the riveted iron lames, lapped downward
      const y0 = TOP - 0.4 + r * 6.2 + Y, y1 = y0 + 7;
      px.part(); const lm = px._pid;
      px.poly([[-hw(y0 - Y) - 0.4, y0], [hw(y0 - Y) + 0.4, y0], [hw(Math.min(y1 - Y, EAVE)) + 0.4, Math.min(y1, EAVE + Y)], [-hw(Math.min(y1 - Y, EAVE)) - 0.4, Math.min(y1, EAVE + Y)]], IRON, 6.3 + r * 0.01, { round: 0.4, cast: 1 });
      const yb = Math.min(y1, EAVE + Y) - 0.4;
      px.line(-hw(yb - Y), yb, hw(yb - Y), yb, IRONK, 6.34 + r * 0.01, { fix: 0, noLine: true });
      px.line(-hw(y0 - Y) + 1, y0 + 0.4, hw(y0 - Y) - 1, y0 + 0.4, STEEL, 6.36 + r * 0.01, { fix: 4, noLine: true });
      for (let x = -hw(y0 - Y) + 2.4; x < hw(y0 - Y) - 1; x += 3.8) px.dot(x + (r % 2 ? 1.4 : 0), y0 + 2.4, STEEL, 6.38 + r * 0.01, { fix: 4, noLine: true });
      for (const x of [-9, 9]) if (Math.abs(x) < hw(y0 - Y) - 3) px.line(x, y0 + 0.4, x * 1.04, yb, IRONK, 6.37 + r * 0.01, { fix: 0, noLine: true });   // iron straps
      void lm;
    }
  } else {
    for (const [yy, d] of [[-39, 1], [-33.4, -1], [-28.8, 1]]) {
      px.toneLine(-hw(yy) + 1, yy + Y, hw(yy) - 1, yy + Y, d, roof);
      for (let x = -hw(yy) + 1.4; x < hw(yy) - 1; x += 2.4) px.dot(x, yy + 0.8 + Y, HIDE2, 6.03, { fix: 1, noLine: true });   // stitching along the lap
    }
    for (const x of [-12, 0, 12]) {      // rope lashings, fanning down the slope
      px.line(x * 0.2, TOP + 1 + Y, x * 1.45, EAVE - 0.6 + Y, ROPE, 6.1, { fix: 3, noLine: true });
    }
    for (const [x0, y0] of [[-6, -38], [3, -34], [-12, -30], [8, -29]]) px.toneLine(x0, y0 + Y, x0 + 3, y0 + 1.4 + Y, 1, roof);
  }
  // the iron-capped ridge end, rivets on it
  px.part();
  px.capsule(-hw(TOP) - 0.6, TOP - 0.2 + Y, 1.5, hw(TOP) + 0.6, TOP - 0.2 + Y, 1.5, IRON, 6.5, { cast: 1 });
  px.dot(-1.6, TOP - 0.8 + Y, STEEL, 6.52, { fix: 4, noLine: true }); px.dot(1.6, TOP - 0.8 + Y, STEEL, 6.52, { fix: 4, noLine: true });
  if (s < 0) px.line(0, TOP + 1.6 + Y, 0, TOP + 5 + Y, IRON, 6.51, { fix: 3, noLine: true });   // the cap runs on forward, foreshortened

  // the hide skirt across the eave, dagged
  px.part(); const sk2 = px._pid;
  const sp = [[-19.8, EAVE - 1 + Y], [19.8, EAVE - 1 + Y]];
  for (let x = 19.8; x > -19.4; x -= 4.2) sp.push([x, EAVE + 5 + Y + (Math.round(x) % 3) * 0.5], [x - 2.1, EAVE + 2.8 + Y]);
  px.poly(sp, HIDE, 6.6, { n: [-0.1, 0.1, 0.95], cast: 2 });
  px.toneLine(-19.4, EAVE + 1.4 + Y, 19.4, EAVE + 1.4 + Y, -1, sk2);
  for (let x = -15; x < 17; x += 8.4) px.dot(x, EAVE + 0.8 + Y, BRASS, 6.62, { fix: 3, noLine: true });

  px.part();
  crystal(px, 0, TOP + Y, p.glow ?? 0.5, s > 0 ? 6.6 : 6.62);
  for (let x = 19.8; x > -19.4; x -= 8.4) px.dot(x - 0.2, EAVE + 4.6 + Y + (Math.round(x) % 3) * 0.5, WARD, 6.64, { noLine: true });   // the rim-light on the dags
  // the pennant: FRONT it streams away behind the ridge (a sliver); BACK it hangs toward us, tower and all
  const fl = p.flag ?? 0, dr = cl(-tail * 0.3, -2, 2), pol = [6, TOP + 4 + Y];
  px.part();
  px.capsule(pol[0], pol[1] + 1, 0.9, pol[0], pol[1] - 17, 0.8, OAK, s > 0 ? 5.5 : 6.55, { cast: 1 });
  px.dot(pol[0], pol[1] - 18, BRASS, 6.62, { fix: 3 });
  px.part(); const fid = px._pid;
  if (s > 0) {
    const f0 = [pol[0] + 0.6, pol[1] - 16.4];
    px.poly([f0, [f0[0] + 2.4 + fl * 0.5, f0[1] + 1], [f0[0] + 3.4 + fl * 0.9 - dr * 0.2, f0[1] + 3.6 + fl * 0.4], [f0[0] + 2.2 + fl * 0.5, f0[1] + 6], [f0[0], f0[1] + 6]], HIDE, 5.6, { round: 0.5, cast: 1 });
    px.toneLine(f0[0] + 0.8, f0[1] + 1, f0[0] + 2.2 + fl * 0.5, f0[1] + 5, -1, fid);
  } else {
    const f0 = [pol[0] + 0.6, pol[1] - 16.4], sx = fl * 0.9 + dr * 0.3;
    px.poly([[f0[0], f0[1]], [f0[0] + 5.6 + sx, f0[1] + 0.6], [f0[0] + 5.2 + sx * 1.2, f0[1] + 6.6], [f0[0] + 2.8 + sx * 0.6, f0[1] + 8.8 + fl * 0.5], [f0[0], f0[1] + 6.6]], HIDE, 6.7, { round: 0.5, cast: 1 });
    px.toneLine(f0[0] + 1, f0[1] + 1.4, f0[0] + 4, f0[1] + 6.4, -1, fid);
    px.rect(f0[0] + 1.4 + sx * 0.3, f0[1] + 2, 2.4, 2.8, GREY, 6.74, { fix: 3 });
  }

  // the wheels, edge-on, in front of it all
  for (const sd of [-1, 1]) wheel(px, sd, roll, s, 8, false);                               // the near pair, outside the body
};

const walk = { ...SIDE.walk };
export const FRONT = { NAME: "ram-front", BOX, BONES: HUMAN, draw: make(1), CLIPS: { walk } };
export const BACK = { NAME: "ram-back", BOX, BONES: HUMAN, draw: make(-1), CLIPS: { walk } };
