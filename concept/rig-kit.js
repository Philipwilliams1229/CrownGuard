// ============ THE RIG KIT (concept; art/CHARACTER-DESIGN.md section 6, "Promote the helpers") ============
// The helpers the five hero sessions wrote privately, made shared so every roster figure gets the owner's rules for
// free: straight standing knees, the end-on walk's legs (THE FEET RULE), a steady torso, the one-way shoulder sway,
// attacks that blend in from the idle, the pauldron that turns with the arm, the end-on foot stamps.
// Each helper is the hero's code moved here word for word, with the numbers that differed between heroes made
// options (the defaults are the first hero who wrote it). The five heroes bake PIXEL-IDENTICAL through it:
//   node scripts/hero-rig-hash.mjs > before.txt   (edit)   node scripts/hero-rig-hash.mjs | diff before.txt -
// Builds on concept/hero-rig.js (the sheet, bake, viewPose) and src/render/pix/rig.js (the game's skeleton).
import { R, straightWalk } from "./hero-rig.js";

// ---- standing tall (owner: "they never go straight when shes walking", "she is crouched at the knees") ----
// The hips set from the planted feet so the standing leg is straight (knee ~172 degrees). `p` is a pose, `B` the bones.
export const standTall = (p, knee, B) => { const s = straightWalk(p, B, { knee }); return { ...s, drop: (s.drop ?? 0) + (p.drop || 0) }; };

