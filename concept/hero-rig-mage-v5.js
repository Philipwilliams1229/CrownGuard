// The tower crews (art/briefs/crews-artist.md): THE WIZARD SPIRE'S MAGE (game figure src/render/pix/fig-mage.js; the
// Wizard Spire's crew through halls/wizard.js, the castle's Court Wizards through castle.js) remastered in the new style
// (art/CHARACTER-DESIGN.md) at SOLDIER size and animated on the game's skeleton. Built on Ysolde's apprentice
// (concept/hero-rig-apprentice.js: the robed soldier build, the belled sleeve, the skirt whose hem rides the feet, the
// hem band, the springs, the spell light) and the shared kit. The still: concept/roster-mage.js (this file's idle).
//
// THE DESIGN (today's mage, remastered): the pointed hat with a gold band and gold star pricks, its tip trailing back on a
// spring; a belted robe to the ankles with a gold hem band, gold collar and gold cuffs on belled sleeves; the gilt FORK
// staff in the far fist, standing upright before him; the near hand easy before his belly. Three LEVELS (gear clips), as
// the hall passes them: 1 the apprentice (no staff: the hall's orb floats over his open palm; a young bare chin, brown
// hair, a short hat), 2 the staff-bearer (a short trimmed white beard, a middling hat, a 38-px staff), 3 the long-beard
// (a long white beard over his chest, the tallest hat, a 42-px staff, a wider hem).
// THE ORB IS THE HALL'S: the figure never draws it (the hall draws the live orb, swelling with the charge, at the mark
// `tip`: the cup of the fork, or over the apprentice's palm). Only its LIGHT is painted into his frames (the caster rule).
//
// Poses are the game's own (fig-mage.js READY / the walk / the cast's seven keys / hold / level / brace), every length
// scaled by K = 0.85 (the game's mage stands 47 art px to the crown of the head; a soldier here is ~40).
// THE WEAK SPOT FIXED: today the wind-up (and the hold, the pose he waits in) lifts the staff's foot 5 px off the walk.
// Here the staff stays PLANTED (its foot on the ground) through the gather, the wind-up and the hold: the far fist slides
// UP the planted staff and the body leans back from it; the staff leaves the ground only for the drive (the strike and
// the two frames after it), and is planted again before the end.
// THE SHOT POINT: on the strike frame (cast frame 7, hit 7/13) the fork's cup is aimed (staff angle and grip, solved once
// below) onto today's mageTip(level, "strike"), [26.4, -43] art px from the feet (the apprentice's orb: [25.6, -42.6]),
// and Dragonbreath's brace onto mageTip(3, "brace") [31.6, -38.5]: the engine's numbers need not move.
//
// CLIPS (the old figure's names, frame counts, ms and hit; the plain name is LEVEL 3, the suffix 2 / 1 the other levels):
//   idle 4 f / 2400 ms (the followers' middle ground: a breath, the hat's tip sways, a blink), walk 8 / 760,
//   cast 14 / 1150 hit 7/13, hold 8 / 1700; level 6 / 420 and breath 8 / 520 (Dragonbreath: level 3 only).
//   idle2 walk2 cast2 hold2 (level 2), idle1 walk1 cast1 hold1 (level 1).
// LOOKS: the hall's liveries (base a aa ab b ba bb, the old LIVERY's robe / hat / trim / orb) as palette swaps; the light
// tones of each look are pulled toward that form's orb colour. LEGEND = base.
// MARKS[clip][frame] = { tip, hand, head }: art px from the feet (+x ahead, +y down): tip the fork's cup (level 1: the orb
// over the palm), hand the far fist (the staff hand / the conjuring palm), head the old figure's [N.x, N.y - 3].
import { R, bake, checkSide, straightWalk } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { BONES as GB } from "../src/render/pix/fig-mage.js";

export const NAME = "The Wizard Spire's mage on the game's skeleton";
export const CREW = true;   // a tower crewman (scripts/hero-rig-check.mjs: an idle and the hall's own clips)
export const FX = "";

