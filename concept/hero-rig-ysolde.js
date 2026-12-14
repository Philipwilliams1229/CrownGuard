// The hero rig: YSOLDE THE STORMCALLER (picked idle: concept/hero-new-ysolde-mouth-2.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-storm.js: READY, the walk, the cast's seven keys), strides and offsets
// scaled to this figure (K); concept/hero-rig.js draws them. Brief: art/briefs/hero-rig-artist.md, worked example
// concept/hero-rig-wren.js. Back drawings cut from concept/hero-new-ysolde-back.js (head, mantle, hair only).
//
// Sides, read from the picked idle (one pose, many pictures): the staff is in the fist on SCREEN RIGHT (her left hand in
// this three-quarter turn), the free hand hangs on screen left. So the rig's NEAR arm (the game's staff arm, aN) hangs
// from the screen-right shoulder (BONES.shN > 0) and the FAR arm (the game's free arm, aF) from the screen-left one; the
// game's numbers are unchanged. (The game figure holds the staff in her right hand; the idle drawing decides here.)
// Toward us the staff stays on screen right, from behind on screen left.
import { Sheet, R, bake, checkSide, viewPose, checkView, straightWalk, BAKED } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-ysolde-mouth-2.js";
import { CLIPS as BK } from "./hero-new-ysolde-back.js";
import { CLIPS as GAME, BONES as GAME_BONES, staffAngle as gameStaff } from "../src/render/pix/fig-storm.js";

export const NAME = "Ysolde on the game's skeleton";
// Y: the spell light's white-hot core (only while she casts)
// Y the crystal's white-hot core. THE STAFF'S LIGHT ON HER (third pass): lit robe u, lit mantle v, lit hair e, lit
// skin f, the storm-blue rim c on the outline that faces the crystal. Free-flying fx (never part of the body): j the
// crystal's glow, y sparks, x / z the thrust's streak.
// her hair WHITER than the picked idle's blue-grey (owner, 2026-12-12: "ysoldes hair could still be whiter")
export const LEGEND = { ...L0, h: "#8f95b8", H: "#c3c9de", I: "#e9ecf4", Y: "#eaf8ff", u: "#8f9ee8", v: "#9db8e4", e: "#f8fcff", f: "#efd6da", j: "#8fd0ff", y: "#e8f8ff", x: "#a6dcff", z: "#62a6dc", R: "#7a2430" };
// R: the open mouth's dark red (art/HERO-DIRECTION.md face rules: an open mouth is dark red, never plum or grey)
export const FX = "jyxz";
const F0 = IDLE.idle.frames[0], B0 = BK.stand.frames[0];
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };
const span = (y0, y1, x0, x1) => Object.fromEntries([...Array(y1 - y0 + 1)].map((_, i) => [y0 + i, [x0, x1]]));

// ---- her bones, in this figure's own pixels: hips at the belt (row 32 of the idle), chest at the mantle's clasp (row 19),
// shoulders at the mantle's two ends. The game's HUMAN legs drawn 1.22x were 18 * 1.22 = 22 px; these are 23.8.
// Second pass: the hips 1.5 px each way (the walk's feet pass on almost one line, as the game's do); the wide stance is
// only the attack's, through `spread`'s hip share.
export const BONES = { thigh: 11.5, shin: 11, ankle: 2, spine: 12.2, neck: 2, upper: 7.8, fore: 7.4, shN: 5.5, shF: -5.5, hipN: -1.5, hipF: 1.5 };
const K = 1.3;                         // strides, lunges and bobs scale with the legs
const spread = (p, hw = 0) => ({ ...p, fN: [p.fN[0] * K - hw, p.fN[1] * K], fF: [p.fF[0] * K + hw, p.fF[1] * K], rx: (p.rx || 0) * K, drop: (p.drop || 0) * K, rise: (p.rise || 0) * K });

