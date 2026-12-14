// The hero rig's worked example: WREN (picked idle: concept/hero-new-wren-eyes-2.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-archer.js: READY, the idle, the walk, the attack's seven keys), scaled to
// this figure; concept/hero-rig.js draws them. Brief: art/briefs/hero-rig.md, art/briefs/hero-rig-artist.md.
// Clips: walk (side, facing right), front (walking toward us), back (walking away), attack (side), idle (the game's idle;
// was `stand`), volley (Arrow Volley: the game's `sky` keys at 8 frames, the draw raised high), heart (Heartseeker: a long,
// held, faintly shaking full draw, the loose, the follow-through). Fourth pass.
import { Sheet, R, bake, checkSide, viewPose, checkView, straightWalk } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-wren-eyes-2.js";
import { CLIPS as BKC } from "./hero-new-wren-back.js";

export const NAME = "Wren on the game's skeleton";
// Wren's own session (owner): "lets brighten up her skin again" -> the three skin tones lifted lighter and a touch warmer
// (was #9a6b62 / #c9977e / #dcb18f); "i liked it when her cape was a bit darker" -> the CAPE has its own darker, cooler forest
// green (d / D / e), apart from the tunic, hat and mantle greens (f / F / v)
export const LEGEND = { ...L0, x: L0.b, y: L0.C, z: L0.R, s: "#b27a62", S: "#e2aa84", k: "#f0c69c", d: "#1d3a30", D: "#2c5640", e: "#467652",
  // owner: "could you make her boots a bit darker brown too": the boots and feet get their own darker brown (j / J / l), apart
  // from the legs and bow (n / N / b)
  j: "#2e2220", J: "#5c3f2e", l: "#7d573c",
  // owner: "Make her pants meet it. It kinda looks like she has leg showing?": the trousers were the bow's tan leather and read as
  // bare skin between tunic and boot; now a cloth of their own (p / P / t), a cool grey-brown wool, darker than the skin
  p: "#2f2b2e", P: "#544a4a", t: "#72655f",
  // owner: "CAN YOU MAKE THE COWL a bit of a darker shade of green too? Theres like a line between it and the cape": the
  // shoulder cowl / mantle gets its own green (w / W / u), between the tunic's and the cape's, nearer the cape, so cowl and
  // cape read as one darker outer garment over the lighter tunic (sleeves and hat keep the tunic greens)
  w: "#22473a", W: "#356849", u: "#57895a" };
export const CAPE = "dDe", COWL = "wWu";
// the cowl's pixels in the torso stamp (rows 0-5, and the point of its edge at row 6 col 3) repainted in the cowl's green
const TO_COWL = { f: "w", F: "W", v: "u" };
export const cowlize = (rows, last = 5, extra = [[6, 3]]) => rows.map((r, j) => (j > last ? [...r].map((ch, i) => (extra.some(([y, x]) => y === j && x === i) ? TO_COWL[ch] || ch : ch)).join("") : [...r].map((ch) => TO_COWL[ch] || ch).join("")));
// NO LINE BETWEEN COWL AND CAPE (owner): after a frame is drawn, a navy line pixel lying wholly inside cowl + cape (every
// neighbour is cowl, cape or line, touching both) turns into the cape's dark tone: a 1-px dark-green shadow under the
// cowl's edge, not a line. The outline round the outside of the figure (a line pixel touching the background) stays.
export const softSeam = (sh) => {
  const rows0 = sh.rows.bind(sh);
  sh.rows = () => {
    let g = rows0().map((r) => [...r]);
    const H = g.length, W = g[0].length, isC = (c) => CAPE.includes(c), isW = (c) => COWL.includes(c);
    for (let pass = 0; pass < 2; pass++) {
      const flip = [];
      for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
        if (g[j][i] !== "a") continue;
        let ok = true, cape = false, cowl = false;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          if (!dj && !di) continue;
          const c = g[j + dj][i + di];
          if (isC(c)) cape = true; else if (isW(c)) cowl = true; else if (c !== "a") ok = false;
        }
        if (ok && cape && cowl) flip.push([j, i]);
      }
      for (const [j, i] of flip) g[j][i] = "d";
    }
    return g.map((r) => r.join(""));
  };
};
// letters used ONLY by things that fly free of her (the loosed arrow and its streak): the loose-part check allows them
export const FX = "xyz";
const F0 = IDLE.idle.frames[0], FBLINK = IDLE.idle.frames[4], BK0 = BKC.stand.frames[0];
const TAU = Math.PI * 2;
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };
// a stamp with one region moved by whole pixels (hair, a feather tip trailing a beat behind): the moved cells land
// only on empty cells or inside the region; what the move uncovers keeps its old letter (a 1-px smear, never a hole)
const nudge = (rows, [r0, r1, c0, c1], dx, dy = 0) => {
  if (!dx && !dy) return rows;
  const g = rows.map((r) => [...r]), inR = (i, j) => j >= r0 && j <= r1 && i >= c0 && i <= c1;
  for (let j = r0; j <= r1; j++) for (let i = c0; i <= c1; i++) {
    const ch = rows[j][i], ti = i + dx, tj = j + dy;
    if (ch === "." || tj < 0 || tj >= g.length || ti < 0 || ti >= g[0].length) continue;
    if (inR(ti, tj) || rows[tj][ti] === ".") g[tj][ti] = ch;
  }
  return g.map((r) => r.join(""));
};
const rep = (rows, j, i, s) => { rows[j] = rows[j].slice(0, i) + s + rows[j].slice(i + s.length); };

// ---- HAIR VERSION B: ONE LONG BRAID (art/briefs/wren-hair.md) ----
// One thick plait from the nape: locks of three tones, each lock a lit upper-left lobe and a dark lower-right one, the
// outline stepping in a pixel between locks (a plait, not a rope or a tube); a leather band near the end and a short tuft.
// Built per frame as a stamp: row r of the plait is moved off(r) whole pixels sideways (the hang and the swing), so the
// plait bends without breaking (a step of at most one pixel a row). Anchor: column M + 2 (the plait's middle), row 0.
const BRAID = ["aoHha.", "ahoHHa", ".ahHha"];
const BRAID_END = [".aNna.", ".aoHa.", "aoHhha", ".aaaa."];
const braidRows = (len, off) => {
  const M = 7, W = 6 + 2 * M, rows = [];
  let prev = 0;
  for (let r = 0; r < len + BRAID_END.length; r++) {
    let d = Math.round(off(Math.min(r, len - 1)));
    d = R.clamp(R.clamp(d, prev - 1, prev + 1), -M, M); prev = d;     // never more than a pixel a row: the plait stays one piece
    const pat = r < len ? BRAID[r % 3] : BRAID_END[r - len];
    rows.push(".".repeat(M + d) + pat + ".".repeat(M - d));
  }
  return { rows, ax: M + 2, W };
};

// ---- her bones, in this figure's own pixels (the game's HUMAN proportions stretched to the new build) ----
// hips 19.5 above the ground, chest 15 above the hips; turned three-quarter, so shoulders and hips are set wide
export const BONES = { thigh: 9.6, shin: 8.6, ankle: 2, spine: 15, neck: 3, upper: 7, fore: 6.5, shN: -6.5, shF: 6, hipN: -3.5, hipF: 3.5 };
// walking, the hips close up so the two feet's paths lie almost on one line and the legs scissor (second pass, point 5)
const WALK_BONES = { ...BONES, hipN: -1.5, hipF: 1.5 };
const K = 7 / 6;
// THE DRAW AS THE GAME DRAWS IT (owner, seventh page: "elbow still bends up ... on the draw of the bow"). This build's
// near shoulder sits ~6.5 px behind the chest (three-quarter), so a hand at the chin could only be reached with the
// elbow folded UP beside the hat. As the game's archer (whose near shoulder sits under her head), the draw brings the
// near shoulder forward (pose key `fwdN`, px) and the near arm is re-solved from there with the rig's own two-bone
// ik (R.ik, as rig.js solve() places an arm). fwdN 0 changes nothing (every walk / idle frame).
const shiftNear = (sk, B = BONES) => {
  const d = sk.p.fwdN || 0;
  if (!d) return sk;
  const sN = [sk.sN[0] + d, sk.sN[1] - d * 0.08], [ang, reach, flip] = sk.p.aN, L = B.upper + B.fore;
  const r = R.ik(sN[0], sN[1], sN[0] + Math.sin(ang) * reach * L, sN[1] + Math.cos(ang) * reach * L, B.upper, B.fore, flip > 0.5 ? -1 : 1);
  return { ...sk, sN, eN: r.mid, hdN: r.end };
};
// a draw key: the string hand put at chest C + off (off [-1, -2.2] = under her chin, clear of the face). fwd "auto" sets
// the near shoulder right under the hand (0.4 px behind it), so the folded arm's elbow lies straight BACK at the hand's height, the
// forearm level along the arrow (the game's full draw); a number gives that shift (the hand on its way back to the chin).
const zeroFwd = (keys) => keys.map((k) => ({ ...k, p: { fwdN: 0, ...k.p } }));   // a key with no fwdN has none
const handAt = (p, off, fwd = "auto") => {
  const sk = R.solve({ ...p, fwdN: 0 }, BONES), t = [sk.C[0] + off[0], sk.C[1] + off[1]];
  const f = fwd === "auto" ? t[0] - 0.4 - sk.sN[0] : fwd, s0 = [sk.sN[0] + f, sk.sN[1] - f * 0.08], dx = t[0] - s0[0], dy = t[1] - s0[1];
  const ang = Math.atan2(dx, dy);                                   // 0..2PI, so keys never swing the arm round the wrong way
  return { ...p, fwdN: f, aN: [ang < 0 ? ang + 2 * Math.PI : ang, Math.min(0.999, Math.hypot(dx, dy) / (BONES.upper + BONES.fore)), 1] };
};                       // the old figure drew its poses 7/6 up; strides and bobs scale the same
// the feet's paths sit under their own hips (three-quarter stance when standing; nearly one line walking)
const spreadBy = (B) => (p) => ({ ...p, fN: [p.fN[0] + B.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + B.hipF * 0.85, p.fF[1]] });
const spread = spreadBy(BONES), spreadWalk = spreadBy(WALK_BONES);
const erase = (rows, regions) => rows.map((r, j) => [...r].map((ch, i) => (regions.some(([r0, r1, c0, c1]) => j >= r0 && j <= r1 && i >= c0 && i <= c1) ? "." : ch)).join(""));

