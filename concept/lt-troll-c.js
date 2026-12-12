// ============ CONCEPT: the Troll Warlord, option C, "the old mossback" ============
// (art/briefs/lieutenants-r1.md; a whole copy of src/render/pix/fig-troll.js, redrawn.)
// An ancient troll a quarter taller than his kin: greyer skin, a thatch of moss and lichen over the hump of his
// back and both shoulders (hanging strands, a bracket fungus or two), a crest of stag antlers lashed to his brow,
// two long tusks curving up past his nose, lank white hair and a wisp of beard, old claw scars across the belly
// and one through the near eye. The chief's man: the antlers echo the dragon's horns, he wears an apron of the
// dragon's shed red scales and a string of its fangs. His club is a young oak torn up roots and all: he holds
// the trunk and strikes with the root ball, the last leaves still on the twigs behind his fist.
// Clips: idle, walk (the oak dragged behind him), attack (the two-handed smash), special (the GROUND SLAM: the
// oak hoisted straight overhead on his toes, held, driven down on the road; a dust ring, clods, cracks).
// The figure is posed on the troll's own skeleton and drawn in its units; every shape goes through `big(px)`,
// which lays it SC times larger at the pixel grid. The head is a new, larger hand-pixelled stamp.
import { mat, flat } from "../src/render/pix/pix.js";
import { walkPose, sampleKeys, HUMAN, scaled, ik } from "../src/render/pix/rig.js";

const SKIN = mat("#73815e"), BELLY = mat("#8c9670"), HIDE = mat("#5a4a3a"), HIDE_D = mat("#40342a"), HAIR = mat("#bcb8a2"), BEARD = mat("#d2cebc");
const MOSS = mat("#5c8032"), MOSS_L = mat("#86a83e"), MOSS_D = mat("#3f5e2a"), LICHEN = mat("#c6cc98"), RUST = mat("#c8883a"), FUNGUS = mat("#dcc9a0");
const WOOD = mat("#6e5234"), BARK = mat("#54402a"), ROOT = mat("#5e4630"), CUT = mat("#b09460"), EARTH = mat("#4a3524"), LEAF = mat("#4f8a3a"), LEAF_L = mat("#7fae42"), LEAF_A = mat("#b8923a");
const BONE = mat("#ece0c4"), HORN = mat("#e8dfc6"), HORNF = mat("#b0a080"), NAIL = mat("#c8c2a0"), SCAR = mat("#a8a684");
const DRAGON = mat("#b4463a"), DRAGON_D = mat("#6c2630");
const NOSE = mat("#96865e"), EYE = flat("#e8c14a"), GLINT = flat("#fff0a0"), MOUTH = flat("#2c1a22");
const SMEAR1 = flat("#f4f0dc", { emis: true, line: "#c8c4a8" }), SMEAR2 = flat("#c8c8a0", { emis: true, line: "#a0a080" });
const CLOD = flat("#5a4028"), TURF = flat("#4f8a3a"), DUST = flat("#d8ccac", { line: "#b0a484" }), DUST2 = flat("#b8aa88", { line: "#988c6c" }), CRACK = flat("#4a3a2a");

// The head, facing +x, a quarter turned, 21 x 24: lank white hair (H) over a low skull, one slab of brow (B) with
// an old scar (S) cut down through the near eye, small yellow eyes (Y), the great drooping nose (N, shine L, the
// nostrils n), the jaw jutting past the lip, two LONG tusks (T, their shade t) curving up from it to beside the
// nose, a wisp of white beard (W) under the chin.
const HEAD = [
  ".......HHHHHHH.......",
  ".....HHHHHHHHHHH.....",
  "....HHHGGGGGGGGGG....",
  "...HHHGGGGGGGGGGGG...",
  "..HHHGGGGGGGGGGGGGG..",
  "..HHGGGGSGGGGGGGGGGGG",
  ".HHHGBBBBSBBBGGGBBBBB",
  ".HHHGgBBBBBBBGGBBBBB.",
  ".HHGGgbYYSGGGmmmBYYG.",
  ".HHGGGgbYYGGNNNNNYYG.",
  ".HhGGGGGGSGNNNLLNNmG.",
  ".HhGGGGGGTGNNNNNNNmmT",
  ".HhGGGGGTTgNNNNNNNmTT",
  ".HhGGGGGTTGgnmmmmnTT.",
  "..hGGGGTTtGGXXXXXGTTt",
  "..hGGGGTTtGGXXXXXGTTt",
  "..gGGGGTTtlllllllTTtG",
  "..gGGGGGGGGGGGGGGGGGG",
  "...gGGGGGGGGGGGGGGGg.",
  "....ggWWWWWWWWWWgg...",
  "......WWWWwWWWWW.....",
  ".......WWwWWwWW......",
  "........WwWWwW.......",
  ".........WwW.........",
];
const swap = (rows, map) => rows.map((r, i) => map[i] ?? r);
const BLINK = swap(HEAD, { 8: ".HHGGgGGGSGGGmmmGGGG.", 9: ".HHGGGgBBBGGNNNNNBBG." });
// the bellow: the jaw dropped between the tusks, the eyes flaring
const ROAR = swap(HEAD, { 8: ".HHGGgbYYSGGGmmmBYYG.", 9: ".HHGGGgbYEGGNNNNNYEG.", 14: "..hGGGGTTtXXXXXXXXTTt", 15: "..hGGGGTTtXXXXXXXXTTt", 16: "..gGGGGTTtXXXXXXXXTTt", 17: "..gGGGGGGGlllllllGGGG" });
for (const rows of [HEAD, BLINK, ROAR]) for (const r of rows) if (r.length !== 21) throw new Error("head row " + r);
const LEG = {
  G: { m: SKIN }, g: { m: SKIN, bias: -1 }, B: { m: SKIN, fix: 0 }, b: { m: SKIN, fix: 0 }, Y: { m: EYE }, E: { m: GLINT },
  N: { m: NOSE, fix: 3 }, L: { m: NOSE, fix: 4 }, m: { m: NOSE, fix: 2 }, n: { m: NOSE, fix: 0 }, l: { m: SKIN, fix: 3 }, T: { m: BONE, fix: 4 }, t: { m: BONE, fix: 2 }, X: { m: MOUTH },
  H: { m: HAIR }, h: { m: HAIR, bias: -1 }, W: { m: BEARD, fix: 3 }, w: { m: BEARD, fix: 1 }, S: { m: SCAR, fix: 4 },
};