// THE GRIP (the game's rule): staff angle = forearm direction + GRIP + wrist. The game's staff leans 0.49 forward at READY;
// the picked idle stands it upright, so GRIP is set to give this build's forearm an upright staff at READY. Every change
// of angle after that is the forearm's, as in the game.
const forearm = (sk) => { const f = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
const READY_G = GAME.attack.pose(0);
const GRIP = 0.04 - forearm(R.solve(spread(READY_G, 2.5), BONES));
const staffAngle = (sk) => forearm(sk) + GRIP + R.clamp(sk.p.wrist || 0, -0.35, 0.35);
export const GAME_READY_STAFF = gameStaff(R.solve(READY_G, GAME_BONES));

// ---- stamps cut from the picked idle (anchors: N = idle col 15 row 17, C = col 15 row 19, P = col 15 row 32) ----
export const HEAD = cut(F0, span(5, 16, 8, 21));                                              // x0 8, y0 5
// the blink: the picked idle's own blink frame (its frame 4: the lash one row down over the eye rows)
export const HEAD_BLINK = cut(IDLE.idle.frames[4], span(5, 16, 8, 21));
// the mouth (stamp row 9, cols 7-8 = idle row 14, cols 15-16, rose "rr"): 1 = open (dark red), 2 = open wide (the jaw
// drops a row under the near corner)
// FACING US (the `front` walk; fourth pass): a true front head in the idle's own letters, both eyes (lash over glint +
// iris), the nose a shade between them, the rose mouth under it, hair framing both cheeks; light from the upper left (the
// pale hair and lit skin on screen left, the far cheek and hair a tone down). Not a mirrored half: the right side is shaded.
export const HEAD_FRONT = [
  "...aaaaaaaa...",
  "..aHIIIIHHHa..",
  ".aHIIIIIIHHha.",
  "aHIIIIHHHHhhha",
  "aIIIaLLKKKahha",
  "aIIaLKKKKKkaha",
  "aIHaaaKKaakaha",
  "aIHaXiKKXikaha",
  "aIHaLKKkKkkaha",
  "aIHhaKrrkkaHha",
  "aIHhhaKKkkaIha",
  "aIHHhhaaaaIIha",
];
const mouthed = (rows, m) => (!m ? rows : rows.map((r, j) => (j === 9 ? r.slice(0, 7) + "RR" + r.slice(9) : j === 10 && m > 1 ? r.slice(0, 7) + "R" + r.slice(8) : r)));
// TRIAL B, THE COWL (owner: the old two-lobed mantle "almost reads like big breasts"): the mantle is a HOOD FALLEN BACK.
// A thick rolled collar round the neck and over both shoulders, opening at the front in a V that points down to the
// sternum, the crystal clasp at the V's point. Every edge is a straight diagonal (the hem steps 2-3 px a row toward the
// point, the V 1 px a row); the roll shows as a lit crest along the V and one diagonal fold parallel to it, a dark
// underside along the hem. No rounded lobes, no curved line under either side. It rides on C with the bodice.
// Three-quarter (side clips): the near band wide over her back shoulder, the far band foreshortened under the hair strand
// the idle drops over it; the V's point a little toward the way she faces.
const MANTLE = [                                                                              // idle cols 6..23, rows 17..24; C = col 9, row 2
  "..aaaaaaakkaaaaa..",
  ".aTTTTSTaaaaassaa.",
  "aTTSsSSTTaQqassssa",
  "aTSSSsSSTTaqassssa",
  ".aassSsSTTaaassaa.",
  "...aaasssSaCaaaa..",
  "......aaasacaaa...",
  ".........aaaa.....",
];
// toward us: the same cowl face-on, symmetric in shape (centre col 9 = C), lit from the upper left (the screen-left band a
// tone lighter: crest T on S; the right band crest S on s)
const MANTLE_F = [
  "..aaaaaaKkkaaaaaa..",
  ".aTTTTTaaaaaSSSSsa.",
  "aTSSsTTaQQqaSSsSssa",
  "aTSSSsTTaqaSSsSsssa",
  ".aassSsTaXaSsSssaa.",
  "...aaSssaCasssaa...",
  ".....aaasasaaa.....",
  "........aaa........",
];
const BELT = ["aaaaaaaa.", "allpppppa", "ammpppppa", "aaaaaaaaa"];                             // idle cols 13..21, rows 28..31
const FOOT = ["aBBBba.", "abBbbba", ".aaaaa."], FOOT_TOE = ["aBba...", "aBBba..", ".abbba.", "..aaa.."];
const FIST = ["aaaaaa", "aLKKka", "aKKKka", "akkkka", ".aaaa."];                                // round the staff, idle rows 22..26
const HAND = ["aKKka", "akkka", ".aaa."];                                                     // the free hand, idle rows 35..37
const STAFF_HEAD = cut(F0, { 0: [27, 28], 1: [26, 29], 2: [25, 29], 3: [25, 30], 4: [25, 30], 5: [24, 31], 6: [24, 31], 7: [24, 31], 8: [25, 30], 9: [25, 30], 10: [26, 29] });   // x0 24, y0 0
// ---- FACING LEFT (owner, 2026-12-14: "the weapons switch from left to right hands"; art/briefs/hero-left.md) ----
// The left clips are drawn, not mirrored. One-sided list (from the idle, the front / back views): the staff is in her LEFT
// hand (screen right toward us, screen left from behind); her right hand is the free, casting hand. Facing right (a
// three-quarter turn) her left shoulder is the FORWARD one, so the staff fist hangs in front of her chest. Facing left her
// left shoulder is the BACK one, the near one: the staff arm comes from her back shoulder across the front of the body to
// the same fist (the staff, its angle, the crystal, the light and the bolts move exactly as facing right), and the free
// right arm hangs from the forward shoulder, FAR, behind the body and the skirt. Everything else on her is symmetric (the
// cowl, the hair down the back, the hood, the front strand of hair on the face's forward side).
// Left-facing stamps: the shapes turned, the light laid again from the UPPER LEFT (lit cheek, fringe and cowl crest on the
// forward side, the back hair and the cowl's back band a tone down). Anchors are mirrored by LSheet.stamp.
const HEAD_L = [
  "...aaaaaaaa...",
  "..aHHIIIHHHa..",
  ".aHIIIIHHHHha.",
  "aHIIIHHHHHIHha",
  "aHaaLKKaaHIHha",
  "aHLhhKhhKaHIHa",
  "aHLaaKaaKaHIHa",
  "aHLiXKiXkahHHa",
  "aHLKKkKKkahHHa",
  "aHaKKrrKkahhHa",
  "aIIaKKkkahhHHa",
  "aIIaaaaahhHHHa",
];
const HEAD_BLINK_L = HEAD_L.map((r, j) => (j === 6 ? "aHLKKKKKkaHIHa" : j === 7 ? "aHLaaKaakahHHa" : r));
const mouthedL = (rows, m) => (!m ? rows : rows.map((r, j) => (j === 9 ? r.slice(0, 5) + "RR" + r.slice(7) : j === 10 && m > 1 ? r.slice(0, 6) + "R" + r.slice(7) : r)));
const MANTLE_L = [
  "..aaaaakkaaaaaaa..",
  ".aTSsaaaaaTSTSSsa.",
  "aTTSsaQqaTTSSsSssa",
  "aTSSsaqaTTSSsSSssa",
  ".aTssaaaTTSsSssaa.",
  "..aaaaCaSsssaaa...",
  "...aaacasaaa......",
  ".....aaaa.........",
];
const BELT_L = [".aaaaaaaa", "appppplla", "apppppmma", "aaaaaaaaa"];
const FOOT_L = [".aBBBba", "aBBbbba", ".aaaaa."], FOOT_TOE_L = ["...aBba", "..aBBba", ".abbba.", "..aaa.."];
// a sheet drawn FACING LEFT: rig x (forward = +x) is laid toward screen LEFT, gx(x) = ox - x. Tubes and polys lay their
// tones in grid space, so their light comes from the upper left by itself. Stamps are given as left-facing drawings; only
// their anchor column is mirrored here (ax -> width - 1 - ax).
class LSheet extends Sheet {
  constructor(w, h, ox) { super(w, h, ox); this.L = true; }
  gx(x) { return this.ox - x; }
  stamp(rows, x, y, z, o = {}) { return super.stamp(rows, x, y, z, { ...o, ax: rows[0].length - 1 - (o.ax ?? 0) }); }
}
// the rig x of a whole grid column under x (facing right: the column minus ox; facing left: ox minus the column)
const snapX = (sh, v) => (sh.L ? sh.ox - Math.round(sh.gx(v)) : Math.round(sh.gx(v)) - sh.ox);
const crossP = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const CRYSTAL = ["..aa..", ".aCca.", "aCXCa.", "aXXCca", "aCXcca", ".aCca."];                  // idle rows 0..5, cols 25..30
const CRYSTAL_LIT = ["..aa..", ".aXCa.", "aXYXa.", "aYYXCa", "aXYCca", ".aXCa."];
const CRYSTAL_HOT = ["..aa..", ".aYXa.", "aYYYa.", "aYYYXa", "aXYYCa", ".aYXa."];

// ---- from behind (concept/hero-new-ysolde-back.js; anchors N = col 19 row 17, C = col 19 row 19) ----
const BHEAD = cut(B0, span(5, 16, 12, 25));                                                   // x0 12, y0 5
// the cowl from behind: the rolled collar across both shoulders, and the hood fallen back between the shoulder blades,
// broad, its sides straight diagonals narrowing to a flat foot; it lies UNDER her hair, which falls whole down the middle,
// so its folds and lower corners show either side of the hair. Lit rim on the left, the right half a tone down.
const BMANTLE = [
  "....aaaaaaaaa....",
  "..aaTTTTTSSSsaa..",
  ".aTTTSSSSSSSssssa",
  "aTSsSSSSSssssSssa",
  "aTSsSSSSSssssSssa",
  ".aTSsSSSSsssSssa.",
  ".aTSsSSSSsssSssa.",
  "..aSSsSSSssSssa..",
  "..aSSsSSSssSssa..",
  "...aaaaaaaaaaa...",
];

const BHAIR_TOP = cut(B0, span(16, 26, 16, 22));                                              // x0 16, y0 16: the tie and the hair over the mantle
const BHAIR = cut(B0, { 27: [17, 22], 28: [17, 22], 29: [17, 22], 30: [17, 22], 31: [17, 22], 32: [17, 22], 33: [17, 22], 34: [17, 21], 35: [18, 20], 36: [18, 20] });   // x0 17, y0 27
// the hair as the idle paints it: pale I for its body, H only on its lower-right edge and in a few strands
const ROBE = { d: "q", b: "Q", l: "V" }, WOODM = { d: "n", b: "N", l: "O" }, MANT = { d: "s", b: "S", l: "T" }, HAIR = { d: "H", b: "I", l: "I" };
// ONE GARMENT, NO LINE: the robe (bodice, skirt, both sleeves) is one body, the mantle another
const RB = { body: "robe" }, MB = { body: "mantle", fill: "sST" };

// ---- follow-through: a chain of damped springs run over the whole clip (three laps for a loop), so hair, hem and the
// mantle's tail lag the body by a beat and OVERSHOOT when it stops (a lunge, a footfall). drive(sk) is the root's x.
const SIMS = new WeakMap();                                                                   // per clip object, per part
export const chain = (clip, key, drive, n, k, c, cap) => {
  if (!SIMS.has(clip)) SIMS.set(clip, new Map()); const M = SIMS.get(clip); if (M.has(key)) return M.get(key);
  const S = 120, dt = clip.ms / 1000 / S, pos = [], vel = [], out = [];
  const at = (ph) => drive(R.solve(clip.pose(clip.loop ? ((ph % 1) + 1) % 1 : R.clamp(ph, 0, 1)), BONES));
  const r0 = at(0); for (let i = 0; i < n; i++) { pos.push(r0); vel.push(0); }
  for (let lap = 0; lap < (clip.loop ? 3 : 1); lap++) for (let st = 0; st <= S; st++) {
    const root = at(st / S);
    for (let i = 0; i < n; i++) { const tgt = i ? pos[i - 1] : root; vel[i] += (k * (tgt - pos[i]) - c * vel[i]) * dt; pos[i] += vel[i] * dt; }
    out[st] = pos.map((v, i) => R.clamp(v - root, -cap * (i + 1) / n, cap * (i + 1) / n));
  }
  // a one-shot cutscene clip (clip.fade) hands back to the idle at rest: the throw fades out over its last 15%
  const fade = (ph) => (clip.loop || !clip.fade ? 1 : 1 - R.clamp((ph - 0.85) / 0.15, 0, 1) ** 2 * (3 - 2 * R.clamp((ph - 0.85) / 0.15, 0, 1)));
  const f = (ph) => out[Math.round(R.clamp(clip.loop ? ((ph % 1) + 1) % 1 : ph, 0, 1) * S)].map((v) => v * fade(ph));
  M.set(key, f); return f;
};
// a wide sleeve: the upper arm a tapered tube out of the bodice, the forearm's sleeve a bell that hangs below the forearm
// and trails a little; the hand comes out of its mouth
const sleeve = (sh, s, e, hd, z, trail = 0) => {
  sh.tube([s, e], [2.7, 2.4], ROBE, z, { ...RB, weld: 6 });
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, u = [(hd[0] - e[0]) / L, (hd[1] - e[1]) / L];
  let n = [-u[1], u[0]]; if (n[1] < 0) n = [-n[0], -n[1]];                // n points down-screen: the side the bell hangs to
  const m = [hd[0] - u[0] * 1.2, hd[1] - u[1] * 1.2], hang = [trail, 2.2];
  const P = (b, k) => [b[0] + n[0] * k, b[1] + n[1] * k];
  sh.poly([P(e, -2.4), P(m, -2.5), [m[0] + n[0] * 3.2 + hang[0], m[1] + n[1] * 3.2 + hang[1]], [m[0] + n[0] * 1.5 + hang[0] * 0.5, m[1] + n[1] * 1.5 + hang[1] + 1], P(e, 2.4)], ROBE, z + 0.05, { ...RB, weld: 4 });
  // the sleeve's dark inside at its mouth
  sh.line(P(m, -1.4), [m[0] + n[0] * 2.4 + hang[0], m[1] + n[1] * 2.4 + hang[1] - 0.6], "q", z + 0.06);
};

// the hem band: under the skirt's bottom line, a row of mid robe, then the storm-blue band (lit left, dark right)
const hemBand = (sh, part, split) => {
  const low = new Map();
  for (const k of part.cells.keys()) { const i = k % sh.w, j = (k - i) / sh.w; if (!low.has(i) || j > low.get(i)) low.set(i, j); }
  for (const [i, j] of low) {
    const lit = i < split;
    for (const [dj, ch] of [[1, lit ? "Q" : "q"], [2, lit ? "C" : "c"]]) { const k = (j - dj) * sh.w + i, c = part.cells.get(k); if (c && c !== "a") part.cells.set(k, ch); }
  }
};
// the robe's right side in shade
const shadeRight = (sh, part, x0) => { for (const [k, ch] of part.cells) { const i = k % sh.w; if (i > x0 && ch === "Q") part.cells.set(k, "q"); } };

// the staff from the fist: a 2-px shaft with the navy line on both sides, a silver cup and claw, the crystal upright in it
const STAFF_DN = 26, STAFF_UP = 15;
const SILVER = { d: "d", b: "m", l: "l" };
// slide: how far the shaft has run up through the fist (a thrust lets the staff slide forward; 0 = the idle's grip)
const drawStaff = (sh, hd, a, z, glow = 0, crackle = 0, seed = 0, slide = 0) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const hx = sh.L ? sh.ox - (Math.round(sh.gx(hd[0])) - 0.5) : Math.round(sh.gx(hd[0])) + 0.5 - sh.ox, hy = hd[1];          // the shaft's centre line between two pixels
  const at = (t, s = 0) => [hx + d[0] * (t + slide) + n[0] * s, hy + d[1] * (t + slide) + n[1] * s];
  const q = (t0, t1, w, w1 = w) => [at(t0, -w), at(t1, -w1), at(t1, w1), at(t0, w)];
  const U = STAFF_UP;
  sh.poly(q(-STAFF_DN, U, 2), WOODM, z);
  sh.poly(q(-STAFF_DN - 0.3, -STAFF_DN + 3, 2.05), SILVER, z + 0.01);   // the iron foot
  const c = at(U + 8.6), bl = R.clamp((Math.abs(a) - 0.2) / 0.3, 0, 1);
  if (bl === 0) {
    // near upright: the picked idle's own staff head, pixel for pixel (cup, claw, crystal), its crystal brightened by the glow
    const T = at(U), lit = glow > 1.15 ? { c: "X", C: "Y", X: "Y" } : glow > 0.6 ? { c: "C", C: "X", X: "Y" } : null;
    const rows = lit ? STAFF_HEAD.map((r, j) => (j < 6 ? r.replace(/[cCX]/g, (m) => lit[m]) : r)) : STAFF_HEAD;
    sh.stamp(rows, sh.L ? sh.ox - Math.ceil(sh.gx(T[0])) : Math.floor(sh.gx(T[0])) - sh.ox, T[1] + 0.5, z + 0.04, { ax: 3, ay: 10 });
  } else {
    // tilting: the cup as a silver bowl, two prongs (a silver pixel inside, the navy line outside) and the crystal a kite
    // along the staff's axis (Fable's shape), a short wide one first so the change of shape never pops
    sh.poly(q(U - 0.5, U + 4.5, 2.3, 4.2), SILVER, z + 0.02);
    for (const sd of [-1, 1]) { sh.line(at(U + 4.5, sd * 3.2), at(U + 7.4, sd * 3.2), "a", z + 0.03); sh.line(at(U + 4.5, sd * 2.3), at(U + 6.6, sd * 2.3), (sd < 0) !== !!sh.L ? "m" : "d", z + 0.031); }
    sh.dot(...at(U + 2.6, sh.L ? 1.6 : -1.6), "w", z + 0.035);
    const K0 = U + 4.5, tone = glow > 1.15 ? { d: "X", b: "Y", l: "Y" } : glow > 0.6 ? { d: "C", b: "X", l: "Y" } : { d: "c", b: "C", l: "X" };
    const len = bl < 0.6 ? 7 : 8.5, wid = bl < 0.6 ? 3.4 : 3.6;
    sh.poly([at(K0 + 0.5, -2), at(K0 + len * 0.4, -wid), at(K0 + len, 0), at(K0 + len * 0.4, wid), at(K0 + 0.5, 2)], tone, z + 0.05);
  }
  // the spell light: a few lit pixels about the crystal, never more than a ring of sparks
  if (crackle > 0.3) for (let i = 0; i < 5; i++) {
    const an = (seed * 1.7 + i * 1.256) % (Math.PI * 2), r = 4.4 + (i % 2) * 1.4 * crackle;
    sh.dot(c[0] + 0.5 + Math.cos(an) * r, c[1] - 0.5 + Math.sin(an) * r, i % 2 ? "x" : "y", z + 0.05);
  }
  return c;
};

