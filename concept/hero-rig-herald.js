// The tower crews (art/briefs/crews-artist.md): THE KING'S BAND'S WINDS (game figure src/render/pix/fig-herald.js, the
// hall's clips play / idle) remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size (body ~41 rows) and
// played on the game's skeleton. Built on the pilot bowman (concept/hero-rig-bowman.js: the soldier build, its bones, the
// three-quarter head, CREW / LOOKS / MARKS) and the kit (concept/rig-kit.js).
// The still (concept/roster-herald.js) is this file's own idle written out.
//
// THE DESIGN (today's band man, remastered): a long livery COAT to the knee (the crown's blue; the Heralds' crimson),
// a stand collar, a gold epaulette on the near shoulder, gold cuffs, a dark belt with a brass buckle, pale breeches and
// riding boots below the knee. The crown's men wear ONE white baldric from the near shoulder to the far hip (today's two
// crossed belts read as an X at 1x: an X on a chest is out, CHARACTER-DESIGN rule 12); the Heralds wear a column of gold
// buttons instead. A three-quarter face (one lash over a glint and an iris, a 2-px rose mouth), brown hair.
// THE GEAR (the variant's first part; each its own clips, the same man and skeleton):
//   fife     (clips play / idle)               a tall shako (brass plate, gold band, a peak, a pom); a small wooden fife at
//            the mouth, held out ahead and a little down in BOTH fists; fingers lift in turn, the cheeks puff on the beat.
//   trumpet  (playTrumpet / idleTrumpet)        a soft herald's cap with a long feather trailing back; a long straight brass
//            trumpet raised before him in the FAR fist (the near fist on his hip), a square banner of the livery with a
//            gold crown hanging from it on two cords; the bell lifts on each beat and the banner swings after it.
//   horn     (playHorn / idleHorn)              an iron cap with a nasal and two small bone horns, a fur mantle over the coat;
//            the hall's WAR HORN, a great bone horn bound in brass that rests on the forked stand the HALL draws (its belly on
//            the fork at about (23, -26) from his feet): it never moves. He breathes in on beat 1 (head back, chest up, lips
//            off the mouthpiece), blows on beat 2 (lips on it, cheeks out, the bell lifts a pixel).
// THE PLAYING ARMS come up IN FRONT of the face, never behind the head or neck (the pilot's lessons): every arm that holds
// an instrument at the mouth is drawn over the head; the instrument lies between the face and the fists.
//
// CLIPS (the hall's names and timing; one clock for the whole band, BEAT_MS 600): play 8 f / 1200 ms, a loop, beat 1 on
// frame 0, beat 2 on frame 4; idle 6 f / 3000 ms, at ease (the instrument lowered, the horn left on its stand): the breath
// on frames 2-3, a blink on frame 4, one soft thing (plume / feather / fur) sways. The same for playTrumpet / idleTrumpet,
// playHorn / idleHorn.
// LOOKS (palette swaps; the variant's flags): base (no flag: the crown's blue), b (the Heralds' crimson), gold (the finals'
// braid: gold frogging bars on the chest and a gold plume), bgold (both). The hall's variant "trumpet:b:gold" = clip
// playTrumpet, look bgold.
// MARKS[clip][frame] = { bell, mouth }: art px from the feet (+x ahead, +y down): the instrument's mouth (the fife's end,
// the trumpet's bell, the horn's mouth) and the lips, read off this very frame's drawing.
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";

