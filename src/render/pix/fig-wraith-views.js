// ============ FIGURES: the WRAITH (and, through `makeViews`, the BARROW WIGHT), FRONT and BACK ============
// The Hollow Court's hooded spirit of fig-wraith.js, flying at us (FRONT) and away from us (BACK). A flier with no
// feet: it hovers HOVER over its ground point; `walk` / `idle` ARE the drift, so both views play the SIDE's own clips
// (same n, ms and pose, read as `F.sk.p`: the bob `by`, the sway `ph`, the stream, the reach).
//   FRONT: the deep hood at us, the dark inside it holding BOTH eyes (the far one a pixel off), the shroud hanging
//          in a wedge below it with its rents and the rusted chain across the chest, a second ragged cloth behind
//          it showing past both sides, both clawed hands reaching toward us (the near one a little lower), wisps
//          for a hem.
//   BACK: the hood's back (a seam down it, a rent), the shroud streaming toward us over the body in tatters,
//         the rusted chain down the back, the wisps longer; no eyes. The arms reach AWAY from us, so they are
//         drawn BEHIND the cloth (low z: in BACK higher z is nearer us) and only the claws show past its edges.
// The WIGHT (variant "wight": a third bigger, barrow-dark, blue eyes, bronze weed, the circlet) is the same drawer
// run through a scaling surface, as the side does. `fx` is the side's glow again: a pulse at the eyes (FRONT) and
// motes off the hem. Sun upper left, drawn unmirrored.
import { mat, flat } from "./pix.js";
import { HUMAN } from "./rig.js";
import { CLIPS as SIDE, BOX as SIDE_BOX } from "./fig-wraith.js";

const SHR = mat("#4e6278", { contrast: 1.05 }), SHR2 = mat("#43614c");
const HANDM = mat("#b4c6c8"), CHAIN = mat("#5e6662", { contrast: 1.2 }), RUSTM = mat("#7a5a40"), BONE = mat("#d8d4c0");
const VOID = flat("#0c0a14"), EYE = flat("#7ce0b8", { emis: true });
const GL = flat("#7ce0b8", { emis: true, line: "#2f8a72" }), GL_D = flat("#3a9c86", { emis: true, line: "#1f5a52" });
const WSHR = mat("#42506a", { contrast: 1.05 }), WSHR2 = mat("#4e4630"), WHAND = mat("#a8b4bc"), WCROWN = mat("#c09a48", { contrast: 1.15 }), WWEED = mat("#6e6034");
const WEYE = flat("#9cd4ff", { emis: true });
const WGL = flat("#8cc8ff", { emis: true, line: "#3a6aa8" }), WGL_D = flat("#4a86c8", { emis: true, line: "#24467a" });
const SC = 1.33, HOVER = 17;

// ---- the hoods, 11 x 11 (wraith) and 14 x 14 (wight). H cloth, h shade, K the lit lip, I the dark inside,
// e an eye socket, E an eye, R the circlet. The far eye (right of the screen) sits a pixel off the near one.
const FRONT_HOOD = [
  "...HHHHH...",
  "..HHHHHHH..",
  ".HHHHHHHHH.",
  ".HHKKKKKHh.",
  "HHKIIIIIIHh",
  "HHKeEIeEKHh",
  "HHKeEIIeEHh",
  "hHKIIIIIIKH",
  "hHHKIIIIKHh",
  ".hHHKKKKHh.",
  "..hhHHHHh..",
];
const FRONT_WHOOD = [
  "..R..R..R..R..",
  "..RRRRRRRRRR..",
  "..RRRRRRRRRR..",
  ".HHHHHHHHHHHH.",
  "HHHKKKKKKKKHHh",
  "HHKIIIIIIIIKHh",
  "HHKeEIIIIEeIKH",
  "HHKeEIIIIeEIKH",
  "hHKIIIIIIIIKHh",
  "hHHKIIIIIIKHHh",
  "hhHHKIIIIKHHhh",
  ".hHHHKKKKHHHh.",
  "..hhHHHHHHhh..",
  "...hhhHHhhh...",
];
// the back of the hood: no face, a seam (S) down the middle, one rent (I)
const BACK_HOOD = [
  "...HHHHH...",
  "..HHHHHHH..",
  ".KHHHHSHHHh",
  ".KHHHHSHHHh",
  "KHHHHHSHHhh",
  "KHHHHHSIHhh",
  "KHHHHHSIHhh",
  "HHHHHHSHHhh",
  "HHHHHHSHHhh",
  ".HHHHHSHhh.",
  "..hhHHSHh..",
];
const BACK_WHOOD = [
  "..R..R..R..R..",
  "..RRRRRRRRRR..",
  "..RRRRRRRRRR..",
  ".HHHHHHSHHHHh.",
  "KHHHHHHSHHHHhh",
  "KHHHHHHSHHHHhh",
  "KHHHHHHSHHHhhh",
  "KHHHHHHSIHHhhh",
  "HHHHHHHSIHHhhh",
  "HHHHHHHSHHHhhh",
  "HHHHHHHSHHHhhh",
  ".HHHHHHSHHHhh.",
  "..hHHHHSHHhh..",
  "...hhHHSHhh...",
];