// ---- colours ----
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
// the old LIVERY (fig-mage.js): robe, hat, trim, the form's orb
const LIVERY = {
  base: { robe: "#5a4a8c", hat: "#3f3468", trim: "#d8b34a", orb: "#b08ad8" },
  a: { robe: "#8a3a2e", hat: "#5a2420", trim: "#e8a040", orb: "#f0903a" },
  aa: { robe: "#9a2420", hat: "#6a1616", trim: "#f0c050", orb: "#ff8a2a" },
  ab: { robe: "#c05a24", hat: "#2e2228", trim: "#f0c050", orb: "#f8b040" },
  b: { robe: "#2e4a7a", hat: "#1f3252", trim: "#8ce8f0", orb: "#8ce8f0" },
  ba: { robe: "#24406e", hat: "#182a48", trim: "#a8f0f8", orb: "#a8f0f8" },
  bb: { robe: "#3a3a80", hat: "#22224e", trim: "#f0e070", orb: "#f0e070" },
};
// three tones a material, pulled to the new style's darkness and its slightly cool, muted range
const ramp = (c, k = 1) => ({ d: mix(c, "#0e0c20", 0.44 * k), b: mix(c, "#1c1a34", 0.06 * k), l: mix(c, "#c4c6e2", 0.3) });
const trimRamp = (c) => ({ d: mix(c, "#2a2030", 0.48), b: mix(c, "#3a3040", 0.16), l: mix(c, "#fff4dc", 0.28) });
const lookOf = (L) => {
  const R1 = ramp(L.robe), H1 = ramp(L.hat, 0.8), T1 = trimRamp(L.trim), o = L.orb;
  const soft = (c) => mix(mix(c, o, 0.4), "#ffffff", 0.08), full = (c) => mix(mix(c, o, 0.5), "#ffffff", 0.3);
  return {
    a: "#050824",
    // robe (dark / body / light) and its light from the orb (soft / full)
    q: R1.d, Q: R1.b, V: R1.l, n: soft(R1.b), u: full(R1.l),
    // hat
    s: H1.d, S: H1.b, U: H1.l, o: soft(H1.b), v: full(H1.l),
    // the trim (gold on the base: hat band, star pricks, hem band, collar, cuffs, buckle, the staff's fork)
    g: T1.d, G: T1.b, X: T1.l, Z: full(T1.l),
    // the beard and white hair, and their light
    h: "#6c6e80", H: "#a3a4b2", W: "#cfd0d8", e: soft("#a3a4b2"), f: full("#cfd0d8"),
    // the apprentice's young brown hair
    j: "#3f2a28", J: "#6a4636",
    // skin (the followers' ramp), the eye's glint and iris, the rose mouth; the skin's light
    k: "#8a5f5c", K: "#b98a78", L: "#d6ad96", w: "#e8ecf4", i: "#4a5a86", r: "#b0605e", m: soft("#b98a78"), M: full("#d6ad96"),
    // the belt and the boots
    p: "#3a2824", P: "#6a4a32", b: "#2a2432", B: "#4a4048",
    // the staff's wood
    d: "#3e2a22", D: "#6a4a32", E: "#8a6646",
    // where the light is hottest
    Y: mix("#ffffff", o, 0.18),
  };
};
export const LOOKS = Object.fromEntries(Object.entries(LIVERY).map(([k, L]) => [k, lookOf(L)]));
export const LEGEND = LOOKS.base;

// ---- the spell light (the apprentice's litBy): a pass over the finished frame, light from the orb at `c`, strength I0 ----
const LITS = { q: "nu", Q: "nu", V: "uu", s: "ov", S: "ov", U: "vv", h: "ef", H: "ef", W: "ff", k: "mM", K: "mM", L: "MM", g: "GX", G: "XZ", X: "ZY", P: "PP" };
const litBy = (sh, c, I0, only = null) => {
  if (I0 <= 0.02) return;
  const rows0 = sh.rows.bind(sh);
  sh.rows = () => {
    const G = rows0().map((r) => [...r]), Wd = sh.w, Hh = sh.h, cx = sh.gx(c[0]), cy = sh.gy(c[1]);
    const r = only ? 7 : 12 + 22 * I0;
    const at = (i, j) => (i < 0 || j < 0 || i >= Wd || j >= Hh ? "." : G[j][i]);
    const air = (i, j) => at(i, j) === ".";
    const open = ([i, j], [pi, pj]) => air(i, j) || (at(i, j) === "a" && air(i + (i - pi), j + (j - pj)));
    const out = G.map((row) => row.slice());
    for (let j = 0; j < Hh; j++) for (let i = 0; i < Wd; i++) {
      const ch = G[j][i]; if (ch === "." || ch === "a") continue;
      const dx = cx - i, dy = cy - j, d = Math.hypot(dx, dy); if (d > r || d < 0.5) continue;
      const I = I0 * (1 - d / r) ** 0.6, sx = Math.sign(dx), sy = Math.sign(dy);
      const nb = []; if (Math.abs(dx) >= Math.abs(dy) * 0.4) nb.push([i + sx, j]); if (Math.abs(dy) >= Math.abs(dx) * 0.4) nb.push([i, j + sy]);
      const L = LITS[ch]; if (!L || (only && !only.includes(ch))) continue;
      const tone = I > 0.82 ? "Y" : I > 0.28 ? L[1] : L[0];
      if (I > 0.05 && nb.some((q) => open(q, [i, j]))) out[j][i] = tone;
    }
    return out.map((row) => row.join(""));
  };
};

// ---- his bones: the game's mage's (HUMAN x 1.3) at K, the shoulders a touch wider (the apprentice's) ----
export const K = 0.85;
export const BONES = { ...R.scaled(GB, K), shN: -4, shF: 4.1 };
const ARM = BONES.upper + BONES.fore;
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const STAFF_LEN = { 2: 38, 3: 41.5 };