export const NAME = "The King's Band's herald (fife, trumpet, war horn) on the game's skeleton";
export const CREW = true;   // a tower crewman: no walk, front or back (scripts/hero-rig-check.mjs)
// LEGEND = the base livery (the crown's blue coat, a white baldric)
export const LEGEND = {
  a: "#050824",
  // the coat and sleeves (dark / body / light)
  f: "#1e2c46", F: "#33496c", v: "#4f6a92",
  // the braid bars (base: the coat's own body tone, unseen; gold looks: gold) and the button column (base: unseen)
  q: "#33496c", o: "#33496c",
  // the baldric (the crown's men; unseen on the Heralds)
  c: "#9e9888", C: "#d2ccb8",
  // gold (epaulette, cuffs, band, crown) and the belt
  g: "#9c7426", G: "#d8ac40", e: "#2a2024", E: "#4a3a34",
  // breeches and boots
  p: "#7e786c", P: "#aaa392", t: "#c8c1ad", j: "#2a1e1c", J: "#4e3626", l: "#6e4e36",
  // skin, the eye (glint I, iris i), the rose mouth, hair
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", I: "#e8e0cc", i: "#3a4a6a", m: "#a85a56", h: "#3e2a1e", H: "#6a4a30",
  // the fife's wood, the brass (dark / body / light), the plume / feather
  w: "#5e3e24", W: "#9a6c40", B: "#c89a5e", y: "#7a5a22", Y: "#b48a36", u: "#e0c068", z: "#9c968a", Z: "#d6d0be",
  // steel (the iron cap), fur (the mantle), bone (the war horn), its dark throat
  n: "#4d5e79", N: "#8592a5", r: "#b3c0ce", L: "#3c3028", M: "#5c4a3c", O: "#7c6852", T: "#8a7c5e", V: "#c2b490", X: "#e0d6b6", d: "#24181a",
};
const look = (o) => ({ ...LEGEND, ...o });
const CRIMSON = { f: "#4e1420", F: "#862634", v: "#b03a46", c: "#862634", C: "#862634", o: "#d8ac40", q: "#862634" };
export const LOOKS = {
  base: look({}),
  b: look(CRIMSON),
  gold: look({ q: "#d8ac40", z: "#b8a46a", Z: "#efe2ac" }),
  bgold: look({ ...CRIMSON, q: "#d8ac40", z: "#b8a46a", Z: "#efe2ac" }),
};
export const FX = "";
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- his bones: the pilot bowman's (a soldier's build, body ~41 rows) ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 5.8, fore: 5.4, shN: -5.3, shF: 4.9, hipN: -2.9, hipF: 2.9 };
const L_ARM = BONES.upper + BONES.fore;