// a drawing surface that scales every coordinate and radius by k (the wight is the wraith a third bigger)
const big = (px, k) => ({
  part: () => px.part(),
  capsule: (ax, ay, ra, bx, by, rb, m, z, o) => px.capsule(ax * k, ay * k, ra * k, bx * k, by * k, rb * k, m, z, o),
  poly: (pts, m, z, o) => px.poly(pts.map(([x, y]) => [x * k, y * k]), m, z, o),
  line: (ax, ay, bx, by, m, z, o) => px.line(ax * k, ay * k, bx * k, by * k, m, z, o),
  dot: (x, y, m, z, o) => px.dot(x * k, y * k, m, z, o),
});

export const BOX = { w: 64, h: 58, ox: 32, oy: 44 };
export const WBOX = { w: 88, h: 78, ox: 44, oy: 60 };

const make = (s, W) => (px0, F) => {
  const front = s > 0, p = F.sk.p, ph = p.ph || 0, ph6 = ph * 6.283, str = p.stream || 0;
  const sx = Math.round(Math.sin(ph6 + 0.8) * 1.0);                     // the body sways a pixel
  const shifted = { part: () => px0.part(), capsule: (ax, ay, ra, bx, by, rb, m, z, o) => px0.capsule(ax + sx, ay, ra, bx + sx, by, rb, m, z, o), poly: (pts, m, z, o) => px0.poly(pts.map(([x, y]) => [x + sx, y]), m, z, o), line: (ax, ay, bx, by, m, z, o) => px0.line(ax + sx, ay, bx + sx, by, m, z, o), dot: (x, y, m, z, o) => px0.dot(x + sx, y, m, z, o) };
  const px = W ? big(shifted, SC) : shifted;
  const ph1 = (F.lag1.p.ph || 0) * 6.283, ph2 = (F.lag2.p.ph || 0) * 6.283;    // the tatters trail the body, a beat apart
  const m = W ? WSHR : SHR, m2 = W ? WSHR2 : SHR2, HAND = W ? WHAND : HANDM, wd = W ? WWEED : m2;
  const B = [0, Math.round(-HOVER + (p.by || 0))];
  const reach = p.reach || 0, rf = p.rf || 0;
  // tatters: tapering strips that hang from (x, y), each its own length, swinging on a lagged phase (src 1 or 2)
  const tatters = (list, z, mm = m) => list.forEach(({ x, y, L, w = 2.9, src = 1, dx = 0 }, i) => {
    const swing = Math.sin((src === 1 ? ph1 : ph2) + i * 1.9) * (1.2 + str * 0.25) * (L / 12 + 0.4);
    const at = (t) => [x + dx * L * t + swing * t * t, y + L * t * 0.95];
    px.part();
    let prev = at(0), pw = w;
    for (let st = 1; st <= 10; st++) {
      const t = st / 10, c = at(t), ww = w * (1 - t) + 0.6;
      if (t <= 0.8) px.capsule(prev[0], prev[1], pw, c[0], c[1], ww, mm, z, { floor: 1 });
      else {
        const n = Math.ceil(L * 0.2);
        for (let k = 0; k <= n; k++) {
          const q = at(t - 0.1 + (0.1 * k) / n);
          for (let ox = -Math.floor(ww + 0.5); ox <= Math.floor(ww); ox++) {
            const X = Math.floor(q[0] + ox), Y = Math.floor(q[1]);
            if (((X + Y) & 1) === 0 || t < 0.65) px.dot(X, Y, mm, z, { noLine: true, bias: 1, fix: 2 });
          }
        }
      }
      prev = c; pw = ww;
    }
  });
  // weed: thin strands of uneven length hung from the shoulders, the arms and the shroud
  const strand = (x, y, L, z, src = 1) => {
    px.part();
    for (let j = 0; j < L; j++) if (j < L - 2 || j % 2 === 0) px.dot(x + Math.sin(j * 0.8 + (src === 1 ? ph1 : ph2)) * 0.6, y + j, wd, z, { noLine: j > 1 });
  };
  const hood = (rows, X, Y, ax, ay, ball) => {
    const lg = { H: { m }, h: { m, bias: -1 }, K: { m, bias: 1 }, I: { m: VOID }, e: { m: VOID }, E: { m: W ? WEYE : EYE }, S: { m, bias: -2 }, R: { m: WCROWN, fix: 2 } };
    px0.part();
    px0.stamp(rows, X + (W ? Math.round(sx * SC) : sx), Y, lg, front ? 5 : 6, { ax, ay, ball, cast: 1 });
  };
  const hx = 0, hy = Math.round(B[1] - 9);
  if (front) {
    // ---- the ragged cloth behind, tapering too, its tatters wider than the body
    px.part();
    px.poly([[-8.2, B[1] - 4], [8.2, B[1] - 4], [6.4, B[1] + 4], [4.6, B[1] + 7], [-4.6, B[1] + 7], [-6.6, B[1] + 4]], m2, 1, { round: 0.7, floor: 1 });
    tatters([{ x: -7, y: B[1] + 1, L: 12, w: 2, src: 2, dx: -0.12 }, { x: 7, y: B[1] + 1, L: 9, w: 2, src: 1, dx: 0.12 }, { x: -5, y: B[1] + 5, L: 15, w: 2.2, src: 1, dx: -0.06 }, { x: 5.4, y: B[1] + 5, L: 14, w: 2.2, src: 2, dx: 0.06 }], 1.1, m2);
    // ---- the shroud: broad at the shoulders, narrowing as it falls, then tatters of every length
    px.part();
    px.poly([[-6, B[1] - 8], [6, B[1] - 8], [6.2, B[1] - 2], [4.6, B[1] + 3], [3.6, B[1] + 8], [-3.6, B[1] + 8], [-4.8, B[1] + 3], [-6.2, B[1] - 2]], m, 2, { round: 0.75, floor: 1 });
    tatters([
      { x: -4.2, y: B[1] + 4, L: 11, src: 1, dx: -0.1 }, { x: -2.4, y: B[1] + 5, L: 17, src: 2 }, { x: -0.6, y: B[1] + 5, L: 9, src: 1 },
      { x: 1.2, y: B[1] + 5, L: 19, w: 2.6, src: 2 }, { x: 3, y: B[1] + 5, L: 12, src: 1 }, { x: 4.4, y: B[1] + 4, L: 7, src: 2, dx: 0.1 },
    ], 2.05);
    for (const [dx, dy, l] of [[-3.4, -2, 3], [2.4, -3, 2], [1.6, 3, 3], [-1.6, 4, 2]]) px.line(dx, B[1] + dy, dx - l * 0.4, B[1] + dy + l, VOID, 2.6);
    // the rusted chain across the chest from the left shoulder
    px.part();
    for (let i = 0; i < 6; i++) px.dot(-5 + i * 1.5 + Math.sin(i * 1.2 + ph6) * 0.4, B[1] - 7 + i * 1.6, i % 2 ? CHAIN : RUSTM, 3, { fix: i % 2 ? 2 : 1 });
    strand(-3, B[1] + 1, 8, 3, 1); strand(1.5, B[1] + 2, 5, 3, 2); strand(3.4, B[1] + 0, 9, 3, 1);
    // ---- both arms: elbows out, short forearms raised at us, the claws spread wide beside the hood's lower edge
    for (const sd of [-1, 1]) {
      const up = sd < 0 ? reach * 1.2 : rf * 0.3;
      const sh = [sd * 5.2, B[1] - 6], el = [sd * 10.4, B[1] + 0.6 - up * 0.4], hnd = [sd * 8.2, B[1] - 3.2 - up];
      px.part();
      px.capsule(sh[0], sh[1], 1.8, el[0], el[1], 1.6, m, 4.5, { floor: 1, bias: sd < 0 ? 0 : -1 });
      px.capsule(el[0], el[1], 1.6, hnd[0], hnd[1], 1.1, HAND, 4.6, { bias: sd < 0 ? 0 : -1 });
      px.part();
      for (const [dx, dy] of [[1.4, -3.2], [3, -1.8], [3.4, 0.4], [2.4, 2]]) {
        px.line(hnd[0], hnd[1], hnd[0] + sd * dx, hnd[1] + dy, HAND, 4.7, { fix: 3 });
        px.dot(hnd[0] + sd * dx + sd * 0.4, hnd[1] + dy + (dy > 0 ? 0.6 : -0.4), BONE, 4.75, { fix: 4 });
      }
      tatters([{ x: el[0] + sd * 0.4, y: el[1] + 1, L: 7, w: 2, src: sd < 0 ? 1 : 2, dx: sd * 0.05 }, { x: el[0] - sd * 1.6, y: el[1] + 1.4, L: 4, w: 1.5, src: sd < 0 ? 2 : 1 }], 4.4);
      strand(el[0] + sd * 1.4, el[1] + 1, sd < 0 ? 7 : 5, 4.4, sd < 0 ? 2 : 1);
    }
    strand(-5.4, B[1] - 5, 6, 4.4, 2); strand(5.6, B[1] - 5, 8, 4.4, 1);
    if (W) hood(FRONT_WHOOD, Math.round(hx * SC), Math.round(hy * SC) + 2, 7, 7, [6.5, 7, 7.6, 8]);
    else hood(FRONT_HOOD, hx, hy + 1, 5, 5, [5, 5.5, 6, 6]);
  } else {
    // ---- BACK: the arms are in front of it. Only a hint of claw tips past the outline at chest height (behind the cloth)
    for (const sd of [-1, 1]) {
      const hnd = [sd * 7.2, B[1] - 1 + (sd < 0 ? reach * 0.8 : rf * 0.2)];
      px.part();
      px.capsule(sd * 5.4, B[1] - 6, 1.6, hnd[0], hnd[1], 1.3, HAND, 1.5, { bias: -1 });
      px.part();
      for (const [dx, dy] of [[1.8, -1.6], [2.8, 0], [2.2, 1.8]]) {
        px.line(hnd[0], hnd[1], hnd[0] + sd * dx, hnd[1] + dy, HAND, 1.6, { fix: 3, bias: -1 });
        px.dot(hnd[0] + sd * (dx + 0.4), hnd[1] + dy + (dy > 0 ? 0.5 : -0.3), BONE, 1.65, { fix: 4 });
      }
    }
    // ---- the shroud, nearest us: broad over the shoulders, narrowing, then long tatters of every length
    px.part();
    px.poly([[-6.8, B[1] - 8], [6.8, B[1] - 8], [7, B[1] - 2], [5.6, B[1] + 3], [4.6, B[1] + 8], [-4.6, B[1] + 8], [-5.8, B[1] + 3], [-7, B[1] - 2]], m, 4, { round: 0.75, floor: 1 });
    tatters([
      { x: -5.4, y: B[1] + 3, L: 10, src: 2, dx: -0.12 }, { x: -3.6, y: B[1] + 5, L: 17, src: 1, dx: -0.05 }, { x: -1.6, y: B[1] + 5, L: 11, src: 2 },
      { x: 0.4, y: B[1] + 5, L: 20, w: 2.6, src: 1 }, { x: 2.4, y: B[1] + 5, L: 13, src: 2 }, { x: 4.2, y: B[1] + 5, L: 18, src: 1, dx: 0.05 }, { x: 5.6, y: B[1] + 3, L: 8, src: 2, dx: 0.12 },
    ], 4.5);
    // sleeve rags at the shoulders
    tatters([{ x: -6.4, y: B[1] - 6, L: 8, w: 2, src: 1, dx: -0.1 }, { x: 6.4, y: B[1] - 6, L: 6, w: 2, src: 2, dx: 0.1 }], 4.6);
    px.part();
    px.line(0, B[1] - 6, 0.8, B[1] + 8, m2, 4.4, { noLine: true });                // the fold down the middle
    for (const [dx, dy, l] of [[-3.6, 0, 3], [3, 3, 3], [-1, 5, 2]]) px.line(dx, B[1] + dy, dx + l * 0.3, B[1] + dy + l, VOID, 4.6);
    px.part();
    for (let i = 0; i < 6; i++) px.dot(1.4 + Math.sin(i * 1.2 + ph6) * 0.6, B[1] - 3 + i * 2, i % 2 ? CHAIN : RUSTM, 5, { fix: i % 2 ? 2 : 1 });
    strand(-4.6, B[1] - 3, 8, 4.8, 2); strand(2.6, B[1] + 0, 6, 4.8, 1); strand(5.2, B[1] - 4, 9, 4.8, 2);
    if (W) hood(BACK_WHOOD, Math.round(hx * SC), Math.round(hy * SC) + 2, 7, 7, [7.5, 7, 7.6, 8]);
    else hood(BACK_HOOD, hx, hy + 1, 5, 5, [5.5, 5.5, 6, 6]);
  }
  return { B, H: [Math.round(hx * (W ? SC : 1)) + (W ? Math.round(sx * SC) : sx), Math.round(hy * (W ? SC : 1))], W, front };
};