// ---- stamps (hand-pixelled) ----
// THE HEAD, three-quarter to screen right (anchor col 6, the last row on the neck point N): one navy lash over a glint and
// an iris for each eye, the nose proud of the face. Level 3 a white moustache and the beard's root, 2 a short trimmed
// beard, 1 a young bare face with a rose mouth and brown hair at the back.
const FACES = {
  3: [
    "..aHWLLLLKa..",
    "..aHhaaLaaa..",
    "..aHhwiKwia..",
    "..aHhLKKKkKa.",
    "..aHWWWWWWa..",
    "..ahWWHWWHa..",
    "...ahWWWHWa..",
  ],
  2: [
    "..aHWLLLLKa..",
    "..aHhaaLaaa..",
    "..aHhwiKwia..",
    "..aHhLKKKkKa.",
    "..aHWWWWWWa..",
    "..ahWHWWHWa..",
    "...ahWHWWa...",
  ],
  1: [
    "..aJJLLLLKa..",
    "..aJjaaLaaa..",
    "..aJjwiKwia..",
    "..aJjLKKKkKa.",
    "..ajjKKKKka..",
    "...ajaKrKka..",
    "....aakkka...",
  ],
};
const blinkOf = (F) => F.map((r, j) => (j === 1 ? r.slice(0, 5) + "LLLLLa".slice(0, 6) + r.slice(11) : j === 2 ? r.slice(0, 5) + "aaKaaa" + r.slice(11) : r));
const BLINKS = { 1: blinkOf(FACES[1]), 2: blinkOf(FACES[2]), 3: blinkOf(FACES[3]) };
// the beard below the chin, hanging over the chest (anchor col 6, row 0 just under the face's last row)
const BEARDS = {
  3: [
    "...ahWWHWHa..",
    "...aHWWHWha..",
    "....aWHWWa...",
    "....ahWHWa...",
    ".....aWHa....",
    ".....ahWa....",
    "......aa.....",
  ],
  2: [
    "....ahWWa....",
    ".....aaa.....",
  ],
  1: null,
};
// THE HAT: its body (band in the trim, the broad brim) and the tip above it (a spring sways it a column)
const HATS = {
  3: [
    "...aUUSXsa...",
    "..aUUSSSSsa..",
    "..aGGGGGgga..",
    "aaUUSSSSSssaa",
    "asssssssssssa",
    ".aaaaaaaaaaa.",
  ],
  2: [
    "...aUUSSsa...",
    "..aUUSSSSsa..",
    "..aGGGGGgga..",
    "aaUUSSSSSssaa",
    "asssssssssssa",
    ".aaaaaaaaaaa.",
  ],
  1: [
    "...aUUSSsa...",
    "..aGGGGgga...",
    ".aUUSSSSssa..",
    "asssssssssssa",
    ".aaaaaaaaaaa.",
  ],
};
const TIPS = {
  3: [
    ".aa..........",
    ".aUa.........",
    "..aUa........",
    "..aUSaa......",
    "...aUSSa.....",
    "...aUXSa.....",
    "...aUSSsa....",
  ],
  2: [
    "..aa.........",
    "..aUa........",
    "...aUSa......",
    "...aUXSa.....",
    "...aUSSsa....",
  ],
  1: [
    "....aa.......",
    "....aUa......",
    "...aUSa......",
    "...aUSsa.....",
    "...aUSSsa....",
  ],
};
// ---- THE LONG BEARDS (crews round 5, the owner: "itd be funny to make his beard get longer from base level to fully
// leveled"): level 3's beard stays as it is; the PATHS (tier 4, clips ...P) wear it a step longer, down over the belt to
// a point; the FINALS (tier 5, clips ...F) the comic one: TUCKED into the belt (the belt drawn over it) and bursting out
// below it in a big bush that hangs to the knees and ends in a curl. Each is hand-pixelled rows (anchor col 6, as
// BEARDS), hung row by row: a row's x follows the swing (more toward the tip), and a LIFT folds the rows up (the tip
// rises). The path's whole beard swings from the chin; the final's bib stays tucked and its bush swings from the belt.
const PBEARD = [
  "...ahWWHWHa..",
  "...aHWWHWha..",
  "...aHWHWWha..",
  "...aWWHWHha..",
  "...aWHWWHha..",
  "...aHWWHWha..",
  "....aWHWHha..",
  "....aWWHWha..",
  "....aHWWHa...",
  "....aWHWha...",
  "....aWWHha...",
  "....aHWHWa...",
  "....aWHWha...",
  "....aHWWHa...",
  ".....aWHha...",
  ".....aWWha...",
  ".....aHWha...",
  ".....aWHa....",
  ".....aHWa....",
  "......aWa....",
  "......aHa....",
  "......aWa....",
  "......aa.....",
];
// the final's bib (chin to the belt: as many rows as the pose puts between them; the first four are level 3's)
const FBIB = ["...ahWWHWHa..", "...aHWWHWha..", "...aHWHWWha..", "...aWWHWHha.."];
const FBIB_FILL = ["...aWHWWHha..", "...aHWWHWha.."];
// the bush below the belt
const FBUSH = [
  "....aWHWha...",
  "...aWWHWHha..",
  "..aWWHWWHhha.",
  "..aWHWWHWHha.",
  ".aWWHWWHWHhha",
  ".aWHWWHWWHha.",
  "..aWHWWHWhha.",
  "..aWWHWHWha..",
  "...aWHWWHa...",
  "...aHWHWha...",
  "....aWHWa....",
  "....ahWHa....",
  ".....aWa.....",
  "....aWHa.....",
  "...aWaa......",
  "...aa........",
];
// the swing of each clip (tip's x px, + ahead / - back; lift 0..1 folds the beard up), scaled by the tier's `amp`
const CAST_DX = [0, 0.5, 1, 1.5, 2, 2.5, 2.5, -1.5, 3.5, 4.5, 3, 1.5, 0.5, 0];
const CAST_LIFT = [0, 0, 0.05, 0.1, 0.1, 0.15, 0.15, 0, 0.35, 0.45, 0.3, 0.12, 0.04, 0];
const beardSwing = (kind, ph, p) => {
  const base = String(kind || "idle").replace(/[PF]$/, ""), g = p.gust || 0;
  if (base === "idle") return { dx: Math.sin(ph * TAU), lift: 0 };
  if (base === "walk") return { dx: -0.6 + 1.6 * Math.sin(2 * TAU * ph - 1.2), lift: 0.06 * (1 + Math.sin(2 * TAU * ph - 0.4)) };
  if (base === "cast") { const f = Math.round(ph * 13); return { dx: CAST_DX[f], lift: CAST_LIFT[f] }; }
  if (base === "hold") return { dx: 2 + 0.7 * Math.sin(ph * TAU), lift: 0.08 + 0.04 * Math.cos(ph * TAU) };
  // the level and the Dragonbreath brace: the blast's back-draught (the pose's gust) flies it back and up
  return { dx: -g * 4.2, lift: Math.min(0.55, g * 0.3) };
};
// rows hung from a pivot: row j's x shift and y step from the swing, then the navy line closed round what moved
const hang = (rows, dx, lift, x0 = 0) => {
  const n = rows.length, ys = [];
  let y = 0;
  for (let j = 0; j < n; j++) { ys.push(Math.round(y)); y += cl(1 - lift * 1.5 * (n > 1 ? j / (n - 1) : 0), 0.3, 1); }
  // the shift follows the row's HUNG height (rows folded onto one height shift together: the mass stays whole)
  const top = Math.max(1, ys[n - 1]);
  return rows.map((r, j) => ({ r, x: Math.round(x0 + dx * Math.pow(ys[j] / top, 1.3)), y: ys[j] }));
};
const longBeard = (sh, tier, nx, ny, P, p, ph, kind) => {
  const sw = beardSwing(kind, ph, p);
  if (tier === 4) { hairStamp(sh, hang(PBEARD, sw.dx * 0.8, sw.lift * 0.8), 0, nx, ny, BEARD_Z); return; }
  // the bib: chin to the belt's bottom row, slanting from the head to the belt; under the near arm, the belt over it
  const chin = Math.round(sh.gy(ny + 1) - 0.0001), bb = Math.round(sh.gy(P[1]) - 0.0001), nb = Math.max(4, bb - chin + 1);
  const bx = Math.round(P[0]) - nx;
  const bib = Array.from({ length: nb }, (_, j) => (j < FBIB.length ? FBIB[j] : FBIB_FILL[j % 2]));
  hairStamp(sh, bib.map((r, j) => ({ r, x: Math.round(bx * j / Math.max(1, nb - 1)), y: j })), 0, nx, ny, 6.9);
  sh.stamp(BELT, P[0], P[1], 6.95, { ax: 4, ay: 3 });   // tucked: the belt over the bib
  // the bush bursting out under the belt, over the near arm's sleeve (never over a hand)
  hairStamp(sh, hang(FBUSH, sw.dx * 1.25, sw.lift, bx), nb, nx, ny, BEARD_Z);
};
const BEARD_Z = 7.32;
// hung rows -> one stamp, the navy line closed round every row that moved (no hair pixel left touching the air)
const hairStamp = (sh, list, dy, nx, ny, z) => {
  const cells = new Map(), at = (k) => k.split(",").map(Number);
  // (rows folded onto each other by a lift: hair wins over a later row's line, so the mass stays whole)
  list.forEach(({ r, x, y }) => [...r].forEach((ch, i) => { const k = i - 6 + x + "," + (y + dy), was = cells.get(k); if (ch !== "." && !(ch === "a" && was && was !== "a")) cells.set(k, ch); }));
  // a line cell with no hair beside it is a stray (a folded row's end): drop it
  const hair = (i, j) => { const c = cells.get(i + "," + j); return c && c !== "a"; };
  for (const [k, ch] of [...cells]) { if (ch !== "a") continue; const [i, j] = at(k); if (![[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, b]) => hair(i + a, j + b))) cells.delete(k); }
  const top = Math.min(...[...cells.keys()].map((k) => at(k)[1]));
  for (const [k, ch] of [...cells]) {
    if (ch === "a") continue;
    const [i, j] = at(k);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (dj < 0 && j === top) continue; const q = i + di + "," + (j + dj); if (!cells.has(q)) cells.set(q, "a"); }
  }
  let i0 = 1e9, i1 = -1e9, j0 = 1e9, j1 = -1e9;
  for (const k of cells.keys()) { const [i, j] = at(k); i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); }
  const rows = Array.from({ length: j1 - j0 + 1 }, (_, j) => Array.from({ length: i1 - i0 + 1 }, (_, i) => cells.get(i + i0 + "," + (j + j0)) || ".").join(""));
  sh.stamp(rows, nx, ny + 1 + j0, z, { ax: -i0, ay: 0 });
};
const BELT = ["aaaaaaaaaa", "aPPPPGXppa", "appppGgppa", "aaaaaaaaaa"];
const FOOT = ["aBBba.", "abBbba", ".aaaa."];
const FIST = ["aKka", "akka", ".aa."];                             // a closed fist (on the staff) / a relaxed hand
const HAND_OPEN = ["aaaa.", "aLKka", ".akka", "..aa."];       // palm up (the apprentice's conjuring hand)
const ROBE = { d: "q", b: "Q", l: "V" }, RB = { body: "robe" };

