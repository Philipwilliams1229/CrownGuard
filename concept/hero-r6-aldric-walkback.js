// Hero style round 6, step 3 (art/briefs/hero-style.md, "# Round 6"): Sir Aldric's BACK WALK, walking away from the
// camera (up the screen), on the r5 back view (concept/hero-r5-aldric-back.js): same 56 x 63 grid, LEGEND, line, ramps
// and one sun upper left. CLIPS.idle is the back view's idle, unchanged (imported). CLIPS.walk is 8 frames, 100 ms each.
// How a walk frame is built (bottom layer first):
//   1. the LEGS, drawn per frame by `leg()`: the planted foot flat on the last row (the ground line), the swinging foot
//      lifted, its sole (dark leather) showing under the heel as it pushes off and passes; knees hang from the body.
//   2. the BODY: the back view's BASE with its head and both legs cut out (computed below from the r5 BASE), then
//      moved per frame: a 1-px bob down on the two "down" frames, the shoulders counter-rocking (the shoulder over
//      the trailing leg drops a pixel: the far one with the sword arm and sword, the near one with the shield), the cape's lower half swung side to side a frame behind the stride.
//   3. the HEAD: its own grid (HEAD, the helm from behind with the plume), laid with the kit's `put` at HEAD_AT plus
//      the bob. To swap in another helmet, replace HEAD (and HEAD_AT if it is a different size): the body below
//      clears the old head's box only. The plume's tail lags the bob and sways (a nudge inside the head stamp).
// The sword stays in his right fist (screen right), the kite shield on his left arm (screen left), as in the back view.
import { put, nudge } from "./hero-r1-kit.js";
import { CLIPS as BACK, LEGEND as BACK_LEGEND } from "./hero-r5-aldric-back.js";

export const NAME = "Sir Aldric, round 6, back walk";
export const NOTE = "Round 6, walking away (up the screen) on the r5 back view: the feet alternate under him, the lifted foot shows its sole, a 1-px bob on the two down frames, shoulders counter-rocking, the cape swinging a frame behind the stride, the plume lagging; sword and shield carried as in the back view. The helm is its own stamp.";
export const LEGEND = BACK_LEGEND;   // the back view's palette, letter for letter (see hero-r5-aldric-back.js)

const BASE = BACK.idle.frames[0];
const W = BASE[0].length, H = BASE.length;   // 56 x 63

// ---- the HEAD stamp: the helm from behind (steel dome, the gold brow band carried round, the flared neck guard) and the
// red plume falling to the right; 24 x 17, its top-left at HEAD_AT on the body ----
export const HEAD_AT = [19, 3];
export const HEAD = [
  "........kkkkkkkk........",
  ".......kQQQQQPPPkk......",
  "......kQPPQPPPOOONk.....",
  "......kOPPPPOOOONNOk....",
  "......akffIHfkkONNONk...",
  "....aaDCCCCaa.kONNONk...",
  "...aEDCCCCDBBakONNNOk...",
  "..aDDDCCCCDBBBakNONNk...",
  "..aDDCCCCCDBBBakNNKk....",
  "..fJJIIIIIIHHHf.kkk.....",
  ".fIIHHHHHHHGGGGf........",
  ".aDCCCCCCCBBBBBa........",
  ".aDCCCCCCCBBBBAa........",
  ".aCCCCCCCBBBBBAa........",
  ".aCCCCCCCBBBBAAa........",
  ".aCCCCCCBBBBBAAa........",
  ".aDDDDDCCCCCBBBa........",
];
// the plume's tail inside the head stamp (columns 14-21, rows 4-10 of HEAD)
const PLUME = [14, 4, 21, 10];

// ---- the BODY: BASE without the head's box and without the legs ----
const STEEL = new Set("aABCDEGZb");
const CAPE_RED = new Set("kKNOPQ");
const BODY = BASE.map((row, y) => [...row].map((ch, x) => {
  if (y >= HEAD_AT[1] && y < HEAD_AT[1] + HEAD.length && x >= HEAD_AT[0] && x < HEAD_AT[0] + HEAD[0].length) return ".";
  if (y >= 46 && x >= 29 && x <= 38) return ".";                    // his right leg (screen right), whole
  if (y >= 56 && x >= 17 && x <= 27) return ".";                    // his left foot
  if (y >= 46 && x >= 19 && x <= 27 && STEEL.has(ch)) return ".";   // his left shin, where it shows past the cape
  if (y === 53 && x === 23) return ".";                              // a lone cape pixel that sat on that shin
  return ch;
}).join(""));

// ---- moving parts of the body (boxes in BASE coordinates) ----
// a generic mover: pixels in the box that pass `keep` move by (dx, dy); the place they leave is emptied (the layer
// under it, the legs, shows through), the place they land is overwritten
const move = (g, x0, y0, x1, y1, dx, dy, keep = () => true) => {
  const out = g.map((r) => r.split(""));
  const moved = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const ch = g[y][x]; if (ch === "." || !keep(ch, x, y)) continue;
    moved.push([x + dx, y + dy, ch]); out[y][x] = ".";
  }
  for (const [x, y, ch] of moved) if (out[y] && x >= 0 && x < W) out[y][x] = ch;
  return out.map((r) => r.join(""));
};
// shoulders counter-rock: the shoulder on the side of the REACHING leg swings back toward us, read as a pixel lower
// (moved down, so what it leaves at its top is open sky past his outline, never a hole inside him)
// the far (right) shoulder group: pauldron, arm, cuff, fist, guard, blade, pommel
const FAR_SHOULDER = (g, dy) => dy ? move(g, 34, 9, 55, 43, 0, dy, (ch, x, y) => y <= 34 ? x >= 35 || y <= 27 : x >= 39) : g;
// the near (left) shoulder group: pauldron and the shield on that arm
const NEAR_SHOULDER = (g, dy) => dy ? move(g, 10, 20, 23, 46, 0, dy, (ch, x, y) =>
  y === 20 ? x <= 21 : y <= 27 ? true : x <= 17 && !CAPE_RED.has(ch)) : g;