const W = 72, H = 62, OX = 22;
// ---- THE STAFF'S LIGHT ON HER: a pass over the finished frame. The game's figure lights her with
// { r: (16 + 26 g) * 1.22, k: clamp(0.5 g, 0, 0.7) } at the crystal (fig-storm.js draw's `lights`); the same curve here,
// with a faint floor at rest. Every body pixel within r whose step toward the crystal leaves the figure (or meets the
// outline) is the edge that faces the light: it takes its lit letter, two deep where the light is strong; the outline
// itself turns storm blue there; a dithered glow rings the crystal when it is charged.
const LIT = { q: "u", Q: "u", V: "u", s: "v", S: "v", T: "v", h: "e", H: "e", I: "e", k: "f", K: "f", L: "f" };
const litBy = (sh, c, g, crackle, ph) => {
  const rows0 = sh.rows.bind(sh);
  sh.rows = () => {
    const G = rows0().map((r) => [...r]), W = sh.w, Hh = sh.h, cx = sh.gx(c[0]) + 0.5, cy = sh.gy(c[1]);
    const k = Math.max(0.15, R.clamp(0.5 * g, 0, 0.7)) * (1 + 0.12 * crackle * Math.sin(ph * 40)), r = (16 + 26 * g) * 1.22;
    const at = (i, j) => (i < 0 || j < 0 || i >= W || j >= Hh ? "." : G[j][i]);
    const out = G.map((row) => row.slice());
    for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
      const ch = G[j][i]; if (ch === ".") continue;
      const dx = cx - i, dy = cy - j, d = Math.hypot(dx, dy); if (d > r || d < 0.5) continue;
      const I = (k / 0.7) * (1 - d / r), sx = Math.sign(dx), sy = Math.sign(dy);
      const nb = []; if (Math.abs(dx) >= Math.abs(dy) * 0.4) nb.push([i + sx, j]); if (Math.abs(dy) >= Math.abs(dx) * 0.4) nb.push([i, j + sy]);
      const open = (q) => at(...q) === "." || at(...q) === "a";
      if (ch === "a") { if (I > 0.45 && nb.some((q) => at(...q) === ".") && nb.some(([a, b]) => LIT[at(i - (a - i), j - (b - j))])) out[j][i] = "c"; continue; }
      if (!LIT[ch]) continue;
      if (I > 0.06 && nb.some(open)) out[j][i] = LIT[ch];
      else if (I > 0.4 && nb.some(([a, b]) => open([a + (a - i), b + (b - j)]))) out[j][i] = LIT[ch];
    }
    if (g > 0.6) for (let j = Math.floor(cy - 5); j <= cy + 5; j++) for (let i = Math.floor(cx - 5); i <= cx + 5; i++) {
      const d = Math.hypot(i - cx, j - cy); if (d < 3.2 || d > 3.2 + 1.4 * Math.min(g, 1.5) || (i + j) % 2) continue;
      if (i >= 0 && j >= 0 && i < W && j < Hh && at(i, j) === ".") out[j][i] = "j";
    }
    return out.map((row) => row.join(""));
  };
};