// ---- follow-through springs (the apprentice's): per clip, per part, three laps for a loop ----
const SIMS = new WeakMap();
const chain = (clip, key, drive, n, k, c, cap) => {
  if (!SIMS.has(clip)) SIMS.set(clip, new Map()); const M = SIMS.get(clip); if (M.has(key)) return M.get(key);
  const S = 120, dt = clip.ms / 1000 / S, pos = [], vel = [], out = [];
  const at = (ph) => drive(R.solve(clip.pose(clip.loop ? ((ph % 1) + 1) % 1 : R.clamp(ph, 0, 1)), BONES));
  const r0 = at(0); for (let i = 0; i < n; i++) { pos.push(r0); vel.push(0); }
  for (let lap = 0; lap < (clip.loop ? 3 : 1); lap++) for (let st = 0; st <= S; st++) {
    const root = at(st / S);
    for (let i = 0; i < n; i++) { const tgt = i ? pos[i - 1] : root; vel[i] += (k * (tgt - pos[i]) - c * vel[i]) * dt; pos[i] += vel[i] * dt; }
    out[st] = pos.map((v, i) => R.clamp(v - root, -cap * (i + 1) / n, cap * (i + 1) / n));
  }
  const fade = (ph) => { if (clip.loop) return 1; const u = R.clamp((ph - 0.85) / 0.15, 0, 1); return 1 - u * u * (3 - 2 * u); };
  const f = (ph) => out[Math.round(R.clamp(clip.loop ? ((ph % 1) + 1) % 1 : ph, 0, 1) * S)].map((v) => v * fade(ph));
  M.set(key, f); return f;
};