// ---- stamps cut from the picked idle ----
const HEAD_R = { 1: [9, 13], 2: [9, 13], 3: [9, 18], 4: [9, 19], 5: [9, 21], 6: [12, 22], 7: [12, 24], 8: [12, 24], 9: [12, 25], 10: [11, 25], 11: [11, 23], 12: [10, 23], 13: [10, 23], 14: [10, 23], 15: [9, 22], 16: [9, 21], 17: [9, 21], 18: [9, 18] };   // x0 = 9, y0 = 1
// the feather and the lower ponytail come out of the head stamp: they are drawn as chains that follow through
const HEAD_CUT = [[0, 3, 0, 4], [4, 4, 0, 3], [15, 17, 0, 4]];
// THE HAT SITS HIGHER (owner: "Lifting up her hat a bit more so we can see more face"): the hat, brim and feather move up a
// row and a forehead row (skin in the brim's shadow) opens between the brim and the lashes; the head grows by that row
// (anchor row 18, the collar). The brim's underside keeps the hat's green; the lash row's brow skin lightens a tone.
export const raiseHat = (rows) => {
  const g = rows.map((r) => [...r]), ins = [...g[10]];
  for (let i = 7; i <= 13; i++) ins[i] = "s";
  for (const i of [7, 8, 11]) if (g[10][i] === "s") g[10][i] = "S";
  return [...g.slice(0, 10), ins, ...g.slice(10)].map((r) => r.join(""));
};
// FACE A, the side face REMASTERED (owner: "i like it from the front but the side needs work"): the same three-quarter head,
// hand-pixelled again from the lash row down. The front edge is a PROFILE: brow, the nose root dipping in at the eyes, the
// nose stepping out a pixel (its tip lit), in again under it, the lips (the rose mouth at the profile's edge), a chin that rounds back under to the jaw line. The
// far eye sits right at the profile, only its iris (no glint), the nose bridge between the eyes, so the two eyes
// are not a front-on pair. The jaw runs down and in to the neck as a line (no square block), the near cheek has a shade plane
// under the cheekbone. Hat, hair, ear side and neck are today's. Rows 11-16 of the 17-wide stamp (anchor col 8, row 18).
// FACE A2 (owner on A: "the chin is too long, the mouth is not visible (2px at least) and the nose is too long"): the lower face
// a row shorter (the chin row and its underside one row up, the neck a row longer), the profile soft (no dip at the eyes;
// the nose one pixel out for one row, the line under it running straight back in at the mouth: a small upturned tip), a
// 2-px rose mouth just inside the profile edge under the nose, then the chin rounding back to the jaw line.
// FACE A3-1, THE MIDDLE BY SHAPE (owner on A2: "now the chin is too short. Find a middle ground. And the nose is still long"):
// the nose truly shorter: its tip a row HIGHER (on the eye row, a 1-px bump just past the far eye), a row of skin under it,
// then the 2-px rose mouth; the chin reaches A's depth at its front point (row 16) but the jaw turns back a row sooner
// (the jaw line already running in on row 16), so it is a small rounded point on A2's jaw, not a long block.
// FACE A4 (owner on A3-1: "add a few pixels to screen left side of her face, she has too angular of a jaw. And then remove
// the bump out for her nose"): the profile runs straight past the nose (the nose only a shade pixel inside the edge, under
// the bridge); the jaw is FULLER: skin fills the old diagonal jaw line, the face's lower edge drops a row and runs left
// before turning up into the neck, its underside shaded (s), the chin's small rounded point kept at the front.
// FACE A5 (owner on A4: "nah now she fat. Add the black jaw line like the one from today has"): A4's straight nose edge,
// eyes and 2-px mouth, with TODAY'S navy jaw line back (v14: the line starts at the back of the jaw beside the neck, col 8 on
// the row under the mouth, and runs down and forward under the chin); the skin A4 had added below / behind it is neck again.
// The chin keeps its small rounded point.
const SIDE_FACE = { 11: "..aoohaSSaaSasa..", 12: ".aooHhakkCiSisa..", 13: ".aHHHhakSSSSSsa..", 14: ".ooHahasSSSmmSa..", 15: "aoHhaaasaSSSsa...", 16: ".....aassaSSsa...", 17: ".....aassaaaa...." };
const SIDE_BLINK = { ...SIDE_FACE, 11: "..aoohaSSssSssa..", 12: ".aooHhakkaaSasa.." };
const faced = (rows, F) => rows.map((r, j) => F[j] ?? r);
export const HEAD = faced(raiseHat(erase(cut(F0, HEAD_R), HEAD_CUT)), SIDE_FACE), HEAD_BLINK = faced(raiseHat(erase(cut(FBLINK, HEAD_R), HEAD_CUT)), SIDE_BLINK);
export const HEAD_AY = 18;
const QUIVER = cut(F0, { 9: [8, 8], 10: [5, 9], 11: [4, 9], 12: [4, 9], 13: [5, 9], 14: [5, 9], 15: [5, 9], 16: [5, 9], 17: [5, 9], 18: [5, 9], 19: [5, 9], 20: [5, 9], 21: [6, 8] });   // x0 = 4, y0 = 9
// the torso with no arms on it (the idle's, its arms painted out): mantle, strap, belt, skirt. Column 0 = idle column 10, row 0 = idle row 18
const TORSO = [
  "..aFFFaSaFFFaa..",
  "aavvvvFaFFFfffa.",
  "avvvFFFGFFFFfffa",
  "avFFvfFgFFFffffa",
  "avFfFFfFFffffffa",
  "aaFaafffaaaFffaa",
  ".aavaaaFFFaaaaa.",
  "..avvvNFFFffa...",
  "..avvFFnFFffa...",
  "..avFfFFnFffa...",
  "..avfFfFfnffa...",
  "..aaaaaaaaaaa...",
  "..aNbbGGNNnna...",
  "..aNNNGgNNnna...",
  ".aaaaaaaaaaaafa.",
  ".avvvvvFFFFFfa..",
  "avvFFvFfFFFFffa.",
  "avFFfFffFfffffa.",
  "aFFfFFffFfffffa.",
  "aFfaaFffaaffffa.",
  "aaa..afa..aafa..",
];
// the trunk in two pieces (second pass, point 3): the chest and mantle ride C, the belt and skirt ride P
const CHEST = cowlize(TORSO.slice(0, 12)), HIPS = TORSO.slice(11);
const GREEN = { body: "tunic", fill: "fFvwWu" };   // the sleeves weld into the cowl as before (no line at the shoulder)
// feet (toe to the right, ankle at column 2): flat; heel up (toe-off); toe up (heel strike). A real foot, longer than the shin is wide
const FOOT = ["aJJJJa..", "aJJJJJJa", "ajjjjjja", ".aaaaaa."];
const FOOT_TOE = ["aJJa....", "aJJJJa..", ".ajJJJa.", "..ajjjja", "...aaaa."];
const FOOT_HEEL = [".....aa.", "aJJJJJja", "aJJJJjja", "ajjjja..", ".aaaa..."];
// which part of the step a foot is in (q = the walk's own foot clock, rig.js walkPose: 0 lands, 0.5 lifts)
const rollOf = (q) => { q = ((q % 1) + 1) % 1; return q < 0.07 || q > 0.92 ? "heel" : q > 0.36 && q < 0.66 ? "toe" : "flat"; };
// limbs as thick as the picked idle's, tapering (second pass, point 1)
const LEG_R = [2.9, 2.5, 2.3];         // thigh, knee, ankle: 6 px across with the line at the thigh
const BOOT_R = [2.7, 2.6];             // the boot wider than the shin
// the boot: a tube over the lower shin whose first 2 px (the cuff) are the light leather
const cuffTone = (sh, a, b) => { const A = [Math.round(sh.gx(a[0])), Math.round(sh.gy(a[1]))], B = [Math.round(sh.gx(b[0])), Math.round(sh.gy(b[1]))], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
  return (i, j, ch, T) => (ch !== T.d && ((i - A[0]) * dx + (j - A[1]) * dy) / L < 2 ? "b" : ch); };