// where the crystal sits for a skeleton (for the thrust's streak)
const slideOf = (p, a) => p.slide ?? R.clamp((a - 0.3) * 40, 0, 12);
const tipOf = (sk) => { const a = staffAngle(sk), sl = slideOf(sk.p, a); return [sk.hdN[0] + Math.sin(a) * (STAFF_UP + 8.6 + sl), sk.hdN[1] - Math.cos(a) * (STAFF_UP + 8.6 + sl)]; };
// a cheap fixed hash (the bolt's kinks are the same every time a frame is baked)
const hash = (n) => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
// THE BOLT (free-flying fx, FX letters only): a jagged line from `a` to `b`, a white-hot core `y` with a pale glow `x`
// a pixel above and a deeper `z` under it; `amt` < 0.55 breaks it into fading pieces (what is left a beat after).
const bolt = (sh, a, b, amt, seed, z) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 5)), pts = [a];
  const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
  for (let i = 1; i < n; i++) { const u = i / n, k = (hash(seed * 7 + i) - 0.5) * 5.5; pts.push([a[0] + (b[0] - a[0]) * u + nx * k, a[1] + (b[1] - a[1]) * u + ny * k]); }
  pts.push(b);
  for (let i = 0; i < pts.length - 1; i++) {
    if (amt < 0.55 && hash(seed * 3 + i) > amt * 1.4) continue;
    const core = amt < 0.55 ? "z" : "y";
    sh.line([pts[i][0], pts[i][1] - 1], [pts[i + 1][0], pts[i + 1][1] - 1], amt < 0.55 ? "j" : "x", z);
    if (amt >= 0.55) sh.line([pts[i][0], pts[i][1] + 1], [pts[i + 1][0], pts[i + 1][1] + 1], "z", z);
    sh.line(pts[i], pts[i + 1], core, z + 0.01);
  }
  return pts;
};
// the free hand's shapes: `HAND` (relaxed), open (`palm`: the fingers carry on past the hand along the forearm), a
// point (`point`: the fist with one finger out along the forearm), the grip on the staff (`grip2`: the FIST stamp)
const freeHand = (sh, e, hd, z, p) => {
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, ux = (hd[0] - e[0]) / L, uy = (hd[1] - e[1]) / L, SK = { d: "k", b: "K", l: "L" };
  if ((p.grip2 || 0) > 0.5) return sh.stamp(FIST, snapX(sh, hd[0]), hd[1], z + 1.3, { ax: 2, ay: 2 });
  if ((p.point || 0) > 0.5) {
    sh.tube([hd, [hd[0] + 0.01, hd[1]]], 2, SK, z + 0.1, { lit: () => true });
    return sh.tube([[hd[0] + ux * 1.2, hd[1] + uy * 1.2 - 0.6], [hd[0] + ux * 5.2, hd[1] + uy * 5.2 - 0.6]], [1.3, 1.1], SK, z + 0.12, { lit: () => true });
  }
  if ((p.palm || 0) > 0.5) return sh.tube([[hd[0] - ux * 0.5, hd[1] - uy * 0.5], [hd[0] + ux * 3, hd[1] + uy * 3]], [2, 1.6], SK, z + 0.1, { lit: (u) => u < 0.5 });
  return sh.stamp(HAND, hd[0], hd[1] + 0.5, z + 0.1, { ax: 2, ay: 0 });
};
// THE ROLLING FOOT (cutscene clips, Wren's pilot's technique): the FOOT stamp as a polygon round its cells about a
// whole-pixel origin (the ankle's column, the ground row), rolled by `ang` (> 0 heel up about the ball, < 0 toe up about
// the heel). Flat, it is the stamp itself.
const FOOT_PTS = [[-2.45, -2.45], [2.45, -2.45], [4.45, -1.45], [4.45, -0.55], [3.45, 0.45], [-1.45, 0.45], [-2.45, -0.55]];
const footPoly = (sh, an, ang, z) => {
  if (Math.abs(ang) < 0.08) return sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z, { ax: 2, ay: 2 });
  const c0 = Math.round(sh.gx(an[0])), r0 = Math.round(sh.gy(an[1] + BONES.ankle) - 0.0001);
  const pv = ang >= 0 ? [2.8, -0.2] : [-1.6, -0.2], cs = Math.cos(ang), sn = Math.sin(ang);
  const pts = FOOT_PTS.map(([x, y]) => { const dx = x - pv[0], dy = y - pv[1]; return [c0 + pv[0] + dx * cs + dy * sn, r0 + pv[1] - dx * sn + dy * cs]; });
  return sh.poly(pts.map(([gx, gy]) => [gx - sh.ox, gy - (sh.h - 0.5)]), { d: "b", b: "B", l: "B" }, z, { lit: () => false });
};
// the foot's roll on the walk's own foot clock (q: 0 lands, 0.5 lifts; rig.js walkPose)
const ss = (t) => { t = R.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const rollAng = (q) => {
  q = ((q % 1) + 1) % 1;
  if (q < 0.5) return -0.38 * (1 - ss(q / 0.12)) + 0.5 * ss((q - 0.3) / 0.2);
  const u = (q - 0.5) * 2;
  return 0.5 + 0.1 * Math.sin(Math.PI * ss(u / 0.3)) - 0.5 * ss((u - 0.05) / 0.55) - 0.38 * ss((u - 0.5) / 0.5);
};

// one side frame. o: { clip, name, dl: [chest ms, head ms] late (cutscenes: the trunk's whole-pixel moves come on
// different frames), roll: the rolling foot (true on a walk: its clock; else the pose's rN / rF) }
export const drawSide = (sh, F, o = {}) => {
  const { sk } = F, { p, P } = sk, clip = o.clip;
  let { C, N, sN, sF, eN, eF, hdN, hdF } = sk;
  const { hN, hF, kN, kF, anN, anF } = sk;
  const rnd = (v) => Math.round(v);
  // the chest and head a beat late, each on a WHOLE pixel (what hangs from them is placed from the same anchor); the
  // arms ride the late chest
  if (o.dl) {
    const snap = (q) => [Math.round(sh.gx(q[0])) - sh.ox, Math.round(sh.gy(q[1]) - 0.0001) - (sh.h - 0.5)];
    const Cl = snap(F.at(F.ph - o.dl[0] / clip.ms).C), Nl = snap(F.at(F.ph - o.dl[1] / clip.ms).N), dC = [Cl[0] - C[0], Cl[1] - C[1]];
    const add = (q) => [q[0] + dC[0], q[1] + dC[1]];
    [sN, sF, eN, eF, hdN, hdF] = [sN, sF, eN, eF, hdN, hdF].map(add); C = Cl; N = Nl;
  }
  const skD = o.dl ? { ...sk, C, N, sN, sF, eN, eF, hdN, hdF } : sk;
  // follow-through, simulated over the clip: the hair (4 links off the head), the hem (off the hips), the mantle's tail
  // (hair, owner note 2026-12-14: a stiffer, better damped spring, capped at 3 px at the tip, so it sways as hair, not a board)
  const hairO = chain(clip, "hair", (q) => q.N[0] + (q.p.sway || 0) * 1.3, 4, 600, 30, 3)(F.ph);
  const hemO = chain(clip, "hem", (q) => q.P[0] + (q.p.sway || 0) * 0.6, 2, 330, 9, 3.5)(F.ph);
  const tailO = chain(clip, "tail", (q) => q.C[0], 2, 300, 8, 3)(F.ph);
  // the hair down her back (owner note 2026-12-14: it read as one flat white sheet standing off her back). It HANGS: the
  // root stays on the head, the lock lies close down her back behind the mantle (its inner edge tucked under the body, so
  // no gap ever opens), tapers to two locks a little below the belt (the picked idle's length), and only the tip trails:
  // the swing grows root 0 -> tip 1. Painted as the idle paints it: pale I body, H on the lower right and a strand down
  // the middle into the split, h only where it tucks under the mantle's tail.
  // When the chest leans back over the hips (a cast's gather) the lock lies along her back, not off the head in the air:
  // its lower part follows the hips (lb, growing root 0 -> tip 1); leaning into a lunge it hangs out a little more. The
  // swing back (off her back) is capped at 3 px at the tip; the inner edge hardly follows it, so it never opens a paddle.
  const dPN = P[0] - N[0], lb = dPN > 0 ? Math.min(dPN, 3.5) : Math.max(dPN + 1.2, -1.5);
  const hx = N[0], hy = N[1], [h0, h1, h2, h3] = hairO.map((v, i) => R.clamp(v + lb * [0.15, 0.5, 0.8, 1][i], -0.75 * (i + 1), 0.75 * (i + 1) + 3.5));
  const inr = (v, k) => (v > 0 ? v * k : v * 0.25);
  sh.poly([[hx - 6, hy - 8], [hx - 8, hy - 3], [hx - 10.5, hy], [hx - 12 + h0 * 0.5, hy + 3], [hx - 13 + h1 * 0.6, hy + 7], [hx - 12.8 + h2 * 0.8, hy + 11], [hx - 12.2 + h3, hy + 15], [hx - 11.5 + h3, hy + 19], [hx - 10 + h3 * 0.9, hy + 16.5], [hx - 8.2 + h3 * 0.8, hy + 18], [hx - 4 + inr(h2, 0.9), hy + 13], [hx - 2.5 + inr(h1, 0.5), hy + 7], [hx - 3, hy + 1], [hx - 4, hy - 4]], HAIR, 1, { body: "hair" });
  sh.line([hx - 9.5 + h1 * 0.6, hy + 7], [hx - 10 + h3 * 0.9, hy + 16], "H", 1.1);
  sh.line([hx - 6.5 + inr(h1, 0.5), hy + 9], [hx - 5.5 + inr(h2, 0.8), hy + 13], "h", 1.1);
  // the HOOD fallen back, lying down her back behind the shoulders (over the hair's root): straight sides closing to its
  // point, which trails a beat behind; one diagonal fold from the collar to the point
  // (owner: it "comes out a bit far ... separate from her body"): tucked in, its back edge no more than ~1 px past her
  // back / the far sleeve, its mass in the gap between the far arm and the torso, its top under the collar; small swing
  const t0 = R.clamp(tailO[0], -1.2, 1.2) * 0.5, t1 = R.clamp(tailO[1], -1.5, 1.5) * 0.6;
  // it lies OVER the back of the bodice (z 4.6) and UNDER the far arm (5), so its mass shows in the gap between them
  const hp = [C[0] - 5 + t1, C[1] + 10];
  sh.poly([[C[0] - 8.5, C[1] - 2], [C[0] - 1.5, C[1] + 0.5], [C[0] - 2, C[1] + 6.5], hp, [C[0] - 9.2 + t0, C[1] + 4.5], [C[0] - 9.5 + t0 * 0.5, C[1] + 1]], MANT, 4.6, MB);
  sh.line([C[0] - 6, C[1] + 0.5], [hp[0] + 0.5, hp[1] - 2], "s", 4.65);
  // the legs walk under the robe (tapered: thigh > knee > shin); only the boots (and a lifted shin) show below the hem
  const leg = (h, k, an, z, lift, ang) => {
    sh.tube([h, k, an], [2.9, 2.4, 2.1], { d: "b", b: "B", l: "B" }, z);
    if (o.roll) return footPoly(sh, an, ang, z + 0.2);
    const toe = lift > 0.9 * K && k[0] - an[0] > 3;
    sh.stamp(toe ? (sh.L ? FOOT_TOE_L : FOOT_TOE) : sh.L ? FOOT_L : FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: toe ? 3 : 2 });
  };
  const walking = o.roll && /walk/.test(o.name || "");
  leg(hF, kF, anF, 2, p.fF[1], walking ? rollAng(F.ph + 0.5) : p.rF || 0); leg(hN, kN, anN, 2.5, p.fN[1], walking ? rollAng(F.ph) : p.rN || 0);
  // the skirt on P: the hem spreads with the feet, kicks up over the stepping foot, and lags / snaps with the spring
  const fx0 = Math.min(anN[0], anF[0]), fx1 = Math.max(anN[0], anF[0]), fc = (anN[0] + anF[0]) / 2;
  const hemF = Math.max(fx1 + 5.5, fc + 9) + hemO[1] * 0.7, hemB = Math.min(fx0 - 6, fc - 10) + hemO[1] * 1.5;
  const sw = p.fN[1] > p.fF[1] ? { x: anN[0], l: p.fN[1] } : { x: anF[0], l: p.fF[1] };
  const kick = Math.min(3.5, sw.l * 0.9), hemY = -3.5, kx = R.clamp(sw.x + 1.5 + hemO[0], hemB + 5, hemF - 5);
  const midB = [(P[0] - 5 + hemB) / 2 - 0.5 + hemO[0] * 0.5, (P[1] + hemY) / 2], midF = [(P[0] + 7.5 + hemF) / 2 + 1 + hemO[0] * 0.3, (P[1] + hemY) / 2];
  const skirt = sh.poly([[P[0] - 3.5, P[1] - 2.5], [P[0] + 6.5, P[1] - 2.5], midF, [hemF, hemY - kick * 0.3], [kx + 2, hemY - kick], [kx - 2, hemY - kick], [hemB, hemY + 0.2], midB], ROBE, 3, RB);
  // facing left the same split is taken about the skirt's middle, so the lit and shaded widths match facing right
  const mS = (hemB + hemF) / 2, mx = (x, m) => (sh.L ? 2 * m - x : x), vq = (ch) => (sh.L ? (ch === "V" ? "q" : "V") : ch);
  shadeRight(sh, skirt, rnd(sh.gx(mx(fc + 1.5, mS))));
  hemBand(sh, skirt, rnd(sh.gx(mx(fc - 2, mS))));
  // folds in the robe's own tones (no navy line inside one garment): a light streak and two shadow folds that swing
  const fA = [hemB * 0.6 + hemF * 0.4 - 1 + hemO[1] * 0.4, hemY - 3], fB = [hemB * 0.2 + hemF * 0.8 - 1.5, hemY - 3];
  sh.line([P[0] - 2, P[1] + 1], [fA[0] - 1.5, fA[1]], vq("V"), 3.1);
  sh.line([P[0] - 1, P[1] + 1], fA, vq("q"), 3.1);
  sh.line([P[0] + 3, P[1] + 1], fB, vq("q"), 3.1);
  sh.line([P[0] + 2, P[1] + 3], [fB[0] - 1, fB[1] - 1], vq("V"), 3.1);
  // the bodice on C, leaning and twisting with the chest over the hips
  const up = sh.poly([[C[0] - 3.5, C[1] + 1], [C[0] + 5.5, C[1] + 1], [P[0] + 6.5, P[1] - 2.5], [P[0] - 3, P[1] - 2.5]], ROBE, 4, RB);
  shadeRight(sh, up, rnd(sh.gx(mx((C[0] + P[0]) / 2 + 2, (C[0] + P[0]) / 2 + 1))));
  sh.line([C[0] + 0.5, C[1] + 3], [P[0] + 0.5, P[1] - 3.5], vq("q"), 4.05);
  sh.line([C[0] - 1.5, C[1] + 3], [P[0] - 1.5, P[1] - 3.5], vq("V"), 4.05);
  sh.stamp(sh.L ? BELT_L : BELT, P[0], P[1], 4.5, { ax: 2, ay: 4 });
  // the staff's angle from the (late) staff forearm
  const a = staffAngle(skD), slide = slideOf(p, a);
  // the free arm's wide sleeve (over the mantle when raised to gesture, still under her head), its hand out of the mouth
  // At the cast's thrust the free hand reaches out ABOVE the staff, as the game's does: that arm's shoulder is on her back
  // (screen left) here, so as the arm rises past 1.2 rad its shoulder is carried round to the chest's front edge (k), the
  // same arm angle and reach solved again by the game's own ik (elbow folding down), and the check reads the arm drawn.
  // `grip2` (the two-handed casts): the free hand closes on the shaft a hand's width under the staff fist (ik to it).
  let skL = null;
  if (sh.L) {
    // FACING LEFT: the staff (her left hand) on the NEAR arm from her back shoulder, carried forward along the shoulder
    // line only as far as it must to reach the same fist; the elbow folds as facing right (the check reads this arm)
    const reach = (BONES.upper + BONES.fore) * 0.985;
    let s = sF;
    for (let t = 0; t <= 1.001; t += 0.05) { s = [sF[0] + (sN[0] - sF[0]) * t, sF[1] + (sN[1] - sF[1]) * t]; if (Math.hypot(hdN[0] - s[0], hdN[1] - s[1]) <= reach) break; }
    const want = p.aN[2] > 0.5 ? -1 : 1;
    let r = R.ik(s[0], s[1], hdN[0], hdN[1], BONES.upper, BONES.fore, 1);
    if (crossP(s, hdN, r.mid) * want < 0) r = R.ik(s[0], s[1], hdN[0], hdN[1], BONES.upper, BONES.fore, -1);
    // the free right arm from the forward shoulder, its own angles, FAR: behind the body and the skirt
    const Lf = (BONES.upper + BONES.fore) * p.aF[1], tf = [sN[0] + Math.sin(p.aF[0]) * Lf, sN[1] + Math.cos(p.aF[0]) * Lf];
    const rf = R.ik(sN[0], sN[1], tf[0], tf[1], BONES.upper, BONES.fore, p.aF[2] > 0.5 ? -1 : 1);
    sleeve(sh, sN, rf.mid, rf.end, 2.9, -tailO[0] * 0.4);
    freeHand(sh, rf.mid, rf.end, 2.9, p);
    sleeve(sh, s, r.mid, r.end, 5.2, -tailO[0] * 0.4);
    skL = { ...sk, sN: s, eN: r.mid, hdN: r.end, sF: sN, eF: rf.mid, hdF: rf.end };
  }
  const g2 = R.clamp(p.grip2 || 0, 0, 1), ka = Math.max(R.clamp((p.aF[0] - 1.2) / 0.35, 0, 1), g2, R.clamp(p.fore || 0, 0, 1));   // fore: a gesture brings the shoulder round
  let sF2 = sF, eF2 = eF, hdF2 = hdF;
  if (ka > 0) {
    sF2 = [sF[0] + (C[0] + 3.5 - sF[0]) * ka, sF[1] + 0.5 * ka];
    const L = (BONES.upper + BONES.fore) * p.aF[1];
    let tx = sF2[0] + Math.sin(p.aF[0]) * L, ty = sF2[1] + Math.cos(p.aF[0]) * L;
    if (g2 > 0) { const gx = Math.round(sh.gx(hdN[0])) + 0.5 - sh.ox - Math.sin(a) * 9, gy = hdN[1] + Math.cos(a) * 9; tx += (gx - tx) * g2; ty += (gy - ty) * g2; }
    const r = R.ik(sF2[0], sF2[1], tx, ty, BONES.upper, BONES.fore, 1);
    eF2 = r.mid; hdF2 = r.end;
  }
  // raised to gesture (open hand, a point, the grip): the whole free arm passes IN FRONT of the staff, under the head
  const fore = ka > 0.5 && (p.palm > 0.5 || p.point > 0.5 || g2 > 0.5), fz = fore ? 6.62 : ka > 0.01 || p.aF[0] > 0.7 ? 6.2 : 5;   // raised forward (past ~40 deg) or swung round: in front of the cowl (owner: the arm went "through" it)
  if (!sh.L) {
    sleeve(sh, sF2, eF2, hdF2, fz, -tailO[0] * 0.4);
    freeHand(sh, eF2, hdF2, ka > 0.5 ? Math.max(fz, 6.6) : fz, p);
    // the staff arm's sleeve (under the mantle's edge, under the head)
    sleeve(sh, sN, eN, hdN, 5.2, -tailO[0] * 0.4);
  }
  // a breath lifts the mantle with the chest (the stamp rides C, which carries `rise`)
  sh.stamp(sh.L ? MANTLE_L : MANTLE, C[0], C[1], 6, { ax: 9, ay: 2, ...MB });
  // the neck under the head (so a lifted or thrown head never opens a gap over the mantle) and hair behind it
  sh.poly([[N[0] - 1.5, N[1] - 3], [N[0] + 5, N[1] - 3], [C[0] + 5, C[1] - 0.5], [C[0] - 1.5, C[1] - 0.5]], { d: "k", b: "k", l: "K" }, 5.9);
  sh.poly([[N[0] - 6, N[1] - 8], [N[0] - 1, N[1] - 8], [N[0] - 1, C[1] + 1], [N[0] - 7, C[1] + 1]], HAIR, 5.95);
  // THE STRAND IN FRONT (owner, 2026-12-14: "her one strand in the front" never moved: it was part of the cowl stamp).
  // The pale lock that falls from the near side of her face over the cowl's front is its own poly now, joined to the
  // head stamp's strand pixels (its root), its tip swaying a beat behind the head (2 springs, up to 1.5 px at the tip).
  // Painted as the idle: pale I, h down its shaded right side. The cowl stamp under it is painted whole (far band).
  {
    const sp = chain(clip, "strand", (q) => q.N[0] + (q.p.sway || 0) * 1.3, 2, 500, 25, 1.5)(F.ph), [s0, s1] = sp;
    const hr = snapX(sh, N[0]), hv = N[1];
    sh.poly([[hr + 2.6, hv - 3], [hr + 6.6, hv - 3], [hr + 6.6 + s0, hv + 1.5], [hr + 6.8 + s1, hv + 4.8], [hr + 4.7 + s1, hv + 6.6], [hr + 2.4 + s1, hv + 4.8], [hr + 2.6 + s0, hv + 1.5]], { d: "h", b: "I", l: "I" }, 6.05, { body: "hair" });
  }
  sh.stamp(sh.L ? mouthedL((p.blink || 0) > 0.5 ? HEAD_BLINK_L : HEAD_L, Math.round(p.mouth || 0)) : mouthed((p.blink || 0) > 0.5 ? HEAD_BLINK : HEAD, Math.round(p.mouth || 0)), N[0], N[1], 7, { ax: 7, ay: 12 });
  // the thrust's streak: a trail of spell light from where the crystal was a beat ago
  if ((o.name === "attack" || o.name === "storm") && a > 0.3) {
    const t0 = tipOf(F.lag1), t1 = tipOf(sk), d = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]);
    if (d > 6) for (let i = 1; i < 5; i++) { const u = i / 6; sh.dot(t0[0] + (t1[0] - t0[0]) * u, t0[1] + (t1[1] - t0[1]) * u, i > 2 ? "x" : "z", 6.55); sh.dot(t0[0] + (t1[0] - t0[0]) * u + 0.5, t0[1] + (t1[1] - t0[1]) * u + 1, "z", 6.55); }
  }
  // the staff (under the head, so it never covers her face) and the fist round it
  const cpos = drawStaff(sh, hdN, a, 6.6, p.glow || 0, p.crackle || 0, Math.round(F.ph * 40), slide);
  // Chain Storm's bolt leaves the crystal for the foe ahead (and forks on to a second); Thunderclap's strikes the crystal
  // from the sky. Free-flying light: FX letters only.
  const seed = Math.round(F.ph * 97);
  if ((p.bolt || 0) > 0.05) {
    const end = [sh.L ? sh.ox - 1 : sh.w - sh.ox - 2, -30 + 4 * (1 - p.bolt)], pts = bolt(sh, [cpos[0] + 3, cpos[1]], end, p.bolt, seed, 6.58);
    if (p.bolt < 0.9 && p.bolt > 0.3) bolt(sh, pts[Math.floor(pts.length * 0.6)], [end[0] - 6, -8], p.bolt, seed + 5, 6.58);
  }
  // Thunderclap's ring: the clap runs out along the ground round her feet (front half over her, back half behind)
  if ((p.ring || 0) > 0.05 && p.ring < 0.999) {
    const fcx = (anN[0] + anF[0]) / 2 + 1, rx = 9 + 30 * p.ring, ry = 2.5 + 3 * p.ring, n = 28;
    const ch = p.ring < 0.45 ? "y" : p.ring < 0.75 ? "x" : "j";
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      if (p.ring > 0.75 && i % 3 === 2) continue;                      // breaking up as it spreads
      sh.line([fcx + Math.cos(a0) * rx, -ry - 0.6 + Math.sin(a0) * ry], [fcx + Math.cos(a1) * rx, -ry - 0.6 + Math.sin(a1) * ry], ch, Math.sin(a0 + 0.1) > 0 ? 8 : 0.5);
    }
  }
  if ((p.strike || 0) > 0.05) bolt(sh, [cpos[0] - 3, -sh.h + 1], [cpos[0], cpos[1] - 4], p.strike, seed + 11, 6.58);
  litBy(sh, cpos, p.glow || 0, p.crackle || 0, F.ph);
  sh.stamp(FIST, snapX(sh, hdN[0]), hdN[1], 7.5, { ax: 2, ay: 2 });
  if (skL) return skL;
  return ka > 0 || o.dl ? { ...skD, sF: sF2, eF: eF2, hdF: hdF2 } : sk;
};