// a belled sleeve: the upper arm a tube out of the bodice, the forearm's bell hanging under it, a trim cuff at its mouth
const sleeve = (sh, s, e, hd, z, trail = 0, sep = false) => {
  sh.tube([s, e], [2.3, 2.1], ROBE, z, { ...RB, weld: sep ? 3 : 6 });
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, u = [(hd[0] - e[0]) / L, (hd[1] - e[1]) / L];
  let n = [-u[1], u[0]]; if (n[1] < 0) n = [-n[0], -n[1]];
  const m = [hd[0] - u[0] * 1.6, hd[1] - u[1] * 1.6], hang = [trail, 1.2];
  const P = (b, k) => [b[0] + n[0] * k, b[1] + n[1] * k];
  sh.poly([P(e, -2.1), P(m, -2.2), [m[0] + n[0] * 2.6 + hang[0], m[1] + n[1] * 2.6 + hang[1]], [m[0] + n[0] * 1.2 + hang[0] * 0.5, m[1] + n[1] * 1.2 + hang[1] + 0.5], P(e, 2.1)], ROBE, z + 0.05, sep ? { body: "sleeve" } : { ...RB, weld: 4 });
  sh.line(P(m, -1.2), [m[0] + n[0] * 1.6 + hang[0] * 0.6, m[1] + n[1] * 1.6 + hang[1] * 0.6], "G", z + 0.06);
};
// the hem band: the robe's bottom row in the trim (lit on the left of `split`)
const hemBand = (sh, part, split) => {
  const low = new Map();
  for (const k of part.cells.keys()) { const i = k % sh.w, j = (k - i) / sh.w; if (!low.has(i) || j > low.get(i)) low.set(i, j); }
  for (const [i, j] of low) { const k = (j - 1) * sh.w + i, c = part.cells.get(k); if (c && c !== "a") part.cells.set(k, i < split ? "G" : "g"); }
};
const shadeRight = (sh, part, x0) => { for (const [k, ch] of part.cells) { const i = k % sh.w; if (i > x0 && ch === "Q") part.cells.set(k, "q"); } };
const ikArm = (s, t, flip = 0) => R.ik(s[0], s[1], t[0], t[1], BONES.upper, BONES.fore, flip > 0.5 ? -1 : 1);