// ---- the scale: a quarter taller than the troll ----
const SC = 1.25;
const big = (px) => {
  const P = (p) => [p[0] * SC, p[1] * SC], w = (o = {}) => (o.weld || o.weldRoot ? { ...o, weld: o.weld && o.weld * SC, weldRoot: o.weldRoot && o.weldRoot * SC } : o);
  return {
    raw: px,
    get _pid() { return px._pid; },
    part() { px.part(); return this; }, body(i) { return px.body(i); }, tag(n) { px.tag(n); return this; },
    capsule(ax, ay, ra, bx, by, rb, m, z, o = {}) { px.capsule(ax * SC, ay * SC, ra * SC, bx * SC, by * SC, rb * SC, m, z, w(o)); return this; },
    limb(pts, r, m, z, o = {}) { px.limb(pts.map(P), Array.isArray(r) ? r.map((v) => v * SC) : r * SC, m, z, w(o)); return this; },
    ellipse(cx, cy, rx, ry, m, z, o = {}) { px.ellipse(cx * SC, cy * SC, rx * SC, ry * SC, m, z, w(o)); return this; },
    poly(pts, m, z, o = {}) { px.poly(pts.map(P), m, z, o); return this; },
    rect(x, y, ww, h, m, z, o = {}) { px.poly([[x, y], [x + ww, y], [x + ww, y + h], [x, y + h]].map(P), m, z, o); return this; },
    dot(x, y, m, z, o = {}) { px.dot(x * SC, y * SC, m, z, o); return this; },
    toneLine(ax, ay, bx, by, d, pid) { px.toneLine(ax * SC, ay * SC, bx * SC, by * SC, d, pid); return this; },
  };
};

@@BODY@@
// the smash: one crescent behind the club's head on its one fast frame, then the ground it broke
const T0 = 8 / 15, HIT = 9 / 15;       // the last held frame, and the frame the club lands on (of 16)
export const fx = (px, F, info, clip) => {
  if (clip !== "attack") return;
  const { ph } = F;
  if (ph > HIT - 0.01 && ph < HIT + 0.02) {
    // the last half of the club's fall (the pose eases in on a cube, so even steps of travel are cube roots of time)
    const pts = [], n = 10;
    for (let i = 0; i <= n; i++) {
      const prog = 1 - 0.42 * (i / n), K = clubOf(F.at(T0 + (HIT - T0) * Math.cbrt(prog)));
      pts.push([K(CL + 5.6, 0), K(CL - 15, 0)]);
    }
    for (let i = 0; i + 1 < pts.length; i++) {
      const t = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
      px.poly([pts[i][0], pts[i + 1][0], mix(pts[i + 1][1], pts[i + 1][0], t1 ** 1.3), mix(pts[i][1], pts[i][0], t ** 1.3)], t < 0.4 ? SMEAR1 : SMEAR2, 20 - t, { noLine: true });
    }
  }
  if (ph >= HIT - 0.005 && ph < HIT + 0.3) {
    const t = (ph - HIT) / 0.3, K = clubOf(F.at(HIT)), [x, y0] = K(CL + 2, 0), y = Math.min(-1, y0 + 4);
    // clods and turf thrown up and out
    for (let i = 0; i < 9; i++) {
      const dir = (i - 4) * 0.36 + 0.1, sp = 7 + ((i * 37) % 5) * 2.2;
      const cx = x + Math.sin(dir) * sp * t * 1.3, cy = Math.min(0, y - Math.cos(dir) * sp * t * 2.6 + 26 * t * t);
      if (i % 3 === 0) px.rect(cx, cy, 2, 2, CLOD, 20, {}); else px.dot(cx, cy, i % 3 === 1 ? CLOD : TURF, 20, { noLine: i % 2 === 0 });
    }
    // a low puff of dust rolling out along the ground, thinning as it goes
    if (t < 0.8) {
      const r = 2.4 + 3 * Math.sqrt(t), fade = t > 0.45;
      for (const [s, k] of [[-1, 1], [1, 1], [-1, 0.5], [1, 0.5]]) {
        const dx = s * (3 + 10 * Math.sqrt(t)) * k, rr = r * (k < 1 ? 0.8 : 1) * (fade ? 0.7 : 1);
        px.ellipse(x + dx, -1.2 - rr * 0.4 - t * 3 * k, rr * 1.5, rr * 0.75, k < 1 || fade ? DUST2 : DUST, 19.5 + k, { noLine: true });
      }
    }
  }
};

@@CLIPS@@