// owner: "they are boots so the part that goes up as well. Think like riding boots. below the knee": the boot runs from just
// under the knee (15% down the shin) to the ankle, its light cuff at the top
const boot = (sh, k, an, z) => { const c = [k[0] * 0.85 + an[0] * 0.15, k[1] * 0.85 + an[1] * 0.15]; sh.tube([c, an], BOOT_R, "jJl", z, { lit: (u) => u < 0.5, tone: cuffTone(sh, c, an) }); };
// an arm: a green sleeve welded to the mantle, the cream shirt cuff, a light leather bracer, a 4 x 4 fist
const armOf = (sh, s, e, hd, z, far) => {
  const m = (t) => [e[0] + (hd[0] - e[0]) * t, e[1] + (hd[1] - e[1]) * t];
  sh.tube([s, e], [3, 2.5], far ? "fFf" : "fFv", z, GREEN);
  sh.tube([e, m(0.3)], [2.4, 2.3], far ? "cCC" : "cCC", z + 0.05);
  sh.tube([m(0.3), hd], [2.3, 2.1], far ? "nNN" : "Nbb", z + 0.06, { lit: (u) => u < 0.5 });
  // the fist: the bow hand stays on the grip; the near fist sits a pixel on along the forearm, past the bracer's end, so it
  // is a whole fist on every frame (fourth pass: it could hide inside the bracer and show as a 1-2 px stub)
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, on = (d) => [hd[0] + ((hd[0] - e[0]) / L) * d, hd[1] + ((hd[1] - e[1]) / L) * d];
  if (far) sh.tube([hd, [hd[0] + 0.01, hd[1]]], 2, "sSk", z + 0.1);
  else sh.tube([on(1), on(1.5)], 2, "sSk", z + 0.1);
};
// the bow, the idle's 4 px stave: turned by `bow` about the grip; drawn, the tips come back and the limbs bend deeper
const BOW_R = [1.5, 2, 2.2, 2, 1.5];
// the head's soft parts: the ponytail (hair below the ear) and the feather, chains whose tips trail 2-4 px (point 4).
// tx / ty: how far the tips are thrown back / down this frame
const softHead = (sh, N, z, tx, ty) => {
  const hx = N[0], hy = N[1];
  // HAIR B: the plait from the nape down her back to mid-back, its lower half thrown back (tx) a beat behind the step
  const BS = braidRows(11, (r) => -2.5 * Math.min(1, r / 6) + tx * 0.6 * Math.pow(r / 10, 1.5));
  sh.stamp(BS.rows, hx - 6.5, hy - 4 + Math.round(Math.max(0, ty) * 0.5), z, { ax: BS.ax, ay: 0, body: "hair" });
  const fb = [hx - 3.5, hy - 14], fm = [hx - 5.2 + tx * 0.3, hy - 16 + ty * 0.2], ft = [hx - 7 + tx * 0.7, hy - 17.6 + ty * 0.4];   // a row up with the hat
  sh.tube([fb, fm], [1.5, 1.5], "cCC", z + 0.3, { lit: () => true });
  sh.tube([fm, ft], [1.5, 1.2], "rRR", z + 0.31, { lit: () => true });
};

const W = 52, H = 60, OX = 22.5;
const drawSide = (sh, F, o = {}) => {
  softSeam(sh);
  const { lag1, lag2 } = F, sk = shiftNear(F.sk), { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = R.clamp(C[0] - lag1.C[0], -2.5, 2.5), vy = R.clamp(lag1.C[1] - C[1], -2, 2);
  const step = o.walk ? Math.sin(F.ph * TAU * 2 - 1.9) : 0;    // the step's bob, a beat late: what hangs answers it
  const by = Math.round(P[1]) - P[1];
  // the cloak down her back: its hem sweeps back and up a beat after each step, and streams back as she moves
  const t = (o.walk ? -0.8 - 1.2 * (1 + Math.sin(F.ph * TAU * 2 - 1.3)) : (p.sway || 0) * 0.8) - vx * 2.2, t2 = t * 0.5;
  // the cape (owner: "a bit longer and more flowy"; "a bit darker"): its own darker green, down to the back of the knee
  // (hem P + 9.5, was + 6), wider at the hem than at the shoulders (its back edge may reach C - 12.5), the hem in two
  // waves that trail the step a beat apart, two folds that swing with it
  const w2 = o.walk ? Math.sin(F.ph * TAU * 2 - 2.4) : R.clamp(-vx * 0.8, -1, 1);
  const back = (x) => Math.max(x, C[0] - 12.5);
  const tip = [back(P[0] - 9.5 + t * 1.1), P[1] + 9 + step * 0.8], hemIn = [P[0] - 3 + t * 0.25, P[1] + 6.5 + step * 0.4];
  sh.poly([[C[0] - 7.5, C[1] + 0.5], [C[0] - 2, C[1] + 1], [P[0] - 2.5, P[1] + 2], hemIn, [P[0] - 4.5 + t * 0.45, P[1] + 8.5 + step * 0.5 + w2 * 0.5],
    [P[0] - 6.5 + t * 0.75, P[1] + 9.5 + step * 0.7], tip,
    [back(P[0] - 11 + t * 0.8), P[1] + 1 + step * 0.4 + w2 * 0.3], [back(C[0] - 10 + t2 * 0.45), C[1] + 6]], CAPE, 1, { body: "cloak" });
  sh.line([C[0] - 6, C[1] + 4], [P[0] - 5.5 + t * 0.55, P[1] + 7 + step * 0.6], "d", 1.01);
  sh.line([C[0] - 8.5, C[1] + 8], [P[0] - 8.5 + t * 0.9 + w2 * 0.5, P[1] + 7.5 + step * 0.7], "d", 1.01);
  sh.stamp(QUIVER, C[0] - 9, C[1] + 0.5 + Math.round(vy * 0.6) + by, 1.5, { ax: 3, ay: 11 });
  // the far arm (the bow arm) and the bow in its fist
  armOf(sh, sF, eF, hdF, 2, true);
  const bw = p.bow ?? 0.25, cs = Math.cos(bw), sn = Math.sin(bw), Rb = (x, y) => [hdF[0] + x * cs - y * sn, hdF[1] + x * sn + y * cs];
  const dr = p.draw || 0, flex = dr * 2.6, top = Rb(-4 - flex, -20 + flex * 0.5), bot = Rb(-4 - flex, 20 - flex * 0.5);
  sh.tube([top, Rb(1 - flex * 0.35, -11 + flex * 0.2), Rb(1.8, 0), Rb(1 - flex * 0.35, 11 - flex * 0.2), bot], BOW_R, "nNb", 2.4, { lit: (u) => u < 0.45 });
  // the string: through the near fingers once she draws (over the chest, under the head and the near arm), else tip to tip
  const nock = dr > 0.12 ? hdN : null;
  if (nock) { sh.line(top, nock, "C", 5.5); sh.line(nock, bot, "C", 5.5); } else sh.line(top, bot, "c", 2.2);   // drawn, the string catches the light (cream), as the game's
  if (p.arrow > 0.5) {
    const a0 = nock || Rb(-4, 0), tx = hdF[0] + 1, ty = hdF[1] - 0.5, l = Math.hypot(tx - a0[0], ty - a0[1]) || 1, ux = (tx - a0[0]) / l, uy = (ty - a0[1]) / l, L = l + 2.5;
    const at = (d) => [a0[0] + ux * d, a0[1] + uy * d], z = nock ? 5.6 : 2.5;
    sh.line(at(0.5), at(L), "b", z);
    sh.line(at(L), at(L + 1.6), "C", z + 0.01);
    sh.line(at(0), at(1.6), "R", z + 0.01);
  }
  sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 2, "sSk", 2.6);
  // the loosed arrow (the game draws it as fx): on the first two frames after the loose, flying on ahead of the bow hand
  let loosed = -1;
  if (o.flight != null && p.arrow <= 0.5) {
    const was = (k) => o.flight(o.loop ? (((F.ph - k) % 1) + 1) % 1 : F.ph - k) > 0.5; loosed = was(o.step) ? 0 : was(2 * o.step) ? 1 : -1;
    if (loosed >= 0) {
      // it flies on along the shot's line (o.dir: level for the attack, raised high for the volley)
      const k = loosed, [ux, uy] = o.dir || [1, 0], O = [hdF[0], hdF[1] - 0.5], at = (d) => [O[0] + ux * d, O[1] + uy * d], d0 = 5 + 16 * k, d1 = 15 + 16 * k + (o.long || 0);
      sh.line(at(d0 - 5 - (o.long || 0)), at(d0 - 1), "y", 5.4);
      sh.line(at(d0 + 1), at(d1), "x", 5.5);
      sh.line(at(d1), at(d1 + 1.6), "y", 5.51);
      sh.line(at(d0), at(d0 + 1.6), "z", 5.51);
    }
  }
  // legs: one tapering tube each, the boot wider over the shin (its top the light cuff), then the foot as it rolls
  const leg = (h, k, an, z, q) => {
    sh.tube([h, k, an], LEG_R, "pPt", z);
    boot(sh, k, an, z + 0.1);
    const roll = q == null ? "flat" : rollOf(q);
    if (roll === "toe") sh.stamp(FOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 4 });
    else if (roll === "heel") sh.stamp(FOOT_HEEL, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 4 });
    else sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  };
  leg(hF, kF, anF, 3, o.walk ? F.ph + 0.5 : null); leg(hN, kN, anN, 4, o.walk ? F.ph : null);
  // the trunk in two: hips and skirt on P (the hem swings with the stride), chest and mantle on C (leads or trails the hips)
  const hem = o.walk ? Math.round(-0.9 * Math.sin(F.ph * TAU * 2 - 0.4)) : Math.round(-vx * 0.6);
  sh.stamp(nudge(HIPS, [5, 9, 0, 15], hem), P[0], P[1], 5, { ax: 7, ay: 7, ...GREEN });
  sh.stamp(CHEST, C[0], C[1], 5.1, { ax: 7, ay: 3, ...GREEN });
  // the head on N, its bob a beat late (it lags the chest by a pixel at each footfall); hair and feather thrown back after
  const hN0 = [N[0] + (p.hx || 0), N[1] + Math.round(R.clamp((lag1.N[1] - N[1]) * 0.8, -1, 1))];
  const tx = o.walk ? -(1 + 1.5 * (1 + Math.sin(F.ph * TAU * 2 - 2.2))) : R.clamp(-vx * 2.5 + (p.sway || 0) * 0.8 - 1, -4, 2);
  const ty = o.walk ? step * 1.2 : R.clamp(vy * 1.5, -1.5, 1.5);
  softHead(sh, hN0, 5.8, tx, ty);
  sh.stamp(p.blink ? HEAD_BLINK : HEAD, hN0[0], hN0[1], 6, { ax: 8, ay: HEAD_AY, body: "hair", fill: "hHo" });
  // the near arm in front of her: green sleeve welded to the mantle, cream cuff, light bracer, fist
  // reaching up past her head with no arrow drawn: behind her trunk and head, UNLESS the hand is back over her hair (clear
  // of the face): then the whole arm is drawn over the hair, so the arm flying back after the loose stays visible
  const overHair = hdN[0] + 2.5 < hN0[0] - 1.5;
  armOf(sh, sN, eN, hdN, (p.draw || 0) < 0.12 && hdN[1] < sN[1] - 1 && !overHair ? 4.9 : 7, false);
  // the loose: a pale streak behind the drawing hand as it flies back
  if (loosed === 0) { sh.line([hdN[0] + 4, hdN[1]], [hdN[0] + 1.5, hdN[1]], "y", 5.9); }   // under the head: never over her face
  return sk;
};