// ---- the drawing (side view, facing right) ----
const W = 64, H = 62, OX = 24;
export const drawSide = (sh, F, o = {}) => {
  const { ph } = F, lvl = o.level, clip = o.clip;
  let sk = F.sk;
  const { p, P, C, N, sN, sF, hN, hF, kN, kF, anN, anF } = sk;
  let { eN, hdN, eF, hdF } = sk;
  const hemO = chain(clip, "hem", (q) => q.P[0], 2, 330, 9, 3)(ph);
  const tipO = chain(clip, "tip", (q) => q.N[0], 2, 260, 7, 2)(ph);
  const front = (p.staffFront || 0) > 0.5;
  // ---- the staff (levels 2 and 3), in the far fist ----
  let tip;
  if (lvl >= 2) {
    const tl = p.staff ?? 0.04, d = [Math.sin(tl), -Math.cos(tl)], n = [Math.cos(tl), Math.sin(tl)], LEN = STAFF_LEN[lvl], gnd = p.gnd ?? 1;
    // gnd 1: the foot `lift` px off the ground (planted), the fist slides on the staff; gnd 0: `above` px of it over the fist
    const below = (LEN - (p.above ?? 20)) * (1 - gnd) + ((-(p.lift ?? 0.4) - hdF[1]) / Math.max(0.3, Math.cos(tl))) * gnd;
    const foot = [hdF[0] - d[0] * below, hdF[1] - d[1] * below];
    tip = [hdF[0] + d[0] * (LEN - below), hdF[1] + d[1] * (LEN - below)];
    if ((p.g2 || 0) > 0.01) {   // the near hand on the staff too, g2d below the far fist
      const q = p.g2d ?? 8, w = Math.min(1, p.g2), t = [hdN[0] + (hdF[0] - d[0] * q - hdN[0]) * w, hdN[1] + (hdF[1] - d[1] * q - hdN[1]) * w];
      const r = ikArm(sN, t); eN = r.mid; hdN = r.end;
    }
    const at = (k, s = 0) => [tip[0] - d[0] * k + n[0] * s, tip[1] - d[1] * k + n[1] * s];
    const sz = front ? 6.8 : 1.5, sp = lvl >= 3 ? 3.8 : 3.4;
    sh.tube([foot, at(6)], 1.6, { d: "d", b: "D", l: "E" }, sz, { lit: () => true });
    // the gilt collar and the fork's two prongs (the cup between them is the hall's orb: `tip`)
    sh.tube([at(6.8), at(4.4)], [1.7, 2], { d: "g", b: "G", l: "X" }, sz + 0.05, { lit: () => true });
    for (const s of [-1, 1]) sh.tube([at(4.2, s * 1), at(2.4, s * (sp - 0.3)), at(0.2, s * sp)], [1.25, 1.15, 1.05], { d: "g", b: "G", l: "X" }, sz + 0.06, { lit: () => s < 0 });
  } else tip = [hdF[0] + 0.6 + (p.oA ? p.oA[0] : 0.85), hdF[1] + (p.oA ? p.oA[1] : -4.7)];
  // ---- the far arm, behind the robe; its fist on the staff (the apprentice: his open palm under the orb) ----
  sleeve(sh, sF, eF, hdF, 1, -hemO[0] * 0.3);
  if (lvl === 1) sh.stamp(HAND_OPEN, hdF[0], hdF[1], 1.3, { ax: 1, ay: 1 });
  else sh.stamp(FIST, hdF[0], hdF[1] - 1, front ? 7.2 : 1.7, { ax: 1, ay: 1 });
  // ---- legs under the robe: only the boots show below the hem ----
  const leg = (h, k, an, z) => { sh.tube([h, k, an], [2.4, 2, 1.8], { d: "b", b: "B", l: "B" }, z); sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 1, ay: 2 }); };
  leg(hF, kF, anF, 2); leg(hN, kN, anN, 2.5);
  // ---- the skirt on P: the hem spreads with the feet, lags with the spring (wider on the long-beard) ----
  const Wd = lvl >= 3 ? 1 : 0.9;
  const fx0 = Math.min(anN[0], anF[0]), fx1 = Math.max(anN[0], anF[0]), fc = (anN[0] + anF[0]) / 2;
  const hemF = Math.max(fx1 + 4.6, fc + 7.6 * Wd) + hemO[1] * 0.6 + (p.gust ? -p.gust * 0.6 : 0), hemB = Math.min(fx0 - 5, fc - 8.6 * Wd) + hemO[1] * 1.3 - (p.gust || 0) * 1.2;
  const swL = p.fN[1] > p.fF[1] ? { x: anN[0], l: p.fN[1] } : { x: anF[0], l: p.fF[1] };
  const kick = Math.min(2.6, swL.l * 0.8), hemY = -2.6, kx = R.clamp(swL.x + 1 + hemO[0], hemB + 4, hemF - 4);
  const midB = [(P[0] - 4.5 + hemB) / 2 - 0.4 + hemO[0] * 0.5, (P[1] + hemY) / 2], midF = [(P[0] + 5.5 + hemF) / 2 + 0.6 + hemO[0] * 0.3, (P[1] + hemY) / 2];
  const skirt = sh.poly([[P[0] - 4.8, P[1] - 2], [P[0] + 5.5, P[1] - 2], midF, [hemF, hemY - kick * 0.3], [kx + 1.6, hemY - kick], [kx - 1.6, hemY - kick], [hemB, hemY + 0.2], midB], ROBE, 3, RB);
  shadeRight(sh, skirt, Math.round(sh.gx(fc + 1)));
  hemBand(sh, skirt, Math.round(sh.gx(fc - 1.5)));
  const fA = [hemB * 0.6 + hemF * 0.4 - 0.5 + hemO[1] * 0.4, hemY - 2.5], fB = [hemB * 0.2 + hemF * 0.8 - 1, hemY - 2.5];
  sh.line([P[0] - 1.5, P[1] + 1], [fA[0] - 1, fA[1]], "V", 3.1);
  sh.line([P[0] - 0.5, P[1] + 1], fA, "q", 3.1);
  sh.line([P[0] + 2.5, P[1] + 1], fB, "q", 3.1);
  // ---- the bodice on C ----
  const up = sh.poly([[C[0] - 4.6, C[1] - 0.5], [C[0] + 4.8, C[1] - 0.5], [C[0] + 5.6, C[1] + 2.5], [P[0] + 5.5, P[1] - 2], [P[0] - 4.8, P[1] - 2], [C[0] - 5.4, C[1] + 2.5]], ROBE, 4, RB);
  shadeRight(sh, up, Math.round(sh.gx((C[0] + P[0]) / 2 + 1.5)));
  sh.line([C[0] - 1.5, C[1] + 2], [P[0] - 1.5, P[1] - 3], "V", 4.05);
  sh.stamp(BELT, P[0], P[1], 4.5, { ax: 4, ay: 3 });
  sh.line([C[0] - 2.5, C[1] - 0.5], [C[0] + 3, C[1] - 0.5], "G", 4.06);   // the gold collar
  // ---- the head: neck, face, the beard over the chest, the hat with its tip on the spring ----
  sh.poly([[N[0] - 1.5, N[1] - 2], [N[0] + 2.5, N[1] - 2], [C[0] + 2.5, C[1]], [C[0] - 1.5, C[1]]], { d: "k", b: "k", l: "K" }, 5.9);
  const nx = Math.round(sh.gx(N[0])) - sh.ox, ny = N[1], face = p.blink ? BLINKS[lvl] : FACES[lvl];
  sh.stamp(face, nx, ny, 7, { ax: 6, ay: face.length - 1 });
  const bt = o.beard ?? lvl;
  if (bt <= 3) { if (BEARDS[lvl]) sh.stamp(BEARDS[lvl], nx + Math.round(cl(-(p.gust || 0) * 0.5, -1, 0)), ny + 1, 6.9, { ax: 6, ay: 0 }); }
  else longBeard(sh, bt, nx, ny, P, p, ph, o.kind);
  const hat = HATS[lvl], top = ny - face.length;
  sh.stamp(hat, nx, top, 7.1, { ax: 6, ay: hat.length - 1 });
  const tx = p.tipFixed ? p.tip : R.clamp(Math.round(-tipO[1] * 0.8 - (p.gust || 0) * 0.8), lvl >= 3 ? -2 : -1, 1);
  sh.stamp(TIPS[lvl], nx + tx, top - hat.length, 7.05, { ax: 6, ay: TIPS[lvl].length - 1 });
  // ---- the near arm over the robe: belled sleeve, an easy hand (or a fist on the staff) ----
  sleeve(sh, sN, eN, hdN, 7.3, -hemO[0] * 0.3, true);
  sh.stamp(FIST, hdN[0], hdN[1] + (p.g2 > 0.5 ? -1 : 0.5), 7.4, { ax: 1, ay: p.g2 > 0.5 ? 1 : 0 });
  // ---- his light ----
  if ((p.light || 0) > 0) litBy(sh, tip, p.light, p.lightOnly || null);
  sk = { ...sk, eN, hdN };
  sk.marks = { tip: r2(tip), hand: r2(hdF), head: r2([N[0], N[1] - 3]) };
  return sk;
};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];