// ---- the end-on walk's legs (toward us / away; THE FEET RULE) ----
// After viewPose: the lifted leg bends, its foot rising straight up under its own hip (never tucked in, never flared),
// the knee a hair out; the planted leg straight under its hip; the hands rise and fall 2 px against the legs.
// Options (defaults: Wren's, a light figure):
//   shiftK    how far the hips move over the planted foot, at most (Wren 0: "her torso still jitters"; Hale 0.4, a heavy
//             man at most half a px)
//   footX     also move the feet by the shift (Hale true)
//   up(lift)  the foot's rise, subtracted from its y (Wren `-lift * 0.45`: half the side walk's lift; Hale `min(3.6, lift * 1.15)`)
//   knee(lift) -> [k, out]: the knee's place down the leg and how far out (Wren [0.5 + min(0.14, .05 lift), min(0.4, .15 lift)];
//             Hale [0.42 + min(0.1, .04 lift), min(1, .4 lift)]: "sit really low" fixed)
// Sets V.hem (which side's hem lifts over a raised knee) and each arm's `dy`.
const WREN_KNEE = (lift) => [0.5 + Math.min(0.14, lift * 0.05), Math.min(0.4, lift * 0.15)];
export const liftLegs = (V, o = {}) => {
  const upOf = o.up || ((lift) => -lift * 0.45), kneeOf = o.knee || WREN_KNEE;
  const [a, b] = V.legs, d = a.lift - b.lift, plant = d > 0 ? b : a, shift = plant.side * R.clamp(Math.abs(d) / 2.5, 0, 1) * (o.shiftK ?? 0);
  for (const l of V.legs) {
    l.hip = [l.hip[0] + shift, l.hip[1]];
    const up = upOf(l.lift);
    l.foot = [o.footX ? l.foot[0] + shift : l.foot[0] + l.side * 0, l.foot[1] - up];
    const [k, out] = kneeOf(l.lift);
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
export const HALE_LEGS = { shiftK: 0.4, footX: true, up: (lift) => Math.min(3.6, lift * 1.15), knee: (lift) => [0.42 + Math.min(0.1, lift * 0.04), Math.min(1, lift * 0.4)] };

// ---- the shoulder sway (owner: "add a gentle shoulder sway", then "just sway towards the bow and then back") ----
// End-on, the shoulders (neck point and arms) lean ONE whole pixel toward side `toward` (+1 / -1, screen) while the figure
// stands on that side's leg, and come back to the middle for the other step. Returns the lean (0 or +-1): add it to the x
// of everything above the hips that is stamped by hand.
export const shoulderSway = (V, toward) => {
  const [a, b] = V.legs, d = a.lift - b.lift, plant = d > 0 ? b : a, so = Math.abs(d) > 0.6 && plant.side === toward ? toward : 0;
  V.N = [V.N[0] + so, V.N[1]];
  for (const arm of V.arms) { arm.sh = [arm.sh[0] + so, arm.sh[1]]; arm.el = [arm.el[0] + so, arm.el[1]]; arm.hd = [arm.hd[0] + so, arm.hd[1]]; }
  return so;
};

// ---- steady, not still (owner: "her torso still jitters", then "now it doesnt moove at all?") ----
// End-on the side walk's hip bob is damped to `k` (0.7: one clean 1-px bob), the WHOLE skeleton (and its lag copies)
// moved by the same amount so nothing separates. `bobMean(clip, B)` is the walk's mean hip height; `makeCalm(P0, k)`
// returns calm(F) for viewPose's frames.
export const bobMean = (clip, B) => { let t = 0; for (let f = 0; f < clip.n; f++) t += R.frameAt(clip, f, B).sk.P[1]; return t / clip.n; };
export const makeCalm = (P0, k = 0.7) => {
  const calmSk = (sk) => { if (!sk) return sk; const dy = (sk.P[1] - P0) * (1 - k), o = { ...sk }; for (const key of Object.keys(sk)) { const v = sk[key]; if (Array.isArray(v) && v.length === 2 && typeof v[0] === "number") o[key] = [v[0], v[1] - dy]; } return o; };
  return (F) => ({ ...F, sk: calmSk(F.sk), lag1: F.lag1 && calmSk(F.lag1), lag2: F.lag2 && calmSk(F.lag2) });
};

// ---- blend in from the idle (owner: "blend the attack in from the relaxed stance") ----
// The weight of the clip's own pose at phase ph: eases in over [0, k] and back out over [end - k1, end]
// (end 1 = the last frame is the idle again; Osric's board attack ends at 0.88 so a trailing beat settles first).
// fromIdle(rest, q, ph, o) mixes the relaxed pose `rest` into pose `q` by that weight, so clips chain with no pop.
export const idleWeight = (ph, k = 0.2, end = 1, k1 = k) => R.EASE.io(R.clamp(ph / k, 0, 1)) * (1 - R.EASE.io(R.clamp((ph - (end - k1)) / k1, 0, 1)));
export const fromIdle = (rest, q, ph, o = {}) => R.mixPose(rest, q, idleWeight(ph, o.k ?? 0.2, o.end ?? 1, o.k1 ?? o.k ?? 0.2));

// ---- the pauldron that turns with the arm (owner: "his arm goes through that pad, can you make it turn with his arm") ----
// A pad of half-widths `widths` (one a row, centred on `c`), welded to `body`, in material `mat`. With `arm`
// ([shoulder, elbow]) it turns about the shoulder with the upper arm once the arm leaves its hanging range (`dead`
// radians each side of straight down: walks and stands stay pixel-still). `trim(L, th, x, y)` draws its rim / gold
// (L(dx, dy) maps pad coordinates to the sheet; th is the turn, 0 when still). Aldric's pad is the worked example.
export const pauldron = (sh, c, z, body, arm, { widths, mat, dead = 0.45, top = 4, trim } = {}) => {
  let th = 0;
  if (arm) {
    const [s0, e0] = arm, a = Math.atan2(e0[0] - s0[0], e0[1] - s0[1]);   // 0 = hanging straight down
    th = Math.sign(a) * Math.max(0, Math.abs(a) - dead);
  }
  const co = Math.cos(th), si = Math.sin(th), piv = arm ? arm[0] : c;
  const rot = ([x, y]) => [piv[0] + (x - piv[0]) * co + (y - piv[1]) * si, piv[1] - (x - piv[0]) * si + (y - piv[1]) * co];
  const cc = rot(c), gx = Math.round(sh.gx(cc[0])), gy = Math.round(sh.gy(cc[1]) - 0.0001), x = gx - sh.ox, y = gy - sh.gy(0);
  const L = (dx, dy) => [x + dx * co + dy * si, y - dx * si + dy * co];
  const left = [], right = [];
  widths.forEach((w, k) => { const r = k - top; left.push(L(-w - 0.5, r - 0.5), L(-w - 0.5, r + 0.5)); right.push(L(w + 0.5, r - 0.5), L(w + 0.5, r + 0.5)); });
  sh.poly([...left, ...right.reverse()], mat, z, { body, weld: true, lit: () => true });
  if (trim) trim(L, th, x, y);
};

// ---- end-on foot stamps (THE FEET RULE: an ODD width centred on the shin, toe straight ahead) ----
// `boot` (Wren: a leather boot with a lit stripe down the middle): 7 wide, letters { b: body, l: lit, d: dark }.
// `sabaton` (Aldric, Hale: plate): 7 wide, letters { b: body, d: dark }. Each returns { down, up } (planted, lifted).
export const endOnFoot = (kind, t) => kind === "boot"
  ? { down: [`.a${t.b}${t.l}${t.b}a.`, `a${t.b}${t.b}${t.l}${t.b}${t.d}a`, `a${t.b}${t.b}${t.l}${t.b}${t.d}a`, `a${t.d}${t.b}${t.b}${t.d}${t.d}a`, ".aaaaa."],
      up: [`.a${t.b}${t.l}${t.b}a.`, `a${t.b}${t.b}${t.l}${t.b}${t.d}a`, `a${t.d}${t.b}${t.b}${t.d}${t.d}a`, ".aaaaa."] }
  : { down: [`.a${t.b.repeat(3)}a.`, `a${t.b.repeat(5)}a`, `a${t.d}${t.b.repeat(3)}${t.d}a`, "aaaaaaa"],
      up: [`.a${t.b.repeat(3)}a.`, `a${t.d}${t.b.repeat(4)}a`, ".aaaaa."] };