// ---- toward us: a true front head (FRONT_HEAD, fourth pass), the idle's own torso, the legs and arms walking down the screen ----
// End-on boots (owner, sixth page: "pidgeontoed"): a boot of real size (the shin's width and a pixel more, a toe cap, a
// sole), drawn per side with its toe turned a hair OUT; the screen-left one is the mirror in shape, re-lit so the light
// still comes from the upper left. Ankle column 3 (right) / 4 (left), sole on the last row.
// seventh page (owner: "they look like duck feet ... make wrens feet narrower"): NARROW and STRAIGHT, the shin's width and
// a pixel (6 across with the line), the toe cap straight ahead, no flare out, no tuck in; one drawing, both feet.
// Wren's own session (owner: "her feet also both like point to screen right, more straight on would be better"): the 6-wide
// boot sat one pixel off to screen-right of its 5-wide shin. Now END-ON and SYMMETRIC about the shin: the shin's own column
// carries down, the toe cap one pixel out on EACH side (7 across with the line), the lit stripe on the shin's middle column.
const FOOT_F = [".aJlJa.", "aJJlJja", "aJJlJja", "ajJJjja", ".aaaaa."];
const FOOT_UP = [".aJlJa.", "aJJlJja", "ajJJjja", ".aaaaa."];      // lifted: rises straight up, a row shorter
// a lifted foot reads as lifted: it rises a little more than the view's default and its knee comes up with it
// Toward / away from us the step must read at 1x (as the game's fig-archer-views.js does): the LIFTED leg bends (its
// boot rises 3-4 px and tucks a pixel toward the centre line, the knee sits low in the leg and a pixel out, so a kink
// shows), the planted leg stays straight under its hip, the hips shift a pixel over the planted foot, and the hands
// rise and fall 2 px against the legs. V.hem = which side's hem lifts over the raised knee (0 none).
const liftLegs = (V) => {
  const [a, b] = V.legs, d = a.lift - b.lift, plant = d > 0 ? b : a, shift = plant.side * R.clamp(Math.abs(d) / 2.5, 0, 1) * 0;   // owner: "she rocks just a bit too much side to side", then "her torso still jitters": no side shift and no sway end-on (each was a 1-px torso pop at 8 frames)
  for (const l of V.legs) {
    l.hip = [l.hip[0] + shift, l.hip[1]];
    // a lifted foot rises straight up under its own hip, a hair OUT (never tucked in toward the centre line: pigeon-toed)
    // owner: "walking towards us foot goes high": a natural step, not a march. The view lifts a foot by the side walk's
    // whole lift (up to ~3.3 px) and this added up to 3.6 more (nearly to the other knee); now the foot rises about half
    // the side lift (<= ~1.8 px), the step reading mostly as the foot coming toward / away from us
    const up = -l.lift * 0.45, out0 = 0;
    l.foot = [l.foot[0] + l.side * out0, l.foot[1] - up];
    const k = 0.5 + Math.min(0.14, l.lift * 0.05), out = Math.min(0.4, l.lift * 0.15);   // the knee only a hair out: a lifted leg comes toward us, it does not kink sideways
    l.knee = [l.hip[0] + (l.foot[0] - l.hip[0]) * k + l.side * out, l.hip[1] + (l.foot[1] - l.hip[1]) * k];
  }
  V.sx += shift; V.N = [V.N[0] + shift, V.N[1]];
  for (const arm of V.arms) {
    const same = V.legs.find((l) => l.side === arm.side), other = V.legs.find((l) => l.side !== arm.side);
    const dy = R.clamp((same.lift - other.lift) / 3, -1, 1) * 2;     // the hand comes up as the opposite foot plants
    arm.hd = [arm.hd[0], arm.hd[1] - dy]; arm.el = [arm.el[0], arm.el[1] - dy * 0.5]; arm.dy = dy;
  }
  V.hem = Math.abs(d) > 1.2 ? (d > 0 ? a.side : b.side) : 0;
  return V;
};
// the hem over a raised knee lifts a pixel: the stamp's lower rows on that side move up, its last row there goes
const liftHem = (rows, cx, side, r0) => {
  if (!side) return rows;
  const g = rows.map((r) => [...r]), H = g.length, inC = (i) => (side < 0 ? i <= cx : i > cx);
  for (let j = r0; j < H; j++) for (let i = 0; i < g[0].length; i++) if (inC(i)) g[j - 1][i] = j - 1 >= r0 ? rows[j][i] : g[j - 1][i];
  for (let i = 0; i < g[0].length; i++) if (inC(i)) g[H - 1][i] = ".";
  return g.map((r) => r.join(""));
};
// a TRUE FRONT head for walking toward us (fourth pass; hand-pixelled in the picked idle's letters, light from the upper
// left): the cap seen from the front (crown, the gold pin, the brim's bottom row the hat's mid green over the eyes), both
// eyes (navy lash over a cream glint and her green iris, the same way round on both: she looks at us; the far cheek and
// the far side of the nose a tone down, so the face is not mirrored), the rose mouth under the nose, auburn hair framing
// the face (lit on her right = screen left). Anchor col 8, row 17 (the collar), as the three-quarter head's.
// The feather and the ponytail are drawn as chains that trail (softFront), not in the stamp.
const FRONT_HEAD = [
  ".................",
  ".................",
  ".....aaaaa.......",
  "....avvvFFa......",
  "...avvvFFFFfa....",
  "...avvFFFFffa....",
  "..avFFFGFFffffa..",
  ".avvvvFFFFFffffa.",
  "avvvvFFFFFFFffffa",
  ".aaFFFFFFFFFFFaa.",
  ".aoHkaaSSSaasHha.",
  ".aoHkCiSSSCisHha.",
  ".aHHkSSSSsSssHha.",
  "..aHakSSmSSsaHa..",
  "..aHHaaSSsaaHHa..",
  "...aHa.aSsa.aha..",
  "......aSSsa......",
  "......asssa......",
];
const FRONT_BLINK0 = FRONT_HEAD.map((r, j) => (j === 11 ? r.replace("Ci", "aa").replace("Ci", "aa") : j === 10 ? r.replace("aa", "kS").replace("aa", "Ss") : r));
// the hat a row higher (owner): the crown and brim move up a row (the stamp's empty top row goes), a forehead row opens under the brim
const raiseFront = (rows) => [...rows.slice(1, 10), ".aoHkSSSSSSssHha.", ...rows.slice(10)];
const FRONT_UP = raiseFront(FRONT_HEAD), FRONT_BLINK = raiseFront(FRONT_BLINK0);
// toward us: the feather stands up off the crown's right and trails back (up the screen it cannot go: it rakes to the
// right and bobs), the ponytail hangs behind the head and swings out past her left jaw a beat after each step
const softFront = (sh, N, z, tx, ty) => {
  const hx = N[0], hy = N[1];
  const fb = [hx + 2, hy - 15], fm = [hx + 3.6 - tx * 0.2, hy - 17.2 + ty * 0.2], ft = [hx + 5 - tx * 0.45, hy - 18.6 + ty * 0.4];
  sh.tube([fb, fm], [1.5, 1.5], "cCC", z - 0.3, { lit: () => true });
  sh.tube([fm, ft], [1.5, 1.2], "rRR", z - 0.29, { lit: () => true });
  // HAIR B: no ponytail behind the head toward us; the plait comes forward over her right shoulder (drawFront)
};
// owner: "she rocks just a bit too much side to side in the towards and away walking": view sway 0.55 -> 0.2, the shift over
// the planted foot x0.4, the cape's side swing halved toward us and from behind, the back mantle no longer jogs on its own
// owner: "add a gentle shoulder sway too" (toward / away): the hips stay put; the shoulders (chest or mantle, head, arms,
// quiver, the cape's top) lean ONE pixel over the planted foot while she stands on one leg, and come back to the middle as
// the feet pass. Whole pixels, the upper body as one block, so it sways without the old jitter.
// Then (owner: "just a bit too far out", "make her just sway towards the bow and then back"): ONE way only: the lean comes
// while she stands on the leg on the bow's side and goes back to the middle for the other step (bow = screen side, +1 / -1).
const shoulderSway = (V, bow) => {
  const [a, b] = V.legs, d = a.lift - b.lift, plant = d > 0 ? b : a, so = Math.abs(d) > 0.6 && plant.side === bow ? bow : 0;
  V.N = [V.N[0] + so, V.N[1]];
  for (const arm of V.arms) { arm.sh = [arm.sh[0] + so, arm.sh[1]]; arm.el = [arm.el[0] + so, arm.el[1]]; arm.hd = [arm.hd[0] + so, arm.hd[1]]; }
  return so;
};
const drawFront = (sh, F) => {
  softSeam(sh);
  const V = liftLegs(viewPose(F, BONES, 1, { sway: 0, hipW: 3.8, footW: 3.8 })), { sk, lag1 } = F, { P, C } = sk, by = Math.round(P[1]) - P[1], sx = V.sx;
  const ux = sx + shoulderSway(V, 1);                                // toward us the bow is on screen-right                                   // the shoulders' x (the hips stay on sx)
  const step = Math.sin(F.ph * TAU * 2 - 1.9), t = 1.6 * Math.sin(F.ph * TAU * 2 - 1.3);
  // toward us the cape hangs behind her, longer now (to the back of the knee) and wider at the hem than the shoulders: it
  // shows past both hips and behind the legs, its hem swinging a beat behind the step (the corners lag more than the middle)
  const w2 = Math.sin(F.ph * TAU * 2 - 2.4);
  sh.poly([[ux - 7.5, C[1] + 1], [ux + 7.5, C[1] + 1], [sx + 9, P[1]], [sx + 9.5 + t * 0.25, P[1] + 8.5 + step * 0.6], [sx + 4 + t * 0.15, P[1] + 9.5 + w2 * 0.6],
    [sx - 3 + t * 0.15, P[1] + 9.5 - w2 * 0.5], [sx - 9.5 + t * 0.25, P[1] + 8.5 + step * 0.6], [sx - 9, P[1]]], CAPE, 1, { body: "cloak" });
  sh.stamp(QUIVER, ux - 9, C[1] + 0.5 + by, 1.5, { ax: 3, ay: 11 });
  const [aN, aF] = V.arms;
  // the bow upright in the far fist, at her side; the fist rises and falls a pixel with the arm's swing
  const bh = [ux + 11.5, C[1] + 7.5 + by - Math.round(aF.dy)];
  armOf(sh, aF.sh, [ux + 9.5, C[1] + 4.5], bh, 2, true);
  sh.line([bh[0] - 2.5, bh[1] - 20], [bh[0] - 2.5, bh[1] + 20], "c", 2.2);
  sh.tube([[bh[0] - 1.5, bh[1] - 21], [bh[0] + 1, bh[1] - 11], [bh[0] + 1.6, bh[1]], [bh[0] + 1, bh[1] + 11], [bh[0] - 1.5, bh[1] + 21]], BOW_R, "nNb", 2.4, { lit: (u) => u < 0.45 });
  sh.tube([bh, [bh[0] + 0.01, bh[1]]], 2, "sSk", 2.6);
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = 3 + (l.fwd > 0 ? 0.5 : 0);
    sh.tube([l.hip, l.knee, l.foot], LEG_R, "pPt", z);
    boot(sh, l.knee, l.foot, z + 0.1);
    if (l.lift > 1.2) sh.stamp(FOOT_UP, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 3 });
    else sh.stamp(FOOT_F, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 4 });
  }
  const hem = Math.round(-0.9 * Math.sin(F.ph * TAU * 2 - 0.4));
  sh.stamp(liftHem(nudge(HIPS, [5, 9, 0, 15], hem), 7, V.hem, 6), sx, P[1], 5, { ax: 7, ay: 7, ...GREEN });
  // owner: "her torso still jitters too much" (toward us): the chest no longer jogs a pixel on its own, and it rides the hips
  // as one block (its height = the hips' rounded row + the rounded spine), so chest and skirt never pop on different frames
  const cyF = Math.round(P[1]) + Math.round(C[1] - P[1]);
  sh.stamp(CHEST, ux, cyF, 5.1, { ax: 7, ay: 3, ...GREEN });
  const hN0 = [V.N[0], V.N[1] + by + Math.round(R.clamp((lag1.N[1] - sk.N[1]) * 0.8, -1, 1))];
  softFront(sh, hN0, 6, -(1 + 1.2 * (1 + Math.sin(F.ph * TAU * 2 - 2.2))), step);
  // HAIR B: the plait comes out from behind the lock on her right (screen-left, away from the bow), over the shoulder and
  // down her front to the chest: over the mantle, under the head and her near arm. It eases a pixel out over the collar,
  // then hangs; its lower half swings a pixel side to side a beat behind the step
  const swF = Math.sin(F.ph * TAU - 1.2);
  const BF = braidRows(10, (r) => (r < 2 ? 0 : 1) + swF * 1.3 * Math.pow(Math.max(0, r - 3) / 6, 1.4));
  sh.stamp(BF.rows, hN0[0] - 5, hN0[1] - 4, 5.95, { ax: BF.ax, ay: 0, body: "hair" });
  sh.stamp(FRONT_UP, hN0[0], hN0[1], 6, { ax: 8, ay: 17, body: "hair", fill: "hHo" });
  armOf(sh, aN.sh, aN.el, aN.hd, 7, false);
  return V;
};