// ---- toward us (s +1) and away (s -1): the side walk's skeleton, the body redrawn as the game's views do ----
const FOOT_F = ["aBBBa", "abBba", ".aaa."], FOOT_B = ["aBBba", "abbba", ".aaa."];
const drawView = (sh, F, s) => {
  const { sk, ph } = F, { p, P, C } = sk;
  // the staff is the game's NEAR arm; in this drawing it is on screen right toward us, screen left from behind: swap the slots
  const F2 = { ...F, sk: { ...sk, p: { ...p, aN: p.aF, aF: p.aN } } };
  const V = viewPose(F2, { ...BONES, shN: -5.5, shF: 5.5, hipN: -3, hipF: 3 }, s, { sway: 0.7, hipW: 3, shW: 5.5, footW: 3.2 });
  const by = Math.round(P[1]) - P[1], sx = V.sx, lagS = 0.7 * Math.sin((ph - 0.1) * Math.PI * 2), lagS2 = 0.7 * Math.sin((ph - 0.2) * Math.PI * 2);
  const [free, held] = V.arms, staffSide = held.side;
  const zz = (front, back) => (s > 0 ? front : back);
  // the staff carried upright at her side, the fist at the hip's height
  const fist = [sx + staffSide * 11, C[1] + 9 + by];
  const cpos = drawStaff(sh, fist, staffSide * 0.03, zz(6.6, 1), p.glow || 0, 0, 0);
  litBy(sh, cpos, p.glow || 0, 0, ph);
  sh.stamp(FIST, Math.round(sh.gx(fist[0])) - sh.ox, fist[1], zz(7.5, 5.4), { ax: 2, ay: 2 });
  // legs and boots, the forward one nearer
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = 2 + (l.fwd > 0 ? 0.3 : 0);
    sh.tube([l.hip, l.knee, l.foot], 2.1, { d: "b", b: "B", l: "B" }, z);
    sh.stamp(s > 0 ? FOOT_F : FOOT_B, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  }
  // the skirt: each side of the hem rides its own foot (the stepping side lifts, the forward side comes down the screen)
  const hemOf = (l) => [l.side * Math.max(9.5, Math.abs(l.foot[0] - sx * 0.5) + 6.5) + sx * 0.5, l.foot[1] - 1.5 - Math.min(2.5, l.lift * 0.6)];
  const Ls = V.legs.find((l) => l.side < 0), Rs = V.legs.find((l) => l.side > 0), hl = hemOf(Ls), hr = hemOf(Rs);
  const skirt = sh.poly([[sx - 4.5, P[1] - 2.5], [sx + 4.5, P[1] - 2.5], [(sx + 6 + hr[0]) / 2 + 0.5, (P[1] + hr[1]) / 2], [hr[0], hr[1]], [sx + 0.5 + lagS * 0.6, (hl[1] + hr[1]) / 2 + 0.3], [hl[0], hl[1]], [(sx - 6 + hl[0]) / 2 - 0.5, (P[1] + hl[1]) / 2]], ROBE, 3, RB);
  shadeRight(sh, skirt, Math.round(sh.gx(sx + 3)));
  hemBand(sh, skirt, Math.round(sh.gx(sx)));
  // folds in the robe's own tones, swinging with the hem (no navy line inside one garment)
  const hy0 = hl[1] * 0.5 + hr[1] * 0.5 - 2.8;
  sh.line([sx - 1.5, P[1] + 0.5], [sx - 3.5 + lagS * 1.5, hy0], "q", 3.1);
  sh.line([sx - 2.5, P[1] + 1.5], [sx - 5 + lagS * 1.5, hy0], "V", 3.1);
  sh.line([sx + 2.5, P[1] + 0.5], [sx + 4.5 + lagS * 1.5, hy0], "q", 3.1);
  // the bodice on C (the chest sways over the hips a beat behind)
  const cx = sx + lagS * 0.6;
  const up = sh.poly([[cx - 4.5, C[1] + 1], [cx + 4.5, C[1] + 1], [sx + 5, P[1] - 2.5], [sx - 4.5, P[1] - 2.5]], ROBE, 4, RB);
  shadeRight(sh, up, Math.round(sh.gx(sx + 2)));
  if (s > 0) { sh.line([cx + 0.5, C[1] + 3], [sx + 0.5, P[1] - 3.5], "q", 4.05); sh.stamp(BELT, sx - 1, P[1] + by, 4.5, { ax: 2, ay: 4 }); }
  else sh.stamp(["aaaaaaaaaa", "aPPpppppPa", "appppppppa", "aaaaaaaaaa"], sx - 0.5, P[1] + by, 4.5, { ax: 5, ay: 4 });
  // the arms: the free one swings, the staff arm bends to the fist
  // wide sleeves out of the bodice: the free one swings, the staff arm bends to the fist
  sleeve(sh, [free.sh[0] + lagS * 0.4, free.sh[1]], free.el, free.hd, 5, -lagS);
  sh.stamp(HAND, free.hd[0], free.hd[1] + 0.5, 5.1, { ax: 2, ay: 0 });
  const elb = [sx + staffSide * 9.5, (held.sh[1] + fist[1]) / 2 + 0.5];
  sleeve(sh, held.sh, elb, [fist[0] - staffSide * 1, fist[1] - 0.5], 5.2, -lagS);
  if (s > 0) {
    // toward us (owner note 2026-12-14: it flicked out to screen left only): the hair falls down her back on BOTH sides
    // of the neck, a lock showing past each shoulder (the far, screen-right one a tone darker), tapering to a split tip;
    // both tips sway together a beat behind, 1-1.5 px, the roots fixed on the head
    const hx = V.N[0], hy = V.N[1] + by, [, f1, f2, f3] = chain(SIDE.walk, "hairF", (q) => (q.p.sway || 0) * 1.6, 4, 400, 20, 1.5)(ph);
    const lock = (m, mat) => sh.poly([[hx + m * 5, hy - 7], [hx + m * 8.5, hy - 2], [hx + m * 11, hy + 2], [hx + m * 12 + f1 * 0.5, hy + 6], [hx + m * 11.8 + f2 * 0.8, hy + 10], [hx + m * 10.8 + f3, hy + 14], [hx + m * 9.7 + f3 * 0.9, hy + 12.4], [hx + m * 8.6 + f3 * 0.8, hy + 13.4], [hx + m * 6 + f2 * 0.3, hy + 8], [hx + m * 4.5, hy - 2]], mat, 1, { body: "hair" });
    lock(-1, HAIR); lock(0.95, { d: "h", b: "H", l: "H" });
    sh.line([hx - 10 + f1 * 0.5, hy + 3], [hx - 9.7 + f3 * 0.9, hy + 12], "H", 1.1);
    // the cowl rides with the HEAD's column (owner: it moved "too blocky" toward us: it swayed a pixel or two out of step
    // with the head and belt); same rows as the head and belt (C + by)
    sh.stamp(MANTLE_F, V.N[0], C[1] + by, 6, { ax: 9, ay: 2, ...MB });
    // the hair framing her face (owner: "her one strand in the front"): the two front locks run on from the head stamp's
    // framing hair 2-3 px down onto the collar, their tips swaying with the fall behind (up to about 1 px), roots on the head
    {
      const hr = Math.round(sh.gx(V.N[0])) - sh.ox;
      const flock = (x0, mat) => sh.poly([[hr + x0 - 0.4, hy - 3], [hr + x0 + 3.6, hy - 3], [hr + x0 + 3.6 + f1 * 0.4, hy], [hr + x0 + 3.4 + f2 * 0.7, hy + 1.6], [hr + x0 + 1.6 + f2 * 0.7, hy + 2.9], [hr + x0 - 0.2 + f2 * 0.7, hy + 1.6], [hr + x0 - 0.4 + f1 * 0.4, hy]], mat, 6.05, { body: "hair" });
      flock(-7, { d: "H", b: "I", l: "I" }); flock(2, { d: "h", b: "I", l: "I" });
    }
    sh.stamp(HEAD_FRONT, V.N[0], V.N[1] + by, 7, { ax: 7, ay: 12 });
  } else {
    // from behind (the BACK stack: staff lowest, arms over the robe, mantle, then the hair curtain, the head on top)
    // the cowl UNDER the hair (lead's review: her long hair falls whole over it from the tie down); the hood is broad so
    // its collar, folds and lower corners show either side of and below the hair
    sh.stamp(BMANTLE, cx, C[1] + by, 6.5, { ax: 8, ay: 2, ...MB });
    // the tie alone stays a stamp (BHAIR_TOP's first row, as the owner liked it); the hair below it is ONE poly on the chain
    sh.stamp(BHAIR_TOP.slice(0, 1), V.N[0], C[1] + by - 3, 7, { ax: 3, ay: 0 });
    // the hair below the tie (owner, 2026-12-14: "the walking away looks unchanged"): a FULL fall down her back over the
    // hood, widening from the tie to the shoulder blades and tapering to a two-lock tip; it swings side to side a beat
    // behind the walk's sway, the swing growing root 0 -> tip 1 (tip about +-3 px, alternating with the steps). Painted as
    // the idle: pale I body, H on the shaded right / underside, an H strand into the split, an h shade down the right lock.
    // (owner, 2026-12-14: "the top half of her hair doesnt move"): the WHOLE fall is one poly from under the tie, the
    // root fixed there, the shoulders taking about 1 px of the swing, growing to the tip's +-3 px
    const [g0, g1, g2, g3] = chain(SIDE.walk, "hairB", (q) => (q.p.sway || 0) * 2.6, 4, 300, 16, 3)(ph), nx = Math.round(sh.gx(V.N[0])) - sh.ox, ty = C[1] + by;
    sh.poly([[nx - 2.5, ty - 3.6], [nx + 3.5, ty - 3.6], [nx + 3.6 + g0 * 0.5, ty + 0.5], [nx + 4.6 + g1 * 0.55, ty + 5.5], [nx + 5.4 + g1 * 0.75, ty + 10], [nx + 5 + g2 * 0.85, ty + 14], [nx + 3.6 + g3, ty + 17.5], [nx + 2.6 + g3, ty + 20], [nx + 1.1 + g3 * 0.95, ty + 17.6], [nx - 0.6 + g3, ty + 19.4], [nx - 2.6 + g2 * 0.85, ty + 16], [nx - 4.2 + g1 * 0.7, ty + 11], [nx - 4.2 + g1 * 0.55, ty + 6.5], [nx - 3.4 + g0 * 0.5, ty + 1.5]], HAIR, 6.9, { body: "hair" });
    sh.line([nx + 0.5, ty - 2], [nx + 0.5 + g1 * 0.5, ty + 6], "H", 6.95);
    sh.line([nx + 0.5 + g1 * 0.5, ty + 6], [nx + 1.1 + g3 * 0.95, ty + 17], "H", 6.95);
    sh.line([nx + 1.5, ty - 2], [nx + 2.4 + g0 * 0.5, ty + 3], "H", 6.95);
    sh.line([nx - 2 + g0 * 0.5, ty + 4], [nx - 1.6 + g2 * 0.85, ty + 14], "H", 6.95);
    sh.line([nx + 2.5 + g0 * 0.5, ty + 1], [nx + 3.4 + g1 * 0.7, ty + 9], "h", 6.95);
    sh.line([nx + 3.4 + g1 * 0.7, ty + 9], [nx + 2.8 + g2 * 0.9, ty + 15], "h", 6.95);
    sh.stamp(BHEAD, V.N[0], V.N[1] + by, 8, { ax: 7, ay: 12 });
  }
  return V;
};