// the glow: a pulse under each eye (FRONT only) and motes off the hem, as the side lays them
const makeFx = (W) => (px, F, info) => {
  if (!info) return;
  const S = W ? SC : 1, k = 0.5 + 0.5 * Math.sin((F.sk.p.ph || 0) * 6.283), G = W ? WGL : GL, GD = W ? WGL_D : GL_D;
  if (info.front) {
    const [hx, hy] = info.H, dx = W ? 2.5 : 2, ey = hy + (W ? 3 : 2);
    px.dot(hx - dx - (W ? 0.5 : 0), ey, GD, 9); px.dot(hx + dx + (W ? 1 : 1), ey + (k > 0.5 ? 1 : 0), GD, 9);
  }
  for (let i = 0; i < 3; i++) px.dot((info.front ? -6 : 6) * S + (info.front ? -1 : 1) * (i * 2) * S * 0.5 + (i % 2) * 2 * (info.front ? 1 : -1), (info.B[1] + 9 + i * 1.5 + (k > 0.5 ? 1 : 0)) * S, G, 9);
};

export const makeViews = (W) => {
  const side = W ? null : SIDE;
  return { make, makeFx };
};

const walk = { ...SIDE.walk }, idle = { ...SIDE.idle };
export const FRONT = { NAME: "wraith-front", BOX, BONES: HUMAN, draw: make(1, false), fx: makeFx(false), CLIPS: { walk, idle } };
export const BACK = { NAME: "wraith-back", BOX, BONES: HUMAN, draw: make(-1, false), fx: makeFx(false), CLIPS: { walk, idle } };
export { make as makeDraw, makeFx, WBOX as WIGHT_BOX };