// ---- away from us: head, back and quiver cut from round 22's back drawing (hero-new-wren-back.js STAND; drawings
// only, none of its motion), legs and arms from the side walk's skeleton (viewPose, s = -1).
// Her right (near) side is on screen-RIGHT from behind; the bow is in her LEFT fist, screen-left.
// The BACK stack (art/briefs/views-artist.md; here higher z = nearer us = further behind her):
//   1 bow, 2-2.5 legs, 3.6 fists, 4.3 arms, 5 cloak + mantle + quiver, 5.6 ponytail, 6 head.
const BK_HEAD = cut(BK0, { 0: [10, 24], 1: [10, 24], 2: [10, 24], 3: [10, 24], 4: [10, 24], 5: [10, 24], 6: [10, 24], 7: [10, 24], 8: [10, 24], 9: [10, 24], 10: [11, 24], 11: [11, 22], 12: [11, 22], 13: [11, 22], 14: [11, 22], 15: [11, 22], 16: [11, 22] });   // x0 = 10, y0 = 0
for (const [j, r] of [[11, "aooHHHHHHhha"], [12, "aooHHHHHHhha"], [13, "aooHHHHHHhha"], [14, "aooHHHHHhhha"], [15, "..aoHHHHhha."], [16, "..aaaGGggaa."]]) BK_HEAD[j] = BK_HEAD[j].slice(0, 1) + r + BK_HEAD[j].slice(13);
// the hat a row higher (owner): a hair row opens under the hat's rim (the head grows by a row; anchor row 18)
BK_HEAD.splice(11, 0, BK_HEAD[11]);
// HAIR B: the back of the head is hair pulled smoothly back and down into the plait: two dark partings between the locks
// close in toward the nape, the lit locks on the upper left, the far right in shadow; the old tie (gold) goes, the head
// narrows into the plait's first lock (cols 5-9 at row 17 = the plait's columns under it)
for (const [j, r] of [[11, ".aoooooHHHhha.."], [12, ".aooohooHhHha.."], [13, ".aooHhoHHhHha.."], [14, ".aoHHHhohHhha.."], [15, ".aHHHHhohhhha.."],
  [16, "...aHHhohhha..."], [17, "....aaoHha....."]]) BK_HEAD[j] = r;