// ---- the poses (the game's, at K) ----
// a key: body fields, the far fist F (the staff / the conjuring palm), the near hand N: points from the feet. Arms are
// solved once here against his own shoulders (the pose stood tall first, so they land where they are asked)
const BASE = { staff: 0.04, gnd: 1, lift: 0.4, above: 20, oA: [0.85, -4.7], g2: 0, g2d: 8, staffFront: 0, gust: 0, palm: 0, blink: 0, light: 0, fN: [-1.6 * K, 0], fF: [1.8 * K, 0] };
const armAt = (pose, far, [tx, ty], flip = 0) => { const s = R.solve(pose, BONES), sh = far ? s.sF : s.sN, dx = tx - sh[0], dy = ty - sh[1]; return [Math.atan2(dx, dy), Math.min(0.995, Math.hypot(dx, dy) / ARM), flip]; };
const key = (b, F, N) => { const q = KIT.standTall({ ...BASE, ...b }, 174, BONES); if (F) q.aF = armAt(q, true, F); if (N) q.aN = Array.isArray(N[0]) ? N[0] : armAt(q, false, N); return q; };
// the staff aimed so its fork's cup lands on `target` (the engine's shot point): its tilt and how much stands above the fist
const aimStaff = (q, target) => {
  const s = R.solve(q, BONES), dx = target[0] - s.hdF[0], dy = target[1] - s.hdF[1];
  return { ...q, staff: Math.atan2(dx, -dy), above: Math.hypot(dx, dy), gnd: 0 };
};
// level 1 (the apprentice): the orb's offset over his palm put onto the engine's point
const aimOrb = (q, target) => { const s = R.solve(q, BONES); return { ...q, oA: [target[0] - s.hdF[0] - 0.6, target[1] - s.hdF[1]] }; };
const STRIKE_AT = [26.4, -43], ORB_AT = [25.6, -42.6], BRACE_AT = [31.6, -38.5];

const posesFor = (lvl) => {
  const L1 = lvl === 1;
  // READY: the staff planted upright before him, the near hand easy before his belly (level 1: palm up before him)
  const READY = key({ staff: 0 }, L1 ? [9.2, -21.8] : [11.3, -21.4], L1 ? [5.2, -22.4] : [4.4, -18.6]);
  // the gather: he draws breath and leans back a little, the far fist slides up the staff, the near hand comes up
  const GATHER = key({ rx: -0.9, lean: -0.09, rise: 0.5, staff: 0, palm: 1, oA: [0.85, -4.9] }, L1 ? [9.8, -23.4] : [11.4, -23.6], L1 ? [5.6, -23] : [5.8, -22.6]);
  // THE WIND-UP (the pose he waits in): leaning back from the PLANTED staff, the far fist high on it, the near hand
  // cupped below his chin beside the staff (never across his face)
  const WIND = key({ rx: -1.8, lean: -0.18, rise: 1, hy: -0.34, staff: 0, palm: 1, oA: [0.85, -5.1] }, L1 ? [9.4, -27.4] : [11.5, -26.2], L1 ? [6.2, -25.4] : [8.2, -24.6]);
  // the strike: the staff driven at the foe off the ground, the body stepping in under it; the near arm flung back
  let STRIKE = key({ rx: 2.04, drop: 1, lean: 0.17, hx: 0.5, fF: [5.1, 0], palm: 1 }, L1 ? [17.7, -34] : [16.5, -29.2], [[-0.58, 0.95, 0]]);
  let AFTER = key({ rx: 2.55, drop: 1.36, lean: 0.22, hx: 0.68, fF: [5.1, 0], palm: 1 }, L1 ? [17.85, -30.6] : [17.2, -27.7], [[-0.64, 0.95, 0]]);
  if (L1) { STRIKE = aimOrb(STRIKE, ORB_AT); AFTER = { ...AFTER, oA: [4.7, -1.3] }; }
  else { STRIKE = aimStaff(STRIKE, STRIKE_AT); const a = aimStaff(AFTER, [STRIKE_AT[0] + 0.6, STRIKE_AT[1] + 2.4]); AFTER = { ...a, staff: a.staff + 0.17 }; }
  // settling: the staff swings back down and is planted again
  const SETTLE = key({ rx: 0.68, drop: 0.34, lean: 0.05, fF: [3, 0], staff: 0.12, gnd: 1 }, L1 ? [11.9, -23] : [12.8, -22.6], [[0.1, 0.84, 0]]);
  return { READY, GATHER, WIND, STRIKE, AFTER, SETTLE };
};
// the Dragonbreath brace: both hands on a levelled staff, feet apart, shuddering against the blast; its fork on the
// engine's jet mouth
const BRACE0 = aimStaff(key({ rx: 1.02, drop: 1.36, lean: 0.1, hx: 0.43, fN: [-3.9, 0], fF: [4.25, 0], staffFront: 1, g2: 1, gust: 1.3 }, [14.45, -27.2], [7.05, -23.9]), BRACE_AT);
const brace = (ph) => {
  const a = ph * TAU, s = Math.sin(a * 2), s2 = Math.sin(a * 3 + 1);
  return { ...BRACE0, rx: BRACE0.rx + 0.3 * s, lean: 0.1 + 0.02 * s2, staff: BRACE0.staff + 0.03 * s, gust: 1.3 + 0.5 * s2, light: 0.85 + 0.1 * s2 };
};
const IDLE_KEYS = [{ rise: 0, tip: 0, blink: 0 }, { rise: 0, tip: -1, blink: 0 }, { rise: 1, tip: 0, blink: 0 }, { rise: 1, tip: -1, blink: 1 }];
const IDLE_LIGHT = 0.2;
// the cast's light: builds over the gather, peaks on the release (frame 7), fades over the follow-through
const CAST_LIGHT = [IDLE_LIGHT, 0.28, 0.38, 0.48, 0.58, 0.68, 0.8, 1, 0.6, 0.4, 0.3, 0.25, 0.22, IDLE_LIGHT];