// ---- stamps (hand-pixelled) ----
// the head, three-quarter to screen-right, bare (the hats go over rows 0-3): brown hair, an ear, one lash over a cream
// glint and a blue iris, the far eye's iris, the nose, a 2-px rose mouth. Anchor col 6, the last row (the nape) on N.
export const HEAD = [
  "...aaaaa.....",
  "..aHHHHHa....",
  ".aHHHHHHHa...",
  "ahHHHHHHHHa..",
  "ahHHhssssssa.",
  "ahHhsaaSSaSa.",
  "ahhsSIiSSiSka",
  "ahhsSSSSmmSa.",
  ".ahhssSSSSa..",
  "..ahhssSa....",
];
const HEAD_AX = 6, HEAD_AY = 9;
const HEAD_BLINK = HEAD.map((r, j) => (j === 6 ? r.slice(0, 5) + "ssSSsSka" : r));
// the cheeks puffed (blowing): the mouth closed on the mouthpiece, the near cheek lit and out by a pixel
const HEAD_PUFF = HEAD.map((r, j) => (j === 7 ? "ahhsSSkkSSSSa" : j === 8 ? ".ahhssSSSSSa." : r));
// the fife's shako: a tall cap, a brass plate, a gold band, a short peak over the brow, a pom on top (its last row on head
// row 4: the peak's underside is the cap's dark tone, never the line over the lashes)
const SHAKO = [
  ".....aa......",
  "....aZza.....",
  "....azza.....",
  "..aaaaaaaa...",
  "..avvFFFfa...",
  "..avFFyYfa...",
  ".avFFFyuYfa..",
  ".aFFFFYYFfa..",
  ".aFFFFFFFfa..",
  "aGGGGGGGGGga.",
  "aaaaaaaafffa.",
];
// the shako's pom swayed back a pixel (the idle's sway, and after a beat)
const SHAKO_SW = SHAKO.map((r, j) => (j === 0 ? "....aa......." : j === 1 ? "...aZza......" : j === 2 ? "...azzaa....." : r));
// the herald's soft cap: a crown slouched back over a gold band; its feather is drawn apart (it trails)
const CAP = [
  "...aaaaaa....",
  "..avvFFFFa...",
  ".avFFFFFFfa..",
  "avFFFFFFFffa.",
  "aFFFFFFFfffa.",
  "aGGGGGGGGGga.",
  "aaaaaaaaaaaa.",
];
// the war horn's iron cap: a rounded steel bowl, a brass rim, the nasal down past the brow (beside the eye, never over
// it), a small bone horn each side (the far one shorter, behind)
const IRON = [
  "aa........aa.",
  "aXa......aXa.",
  "aVXa....aXVa.",
  ".aTVaaaaVTa..",
  "..aanNNrnaa..",
  "..anNNNrrna..",
  ".anNNNNNrrna.",
  "anNNNNNNNnna.",
  "aYYYYYYYYYya.",
  "aaaaaaaaanNa.",
  ".........ana.",
];
// the coat's top: the stand collar (gold piped), the chest, the baldric from the near shoulder down to the far hip, the
// button column (the Heralds), the braid bars (the finals). C = row 2, col 6
const CHEST = [
  "...agGGga....",
  ".aaFFFFFFaa..",
  "avCcFFoFFFfa.",
  "aFvCcFoFFFfa.",
  "avqqCcqqFffa.",
  "aFFFFCoFFffa.",
  "aFqqqqCcFffa.",
  "aFFFFFoCcffa.",
  "aFFFFFFFCcfa.",
  "aFFFFFFFFCfa.",
];
// the hips: the coat's waist, the belt and its brass buckle (the baldric's foot on it), the coat's skirt to the knee,
// split up the front. P = row 6, col 6. The skirt's lower half (from row 9) is the hem: it swings a beat behind.
const HIPS = [
  "aFFFFFoFFffa",
  "aFFFFFoFFffa",
  "aFFFFFoFFffa",
  "aFFFFFoFFffa",
  "aaaaaaaaaaaa",
  "aeEEEgYEEEea",
  "aaaaaaaaaaaa",
  "avFFFFFaFffa",
  "aFFFFFFaFffa",
  "avFFFFaFFffa",
  "aFFFFFaFFfffa",
  "avFFFFaFFfffa",
  "aFFFFfaFFfffa",
  "agggggaggggga",
  "aaaaaaaaaaaaa",
];
const COAT = { body: "coat", fill: "fFvq" };
const FOOT = ["ajJJa..", "ajJJJJa", "ajjjjja", ".aaaaa."];
// the fur mantle (the horn's): over the shoulders, ragged at its hem. C = row 2, col 7
const MANTLE = [
  "..aaaaaaaaaa..",
  ".aOOMMMMMMMLa.",
  "aOOMMMMMMMMMLa",
  "aOMMMOMMMMLMLa",
  "aMMMMMMMMMLLLa",
  "aMLMMaMLMMaLLa",
  ".aaMa.aLa.aaa.",
  "...a...a......",
];
// the near shoulder's gold epaulette (its fringe hangs over the sleeve's root)
const EPAULET = [".aaaa.", "aGGGga", "aGggga", "agagaa", ".a.a.."];
const LEG_R = [2.3, 2.1, 2.0], BOOT_R = [2.2, 2.1];

// ---- the parts ----
const boot = (sh, k, an, z) => { const c = [k[0] * 0.85 + an[0] * 0.15, k[1] * 0.85 + an[1] * 0.15]; sh.tube([c, an], BOOT_R, "jJl", z, { lit: (u) => u < 0.4 }); };
const leg = (sh, h, k, an, z) => {
  sh.tube([h, k, an], LEG_R, "pPt", z);
  boot(sh, k, an, z + 0.1);
  sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
};
// a sleeve (welded into the coat at its root only, so an arm across the chest keeps its line), a gold cuff, the fist.
// `zf`: the forearm and fist's own depth (an arm raised to the mouth is drawn over the head)
const sleeve = (sh, s, e, hd, z, zf = z) => {
  sh.tube([s, e], [2.5, 2.2], "fFv", z, { ...COAT, weld: 2.5 });
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, on = (d) => [hd[0] + ((hd[0] - e[0]) / L) * d, hd[1] + ((hd[1] - e[1]) / L) * d];
  sh.tube([e, on(-1.6)], [2.2, 2.05], "fFv", zf + 0.01);
  sh.tube([on(-1.6), on(-0.7)], 2.1, "gGG", zf + 0.02, { lit: () => true });
  sh.tube([on(-0.3), on(0.5)], 1.75, "sSk", zf + 0.03);
};