const BK_TIP = [0, 2, 10, 14];        // the feather's tip (stamp rows / cols)
const BK_BODY = (() => {
  const rows = cut(BK0, { 10: [23, 28], 11: [23, 28], 12: [23, 28], 13: [23, 28], 14: [23, 28], 15: [23, 28], 16: [23, 28], 17: [8, 28], 18: [8, 28], 19: [8, 28], 20: [8, 28], 21: [8, 28], 22: [10, 26], 23: [10, 26], 24: [10, 26], 25: [10, 26], 26: [9, 26], 27: [9, 26], 28: [10, 25], 29: [10, 26], 30: [10, 26], 31: [10, 26], 32: [10, 26], 33: [10, 26], 34: [10, 26], 35: [10, 26], 36: [10, 26], 37: [10, 26], 38: [10, 26] });   // x0 = 8, y0 = 10 (the quiver's fletchings stand from row 10)
  // the ponytail is its own stamp: under it, the mantle (light on the left, as the light falls)
  rep(rows, 7, 8, "aaaa"); rep(rows, 8, 7, "vFFFFF"); rep(rows, 9, 7, "FFFFF"); rep(rows, 10, 8, "FFFF"); rep(rows, 11, 8, "aFa");
  // the round-22 left arm's bracer edge and the sleeve stub at col 9: painted out (the rig draws the arms)
  rep(rows, 16, 1, "a"); rep(rows, 17, 1, "a");
  return rows;
})();
const BK_MANT = BK_BODY.slice(0, 18).map((r, j) => (j < 7 ? r : j < 15 ? [...r].map((ch) => TO_COWL[ch] || ch).join("") : [...r].map((ch, i) => (i <= 12 ? (ch === "q" ? ch : ".") : ch)).join("")));   // below the mantle (row 14, its edge) only the quiver: the cape is the poly
// the ponytail: four wide with its line, a dark right edge, so the mantle shows on both sides (column 2 = under the neck)
const BK_TAIL = [".aHha.", ".aHha.", ".aHha.", ".aHha.", ".aha..", "..a..."];
// heels from behind, per side: the shin's width and a pixel, the toe just showing past the heel on the OUTER side
const FOOT_B = [".aJlJa.", "aJJlJja", "ajJJjja", ".aaaaa."];               // a heel from behind: symmetric about the shin, straight
const FOOT_BUP = [".aJlJa.", "ajlllja", ".aaaaa."];                           // lifted: the sole shows
const drawBack = (sh, F) => {
  softSeam(sh);
  const V = liftLegs(viewPose(F, BONES, -1, { sway: 0, shW: 8.2, hipW: 3.8, footW: 3.8 })), { sk } = F, { P } = sk, by = Math.round(P[1]) - P[1], sx = V.sx;
  const ux = sx + shoulderSway(V, -1);                               // from behind the bow is on screen-left
  const [aN, aF] = V.arms;                                       // aN on screen-right (her right), aF screen-left (the bow)
  // owner: "from behind her left arm is behind the cape, it should be pretty hidden. Same with right, could be more
  // hidden." Both arms hang in close under the cape (drawn, at a lower depth); only the bow fist shows, at the cape's
  // edge, where it holds the bow. Her right arm hangs wholly inside the cape's edge.
  const ax = (a, sh, el, hd) => { a.sh = [ux + a.side * sh, a.sh[1]]; a.el = [ux + a.side * el, a.el[1]]; a.hd = [ux + a.side * hd, a.hd[1]]; };
  ax(aN, 5.6, 6.2, 6.5); ax(aF, 6, 8.4, 10.2);
  // the bow upright 1.5 px outboard of the left fist: the stave's curve outside the arm, the string inboard
  const bh = [Math.round(aF.hd[0]) - 1.5, Math.round(aF.hd[1] + by)];
  sh.tube([[bh[0] + 1, bh[1] - 21], [bh[0] - 1.2, bh[1] - 11], [bh[0] - 1.8, bh[1]], [bh[0] - 1.2, bh[1] + 11], [bh[0] + 1, bh[1] + 21]], BOW_R, "nNb", 1, { lit: (u) => u < 0.45 });
  sh.line([bh[0] + 2.2, bh[1] - 20], [bh[0] + 2.2, bh[1] + 20], "c", 0.9);
  // legs: the one stepping away (up the screen) is further from us, so lower
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = 2 + (l.fwd > 0 ? 0.5 : 0);
    sh.tube([l.hip, l.knee, l.foot], LEG_R, "pPt", z);
    boot(sh, l.knee, l.foot, z + 0.1);
    if (l.lift > 1.2) sh.stamp(FOOT_BUP, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 2 });
    else sh.stamp(FOOT_B, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 3 });
  }
  // fists (small, no highlight), then both arms at one depth just over the torso, under the cloak and quiver
  sh.tube([aN.hd, [aN.hd[0] + 0.01, aN.hd[1]]], 1.8, "sSS", 3.6);
  sh.tube([aF.hd, [aF.hd[0] + 0.01, aF.hd[1]]], 2, "sSk", 5.2);              // the bow fist: over the cape's edge, on the bow
  for (const a of [aN, aF]) { sh.tube([a.sh, a.el], [2.1, 2], "fFv", 4.3); sh.tube([a.el, [a.hd[0], a.hd[1] - 1]], [2.4, 2.1], "Nbb", 4.35); }
  // the cape: one darker-green garment from under the mantle to the back of the knee (hem P + 9, was ~ P + 5), wider at
  // the hem than the shoulders; its hem swings side to side a beat behind the step (the corners further than the middle)
  // and two folds swing with it. Drawn over both arms.
  // lead's review: a DRAPED cloak from behind, not a box. Narrow under the mantle (+-7.7), a bell that flares to +-10.5 at
  // the hem (her shoulders + 2), three long folds as stripes (a lit edge on the upper left of each, a dark trough beside it)
  // that sway with the stride, and an uneven hem: the fold tips hang lower than the hollows between, the corners at
  // different heights, the whole hem tilting a beat behind the legs (the side over the stepping leg lower)
  const hs = 0.9 * Math.sin(F.ph * TAU - 1.6), hs2 = Math.sin(F.ph * TAU * 2 - 2.2), cx = ux, C1 = sk.C[1], hy = P[1] + 8.5;
  const tilt = 0.9 * Math.sin(F.ph * TAU - 2.2);                   // + : her right (screen-right) hangs lower
  const kl = V.hem < 0 ? -1 : 0, kr = V.hem > 0 ? -1 : 0;        // the corner over a lifted knee rides up a pixel
  const hemY = (x) => hy + tilt * (x / 10);
  const folds = [-5, 0.5, 5.5].map((x0, n) => ({ top: [cx + x0 * 0.75, C1 + 5], bot: [cx + x0 + hs * (0.7 + 0.15 * n), hemY(x0) + 1 + (n === 1 ? hs2 * 0.4 : -hs2 * 0.3)] }));
  sh.poly([[cx - 7.6, C1 + 3], [cx + 7.8, C1 + 3], [cx + 8.4, C1 + 7], [cx + 9.1 + hs * 0.1, C1 + 11], [cx + 9.8 + hs * 0.25, P[1] - 1], [cx + 10.5 + hs * 0.6, hemY(10) - 0.6 + kr],
    [folds[2].bot[0] + 1.6, folds[2].bot[1] + 0.2], [folds[2].bot[0] - 1.4, folds[2].bot[1] - 0.2], [(folds[1].bot[0] + folds[2].bot[0]) / 2, hemY(3) - 1],
    [folds[1].bot[0] + 1.6, folds[1].bot[1] + 0.2], [folds[1].bot[0] - 1.4, folds[1].bot[1] - 0.2], [(folds[0].bot[0] + folds[1].bot[0]) / 2, hemY(-2.5) - 1],
    [folds[0].bot[0] + 1.6, folds[0].bot[1] + 0.2], [folds[0].bot[0] - 1.4, folds[0].bot[1] - 0.2],
    [cx - 10.3 + hs * 0.6, hemY(-10) - 0.4 + kl], [cx - 9.6 + hs * 0.25, P[1] - 1], [cx - 8.9 + hs * 0.1, C1 + 11], [cx - 8.2, C1 + 7]], CAPE, 5, { body: "cape",
    // under the cowl's edge the cape is in its shadow: no lit band along its top (it read as a second seam line)
    tone: (i, j, ch, T) => (j <= Math.round(sh.gy(C1 + 3)) + 2 && ch === T.l ? T.b : null) });
  for (const f of folds) {
    sh.line([f.top[0] - 1, f.top[1] + 1], [f.bot[0] - 1, f.bot[1] - 1.5], "e", 5.01);       // the fold's lit ridge
    sh.line([f.top[0] + 1, f.top[1] + 2], [f.bot[0] + 1, f.bot[1] - 1.2], "d", 5.01);       // its shadowed side
  }
  // the mantle (rows 7-14: the short shoulder capelet, the tunic's green) and the quiver over the cape; below the mantle
  // round 22's back drawing is already the cape: its rows are recoloured to the cape's green and the poly carries them on
  sh.stamp(BK_MANT, ux, Math.round(P[1]) + Math.round(sk.C[1] - P[1]), 5.1, { ax: 9, ay: 11 });   // rides the hips as one block (owner: torso jitter)
  // HAIR B: the plait hangs from the nape down her back over the cape's top to mid-back; it swings side to side a beat
  // behind the step (the tip furthest, the top held by the head), its top rides the head's late bob so it never parts
  const sw = Math.sin(F.ph * TAU - 1.2), lateB = Math.round(R.clamp((F.lag1.N[1] - sk.N[1]) * 0.8, -1, 1));
  const BR = braidRows(11, (r) => sw * 2.2 * Math.pow(r / 10, 1.6));
  sh.stamp(BR.rows, V.N[0], V.N[1] + by + lateB, 5.6, { ax: BR.ax, ay: 0, body: "hair" });
  const late = Math.round(R.clamp((F.lag1.N[1] - sk.N[1]) * 0.8, -1, 1));
  sh.stamp(nudge(BK_HEAD, BK_TIP, Math.sin(F.ph * TAU * 2 - 1.9) < -0.35 ? 1 : 0), V.N[0], V.N[1] + by + late, 6, { ax: 7, ay: 18 });
  return V;
};