// THE FREE ARM IN THE CASTS (owner: "that right arm in attack breaks dramatically ... It can stay down or maybe raise it
// up slightly, but it doesnt need to grab the staff", also thunderclap and chain storm): it never reaches across to the
// staff. It hangs at her side, draws back a touch while the light gathers, lifts LOW and forward with an open hand at the
// strike (never above about chest height: aF under 0.7, so it stays a short sleeve beside her, behind the cowl's front),
// then settles. Only the arm's own keys (aF, palm); the staff arm, trunk, head, staff, light and timing are untouched.
const freeArm = (keys) => (ph) => { const q = R.sampleKeys(keys.map(([t, a, palm = 0, e = "io"]) => ({ t, e, p: { aF: a, palm } })), ph); return { aF: q.aF, palm: q.palm }; };
const FREE_ATTACK = freeArm([[0, [0.1, 0.9, 0]], [0.3, [0.0, 0.9, 0]], [0.5, [-0.12, 0.9, 0]], [0.6, [0.55, 0.86, 0], 1, "in3"], [0.74, [0.62, 0.86, 0], 1, "out"], [0.88, [0.25, 0.9, 0], 0], [1, [0.1, 0.9, 0]]]);
const FREE_STORM = freeArm([[0, [0.1, 0.9, 0]], [0.1, [0.0, 0.9, 0]], [0.46, [-0.22, 0.9, 0]], [0.56, [0.55, 0.86, 0], 1, "in3"], [0.66, [0.64, 0.86, 0], 1, "out"], [0.8, [0.35, 0.88, 0], 1], [0.91, [0.12, 0.9, 0], 0], [1, [0.1, 0.9, 0]]]);
const FREE_THUNDER = freeArm([[0, [0.1, 0.9, 0]], [0.12, [-0.05, 0.9, 0]], [0.38, [0.35, 0.88, 0], 1, "over"], [0.5, [0.42, 0.88, 0], 1], [0.6, [0.62, 0.86, 0], 1, "in3"], [0.7, [0.5, 0.87, 0], 1, "out"], [0.8, [0.4, 0.88, 0], 1], [0.88, [0.2, 0.9, 0], 0], [1, [0.1, 0.9, 0]]]);