// ---- the instruments ----
const at = (st, th, d) => [st[0] + Math.cos(th) * d, st[1] - Math.sin(th) * d];
// the fife: a wooden tube with brass ends; three finger-holes, the lifted finger a skin pixel standing off the tube
const fife = (sh, st, th, len, z, lift = -1) => {
  const e = at(st, th, len);
  sh.tube([st, e], 0.9, "wWB", z, { lit: () => true });
  sh.dot(...st, "Y", z + 0.01); sh.dot(...e, "Y", z + 0.01); sh.dot(...at(st, th, len - 1), "y", z + 0.01);
  if (lift >= 0) { const q = at(st, th, len * (0.6 + 0.12 * lift)); sh.dot(q[0], q[1] - 1, "S", z + 0.3); }
  return e;
};
// the trumpet: a straight brass tube, a ball halfway, a flared bell; returns the bell's middle
const TRUMPET = 22;
const trumpet = (sh, st, th, z) => {
  const len = TRUMPET, e = at(st, th, len - 3.2), bn = at(st, th, len), nx = -Math.sin(th), ny = -Math.cos(th);
  // (the tube is a 2-px brass rod with no navy round it, as an arrow's shaft: a navy line each side drowned it at 1x)
  sh.tube([st, e], 1.0, "yYu", z, { lit: () => true, noLine: true });
  sh.line([st[0] + Math.sin(th) * 1.2, st[1] + Math.cos(th) * 1.2], [e[0] + Math.sin(th) * 1.2, e[1] + Math.cos(th) * 1.2], "y", z - 0.005);
  sh.tube([at(st, th, len * 0.45), at(st, th, len * 0.45 + 0.5)], 1.8, "yYu", z + 0.01, { lit: () => true });
  const pt = (p, k) => [p[0] + nx * k, p[1] + ny * k];
  sh.poly([pt(e, 1.4), pt(bn, 4.3), pt(bn, -4.3), pt(e, -1.4)], "yYu", z + 0.02, { lit: (i, j) => true });
  sh.dot(...st, "y", z + 0.03);
  return bn;
};
// the banner: a square of the livery on two gold cords from the trumpet, its foot cut in a V, a gold crown on it; `sw`
// swings its foot (+ ahead)
const banner = (sh, st, th, sw, z) => {
  const a = at(st, th, TRUMPET * 0.3), b = at(st, th, TRUMPET * 0.72), top = Math.max(a[1], b[1]) + 2;
  const x0 = a[0] - 0.5, x1 = b[0] + 0.5, w = x1 - x0, H = 10;
  const S = (x, y) => [x + sw * ((y - top) / H), y];
  sh.line(a, [a[0], top], "g", z - 0.01); sh.line(b, [b[0], top], "g", z - 0.01);
  sh.poly([S(x0 - 0.5, top - 0.5), S(x1 + 0.5, top - 0.5), S(x1 + 0.5, top + H), S((x0 + x1) / 2, top + H - 2.5), S(x0 - 0.5, top + H)], "fFv", z, { lit: () => true });
  sh.line(S(x0 + 0.5, top + 0.5), S(x1 - 0.5, top + 0.5), "G", z + 0.01);
  // the crown: a band and three points
  const cx = (x0 + x1) / 2 + sw * 0.5, cy = top + 5;
  sh.line([cx - 2, cy], [cx + 2, cy], "G", z + 0.02); sh.line([cx - 2, cy - 1], [cx + 2, cy - 1], "g", z + 0.02);
  sh.dot(cx - 2, cy - 2, "G", z + 0.02); sh.dot(cx, cy - 2, "G", z + 0.02); sh.dot(cx + 2, cy - 2, "G", z + 0.02);
  return [cx, top + H];
};
// the war horn: today's fixed line (art px from his feet: mouthpiece, belly on the hall's stand, bell), bone bound in
// brass, its bell lifting `lift` px on the blow; returns its mouth
const HORN = [[7.5, -33.2], [12.5, -31.2], [19, -27.4], [27, -25.2], [34, -27.3], [38.6, -33.4]];
const HORN_R = [1.0, 1.4, 2.0, 2.5, 3.1, 4.2];
const warHorn = (sh, lift, z) => {
  const pts = HORN.map(([x, y], i) => [x, y - (i >= 3 ? lift * ((i - 2) / 3) ** 1.5 : 0)]);
  sh.tube(pts.slice(0, 5), HORN_R.slice(0, 5), "TVX", z, { lit: () => true });
  sh.tube([pts[4], pts[5]], [HORN_R[4], HORN_R[5]], "TVX", z + 0.01, { lit: (u) => u < 0.7 });
  const m = pts[5];
  // the bell's brass rim seen edge-on, the dark throat inside it
  sh.tube([[m[0] - 0.3, m[1] - 4.3], [m[0] + 0.3, m[1] + 4.3]], 1.4, "yYu", z + 0.03, { lit: () => true });
  sh.tube([[m[0] + 0.4, m[1] - 2.3], [m[0] + 0.6, m[1] + 2.3]], 0.6, "ddd", z + 0.04, { noLine: true });
  // brass bands round the bone
  for (const i of [1, 3]) { const a = pts[i], b = pts[i + 1], u = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d), r = (HORN_R[i] + HORN_R[i + 1]) / 2 + 0.6;
    sh.tube([[u[0] - (d[1] / L) * r, u[1] + (d[0] / L) * r], [u[0] + (d[1] / L) * r, u[1] - (d[0] / L) * r]], 0.9, "yYu", z + 0.02, { lit: () => true }); }
  sh.tube([pts[0], [pts[0][0] - 1.2, pts[0][1]]], 0.8, "yYu", z + 0.02, { lit: () => true });
  return [m[0] + 0.5, m[1]];
};