// ---- the side clips: the game's own poses (fig-archer.js CLIPS), strides and bobs x K ----
// STANDING TALLER (owner: "in her standing animation, can you stand her up a bit more, she is crouched at the knees"): the
// rig sets the hips 0.7 px under a straight leg, so with the feet set wide a standing knee sat at ~149 degrees. standTall
// sets the hips' height from the planted feet (straightWalk's own rule: the straighter planted leg at `knee` degrees) and
// keeps the pose's own sink (`drop`) on top, so a key that sinks still sinks. Idle 173; the shots 168 (a slight brace).
export const standTall = (p, knee = 173, B = BONES) => { const s = straightWalk(p, B, { knee }); return { ...s, drop: (s.drop ?? 0) + (p.drop || 0) }; };
const READY = { aw: 0, aF: [0.72, 0.78, 0], bow: 0.32, aN: [0.42, 0.74, 0], draw: 0, arrow: 0, fN: [-1.8, 0], fF: [2, 0] };
const SIDE = {
  walk: {
    n: 8, ms: 680, loop: true, lag: 0.08,
    pose: (ph) => { const w = R.walkPose(ph, { stride: 5.6 * K * 0.92, lift: 2.8 * K, swing: 0.5, bob: 1.2 * K }), a = Math.cos(ph * TAU); return straightWalk(spreadWalk({ ...w, aF: [0.62 + 0.14 * a, 0.74, 0], bow: 0.5 + 0.08 * a, draw: 0, arrow: 0 }), WALK_BONES); },   // fourth pass: knees straight at heel strike and mid-stance
  },
  // the game's idle: a slow breath (rise), the bow arm settling, a sway, a blink (fourth pass: renamed from `stand`)
  idle: {
    n: 8, ms: 1900, loop: true, lag: 0.1,
    pose: (ph) => { const b = Math.sin(ph * TAU), b2 = Math.sin(ph * TAU - 1); return standTall(spread({ ...READY, rise: (0.5 + 0.5 * b) * K, aF: [0.72, 0.78 - 0.03 * (0.5 + 0.5 * b), 0], bow: 0.32 + 0.02 * b2, sway: b2 * 0.8, blink: ph >= 0.5 && ph < 0.62 ? 1 : 0 })); },
  },
};
SIDE.attack = {
  n: 14, ms: 1000, loop: false, lag: 0.06,
  pose: (ph) => standTall(spread(R.sampleKeys(zeroFwd([
    { t: 0, p: { ...READY, arrow: 1 } },
    // the string hand reaches out straight to the string (the elbow changes side ONLY here, where the arm is straight),
    // then draws back with the elbow kept BACK and UP (flip 1) (owner, sixth page: "her arm goes upside down when she shoots")
    { t: 0.14, e: "io", p: { aw: 0.4, aF: [1.05, 0.86, 0], bow: 0.12, aN: [1.45, 0.99, 0], draw: 0.1, arrow: 1, twist: -0.2, fN: [-1.8, 0], fF: [2, 0] } },
    { t: 0.15, e: "lin", p: { aw: 0.42, aF: [1.07, 0.87, 0], bow: 0.115, aN: [1.45, 0.99, 1], draw: 0.12, arrow: 1, twist: -0.22, fN: [-1.82, 0], fF: [2.02, 0] } },
    // the hand comes back LEVEL under the chin (the near shoulder coming forward under it), elbow straight back
    { t: 0.25, e: "io", p: handAt({ aw: 0.7, rx: -0.3, lean: -0.03, twist: -0.45, rise: 0.3, aF: [1.3, 0.94, 0], bow: 0.06, draw: 0.5, arrow: 1, fN: [-2.1, 0], fF: [2.3, 0] }, [5, -2], 3) },
    { t: 0.32, e: "io", p: handAt({ aw: 0.85, rx: -0.45, lean: -0.045, twist: -0.6, rise: 0.45, aF: [1.42, 0.98, 0], bow: 0.02, draw: 0.8, arrow: 1, fN: [-2.3, 0], fF: [2.5, 0] }, [1, -2.1]) },
    { t: 0.4, e: "out", p: handAt({ aw: 1, rx: -0.6, lean: -0.06, twist: -0.7, rise: 0.6, aF: [1.5, 1, 0], bow: 0, draw: 1, arrow: 1, fN: [-2.4, 0], fF: [2.6, 0] }, [-1, -2.2]) },
    { t: 0.58, e: "io", p: handAt({ aw: 1, rx: -0.8, lean: -0.08, twist: -0.8, rise: 1, aF: [1.52, 1, 0], bow: 0, draw: 1, arrow: 1, fN: [-2.4, 0], fF: [2.6, 0] }, [-1.5, -2.2]) },
    { t: 0.64, e: "in3", p: { aw: 1, rx: -0.3, lean: -0.02, twist: -1, rise: 0.6, aF: [1.46, 1, 0], bow: 0.16, aN: [2.5, 0.48, 1], draw: 0, arrow: 0, fN: [-2.4, 0], fF: [2.6, 0] } },
    // the hand flies back past the ear, elbow back and up; it folds down by the neck (elbow still up behind her), reaches
    // out straight again to nock the next arrow (where the elbow changes side back), and settles
    { t: 0.78, e: "out", p: { aw: 0.4, rx: 0, lean: 0, twist: -0.8, aF: [1.3, 0.96, 0], bow: 0.24, aN: [2.66, 0.46, 1], draw: 0, arrow: 0, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.86, e: "io", p: { aw: 0.4, twist: -0.4, aF: [1.15, 0.9, 0], bow: 0.18, aN: [2.2, 0.32, 1], draw: 0, arrow: 0, fN: [-2.1, 0], fF: [2.3, 0] } },
    { t: 0.925, e: "io", p: { aw: 0.4, aF: [1.05, 0.86, 0], bow: 0.12, aN: [1.5, 0.99, 1], draw: 0.1, arrow: 1, twist: -0.2, fN: [-1.8, 0], fF: [2, 0] } },
    { t: 0.93, e: "lin", p: { aw: 0.4, aF: [1.04, 0.86, 0], bow: 0.12, aN: [1.49, 0.99, 0], draw: 0.1, arrow: 1, twist: -0.2, fN: [-1.8, 0], fF: [2, 0] } },
    { t: 1, e: "io", p: { ...READY, arrow: 1 } },
  ]), ph)), 168),
};
// ---- Arrow Volley (the game's `sky` clip: full draw aimed high, the loose, the reach to the quiver, the nock; 4 frames
// 400 ms in the game). Here the same keys as a loop of 8 frames, 800 ms (the same 100 ms a pose), so each reads at 1x.
// Numbers changed from the game's SKY, because this build's near shoulder sits ~6 px further back than the game's:
// the bow arm is raised to 2.45 (game 2.2) and the draw hand set at the chin (aN [1.66, 0.64]) so the shot's line runs
// chin -> bow hand, 38 degrees up, under the face; the nock keeps the drawing elbow up (flip 1) so the elbow never
// pops between nock and draw. Sixth page (owner: "her arm goes upside down"): the loose sends the hand back past the ear
// with the elbow back and up; the arm goes up straight (the elbow changes side only there), reaches back over the
// shoulder to the quiver with the elbow UP, goes up straight again and comes forward to the nock behind her head (draw 0)
// until it is below the chin, so the arm never crosses the face.
const SKY_DIR = [Math.cos(-0.66), Math.sin(-0.66)];
const V_NOCK = { aF: [1.8, 0.85, 0], bow: -0.2, aN: [1.62, 0.92, 1], draw: 0.2, arrow: 1, lean: -0.03, twist: -0.4, hy: -0.2, rise: 0.2 };
const V_DRAW = { aF: [2.45, 1, 0], bow: -0.66, aN: [1.66, 0.64, 1], draw: 1, arrow: 1, lean: -0.1, twist: -0.7, rise: 0.8, hy: -0.6 };
SIDE.volley = {
  n: 8, ms: 800, loop: true, lag: 0.06,
  pose: (ph) => standTall(spread({ fN: [-2.4, 0], fF: [2.6, 0], ...R.sampleKeys([
    { t: 0, p: V_NOCK },
    { t: 0.12, e: "io", p: handAt({ ...R.mixPose(V_NOCK, V_DRAW, 0.5), draw: 0.6 }, [2.5, -2]) },
    { t: 0.22, e: "io", p: handAt(V_DRAW, [-1, -2.2]) },
    { t: 0.4, e: "io", p: handAt({ ...V_DRAW, rise: 0.95, lean: -0.11, draw: 1.1 }, [-1.4, -2.2]) },
    { t: 0.48, e: "in3", p: { aF: [2.4, 1, 0], bow: -0.52, aN: [2.5, 0.48, 1], draw: 0, arrow: 0, lean: -0.06, twist: -0.9, rise: 0.5, hy: -0.6 } },
    { t: 0.56, e: "out", p: { aF: [2.25, 0.98, 0], bow: -0.42, aN: [3.14, 0.995, 1], draw: 0, arrow: 0, lean: -0.05, twist: -0.85, rise: 0.6, hy: -0.5 } },
    { t: 0.565, e: "lin", p: { aF: [2.24, 0.98, 0], bow: -0.42, aN: [3.14, 0.995, 0], draw: 0, arrow: 0, lean: -0.05, twist: -0.85, rise: 0.6, hy: -0.5 } },
    { t: 0.66, e: "io", p: { aF: [2.1, 0.96, 0], bow: -0.34, aN: [3.63, 0.31, 0], draw: 0, arrow: 0, lean: -0.03, twist: -0.8, hy: -0.3 } },
    { t: 0.78, e: "io", p: { aF: [1.95, 0.92, 0], bow: -0.28, aN: [3.14, 0.995, 0], draw: 0, arrow: 0, lean: -0.03, twist: -0.6, hy: -0.3, rise: 0.2 } },
    { t: 0.785, e: "lin", p: { aF: [1.95, 0.92, 0], bow: -0.28, aN: [3.14, 0.995, 1], draw: 0, arrow: 0, lean: -0.03, twist: -0.6, hy: -0.3, rise: 0.2 } },
    { t: 1, e: "io", p: V_NOCK },
  ].map((k) => ({ ...k, p: { fwdN: 0, fN: [-2.4, 0], fF: [2.6, 0], ...k.p } })), ph) }), 168),
};
// ---- Heartseeker: the attack's own keys stretched into a long, held, aimed shot. Raise and draw with the chest leaning
// back (anticipation), a held full draw that shakes faintly as it is held (the bow hand, the string hand and the
// chest tremble by a fraction of a pixel, growing), the loose (in3), the string hand flying back past the shoulder and
// the chest driving after the shot (follow-through, overshoot), the settle and the next arrow. 16 frames, 1400 ms.
const H_DRAW = { aw: 1, rx: -0.8, lean: -0.09, twist: -0.8, rise: 1, aF: [1.52, 1, 0], bow: 0, aN: [1.47, 0.68, 1], draw: 1, arrow: 1, hy: -0.2, fN: [-2.6, 0], fF: [2.8, 0] };
const shake = (ph) => { const a = 0.9 * R.clamp((ph - 0.3) / 0.32, 0, 1) * (ph < 0.66 ? 1 : 0), s = Math.sin(ph * TAU * 7.5 + 0.8) * a; return s; };
SIDE.heart = {
  n: 16, ms: 1400, loop: false, lag: 0.05,
  pose: (ph) => {
    const p = R.sampleKeys(zeroFwd([
      { t: 0, p: { ...READY, arrow: 1 } },
      { t: 0.1, e: "io", p: { aw: 0.4, aF: [1.05, 0.86, 0], bow: 0.12, aN: [1.45, 0.99, 0], draw: 0.1, arrow: 1, twist: -0.2, drop: 0.4, fN: [-2, 0], fF: [2.2, 0] } },
      { t: 0.105, e: "lin", p: { aw: 0.41, aF: [1.06, 0.86, 0], bow: 0.12, aN: [1.45, 0.99, 1], draw: 0.12, arrow: 1, twist: -0.21, drop: 0.4, fN: [-2, 0], fF: [2.2, 0] } },
      { t: 0.16, e: "io", p: handAt({ ...H_DRAW, aw: 0.7, rx: -0.4, lean: -0.04, twist: -0.45, rise: 0.4, aF: [1.3, 0.94, 0], draw: 0.5 }, [5, -2], 3) },
      { t: 0.21, e: "io", p: handAt({ ...H_DRAW, aw: 0.85, rx: -0.6, lean: -0.07, twist: -0.6, rise: 0.6, aF: [1.42, 0.98, 0], draw: 0.8 }, [1, -2.1]) },
      { t: 0.26, e: "out", p: handAt({ ...H_DRAW, rx: -0.9, lean: -0.11, rise: 0.8, hy: -0.4 }, [-1, -2.2]) },
      { t: 0.34, e: "io", p: handAt({ ...H_DRAW }, [-1, -2.2]) },
      { t: 0.64, e: "io", p: handAt({ ...H_DRAW, draw: 1.15, rise: 1.1, lean: -0.1 }, [-1.6, -2.2]) },
      { t: 0.68, e: "in3", p: { aw: 1, rx: -0.2, lean: 0.02, twist: -1.05, rise: 0.6, aF: [1.5, 1, 0], bow: 0.1, aN: [2.5, 0.48, 1], draw: 0, arrow: 0, hx: 0.4, fN: [-2.6, 0], fF: [2.8, 0] } },
      { t: 0.78, e: "out", p: { aw: 0.6, rx: 0.2, lean: 0.03, twist: -0.95, rise: 0.4, aF: [1.45, 1, 0], bow: 0.18, aN: [2.66, 0.46, 1], draw: 0, arrow: 0, hx: 0.5, fN: [-2.6, 0], fF: [2.8, 0] } },
      { t: 0.85, e: "io", p: { aw: 0.4, twist: -0.4, aF: [1.15, 0.9, 0], bow: 0.18, aN: [2.2, 0.32, 1], draw: 0, arrow: 0, hx: 0.2, fN: [-2.3, 0], fF: [2.5, 0] } },
      { t: 0.92, e: "io", p: { aw: 0.4, aF: [1.05, 0.86, 0], bow: 0.12, aN: [1.5, 0.99, 1], draw: 0.1, arrow: 1, twist: -0.2, fN: [-2, 0], fF: [2.2, 0] } },
      { t: 0.925, e: "lin", p: { aw: 0.4, aF: [1.04, 0.86, 0], bow: 0.12, aN: [1.49, 0.99, 0], draw: 0.1, arrow: 1, twist: -0.2, fN: [-2, 0], fF: [2.2, 0] } },
      { t: 1, e: "io", p: { ...READY, arrow: 1 } },
    ]), ph), k = shake(ph);
    return standTall(spread({ ...p, rise: p.rise + 0.35 * k, aF: [p.aF[0] + 0.03 * k, p.aF[1], p.aF[2]], aN: [p.aN[0] - 0.035 * k, p.aN[1], p.aN[2]], bow: p.bow + 0.025 * k }), 168);
  },
};
// THE DRAWING ARM NEVER UPSIDE DOWN (owner, sixth page): with the near hand above the shoulder, its elbow must not sit
// below the line from shoulder to hand ("below" = the side of that line facing the ground; a line straight up counts its
// back side as up). Every side clip is checked; any such frame goes to PROBLEMS.
const upsideDown = (sk) => {
  const s = sk.sN, e = sk.eN, h = sk.hdN;
  if (h[1] >= s[1] - 1) return [];
  const d = [h[0] - s[0], h[1] - s[1]];
  let n = [d[1], -d[0]];
  if (n[1] > 1e-6 || (Math.abs(n[1]) <= 1e-6 && n[0] > 0)) n = [-n[0], -n[1]];
  const side = ((e[0] - s[0]) * n[0] + (e[1] - s[1]) * n[1]) / (Math.hypot(...n) || 1);
  return side < -0.3 ? [`the drawing arm is upside down: elbow ${side.toFixed(1)} px below the shoulder-hand line with the hand up`] : [];
};
// and at full draw the elbow lies back LEVEL with the hand, as the game's: more than 1.5 px above the hand is a problem
const elbowUp = (sk) => ((sk.p.draw || 0) > 0.8 && sk.eN[1] < sk.hdN[1] - 1.5 ? [`full draw with the elbow ${(sk.hdN[1] - sk.eN[1]).toFixed(1)} px above the drawing hand`] : []);
const checkArm = (sk, B) => [...checkSide(sk, B), ...upsideDown(sk), ...elbowUp(sk)];
const out = {}; export const PROBLEMS = [];
// owner: "her torso still jitters too much" (toward / away): the side walk's bob (the hips ~2 px up and down, twice a
// stride) made the whole torso jump a pixel on 4 of 8 frames; damped to 35% it was dead still (owner: "now it doesnt moove at
// all?"). At 70% it is one clean 1-px bob: down as each foot lands, up while passing over it, the same both steps: every
// point of the skeleton (and its lag copies) moves by the same amount, so nothing separates; the feet stay on the ground.
const BOB_P0 = (() => { let t = 0; for (let f = 0; f < SIDE.walk.n; f++) t += R.frameAt(SIDE.walk, f, BONES).sk.P[1]; return t / SIDE.walk.n; })();
const calmSk = (sk, k = 0.7) => { if (!sk) return sk; const dy = (sk.P[1] - BOB_P0) * (1 - k), o = { ...sk }; for (const key of Object.keys(sk)) { const v = sk[key]; if (Array.isArray(v) && v.length === 2 && typeof v[0] === "number") o[key] = [v[0], v[1] - dy]; } return o; };
const calm = (F) => ({ ...F, sk: calmSk(F.sk), lag1: F.lag1 && calmSk(F.lag1), lag2: F.lag2 && calmSk(F.lag2) });
for (const [name, drawView] of [["front", drawFront], ["back", drawBack]]) {
  const b = bake({ w: 44, h: H, ox: 20.5, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, calm(F)); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const atk = name === "attack" || name === "heart" || name === "volley";        // the shots' sheets are wider: the loosed arrow flies on past the bow
  const b = bake({ w: atk ? 82 : W, h: H, ox: OX, clip, bones: name === "walk" ? WALK_BONES : BONES, name, check: checkArm, draw: (sh, F) => drawSide(sh, F, { walk: name === "walk", flight: atk ? (q) => clip.pose(q).arrow : null, step: clip.loop ? 1 / clip.n : 1 / (clip.n - 1), loop: clip.loop, dir: name === "volley" ? SKY_DIR : null, long: name === "heart" ? 6 : 0 }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = out;