const clipsFor = (lvl) => {
  const Q = posesFor(lvl), KEY0 = { blink: 0, palm: 0, glow: 0 };
  const idle = { n: 4, ms: 2400, loop: true, lag: 0.1, pose: (ph) => { const k = IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))]; return { ...Q.READY, rise: (Q.READY.rise || 0) + k.rise, tip: k.tip, tipFixed: true, blink: k.blink, light: IDLE_LIGHT }; } };
  const walk = { n: 8, ms: 760, loop: true, lag: 0.08, pose: (ph) => {
    const w = R.walkPose(ph, { stride: 5.4 * K, lift: 2.8 * K, swing: 0.36, bob: 1.2 * K }), a = Math.cos(ph * TAU);
    const q = { ...BASE, ...w, fN: [w.fN[0] * K, w.fN[1] * K], fF: [w.fF[0] * K, w.fF[1] * K], aF: lvl === 1 ? [0.7 + 0.1 * a, 0.86, 0] : [0.8 + 0.12 * a, 0.86, 0], staff: 0.08 - 0.2 * a, gnd: 0, above: 23, palm: 1, light: IDLE_LIGHT };
    return straightWalk(q, BONES);
  } };
  const cast = { n: 14, ms: 1150, loop: false, lag: 0.06, hit: 7 / 13, pose: (ph) => {
    const q = R.sampleKeys([
      { t: 0, p: Q.READY }, { t: 0.22, e: "out", p: Q.GATHER }, { t: 6 / 13, e: "io", p: Q.WIND }, { t: 7 / 13, e: "in3", p: Q.STRIKE },
      { t: 8 / 13, e: "out", p: Q.AFTER }, { t: 0.82, e: "io", p: Q.SETTLE }, { t: 1, e: "io", p: Q.READY },
    ].map((k) => ({ ...k, p: { ...KEY0, ...k.p } })), ph);
    const f = Math.round(ph * 13);
    // (the staff off the ground only for the drive: frames 7-9; planted on every other frame)
    if (f < 7 || f > 10) q.gnd = 1;
    q.light = CAST_LIGHT[f];
    if (f === 0 || f === 13) { q.tipFixed = true; q.tip = 0; }
    return q;
  } };
  const hold = { n: 8, ms: 1700, loop: true, lag: 0.1, pose: (ph) => {
    const b = Math.sin(ph * TAU), c = Math.cos(ph * TAU);
    return { ...Q.WIND, rise: (Q.WIND.rise || 0) + 0.45 * b, staff: 0, aN: [Q.WIND.aN[0] + 0.03 * c, Q.WIND.aN[1], 0], light: 0.72 + 0.08 * b, gnd: 1 };
  } };
  const out = { idle, walk, cast, hold };
  if (lvl === 3) {
    const LVL = key({ rx: 0.68, drop: 0.68, lean: 0.06, fN: [-2.55, 0], fF: [3.4, 0], staff: 0.66, gnd: 0, above: 15, g2: 0.4, gust: 0.4 }, [13.26, -24.8], [4.25, -21.25]);
    out.level = { n: 6, ms: 420, loop: false, lag: 0.08, pose: (ph) => {
      const q = R.sampleKeys([{ t: 0, p: { ...Q.READY, g2: 0, gust: 0 } }, { t: 0.5, e: "io", p: LVL }, { t: 1, e: "out", p: brace(0) }], ph);
      q.light = IDLE_LIGHT + (0.85 - IDLE_LIGHT) * ph; if (ph < 0.2) q.gnd = 1;
      return q;
    } };
    out.breath = { n: 8, ms: 520, loop: true, lag: 0.1, pose: brace };
  }
  return out;
};

// ---- bake every level ----
const out = {}; export const PROBLEMS = [], MARKS = {}, SIDE = {};
// levels 3, 2, 1, then the paths' (P) and the finals' (F) long beards on level 3's figure
for (const [lvl, sfx, tier] of [[3, "", 3], [2, "2", 2], [1, "1", 1], [3, "P", 4], [3, "F", 5]]) {
  for (const [name, clip] of Object.entries(clipsFor(lvl))) {
    const nm = name + sfx, marks = [];
    SIDE[nm] = clip;
    const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name: nm, check: checkSide, draw: (sh, F) => { const sk = drawSide(sh, F, { level: lvl, clip, beard: tier, kind: name }); marks.push(sk.marks); return sk; } });
    out[nm] = { ms: b.ms, frames: b.frames, ...(clip.hit ? { hit: clip.hit } : {}) }; PROBLEMS.push(...b.problems);
    MARKS[nm] = marks;
  }
}
export const CLIPS = out;