// ---- the poses ----
// beat: 1 on each beat (frames 0 and 4 of the play), easing off through it
const beat = (t) => Math.exp(-((t * 2) % 1) * 4.5);
// the body for a gear at phase t (play or idle); breath / blink / sway for the idle
const bodyOf = (gear, t, idle) => {
  const f6 = Math.min(5, Math.floor(t * 6 + 1e-6));
  if (idle) {
    const br = f6 === 2 || f6 === 3 ? 1 : 0;
    const base = gear === "horn" ? { rx: -1.0, lean: -0.04, twist: 0.6, fN: [-2.2, 0], fF: [2.4, 0] } : { rx: 0, lean: 0.01, twist: gear === "fife" ? 0.4 : 0.15, fN: [-2.1, 0], fF: [2.3, 0] };
    return { ...base, rise: 0, breath: br, blink: f6 === 4 ? 1 : 0, sway: f6 === 1 || f6 === 3 ? 1 : 0, idle: 1, t };
  }
  const h = beat(t), second = t >= 0.5;
  if (gear === "horn") {
    // beat 1 (frames 0-3): breathing in, building (lips off, head back, chest up); beat 2 (frames 4-7): the blow
    const inh = second ? 0 : Math.sin((t / 0.5) * Math.PI * 0.5);
    if (second) return { rx: 1.9 + 0.2 * h, lean: 0.15, twist: 1.2, drop: 0.6 * h, rise: 0, hx: 0, hy: 0, fN: [-1.6, 0], fF: [2.6, 0], blow: 1, h, t };
    return { rx: 1.1 - inh * 0.9, lean: 0.12 - inh * 0.08, twist: 1.2, drop: 0, rise: inh * 1.2, hx: -inh * 0.6, hy: -inh * 0.4, fN: [-1.6, 0], fF: [2.6, 0], blow: 0, inh, h, t };
  }
  if (gear === "trumpet") return { rx: -0.2, lean: -0.05 - 0.03 * h, twist: 0.6, drop: 0.9 * h, rise: 0, fN: [-2.2, 0], fF: [2.4, 0], h, t };
  return { rx: 0, lean: 0.03, twist: 1.0, drop: 0.9 * h, rise: 0, fN: [-2.1, 0], fF: [2.3, 0], h, t };
};
const clipOf = (gear, idle) => idle
  ? { n: 6, ms: 3000, loop: true, lag: 0.05, pose: (ph) => KIT.standTall({ ...bodyOf(gear, ph, true), gear }, 173, BONES) }
  : { n: 8, ms: 1200, loop: true, lag: 0.05, pose: (ph) => KIT.standTall({ ...bodyOf(gear, ph, false), gear }, 173, BONES) };