// ---- the game's clips, scaled ----
export const SIDE = {
  walk: { ...GAME.walk, pose: (ph) => straightWalk(spread(GAME.walk.pose(ph)), BONES) },

  // Fable's fix: at the thrust she raises the fist (up to +0.35 on the staff arm, weighted by the lunge's lean), so the
  // staff points from the chest instead of levelling at the hip; the ready frames (lean 0) are the game's exactly
  // Second pass, the accents (the game's keys and timing kept): the GATHER leans the chest back and lifts the head while
  // the light builds (ph 0.05-0.56), the DRIVE throws chest and head forward with the lunge, and the settle comes back.
  attack: { ...GAME.attack, pose: (ph) => {
    const g = GAME.attack.pose(ph), k = R.clamp((g.lean || 0) / 0.24, 0, 1), gath = ph > 0.05 && ph < 0.56 ? Math.sin(Math.PI * (ph - 0.05) / 0.51) : 0;
    return spread({ ...g, ...FREE_ATTACK(ph), aN: [g.aN[0] + 0.35 * k, g.aN[1], g.aN[2]], lean: (g.lean || 0) - 0.2 * gath + 0.06 * k, hy: (g.hy || 0) - 0.9 * gath, hx: (g.hx || 0) - 0.8 * gath + 1.6 * k }, 2.5);
  } },

  // IDLE: the game's own (8 frames, 2 s): a breath (rise), the crystal's light breathing a beat behind (glow), the hair
  // swaying with it, a blink. Standing in the ready's stance.
  idle: { ...GAME.idle, pose: (ph) => spread(GAME.idle.pose(ph), 2.5) },

  // CHAIN STORM (keyed; the game has no pose for it): a big cast, ONE-handed now (owner: the free arm never grabs the
  // staff; its keys below are overridden by FREE_STORM). Anticipation: she winds the other way, the
  // free hand closing on the shaft, the staff drawn back over her shoulder, chest back, head back, the light gathering
  // to a crackle; the drive (in3): a lunge, both hands thrust the staff at the foe and the bolt leaves the crystal (it
  // forks on to a second foe as it breaks up); overshoot (out) a touch further; recoil; settle to the ready.
  storm: { n: 14, ms: 1200, loop: false, lag: 0.07, w: 96, pose: (ph) => spread({ ...R.sampleKeys([
    { t: 0, p: { ...READY_G, slide: 0 } },
    { t: 0.1, e: "io", p: { ...READY_G, slide: 2, rx: -0.3, drop: 0.3, lean: -0.035, twist: -0.1, hy: -0.2, aN: [0.85, 0.72, 0], wrist: 0.1, aF: [0.7, 0.8, 0], grip2: 0.7, glow: 0.5, fN: [-2.2, 0], fF: [2.2, 0] } },
    { t: 0.3, e: "out", p: { ...READY_G, slide: 5, rx: -1.0, drop: 0.7, lean: -0.12, twist: -0.3, hx: -0.7, hy: -0.8, aN: [0.72, 0.6, 0], wrist: 0.25, aF: [0.9, 0.8, 0], grip2: 1, glow: 1.0, crackle: 0.6, fN: [-2.4, 0], fF: [2.2, 0] } },
    { t: 0.46, e: "io", p: { ...READY_G, slide: 6, rx: -1.1, drop: 0.8, lean: -0.14, twist: -0.35, hx: -0.8, hy: -0.9, aN: [0.68, 0.58, 0], wrist: 0.28, aF: [0.9, 0.8, 0], grip2: 1, glow: 1.4, crackle: 1, fN: [-2.4, 0], fF: [2.2, 0] } },
    { t: 0.56, e: "in3", p: { ...READY_G, slide: 12, rx: 2.0, drop: 1.1, lean: 0.22, twist: 0.7, hx: 0.6, hy: 0.2, aN: [0.95, 1, 0], aF: [1.1, 1, 0], grip2: 1, glow: 1.8, crackle: 1, bolt: 1, fN: [-2.8, 0], fF: [5, 0] } },
    { t: 0.66, e: "out", p: { ...READY_G, slide: 12, rx: 2.5, drop: 1.3, lean: 0.27, twist: 0.8, hx: 0.8, hy: 0.3, aN: [0.85, 1, 0], aF: [1.1, 1, 0], grip2: 1, glow: 1.4, crackle: 0.7, bolt: 0.75, fN: [-2.8, 0], fF: [5, 0] } },
    { t: 0.8, e: "io", p: { ...READY_G, slide: 6, rx: 1.4, drop: 0.8, lean: 0.1, twist: 0.4, hx: 0.3, aN: [0.9, 0.95, 0], aF: [0.8, 0.9, 0], grip2: 0.4, glow: 0.8, crackle: 0.2, bolt: 0.35, fN: [-2.6, 0], fF: [4, 0] } },
    { t: 0.91, e: "io", p: { ...READY_G, slide: 1, rx: 0.1, drop: 0.2, lean: -0.015, aN: [0.95, 0.86, 0], glow: 0.3, fN: [-1.9, 0], fF: [2.3, 0] } },
    { t: 1, e: "io", p: { ...READY_G, slide: 0 } },
  ], ph), grip2: 0, ...FREE_STORM(ph), bolt: ph < 0.53 ? 0 : ph < 0.66 ? 1 : ph < 0.74 ? 0.75 : ph < 0.86 ? 0.35 : 0 }, 2.5) },

  // THUNDERCLAP: the game's `sky` (raise, hold, crackle, hold) made 14 frames. Anticipation: she sinks and dips the staff;
  // the raise (the arm straightens, its elbow changes fold only while straight, then lifts overhead, the wrist keeping
  // the staff upright; overshoot); the hold as the light builds; the strike: the sky's bolt hits the crystal, the light
  // floods her; the hold; the staff comes down and settles to the ready.
  thunder: { n: 14, ms: 1300, loop: false, lag: 0.06, h: 88, w: 100, ox: 46, pose: (ph) => spread({ ...R.sampleKeys([
    { t: 0, p: READY_G },
    { t: 0.12, e: "io", p: { ...READY_G, drop: 0.8, lean: 0.06, hy: 0.5, twist: 0.1, aN: [0.75, 0.8, 0], aF: [0.3, 0.8, 0], glow: 0.4 } },
    { t: 0.26, e: "in", p: { ...READY_G, drop: 0.1, rise: 0.5, lean: -0.02, hy: -0.2, aN: [1.6, 1.02, 0], aF: [1.1, 0.9, 0], glow: 0.7 } },
    { t: 0.27, e: "lin", p: { ...READY_G, drop: 0.05, rise: 0.55, lean: -0.022, hy: -0.25, aN: [1.65, 1.02, 1], aF: [1.15, 0.9, 0], glow: 0.72 } },
    { t: 0.38, e: "over", p: { ...READY_G, rise: 1.2, lean: -0.06, hy: -0.8, hx: -0.3, twist: -0.15, aN: [2.72, 0.86, 1], wrist: 0.35, aF: [1.7, 0.88, 0], palm: 1, glow: 1.0, crackle: 0.5 } },
    { t: 0.5, e: "io", p: { ...READY_G, rise: 1.0, lean: -0.05, hy: -0.7, hx: -0.3, twist: -0.12, aN: [2.66, 0.87, 1], wrist: 0.35, aF: [1.6, 0.9, 0], palm: 1, glow: 1.3, crackle: 1 } },
    { t: 0.6, e: "in3", p: { ...READY_G, rise: 0.8, drop: 0.3, lean: -0.04, hy: -0.5, hx: -0.2, twist: -0.1, aN: [2.62, 0.88, 1], wrist: 0.35, aF: [1.8, 0.85, 0], palm: 1, glow: 1.8, crackle: 1, strike: 1 } },
    { t: 0.7, e: "out", p: { ...READY_G, rise: 1.0, lean: -0.05, hy: -0.6, hx: -0.3, twist: -0.12, aN: [2.66, 0.87, 1], wrist: 0.35, aF: [1.65, 0.88, 0], palm: 1, glow: 1.4, crackle: 0.8, strike: 0.4 } },
    { t: 0.8, e: "io", p: { ...READY_G, rise: 0.9, lean: -0.04, hy: -0.5, aN: [2.62, 0.88, 1], wrist: 0.35, aF: [1.5, 0.9, 0], palm: 1, glow: 1.1, crackle: 0.4 } },
    { t: 0.87, e: "in", p: { ...READY_G, rise: 0.4, lean: -0.01, hy: -0.1, aN: [1.65, 1.02, 1], aF: [1.0, 0.9, 0], glow: 0.6 } },
    { t: 0.88, e: "lin", p: { ...READY_G, rise: 0.38, lean: -0.01, hy: -0.1, aN: [1.6, 1.02, 0], aF: [0.95, 0.9, 0], glow: 0.58 } },
    { t: 0.95, e: "out", p: { ...READY_G, drop: 0.4, lean: 0.02, hy: 0.2, aN: [0.85, 0.84, 0], aF: [0.2, 0.88, 0], glow: 0.3 } },
    { t: 1, e: "io", p: READY_G },
  ], ph), ...FREE_THUNDER(ph), ring: ph < 0.58 ? 0 : R.clamp((ph - 0.58) / 0.3, 0.12, 1) }, 2.5) },
};
export { spread, READY_G, K };
const out = {}; export const PROBLEMS = [];
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 44, h: H, ox: 21, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const b = bake({ w: clip.w || W, h: clip.h || H + 8, ox: clip.ox || OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => drawSide(sh, F, { name, clip }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
// FACING LEFT: every side clip drawn again on an LSheet (same skeleton, frames, ms; the anchor `ox` is the left
// drawing's own feet column, recorded under the clip's own name for scripts/build-hero-sheets.mjs)
const bakeL = ({ w, h, ox, clip, name, draw }) => {
  const oxL = w - 1 - ox, frames = [], problems = [], sks = []; let ground = h;
  for (let f = 0; f < clip.n; f++) {
    const F = R.frameAt(clip, f, BONES), sh = new LSheet(w, h, oxL), sk2 = draw(sh, F, f) || F.sk;
    for (const b of checkSide(sk2, BONES)) problems.push(`${name} frame ${f}: ${b}`);
    frames.push(sh.rows()); sks.push(F.sk); ground = sh.gy(0) + 0.5;
  }
  BAKED.push({ name, bones: BONES, side: true, sks, w, h, ox: oxL, ground });
  return { ms: clip.ms, frames, problems };
};
for (const [name, clip] of Object.entries(SIDE)) {
  const b = bakeL({ w: clip.w || W, h: clip.h || H + 8, ox: clip.ox || OX, clip, name: name + "L", draw: (sh, F) => drawSide(sh, F, { name, clip }) });
  out[name + "L"] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = { idle: out.idle, walk: out.walk, front: out.front, back: out.back, attack: out.attack, storm: out.storm, thunder: out.thunder,
  idleL: out.idleL, walkL: out.walkL, attackL: out.attackL, stormL: out.stormL, thunderL: out.thunderL };