// the cape's lower half swings: its red pixels below row 40 slide sideways, more toward the hem (dx at the hem = amp)
const capeSwing = (g, amp) => {
  if (!amp) return g;
  let out = g;
  for (let y = 46; y <= 56; y++) {
    const dx = Math.sign(amp) * Math.floor(Math.abs(amp) * (y - 43) / 12 + 0.25);
    if (dx) out = move(out, 12, y, 30, y, dx, 0, (ch) => CAPE_RED.has(ch));
  }
  return out;
};

// ---- the LEGS (9 wide stamps, drawn on an empty grid under the body) ----
// a leg: hip rows hang from the body (knee band at 48 + bob), the foot's bottom on 62 - lift; `sole` rows of dark
// leather show under the heel when the foot tips up behind him (0 = flat, the heel only)
const leg = (g, x, near, bob, lift, sole, dx = 0) => {
  const rows = [], bottom = H - 1 - lift, footH = 6 + (sole > 1 ? 1 : 0);
  const footTop = bottom - footH + 1;
  const shin = near ? "..aDCCBAa" : "..aDCCBa.";
  const knee = near ? ["..aGGGGGa", "..aZZZZZa", "..abbbbba"] : ["..aGGGGa.", "..aZZZZa.", "..abbbba."];
  for (let y = 44; y < footTop; y++) {
    const k = y - (48 + bob);
    rows.push([y, k >= 0 && k < 3 ? knee[k] : !near && y === 52 + bob ? "..aDCBBa." : !near && y > 52 + bob ? "..aCCBBa." : shin]);
  }
  // the sabaton from behind: heel cap, then the sole as it tips toward us
  const foot = sole === 0
    ? ["aaaaaaaaa", "aDDCCCCBa", "aBBBBBBBa", "aCCCCBBBa", "aCCCBBBAa", "aaaaaaaaa"]
    : sole === 1
      ? ["aaaaaaaaa", "aDDCCCCBa", "aBBBBBBBa", "aCCCBBBAa", "vXWWWWWVv", ".vvvvvvv."]
      : ["aaaaaaaaa", "aDDCCCCBa", "aCCCBBBAa", "vXXWWWWVv", "vWWWWWVVv", "vVVVVVVVv", ".vvvvvvv."];
  foot.forEach((r, i) => rows.push([footTop + i, r]));
  let out = g;
  for (const [y, r] of rows) out = put(out, x + dx, y, [r]);
  return out;
};
const EMPTY = Array(H).fill(".".repeat(W));

// one leg's state at its phase p (0 = the foot lands, 0-3 on the ground, 4-7 in the air): [lift, sole, dx inward]
const STEP = [
  [0, 0, 0],   // 0 contact: lands, flat, on the ground line
  [0, 0, 0],   // 1 down: the weight comes onto it
  [0, 0, 0],   // 2 mid-stance
  [0, 1, 0],   // 3 heel rising: the toe still down, a sliver of sole
  [2, 2, 0],   // 4 toe-off: lifted, the sole tipped to us
  [4, 2, 1],   // 5 passing: highest, swung in under him
  [3, 1, 0],   // 6 reaching on (away from us): the heel leads, less sole
  [1, 0, 0],   // 7 setting down
];
// per frame: right leg phase f, left leg phase f + 4
const BOB = [0, 1, 0, 0, 0, 1, 0, 0];               // the two down frames
const FAR_DOWN = [1, 1, 0, 0, 0, 0, 0, 1];          // the sword shoulder comes back while his right leg reaches / lands
const NEAR_DOWN = [0, 0, 0, 1, 1, 1, 0, 0];         // the shield shoulder while his left leg reaches / lands
const CAPE = [-1, 0, 1, 2, 1, 0, -1, -2];            // a frame behind the hips (over the right foot, frames 1-2)
const PLUME_LAG = [[0, 0], [0, -1], [1, 0], [1, 0], [0, 0], [0, -1], [-1, 0], [0, 0]];   // [dx, dy] of the tail

const walkFrame = (f) => {
  const pR = STEP[f], pL = STEP[(f + 4) % 8], bob = BOB[f];
  let g = leg(EMPTY, 18, true, bob, pL[0], pL[1], pL[2]);       // his left leg (screen left, the near one)
  g = leg(g, 29, false, bob, pR[0], pR[1], -pR[2]);            // his right leg (screen right)
  let body = BODY;
  body = capeSwing(body, CAPE[f]);
  body = FAR_SHOULDER(body, FAR_DOWN[f]);
  body = NEAR_SHOULDER(body, NEAR_DOWN[f]);
  if (bob) body = move(body, 0, 0, W - 1, 56, 0, bob);
  g = put(g, 0, 0, body);
  const [pdx, pdy] = PLUME_LAG[f];
  const head = pdx || pdy ? nudge(HEAD, PLUME[0], PLUME[1], PLUME[2], PLUME[3], pdx, pdy) : HEAD;
  return put(g, HEAD_AT[0], HEAD_AT[1] + bob, head);
};

export const CLIPS = {
  idle: BACK.idle,
  walk: { ms: 800, frames: [0, 1, 2, 3, 4, 5, 6, 7].map(walkFrame) },
};