// an arm to a target by the rig's own two-bone ik (elbow back and down: side +1, the clip's flip 0)
const armTo = (s, tgt) => { const r = R.ik(s[0], s[1], tgt[0], tgt[1], BONES.upper, BONES.fore, 1); return { s, e: r.mid, h: r.end }; };

// ---- the drawing ----
const W = 66, H = 60, OX = 16;
export const drawSide = (sh, F, o = {}) => {
  const sk0 = F.sk, { p, P, C, N, sN, sF, hN, hF, kN, kF, anN, anF } = sk0, gear = p.gear, idle = !!p.idle, t = p.t || 0, h = p.h || 0;
  const by = 0;
  const br = p.breath || 0, Cb = [C[0], C[1] - br];
  // the head on N (rounded), the lips where its mouth is drawn
  const hx = Math.round(sh.gx(N[0])) - sh.ox, hyRow = Math.round(sh.gy(N[1] - br) - 0.0001), hy = hyRow - sh.gy(0);
  const mouth = [hx + 2.5, hy - 2];
  // the near shoulder brought forward to reach an instrument at the mouth (the rig's ik from the moved shoulder)
  const sNp = gear === "fife" && !idle ? [sN[0] + 2.2, sN[1] - 0.6] : gear === "horn" && !idle ? [sN[0] + 2.2, sN[1] - 0.4] : sN;
  const sNb = [sNp[0], sNp[1] - br], sFb = [sF[0], sF[1] - br];
  // the hands' places for the gear
  let aN, aF, inst = null;
  const marks = { mouth: [mouth[0], mouth[1]] };
  if (gear === "fife") {
    const st = idle ? [P[0] + 1.5, P[1] - 4.5 - br * 0] : [mouth[0] + 0.6, mouth[1] + 0.3], th = idle ? -0.42 : -0.3, len = 13;
    inst = { st, th, len };
    aF = armTo(sFb, at(st, th, idle ? 9.6 : 4.2));
    aN = armTo(sNb, at(st, th, idle ? 3.4 : 8.6));
  } else if (gear === "trumpet") {
    const st = idle ? [P[0] + 2.2, P[1] - 3.2] : [mouth[0] + 0.6, mouth[1] + 0.2], th = idle ? -0.16 : 0.5 + 0.09 * h;
    inst = { st, th };
    aF = armTo(sFb, at(st, th, idle ? 4.2 : 3.6));
    aN = armTo(sNb, [P[0] - 1.8, P[1] - 2.6]);       // the near fist on his hip, the elbow out behind
  } else {
    // the horn: blowing, the lips on the mouthpiece; breathing in / at ease, just off it. Hands on the bone.
    aF = armTo(sFb, idle ? [12.8, -32.2] : [16.6, -26.6]);
    aN = armTo(sNb, idle ? [P[0] - 1.8, P[1] - 2.6] : [11.2, -29.6]);
  }
  const raised = !idle;

  // ---- back to front ----
  // the far arm: hanging behind the coat (at ease), or raised IN FRONT (playing; its forearm and fist over the head)
  if (raised) sleeve(sh, aF.s, aF.e, aF.h, 2, 6.15);
  else sleeve(sh, aF.s, aF.e, aF.h, 2, 2);
  // legs
  leg(sh, hF, kF, anF, 3); leg(sh, hN, kN, anN, 4);
  // the coat: hips and skirt on P (the hem a beat behind), the chest on C
  const vx = cl(C[0] - F.lag1.C[0], -2.5, 2.5), hem = Math.round(cl(-vx * 0.8 + (idle ? 0 : -0.6 * h), -1, 1));
  sh.stamp(HIPS.slice(0, 9), P[0], P[1], 5, { ax: 6, ay: 6, ...COAT });
  sh.stamp(HIPS.slice(9), P[0] + hem, P[1] + 3, 5.02, { ax: 6, ay: 0, ...COAT });
  sh.stamp(CHEST, Cb[0], Cb[1], 5.1, { ax: 6, ay: 2, ...COAT });
  if (gear === "horn") sh.stamp(MANTLE, Cb[0], Cb[1], 5.15, { ax: 7, ay: 2 });
  // the near arm at ease / on the hip: in front of the coat, under the head
  if (!(raised && gear !== "trumpet")) sleeve(sh, aN.s, aN.e, aN.h, 5.85);
  // the head and its hat
  const blowing = !idle && (gear === "fife" ? h > 0.3 : gear === "horn" ? !!p.blow : false);
  sh.stamp(p.blink ? HEAD_BLINK : blowing ? HEAD_PUFF : HEAD, hx, hy, 6, { ax: HEAD_AX, ay: HEAD_AY });
  const sway = p.sway || (!idle && h < 0.5 && h > 0.05 ? 1 : 0);
  if (gear === "fife") sh.stamp(sway ? SHAKO_SW : SHAKO, hx, hy - 5, 6.05, { ax: 6, ay: SHAKO.length - 1 });
  else if (gear === "trumpet") {
    // the feather: from the cap's back, trailing and drooping, its tip a beat behind (2-4 px of overshoot on the beat)
    const fl = idle ? (p.sway ? 1 : 0) : 1.6 * h, r0 = [hx - 1, hy - 10];
    const m1 = [hx - 5, hy - 11.6 + fl * 0.3], tip = [hx - 8.6 - fl * 0.4, hy - 8.4 + fl * 1.1];
    sh.tube([r0, m1, tip], [1.4, 1.7, 0.8], "zZZ", 5.95, { lit: (u) => u < 0.75 });
    sh.stamp(CAP, hx, hy - 5, 6.05, { ax: 6, ay: CAP.length - 1 });
  } else sh.stamp(IRON, hx, hy - 3, 6.05, { ax: 6, ay: IRON.length - 1 });

  // ---- the instrument, between the face and the fists ----
  if (gear === "fife") {
    const lift = idle ? -1 : Math.floor((t * 8) % 3);
    marks.bell = fife(sh, inst.st, inst.th, inst.len, idle ? 5.9 : 6.1, lift);
  } else if (gear === "trumpet") {
    const sw = cl((idle ? (p.sway ? 1 : 0) : -1.6 * h + 0.6 * (1 - h)) , -2, 2);
    const ft = banner(sh, inst.st, inst.th, sw, idle ? 5.92 : 6.08);
    marks.bell = trumpet(sh, inst.st, inst.th, idle ? 5.95 : 6.1);
    void ft;
  } else {
    const lift = !idle && p.blow ? 1.8 * (p.h || 0) + 0.4 : 0;
    marks.bell = warHorn(sh, lift, 6.1);
  }
  // the playing arms, IN FRONT of the face: the far forearm and fist (drawn above), the near arm whole
  if (raised && gear !== "trumpet") sleeve(sh, aN.s, aN.e, aN.h, 6.25);
  // the epaulette on the near shoulder, one part with it, over the sleeve's root
  sh.stamp(EPAULET, sNb[0], sNb[1], raised && gear !== "trumpet" ? 6.3 : 5.9, { ax: 2, ay: 2 });
  // the drawn skeleton: the body's, with the arms as drawn
  const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
  const sk = { ...sk0, sN: aN.s, eN: aN.e, hdN: aN.h, sF: aF.s, eF: aF.e, hdF: aF.h, p: { ...p, aN: [0, 1, 0], aF: [0, 1, 0] } };
  sk.marks = { bell: r2(marks.bell), mouth: r2(marks.mouth) };
  return sk;
};

// ---- clips ----
const GEAR = { "": "fife", Trumpet: "trumpet", Horn: "horn" };
export const SIDE = {};
for (const [suf, gear] of Object.entries(GEAR)) { SIDE["play" + suf] = clipOf(gear, false); SIDE["idle" + suf] = clipOf(gear, true); }

const out = {}; export const PROBLEMS = [], MARKS = {};
for (const [name, clip] of Object.entries(SIDE)) {
  const marks = [];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => { const sk = drawSide(sh, F); marks.push(sk.marks); return sk; } });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
  MARKS[name] = marks;
}
export const CLIPS = out;
